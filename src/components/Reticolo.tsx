/**
 * Il reticolo arancione delle testate di NOW e INSIDE, ridisegnato in vettoriale
 * (public/brand/teleconsys-reticolo.svg). Sta dentro la hero, in alto a sinistra,
 * specchiato in orizzontale: la parte più larga va a sinistra e "pende" dal bordo
 * superiore del banner, dietro il testo. Decorativo: nascosto ai lettori di schermo
 * e sotto i 768 px.
 */
export function Reticolo() {
  return (
    <div className="reticolo" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="reticolo__img" src="/brand/teleconsys-reticolo.svg" alt="" width={973} height={268} />
    </div>
  )
}
