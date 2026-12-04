'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'

import { t, type Locale } from '@/lib/i18n'

export type HighlightSlide = {
  id: string | number
  kind: string
  title: string
  text?: string | null
  image?: { url: string; alt: string; position?: string } | null
  ctaLabel?: string | null
  href?: string | null
}

const kindLabel: Record<string, string> = { event: 'Evento', news: 'Notizia', greeting: 'Auguri', solution: 'Soluzione' }

/** Secondi per scheda durante lo scorrimento automatico. */
const INTERVAL_MS = 7000

/*
 * Fascia "In evidenza": una scheda alla volta, impaginata come un annuncio (testo su blu, foto a tutta altezza).
 * Scorrimento automatico (4/12/2026) nel rispetto della WCAG 2.2.2 "Pausa, stop, nascondi":
 * - pulsante sempre visibile per fermare e riavviare lo scorrimento;
 * - pausa quando il puntatore è sopra la scheda o il fuoco da tastiera è dentro la fascia;
 * - se il sistema chiede movimento ridotto (prefers-reduced-motion) non parte da solo;
 * - si ferma quando la scheda del browser non è visibile;
 * - dopo un clic su frecce o pulsante, lo scorrimento si ferma (l'utente ha preso il controllo).
 */
export function HighlightsCarousel({ slides, locale = 'it' }: { slides: HighlightSlide[]; locale?: Locale }) {
  const tr = (s: string) => t(s, locale)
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
  const go = (k: number) => {
    setPlaying(false)
    setI(((k % n) + n) % n)
  }

  return (
    <section
      ref={rootRef}
      className="highlights surface-raised"
      aria-roledescription={tr('carosello')}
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
          <h2 id="in-evidenza-title" className="highlights__title">{tr('In evidenza')}</h2>
          {n > 1 && (
            <div className="highlights__controls">
              <button
                type="button"
                className="highlights__play"
                onClick={() => setPlaying((p) => !p)}
                aria-label={tr(playing && !reduced ? 'Ferma lo scorrimento automatico' : 'Avvia lo scorrimento automatico')}
              >
                <span aria-hidden="true">{playing && !reduced ? '❚❚' : '▶'}</span>
                <span className="highlights__play-label">{tr(playing && !reduced ? 'Pausa' : 'Avvia')}</span>
              </button>
              <span className="highlights__count" aria-live={running ? 'off' : 'polite'}>{i + 1} {tr('di')} {n}</span>
              <button type="button" className="highlights__btn" aria-label={tr('Scheda precedente')} onClick={() => go(i - 1)}>
                <span aria-hidden="true">‹</span>
              </button>
              <button type="button" className="highlights__btn highlights__btn--next" aria-label={tr('Scheda successiva')} onClick={() => go(i + 1)}>
                <span aria-hidden="true">›</span>
              </button>
            </div>
          )}
        </div>
        {/* Tutte le schede occupano la stessa cella della griglia: l'altezza è quella della più alta,
            quindi le schede sono sempre uguali e la pagina non salta al cambio. */}
        <div className="highlights__stage">
          {slides.map((x, k) => {
            const ext = x.href && /^https?:\/\//.test(x.href)
            const current = k === i
            return (
              <article
                key={x.id}
                className={`highlight ${current ? 'is-current' : ''} ${x.image ? '' : 'highlight--noimage'}`}
                aria-roledescription={tr('scheda')}
                aria-label={`${k + 1} ${tr('di')} ${n}`}
                aria-hidden={!current}
                inert={!current}
              >
                <div className="highlight__text">
                  <p className="highlight__kind">{tr(kindLabel[x.kind] ?? 'In evidenza')}</p>
                  <h3 className="highlight__heading">{x.title}</h3>
                  {x.text && <p className="highlight__body">{x.text}</p>}
                  {x.href &&
                    (ext ? (
                      <a className="btn btn--primary highlight__cta" href={x.href} target="_blank" rel="noopener">{x.ctaLabel || tr('Scopri di più')}</a>
                    ) : (
                      <Link className="btn btn--primary highlight__cta" href={x.href}>{x.ctaLabel || tr('Scopri di più')}</Link>
                    ))}
                </div>
                {x.image && (
                  <div className="highlight__media">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img className="highlight__img" src={x.image.url} alt={x.image.alt} loading={k === 0 ? 'eager' : 'lazy'} style={x.image.position ? { objectPosition: x.image.position } : undefined} />
                  </div>
                )}
              </article>
            )
          })}
        </div>
        {n > 1 && (
          <div className="highlights__dots">
            {slides.map((x, k) => (
              <button
                key={x.id}
                type="button"
                className={k === i ? 'is-current' : ''}
                aria-label={`${tr('Vai alla scheda')} ${k + 1}: ${x.title}`}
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
