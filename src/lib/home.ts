import type { Block, ContentEntry } from './types'
import { contactHref } from './nav'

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

export const homeLayout = (latest: ContentEntry[], assets: HomeAssets = { areas: [], metalab: [] }): Block[] => [
  {
    id: 'hero',
    blockType: 'hero',
    variant: 'home',
    cue: 'Secure Innovation',
    heading: 'Innoviamo con responsabilità. Proteggiamo ciò che conta.',
    intro: 'Siamo una Digital Innovation Company: affianchiamo imprese e pubbliche amministrazioni nella trasformazione digitale unendo sicurezza, innovazione e sostenibilità.',
    actions: [
      { label: 'Richiedi una consulenza', href: contactHref, priority: 'primary' },
      { label: 'Da dove partire', href: '#da-dove-partire', priority: 'secondary' },
    ],
    visual: 'band',
    video: assets.heroVideo ? { url: assets.heroVideo.url } : undefined,
  },
  {
    id: 'numeri',
    blockType: 'metricGroup',
    heading: 'Teleconsys in numeri',
    items: [
      { value: 135, qualifier: 'plus', label: 'Persone', description: 'Persone impegnate nella trasformazione digitale, fra dipendenti e collaboratori. Una su quattro ha meno di 32 anni.' },
      { value: 20, qualifier: 'plus', label: 'Anni', description: 'Anni di esperienza nel settore tecnologico: Teleconsys è nata a Roma nel 2002.' },
      { value: 12, label: 'Certificazioni', description: 'Certificazioni e attestazioni di conformità dei sistemi di gestione: qualità, sicurezza, continuità, innovazione, intelligenza artificiale e responsabilità sociale.' },
      { value: 200, qualifier: 'plus', label: 'Progetti', description: 'Progetti completati ogni anno in ambito pubblico e privato.' },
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
          heading: 'Approfondimenti e tendenze',
          entries: latest,
          footerActions: [
            { label: 'Tutte le news', href: '/news/', priority: 'secondary' },
            { label: 'Tutto il Magazine', href: '/magazine/', priority: 'secondary' },
          ],
        },
      ] as Block[])
    : []),
  {
    id: 'contatto',
    blockType: 'cta',
    variant: 'closing',
    surface: 'deep',
    heading: 'Raccontaci il prossimo progetto',
    body: 'Combiniamo innovazione e affidabilità per creare valore in ogni progetto.',
    actions: [
      { label: 'Richiedi una consulenza', href: contactHref, priority: 'primary' },
      { label: 'Da dove partire', href: '#da-dove-partire', priority: 'secondary' },
    ],
  },
]
