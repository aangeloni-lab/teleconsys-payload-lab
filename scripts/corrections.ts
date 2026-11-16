/**
 * Correzioni editoriali dall'audit del sito (AUDIT DEL SITO WEB TELECONSYS, novembre 2026).
 *
 * Si applicano al testo di WordPress durante `npm run layout` / `npm run migrate`, quindi restano anche
 * se la migrazione si ripete. Il numero tra parentesi è il punto dell'audit.
 *
 * Tipi di correzione su un blocco di testo (paragrafo, titolo, voce di elenco):
 *   find/replace       sostituisce un pezzo di testo
 *   sentence/replace   sostituisce la frase che comincia con "sentence" (fino al punto)
 *   block/replace      sostituisce tutto il blocco che comincia con "block" (testo semplice)
 *   block/html         sostituisce tutto il blocco con HTML (più paragrafi, elenchi)
 *   block/remove       toglie il blocco (nth: quale occorrenza, 1 = la prima)
 */

export type Fix =
  | { find: string; replace: string }
  | { sentence: string; replace: string }
  | { block: string; replace: string }
  | { block: string; html: string }
  | { block: string; remove: true; nth?: number }

export type CardsItem = { position?: string; title: string; body?: string; image?: unknown; href?: string }

export type PageFixes = {
  /** titolo della pagina (menu, breadcrumb, scheda del browser) */
  title?: string
  hero?: { heading?: string; intro?: string; cue?: string }
  /** niente video in apertura (es. doppione di un'altra pagina) */
  noVideo?: boolean
  /** niente immagine in apertura */
  noImage?: boolean
  fixes?: Fix[]
  /** ritocchi del DOM di WordPress prima della conversione */
  dom?: (doc: Document) => void
  /** ritocchi dei blocchi già costruiti */
  blocks?: (blocks: any[]) => any[]
}

const BU_CODES = /^(NEGIS|ADUX|SEOP|STIN|CYGO)(\s*\|\s*(NEGIS|ADUX|SEOP|STIN|CYGO))*$/i

