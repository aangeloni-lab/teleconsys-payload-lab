import type { Metadata } from 'next'

import { PathPage, pathMetadata } from '@/components/routes/PathPage'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ slug: string[] }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return pathMetadata((await params).slug, 'en')
}

export default async function CatchAllEn({ params }: Props) {
  return <PathPage slug={(await params).slug} locale="en" />
}
