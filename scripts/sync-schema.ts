/**
 * Aggiorna la struttura del database online prima di avviare il sito (Railway).
 * Usa lo stesso meccanismo del sito in sviluppo (push dello schema di Payload con drizzle-kit): crea tabelle
 * e colonne nuove. Se un cambiamento comporterebbe la perdita di dati, il push non si applica e il sito parte
 * comunque: in quel caso serve una migrazione fatta a mano. Prima del push si fa una copia del database.
 *
 * 4/12/2026: il push lo esegue questo script, non Payload, per correggere due difetti di drizzle-kit 0.31
 * con SQLite quando una tabella va ricreata (succede, per esempio, attivando le bozze):
 *   1. copia nella tabella nuova anche le colonne appena aggiunte, che la vecchia non ha ("no such column");
 *   2. crea due volte lo stesso indice ("index already exists").
 * Qui le colonne copiate si limitano a quelle che esistono davvero e le istruzioni ripetute si saltano.
 */
import { getPayload } from 'payload'

import { backupNow } from '../src/lib/backup'

if (process.env.BACKUPS === '1') {
  const f = await backupNow('avvio').catch((e) => console.error('[schema] copia non riuscita:', e))
  if (f) console.log(`[schema] copia del database prima dell'aggiornamento: ${f}`)
}

const dbUrl = process.env.DATABASE_URL || 'file:./data/payload.db'
const { createClient } = await import('@libsql/client')
const db = createClient({ url: dbUrl })
await db.execute('PRAGMA busy_timeout = 5000')
const cols = async (table: string) => (await db.execute(`PRAGMA table_info("${table}")`)).rows.map((r) => String(r.name))

// stato prima del push, per le correzioni dei dati una tantum (vedi in fondo)
const firstDrafts = !(await cols('posts')).includes('_status')
const firstRoles = !(await cols('users')).includes('role')

// Payload senza push automatico: lo schema lo allinea questo script
process.env.PAYLOAD_PUSH = '0'
const { default: config } = await import('../src/payload.config')
const payload = await getPayload({ config })
const adapter = payload.db as any
const { pushSchema } = adapter.requireDrizzleKit()

