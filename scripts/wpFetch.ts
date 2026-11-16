/**
 * Lettura dal sito WordPress con verifica TLS completa.
 *
 * Il server di www.teleconsys.it invia solo il proprio certificato, senza l'intermedio
 * Sectigo: i browser lo recuperano da soli, Node no. Qui facciamo lo stesso dei browser:
 * scarichiamo l'intermedio dall'indirizzo pubblicato nel certificato (AIA) e lo aggiungiamo
 * alle autorità fidate. La verifica resta attiva: non si disattiva nulla.
 */
import crypto from 'crypto'
import http from 'http'
import https from 'https'
import tls from 'tls'

const AIA_URL =
  process.env.WP_INTERMEDIATE_URL || 'http://crt.sectigo.com/SectigoPublicServerAuthenticationCADVR36.crt'

let agent: https.Agent | undefined

function getRaw(url: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    http
      .get(url, (res) => {
        const chunks: Buffer[] = []
        res.on('data', (c) => chunks.push(c))
        res.on('end', () => resolve(Buffer.concat(chunks)))
      })
      .on('error', reject)
  })
}

async function fixChain() {
  const der = await getRaw(AIA_URL)
  const pem = new crypto.X509Certificate(der).toString()
  agent = new https.Agent({ ca: [...tls.rootCertificates, pem], keepAlive: true })
  console.log('· Catena TLS di teleconsys.it incompleta: certificato intermedio recuperato da', AIA_URL)
}

type Res = { status: number; headers: http.IncomingHttpHeaders; body: Buffer; json: () => Promise<any> }

function request(url: string, redirects = 5): Promise<Res> {
  return new Promise((resolve, reject) => {
    const client = url.startsWith('http://') ? http : https // http solo per i collaudi locali
    const req = (client as typeof https).get(url, { agent: url.startsWith('http://') ? undefined : agent, headers: { 'user-agent': 'teleconsys-payload-migration' } }, (res) => {
      if (res.statusCode && res.statusCode >= 300 && res.statusCode < 400 && res.headers.location && redirects > 0) {
        res.resume()
        return resolve(request(new URL(res.headers.location, url).toString(), redirects - 1))
      }
      const chunks: Buffer[] = []
      res.on('data', (c) => chunks.push(c))
      res.on('end', () => {
        const body = Buffer.concat(chunks)
        resolve({ status: res.statusCode || 0, headers: res.headers, body, json: async () => JSON.parse(body.toString('utf8')) })
      })
    })
    req.on('error', reject)
    req.setTimeout(30_000, () => req.destroy(new Error('timeout')))
  })
}

async function withChainFix(url: string) {
  try {
    return await request(url)
  } catch (e: any) {
    if (!agent && ['UNABLE_TO_VERIFY_LEAF_SIGNATURE', 'UNABLE_TO_GET_ISSUER_CERT_LOCALLY'].includes(e.code)) {
      await fixChain()
      return request(url)
    }
    throw e
  }
}

export async function wpFetch(url: string) {
  return withChainFix(url)
}

export async function wpFetchBinary(url: string) {
  const res = await withChainFix(url)
  if (res.status !== 200) throw new Error(`HTTP ${res.status}`)
  return { buffer: res.body, mimetype: String(res.headers['content-type'] || 'application/octet-stream').split(';')[0] }
}
