import type { CollectionConfig } from 'payload'
import { isAdmin, isAdminField, roleOf } from '../access/roles'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Utente', plural: 'Utenti' },
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['email', 'role', 'updatedAt'],
  },
  // 4/12/2026: chiavi API per gli accessi automatici (per esempio l'account di Claude per le traduzioni).
  // La chiave si genera e si revoca dalla scheda dell'utente; agisce con il ruolo dell'utente.
  auth: { useAPIKey: true },
  access: {
    // ognuno vede e modifica il proprio account; l'admin gestisce tutti
    read: ({ req }) => (roleOf(req) === 'admin' ? true : req.user ? { id: { equals: req.user.id } } : false),
    create: isAdmin,
    update: ({ req }) => (roleOf(req) === 'admin' ? true : req.user ? { id: { equals: req.user.id } } : false),
    delete: isAdmin,
  },
  fields: [
    {
      name: 'role',
      type: 'select',
      label: 'Ruolo',
      options: [
        { label: 'Amministratore', value: 'admin' },
        { label: 'Approvatore (pubblica)', value: 'approvatore' },
        { label: 'Redattore (solo bozze)', value: 'redattore' },
      ],
      // solo l'amministratore assegna i ruoli
      access: { create: isAdminField, update: isAdminField },
      admin: {
        position: 'sidebar',
        description: 'Redattore: scrive articoli in bozza e carica file. Approvatore: pubblica. Amministratore: tutto, compresi gli utenti.',
      },
    },
  ],
  hooks: {
    // un account nuovo senza ruolo indicato nasce redattore, il profilo con meno permessi;
    // il primo account di un database vuoto nasce amministratore
    beforeChange: [
      async ({ data, operation, req }) => {
        if (operation === 'create' && !data.role) {
          const { totalDocs } = await req.payload.count({ collection: 'users', req })
          data.role = totalDocs === 0 ? 'admin' : 'redattore'
        }
        return data
      },
    ],
  },
}
