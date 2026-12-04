import type { GlobalConfig } from 'payload'
import { publicRead } from '../access/publicRead'
import { canPublish } from '../access/roles'

/**
 * Le parti della home che la redazione cambia nel tempo: la soluzione in primo piano,
 * "Da dove partire", le altre soluzioni, la storia di successo, i marchi di fiducia.
 * Un campo lasciato vuoto usa il testo predefinito scritto nel codice (src/lib/home-defaults.ts).
 */
const link = (name: string, label: string) => ({ name, type: 'text' as const, label })

export const HomeSettings: GlobalConfig = {
  slug: 'home-settings',
  label: 'Home',
  access: { read: publicRead, update: canPublish },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Soluzione in primo piano',
          fields: [
            {
              name: 'spotlight',
              type: 'group',
              label: false,
              fields: [
                { name: 'name', type: 'text', label: 'Nome della soluzione' },
                { name: 'tagline', type: 'text', label: 'Frase principale', localized: true },
                { name: 'points', type: 'array', label: 'Punti di forza', maxRows: 4, localized: true, fields: [{ name: 'text', type: 'text', required: true }] },
                { name: 'awards', type: 'text', label: 'Riconoscimenti', localized: true },
                { name: 'image', type: 'upload', relationTo: 'media', label: 'Immagine' },
                link('href', 'Pagina della soluzione'),
                link('demoHref', 'Collegamento "Richiedi una demo"'),
              ],
            },
          ],
        },
        {
          label: 'Da dove partire',
          fields: [
            {
              name: 'needs',
              type: 'array',
              label: 'Esigenze',
              maxRows: 6,
              localized: true,
              fields: [
                { name: 'question', type: 'text', label: 'Esigenza', required: true },
                { name: 'answer', type: 'text', label: 'Risposta in breve' },
                { name: 'linkLabel', type: 'text', label: 'Testo del collegamento' },
                link('href', 'Collegamento'),
              ],
            },
          ],
        },
        {
          label: 'Soluzioni e storia',
          fields: [
            {
              name: 'products',
              type: 'array',
              label: 'Le nostre soluzioni',
              maxRows: 4,
              localized: true,
              fields: [
                { name: 'name', type: 'text', label: 'Nome', required: true },
                { name: 'text', type: 'text', label: 'Descrizione breve' },
                link('href', 'Collegamento'),
              ],
            },
            {
              name: 'caseStudy',
              type: 'group',
              label: 'Storia di successo',
              fields: [
                { name: 'title', type: 'text', label: 'Titolo', localized: true },
                { name: 'text', type: 'textarea', label: 'Testo', localized: true },
                { name: 'image', type: 'upload', relationTo: 'media', label: 'Immagine' },
                link('href', 'Collegamento'),
              ],
            },
            {
              name: 'proofs',
              type: 'array',
              label: 'Marchi di fiducia (sotto i numeri)',
              maxRows: 10,
              localized: true,
              fields: [{ name: 'text', type: 'text', required: true }],
            },
          ],
        },
      ],
    },
  ],
}
