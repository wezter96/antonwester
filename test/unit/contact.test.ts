import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('cloudflare:email', () => ({ EmailMessage: class { constructor(public from: string, public to: string, public raw: string) {} } }));
const { default: worker } = await import('../../worker/index.js');

type Mail = { from: string; to: string; raw: string };
type FetchCall = { url: string; body: string };

const sent: Mail[] = [];
const fetches: FetchCall[] = [];
const SITEVERIFY = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

function env(over: Record<string, unknown> = {}) {
  return {
    TURNSTILE_SECRET: 's',
    MAIL_TO: 'me@example.com',
    BLOCKED_SENDERS: 'spam@gmail.com, other@gmail.com',
    LIMIT: { limit: async () => ({ success: true }) },
    MAIL: { send: async (m: Mail) => { sent.push(m); } },
    ...over,
  };
}

function formBody(fields: Record<string, string>) {
  const body = new FormData();
  for (const [k, v] of Object.entries({ name: 'Ada', email: 'ada@x.se', message: 'Hej', 'cf-turnstile-response': 'tok', ...fields })) body.set(k, v);
  return body;
}

async function submit(
  fields: Record<string, string> = {},
  opt: { headers?: Record<string, string | null>; method?: string; raw?: BodyInit; env?: ReturnType<typeof env> } = {},
) {
  const headers: Record<string, string> = { Accept: 'application/json', Origin: 'https://antonwester.se' };
  for (const [k, v] of Object.entries(opt.headers ?? {})) {
    if (v === null) delete headers[k];
    else headers[k] = v;
  }
  const method = opt.method ?? 'POST';
  const res = await worker.fetch(new Request('https://antonwester.se/api/contact', {
    method,
    headers,
    ...(method === 'GET' ? {} : { body: opt.raw ?? formBody(fields) }),
  }), (opt.env ?? env()) as never);
  const type = res.headers.get('Content-Type') ?? '';
  const payload = type.includes('application/json') ? await res.json() : await res.text();
  return { status: res.status, payload, type, allow: res.headers.get('Allow') };
}

function decodeMail(raw: string) {
  const [head, body] = raw.split('\r\n\r\n');
  const subject = head?.match(/Subject: =\?UTF-8\?B\?(.+)\?=/)?.[1] ?? '';
  const text = (b64: string) => new TextDecoder().decode(Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)));
  return { head: head ?? '', subject: text(subject), body: text((body ?? '').replace(/\r\n/g, '')) };
}

