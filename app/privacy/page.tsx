import Link from 'next/link';
import { PageHero } from '@/components/ui/PageHero';
import { corePages } from '@/content/pages';
import { site } from '@/content/site';
import { buildMetadata } from '@/lib/seo';

const page = corePages.privacy;
export const metadata = buildMetadata(page);

export default function PrivacyPage() {
  const entity = site.legal.entityName;
  return (
    <>
      <PageHero crumbs={[{ name: 'Privacy notice', path: page.path }]} title="Privacy notice" />
      <div className="container section">
        <div className="prose">
          <p className="lead">
            This notice explains what personal data the {site.name} website collects, why, and the
            choices you have. It applies to this website, its enquiry and call-request forms, and
            Lumi, the AI assistant on this website.
          </p>

          <h2>Who we are</h2>
          <p>
            This website is operated by {entity ?? site.name}. For any question about this notice,
            email{' '}
            <a className="link" href={`mailto:${site.email}`}>
              {site.email}
            </a>
            .
          </p>

          <h2>What we collect</h2>
          <ul>
            <li>
              <strong>Enquiry details you submit:</strong> your name and phone number and/or email
              address, and optionally your company, preferred way to be contacted, timing, the
              service you are interested in and your message. The callback form collects only your
              name, phone number and the service you need.
            </li>
            <li>
              <strong>Call requests:</strong> your name, phone number, the day and time you prefer,
              the topic and an optional note.
            </li>
            <li>
              <strong>Messages you send to Lumi</strong> (see below).
            </li>
            <li>
              <strong>Technical data:</strong> our hosting provider processes standard request data
              such as IP address, browser type and pages requested, to deliver the website and
              protect it from abuse.
            </li>
            <li>
              <strong>Usage statistics:</strong> aggregated, cookie-free statistics of page views:
              the page, the referring site, the campaign source (if any) and the screen width. This
              website does not use advertising or tracking cookies.
            </li>
            <li>
              <strong>How you found us:</strong> your browser keeps the first page you visited, the
              site that referred you and any campaign tags for up to 90 days (local storage, not a
              cookie), plus the device type and pages viewed in this visit. Nothing is sent until
              you send an enquiry; it then goes with your enquiry so we know which page or search
              brought you.
            </li>
          </ul>

          <h2>Why we use it</h2>
          <ul>
            <li>
              To reply to your enquiry by phone, WhatsApp or email and discuss possible work with
              you.
            </li>
            <li>To keep the website secure and working.</li>
            <li>To understand, in aggregate, which pages are useful.</li>
          </ul>
          <p>
            We do not sell personal data, and we do not use your enquiry for marketing unless you
            separately agree to it.
          </p>

          <h2 id="lumi">Lumi, our AI assistant</h2>
          <p>
            Lumi answers questions about our services using only the content published on this
            website. It is an AI, so it can make mistakes; it never gives prices or quotations, and
            the team confirms anything important.
          </p>
          <ul>
            <li>
              <strong>What is sent:</strong> your message and the last few messages of the same
              chat. Before anything leaves our server, phone numbers and email addresses are removed
              from the text. Please do not type other personal or confidential details.
            </li>
            <li>
              <strong>Who processes it:</strong> to write an answer, your message is sent to one AI
              provider at a time: Groq, Google (Gemini API) or Cloudflare (Workers AI). These
              providers may process it outside India, including in the United States.
            </li>
            <li>
              <strong>Google’s free tier:</strong> when Lumi uses the free tier of the Gemini API,
              Google’s terms allow Google to use the messages it receives to improve its products,
              and human reviewers may read them. This is one more reason the text is stripped of
              phone numbers and emails first, and why you should not share personal details in the
              chat.
            </li>
            <li>
              <strong>What we keep:</strong> we do not store chat messages on our servers while you
              chat. Our logs record only which provider answered and whether Lumi offered a call,
              never the text. Your browser keeps the chat in this tab (session storage) so it
              survives a page change; closing the tab deletes it, and “New chat” clears it at once.
              If you send an enquiry or book a call from the same tab, the form offers to attach the
              chat (last 30 messages) so you don’t have to repeat yourself; untick the box to leave
              it out. An attached chat is kept with your enquiry.
            </li>
            <li>
              <strong>Limits:</strong> to prevent abuse, the number of messages per internet address
              is limited for a short time, using a counter that holds no message content.
            </li>
            <li>
              <strong>Sending your chat to us:</strong> only if you choose “WhatsApp the team”,
              which opens WhatsApp with a summary of your questions for you to review and send, or
              “Schedule a call”, which sends the call-request details above.
            </li>
          </ul>

          <h2>Consent</h2>
          <p>
            When you submit the enquiry form, the callback form or a call request, or send a message
            to Lumi, you consent to us using your details for the purposes above. You can withdraw
            your consent at any time by emailing{' '}
            <a className="link" href={`mailto:${site.email}`}>
              {site.email}
            </a>
            . Withdrawal does not affect processing that took place before it.
          </p>

          <h2>Job applications</h2>
          <p>
            If you apply through our Careers page, we receive your name, contact details, city,
            experience, any links you add, your message and your resume. We use them only to
            consider you for roles at {site.name}. Resumes are stored privately on Cloudflare (with
            a backup copy on Supabase if Cloudflare storage is unavailable) and are deleted
            automatically after six months unless you are hired or ask us to keep them; you can ask
            us to delete your application at any time by writing to {site.email}.
          </p>

          <h2>Who receives it</h2>
          <p>
            Your enquiry is read by the people at {site.name} who handle enquiries. It is processed
            on our behalf by service providers: Cloudflare (website hosting, cookie-free page
            statistics, Workers AI and our CRM, which stores enquiries and runs the cookie-free
            page-view counter), Supabase (the CRM’s backup copy), our email delivery provider, and,
            for Lumi only, Groq and Google. Some of these providers may process data outside India.
          </p>
          <p>
            {site.ownedBrands.socialScalex.name} is a {site.name}–owned brand. We share your enquiry
            with it only if your request concerns marketing or advertising work and you agree.
          </p>

          <h2>How long we keep it</h2>
          <p>
            We keep enquiry details only as long as needed to respond and, if we work together, for
            the duration of that work and any period required by law.
          </p>

          <h2>Your rights</h2>
          <p>Under the Digital Personal Data Protection Act, 2023, you can ask us to:</p>
          <ul>
            <li>give you a summary of the personal data we hold about you and how we use it;</li>
            <li>correct, complete, update or erase your personal data;</li>
            <li>respond to a grievance about how we handle your data;</li>
            <li>
              act on the instructions of a person you nominate, in the event of your death or
              incapacity.
            </li>
          </ul>
          <p>
            Email{' '}
            <a className="link" href={`mailto:${site.email}`}>
              {site.email}
            </a>{' '}
            to make a request. If you are not satisfied with our response, you may complain to the
            Data Protection Board of India.
          </p>

          <h2>Grievance contact</h2>
          <p>
            {site.legal.grievanceOfficer ?? `The ${site.name} grievance contact`} is reachable at{' '}
            <a className="link" href={`mailto:${site.email}`}>
              {site.email}
            </a>
            .
          </p>

          <h2>Security</h2>
          <p>
            The website is served over HTTPS, and access to enquiries is limited to the people who
            need it. No method of transmission or storage is completely secure, so please do not
            send passwords or confidential documents through the form.
          </p>

          <h2>Children</h2>
          <p>This website and its enquiry form are intended for adults acting for a business.</p>

          <h2>Changes to this notice</h2>
          <p>
            We will update this page when our practices change. Last updated: 10 December 2026. See
            also our{' '}
            <Link href={corePages.terms.path} className="link">
              terms of use
            </Link>
            .
          </p>
        </div>
      </div>
    </>
  );
}
