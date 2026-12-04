import type { CollectionConfig } from 'payload'
import { publicRead } from '../access/publicRead'
import { canPublish } from '../access/roles'

export const Categories: CollectionConfig = {
  slug: 'categories',
  labels: { singular: 'Categoria', plural: 'Categorie' },
  admin: { useAsTitle: 'title' },
  access: { read: publicRead, create: canPublish, update: canPublish, delete: canPublish },
  fields: [
    { name: 'title', type: 'text', required: true, label: 'Nome' },
    { name: 'slug', type: 'text', required: true, unique: true, index: true },
  ],
}
