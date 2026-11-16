import type { Access } from 'payload'

/**
 * Lettura dei contenuti dalle API.
 * Con SITE_PRIVATE=1 (sito online ma non pubblico) solo chi ha fatto l'accesso all'admin legge pagine,
 * articoli e file; il sito stesso li legge comunque, perché usa la Local API.
 */
export const publicRead: Access = ({ req }) => process.env.SITE_PRIVATE !== '1' || Boolean(req.user)
