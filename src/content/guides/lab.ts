import type { GuideContent, L10n } from '../types';

const base = {
  published: '2026-12-20',
  relatedServices: ['development', 'operations'],
  readingMinutes: 3,
} satisfies Partial<GuideContent>;

export const rtx5090: L10n<GuideContent> = {
  en: {
    ...base, id: 'rtx5090', relatedGuides: ['lighthouse', 'local-ai', 'ai-evaluation'],
    seo: {title: 'RTX 5090 local AI benchmarks | Qwen 4, Nano and Glimmer', description: 'I tested coding speed and correctness on one RTX 5090. See why Qwen 4 scored both 393 and 1,041 tokens/s and what changed across five coding agents.'},
    h1: 'How fast is local AI on one RTX 5090?',
    promise: 'I measured 393 and 1,041 tokens per second on the same Qwen 4 model. Both numbers were useful.',
    intro: 'I wanted to know which work I could move off my cloud subscriptions. In December I tested a short Python workload, long code generation and actual repository fixes. The fastest configuration depended on which clock I started.',
    sections: [
      {heading: 'Twelve Python tasks on one GPU', paragraphs: [
        'On December 19 I sent the same twelve tasks first one at a time, then with four clients. I divided generated tokens by elapsed time from the first request to the last completion, excluding model startup. Each raw answer had to pass two test suites. Nano queued four clients behind a single slot.',
        'Qwen 4 35B A3B was fastest. Its solo answers failed balanced and compress_spaces. Both versions of Mistral 5 Nano and SuperMuse Glimmer passed every case. With twelve tasks, one failure moves the score by more than eight percentage points.'
      ]},
      {heading: 'Where the thousand-token number came from', paragraphs: [
        'On December 20 I replayed a longer coding prompt from Josef Nobach’s benchmark with DFlash2, greedy decoding and thinking off. The median of three Qwen runs was 1,041.46 tokens/s for the abliterated weights and 1,054.27 for stock. The SVG medians were 1,256.08 and 1,254.37. The decode timer started after the first content arrived.',
        'Speculative decoding lets the model check several proposed tokens together. How many it accepts depends on what it is writing. The short Python test also includes time waiting for the first token. Dividing these rates would mix two different experiments.',
        'I could trace an older 1,084.2 result, but could not verify the exact 1,091 in our earlier graphic. I would use the replay numbers today. The speed run alone says nothing about code correctness.'
      ]},
      {heading: 'What happened when we changed coding agents?', paragraphs: [
        'On a 30-task subset of SWE-bench Verified, the archived local Qwen runs resolved 28 with dsh, 27 with OpenCode 2, 26 with Pi, 23 with OpenHands and 13 with Claude Code through a bridge. Those are local evaluation results on a subset. Claude Code was driving Qwen here.',
        'Seventeen Claude Code runs returned empty patches. All thirteen submitted patches passed. I would examine the bridge and limits before blaming the model. The setup tells us how often each complete workflow finished a fix.'
      ]},
      {heading: 'Other local runs worth separating', paragraphs: [
        'Native Muse Glimmer INT4 with DFlash2 served 16, 24 and 32 arriving requests with eight workers. Warm aggregate throughput was 558, 531 and 522 tokens/s. At 32 arrivals the 95th percentile wait for visible output reached 4.31 seconds. I would choose fewer clients for interactive work.',
        'DeepSeek V4.1 Flash 1214 UD-IQ1_M used GPU, RAM and SSD. It decoded a Three.js scene at 53.5 tokens/s with reasoning off and 50.4 at Max including reasoning. Mistral 5 Flash IQ2_XXS reached 3.12 tokens/s in a short synthetic 32-token test with 14 layers offloaded. Neither result belongs in the Python table.',
        'For a separate cloud reference I timed the Claude Opus 5.5 lighthouse agents from first user message to last assistant event. Counting each message ID once gave 8,724 output tokens over 78.95 seconds at Low and 51,567 over 492.82 seconds at High. That works out to 110.5 and 104.6 output tokens/s. Each session includes reasoning and tool time. One scene per setting cannot establish an API speed baseline.',
        'My next coding session would start with Nano or Qwen for small changes and a test suite. I would spend cloud quota on the failures and independent review. I have yet to measure monthly savings.'
      ]},
    ], faq:[{q:'Does four-client throughput mean each user gets that speed?',a:'No. The table counts tokens across all requests. A queue can increase wait time even when total throughput rises.'}],
  },
  sv: {
    ...base, id:'rtx5090', relatedGuides:['lighthouse','local-ai','ai-evaluation'],
    seo:{title:'Lokal AI på RTX 5090 | Qwen 4, Nano och Glimmer',description:'Jag mätte kodgenerering, svarstid och rätta svar på ett RTX 5090. Se varför Qwen 4 gav både 393 och 1 041 token per sekund.'},
    h1:'Hur snabb är lokal AI på ett RTX 5090?',promise:'Qwen 4 gav både 393 och 1 041 token i sekunden. Skillnaden låg bland annat i när jag startade klockan.',
    intro:'I december ville jag se vilka koduppgifter jag kunde flytta från mina molnabonnemang till en egen dator. Jag testade små Pythonfunktioner, längre kodgenerering och felrättningar i riktiga projekt.',
    sections:[
      {heading:'Tolv Pythonuppgifter',paragraphs:['Den 19 december körde jag samma tolv uppgifter med en och fyra klienter. Jag delade alla genererade token med tiden från första anrop till sista svar. Modellstarten ingick inte. Två testsviter skulle godkänna svaret utan efterbearbetning. Nano köade alla anrop till en körplats.','Qwen 4 35B A3B var snabbast men missade balanced och compress_spaces med en klient. Båda varianterna av Mistral 5 Nano och även SuperMuse Glimmer klarade alla tolv. En enda miss ändrar resultatet med drygt åtta procentenheter.']},
      {heading:'Så kom vi över tusen token per sekund',paragraphs:['Den 20 december upprepade jag Josef Nobachs längre kodtest med DFlash2, deterministiskt tokenval och avstängt resonemang. Medianen av tre körningar blev 1 041,46 token/s för den modifierade Qwen-modellen och 1 054,27 för originalet. För SVG blev siffrorna 1 256,08 och 1 254,37. Klockan startade efter första synliga innehållet.','DFlash2 låter modellen kontrollera flera föreslagna token samtidigt. Hur många den accepterar beror på uppgiften. I Pythontestet ingick dessutom väntan på första svaret. Jag kan belägga en äldre mätning på 1 084,2 men saknar underlag för exakt 1 091 i vår tidigare bild. Hastighetstestet mätte inte kodkvalitet.']},
      {heading:'Fem kodagenter på samma lokala modell',paragraphs:['På ett urval av 30 uppgifter från SWE-bench Verified löste dsh 28, OpenCode 2 löste 27, Pi 26, OpenHands 23 och Claude Code via en brygga 13. Alla använde lokal Qwen.','Claude Code lämnade 17 tomma ändringar. De 13 faktiska kodförslagen klarade testerna. Jag skulle därför granska bryggan och körgränserna först. Resultaten gäller hela arbetsflödet och bara det här urvalet.']},
      {heading:'Fler lokala körningar',paragraphs:['Muse Glimmer INT4 med DFlash2 och åtta arbetare tog emot 16, 24 och 32 samtidiga anrop. Efter uppvärmning blev totalsiffrorna 558, 531 och 522 token/s. Vid 32 anrop låg den 95:e percentilen för första synliga token på 4,31 sekunder.','DeepSeek V4.1 Flash 1214 UD-IQ1_M använde grafikkort, RAM och SSD. I vårt Three.js-test gav den 53,5 token/s utan resonemang och 50,4 med Max inklusive resonemang. Mistral 5 Flash IQ2_XXS nådde 3,12 token/s i ett syntetiskt test på bara 32 token med 14 lager på grafikkortet.','Som separat jämförelse mätte jag två molnkörningar med Claude Opus 5.5 i fyrtestet. Jag räknade varje meddelande-id en gång från första frågan till sista assistentsvaret. Low gav 8 724 token på 78,95 sekunder och High 51 567 på 492,82 sekunder. Det motsvarar 110,5 och 104,6 token/s inklusive resonemang och verktygstid. Ett exempel per nivå säger lite om generell API-hastighet.','Jag börjar gärna med Nano eller Qwen för små ändringar med automatiska tester och sparar molnet till svåra fel och en andra granskning. Hur mycket jag sparar över en månad återstår att mäta.']},
    ],faq:[{q:'Får varje användare hastigheten i tabellen?',a:'Vid fyra klienter visar tabellen den sammanlagda hastigheten. Väntetiden för en enskild användare kan öka.'}],
  },
};

