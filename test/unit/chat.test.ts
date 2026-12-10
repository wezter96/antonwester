import { describe, expect, it, vi } from 'vitest';
import { home } from '../../src/content/home';
import { isSmallTalk, matchQuestion } from '../../src/lib/chat-match';
import { chatTopics } from '../../src/lib/chat-tree';
import { complete, plainText, providers, respond, sanitize, systemPrompt } from '../../worker/chat.js';

const ok = (content: string) => new Response(JSON.stringify({ choices: [{ message: { content } }] }));
const msgs = [{ role: 'user', content: 'Hej' }];

describe('chat tree', () => {
  it('is built from the site FAQs, with unique ids', () => {
    const ids = chatTopics('sv').flatMap((t) => t.questions.map((q) => q.id));
    expect(new Set(ids).size).toBe(ids.length);
    expect(chatTopics('sv')[0].questions[0].answer).toBe(home.sv.faq[0].a);
  });
  it('matches a reworded FAQ question and leaves the rest to the AI', () => {
    expect(matchQuestion('vad kostar en kartläggning', 'sv')?.id).toBe('faq-0');
    expect(matchQuestion('vad kostar en kartläggning', 'sv', ['faq-0'])).toBeNull();
    expect(matchQuestion('kan ni laga min cykel', 'sv')).toBeNull();
    expect(matchQuestion('Vad är en AI-agent?', 'sv')).toBeNull();
    expect(matchQuestion('Kan AI hjälpa vår lagerhantering?', 'sv')).toBeNull();
    expect(matchQuestion('Do you work remotely?', 'en')?.question).toBe('Do you work on site or remotely?');
    expect(isSmallTalk('Hej!')).toBe(true);
  });
});

