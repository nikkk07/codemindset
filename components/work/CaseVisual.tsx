import Image from 'next/image';
import type { CaseVisual as Kind, Project } from '@/content/work';

/**
 * Code-built product illustrations for each case story: crisp on every screen, a few kilobytes,
 * and free of any real brand, name or customer data. Every one is labelled as an illustration.
 */

function Browser({ url, children }: { url: string; children: React.ReactNode }) {
  return (
    <div className="cv-browser">
      <div className="cv-browser__bar" aria-hidden="true">
        <i />
        <i />
        <i />
        <em>{url}</em>
      </div>
      <div className="cv-browser__body">{children}</div>
    </div>
  );
}

function Phone({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`cv-phone ${className}`}>
      <div className="cv-phone__screen">{children}</div>
    </div>
  );
}

const Jet = () => (
  <svg viewBox="0 0 120 40" className="cv-jet" aria-hidden="true">
    <path
      d="M4 22 L70 18 L96 8 L104 8 L90 19 L112 19 Q118 20 112 23 L90 23 L104 34 L96 34 L70 24 L4 22 Z"
      fill="currentColor"
    />
  </svg>
);

const Mountains = () => (
  <svg viewBox="0 0 300 90" preserveAspectRatio="none" className="cv-mountains" aria-hidden="true">
    <path d="M0 90 L60 30 L95 60 L150 10 L210 70 L250 40 L300 75 L300 90 Z" fill="#c4b5fd" />
    <path d="M0 90 L40 60 L90 80 L150 45 L220 85 L300 60 L300 90 Z" fill="#8b5cf6" />
    <path d="M140 18 L150 10 L160 18 Z" fill="#fff" />
  </svg>
);

