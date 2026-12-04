import type { Where } from 'payload'

/**
 * Filtro per le query del sito: esclude gli articoli mai pubblicati (solo bozza).
 * Un articolo pubblicato con modifiche in bozza resta visibile nella versione pubblicata:
 * le bozze di un articolo già online stanno nello storico, non nella tabella principale.
 * In anteprima (draftMode) il filtro non si applica e si legge l'ultima bozza.
 */
export const publishedOnly: Where = { _status: { not_equals: 'draft' } }
export const withPublished = (where?: Where, preview = false): Where | undefined =>
  preview ? where : where ? { and: [where, publishedOnly] } : publishedOnly
