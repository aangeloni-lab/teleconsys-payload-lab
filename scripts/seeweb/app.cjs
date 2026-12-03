/*
 * File di avvio per Plesk (Node.js gestito da Passenger) sull'hosting Seeweb.
 * Passenger carica questo file; il server di Next del pacchetto standalone è un modulo ES,
 * quindi lo si importa invece di avviarlo direttamente.
 * Le variabili (PAYLOAD_SECRET, DATABASE_URL, MEDIA_DIR, BACKUP_DIR, SITE_PRIVATE) si impostano
 * nella pagina Node.js del sottodominio in Plesk, mai in questo file.
 */
import('./server.js').catch((err) => {
  console.error('[avvio] impossibile caricare server.js:', err)
  process.exit(1)
})
