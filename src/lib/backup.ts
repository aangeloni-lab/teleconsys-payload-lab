import fs from 'fs'
import path from 'path'

/**
 * Copie del database SQLite sul disco del server (Railway), in /data/backups.
 * Una copia all'avvio di ogni nuova versione del sito e una al giorno; si tengono le ultime 14 di ciascun tipo.
 * Il database si copia con VACUUM INTO, che produce un file coerente anche mentre il sito è in uso.
 * Nota: le copie stanno sullo stesso disco del sito, quindi proteggono da errori e modifiche sbagliate,
 * non dalla perdita del disco. Per una copia fuori dal server: Admin → Backup → scarica.
 */
const KEEP = 14

export function backupDir() {
  const db = (process.env.DATABASE_URL || '').replace(/^file:/, '')
  return process.env.BACKUP_DIR || path.join(path.dirname(path.resolve(db || './data/payload.db')), 'backups')
}

export async function backupNow(kind: 'avvio' | 'giornaliero' | 'manuale' | 'completa') {
  const dbUrl = process.env.DATABASE_URL
  if (!dbUrl?.startsWith('file:')) return null
  const dir = backupDir()
  fs.mkdirSync(dir, { recursive: true })
  const stamp = new Date().toISOString().replace(/[:T]/g, '-').slice(0, 16)
  const file = path.join(dir, `payload-${kind}-${stamp}.db`)
  if (fs.existsSync(file)) return file
  const { createClient } = await import('@libsql/client')
  const client = createClient({ url: dbUrl })
  try {
    await client.execute(`VACUUM INTO '${file.replace(/'/g, "''")}'`)
  } finally {
    client.close()
  }
  // pulizia: restano le ultime KEEP copie di questo tipo
  const mine = fs
    .readdirSync(dir)
    .filter((f) => f.startsWith(`payload-${kind}-`))
    .sort()
  for (const old of mine.slice(0, Math.max(0, mine.length - KEEP))) fs.rmSync(path.join(dir, old), { force: true })
  return file
}

export function listBackups() {
  const dir = backupDir()
  if (!fs.existsSync(dir)) return []
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.db'))
    .map((f) => ({ name: f, size: fs.statSync(path.join(dir, f)).size }))
    .sort((a, b) => b.name.localeCompare(a.name))
}
