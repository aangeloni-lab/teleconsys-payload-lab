/**
 * Migrazione dei contenuti di teleconsys.it da WordPress a Payload.
 *
 * Uso:   npm run migrate                                  (legge il sito live dall'API REST di WordPress)
 *        WP_SNAPSHOT_DIR=data/snapshot npm run migrate     (legge posts.json / pages.json salvati)
 *        WP_NO_MEDIA=1 npm run migrate                    (non scarica immagini né documenti: prova veloce)
 *        WP_NO_MAGAZINE=1 npm run migrate                 (salta il recupero dal vecchio magazine)
 *        npm run layout                                   (rifà solo l'impaginazione a blocchi delle pagine,
 *                                                          riusando immagini e dati già migrati)
 *
 * Lo script è ripetibile: a ogni esecuzione svuota le collection migrate e le ricrea da capo.
 * Cosa tenere, accorpare (301) o eliminare (410) lo decide data/inventario.json,
 * esportato dal foglio di inventario.
 */
import fs from 'fs'
import path from 'path'
import { JSDOM } from 'jsdom'
import { getPayload, type Payload } from 'payload'
import { convertHTMLToLexical, editorConfigFactory } from '@payloadcms/richtext-lexical'

import config from '../src/payload.config'
import { allHomeAssetPaths } from '../src/lib/home'
import { corrections } from './corrections'
import { buildLayout, closingCta, pruneLinks, slugify, titleCase } from './layout'
import { parseMagazineArticle } from './magazine'
import { wpFetch, wpFetchBinary } from './wpFetch'

const WP = process.env.WP_BASE_URL || 'https://www.teleconsys.it'
const snapshotDir = process.env.WP_SNAPSHOT_DIR || null
const skipMedia = process.env.WP_NO_MEDIA === '1'
const onlyLayout = process.env.WP_ONLY_LAYOUT === '1'
const skipMagazine = process.env.WP_NO_MAGAZINE === '1' || (!!snapshotDir && !process.env.MAGAZINE_BASE_URL)

type Decision = { path: string; tipo: string; decisione: string; destinazione: string; note: string }
const inventory = JSON.parse(fs.readFileSync(path.resolve('data/inventario.json'), 'utf8')) as {
  inventario: Decision[]
  storici: Decision[]
}
const decisionFor = new Map(inventory.inventario.map((d) => [d.path, d]))

// Note da mostrare nell'admin sui contenuti che vanno completati a mano dopo la migrazione.
const NOTES: Record<string, string> = {
  '/business-unit/': 'Testo e schede riscritti per Aurora e Zenith (pacchetto contenuti Strati): da confermare.',
  '/annual-report/': 'Pagina vuota anche su WordPress (1.280 impressioni su Google): va riempita.',
  '/sustainability-report/': 'Pagina vuota anche su WordPress: va completata.',
  '/la-relazione-annuale-acnleggi-della-robotica-explainable-artificial-intelligencela-relazione-annuale-acn/':
    'Titolo fuso per errore su WordPress: correggerlo (lo slug resta invariato).',
  '/business-impact-analisys/': 'Refuso nel titolo ("analisys"): correggerlo, lo slug resta invariato.',
  '/newsletter/': 'Il modulo di iscrizione va ricollegato a Mautic.',
  '/accessibility/': 'Dichiarazione di accessibilità da aggiornare per il nuovo sito.',
  '/privacy-and-policy/': 'Da aggiornare con cookie e strumenti del nuovo stack.',
}

const log = (...a: unknown[]) => console.log('·', ...a)
const report = {
  pages: [] as string[],
  posts: [] as string[],
  skipped: [] as string[],
  media: 0,
  mediaFailed: [] as string[],
  removedEmbeds: [] as string[],
  redirects: 0,
  gone: 0,
  documents: [] as string[],
  documentsMissing: [] as string[],
  magazineMerged: [] as string[],
  magazineImported: [] as string[],
  magazineFailed: [] as string[],
  magazineRedirects: 0,
  audit: [] as string[],
}

type MagazineDecision = { url: string; path: string; decisione: string; destinazione: string }
const magazine = fs.existsSync('data/magazine.json')
  ? (JSON.parse(fs.readFileSync('data/magazine.json', 'utf8')).articoli as MagazineDecision[])
  : []

