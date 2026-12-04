import { draftMode, headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'

import config from '@payload-config'

/**
 * Anteprima delle bozze, aperta dal pulsante "Anteprima" dell'admin.
 *   /anteprima?path=/titolo-articolo/   accende la modalità bozza e apre l'articolo
 *   /anteprima?esci=1                    la spegne
 * Solo per chi ha fatto l'accesso all'admin: senza accesso la bozza non si vede.
 */
export const dynamic = 'force-dynamic'

export async function GET(req: Request) {
  const url = new URL(req.url)
  const dm = await draftMode()
  if (url.searchParams.get('esci') === '1') {
    dm.disable()
    redirect('/')
  }
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: await headers() })
  if (!user) return new Response('Accesso richiesto\n', { status: 401 })
  const path = url.searchParams.get('path') || '/'
  // solo percorsi interni del sito
  if (!path.startsWith('/') || path.startsWith('//')) return new Response('Percorso non valido\n', { status: 400 })
  dm.enable()
  redirect(path)
}
