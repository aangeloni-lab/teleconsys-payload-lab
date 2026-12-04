import { HighlightsCarousel } from '@/components/home/HighlightsCarousel'
import { CaseStudy, Needs, NewsletterBand, Products, Proofs, Spotlight } from '@/components/home/HomeSections'
import { RenderBlocks } from '@/components/blocks/RenderBlocks'
import { allHomeAssetPaths, homeAssetPaths, homeLayout } from '@/lib/home'
import { homeDefaults, homeDefaultsEn } from '@/lib/home-defaults'
import { localizeLinks, type Locale } from '@/lib/i18n'
import { italianOnlyPostPaths } from '@/lib/locale-server'
import { payloadClient } from '@/lib/payload'
import { publishedOnly } from '@/lib/published'
import { mediaInfo, toEntry } from '@/lib/strati-data'

const nonEmpty = <T,>(v: T[] | null | undefined, fallback: T[]) => (v && v.length ? v : fallback)

/** Home in una delle due lingue: /(it) e /en/ usano lo stesso componente. */
export async function HomePage({ locale }: { locale: Locale }) {
  const payload = await payloadClient()
  const loc = { locale, fallbackLocale: 'it' as const }
  const now = new Date().toISOString()
  const [latest, files, highlights, settings] = await Promise.all([
    payload.find({ collection: 'posts', where: publishedOnly, sort: '-publishedAt', limit: 4, depth: 1 }),
    payload.find({ collection: 'media', where: { wpPath: { in: allHomeAssetPaths } }, limit: 20, depth: 0, ...loc }),
    // schede "In evidenza" attive e nel loro periodo di visibilità
    payload.find({
      collection: 'highlights',
      depth: 1,
      limit: 8,
      sort: 'order',
      ...loc,
      where: {
        and: [
          { active: { equals: true } },
          { or: [{ startsAt: { exists: false } }, { startsAt: { less_than_equal: now } }] },
          { or: [{ endsAt: { exists: false } }, { endsAt: { greater_than_equal: now } }] },
        ],
      },
    }),
    payload.findGlobal({ slug: 'home-settings', depth: 1, ...loc }),
  ])
  const pick = (p: string) => mediaInfo(files.docs.find((d) => d.wpPath === p)) ?? undefined
  const list = (ps: string[]) => ps.map(pick).filter((m): m is NonNullable<typeof m> => !!m)
  const assets = {
    heroVideo: pick(homeAssetPaths.heroVideo),
    wave: pick(homeAssetPaths.wave),
    metalab: list(homeAssetPaths.metalab),
    areas: list(homeAssetPaths.areas),
    people: list(homeAssetPaths.people),
  }
  const italianOnly = await italianOnlyPostPaths()
  const L = <T,>(v: T) => localizeLinks(v, locale, italianOnly)
  const blocks = L(homeLayout(latest.docs.map((d) => toEntry(d, locale)), assets, locale))
  const block = (id: string) => blocks.filter((b) => b.id === id)

  // immagini predefinite, cercate per nome file quando nell'admin non ne è scelta una
  const byName = async (filename: string) =>
    mediaInfo((await payload.find({ collection: 'media', where: { filename: { equals: filename } }, limit: 1, depth: 0, ...loc })).docs[0])

  const sp = L(settings.spotlight ?? {})
  const d = L(locale === 'en' ? homeDefaultsEn : homeDefaults)
  const spotlightImage = mediaInfo(sp.image) ?? (await byName(d.spotlight.imageFile))
  const cs = L(settings.caseStudy ?? {})
  const caseImage = mediaInfo(cs.image) ?? (await byName(d.caseStudy.imageFile))

  return (
    <>
      <RenderBlocks blocks={block('hero')} />
      <HighlightsCarousel
        locale={locale}
        slides={L(highlights.docs).map((h) => ({
          id: h.id,
          kind: h.kind,
          title: h.title,
          text: h.text,
          image: mediaInfo(h.image),
          ctaLabel: h.ctaLabel,
          href: h.href,
        }))}
      />
      <RenderBlocks blocks={block('numeri')} />
      <Proofs locale={locale} items={nonEmpty(settings.proofs?.map((p) => p.text), d.proofs)} />
      <Spotlight
        locale={locale}
        name={sp.name || d.spotlight.name}
        tagline={sp.tagline || d.spotlight.tagline}
        points={nonEmpty(sp.points?.map((p) => p.text), d.spotlight.points)}
        awards={sp.awards || d.spotlight.awards}
        image={spotlightImage}
        href={sp.href || d.spotlight.href}
        demoHref={sp.demoHref || d.spotlight.demoHref}
      />
      <Needs
        locale={locale}
        items={nonEmpty(
          L(settings.needs)?.map((n) => ({ question: n.question, answer: n.answer ?? undefined, linkLabel: n.linkLabel ?? undefined, href: n.href ?? undefined })),
          d.needs,
        )}
      />
      <Products locale={locale} items={nonEmpty(L(settings.products)?.map((p) => ({ name: p.name, text: p.text ?? undefined, href: p.href ?? undefined })), d.products)} />
      <CaseStudy locale={locale} title={cs.title || d.caseStudy.title} text={cs.text || d.caseStudy.text} image={caseImage} href={cs.href || d.caseStudy.href} />
      <RenderBlocks blocks={block('insights')} />
      <NewsletterBand locale={locale} />
      <RenderBlocks blocks={block('contatto')} />
    </>
  )
}
