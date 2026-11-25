import Link from 'next/link';

/*
 * Il marchio è l'SVG ricavato senza modifiche dal file ufficiale Logo_TCS_SecureInnovation_1.pdf
 * (Illustrator, payoff in Montserrat SemiBold convertito in tracciati), con i colori ufficiali
 * #1E3F68 e #F46928. Positivo per le superfici chiare; negativo tutto bianco (file ufficiale Logo_TCS_SecureInnovation_white.pdf) per quelle scure.
 * Il marchio non va ricomposto né modificato.
 */

export function LogoLink({ negative = false, size = 44 }: { negative?: boolean; size?: number }) {
  return (
    <Link href="/" className="logo-link" aria-label="Teleconsys, Secure Innovation. Vai alla home">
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
