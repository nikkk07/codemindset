import { afterEach, describe, expect, it, vi } from 'vitest';
import { routeCrmThroughBinding } from '../../lib/crm-binding';

afterEach(() => vi.unstubAllGlobals());

describe('CRM service binding', () => {
  it('sends CRM calls through the binding and everything else to the internet', async () => {
    const net = vi.fn(async () => new Response('net'));
    vi.stubGlobal('fetch', net);
    const crm = {
      fetch: vi.fn(async (r: Request) => new Response(`crm ${new URL(r.url).pathname}`)),
    };
    routeCrmThroughBinding({
      CRM: crm,
      CRM_URL: 'https://crm-codemindset.codemindset.workers.dev',
    });
    const a = await fetch('https://crm-codemindset.codemindset.workers.dev/api/v1/leads', {
      method: 'POST',
      body: '{}',
    });
    expect(await a.text()).toBe('crm /api/v1/leads');
    expect(await (await fetch('https://api.groq.com/x')).text()).toBe('net');
    expect(crm.fetch).toHaveBeenCalledOnce();
    expect(net).toHaveBeenCalledOnce();
  });
});
