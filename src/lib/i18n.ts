/**
 * Versione inglese del sito (4/12/2026).
 *
 * L'italiano resta la lingua principale, sugli indirizzi di sempre. L'inglese vive sotto /en/ con gli stessi
 * percorsi (/our-company/ → /en/our-company/). I testi delle pagine sono campi localizzati di Payload;
 * i testi scritti nel codice (menu, pulsanti, piè di pagina) passano da questo dizionario.
 *
 * Gli Insights (articoli, News, Magazine, Case Studies, Events) non sono tradotti, per scelta di Agostino:
 * dalla versione inglese i collegamenti a quelle pagine portano alla versione italiana.
 */
export type Locale = 'it' | 'en'
export const locales: Locale[] = ['it', 'en']

/** Percorsi degli Insights: restano solo in italiano. Gli articoli si aggiungono a parte (sono nel database). */
export const italianOnlyPaths = ['/news/', '/magazine/', '/case-studies/', '/events/']

export const localeFromPath = (pathname: string | null | undefined): Locale =>
  pathname === '/en' || pathname?.startsWith('/en/') ? 'en' : 'it'

/** Percorso senza il prefisso della lingua: /en/our-company/ → /our-company/ */
export const stripLocale = (pathname: string) => (localeFromPath(pathname) === 'en' ? pathname.slice(3) || '/' : pathname)

