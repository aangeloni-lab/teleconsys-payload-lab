import type { Category, Media, Post } from '@/payload-types'
import type { ContentEntry } from './types'

export const fmtDate = (d?: string | null, locale: 'it' | 'en' = 'it') =>
  d
    ? new Date(d).toLocaleDateString(locale === 'en' ? 'en-GB' : 'it-IT', { day: 'numeric', month: 'long', year: 'numeric' })
    : ''

export const mediaInfo = (m: unknown) => {
  const media = m as (Media & { focalX?: number | null; focalY?: number | null }) | null | undefined
  if (!media || typeof media !== 'object' || !media.url) return null
  // punto focale scelto nell'admin: guida i ritagli (object-position) quando la foto non entra intera
  const position = media.focalX != null && media.focalY != null ? `${media.focalX}% ${media.focalY}%` : undefined
  return { url: media.url, alt: media.alt || '', position }
}

const kindOf = (post: Post): ContentEntry['kind'] =>
  ((post.category as Category | null)?.slug === 'news' ? 'News' : 'Magazine')

// Sommario delle schede: gli estratti di WordPress a volte sono l'intero testo.
export const shorten = (s: string, max = 220) => {
  const t = (s || '').replace(/\s+/g, ' ').trim()
  if (t.length <= max) return t
  const cut = t.slice(0, max)
  return cut.slice(0, cut.lastIndexOf(' ')).replace(/[,.;:–-]+$/, '') + '…'
}

export const toEntry = (post: Post, locale: 'it' | 'en' = 'it'): ContentEntry => ({
  kind: kindOf(post),
  title: post.title,
  summary: shorten(post.excerpt || ''),
  href: `/${post.slug}/`,
  image: mediaInfo(post.heroImage),
  meta: fmtDate(post.publishedAt, locale),
})

// Testo semplice di un nodo Lexical (per indice dei contenuti e tempo di lettura).
export const textOf = (node: any): string =>
  node?.text ?? (Array.isArray(node?.children) ? node.children.map(textOf).join('') : '')

export const slugify = (s: string) =>
  s
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60)

export function outline(content: any) {
  const nodes: any[] = content?.root?.children ?? []
  const toc = nodes
    .filter((n) => n.type === 'heading' && n.tag === 'h2')
    .map((n) => ({ id: slugify(textOf(n)), label: textOf(n).trim() }))
    .filter((h) => h.label)
  const words = nodes.map(textOf).join(' ').split(/\s+/).filter(Boolean).length
  return { toc, minutes: Math.max(1, Math.round(words / 200)) }
}
