'use client'

import { usePathname } from 'next/navigation'

import { languageTargets } from '@/lib/i18n'

/** Bandiera del Regno Unito (Union Jack), proporzioni 2:1. */
function FlagUK() {
  return (
    <svg viewBox="0 0 60 30" width="26" height="13" aria-hidden="true" className="lang-flag__img">
      <clipPath id="flag-uk-s"><path d="M0,0 v30 h60 v-30 z" /></clipPath>
      <clipPath id="flag-uk-t"><path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z" /></clipPath>
      <g clipPath="url(#flag-uk-s)">
        <path d="M0,0 v30 h60 v-30 z" fill="#012169" />
        <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6" />
        <path d="M0,0 L60,30 M60,0 L0,30" clipPath="url(#flag-uk-t)" stroke="#C8102E" strokeWidth="4" />
        <path d="M30,0 v30 M0,15 h60" stroke="#fff" strokeWidth="10" />
        <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6" />
      </g>
    </svg>
  )
}

/** Tricolore italiano, proporzioni 3:2. */
function FlagIT() {
  return (
    <svg viewBox="0 0 3 2" width="20" height="13" aria-hidden="true" className="lang-flag__img">
      <rect width="1" height="2" fill="#009246" />
      <rect x="1" width="1" height="2" fill="#fff" />
      <rect x="2" width="1" height="2" fill="#CE2B37" />
    </svg>
  )
}

/**
 * Cambio lingua nella barra in alto, prima delle icone social: una bandierina porta
 * alla stessa pagina nell'altra lingua (Union Jack sulle pagine italiane, tricolore su quelle inglesi).
 * Segue l'indirizzo corrente, quindi resta giusta anche dopo una navigazione interna.
 * Collegamento normale (non Link di Next): il cambio lingua ricarica la pagina con il layout della lingua scelta.
 * Il nome della lingua è nel testo accessibile, perché la bandiera da sola indica un Paese, non una lingua.
 */
export function LanguageSwitch({ italianOnly = [] }: { italianOnly?: string[] }) {
  const { locale, it, en } = languageTargets(usePathname() || '/', italianOnly)
  if (locale === 'en') {
    return (
      <a href={it} lang="it" hrefLang="it" className="lang-flag" aria-label="Versione italiana" title="Versione italiana">
        <FlagIT />
      </a>
    )
  }
  const label = en ? 'English version' : 'English version (home page)'
  return (
    <a href={en ?? '/en/'} lang="en" hrefLang="en" className="lang-flag" aria-label={label} title="English version">
      <FlagUK />
    </a>
  )
}
