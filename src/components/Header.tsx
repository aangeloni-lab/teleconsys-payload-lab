import { LogoLink } from './Logo';
import { SiteNav } from './SiteNav';
import { TopBar } from './TopBar';
import type { Locale } from '@/lib/i18n';

export function Header({ locale = 'it', it = '/', en = '/en/' }: { locale?: Locale; it?: string; en?: string | null }) {
  // la barra dei social scorre via con la pagina; resta fissa solo la testata con il menu
  return (
    <>
    <TopBar locale={locale} it={it} en={en} />
    <header className="site-header">
      <div className="container site-header__bar">
        <LogoLink size={48} />
        <SiteNav it={it} en={en} />
      </div>
    </header>
    </>
  );
}