export const lighthouse: L10n<GuideContent> = {
  en: {
    ...base,id:'lighthouse',readingMinutes:2,relatedGuides:['rtx5090','ai-evaluation'],
    seo:{title:'Local vs cloud AI coding | A Three.js lighthouse test',description:'Explore 16 interactive scenes made by Qwen, Nano, SuperMuse, DeepSeek, Astra, Opus and Gemini. See how camera framing and water shaders broke at maximum effort.'},
    h1:'Can a local model build a convincing 3D world?',promise:'I asked eight models to build the same lighthouse. A sailboat exposed the most interesting bugs.',
    intro:'I gave each model a sunset, a striped lighthouse, a cottage and a yellow sailboat to build in Three.js. Halfway through a one-minute orbit I asked the boat to move left and the light to go dark.',
    sections:[
      {heading:'Try the same camera angle',paragraphs:['Extract either ZIP and open the HTML file in a WebGL browser. Select a model, pin it and switch to another. Play a full orbit to test motion. Dragging only changes the camera. The edited edition includes my fixes for Nano Max, DeepSeek Max and both Neon settings.']},
      {heading:'Mistral 5 Nano Low vs Max',paragraphs:['I preferred the Low result by a wide margin. The boat stands out against open water and the distant peaks leave room for the sunset. Max drew a dark wall of mountains and put the boat outside the frame. Zoom out and you can find it. Low had its own bug. The boat sailed left and then looped back to the right by the end of the orbit.','Low used 9,831 reasoning tokens across two responses. Max used 18,001 in one. Neither saw the rendered scene. My takeaway is to check the first frame before spending more tokens. This single pair, with different output limits and a continuation, cannot tell us how often Low wins.']},
      {heading:'What the other models missed',paragraphs:['Qwen 4 XHigh used 35,907 reasoning tokens. Its sunset reflections made it my local favorite.','DeepSeek Max rotated its ocean onto the horizontal XZ plane and then calculated waves using XY. That left long streaks across the sea. Both DeepSeek versions also declared deck twice. I renamed one variable in each so the scenes could run. Gemini Neon switched the boat’s position instantly. In the edited version it sails across.']},
      {heading:'What this experiment measures',paragraphs:['I ran Qwen 4, Mistral 5 Nano, SuperMuse Glimmer and DeepSeek 1214 on a single RTX 5090 with host memory and storage where needed. Each got a low or disabled reasoning run and a maximum effort run. Astra 6.3, Opus 5.5, Gemini Helium and Gemini Neon each ran at Low and High.','The user prompt was shared. Output budgets differed. Nano Low and SuperMuse Low needed continuations, and SuperMuse Low needed a variable declaration fixed. These are individual examples. The renderer retains the geometry, so returning to the same view cannot prove model memory. This was inspired by WorldAtlas and has no official score.','I would generate several variations locally, check the scene from the back and send the strongest candidate to a cloud model for critique. That gives me a concrete reason to spend a subscription request.']},
    ],faq:[{q:'Does the video show generation speed?',a:'Each 60-second orbit plays in seven seconds. The animation runs after the models finish writing the code.'}],
  },
  sv:{
    ...base,id:'lighthouse',readingMinutes:2,relatedGuides:['rtx5090','ai-evaluation'],
    seo:{title:'Lokal AI mot molnet | Åtta modeller bygger en fyr i Three.js',description:'Jämför 16 interaktiva 3D-scener från Qwen, Nano, SuperMuse, DeepSeek, Astra, Opus och Gemini. Se vad som hände med båten när modellerna fick tänka längre.'},
    h1:'Kan en lokal AI bygga en trovärdig 3D-värld?',promise:'Åtta modeller fick bygga samma fyr. En gul segelbåt avslöjade de mest intressanta felen.',
    intro:'Jag bad modellerna skapa en solnedgång, en randig fyr, en stuga och en segelbåt i Three.js. Halvvägs genom kamerans minutlånga varv skulle båten flytta sig åt vänster och fyren slockna.',
    sections:[
      {heading:'Prova samma kameravinkel',paragraphs:['Packa upp ZIP-filen och öppna HTML-filen i en webbläsare med WebGL. Välj en modell, lås den med Pin model och växla till en annan. Spela hela varvet för att se rörelsen. I den bearbetade versionen har jag justerat Nano Max, DeepSeek Max och båda Neon-varianterna.']},
      {heading:'Mistral 5 Nano Low och Max',paragraphs:['Jag föredrog klart bilden från Low. Segelbåten syns mot öppet vatten och bergen lämnar plats åt solnedgången. Max byggde en mörk bergvägg och placerade båten utanför bilden. Zooma ut så syns den. Low hade också ett fel. Båten seglade åt vänster men började om på höger sida innan varvet var klart.','Low använde 9 831 token för resonemang i två svar. Max använde 18 001 i ett svar. Ingen av modellerna fick se resultatet. Jag skulle granska första bilden innan jag lägger mer tid på resonemang. Ett enda par med olika svarsgränser och en fortsättning säger inget om hur ofta Low vinner.']},
      {heading:'Vad de andra modellerna missade',paragraphs:['Qwen 4 XHigh använde 35 907 token till resonemang. Reflexerna i vattnet gjorde den till min lokala favorit.','DeepSeek Max lade havet i XZ-planet men räknade ut vågorna i XY. Det gav långa ränder på vattnet. Båda DeepSeek-versionerna deklarerade deck två gånger. Jag bytte namn på den ena variabeln för att kunna visa resultatet. Gemini Neon flyttade båten direkt. I min bearbetning seglar den över.']},
      {heading:'Vad jag faktiskt testade',paragraphs:['Qwen 4, Mistral 5 Nano, SuperMuse Glimmer och DeepSeek 1214 kördes på ett RTX 5090 med stöd av arbetsminne och disk vid behov. Jag jämförde lågt eller avstängt resonemang med högsta nivån. Astra 6.3, Opus 5.5, Gemini Helium och Gemini Neon kördes på Low och High.','Grunduppgiften var densamma men svarslängden varierade. Nano Low och SuperMuse Low behövde fortsättningar. SuperMuse Low krävde även en ändrad variabeldeklaration. Three.js sparar geometrin under hela varvet. Testet säger därför inget om modellens minne. WorldAtlas gav inspirationen. Det här är enskilda kodexempel utan officiella poäng.','Jag skulle göra flera utkast lokalt, granska baksidan av scenen och låta en molnmodell kritisera det bästa förslaget. Då vet jag vad jag använder abonnemanget till.']},
    ],faq:[{q:'Visar filmen hur snabbt modellerna genererar kod?',a:'Varje minut spelas upp på sju sekunder. Animeringen börjar först när koden är klar.'}],
  },
};
