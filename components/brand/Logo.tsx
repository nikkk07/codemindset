import Link from 'next/link';
import { site } from '@/content/site';

/** The CodeMindset mark: glossy violet code brackets (built from docs/brand/source/ by `npm run brand`). */
export function LogoMark({ className = 'brand__mark' }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/brand/codemindset-mark.webp"
      alt=""
      aria-hidden="true"
      width={208}
      height={160}
      className={className}
      decoding="async"
      fetchPriority="high"
    />
  );
}

/** Mark + wordmark, as in the logo: "Code" in ink, "Mindset" in violet. */
export function Logo({ onClick }: { onClick?: () => void }) {
  return (
    <Link href="/" className="brand" aria-label={`${site.name} home`} onClick={onClick}>
      <LogoMark />
      <span className="brand__word">
        Code<span className="brand__word-accent">Mindset</span>
      </span>
    </Link>
  );
}
