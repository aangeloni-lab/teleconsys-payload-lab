import { draftMode } from 'next/headers'
import type { ReactNode } from 'react'
import { Footer } from '@/components/Footer'
import { Header } from '@/components/Header'
import { PreviewBar } from '@/components/preview/PreviewBar'
import { EnglishInvite } from '@/components/i18n/EnglishInvite'
import { t, type Locale } from '@/lib/i18n'
import { italianOnlyPostPaths } from '@/lib/locale-server'
import '@fontsource/ibm-plex-sans/400.css'
import '@fontsource/ibm-plex-sans/500.css'
import '@fontsource/ibm-plex-sans/600.css'
import '../app/(frontend)/strati.css'
import '../app/(frontend)/lab.css'

/**
 * Struttura comune alle due lingue. Italiano e inglese hanno due layout radice distinti
 * ((frontend) e (frontend-en)): passare da una lingua all'altra ricarica la pagina, così
 * lingua del documento, testata e piè di pagina sono sempre quelli giusti.
 * Dentro la stessa lingua la bandierina segue l'indirizzo corrente (componente client).
 */
export async function SiteShell({ locale, children }: { locale: Locale; children: ReactNode }) {
  const preview = (await draftMode()).isEnabled
  const italianOnly = [...(await italianOnlyPostPaths())]
  // data-scroll-behavior: Next.js toglie lo scorrimento morbido durante i cambi pagina, che così partono dall'alto
  return (
    <html lang={locale} data-scroll-behavior="smooth">
      <body>
        <a className="skip-link" href="#contenuto">{t('Vai al contenuto', locale)}</a>
        {preview && <PreviewBar />}
        {locale === 'it' && <EnglishInvite italianOnly={italianOnly} />}
        <Header locale={locale} italianOnly={italianOnly} />
        <main id="contenuto" tabIndex={-1}>{children}</main>
        <Footer locale={locale} />
      </body>
    </html>
  )
}
