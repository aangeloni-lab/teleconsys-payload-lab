import { spawn } from 'child_process'
import fs from 'fs'
import { Readable } from 'stream'

/**
 * Caricamento una tantum di database e file sul disco del server (Railway).
 * Attivo solo se esiste la variabile SEED_SECRET; dopo il caricamento la variabile si toglie.
 *
 *   curl -T archivio.tgz -H "x-seed-secret: …" https://<sito>/seed-upload
 *   curl -X POST -H "x-seed-secret: …" "https://<sito>/seed-upload?restart=1"
 *
 * L'archivio (tar.gz) si estrae in SEED_DIR (predefinito /data): payload.db e la cartella media/.
 */
export const dynamic = 'force-dynamic'

const notFound = () => new Response('Not found', { status: 404 })

async function handle(req: Request) {
  const secret = process.env.SEED_SECRET
  if (!secret || req.headers.get('x-seed-secret') !== secret) return notFound()
  const url = new URL(req.url)
  if (url.searchParams.get('restart') === '1') {
    // il server si riavvia per riaprire il database appena caricato
    setTimeout(() => process.exit(1), 500)
    return new Response('Riavvio in corso\n')
  }
  if (!req.body) return new Response('Archivio mancante\n', { status: 400 })
  const dir = process.env.SEED_DIR || '/data'
  fs.mkdirSync(dir, { recursive: true })
  const tar = spawn('tar', ['-xzf', '-', '-C', dir])
  let stderr = ''
  tar.stderr.on('data', (d) => (stderr += d))
  Readable.fromWeb(req.body as any).pipe(tar.stdin)
  const code: number = await new Promise((r) => tar.on('close', r))
  if (code !== 0) return new Response(`Estrazione non riuscita: ${stderr}\n`, { status: 500 })
  const list = fs.readdirSync(dir)
  return new Response(`Estratto in ${dir}: ${list.join(', ')}\n`)
}

export const PUT = handle
export const POST = handle
