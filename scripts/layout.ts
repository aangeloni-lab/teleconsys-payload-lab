/**
 * Da Flatsome ai blocchi di Strati.
 *
 * WordPress (tema Flatsome) salva le pagine come banner, righe e colonne. Qui le leggiamo in ordine
 * e le traduciamo in blocchi con un significato:
 *   banner iniziale                  → apertura (hero) con titolo, sottotitolo, immagine o video
 *   riga con una colonna di testo    → testo (etichetta, titolo, corpo)
 *   riga con due colonne di testo    → testo con colonna a lato (es. "Vantaggi")
 *   riga immagine + testo            → immagini e testi (le righe consecutive diventano un solo blocco)
 *   righe di riquadri (box, numeri)  → schede (elenco numerato, riquadri, persone, con immagine)
 *   righe di sole immagini           → immagini
 * In fondo a quasi tutte le pagine si aggiunge l'invito all'azione di Strati.
 */
import { JSDOM, VirtualConsole } from 'jsdom'

import { applyFixes, bulletsToLists, corrections } from './corrections'

export type LayoutHelpers = {
  /** HTML → stato Lexical (immagini comprese) */
  toLexical: (html: string, where: string) => Promise<any>
  /** URL immagine → id del media in Payload */
  image: (src: string, alt: string) => Promise<number | string | null>
  /** titolo di una scheda → indirizzo di una pagina del sito, se esiste */
  findPage: (title: string) => string | undefined
  /** indirizzo del sito WordPress, per rendere relativi i link interni */
  wpBase: string
  /** link → indirizzo da usare sul nuovo sito, oppure null se non porta a niente (si toglie) */
  resolveLink: (href: string) => Promise<string | null>
  /** segnalazioni per il resoconto (correzioni non applicate, link tolti) */
  note?: (msg: string) => void
}

/**
 * Link che non portano a contenuti: si tolgono. I pulsanti spariscono, i link nel testo restano come testo.
 * I link validi diventano relativi (o puntano alla destinazione del redirect).
 */
export async function pruneLinks(doc: Document, resolve: LayoutHelpers['resolveLink'], note?: (m: string) => void) {
  for (const a of Array.from(doc.querySelectorAll('a'))) {
    const href = (a.getAttribute('href') || '').trim()
    const target = href ? await resolve(href) : null
    if (target) {
      a.setAttribute('href', target)
      continue
    }
    const text = norm(a.textContent)
    const isButton = /\bbutton\b/.test(a.className || '') || !text || /^(\+|scopri( tutto| di più)?|approfondisci|leggi( di più)?|vai|clicca qui)$/i.test(text)
    note?.(`link tolto: "${text || '(senza testo)'}" → ${href || '(vuoto)'}`)
    if (isButton) a.remove()
    else a.replaceWith(...Array.from(a.childNodes))
  }
  // contenuti incorporati che non si vedono (lo spazio Spatial.io restava nero)
  doc.querySelectorAll('iframe').forEach((f) => {
    if (/spatial\.io/.test(f.getAttribute('src') || '')) f.remove()
  })
}

type Col = { el: Element; text: string; imgs: { src: string; alt: string }[]; classes: string }
type Unit =
  | { kind: 'hero'; el: Element }
  | { kind: 'section'; main: Col; aside?: Col }
  | { kind: 'feature'; image: Col; text: Col }
  | { kind: 'cards'; cols: Col[]; sig: string }
  | { kind: 'gallery'; cols: Col[] }
  | { kind: 'buttons'; links: { label: string; href: string }[] }

const vc = new VirtualConsole()
const norm = (s: string | null | undefined) => (s || '').replace(/[\s ]+/g, ' ').trim()
const BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,blockquote'

