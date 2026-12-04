import type { CollectionConfig } from 'payload'
import { publicRead } from '../access/publicRead'
import { isAdmin } from '../access/roles'

// Indirizzi eliminati di proposito: il sito risponde 410 (Gone) invece di 404,
// così Google li toglie dall'indice più in fretta.
export const Gone: CollectionConfig = {
  slug: 'gone',
  labels: { singular: 'URL eliminato (410)', plural: 'URL eliminati (410)' },
  admin: { useAsTitle: 'path', defaultColumns: ['path', 'note'] },
  access: { read: publicRead, create: isAdmin, update: isAdmin, delete: isAdmin },
  fields: [
    { name: 'path', type: 'text', required: true, unique: true, index: true, label: 'Percorso' },
    { name: 'note', type: 'text', label: 'Motivo' },
  ],
}
