import { Reticolo } from './Reticolo'
import Link from 'next/link'
import React from 'react'

import { Actions } from '@/components/ActionLink'
import { BackgroundVideo } from '@/components/BackgroundVideo'
import { CallToAction } from '@/components/blocks/CallToAction'
import { RichContent } from '@/components/RichContent'
import { Section } from '@/components/Section'
import { contactHref, formButtonLabels, solutionLinks } from '@/lib/nav'
import { localizeHref, t, type Locale } from '@/lib/i18n'
import { mediaInfo, slugify } from '@/lib/strati-data'
import type { Action, Surface } from '@/lib/types'
import type { Page } from '@/payload-types'

type LayoutBlock = NonNullable<Page['layout']>[number]
type Crumb = { label: string; href?: string }

function Img({ media, className, sizes }: { media: unknown; className?: string; sizes?: string }) {
  const m = mediaInfo(media)
  if (!m) return null
  // eslint-disable-next-line @next/next/no-img-element
  return <img className={className} src={m.url} alt={m.alt} loading="lazy" sizes={sizes} />
}

// PNG e SVG sono di solito icone o loghi: restano contenuti. Fanno eccezione i pannelli orizzontali grandi
// (almeno 1000 px, proporzioni da 4:3 a 16:9, come i loghi dei partner di Open Innovation), che occupano la scheda.
const isLogo = (m: unknown) => {
  const x = m as { mimeType?: string | null; width?: number | null; height?: number | null } | null
  if (!x || !/png|svg/.test(x.mimeType || '')) return false
  const w = x.width || 0
  const r = w && x.height ? w / x.height : 0
  const panel = w >= 1000 && r >= 1.3 && r <= 1.8
  return !panel
}

const toActions = (a?: { label: string; href: string; priority?: string | null }[] | null): Action[] =>
  (a ?? []).map((x) => ({ label: x.label, href: x.href, priority: (x.priority as Action['priority']) || 'primary' }))

const isSolution = (path: string) => solutionLinks.some((l) => l.href === path && l.href !== '/consulting/')

function HeroView({ block, crumbs, path, hasCapabilities, formId, locale }: { block: Extract<LayoutBlock, { blockType: 'hero' }>; crumbs: Crumb[]; path: string; hasCapabilities: boolean; formId?: string | null; locale: Locale }) {
  const solution = isSolution(path)
  const actions = toActions(block.actions)
  // pagine con un modulo: un pulsante in apertura porta direttamente al modulo
  if (formId && formButtonLabels[formId] && !actions.some((a) => a.href === '#modulo')) {
    actions.forEach((a) => (a.priority = 'secondary'))
    actions.unshift({ label: t(formButtonLabels[formId], locale), href: '#modulo', priority: 'primary' })
  }
  if (solution && !actions.length) {
    actions.push({ label: t('Richiedi una consulenza', locale), href: localizeHref(contactHref, locale), priority: 'primary' })
    if (hasCapabilities) actions.push({ label: t('Esplora soluzioni e servizi', locale), href: '#capacita', priority: 'secondary' })
  }
  const image = mediaInfo(block.image)
  const video = mediaInfo(block.videoFile)
  // con un video o un'immagine il testo sta sopra, come nei banner di WordPress
  const overlay = !!(video || image)
  return (
    <>
    <section
      className={`hero hero--${solution ? 'solution' : 'page'} ${overlay ? 'hero--overlay surface-deep' : `surface-${solution ? 'deep' : 'base'}`}`}
      aria-labelledby="page-title"
    >
      {video ? (
        <BackgroundVideo className="bgvideo--cover" src={video.url} poster={image?.url} />
      ) : image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="hero__bgimg" src={image.url} alt="" />
      ) : null}
      {overlay && <div className="hero__scrim" aria-hidden="true" />}
      {/* il reticolo ha senso solo sulle aperture scure, con foto o video */}
      {(overlay || solution) && <Reticolo />}
      <div className={`container hero__inner ${solution ? 'hero__inner--with-visual' : ''}`}>
        <div className="hero__text">
          <nav aria-label={t('Percorso', locale)} className="breadcrumbs">
            <ol>
              {crumbs.map((b, i) => (
                <li key={b.label + i}>
                  {b.href ? <Link href={b.href}>{b.label}</Link> : <span aria-current={i === crumbs.length - 1 ? 'page' : undefined}>{b.label}</span>}
                </li>
              ))}
            </ol>
          </nav>
          {block.cue && <p className="hero__cue">{block.cue}</p>}
          <h1 id="page-title" className="hero__title">{block.heading}</h1>
          {block.intro && <p className="hero__intro">{block.intro}</p>}
          <Actions actions={actions} />
        </div>
        {solution && (
          <nav className="stack" aria-label={t('Aree di offerta', locale)}>
            <ul className="stack__list">
              {/* Consulting compare nella pila anche se ha un banner suo (non è una pagina "soluzione") */}
              {solutionLinks.map((item, i) => (
                  <li key={item.href} className={`stack__plate ${item.href === path ? 'is-current' : ''}`} style={{ ['--i' as string]: i }}>
                    <Link href={localizeHref(item.href, locale)} aria-current={item.href === path ? 'page' : undefined}>{item.label}</Link>
                  </li>
                ))}
            </ul>
          </nav>
        )}
      </div>
    </section>
    </>
  )
}