// --- Preparazione (4/12/2026) ---------------------------------------------------------------
// drizzle-kit chiede in modo interattivo "colonna nuova o rinominata?" quando in una tabella alcune colonne
// spariscono e altre compaiono: su Railway non c'è nessuno a rispondere e l'avvio si blocca. Per evitarlo
// le colonne nuove si aggiungono prima, così per drizzle-kit restano solo colonne che spariscono.
const tableNames = new Set((await db.execute(`SELECT name FROM sqlite_master WHERE type = 'table'`)).rows.map((r) => String(r.name)))
// tabelle dello schema di Payload (oggetti drizzle): nome e colonne si leggono dai loro simboli interni,
// senza dipendere direttamente da drizzle-orm
const sym = (o: object, name: string) => Object.getOwnPropertySymbols(o).find((x) => x.description === name)
type Col = { name: string; getSQLType: () => string }
const getTableConfig = (t: any) => ({ name: t[sym(t, 'drizzle:Name')!] as string, columns: Object.values(t[sym(t, 'drizzle:Columns')!]) as Col[] })
const targets = Object.values(adapter.schema as Record<string, any>).filter(
  (v) => v && typeof v === 'object' && sym(v, 'drizzle:Name') && sym(v, 'drizzle:Columns'),
)
const targetNames = new Set(targets.map((t) => getTableConfig(t).name))
// Arrivo della localizzazione (versione inglese): i testi localizzati passano dalla tabella principale a una
// tabella "<nome>_locales". Prima del push si fotografano le tabelle interessate, dopo si ricopiano i testi
// come lingua italiana.
const firstLocalization = targetNames.has('pages_locales') && !tableNames.has('pages_locales')
const snapshots: string[] = []
// le fotografie stanno in un file a parte, collegato solo a questa connessione: drizzle-kit non le vede
const snapFile = `${dbUrl.replace(/^file:/, '')}.localizzazione.db`
if (firstLocalization) await db.execute(`ATTACH DATABASE '${snapFile.replace(/'/g, "''")}' AS snap`)
for (const t of targets) {
  const cfg = getTableConfig(t)
  if (!tableNames.has(cfg.name)) continue
  if (firstLocalization && targetNames.has(`${cfg.name}_locales`) && !tableNames.has(`${cfg.name}_locales`)) {
    await db.execute(`DROP TABLE IF EXISTS snap."${cfg.name}"`)
    await db.execute(`CREATE TABLE snap."${cfg.name}" AS SELECT * FROM main."${cfg.name}"`)
    snapshots.push(cfg.name)
  }
  const existing = new Set(await cols(cfg.name))
  for (const c of cfg.columns) {
    if (existing.has(c.name)) continue
    // le righe esistenti di elenchi e blocchi localizzati sono in italiano
    const def = c.name === '_locale' ? ` DEFAULT 'it'` : ''
    await db.execute(`ALTER TABLE "${cfg.name}" ADD COLUMN "${c.name}" ${c.getSQLType()}${def}`)
  }
}
if (snapshots.length) console.log(`[schema] localizzazione: fotografate ${snapshots.length} tabelle (${snapshots.join(', ')})`)
// drizzle-kit a volte completa i cambiamenti in due passaggi (prima le colonne, poi i vincoli):
// si ripete il confronto finché non resta niente da fare, al massimo tre volte
let blocked = false
for (let round = 1; round <= 3; round++) {
  const { hasDataLoss, warnings, statementsToExecute } = await pushSchema(adapter.schema, adapter.drizzle)
  // Con la localizzazione la perdita di dati è attesa (le colonne passano alle tabelle _locales, dalle
  // fotografie si ricopiano subito dopo); in ogni altro caso il push si ferma.
  if (hasDataLoss && !(firstLocalization && snapshots.length)) {
    console.error(`[schema] push NON applicato: comporterebbe perdita di dati. Serve una migrazione a mano.\n${warnings.join('\n')}`)
    blocked = true
    break
  }
  if (!statementsToExecute.length) {
    if (round === 1) console.log('[schema] nessuna modifica di struttura')
    break
  }
  if (warnings.length) console.log(`[schema] avvisi (nessuna perdita di dati):\n${warnings.join('\n')}`)
  // Le istruzioni di un passaggio si applicano tutte insieme in una transazione: se una fallisce,
  // il database resta com'era (niente tabelle a metà). I vincoli tra tabelle restano sospesi durante
  // le ricostruzioni, come prevede SQLite, e si verificano alla fine.
  const done = new Set<string>()
  const batch: string[] = []
  // indici che drizzle-kit ricrea con lo stesso nome su un'altra tabella (per esempio passando ai testi
  // localizzati) mentre il vecchio esiste ancora: si tolgono per primi
  const indexes = new Map(
    (await db.execute(`SELECT name, tbl_name FROM sqlite_master WHERE type = 'index'`)).rows.map((r) => [String(r.name), String(r.tbl_name)]),
  )
  for (const raw of statementsToExecute as string[]) {
    const ci = raw.trim().match(/^CREATE (?:UNIQUE )?INDEX `([^`]+)` ON `([^`]+)`/i)
    if (ci && indexes.has(ci[1]) && indexes.get(ci[1]) !== ci[2]) batch.push(`DROP INDEX IF EXISTS \`${ci[1]}\`;`)
  }
  for (const raw of statementsToExecute as string[]) {
    let stmt = raw.trim()
    if (/^PRAGMA foreign_keys/i.test(stmt)) continue
    stmt = stmt.replace(/^DROP INDEX `/i, 'DROP INDEX IF EXISTS `')
    if (/^CREATE (UNIQUE )?INDEX/i.test(stmt)) {
      if (done.has(stmt)) continue
      done.add(stmt)
    }
    // INSERT INTO `__new_x`(a, b, c) SELECT a, b, c FROM `x`; → solo le colonne che `x` ha davvero
    const m = stmt.match(/^INSERT INTO `(__new_[^`]+)`\((.+?)\) SELECT (.+?) FROM `([^`]+)`;?$/s)
    if (m) {
      const existing = new Set(await cols(m[4]))
      const keep = m[2].split(',').map((c) => c.trim()).filter((c) => existing.has(c.replace(/"/g, '')))
      stmt = `INSERT INTO \`${m[1]}\`(${keep.join(', ')}) SELECT ${keep.join(', ')} FROM \`${m[4]}\`;`
    }
    batch.push(stmt)
  }
  await db.execute('PRAGMA foreign_keys = OFF')
  await db.batch(batch, 'write')
  const fk = await db.execute('PRAGMA foreign_key_check')
  if (fk.rows.length) console.error(`[schema] attenzione: ${fk.rows.length} riferimenti tra tabelle non coerenti`)
  const applied = batch.length
  console.log(`[schema] passaggio ${round}: ${applied} istruzioni applicate`)
}
if (!blocked) {
  const rows = await db.execute(`SELECT id FROM payload_migrations WHERE batch = -1`).catch(() => ({ rows: [] as unknown[] }))
  if (!rows.rows.length) await db.execute(`INSERT INTO payload_migrations (name, batch) VALUES ('dev', -1)`).catch(() => {})

  if (firstLocalization && snapshots.length) {
    for (const t of snapshots) {
      const target = `${t}_locales`
      const tc = (await cols(target)).filter((c) => !['id', '_locale', '_parent_id'].includes(c))
      const sc = new Set((await db.execute(`PRAGMA snap.table_info("${t}")`)).rows.map((r) => String(r.name)))
      const both = tc.filter((c) => sc.has(c)).map((c) => `"${c}"`)
      if (!both.length) continue
      const r = await db.execute(
        `INSERT INTO main."${target}" (${both.join(', ')}, "_locale", "_parent_id") SELECT ${both.join(', ')}, 'it', "id" FROM snap."${t}"`,
      )
      const n = Number((await db.execute(`SELECT COUNT(*) AS n FROM snap."${t}"`)).rows[0].n)
      if (r.rowsAffected !== n) throw new Error(`[schema] localizzazione: ${t} copiati ${r.rowsAffected} su ${n}`)
    }
    await db.execute('DETACH DATABASE snap')
    const fs = await import('node:fs')
    fs.rmSync(snapFile, { force: true })
    console.log(`[schema] localizzazione: testi italiani ricopiati in ${snapshots.length} tabelle`)
  }

  // Correzioni dei dati una tantum, all'arrivo di bozze e ruoli. Le colonne nuove nascono con il valore
  // predefinito ("bozza" per gli articoli, vuoto per il ruolo): gli articoli esistenti vanno segnati come
  // pubblicati e gli account esistenti come amministratori, altrimenti sparirebbero dal sito o resterebbero
  // senza permessi.
  if (firstDrafts && (await cols('posts')).includes('_status')) {
    const a = await db.execute(`UPDATE posts SET _status = 'published'`)
    const b = await db.execute(`UPDATE _posts_v SET version__status = 'published'`)
    // con le bozze Payload segna la versione più recente di ogni articolo
    if ((await cols('_posts_v')).includes('latest')) {
      await db.execute(`UPDATE _posts_v SET latest = 0`)
      await db.execute(`UPDATE _posts_v SET latest = 1 WHERE id IN (SELECT MAX(id) FROM _posts_v GROUP BY parent_id)`)
    }
    console.log(`[schema] bozze attivate: ${a.rowsAffected} articoli e ${b.rowsAffected} versioni segnati come pubblicati`)
  }
  if (firstRoles && (await cols('users')).includes('role')) {
    const r = await db.execute(`UPDATE users SET role = 'admin' WHERE role IS NULL`)
    console.log(`[schema] ruoli attivati: ${r.rowsAffected} account esistenti impostati come amministratori`)
  }
}
db.close()
console.log('[schema] struttura del database allineata')
process.exit(0)
