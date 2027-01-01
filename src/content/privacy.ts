import type { Locale } from './routes';
import { site } from './site';

export interface PrivacyContent {
  seo: { title: string; description: string };
  h1: string;
  intro: string;
  updated: string;
  sections: Array<{ h: string; p: string[] }>;
}

const UPDATED = '2027-01-01';

export const privacy: Record<Locale, PrivacyContent> = {
  sv: {
    seo: {
      title: 'Integritet | Anton Wester',
      description: 'Vad antonwester.se sparar när du bokar ett samtal, skickar ett meddelande eller använder chatten, vem som får uppgifterna och hur du ber om att få dem raderade.',
    },
    h1: 'Integritet',
    intro: `Sidan drivs av ${site.company}. Här står vad som händer med de uppgifter du lämnar. Frågor går till ${site.email}.`,
    updated: `Senast uppdaterad ${UPDATED}`,
    sections: [
      {
        h: 'Boka ett samtal',
        p: [
          'Du fyller i namn, e-postadress, företag (valfritt) och ett meddelande om vad samtalet gäller. Uppgifterna skickas till mig som e-post.',
          'Bokningen läggs i min Google Kalender. Din e-postadress går dit som gäst, så att Google kan skicka inbjudan med Meet-länk. Ditt namn, ditt företag och ditt meddelande står inte i kalenderinbjudan.',
          'Sidan läser min kalender bara för att se vilka tider som är lediga, för att skapa mötet och för att räkna bokningar som gjorts härifrån. Sidan sparar inget annat kalenderinnehåll.',
          'Bokningsformuläret och kontaktformuläret skyddas av Cloudflare Turnstile. Din IP-adress används för att begränsa hur många försök som får göras och skickas till Turnstile för kontrollen.',
        ],
      },
      {
        h: 'Kontaktformuläret',
        p: ['Det du skriver skickas som e-post till mig via Cloudflare.'],
      },
      {
        h: 'Chatten',
        p: ['Har chatten inget färdigt svar skickas din fråga till en AI-tjänst som skriver svaret. Först provas Google Gemini, sedan Groq, sedan Vercel AI Gateway och sist Cloudflare Workers AI. En tjänst får frågan bara om de före den inte svarade.'],
      },
      {
        h: 'Statistik',
        p: ['Jag använder Umami för att räkna besök, bokade samtal och skickade kontaktformulär. Innehållet i formulären skickas inte till Umami.'],
      },
      {
        h: 'Appen Our Home',
        p: [
          'Our Home är en privat app för mitt eget hushåll. Den är inte till för andra och har inget med bokningar eller kunder att göra.',
          'Appen sparar hushållets anteckningar och listor på en egen server hemma. En säkerhetskopia läggs i min egen Google Drive. Appen kommer bara åt de filer i Drive som den själv har skapat.',
          'Uppgifter från Google används bara till säkerhetskopian. De säljs inte, delas inte med någon annan och används inte till reklam eller för att träna AI. Kopiorna ligger kvar tills jag raderar dem, och åtkomsten kan tas bort när som helst i Google-kontots inställningar.',
        ],
      },
      {
        h: 'Varför, hur länge och dina rättigheter',
        p: [
          'Jag använder uppgifterna för att svara dig och för att hålla mötet.',
          'De ligger kvar i min inkorg och min kalender så länge det behövs för det. Skriv till mig om du vill se eller radera dina uppgifter.',
        ],
      },
      {
        h: 'GDPR och dina rättigheter',
        p: [
          'Det vi behandlar för dig är din e-postadress, namn, företag, meddelande och IP-adress vid bokningar. Som besökare har du rätt till tillgång till, rätt till radering och rätt att begränsa bearbetningen; fråga om du vill ha det.',
          'Uppgifterna stannar här under tiden det behövs för bokningen eller meddelandet. ingen data delas med tredje part utöver det som krävs, och sidan finns på en säker anslutning (HTTPS).',
        ],
      },
    ],
  },
  en: {
    seo: {
      title: 'Privacy | Anton Wester',
      description: 'What antonwester.se keeps when you book a call, send a message or use the chat, who receives it, and how to ask to see or delete your data.',
    },
    h1: 'Privacy',
    intro: `This site is run by ${site.company}. Here is what happens to the details you give. Questions go to ${site.email}.`,
    updated: `Last updated ${UPDATED}`,
    sections: [
      {
        h: 'Booking a call',
        p: [
          'You enter your name, email address, company (optional) and a message about what the call is for. The details are emailed to me.',
          'The booking goes into my Google Calendar. Your email address goes there as a guest, so Google can send the invite with a Meet link. Your name, company and message are not in the calendar invite.',
          'The site reads my calendar only to see which times are free, to create the meeting, and to count bookings made from here. The site stores no other calendar content.',
          'The booking form and the contact form are protected by Cloudflare Turnstile. Your IP address is used to limit how many attempts are allowed, and it is sent to Turnstile for the check.',
        ],
      },
      {
        h: 'The contact form',
        p: ['What you write is emailed to me through Cloudflare.'],
      },
      {
        h: 'The chat',
        p: ['When the chat has no ready-made answer, your question is sent to an AI service that writes the reply. It tries Google Gemini first, then Groq, then Vercel AI Gateway, and Cloudflare Workers AI last. Each one is asked only if the ones before it fail to answer.'],
      },
      {
        h: 'Statistics',
        p: ['I use Umami to count visits, booked calls and contact form submissions. Form contents are never sent to Umami.'],
      },
      {
        h: 'The Our Home app',
        p: [
          'Our Home is a private app for my own household. It is not meant for anyone else and has nothing to do with bookings or clients.',
          'The app keeps the household notes and lists on my own server at home. A backup goes to my own Google Drive. The app can only reach the files in Drive that it created itself.',
          'Data from Google is used only for the backup. It is not sold, not shared with anyone else, and not used for ads or to train AI. The copies stay until I delete them, and the access can be removed at any time in the Google account settings.',
        ],
      },
      {
        h: 'Why, how long, and your rights',
        p: [
          'I use the details to answer you and to hold the meeting.',
          'They stay in my mailbox and calendar as long as that takes. Write to me if you want to see or delete your data.',
        ],
      },
      {
        h: 'GDPR and your rights',
        p: [
          'What we process for you is your email address, name, company, message and the IP address during bookings. As a visitor you have the right to access, the right to deletion and the right to restrict processing; ask and we will give it.',
          'The data stays here for as long as it is needed for the booking or the message. Nothing is shared with third parties beyond what is needed, and the site runs on a secure connection (HTTPS).',
        ],
      },
    ],
  },
};