export const corrections: Record<string, PageFixes> = {
  // ---------- About us ----------
  '/our-company/': {
    hero: { heading: 'Affianchiamo le organizzazioni nella trasformazione digitale' }, // 14
    fixes: [
      // 15: "Chi siamo" ripeteva parola per parola la Mission. Testo nuovo, con fatti presi dal sito stesso.
      {
        block: 'Trasformiamo la visione aziendale in azioni concrete',
        replace:
          'Teleconsys è un’azienda italiana di servizi ICT e cybersecurity, fondata a Roma nel 2002, con sedi a Roma, Milano e Molfetta. Progettiamo, realizziamo e gestiamo soluzioni digitali, infrastrutture e servizi di sicurezza per amministrazioni pubbliche e aziende private.',
      },
    ],
  },

  '/a-success-story/': {
    fixes: [
      {
        // 18
        sentence: 'Nata il 2 maggio 2002',
        replace:
          'Fondata il 2 maggio 2002 da Agostino Angeloni e Fabio Mondino, Teleconsys nasce da una visione imprenditoriale condivisa che, grazie a passione, competenze e lungimiranza, ha trasformato una startup in una realtà aziendale consolidata. ',
      },
      {
        // 19
        sentence: 'I due fondatori hanno conquistato',
        replace:
          'Nel corso degli anni, Teleconsys ha consolidato la propria presenza sul mercato, costruendo rapporti di fiducia con clienti di rilievo grazie alla qualità dei servizi, alle competenze specialistiche e all’affidabilità delle soluzioni proposte. ',
      },
      // 17: nessun riferimento alle cinque Business Unit
      { find: 'strutturandosi in una SpA che oggi conta cinque Business Unit e una forte vocazione', replace: 'strutturandosi in una SpA con una forte vocazione' },
      {
        // 20
        block: 'Oggi, con oltre 20 anni di esperienza',
        replace:
          'Con oltre vent’anni di esperienza, Teleconsys continua a crescere, valorizzando le proprie competenze, investendo nelle persone e sviluppando soluzioni tecnologiche in grado di rispondere alle esigenze di un mercato in continua evoluzione.',
      },
      {
        // 21
        block: 'Teleconsys ha saputo trasformare visione e competenza',
        replace:
          'Dal 2002 a oggi, Teleconsys ha attraversato importanti tappe di crescita e trasformazione. Ripercorriamo i momenti che hanno contribuito allo sviluppo dell’azienda, al consolidamento delle competenze e all’ampliamento delle attività.',
      },
      {
        // 23
        block: 'Vincitori agli Employer Branding Awards',
        replace:
          'Teleconsys riceve un riconoscimento agli Employer Branding Awards per il proprio impegno nella valorizzazione delle persone e nella creazione di un ambiente di lavoro orientato alla crescita professionale.',
      },
      {
        block: 'Teleconsys diventa Ambassador',
        replace:
          'Teleconsys assume il ruolo di Ambassador, contribuendo alla diffusione di buone pratiche di employer branding e alla valorizzazione delle persone nel mondo del lavoro.',
      },
    ],
    // 22: le tappe erano sparse in righe diverse, con il 2024 dopo il 2025. Si raccolgono in un'unica timeline
    // ordinata per anno, subito dopo il testo introduttivo "Timeline".
    dom: (doc) => {
      const years = Array.from(doc.querySelectorAll('h2')).filter((h) => /^(19|20)\d{2}$/.test((h.textContent || '').trim()))
      if (years.length < 3) return
      const steps: { year: string; html: string }[] = []
      const paras = Array.from(doc.querySelectorAll('p'))
      for (const h of years) {
        // il testo della tappa è il primo paragrafo non vuoto che segue l'anno nel documento
        const p = paras.find((x) => x.isConnected && (h.compareDocumentPosition(x) & 4) && (x.textContent || '').trim())
        steps.push({ year: h.textContent!.trim(), html: p ? p.innerHTML : '' })
        p?.remove()
        h.remove()
      }
      steps.sort((a, b) => Number(a.year) - Number(b.year))
      const row = doc.createElement('div')
      row.className = 'row'
      row.innerHTML = steps.map((st) => `<div class="col box_timeline"><h2>${st.year}</h2><p>${st.html}</p></div>`).join('')
      const anchor = Array.from(doc.querySelectorAll('h6')).find((x) => /^timeline$/i.test((x.textContent || '').trim()))
      const anchorRow = anchor?.closest('.row')
      if (anchorRow) anchorRow.after(row)
      else doc.body.appendChild(row)
    },
  },

  '/business-unit/': {
    hero: { heading: 'Competenze integrate, soluzioni concrete' }, // 27
    fixes: [
      {
        // 25: struttura con due Business Unit, come nel pacchetto contenuti di Strati (da confermare)
        block: 'Teleconsys è strutturata in cinque Business Units',
        replace:
          'Teleconsys è organizzata in due Business Unit specializzate, Aurora e Zenith, che lavorano in sinergia sugli stessi progetti insieme all’area Ingegneria d’Offerta, per offrire soluzioni innovative e su misura.',
      },
    ],
    // 26: le cinque schede (ADUX, CYGO, NEGIS, SEOP, STIN) diventano le due Business Unit attuali
    blocks: (blocks) => {
      const i = blocks.findIndex((b) => b.blockType === 'features' && b.items?.some((it: any) => /Ingegneria d’Offerta/.test(it.heading || '')))
      if (i < 0) return blocks
      const engineering = blocks[i].items.find((it: any) => /Ingegneria d’Offerta/.test(it.heading || ''))
      blocks[i] = {
        blockType: 'cards',
        variant: 'boxes',
        heading: 'Le nostre Business Unit',
        items: [
          {
            position: 'Aurora',
            title: 'Applicazioni, dati ed esperienza d’uso',
            body: 'Progettiamo e realizziamo il software che digitalizza i processi: applicazioni su misura, integrazione dei dati e interfacce che le persone usano davvero, dalla prima analisi fino all’esercizio.',
          },
          {
            position: 'Zenith',
            title: 'Cybersecurity, governance e infrastrutture',
            body: 'Proteggiamo e teniamo in esercizio l’infrastruttura digitale: consulenza di governance, servizi gestiti di sicurezza, reti e data center progettati per garantire continuità e resilienza.',
          },
          {
            position: 'Engineering',
            title: 'Ingegneria d’Offerta',
            body: engineering ? plainOf(engineering.body) : undefined,
          },
        ],
      }
      return blocks
    },
  },

  '/open-innovation/': {
    fixes: [
      {
        // 34, 35: paragrafo unico diviso per argomento, apertura più concreta
        block: 'Teleconsys ha l’innovazione nel suo DNA',
        html: [
          '<p>Teleconsys investe nella ricerca e nello sviluppo di soluzioni tecnologiche, collaborando con università, centri di ricerca e partner per individuare nuove opportunità e rispondere alle esigenze del mercato. Esploriamo costantemente il mercato internazionale per individuare tecnologie avanzate, senza perdere di vista la qualità dei servizi e le esigenze operative dei nostri clienti, grandi realtà pubbliche e private.</p>',
          '<p>Il nostro approccio <strong>Open Network</strong> si basa su collaborazione, contaminazione e condivisione: una rete estesa di partner strategici per adattarci rapidamente ai cambiamenti e sviluppare ecosistemi complessi. Crediamo nell’<strong>Open Innovation</strong> come leva per generare nuove opportunità e rafforzare la competitività, combinando idee esterne (Outside-IN) e valorizzazione interna (Inside-OUT).</p>',
          '<p>Questa visione ha guidato la nostra evoluzione in <strong>Digital Innovation Company</strong>, rafforzata da investimenti in ricerca, sviluppo e innovazione e da un network che va dal Digital Innovation Hub CICERO alla collaborazione con Unindustria e il mondo della ricerca.</p>',
          '<p>Nel biennio 2020/2021 abbiamo sviluppato soluzioni digitali ad alto impatto nei settori chiave del PNRR, contribuendo agli Obiettivi di Sviluppo Sostenibile dell’Agenda 2030, in un modello d’impresa che unisce innovazione e sostenibilità: <strong>INNOVABILITY</strong>.</p>',
        ].join(''),
      },
      {
        // 40
        block: 'Scrivici per scoprire come possiamo collaborare',
        replace:
          'Se rappresenti un’università, un centro di ricerca, una startup o un’organizzazione interessata a sviluppare progetti con Teleconsys, contattaci per valutare possibili opportunità di collaborazione.',
      },
    ],
  },

  '/funded-projects/': {
    fixes: [
      {
        // 41
        block: 'In Teleconsys, i progetti finanziati rappresentano',
        replace:
          'Teleconsys partecipa a progetti di ricerca e sviluppo finanziati attraverso programmi nazionali ed europei, collaborando con università, centri di ricerca e partner industriali. Queste iniziative permettono di sviluppare nuove soluzioni tecnologiche, rafforzare le competenze aziendali e contribuire a progetti in ambiti strategici come la cybersecurity, l’intelligenza artificiale e la digitalizzazione.',
      },
      {
        // 42
        block: 'Questo progetto, collaborazione con UCBM',
        replace:
          'BISTOURY è un progetto sviluppato in collaborazione con l’Università Campus Bio-Medico di Roma che esplora l’applicazione dell’intelligenza artificiale e della realtà aumentata alla chirurgia robotica. Attraverso modelli tridimensionali avanzati, il progetto punta a supportare i chirurghi nella pianificazione e nell’esecuzione degli interventi, con l’obiettivo di migliorare la precisione e il processo decisionale.',
      },
      {
        // 43
        sentence: 'DCS nasce in risposta',
        replace:
          'DCS nasce per rispondere alle crescenti esigenze di protezione dei dati e continuità operativa, anche rispetto alle minacce ransomware e ai limiti delle infrastrutture di storage tradizionali. ',
      },
    ],
  },

  // ---------- Offering ----------
  '/digital-innovation/': {
    hero: { heading: 'Digital Innovation: tecnologie e competenze per la trasformazione digitale' }, // 44
    fixes: [
      {
        // 45, 46: paragrafo diviso; le cinque fasi di Digital ON in elenco; ISO 56001 (la 56002 è una linea guida)
        block: 'Il processo di trasformazione digitale delle organizzazioni',
        html: [
          '<p>Il processo di trasformazione digitale delle organizzazioni, pubbliche e private, è un percorso complesso che coinvolge tutte le dimensioni aziendali. Teleconsys lo accompagna con l’approccio metodologico <strong>Digital ON</strong>, articolato in cinque fasi:</p>',
          '<ol>',
          '<li><strong>Digital Dissemination</strong>: scoperta delle opportunità dell’innovazione digitale e dei suoi impatti su cultura, persone, processi, modelli di business e tecnologie;</li>',
          '<li><strong>Digital Adoption</strong>: avvio delle prime iniziative, secondo il principio “think big but start small”;</li>',
          '<li><strong>Digital Transformation</strong>: definizione della roadmap di trasformazione;</li>',
          '<li><strong>Digital Evolution</strong>: evoluzione digitale costante dell’impresa;</li>',
          '<li><strong>Post Digital Competition</strong>: nuovi modi di competere e differenziarsi nell’era post-digitale.</li>',
          '</ol>',
          '<p>Teleconsys ha ottenuto la certificazione ISO 56001 per il sistema di gestione dell’innovazione, a supporto della trasformazione digitale e della sostenibilità.</p>',
          '<p>Investiamo e sviluppiamo competenze sui Digital Enabler riassunti nell’acronimo <strong>DIARQ</strong>: Distributed ledger technologies, Internet of Things, Artificial Intelligence, extended Reality e Quantum computing.</p>',
        ].join(''),
      },
    ],
  },

  '/cybersecurity/': {
    hero: {
      heading: 'Cybersecurity: strategie e soluzioni su misura per la protezione digitale', // 49
      intro: 'Soluzioni di cybersecurity e approccio Zero Trust per proteggere dati, sistemi, reti e infrastrutture aziendali.', // 50
    },
    fixes: [
      {
        // 51
        block: 'Teleconsys ha recepito la necessità del mercato',
        replace:
          'Teleconsys supporta aziende e organizzazioni nella gestione dei rischi informatici attraverso servizi di consulenza specialistica e soluzioni di cybersecurity. Le nostre competenze comprendono la valutazione delle vulnerabilità, la conformità normativa, la protezione delle infrastrutture IT e la gestione degli incidenti di sicurezza. Adottiamo un approccio personalizzato, basato sulle esigenze e sulle caratteristiche di ogni organizzazione.',
      },
    ],
  },

  '/digital-application/': {
    hero: { heading: 'Digital Applications: progettazione e sviluppo di soluzioni software su misura' }, // 53
    fixes: [
      {
        // 54, e l'elenco delle caratteristiche reso leggibile
        block: 'Dal 2018 Teleconsys ha avviato una Business Unit',
        html: [
          '<p>Teleconsys sviluppa applicazioni e soluzioni software su misura per supportare la digitalizzazione dei processi aziendali. Attraverso competenze specialistiche e metodologie di sviluppo consolidate, realizza strumenti digitali progettati per rispondere alle esigenze di organizzazioni operanti in diversi settori.</p>',
          '<p>Tutte le applicazioni hanno queste caratteristiche:</p>',
          '<ul>',
          '<li>sono progettate con metodologie agili (Scrum, Holacracy), coinvolgendo il cliente nel processo di realizzazione;</li>',
          '<li>sono sviluppate con un’architettura componibile basata su microservizi, API first e cloud ready, che consente di scalare le applicazioni in modo rapido e semplice, accelerando il time-to-market;</li>',
          '<li>sono realizzate secondo il paradigma DevSecOps, integrando la sicurezza del codice sin dalla fase di progettazione;</li>',
          '<li>hanno interfacce progettate secondo i principi dello user centered design.</li>',
          '</ul>',
          '<p>Tutte le applicazioni di Teleconsys sono pensate per essere usate sia da web sia da dispositivi mobili, grazie al responsive design.</p>',
        ].join(''),
      },
    ],
  },

  '/digital-infrastructure/': {
    fixes: [
      {
        // 60
        block: 'Per vincere le sfide della Trasformazione Digitale',
        replace:
          'Teleconsys progetta, realizza e gestisce infrastrutture digitali pensate per rispondere alle esigenze delle organizzazioni. Attraverso soluzioni cloud, sistemi iperconvergenti e tecnologie di automazione, supporta le aziende nel migliorare le prestazioni, la sicurezza e la gestione delle proprie risorse IT.',
      },
      { find: 'Secure Access Secure Edge (SASE)', replace: 'Secure Access Service Edge (SASE)' }, // 61
    ],
    // 62: una breve descrizione in italiano accanto a ogni termine tecnico
    blocks: (blocks) =>
      describeCapabilities(blocks, {
        'Business Continuity': 'Soluzioni e piani per mantenere attivi i servizi IT anche in caso di guasti, incidenti o disastri.',
        'Hyperconverged Edge Computing AI':
          'Infrastrutture iperconvergenti installate vicino a dove nascono i dati, per elaborarli sul posto, anche con applicazioni di intelligenza artificiale, con tempi di risposta minimi.',
        'Software Defined Data Center': 'Data center in cui calcolo, rete e storage sono virtualizzati e gestiti via software, con configurazione e automazione centralizzate.',
        'Software Defined “Everything”': 'L’approccio software-defined esteso a tutta l’infrastruttura IT, per gestire risorse e servizi in modo automatizzato e basato su regole.',
        'Software Defined Network': 'Reti, anche geografiche (SD-WAN), configurate e controllate via software da una console centrale, per maggiore flessibilità e sicurezza.',
      }),
  },

  '/digital-services/': {
    fixes: [
      {
        // 66
        block: 'I servizi gestiti svolgono un ruolo essenziale',
        replace:
          'Teleconsys supporta le aziende nella gestione quotidiana dei sistemi IT, attraverso servizi di monitoraggio, manutenzione e assistenza specialistica. L’obiettivo è garantire la continuità operativa, migliorare le prestazioni delle infrastrutture e intervenire tempestivamente in caso di problemi.',
      },
      {
        // 67
        block: 'Teleconsys è un Managed Service Provider (MSP)',
        replace:
          'Teleconsys opera come Managed Service Provider (MSP), offrendo servizi di gestione e supporto IT sia da remoto sia presso le sedi dei clienti. Le attività si avvalgono di piattaforme di IT Service Management, strumenti di automazione e un Service Desk organizzato secondo le pratiche ITIL 4.',
      },
      // 68
      { find: 'AIOPS – Algorithmic Intelligent Operations', replace: 'AIOps (Artificial Intelligence for IT Operations)' },
      { find: 'AIOps – Algorithmic IT Operations', replace: 'AIOps – Artificial Intelligence for IT Operations' },
    ],
  },

  '/consulting/': {
    hero: { intro: 'Richiedi informazioni su prodotti e soluzioni Teleconsys.' }, // era il sottotitolo di Top Management
    fixes: [
      { find: 'Vuoi maggiori informazioni su un prodotto o soluzione? Richiedi un appuntamento.', replace: 'Vuoi approfondire un prodotto o una soluzione Teleconsys?' }, // 71
      {
        block: 'Scrivici e sarai contatto',
        replace:
          'Compila il modulo indicando le tue esigenze. Un nostro consulente ti ricontatterà per fornirti maggiori informazioni e valutare insieme un eventuale appuntamento.',
      },
    ],
  },

  // ---------- Governance ----------
  '/sustainability/': {
    hero: {
      heading: 'La sostenibilità nelle nostre scelte', // 73
      intro: 'Il nostro impegno per una crescita responsabile, attenta alle persone, all’ambiente e alla trasparenza.',
    },
    fixes: [
      {
        // 74
        block: 'In Teleconsys consideriamo la creazione e la condivisione di valore',
        replace:
          'Il nostro percorso di sostenibilità si sviluppa attraverso iniziative dedicate alla riduzione dell’impatto ambientale, alla valorizzazione delle persone e a una gestione aziendale responsabile. Questi impegni sono parte del Teleconsys Sustainability Program e vengono raccontati nei Bilanci di Sostenibilità.',
      },
      { block: 'La sostenibilità non è un obiettivo isolato', remove: true },
      { block: 'Crediamo che uno sviluppo realmente sostenibile', remove: true },
      { block: 'Un modello sostenibile richiede il progresso armonico', remove: true },
      { block: 'Solo così possiamo generare valore duraturo', remove: true },
      {
        // 75
        block: 'La sostenibilità di un’azienda è misurata secondo i criteri ESG',
        replace:
          'I criteri ESG (Environmental, Social e Governance) permettono di valutare l’impegno di un’azienda in tre ambiti: tutela dell’ambiente, responsabilità sociale e gestione aziendale. Su queste dimensioni si sviluppa il Teleconsys Sustainability Program, avviato nel 2021, che ha portato alla pubblicazione del primo Bilancio di Sostenibilità.',
      },
    ],
    // 76: il Bilancio 2023 esiste ed è già migrato, il pulsante sul sito puntava a "#"
    dom: (doc) => {
      doc.querySelectorAll('a').forEach((a) => {
        if (/bilancio[\s\u00a0]+di[\s\u00a0]+sostenibilit[aà][\s\u00a0]+2023/i.test(a.textContent || ''))
          a.setAttribute('href', 'https://www.teleconsys.it/wp-content/uploads/2024/08/Teleconsys-_SpA_Bilancio_Sostenibilita_2023.pdf')
      })
    },
  },

  '/certifications/': {
    hero: {
      intro: 'Le nostre certificazioni attestano l’impegno di Teleconsys per la qualità, la sicurezza, la sostenibilità e la gestione responsabile dei processi aziendali.', // 77
    },
    fixes: [
      {
        // 78
        block: 'Teleconsys ha sviluppato un sistema di gestione integrato',
        replace:
          'Teleconsys adotta un sistema di gestione integrato che comprende qualità, sicurezza delle informazioni, responsabilità sociale, tutela dell’ambiente e gestione delle tecnologie. Le certificazioni ottenute documentano l’applicazione di standard riconosciuti a livello nazionale e internazionale.',
      },
      {
        // 79
        block: 'La ISO 56002 è una norma che guida',
        replace:
          'La ISO 56001 definisce i requisiti per un sistema di gestione dell’innovazione. Aiuta le organizzazioni a strutturare i propri processi, sviluppare nuove opportunità e migliorare la capacità di gestire le attività di innovazione.',
      },
      // 80
      { find: 'UNI 31000 – Gestione dei rischi', replace: 'UNI ISO 31000 – Gestione dei rischi' },
      { find: 'La ISO 31000 è uno standard internazionale', replace: 'La UNI ISO 31000 è uno standard internazionale' },
    ],
    // 81: i pulsanti aprono il certificato, non una pagina
    dom: (doc) => {
      doc.querySelectorAll('a').forEach((a) => {
        if (!/scopri[\s\u00a0]+tutto/i.test(a.textContent || '')) return
        const href = a.getAttribute('href') || ''
        // un pulsante "certificato" che non apre un PDF (27017 puntava alla vecchia pagina ADUX) si toglie
        if (!/\.pdf($|\?)/i.test(href)) return void a.remove()
        a.textContent = /31000/.test(href) ? 'Consulta il documento' : 'Visualizza il certificato'
      })
    },
  },

  '/code-of-ethics/': {
    title: 'Codice Etico',
    hero: { heading: 'Codice Etico' }, // 85
  },

  '/policy-cybersecurity/': {
    title: 'Politica di sicurezza informatica',
    hero: { heading: 'Politica di sicurezza informatica' }, // 92
    noImage: true, // era la stessa immagine del Codice Etico
    noVideo: true,
  },

  '/workplace-safety/': {
    fixes: [
      { find: 'La Valutazione dei Rischi (DVR) viene aggiornata periodicamente e comprende:', replace: 'Il Documento di Valutazione dei Rischi (DVR) viene aggiornato periodicamente e prende in considerazione:' }, // 89
      {
        find: 'In conformità alle disposizioni normative, l’azienda ha nominato:',
        replace: 'Nel sistema aziendale di prevenzione e sicurezza operano le figure previste dalla normativa vigente, ciascuna con specifici compiti e responsabilità:',
      }, // 90
    ],
  },

  // ---------- Insights ----------
  '/events/': {
    fixes: [
      { find: 'DOVE IL BUSINESS PRENDE VITA', replace: 'Eventi e occasioni di confronto' }, // 97
      {
        block: 'Gli incontri di persona sono il cuore pulsante',
        replace:
          'Convegni, workshop, tavole rotonde e appuntamenti dedicati al mondo della tecnologia e della trasformazione digitale. Attraverso i nostri eventi creiamo occasioni di confronto tra aziende, professionisti, istituzioni e partner, condividendo esperienze, competenze e nuove prospettive.',
      },
      {
        // 99
        block: 'L’evento riunirà relatori di rilievo',
        replace:
          'Il Secure Innovation Summit 2025 ha riunito rappresentanti del mondo delle imprese, delle istituzioni, dell’università e della ricerca per approfondire opportunità, rischi e prospettive dell’intelligenza artificiale applicata alla protezione di dati, infrastrutture e sistemi critici.',
      },
      // 100: la scheda Cyber Poker ripeteva il testo del Welcome Day; lo togliamo finché non c'è quello giusto
      { block: 'Teleconsys Welcome Day è l’evento pensato', remove: true, nth: 2 },
    ],
  },

  '/newsletter/': {
    fixes: [
      { find: 'LA NEWSLETTER DELL’INNOVAZIONE DIGITALE', replace: 'Le newsletter Teleconsys' }, // 101
      {
        block: 'Scopri come il digitale sta trasformando il mondo',
        html: [
          '<p>Due newsletter per raccontare Teleconsys da prospettive diverse.</p>',
          '<p><strong>Teleconsys INSIDE</strong> è la nostra newsletter interna, dedicata alle persone che lavorano in azienda. Uno spazio per condividere notizie, progetti, iniziative e momenti della vita aziendale.</p>',
          '<p><strong>Teleconsys NOW</strong> è la newsletter rivolta all’esterno, attraverso la quale condividiamo aggiornamenti sui nostri progetti, eventi, attività e approfondimenti dedicati al mondo della tecnologia e della cybersecurity.</p>',
          '<p>Scopri Teleconsys NOW, iscriviti per ricevere i prossimi numeri e consulta le edizioni precedenti.</p>',
        ].join(''),
      },
      { find: 'ENTRA NELLA NOSTRA COMMUNITY DI INNOVATORI', replace: 'Iscriviti a Teleconsys NOW' }, // 102
      {
        block: 'Iscriviti alla nostra newsletter per le ultime novità',
        replace: 'Ricevi direttamente nella tua casella email aggiornamenti sui nostri progetti, eventi, iniziative aziendali e approfondimenti dedicati alla tecnologia e alla cybersecurity.',
      },
    ],
    // 103: le schede dell'archivio 2021-2025 non aprivano nulla
    blocks: (blocks) => blocks.filter((b) => !(b.blockType === 'cards' && b.items?.length && b.items.every((it: any) => /^Anno \d+$/.test(it.title || it.body || '')))),
  },

  '/case-studies/': {
    fixes: [
      {
        // 106
        block: 'Il Cliente ha affidato a Teleconsys l’importante percorso di technology refresh',
        replace:
          'Teleconsys ha realizzato un progetto di aggiornamento tecnologico dell’infrastruttura IT di un ospedale pediatrico, completando l’intervento in soli due mesi e contribuendo a migliorare la gestione dei sistemi informatici.',
      },
      {
        // 107
        block: 'SDDC iperconvergente, semplificando gestione e costi',
        replace:
          'Realizzazione di un’infrastruttura SDDC iperconvergente per semplificare la gestione dei sistemi e ottimizzare i costi. La soluzione consente inoltre l’adozione di tecnologie cloud-native, tra cui database avanzati, Kubernetes e sistemi di storage con protezione integrata.',
      },
    ],
    // 105: le sigle delle vecchie Business Unit (NEGIS, ADUX...) non compaiono più sulle schede
    blocks: (blocks) => {
      for (const b of blocks) if (b.blockType === 'cards') for (const it of b.items ?? []) if (it.position && BU_CODES.test(it.position)) it.position = undefined
      return blocks
    },
  },

  // ---------- Careers ----------
  '/recruitment/': {
    fixes: [
      {
        // 109
        block: 'In Teleconsys crediamo che le persone siano il vero motore',
        replace:
          'In Teleconsys valorizziamo le competenze, la collaborazione e la crescita professionale. In questa sezione puoi conoscere le nostre opportunità di lavoro, scoprire come funziona il processo di selezione e approfondire le iniziative dedicate alla formazione e allo sviluppo delle persone.',
      },
      // 111
      { find: 'Teleconsys MetaLab: l’isola virtuale dove nasce il futuro', replace: 'Teleconsys MetaLab: uno spazio virtuale per la formazione e la collaborazione' },
      {
        block: 'Un’esperienza immersiva nel metaverso per formazione',
        replace:
          'MetaLab è lo spazio virtuale di Teleconsys dedicato a esperienze immersive di formazione, onboarding e condivisione, pensato per sperimentare nuove modalità di apprendimento e collaborazione.',
      },
    ],
    // 112: il riquadro Spatial.io restava nero; si toglie (vedi pruneLinks)
  },

  '/job-positions/': {
    hero: {
      intro: 'Scopri le opportunità professionali in Teleconsys e candidati per entrare a far parte del nostro team. Cerchiamo persone con competenze, motivazione e voglia di crescere.', // 113
    },
    fixes: [
      {
        // 114
        block: 'In Teleconsys siamo sempre alla ricerca di talenti',
        html: [
          '<p>In Teleconsys cerchiamo professionisti e giovani talenti interessati a sviluppare le proprie competenze e contribuire ai nostri progetti tecnologici.</p>',
          '<p>Valorizziamo l’esperienza, la collaborazione e la crescita professionale, offrendo opportunità a persone con percorsi e competenze differenti.</p>',
          '<p>Promuoviamo un ambiente di lavoro inclusivo e un processo di selezione basato sulle competenze e sulle pari opportunità, senza discriminazioni.</p>',
        ].join(''),
      },
      { block: 'Mettiamo le persone al centro, costruendo un team inclusivo', remove: true },
      { block: 'In Teleconsys troverai un ambiente dinamico', remove: true },
      // 115
      { find: 'Presentati e inviaci la tua candidatura', replace: 'Invia la tua candidatura' },
      {
        block: 'Cerca la posizione perfetta per te!',
        html: [
          '<p>Vuoi lavorare con Teleconsys? Compila il modulo e allega il tuo curriculum per presentarci il tuo profilo professionale.</p>',
          '<p>Puoi inviare la tua candidatura anche se al momento non trovi un’opportunità in linea con le tue competenze. Il nostro team potrà valutare il tuo profilo in relazione alle future esigenze di selezione.</p>',
        ].join(''),
      },
    ],
  },

  '/openacademy/': {
    hero: {
      intro: 'Il percorso di formazione continua di Teleconsys, dedicato allo sviluppo delle competenze e alla crescita professionale dei nostri collaboratori.', // 117
    },
    fixes: [
      // 119, 120: le istruzioni operative per i colleghi restano nell'intranet
      { block: 'Il viaggio inizia con il primo modulo', remove: true },
      { block: 'Per aiutarvi a muovere i primi passi', remove: true },
      { block: 'E se avete idee per nuovi corsi', remove: true },
      { block: 'Potete inviare le vostre proposte', remove: true },
      { block: 'Buona formazione a tutti', remove: true },
      // 118
      { find: 'Costruire il futuro', replace: 'Formazione continua' },
      { block: 'Creiamo un ambiente di lavoro sostenibile, inclusivo', replace: 'Percorsi formativi per aggiornare le competenze e accompagnare la crescita professionale.' },
      { find: 'Valorizzare le competenze', replace: 'Formazione obbligatoria' },
      { block: 'Sosteniamo lo sviluppo continuo delle capacità', replace: 'Corsi dedicati alla normativa, alla sicurezza e agli adempimenti formativi aziendali.' },
      { find: 'Coltivare il talento', replace: 'Apprendimento digitale' },
      { block: 'Investiamo nelle persone, favorendo crescita', replace: 'Una piattaforma e-learning per consultare i materiali e seguire i corsi disponibili.' },
      { find: 'Crescere insieme', replace: 'Condivisione delle competenze' },
      { block: 'Promuoviamo una cultura collaborativa', replace: 'Uno spazio dedicato allo scambio di conoscenze e alla proposta di nuove iniziative formative.' },
    ],
    // 118: le quattro schede descrivono cosa offre Open Academy (vedi fixes sopra)
  },

  '/live-in-teleconsys/': {
    noVideo: true, // 124: era lo stesso video di Recruitment
    fixes: [
      {
        // 123
        block: 'Teleconsys ha ottenuto un importante riconoscimento agli Employer Branding Awards',
        html: [
          '<p>Teleconsys ha ottenuto il primo premio nella categoria “Attrarre i giovani” degli Employer Branding Awards grazie al progetto “Ecosistema del Benessere”.</p>',
          '<p>Il riconoscimento valorizza le iniziative aziendali dedicate al benessere delle persone, all’inclusione e alla promozione di un migliore equilibrio tra vita professionale e personale.</p>',
        ].join(''),
      },
    ],
  },

  '/gender-equality/': {
    fixes: [
      { find: 'Diversità Equità Inclusione', replace: 'Diversità, equità e inclusione' }, // 125
      {
        // 127
        block: 'Teleconsys crede che una piena valorizzazione del talento femminile',
        replace:
          'Teleconsys riconosce il valore delle competenze e del talento femminile e promuove un ambiente di lavoro che favorisca la parità di genere, garantendo pari opportunità di crescita e sviluppo professionale a tutti i livelli aziendali.',
      },
      {
        // 128
        block: 'Teleconsys crede che l’inclusione delle persone con disabilità',
        replace:
          'Teleconsys promuove un ambiente di lavoro inclusivo, nel quale ogni persona possa sentirsi rispettata, partecipare attivamente e valorizzare le proprie competenze. Si impegna a favorire l’accessibilità, rimuovere le barriere e garantire pari opportunità, con particolare attenzione alle esigenze delle persone con disabilità.',
      },
    ],
    // 126
    dom: (doc) => {
      doc.querySelectorAll('a').forEach((a) => {
        if (/^\s*politica dei\s*$/i.test(a.textContent || '')) a.textContent = 'Politica per la diversità, l’equità e l’inclusione (DEI)'
      })
    },
  },
}

