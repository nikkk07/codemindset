import { promises } from '@/content/promises';

/** Six promises as big statements, each with the proof underneath (visible, so it can be quoted). */
export function Promises({ id = 'promises-title' }: { id?: string }) {
  return (
    <section className="xp-promises" aria-labelledby={id}>
      <div className="container">
        <div className="ap-head">
          <p className="ap-eyebrow">Our promises</p>
          <h2 id={id}>What can you count on?</h2>
          <p>Six promises that hold on every project, written into how we work.</p>
        </div>
        <ol className="xp-promises__grid">
          {promises.map((p, i) => (
            <li key={p.title}>
              <span className="xp-promises__n" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3>{p.title}</h3>
              <p>{p.proof}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
