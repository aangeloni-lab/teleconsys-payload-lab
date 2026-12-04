import type { CollectionConfig } from 'payload'
import { canPublish, canWrite, draftsOnlyForEditors, roleOf } from '../access/roles'
import { uniqueSlugAcross } from '../hooks/uniqueSlug'

export const Posts: CollectionConfig = {
  slug: 'posts',
  labels: { singular: 'Articolo', plural: 'Articoli' },
  access: {
    // dalle API: chi ha fatto l'accesso vede anche le bozze; gli altri solo gli articoli pubblicati
    // (con SITE_PRIVATE=1 gli altri non vedono niente). Il sito usa la Local API e filtra le bozze da sé.
    read: ({ req }) => {
      if (roleOf(req) || req.user) return true
      if (process.env.SITE_PRIVATE === '1') return false
      return { _status: { not_equals: 'draft' } }
    },
    readVersions: canWrite,
    create: canWrite,
    update: canWrite,
    delete: canPublish,
  },
  // 4/12/2026: bozze (anche programmate) e storico delle versioni. Niente salvataggio automatico:
  // con più redattori aperti insieme moltiplicherebbe le scritture sul database.
  versions: { maxPerDoc: 50, drafts: { schedulePublish: true } },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', '_status', 'publishedAt'],
    // pulsante "Anteprima" e anteprima affiancata: mostrano la bozza così come apparirà sul sito
    preview: (doc) => (doc?.slug ? `/anteprima?path=${encodeURIComponent(`/${doc.slug}/`)}` : null),
    livePreview: { url: ({ data }) => (data?.slug ? `/anteprima?path=${encodeURIComponent(`/${data.slug}/`)}` : '/') },
  },
  defaultSort: '-publishedAt',
  hooks: { beforeValidate: [uniqueSlugAcross('pages')], beforeChange: [draftsOnlyForEditors] },
  fields: [
    { name: 'title', type: 'text', required: true, label: 'Titolo' },
    { name: 'slug', type: 'text', required: true, unique: true, index: true, admin: { position: 'sidebar' } },
    { name: 'category', type: 'relationship', relationTo: 'categories', label: 'Sezione', admin: { position: 'sidebar' } },
    { name: 'publishedAt', type: 'date', label: 'Pubblicato il', admin: { position: 'sidebar' } },
    { name: 'heroImage', type: 'upload', relationTo: 'media', label: 'Immagine di copertina' },
    { name: 'excerpt', type: 'textarea', label: 'Estratto' },
    { name: 'content', type: 'richText', label: 'Contenuto' },
    { name: 'wpId', type: 'number', index: true, label: 'ID WordPress', admin: { position: 'sidebar', readOnly: true } },
    { name: 'migrationNotes', type: 'textarea', label: 'Note di migrazione', admin: { position: 'sidebar' } },
  ],
}
