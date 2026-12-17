import { flow } from 'spana-test';

export default [
  flow('Reject a non-Monday and recover with an expired booking week', async ({ app }) => {
    await app.openLink('http://127.0.0.1:27416/');
    await app.evaluate(async () => {
      const bad = await fetch('/slots?week=2020-01-07');
      if (bad.status !== 400 || (await bad.json()).error !== 'invalid') throw new Error('Accepted a Tuesday');
      const past = await fetch('/slots?week=2020-01-06');
      const { slots } = await past.json();
      if (!past.ok || !Array.isArray(slots) || slots.length) throw new Error('Offered a past slot');
      if (past.headers.get('cache-control') !== 'no-store') throw new Error('Availability may be cached');
    });
  }),
  flow('Reject booking submissions from an untrusted browser origin', async ({ app }) => {
    await app.openLink('http://127.0.0.1:27416/');
    await app.evaluate(async () => {
      const response = await fetch('/booking', { method: 'POST', body: new FormData() });
      if (response.status !== 403 || (await response.json()).result !== 'forbidden') {
        throw new Error('Booking did not enforce the origin check');
      }
    });
  }),
];
