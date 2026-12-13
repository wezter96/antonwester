import { countConversion } from './lib/conversions';
const TURNSTILE = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

for (const form of document.querySelectorAll<HTMLFormElement>('form[data-contact]')) {
  const status = form.querySelector<HTMLElement>('[data-form-status]');
  const button = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  const { ajax, sending = '', success = '', error = '', submit = button?.textContent ?? '' } = form.dataset;
  if (!ajax || !window.fetch || !window.FormData) continue;

  const say = (text: string, state: string) => {
    if (!status) return;
    status.textContent = text;
    status.dataset.state = state;
  };

  const message = form.querySelector<HTMLTextAreaElement>('#contact-message');
  message?.addEventListener('input', () => {
    // Programmatically inserting an estimate can exceed the native typing limit.
    message.setCustomValidity(message.value.length > message.maxLength
      ? (document.documentElement.lang === 'sv' ? 'Korta ned meddelandet till 5 000 tecken.' : 'Shorten the message to 5,000 characters.')
      : '');
  });

  // the check loads on the first touch of the form, not with the page
  const box = form.querySelector<HTMLElement>('[data-turnstile]');
  let widget: string | undefined;
  form.addEventListener('focusin', () => {
    if (!box || document.querySelector(`script[src="${TURNSTILE}"]`)) return;
    const script = document.createElement('script');
    script.src = TURNSTILE;
    script.addEventListener('load', () => {
      widget = window.turnstile?.render(box, {
        sitekey: box.dataset.sitekey, language: box.dataset.locale, theme: document.documentElement.dataset.theme ?? 'auto',
      });
    });
    document.head.append(script);
  }, { once: true });

  form.addEventListener('submit', (event) => {
    void (async () => {
      event.preventDefault();
      say(sending, 'sending');
      if (button) { button.disabled = true; button.textContent = sending; }
      try {
        const response = await fetch(ajax, { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form) });
        const result = (await response.json()) as { success?: string | boolean };
        if (!response.ok || String(result.success) === 'false') throw new Error('Contact request failed.');
        form.reset();
        if (message) message.rows = 6;
        say(success, 'success');
        void countConversion('contact-sent');
      } catch (err) {
        console.error('Contact form submission failed.', err);
        say(error, 'error');
      } finally {
        if (button) { button.disabled = false; button.textContent = submit; }
        // a token is good for one post
        if (widget) window.turnstile?.reset(widget);
      }
    })();
  });
}
