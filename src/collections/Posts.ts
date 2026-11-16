import type { CollectionConfig } from 'payload'
import { publicRead } from '../access/publicRead'
import { uniqueSlugAcross } from '../hooks/uniqueSlug'

export const Posts: CollectionConfig = {
  slug: 'posts',
  labels: { singular: 'Articolo', plural: 'Articoli' },
  access: { read: publicRead },
  // storico delle modifiche: in admin ogni pagina ha la scheda Versioni, con confronto e ripristino
  versions: { maxPerDoc: 50 },
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'category', 'publishedAt'] },
  defaultSort: '-publishedAt',
  hooks: { beforeValidate: [uniqueSlugAcross('pages')] },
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
