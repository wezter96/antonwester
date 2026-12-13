import type { CaseId, CityId, GuideId, Locale, ServiceId } from './routes';

export type L10n<T> = Record<Locale, T>;
interface Seo { title: string; description: string }
export interface Faq { q: string; a: string }
interface Fact { value: string; label: string }
interface Section { heading: string; paragraphs: string[]; list?: string[] }
interface GuideCode { title?: string; language: string; code: string }
interface GuideSection {
  heading: string;
  paragraphs: string[];
  list?: string[];
  steps?: string[];
  code?: GuideCode;
}
export interface GuideContent {
  id: GuideId;
  seo: Seo;
  h1: string;
  promise: string;
  intro: string;
  published: string;
  updated?: string;
  readingMinutes: number;
  sections: GuideSection[];
  faq: Faq[];
  relatedServices: ServiceId[];
  /** Cases that show the guide's advice in a real product. */
  relatedCases?: CaseId[];
  relatedGuides: GuideId[];
}
export interface GuideUi {
  indexTitle: string;
  indexIntro: string;
  indexSeo: Seo;
  by: string;
  published: string;
  updated: string;
  minRead: string;
  contents: string;
  related: string;
  relatedServices: string;
  relatedCases: string;
  prices: string;
  allGuides: string;
  backToGuides: string;
  faq: string;
  code: string;
}
export type Mode = 'you' | 'agent';
interface ScanStep { label: string; mode: Mode; share: number }
export interface ScanFunction { id: string; name: string; steps: ScanStep[] }

export interface ServiceContent {
  id: ServiceId;
  stage: 'find' | 'build' | 'run' | null;
  name: string;
  seo: Seo;
  h1: string;
  /** Bold run-in that opens the hero intro. */
  promise: string;
  intro: string;
  sections: Section[];
  steps: string[];
  fitsWhen: string[];
  firstEngagement: string;
  relatedCases: CaseId[];
  /** Neighbouring services the page links to, so overlapping intents point at their own page. */
  relatedServices?: ServiceId[];
  faq: Faq[];
}

export interface CaseContent {
  id: CaseId;
  name: string;
  tagline: string;
  seo: Seo;
  h1: string;
  url: string | null;
  privateLabel: string | null;
  facts: Fact[];
  what: string[];
  how: string[];
  stack: string[];
  /** Deeper sections between "how" and "proves": the problem, the architecture, the trade-offs. */
  sections?: Section[];
  proves: string[];
  faq?: Faq[];
  service: ServiceId;
  schemaType: 'SoftwareApplication' | 'WebApplication';
  applicationCategory: string;
  license: string | null;
}

export interface CityContent {
  id: CityId;
  service: ServiceId;
  example: GuideId | 'copyset';
  name: string;
  region: string;
  nearby: string[];
  seo: Seo;
  h1: string;
  focus: string;
  paragraphs: string[];
  useCases: string[];
  deliveryMode: string;
  neighbours: [CityId, CityId];
  faq: Faq[];
}

export type Client =
  | { id: string; name: string; kind: 'mask'; file: string; ratio: number; height: number }
  | { id: string; name: string; kind: 'symbol-text'; file: string; text: string }
  | { id: string; name: string; kind: 'text'; text: string; dot: boolean };

interface Stage { word: string; lead: string; body: string; service: ServiceId; linkLabel: string; more?: Array<{ service: ServiceId; label: string }> }
interface ExperienceRow { years: string; role: string; org: string }

export interface HomeContent {
  seo: Seo;
  h1Tail: string;
  offer: string;
  profile: string;
  freeCall: string;
  pricingLink: string;
  example: string;
  exampleHeading: string;
  approach: Stage[];
  workHeading: string;
  alsoLine: string;
  aboutHeading: string;
  bio: string[];
  experience: ExperienceRow[];
  expertise: { heading: string; items: Array<{ name: string; detail: string }> };
  stack: string;
  faq: Faq[];
}

export interface Ui {
  skip: string;
  navLabel: string;
  nav: { work: string; approach: string; about: string; guides: string; contact: string };
  switchLabel: string;
  book: string;
  bookShort: string;
  menu: string;
  darkMode: string;
  chat: {
    open: string; title: string; subtitle: string; greeting: string; placeholder: string; send: string; close: string;
    typing: string; fallback: string; contact: string; aiNote: string; note: string;
    faqTopic: string; faqIntro: string; readMore: string; otherTopics: string;
  };
  estimate: string;
  workedWith: string;
  portraitAlt: string;
  scan: {
    heading: string;
    intro: string;
    functionsLabel: string;
    stepModeLabel: string;
    modes: Record<Mode, string>;
    hoursLabel: string;
    yearBack: string;
    send: string;
    method: string;
    message: { head: string; line: string; total: string };
    copy: string;
    copied: string;
    manualCopy: string;
  };
  work: { privateTag: string; readCase: string; visit: string };
  faqHeading: string;
  contact: {
    heading: string;
    availability: string;
    formHeading: string;
    fields: { name: string; email: string; company: string; inquiry: string; message: string };
    placeholders: { name: string; email: string; company: string; message: string };
    inquiries: string[];
    submit: string;
    sending: string;
    success: string;
    error: string;
  };
  booking: {
    seo: { title: string; description: string };
    meta: string;
    noJs: string;
    prev: string;
    next: string;
    week: string;
    zone: string;
    loading: string;
    noTimes: string;
    empty: string;
    formHeading: string;
    fields: { message: string };
    placeholders: { message: string };
    privacy: string;
    privacyLink: string;
    submit: string;
    sending: string;
    verify: string;
    limited: string;
    invalid: string;
    taken: string;
    down: string;
    downLink: string;
    booked: string;
    bookedBody: string;
  };
  about: { seo: { title: string; description: string }; h1: string; intro: string };
  footer: { org: string; services: string; cities: string; guides: string; cv: string; privacy: string; about: string; prices: string };
  caseLabels: { what: string; how: string; proves: string; stack: string; next: string; service: string; prices: string; faq: string };
  serviceLabels: { what: string; steps: string; fits: string; first: string; cases: string; faq: string; homeLead: string; homeLink: string; related: string };
  cityLabels: { nearby: string; delivery: string; neighbours: string; useCases: string };
  notFound: { title: string; body: string; home: string };
}
