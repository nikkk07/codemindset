'use client';

import Link from 'next/link';
import { startTransition, useActionState, useEffect, useRef, useState } from 'react';
import { submitEnquiry } from '@/lib/enquiry/client';
import { ChatConsent } from './ChatConsent';
import { ContactLink } from '@/components/ui/ContactLink';
import { CheckIcon } from '@/components/ui/Icons';
import { callHref, whatsappHref } from '@/lib/contact';
import type { Option } from '@/lib/enquiry/options';
import { ELAPSED_FIELD, HONEYPOT_FIELD } from '@/lib/enquiry/spam';
import { onNameInput, onPhoneInput } from '@/lib/enquiry/input';
import { initialEnquiryState } from '@/lib/enquiry/state';
import { ServiceSelect } from './ServiceSelect';

/** Three fields: name, phone, need. The lowest-effort way to start a conversation. */
export function CallbackForm({
  options,
  source,
  defaultService,
}: {
  options: Option[];
  source: string;
  /** Pre-selects the service on service pages. */
  defaultService?: string;
}) {
  const [state, action, pending] = useActionState(submitEnquiry, initialEnquiryState);
  const startedAt = useRef(0);
  const elapsedRef = useRef<HTMLInputElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  // "+91" shows inside the phone field until the visitor types their own country code.
  const [intl, setIntl] = useState(false);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);
  useEffect(() => {
    if (state.status !== 'idle') resultRef.current?.focus();
    setIntl(!!phoneRef.current?.value.trim().startsWith('+'));
  }, [state]);

  if (state.status === 'success') {
    return (
      <div
        className="callback"
        ref={resultRef}
        tabIndex={-1}
        role="status"
        data-testid="callback-success"
      >
        <div className="notice__head">
          <span className="notice__icon">
            <CheckIcon />
          </span>
          <strong className="callback__title">Request received</strong>
        </div>
        <p>Thank you. Our team will call you back shortly.</p>
      </div>
    );
  }

  const errors = state.status === 'invalid' ? state.errors : {};
  const values = state.status === 'invalid' || state.status === 'error' ? state.values : undefined;

  return (
    <form
      className="callback"
      method="post"
      action="/api/enquiry"
      onSubmit={(e) => {
        if (elapsedRef.current && startedAt.current > 0)
          elapsedRef.current.value = String(Date.now() - startedAt.current);
        // A 10-digit number typed after the "+91" chip is sent with that code.
        const ph = phoneRef.current;
        if (ph && !intl && ph.value.replace(/\D/g, '').length === 10)
          ph.value = `+91 ${ph.value.trim()}`;
        // With JavaScript: send in place. Without it, the browser posts to /api/enquiry itself.
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
      noValidate
      data-testid="callback-form"
    >
      <h3 className="callback__title">Request a callback</h3>
      <p className="callback__sub">Three fields. Takes 20 seconds.</p>
      <input type="hidden" name="kind" value="callback" />
      <input type="hidden" name="source" value={source} />
      <input type="hidden" name={ELAPSED_FIELD} ref={elapsedRef} defaultValue="" />
      <div className="hp" aria-hidden="true">
        <label>
          Fax number
          <input type="text" name={HONEYPOT_FIELD} tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {state.status === 'error' ? (
        <div
          ref={resultRef}
          tabIndex={-1}
          role="alert"
          className="notice notice--error"
          data-testid="callback-error"
        >
          <h2>Not sent</h2>
          <p>
            Something went wrong. Please{' '}
            <ContactLink kind="call" where="callback-error" href={callHref}>
              call us
            </ContactLink>{' '}
            or{' '}
            <ContactLink kind="whatsapp" where="callback-error" href={whatsappHref()}>
              message us on WhatsApp
            </ContactLink>
            .
          </p>
        </div>
      ) : null}

      <div className="field field--float">
        <input
          id="cb-name"
          name="name"
          type="text"
          autoComplete="name"
          inputMode="text"
          onInput={onNameInput}
          className="field__control"
          placeholder=" "
          required
          minLength={2}
          defaultValue={values?.name}
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={errors.name ? 'cb-name-error' : undefined}
        />
        <label className="field__label" htmlFor="cb-name">
          Your name
        </label>
        <span className="field__ok" aria-hidden="true">
          <CheckIcon />
        </span>
        {errors.name ? (
          <span id="cb-name-error" className="field__error">
            {errors.name}
          </span>
        ) : null}
      </div>
      <div className={`field field--float field--phone${intl ? '' : ' has-prefix'}`}>
        <input
          id="cb-phone"
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          className="field__control"
          placeholder=" "
          required
          minLength={8}
          ref={phoneRef}
          defaultValue={values?.phone}
          onInput={onPhoneInput}
          onChange={(e) => setIntl(e.target.value.trim().startsWith('+'))}
          aria-invalid={errors.phone ? true : undefined}
          aria-describedby={errors.phone ? 'cb-phone-error' : 'cb-phone-hint'}
        />
        <span className="field__prefix" aria-hidden="true">
          +91
        </span>
        <label className="field__label" htmlFor="cb-phone">
          Phone or WhatsApp number
        </label>
        <span className="field__ok" aria-hidden="true">
          <CheckIcon />
        </span>
        {errors.phone ? (
          <span id="cb-phone-error" className="field__error">
            {errors.phone}
          </span>
        ) : (
          <span id="cb-phone-hint" className="sr-only">
            Indian numbers need no code. For other countries, start with plus and the code.
          </span>
        )}
      </div>
      <ServiceSelect
        id="cb-need"
        name="service"
        label="What can we build for you?"
        options={options.filter(
          (o) => o.primary || o.value === defaultService || o.value === values?.service,
        )}
        defaultValue={
          values?.service ||
          (options.some((o) => o.value === defaultService) ? defaultService : options[0]?.value)
        }
        invalid={!!errors.service}
      />
      {errors.service ? <span className="field__error">{errors.service}</span> : null}
      <ChatConsent />
      <button type="submit" className="btn btn--primary btn--lg" disabled={pending}>
        {pending ? 'Sending…' : 'Request a callback'}
      </button>
      <p className="callback__fine">
        Have more detail? <Link href="/contact/">Use the full project form</Link>. By sending this
        you agree to our <Link href="/privacy/">privacy notice</Link>; we use your details only to
        reply.
      </p>
    </form>
  );
}