// ---------- lettura WordPress ----------
async function load(kind: 'posts' | 'pages') {
  if (snapshotDir) return JSON.parse(fs.readFileSync(path.join(snapshotDir, `${kind}.json`), 'utf8'))
  const fields =
    kind === 'posts'
      ? 'id,date,slug,link,title,excerpt,content,categories,featured_media'
      : 'id,date,slug,link,title,content,parent,menu_order,featured_media'
  const out: any[] = []
  for (let page = 1; ; page++) {
    const res = await wpFetch(`${WP}/wp-json/wp/v2/${kind}?per_page=100&page=${page}&_fields=${fields}`)
    if (res.status === 400) break
    const batch = (await res.json()) as any[]
    out.push(...batch)
    if (batch.length < 100) break
  }
  return out
}

const decodeEntities = (s: string) => new JSDOM(`<!doctype html><p>${s}</p>`).window.document.querySelector('p')!.textContent || ''
const pathOf = (link: string) => new URL(link).pathname

// ---------- link ----------
// Un link resta solo se porta a qualcosa che sul nuovo sito esiste: una pagina o un articolo tenuti,
// un redirect (si punta direttamente alla destinazione), un documento migrato, un sito esterno funzionante.
const anyDecision = new Map([...inventory.storici, ...inventory.inventario].map((d) => [d.path, d]))
const WP_HOSTS = new Set([new URL(WP).host, 'www.teleconsys.it', 'teleconsys.it'])
const DEAD_EXTERNAL = /(^|\.)spatial\.io$/ // l'isola nel metaverso si apre su una pagina nera (audit, punti 13 e 112)
const linkCache = new Map<string, Promise<string | null>>()

function resolveLink(payload: Payload, href: string) {
  if (!linkCache.has(href)) linkCache.set(href, resolveLinkNow(payload, href))
  return linkCache.get(href)!
}

async function resolveLinkNow(payload: Payload, href: string): Promise<string | null> {
  if (!href || href.startsWith('#') || /^javascript:/i.test(href)) return null
  if (/^(mailto|tel):/i.test(href)) return href
  let u: URL
  try {
    u = new URL(href, WP)
  } catch {
    return null
  }
  if (!/^https?:$/.test(u.protocol)) return null
  if (!WP_HOSTS.has(u.host)) return DEAD_EXTERNAL.test(u.host) ? null : u.toString()
  let p = decodeURI(u.pathname)
  if (p.startsWith('/wp-content/')) {
    const d = anyDecision.get(u.pathname) ?? anyDecision.get(p)
    if (d && d.decisione !== 'Tenere') return null
    // i link a immagini (ingrandimenti di Flatsome) non servono
    if (/\.(jpe?g|png|gif|webp|svg)$/i.test(p)) return null
    // documento: se non è già in Payload si scarica, così il link continua a funzionare
    const id = await importImage(payload, u.toString(), '')
    return id ? u.pathname : null
  }
  if (!p.endsWith('/')) p += '/'
  const d = anyDecision.get(p)
  if (d?.decisione === 'Tenere') return p
  if (d?.decisione?.startsWith('Accorpare')) {
    const dest = d.destinazione || '/'
    return dest.startsWith('http') ? dest : dest
  }
  if (d?.decisione?.startsWith('Eliminare')) return null
  if (p === '/' || [...pageIndex.values()].includes(p)) return p
  return null
}

// ---------- immagini ----------
// Ogni immagine si scarica una volta sola, anche se compare più volte nella stessa pagina,
// e una alla volta: due caricamenti in parallelo con lo stesso nome di file si scontrano
// sul vincolo di unicità di Payload ("The following field is invalid: filename").
const mediaByUrl = new Map<string, Promise<number | string | null>>()
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

async function downloadAndCreate(payload: Payload, abs: string, alt: string) {
  let lastError: Error | null = null
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const { buffer, mimetype } = await wpFetchBinary(abs)
      const name = decodeURIComponent(abs.split('/').pop() || 'immagine')
      const doc = await payload.create({
        collection: 'media',
        data: { alt: alt || '', wpPath: abs.startsWith(WP) ? new URL(abs).pathname : undefined },
        file: { data: buffer, mimetype, name, size: buffer.length },
      })
      report.media++
      return doc.id
    } catch (e) {
      lastError = e as Error
      // errori di rete transitori (socket hang up, timeout): si riprova dopo una pausa
      if (!/socket hang up|timeout|ECONNRESET|ETIMEDOUT/i.test(lastError.message)) break
      await sleep(1000 * attempt)
    }
  }
  report.mediaFailed.push(`${abs} (${lastError?.message})`)
  return null
}

