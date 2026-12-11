// antonwester.se: static assets, POST /api/contact, which mails the contact form to MAIL_TO through Cloudflare Email Routing,
// POST /api/chat, the site chat, and the booking API (GET /api/booking/slots, POST /api/booking, see worker/booking.js).
import { EmailMessage } from 'cloudflare:email';
import { respond } from './chat.js';
import { book, checkTurnstile, slots } from './booking.js';
import { buildMessage, FROM, isBlocked, ORIGIN, readSubmission } from './mail.js';

// static pages get a content security policy and frame protection (added after the site audit found neither)
const CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/chat') return chat(request, env);
    if (url.pathname === '/api/booking/slots' || url.pathname === '/api/booking') {
      const isSlots = url.pathname === '/api/booking/slots';
      const method = isSlots ? 'GET' : 'POST';
      if (request.method !== method) return new Response('Method not allowed', { status: 405, headers: { Allow: method } });
      return isSlots ? slots(request, env) : book(request, env, (from, to, raw) => env.MAIL.send(new EmailMessage(from, to, raw)));
    }
    if (url.pathname !== '/api/contact') {
      const res = await env.ASSETS.fetch(request);
      const headers = new Headers(res.headers);
      headers.set('Content-Security-Policy', CSP);
      headers.set('X-Frame-Options', 'DENY');
      return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
    }
    if (request.method !== 'POST') return new Response('Method not allowed', { status: 405, headers: { Allow: 'POST' } });

    const wantsJson = (request.headers.get('Accept') ?? '').includes('application/json');
    // without JS the browser shows this answer itself, so it is a small page in both languages
    const page = (ok, status) => new Response(
      `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>antonwester.se</title><p>${ok
        ? 'Tack, meddelandet är skickat. / Thanks, your message is on its way.'
        : 'Det gick inte att skicka. Mejla contact@antonwester.se. / It could not be sent. Email contact@antonwester.se.'}</p><p><a href="/">antonwester.se</a></p>`,
      { status, headers: { 'Content-Type': 'text/html; charset=utf-8' } },
    );
    const reply = (ok, status = ok ? 200 : 400) => (wantsJson ? Response.json({ success: ok }, { status }) : page(ok, status));

    const origin = request.headers.get('Origin');
    if (origin && origin !== ORIGIN) return reply(false, 403);
    const { success } = await env.LIMIT.limit({ key: request.headers.get('CF-Connecting-IP') ?? 'unknown' });
    if (!success) return reply(false, 429);

    let form;
    try { form = await request.formData(); } catch { return reply(false); }
    const result = readSubmission(form);
    // a filled honeypot is a bot even when the other fields are garbage; same answer as a person so it learns nothing
    if (result.spam) return reply(true);
    const rawEmail = form.get('email');
    // a known sender too, including when the rest of the form would have been rejected
    if (typeof rawEmail === 'string' && isBlocked(rawEmail, env.BLOCKED_SENDERS)) return reply(true);
    if (result.error) return reply(false);
    // inbox-warming bots fill the form like a person, so only Turnstile's check stops them; without JavaScript the answer points to the address
    const human = await checkTurnstile(request, env, form);
    // a failed check is the visitor (403); unavailable is our side, the same class of failure as mail (502)
    if (human === 'unavailable') return reply(false, 502);
    if (human !== 'ok') return reply(false, 403);

    const subject = `${result.fields.inquiry || 'Förfrågan'} från ${result.fields.name}`;
    const raw = buildMessage(result.fields, { from: FROM, to: env.MAIL_TO, subject, id: crypto.randomUUID(), date: new Date() });
    try {
      await env.MAIL.send(new EmailMessage(FROM, env.MAIL_TO, raw));
    } catch (error) {
      console.error('contact mail failed', error);
      return reply(false, 502);
    }
    return reply(true);
  },
};

/** POST /api/chat { message, locale, asked } → one chat turn; see worker/chat.js. */
async function chat(request, env) {
  if (request.method !== 'POST') return new Response('Method not allowed', { status: 405, headers: { Allow: 'POST' } });
  const origin = request.headers.get('Origin');
  if (origin && origin !== new URL(request.url).origin) return Response.json({ kind: 'contact' }, { status: 403 });
  const { success } = await env.CHAT_LIMIT.limit({ key: request.headers.get('CF-Connecting-IP') ?? 'unknown' });
  if (!success) return Response.json({ kind: 'contact' }, { status: 429 });

  let body;
  try {
    const raw = await request.text();
    if (raw.length > 4000) return Response.json({ kind: 'contact' }, { status: 413 });
    body = JSON.parse(raw);
  } catch { return Response.json({ kind: 'contact' }, { status: 400 }); }
  return Response.json(await respond(body, env), { headers: { 'Cache-Control': 'no-store' } });
}
