/**
 * Aggiorna la struttura del database online prima di avviare il sito (Railway).
 * Usa lo stesso meccanismo del sito in sviluppo (push dello schema di Payload): crea tabelle e colonne nuove.
 * Se un cambiamento comporterebbe la perdita di dati, il push si ferma da solo e il sito parte comunque:
 * in quel caso serve una migrazione fatta a mano. Prima del push si fa una copia del database.
 */
import { getPayload } from 'payload'

import config from '../src/payload.config'
import { backupNow } from '../src/lib/backup'

if (process.env.BACKUPS === '1') {
  const f = await backupNow('avvio').catch((e) => console.error('[schema] copia non riuscita:', e))
  if (f) console.log(`[schema] copia del database prima dell'aggiornamento: ${f}`)
}
await getPayload({ config })
console.log('[schema] struttura del database allineata')
process.exit(0)
