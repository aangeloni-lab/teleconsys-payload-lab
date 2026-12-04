'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'

/**
 * Invito a passare all'inglese (4/12/2026, scelta di Agostino): compare sulle pagine italiane che hanno
 * una versione inglese quando il browser non chiede l'italiano. Nessun reindirizzamento automatico, come
 * raccomandano Google e il W3C; chiuso una volta, non ricompare.
 */
export function EnglishInvite({ en }: { en: string }) {
  const [show, setShow] = useState(false)
  useEffect(() => {
    try {
      if (localStorage.getItem('tcs-lang-invite') === 'off') return
    } catch {}
    const langs = navigator.languages?.length ? navigator.languages : [navigator.language]
    if (!langs.some((l) => l?.toLowerCase().startsWith('it'))) setShow(true)
  }, [])
  if (!show) return null
  const close = () => {
    setShow(false)
    try {
      localStorage.setItem('tcs-lang-invite', 'off')
    } catch {}
  }
  return (
    <div className="lang-invite" role="region" aria-label="Language" lang="en">
      <p>
        This page is available in English. <Link href={en} hrefLang="en" onClick={close}>Read it in English</Link>
      </p>
      <button type="button" className="lang-invite__close" onClick={close} aria-label="Close and stay on the Italian version">
        <span aria-hidden="true">×</span>
      </button>
    </div>
  )
}
