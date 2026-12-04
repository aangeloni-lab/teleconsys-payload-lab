import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import { notFound } from 'next/navigation'

import { ArticleView, ListingView, PageView } from '@/components/views'
import { listingVideoPaths } from '@/lib/home'
import { mediaInfo } from '@/lib/strati-data'
import { payloadClient } from '@/lib/payload'
import { withPublished } from '@/lib/published'
import type { Page } from '@/payload-types'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ slug: string[] }> }

// Un solo punto di ingresso per tutti gli URL, come in WordPress:
// prima una pagina con quel percorso (anche annidato), poi un articolo con quello slug.
async function resolve(slug: string[]) {
  const payload = await payloadClient()
  const path = `/${slug.map(decodeURIComponent).join('/')}/`
  const page = await payload.find({ collection: 'pages', where: { path: { equals: path } }, limit: 1, depth: 2 })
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

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const { page, post } = await resolve(slug)
  const doc = page ?? post
  if (!doc) return {}
  return { title: doc.meta?.title?.replace(/ – Teleconsys$/, '') || doc.title, description: doc.meta?.description || undefined }
}

export default async function CatchAll({ params }: Props) {
  const { slug } = await params
  const { page, post, payload } = await resolve(slug)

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
  return <PageView page={page} crumbs={crumbs} />
}
