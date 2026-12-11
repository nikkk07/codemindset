import { HomeBar, StatusBar } from './PhoneChrome';

/**
 * The home hero's "video": what CodeMindset does, told in one 10-second loop.
 * Website → WhatsApp enquiry → instant AI reply → lead in the CRM → booking confirmed.
 *
 * Pure HTML + CSS keyframes (opacity and transform only): no video file, no JavaScript, nothing
 * to download, runs on the GPU from the first frame. Reduced motion shows the finished story.
 * An illustration: the business, chat and booking are examples, not a real client.
 */
export function HeroStory() {
  return (
    <figure
      className="hs"
      aria-label="How CodeMindset helps: a customer finds your website, asks on WhatsApp, gets an instant AI reply, appears in your CRM and books"
    >
      <div className="hs__stage" aria-hidden="true">
        {/* 1. The website */}
        <div className="hs__site">
          <div className="hs__bar">
            <span />
            <span />
            <span />
            <em>yourbusiness.in</em>
          </div>
          <div className="hs__site-body">
            <p className="hs__site-kicker">Physiotherapy · Your city</p>
            <p className="hs__site-title">Feel better, faster.</p>
            <p className="hs__site-text">Book a session online or on WhatsApp.</p>
            <div className="hs__site-btns">
              <span className="hs__btn">Book now</span>
              <span className="hs__btn hs__btn--wa">WhatsApp us</span>
            </div>
            <div className="hs__book">
              <p className="hs__book-day">Tomorrow</p>
              <div className="hs__book-slots">
                <span>5:30 pm</span>
                <span className="on">7:00 pm</span>
                <span>8:00 pm</span>
              </div>
              <p className="hs__book-ok">
                <i>✓</i> Slot held for you
              </p>
            </div>
          </div>
        </div>

        {/* 2–3. WhatsApp enquiry and the AI's instant reply */}
        <div className="hs__chat dev dev--iphone">
          <i className="dev__keys" aria-hidden="true" />
          <div className="hs__chat-screen dev__screen">
            <StatusBar />
            <div className="hs__chat-top">
              <span className="hs__avatar">Y</span>
              <span>
                <strong>Your Business</strong>
                <small>replies instantly</small>
              </span>
            </div>
            <div className="hs__msgs">
              <span className="hs__msg hs__msg--in hs-a2">
                Hi, can I book for tomorrow evening?
              </span>
              <span className="hs__typing hs-a3">
                <i />
                <i />
                <i />
              </span>
              <span className="hs__msg hs__msg--ai hs-a4">
                <b>AI</b> Yes! 5:30 or 7:00 pm. Which suits you?
              </span>
              <span className="hs__msg hs__msg--in hs-a5">7 pm please</span>
            </div>
            <div className="hs__compose">
              <span>Message</span>
            </div>
            <HomeBar />
          </div>
        </div>

        {/* 4. The lead in the CRM */}
        <div className="hs__crm hs-a6">
          <p className="hs__crm-title">New lead</p>
          <strong>WhatsApp enquiry · tomorrow 7 pm</strong>
          <span className="hs__chip hs__chip--new">New</span>
          <span className="hs__chip hs__chip--won hs-a7">Booked</span>
        </div>

        {/* 5. The result */}
        <div className="hs__toast hs-a8">
          <span className="hs__tick">✓</span>
          Booking confirmed · reminder scheduled
        </div>
      </div>

      <ol className="hs__steps" aria-hidden="true">
        <li className="hs-s1">Website</li>
        <li className="hs-s2">WhatsApp AI</li>
        <li className="hs-s3">CRM</li>
        <li className="hs-s4">Booked</li>
      </ol>
      <figcaption className="sr-only">
        Illustration with an example business. Every part is something {''}
        CodeMindset builds: the website, the WhatsApp AI chatbot and the CRM.
      </figcaption>
    </figure>
  );
}
