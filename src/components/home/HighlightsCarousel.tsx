'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'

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

/** Secondi per scheda durante lo scorrimento automatico. */
const INTERVAL_MS = 7000

/*
 * Fascia "In evidenza": una scheda alla volta, con immagine sotto il titolo.
 * Scorrimento automatico (4/12/2026) nel rispetto della WCAG 2.2.2 "Pausa, stop, nascondi":
 * - pulsante sempre visibile per fermare e riavviare lo scorrimento;
 * - pausa quando il puntatore è sopra la scheda o il fuoco da tastiera è dentro la fascia;
 * - se il sistema chiede movimento ridotto (prefers-reduced-motion) non parte da solo;
 * - si ferma quando la scheda del browser non è visibile;
 * - dopo un clic su frecce o pulsante, lo scorrimento si ferma (l'utente ha preso il controllo).
 */
export function HighlightsCarousel({ slides }: { slides: HighlightSlide[] }) {
  const [i, setI] = useState(0)
  const [playing, setPlaying] = useState(true) // scelta dell'utente (pulsante)
  const [hold, setHold] = useState(false) // pausa temporanea: puntatore o fuoco dentro la fascia
  const [reduced, setReduced] = useState(false)
  const [hidden, setHidden] = useState(false)
  const rootRef = useRef<HTMLElement>(null)
  const n = slides.length

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const upd = () => setReduced(mq.matches)
    upd()
    if (mq.matches) setPlaying(false)
    mq.addEventListener('change', upd)
    const vis = () => setHidden(document.visibilityState === 'hidden')
    document.addEventListener('visibilitychange', vis)
    return () => {
      mq.removeEventListener('change', upd)
      document.removeEventListener('visibilitychange', vis)
    }
  }, [])

  const running = n > 1 && playing && !hold && !hidden && !reduced
  useEffect(() => {
    if (!running) return
    const t = window.setTimeout(() => setI((k) => (k + 1) % n), INTERVAL_MS)
    return () => window.clearTimeout(t)
  }, [running, i, n])

  if (!n) return null
  const s = slides[i % n]
  const external = s.href && /^https?:\/\//.test(s.href)
  const go = (k: number) => {
    setPlaying(false)
    setI(((k % n) + n) % n)
  }

  return (
    <section
      ref={rootRef}
      className="highlights surface-raised"
      aria-roledescription="carosello"
      aria-labelledby="in-evidenza-title"
      onMouseEnter={() => setHold(true)}
      onMouseLeave={() => setHold(false)}
      onFocus={() => setHold(true)}
      onBlur={(e) => {
        if (!rootRef.current?.contains(e.relatedTarget as Node | null)) setHold(false)
      }}
    >
      <div className="container">
        <div className="highlights__bar">
          <h2 id="in-evidenza-title" className="highlights__title">In evidenza</h2>
          {n > 1 && (
            <div className="highlights__controls">
              <button
                type="button"
                className="highlights__play"
                onClick={() => setPlaying((p) => !p)}
                aria-label={playing && !reduced ? 'Ferma lo scorrimento automatico' : 'Avvia lo scorrimento automatico'}
              >
                <span aria-hidden="true">{playing && !reduced ? '❚❚' : '▶'}</span>
                <span className="highlights__play-label">{playing && !reduced ? 'Pausa' : 'Avvia'}</span>
              </button>
              <span className="highlights__count" aria-live={running ? 'off' : 'polite'}>{i + 1} di {n}</span>
              <button type="button" className="highlights__btn" aria-label="Scheda precedente" onClick={() => go(i - 1)}>
                <span aria-hidden="true">‹</span>
              </button>
              <button type="button" className="highlights__btn highlights__btn--next" aria-label="Scheda successiva" onClick={() => go(i + 1)}>
                <span aria-hidden="true">›</span>
              </button>
            </div>
          )}
        </div>
        <article key={s.id} className="highlight" aria-roledescription="scheda" aria-label={`${i + 1} di ${n}`}>
          <div className="highlight__text">
            <p className="highlight__kind">{kindLabel[s.kind] ?? 'In evidenza'}</p>
            <h3 className="highlight__heading">{s.title}</h3>
            {s.image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img className="highlight__img" src={s.image.url} alt={s.image.alt} />
            )}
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
          <div className="highlights__dots">
            {slides.map((x, k) => (
              <button
                key={x.id}
                type="button"
                className={k === i ? 'is-current' : ''}
                aria-label={`Vai alla scheda ${k + 1}: ${x.title}`}
                aria-current={k === i ? 'true' : undefined}
                onClick={() => go(k)}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
