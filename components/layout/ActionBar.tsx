import Link from 'next/link';
import { ContactLink } from '@/components/ui/ContactLink';
import { ChatIcon, PhoneIcon } from '@/components/ui/Icons';
import { callHref, whatsappHref } from '@/lib/contact';
import { ScrollDirection } from './ScrollDirection';
import { LumiButton } from '@/components/lumi/LumiButton';

/** Phones only (<720px): Call · WhatsApp · Ask Lumi · Get a quote, always within thumb reach. */
export function ActionBar() {
  return (
    <>
      <ScrollDirection />
      <div className="action-bar-spacer" aria-hidden="true" />
      <nav className="action-bar" aria-label="Quick contact">
        <ContactLink kind="call" where="action-bar" href={callHref}>
          <PhoneIcon />
          Call
        </ContactLink>
        <ContactLink kind="whatsapp" where="action-bar" href={whatsappHref()}>
          <ChatIcon />
          WhatsApp
        </ContactLink>
        <LumiButton className="action-bar__lumi">
          <span className="lumi__orb" aria-hidden="true" />
          Ask Lumi
        </LumiButton>
        <Link href="/contact/" className="action-bar__quote">
          Get a quote
        </Link>
      </nav>
    </>
  );
}
