'use client'

import Link from 'next/link'
import { useState } from 'react'

export type HighlightSlide = {
  id: string | number
  kind: string
  title: string
  text?: string | null
  image?: { url: string; alt: string } | null
  ctaLabel?: string | null
  href?: string | null
}

const kindLabel: Record<string, string> = { event: 'Evento', news: 'Notizia', greeting: 'Auguri', solution: 'Soluzione' }

/*
 * Fascia "In evidenza": niente scorrimento automatico (WCAG 2.2.2 e dati d'uso dei caroselli),
 * frecce e contatore sempre visibili, una scheda alla volta.
 */
export function HighlightsCarousel({ slides }: { slides: HighlightSlide[] }) {
  const [i, setI] = useState(0)
  if (!slides.length) return null
  const n = slides.length
  const s = slides[i]
  const external = s.href && /^https?:\/\//.test(s.href)
  return (
    <section className="highlights surface-raised" aria-roledescription="carosello" aria-labelledby="in-evidenza-title">
      <div className="container">
        <div className="highlights__bar">
          <h2 id="in-evidenza-title" className="highlights__title">In evidenza</h2>
          {n > 1 && (
            <div className="highlights__controls">
              <span className="highlights__count" aria-live="polite">{i + 1} di {n}</span>
              <button type="button" className="highlights__btn" aria-label="Scheda precedente" onClick={() => setI((i + n - 1) % n)}>
                <span aria-hidden="true">‹</span>
              </button>
              <button type="button" className="highlights__btn highlights__btn--next" aria-label="Scheda successiva" onClick={() => setI((i + 1) % n)}>
                <span aria-hidden="true">›</span>
              </button>
            </div>
          )}
        </div>
        <article className={`highlight ${s.image ? '' : 'highlight--noimage'}`} aria-roledescription="scheda" aria-label={`${i + 1} di ${n}`}>
          {s.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="highlight__img" src={s.image.url} alt={s.image.alt} />
          )}
          <div className="highlight__text">
            <p className="highlight__kind">{kindLabel[s.kind] ?? 'In evidenza'}</p>
            <h3 className="highlight__heading">{s.title}</h3>
            {s.text && <p className="highlight__body">{s.text}</p>}
            {s.href &&
              (external ? (
                <a className="btn btn--primary" href={s.href} target="_blank" rel="noopener">{s.ctaLabel || 'Scopri di più'}</a>
              ) : (
                <Link className="btn btn--primary" href={s.href}>{s.ctaLabel || 'Scopri di più'}</Link>
              ))}
          </div>
        </article>
        {n > 1 && (
          <div className="highlights__dots" aria-hidden="true">
            {slides.map((x, k) => <span key={x.id} className={k === i ? 'is-current' : ''} />)}
          </div>
        )}
      </div>
    </section>
  )
}