/** Testo semplice da uno stato Lexical (per spostare un testo da un blocco all'altro). */
function plainOf(state: any): string | undefined {
  const out: string[] = []
  const walk = (n: any) => {
    if (n?.type === 'text') out.push(n.text)
    if (n?.type === 'paragraph' && out.length) out.push('\n\n')
    for (const c of n?.children ?? []) walk(c)
  }
  walk(state?.root)
  const s = out.join('').replace(/\n{3,}/g, '\n\n').trim()
  return s || undefined
}

function describeCapabilities(blocks: any[], notes: Record<string, string>) {
  for (const b of blocks)
    if (b.blockType === 'cards' && b.variant === 'capabilities')
      for (const it of b.items ?? []) if (!it.body && notes[it.title]) it.body = notes[it.title]
  return blocks
}

// ---------- applicazione ----------
const norm = (s: string | null | undefined) => (s || '').replace(/[\s ]+/g, ' ').trim()
const LEAF = 'h1,h2,h3,h4,h5,h6,p,li,blockquote'

/** Applica le correzioni testuali al DOM di WordPress. Restituisce quelle che non hanno trovato il testo. */
export function applyFixes(doc: Document, fixes: Fix[] = []) {
  const missed: string[] = []
  const leaves = () => Array.from(doc.querySelectorAll(LEAF)).filter((b) => norm(b.textContent) && !b.querySelector(LEAF))
  for (const f of fixes) {
    let hit = false
    if ('find' in f) {
      for (const b of leaves()) {
        if (!norm(b.textContent).includes(f.find)) continue
        hit = true
        // prima nei nodi di testo (conserva grassetti e link), altrimenti sull'intero blocco
        const walker = doc.createTreeWalker(b, 4 /* NodeFilter.SHOW_TEXT */)
        let done = false
        for (let n = walker.nextNode(); n; n = walker.nextNode()) {
          const t = n.nodeValue || ''
          const tn = t.replace(/[\s ]+/g, ' ')
          if (tn.includes(f.find)) {
            n.nodeValue = tn.replace(f.find, f.replace)
            done = true
            break
          }
        }
        if (!done) b.textContent = norm(b.textContent).replace(f.find, f.replace)
      }
    } else if ('sentence' in f) {
      for (const b of leaves()) {
        const t = norm(b.textContent)
        const i = t.indexOf(f.sentence)
        if (i < 0) continue
        hit = true
        const end = t.indexOf('.', i + f.sentence.length)
        const stop = end < 0 ? t.length : end + 1
        b.textContent = (t.slice(0, i) + f.replace + t.slice(stop).replace(/^\s+/, '')).trim()
      }
    } else {
      const matches = leaves().filter((b) => norm(b.textContent).startsWith(f.block))
      const targets = 'nth' in f && f.nth ? matches.slice(f.nth - 1, f.nth) : matches
      for (const b of targets) {
        hit = true
        if ('remove' in f) b.remove()
        else if ('html' in f) {
          const tpl = doc.createElement('div')
          tpl.innerHTML = f.html
          // un <p> non può contenere un elenco: se il blocco è un paragrafo, lo si sostituisce al suo posto
          b.replaceWith(...Array.from(tpl.childNodes))
        } else b.textContent = f.replace
      }
    }
    if (!hit) missed.push('find' in f ? f.find : 'sentence' in f ? f.sentence : f.block)
  }
  return missed
}

/** Paragrafi scritti con "•" diventano un elenco vero (punto 84 e simili). */
export function bulletsToLists(doc: Document) {
  doc.querySelectorAll('p').forEach((p) => {
    const parts = p.innerHTML.split(/\s*•\s*/)
    if (parts.length < 3) return
    const [lead, ...items] = parts
    const frag = doc.createDocumentFragment()
    if (lead.replace(/<[^>]+>/g, '').trim()) {
      const np = doc.createElement('p')
      np.innerHTML = lead
      frag.appendChild(np)
    }
    const ul = doc.createElement('ul')
    for (const it of items) {
      if (!it.replace(/<[^>]+>/g, '').trim()) continue
      const li = doc.createElement('li')
      li.innerHTML = it.replace(/;\s*$/, ';')
      ul.appendChild(li)
    }
    frag.appendChild(ul)
    p.replaceWith(frag)
  })
}
