import Link from 'next/link'
import React from 'react'

import { Hero } from '@/components/blocks/Hero'
import { HubspotForm } from '@/components/HubspotForm'
import { Section, SectionHead } from '@/components/Section'
import { EntryCard } from '@/components/blocks/ContentList'
import { LayoutBlocks } from '@/components/LayoutBlocks'
import { RichContent } from '@/components/RichContent'
import { contactHref } from '@/lib/nav'
import { localizeHref, t, type Locale } from '@/lib/i18n'
import { fmtDate, mediaInfo, outline, toEntry } from '@/lib/strati-data'
import type { Category, Page, Post } from '@/payload-types'

type Crumb = { label: string; href?: string }

// Le note di migrazione restano nell'admin (barra laterale) e non compaiono più sulle pagine.
function MigrationNote(_: { text?: string | null }) {
  return null
}

// Modello articolo Strati, con dati reali.
export function ArticleView({ post, related }: { post: Post; related: Post[] }) {
  const cat = post.category as Category | null
  const section = cat?.slug === 'news' ? { label: 'News', href: '/news/' } : { label: 'Magazine', href: '/magazine/' }
  const hero = mediaInfo(post.heroImage)
  const { toc, minutes } = outline(post.content)
  // La copertina di solito è anche la prima immagine del testo: in pagina la mostriamo una volta sola.
  const heroId = typeof post.heroImage === 'object' ? post.heroImage?.id : post.heroImage
  const content = post.content as any
  const body =
    content && heroId
      ? {
          ...content,
          root: {
            ...content.root,
            children: (() => {
              let skipped = false
              return content.root.children.filter((n: any) => {
                const id = typeof n.value === 'object' ? n.value?.id : n.value
                if (!skipped && n.type === 'upload' && id === heroId) return !(skipped = true)
                return true
              })
            })(),
          },
        }
      : content
  return (
    <article className="article-page">
      <header className="article-hero surface-base">
        <div className="container">
          <nav aria-label="Percorso" className="breadcrumbs">
            <ol>
              <li><Link href="/">Home</Link></li>
              <li><Link href={section.href}>{section.label}</Link></li>
            </ol>
          </nav>
          <p className="hero__cue">{section.label}</p>
          <h1 id="page-title" className="article-hero__title">{post.title}</h1>
          <dl className="article-meta">
            <div><dt>Pubblicato</dt><dd>{fmtDate(post.publishedAt)}</dd></div>
            <div><dt>Lettura</dt><dd>{minutes} min</dd></div>
          </dl>
        </div>
        {hero && (
          <div className="container">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="article-hero__media article-hero__media--img" src={hero.url} alt={hero.alt} />
          </div>
        )}
      </header>

      <div className={`container article-layout ${toc.length < 2 ? 'article-layout--single' : ''}`}>
        {toc.length >= 2 && (
          <aside className="article-toc" aria-labelledby="toc-title">
            <h2 id="toc-title" className="article-toc__title">In questo articolo</h2>
            <ol>
              {toc.map((h) => (
                <li key={h.id}><a href={`#${h.id}`}>{h.label}</a></li>
              ))}
            </ol>
          </aside>
        )}
        <div className="article-body">
          <MigrationNote text={post.migrationNotes} />
          <RichContent data={body} />
          <div className="article-end">
            <p>Ti interessa approfondire questi temi con noi?</p>
            <div className="actions">
              <Link href={contactHref} className="btn btn--primary">Richiedi una consulenza</Link>
              <Link href="/newsletter/" className="btn btn--secondary">Iscriviti alla newsletter</Link>
            </div>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="section surface-raised" aria-labelledby="correlati-title">
          <div className="container">
            <div className="section-head">
              <h2 id="correlati-title" className="section-head__title">Continua a leggere</h2>
            </div>
            <div className="related">
              {related.map((p) => (
                <EntryCard key={p.id} entry={toEntry(p)} />
              ))}
            </div>
          </div>
        </section>
      )}
    </article>
  )
}

// Elenchi /news/ e /magazine/: stesso aspetto degli Insights di Strati, sugli indirizzi attuali.
export function ListingView({ page, posts, kind, video }: { page: Page; posts: Post[]; kind: 'news' | 'magazine'; video?: { url: string } }) {
  const label = kind === 'news' ? 'News' : 'Magazine'
  return (
    <>
      <Hero
        block={{
          id: 'hero',
          blockType: 'hero',
          variant: 'page',
          breadcrumbs: [{ label: 'Home', href: '/' }, { label }],
          heading: label,
          intro:
            kind === 'news'
              ? 'Notizie, progetti, eventi e iniziative per conoscere da vicino le attività di Teleconsys.'
              : 'Approfondimenti e tendenze.',
          visual: video ? 'band' : 'none',
          video,
        }}
      />
      <section className="section surface-base section--listing" aria-labelledby="elenco-title">
        <div className="container">
          <h2 id="elenco-title" className="visually-hidden">Elenco: {label}</h2>
          <nav className="filters" aria-label="Sezioni">
            <ul>
              {[
                { href: '/news/', label: 'News', key: 'news' },
                { href: '/magazine/', label: 'Magazine', key: 'magazine' },
                { href: '/case-studies/', label: 'Case Studies', key: 'cs' },
                { href: '/events/', label: 'Events', key: 'ev' },
              ].map((f) => (
                <li key={f.key}>
                  <Link href={f.href} className="filter" aria-current={f.key === kind ? 'page' : undefined}>{f.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <p className="listing__count">{posts.length === 1 ? '1 contenuto' : `${posts.length} contenuti`}</p>
          <div className="listing">
            {posts.map((p, i) => (
              <EntryCard key={p.id} entry={toEntry(p)} featured={i === 0} />
            ))}
          </div>
        </div>
      </section>
    </>
  )
}

function PageForm({ page, locale = 'it' }: { page: Page; locale?: Locale }) {
  const f = page.hubspotForm
  if (!f?.formId) return null
  return (
    <Section id="modulo" surface="raised" className="section--form">
      <SectionHead id="modulo" heading={f.heading || t('Compila il modulo', locale)} intro={f.intro || undefined} hidden={!f.heading} />
      <HubspotForm formId={f.formId} />
    </Section>
  )
}

// Pagine generiche: blocchi Strati ricavati da Flatsome; se mancano, il contenuto migrato in una colonna.
export function PageView({ page, crumbs, locale = 'it', anchors }: { page: Page; crumbs: Crumb[]; locale?: Locale; anchors?: (string | null)[] }) {
  const home = { label: 'Home', href: localizeHref('/', locale) }
  if (page.layout?.length) {
    return (
      <>
        <LayoutBlocks page={page} locale={locale} anchors={anchors} crumbs={[home, ...crumbs]} form={<PageForm page={page} locale={locale} />} />
      </>
    )
  }
  return (
    <>
      <Hero
        block={{
          id: 'hero',
          blockType: 'hero',
          variant: 'page',
          breadcrumbs: [home, ...crumbs],
          heading: page.title,
          visual: 'none',
        }}
      />
      <section className="section surface-base section--page" aria-label="Contenuto">
        <div className="container">
          <div className="article-body article-body--page">
            <MigrationNote text={page.migrationNotes} />
            <RichContent data={page.content} />
          </div>
        </div>
      </section>
      <PageForm page={page} locale={locale} />
    </>
  )
}