// Se l'immagine è già in Payload (stesso percorso su WordPress) si riusa, senza scaricarla di nuovo.
async function findOrDownload(payload: Payload, abs: string, alt: string) {
  if (abs.startsWith(WP)) {
    const wpPath = new URL(abs).pathname
    const found = await payload.find({ collection: 'media', where: { wpPath: { equals: wpPath } }, limit: 1, depth: 0 })
    if (found.docs[0]) return found.docs[0].id
  }
  return downloadAndCreate(payload, abs, alt)
}

async function importImage(payload: Payload, src: string, alt: string) {
  let abs = new URL(src, WP).toString().split('?')[0]
  // collaudo locale: le immagini del sito vero passano dal server di prova
  if (process.env.WP_BASE_URL && abs.startsWith('https://www.teleconsys.it')) abs = WP + abs.slice('https://www.teleconsys.it'.length)
  if (skipMedia) return null
  if (!mediaByUrl.has(abs)) mediaByUrl.set(abs, findOrDownload(payload, abs, alt))
  return mediaByUrl.get(abs)!
}

// ---------- pulizia HTML e conversione in Lexical ----------
const KEEP = new Set(['P', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'UL', 'OL', 'LI', 'A', 'STRONG', 'B', 'EM', 'I', 'U', 'BR', 'BLOCKQUOTE', 'IMG'])
const DROP = new Set(['STYLE', 'SCRIPT', 'NOSCRIPT', 'FORM', 'INPUT', 'SELECT', 'TEXTAREA', 'BUTTON', 'LABEL', 'FIELDSET', 'OPTION', 'SVG'])

function cleanHtml(html: string, where: string) {
  // Il page builder lascia blocchi CSS anche senza il tag <style> di apertura: li togliamo prima.
  html = html.replace(/<style[\s\S]*?<\/style>/gi, '')
  const parts = html.split(/<\/style>/i)
  html = parts
    .map((part, i) => {
      if (i === parts.length - 1) return part
      // il CSS orfano contiene ">" (selettori) ma mai "<": si taglia dopo l'ultimo tag vero
      const lt = part.lastIndexOf('<')
      return lt === -1 ? '' : part.slice(0, part.indexOf('>', lt) + 1)
    })
    .join('')
  const dom = new JSDOM(`<!doctype html><body>${html}</body>`)
  const doc = dom.window.document
  const body = doc.body
  const images: { src: string; alt: string }[] = []

  if (body.querySelector('form')) report.removedEmbeds.push(`${where}: modulo (da ricreare)`)
  body.querySelectorAll('video, iframe').forEach((el) => {
    const src = (el as any).src || el.querySelector('source')?.getAttribute('src') || ''
    report.removedEmbeds.push(`${where}: ${el.tagName.toLowerCase()} ${src}`)
    // i video dei banner sono già nell'apertura della pagina; quelli nel testo erano sfondi decorativi
    if (el.tagName === 'VIDEO') return el.remove()
    const p = doc.createElement('p')
    if (src) {
      const a = doc.createElement('a')
      a.href = new URL(src, WP).toString()
      a.textContent = el.tagName === 'VIDEO' ? 'Guarda il video' : 'Apri il contenuto incorporato'
      p.appendChild(a)
    }
    el.replaceWith(p)
  })
  body.querySelectorAll('*').forEach((el) => {
    if (DROP.has(el.tagName)) el.remove()
  })

  // Grassetti e corsivi scritti come stile (tipico di HubSpot) diventano tag veri, prima di togliere gli span.
  body.querySelectorAll('span[style]').forEach((el) => {
    const st = (el.getAttribute('style') || '').replace(/\s/g, '').toLowerCase()
    const tag = /font-weight:(bold|[6-9]00)/.test(st) ? 'strong' : /font-style:italic/.test(st) ? 'em' : null
    if (!tag) return
    const n = doc.createElement(tag)
    n.append(...Array.from(el.childNodes))
    el.replaceWith(n)
  })

  // Le immagini diventano segnaposto che dopo la conversione sostituiamo con nodi "upload".
  body.querySelectorAll('img').forEach((img) => {
    const src = img.getAttribute('src') || ''
    if (!src || src.startsWith('data:')) return img.remove()
    images.push({ src, alt: img.getAttribute('alt') || '' })
    const p = doc.createElement('p')
    p.textContent = `[[IMG:${images.length - 1}]]`
    // il segnaposto deve stare a livello di blocco, non dentro un paragrafo o un link
    let anchor: Element = img
    while (anchor.parentElement && anchor.parentElement !== body && ['P', 'A', 'SPAN', 'STRONG', 'EM', 'B', 'I', 'U'].includes(anchor.parentElement.tagName)) {
      anchor = anchor.parentElement
    }
    anchor.parentElement!.insertBefore(p, anchor)
    img.remove()
  })

  // Toglie i contenitori del page builder (div, span, section...) lasciando il loro contenuto.
  const unwrap = (el: Element) => {
    Array.from(el.children).forEach(unwrap)
    if (!KEEP.has(el.tagName) && el !== body) el.replaceWith(...Array.from(el.childNodes))
    else Array.from(el.attributes).forEach((a) => {
      if (!(el.tagName === 'A' && a.name === 'href')) el.removeAttribute(a.name)
    })
  }
  Array.from(body.children).forEach(unwrap)

  // Testo rimasto "nudo" fuori dai paragrafi → paragrafo.
  Array.from(body.childNodes).forEach((n) => {
    if (n.nodeType === 3 && n.textContent!.trim()) {
      const p = doc.createElement('p')
      p.textContent = n.textContent!.trim()
      n.replaceWith(p)
    } else if (n.nodeType === 3) n.remove()
  })
  // Link interni assoluti → relativi, così puntano al nuovo sito.
  body.querySelectorAll('a[href]').forEach((a) => {
    const href = a.getAttribute('href')!
    if (href.startsWith(WP)) a.setAttribute('href', href.slice(WP.length) || '/')
  })
  body.querySelectorAll('p, h1, h2, h3, h4, h5, h6, li').forEach((el) => {
    if (!el.textContent!.replace(/ /g, ' ').trim() && !el.querySelector('br')) el.remove()
  })
  return { html: body.innerHTML, images }
}

