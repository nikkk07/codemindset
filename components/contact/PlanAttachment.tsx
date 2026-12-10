'use client';

import { useEffect, useState } from 'react';

interface Saved {
  id: string;
  title: string;
  summary: string;
  estimate: unknown;
}

/**
 * Arriving from the Price Maker (?plan=ID): shows the chosen plan at the top of the form and sends
 * it with the enquiry, so the requirements reach the CRM in full.
 */
export function PlanAttachment() {
  const [plan, setPlan] = useState<Saved | null>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      const wanted = new URLSearchParams(location.search).get('plan');
      if (!wanted) return;
      try {
        const saved = JSON.parse(localStorage.getItem('cm-plan') ?? 'null') as Saved | null;
        if (saved?.id === wanted) setPlan(saved);
      } catch {
        /* storage unavailable */
      }
    }, 0);
    return () => clearTimeout(t);
  }, []);

  if (!plan) return null;
  return (
    <div className="plan-attach" role="status">
      <input type="hidden" name="form" value="estimate" />
      <input type="hidden" name="plan" value={plan.summary} />
      <input type="hidden" name="estimate" value={JSON.stringify(plan.estimate)} />
      <span className="plan-attach__icon" aria-hidden="true">
        ✨
      </span>
      <span className="plan-attach__text">
        <small>Your plan is attached · {plan.id}</small>
        <b>{plan.title}</b>
      </span>
      <button type="button" onClick={() => setPlan(null)} aria-label="Remove the attached plan">
        ✕
      </button>
    </div>
  );
}
