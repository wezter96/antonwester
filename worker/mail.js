// Turns a contact form submission into a plain-text email, or says why it cannot.

export const FROM = 'form@antonwester.se';
export const ORIGIN = 'https://antonwester.se';

const LIMITS = { name: 200, email: 254, company: 200, inquiry: 200, estimate: 4000, message: 5000 };
const LABELS = { name: 'Namn', email: 'E-post', company: 'Företag', inquiry: 'Gäller', estimate: 'Uppskattning', message: 'Meddelande' };
const EMAIL = /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/;
// \s does not cover NUL and the other non-space controls, which must not reach Reply-To
// oxlint-disable-next-line no-control-regex -- the range is the control characters this rejects
const CONTROLS = /[\u0000-\u001F\u007F]/;

/** A file input is not a name or a message. */
function fieldText(form, key) {
  const value = form.get(key);
  return typeof value === 'string' ? value : '';
}

/** @param {FormData} form */
export function readSubmission(form) {
  // present on errors too, so the contact handler can answer a bot before describing what failed
  const spam = fieldText(form, '_honey') !== '';
  /** @type {Record<string, string>} */
  const fields = {};
  for (const key of Object.keys(LIMITS)) {
    const value = fieldText(form, key).trim();
    if (value.length > LIMITS[key]) return { error: `${key} is too long`, spam };
    fields[key] = value;
  }
  if (!fields.name || !fields.message) return { error: 'name and message are required', spam };
  // the address goes into Reply-To, so a line break or a control character would let a sender add headers
  if (CONTROLS.test(fields.email) || !EMAIL.test(fields.email)) return { error: 'email is not valid', spam };
  return { fields, spam };
}

/**
 * True when `email` is on the comma-separated `blocked` list (BLOCKED_SENDERS in wrangler.jsonc), case ignored.
 * @param {unknown} [blocked]
 */
export function isBlocked(email, blocked = '') {
  // a missing list must not throw, and a blank entry from a trailing comma must not match a blank address
  if (typeof blocked !== 'string') return false;
  const address = String(email ?? '').trim().toLowerCase();
  if (!address) return false;
  return blocked.split(',').some((entry) => entry.trim().toLowerCase() === address);
}

/** UTF-8 to base64, without Buffer (the Worker runs without nodejs_compat). */
function base64(text) {
  let binary = '';
  for (const byte of new TextEncoder().encode(text)) binary += String.fromCharCode(byte);
  return btoa(binary);
}

/**
 * @param {Record<string, string>} fields
 * @param {{ from: string; to: string; subject: string; id: string; date: Date }} envelope
 */
export function buildMessage(fields, { from, to, subject, id, date }) {
  const body = Object.entries(LABELS)
    .filter(([key]) => fields[key])
    .map(([key, label]) => (key === 'message' || key === 'estimate' ? `${label}:\n${fields[key]}` : `${label}: ${fields[key]}`))
    .join('\n\n');
  return [
    `From: antonwester.se <${from}>`,
    `To: ${to}`,
    `Reply-To: ${fields.email}`,
    `Subject: =?UTF-8?B?${base64(subject)}?=`,
    `Message-ID: <${id}@antonwester.se>`,
    `Date: ${date.toUTCString()}`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=utf-8',
    'Content-Transfer-Encoding: base64',
    '',
    base64(body).replace(/.{76}/g, '$&\r\n'),
  ].join('\r\n');
}
