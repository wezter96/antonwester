// worker/index.js and the www worker. Unit tests call book, slots, and respond directly,
// so they never see a broken dispatch, a dropped content security policy, or a bad apex redirect.
import { afterEach, describe, expect, it, vi } from 'vitest';
import www from '../../cloudflare/www/index.js';

vi.mock('cloudflare:email', () => ({ EmailMessage: class { constructor(public from: string, public to: string, public raw: string) {} } }));
const { default: worker } = await import('../../worker/index.js');

const CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'";
const okLimit = () => ({ limit: async () => ({ success: true }) });

function form(fields: Record<string, string>) {
  const body = new FormData();
  for (const [k, v] of Object.entries(fields)) body.set(k, v);
  return body;
}

afterEach(() => { vi.restoreAllMocks(); });

describe('worker fetch edges', () => {
  it('stamps frame protection on asset responses and keeps their status', async () => {
    const env = {
      ASSETS: {
        fetch: async () => new Response('page', { status: 404, headers: { 'Content-Type': 'text/html', 'X-Asset': 'kept' } }),
      },
    };
    const res = await worker.fetch(new Request('https://antonwester.se/sv/kungalv/'), env as never);
    expect(res.status).toBe(404);
    expect(await res.text()).toBe('page');
    expect(res.headers.get('Content-Type')).toContain('text/html');
    expect(res.headers.get('X-Asset')).toBe('kept');
    expect(res.headers.get('Content-Security-Policy')).toBe(CSP);
    expect(res.headers.get('X-Frame-Options')).toBe('DENY');
  });

  it('dispatches chat, and a foreign Origin never spends the rate limit', async () => {
    let limited = false;
    const env = { CHAT_LIMIT: { limit: async () => { limited = true; return { success: true }; } } };
    const denied = await worker.fetch(new Request('https://antonwester.se/api/chat', {
      method: 'POST',
      headers: { Origin: 'https://evil.example', 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'hej', locale: 'sv' }),
    }), env as never);
    expect(denied.status).toBe(403);
    expect(await denied.json()).toEqual({ kind: 'contact' });
    expect(limited).toBe(false);

    const res = await worker.fetch(new Request('https://antonwester.se/api/chat', {
      method: 'POST',
      headers: { Origin: 'https://antonwester.se', 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'hej', locale: 'sv' }),
    }), { CHAT_LIMIT: okLimit() } as never);
    expect(res.status).toBe(200);
    expect(res.headers.get('Cache-Control')).toBe('no-store');
    expect(await res.json()).toEqual({ kind: 'topics' });
  });

  it('rejects the wrong chat method, an oversized body, and a body that is not JSON', async () => {
    const wrong = await worker.fetch(new Request('https://antonwester.se/api/chat'), {} as never);
    expect(wrong.status).toBe(405);
    expect(wrong.headers.get('Allow')).toBe('POST');

    const env = { CHAT_LIMIT: okLimit() };
    const post = (body: string) => worker.fetch(new Request('https://antonwester.se/api/chat', {
      method: 'POST',
      headers: { Origin: 'https://antonwester.se', 'Content-Type': 'application/json' },
      body,
    }), env as never);
    expect((await post('x'.repeat(4001))).status).toBe(413);
    expect((await post('{')).status).toBe(400);
  });

  it('sends booking to the slot and book handlers, and rejects the other method', async () => {
    const slotsWrong = await worker.fetch(new Request('https://antonwester.se/api/booking/slots', { method: 'POST' }), {} as never);
    expect(slotsWrong.status).toBe(405);
    expect(slotsWrong.headers.get('Allow')).toBe('GET');

    const bookWrong = await worker.fetch(new Request('https://antonwester.se/api/booking'), {} as never);
    expect(bookWrong.status).toBe(405);
    expect(bookWrong.headers.get('Allow')).toBe('POST');

    const slots = await worker.fetch(new Request('https://antonwester.se/api/booking/slots?week=2020-01-06'), { SLOTS_LIMIT: okLimit() } as never);
    expect(slots.status).toBe(200);
    expect(slots.headers.get('Cache-Control')).toBe('no-store');
    expect(await slots.json()).toEqual({ slots: [] });

    const sent: unknown[] = [];
    const booked = await worker.fetch(new Request('https://antonwester.se/api/booking', {
      method: 'POST',
      headers: { Origin: 'https://antonwester.se' },
      body: form({ name: 'Ada', email: 'ada@x.se', message: 'Hej', _honey: 'bot' }),
    }), { BOOK_LIMIT: okLimit(), MAIL: { send: async (m: unknown) => { sent.push(m); } } } as never);
    expect(booked.status).toBe(200);
    expect(await booked.json()).toEqual({ result: 'booked' });
    expect(sent).toHaveLength(0);
  });
});

describe('www redirect', () => {
  it('301s to the apex and keeps the path and query', () => {
    const res = www.fetch(new Request('https://www.antonwester.se/sv/kungalv/?q=1'));
    expect(res.status).toBe(301);
    expect(res.headers.get('Location')).toBe('https://antonwester.se/sv/kungalv/?q=1');
  });

  it('301s the bare host to the apex root', () => {
    const res = www.fetch(new Request('https://www.antonwester.se/'));
    expect(res.status).toBe(301);
    expect(res.headers.get('Location')).toBe('https://antonwester.se/');
  });
});
