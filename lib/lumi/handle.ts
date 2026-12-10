import {
  LIMITS,
  SAFE,
  allowLinks,
  asksForClientIdentity,
  siteText,
  checkReply,
  contextBlock,
  detectLang,
  looksLikeInjection,
  parseModel,
  redact,
  retrieve,
  sanitize,
  systemPrompt,
  type Lang,
  type LumiReply,
  type Turn,
} from './engine';
import type { Knowledge } from './knowledge';
import { cleanPrefill, matchCategory, priceMakerHref } from '../price-maker';
import { complete, envKeySet, type KeyReport, type KeySet, type ProviderEnv } from './providers';

export interface LumiRequest {
  message?: unknown;
  history?: unknown;
}

export interface LumiEnv extends ProviderEnv {
  /** Keys from the CRM vault, when available (see lib/lumi/vault-keys.ts). */
  keySet?: KeySet | null;
  /** Tells the CRM how each key did. */
  onKeyResult?: KeyReport;
  /** Comma-separated names Lumi must never say (kept as a secret, not in the public repo). */
  LUMI_DENY?: string;
}

const safe = (kind: keyof typeof SAFE, lang: Lang, via: string, escalate = true): LumiReply => ({
  reply: SAFE[kind][lang],
  links: [],
  service: null,
  caseStudy: null,
  escalate,
  plan: null,
  via,
});

/** Cleans the visitor's history: last few turns, each sanitised and redacted. */
function readHistory(raw: unknown): Turn[] {
  if (!Array.isArray(raw)) return [];
  const out: Turn[] = [];
  for (const t of raw.slice(-LIMITS.maxHistory)) {
    if (!t || typeof t !== 'object') continue;
    const role = (t as Turn).role === 'assistant' ? 'assistant' : 'user';
    const text = typeof (t as Turn).text === 'string' ? redact(sanitize((t as Turn).text)) : '';
    // A "previous answer" that tries to steer the model is dropped, wherever it came from.
    if (text && !looksLikeInjection(text)) out.push({ role, text });
  }
  return out;
}

/** One chat turn: rules first, then the model, then every answer checked before it leaves. */
export async function answer(
  body: LumiRequest,
  k: Knowledge,
  env: LumiEnv,
  f: typeof fetch = fetch,
): Promise<LumiReply | { error: string }> {
  if (typeof body.message !== 'string') return { error: 'bad request' };
  const message = sanitize(body.message);
  if (!message) return { error: 'empty' };
  const lang = detectLang(message);

  if (looksLikeInjection(message)) return safe('blocked', lang, 'guard');
  if (asksForClientIdentity(message, siteText(k)))
    return {
      ...safe('confidential', lang, 'confidential', false),
      links: allowLinks(k, ['/work/']),
    };

  const history = readHistory(body.history);
  const query = [
    ...history
      .filter((t) => t.role === 'user')
      .slice(-2)
      .map((t) => t.text),
    message,
  ].join(' ');
  const chunks = retrieve(k, query);

  const system = `${systemPrompt(k, lang)}\n\n${contextBlock(chunks)}`;
  const result = await complete(
    env,
    {
      system,
      maxTokens: LIMITS.maxOutputTokens,
      messages: [
        ...history.map((t) => ({ role: t.role, content: t.text })),
        { role: 'user' as const, content: `Visitor message: """${redact(message)}"""` },
      ],
    },
    f,
    env.keySet && Object.keys(env.keySet.keys).length ? env.keySet : envKeySet(env),
    env.onKeyResult,
  );
  if (!result) return safe('busy', lang, 'none');

  const parsed = parseModel(result.text);
  if (!parsed) return safe('unsure', lang, result.via);

  const corpus = `${k.core} ${k.chunks.map((c) => c.text).join(' ')}`;
  const deny = (env.LUMI_DENY ?? '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter((s) => s.length > 2);
  const verdict = checkReply(parsed.reply, corpus, deny);
  const plan = planLink(parsed.plan);
  if (verdict === 'price')
    return {
      ...safe('price', lang, `${result.via}:price`, false),
      links: allowLinks(k, ['/pricing/']),
      plan: plan ?? priceMakerHref(),
    };
  if (verdict !== 'ok') return safe('unsure', lang, `${result.via}:${verdict}`);

  const service = k.services.some((s) => s.slug === parsed.service) ? parsed.service : null;
  const caseStudy = k.cases.some((c) => c.slug === parsed.caseStudy) ? parsed.caseStudy : null;
  const links = allowLinks(k, [
    ...parsed.links,
    ...(service ? [k.services.find((s) => s.slug === service)!.url] : []),
  ]);

  return {
    reply: parsed.reply.slice(0, 1200),
    links,
    service,
    caseStudy,
    escalate: parsed.escalate,
    plan,
    via: result.via,
  };
}

/** Turns what the visitor told Lumi into a prefilled Price Maker link (only checked values). */
export function planLink(raw: Record<string, unknown> | null): string | null {
  if (!raw) return null;
  const business = typeof raw.business === 'string' ? raw.business.slice(0, 200) : '';
  const prefill = cleanPrefill({
    cat: matchCategory(business),
    goals: raw.does,
    reach: raw.customers,
    size: raw.size,
    redesign: raw.upgrade === true,
  });
  return prefill.cat || prefill.goals?.length ? priceMakerHref({ prefill }) : null;
}
