'use client';

import { useState } from 'react';
import { domainPrices, inr } from '@/content/pricing';
import { whatsappHref } from '@/lib/contact';

interface Result {
  domain: string;
  tld: string;
  price: number;
  status: 'available' | 'taken' | 'unknown';
}

const LABEL = { available: 'Available', taken: 'Taken', unknown: 'Couldn’t check' } as const;

/** Live domain availability (registry RDAP, via /api/domain) with CodeMindset's flat yearly price. */
export function DomainSearch() {
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [results, setResults] = useState<Result[] | null>(null);

  async function search(e: React.FormEvent) {
    e.preventDefault();
    const name = q.trim();
    if (name.length < 2) return setError('Type the name you want, for example sharmasweets.');
    setBusy(true);
    setError('');
    try {
      const res = await fetch(`/api/domain?q=${encodeURIComponent(name)}`, {
        headers: { accept: 'application/json' },
      });
      const data = (await res.json()) as { results?: Result[]; error?: string };
      if (res.status === 429) setError('Too many searches. Please wait a minute and try again.');
      else if (!res.ok || !data.results) setError('Use letters, numbers and hyphens only.');
      else setResults(data.results);
    } catch {
      setError('The search isn’t reachable right now. Message us and we’ll check for you.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="dsearch" id="domain-search">
      <form className="dsearch__form" onSubmit={search} role="search">
        <label htmlFor="dsearch-q" className="sr-only">
          Domain name
        </label>
        <span className="dsearch__www" aria-hidden="true">
          www.
        </span>
        <input
          id="dsearch-q"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="yourbusiness"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          inputMode="url"
          maxLength={80}
        />
        <button className="btn btn--primary" disabled={busy}>
          {busy ? 'Checking…' : 'Search'}
        </button>
      </form>
      {error ? (
        <p className="dsearch__error" role="alert">
          {error}
        </p>
      ) : null}

      {results ? (
        <ul className="dsearch__list" aria-live="polite">
          {results.map((r) => (
            <li key={r.domain} className={`is-${r.status}`}>
              <span className="dsearch__name">{r.domain}</span>
              <span className={`dsearch__status dsearch__status--${r.status}`}>
                {LABEL[r.status]}
              </span>
              <span className="dsearch__price">
                {r.price ? (
                  <>
                    ₹{inr(r.price)}
                    <small>/year</small>
                  </>
                ) : (
                  <small>At cost</small>
                )}
              </span>
              {r.status !== 'taken' ? (
                <a
                  className="btn btn--sm btn--outline"
                  href={whatsappHref(
                    `Hi CodeMindset, I'd like to book ${r.domain} in my name with a website.`,
                  )}
                  target="_blank"
                  rel="noopener"
                >
                  Book it
                </a>
              ) : (
                <span className="dsearch__alt">Try another extension</span>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="dsearch__tlds">
          {domainPrices.map((d) => (
            <span key={d.tld}>
              .{d.tld} {d.price ? <b>₹{inr(d.price)}/yr</b> : null}
            </span>
          ))}
        </p>
      )}
      <p className="dsearch__note">
        Free for the first year with your website. From year two, the registrar’s own price, no
        markup. Always registered in your name.
      </p>
    </div>
  );
}
