import type { CollectionConfig } from 'payload'
import { publicRead } from '../access/publicRead'
import { canPublish } from '../access/roles'

/**
 * "In evidenza": le schede che scorrono nella fascia sotto l'apertura della home
 * (eventi in corso, notizie, auguri). Ognuna ha un periodo di visibilità: fuori dal periodo
 * sparisce da sola. Senza schede valide la fascia non compare.
 */
export const Highlights: CollectionConfig = {
  slug: 'highlights',
  labels: { singular: 'In evidenza', plural: 'In evidenza' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'kind', 'startsAt', 'endsAt', 'order', 'active'],
    description: 'Schede della fascia "In evidenza" in home. Ne consigliamo al massimo 3 o 4 contemporaneamente.',
  },
  access: { read: publicRead, create: canPublish, update: canPublish, delete: canPublish },
  defaultSort: 'order',
  fields: [
    {
      name: 'kind',
      type: 'select',
      label: 'Tipo',
      required: true,
      defaultValue: 'news',
      options: [
        { label: 'Evento', value: 'event' },
        { label: 'Notizia', value: 'news' },
        { label: 'Ricorrenza o auguri', value: 'greeting' },
        { label: 'Soluzione', value: 'solution' },
      ],
    },
    { name: 'title', type: 'text', label: 'Titolo', required: true, localized: true },
    { name: 'text', type: 'textarea', label: 'Testo breve', localized: true, admin: { description: 'Una o due frasi.' } },
    { name: 'image', type: 'upload', relationTo: 'media', label: 'Immagine' },
    {
      type: 'row',
      fields: [
        { name: 'ctaLabel', type: 'text', label: 'Testo del pulsante', defaultValue: 'Scopri di più', localized: true },
        { name: 'href', type: 'text', label: 'Collegamento', admin: { description: 'Es. /zeus/ oppure un indirizzo completo.' } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'startsAt', type: 'date', label: 'Visibile dal', admin: { date: { pickerAppearance: 'dayAndTime' } } },
        { name: 'endsAt', type: 'date', label: 'Visibile fino al', admin: { date: { pickerAppearance: 'dayAndTime' }, description: 'Vuoto = senza scadenza.' } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'order', type: 'number', label: 'Posizione', defaultValue: 10, admin: { description: 'Numero più basso = prima scheda.' } },
        { name: 'active', type: 'checkbox', label: 'Attiva', defaultValue: true },
      ],
    },
  ],
}