// ---------- maiuscole ----------
const KEEP_CASE = [
  'AI', 'ISO', 'IEC', 'ZEUS', 'ADUX', 'CYGO', 'NEGIS', 'SEOP', 'STIN', 'GDPR', 'NIS2', 'DORA', 'CER', 'PA', 'IT', 'ICT',
  'IoT', 'ESG', 'DPO', 'DLT', 'AR', 'VR', 'ACN', 'QC1', 'UNI', 'PdR', 'DIH', 'HAVEN', 'OTAMS', 'ITDR', 'TCShield', 'SASE',
  'SD-WAN', 'DevSecOps', 'RAS', 'ERASMUS+', 'MetaLab', 'Teleconsys', 'TCSign', 'PMI', 'EUR', 'UE', 'TIBER-IT', 'DCS',
  'CEO', 'CFO', 'CISO', 'HR', 'Open Academy', 'OpenAcademy', 'Metaverso', 'Italia', 'Roma', 'Milano', 'Molfetta', 'NOW',
  'Cyronclad', 'STIPAM', 'TrasparePA', 'Sanitrust', 'Ge.pa.d.', 'AIOps', 'SecureCode', 'T-Identity3', 'ZeroTrust', 'DIGIT',
]
const keepMap = new Map(KEEP_CASE.map((w) => [w.toLowerCase(), w]))
const SMALL = new Set(['di', 'a', 'da', 'in', 'con', 'su', 'per', 'tra', 'fra', 'e', 'il', 'lo', 'la', 'i', 'gli', 'le', 'del', 'della', 'dei', 'delle', 'al', 'alla', 'and', 'of', 'the', 'as', 'a', 'for', 'to', 'nel', 'nella'])

const isShouting = (s: string) => {
  const letters = s.replace(/[^A-Za-zÀ-ÿ]/g, '')
  if (letters.length < 4) return false
  const upper = letters.replace(/[^A-ZÀ-Ý]/g, '').length
  return upper / letters.length > 0.8
}
const fixWord = (w: string) => keepMap.get(w.toLowerCase()) ?? keepMap.get(w.toLowerCase().replace(/[^\p{L}\p{N}+.-]/gu, '')) ?? null

/** "INNOVAZIONE DIGITALE PER UN FUTURO" → "Innovazione digitale per un futuro" */
export function sentenceCase(s: string) {
  if (!isShouting(s)) return s.replace(/^(\p{Ll})/u, (c) => c.toUpperCase())
  const lower = s.toLowerCase().split(/(\s+)/).map((w) => fixWord(w) ?? w).join('')
  return lower.replace(/(^|[.:!?]\s+)(\p{Ll})/gu, (_, a, b) => a + b.toUpperCase())
}
/** "BUSINESS IMPACT ANALISYS" → "Business Impact Analisys" (per i titoli delle pagine) */
export function titleCase(s: string) {
  if (!isShouting(s)) return s
  return s
    .toLowerCase()
    .split(/(\s+)/)
    .map((w, i) => fixWord(w) ?? (i > 0 && SMALL.has(w) ? w : w.replace(/^(\p{L})/u, (c) => c.toUpperCase())))
    .join('')
}