function Head({ id, cue, heading, locale = 'it' }: { id: string; cue?: string | null; heading?: string | null; locale?: Locale }) {
  return (
    <div className="lab-head">
      {cue && <p className="lab-cue">{cue}</p>}
      {heading ? (
        <h2 id={`${id}-title`} className="lab-head__title">{heading}</h2>
      ) : (
        <h2 id={`${id}-title`} className="visually-hidden">{cue || t('Contenuto', locale)}</h2>
      )}
    </div>
  )
}

function SectionView({ block, id, surface, locale }: { block: Extract<LayoutBlock, { blockType: 'section' }>; id: string; surface: Surface; locale: Locale }) {
  const side = block.aside || block.image
  return (
    <Section id={id} surface={surface} className="lab-section">
      <div className={`lab-text ${side ? 'lab-text--aside' : ''} ${!block.heading && !block.cue ? 'lab-text--plain' : ''}`}>
        <Head id={id} cue={block.cue} heading={block.heading} locale={locale} />
        {block.body && (
          <div className="lab-text__body article-body">
            <RichContent data={block.body} faq />
          </div>
        )}
        {!!block.actions?.length && (
          <div className="lab-text__actions">
            <Actions actions={toActions(block.actions)} />
            {block.note && <p className="lab-text__note">{block.note}</p>}
          </div>
        )}
        {block.aside && (
          <aside className="lab-text__aside article-body">
            <RichContent data={block.aside} />
          </aside>
        )}
        {!block.aside && block.image && (
          <div className="lab-text__aside">
            <Img media={block.image} className="lab-img" />
          </div>
        )}
      </div>
    </Section>
  )
}

function FeaturesView({ block, id, surface, locale }: { block: Extract<LayoutBlock, { blockType: 'features' }>; id: string; surface: Surface; locale: Locale }) {
  return (
    <Section id={id} surface={surface} className={`lab-features${block.mediaFit && block.mediaFit !== 'cover' ? ` lab-features--${block.mediaFit}` : ''}`}>
      {block.heading ? (
        <div className="section-head">
          <div className="lab-head">
            {block.cue && <p className="lab-cue">{block.cue}</p>}
            <h2 id={`${id}-title`} className="section-head__title">{block.heading}</h2>
          </div>
        </div>
      ) : (
        <h2 id={`${id}-title`} className="visually-hidden">{block.items?.[0]?.heading || t('Approfondimenti', locale)}</h2>
      )}
      <div className="lab-features__list">
        {block.items?.map((it, i) => (
          <article key={it.id ?? i} className={`lab-feature ${i % 2 ? 'lab-feature--flip' : ''}`}>
            {/* loghi e contrassegni (PNG/SVG non panoramici) si vedono interi, non ritagliati */}
            <div className={`lab-feature__media${isLogo(it.image) ? ' lab-feature__media--logo' : ''}`}>
              <Img media={it.image} className="lab-img lab-img--cover" />
            </div>
            <div className="lab-feature__text article-body">
              {it.cue && <p className="lab-cue">{it.cue}</p>}
              {it.heading && <h3 className="lab-feature__title">{it.href ? <Link href={it.href}>{it.heading}</Link> : it.heading}</h3>}
              <RichContent data={it.body} />
              {it.href && (
                <Link className="lab-more" href={it.href}>
                  {t('Approfondisci', locale)}
                </Link>
              )}
            </div>
          </article>
        ))}
      </div>
    </Section>
  )
}

/** Nel testo semplice delle schede, **parola** diventa grassetto (es. le Business Unit in Think, Build e Run). */
function withBold(text: string): React.ReactNode {
  const parts = text.split(/\*\*(.+?)\*\*/g)
  return parts.length === 1 ? text : parts.map((p, i) => (i % 2 ? <strong key={i}>{p}</strong> : p))
}

