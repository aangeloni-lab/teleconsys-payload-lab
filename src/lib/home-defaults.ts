/*
 * Testi predefiniti delle sezioni della home gestite da Payload (globale "Home").
 * Valgono finché il campo corrispondente nell'admin è vuoto.
 * Bozzetto approvato da Agostino il 26/11/2026.
 */
export type HomeNeed = { question: string; answer?: string; linkLabel?: string; href?: string }
export type HomeProduct = { name: string; text?: string; href?: string }

export const homeDefaults = {
  spotlight: {
    name: 'ZEUS',
    tagline: 'Postura di sicurezza, NIS2 e AI Act sotto controllo, in un’unica piattaforma.',
    points: [
      'Assessment guidato su ISO/IEC 27001, ACN, NIS2 e Zero Trust',
      'Roadmap di adeguamento e report per il management',
      'Governance dell’AI: AI Act, ISO/IEC 42001, NIST AI RMF',
    ],
    awards: 'CEO4LIFE Award 2024, categoria Cybersecurity · Fintech Awards Italia 2025, miglior piattaforma di compliance',
    href: '/zeus/',
    demoHref: '/consulting/',
    imageFile: 'Grafico_Metodologia_ZEUS_new.jpg',
  },
  needs: [
    { question: 'Devo adeguarmi alla NIS2', answer: 'Assessment, roadmap e governance della sicurezza.', linkLabel: 'ZEUS e compliance', href: '/zeus/' },
    { question: 'Voglio usare l’AI in modo sicuro', answer: 'Agenti, avatar e governance secondo AI Act e ISO/IEC 42001.', linkLabel: 'HAVEN e Digital Innovation', href: '/haven/' },
    { question: 'Devo digitalizzare moduli e processi', answer: 'Pratiche online, firma digitale e workflow approvativi.', linkLabel: 'ApplyNow e TCSign', href: '/apply-now/' },
    { question: 'Voglio sapere quanto sono esposto', answer: 'Vulnerability assessment, penetration test, simulazioni di attacco.', linkLabel: 'Cybersecurity', href: '/cybersecurity/' },
    { question: 'Mi serve un’infrastruttura resiliente', answer: 'Cloud ibrido, edge computing, continuità operativa.', linkLabel: 'T-RACK e Digital Infrastructure', href: '/digital-infrastructure/' },
    { question: 'Voglio un IT gestito e monitorato', answer: 'Servizi gestiti, AIOps, assistenza specialistica.', linkLabel: 'Digital Services', href: '/digital-services/' },
  ] as HomeNeed[],
  products: [
    { name: 'HAVEN', text: 'Avatar digitali con AI per assistenza e informazione in linguaggio naturale.', href: '/haven/' },
    { name: 'ApplyNow', text: 'Modulistica e procedimenti digitali low-code, qualificata ACN QC1.', href: '/apply-now/' },
    { name: 'TCSign', text: 'Firma digitale e percorsi approvativi senza carta, da PC e smartphone.', href: '/tcsign/' },
    { name: 'T-RACK', text: 'Micro data center tattico: calcolo enterprise e AI sul campo.', href: '/t-rack/' },
  ] as HomeProduct[],
  caseStudy: {
    title: 'TCSign per l’Università di Tor Vergata',
    text: 'Firma digitale e percorsi approvativi senza carta per l’ateneo, da PC e da smartphone.',
    href: '/tcsign-per-luniversita-di-tor-vergata/',
    imageFile: 'Teleconsys-DONNE.jpg',
  },
  proofs: ['ISO/IEC 27001', 'ISO/IEC 42001', 'ISO 22301', 'UNI/PdR 125', 'Qualifica ACN QC1', 'CEO4LIFE Award 2024 e 2025', 'Fintech Awards Italia 2025'],
}

/** Versione inglese dei testi predefiniti (4/12/2026). I collegamenti si localizzano al momento di mostrarli. */
export const homeDefaultsEn: typeof homeDefaults = {
  spotlight: {
    ...homeDefaults.spotlight,
    tagline: 'Security posture, NIS2 and the AI Act under control, in a single platform.',
    points: [
      'Guided assessment on ISO/IEC 27001, ACN, NIS2 and Zero Trust',
      'Compliance roadmap and management reports',
      'AI governance: AI Act, ISO/IEC 42001, NIST AI RMF',
    ],
    awards: 'CEO4LIFE Award 2024, Cybersecurity category · Fintech Awards Italia 2025, best compliance platform',
  },
  needs: [
    { question: 'I need to comply with NIS2', answer: 'Assessment, roadmap and security governance.', linkLabel: 'ZEUS and compliance', href: '/zeus/' },
    { question: 'I want to use AI safely', answer: 'Agents, avatars and governance under the AI Act and ISO/IEC 42001.', linkLabel: 'HAVEN and Digital Innovation', href: '/haven/' },
    { question: 'I need to digitise forms and processes', answer: 'Online procedures, digital signature and approval workflows.', linkLabel: 'ApplyNow and TCSign', href: '/apply-now/' },
    { question: 'I want to know how exposed I am', answer: 'Vulnerability assessment, penetration testing, attack simulations.', linkLabel: 'Cybersecurity', href: '/cybersecurity/' },
    { question: 'I need a resilient infrastructure', answer: 'Hybrid cloud, edge computing, business continuity.', linkLabel: 'T-RACK and Digital Infrastructure', href: '/digital-infrastructure/' },
    { question: 'I want managed, monitored IT', answer: 'Managed services, AIOps, specialist support.', linkLabel: 'Digital Services', href: '/digital-services/' },
  ],
  products: [
    { name: 'HAVEN', text: 'AI-powered digital avatars for assistance and information in natural language.', href: '/haven/' },
    { name: 'ApplyNow', text: 'Low-code digital forms and procedures, ACN QC1 qualified.', href: '/apply-now/' },
    { name: 'TCSign', text: 'Paperless digital signature and approval workflows, from PC and smartphone.', href: '/tcsign/' },
    { name: 'T-RACK', text: 'Tactical micro data centre: enterprise computing and AI in the field.', href: '/t-rack/' },
  ],
  caseStudy: {
    ...homeDefaults.caseStudy,
    title: 'TCSign for the University of Rome Tor Vergata',
    text: 'Paperless digital signature and approval workflows for the university, from PC and smartphone.',
  },
  proofs: ['ISO/IEC 27001', 'ISO/IEC 42001', 'ISO 22301', 'UNI/PdR 125', 'ACN QC1 qualification', 'CEO4LIFE Award 2024 and 2025', 'Fintech Awards Italia 2025'],
}
