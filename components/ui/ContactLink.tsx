'use client';

import type { ContactKind } from '@/lib/contact';

type Gtag = (cmd: 'event', name: string, params: Record<string, string>) => void;

/**
 * A contact link (call, WhatsApp, email, quote) that records a conversion event.
 * The event goes to Google Analytics 4 once its tag is on the page; until then it is a no-op.
 */
export function ContactLink({
  kind,
  where,
  href,
  className,
  children,
  ariaLabel,
}: {
  kind: ContactKind;
  where: string;
  href: string;
  className?: string;
  children: React.ReactNode;
  ariaLabel?: string;
}) {
  const external = kind === 'whatsapp';
  return (
    <a
      href={href}
      className={className}
      aria-label={ariaLabel}
      data-contact={kind}
      {...(external ? { target: '_blank', rel: 'noopener' } : {})}
      onClick={() => {
        try {
          (window as Window & { gtag?: Gtag }).gtag?.('event', 'contact_click', { kind, where });
        } catch {
          /* analytics must never block the click */
        }
      }}
    >
      {children}
    </a>
  );
}
