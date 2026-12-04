import Link from 'next/link';
import { LogoLink } from './Logo';
import { legalLinks, offices, primaryNav, company } from '@/lib/nav';
import { localizeHref, t, type Locale } from '@/lib/i18n';

export function Footer({ locale = 'it' }: { locale?: Locale }) {
  const tr = (s: string) => t(s, locale)
  const lh = (h: string) => localizeHref(h, locale)
  return (
    <footer className="site-footer surface-deep">
      <div className="container">
        <div className="site-footer__top">
          <div className="site-footer__brand">
            <LogoLink negative size={52} />
            <p>{tr('Teleconsys S.p.A. Secure Innovation per la trasformazione digitale di imprese e istituzioni.')}</p>
          </div>
          <nav className="site-footer__nav" aria-label={tr('Mappa del sito')}>
            {primaryNav.map((s) => (
              <div key={s.id} className="site-footer__col">
                <h2 className="site-footer__heading">{tr(s.label)}</h2>
                <ul>
                  {s.groups
                    .filter((g) => !g.collapsibleOnMobile)
                    .flatMap((g) => g.links)
                    .map((l) => (
                      <li key={l.href}>
                        <Link href={lh(l.href)}>{tr(l.label)}</Link>
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <section id="contatti" className="site-footer__contacts-panel" aria-labelledby="contatti-title">
          <h2 id="contatti-title" className="site-footer__contacts-title">{tr('Contatti')}</h2>
          <div className="site-footer__contacts">
          {offices.map((o) => (
            <address key={o.label} className="site-footer__office">
              <span className="site-footer__heading">{tr(o.label)}</span>
              {o.lines.map((l) => (
                <span key={l}>{l}</span>
              ))}
            </address>
          ))}
          <address className="site-footer__office">
            <span className="site-footer__heading">{tr('Recapiti')}</span>
            <span>
              Email <a href={`mailto:${company.email}`}>{company.email}</a>
            </span>
            <span>
              PEC <a href={`mailto:${company.pec}`}>{company.pec}</a>
            </span>
            <span>
              Tel. <a href={`tel:${company.phone.replace(/\s/g, '')}`}>{company.phone}</a>
            </span>
            <span>Fax {company.fax}</span>
          </address>
          </div>
        </section>
        <nav className="site-footer__legal" aria-label={tr('Governance e note legali')}>
          <ul>
            {legalLinks.map((l) => (
              <li key={l.href}>
                <Link href={lh(l.href)}>{tr(l.label)}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="site-footer__bottom">
          <p>
            © {new Date().getFullYear()} Teleconsys S.p.A. · {tr('C.F. e P.IVA')} {company.vat}
          </p>
        </div>
      </div>
    </footer>
  );
}
