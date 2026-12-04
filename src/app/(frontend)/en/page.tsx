import type { Metadata } from 'next'

import { HomePage } from '@/components/routes/HomePage'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Teleconsys | Secure Innovation',
  description: 'We combine innovation and reliability to create value in every project.',
  alternates: { languages: { it: '/', en: '/en/', 'x-default': '/' } },
}

export default function HomeEn() {
  return <HomePage locale="en" />
}
