import { LogoLink } from './Logo';
import { SiteNav } from './SiteNav';
import { TopBar } from './TopBar';

export function Header() {
  // la barra dei social scorre via con la pagina; resta fissa solo la testata con il menu
  return (
    <>
    <TopBar />
    <header className="site-header">
      <div className="container site-header__bar">
        <LogoLink size={48} />
        <SiteNav />
      </div>
    </header>
    </>
  );
}
