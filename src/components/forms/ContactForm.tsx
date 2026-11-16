'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useSearchParams } from 'next/navigation';

/*
 * Provider-neutral presentation and state model.
 * No network request is ever made. A production adapter would receive the
 * validated `Values` object; the provider (CRM, email, ticketing) is not decided here.
 */

type Values = {
  requestType: 'contatto' | 'consulenza';
  firstName: string;
  lastName: string;
  email: string;
  organization: string;
  interest: string;
  message: string;
  privacy: boolean;
  marketing: boolean;
};
type FieldName = Exclude<keyof Values, 'requestType' | 'marketing'>;
type Errors = Partial<Record<FieldName, string>>;
type Status = 'idle' | 'invalid' | 'submitted';

const ORDER: FieldName[] = ['firstName', 'lastName', 'email', 'organization', 'interest', 'message', 'privacy'];

const LABELS: Record<FieldName, string> = {
  firstName: 'Nome',
  lastName: 'Cognome',
  email: 'Email di lavoro',
  organization: 'Organizzazione',
  interest: 'Area di interesse',
  message: 'Descrivi la tua richiesta',
  privacy: 'Informativa privacy',
};

const AREAS: { value: string; label: string }[] = [
  { value: 'digital-innovation', label: 'Digital Innovation' },
  { value: 'cybersecurity-governance', label: 'Cybersecurity & Governance' },
  { value: 'digital-applications', label: 'Digital Applications' },
  { value: 'modern-workplace', label: 'Modern Workplace' },
  { value: 'digital-infrastructure', label: 'Digital Infrastructure' },
  { value: 'digital-services', label: 'Digital Services' },
  { value: 'consulting', label: 'Consulting' },
  { value: 'non-so', label: 'Non lo so ancora' },
];

const EMPTY: Values = {
  requestType: 'consulenza',
  firstName: '',
  lastName: '',
  email: '',
  organization: '',
  interest: '',
  message: '',
  privacy: false,
  marketing: false,
};

function validate(v: Values): Errors {
  const e: Errors = {};
  if (!v.firstName.trim()) e.firstName = 'Inserisci il nome.';
  if (!v.lastName.trim()) e.lastName = 'Inserisci il cognome.';
  if (!v.email.trim()) e.email = 'Inserisci l’email di lavoro.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim()))
    e.email = 'L’email non è nel formato corretto. Esempio: nome@organizzazione.it';
  if (!v.organization.trim()) e.organization = 'Inserisci il nome della tua organizzazione.';
  if (!v.interest) e.interest = 'Scegli un’area di interesse, oppure “Non lo so ancora”.';
  if (v.message.trim().length < 20) e.message = 'Descrivi la richiesta con almeno 20 caratteri.';
  if (!v.privacy) e.privacy = 'Per inviare la richiesta conferma di aver letto l’informativa privacy.';
  return e;
}

