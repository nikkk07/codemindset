import { AppTap, ChatTry, CrmMove, DeviceSwitch, SearchToggle } from '@/components/visuals/Demos';
import { CrmBoard } from '@/components/visuals/Devices';

/** An AI assistant answering from a company's own documents (example). */
function AskDocs() {
  return (
    <figure
      className="demo-ask"
      aria-label="Example: an AI assistant answering from your own documents"
    >
      <div className="demo-ask__q">How many leave days do new staff get?</div>
      <div className="demo-ask__a">
        <p className="ap-search__label">AI assistant</p>
        <p>
          New staff get the leave set out in your HR policy, section 4.2. I can open it for you.
        </p>
        <span className="ap-search__src">Source: HR-policy.pdf</span>
      </div>
      <figcaption>
        Example. Answers come only from your own files, with the source shown.
      </figcaption>
    </figure>
  );
}

/** A consultation in three lines: your problem, our options, your decision. */
function Consult() {
  const rows = [
    { k: 'You tell us', v: '“We miss leads when the shop is busy.”' },
    { k: 'We suggest', v: 'The simplest fix first, and what it would take.' },
    { k: 'You decide', v: 'Build, buy, fix, or nothing new at all.' },
  ];
  return (
    <figure className="demo-consult" aria-label="How a free consultation works">
      <ol>
        {rows.map((r, i) => (
          <li key={r.k}>
            <span aria-hidden="true">{i + 1}</span>
            <strong>{r.k}</strong>
            <em>{r.v}</em>
          </li>
        ))}
      </ol>
    </figure>
  );
}

/** The hands-on demo for each solution page. */
export function HubDemo({ slug }: { slug: string }) {
  switch (slug) {
    case 'website-development':
      return <DeviceSwitch />;
    case 'ai-chatbots-automation':
      return <ChatTry />;
    case 'mobile-app-development':
      return <AppTap />;
    case 'crm-whatsapp-integration':
      return <CrmMove />;
    case 'seo-services':
      return <SearchToggle />;
    case 'ai-engineering':
      return <AskDocs />;
    case 'custom-software':
      return <CrmBoard />;
    default:
      return <Consult />;
  }
}
