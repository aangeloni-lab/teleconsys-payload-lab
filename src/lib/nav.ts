/*
 * Navigazione Strati rimappata sugli indirizzi attuali di teleconsys.it:
 * in questa fase la livrea cambia l'aspetto, non gli URL.
 */
export type NavLink = { label: string; href: string };
export type NavGroup = { label: string; links: NavLink[]; collapsibleOnMobile?: boolean };
export type NavSection = { id: string; label: string; overview: NavLink; groups: NavGroup[] };

export const solutionLinks: NavLink[] = [
  { label: 'Digital Innovation', href: '/digital-innovation/' },
  { label: 'Cybersecurity', href: '/cybersecurity/' },
  { label: 'Digital Applications', href: '/digital-application/' },
  { label: 'Modern Workplace', href: '/modern-workplace/' },
  { label: 'Digital Infrastructure', href: '/digital-infrastructure/' },
  { label: 'Digital Services', href: '/digital-services/' },
  { label: 'Consulting', href: '/consulting/' },
];

export const governanceLinks: NavLink[] = [
  { label: 'Certifications', href: '/certifications/' },
  { label: 'Code of Ethics', href: '/code-of-ethics/' },
  { label: 'Organizational Model', href: '/organizational-model/' },
  { label: 'Gender Equality', href: '/gender-equality/' },
  { label: 'Whistleblowing', href: '/whistleblowing/' },
  { label: 'Accessibility', href: '/accessibility/' },
  { label: 'Workplace Safety', href: '/workplace-safety/' },
];

// Fascia legale del footer: la governance del menu, più privacy e policy, così header e footer non divergono.
export const legalLinks: NavLink[] = [
  ...governanceLinks,
  { label: 'Privacy', href: '/privacy-and-policy/' },
  { label: 'Policy Cybersecurity', href: '/policy-cybersecurity/' },
];

// Recapiti ufficiali, come sul sito attuale (confermati da Agostino il 23/11/2026).
export const company = {
  email: 'info@teleconsys.it',
  pec: 'teleconsys.mail@postecert.it',
  phone: '+39 06 20396767',
  fax: '+39 06 92912491',
  vat: '07059981006',
};
export const offices = [
  { label: 'Sede legale e operativa', lines: ['Via Groenlandia 31', '00144 Roma RM'] },
  { label: 'Sede operativa Nord', lines: ['Via Copernico 38', 'c/o Business Center Copernico Centrale', '20125 Milano MI'] },
  { label: 'Sede operativa Sud', lines: ['Via G. Agnelli 8', '70056 Molfetta BA'] },
];

export const primaryNav: NavSection[] = [
  {
    id: 'company',
    label: 'Company',
    overview: { label: 'Our Company', href: '/our-company/' },
    groups: [
      {
        label: 'Azienda',
        links: [
          { label: 'Our Company', href: '/our-company/' },
          { label: 'Business Units', href: '/business-unit/' },
          { label: 'Sustainability', href: '/sustainability/' },
        ],
      },
      { label: 'Governance & Compliance', links: governanceLinks, collapsibleOnMobile: true },
    ],
  },
  {
    id: 'solutions',
    label: 'Solutions',
    overview: { label: 'Tutte le aree', href: '/#da-dove-partire' },
    groups: [{ label: 'Aree di offerta', links: solutionLinks }],
  },
  {
    id: 'innovation',
    label: 'Innovation & Products',
    overview: { label: 'Innovation & Products', href: '/open-innovation/' },
    groups: [
      {
        label: 'Innovazione',
        links: [
          { label: 'Open Innovation', href: '/open-innovation/' },
          { label: 'Funded Projects', href: '/funded-projects/' },
        ],
      },
      { label: 'Prodotti', links: [{ label: 'ZEUS', href: '/zeus/' }] },
    ],
  },
  {
    id: 'insights',
    label: 'Insights',
    overview: { label: 'News', href: '/news/' },
    groups: [
      {
        label: 'Per tipo',
        links: [
          { label: 'News', href: '/news/' },
          { label: 'Magazine', href: '/magazine/' },
          { label: 'Case Studies', href: '/case-studies/' },
          { label: 'Events', href: '/events/' },
        ],
      },
    ],
  },
  {
    id: 'careers',
    label: 'Careers',
    overview: { label: 'Careers', href: '/recruitment/' },
    groups: [
      {
        label: 'Lavorare con noi',
        links: [
          { label: 'Recruitment', href: '/recruitment/' },
          { label: 'Job Positions', href: '/job-positions/' },
          { label: 'Live in Teleconsys', href: '/live-in-teleconsys/' },
          { label: 'Open Academy', href: '/openacademy/' },
        ],
      },
    ],
  },
];

export const contactHref = '/consulting/';
// Il pulsante "Contatti" porta ai recapiti nel footer, presenti su ogni pagina.
export const contactsHref = '#contatti';

// Pulsante in apertura per le pagine con un modulo HubSpot (porta al modulo in fondo alla pagina).
export const formButtonLabels: Record<string, string> = {
  '8daa82c7-cd9a-44a7-9aa9-037409e86734': 'Richiedi una consulenza',
  '3d199733-5963-466e-aa72-bdb766eb2017': 'Iscriviti alla newsletter',
  '7fcd17e9-751e-4ca5-90ed-2d96aa5d8d47': 'Invia la tua candidatura',
};

// Canali social, gli stessi della barra in alto del sito WordPress (verificati il 27/11/2026)
export const socialLinks = [
  { label: 'LinkedIn', href: 'https://it.linkedin.com/company/teleconsys', icon: 'linkedin' },
  { label: 'Instagram', href: 'https://www.instagram.com/teleconsys_official/', icon: 'instagram' },
  { label: 'Facebook', href: 'https://it-it.facebook.com/teleconsys/', icon: 'facebook' },
  { label: 'X', href: 'https://x.com/Teleconsys', icon: 'x' },
  { label: 'YouTube', href: 'https://www.youtube.com/@teleconsysspa3284', icon: 'youtube' },
] as const
