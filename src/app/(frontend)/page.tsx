import { RenderBlocks } from '@/components/blocks/RenderBlocks'
import { allHomeAssetPaths, homeAssetPaths, homeLayout } from '@/lib/home'
import { payloadClient } from '@/lib/payload'
import { mediaInfo, toEntry } from '@/lib/strati-data'

export const dynamic = 'force-dynamic'

export default async function Home() {
  const payload = await payloadClient()
  const latest = await payload.find({ collection: 'posts', sort: '-publishedAt', limit: 4, depth: 1 })
  const files = await payload.find({ collection: 'media', where: { wpPath: { in: allHomeAssetPaths } }, limit: 20, depth: 0 })
  const pick = (p: string) => mediaInfo(files.docs.find((d) => d.wpPath === p)) ?? undefined
  const list = (ps: string[]) => ps.map(pick).filter((m): m is NonNullable<typeof m> => !!m)
  const assets = {
    heroVideo: pick(homeAssetPaths.heroVideo),
    wave: pick(homeAssetPaths.wave),
    metalab: list(homeAssetPaths.metalab),
    areas: list(homeAssetPaths.areas),
    people: list(homeAssetPaths.people),
  }
  return <RenderBlocks blocks={homeLayout(latest.docs.map(toEntry), assets)} />
}