export const slugify = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[’'`]/g, '')
    .replace(/&/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

// ---------- lettura del DOM ----------
function imagesOf(el: Element) {
  const out: { src: string; alt: string }[] = []
  const seen = new Set<string>()
  const add = (src: string | null, alt: string) => {
    if (!src || src.startsWith('data:')) return
    const key = src.split('?')[0]
    if (seen.has(key)) return
    seen.add(key)
    out.push({ src: key, alt })
  }
  el.querySelectorAll('img').forEach((img) => add(img.getAttribute('data-src') || img.getAttribute('src'), img.getAttribute('alt') || ''))
  el.querySelectorAll('[style*="background-image"]').forEach((n) => {
    const m = /url\(["']?([^"')]+)["']?\)/.exec(n.getAttribute('style') || '')
    if (m) add(m[1], '')
  })
  return out
}

function leafBlocks(el: Element) {
  return Array.from(el.querySelectorAll(BLOCK_SEL)).filter(
    (b) => norm(b.textContent) && !b.querySelector(BLOCK_SEL),
  )
}

function colOf(el: Element): Col {
  return { el, text: norm(el.textContent), imgs: imagesOf(el), classes: (el.className || '').toString() }
}
const isImageOnly = (c: Col) => c.imgs.length > 0 && c.text.length < 25
const isEmpty = (c: Col) => !c.imgs.length && !c.text
const isBox = (c: Col) => /\bbox_|[a-z]_link\b|_home\b|innovazione_home|affidabilita_home|collaborazione_home|agilita_home|sostenibilita_home/.test(c.classes)

function readUnits(body: Element) {
  const units: Unit[] = []
  let heroDone = false
  const walk = (el: Element) => {
    for (const c of Array.from(el.children)) {
      const cl = (c.className || '').toString()
      if (/(^|\s)banner(\s|$)/.test(cl)) {
        if (!heroDone) {
          units.push({ kind: 'hero', el: c })
          heroDone = true
        } else {
          // un secondo banner a metà pagina: lo trattiamo come testo con immagine
          const col = colOf(c)
          if (col.text) units.push(col.imgs.length ? { kind: 'feature', image: col, text: col } : { kind: 'section', main: col })
        }
        continue
      }
      if (/(^|\s)row(\s|$)/.test(cl)) {
        const cols = Array.from(c.children).filter((x) => /(^|\s)col(\s|$)/.test((x.className || '').toString())).map(colOf)
        if (cols.some((x) => /post-item/.test(x.classes))) continue // elenchi automatici di articoli: li genera il sito
        classifyRow(cols, units)
        continue
      }
      walk(c)
    }
  }
  walk(body)
  return units
}

function classifyRow(all: Col[], units: Unit[]) {
  const cols = all.filter((c) => !isEmpty(c))
  if (!cols.length) return
  // immagini con una breve didascalia ciascuna (es. "Università", "Venture capital") → schede con immagine
  if (cols.length >= 2 && cols.every((c) => c.imgs.length && c.text.length < 60) && cols.some((c) => c.text))
    return void units.push({ kind: 'cards', cols, sig: 'captioned' })
  const textual = cols.filter((c) => !isImageOnly(c))
  if (!textual.length) return void units.push({ kind: 'gallery', cols })
  // righe fatte solo di pulsanti ("richiedi una demo", "scarica brochure")
  const linksOnly = textual.every((c) => {
    const links = Array.from(c.el.querySelectorAll('a[href]'))
    return links.length > 0 && norm(links.map((a) => a.textContent).join(' ')) === c.text
  })
  if (linksOnly && textual.length === cols.length) {
    const links = textual.flatMap((c) => Array.from(c.el.querySelectorAll('a[href]')).map((a) => ({ label: norm(a.textContent), href: a.getAttribute('href') || '' })))
    return void units.push({ kind: 'buttons', links: links.filter((l) => l.label && l.href && l.href !== '#') })
  }
  const boxes = textual.filter(isBox)
  if (textual.length >= 3 || (boxes.length >= 2 && boxes.length === textual.length) || (boxes.length >= 1 && textual.length === 1 && cols.length > 1 && isBox(textual[0]) && /numeri/.test(textual[0].classes))) {
    // riquadri: le immagini decorative accanto ai riquadri si lasciano fuori
    const sig = textual.map((c) => c.classes.replace(/\b(col|medium-\d+|small-\d+|large-\d+|medium--first)\b/g, '').trim().split(/\s+/)[0] || 'x').join(',')
    return void units.push({ kind: 'cards', cols: textual, sig })
  }
  if (textual.length === 2 && boxes.length === 1) {
    // testo introduttivo accanto al primo riquadro di una serie (es. case study)
    units.push({ kind: 'section', main: textual.find((c) => !isBox(c))! })
    return void units.push({ kind: 'cards', cols: boxes, sig: 'box' })
  }
  if (cols.length === 2 && textual.length === 1) {
    const image = cols.find(isImageOnly)!
    return void units.push({ kind: 'feature', image, text: textual[0] })
  }
  if (textual.length === 1 && isBox(textual[0]) && /_link\b/.test(textual[0].classes)) return void units.push({ kind: 'cards', cols: textual, sig: 'box' })
  if (textual.length === 1) return void units.push({ kind: 'section', main: textual[0] })
  // due colonne di testo: la seconda va a lato
  units.push({ kind: 'section', main: textual[0], aside: textual[1] })
}

// ---------- estrazione dei testi ----------
type Parts = { cue?: string; heading?: string; rest: Element[] }

/** Separa etichetta (riga breve in alto) e titolo dal resto del contenuto di una colonna. */
function splitHead(el: Element): Parts {
  const blocks = leafBlocks(el)
  const parts: Parts = { rest: blocks }
  let i = 0
  const tag = (b?: Element) => b?.tagName || ''
  const isHeadingTag = (b?: Element) => /^H[1-4]$/.test(tag(b))
  const isLabel = (b?: Element) => !!b && norm(b.textContent).length <= 45 && (/^H[5-6]$/.test(tag(b)) || /uppercase|titolett/.test((b.className || '') + ' ' + (b.parentElement?.className || '')) || isShouting(norm(b.textContent)))
  if (blocks.length > 1 && isLabel(blocks[0]) && (isHeadingTag(blocks[1]) || norm(blocks[1].textContent).length <= 140)) {
    parts.cue = norm(blocks[0].textContent)
    i = 1
  }
  const h = blocks[i]
  const strongOnly = h && tag(h) === 'P' && h.children.length === 1 && /^(STRONG|B)$/.test(h.children[0].tagName) && norm(h.children[0].textContent) === norm(h.textContent)
  if (h && (isHeadingTag(h) || /^H[5-6]$/.test(tag(h)) || strongOnly) && norm(h.textContent).length <= 160 && (blocks.length > i + 1 || isHeadingTag(h) || blocks.length === 1)) {
    parts.heading = norm(h.textContent)
    i++
  } else if (!parts.cue && h && isLabel(h) && blocks.length > i + 1) {
    parts.heading = norm(h.textContent)
    i++
  }
  parts.rest = blocks.slice(i)
  // con un solo blocco "etichetta" e nient'altro, l'etichetta fa da titolo
  if (parts.cue && !parts.heading) {
    parts.heading = parts.cue
    parts.cue = undefined
  }
  return parts
}

/** HTML di una colonna senza etichetta e titolo già estratti. */
function bodyHtml(el: Element, parts: Parts) {
  const clone = el.cloneNode(true) as Element
  // togliamo dal clone i blocchi usati come etichetta o titolo, confrontando il testo
  const used = new Set([parts.cue, parts.heading].filter(Boolean).map(norm))
  for (const b of leafBlocks(clone)) {
    const t = norm(b.textContent)
    if (used.has(t)) {
      used.delete(t)
      b.remove()
    }
  }
  return clone.innerHTML
}

function absToRel(href: string, wpBase: string) {
  if (href.startsWith(wpBase)) return href.slice(wpBase.length) || '/'
  return href
}

function linkOf(el: Element, wpBase: string) {
  const a = Array.from(el.querySelectorAll('a[href]')).find((x) => {
    const h = x.getAttribute('href') || ''
    return h && h !== '#' && !h.startsWith('javascript')
  })
  return a ? absToRel(a.getAttribute('href')!, wpBase) : undefined
}

// ---------- costruzione dei blocchi ----------
export async function buildLayout(html: string, pagePath: string, h: LayoutHelpers) {
  html = html.replace(/<style[\s\S]*?<\/style>/gi, '').replace(/<script[\s\S]*?<\/script>/gi, '')
  const doc = new JSDOM(`<!doctype html><body>${html}</body>`, { virtualConsole: vc }).window.document
  // Flatsome duplica alcuni elementi per il telefono: teniamo la versione desktop
  doc.querySelectorAll('.show-for-small, form, .div_form_container_mobile, .loading-spin, .video-overlay').forEach((e) => e.remove())
  // paragrafi spezzati con <br> (elenchi scritti a mano): un paragrafo per riga
  doc.querySelectorAll('p').forEach((p) => {
    if (p.querySelectorAll('br').length < 2) return
    const lines = p.innerHTML.split(/<br\s*\/?>/i).map((x) => x.trim()).filter((x) => x.replace(/<[^>]+>/g, '').trim())
    if (lines.length < 2) return
    const frag = doc.createDocumentFragment()
    for (const l of lines) {
      const np = doc.createElement('p')
      np.innerHTML = l
      frag.appendChild(np)
    }
    p.replaceWith(frag)
  })
  // un <br> finale dentro un titolo non serve
  doc.querySelectorAll('h1,h2,h3,h4,h5,h6').forEach((x) => x.querySelectorAll('br').forEach((b) => !b.nextSibling?.textContent?.trim() && b.remove()))

  // correzioni dell'audit per questa pagina (scripts/corrections.ts)
  const fix = corrections[pagePath]
  fix?.dom?.(doc)
  for (const m of applyFixes(doc, fix?.fixes)) h.note?.(`${pagePath}: correzione non applicata, testo non trovato: "${m}"`)
  bulletsToLists(doc)
  await pruneLinks(doc, h.resolveLink, (m) => h.note?.(`${pagePath}: ${m}`))
  // i video di sfondo fuori dal banner d'apertura erano decorativi: il video della pagina è quello dell'apertura
  const firstBanner = doc.querySelector('.banner')
  doc.querySelectorAll('video').forEach((v) => !firstBanner?.contains(v) && v.remove())

  const units = readUnits(doc.body)
  const blocks: any[] = []
  const where = `layout ${pagePath}`

  const richOrNull = async (htmlStr: string) => {
    if (!norm(htmlStr.replace(/<[^>]+>/g, ' ')) && !/<img/i.test(htmlStr)) return null
    const state = await h.toLexical(htmlStr, where)
    return state?.root?.children?.length ? state : null
  }

  for (let k = 0; k < units.length; k++) {
    const u = units[k]

    if (u.kind === 'hero') {
      const layer = u.el.querySelector('.banner-layers') || u.el
      const parts = leafBlocks(layer)
      let i = parts.findIndex((b) => /^H[1-3]$/.test(b.tagName))
      if (i < 0) i = 0
      const cue = i > 0 ? norm(parts[i - 1].textContent) : undefined
      const heading = parts[i] ? sentenceCase(norm(parts[i].textContent)) : ''
      const intro = parts.slice(i + 1, i + 3).map((b) => norm(b.textContent)).join(' ')
      const img = imagesOf(u.el)[0]
      const video = u.el.querySelector('video source')?.getAttribute('src') || undefined
      const actions = Array.from(layer.querySelectorAll('a.button[href]'))
        .map((a, n) => ({ label: norm(a.textContent), href: absToRel(a.getAttribute('href')!, h.wpBase), priority: n ? 'secondary' : 'primary' }))
        .filter((a) => a.label && a.href !== '#')
      if (!heading) continue
      blocks.push({
        blockType: 'hero',
        cue: cue && sentenceCase(cue),
        heading,
        intro: intro || undefined,
        image: img && !fix?.noImage ? await h.image(img.src, img.alt) : undefined,
        // il video del banner si scarica in Payload come le immagini
        videoFile: video && !fix?.noVideo ? await h.image(video, '') : undefined,
        video,
        actions,
      })
      continue
    }

    if (u.kind === 'buttons') {
      const acts = u.links.map((l, n) => ({ label: sentenceCase(l.label), href: absToRel(l.href, h.wpBase), priority: n ? 'secondary' : 'primary' }))
      if (!acts.length) continue
      const prev = blocks[blocks.length - 1]
      if (prev?.blockType === 'section' && !prev.actions?.length) prev.actions = acts
      else if (prev?.blockType === 'hero' && !prev.actions?.length) prev.actions = acts
      else blocks.push({ blockType: 'section', actions: acts })
      continue
    }

    if (u.kind === 'section') {
      const parts = splitHead(u.main.el)
      const next = units[k + 1]
      const restText = parts.rest.map((b) => norm(b.textContent)).join(' ')
      // una sezione breve subito prima di un gruppo di schede, immagini o righe immagine+testo ne diventa il titolo
      if (!u.aside && next && ['cards', 'gallery', 'features'].includes(next.kind) && parts.heading && !u.main.imgs.length && (next.kind === 'cards' ? restText.length < 320 : !restText)) {
        ;(next as any).head = { cue: parts.cue, heading: parts.heading, intro: restText || undefined }
        continue
      }
      const body = await richOrNull(bodyHtml(u.main.el, parts))
      // colonna a lato fatta di voci numerate (01 Business Continuity, 02 …) → elenco di capacità sotto il testo
      let numberedAside: { position: string; title: string; href?: string }[] | null = null
      if (u.aside) {
        const t = leafBlocks(u.aside.el).map((b) => norm(b.textContent))
        const pairs: { position: string; title: string; href?: string }[] = []
        for (let j = 0; j < t.length; j++) {
          const m = /^(\d{2})\s*(.*)$/.exec(t[j])
          if (!m) continue
          const title = m[2] || t[j + 1] || ''
          if (!m[2]) j++
          if (title) pairs.push({ position: m[1], title, href: h.findPage(title) })
        }
        if (pairs.length >= 3) numberedAside = pairs
      }
      let aside = null
      let image
      if (u.aside && !numberedAside) {
        if (isImageOnly(u.aside)) image = await h.image(u.aside.imgs[0].src, u.aside.imgs[0].alt)
        else aside = await richOrNull(u.aside.el.innerHTML)
      }
      if (!body && !parts.heading && !aside) continue
      blocks.push({
        blockType: 'section',
        cue: parts.cue && sentenceCase(parts.cue),
        heading: parts.heading && sentenceCase(parts.heading),
        body,
        aside,
        image,
      })
      if (numberedAside) blocks.push({ blockType: 'cards', variant: 'capabilities', items: numberedAside })
      continue
    }

    if (u.kind === 'feature') {
      // righe immagine + testo consecutive → un solo blocco
      const run: Extract<Unit, { kind: 'feature' }>[] = [u]
      while (units[k + 1]?.kind === 'feature' && !(units[k + 1] as any).head) run.push(units[++k] as any)
      const items = []
      for (const f of run) {
        const parts = splitHead(f.text.el)
        const textEl = f.text.el
        const img = f.image.imgs[0]
        // se immagine e testo stanno nella stessa colonna, l'immagine non va ripetuta nel testo
        const htmlBody = f.image === f.text ? bodyHtml(textEl, parts).replace(/<img[^>]*>/gi, '') : bodyHtml(textEl, parts)
        items.push({
          image: img ? await h.image(img.src, img.alt) : undefined,
          cue: parts.cue && sentenceCase(parts.cue),
          heading: parts.heading && sentenceCase(parts.heading),
          body: await richOrNull(htmlBody),
          // se il testo ha già i suoi link non aggiungiamo un "Approfondisci" in più
          href: linkOf(textEl, h.wpBase) ? undefined : parts.heading ? h.findPage(parts.heading) : undefined,
        })
      }
      const fh = (u as any).head as { cue?: string; heading?: string } | undefined
      blocks.push({ blockType: 'features', cue: fh?.cue && sentenceCase(fh.cue), heading: fh?.heading && sentenceCase(fh.heading), items })
      continue
    }

    if (u.kind === 'cards') {
      const run: Extract<Unit, { kind: 'cards' }>[] = [u]
      while (units[k + 1]?.kind === 'cards' && !(units[k + 1] as any).head && sameFamily(units[k + 1] as any, u)) run.push(units[++k] as any)
      const cols = run.flatMap((r) => r.cols)
      const head = (u as any).head as { cue?: string; heading?: string; intro?: string } | undefined
      // una colonna molto più lunga delle altre, in testa al gruppo, è l'introduzione
      let intro = head?.intro
      let heading = head?.heading
      const lens = cols.map((c) => c.text.length).sort((a, b) => a - b)
      const median = lens[Math.floor(lens.length / 2)]
      if (cols.length > 3 && cols[0].text.length > median * 1.6 && cols[0].text.length > 180 && !cols[0].imgs.length && !/^\d/.test(cols[0].text)) {
        const p = splitHead(cols.shift()!.el)
        heading = heading ?? p.heading ?? p.cue
        intro = p.rest.map((b) => norm(b.textContent)).join(' ')
      }
      const items: { position?: string; title: string; body?: string; image?: number | string | null; href?: string }[] = []
      for (const c of cols) {
        const lb = leafBlocks(c.el)
        const t = lb.map((b) => norm(b.textContent))
        let position: string | undefined
        // etichetta in h5/h6 seguita da un titolo (es. ruolo e nome nelle schede delle persone)
        if (t.length > 1 && /^H[5-6]$/.test(lb[0].tagName) && /^H[1-4]$/.test(lb[1].tagName) && t[0].length <= 60) position = sentenceCase(t.shift()!)
        if (!position && t.length > 1 && /^(\d{1,2}|(19|20)\d{2}|\d+\+?|QC\d|Funzionalità \d+)$/i.test(t[0])) position = t.shift()
        // "Funzionalità 02 Funzionalità 02 Gestione…": doppioni del page builder
        while (t.length > 1 && t[0] === position) t.shift()
        if (!position && t.length >= 3 && t[0].length <= 40 && isShouting(t[0])) position = sentenceCase(t.shift()!)
        let title = t.shift() || ''
        let body = t.join('\n\n')
        if (title.length > 140 && !body) {
          body = title
          title = ''
        }
        const img = c.imgs[0]
        items.push({
          position,
          title: sentenceCase(title),
          body: body || undefined,
          image: img ? await h.image(img.src, img.alt) : undefined,
          href: linkOf(c.el, h.wpBase) ?? (title ? h.findPage(title) : undefined),
        })
      }
      // la stessa intestazione ripetuta su tutte le schede è un'etichetta, il titolo vero viene dopo
      if (items.length > 1 && items.every((it) => it.title && it.title === items[0].title && it.body && !it.position)) {
        for (const it of items) {
          const [first, ...rest] = it.body!.split(/\n\n/)
          it.position = it.title
          it.title = first
          it.body = rest.join('\n\n') || undefined
        }
      }
      const numbered = items.every((it) => it.position && /^\d{1,2}$/.test(it.position)) && items.every((it) => !it.body || it.body.length < 200)
      const withImages = items.filter((it) => it.image).length >= items.length / 2
      const people = withImages && pagePath === '/top-management/'
      blocks.push({
        blockType: 'cards',
        cue: head?.cue && sentenceCase(head.cue),
        heading: heading && sentenceCase(heading),
        intro,
        variant: numbered ? 'capabilities' : people ? 'people' : withImages ? 'media' : 'boxes',
        items,
      })
      continue
    }

    if (u.kind === 'gallery') {
      const run: Extract<Unit, { kind: 'gallery' }>[] = [u]
      while (units[k + 1]?.kind === 'gallery' && !(units[k + 1] as any).head) run.push(units[++k] as any)
      const images: { image: number | string }[] = []
      for (const c of run.flatMap((r) => r.cols)) {
        for (const im of c.imgs) {
          const id = await h.image(im.src, im.alt)
          if (id && !images.some((x) => x.image === id)) images.push({ image: id })
        }
      }
      const gh = (u as any).head as { cue?: string; heading?: string } | undefined
      if (images.length) blocks.push({ blockType: 'gallery', cue: gh?.cue && sentenceCase(gh.cue), heading: gh?.heading && sentenceCase(gh.heading), images })
    }
  }
  // apertura: titoli e sottotitoli corretti dall'audit
  if (fix?.hero) {
    const hero = blocks.find((b) => b.blockType === 'hero')
    if (hero) Object.assign(hero, Object.fromEntries(Object.entries(fix.hero).filter(([, v]) => v)))
    else blocks.unshift({ blockType: 'hero', ...fix.hero })
  }
  sortTimeline(blocks)
  return fix?.blocks ? fix.blocks(blocks) : blocks
}

/** Schede con un anno come etichetta (la timeline di A success story): in ordine cronologico (punto 22). */
function sortTimeline(blocks: any[]) {
  for (const b of blocks) {
    const items = b.blockType === 'cards' ? b.items : null
    if (!items?.length || !items.every((it: any) => /^(19|20)\d{2}$/.test(it.position || ''))) continue
    // in una timeline il testo di ogni tappa è descrizione, non titolo: stesso aspetto per tutte
    for (const it of items) {
      const text = [it.title, it.body].filter(Boolean).join(' ')
      it.title = ''
      it.body = text || undefined
    }
    b.items = items.map((it: any, i: number) => [it, i] as const).sort((x: any, y: any) => Number(x[0].position) - Number(y[0].position) || x[1] - y[1]).map((x: any) => x[0])
  }
}

function sameFamily(a: { sig: string; cols: Col[] }, b: { sig: string; cols: Col[] }) {
  const numbered = (u: { cols: Col[] }) => u.cols.every((c) => /^\d{1,2}\b/.test(c.text))
  if (numbered(a) !== numbered(b)) return false
  const withImages = (u: { cols: Col[] }) => u.cols.filter((c) => c.imgs.length).length >= u.cols.length / 2
  if (withImages(a) !== withImages(b)) return false
  if (a.cols.every(isBox) && b.cols.filter(isBox).length >= b.cols.length - 1) return true
  const fam = (s: string) => s.split(',')[0].replace(/_link$/, '')
  return fam(a.sig) === fam(b.sig) || a.sig.split(',').some((x) => b.sig.split(',').includes(x) && x !== 'x')
}

// Pagine dove l'invito finale non serve (testi legali, pagine di servizio)
const NO_CTA = /^\/(privacy-and-policy|policy-cybersecurity|whistleblowing|accessibility|code-of-ethics|organizational-model|workplace-safety|annual-report|sustainability-report|consulting|newsletter)\//

export function closingCta(pagePath: string) {
  if (NO_CTA.test(pagePath)) return null
  const careers = /^\/(recruitment|job-positions|live-in-teleconsys|openacademy|gender-equality)\//.test(pagePath)
  return careers
    ? {
        blockType: 'cta',
        heading: 'Entra a far parte del nostro mondo',
        body: 'Offriamo opportunità di crescita e programmi formativi per valorizzare i talenti.',
        actions: [
          { label: 'Vedi le posizioni aperte', href: '/job-positions/', priority: 'primary' },
          { label: 'Come selezioniamo', href: '/recruitment/', priority: 'secondary' },
        ],
      }
    : {
        blockType: 'cta',
        heading: 'Raccontaci il prossimo progetto',
        body: 'Combiniamo innovazione e affidabilità per creare valore in ogni progetto.',
        actions: [
          { label: 'Richiedi una consulenza', href: '/consulting/', priority: 'primary' },
          { label: 'Esplora le aree', href: '/#offerta', priority: 'secondary' },
        ],
      }
}
