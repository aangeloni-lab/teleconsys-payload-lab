import { LogoLink } from './Logo';
import { SiteNav } from './SiteNav';

export function Header() {
  return (
    <header className="site-header">
      <div className="container site-header__bar">
        <LogoLink size={40} />
        <SiteNav />
      </div>
    </header>
  );
}