let editorConfig: Awaited<ReturnType<typeof editorConfigFactory.default>>

async function toLexical(payload: Payload, html: string, where: string) {
  // link che non portano a niente: via anche da articoli e testi originali, non solo dalle pagine a blocchi
  if (/<a\s|<iframe/i.test(html)) {
    const doc = new JSDOM(`<!doctype html><body>${html}</body>`).window.document
    await pruneLinks(doc, (href) => resolveLink(payload, href), (m) => report.audit.push(`${where}: ${m}`))
    html = doc.body.innerHTML
  }
  const { html: clean, images } = cleanHtml(html, where)
  const state: any = convertHTMLToLexical({ editorConfig, html: clean, JSDOM })
  const ids: (number | string | null)[] = []
  for (const im of images) ids.push(await importImage(payload, im.src, im.alt))
  const usedInDoc = new Set<number | string>()
  state.root.children = state.root.children.flatMap((node: any) => {
    const text = node.type === 'paragraph' && node.children?.length === 1 ? node.children[0].text : null
    const m = text && /^\[\[IMG:(\d+)\]\]$/.exec(text.trim())
    if (!m) return [node]
    const id = ids[Number(m[1])]
    // Flatsome ripete la stessa immagine per desktop e mobile: in Payload la teniamo una volta sola.
    if (!id || usedInDoc.has(id)) return []
    usedInDoc.add(id)
    return [{ type: 'upload', version: 3, format: '', relationTo: 'media', value: id, fields: null }]
  })
  return { state, firstImage: ids.find(Boolean) ?? null }
}


// ---------- impaginazione a blocchi (Strati) ----------
const LISTINGS = new Set(['/', '/news/', '/magazine/'])
let pageIndex = new Map<string, string>()

function indexPages(pages: any[]) {
  pageIndex = new Map()
  for (const p of pages) {
    const urlPath = pathOf(p.link)
    if (decisionFor.get(urlPath)?.decisione !== 'Tenere' || urlPath === '/') continue
    pageIndex.set(slugify(decodeEntities(p.title.rendered)), urlPath)
    pageIndex.set(p.slug, urlPath)
  }
}

