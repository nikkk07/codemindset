/**
 * The models behind Lumi, fastest first. Each call has a hard timeout; any failure (missing key,
 * rate limit, error, slow answer) moves on to the next one. Keys are Cloudflare secrets.
 *
 * 1. Groq, openai/gpt-oss-120b (about 500 tokens/s). Secret: GROQ_API_KEY.
 * 2. Google Gemini, gemini-3.5-flash-lite. Secret: GEMINI_API_KEY.
 * 3. Cloudflare Workers AI, Llama 3.3 70B fp8-fast (free daily allowance). Binding: AI.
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

async function groq(env: ProviderEnv, x: ModelInput, f: Fetch): Promise<string> {
  if (!env.GROQ_API_KEY) throw new Error('no-key');
  const r = await f('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { authorization: `Bearer ${env.GROQ_API_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      model: env.LUMI_GROQ_MODEL || 'openai/gpt-oss-120b',
      messages: [{ role: 'system', content: x.system }, ...x.messages],
      temperature: 0.3,
      max_completion_tokens: x.maxTokens + 400,
      reasoning_effort: 'low',
      response_format: { type: 'json_object' },
    }),
    signal: AbortSignal.timeout(9000),
  });
  if (!r.ok) throw new Error(`groq ${r.status}`);
  const j = (await r.json()) as { choices?: { message?: { content?: string } }[] };
  const t = j.choices?.[0]?.message?.content;
  if (!t) throw new Error('groq empty');
  return t;
}

async function gemini(env: ProviderEnv, x: ModelInput, f: Fetch): Promise<string> {
  if (!env.GEMINI_API_KEY) throw new Error('no-key');
  const model = env.LUMI_GEMINI_MODEL || 'gemini-3.5-flash-lite';
  const r = await f(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: 'POST',
      headers: { 'x-goog-api-key': env.GEMINI_API_KEY, 'content-type': 'application/json' },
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
    },
  );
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

export async function complete(
  env: ProviderEnv,
  x: ModelInput,
  f: Fetch = fetch,
): Promise<{ text: string; via: string } | null> {
  const chain: [string, () => Promise<string>][] = [
    ['groq', () => groq(env, x, f)],
    ['gemini', () => gemini(env, x, f)],
    ['workers-ai', () => workersAi(env, x)],
  ];
  for (const [via, run] of chain) {
    try {
      return { text: await run(), via };
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'error';
      if (msg !== 'no-key' && msg !== 'no-binding') console.warn(`[lumi] ${via} failed: ${msg}`);
    }
  }
  return null;
}