describe('chat worker', () => {
  it('cleans input and output', () => {
    expect(sanitize('  hej\n\tdär\u0000 ')).toBe('hej där');
    expect(sanitize(42)).toBe('');
    expect(sanitize('a'.repeat(700))).toHaveLength(600);
    expect(sanitize('abcdef', 3)).toBe('abc');
    expect(plainText('**Ja**, Anton kan.\n- en sak')).toBe('Ja, Anton kan. en sak');
    expect(plainText('före ```js\nkod``` efter')).toBe('före efter');
    expect(plainText('y'.repeat(1000))).toHaveLength(900);
  });
  it('grounds the prompt in the site content', () => {
    expect(systemPrompt('sv')).toContain('contact@antonwester.se');
    expect(systemPrompt('sv')).toContain('lokala AI-modeller');
    expect(systemPrompt('sv')).toContain('svenska');
    expect(systemPrompt('en')).toContain('engelska');
    expect(systemPrompt('en')).toContain('/en/book/');
  });
  it('tries Gemini, then Groq, then Vercel, and skips providers without a key', () => {
    expect(providers({}).map((p) => p.id)).toEqual([]);
    expect(providers({ GROQ_API_KEY: 'g', AI_GATEWAY_API_KEY: 'v' }).map((p) => p.id)).toEqual(['groq', 'vercel']);
    expect(providers({ GEMINI_API_KEY: 'x', GROQ_API_KEY: 'g' }).map((p) => p.id)).toEqual(['gemini', 'groq']);
  });
  it('falls through a failing provider, then to Workers AI, then to null', async () => {
    const env = { GROQ_API_KEY: 'g', AI_GATEWAY_API_KEY: 'v' };
    const seq = async (url: RequestInfo | URL) => (String(url).includes('groq') ? new Response('', { status: 429 }) : ok('**Svar**'));
    expect(await complete(env, msgs, { fetchImpl: seq })).toEqual({ text: 'Svar', provider: 'vercel' });
    const down = async () => { throw new Error('down'); };
    expect(await complete({ ...env, AI: { run: async () => ({ response: 'Från CF' }) } }, msgs, { fetchImpl: down })).toEqual({ text: 'Från CF', provider: 'workers-ai' });
    expect(await complete(env, msgs, { fetchImpl: down })).toBeNull();
  });
  it('treats a one-character model answer as no answer and tries the next provider', async () => {
    const env = { GEMINI_API_KEY: 'g', GROQ_API_KEY: 'q' };
    const fetchImpl = async (url: RequestInfo | URL) => (String(url).includes('googleapis') ? ok('x') : ok('Ett svar'));
    expect(await complete(env, msgs, { fetchImpl })).toEqual({ text: 'Ett svar', provider: 'groq' });
  });
  it('sends Groq a low reasoning effort', async () => {
    let body: { model?: string; reasoning_effort?: string } = {};
    const fetchImpl = async (_url: RequestInfo | URL, init?: RequestInit) => {
      body = JSON.parse(String(init?.body));
      return ok('Kort svar');
    };
    expect(await complete({ GROQ_API_KEY: 'g' }, msgs, { fetchImpl })).toEqual({ text: 'Kort svar', provider: 'groq' });
    expect(body).toMatchObject({ model: 'openai/gpt-oss-120b', reasoning_effort: 'low' });
  });
  it('gives up when the time budget is already gone, and still tries Workers AI if no provider is configured', async () => {
    let called = false;
    const fetchImpl = async () => { called = true; return ok('Hej'); };
    const ai = { run: async () => ({ response: 'Från CF' }) };
    expect(await complete({ GEMINI_API_KEY: 'g', AI: ai }, msgs, { fetchImpl, budgetMs: 0 })).toBeNull();
    expect(called).toBe(false);
    expect(await complete({ AI: ai }, msgs, { fetchImpl, budgetMs: 0 })).toEqual({ text: 'Från CF', provider: 'workers-ai' });
  });
  it('reads a Workers AI choice, and returns null when that call fails or is blank', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const down = async () => { throw new Error('down'); };
    const choice = { AI: { run: async () => ({ choices: [{ message: { content: '**Hej**' } }] }) } };
    expect(await complete(choice, msgs, { fetchImpl: down })).toEqual({ text: 'Hej', provider: 'workers-ai' });
    expect(await complete({ AI: { run: async () => { throw new Error('cf'); } } }, msgs, { fetchImpl: down })).toBeNull();
    expect(console.error).toHaveBeenCalled();
    expect(await complete({ AI: { run: async () => ({ response: ' ' }) } }, msgs, { fetchImpl: down })).toBeNull();
    vi.restoreAllMocks();
  });
  it('answers from the tree first, and only calls a model when the tree has nothing', async () => {
    let calls = 0;
    const env = { GROQ_API_KEY: 'g' };
    const fetchImpl = async () => { calls++; return ok('AI-svar'); };
    expect(await respond({ message: 'hej', locale: 'sv' }, env, { fetchImpl })).toEqual({ kind: 'topics' });
    expect(await respond({ message: 'Vad kostar en AI-kartläggning?', locale: 'sv' }, env, { fetchImpl })).toEqual({ kind: 'tree', id: 'faq-0' });
    expect(calls).toBe(0);
    expect(await respond({ message: 'Kan AI hjälpa vår lagerhantering?', locale: 'sv' }, env, { fetchImpl })).toMatchObject({ kind: 'ai', text: 'AI-svar' });
    expect(await respond({ message: 'Kan AI hjälpa vår lagerhantering?', locale: 'sv' }, {}, { fetchImpl })).toEqual({ kind: 'contact' });
  });
  it('treats an empty body or punctuation as small talk', async () => {
    const fetchImpl = async () => ok('no');
    expect(await respond({}, {}, { fetchImpl })).toEqual({ kind: 'topics' });
    expect(await respond({ message: '???', locale: 'en' }, {}, { fetchImpl })).toEqual({ kind: 'topics' });
  });
  it('asks in the visitor’s language, and does not repeat a tree answer already given', async () => {
    let calls = 0;
    let sent: { messages: { content: string }[] } | undefined;
    const fetchImpl = async (_url: RequestInfo | URL, init?: RequestInit) => {
      calls++;
      sent = JSON.parse(String(init?.body));
      return ok('An answer here');
    };
    const env = { GROQ_API_KEY: 'g' };
    const priced = 'Vad kostar en AI-kartläggning?';
    expect(await respond({ message: priced, locale: 'sv', asked: [1, 'faq-0', null] }, env, { fetchImpl })).toMatchObject({ kind: 'ai', provider: 'groq' });
    expect(await respond({ message: priced, locale: 'sv', asked: [...Array(40).fill('other'), 'faq-0'] }, env, { fetchImpl })).toEqual({ kind: 'tree', id: 'faq-0' });
    expect(await respond({ message: 'specialmuttrar i Kiruna', locale: 'en' }, env, { fetchImpl })).toMatchObject({ kind: 'ai' });
    expect(calls).toBe(2);
    expect(sent?.messages[0]?.content).toContain('engelska');
    expect(sent?.messages[1]?.content.startsWith('Visitor')).toBe(true);
  });
});
