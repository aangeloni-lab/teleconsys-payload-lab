import fs from 'fs'
import path from 'path'
import { headers } from 'next/headers'
import { getPayload } from 'payload'

import config from '@payload-config'
import { backupDir, backupNow, listBackups } from '@/lib/backup'

/**
 * Copie del database, solo per chi ha fatto l'accesso all'admin.
 *   /backup            elenco delle copie sul server
 *   /backup?nuova=1    fa una copia adesso e la scarica
 *   /backup?file=nome  scarica una copia
 */
export const dynamic = 'force-dynamic'

export async function GET(req: Request) {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: await headers() })
  if (!user) return new Response('Accesso richiesto\n', { status: 401 })
  const url = new URL(req.url)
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
    `<!doctype html><html lang="it"><meta charset="utf-8"><meta name="robots" content="noindex"><title>Backup del database</title>
<body style="font-family:system-ui;max-width:48rem;margin:3rem auto;padding:0 1rem;line-height:1.5">
<h1>Backup del database</h1><p><a href="?nuova=1">Fai una copia adesso e scaricala</a></p>
<p>Copie sul server (${list.length}):</p><ul>${rows || '<li>nessuna</li>'}</ul></body></html>`,
    { headers: { 'content-type': 'text/html; charset=utf-8' } },
  )
}
