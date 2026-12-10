/** Browser side of Lumi and the call scheduler: events, the chat request and safe formatting. */

export const OPEN_LUMI = 'cm:lumi';
export const OPEN_SCHEDULER = 'cm:schedule';

export interface ScheduleDetail {
  /** Service slug the visitor talked about, to prefill the topic. */
  service?: string;
  /** Element that opened it, so focus returns there. */
  from?: HTMLElement | null;
}

export const openLumi = (from?: HTMLElement | null) =>
  window.dispatchEvent(new CustomEvent(OPEN_LUMI, { detail: { from } }));
export const openScheduler = (detail: ScheduleDetail = {}) =>
  window.dispatchEvent(new CustomEvent(OPEN_SCHEDULER, { detail }));

export interface ChatMsg {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  links?: { url: string; title: string }[];
  service?: string | null;
  caseStudy?: string | null;
  escalate?: boolean;
  /** Prefilled Price Maker link from the chat. */
  plan?: string | null;
}

export type SendResult =
  { ok: true; msg: ChatMsg } | { ok: false; reason: 'limit' | 'network' | 'server' };

let seq = 0;
export const msgId = () => `m${Date.now().toString(36)}${(seq++).toString(36)}`;

export async function askLumi(message: string, history: ChatMsg[]): Promise<SendResult> {
  try {
    const r = await fetch('/api/lumi', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        message,
        history: history.slice(-6).map((m) => ({ role: m.role, text: m.text })),
      }),
      signal: AbortSignal.timeout(30000),
    });
    if (r.status === 429) return { ok: false, reason: 'limit' };
    if (!r.ok) return { ok: false, reason: 'server' };
    const j = (await r.json()) as Omit<ChatMsg, 'id' | 'role' | 'text'> & { reply?: string };
    if (typeof j.reply !== 'string') return { ok: false, reason: 'server' };
    return {
      ok: true,
      msg: {
        id: msgId(),
        role: 'assistant',
        text: j.reply,
        links: j.links ?? [],
        service: j.service ?? null,
        caseStudy: j.caseStudy ?? null,
        escalate: !!j.escalate,
        plan: typeof j.plan === 'string' && j.plan.startsWith('/pricing/') ? j.plan : null,
      },
    };
  } catch {
    return { ok: false, reason: 'network' };
  }
}

export type Block = { type: 'p'; parts: Inline[] } | { type: 'ul'; items: Inline[][] };
export type Inline = { bold: boolean; text: string };

/** Minimal, safe formatting: **bold**, "- " bullets and paragraphs. Never HTML. */
export function formatReply(text: string): Block[] {
  const inline = (s: string): Inline[] =>
    s
      .split(/(\*\*[^*]+\*\*)/g)
      .filter(Boolean)
      .map((p) =>
        p.startsWith('**') && p.endsWith('**')
          ? { bold: true, text: p.slice(2, -2) }
          : { bold: false, text: p },
      );
  const blocks: Block[] = [];
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    const bullet = /^[-•*]\s+(.*)$/.exec(line) ?? /^\d+[.)]\s+(.*)$/.exec(line);
    if (bullet) {
      const last = blocks[blocks.length - 1];
      if (last?.type === 'ul') last.items.push(inline(bullet[1]!));
      else blocks.push({ type: 'ul', items: [inline(bullet[1]!)] });
    } else blocks.push({ type: 'p', parts: inline(line) });
  }
  return blocks;
}

/** WhatsApp message built from what the visitor asked about. */
export function whatsappText(msgs: ChatMsg[], serviceName: string | null): string {
  const asked = msgs
    .filter((m) => m.role === 'user')
    .slice(-3)
    .map((m) => `- ${m.text.slice(0, 160)}`)
    .join('\n');
  return [
    serviceName
      ? `Hi CodeMindset, I'm interested in ${serviceName}.`
      : 'Hi CodeMindset, I’d like to discuss a project.',
    asked ? `From my chat with Lumi:\n${asked}` : '',
  ]
    .filter(Boolean)
    .join('\n\n');
}

export const STORE_KEY = 'cm-lumi';
export function loadChat(): ChatMsg[] {
  try {
    const raw = sessionStorage.getItem(STORE_KEY);
    const v = raw ? (JSON.parse(raw) as ChatMsg[]) : [];
    return Array.isArray(v) ? v.slice(-30) : [];
  } catch {
    return [];
  }
}
export function saveChat(msgs: ChatMsg[]) {
  try {
    sessionStorage.setItem(STORE_KEY, JSON.stringify(msgs.slice(-30)));
  } catch {
    /* private mode: the chat simply isn't kept */
  }
}
