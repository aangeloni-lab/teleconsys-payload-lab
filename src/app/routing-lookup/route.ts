import { payloadClient } from '@/lib/payload'

export const dynamic = 'force-dynamic'

// Tabella di instradamento letta dal proxy: redirect 301, URL eliminati (410)
// e vecchi percorsi /wp-content/uploads/ dei file migrati.
export async function GET() {
  const payload = await payloadClient()
  const [redirects, gone, media] = await Promise.all([
    payload.find({ collection: 'redirects', limit: 0, pagination: false, depth: 1 }),
    payload.find({ collection: 'gone', limit: 0, pagination: false, depth: 0 }),
    payload.find({ collection: 'media', limit: 0, pagination: false, depth: 0, where: { wpPath: { exists: true } } }),
  ])
  const r: Record<string, string> = {}
  for (const d of redirects.docs as any[]) {
    let to: string | undefined = d.to?.url
    if (d.to?.type === 'reference' && d.to.reference?.value) {
      const v = d.to.reference.value
      to = d.to.reference.relationTo === 'pages' ? v.path : `/${v.slug}/`
    }
    if (d.from && to) r[d.from] = to
  }
  const m: Record<string, string> = {}
  for (const d of media.docs as any[]) if (d.wpPath && d.filename) m[d.wpPath] = `/api/media/file/${encodeURIComponent(d.filename)}`
  return Response.json({ redirects: r, gone: (gone.docs as any[]).map((g) => g.path), media: m })
}
