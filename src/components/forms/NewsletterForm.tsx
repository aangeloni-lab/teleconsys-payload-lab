'use client';

import { useRef, useState, type FormEvent } from 'react';

export function NewsletterForm() {
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; consent?: string }>({});
  const [done, setDone] = useState(false);
  const emailRef = useRef<HTMLInputElement>(null);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const next: typeof errors = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) next.email = 'Inserisci un’email valida. Esempio: nome@organizzazione.it';
    if (!consent) next.consent = 'Per iscriverti conferma il consenso a ricevere la newsletter.';
    setErrors(next);
    if (next.email) emailRef.current?.focus();
    setDone(Object.keys(next).length === 0);
  }

  if (done) {
    return (
      <div className="form-success form-success--compact" role="status">
        <p className="form-success__title">Iscrizione pronta per la conferma</p>
        <p>Nel prodotto finale riceveresti un’email per confermare l’iscrizione. Nel prototipo nessun dato viene inviato.</p>
      </div>
    );
  }

  return (
    <form className="newsletter" noValidate onSubmit={onSubmit}>
      <div className={`field ${errors.email ? 'field--error' : ''}`}>
        <label className="field__label" htmlFor="nl-email">
          Email di lavoro
        </label>
        {errors.email && (
          <p id="nl-email-error" className="field__error">
            <span className="visually-hidden">Errore: </span>
            {errors.email}
          </p>
        )}
        <input
          ref={emailRef}
          id="nl-email"
          type="email"
          autoComplete="email"
          className="field__control"
          value={email}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? 'nl-email-error' : undefined}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      <div className={`check ${errors.consent ? 'check--error' : ''}`}>
        {errors.consent && (
          <p id="nl-consent-error" className="field__error">
            <span className="visually-hidden">Errore: </span>
            {errors.consent}
          </p>
        )}
        <input
          id="nl-consent"
          type="checkbox"
          checked={consent}
          aria-invalid={Boolean(errors.consent)}
          aria-describedby={errors.consent ? 'nl-consent-error' : undefined}
          onChange={(e) => setConsent(e.target.checked)}
        />
        <label htmlFor="nl-consent">
          Acconsento a ricevere la newsletter. Ho letto l’<a href="/privacy">informativa privacy</a>.
        </label>
      </div>
      <button type="submit" className="btn btn--primary">
        Iscriviti
      </button>
    </form>
  );
}
