import { JSDOM, VirtualConsole } from 'jsdom'

// Lettura degli articoli del vecchio magazine (HubSpot CMS).
const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre']
function parseItalianDate(s: string) {
  const m = /(\d{1,2})\s+([a-zà]+)\s+(\d{4})/i.exec(s || '')
  if (!m) return undefined
  const month = MESI.indexOf(m[2].toLowerCase())
  return month < 0 ? undefined : new Date(Date.UTC(+m[3], month, +m[1], 9)).toISOString()
}

export function parseMagazineArticle(html: string) {
  const doc = new JSDOM(html, { virtualConsole: new VirtualConsole() }).window.document
  const body = doc.querySelector('#hs_cos_wrapper_post_body')
  if (!body) return null
  body.querySelectorAll('script, style, .hs-cta-wrapper, [id^="hs-cta"]').forEach((el: Element) => el.remove())
  body.innerHTML = body.innerHTML.replace(/<!--more-->/g, '')
  return {
    title: doc.querySelector('h1.post-title')?.textContent?.trim() || doc.title,
    date: parseItalianDate(doc.querySelector('.post-meta-date .pm-value')?.textContent || ''),
    hero: doc.querySelector('img.hs-featured-image')?.getAttribute('src') || null,
    heroAlt: doc.querySelector('img.hs-featured-image')?.getAttribute('alt') || '',
    html: body.innerHTML,
    textLength: (body.textContent || '').replace(/\s+/g, ' ').trim().length,
  }
}

