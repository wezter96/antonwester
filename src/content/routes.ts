export type Locale = 'sv' | 'en';
export const LOCALES: readonly Locale[] = ['sv', 'en'];
export const SITE_URL = 'https://antonwester.se';

export const SERVICE_IDS = ['assessment', 'development', 'agents', 'automation', 'operations', 'cto'] as const;
export type ServiceId = (typeof SERVICE_IDS)[number];

// every case gets its own page and a row on the home page, in this order
export const CASE_IDS = ['openaudit', 'sokhem', 'webnu', 'wez', 'copyset'] as const;
export type CaseId = (typeof CASE_IDS)[number];

export const GUIDE_IDS = ['rtx5090', 'lighthouse', 'mcp-server', 'ai-agents', 'rag', 'local-ai', 'ai-automation', 'ai-evaluation', 'value-pricing'] as const;
export type GuideId = (typeof GUIDE_IDS)[number];

export const CITY_IDS = [
  'stenungsund', 'ale', 'kungalv', 'partille', 'trollhattan', 'kungsbacka', 'boras', 'varberg',
] as const;
export type CityId = (typeof CITY_IDS)[number];

export type PageRef =
  | { kind: 'home' }
  | { kind: 'book' }
  | { kind: 'privacy' }
  | { kind: 'about' }
  | { kind: 'prices' }
  | { kind: 'blood' }
  | { kind: 'guideIndex' }
  | { kind: 'service'; id: ServiceId }
  | { kind: 'case'; id: CaseId }
  | { kind: 'guide'; id: GuideId }
  | { kind: 'city'; id: CityId };

export type SlugPage = Extract<PageRef, { kind: 'service' | 'city' }>;

const SERVICE_SLUGS: Record<ServiceId, Record<Locale, string>> = {
  assessment: { sv: 'ai-kartlaggning', en: 'ai-assessment' },
  development: { sv: 'ai-utveckling', en: 'ai-development' },
  agents: { sv: 'ai-agenter', en: 'ai-agents' },
  automation: { sv: 'ai-automation', en: 'ai-automation' },
  operations: { sv: 'drift-och-forvaltning', en: 'hosting-and-maintenance' },
  cto: { sv: 'fractional-cto', en: 'fractional-cto' },
};

export const GUIDE_SLUGS: Record<GuideId, Record<Locale, string>> = {
  'mcp-server': { sv: 'bygg-en-mcp-server', en: 'build-an-mcp-server' },
  'ai-agents': { sv: 'ai-agenter-som-fungerar', en: 'ai-agents-that-work' },
  rag: { sv: 'ai-som-svarar-ur-dokument', en: 'ai-answers-from-documents' },
  rtx5090: { sv: 'rtx-5090-lokala-ai-modeller', en: 'rtx-5090-local-ai-benchmarks' },
  lighthouse: { sv: 'lokal-ai-mot-molnet-threejs', en: 'local-vs-cloud-threejs' },
  'local-ai': { sv: 'lokala-ai-modeller', en: 'local-ai-models' },
  'ai-automation': { sv: 'automatisera-rutiner-med-ai', en: 'automate-routine-work-with-ai' },
  'ai-evaluation': { sv: 'testa-ai-innan-produktion', en: 'test-ai-before-production' },
  'value-pricing': { sv: 'vardebaserat-pris', en: 'value-based-pricing' },
};

export function pathFor(page: PageRef, locale: Locale): string {
  switch (page.kind) {
    case 'home':
      return locale === 'sv' ? '/' : '/en/';
    case 'book':
      return locale === 'sv' ? '/sv/boka/' : '/en/book/';
    case 'privacy':
      return locale === 'sv' ? '/sv/integritet/' : '/en/privacy/';
    case 'about':
      return locale === 'sv' ? '/sv/om/' : '/en/about/';
    case 'prices':
      return locale === 'sv' ? '/sv/priser/' : '/en/prices/';
    case 'blood':
      // the short address is the Swedish page
      return locale === 'sv' ? '/blood/' : '/en/blood/';
    case 'guideIndex':
      return locale === 'sv' ? '/sv/guide/' : '/en/guide/';
    case 'service':
      return `/${locale}/${SERVICE_SLUGS[page.id][locale]}/`;
    case 'case':
      return `/${locale}/case/${page.id}/`;
    case 'guide':
      return `/${locale}/guide/${GUIDE_SLUGS[page.id][locale]}/`;
    case 'city':
      return `/${locale}/${page.id}/`;
  }
}

export const urlFor = (page: PageRef, locale: Locale): string => `${SITE_URL}${pathFor(page, locale)}`;
export const bookingUrl = (locale: Locale): string => pathFor({ kind: 'book' }, locale);
export const otherLocale = (locale: Locale): Locale => (locale === 'sv' ? 'en' : 'sv');

export interface Alternate {
  hreflang: Locale | 'x-default';
  href: string;
}

export function alternatesFor(page: PageRef): Alternate[] {
  return [
    { hreflang: 'sv', href: urlFor(page, 'sv') },
    { hreflang: 'en', href: urlFor(page, 'en') },
    { hreflang: 'x-default', href: urlFor(page, 'en') },
  ];
}

export function allPages(): PageRef[] {
  return [
    { kind: 'home' },
    { kind: 'book' },
    { kind: 'privacy' },
    { kind: 'about' },
    { kind: 'prices' },
    { kind: 'blood' },
    { kind: 'guideIndex' },
    ...SERVICE_IDS.map((id): PageRef => ({ kind: 'service', id })),
    ...CASE_IDS.map((id): PageRef => ({ kind: 'case', id })),
    ...GUIDE_IDS.map((id): PageRef => ({ kind: 'guide', id })),
    ...CITY_IDS.map((id): PageRef => ({ kind: 'city', id })),
  ];
}

export function slugPages(locale: Locale): Array<{ slug: string; page: SlugPage }> {
  return [
    ...SERVICE_IDS.map((id) => ({ slug: SERVICE_SLUGS[id][locale], page: { kind: 'service', id } as SlugPage })),
    ...CITY_IDS.map((id) => ({ slug: id as string, page: { kind: 'city', id } as SlugPage })),
  ];
}

export const LEGACY_REDIRECTS: Record<string, string> = {
  '/sv/': '/',
  '/sv/blood/': '/blood/',
  '/sv/case/lingo/': '/sv/case/copyset/',
  '/en/case/lingo/': '/en/case/copyset/',
  ...Object.fromEntries(CITY_IDS.map((id) => [`/${id}/`, `/sv/${id}/`])),
};

/** Astro's `redirects` config wants keys without the trailing slash. */
export function astroRedirects(): Record<string, string> {
  return Object.fromEntries(Object.entries(LEGACY_REDIRECTS).map(([from, to]) => [from.replace(/\/$/, ''), to]));
}

function pageKey(page: PageRef): string {
  return 'id' in page ? `${page.kind}-${page.id}` : page.kind;
}

export const ogPath = (page: PageRef, locale: Locale): string => `/og/${pageKey(page)}-${locale}.png`;