beforeEach(() => {
  sent.length = 0;
  fetches.length = 0;
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
    const raw = init?.body;
    fetches.push({ url: String(url), body: raw instanceof URLSearchParams ? raw.toString() : '' });
    return Response.json({ success: true });
  }));
});
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe('POST /api/contact', () => {
  it('allows only POST', async () => {
    const res = await submit({}, { method: 'GET' });
    expect(res.status).toBe(405);
    expect(res.allow).toBe('POST');
    expect(sent).toHaveLength(0);
  });

  it('rejects a foreign Origin before the rate limit', async () => {
    let limited = false;
    const e = env({ LIMIT: { limit: async () => { limited = true; return { success: true }; } } });
    const res = await submit({ _honey: 'x' }, { headers: { Origin: 'https://evil.example' }, env: e });
    expect(res.status).toBe(403);
    expect(res.payload).toEqual({ success: false });
    expect(limited).toBe(false);
    expect(fetches).toHaveLength(0);
    expect(sent).toHaveLength(0);
  });

  it('accepts a missing Origin and still checks Turnstile', async () => {
    const res = await submit({}, { headers: { Origin: null, 'CF-Connecting-IP': '203.0.113.9' } });
    expect(res.status).toBe(200);
    expect(fetches).toHaveLength(1);
    expect(sent).toHaveLength(1);
  });

  it('rate-limits before the block list can pretend success', async () => {
    const res = await submit({ email: 'spam@gmail.com' }, { env: env({ LIMIT: { limit: async () => ({ success: false }) } }) });
    expect(res.status).toBe(429);
    expect(res.payload).toEqual({ success: false });
    expect(fetches).toHaveLength(0);
    expect(sent).toHaveLength(0);
  });

  it('400 when the body is not a form', async () => {
    const res = await submit({}, {
      raw: '{',
      headers: { 'Content-Type': 'application/json' },
    });
    expect(res.status).toBe(400);
    expect(res.payload).toEqual({ success: false });
    expect(sent).toHaveLength(0);
  });

  it('400 for a missing message or a control character in the address, and does not call Turnstile', async () => {
    expect((await submit({ message: ' ' })).status).toBe(400);
    expect((await submit({ email: 'ada@x.se\0' })).status).toBe(400);
    expect(fetches).toHaveLength(0);
    expect(sent).toHaveLength(0);
  });

  it.each([
    ['filled', { _honey: 'bot' }],
    ['whitespace', { _honey: ' ' }],
    ['filled and invalid', { _honey: 'bot', email: 'nope' }],
  ])('honeypot (%s) answers success and skips Turnstile', async (_label, fields) => {
    const res = await submit(fields);
    expect(res.status).toBe(200);
    expect(res.payload).toEqual({ success: true });
    expect(fetches).toHaveLength(0);
    expect(sent).toHaveLength(0);
  });

  it('a blocked sender gets success and no mail, even with a too-long message', async () => {
    const tooLong = await submit({ email: 'Spam@Gmail.com', message: 'x'.repeat(5001) });
    expect(tooLong).toMatchObject({ status: 200, payload: { success: true } });
    const listed = await submit({ email: ' other@gmail.com ' });
    expect(listed.status).toBe(200);
    expect(fetches).toHaveLength(0);
    expect(sent).toHaveLength(0);
  });

  it('mails a plus-address that is not itself listed', async () => {
    const res = await submit({ email: 'spam+x@gmail.com' });
    expect(res.status).toBe(200);
    expect(sent).toHaveLength(1);
    expect(fetches[0]?.url).toBe(SITEVERIFY);
  });

  it('mails nothing without a passed Turnstile check', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Response.json({ success: false, 'error-codes': ['timeout-or-duplicate'] })));
    const res = await submit();
    expect(res.status).toBe(403);
    expect(res.payload).toEqual({ success: false });
    expect(sent).toHaveLength(0);
    expect(console.error).not.toHaveBeenCalled();
  });

  it.each([
    ['a network error', async () => { throw new Error('net'); }],
    ['a non-2xx siteverify', async () => new Response('no', { status: 500 })],
    ['a bad secret', async () => Response.json({ success: false, 'error-codes': ['invalid-input-secret'] })],
    ['a body that is not json', async () => new Response('nope', { status: 200 })],
  ])('Turnstile %s is a 502 and sends no mail', async (_label, siteverify) => {
    vi.stubGlobal('fetch', vi.fn(siteverify));
    const res = await submit();
    expect(res.status).toBe(502);
    expect(res.payload).toEqual({ success: false });
    expect(sent).toHaveLength(0);
    expect(console.error).toHaveBeenCalled();
  });

  it('an unset TURNSTILE_SECRET is a 502 and does not call siteverify', async () => {
    const res = await submit({}, { env: env({ TURNSTILE_SECRET: undefined }) });
    expect(res.status).toBe(502);
    expect(fetches).toHaveLength(0);
    expect(sent).toHaveLength(0);
    expect(console.error).toHaveBeenCalledWith(expect.stringContaining('TURNSTILE_SECRET'));
  });

  it('a mail failure is a 502 and is logged', async () => {
    const res = await submit({}, { env: env({ MAIL: { send: async () => { throw new Error('mail'); } } }) });
    expect(res.status).toBe(502);
    expect(res.payload).toEqual({ success: false });
    expect(console.error).toHaveBeenCalledWith('contact mail failed', expect.any(Error));
  });

  it('mails the owner when the check passes', async () => {
    const res = await submit({ inquiry: '' }, { headers: { 'CF-Connecting-IP': '203.0.113.9' } });
    expect(res).toMatchObject({ status: 200, payload: { success: true } });
    expect(fetches).toEqual([{
      url: SITEVERIFY,
      body: 'secret=s&response=tok&remoteip=203.0.113.9',
    }]);
    expect(sent).toHaveLength(1);
    expect(sent[0]).toMatchObject({ from: 'form@antonwester.se', to: 'me@example.com' });
    const mail = decodeMail(sent[0]!.raw);
    expect(mail.head).toContain('Reply-To: ada@x.se');
    expect(mail.subject).toBe('Förfrågan från Ada');
    expect(mail.body).toContain('Meddelande:\nHej');
    expect(mail.body).not.toContain('Företag');
    expect(console.error).not.toHaveBeenCalled();
  });

  it('without JavaScript, success and failure are the small HTML page', async () => {
    const ok = await submit({ _honey: 'bot' }, { headers: { Accept: null } });
    expect(ok.status).toBe(200);
    expect(ok.type).toContain('text/html');
    expect(ok.payload).toContain('Tack, meddelandet är skickat.');

    vi.stubGlobal('fetch', vi.fn(async () => Response.json({ success: false })));
    const denied = await submit({}, { headers: { Accept: 'text/html' } });
    expect(denied.status).toBe(403);
    expect(denied.type).toContain('text/html');
    expect(denied.payload).toContain('contact@antonwester.se');
    expect(sent).toHaveLength(0);
  });
});
