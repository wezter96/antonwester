import { book, slots } from '../worker/booking.js';

const allow = { limit: async () => ({ success: true }) };
Bun.serve({
  hostname: '127.0.0.1',
  port: 27416,
  fetch(request) {
    if (new URL(request.url).pathname === '/') {
      return new Response('<!doctype html><title>Booking client</title>', {
        headers: { 'Content-Type': 'text/html' },
      });
    }
    if (request.method === 'POST') return book(request, { BOOK_LIMIT: allow }, () => {
      throw new Error('Unexpected email');
    });
    return slots(request, { SLOTS_LIMIT: allow });
  },
});
