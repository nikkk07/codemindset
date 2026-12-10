/**
 * The models behind Lumi. Each call has a hard timeout; any failure (rate limit, bad key, error,
 * slow answer) moves on to the next key, then the next provider.
 *
 * Keys come from the CodeMindset CRM's Keys Vault (provider order and key order set there). If the
 * CRM can't be reached, the last keys it sent are used, and failing that, Cloudflare secrets
 * GROQ_API_KEY / GEMINI_API_KEY (several keys may be given, separated by commas).
 *
 * - Groq, openai/gpt-oss-120b (about 500 tokens/s).
 * - Google Gemini, gemini-3.5-flash-lite.
 * - Cloudflare Workers AI, Llama 3.3 70B fp8-fast (free daily allowance). Binding: AI. No key.
 */
export interface ModelInput {
  system: string;
  messages: { role: 'user' | 'assistant'; content: string }[];
  maxTokens: number;
}

export interface AiBinding {
  run: (model: string, input: Record<string, unknown>) => Promise<unknown>;
}

export interface ProviderEnv {
  GROQ_API_KEY?: string;
  GEMINI_API_KEY?: string;
  LUMI_GROQ_MODEL?: string;
  LUMI_GEMINI_MODEL?: string;
  AI?: AiBinding;
}

type Fetch = typeof fetch;

/** Which providers to try, in order, and each provider's keys in order. */
export interface KeySet {
  order: string[];
  keys: Record<string, { id?: string; key: string }[]>;
}

export const DEFAULT_ORDER = ['groq', 'gemini', 'workers-ai'];

/** Keys from Cloudflare secrets: the fallback when the vault isn't available. */
export function envKeySet(env: ProviderEnv): KeySet {
  const list = (v?: string) =>
    (v ?? '')
      .split(',')
      .map((k) => k.trim())
      .filter(Boolean)
      .map((key) => ({ key }));
  return {
    order: DEFAULT_ORDER,
    keys: { groq: list(env.GROQ_API_KEY), gemini: list(env.GEMINI_API_KEY) },
  };
}

export type KeyReport = (r: { id: string; ok: boolean; error?: string }) => void;

async function groq(env: ProviderEnv, key: string, x: ModelInput, f: Fetch): Promise<string> {
  const call = (json: boolean) =>
    f('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        model: env.LUMI_GROQ_MODEL || 'openai/gpt-oss-120b',
        messages: [{ role: 'system', content: x.system }, ...x.messages],
        temperature: 0.3,
        max_completion_tokens: x.maxTokens + 400,
        reasoning_effort: 'low',
        ...(json ? { response_format: { type: 'json_object' } } : {}),
      }),
      signal: AbortSignal.timeout(9000),
    });
  let r = await call(true);
  if (r.status === 400) {
    // gpt-oss in JSON mode sometimes fails Groq's JSON check ("json_validate_failed"). Groq returns
    // what the model wrote as failed_generation; parseModel can usually read it. Otherwise retry
    // once without JSON mode (the prompt still asks for JSON).
    const e = (await r.json().catch(() => null)) as {
      error?: { code?: string; failed_generation?: string; message?: string };
    } | null;
    if (e?.error?.code === 'json_validate_failed' && e.error.failed_generation?.trim())
      return e.error.failed_generation;
    if (e?.error?.code !== 'json_validate_failed')
      throw new Error(
        `groq 400 ${(e?.error?.code || e?.error?.message || '').slice(0, 60)}`.trim(),
      );
    r = await call(false);
  }
  if (!r.ok) throw new Error(`groq ${r.status}`);
  const j = (await r.json()) as { choices?: { message?: { content?: string } }[] };
  const t = j.choices?.[0]?.message?.content;
  if (!t) throw new Error('groq empty');
  return t;
}

async function gemini(env: ProviderEnv, key: string, x: ModelInput, f: Fetch): Promise<string> {
  const model = env.LUMI_GEMINI_MODEL || 'gemini-3.5-flash-lite';
  const send = () =>
    f(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      headers: { 'x-goog-api-key': key, 'content-type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: x.system }] },
        contents: x.messages.map((m) => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.content }],
        })),
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: x.maxTokens + 400,
          responseMimeType: 'application/json',
        },
      }),
      signal: AbortSignal.timeout(10000),
    });
  let r = await send();
  // 503 means Google's model is busy for a moment: one short retry usually gets through.
  if (r.status === 503) {
    await new Promise((ok) => setTimeout(ok, 700));
    r = await send();
  }
  if (!r.ok) throw new Error(`gemini ${r.status}`);
  const j = (await r.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const t = j.candidates?.[0]?.content?.parts
    ?.map((p) => p.text ?? '')
    .join('')
    .trim();
  if (!t) throw new Error('gemini empty');
  return t;
}

async function workersAi(env: ProviderEnv, x: ModelInput): Promise<string> {
  if (!env.AI) throw new Error('no-binding');
  const out = (await Promise.race([
    env.AI.run('@cf/meta/llama-3.3-70b-instruct-fp8-fast', {
      messages: [{ role: 'system', content: x.system }, ...x.messages],
      max_tokens: x.maxTokens,
      temperature: 0.3,
    }),
    new Promise((_, no) => setTimeout(() => no(new Error('ai timeout')), 15000)),
  ])) as { response?: unknown };
  const t = typeof out?.response === 'string' ? out.response : JSON.stringify(out?.response ?? '');
  if (!t || t === '""') throw new Error('ai empty');
  return t;
}

const CALLERS: Record<string, typeof groq> = { groq, gemini };

export async function complete(
  env: ProviderEnv,
  x: ModelInput,
  f: Fetch = fetch,
  set: KeySet = envKeySet(env),
  report?: KeyReport,
): Promise<{ text: string; via: string } | null> {
  for (const provider of set.order.length ? set.order : DEFAULT_ORDER) {
    if (provider === 'workers-ai') {
      try {
        return { text: await workersAi(env, x), via: 'workers-ai' };
      } catch (e) {
        const msg = e instanceof Error ? e.message : 'error';
        if (msg !== 'no-binding') console.warn(`[lumi] workers-ai failed: ${msg}`);
      }
      continue;
    }
    const call = CALLERS[provider];
    if (!call) continue;
    for (const [i, k] of (set.keys[provider] ?? []).entries()) {
      try {
        const text = await call(env, k.key, x, f);
        if (k.id) report?.({ id: k.id, ok: true });
        return { text, via: `${provider}#${i + 1}` };
      } catch (e) {
        const msg = e instanceof Error ? e.message : 'error';
        if (k.id) report?.({ id: k.id, ok: false, error: msg });
        console.warn(`[lumi] ${provider} key ${i + 1} failed: ${msg}`);
      }
    }
  }
  return null;
}
