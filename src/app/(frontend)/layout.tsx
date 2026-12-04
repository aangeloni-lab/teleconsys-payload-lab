import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import type { ReactNode } from 'react'
import { Footer } from '@/components/Footer'
import { Header } from '@/components/Header'
import { PreviewBar } from '@/components/preview/PreviewBar'
import '@fontsource/ibm-plex-sans/400.css'
import '@fontsource/ibm-plex-sans/500.css'
import '@fontsource/ibm-plex-sans/600.css'
import './strati.css'
import './lab.css'

export const metadata: Metadata = {
  title: { default: 'Teleconsys | Secure Innovation', template: '%s | Teleconsys' },
  description: 'Combiniamo innovazione e affidabilità per creare valore in ogni progetto.',
  robots: { index: false, follow: false },
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const preview = (await draftMode()).isEnabled
  // data-scroll-behavior: Next.js toglie lo scorrimento morbido durante i cambi pagina, che così partono dall'alto
  return (
    <html lang="it" data-scroll-behavior="smooth">
      <body>
        <a className="skip-link" href="#contenuto">Vai al contenuto</a>
        {preview && <PreviewBar />}
        <Header />
        <main id="contenuto" tabIndex={-1}>{children}</main>
        <Footer />
      </body>
    </html>
  )
}
