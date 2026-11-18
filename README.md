# Teleconsys · laboratorio di migrazione WordPress → Payload

Prova di migrazione dei contenuti di www.teleconsys.it in Payload 3 (Next.js, database SQLite in un file).
Le decisioni su cosa tenere, accorpare o eliminare vengono dal foglio
"Inventario URL teleconsys.it – migrazione Payload", esportato in `data/inventario.json`.

## Avvio (tre comandi)

Serve Node.js 22 o 24 (`node -v` per controllare; se manca: `brew install node@24`).

```bash
npm install          # una volta sola, qualche minuto
npm run migrate      # legge il sito WordPress, scarica le immagini, riempie Payload
npm run dev          # avvia il sito su http://localhost:3000
```

Poi apri http://localhost:3000 per il sito e http://localhost:3000/admin per il pannello
(alla prima visita ti chiede di creare l'utente amministratore).

Con il sito avviato, in un secondo terminale:

```bash
npm run check-urls   # verifica che ogni URL del foglio risponda come deciso
```

## Cosa fa la migrazione

- **48 pagine e 53 articoli** con lo stesso indirizzo di WordPress, compresi i percorsi annidati
  (`/funded-projects/distributed-content-security/`) e la barra finale.
- **Immagini e documenti PDF** scaricati nella libreria Media: il vecchio indirizzo `/wp-content/uploads/…` continua a funzionare,
  anche per i file che WordPress non elencava (Bilancio di sostenibilità 2023, vecchi numeri della newsletter).
- **Vecchio magazine** (magazine.teleconsys.it, HubSpot): gli articoli che su www erano rimasti solo introduzione ricevono
  il testo completo; gli articoli con traffico vengono importati nella sezione Magazine; ogni indirizzo del vecchio magazine
  ha il suo redirect, che funziona quando il dominio magazine.teleconsys.it punta al nuovo sito. Decisioni in `data/magazine.json`
  (scheda "Magazine" del foglio).
- **112 redirect 301** (collection "Redirect") e **67 indirizzi eliminati** che rispondono 410 (collection "URL eliminati").
- Regole generiche per gli archivi automatici di WordPress: `/author/…` → 410, archivi mensili e di categoria → elenchi news/magazine.
- I contenuti che vanno completati a mano hanno una **nota di migrazione** visibile nell'admin e sulla pagina.
- Il resoconto completo finisce in `data/migration-report.json`.

Lo script è ripetibile: ogni esecuzione svuota le collection migrate e le ricrea.

Varianti utili:

```bash
WP_NO_MEDIA=1 npm run migrate                  # senza scaricare immagini e documenti (prova veloce)
WP_NO_MAGAZINE=1 npm run migrate               # senza leggere il vecchio magazine
WP_SNAPSHOT_DIR=data/snapshot npm run migrate  # dai dati salvati il 15/11/2026, senza leggere il sito
```

## Nota sul certificato di teleconsys.it

Il server di www.teleconsys.it non invia il certificato intermedio Sectigo. I browser lo recuperano da soli,
Node no. Lo script fa lo stesso dei browser: scarica l'intermedio dall'indirizzo indicato nel certificato e lo
aggiunge alle autorità fidate (`scripts/wpFetch.ts`). La verifica TLS resta attiva. Il problema va comunque
corretto sul server, perché colpisce anche altri client e strumenti automatici.

## Livrea Strati

Il sito usa la livrea "Strati" (token, caratteri IBM Plex Sans in locale, header con menu, footer, blocchi).
In questa fase la livrea cambia l'aspetto, non gli indirizzi: la navigazione di Strati è rimappata sugli URL attuali
(`src/lib/nav.ts`). Articoli ed elenchi News/Magazine usano i modelli Strati con i dati veri; la home è composta con i
blocchi Strati (`src/lib/home.ts`, numeri da verificare).

Le altre pagine sono ricomposte a blocchi. `scripts/layout.ts` legge la struttura di Flatsome (banner, righe, colonne,
riquadri) e la traduce nel campo "Impaginazione" della pagina: apertura, testo (con colonna a lato), immagini e testi,
schede (elenco numerato di capacità, riquadri, persone, con immagine), immagini, invito finale. I blocchi si modificano
dall'admin; se l'impaginazione è vuota il sito mostra il contenuto originale in una colonna.
Per rifare solo l'impaginazione, senza ripetere tutta la migrazione: `npm run layout` (riusa le immagini già scaricate).

I video dei banner (anche quelli nella cartella del tema, `/wp-content/themes/flatsome-child/video/`) si scaricano in
Payload e girano in loop sotto il titolo, senza audio, con il pulsante Pausa e fermi per chi riduce le animazioni.
La home riusa i file del sito attuale (video di apertura, foto delle aree, Metalab, persone): `src/lib/home.ts`.

## Online (privato)

Il sito gira su Railway (progetto teleconsys-payload-lab, servizio "sito", regione EU West) collegato a questo
repository: ogni modifica su `main` si pubblica da sola. Database e file stanno sul disco persistente montato su
`/data` (`DATABASE_URL=file:/data/payload.db`, `MEDIA_DIR=/data/media`). Con `SITE_PRIVATE=1` ogni pagina
richiede l'accesso all'admin: gli account si gestiscono in Admin → Utenti.

All'avvio di ogni nuova versione, `npm run start:online` fa una copia del database e ne allinea la struttura
(tabelle e colonne nuove); se servirebbe cancellare dati si ferma e il sito parte lo stesso. Le copie stanno in
`/data/backups` (una all'avvio e una al giorno, le ultime 14 di ciascun tipo, con `BACKUPS=1`); dopo il login,
`/backup` le elenca e permette di scaricarle o di farne una al momento. Pagine e articoli hanno lo storico delle
versioni in admin (scheda Versioni, fino a 50 per documento), con confronto e ripristino.

Copia completa a fine sessione: `/backup?completa=1` (pulsante "Scarica copia completa" su `/backup`) scarica un
archivio `.tar` con il database e tutti i file caricati (`/data/media`), costruito mentre si scarica. Le copie si
tengono sul Mac nella cartella "Backup sito Teleconsys" della Scrivania, sincronizzata con iCloud; si tengono le
ultime dieci.

Da quando il sito è online, il database buono è quello su Railway: i contenuti si modificano dall'admin online, e
`npm run migrate` / `npm run layout` in locale non toccano il sito online.

## Correzioni dell'audit

Le correzioni dell'audit del sito (novembre 2026) sono in `scripts/corrections.ts`, pagina per pagina, con il numero
del punto. Si applicano al testo di WordPress durante `npm run layout`, quindi restano se la migrazione si ripete.
I link che non portano a niente (`#`, pagine eliminate, il metaverso su Spatial.io che si apre nero) si tolgono in
automatico; quelli verso pagine accorpate puntano direttamente alla destinazione. L'elenco dei link tolti e delle
correzioni che non hanno trovato il testo è in `data/audit-report.json`.

## Cosa non c'è ancora

- Revisione editoriale dei blocchi: la conversione è automatica, alcune pagine vanno ritoccate a mano nell'admin.
- Moduli (contatti, iscrizioni) e video: sostituiti da un link e segnalati nel resoconto.
- Sottodomini diversi dal magazine e landing statiche (`/cyber-poker/`, `/connect-solarwinds/`).

## Struttura

- `src/collections/` · Pagine, Articoli, Categorie, Media, URL eliminati (410)
- `src/blocks/layout.ts` · blocchi dell'impaginazione; `src/components/LayoutBlocks.tsx` · come si disegnano
- `src/proxy.ts` · instradamento degli URL storici: 301, 410, barra finale, vecchi percorsi dei file
- `src/app/(frontend)/[...slug]/page.tsx` · un solo punto di ingresso per pagine e articoli, come WordPress
- `scripts/migrate.ts` · migrazione; `scripts/layout.ts` · da Flatsome ai blocchi Strati; `scripts/magazine.ts` · lettura del vecchio magazine
- `scripts/check-urls.mjs` · collaudo: pagine, articoli, PDF, redirect, 410 e vecchio magazine
