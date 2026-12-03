import { CallbackForm } from '@/components/contact/CallbackForm';
import { ContactLink } from '@/components/ui/ContactLink';
import { ChatIcon, MailIcon, PhoneIcon } from '@/components/ui/Icons';
import { callHref, emailHref, whatsappHref } from '@/lib/contact';
import { getServiceOptions } from '@/lib/enquiry/options';

/**
 * The closing call to action: every way to reach us, plus the three-field callback form, so a
 * ready visitor can enquire right where they finished reading.
 */
export function FinalCta({
  where,
  source,
  service,
  whatsapp,
  title = 'Start your project.',
}: {
  where: string;
  source: string;
  service?: string;
  whatsapp?: string;
  title?: string;
}) {
  const id = `final-${where}`;
  return (
    <section className="section section--flush-top" aria-labelledby={id}>
      <div className="container">
        <div className="final final--brand">
          <div className="final__copy">
            <h2 id={id}>{title}</h2>
            <p>Quick reply. Clear quote. Fast delivery.</p>
            <ul className="final__links">
              <li>
                <ContactLink kind="call" where={where} href={callHref}>
                  <span>
                    <PhoneIcon />
                  </span>
                  Call us
                </ContactLink>
              </li>
              <li>
                <ContactLink kind="whatsapp" where={where} href={whatsappHref(whatsapp)}>
                  <span>
                    <ChatIcon />
                  </span>
                  WhatsApp us
                </ContactLink>
              </li>
              <li>
                <ContactLink kind="email" where={where} href={emailHref}>
                  <span>
                    <MailIcon />
                  </span>
                  Email us
                </ContactLink>
              </li>
            </ul>
          </div>
          <CallbackForm options={getServiceOptions()} source={source} defaultService={service} />
        </div>
      </div>
    </section>
  );
}
