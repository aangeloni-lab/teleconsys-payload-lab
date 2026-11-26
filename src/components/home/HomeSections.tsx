import Link from 'next/link'
import type { HomeNeed, HomeProduct } from '@/lib/home-defaults'

type Pic = { url: string; alt: string } | null | undefined

export function Proofs({ items }: { items: string[] }) {
  if (!items.length) return null
  return (
    <div className="container">
      <ul className="proofs" aria-label="Certificazioni, qualifiche e riconoscimenti">
        {items.map((t) => <li key={t}>{t}</li>)}
      </ul>
    </div>
  )
}

export function Spotlight(p: { name: string; tagline: string; points: string[]; awards?: string; image?: Pic; href: string; demoHref?: string }) {
  return (
    <section className="section spotlight-section" aria-labelledby="primo-piano-title">
      <div className="container">
        <div className="spotlight">
          <div className="spotlight__text">
            <p className="spotlight__cue">Soluzione in primo piano</p>
            <h2 id="primo-piano-title" className="spotlight__name">{p.name}</h2>
            <p className="spotlight__tagline">{p.tagline}</p>
            {!!p.points.length && <ul className="spotlight__points">{p.points.map((t) => <li key={t}>{t}</li>)}</ul>}
            {p.awards && <p className="spotlight__awards">{p.awards}</p>}
            <div className="actions">
              <Link className="btn btn--primary" href={p.href}>Scopri {p.name}</Link>
              {p.demoHref && <Link className="btn btn--secondary spotlight__ghost" href={p.demoHref}>Richiedi una demo</Link>}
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

export function Needs({ items }: { items: HomeNeed[] }) {
  if (!items.length) return null
  return (
    <section id="da-dove-partire" className="section" aria-labelledby="da-dove-partire-title">
      <div className="container">
        <div className="section-head">
          <h2 id="da-dove-partire-title" className="section-head__title">Da dove partire</h2>
          <p className="section-head__intro">Dalla tua esigenza alla soluzione giusta.</p>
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

export function Products({ items }: { items: HomeProduct[] }) {
  if (!items.length) return null
  return (
    <section className="section section--tight" aria-labelledby="soluzioni-title">
      <div className="container">
        <div className="section-head">
          <h2 id="soluzioni-title" className="section-head__title">Le nostre soluzioni</h2>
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

export function CaseStudy(p: { title: string; text?: string; image?: Pic; href?: string }) {
  return (
    <section className="section section--tight" aria-labelledby="storia-title">
      <div className="container">
        <div className={`case ${p.image ? '' : 'case--noimage'}`}>
          {p.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="case__img" src={p.image.url} alt={p.image.alt} loading="lazy" />
          )}
          <div className="case__text">
            <p className="spotlight__cue case__cue">Storie di successo</p>
            <h2 id="storia-title" className="case__title">{p.title}</h2>
            {p.text && <p>{p.text}</p>}
            {p.href && <Link className="lab-more" href={p.href}>Leggi il caso</Link>}
          </div>
        </div>
      </div>
    </section>
  )
}

export function NewsletterBand() {
  return (
    <section className="nl-band" aria-labelledby="nl-band-title">
      <div className="container nl-band__inner">
        <div>
          <h2 id="nl-band-title" className="nl-band__title">Teleconsys NOW, ogni mese nella tua casella</h2>
          <p className="nl-band__body">Progetti, eventi e approfondimenti su tecnologia e cybersecurity.</p>
        </div>
        <Link className="btn nl-band__btn" href="/newsletter/#modulo">Iscriviti alla newsletter</Link>
      </div>
    </section>
  )
}
