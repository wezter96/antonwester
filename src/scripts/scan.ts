import type { Locale } from '../content/routes';
import type { Mode, ScanFunction } from '../content/types';
import { estimateMessage, fillTemplate, formatHours, fullTimeWeeks, hoursPerYear } from './lib/scan-math';

interface ScanData {
  functions: ScanFunction[];
  modes: Record<Mode, string>;
  stepModeLabel: string;
  yearBack: string;
  message: { head: string; line: string; total: string };
  locale: Locale;
}

const MODES: Mode[] = ['agent', 'you'];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

for (const tool of document.querySelectorAll<HTMLElement>('[data-scan]')) {
  const dataEl = tool.parentElement?.querySelector('[data-scan-data]') ?? document.querySelector('[data-scan-data]');
  if (!dataEl) continue;
  const data = JSON.parse(dataEl.textContent ?? '{}') as ScanData;
  const list = tool.querySelector<HTMLOListElement>('.steps')!;
  const hours = tool.querySelector<HTMLInputElement>('input[type=range]')!;
  const hoursValue = tool.querySelector<HTMLElement>('[data-hours]');
  const out = tool.querySelector<HTMLElement>('[data-out]')!;
  const live = out.closest<HTMLElement>('[aria-live]');
  const weeks = tool.querySelector<HTMLElement>('[data-weeks]')!;
  const send = tool.querySelector<HTMLAnchorElement>('[data-scan-send]')!;
  const preview = tool.querySelector<HTMLElement>('[data-preview]')!;
  const copy = tool.querySelector<HTMLButtonElement>('[data-copy]')!;
  const status = tool.querySelector<HTMLElement>('[data-copy-status]')!;
  const summary = tool.querySelector<HTMLTextAreaElement>('[data-summary]')!;
  let fnIndex = 0;
  let steps = data.functions[0].steps.map((s) => ({ ...s }));
  let shown = hoursPerYear(Number(hours.value), steps);
  let anim = 0;

  const renderSteps = (animate: boolean) => {
    const stagger = animate && !reduce;
    const items = steps.map((s, i) => {
      const li = document.createElement('li');
      li.className = stagger ? 'step out' : 'step';
      li.dataset.step = '';
      const label = document.createElement('span');
      label.textContent = s.label;
      const seg = document.createElement('span');
      seg.className = 'seg';
      seg.setAttribute('role', 'group');
      seg.setAttribute('aria-label', `${data.stepModeLabel} ${s.label}`);
      for (const m of MODES) {
        const b = document.createElement('button');
        b.type = 'button';
        b.dataset.i = String(i);
        b.dataset.mode = m;
        b.setAttribute('aria-pressed', String(s.mode === m));
        b.textContent = data.modes[m];
        seg.append(b);
      }
      li.append(label, seg);
      return li;
    });
    list.replaceChildren(...items);
    if (stagger) items.forEach((li, i) => setTimeout(() => li.classList.remove('out'), 30 + i * 55));
  };
  const update = () => {
    const h = Number(hours.value);
    if (hoursValue) hoursValue.textContent = String(h);
    const target = hoursPerYear(h, steps);
    preview.textContent = `≈ ${formatHours(target, data.locale)}`;
    status.textContent = '';
    summary.hidden = true;
    weeks.textContent = fillTemplate(data.yearBack, { weeks: fullTimeWeeks(target) });
    cancelAnimationFrame(anim);
    if (reduce) {
      shown = target;
      out.textContent = `≈ ${formatHours(shown, data.locale)}`;
      return;
    }
    const from = shown;
    const t0 = performance.now();
    // screen readers wait for aria-busy to clear, so they announce the final number, not the tween
    live?.setAttribute('aria-busy', 'true');
    const tick = (now: number) => {
      const k = Math.min(1, (now - t0) / 600);
      shown = Math.round(from + (target - from) * (1 - Math.pow(1 - k, 3)));
      out.textContent = `≈ ${formatHours(shown, data.locale)}`;
      if (k < 1) anim = requestAnimationFrame(tick);
      else live?.setAttribute('aria-busy', 'false');
    };
    anim = requestAnimationFrame(tick);
  };

  tool.querySelectorAll<HTMLButtonElement>('[data-fn]').forEach((b, i) => b.addEventListener('click', () => {
    fnIndex = i;
    steps = data.functions[i].steps.map((s) => ({ ...s }));
    tool.querySelectorAll('[data-fn]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    renderSteps(true);
    update();
  }));
  list.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-mode]');
    if (!b) return;
    steps[Number(b.dataset.i)].mode = b.dataset.mode as Mode;
    b.parentElement!.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    update();
  });
  hours.addEventListener('input', update);

  const estimate = () => estimateMessage({
    functionName: data.functions[fnIndex].name, steps, modeLabels: data.modes, hoursPerWeek: Number(hours.value),
    hoursPerYear: hoursPerYear(Number(hours.value), steps), locale: data.locale, template: data.message,
  });

  copy.addEventListener('click', () => {
    const message = estimate();
    const manual = () => {
      summary.value = message;
      summary.hidden = false;
      summary.select();
      status.textContent = copy.dataset.manual ?? '';
    };
    if (!navigator.clipboard) return manual();
    void navigator.clipboard.writeText(message).then(() => {
      summary.hidden = true;
      status.textContent = copy.dataset.copied ?? '';
    }, manual);
  });

  let previous = '';
  send.addEventListener('click', () => {
    const field = document.querySelector<HTMLTextAreaElement>('#contact-message');
    if (!field) return;
    const message = estimate();
    // Replace only our own unchanged text. Keep anything the visitor has written.
    const draft = previous ? field.value.replace(previous, '').trimEnd() : field.value;
    field.value = draft ? `${draft}\n\n${message}` : message;
    previous = message;
    field.rows = Math.max(6, field.value.split('\n').length + 2);
    field.dispatchEvent(new Event('input'));
  });
}
