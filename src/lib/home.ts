import type { Block, ContentEntry } from './types'
import { contactHref } from './nav'
import type { Locale } from './i18n'

/*
 * Home della livrea Strati (testi del pacchetto di contenuti v1), con i collegamenti
 * rimappati sugli indirizzi attuali e gli approfondimenti presi dal CMS.
 * Da verificare prima della pubblicazione: i numeri del blocco "Teleconsys in numeri".
 */

/** Percorsi su WordPress dei file della home attuale, riusati qui (si migrano con `npm run layout`). */
export const homeAssetPaths = {
  heroVideo: '/wp-content/uploads/2025/06/V_Teleconsys.mp4',
  wave: '/wp-content/uploads/2025/04/foto_rett_2-2.png',
  metalab: ['/wp-content/uploads/2025/05/Teleconsys-Metalab-1400x700.jpg', '/wp-content/uploads/2025/05/Teleconsys-metaverso-aziendale-1120x800.jpg'],
  // persone al lavoro, dalle pagine Careers del sito attuale
  people: [
    '/wp-content/uploads/2025/06/Teleconsys-Girls.jpg',
    '/wp-content/uploads/2025/07/teleconsys-workspace.jpg',
    '/wp-content/uploads/2025/06/Teleconsys-women-at-work.jpg',
    '/wp-content/uploads/2025/07/Employer-Branding.jpg',
    '/wp-content/uploads/2025/06/Teleconsys-vivere-l_azienda.jpg',
    '/wp-content/uploads/2025/06/Team-HR.jpg',
  ],
  // una foto ogni due aree, nell'ordine in cui compaiono
  areas: [
    '/wp-content/uploads/2025/04/foto_rett_3.png',
    '/wp-content/uploads/2025/04/foto_rett_4.png',
    '/wp-content/uploads/2025/06/Teleconsys_Fede.jpg',
  ],
}
/** Video delle aperture di News e Magazine sul sito attuale. */
export const listingVideoPaths = {
  news: '/wp-content/uploads/2025/06/News.mp4',
  magazine: '/wp-content/uploads/2025/06/Video-MAGAZINE.mp4',
}
export const allHomeAssetPaths = [
  homeAssetPaths.heroVideo,
  homeAssetPaths.wave,
  ...homeAssetPaths.areas,
  ...homeAssetPaths.people,
  listingVideoPaths.news,
  listingVideoPaths.magazine,
]

type Pic = { url: string; alt: string }
export type HomeAssets = { areas: Pic[]; heroVideo?: Pic; wave?: Pic; metalab: Pic[]; people?: Pic[] }

const homeText = {
  it: {
    heading: 'Innoviamo con responsabilità. Proteggiamo ciò che conta.',
    intro: 'Siamo una Digital Innovation Company: affianchiamo imprese e pubbliche amministrazioni nella trasformazione digitale unendo sicurezza, innovazione e sostenibilità.',
    consult: 'Richiedi una consulenza',
    start: 'Da dove partire',
    numbers: 'Teleconsys in numeri',
    metrics: [
      ['Persone', 'Persone impegnate nella trasformazione digitale, fra dipendenti e collaboratori. Una su quattro ha meno di 32 anni.'],
      ['Anni', 'Anni di esperienza nel settore tecnologico: Teleconsys è nata a Roma nel 2002.'],
      ['Certificazioni', 'Certificazioni e attestazioni di conformità dei sistemi di gestione: qualità, sicurezza, continuità, innovazione, intelligenza artificiale e responsabilità sociale.'],
      ['Progetti', 'Progetti completati ogni anno in ambito pubblico e privato.'],
    ],
    insights: 'Approfondimenti e tendenze',
    allNews: 'Tutte le news',
    allMagazine: 'Tutto il Magazine',
    closing: 'Raccontaci il prossimo progetto',
    closingBody: 'Combiniamo innovazione e affidabilità per creare valore in ogni progetto.',
  },
  en: {
    heading: 'We innovate responsibly. We protect what matters.',
    intro: 'We are a Digital Innovation Company: we support businesses and public administrations in their digital transformation, combining security, innovation and sustainability.',
    consult: 'Request a consultation',
    start: 'Where to start',
    numbers: 'Teleconsys in numbers',
    metrics: [
      ['People', 'People working on digital transformation, including employees and contractors. One in four is under 32.'],
      ['Years', 'Years of experience in the technology sector: Teleconsys was founded in Rome in 2002.'],
      ['Certifications', 'Certifications and attestations of conformity for management systems: quality, security, continuity, innovation, artificial intelligence and corporate social responsibility.'],
      ['Projects', 'Projects completed every year in the public and private sectors.'],
    ],
    insights: 'Insights and trends (in Italian)',
    allNews: 'All news',
    allMagazine: 'The whole Magazine',
    closing: 'Tell us about your next project',
    closingBody: 'We combine innovation and reliability to create value in every project.',
  },
}

export const homeLayout = (latest: ContentEntry[], assets: HomeAssets = { areas: [], metalab: [] }, locale: Locale = 'it'): Block[] => {
  const x = homeText[locale]
  const consultHref = locale === 'en' ? `/en${contactHref}` : contactHref
  return [
  {
    id: 'hero',
    blockType: 'hero',
    variant: 'home',
    cue: 'Secure Innovation',
    heading: x.heading,
    intro: x.intro,
    actions: [
      { label: x.consult, href: consultHref, priority: 'primary' },
      { label: x.start, href: '#da-dove-partire', priority: 'secondary' },
    ],
    visual: 'band',
    video: assets.heroVideo ? { url: assets.heroVideo.url } : undefined,
  },
  {
    id: 'numeri',
    blockType: 'metricGroup',
    heading: x.numbers,
    items: [
      { value: 135, qualifier: 'plus', label: x.metrics[0][0], description: x.metrics[0][1] },
      { value: 20, qualifier: 'plus', label: x.metrics[1][0], description: x.metrics[1][1] },
      { value: 12, label: x.metrics[2][0], description: x.metrics[2][1] },
      { value: 200, qualifier: 'plus', label: x.metrics[3][0], description: x.metrics[3][1] },
    ],
    // l'immagine dell'onda accanto ai numeri non aggiungeva informazioni (audit, punto 4)
  },
  // 26/11/2026: tolte dalla home le sezioni aree (sostituita da "Da dove partire"), Business Unit e Careers.
  // sezione MetaLab tolta il 25/11/2026: lo spazio su Spatial.io non si carica e non c'era un modo per entrarci
  ...(latest.length
    ? ([
        {
          id: 'insights',
          blockType: 'contentList',
          variant: 'feed',
          heading: x.insights,
          entries: latest,
          footerActions: [
            { label: x.allNews, href: '/news/', priority: 'secondary' },
            { label: x.allMagazine, href: '/magazine/', priority: 'secondary' },
          ],
        },
      ] as Block[])
    : []),
  {
    id: 'contatto',
    blockType: 'cta',
    variant: 'closing',
    surface: 'deep',
    heading: x.closing,
    body: x.closingBody,
    actions: [
      { label: x.consult, href: consultHref, priority: 'primary' },
      { label: x.start, href: '#da-dove-partire', priority: 'secondary' },
    ],
  },
  ]
}
