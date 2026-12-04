import fs from 'fs'
import path from 'path'
import { Readable } from 'stream'

import { backupNow } from './backup'

/**
 * Copia completa del sito: database e tutti i file caricati (immagini, PDF, video) in un unico archivio .tar.
 * L'archivio si costruisce mentre si scarica, senza file temporanei sul disco del server.
 * Il formato .tar si apre con un doppio clic sul Mac (Utility Archivio) o con `tar -xf`.
 */

const BLOCK = 512

function mediaDir() {
  return path.resolve(process.env.MEDIA_DIR || 'media')
}

/** Divide un percorso in prefisso (≤155 byte) e nome (≤100 byte), come richiede il formato ustar. */
function splitName(p: string): [string, string] | null {
  if (Buffer.byteLength(p) <= 100) return ['', p]
  const parts = p.split('/')
  for (let i = 1; i < parts.length; i++) {
    const prefix = parts.slice(0, i).join('/')
    const name = parts.slice(i).join('/')
    if (Buffer.byteLength(prefix) <= 155 && Buffer.byteLength(name) <= 100) return [prefix, name]
  }
  return null
}

function rawHeader(name: string, prefix: string, size: number, mtime: Date, type = '0'): Buffer {
  const h = Buffer.alloc(BLOCK, 0)
  const put = (s: string, off: number, len: number) => h.write(s, off, len, 'utf8')
  const oct = (n: number, len: number) => n.toString(8).padStart(len - 1, '0') + '\0'
  put(name, 0, 100)
  put(oct(0o644, 8), 100, 8)
  put(oct(0, 8), 108, 8)
  put(oct(0, 8), 116, 8)
  put(oct(size, 12), 124, 12)
  put(oct(Math.floor(mtime.getTime() / 1000), 12), 136, 12)
  put('        ', 148, 8)
  put(type, 156, 1)
  put('ustar\0', 257, 6)
  put('00', 263, 2)
  put(prefix, 345, 155)
  let sum = 0
  for (const b of h) sum += b
  put(sum.toString(8).padStart(6, '0') + '\0 ', 148, 8)
  return h
}

/** Intestazione del file; per i percorsi troppo lunghi aggiunge prima un'intestazione estesa (PAX) con il percorso completo. */
function header(p: string, size: number, mtime: Date): Buffer {
  const split = splitName(p)
  if (split) return rawHeader(split[1], split[0], size, mtime)
  const body = ` path=${p}\n`
  let len = Buffer.byteLength(body) + 1
  while (Buffer.byteLength(String(len)) + Buffer.byteLength(body) !== len) len = Buffer.byteLength(String(len)) + Buffer.byteLength(body)
  const rec = Buffer.from(`${len}${body}`)
  const parts = [rawHeader('PaxHeader', '', rec.length, mtime, 'x'), rec]
  const r = pad(rec.length)
  if (r) parts.push(r)
  const short = Buffer.from(p).subarray(-100).toString('utf8').replace(/^\uFFFD+/, '')
  parts.push(rawHeader(short, '', size, mtime))
  return Buffer.concat(parts)
}

function pad(size: number) {
  const r = size % BLOCK
  return r ? Buffer.alloc(BLOCK - r, 0) : null
}

function* walk(dir: string, base = ''): Generator<{ abs: string; rel: string }> {
  if (!fs.existsSync(dir)) return
  for (const e of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const abs = path.join(dir, e.name)
    const rel = base ? `${base}/${e.name}` : e.name
    if (e.isDirectory()) yield* walk(abs, rel)
    else if (e.isFile()) yield { abs, rel }
  }
}

async function* entries(dbFile: string, stamp: string) {
  let count = 0
  let bytes = 0

  async function* file(abs: string, rel: string) {
    const st = fs.statSync(abs)
    const h = header(rel, st.size, st.mtime)
    yield h
    for await (const chunk of fs.createReadStream(abs)) yield chunk as Buffer
    const p = pad(st.size)
    if (p) yield p
    count++
    bytes += st.size
  }

  yield* file(dbFile, `database/${path.basename(dbFile)}`)
  for (const { abs, rel } of walk(mediaDir())) yield* file(abs, `media/${rel}`)

  const readme = Buffer.from(
    [
      `Copia completa del sito Teleconsys (laboratorio Payload), creata il ${stamp} (ora UTC).`,
      '',
      `File nell'archivio: ${count}, per ${(bytes / 1024 / 1024).toFixed(1)} MB.`,
      'database/  copia del database SQLite (testi, pagine, impaginazione, utenti, redirect)',
      'media/     tutti i file caricati (immagini, PDF, video), con lo stesso percorso che hanno sul server',
      '',
      'Per ripristinare: a sito fermo, cancellare /data/payload.db-wal e /data/payload.db-shm se ci sono, poi mettere il file del database al posto di /data/payload.db e la cartella media al posto di /data/media.',
      '',
    ].join('\n'),
  )
  const h = header('LEGGIMI.txt', readme.length, new Date())
  yield h
  yield readme
  const p = pad(readme.length)
  if (p) yield p
  yield Buffer.alloc(BLOCK * 2, 0) // fine dell'archivio
}

export async function fullBackupStream() {
  const db = await backupNow('completa')
  if (!db) return null
  const stamp = new Date().toISOString().replace(/[:T]/g, '-').slice(0, 16)
  const stream = Readable.toWeb(Readable.from(entries(db, stamp))) as ReadableStream<Uint8Array>
  return { stream, filename: `teleconsys-sito-completo-${stamp}.tar` }
}
