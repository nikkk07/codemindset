'use client';

import Link from 'next/link';
import { CRM_COLLECT } from '@/lib/crm-collect';

/** A link that records which CTA spot was tapped (cookie-free), so we learn what sells. */
export function TrackLink({
  where,
  href,
  className,
  children,
}: {
  where: string;
  href: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={className}
      onClick={() => {
        try {
          navigator.sendBeacon?.(
            CRM_COLLECT,
            new Blob([JSON.stringify({ p: `/cta/${where}`, w: innerWidth })], {
              type: 'text/plain',
            }),
          );
        } catch {
          /* never block the click */
        }
      }}
    >
      {children}
    </Link>
  );
}
