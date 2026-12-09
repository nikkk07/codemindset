'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import {
  EXPERIENCE,
  RESUME_ACCEPT,
  readApplication,
  validateApplication,
  type ApplyErrors,
  type ApplyState,
} from '@/lib/careers/apply';
import { ELAPSED_FIELD, HONEYPOT_FIELD } from '@/lib/enquiry/spam';
import { onNameInput, onPhoneInput } from '@/lib/enquiry/input';
import { visitContext } from '@/lib/visit';

/** Apply for an open role (or send a general application), with a resume in any common format. */
export function ApplyForm({
  roles,
  jobId,
  role,
}: {
  roles: { slug: string; title: string }[];
  /** Pre-selects the role on a job's own page. */
  jobId?: string;
  role?: string;
}) {
  const [errors, setErrors] = useState<ApplyErrors>({});
  const [state, setState] = useState<ApplyState['status'] | 'sending'>('idle');
  const [fileName, setFileName] = useState('');
  const started = useRef(0);
  const err = (k: keyof ApplyErrors) =>
    errors[k] ? (
      <p className="field__error" id={`apply-${k}-error`} role="alert">
        {errors[k]}
      </p>
    ) : null;
  const described = (k: keyof ApplyErrors) => (errors[k] ? `apply-${k}-error` : undefined);

  if (state === 'success')
    return (
      <div className="apply-done" role="status" data-testid="apply-success">
        <h3>Thank you. We have your application.</h3>
        <p>
          We read every application. If your profile fits a role, we’ll contact you by email or
          phone.
        </p>
      </div>
    );

  return (
    <form
      className="apply"
      action="/api/apply"
      method="post"
      encType="multipart/form-data"
      noValidate
      data-testid="apply-form"
      onFocus={() => {
        if (!started.current) started.current = Date.now();
      }}
      onSubmit={async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const fd = new FormData(form);
        const sel = form.querySelector<HTMLSelectElement>('select[name="jobId"]');
        if (sel) fd.set('role', sel.selectedOptions[0]?.dataset.title ?? '');
        fd.set(ELAPSED_FIELD, String(started.current ? Date.now() - started.current : ''));
        fd.set('ctx', visitContext());
        const file = fd.get('resume') as File | null;
        const found = validateApplication(readApplication(fd), file && file.size ? file : null);
        setErrors(found);
        if (Object.keys(found).length) {
          form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
          return;
        }
        setState('sending');
        try {
          const res = await fetch('/api/apply', {
            method: 'POST',
            body: fd,
            headers: { accept: 'application/json' },
          });
          const j = (await res.json()) as ApplyState;
          if (j.status === 'invalid') {
            setErrors(j.errors);
            setState('idle');
          } else setState(j.status === 'success' ? 'success' : 'error');
        } catch {
          setState('error');
        }
      }}
    >
      <div className="field">
        <label className="field__label" htmlFor="apply-role">
          Role
        </label>
        {roles.length ? (
          <select
            id="apply-role"
            name="jobId"
            className="field__control"
            defaultValue={jobId ?? ''}
          >
            {roles.map((r) => (
              <option key={r.slug} value={r.slug} data-title={r.title}>
                {r.title}
              </option>
            ))}
            <option value="" data-title="General application">
              General application (no specific role)
            </option>
          </select>
        ) : (
          <>
            <input type="hidden" name="jobId" value="" />
            <input
              id="apply-role"
              className="field__control"
              value={role ?? 'General application'}
              readOnly
              name="role"
            />
          </>
        )}
      </div>
      <div className="fields-2">
        <div className="field">
          <label className="field__label" htmlFor="apply-name">
            Your name
          </label>
          <input
            id="apply-name"
            name="name"
            autoComplete="name"
            onInput={onNameInput}
            className="field__control"
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={described('name')}
          />
          {err('name')}
        </div>
        <div className="field">
          <label className="field__label" htmlFor="apply-email">
            Email
          </label>
          <input
            id="apply-email"
            name="email"
            type="email"
            autoComplete="email"
            className="field__control"
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={described('email')}
          />
          {err('email')}
        </div>
      </div>
      <div className="fields-2">
        <div className="field">
          <label className="field__label" htmlFor="apply-phone">
            Phone <small>(optional)</small>
          </label>
          <input
            id="apply-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            onInput={onPhoneInput}
            className="field__control"
            aria-invalid={errors.phone ? true : undefined}
            aria-describedby={described('phone')}
          />
          {err('phone')}
        </div>
        <div className="field">
          <label className="field__label" htmlFor="apply-location">
            City / state <small>(optional)</small>
          </label>
          <input
            id="apply-location"
            name="location"
            autoComplete="address-level2"
            maxLength={120}
            className="field__control"
          />
        </div>
      </div>
      <div className="fields-2">
        <div className="field">
          <label className="field__label" htmlFor="apply-experience">
            Experience <small>(optional)</small>
          </label>
          <select
            id="apply-experience"
            name="experience"
            className="field__control"
            defaultValue=""
            aria-invalid={errors.experience ? true : undefined}
          >
            <option value="">Choose one</option>
            {EXPERIENCE.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
          {err('experience')}
        </div>
        <div className="field">
          <label className="field__label" htmlFor="apply-resume">
            Resume <small>(PDF, Word or other, up to 5 MB)</small>
          </label>
          <input
            id="apply-resume"
            name="resume"
            type="file"
            accept={RESUME_ACCEPT}
            className="field__control field__file"
            aria-invalid={errors.resume ? true : undefined}
            aria-describedby={described('resume')}
            onChange={(e) => setFileName(e.target.files?.[0]?.name ?? '')}
          />
          {fileName ? <small className="field__hint">{fileName}</small> : null}
          {err('resume')}
        </div>
      </div>
      <div className="field">
        <label className="field__label" htmlFor="apply-links">
          LinkedIn, GitHub or portfolio links <small>(optional)</small>
        </label>
        <input
          id="apply-links"
          name="links"
          placeholder="https://linkedin.com/in/…  https://github.com/…"
          className="field__control"
          aria-invalid={errors.links ? true : undefined}
          aria-describedby={described('links')}
        />
        {err('links')}
      </div>
      <div className="field">
        <label className="field__label" htmlFor="apply-message">
          Anything you’d like us to know <small>(optional)</small>
        </label>
        <textarea
          id="apply-message"
          name="message"
          rows={4}
          maxLength={3000}
          className="field__control"
        />
      </div>
      <div className="hp" aria-hidden="true">
        <label>
          Fax number
          <input type="text" name={HONEYPOT_FIELD} tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <label className="check">
        <input
          type="checkbox"
          name="consent"
          value="yes"
          aria-invalid={errors.consent ? true : undefined}
          aria-describedby={described('consent')}
        />
        <span>
          I agree that CodeMindset may keep my application and resume to consider me for roles, as
          described in the <Link href="/privacy/">privacy notice</Link>.
        </span>
      </label>
      {err('consent')}
      {state === 'error' ? (
        <p className="field__error" role="alert">
          Your application didn’t send. Please try again in a minute.
        </p>
      ) : null}
      <button type="submit" className="btn btn--primary btn--lg" disabled={state === 'sending'}>
        {state === 'sending' ? 'Sending…' : 'Send application'}
      </button>
    </form>
  );
}