function CardsView({ block, id, surface, locale }: { block: Extract<LayoutBlock, { blockType: 'cards' }>; id: string; surface: Surface; locale: Locale }) {
  const items = block.items ?? []
  const head = (
    <div className="section-head">
      <div className="lab-head">
        {block.cue && <p className="lab-cue">{block.cue}</p>}
        <h2 id={`${id}-title`} className={block.heading || block.variant === 'capabilities' ? 'section-head__title' : 'visually-hidden'}>
          {block.heading || (block.variant === 'capabilities' ? t('Soluzioni e servizi', locale) : block.cue || t('Schede', locale))}
        </h2>
      </div>
      {block.intro && <p className="section-head__intro">{block.intro}</p>}
    </div>
  )
  const title = (t?: string | null, href?: string | null) => (href ? <Link href={href}>{t}</Link> : t)

  if (block.variant === 'capabilities') {
    return (
      <Section id={id} surface={surface} className="section--capabilityIndex">
        {head}
        {/* con il simbolo l'elenco non ha un ordine: <ul>; con i numeri resta <ol> */}
        {(() => { const List = block.marker === 'numbers' ? 'ol' : 'ul'; return (
        <List className="capabilities">
          {items.map((c, i) => (
            <li key={c.id ?? i} className={`capability ${c.href ? 'capability--link' : ''}`}>
              {block.marker === 'numbers' ? (
                <span className="capability__num" aria-hidden="true">{c.position || String(i + 1).padStart(2, '0')}</span>
              ) : (
                <span className="capability__num capability__num--symbol" aria-hidden="true">
                  <img src="/brand/teleconsys-symbol.svg" alt="" width={30} height={14} />
                </span>
              )}
              <h3 className="capability__title">{title(c.title, c.href)}</h3>
              <div className="capability__note lab-capability__body">
                {c.body && <p>{c.body}</p>}
                {/* le voci con una pagina di approfondimento lo dicono con un pulsantino, non con la sottolineatura */}
                {c.href && <span className="capability__btn" aria-hidden="true">{t('Approfondisci', locale)}</span>}
              </div>
            </li>
          ))}
        </List>
        ) })()}
      </Section>
    )
  }

  if (block.variant === 'people') {
    return (
      <Section id={id} surface={surface} className="lab-people-section">
        {head}
        <ul className={`lab-people lab-people--n${items.length}`}>
          {items.map((c, i) => (
            <li key={c.id ?? i} className="lab-person">
              <Img media={c.image} className="lab-person__img" />
              {c.position && <p className="lab-cue">{c.position}</p>}
              <h3 className="lab-person__name">{c.title}</h3>
              {c.body && <p className="lab-person__bio">{c.body}</p>}
            </li>
          ))}
        </ul>
      </Section>
    )
  }

  return (
    <Section id={id} surface={surface} className={`lab-cards-section lab-cards-section--${block.variant}`}>
      {head}
      <ul className={`lab-cards lab-cards--${block.variant} lab-cards--n${Math.min(items.length, 6)}`}>
        {items.map((c, i) => (
          <li key={c.id ?? i} className="lab-card">
            {block.variant === 'media' && (
              <Img
                media={c.image}
                className={`lab-card__img${isLogo(c.image) ? ' lab-card__img--logo' : ''}`}
              />
            )}
            {c.position && <p className="lab-card__position">{c.position}</p>}
            {c.title && <h3 className="lab-card__title">{title(c.title, c.href)}</h3>}
            {c.body && (
              <div className="lab-card__body">
                {c.body.split(/\n\n+/).map((p, k) => (
                  <p key={k}>{withBold(p)}</p>
                ))}
              </div>
            )}
            {/* schede che puntano a un PDF (es. i certificati ISO): il link va reso esplicito, il titolo da solo non basta */}
            {c.href && /\.pdf($|\?)/i.test(c.href) && (
              <a className="lab-more" href={c.href} target="_blank" rel="noopener">
                {t(/attestazione di conformità|attestation of conformity/i.test(c.body ?? '') ? 'Visualizza l’attestazione' : /^(ISO|UNI)/i.test(c.title ?? '') ? 'Visualizza il certificato' : 'Apri il PDF', locale)}
              </a>
            )}
            {c.href && !/\.pdf($|\?)/i.test(c.href) && (
              <Link className="lab-more" href={c.href} aria-hidden="true" tabIndex={-1}>
                {t('Approfondisci', locale)}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </Section>
  )
}

function GalleryView({ block, id, surface, locale }: { block: Extract<LayoutBlock, { blockType: 'gallery' }>; id: string; surface: Surface; locale: Locale }) {
  const imgs = block.images ?? []
  return (
    <section id={id} className={`section section--tight surface-${surface} lab-gallery-section`} aria-label={block.heading || t('Immagini', locale)}>
      <div className="container">
        {block.heading && (
          <div className="section-head">
            <div className="lab-head">
              {block.cue && <p className="lab-cue">{block.cue}</p>}
              <h2 className="section-head__title">{block.heading}</h2>
            </div>
          </div>
        )}
        {/* una galleria con titolo mostra un contenuto (es. lo schema della metodologia di ZEUS):
            l'immagine va vista intera, mai ritagliata come le foto decorative */}
        <div className={`lab-gallery lab-gallery--${imgs.length === 4 ? 2 : Math.min(imgs.length, 3)}${block.heading ? ' lab-gallery--full' : ''}`}>
          {imgs.map((g, i) => (
            <Img key={g.id ?? i} media={g.image} className="lab-img lab-img--cover" />
          ))}
        </div>
      </div>
    </section>
  )
}

export function LayoutBlocks({ page, crumbs, form, locale = 'it', anchors }: { page: Page; crumbs: Crumb[]; form?: React.ReactNode; locale?: Locale; anchors?: (string | null)[] }) {
  const blocks = page.layout ?? []
  const path = page.path || '/'
  const hasCapabilities = blocks.some((b) => b.blockType === 'cards' && b.variant === 'capabilities')
  const usedIds = new Set<string>()
  const idFor = (b: LayoutBlock, i: number) => {
    let base =
      b.blockType === 'cards' && b.variant === 'capabilities' && !usedIds.has('capacita')
        ? 'capacita'
        : // in inglese le ancore restano quelle italiane (stessa posizione del blocco), così i collegamenti #... funzionano
          slugify(anchors?.[i] || ('heading' in b && b.heading) || ('cue' in b && b.cue) || `${b.blockType}-${i}`) || `blocco-${i}`
    while (usedIds.has(base)) base += '-' + i
    usedIds.add(base)
    return base
  }
  // ritmo delle superfici: le schede su fondo rialzato, il resto su fondo base, senza due fondi rialzati di fila
  let prev: Surface = 'base'
  const surfaceFor = (b: LayoutBlock): Surface => {
    const s: Surface = b.blockType === 'cards' && prev !== 'raised' ? 'raised' : prev === 'raised' ? 'base' : b.blockType === 'gallery' ? prev : 'base'
    prev = s
    return s
  }

  const out: React.ReactNode[] = []
  if (blocks[0]?.blockType !== 'hero') {
    out.push(
      <HeroView
        key="hero"
        block={{ blockType: 'hero', heading: page.title } as any}
        crumbs={crumbs}
        path={path}
        hasCapabilities={hasCapabilities}
        formId={page.hubspotForm?.formId}
        locale={locale}
      />,
    )
  }
  blocks.forEach((b, i) => {
    const key = b.id ?? String(i)
    if (b.blockType === 'hero') {
      out.push(<HeroView key={key} block={b} crumbs={crumbs} path={path} hasCapabilities={hasCapabilities} formId={page.hubspotForm?.formId} locale={locale} />)
      prev = isSolution(path) ? 'deep' as Surface : 'base'
      return
    }
    if (b.blockType === 'cta') {
      out.push(
        <CallToAction
          key={key}
          block={{ id: idFor(b, i), blockType: 'cta', variant: 'closing', surface: 'deep', heading: b.heading, body: b.body || undefined, actions: toActions(b.actions) }}
        />,
      )
      prev = 'deep'
      return
    }
    const id = idFor(b, i)
    const surface = surfaceFor(b)
    if (b.blockType === 'section') out.push(<SectionView key={key} block={b} id={id} surface={surface} locale={locale} />)
    if (b.blockType === 'features') out.push(<FeaturesView key={key} block={b} id={id} surface={surface} locale={locale} />)
    if (b.blockType === 'cards') out.push(<CardsView key={key} block={b} id={id} surface={surface} locale={locale} />)
    if (b.blockType === 'gallery') out.push(<GalleryView key={key} block={b} id={id} surface={surface} locale={locale} />)
  })
  // il modulo HubSpot va prima dell'invito finale, non dopo
  if (form) {
    const last = blocks.length - 1
    const closing = last >= 0 && blocks[last].blockType === 'cta'
    if (closing) out.splice(out.length - 1, 0, <React.Fragment key="form">{form}</React.Fragment>)
    else out.push(<React.Fragment key="form">{form}</React.Fragment>)
  }
  return <>{out}</>
}
