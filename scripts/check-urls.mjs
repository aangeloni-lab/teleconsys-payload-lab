// Collaudo degli URL: per ogni riga del foglio di inventario controlla che il nuovo sito
// risponda come deciso. Tenere → 200, Accorpare → 301 verso la destinazione, Eliminare → 410.
// Uso: npm run check-urls   (con il sito avviato; BASE_URL=http://localhost:3000 di default)
import fs from 'fs'
import http from 'http'

const BASE = process.env.BASE_URL || 'http://localhost:3000'
const inv = JSON.parse(fs.readFileSync('data/inventario.json', 'utf8'))

// Sottodomini e regole descrittive restano fuori dal collaudo; i documenti PDF ci sono.
const SKIP_DOCS = process.env.CHECK_NO_DOCS === '1'
const inScope = (d) =>
  d.path.startsWith('/') &&
  !/[\s*(]/.test(d.path) &&
  !(d.decisione === 'Tenere' && !['Articolo', 'Pagina', 'Documento PDF'].includes(d.tipo) && !/^\/wp-content\/uploads\/.+\.pdf$/i.test(d.path)) &&
  !(SKIP_DOCS && d.decisione === 'Tenere' && d.path.startsWith('/wp-content/'))

const rows = [...inv.inventario, ...inv.storici].filter(inScope)
const results = { ok: 0, ko: [] }
const missingDocs = fs.existsSync('data/migration-report.json')
  ? JSON.parse(fs.readFileSync('data/migration-report.json', 'utf8')).documentsMissing.map((x) => x.split(' (')[0])
  : []


for (const d of rows) {
  const res = await fetch(BASE + encodeURI(d.path), { redirect: 'manual' })
  const loc = res.headers.get('location')
  const got = loc ? new URL(loc, BASE).pathname + new URL(loc, BASE).search : ''
  let ok = false
  if (d.decisione === 'Tenere' && missingDocs.includes(d.path)) {
    results.ko.push(`Documento        ${d.path} → assente anche su WordPress`)
    continue
  }
  if (d.decisione === 'Tenere') ok = res.status === 200
  if (d.decisione === 'Accorpare (301)') ok = (res.status === 301 || res.status === 308) && got === d.destinazione
  if (d.decisione === 'Eliminare (410)') ok = res.status === 410
  if (d.decisione === 'Da valutare') continue
  if (ok) results.ok++
  else results.ko.push(`${d.decisione.padEnd(16)} ${d.path} → ${res.status}${loc ? ' ' + got : ''}`)
}

// Vecchio magazine: con l'intestazione Host di magazine.teleconsys.it ogni articolo deve
// portare alla sua destinazione su www.
const magazine = fs.existsSync('data/magazine.json') ? JSON.parse(fs.readFileSync('data/magazine.json', 'utf8')).articoli : []
const viaHost = (host, path) =>
  new Promise((resolve, reject) => {
    const u = new URL(BASE)
    http
      .get({ hostname: u.hostname, port: u.port, path: encodeURI(path), headers: { host } }, (res) => {
        res.resume()
        resolve({ status: res.statusCode, location: res.headers.location })
      })
      .on('error', reject)
  })
for (const m of magazine) {
  const r = await viaHost('magazine.teleconsys.it', decodeURI(m.path))
  const to = m.destinazione || '/magazine/'
  const ok = r.status === 301 && r.location === `http://www.teleconsys.it${to}`
  ok ? results.ok++ : results.ko.push(`Magazine         ${m.path} → ${r.status} ${r.location ?? ''}`)
}

// Barra finale: un URL senza "/" deve portare alla versione con la barra, come su WordPress.
for (const p of ['/our-company', '/zeus', '/funded-projects/distributed-content-security']) {
  const res = await fetch(BASE + p, { redirect: 'manual' })
  const ok = res.status === 301 && new URL(res.headers.get('location'), BASE).pathname === p + '/'
  ok ? results.ok++ : results.ko.push(`Barra finale     ${p} → ${res.status}`)
}

console.log(`\nURL controllati: ${results.ok + results.ko.length} · corretti ${results.ok} · da sistemare ${results.ko.length}`)
for (const k of results.ko) console.log('  ✗', k)
process.exit(results.ko.length ? 1 : 0)
