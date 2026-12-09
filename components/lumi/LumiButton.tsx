'use client';

import { openLumi, openScheduler } from '@/lib/lumi/client';

/** Opens Lumi from anywhere (the phone action bar, a page CTA). */
export function LumiButton({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      className={className}
      aria-haspopup="dialog"
      onClick={(e) => openLumi(e.currentTarget)}
    >
      {children}
    </button>
  );
}

/** Opens the call scheduler from anywhere. */
export function ScheduleButton({
  className,
  service,
  children,
}: {
  className?: string;
  service?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      className={className}
      aria-haspopup="dialog"
      onClick={(e) => openScheduler({ service, from: e.currentTarget })}
    >
      {children}
    </button>
  );
}
