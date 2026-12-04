import Link from 'next/link'
import { localizeHref, t, type Locale } from '@/lib/i18n'
import type { HomeNeed, HomeProduct } from '@/lib/home-defaults'

type Pic = { url: string; alt: string } | null | undefined

export function Proofs({ items, locale = 'it' }: { items: string[]; locale?: Locale }) {
  if (!items.length) return null
  return (
    <div className="container">
      <ul className="proofs" aria-label={t('Certificazioni, qualifiche e riconoscimenti', locale)}>
        {items.map((t) => <li key={t}>{t}</li>)}
      </ul>
    </div>
  )
}

export function Spotlight(p: { locale?: Locale; name: string; tagline: string; points: string[]; awards?: string; image?: Pic; href: string; demoHref?: string }) {
  return (
    <section className="section spotlight-section" aria-labelledby="primo-piano-title">
      <div className="container">
        <div className="spotlight">
          <div className="spotlight__text">
            <p className="spotlight__cue">{t('Soluzione in primo piano', p.locale ?? 'it')}</p>
            <h2 id="primo-piano-title" className="spotlight__name">{p.name}</h2>
            <p className="spotlight__tagline">{p.tagline}</p>
            {!!p.points.length && <ul className="spotlight__points">{p.points.map((t) => <li key={t}>{t}</li>)}</ul>}
            {p.awards && <p className="spotlight__awards">{p.awards}</p>}
            <div className="actions">
              <Link className="btn btn--primary" href={p.href}>{t('Scopri', p.locale ?? 'it')} {p.name}</Link>
              {p.demoHref && <Link className="btn btn--secondary spotlight__ghost" href={p.demoHref}>{t('Richiedi una demo', p.locale ?? 'it')}</Link>}
            </div>
          </div>
          {p.image && (
            <div className="spotlight__media">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.image.url} alt={p.image.alt} loading="lazy" />
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

export function Needs({ items, locale = 'it' }: { items: HomeNeed[]; locale?: Locale }) {
  if (!items.length) return null
  return (
    <section id="da-dove-partire" className="section" aria-labelledby="da-dove-partire-title">
      <div className="container">
        <div className="section-head">
          <h2 id="da-dove-partire-title" className="section-head__title">{t('Da dove partire', locale)}</h2>
          <p className="section-head__intro">{t('Dalla tua esigenza alla soluzione giusta.', locale)}</p>
        </div>
        <ul className="needs">
          {items.map((n) => (
            <li key={n.question}>
              <Link className="need" href={n.href || '#'}>
                <span className="need__q">{n.question}</span>
                {n.answer && <span className="need__a">{n.answer}</span>}
                {n.linkLabel && <span className="need__go">{n.linkLabel} <span aria-hidden="true">→</span></span>}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export function Products({ items, locale = 'it' }: { items: HomeProduct[]; locale?: Locale }) {
  if (!items.length) return null
  return (
    <section className="section section--tight" aria-labelledby="soluzioni-title">
      <div className="container">
        <div className="section-head">
          <h2 id="soluzioni-title" className="section-head__title">{t('Le nostre soluzioni', locale)}</h2>
        </div>
        <ul className="products">
          {items.map((p) => (
            <li key={p.name}>
              <Link className="product" href={p.href || '#'}>
                <span className="product__name">{p.name}</span>
                {p.text && <span className="product__text">{p.text}</span>}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export function CaseStudy(p: { locale?: Locale; title: string; text?: string; image?: Pic; href?: string }) {
  return (
    <section className="section section--tight" aria-labelledby="storia-title">
      <div className="container">
        <div className={`case ${p.image ? '' : 'case--noimage'}`}>
          {p.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="case__img" src={p.image.url} alt={p.image.alt} loading="lazy" />
          )}
          <div className="case__text">
            <p className="spotlight__cue case__cue">{t('Storie di successo', p.locale ?? 'it')}</p>
            <h2 id="storia-title" className="case__title">{p.title}</h2>
            {p.text && <p>{p.text}</p>}
            {p.href && <Link className="lab-more" href={p.href}>{t('Leggi il caso', p.locale ?? 'it')}</Link>}
          </div>
        </div>
      </div>
    </section>
  )
}

export function NewsletterBand({ locale = 'it' }: { locale?: Locale }) {
  return (
    <section className="nl-band" aria-labelledby="nl-band-title">
      <div className="container nl-band__inner">
        <div>
          <h2 id="nl-band-title" className="nl-band__title">{t('Teleconsys NOW, ogni mese nella tua casella', locale)}</h2>
          <p className="nl-band__body">{t('Progetti, eventi e approfondimenti su tecnologia e cybersecurity.', locale)}</p>
        </div>
        <Link className="btn nl-band__btn" href={localizeHref('/newsletter/#modulo', locale)}>{t('Iscriviti alla newsletter', locale)}</Link>
      </div>
    </section>
  )
}
