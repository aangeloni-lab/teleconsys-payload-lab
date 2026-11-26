/**
 * Il reticolo arancione delle testate di NOW e INSIDE, ridisegnato in vettoriale
 * (public/brand/teleconsys-reticolo.svg). Come nelle newsletter "pende" dal bordo
 * inferiore della fascia di apertura, sul lato destro. Va messo subito dopo la hero:
 * la hero ha overflow: hidden, quindi il reticolo vive in un ancoraggio alto zero.
 * Puramente decorativo: nascosto ai lettori di schermo e sotto i 768 px.
 */
export function Reticolo() {
  return (
    <div className="reticolo" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="reticolo__img" src="/brand/teleconsys-reticolo.svg" alt="" width={973} height={268} />
    </div>
  )
}
