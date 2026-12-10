'use client';

import { useEffect, useRef, useState } from 'react';
import { domainPrices } from '@/content/pricing';
import { whatsappHref } from '@/lib/contact';

interface Result {
  domain: string;
  tld: string;
  status: 'available' | 'taken' | 'unknown';
}

const LABEL = { available: 'Available', taken: 'Taken', unknown: 'Couldn’t check' } as const;

/** Live domain availability (registry RDAP, via /api/domain), checked as the visitor types. */
export function DomainSearch() {
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [results, setResults] = useState<Result[] | null>(null);
  const cache = useRef(new Map<string, Result[]>());
  const latest = useRef('');

  useEffect(() => {
    const name = q.trim().toLowerCase();
    latest.current = name;
    if (name.replace(/\.[a-z.]+$/, '').replace(/[^a-z0-9-]/g, '').length < 2) return;
    const hit = cache.current.get(name);
    const t = setTimeout(
      async () => {
        if (hit) return setResults(hit);
        setBusy(true);
        try {
          const res = await fetch(`/api/domain?q=${encodeURIComponent(name)}`, {
            headers: { accept: 'application/json' },
          });
          const data = (await res.json()) as { results?: Result[] };
          if (latest.current !== name) return;
          if (res.status === 429) setError('Searching a lot? Give it a minute and try again.');
          else if (!res.ok || !data.results) setError('Use letters, numbers and hyphens only.');
          else {
            setError('');
            cache.current.set(name, data.results);
            setResults(data.results);
          }
        } catch {
          setError('The search isn’t reachable right now. Message us and we’ll check for you.');
        } finally {
          if (latest.current === name) setBusy(false);
        }
      },
      hit ? 0 : 550,
    );
    return () => clearTimeout(t);
  }, [q]);

  return (
    <div className="dsearch" id="domain-search">
      <form className="dsearch__form" onSubmit={(e) => e.preventDefault()} role="search">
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
          placeholder="Type your business name"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          inputMode="url"
          maxLength={80}
        />
        <span className={`dsearch__live${busy ? ' is-busy' : ''}`} aria-hidden="true">
          {busy ? 'Checking' : 'Live'}
        </span>
      </form>
      {error ? (
        <p className="dsearch__error" role="alert">
          {error}
        </p>
      ) : null}

      {results && q.trim() ? (
        <ul className="dsearch__list" aria-live="polite">
          {results.map((r) => (
            <li key={r.domain} className={`is-${r.status}`}>
              <span className="dsearch__name">{r.domain}</span>
              <span className={`dsearch__status dsearch__status--${r.status}`}>
                {LABEL[r.status]}
              </span>
              {r.status !== 'taken' ? (
                <a
                  className="btn btn--sm btn--primary"
                  href={whatsappHref(
                    `Hi CodeMindset, I'd like to book ${r.domain} in my name with a website.`,
                  )}
                  target="_blank"
                  rel="noopener"
                >
                  Book it free
                </a>
              ) : (
                <span className="dsearch__alt">Try another ending</span>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="dsearch__tlds">
          {domainPrices.map((d) => (
            <span key={d.tld}>.{d.tld}</span>
          ))}
        </p>
      )}
      <p className="dsearch__note">
        <b>Free for the first year</b> with your website. After that, the registrar’s own price, no
        markup. Always registered in your name.
      </p>
    </div>
  );
}
