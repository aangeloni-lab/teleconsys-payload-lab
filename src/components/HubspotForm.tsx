'use client'

import { usePathname } from 'next/navigation'
import { localeFromPath } from '@/lib/i18n'

import { useEffect, useId, useState } from 'react'

/*
 * Form HubSpot incorporato nella pagina (portale 6093314, data center na1).
 * Il form vive in HubSpot: campi, consensi, CAPTCHA e notifiche si cambiano lì.
 * Qui si aggiunge solo il controllo sui file, che HubSpot non offre:
 * formati PDF, DOC, DOCX e dimensione massima 5 MB.
 */

const PORTAL_ID = '6093314'
const SCRIPT_SRC = 'https://js.hsforms.net/forms/embed/v2.js'
const MAX_BYTES = 5 * 1024 * 1024
const ALLOWED = ['.pdf', '.doc', '.docx']

type Hbspt = { forms: { create: (opts: Record<string, unknown>) => void } }
declare global {
  interface Window {
    hbspt?: Hbspt
  }
}

let loading: Promise<void> | null = null
function loadScript() {
  if (window.hbspt) return Promise.resolve()
  if (!loading) {
    loading = new Promise<void>((resolve, reject) => {
      const s = document.createElement('script')
      s.src = SCRIPT_SRC
      s.async = true
      s.onload = () => resolve()
      s.onerror = () => {
        loading = null
        reject(new Error('script HubSpot non caricato'))
      }
      document.head.appendChild(s)
    })
  }
  return loading
}

function guardFiles(root: HTMLElement | Document) {
  // nodeType 9 = documento; instanceof non funziona tra pagina e iframe (contesti diversi)
  const doc = root.nodeType === 9 ? (root as Document) : (root as HTMLElement).ownerDocument
  root.querySelectorAll<HTMLInputElement>('input[type="file"]').forEach((input) => {
    if (input.dataset.guarded) return
    input.accept = ALLOWED.join(',')
    const note = doc.createElement('p')
    note.className = 'hsform__filenote'
    note.textContent = 'Formati accettati: PDF, DOC, DOCX. Dimensione massima 5 MB.'
    input.insertAdjacentElement('afterend', note)
    input.dataset.guarded = '1'
    input.addEventListener('change', () => {
      const file = input.files?.[0]
      let error = ''
      if (file) {
        const name = file.name.toLowerCase()
        if (!ALLOWED.some((ext) => name.endsWith(ext))) error = 'Il file deve essere in formato PDF, DOC o DOCX.'
        else if (file.size > MAX_BYTES) error = 'Il file supera i 5 MB consentiti.'
      }
      input.setCustomValidity(error)
      note.textContent = error || 'Formati accettati: PDF, DOC, DOCX. Dimensione massima 5 MB.'
      note.classList.toggle('hsform__filenote--error', !!error)
      if (error) {
        input.value = ''
        input.reportValidity()
      }
    })
  })
}

export function HubspotForm({ formId }: { formId: string }) {
  const en = localeFromPath(usePathname()) === 'en'
  const id = `hsform-${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let cancelled = false
    loadScript()
      .then(() => {
        if (cancelled || !window.hbspt) return
        const target = document.getElementById(id)
        if (!target || target.childElementCount) return
        window.hbspt.forms.create({
          portalId: PORTAL_ID,
          formId,
          region: 'na1',
          target: `#${id}`,
          onFormReady: () => {
            const el = document.getElementById(id)
            if (!el) return
            // HubSpot può disegnare il form direttamente nella pagina o in un iframe della stessa origine
            const roots = (): (HTMLElement | Document)[] => [
              el,
              ...Array.from(el.querySelectorAll('iframe'))
                .map((f) => {
                  try {
                    return f.contentDocument
                  } catch {
                    return null
                  }
                })
                .filter((d): d is Document => !!d),
            ]
            const run = () => roots().forEach(guardFiles)
            run()
            // il form può aggiungere campi dopo il caricamento (campi dipendenti)
            roots().forEach((r) => new MutationObserver(run).observe(r.nodeType === 9 ? (r as Document).documentElement : r, { childList: true, subtree: true }))
          },
        })
      })
      .catch(() => !cancelled && setFailed(true))
    return () => {
      cancelled = true
    }
  }, [formId, id])

  return (
    <div className="hsform">
      <div id={id} />
      {failed && (
        <p className="notice">
          {en ? 'The form did not load. Write to us at ' : 'Il modulo non si è caricato. Scrivici a '}<a href="mailto:info@teleconsys.it">info@teleconsys.it</a>.
        </p>
      )}
    </div>
  )
}
