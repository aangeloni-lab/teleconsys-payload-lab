'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

/*
 * Il marchio è l'SVG ricavato senza modifiche dal file ufficiale Logo_TCS_SecureInnovation_1.pdf
 * (Illustrator, payoff in Montserrat SemiBold convertito in tracciati), con i colori ufficiali
 * #1E3F68 e #F46928. Positivo per le superfici chiare; negativo tutto bianco (file ufficiale Logo_TCS_SecureInnovation_white.pdf) per quelle scure.
 * Il marchio non va ricomposto né modificato.
 */

export function LogoLink({ negative = false, size = 44 }: { negative?: boolean; size?: number }) {
  const pathname = usePathname();
  // Il logo porta sempre all'inizio della home. Senza questo, se si è già in home Next.js
  // scorre al primo blocco "fuori schermo" e la pagina si apre dopo il banner.
  const toTop = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; // nuova scheda: comportamento normale
    if (pathname === '/') e.preventDefault();
    window.scrollTo({ top: 0 });
  };
  return (
    <Link href="/" className="logo-link" aria-label="Teleconsys, Secure Innovation. Vai alla home" onClick={toTop}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={negative ? '/brand/teleconsys-lockup-negativo.svg' : '/brand/teleconsys-lockup.svg'}
        alt=""
        width={Math.round(size * 3.306)}
        height={size}
        style={{ height: size, width: 'auto' }}
      />
    </Link>
  );
}
