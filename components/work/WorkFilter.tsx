'use client';

import { useState } from 'react';

/** Filter chips for the work gallery. Every card is in the HTML; the filter only hides by category. */
export function WorkFilter({
  categories,
  children,
}: {
  categories: { id: string; label: string; count: number }[];
  children: React.ReactNode;
}) {
  const [on, setOn] = useState('all');
  const total = categories.reduce((n, c) => n + c.count, 0);
  return (
    <div className="work-filter" data-filter={on}>
      <div className="demo-tabs work-filter__tabs" role="group" aria-label="Filter projects">
        <button type="button" aria-pressed={on === 'all'} onClick={() => setOn('all')}>
          All <span>{total}</span>
        </button>
        {categories.map((c) => (
          <button key={c.id} type="button" aria-pressed={on === c.id} onClick={() => setOn(c.id)}>
            {c.label} <span>{c.count}</span>
          </button>
        ))}
      </div>
      {children}
    </div>
  );
}
