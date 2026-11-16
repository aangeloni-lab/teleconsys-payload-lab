import type { CollectionConfig } from 'payload'
import { publicRead } from '../access/publicRead'
import { layoutBlocks } from '../blocks/layout'
import { uniqueSlugAcross } from '../hooks/uniqueSlug'

export const Pages: CollectionConfig = {
  slug: 'pages',
  labels: { singular: 'Pagina', plural: 'Pagine' },
  access: { read: publicRead },
  // storico delle modifiche: in admin ogni pagina ha la scheda Versioni, con confronto e ripristino
  versions: { maxPerDoc: 50 },
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'path', 'updatedAt'] },
  hooks: {
    beforeValidate: [uniqueSlugAcross('posts')],
    beforeChange: [
      // Ricostruisce l'URL completo dalla gerarchia: /funded-projects/distributed-content-security/
      async ({ data, req }) => {
        if (data.slug === 'home') {
          data.path = '/'
          return data
        }
        let prefix = ''
        const parentId = typeof data.parent === 'object' ? data.parent?.id : data.parent
        if (parentId) {
          const parent = await req.payload.findByID({ collection: 'pages', id: parentId, depth: 0, req })
          prefix = parent?.path && parent.path !== '/' ? parent.path.replace(/\/$/, '') : ''
        }
        data.path = `${prefix}/${data.slug}/`
        return data
      },
    ],
  },
  fields: [
    { name: 'title', type: 'text', required: true, label: 'Titolo' },
    { name: 'slug', type: 'text', required: true, index: true, admin: { position: 'sidebar' } },
    {
      name: 'path',
      type: 'text',
      unique: true,
      index: true,
      label: 'URL',
      admin: { position: 'sidebar', readOnly: true, description: 'Calcolato da slug e pagina madre.' },
    },
    {
      name: 'layout',
      type: 'blocks',
      label: 'Impaginazione',
      blocks: layoutBlocks,
      admin: { description: 'Blocchi della pagina. Se è vuoto, il sito mostra il contenuto originale qui sotto.' },
    },
    {
      name: 'content',
      type: 'richText',
      label: 'Contenuto originale (WordPress)',
      admin: { description: 'Testo migrato così com\'era, usato solo se l\'impaginazione è vuota.' },
    },
    { name: 'publishedAt', type: 'date', label: 'Pubblicata il', admin: { position: 'sidebar' } },
    { name: 'wpId', type: 'number', index: true, label: 'ID WordPress', admin: { position: 'sidebar', readOnly: true } },
    {
      name: 'migrationNotes',
      type: 'textarea',
      label: 'Note di migrazione',
      admin: { position: 'sidebar', description: 'Dal foglio di inventario: cosa verificare o completare.' },
    },
  ],
}
