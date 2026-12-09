import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('cloudflare:email', () => ({ EmailMessage: class { constructor(public from: string, public to: string, public raw: string) {} } }));
const { default: worker } = await import('../../worker/index.js');

const sent: unknown[] = [];
const env = {
  TURNSTILE_SECRET: 's',
  MAIL_TO: 'me@example.com',
  LIMIT: { limit: async () => ({ success: true }) },
  MAIL: { send: async (m: unknown) => { sent.push(m); } },
};
const post = (fields: Record<string, string>) => {
  const body = new FormData();
  for (const [k, v] of Object.entries({ name: 'Ada', email: 'ada@x.se', message: 'Hej', ...fields })) body.set(k, v);
  return new Request('https://antonwester.se/api/contact', { method: 'POST', headers: { Accept: 'application/json', Origin: 'https://antonwester.se' }, body });
};

describe('POST /api/contact', () => {
  afterEach(() => { sent.length = 0; vi.unstubAllGlobals(); });

  it('mails nothing without a passed Turnstile check', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Response.json({ success: false })));
    expect((await worker.fetch(post({}), env as never)).status).toBe(403);
    expect(sent).toHaveLength(0);
  });

  it('mails the owner when the check passes', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Response.json({ success: true })));
    expect((await worker.fetch(post({ 'cf-turnstile-response': 'ok' }), env as never)).status).toBe(200);
    expect(sent).toHaveLength(1);
  });
});