function Scene({ kind }: { kind: Kind }) {
  switch (kind) {
    case 'charter':
      return (
        <>
          <Browser url="example-charter.in">
            <div className="cv-sky">
              <Jet />
              <p className="cv-title cv-title--light">Fly private, on your schedule.</p>
              <div className="cv-quote">
                <span>From · DEL</span>
                <span>To · BOM</span>
                <span>Fri, 6:30 pm</span>
                <span>4 guests</span>
                <b>Get quote</b>
              </div>
            </div>
          </Browser>
          <Phone className="cv-phone--float">
            <p className="cv-small">Empty-leg flights</p>
            <div className="cv-row" />
            <div className="cv-row" />
            <div className="cv-bar">
              <span>Call</span>
              <span>WhatsApp</span>
              <b>Quote</b>
            </div>
          </Phone>
        </>
      );
    case 'pilgrimage':
      return (
        <Browser url="example-yatra.in">
          <div className="cv-hills">
            <Mountains />
            <p className="cv-title">Helicopter yatra, made simple.</p>
          </div>
          <div className="cv-weight">
            <p>Media weight</p>
            <div className="cv-weight__row">
              <span>Before</span>
              <i className="cv-weight__bar cv-weight__bar--before" />
              <b>~99 MB</b>
            </div>
            <div className="cv-weight__row">
              <span>After</span>
              <i className="cv-weight__bar cv-weight__bar--after" />
              <b>8.1 MB</b>
            </div>
          </div>
        </Browser>
      );
    case 'academy':
      return (
        <Browser url="example-academy.in/blog">
          <p className="cv-title">Pilot career guides</p>
          <div className="cv-cal" aria-hidden="true">
            {Array.from({ length: 14 }, (_, i) => (
              <i key={i} style={{ '--d': i } as React.CSSProperties} />
            ))}
          </div>
          <ul className="cv-posts">
            <li>
              <b>New today</b> How to become a pilot after 12th
            </li>
            <li>Pilot medical: what to expect</li>
            <li>Ground classes vs self-study</li>
          </ul>
        </Browser>
      );
    case 'tutor':
      return (
        <Phone>
          <p className="cv-small">AI tutor · English / Hinglish</p>
          <div className="cv-msg cv-msg--in">Density altitude kya hota hai?</div>
          <div className="cv-msg cv-msg--out">
            It’s the altitude the aircraft “feels”. Garmi mein yeh badh jaata hai, so takeoff run
            lamba hota hai.
          </div>
          <div className="cv-mic" aria-hidden="true">
            {Array.from({ length: 9 }, (_, i) => (
              <i key={i} style={{ '--d': i } as React.CSSProperties} />
            ))}
          </div>
        </Phone>
      );
    case 'crm':
      return (
        <Browser url="crm.example.in">
          <div className="cv-crm">
            <aside>
              <i />
              <i />
              <i />
              <i />
            </aside>
            <div>
              <div className="cv-chips">
                <span>Site A</span>
                <span>Site B</span>
                <span>Site C</span>
                <span>Site D</span>
              </div>
              <div className="cv-chart" aria-hidden="true">
                {[40, 65, 52, 80, 70, 92, 85].map((h, i) => (
                  <i key={i} style={{ height: `${h}%`, '--d': i } as React.CSSProperties} />
                ))}
              </div>
              <div className="cv-tiles">
                <span>
                  <b>Leads</b>New today
                </span>
                <span>
                  <b>Ads</b>AI tuned
                </span>
                <span>
                  <b>Team</b>Present
                </span>
              </div>
            </div>
          </div>
        </Browser>
      );
    case 'outreach':
      return (
        <div className="cv-outreach">
          <div className="cv-globe" aria-hidden="true">
            {Array.from({ length: 12 }, (_, i) => (
              <i key={i} style={{ '--d': i } as React.CSSProperties} />
            ))}
          </div>
          <div className="cv-pipe">
            <span>
              <b>Verified</b>Eligible
            </span>
            <span>
              <b>Sent</b>Day 1
            </span>
            <span>
              <b>Follow-up</b>Day 4
            </span>
            <span className="cv-pipe--on">
              <b>Replied</b>Hand to team
            </span>
          </div>
        </div>
      );
    case 'studio':
      return (
        <Browser url="studio.example.in">
          <div className="cv-video">
            <div className="cv-video__frame">
              <p className="cv-caption">
                <span>Built</span> <span>for</span> <span className="on">every</span>{' '}
                <span>trail</span>
              </p>
            </div>
            <div className="cv-timeline" aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
              <i />
            </div>
            <div className="cv-approve">
              <span>Captions ✓</span>
              <span>Music ✓</span>
              <b>Approve</b>
            </div>
          </div>
        </Browser>
      );
    case 'agency-crm':
      return (
        <Browser url="crm.example.in/clients">
          <ul className="cv-clients">
            {[
              ['Client 1', 'Staff · assigned'],
              ['Client 2', 'Staff · assigned'],
              ['Client 3', 'Admin only'],
              ['Client 4', 'Client login'],
            ].map(([a, b]) => (
              <li key={a}>
                <i aria-hidden="true" />
                <b>{a}</b>
                <span>{b}</span>
              </li>
            ))}
          </ul>
        </Browser>
      );
    case 'store':
      return (
        <div className="cv-store">
          <Phone>
            <p className="cv-small">Camping · Trekking · Riding</p>
            <div className="cv-grid" aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
            </div>
            <div className="cv-bar">
              <span>Cash on delivery</span>
              <b>Buy</b>
            </div>
          </Phone>
          <Phone className="cv-phone--float">
            <p className="cv-small">Instagram DM</p>
            <div className="cv-msg cv-msg--in">Price?</div>
            <div className="cv-msg cv-msg--out">Here’s the product link. COD available.</div>
          </Phone>
        </div>
      );
    default:
      return null;
  }
}

/** The illustration (or, for a public project, its real screenshot) for one case. */
export function CaseVisual({ p, priority = false }: { p: Project; priority?: boolean }) {
  if (p.visibility === 'public' && p.image) {
    // The real site on a laptop, tablet and phone (real screenshots of each size).
    const base = p.image.replace(/-showcase\.webp$/, '');
    return (
      <figure className="trio" aria-label={`${p.name} website on laptop, tablet and phone`}>
        <div className="ap-laptop trio__laptop">
          <div className="ap-laptop__lid">
            <span className="ap-laptop__cam" aria-hidden="true" />
            <div className="ap-laptop__screen">
              <Image
                src={p.image}
                alt=""
                width={1200}
                height={750}
                sizes="(min-width: 1000px) 560px, 80vw"
                priority={priority}
              />
            </div>
          </div>
          <div className="ap-laptop__base" aria-hidden="true" />
        </div>
        <div className="trio__tablet">
          <div className="trio__tablet-screen">
            <Image src={`${base}-tablet.webp`} alt="" width={1100} height={791} sizes="260px" />
          </div>
        </div>
        <div className="dev dev--iphone trio__phone">
          <i className="dev__keys" aria-hidden="true" />
          <div className="dev__screen">
            <Image src={`${base}-phone.webp`} alt="" width={600} height={1298} sizes="140px" />
          </div>
        </div>
      </figure>
    );
  }
  return (
    <figure className={`cv cv--${p.visual}`} aria-label={`Illustration: ${p.name}`}>
      <div aria-hidden="true" className="cv__inner">
        <Scene kind={p.visual} />
      </div>
    </figure>
  );
}
