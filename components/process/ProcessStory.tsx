'use client';

import { useEffect, useRef, useState } from 'react';

export type StoryStep = {
  title: string;
  answer: string;
  you: string;
  we: string;
  get: string;
  chat: { from: 'you' | 'us'; text: string }[];
};

function Chat({ s }: { s: StoryStep }) {
  return (
    <ol className="story-chat__msgs">
      {s.chat.map((m, i) => (
        <li key={i} className={`story-chat__msg story-chat__msg--${m.from}`}>
          <span className="sr-only">{m.from === 'you' ? 'You: ' : 'CodeMindset: '}</span>
          {m.text}
        </li>
      ))}
    </ol>
  );
}

/**
 * How we work, told as a story. Each step has a short answer and three lines: what you do,
 * what we do, what you get. On wide screens a phone stays in view and plays that step's chat;
 * on phones each chat sits inside its step. The chats are examples, labelled as such.
 */
export function ProcessStory({ steps }: { steps: StoryStep[] }) {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i));
        }
      },
      { rootMargin: '-45% 0px -45% 0px' },
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div className="story">
      <div className="story__phone" aria-hidden="true">
        <div className="dev dev--iphone story__device">
          <i className="dev__keys" aria-hidden="true" />
          <div className="story-chat dev__screen">
            <div className="story-chat__top">
              <span className="story-chat__avatar">CM</span>
              <span>
                <strong>CodeMindset</strong>
                <small>
                  Step {active + 1} of {steps.length} · example chat
                </small>
              </span>
            </div>
            <div key={active} className="story-chat__body">
              <Chat s={steps[active]!} />
            </div>
          </div>
        </div>
        <ol className="story__dots">
          {steps.map((s, i) => (
            <li key={s.title} className={i === active ? 'on' : ''} />
          ))}
        </ol>
      </div>

      <ol className="story__steps">
        {steps.map((s, i) => (
          <li
            key={s.title}
            data-i={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            className={i === active ? 'is-active' : ''}
          >
            <span className="story__n" aria-hidden="true">
              {String(i + 1).padStart(2, '0')}
            </span>
            <h3>{s.title}</h3>
            <p className="story__answer">{s.answer}</p>
            <dl className="story__roles">
              <div>
                <dt>You</dt>
                <dd>{s.you}</dd>
              </div>
              <div>
                <dt>We</dt>
                <dd>{s.we}</dd>
              </div>
              <div>
                <dt>You get</dt>
                <dd>{s.get}</dd>
              </div>
            </dl>
            <div className="story-chat story-chat--inline" aria-label="Example chat">
              <Chat s={s} />
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
