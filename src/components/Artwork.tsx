/*
 * Geometrie di direzione artistica, disegnate in codice.
 * Sono segnaposto dichiarati: stessa palette, stessa grammatica, peso zero.
 * Quando arrivano le fotografie approvate prendono il loro posto senza toccare l'impaginazione.
 */

const BLU = '#173a63';
const BLU_MEDIO = '#245a8f';
const BLU_SCURO = '#0e2440';
const ARANCIO = '#ef7d00';

export function TileArtwork({ index }: { index: number }) {
  const variants = [
    <g key="a">
      <circle cx="120" cy="120" r="72" fill={BLU_MEDIO} />
      <circle cx="250" cy="120" r="72" fill="none" stroke={ARANCIO} strokeWidth="5" />
    </g>,
    <g key="b">
      <path d="M195 40 L300 84 L300 156 L195 200 L90 156 L90 84 Z" fill="none" stroke={ARANCIO} strokeWidth="5" />
      <path d="M195 82 L258 106 L258 152 L195 176 L132 152 L132 106 Z" fill={BLU_MEDIO} />
    </g>,
    <g key="c">
      <rect x="70" y="60" width="110" height="46" rx="8" fill={BLU_MEDIO} />
      <rect x="70" y="122" width="110" height="46" rx="8" fill={BLU_MEDIO} />
      <rect x="216" y="60" width="110" height="108" rx="8" fill={ARANCIO} />
    </g>,
    <g key="d">
      <rect x="80" y="70" width="230" height="20" rx="10" fill={BLU_MEDIO} />
      <rect x="80" y="110" width="160" height="20" rx="10" fill={BLU_MEDIO} />
      <rect x="80" y="150" width="200" height="20" rx="10" fill={ARANCIO} />
    </g>,
    <g key="e">
      <path d="M60 170 L195 108 L330 170 L195 232 Z" fill={BLU_MEDIO} />
      <path d="M60 126 L195 64 L330 126" fill="none" stroke={ARANCIO} strokeWidth="5" />
    </g>,
    <g key="f">
      <circle cx="195" cy="120" r="16" fill={ARANCIO} />
      <circle cx="100" cy="72" r="12" fill={BLU_MEDIO} />
      <circle cx="290" cy="72" r="12" fill={BLU_MEDIO} />
      <circle cx="100" cy="168" r="12" fill={BLU_MEDIO} />
      <circle cx="290" cy="168" r="12" fill={BLU_MEDIO} />
      <path d="M100 72 L195 120 L290 72 M100 168 L195 120 L290 168" fill="none" stroke="rgba(247,244,238,0.4)" strokeWidth="2" />
    </g>,
  ];
  const grounds = [BLU, BLU_SCURO, '#12314f', BLU_SCURO, BLU, '#12314f'];
  return (
    <svg viewBox="0 0 390 240" aria-hidden="true" style={{ background: grounds[index % grounds.length] }}>
      {variants[index % variants.length]}
    </svg>
  );
}

export function BandArtwork({ label }: { label: string }) {
  return (
    <div className="hero__band" role="img" aria-label={label}>
      <svg viewBox="0 0 1216 380" preserveAspectRatio="xMidYMid slice">
        <defs>
          <pattern id="band-dots" width="16" height="16" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.5" fill="rgba(247,244,238,0.18)" />
          </pattern>
        </defs>
        <rect x="0" y="0" width="1216" height="380" fill="url(#band-dots)" />
        <path d="M0 300 L1216 300" stroke="rgba(247,244,238,0.3)" strokeWidth="2" />
        <rect x="92" y="150" width="120" height="150" rx="8" fill={BLU_SCURO} />
        <rect x="236" y="110" width="120" height="190" rx="8" fill={BLU_MEDIO} />
        <rect x="380" y="176" width="120" height="124" rx="8" fill={BLU_SCURO} />
        <rect x="524" y="88" width="120" height="212" rx="8" fill="#12314f" />
        <rect x="668" y="140" width="120" height="160" rx="8" fill={BLU_MEDIO} />
        <rect x="812" y="186" width="120" height="114" rx="8" fill={BLU_SCURO} />
        <rect x="956" y="122" width="120" height="178" rx="8" fill="#12314f" />
        <path d="M0 62 C 300 140, 900 -20, 1216 72" fill="none" stroke={ARANCIO} strokeWidth="5" />
        <circle cx="584" cy="52" r="12" fill={ARANCIO} />
      </svg>
      <span className="placeholder-tag" aria-hidden="true">
        Immagine non definitiva
      </span>
    </div>
  );
}
