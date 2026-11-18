import fs from 'fs'
import path from 'path'
import { headers } from 'next/headers'
import { getPayload } from 'payload'

import config from '@payload-config'
import { backupDir, backupNow, listBackups } from '@/lib/backup'
import { fullBackupStream } from '@/lib/fullBackup'

/**
 * Copie del database, solo per chi ha fatto l'accesso all'admin.
 *   /backup            elenco delle copie sul server
 *   /backup?nuova=1    fa una copia adesso e la scarica
 *   /backup?file=nome  scarica una copia
 *   /backup?completa=1 scarica un archivio .tar con database e tutti i file caricati
 */
export const dynamic = 'force-dynamic'

export async function GET(req: Request) {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: await headers() })
  if (!user) return new Response('Accesso richiesto\n', { status: 401 })
  const url = new URL(req.url)
  if (url.searchParams.get('completa') === '1') {
    const full = await fullBackupStream()
    if (!full) return new Response('Backup non disponibile per questo database\n', { status: 400 })
    return new Response(full.stream, {
      headers: {
        'content-type': 'application/x-tar',
        'content-disposition': `attachment; filename="${full.filename}"`,
        'cache-control': 'no-store',
      },
    })
  }
  let name = url.searchParams.get('file')
  if (url.searchParams.get('nuova') === '1') {
    const f = await backupNow('manuale')
    if (!f) return new Response('Backup non disponibile per questo database\n', { status: 400 })
    name = path.basename(f)
  }
  if (name) {
    const file = path.join(backupDir(), path.basename(name))
    if (!fs.existsSync(file)) return new Response('Copia non trovata\n', { status: 404 })
    return new Response(fs.readFileSync(file), {
      headers: { 'content-type': 'application/octet-stream', 'content-disposition': `attachment; filename="${path.basename(file)}"` },
    })
  }
  const list = listBackups()
  const rows = list.map((b) => `<li><a href="?file=${encodeURIComponent(b.name)}">${b.name}</a> (${(b.size / 1024 / 1024).toFixed(1)} MB)</li>`).join('')
  return new Response(
    `<!doctype html><html lang="it"><meta charset="utf-8"><meta name="robots" content="noindex"><title>Backup del sito</title>
<body style="font-family:system-ui;max-width:48rem;margin:3rem auto;padding:0 1rem;line-height:1.5">
<h1>Backup del sito</h1>
<p><a href="?completa=1"><strong>Scarica copia completa</strong></a>: database e tutti i file caricati (immagini, PDF, video), in un unico archivio .tar. Da fare a fine sessione.</p>
<p><a href="?nuova=1">Fai una copia del solo database e scaricala</a></p>
<p>Copie sul server (${list.length}):</p><ul>${rows || '<li>nessuna</li>'}</ul></body></html>`,
    { headers: { 'content-type': 'text/html; charset=utf-8' } },
  )
}
