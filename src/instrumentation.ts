// Avvio del server: copie di sicurezza del database quando il sito gira online (vedi src/lib/backup.ts).
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs' || process.env.BACKUPS !== '1') return
  const { backupNow } = await import('./lib/backup')
  // la copia all'avvio la fa scripts/sync-schema.ts, prima di aggiornare il database
  const run = (kind: 'giornaliero') =>
    backupNow(kind)
      .then((f) => f && console.log(`[backup] copia del database: ${f}`))
      .catch((e) => console.error('[backup] non riuscito:', e))
  setInterval(() => run('giornaliero'), 24 * 60 * 60 * 1000)
}
