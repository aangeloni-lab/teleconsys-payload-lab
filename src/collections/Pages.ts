import type { CollectionConfig } from 'payload'
import { publicRead } from '../access/publicRead'
import { canPublish } from '../access/roles'
import { layoutBlocks } from '../blocks/layout'
import { uniqueSlugAcross } from '../hooks/uniqueSlug'

export const Pages: CollectionConfig = {
  slug: 'pages',
  labels: { singular: 'Pagina', plural: 'Pagine' },
  access: { read: publicRead, create: canPublish, update: canPublish, delete: canPublish },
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
    { name: 'title', type: 'text', required: true, label: 'Titolo', localized: true },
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
      // 4/12/2026: ogni lingua ha la sua impaginazione (l'inglese parte come traduzione dell'italiano)
      localized: true,
      admin: { description: 'Blocchi della pagina. Se è vuoto, il sito mostra il contenuto originale qui sotto.' },
    },
    {
      name: 'content',
      type: 'richText',
      label: 'Contenuto originale (WordPress)',
      admin: { description: 'Testo migrato così com\'era, usato solo se l\'impaginazione è vuota.' },
    },
    {
      name: 'hubspotForm',
      type: 'group',
      label: 'Modulo HubSpot',
      admin: { description: 'Form HubSpot mostrato in fondo alla pagina. Campi, consensi e notifiche si modificano in HubSpot.' },
      fields: [
        {
          name: 'formId',
          type: 'select',
          label: 'Modulo',
          options: [
            { label: 'Richiesta di consulenza', value: '8daa82c7-cd9a-44a7-9aa9-037409e86734' },
            { label: 'Iscrizione Teleconsys NOW', value: '3d199733-5963-466e-aa72-bdb766eb2017' },
            { label: 'Candidatura', value: '7fcd17e9-751e-4ca5-90ed-2d96aa5d8d47' },
          ],
        },
        { name: 'heading', type: 'text', label: 'Titolo sopra il modulo', localized: true },
        { name: 'intro', type: 'textarea', label: 'Testo sopra il modulo', localized: true },
      ],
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
