import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { SiteShell } from '@/components/SiteShell'

/** Layout radice della versione inglese (/en/...): vedi SiteShell. */
export const metadata: Metadata = {
  title: { default: 'Teleconsys | Secure Innovation', template: '%s | Teleconsys' },
  description: 'We combine innovation and reliability to create value in every project.',
  robots: { index: false, follow: false },
}

export default function RootLayoutEn({ children }: { children: ReactNode }) {
  return <SiteShell locale="en">{children}</SiteShell>
}