async function layoutFor(payload: Payload, p: any, urlPath: string) {
  if (LISTINGS.has(urlPath)) return undefined
  const blocks = await buildLayout(p.content?.rendered || '', urlPath, {
    toLexical: async (html, where) => (await toLexical(payload, html, where)).state,
    image: (src, alt) => importImage(payload, src, alt),
    findPage: (title) => {
      const hit = pageIndex.get(slugify(title))
      return hit && hit !== urlPath ? hit : undefined
    },
    wpBase: WP,
    resolveLink: (href) => resolveLink(payload, href),
    note: (m) => report.audit.push(m),
  })
  const cta = closingCta(urlPath)
  if (cta) blocks.push(cta)
  return blocks
}

// File della home (video di apertura, onda, Metalab, foto delle aree): la home è composta nel codice
// (src/lib/home.ts) e li cerca in Payload per percorso WordPress.
async function homeAssets(payload: Payload) {
  for (const p of allHomeAssetPaths) await importImage(payload, p, '')
}

async function onlyLayouts(payload: Payload) {
  await homeAssets(payload)
  const pages = (await load('pages')) as any[]
  indexPages(pages)
  let done = 0
  for (const p of pages) {
    const urlPath = pathOf(p.link)
    if (decisionFor.get(urlPath)?.decisione !== 'Tenere') continue
    const found = await payload.find({ collection: 'pages', where: { wpId: { equals: p.id } }, limit: 1, depth: 0 })
    const doc = found.docs[0]
    if (!doc) {
      log('pagina non trovata in Payload, salto:', urlPath)
      continue
    }
    const layout = await layoutFor(payload, p, urlPath)
    await payload.update({
      collection: 'pages',
      id: doc.id,
      data: {
        layout: layout ?? [],
        title: urlPath === '/' ? doc.title : corrections[urlPath]?.title ?? titleCase(decodeEntities(p.title.rendered)),
        migrationNotes: NOTES[urlPath] ?? null,
      } as any,
    })
    done++
    log('impaginazione', urlPath, `(${layout?.length ?? 0} blocchi)`)
  }
  fs.writeFileSync('data/audit-report.json', JSON.stringify(report.audit, null, 2))
  const notApplied = report.audit.filter((m) => m.includes('non applicata'))
  log(`Link tolti perché non portavano a niente: ${report.audit.filter((m) => m.includes('link tolto')).length} (elenco in data/audit-report.json).`)
  if (notApplied.length) log('Correzioni dell\'audit non applicate (testo non trovato su WordPress):\n  ' + notApplied.join('\n  '))
  log(`Pagine impaginate: ${done}. File nuovi scaricati: ${report.media}.`)
  if (report.mediaFailed.length) log('Immagini non scaricate:', report.mediaFailed.join('\n  '))
}

// ---------- documenti PDF ----------
async function importDocument(payload: Payload, wpPath: string) {
  const url = WP + encodeURI(wpPath)
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await wpFetch(url)
      if (res.status !== 200) {
        report.documentsMissing.push(`${wpPath} (HTTP ${res.status})`)
        return
      }
      const mimetype = String(res.headers['content-type'] || 'application/pdf').split(';')[0]
      const name = decodeURIComponent(wpPath.split('/').pop()!)
      await payload.create({
        collection: 'media',
        data: { alt: name.replace(/\.[a-z0-9]+$/i, '').replace(/[-_]+/g, ' '), wpPath },
        file: { data: res.body, mimetype, name, size: res.body.length },
      })
      report.documents.push(wpPath)
      return
    } catch (e) {
      if (attempt === 3 || !/socket hang up|timeout|ECONNRESET|ETIMEDOUT/i.test((e as Error).message)) {
        report.documentsMissing.push(`${wpPath} (${(e as Error).message})`)
        return
      }
      await sleep(1000 * attempt)
    }
  }
}

// ---------- vecchio magazine (HubSpot) ----------
const MAGAZINE_BASE = process.env.MAGAZINE_BASE_URL || null // solo per i collaudi

