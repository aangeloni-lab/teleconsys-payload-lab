import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import type { ReactNode } from 'react'
import { Footer } from '@/components/Footer'
import { Header } from '@/components/Header'
import { PreviewBar } from '@/components/preview/PreviewBar'
import { EnglishInvite } from '@/components/i18n/EnglishInvite'
import { t } from '@/lib/i18n'
import { languageLinks } from '@/lib/locale-server'
import '@fontsource/ibm-plex-sans/400.css'
import '@fontsource/ibm-plex-sans/500.css'
import '@fontsource/ibm-plex-sans/600.css'
import './strati.css'
import './lab.css'

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await languageLinks()
  return {
    title: { default: 'Teleconsys | Secure Innovation', template: '%s | Teleconsys' },
    description:
      locale === 'en'
        ? 'We combine innovation and reliability to create value in every project.'
        : 'Combiniamo innovazione e affidabilità per creare valore in ogni progetto.',
    robots: { index: false, follow: false },
  }
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const preview = (await draftMode()).isEnabled
  const lang = await languageLinks()
  // data-scroll-behavior: Next.js toglie lo scorrimento morbido durante i cambi pagina, che così partono dall'alto
  return (
    <html lang={lang.locale} data-scroll-behavior="smooth">
      <body>
        <a className="skip-link" href="#contenuto">{t('Vai al contenuto', lang.locale)}</a>
        {preview && <PreviewBar />}
        {lang.locale === 'it' && lang.en && <EnglishInvite en={lang.en} />}
        <Header locale={lang.locale} it={lang.it} en={lang.en} />
        <main id="contenuto" tabIndex={-1}>{children}</main>
        <Footer locale={lang.locale} />
      </body>
    </html>
  )
}
