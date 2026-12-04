import Link from 'next/link'
import { socialLinks } from '@/lib/nav'
import { localizeHref, t, type Locale } from '@/lib/i18n'
import { LanguageSwitch } from '@/components/i18n/LanguageSwitch'

/* Icone essenziali disegnate a tratto pieno, 20x20, colore dal testo (currentColor). */
const icons: Record<string, React.ReactNode> = {
  linkedin: <path d="M4.5 3A1.5 1.5 0 1 1 4.5 6a1.5 1.5 0 0 1 0-3ZM3.2 7.5h2.6V17H3.2V7.5Zm4.3 0H10v1.3c.4-.8 1.4-1.5 2.9-1.5 2.7 0 3.4 1.7 3.4 4.1V17h-2.6v-5c0-1.2-.2-2.3-1.6-2.3-1.5 0-1.8 1.1-1.8 2.2V17H7.5V7.5Z" />,
  instagram: <path d="M10 3.2c-1.9 0-2.1 0-2.9.1-2.6.1-3.8 1.3-3.9 3.9-.1.8-.1 1-.1 2.9s0 2.1.1 2.9c.1 2.6 1.3 3.8 3.9 3.9.8 0 1 .1 2.9.1s2.1 0 2.9-.1c2.6-.1 3.8-1.3 3.9-3.9 0-.8.1-1 .1-2.9s0-2.1-.1-2.9c-.1-2.6-1.3-3.8-3.9-3.9-.8-.1-1-.1-2.9-.1Zm0-1.5c1.9 0 2.2 0 2.9.1 3.5.2 5.1 1.8 5.3 5.3.1.7.1 1 .1 2.9s0 2.2-.1 2.9c-.2 3.5-1.8 5.1-5.3 5.3-.7.1-1 .1-2.9.1s-2.2 0-2.9-.1C3.6 18 2 16.4 1.8 12.9c-.1-.7-.1-1-.1-2.9s0-2.2.1-2.9C2 3.6 3.6 2 7.1 1.8c.7-.1 1-.1 2.9-.1Zm0 4.1a4.2 4.2 0 1 1 0 8.4 4.2 4.2 0 0 1 0-8.4Zm0 6.9a2.7 2.7 0 1 0 0-5.4 2.7 2.7 0 0 0 0 5.4Zm4.4-8a1 1 0 1 1 0 2 1 1 0 0 1 0-2Z" />,
  facebook: <path d="M11.2 18v-7.3h2.4l.4-2.9h-2.8V6c0-.8.2-1.4 1.4-1.4H14V2.1c-.3 0-1.1-.1-2.1-.1-2.1 0-3.6 1.3-3.6 3.7v2.1H6v2.9h2.4V18h2.8Z" />,
  x: <path d="M14.6 2.5h2.5l-5.5 6.3L18 17.5h-5l-3.9-5.1-4.5 5.1H2.1L8 10.8 1.8 2.5h5.1l3.5 4.7 4.2-4.7Zm-.9 13.5h1.4L6.2 3.9H4.7l9 12.1Z" />,
  youtube: <path d="M18.6 6.2a2.2 2.2 0 0 0-1.6-1.6C15.6 4.2 10 4.2 10 4.2s-5.6 0-7 .4a2.2 2.2 0 0 0-1.6 1.6C1 7.6 1 10 1 10s0 2.4.4 3.8a2.2 2.2 0 0 0 1.6 1.6c1.4.4 7 .4 7 .4s5.6 0 7-.4a2.2 2.2 0 0 0 1.6-1.6c.4-1.4.4-3.8.4-3.8s0-2.4-.4-3.8ZM8.2 12.6V7.4l4.7 2.6-4.7 2.6Z" />,
}

export function TopBar({ locale = 'it', it = '/', en = '/en/' }: { locale?: Locale; it?: string; en?: string | null }) {
  return (
    <div className="topbar">
      <div className="container topbar__inner">
        <div className="topbar__left">
          <Link href={localizeHref('/newsletter/#modulo', locale)} className="topbar__link"><span className="topbar__long">{t('Iscriviti alla', locale)} </span>{t('newsletter', locale)}</Link>
        </div>
        <div className="topbar__right">
        <LanguageSwitch locale={locale} it={it} en={en} />
        <ul className="topbar__social" aria-label={t('Teleconsys sui social', locale)}>
          {socialLinks.map((s) => (
            <li key={s.icon}>
              <a href={s.href} target="_blank" rel="noopener" aria-label={`${s.label} ${t('(si apre in una nuova scheda)', locale)}`} className="topbar__icon">
                <svg viewBox="0 0 20 20" width="18" height="18" fill="currentColor" aria-hidden="true">{icons[s.icon]}</svg>
              </a>
            </li>
          ))}
        </ul>
        </div>
      </div>
    </div>
  )
}
