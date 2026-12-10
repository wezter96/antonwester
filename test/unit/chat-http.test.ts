import { describe, expect, it, vi } from 'vitest';

vi.mock('cloudflare:email', () => ({ EmailMessage: class { constructor(public from: string, public to: string, public raw: string) {} } }));
const { default: worker } = await import('../../worker/index.js');

function post(url: string, origin: string | null, body = JSON.stringify({ message: 'hej', locale: 'sv' })) {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (origin) headers.Origin = origin;
  return new Request(url, { method: 'POST', headers, body });
}

describe('POST /api/chat', () => {
  it('rate-limits on the connecting IP before it reads a broken body', async () => {
    let key = '';
    const env = { CHAT_LIMIT: { limit: async ({ key: k }: { key: string }) => { key = k; return { success: false }; } } };
    const limited = await worker.fetch(post('https://antonwester.se/api/chat', 'https://antonwester.se', '{'), env as never);
    expect(limited.status).toBe(429);
    expect(await limited.json()).toEqual({ kind: 'contact' });
    expect(key).toBe('unknown');

    const headed = post('https://antonwester.se/api/chat', 'https://antonwester.se', '{');
    headed.headers.set('CF-Connecting-IP', '203.0.113.4');
    const again = await worker.fetch(headed, env as never);
    expect(again.status).toBe(429);
    expect(key).toBe('203.0.113.4');
  });

  it('allows a missing Origin, and an Origin that matches the request host', async () => {
    let calls = 0;
    const env = { CHAT_LIMIT: { limit: async () => { calls++; return { success: true }; } } };
    const missing = await worker.fetch(post('https://preview.example/api/chat', null), env as never);
    expect(missing.status).toBe(200);
    expect(await missing.json()).toEqual({ kind: 'topics' });

    const same = await worker.fetch(post('https://preview.example/api/chat', 'https://preview.example'), env as never);
    expect(same.status).toBe(200);
    expect(same.headers.get('Cache-Control')).toBe('no-store');

    const other = await worker.fetch(post('https://preview.example/api/chat', 'https://antonwester.se'), env as never);
    expect(other.status).toBe(403);
    expect(await other.json()).toEqual({ kind: 'contact' });
    expect(calls).toBe(2);
  });
});
