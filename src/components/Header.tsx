import { LogoLink } from './Logo';
import { SiteNav } from './SiteNav';
import { TopBar } from './TopBar';
import type { Locale } from '@/lib/i18n';

export function Header({ locale = 'it', italianOnly = [] }: { locale?: Locale; italianOnly?: string[] }) {
  // la barra dei social scorre via con la pagina; resta fissa solo la testata con il menu
  return (
    <>
    <TopBar locale={locale} italianOnly={italianOnly} />
    <header className="site-header">
      <div className="container site-header__bar">
        <LogoLink size={48} />
        <SiteNav />
      </div>
    </header>
    </>
  );
}
