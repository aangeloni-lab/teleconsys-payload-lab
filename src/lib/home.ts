import type { Block, ContentEntry } from './types'
import { contactHref, solutionLinks } from './nav'

/*
 * Home della livrea Strati (testi del pacchetto di contenuti v1), con i collegamenti
 * rimappati sugli indirizzi attuali e gli approfondimenti presi dal CMS.
 * Da verificare prima della pubblicazione: i numeri del blocco "Teleconsys in numeri".
 */
// Le sei aree con i testi del sito attuale; le foto sono quelle accanto alle aree nella home di WordPress.
const offering = [
  ['Digital Innovation', 'Soluzioni realizzate con l’utilizzo dei principali digital enabler, volte a realizzare progetti sperimentali e soluzioni innovative.'],
  ['Cybersecurity', 'Consulenza strategica e di supporto operativo in ambito cybersecurity, integrazione di prodotti leader nella sicurezza ed erogazione di servizi gestiti.'],
  ['Digital Applications', 'Applicazioni software già disponibili, disegnate per digitalizzare processi di vario tipo per clienti di differenti settori economici.'],
  ['Modern Workplace', 'Soluzioni volte a digitalizzare processi e postazioni di lavoro, abilitando lo smart working in modo efficiente, collaborativo, sicuro e ubiquo.'],
  ['Digital Infrastructure', 'Soluzioni integrate e ingegnerizzate, servizi gestiti e consulenza in ambito infrastrutture abilitanti.'],
  ['Digital Services', 'Servizi IT che si sviluppano lungo l’intera service value chain, da quelli gestiti a quelli on-premise, supportati da tecnologie innovative.'],
].map(([title, body]) => ({ title, body, href: solutionLinks.find((l) => l.label === title)?.href }))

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
  ...homeAssetPaths.metalab,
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
    heading: 'Guidiamo le organizzazioni verso il futuro tecnologico',
    intro: 'Combiniamo innovazione e affidabilità per creare valore in ogni progetto.',
    actions: [
      { label: 'Richiedi una consulenza', href: contactHref, priority: 'primary' },
      { label: 'Esplora le aree', href: '#offerta', priority: 'secondary' },
    ],
    visual: 'band',
    video: assets.heroVideo ? { url: assets.heroVideo.url } : undefined,
  },
  {
    id: 'numeri',
    blockType: 'metricGroup',
    heading: 'Teleconsys in numeri',
    items: [
      { value: 130, qualifier: 'plus', label: 'Persone', description: 'Persone impegnate nella trasformazione digitale, fra dipendenti e collaboratori.' },
      { value: 20, qualifier: 'plus', label: 'Anni', description: 'Anni di esperienza e di attività nel settore tecnologico.' },
      { value: 50, qualifier: 'plus', label: 'Certificazioni', description: 'Certificazioni aziendali e individuali, a garanzia della qualità e dell’innovazione.' },
      { value: 200, qualifier: 'plus', label: 'Progetti', description: 'Progetti completati ogni anno in ambito pubblico e privato.' },
    ],
    // l'immagine dell'onda accanto ai numeri non aggiungeva informazioni (audit, punto 4)
  },
  {
    id: 'offerta',
    blockType: 'cardGrid',
    variant: 'tiles',
    heading: 'Le nostre aree',
    intro:
      'Supportiamo le aziende con soluzioni personalizzate per affrontare le sfide della trasformazione digitale e cogliere nuove opportunità di crescita.',
    items: offering,
    images: assets.areas,
  },
  ...(assets.metalab.length
    ? ([
        {
          id: 'metalab',
          blockType: 'media',
          variant: 'feature',
          surface: 'base',
          label: 'Metalab',
          heading: 'Uno spazio virtuale per la formazione e la collaborazione',
          body: 'MetaLab è lo spazio virtuale di Teleconsys dedicato a esperienze immersive di formazione, onboarding e condivisione, pensato per sperimentare nuove modalità di apprendimento e collaborazione.',
          mediaAlt: '',
          images: assets.metalab.map((m) => ({ ...m, alt: '' })),
          // niente pulsante verso Spatial.io: la pagina esterna si apre nera (audit, punti 6 e 13)
        },
      ] as Block[])
    : []),
  {
    id: 'business-units',
    blockType: 'cardGrid',
    variant: 'businessUnits',
    surface: 'raised',
    heading: 'Due business unit',
    intro: 'Due unità specializzate che lavorano in sinergia sugli stessi progetti.',
    items: [
      {
        key: 'aurora',
        title: 'Aurora',
        subtitle: 'Applicazioni, dati ed esperienza d’uso',
        body: 'Progettiamo e realizziamo il software che digitalizza i processi: applicazioni su misura, integrazione dei dati e interfacce che le persone usano davvero, dalla prima analisi fino all’esercizio.',
      },
      {
        key: 'zenith',
        title: 'Zenith',
        subtitle: 'Cybersecurity, governance e infrastrutture',
        body: 'Proteggiamo e teniamo in esercizio l’infrastruttura digitale: consulenza di governance, servizi gestiti di sicurezza, reti e data center progettati per garantire continuità operativa, affidabilità e resilienza anche in situazioni critiche.',
      },
    ],
  },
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
    id: 'persone',
    blockType: 'cta',
    variant: 'people',
    surface: 'raised',
    heading: 'Entra a far parte del nostro mondo',
    body: 'Offriamo opportunità di crescita e programmi formativi per valorizzare i talenti.',
    images: assets.people,
    actions: [
      { label: 'Scopri Careers', href: '/recruitment/', priority: 'primary' },
      { label: 'Posizioni aperte', href: '/job-positions/', priority: 'quiet' },
    ],
  },
  {
    id: 'contatto',
    blockType: 'cta',
    variant: 'closing',
    surface: 'deep',
    heading: 'Raccontaci il prossimo progetto',
    body: 'Combiniamo innovazione e affidabilità per creare valore in ogni progetto.',
    actions: [
      { label: 'Richiedi una consulenza', href: contactHref, priority: 'primary' },
      { label: 'Iscriviti alla newsletter', href: '/newsletter/', priority: 'secondary' },
    ],
  },
]
