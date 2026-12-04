import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import { notFound, permanentRedirect } from 'next/navigation'

import { ArticleView, ListingView, PageView } from '@/components/views'
import { listingVideoPaths } from '@/lib/home'
import { italianOnlyPaths, localizeLinks, type Locale } from '@/lib/i18n'
import { italianOnlyPostPaths } from '@/lib/locale-server'
import { mediaInfo } from '@/lib/strati-data'
import { payloadClient } from '@/lib/payload'
import { withPublished } from '@/lib/published'
import type { Page } from '@/payload-types'


// Un solo punto di ingresso per tutti gli URL, come in WordPress:
// prima una pagina con quel percorso (anche annidato), poi un articolo con quello slug.
async function resolve(slug: string[], locale: Locale = 'it') {
  const payload = await payloadClient()
  const path = `/${slug.map(decodeURIComponent).join('/')}/`
  const page = await payload.find({ collection: 'pages', where: { path: { equals: path } }, limit: 1, depth: 2, locale, fallbackLocale: 'it' })
  if (page.docs[0]) return { page: page.docs[0], payload }
  if (slug.length === 1) {
    // in anteprima (pulsante dell'admin) si legge l'ultima bozza; altrimenti solo gli articoli pubblicati
    const preview = (await draftMode()).isEnabled
    const post = await payload.find({
      collection: 'posts',
      where: withPublished({ slug: { equals: slug[0] } }, preview),
      draft: preview,
      limit: 1,
      depth: 1,
    })
    if (post.docs[0]) return { post: post.docs[0], payload }
  }
  return { payload }
}

export async function pathMetadata(slug: string[], locale: Locale): Promise<Metadata> {
  const { page, post } = await resolve(slug, locale)
  const doc = page ?? post
  if (!doc) return {}
  const path = `/${slug.join('/')}/`
  // le pagine tradotte dichiarano la versione nell'altra lingua (hreflang); gli Insights solo italiani no
  const both = !!page && !italianOnlyPaths.includes(path)
  const alternates = both ? { languages: { it: path, en: `/en${path}`, 'x-default': path } } : undefined
  // in inglese il titolo SEO italiano non serve: si usa il titolo tradotto della pagina
  if (locale === 'en') return { title: doc.title, alternates }
  return { title: doc.meta?.title?.replace(/ – Teleconsys$/, '') || doc.title, description: doc.meta?.description || undefined, alternates }
}

export async function PathPage({ slug, locale }: { slug: string[]; locale: Locale }) {
  const path = `/${slug.join('/')}/`
  // Insights e articoli esistono solo in italiano: da /en/ si torna alla versione italiana
  if (locale === 'en' && (italianOnlyPaths.includes(path) || (slug.length === 1 && (await italianOnlyPostPaths()).has(path)))) permanentRedirect(path)
  const { page: rawPage, post, payload } = await resolve(slug, locale)
  const page = rawPage ? localizeLinks(rawPage, locale, await italianOnlyPostPaths()) : rawPage

  if (post) {
    const related = await payload.find({
      collection: 'posts',
      where: withPublished({ and: [{ category: { equals: (post.category as any)?.id ?? post.category } }, { id: { not_equals: post.id } }] }),
      sort: '-publishedAt',
      limit: 3,
      depth: 1,
    })
    return <ArticleView post={post} related={related.docs} />
  }
  if (!page) notFound()

  if (page.slug === 'news' || page.slug === 'magazine') {
    const cat = await payload.find({ collection: 'categories', where: { slug: { equals: page.slug } }, limit: 1 })
    const posts = cat.docs[0]
      ? await payload.find({ collection: 'posts', where: withPublished({ category: { equals: cat.docs[0].id } }), sort: '-publishedAt', limit: 300, depth: 1 })
      : null
    const vid = await payload.find({ collection: 'media', where: { wpPath: { equals: listingVideoPaths[page.slug] } }, limit: 1, depth: 0 })
    return <ListingView page={page} posts={posts?.docs ?? []} kind={page.slug} video={mediaInfo(vid.docs[0]) ?? undefined} />
  }

  // Briciole di pane dalla gerarchia delle pagine (nested docs).
  const crumbs = ((page as any).breadcrumbs as { label?: string; url?: string; doc?: string | number | Page }[] | undefined)?.map(
    (b, i, all) => ({ label: b.label || '', href: i < all.length - 1 ? b.url : undefined }),
  ) ?? [{ label: page.title }]
  // in inglese le ancore delle sezioni restano quelle italiane: si leggono i titoli dei blocchi in italiano
  let anchors: (string | null)[] | undefined
  if (locale === 'en') {
    const it = await payload.findByID({ collection: 'pages', id: page.id, depth: 0, locale: 'it' })
    anchors = (it.layout ?? []).map((b: any) => b.heading || b.cue || null)
  }
  return <PageView page={page} crumbs={crumbs} locale={locale} anchors={anchors} />
}
