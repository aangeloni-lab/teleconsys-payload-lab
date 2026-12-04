'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type FocusEvent } from 'react';
import { contactsHref, primaryNav as navIt, type NavSection } from '@/lib/nav';
import { localeFromPath, localizeHref, stripLocale, t } from '@/lib/i18n';
import { LanguageSwitch } from '@/components/i18n/LanguageSwitch';

/*
 * Desktop: disclosure pattern (button + aria-expanded + panel), not ARIA menu roles.
 * Mobile: native <dialog> opened with showModal(): focus containment and Escape come from the platform.
 */

function pathOf(href: string) {
  return href.split(/[?#]/)[0] || '/';
}

function sectionIsActive(section: NavSection, pathname: string) {
  return section.groups.some((g) =>
    g.links.some((l) => {
      const p = stripLocale(pathOf(l.href));
      return p !== '/' && (pathname === p || pathname.startsWith(`${p}/`));
    }),
  );
}

export function SiteNav({ it = '/', en = '/en/' }: { it?: string; en?: string | null }) {
  const fullPath = usePathname();
  const locale = localeFromPath(fullPath);
  // percorso senza /en, per evidenziare la voce attiva; menu con etichette e indirizzi nella lingua della pagina
  const pathname = stripLocale(fullPath);
  const primaryNav: NavSection[] = navIt.map((s) => ({
    ...s,
    label: t(s.label, locale),
    overview: { label: t(s.overview.label, locale), href: localizeHref(s.overview.href, locale) },
    groups: s.groups.map((g) => ({ ...g, label: t(g.label, locale), links: g.links.map((l) => ({ label: t(l.label, locale), href: localizeHref(l.href, locale) })) })),
  }));
  const linkPath = (href: string) => stripLocale(pathOf(href));
  const [openId, setOpenId] = useState<string | null>(null);
  const [mobileSection, setMobileSection] = useState<string | null>(null);
  const desktopRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setOpenId(null);
    if (dialogRef.current?.open) dialogRef.current.close();
  }, [pathname]);

  useEffect(() => {
    if (!openId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      const trigger = document.getElementById(`nav-trigger-${openId}`);
      setOpenId(null);
      trigger?.focus();
    };
    const onPointer = (e: PointerEvent) => {
      if (desktopRef.current && !desktopRef.current.contains(e.target as Node)) setOpenId(null);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, [openId]);

  const onDesktopBlur = (e: FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpenId(null);
  };

  const closeMobile = () => dialogRef.current?.close();

  return (
    <>
      <div className="nav-desktop" ref={desktopRef} onBlur={onDesktopBlur}>
        <nav aria-label={t('Principale', locale)}>
          <ul className="nav-desktop__list">
            {primaryNav.map((section) => {
              const open = openId === section.id;
              return (
                <li key={section.id}>
                  <button
                    id={`nav-trigger-${section.id}`}
                    type="button"
                    className={`nav-trigger ${sectionIsActive(section, pathname) ? 'is-active' : ''}`}
                    aria-expanded={open}
                    aria-controls={`mega-${section.id}`}
                    onClick={() => setOpenId(open ? null : section.id)}
                  >
                    {section.label}
                    <span className="chevron" aria-hidden="true" />
                  </button>
                  <div id={`mega-${section.id}`} className="mega" hidden={!open}>
                    <div className="container mega__inner">
                      <div className="mega__overview">
                        {/* Il collegamento grande a sinistra si mostra solo se porta a una pagina che non è già nell'elenco
                            (es. "Tutte le aree"); altrimenti a sinistra resta solo il nome della sezione (audit 1.3 e 1.4) */}
                        {section.groups.some((g) => g.links.some((l) => l.href === section.overview.href)) ? (
                          <p className="mega__overview-link">{section.label}</p>
                        ) : (
                          <>
                            {section.overview.label !== section.label && <p className="mega__section">{section.label}</p>}
                            <Link href={section.overview.href} className="mega__overview-link">
                              {section.overview.label}
                            </Link>
                          </>
                        )}
                      </div>
                      <div className="mega__groups">
                        {section.groups.map((g) => (
                          <div key={g.label} className={`mega__group ${g.links.length > 6 ? 'mega__group--wide' : ''}`}>
                            {/* con un solo gruppo l'etichetta non aggiunge nulla (audit 1.3, punto 7) */}
                            {section.groups.length > 1 && <h2 className="mega__group-label">{g.label}</h2>}
                            <ul aria-label={g.label}>
                              {g.links.map((l) => (
                                <li key={l.href}>
                                  <Link href={l.href} aria-current={pathname === linkPath(l.href) && !l.href.includes('?') ? 'page' : undefined}>
                                    {l.label}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      <div className="header-actions">
        <LanguageSwitch locale={locale} it={it} en={en} />
        <Link href={contactsHref} className="btn btn--primary btn--header">
          {t('Contatti', locale)}
        </Link>
        <button
          ref={toggleRef}
          type="button"
          className="nav-toggle"
          aria-haspopup="dialog"
          onClick={() => dialogRef.current?.showModal()}
        >
          <span className="nav-toggle__bars" aria-hidden="true" />
          Menu
        </button>
      </div>

      <dialog
        ref={dialogRef}
        className="mobile-nav surface-deep"
        aria-labelledby="mobile-nav-title"
        onClose={() => toggleRef.current?.focus()}
      >
        <div className="mobile-nav__top">
          <p id="mobile-nav-title" className="mobile-nav__title">
            Menu
          </p>
          <button type="button" className="mobile-nav__close" onClick={closeMobile}>
            {t('Chiudi', locale)}
          </button>
        </div>
        <nav aria-label={t('Principale', locale)} className="mobile-nav__body">
          <ul className="mobile-nav__sections">
            {primaryNav.map((section) => {
              const open = mobileSection === section.id;
              return (
                <li key={section.id} className="mobile-nav__section">
                  <button
                    type="button"
                    className="mobile-nav__trigger"
                    aria-expanded={open}
                    aria-controls={`m-${section.id}`}
                    onClick={() => setMobileSection(open ? null : section.id)}
                  >
                    {section.label}
                    <span className="chevron" aria-hidden="true" />
                  </button>
                  <div id={`m-${section.id}`} className="mobile-nav__panel" hidden={!open}>
                    <Link href={section.overview.href} className="mobile-nav__overview" onClick={closeMobile}>
                      {section.overview.label}
                    </Link>
                    {section.groups.map((g) =>
                      g.collapsibleOnMobile ? (
                        <details key={g.label} className="mobile-nav__details">
                          <summary>{g.label}</summary>
                          <ul>
                            {g.links.map((l) => (
                              <li key={l.href}>
                                <Link href={l.href} onClick={closeMobile}>
                                  {l.label}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </details>
                      ) : (
                        <div key={g.label} className="mobile-nav__group">
                          {section.groups.length > 1 && <p className="mobile-nav__group-label">{g.label}</p>}
                          <ul aria-label={g.label}>
                            {g.links
                              .filter((l) => l.href !== section.overview.href)
                              .map((l) => (
                                <li key={l.href}>
                                  <Link href={l.href} onClick={closeMobile}>
                                    {l.label}
                                  </Link>
                                </li>
                              ))}
                          </ul>
                        </div>
                      ),
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="mobile-nav__footer">
          <Link href={contactsHref} className="btn btn--primary btn--block" onClick={closeMobile}>
            Richiedi una consulenza
          </Link>
        </div>
      </dialog>
    </>
  );
}
