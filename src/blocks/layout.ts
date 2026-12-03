import type { Block, Field } from 'payload'

/*
 * Blocchi di impaginazione delle pagine, sul modello di Strati.
 * Ogni blocco è un tipo con un significato (apertura, testo, schede, immagine e testo...),
 * mai una riga o una colonna generica come in Flatsome.
 */

const cue: Field = { name: 'cue', type: 'text', label: 'Etichetta', admin: { description: 'Riga breve sopra il titolo.' } }
const heading: Field = { name: 'heading', type: 'text', label: 'Titolo' }

const actions: Field = {
  name: 'actions',
  type: 'array',
  label: 'Pulsanti',
  fields: [
    { name: 'label', type: 'text', required: true, label: 'Testo' },
    { name: 'href', type: 'text', required: true, label: 'Link' },
    {
      name: 'priority',
      type: 'select',
      defaultValue: 'primary',
      options: [
        { label: 'Principale', value: 'primary' },
        { label: 'Secondario', value: 'secondary' },
      ],
    },
  ],
}

export const HeroBlock: Block = {
  slug: 'hero',
  labels: { singular: 'Apertura', plural: 'Aperture' },
  fields: [
    cue,
    { name: 'heading', type: 'text', required: true, label: 'Titolo' },
    { name: 'intro', type: 'textarea', label: 'Sottotitolo' },
    { name: 'image', type: 'upload', relationTo: 'media', label: 'Immagine' },
    { name: 'videoFile', type: 'upload', relationTo: 'media', label: 'Video', admin: { description: 'Video in loop sotto il titolo, senza audio.' } },
    { name: 'video', type: 'text', label: 'Indirizzo originale del video', admin: { description: 'Dove stava il video su WordPress.', readOnly: true } },
    actions,
  ],
}

export const SectionBlock: Block = {
  slug: 'section',
  labels: { singular: 'Testo', plural: 'Testi' },
  fields: [
    cue,
    heading,
    { name: 'body', type: 'richText', label: 'Testo' },
    {
      name: 'aside',
      type: 'richText',
      label: 'Colonna a lato',
      admin: { description: 'Facoltativa: vantaggi, elenchi, dati affiancati al testo.' },
    },
    { name: 'image', type: 'upload', relationTo: 'media', label: 'Immagine a lato' },
    actions,
    {
      name: 'note',
      type: 'text',
      label: 'Nota sotto i pulsanti',
      admin: { description: 'Facoltativa: una riga breve sotto i pulsanti, per esempio garanzie o certificazioni.' },
    },
  ],
}

export const FeaturesBlock: Block = {
  slug: 'features',
  labels: { singular: 'Immagini e testi', plural: 'Immagini e testi' },
  fields: [
    cue,
    heading,
    {
      name: 'mediaFit',
      type: 'select',
      label: 'Formato immagini',
      defaultValue: 'cover',
      options: [
        { label: 'Riempi il riquadro 4:3 (può ritagliare)', value: 'cover' },
        { label: 'Foto intera in riquadro 3:2 (nessun taglio)', value: 'contain' },
        { label: 'Proporzioni originali (schermate, grafici)', value: 'natural' },
      ],
      admin: { description: 'Per foto di eventi con proporzioni diverse conviene "Foto intera".' },
    },
    {
      name: 'items',
      type: 'array',
      label: 'Elementi',
      fields: [
        { name: 'image', type: 'upload', relationTo: 'media', label: 'Immagine' },
        cue,
        heading,
        { name: 'body', type: 'richText', label: 'Testo' },
        { name: 'href', type: 'text', label: 'Link' },
      ],
    },
  ],
}

export const CardsBlock: Block = {
  slug: 'cards',
  labels: { singular: 'Schede', plural: 'Schede' },
  fields: [
    cue,
    heading,
    { name: 'intro', type: 'textarea', label: 'Introduzione' },
    {
      name: 'variant',
      type: 'select',
      defaultValue: 'boxes',
      label: 'Aspetto',
      options: [
        { label: 'Elenco numerato di capacità', value: 'capabilities' },
        { label: 'Riquadri', value: 'boxes' },
        { label: 'Persone', value: 'people' },
        { label: 'Con immagine', value: 'media' },
      ],
    },
    {
      name: 'marker',
      type: 'select',
      defaultValue: 'symbol',
      label: 'Segno davanti a ogni voce',
      admin: {
        condition: (_, sibling) => sibling?.variant === 'capabilities',
        description: 'Numeri solo quando le voci sono passaggi in sequenza (fasi, passi); altrimenti il simbolo del logo.',
      },
      options: [
        { label: 'Simbolo del logo', value: 'symbol' },
        { label: 'Numeri (01, 02…)', value: 'numbers' },
      ],
    },
    {
      name: 'items',
      type: 'array',
      label: 'Schede',
      fields: [
        { name: 'position', type: 'text', label: 'Numero o etichetta' },
        { name: 'title', type: 'text', label: 'Titolo' },
        { name: 'body', type: 'textarea', label: 'Testo' },
        { name: 'image', type: 'upload', relationTo: 'media', label: 'Immagine' },
        { name: 'href', type: 'text', label: 'Link' },
      ],
    },
  ],
}

export const GalleryBlock: Block = {
  slug: 'gallery',
  labels: { singular: 'Immagini', plural: 'Immagini' },
  fields: [
    cue,
    heading,
    {
      name: 'images',
      type: 'array',
      label: 'Immagini',
      fields: [{ name: 'image', type: 'upload', relationTo: 'media', required: true }],
    },
  ],
}

export const CtaBlock: Block = {
  slug: 'cta',
  labels: { singular: 'Invito all’azione', plural: 'Inviti all’azione' },
  fields: [{ name: 'heading', type: 'text', required: true, label: 'Titolo' }, { name: 'body', type: 'textarea', label: 'Testo' }, actions],
}

export const layoutBlocks = [HeroBlock, SectionBlock, FeaturesBlock, CardsBlock, GalleryBlock, CtaBlock]