const isInternal = (href: string) => href.startsWith('/') && !href.startsWith('//')
const isAsset = (href: string) =>
  /^\/(api|admin|brand|media|_next|wp-content|backup|anteprima|routing-lookup)(\/|$)/.test(href) || /\.[a-z0-9]{2,5}([?#]|$)/i.test(href)

/**
 * Indirizzo nella lingua indicata. In inglese i percorsi interni prendono /en davanti, tranne file, admin
 * e pagine solo italiane (Insights e articoli: `extraItalianOnly` contiene i percorsi degli articoli).
 */
export function localizeHref(href: string | null | undefined, locale: Locale, extraItalianOnly?: Set<string>): string {
  if (!href) return href ?? ''
  if (locale === 'it' || !isInternal(href) || isAsset(href)) return href
  if (href === '/en' || href.startsWith('/en/')) return href
  const path = href.split(/[?#]/)[0]
  const withSlash = path.endsWith('/') ? path : `${path}/`
  if (italianOnlyPaths.includes(withSlash) || extraItalianOnly?.has(withSlash)) return href
  return href === '/' ? '/en/' : `/en${href}`
}

/** Applica localizeHref a ogni collegamento interno dentro un documento (blocchi, testo ricco, campi link). */
export function localizeLinks<T>(data: T, locale: Locale, extraItalianOnly?: Set<string>): T {
  if (locale === 'it') return data
  const LINK_KEYS = new Set(['href', 'url', 'link', 'demoHref'])
  const walk = (v: any, key?: string): any => {
    if (typeof v === 'string') return key && LINK_KEYS.has(key) ? localizeHref(v, locale, extraItalianOnly) : v
    if (Array.isArray(v)) return v.map((x) => walk(x))
    if (v && typeof v === 'object') {
      // non toccare i documenti media (hanno "url" del file)
      if ('mimeType' in v && 'filename' in v) return v
      const out: any = {}
      for (const [k, x] of Object.entries(v)) out[k] = walk(x, k)
      return out
    }
    return v
  }
  return walk(data)
}

/** Testi scritti nel codice: chiave = testo italiano, valore = traduzione inglese. */
const en: Record<string, string> = {
  // menu e intestazione
  Azienda: 'Company',
  'Tutte le aree': 'All areas',
  'Aree di offerta': 'Areas of expertise',
  Innovazione: 'Innovation',
  Prodotti: 'Products',
  'Per tipo': 'By type',
  'Lavorare con noi': 'Work with us',
  Contatti: 'Contacts',
  Menu: 'Menu',
  Chiudi: 'Close',
  Principale: 'Main',
  'Iscriviti alla': 'Subscribe to the',
  newsletter: 'newsletter',
  'Iscriviti alla newsletter': 'Subscribe to the newsletter',
  'Teleconsys sui social': 'Teleconsys on social media',
  '(si apre in una nuova scheda)': '(opens in a new tab)',
  'Vai al contenuto': 'Skip to content',
  'Torna all’inizio della pagina': 'Back to the top of the page',
  Percorso: 'Breadcrumb',
  Lingua: 'Language',
  'Versione italiana': 'Italian version',
  'English version': 'English version',
  // piè di pagina
  'Teleconsys S.p.A. Secure Innovation per la trasformazione digitale di imprese e istituzioni.':
    'Teleconsys S.p.A. Secure Innovation for the digital transformation of businesses and institutions.',
  'Mappa del sito': 'Site map',
  Recapiti: 'Contact details',
  'Sede legale e operativa': 'Registered and operational office',
  'Sede operativa Nord': 'Northern operational office',
  'Sede operativa Sud': 'Southern operational office',
  'Governance e note legali': 'Governance and legal notes',
  'C.F. e P.IVA': 'Tax code and VAT no.',
  Tel: 'Tel',
  // pulsanti e moduli
  'Richiedi una consulenza': 'Request a consultation',
  'Invia la tua candidatura': 'Send your application',
  'Compila il modulo': 'Fill in the form',
  'Richiedi una demo': 'Request a demo',
  Scopri: 'Discover',
  'Scopri di più': 'Learn more',
  Approfondisci: 'Learn more',
  'Visualizza il certificato': 'View the certificate',
  'Visualizza l’attestazione': 'View the attestation',
  'Soluzioni e servizi': 'Solutions and services',
  'Esplora soluzioni e servizi': 'Explore solutions and services',
  'Apri il PDF': 'Open the PDF',
  Contenuto: 'Content',
  Approfondimenti: 'Insights',
  Schede: 'Cards',
  Immagini: 'Images',
  // home
  'In evidenza': 'Highlights',
  Evento: 'Event',
  Notizia: 'News',
  Auguri: 'Greetings',
  Soluzione: 'Solution',
  Pausa: 'Pause',
  Avvia: 'Play',
  'Ferma lo scorrimento automatico': 'Stop automatic rotation',
  'Avvia lo scorrimento automatico': 'Start automatic rotation',
  'Scheda precedente': 'Previous slide',
  'Scheda successiva': 'Next slide',
  'Vai alla scheda': 'Go to slide',
  di: 'of',
  carosello: 'carousel',
  scheda: 'slide',
  'Soluzione in primo piano': 'Featured solution',
  'Da dove partire': 'Where to start',
  'Dalla tua esigenza alla soluzione giusta.': 'From your need to the right solution.',
  'Le nostre soluzioni': 'Our solutions',
  'Storia di successo': 'Success story',
  'Storie di successo': 'Success stories',
  'Leggi il caso': 'Read the case',
  'Teleconsys NOW, ogni mese nella tua casella': 'Teleconsys NOW, in your inbox every month',
  'Progetti, eventi e approfondimenti su tecnologia e cybersecurity.': 'Projects, events and insights on technology and cybersecurity (in Italian).',
  'Leggi la storia': 'Read the story',
  'Certificazioni, qualifiche e riconoscimenti': 'Certifications, qualifications and awards',
  'Pausa video': 'Pause video',
  'Riproduci video': 'Play video',
  // articoli e elenchi (pagine solo italiane, ma i testi comuni servono nelle schede)
  'Continua a leggere': 'Keep reading',
  'Ultimi articoli': 'Latest articles',
  'Tutte le notizie': 'All news',
  // anteprima e avvisi
  'This page is available in English.': 'This page is available in English.',
  'Pagina non trovata': 'Page not found',
}

export function t(s: string, locale: Locale): string {
  return locale === 'en' ? (en[s] ?? s) : s
}

/** Etichette alternative per i collegamenti: indirizzi delle due versioni di una pagina (hreflang). */
export function alternates(pathIt: string) {
  return { it: pathIt, en: localizeHref(pathIt, 'en') }
}

/**
 * Lingua di un indirizzo e indirizzi della stessa pagina nelle due lingue (lato client e server).
 * `en` è null per le pagine solo italiane (Insights e articoli, elencati in `italianOnly`).
 */
export function languageTargets(pathname: string, italianOnly: string[] | Set<string> = []) {
  const locale = localeFromPath(pathname)
  const it = stripLocale(pathname) || '/'
  const withSlash = it.endsWith('/') ? it : `${it}/`
  const set = italianOnly instanceof Set ? italianOnly : new Set(italianOnly)
  const onlyIt = italianOnlyPaths.includes(withSlash) || set.has(withSlash)
  return { locale, it, en: onlyIt ? null : localizeHref(it, 'en') }
}
