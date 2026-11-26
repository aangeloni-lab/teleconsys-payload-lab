/*
 * Avvio in produzione su Railway: allinea lo schema del database e poi avvia Next.
 *
 * Perché non "npm run sync-schema; npm run start": a ogni nuovo rilascio Railway ferma il
 * container precedente con SIGTERM; `next start` esce con codice 143 e npm lo segnala come
 * errore, quindi Railway registrava un "crash" (e mandava l'allarme) a ogni pubblicazione.
 * Qui lo stop richiesto da Railway termina con codice 0; un errore vero esce ancora con
 * codice diverso da zero e fa scattare il riavvio automatico.
 */
import { spawn } from 'node:child_process'

const run = (cmd, args, extraEnv = {}) =>
  spawn(cmd, args, { stdio: 'inherit', env: { ...process.env, ...extraEnv } })

let stopping = false
let child = null
for (const sig of ['SIGTERM', 'SIGINT']) {
  process.on(sig, () => {
    stopping = true
    if (child && child.exitCode === null) child.kill(sig)
    else process.exit(0)
  })
}

// 1. schema: un errore qui non blocca l'avvio (stesso comportamento del vecchio ";")
child = run('npm', ['run', 'sync-schema'])
await new Promise((resolve) => child.on('exit', resolve))
if (stopping) process.exit(0)

// 2. sito
child = run('node_modules/.bin/next', ['start'], { NODE_OPTIONS: '--no-deprecation' })
child.on('exit', (code, signal) => {
  if (stopping) process.exit(0)
  console.error(`next start terminato inaspettatamente (codice ${code}, segnale ${signal})`)
  process.exit(code ?? 1)
})
