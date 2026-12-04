import Link from 'next/link'

import type { Locale } from '@/lib/i18n'

/** Selettore IT · EN nella barra in alto: porta alla stessa pagina nell'altra lingua, se esiste. */
export function LanguageSwitch({ locale, it, en }: { locale: Locale; it: string; en: string | null }) {
  return (
    <ul className="lang-switch" aria-label={locale === 'en' ? 'Language' : 'Lingua'}>
      <li>
        {locale === 'it' ? (
          <span aria-current="true" lang="it">IT</span>
        ) : (
          <Link href={it} lang="it" hrefLang="it" aria-label="Versione italiana">IT</Link>
        )}
      </li>
      <li>
        {locale === 'en' ? (
          <span aria-current="true" lang="en">EN</span>
        ) : (
          <Link href={en ?? '/en/'} lang="en" hrefLang="en" aria-label={en ? 'English version' : 'English version (home page)'}>EN</Link>
        )}
      </li>
    </ul>
  )
}
