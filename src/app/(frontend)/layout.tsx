import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { SiteShell } from '@/components/SiteShell'

export const metadata: Metadata = {
  title: { default: 'Teleconsys | Secure Innovation', template: '%s | Teleconsys' },
  description: 'Combiniamo innovazione e affidabilità per creare valore in ogni progetto.',
  robots: { index: false, follow: false },
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return <SiteShell locale="it">{children}</SiteShell>
}
