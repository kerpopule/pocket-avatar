// The languages: what they call themselves, what the ears load for them (TinyASR), and a first line to say.
// English has voices of its own (nano.ts); all others speak with Supertonic 3 (world.ts). A voice there is called "hi:F1".
export type Tongue = { own: string; name: string; ears: string; line: string };
export const TONGUES: Record<string, Tongue> = {
  en: { own: 'English', name: 'English', ears: 'en-es-it-pt', line: 'Hello! I am happy to meet you. What shall we talk about?' },
  hi: { own: 'हिन्दी', name: 'Hindi', ears: 'hi-mr-ur', line: 'नमस्ते! आपसे मिलकर बहुत अच्छा लगा। आज किस बारे में बात करें?' },
  id: {
    own: 'Bahasa Indonesia',
    name: 'Indonesian',
    ears: 'id-ms',
    line: 'Halo! Senang sekali bertemu denganmu. Mau ngobrol tentang apa hari ini?',
  },
  ja: { own: '日本語', name: 'Japanese', ears: 'ja', line: 'こんにちは。お会いできてうれしいです。今日は何を話しましょうか。' },
  ko: { own: '한국어', name: 'Korean', ears: 'ko', line: '안녕하세요! 만나서 반가워요. 오늘은 무슨 이야기를 할까요?' },
  vi: { own: 'Tiếng Việt', name: 'Vietnamese', ears: 'vi', line: 'Xin chào! Rất vui được gặp bạn. Hôm nay mình nói chuyện gì nhé?' },
  ar: { own: 'العربية', name: 'Arabic', ears: 'ar', line: 'مرحبا! سعيد جدا بلقائك. عن ماذا نتحدث اليوم؟' },
  es: { own: 'Español', name: 'Spanish', ears: 'en-es-it-pt', line: '¡Hola! Me alegro mucho de conocerte. ¿De qué hablamos hoy?' },
  pt: { own: 'Português', name: 'Portuguese', ears: 'en-es-it-pt', line: 'Olá! Que bom te conhecer. Sobre o que vamos conversar hoje?' },
  fr: { own: 'Français', name: 'French', ears: 'fr-de', line: 'Bonjour ! Ravi de te rencontrer. De quoi parle-t-on aujourd’hui ?' },
  de: { own: 'Deutsch', name: 'German', ears: 'fr-de', line: 'Hallo! Schön, dich kennenzulernen. Worüber wollen wir heute reden?' },
  it: { own: 'Italiano', name: 'Italian', ears: 'en-es-it-pt', line: 'Ciao! Che bello conoscerti. Di cosa parliamo oggi?' },
  tr: { own: 'Türkçe', name: 'Turkish', ears: 'tr-az', line: 'Merhaba! Tanıştığımıza çok sevindim. Bugün ne konuşalım?' },
  ru: { own: 'Русский', name: 'Russian', ears: 'en-ru-uk', line: 'Привет! Очень приятно познакомиться. О чём поговорим сегодня?' },
  uk: { own: 'Українська', name: 'Ukrainian', ears: 'en-ru-uk', line: 'Привіт! Дуже приємно познайомитися. Про що поговоримо сьогодні?' },
  pl: { own: 'Polski', name: 'Polish', ears: 'pl-cs-sk', line: 'Cześć! Bardzo mi miło cię poznać. O czym dziś porozmawiamy?' },
  nl: {
    own: 'Nederlands',
    name: 'Dutch',
    ears: 'nl-sv-no-da-is-af',
    line: 'Hallo! Wat leuk je te ontmoeten. Waar zullen we het vandaag over hebben?',
  },
  sv: { own: 'Svenska', name: 'Swedish', ears: 'nl-sv-no-da-is-af', line: 'Hej! Vad roligt att träffa dig. Vad ska vi prata om idag?' },
  da: {
    own: 'Dansk',
    name: 'Danish',
    ears: 'nl-sv-no-da-is-af',
    line: 'Hej! Hvor er det dejligt at møde dig. Hvad skal vi tale om i dag?',
  },
  fi: { own: 'Suomi', name: 'Finnish', ears: 'hu-fi-et', line: 'Hei! Mukava tavata. Mistä puhutaan tänään?' },
  et: { own: 'Eesti', name: 'Estonian', ears: 'hu-fi-et', line: 'Tere! Väga meeldiv tutvuda. Millest me täna räägime?' },
  hu: { own: 'Magyar', name: 'Hungarian', ears: 'hu-fi-et', line: 'Szia! Örülök, hogy találkoztunk. Miről beszélgessünk ma?' },
  cs: { own: 'Čeština', name: 'Czech', ears: 'pl-cs-sk', line: 'Ahoj! Moc mě těší. O čem si dnes budeme povídat?' },
  sk: { own: 'Slovenčina', name: 'Slovak', ears: 'pl-cs-sk', line: 'Ahoj! Veľmi ma teší. O čom sa dnes porozprávame?' },
  sl: {
    own: 'Slovenščina',
    name: 'Slovenian',
    ears: 'bg-sr-hr-bs-sl-mk',
    line: 'Živjo! Lepo te je spoznati. O čem se bova danes pogovarjala?',
  },
  hr: {
    own: 'Hrvatski',
    name: 'Croatian',
    ears: 'bg-sr-hr-bs-sl-mk',
    line: 'Bok! Drago mi je što smo se upoznali. O čemu ćemo danas razgovarati?',
  },
  bg: {
    own: 'Български',
    name: 'Bulgarian',
    ears: 'bg-sr-hr-bs-sl-mk',
    line: 'Здравей! Много ми е приятно да се запознаем. За какво ще си говорим днес?',
  },
  ro: { own: 'Română', name: 'Romanian', ears: 'ro-sq', line: 'Bună! Mă bucur să te cunosc. Despre ce vorbim astăzi?' },
  el: { own: 'Ελληνικά', name: 'Greek', ears: 'el', line: 'Γεια σου! Χαίρομαι πολύ που σε γνωρίζω. Για τι θα μιλήσουμε σήμερα;' },
  lt: { own: 'Lietuvių', name: 'Lithuanian', ears: 'lt-lv', line: 'Labas! Labai malonu susipažinti. Apie ką šiandien pasikalbėsime?' },
  lv: { own: 'Latviešu', name: 'Latvian', ears: 'lt-lv', line: 'Sveiki! Prieks iepazīties. Par ko šodien parunāsim?' },
};
/** The ten voices, the same in every language. */
export const TEN: Record<string, string> = {
  F1: 'Maya',
  F2: 'Lina',
  F3: 'Sofia',
  F4: 'Aria',
  F5: 'Noor',
  M1: 'Adam',
  M2: 'Ravi',
  M3: 'Kenji',
  M4: 'Marco',
  M5: 'Omar',
};
/** The language a voice speaks. Ready English voices and one's own have no mark. */
export const tongueOf = (voice: string) => (/^[a-z]{2}:/.test(voice) && voice.slice(0, 2) in TONGUES ? voice.slice(0, 2) : 'en');
/** A sentence ends here, in any of these languages. */
export const END = /[.!?。！？।؟…;](?=["”'’)」』]*(?:\s|$))|[。！？।]/;
