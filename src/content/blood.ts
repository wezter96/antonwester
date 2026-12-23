import type { Faq, L10n } from './types';

export const BLOOD_REPO = 'https://github.com/anomalyco/blood';
export const BLOODHOOK_REPO = 'https://github.com/wezter96/bloodhook';
export const BLOODVER_REPO = 'https://github.com/wezter96/bloodver';

interface BloodProject { name: string; status: string; paragraphs: string[]; link?: { href: string; label: string } }
export interface BloodContent {
  name: string;
  seo: { title: string; description: string };
  h1: string;
  promise: string;
  intro: string;
  about: { heading: string; paragraphs: string[]; link: string };
  projectsHeading: string;
  projects: BloodProject[];
  bench: { imageAlt: string; caption: string; columns: string[]; rows: string[][]; note: string };
  verBench: { label: string; imageAlt: string; note: string };
  code: { caption: string };
  help: { heading: string; intro: string; list: string[] };
  fit: { heading: string; paragraphs: string[] };
  start: { heading: string; paragraphs: string[]; development: string; prices: string };
  faqHeading: string;
  faq: Faq[];
}

/** From plan.blood in the bloodhook repository. */
export const bloodSample = `/// \`over\` wins where both set a name.
pub fn mix_env(base: Vec<(str, str)>, over: Vec<(str, str)>) -> Vec<(str, str)> {
    let out: Vec<(str, str)> = [(b.0.clone(), b.1.clone()) for b in base if !over.any({ o => o.0 == b.0 })]
    for o in over { out.push((o.0.clone(), o.1.clone())) }
    out
}`;