async function migrateMagazine(payload: Payload, magazineCategory: number | string) {
  for (const m of magazine) {
    if (m.decisione === 'Accorpare (301)' || !m.destinazione) continue
    let parsed: ReturnType<typeof parseMagazineArticle> = null
    try {
      const res = await wpFetch(MAGAZINE_BASE ? MAGAZINE_BASE + m.path : encodeURI(decodeURI(m.url)))
      if (res.status === 200) parsed = parseMagazineArticle(res.body.toString('utf8'))
      if (!parsed) throw new Error(`HTTP ${res.status}, testo non trovato`)
    } catch (e) {
      report.magazineFailed.push(`${m.url} (${(e as Error).message})`)
      continue
    }
    const slug = m.destinazione.replace(/^\/|\/$/g, '')
    const { state, firstImage } = await toLexical(payload, parsed.html, `magazine ${m.path}`)
    if (m.decisione === 'Unire a www') {
      const found = await payload.find({ collection: 'posts', where: { slug: { equals: slug } }, limit: 1, depth: 0 })
      const post = found.docs[0] as any
      if (!post) {
        report.magazineFailed.push(`${m.url} (articolo www /${slug}/ non migrato)`)
        continue
      }
      await payload.update({
        collection: 'posts',
        id: post.id,
        data: {
          content: state,
          heroImage: post.heroImage ?? firstImage ?? undefined,
          migrationNotes: [post.migrationNotes, 'Testo completo recuperato dal vecchio magazine (magazine.teleconsys.it).']
            .filter(Boolean)
            .join(' '),
        } as any,
      })
      report.magazineMerged.push(`/${slug}/`)
      log('magazine → unito a', `/${slug}/`)
    } else if (m.decisione === 'Importare') {
      const hero = parsed.hero ? await importImage(payload, parsed.hero, parsed.heroAlt) : null
      await payload.create({
        collection: 'posts',
        data: {
          title: parsed.title,
          slug,
          category: magazineCategory,
          publishedAt: parsed.date,
          heroImage: hero ?? firstImage ?? undefined,
          content: state,
          migrationNotes: `Importato dal vecchio magazine: ${m.url}`,
        } as any,
      })
      report.magazineImported.push(`/${slug}/`)
      log('magazine → importato', `/${slug}/`)
    }
  }
  // Ogni indirizzo del vecchio magazine porta alla sua destinazione su www.
  // Le chiavi "magazine:" le usa src/proxy.ts quando il dominio magazine.teleconsys.it punta al nuovo sito.
  for (const m of magazine) {
    const to = m.destinazione || '/magazine/'
    await payload.create({
      collection: 'redirects',
      data: { from: `magazine:${decodeURI(m.path)}`, to: { type: 'custom', url: to }, type: '301' } as any,
    })
    report.magazineRedirects++
  }
}

