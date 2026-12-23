import { blood } from '../content/blood';
import { cases } from '../content/cases';
import { guides } from '../content/guides';
import { home } from '../content/home';
import { CASE_IDS, GUIDE_IDS, SERVICE_IDS, urlFor } from '../content/routes';
import { services } from '../content/services';
import { site } from '../content/site';

export function GET() {
  const lines = [
    '# Anton Wester',
    '',
    `> AI-konsult i Göteborg. ${home.sv.offer}`,
    '',
    `${site.company} is Anton Wester’s consultancy in Gothenburg, Sweden. ${home.en.offer} Work is done in Swedish and English, on site in western Sweden and remotely across Sweden.`,
    '',
    '## Services',
    '',
    ...SERVICE_IDS.map((id) => `- [${services[id].sv.name}](${urlFor({ kind: 'service', id }, 'sv')}) / [${services[id].en.name}](${urlFor({ kind: 'service', id }, 'en')}): ${services[id].en.seo.description}`),
    '',
    '## Guides',
    '',
    ...GUIDE_IDS.map((id) => `- [${guides[id].en.h1}](${urlFor({ kind: 'guide', id }, 'en')}) / [${guides[id].sv.h1}](${urlFor({ kind: 'guide', id }, 'sv')}): ${guides[id].en.seo.description}`),
    '',
    `- [All guides](${urlFor({ kind: 'guideIndex' }, 'en')}) / [Alla guider](${urlFor({ kind: 'guideIndex' }, 'sv')})`,
    '',
    '## Blood programming language',
    '',
    `- [${blood.sv.name}](${urlFor({ kind: 'blood' }, 'sv')}) / [${blood.en.name}](${urlFor({ kind: 'blood' }, 'en')}): ${blood.en.seo.description}`,
    '',
    '## Own products',
    '',
    ...CASE_IDS.map((id) => `- [${cases[id].en.name}](${urlFor({ kind: 'case', id }, 'en')}): ${cases[id].en.tagline}`),
    '',
    '## Contact',
    '',
    `- Email: ${site.email}`,
    `- About Anton: ${urlFor({ kind: 'about' }, 'en')}`,
    `- Prices (from SEK 25,000 excl. VAT): ${urlFor({ kind: 'prices' }, 'en')}`,
    `- Book a call: ${urlFor({ kind: 'book' }, 'en')}`,
    `- LinkedIn: ${site.linkedin}`,
    '',
    '## Pages',
    '',
    `- Swedish home: ${urlFor({ kind: 'home' }, 'sv')}`,
    `- English home: ${urlFor({ kind: 'home' }, 'en')}`,
  ];
  return new Response(lines.join('\n') + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
