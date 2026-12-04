import type { Access, CollectionBeforeChangeHook, FieldAccess, PayloadRequest } from 'payload'
import { APIError } from 'payload'

/**
 * Ruoli (4/12/2026)
 *   admin        tutto, compresi utenti, redirect, URL eliminati, impostazioni della home
 *   approvatore  pubblica: articoli, pagine, "In evidenza", impostazioni della home, file
 *   redattore    scrive articoli in bozza e carica file; non pubblica e non cancella
 *
 * Gli account creati prima dei ruoli non hanno il campo compilato: valgono come admin, così
 * nessuno resta chiuso fuori. Lo script di avvio li imposta comunque ad admin la prima volta.
 * Gli accessi automatici (Local API del sito, script) non hanno utente e non passano di qui.
 */
export type Role = 'admin' | 'approvatore' | 'redattore'

export const roleOf = (req: Pick<PayloadRequest, 'user'>): Role | null => {
  const u = req.user as { collection?: string; role?: Role | null } | null
  if (!u) return null
  // le chiavi del plugin MCP hanno i permessi che vengono loro assegnati, non un ruolo
  if (u.collection && u.collection !== 'users') return null
  return u.role ?? 'admin'
}

export const isAdmin: Access = ({ req }) => roleOf(req) === 'admin'
export const canPublish: Access = ({ req }) => ['admin', 'approvatore'].includes(roleOf(req) ?? '')
export const canWrite: Access = ({ req }) => roleOf(req) !== null
export const isAdminField: FieldAccess = ({ req }) => roleOf(req) === 'admin'

/** Un redattore può salvare solo bozze: se prova a pubblicare, il salvataggio si ferma con un messaggio chiaro. */
export const draftsOnlyForEditors: CollectionBeforeChangeHook = ({ data, req }) => {
  if (roleOf(req) === 'redattore' && data?._status === 'published') {
    throw new APIError('Il tuo profilo può salvare solo bozze: la pubblicazione spetta a un approvatore.', 403, null, true)
  }
  return data
}
