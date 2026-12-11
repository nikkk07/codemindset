/**
 * The parts of a phone screen that make a mock-up read as a real device: the status bar (time,
 * signal, Wi-Fi, battery), the home indicator and an app tab bar. Decorative only.
 */

/** Status bar. iOS puts the time left of the camera pill; Android groups icons on the right. */
export function StatusBar({
  os = 'ios',
  tone = 'dark',
}: {
  os?: 'ios' | 'android';
  tone?: 'dark' | 'light';
}) {
  return (
    <div className={`sbar sbar--${os} sbar--${tone}`} aria-hidden="true">
      <span className="sbar__time">9:41</span>
      <span className="sbar__icons">
        <svg viewBox="0 0 18 12" className="sbar__signal">
          <rect x="0" y="8" width="3" height="4" rx="1" />
          <rect x="5" y="5.5" width="3" height="6.5" rx="1" />
          <rect x="10" y="3" width="3" height="9" rx="1" />
          <rect x="15" y="0" width="3" height="12" rx="1" />
        </svg>
        <svg viewBox="0 0 16 12" className="sbar__wifi">
          <path d="M8 11.5 5.6 9a3.4 3.4 0 0 1 4.8 0L8 11.5Z" />
          <path d="M3.4 6.8a6.5 6.5 0 0 1 9.2 0l-1.3 1.3a4.7 4.7 0 0 0-6.6 0L3.4 6.8Z" />
          <path d="M1.1 4.5a9.8 9.8 0 0 1 13.8 0l-1.3 1.3a8 8 0 0 0-11.2 0L1.1 4.5Z" />
        </svg>
        <svg viewBox="0 0 27 12" className="sbar__battery">
          <rect
            x="0.5"
            y="0.5"
            width="23"
            height="11"
            rx="3.2"
            fill="none"
            stroke="currentColor"
            opacity="0.4"
          />
          <rect x="2" y="2" width="17" height="8" rx="2" />
          <path d="M25 4v4a2 2 0 0 0 0-4Z" opacity="0.45" />
        </svg>
      </span>
    </div>
  );
}

/** The thin bar at the bottom of a modern phone screen. */
export function HomeBar({ tone = 'dark' }: { tone?: 'dark' | 'light' }) {
  return <span className={`hbar hbar--${tone}`} aria-hidden="true" />;
}

const TAB_ICONS = {
  home: <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1v-9.5Z" />,
  calendar: (
    <path d="M7 2v3M17 2v3M3.5 9h17M5 4.5h14A1.5 1.5 0 0 1 20.5 6v13a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 19V6A1.5 1.5 0 0 1 5 4.5Z" />
  ),
  chat: <path d="M4 5h16v11H9l-5 4V5Z" />,
  user: <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-8 9a8 8 0 0 1 16 0" />,
} as const;

/** An app's bottom tab bar; one tab is active. */
export function TabBar({
  tabs,
  active,
}: {
  tabs: { icon: keyof typeof TAB_ICONS; label: string }[];
  active: number;
}) {
  return (
    <div className="tabbar" aria-hidden="true">
      {tabs.map((t, i) => (
        <span key={t.label} className={i === active ? 'on' : undefined}>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {TAB_ICONS[t.icon]}
          </svg>
          {t.label}
        </span>
      ))}
    </div>
  );
}
