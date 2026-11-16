import type { CollectionConfig } from 'payload'
import { publicRead } from '../access/publicRead'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'File', plural: 'Media' },
  access: { read: publicRead },
  admin: { useAsTitle: 'filename', defaultColumns: ['filename', 'alt', 'wpPath'] },
  fields: [
    { name: 'alt', type: 'text', label: 'Testo alternativo' },
    {
      name: 'wpPath',
      type: 'text',
      index: true,
      label: 'Percorso originale WordPress',
      admin: { description: 'Es. /wp-content/uploads/2025/04/foto.jpg: il vecchio indirizzo continua a funzionare.' },
    },
  ],
  // in locale la cartella media/ del progetto; online il disco persistente (MEDIA_DIR=/data/media)
  upload: { staticDir: process.env.MEDIA_DIR || 'media' },
}
