/*
 * File di avvio per Plesk (Node.js gestito da Passenger) sull'hosting Seeweb.
 *
 * Passenger di norma "cattura" il primo server che l'applicazione mette in ascolto e lo collega a un socket
 * suo, senza porta TCP. Il sito però interroga sé stesso su http://127.0.0.1:PORT (src/proxy.ts: login del
 * sito privato e tabella dei redirect), quindi Next deve restare raggiungibile su una porta locale.
 * Per questo: Next ascolta su 127.0.0.1:PORTA_INTERNA, e a Passenger si consegna un piccolo inoltro che
 * passa ogni richiesta a Next. Fuori da Passenger (prove in locale) parte solo Next.
 *
 * Le variabili (PAYLOAD_SECRET, DATABASE_URL, MEDIA_DIR, BACKUP_DIR, SITE_PRIVATE) si impostano nella
 * pagina Node.js del sottodominio in Plesk, mai in questo file.
 */
const http = require('node:http')
const net = require('node:net')
const fs = require('node:fs')
const path = require('node:path')

// Registro di avvio in un file (LOG_AVVIO), perché sull'hosting condiviso l'output di Passenger non è
// leggibile dal pannello. Riceve anche console.log/console.error e gli errori non gestiti.
if (process.env.LOG_AVVIO) {
  const file = path.resolve(__dirname, process.env.LOG_AVVIO)
  const write = (lvl, args) => {
    try {
      const msg = args.map((a) => (a instanceof Error ? a.stack : typeof a === 'string' ? a : JSON.stringify(a))).join(' ')
      fs.appendFileSync(file, `${new Date().toISOString()} [${lvl}] ${msg}\n`)
    } catch {}
  }
  const log = console.log.bind(console)
  const err = console.error.bind(console)
  console.log = (...a) => (write('info', a), log(...a))
  console.warn = (...a) => (write('warn', a), err(...a))
  console.error = (...a) => (write('errore', a), err(...a))
  process.on('uncaughtException', (e) => (write('eccezione', [e]), process.exit(1)))
  process.on('unhandledRejection', (e) => write('promessa', [e]))
  // Filesystem della cartella del database: SQLite è sicuro su ext4/xfs, non su nfs/cifs (blocchi dei file).
  try {
    const url = process.env.DATABASE_URL || ''
    const dbFile = url.startsWith('file:') ? path.resolve(url.slice(5)) : ''
    const target = fs.realpathSync(dbFile ? path.dirname(dbFile) : process.cwd())
    const mounts = fs
      .readFileSync('/proc/self/mountinfo', 'utf8')
      .split('\n')
      .filter(Boolean)
      .map((l) => {
        const [left, right] = l.split(' - ')
        const mp = left.split(' ')[4].replace(/\\040/g, ' ')
        const [fstype, source] = right.split(' ')
        return { mp, fstype, source }
      })
      .filter((m) => target === m.mp || target.startsWith(m.mp.endsWith('/') ? m.mp : m.mp + '/'))
      .sort((a, b) => b.mp.length - a.mp.length)
    const m = mounts[0]
    let spazio = ''
    try {
      const s = fs.statfsSync(target)
      spazio = `, libero ${Math.round((s.bavail * s.bsize) / 1048576)} MB su ${Math.round((s.blocks * s.bsize) / 1048576)} MB`
    } catch {}
    write('info', [`filesystem del database: ${target} su ${m ? `${m.mp} tipo ${m.fstype} (sorgente ${m.source})` : 'sconosciuto'}${spazio}`])
  } catch (e) {
    write('info', [`filesystem del database: verifica non riuscita (${e && e.message})`])
  }
  write('info', [
    `avvio pid ${process.pid}, node ${process.version} ${process.arch}, cwd ${process.cwd()}, passenger ${typeof PhusionPassenger !== 'undefined'}, OPENSSL_CONF=${process.env.OPENSSL_CONF}, DATABASE_URL=${process.env.DATABASE_URL}, segreto ${process.env.PAYLOAD_SECRET ? 'presente' : 'MANCANTE'}`,
  ])
}

const underPassenger = typeof PhusionPassenger !== 'undefined'
const PORT = Number(process.env.PORTA_INTERNA || process.env.PORT || 38471)

if (underPassenger) {
  // eslint-disable-next-line no-undef
  PhusionPassenger.configure({ autoInstall: false })
  process.env.PORT = String(PORT)
  process.env.HOSTNAME = '127.0.0.1'
}

import('./server.js').catch((err) => {
  console.error('[avvio] impossibile caricare server.js:', err)
  process.exit(1)
})

if (underPassenger) {
  const front = http.createServer((req, res) => {
    const up = http.request(
      { host: '127.0.0.1', port: PORT, method: req.method, path: req.url, headers: req.headers },
      (r) => {
        res.writeHead(r.statusCode || 502, r.headers)
        r.pipe(res)
      },
    )
    up.on('error', (e) => {
      console.error('[inoltro]', e.message)
      if (!res.headersSent) res.writeHead(502, { 'content-type': 'text/plain; charset=utf-8' })
      res.end('Il sito si sta avviando, riprova tra qualche secondo.')
    })
    req.pipe(up)
  })

  // Si consegna l'inoltro a Passenger solo quando Next risponde, così le prime richieste non falliscono.
  const started = Date.now()
  const wait = () => {
    const s = net.connect(PORT, '127.0.0.1')
    s.once('connect', () => {
      s.destroy()
      console.log(`[avvio] Next pronto su 127.0.0.1:${PORT} in ${Date.now() - started} ms`)
      front.listen('passenger')
    })
    s.once('error', () => {
      s.destroy()
      if (Date.now() - started > 80_000) {
        console.error('[avvio] Next non risponde dopo 80 secondi')
        process.exit(1)
      }
      setTimeout(wait, 250)
    })
  }
  wait()
}