export function ContactForm() {
  const params = useSearchParams();
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>('idle');
  const summaryRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const area = params.get('area');
    if (area && AREAS.some((a) => a.value === area)) {
      setValues((v) => ({ ...v, interest: area }));
    }
  }, [params]);

  useEffect(() => {
    if (status === 'invalid') summaryRef.current?.focus();
    if (status === 'submitted') successRef.current?.focus();
  }, [status]);

  function update<K extends keyof Values>(key: K, value: Values[K]) {
    const next = { ...values, [key]: value };
    setValues(next);
    if (status === 'invalid') setErrors(validate(next));
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    setStatus(Object.keys(found).length ? 'invalid' : 'submitted');
  }

  function showInvalidDemo() {
    const demo = { ...EMPTY, email: 'nome@organizzazione', message: 'Breve' };
    setValues(demo);
    setErrors(validate(demo));
    setStatus('invalid');
  }

  function showSubmittedDemo() {
    setErrors({});
    setStatus('submitted');
  }

  function reset() {
    setValues(EMPTY);
    setErrors({});
    setStatus('idle');
  }

  const describedBy = (name: FieldName, hint?: boolean) =>
    [hint ? `${name}-hint` : '', errors[name] ? `${name}-error` : ''].filter(Boolean).join(' ') || undefined;

  const errorList = ORDER.filter((n) => errors[n]);

  return (
    <div className="form-layout">
      <aside className="review-controls" aria-labelledby="review-title">
        <h3 id="review-title" className="review-controls__title">
          Controlli di revisione
        </h3>
        <p className="review-controls__note">Solo prototipo. Mostrano gli stati del modulo senza inviare dati.</p>
        <div className="review-controls__buttons">
          <button type="button" className="btn btn--quiet" onClick={showInvalidDemo}>
            Mostra errori
          </button>
          <button type="button" className="btn btn--quiet" onClick={showSubmittedDemo}>
            Mostra conferma
          </button>
          <button type="button" className="btn btn--quiet" onClick={reset}>
            Ripristina
          </button>
        </div>
      </aside>

      {status === 'submitted' ? (
        <div className="form-success">
          <h3 ref={successRef} tabIndex={-1} className="form-success__title">
            Richiesta pronta per l’invio
          </h3>
          <p>
            Nel prodotto finale qui confermeremo la ricezione e i tempi di risposta. In questo prototipo nessun dato
            lascia il browser.
          </p>
          <button type="button" className="btn btn--secondary" onClick={reset}>
            Compila una nuova richiesta
          </button>
        </div>
      ) : (
        <form className="form" noValidate onSubmit={onSubmit} aria-describedby="form-required-note">
          <p id="form-required-note" className="form__note">
            Tutti i campi sono obbligatori, salvo dove indicato come facoltativo.
          </p>

          {status === 'invalid' && errorList.length > 0 && (
            <div ref={summaryRef} tabIndex={-1} className="error-summary" role="alert" aria-labelledby="error-summary-title">
              <h3 id="error-summary-title" className="error-summary__title">
                {errorList.length === 1 ? 'C’è un campo da correggere' : `Ci sono ${errorList.length} campi da correggere`}
              </h3>
              <ul>
                {errorList.map((n) => (
                  <li key={n}>
                    <a href={`#field-${n}`}>
                      {LABELS[n]}: {errors[n]}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <fieldset className="choice">
            <legend className="field__label">Tipo di richiesta</legend>
            <div className="choice__options">
              {(
                [
                  ['consulenza', 'Richiesta di consulenza'],
                  ['contatto', 'Contatto generale'],
                ] as const
              ).map(([val, label]) => (
                <label key={val} className="choice__option">
                  <input
                    type="radio"
                    name="requestType"
                    value={val}
                    checked={values.requestType === val}
                    onChange={() => update('requestType', val)}
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="form__row">
            <TextField name="firstName" autoComplete="given-name" values={values} errors={errors} update={update} describedBy={describedBy} />
            <TextField name="lastName" autoComplete="family-name" values={values} errors={errors} update={update} describedBy={describedBy} />
          </div>
          <div className="form__row">
            <TextField name="email" type="email" autoComplete="email" hint="Useremo questo indirizzo solo per rispondere." values={values} errors={errors} update={update} describedBy={describedBy} />
            <TextField name="organization" autoComplete="organization" values={values} errors={errors} update={update} describedBy={describedBy} />
          </div>

          <div className={`field ${errors.interest ? 'field--error' : ''}`}>
            <label className="field__label" htmlFor="field-interest">
              {LABELS.interest}
            </label>
            {errors.interest && (
              <p id="interest-error" className="field__error">
                <span className="visually-hidden">Errore: </span>
                {errors.interest}
              </p>
            )}
            <select
              id="field-interest"
              className="field__control"
              value={values.interest}
              aria-invalid={Boolean(errors.interest)}
              aria-describedby={describedBy('interest')}
              onChange={(e) => update('interest', e.target.value)}
            >
              <option value="">Seleziona</option>
              {AREAS.map((a) => (
                <option key={a.value} value={a.value}>
                  {a.label}
                </option>
              ))}
            </select>
          </div>

          <div className={`field ${errors.message ? 'field--error' : ''}`}>
            <label className="field__label" htmlFor="field-message">
              {LABELS.message}
            </label>
            <p id="message-hint" className="field__hint">
              Almeno 20 caratteri. Non inserire dati personali di terzi.
            </p>
            {errors.message && (
              <p id="message-error" className="field__error">
                <span className="visually-hidden">Errore: </span>
                {errors.message}
              </p>
            )}
            <textarea
              id="field-message"
              className="field__control field__control--area"
              rows={6}
              value={values.message}
              aria-invalid={Boolean(errors.message)}
              aria-describedby={describedBy('message', true)}
              onChange={(e) => update('message', e.target.value)}
            />
          </div>

          <fieldset className="consent">
            <legend className="field__label">Consensi</legend>
            <div className={`check ${errors.privacy ? 'check--error' : ''}`}>
              {errors.privacy && (
                <p id="privacy-error" className="field__error">
                  <span className="visually-hidden">Errore: </span>
                  {errors.privacy}
                </p>
              )}
              <input
                id="field-privacy"
                type="checkbox"
                checked={values.privacy}
                aria-invalid={Boolean(errors.privacy)}
                aria-describedby={describedBy('privacy')}
                onChange={(e) => update('privacy', e.target.checked)}
              />
              <label htmlFor="field-privacy">
                Ho letto l’<a href="/privacy">informativa privacy</a> e acconsento al trattamento dei dati per rispondere
                alla richiesta.
              </label>
            </div>
            <div className="check">
              <input
                id="field-marketing"
                type="checkbox"
                checked={values.marketing}
                onChange={(e) => update('marketing', e.target.checked)}
              />
              <label htmlFor="field-marketing">
                Facoltativo. Voglio ricevere la newsletter e comunicazioni su eventi e approfondimenti.
              </label>
            </div>
          </fieldset>

          <div className="form__submit">
            <button type="submit" className="btn btn--primary">
              {values.requestType === 'consulenza' ? 'Invia la richiesta di consulenza' : 'Invia il messaggio'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

function TextField({
  name,
  type = 'text',
  autoComplete,
  hint,
  values,
  errors,
  update,
  describedBy,
}: {
  name: 'firstName' | 'lastName' | 'email' | 'organization';
  type?: string;
  autoComplete: string;
  hint?: string;
  values: Values;
  errors: Errors;
  update: <K extends keyof Values>(key: K, value: Values[K]) => void;
  describedBy: (name: FieldName, hint?: boolean) => string | undefined;
}) {
  const error = errors[name];
  return (
    <div className={`field ${error ? 'field--error' : ''}`}>
      <label className="field__label" htmlFor={`field-${name}`}>
        {LABELS[name]}
      </label>
      {hint && (
        <p id={`${name}-hint`} className="field__hint">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${name}-error`} className="field__error">
          <span className="visually-hidden">Errore: </span>
          {error}
        </p>
      )}
      <input
        id={`field-${name}`}
        className="field__control"
        type={type}
        autoComplete={autoComplete}
        value={values[name]}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy(name, Boolean(hint))}
        onChange={(e) => update(name, e.target.value)}
      />
    </div>
  );
}
