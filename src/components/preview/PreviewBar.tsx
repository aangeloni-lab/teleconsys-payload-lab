'use client'

import { RefreshRouteOnSave } from '@payloadcms/live-preview-react'
import { useRouter } from 'next/navigation'

/**
 * Visibile solo in anteprima (modalità bozza): ricarica la pagina quando la bozza viene salvata
 * nell'anteprima affiancata dell'admin, e mostra una barra per uscire dall'anteprima.
 */
export function PreviewBar() {
  const router = useRouter()
  const serverURL = typeof window !== 'undefined' ? window.location.origin : ''
  return (
    <>
      <RefreshRouteOnSave refresh={() => router.refresh()} serverURL={serverURL} />
      <div className="preview-bar" role="status">
        Anteprima: stai vedendo l’ultima bozza salvata. <a href="/anteprima?esci=1">Esci dall’anteprima</a>
      </div>
    </>
  )
}
