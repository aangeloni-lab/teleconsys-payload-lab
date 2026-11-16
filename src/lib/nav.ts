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
  { label: 'Digital Application', href: '/digital-application/' },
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
  { label: 'Annual Report', href: '/annual-report/' },
  { label: 'Sustainability Report', href: '/sustainability-report/' },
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
    overview: { label: 'Tutte le aree', href: '/#offerta' },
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