export const blood: L10n<BloodContent> = {
  sv: {
    name: 'Blood-utveckling',
    seo: {
      title: 'Blood-konsult i Sverige | Anton Wester',
      description: 'Blood-konsult i Sverige för programmeringsspråket Blood. Jag har byggt bloodhook, öppen källkod i Blood, och hjälper er att testa, bygga och porta.',
    },
    h1: 'Blood-konsult i Sverige',
    promise: 'Utveckling i programmeringsspråket Blood.',
    intro: 'Jag bygger verktyg och grafik i Blood och hjälper företag att ta reda på var språket passar. Jag sitter i Göteborg och arbetar på distans i hela Sverige.',
    about: {
      heading: 'Vad är Blood?',
      paragraphs: [
        'Blood är ett nytt systemspråk med öppen källkod från Anomaly. Det kompileras till maskinkod och WebAssembly. Minnessäkerheten kontrolleras när koden kompileras, utan skräpsamlare och utan de livstidsparametrar som finns i Rust.',
        'En funktion anger vilka tjänster den använder, till exempel filsystemet eller klockan. I ett test kan de bytas ut mot egna versioner. Kompilator, tester, pakethantering och språkserver finns i samma kommando.',
        'Språket är i tidig pre-alpha. Det ändras ofta och lovar ingen bakåtkompatibilitet före version 1.0.',
      ],
      link: 'Blood på GitHub',
    },
    projectsHeading: 'Det här har jag byggt i Blood',
    projects: [
      {
        name: 'bloodhook',
        status: 'Öppen källkod, alpha',
        paragraphs: [
          'bloodhook är Git-hookverktyget lefthook omskrivet i Blood. Det läser samma konfiguration och har samma kommandon. Version 0.0.2 klarar alla 67 av lefthooks egna end-to-end-tester och finns på npm för Mac med Apple silicon och Linux på x64.',
          'I mitt test tog en hel git commit med 2 000 filer 14,5 ms med bloodhook och 25,7 ms med lefthook.',
        ],
        link: { href: BLOODHOOK_REPO, label: 'Se koden för bloodhook' },
      },
      {
        name: 'bloodver',
        status: 'Publik kod, alpha',
        paragraphs: ['bloodver är ett kommandoradsverktyg som kontrollerar versionsnummer enligt SemVer, till exempel att en ny releasetagg i CI är högre än den förra. Det är byggt i Blood på språkets eget semver-paket och körs på Mac med Apple silicon.'],
        link: { href: BLOODVER_REPO, label: 'Se koden för bloodver' },
      },
      {
        name: 'WebGPU i Blood',
        status: 'Privat',
        paragraphs: ['En egen WebGPU-fork byggd i Blood. Koden är inte publik, men jag berättar gärna om arbetet i ett samtal.'],
      },
      {
        name: 'Three.blood',
        status: 'Under utveckling',
        paragraphs: ['En implementation av Three.js för Blood, för 3D-grafik. Den är inte släppt än.'],
      },
    ],
    bench: {
      imageAlt: 'Stapeldiagram: bloodhook är snabbare än lefthook, hk och prek i alla fyra mätningarna. Siffrorna finns i tabellen nedanför.',
      caption: 'bloodhook jämfört med andra hookverktyg, median av 40 rundor',
      columns: ['Test', 'bloodhook', 'lefthook', 'hk', 'prek'],
      rows: [
        ['Två små jobb', '3,9 ms', '11,0 ms', '9,9 ms', '8,0 ms'],
        ['Sex jobb på ändrade filer', '7,7 ms', '16,5 ms', '15,5 ms', '14,9 ms'],
        ['Hel git commit, 2 000 filer', '14,5 ms', '25,7 ms', '23,8 ms', '26,4 ms'],
        ['CPU-tid för samma commit', '32,1 ms', '51,3 ms', '55,5 ms', '46,0 ms'],
      ],
      note: 'Mätt på en Ryzen 5 5600X med Ubuntu. Jobben gör nästan ingenting, så siffrorna gäller hookverktyget och inte era linters. En del av vinsten kommer från färre Git-anrop och inte från språket. Skript och rådata finns i repositoryt.',
    },
    verBench: {
      label: 'bloodver jämfört med semver',
      imageAlt: 'Stapeldiagram: bloodver validerar en version på 3,90 ms mot 60,93 ms för semver, och kontrollerar en releasetagg på 3,05 ms mot 52,40 ms.',
      note: 'Tiderna gäller hela kommandot. semver startar Node varje gång, och det är en stor del av skillnaden. Siffrorna säger inget om hur snabbt semver är som bibliotek i ett program som redan körs. Diagrammet visar den andra av två körningar. Över båda tog bloodver 3,05 till 6,49 ms och semver 52,40 till 112,30 ms.',
    },
    code: { caption: 'Blood-kod ur bloodhook: slå ihop miljövariabler' },
    help: {
      heading: 'Vad jag kan hjälpa er med',
      intro: 'Börja smått, med något som går att mäta mot det ni har i dag.',
      list: [
        'Utvärdera Blood för ett konkret problem och jämföra med Rust, Go eller TypeScript.',
        'Bygga kommandoradsverktyg och interna utvecklarverktyg.',
        'Porta ett befintligt verktyg och testa det sida vid sida med originalet.',
        'Bygga prototyper för WebAssembly, WebGPU och 3D-grafik.',
        'Hjälpa ert team att komma i gång med språket och med AI-agenter som skriver Blood.',
      ],
    },
    fit: {
      heading: 'När passar Blood?',
      paragraphs: [
        'I dag passar Blood för interna verktyg, prototyper och avgränsade delar som går att byta ut. Räkna med att koden behöver ändras när språket gör det.',
        'Jag avråder från Blood i affärskritiska system just nu. Ägarskapskontrollen har kända luckor, och språkets egen kryptografi och TLS är inte granskade av någon oberoende. Utvecklarna skriver själva att de inte ska användas i produktion. Behöver ni något stabilt i år är Rust, Go eller TypeScript oftast ett bättre val, och då säger jag det.',
      ],
    },
    start: {
      heading: 'Så börjar vi',
      paragraphs: [
        'Vi tar ett gratis samtal på 30 minuter om vad ni vill bygga. Passar Blood föreslår jag ett avgränsat första steg med fast pris, som ett verktyg eller en prototyp med tester och mätningar. Ni äger koden.',
      ],
      development: 'Utveckling i andra språk och med AI',
      prices: 'Priser',
    },
    faqHeading: 'Vanliga frågor om Blood',
    faq: [
      { q: 'Finns det Blood-konsulter i Sverige?', a: 'Ja. Jag heter Anton Wester, är konsult i Göteborg och bygger i Blood. Mitt projekt bloodhook är öppen källkod, så ni kan läsa koden innan ni hör av er. Jag arbetar på distans i hela Sverige.' },
      { q: 'Är Blood redo för produktion?', a: 'Inte för affärskritiska system. Språket är i tidig pre-alpha och ändras utan bakåtkompatibilitet. Interna verktyg och prototyper går bra om ni kan leva med ändringar.' },
      { q: 'Vad är skillnaden mellan Blood och Rust?', a: 'Båda kompileras till maskinkod och kontrollerar minnessäkerhet utan skräpsamlare. Blood har inga livstidsparametrar, och funktioner anger vilka tjänster de använder. Rust är stabilt, har ett mycket större ekosystem och är beprövat i produktion.' },
      { q: 'Vilka plattformar stöder Blood?', a: 'macOS 15 och senare på Apple silicon samt Linux på x86-64 och arm64. Stödet för Windows är experimentellt. Blood kan också kompileras till WebAssembly.' },
      { q: 'Kan ni porta vårt verktyg till Blood?', a: 'Ofta, om verktyget är avgränsat och har tester att jämföra med. Jag börjar med att mäta det ni har, så att vi vet om en port är värd pengarna.' },
      { q: 'Vad kostar en Blood-konsult?', a: 'Ni får ett fast pris för ett avgränsat första steg efter ett gratis samtal. Priset beror på vad som ska byggas och hur mycket som ska testas mot en befintlig lösning.' },
    ],
  },
  en: {
    name: 'Blood development',
    seo: {
      title: 'Blood programming language consultant, Sweden | Anton Wester',
      description: 'Blood consultant in Sweden for the Blood programming language. I built bloodhook, open source in Blood, and help teams evaluate, build and port.',
    },
    h1: 'Blood consultant in Sweden',
    promise: 'Development in the Blood programming language.',
    intro: 'I build tools and graphics in Blood and help companies find out where the language fits. I’m based in Gothenburg and work remotely across Sweden.',
    about: {
      heading: 'What is Blood?',
      paragraphs: [
        'Blood is a new open source systems programming language from Anomaly. It compiles to native code and WebAssembly. Memory safety is checked at compile time, with no garbage collector and none of the lifetime parameters found in Rust.',
        'A function lists the services it uses, such as the file system or the clock. A test can replace them with its own versions. The compiler, tests, package manager and language server all come in one command.',
        'The language is in early pre-alpha. It changes often and promises no backward compatibility before version 1.0.',
      ],
      link: 'Blood on GitHub',
    },
    projectsHeading: 'What I’ve built in Blood',
    projects: [
      {
        name: 'bloodhook',
        status: 'Open source, alpha',
        paragraphs: [
          'bloodhook is the Git hooks tool lefthook, rewritten in Blood. It reads the same config and has the same commands. Version 0.0.2 passes all 67 of lefthook’s own end-to-end tests and is on npm for Macs with Apple silicon and x64 Linux.',
          'In my test, a whole git commit with 2,000 files took 14.5 ms with bloodhook and 25.7 ms with lefthook.',
        ],
        link: { href: BLOODHOOK_REPO, label: 'See the bloodhook code' },
      },
      {
        name: 'bloodver',
        status: 'Public code, alpha',
        paragraphs: ['bloodver is a command-line tool that checks SemVer version numbers, for example that a new release tag in CI is higher than the last one. It’s built in Blood on the language’s own semver package and runs on Macs with Apple silicon.'],
        link: { href: BLOODVER_REPO, label: 'See the bloodver code' },
      },
      {
        name: 'WebGPU in Blood',
        status: 'Private',
        paragraphs: ['My own WebGPU fork, built in Blood. The code isn’t public, but I’m happy to talk about the work on a call.'],
      },
      {
        name: 'Three.blood',
        status: 'In progress',
        paragraphs: ['An implementation of Three.js for Blood, for 3D graphics. It hasn’t been released yet.'],
      },
    ],
    bench: {
      imageAlt: 'Bar charts: bloodhook is faster than lefthook, hk and prek in all four measurements. The numbers are in the table below.',
      caption: 'bloodhook compared with other hook tools, median of 40 rounds',
      columns: ['Test', 'bloodhook', 'lefthook', 'hk', 'prek'],
      rows: [
        ['Two tiny jobs', '3.9 ms', '11.0 ms', '9.9 ms', '8.0 ms'],
        ['Six jobs on changed files', '7.7 ms', '16.5 ms', '15.5 ms', '14.9 ms'],
        ['Whole git commit, 2,000 files', '14.5 ms', '25.7 ms', '23.8 ms', '26.4 ms'],
        ['CPU time for that commit', '32.1 ms', '51.3 ms', '55.5 ms', '46.0 ms'],
      ],
      note: 'Measured on a Ryzen 5 5600X running Ubuntu. The jobs do almost nothing, so the numbers cover the hook tool and not your linters. Part of the gain comes from fewer Git calls and not from the language. The script and raw data are in the repository.',
    },
    verBench: {
      label: 'bloodver compared with semver',
      imageAlt: 'Bar chart: bloodver validates a version in 3.90 ms versus 60.93 ms for semver, and checks a release tag in 3.05 ms versus 52.40 ms.',
      note: 'The times cover the whole command. semver starts Node every time, and that’s a large part of the difference. The numbers say nothing about how fast semver is as a library in a program that’s already running. The chart shows the second of two runs. Across both, bloodver took 3.05 to 6.49 ms and semver 52.40 to 112.30 ms.',
    },
    code: { caption: 'Blood code from bloodhook: merging environment variables' },
    help: {
      heading: 'What I can help with',
      intro: 'Start small, with something you can measure against what you have today.',
      list: [
        'Evaluate Blood for a specific problem and compare it with Rust, Go or TypeScript.',
        'Build command-line tools and internal developer tools.',
        'Port an existing tool and test it side by side with the original.',
        'Build prototypes for WebAssembly, WebGPU and 3D graphics.',
        'Get your team started with the language, and with AI agents that write Blood.',
      ],
    },
    fit: {
      heading: 'When is Blood a good fit?',
      paragraphs: [
        'Today, Blood suits internal tools, prototypes and self-contained parts that can be replaced. Expect to change your code when the language changes.',
        'I advise against Blood in business-critical systems right now. The ownership checker has known gaps, and nobody independent has audited the language’s own cryptography and TLS. Its developers say not to use them in production. If you need something stable this year, Rust, Go or TypeScript is usually the better choice, and I’ll tell you so.',
      ],
    },
    start: {
      heading: 'How we start',
      paragraphs: [
        'We have a free 30-minute call about what you want to build. If Blood fits, I suggest a small first step at a fixed price, such as a tool or a prototype with tests and measurements. You own the code.',
      ],
      development: 'Development in other languages and with AI',
      prices: 'Prices',
    },
    faqHeading: 'Questions about Blood',
    faq: [
      { q: 'Are there Blood consultants in Sweden?', a: 'Yes. I’m Anton Wester, a consultant in Gothenburg, and I build in Blood. My project bloodhook is open source, so you can read the code before you get in touch. I work remotely across Sweden.' },
      { q: 'Is Blood ready for production?', a: 'Not for business-critical systems. The language is in early pre-alpha and changes without backward compatibility. Internal tools and prototypes are fine if you can live with changes.' },
      { q: 'What’s the difference between Blood and Rust?', a: 'Both compile to native code and check memory safety without a garbage collector. Blood has no lifetime parameters, and functions list the services they use. Rust is stable, has a much larger ecosystem and is proven in production.' },
      { q: 'Which platforms does Blood support?', a: 'macOS 15 and later on Apple silicon, and Linux on x86-64 and arm64. Windows support is experimental. Blood also compiles to WebAssembly.' },
      { q: 'Can you port our tool to Blood?', a: 'Often, if the tool is self-contained and has tests to compare against. I start by measuring what you have, so we know whether a port is worth the money.' },
      { q: 'What does a Blood consultant cost?', a: 'You get a fixed price for a small first step after a free call. It depends on what we’re building and how much needs testing against an existing solution.' },
    ],
  },
};
