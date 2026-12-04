import type { CollectionConfig } from 'payload'
import { publicRead } from '../access/publicRead'
import { canPublish, canWrite } from '../access/roles'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'File', plural: 'Media' },
  // i redattori caricano e correggono i file; cancellare spetta a chi pubblica
  access: { read: publicRead, create: canWrite, update: canWrite, delete: canPublish },
  admin: { useAsTitle: 'filename', defaultColumns: ['filename', 'alt', 'wpPath'] },
  fields: [
    { name: 'alt', type: 'text', label: 'Testo alternativo', localized: true },
    {
      name: 'wpPath',
      type: 'text',
      index: true,
      label: 'Percorso originale WordPress',
      admin: { description: 'Es. /wp-content/uploads/2025/04/foto.jpg: il vecchio indirizzo continua a funzionare.' },
    },
  ],
  // in locale la cartella media/ del progetto; online il disco persistente (MEDIA_DIR=/data/media)
  // 4/12/2026: punto focale e ritaglio nell'admin, e formati ricavati in automatico a ogni nuovo caricamento
  // (i file già presenti non li hanno finché non vengono ricaricati). Il punto focale guida anche i ritagli del sito.
  upload: {
    staticDir: process.env.MEDIA_DIR || 'media',
    focalPoint: true,
    crop: true,
    imageSizes: [
      { name: 'scheda', width: 800, withoutEnlargement: true },
      { name: 'grande', width: 1600, withoutEnlargement: true },
      { name: 'social', width: 1200, height: 630 },
      { name: 'newsletter', width: 1200, withoutEnlargement: true },
    ],
  },
}
