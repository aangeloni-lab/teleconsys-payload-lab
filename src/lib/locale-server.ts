import { headers } from 'next/headers'

import { italianOnlyPaths, localizeHref, stripLocale, type Locale } from './i18n'
import { payloadClient } from './payload'

/** Lingua della richiesta corrente: la imposta il proxy (intestazione x-locale) per gli indirizzi /en/. */
export async function getLocale(): Promise<Locale> {
  return (await headers()).get('x-locale') === 'en' ? 'en' : 'it'
}

let postPaths: { at: number; set: Set<string> } | null = null
/** Percorsi degli articoli (solo italiani): i collegamenti dalla versione inglese non prendono /en. */
export async function italianOnlyPostPaths(): Promise<Set<string>> {
  if (postPaths && Date.now() - postPaths.at < 60_000) return postPaths.set
  const payload = await payloadClient()
  const res = await payload.find({ collection: 'posts', limit: 0, pagination: false, depth: 0, select: { slug: true } as any })
  const set = new Set(res.docs.map((d: any) => `/${d.slug}/`))
  postPaths = { at: Date.now(), set }
  return set
}

/**
 * Indirizzi della pagina corrente nelle due lingue, per il selettore e per l'invito a passare all'inglese.
 * `en` è null quando la pagina esiste solo in italiano (Insights e articoli).
 */
export async function languageLinks(): Promise<{ locale: Locale; it: string; en: string | null }> {
  const h = await headers()
  const locale: Locale = h.get('x-locale') === 'en' ? 'en' : 'it'
  const it = stripLocale(h.get('x-path') || '/')
  const withSlash = it.endsWith('/') ? it : `${it}/`
  const italianOnly = italianOnlyPaths.includes(withSlash) || (await italianOnlyPostPaths()).has(withSlash)
  return { locale, it, en: italianOnly ? null : localizeHref(it, 'en') }
}
