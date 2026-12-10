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
    const missing = readSubmission(form({ ...valid, message: ' ' }));
    expect(missing.error).toBeDefined();
    expect(missing.spam).toBe(false);
    expect(readSubmission(form({ ...valid, email: 'nope' })).error).toBeDefined();
    expect(readSubmission(form({ ...valid, email: 'a@b.se\r\nBcc: x@y.se' })).error).toBeDefined();
    expect(readSubmission(form({ ...valid, email: 'a@b.se\0' })).error).toBe('email is not valid');
    expect(readSubmission(form({ ...valid, message: 'x'.repeat(5001) })).error).toBeDefined();
  });

  it('rejects a file input', () => {
    const f = form(valid);
    f.set('message', new File(['hej'], 'a.txt'));
    expect(readSubmission(f).error).toBe('name and message are required');
  });

  it('flags a filled honeypot as spam, including when the other fields fail', () => {
    expect(readSubmission(form({ ...valid, _honey: 'bot' })).spam).toBe(true);
    const broken = readSubmission(form({ ...valid, email: 'nope', _honey: 'bot' }));
    expect(broken.error).toBeDefined();
    expect(broken.spam).toBe(true);
  });

  it('matches blocked senders by whole address, case ignored', () => {
    const list = 'spam@gmail.com, other@gmail.com';
    expect(isBlocked('Spam@Gmail.com', list)).toBe(true);
    expect(isBlocked(' other@gmail.com ', list)).toBe(true);
    expect(isBlocked('notspam@gmail.com', list)).toBe(false);
    expect(isBlocked('spam+x@gmail.com', list)).toBe(false);
    expect(isBlocked('asa@example.se')).toBe(false);
    expect(isBlocked('spam@gmail.com', 'spam@gmail.com,')).toBe(true);
    expect(isBlocked('', '')).toBe(false);
    expect(isBlocked('', 'spam@gmail.com,')).toBe(false);
    expect(isBlocked('spam@gmail.com', null)).toBe(false);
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
});