// ---------- main ----------
async function main() {
  const payload = await getPayload({ config })
  editorConfig = await editorConfigFactory.default({ config: payload.config })
  if (onlyLayout) {
    await onlyLayouts(payload)
    process.exit(0)
  }

  log('Svuoto le collection migrate (lo script è ripetibile)…')
  for (const c of ['redirects', 'gone', 'posts', 'pages', 'categories', 'media'] as const) {
    await payload.delete({ collection: c, where: { id: { exists: true } } })
  }

  const cats = {
    113: await payload.create({ collection: 'categories', data: { title: 'News', slug: 'news' } }),
    114: await payload.create({ collection: 'categories', data: { title: 'Magazine', slug: 'magazine' } }),
  } as Record<number, { id: number | string }>

  // --- pagine: prima le madri, poi le figlie, così l'URL annidato si costruisce correttamente
  const pages = (await load('pages')) as any[]
  log(`Pagine su WordPress: ${pages.length}`)
  indexPages(pages)
  await homeAssets(payload)
  const wpToPayloadPage = new Map<number, number | string>()
  const ordered = [...pages.filter((p) => !p.parent), ...pages.filter((p) => p.parent)]
  for (const p of ordered) {
    const urlPath = pathOf(p.link)
    const d = decisionFor.get(urlPath)
    if (!d || d.decisione !== 'Tenere') {
      report.skipped.push(`${urlPath} → ${d?.decisione ?? 'non in inventario'}`)
      continue
    }
    const where = `pagina ${urlPath}`
    // /news/ e /magazine/ su WordPress erano elenchi generati: in Payload li genera il sito dagli articoli.
    const isListing = urlPath === '/news/' || urlPath === '/magazine/'
    const { state } = isListing ? { state: undefined } : await toLexical(payload, p.content?.rendered || '', where)
    const isHome = urlPath === '/'
    const layout = await layoutFor(payload, p, urlPath)
    const doc = await payload.create({
      collection: 'pages',
      data: {
        title:
          (isHome ? decodeEntities(p.title.rendered) : corrections[urlPath]?.title ?? titleCase(decodeEntities(p.title.rendered))) ||
          (isHome ? 'Home' : p.slug),
        layout,
        slug: isHome ? 'home' : p.slug,
        parent: p.parent ? wpToPayloadPage.get(p.parent) : undefined,
        content: state,
        publishedAt: p.date,
        wpId: p.id,
        migrationNotes: NOTES[urlPath],
      } as any,
    })
    wpToPayloadPage.set(p.id, doc.id)
    if (doc.path !== urlPath) throw new Error(`URL diverso per ${urlPath}: ottenuto ${doc.path}`)
    report.pages.push(urlPath)
    log('pagina', urlPath)
  }

  // --- articoli
  const posts = (await load('posts')) as any[]
  log(`Articoli su WordPress: ${posts.length}`)
  for (const p of posts) {
    const urlPath = pathOf(p.link)
    const d = decisionFor.get(urlPath)
    if (!d || d.decisione !== 'Tenere') {
      report.skipped.push(`${urlPath} → ${d?.decisione ?? 'non in inventario'}`)
      continue
    }
    const { state, firstImage } = await toLexical(payload, p.content?.rendered || '', `articolo ${urlPath}`)
    const catId = (p.categories as number[]).includes(113) ? 113 : 114
    await payload.create({
      collection: 'posts',
      data: {
        title: decodeEntities(p.title.rendered),
        slug: p.slug,
        category: cats[catId].id,
        publishedAt: p.date,
        excerpt: decodeEntities((p.excerpt?.rendered || '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim(),
        heroImage: firstImage ?? undefined,
        content: state,
        wpId: p.id,
        migrationNotes: NOTES[urlPath],
      } as any,
    })
    report.posts.push(urlPath)
    log('articolo', urlPath)
  }

  // --- documenti PDF da tenere, con lo stesso percorso /wp-content/uploads/
  if (!skipMedia) {
    const docs = [...inventory.inventario, ...inventory.storici].filter(
      (d) => d.decisione === 'Tenere' && /^\/wp-content\/uploads\/.+\.[a-z0-9]{2,5}$/i.test(d.path),
    )
    log(`Documenti da migrare: ${docs.length}`)
    for (const d of docs) await importDocument(payload, d.path)
  }

  // --- vecchio magazine: testi completi e articoli con traffico
  if (!skipMagazine && magazine.length) {
    log(`Articoli del vecchio magazine: ${magazine.length}`)
    await migrateMagazine(payload, cats[114].id)
  }

  // --- redirect 301 e URL eliminati (410), dal foglio di inventario e dagli URL storici
  const isConcrete = (p: string) => p.startsWith('/') && !/[\s*]|\(|\bN\b/.test(p)
  const seen = new Set<string>()
  for (const d of [...inventory.inventario, ...inventory.storici]) {
    if (!isConcrete(d.path) || seen.has(d.path)) continue
    seen.add(d.path)
    if (d.decisione === 'Accorpare (301)' && d.destinazione) {
      await payload.create({
        collection: 'redirects',
        data: { from: d.path, to: { type: 'custom', url: d.destinazione }, type: '301' } as any,
      })
      report.redirects++
    } else if (d.decisione === 'Eliminare (410)') {
      await payload.create({ collection: 'gone', data: { path: d.path, note: d.tipo } })
      report.gone++
    }
  }

  fs.writeFileSync('data/migration-report.json', JSON.stringify(report, null, 2))
  console.log('\nMigrazione completata')
  console.log(`  pagine ${report.pages.length} · articoli ${report.posts.length} · immagini ${report.media}`)
  console.log(`  redirect 301 ${report.redirects} · URL 410 ${report.gone} · contenuti saltati ${report.skipped.length}`)
  console.log(`  documenti ${report.documents.length}${report.documentsMissing.length ? ` · documenti non trovati ${report.documentsMissing.length}` : ''}`)
  if (!skipMagazine)
    console.log(
      `  magazine: testi completi ${report.magazineMerged.length} · articoli importati ${report.magazineImported.length} · redirect ${report.magazineRedirects}${report.magazineFailed.length ? ` · non riusciti ${report.magazineFailed.length}` : ''}`,
    )
  if (report.mediaFailed.length) console.log(`  immagini non scaricate: ${report.mediaFailed.length} (vedi data/migration-report.json)`)
  if (report.removedEmbeds.length) console.log(`  video, iframe e moduli sostituiti da link: ${report.removedEmbeds.length}`)
  process.exit(0)
}

try {
  await main()
} catch (e) {
  console.error(e)
  process.exit(1)
}
