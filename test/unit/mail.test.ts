import { describe, expect, it } from 'vitest';
import { buildMessage, isBlocked, readSubmission } from '../../worker/mail.js';

const form = (fields: Record<string, string>) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(fields)) f.set(k, v);
  return f;
};
const valid = { name: 'Åsa Öberg', email: 'asa@example.se', message: 'Hej!\nVi vill automatisera fakturor.', inquiry: 'AI-utveckling' };

describe('contact mail', () => {
  it('reads a valid submission', () => {
    const r = readSubmission(form(valid));
    expect(r.error).toBeUndefined();
    expect(r.spam).toBe(false);
    expect(r.fields?.name).toBe('Åsa Öberg');
  });

  it('rejects a missing message, a bad address and a header injection', () => {
    expect(readSubmission(form({ ...valid, message: ' ' })).error).toBeDefined();
    expect(readSubmission(form({ ...valid, email: 'nope' })).error).toBeDefined();
    expect(readSubmission(form({ ...valid, email: 'a@b.se\r\nBcc: x@y.se' })).error).toBeDefined();
    expect(readSubmission(form({ ...valid, message: 'x'.repeat(5001) })).error).toBeDefined();
  });

  it('flags a filled honeypot as spam', () => {
    expect(readSubmission(form({ ...valid, _honey: 'bot' })).spam).toBe(true);
  });

  it('matches blocked senders by whole address, case ignored', () => {
    const list = 'spam@gmail.com, other@gmail.com';
    expect(isBlocked('Spam@Gmail.com', list)).toBe(true);
    expect(isBlocked('other@gmail.com', list)).toBe(true);
    expect(isBlocked('notspam@gmail.com', list)).toBe(false);
    expect(isBlocked('asa@example.se')).toBe(false);
  });

  it('builds a UTF-8 message with Reply-To set to the sender', () => {
    const { fields } = readSubmission(form(valid));
    const raw = buildMessage(fields!, { from: 'form@antonwester.se', to: 'me@example.com', subject: 'Förfrågan från Åsa', id: 'abc', date: new Date(0) });
    const [head, body] = raw.split('\r\n\r\n');
    expect(head).toContain('Reply-To: asa@example.se');
    expect(head).toContain('To: me@example.com');
    const subject = head!.match(/Subject: =\?UTF-8\?B\?(.+)\?=/)![1]!;
    expect(new TextDecoder().decode(Uint8Array.from(atob(subject), (c) => c.charCodeAt(0)))).toBe('Förfrågan från Åsa');
    const text = new TextDecoder().decode(Uint8Array.from(atob(body!.replace(/\r\n/g, '')), (c) => c.charCodeAt(0)));
    expect(text).toContain('Namn: Åsa Öberg');
    expect(text).toContain('Meddelande:\nHej!\nVi vill automatisera fakturor.');
    expect(body!.split('\r\n').every((line) => line.length <= 76)).toBe(true);
  });

  it('rejects each field at its own limit, and a missing name', () => {
    expect(readSubmission(form({ ...valid, name: 'n'.repeat(201) })).error).toBe('name is too long');
    expect(readSubmission(form({ ...valid, name: 'n'.repeat(200) })).error).toBeUndefined();
    expect(readSubmission(form({ ...valid, email: `${'a'.repeat(250)}@b.se` })).error).toBe('email is too long');
    expect(readSubmission(form({ ...valid, email: `${'a'.repeat(249)}@x.se` })).error).toBeUndefined();
    expect(readSubmission(form({ ...valid, company: 'c'.repeat(201) })).error).toBe('company is too long');
    expect(readSubmission(form({ ...valid, inquiry: 'i'.repeat(201) })).error).toBe('inquiry is too long');
    expect(readSubmission(form({ ...valid, estimate: 'e'.repeat(4001) })).error).toBe('estimate is too long');
    expect(readSubmission(form({ ...valid, name: ' ' })).error).toBe('name and message are required');
  });

  it('puts company on one line and the estimate in its own block, and skips blanks', () => {
    expect(readSubmission(form({ ...valid, company: '   ' })).fields?.company).toBe('');
    const { fields } = readSubmission(form({ ...valid, company: 'Firma AB', estimate: '640 h', inquiry: '' }));
    const raw = buildMessage(fields!, { from: 'form@antonwester.se', to: 'me@example.com', subject: 'Hej', id: 'abc', date: new Date(0) });
    const [head, body] = raw.split('\r\n\r\n');
    const text = new TextDecoder().decode(Uint8Array.from(atob(body!.replace(/\r\n/g, '')), (c) => c.charCodeAt(0)));
    expect(text).toContain('Företag: Firma AB');
    expect(text).toContain('Uppskattning:\n640 h');
    expect(text).not.toContain('Gäller');
    expect(head).toContain('From: antonwester.se <form@antonwester.se>');
    expect(head).toContain('Message-ID: <abc@antonwester.se>');
    expect(head).toContain(`Date: ${new Date(0).toUTCString()}`);
  });
});
