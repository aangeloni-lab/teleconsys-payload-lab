/* eslint-disable @next/next/no-img-element */
// Logo ufficiale nella pagina di accesso dell'admin: positivo sul tema chiaro, negativo sul tema scuro.
export default function AdminLogo() {
  return (
    <span className="tcs-admin-logo">
      <img className="tcs-admin-logo__light" src="/brand/teleconsys-lockup.svg" alt="Teleconsys Secure Innovation" width={264} height={80} />
      <img className="tcs-admin-logo__dark" src="/brand/teleconsys-lockup-negativo.svg" alt="Teleconsys Secure Innovation" width={264} height={80} />
    </span>
  )
}
