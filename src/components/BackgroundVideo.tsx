'use client'

import { usePathname } from 'next/navigation'
import { localeFromPath, t } from '@/lib/i18n'

import React, { useEffect, useRef, useState } from 'react'

/**
 * Video decorativo in loop, come i banner del sito WordPress.
 * Senza audio, con pulsante Pausa (un movimento automatico oltre i 5 secondi deve potersi fermare, WCAG 2.2.2)
 * e fermo in partenza per chi ha chiesto al sistema di ridurre le animazioni.
 */
export function BackgroundVideo({ src, poster, className }: { src: string; poster?: string; className?: string }) {
  const pathname = usePathname()
  const ref = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const v = ref.current
    if (!v) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) return
    v.play()
      .then(() => setPlaying(true))
      .catch(() => setPlaying(false))
  }, [])

  const toggle = () => {
    const v = ref.current
    if (!v) return
    if (v.paused) {
      v.play().then(() => setPlaying(true)).catch(() => undefined)
    } else {
      v.pause()
      setPlaying(false)
    }
  }

  return (
    <div className={`bgvideo ${className ?? ''}`}>
      <video ref={ref} src={src} poster={poster} muted loop playsInline preload="metadata" aria-hidden="true" tabIndex={-1} />
      <button type="button" className="bgvideo__toggle" onClick={toggle}>
        {t(playing ? 'Pausa video' : 'Riproduci video', localeFromPath(pathname))}
      </button>
    </div>
  )
}
