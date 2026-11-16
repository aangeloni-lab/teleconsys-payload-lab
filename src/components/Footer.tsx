import Link from 'next/link';
import { LogoLink } from './Logo';
import { contactHref, primaryNav } from '@/lib/nav';

export function Footer() {
  return (
    <footer className="site-footer surface-deep">
      <div className="container">
        <div className="site-footer__top">
          <div className="site-footer__brand">
            <LogoLink negative size={52} />
            <p>Combiniamo innovazione e affidabilità per creare valore in ogni progetto.</p>
            <div className="actions">
              <Link href={contactHref} className="btn btn--primary">
                Richiedi una consulenza
              </Link>
              <Link href="/newsletter/" className="btn btn--secondary">
                Newsletter
              </Link>
            </div>
          </div>
          <nav className="site-footer__nav" aria-label="Mappa del sito">
            {primaryNav.map((s) => (
              <div key={s.id} className="site-footer__col">
                <h2 className="site-footer__heading">{s.label}</h2>
                <ul>
                  {s.groups
                    .filter((g) => !g.collapsibleOnMobile)
                    .flatMap((g) => g.links)
                    .map((l) => (
                      <li key={l.href}>
                        <Link href={l.href}>{l.label}</Link>
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <nav className="site-footer__legal" aria-label="Governance e note legali">
          <ul>
            <li><Link href="/certifications/">Certifications</Link></li>
            <li><Link href="/code-of-ethics/">Code of Ethics</Link></li>
            <li><Link href="/organizational-model/">Organizational Model</Link></li>
            <li><Link href="/whistleblowing/">Whistleblowing</Link></li>
            <li><Link href="/accessibility/">Accessibility</Link></li>
            <li><Link href="/privacy-and-policy/">Privacy</Link></li>
            <li><Link href="/policy-cybersecurity/">Policy Cybersecurity</Link></li>
          </ul>
        </nav>
        <div className="site-footer__bottom">
          <p>© {new Date().getFullYear()} Teleconsys S.p.A. Tutti i diritti riservati.</p>
          <p>Laboratorio di migrazione: contenuti reali da WordPress, livrea Strati, nessun tracciamento.</p>
        </div>
      </div>
    </footer>
  );
}
