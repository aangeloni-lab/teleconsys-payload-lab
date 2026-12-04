import { sqliteAdapter } from '@payloadcms/db-sqlite'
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
  secret: process.env.PAYLOAD_SECRET || '',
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
        admin: { group: undefined },
      },
    }),
    seoPlugin({
      collections: ['pages', 'posts'],
      uploadsCollection: 'media',
      generateTitle: ({ doc }) => `${doc?.title ?? ''} – Teleconsys`,
    }),
  ],
})
