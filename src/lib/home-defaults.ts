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
