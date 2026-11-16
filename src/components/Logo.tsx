import Link from 'next/link';

/*
 * Il marchio è servito come SVG statico, generato dai file Illustrator originali.
 * Due file soltanto: positivo per le superfici chiare, negativo per quelle profonde.
 * Il payoff "Secure Innovation" è ricomposto nel carattere istituzionale e
 * giustificato alla larghezza esatta del wordmark.
 */

export function LogoLink({ negative = false, size = 44 }: { negative?: boolean; size?: number }) {
  return (
    <Link href="/" className="logo-link" aria-label="Teleconsys, Secure Innovation. Vai alla home">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={negative ? '/brand/teleconsys-lockup-negativo.svg' : '/brand/teleconsys-lockup.svg'}
        alt=""
        width={size * 2.766}
        height={size}
        style={{ height: size, width: 'auto' }}
      />
    </Link>
  );
}
