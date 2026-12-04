import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { mcpPlugin } from '@payloadcms/plugin-mcp'
import { nestedDocsPlugin } from '@payloadcms/plugin-nested-docs'
import { redirectsPlugin } from '@payloadcms/plugin-redirects'
import { seoPlugin } from '@payloadcms/plugin-seo'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { Categories } from './collections/Categories'
import { Gone } from './collections/Gone'
import { Highlights } from './collections/Highlights'
import { Media } from './collections/Media'
import { Pages } from './collections/Pages'
import { Posts } from './collections/Posts'
import { Users } from './collections/Users'
import { HomeSettings } from './globals/HomeSettings'
import { isAdmin } from './access/roles'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    // marchio Teleconsys nell'admin: logo nella pagina di accesso, simbolo nel menu, icona e titolo delle schede
    components: {
      graphics: {
        Logo: '/components/admin/AdminLogo',
        Icon: '/components/admin/AdminIcon',
      },
    },
    meta: {
      titleSuffix: ' – Teleconsys',
      icons: [
        { rel: 'icon', type: 'image/svg+xml', url: '/brand/teleconsys-icon.svg' },
        { rel: 'apple-touch-icon', url: '/brand/teleconsys-apple-icon.png' },
      ],
    },
  },
  collections: [Pages, Posts, Categories, Media, Gone, Users, Highlights],
  globals: [HomeSettings],
  editor: lexicalEditor(),
  // 4/12/2026: versione inglese. L'italiano è la lingua predefinita; se un testo inglese manca si mostra l'italiano.
  localization: {
    locales: [
      { code: 'it', label: 'Italiano' },
      { code: 'en', label: 'English' },
    ],
    defaultLocale: 'it',
    fallback: true,
  },
  secret: process.env.PAYLOAD_SECRET || '',
  // 4/12/2026: esecutore dei lavori pianificati (pubblicazioni programmate delle bozze). Controlla ogni minuto.
  // Funziona solo se il processo del sito resta acceso: su Seeweb Passenger lo spegne senza visite,
  // quindi lì l'orario di uscita non è garantito finché il processo non resta sempre attivo.
  jobs: {
    autoRun: [{ cron: '* * * * *', queue: 'default', limit: 10 }],
    shouldAutoRun: async () => process.env.JOBS_AUTORUN !== '0',
  },
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: sqliteAdapter({
    client: { url: process.env.DATABASE_URL || 'file:./data/payload.db' },
    // Lo schema del database lo aggiorna il sito in sviluppo (npm run dev). `npm run layout` non lo tocca,
    // così non può scontrarsi con il sito su un aggiornamento a metà.
    push: process.env.PAYLOAD_PUSH !== '0',
    // 4/12/2026: modalità WAL (chi legge non blocca chi scrive) e attesa fino a 5 secondi quando il database
    // è occupato, così due salvataggi contemporanei si mettono in coda invece di fallire. Il database usa
    // due file di servizio accanto al principale (-wal e -shm): vanno tenuti con lui e cancellati prima di
    // rimettere al suo posto una copia di backup.
    wal: true,
    busyTimeout: 5000,
  }),
  sharp,
  plugins: [
    nestedDocsPlugin({
      collections: ['pages'],
      generateLabel: (_, doc) => doc.title as string,
      generateURL: (docs) => docs.reduce((url, doc) => `${url}/${doc.slug}`, '') + '/',
    }),
    redirectsPlugin({
      collections: ['pages', 'posts'],
      overrides: {
        labels: { singular: 'Redirect (301)', plural: 'Redirect (301)' },
        access: { read: () => true, create: isAdmin, update: isAdmin, delete: isAdmin },
        admin: { group: undefined },
      },
    }),
    // 4/12/2026: accesso dei modelli (Claude) ai contenuti con il protocollo MCP, su /api/mcp.
    // Ogni chiave agisce come l'utente che l'ha creata, con i suoi permessi; le chiavi le crea solo l'admin.
    mcpPlugin({
      collections: {
        posts: { enabled: { find: true, create: true, update: true }, description: 'Articoli del sito (news e magazine), con bozze.' },
        pages: { enabled: { find: true, update: true }, description: 'Pagine del sito, composte da blocchi.' },
        highlights: { enabled: { find: true, create: true, update: true }, description: 'Schede della fascia "In evidenza" della home.' },
        media: { enabled: { find: true }, description: 'Immagini e file, con testo alternativo.' },
        categories: { enabled: { find: true }, description: 'Sezioni degli articoli.' },
      },
      globals: { 'home-settings': { enabled: { find: true }, description: 'Impostazioni della home.' } },
      overrideApiKeyCollection: (c) => ({
        ...c,
        labels: { singular: 'Chiave MCP', plural: 'Chiavi MCP' },
        access: { ...c.access, create: isAdmin },
      }),
    }),
    seoPlugin({
      collections: ['pages', 'posts'],
      uploadsCollection: 'media',
      generateTitle: ({ doc }) => `${doc?.title ?? ''} – Teleconsys`,
    }),
  ],
})
