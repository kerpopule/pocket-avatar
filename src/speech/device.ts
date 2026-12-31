// The voice that is built into the computer, for computers that are too slow for ours. Only voices that work on the device itself are used: some browsers
// also offer voices that send the words away, and nothing leaves the device here. It gives no sound to follow, only the beginning of every word, so the lips
// go by the letters.
const MEN = /david|mark|george|james|daniel|alex|fred|thomas|richard|guy|ravi|hemant|andika|ichiro|pablo|raul|paul|stefan|cosimo|male\b/i,
  WOMEN =
    /zira|hazel|susan|samantha|karen|moira|tessa|victoria|heera|linda|catherine|eva|kalpana|haruka|ayumi|sayaka|heami|helena|sabina|laura|julie|hortense|hedda|katja|elsa|maria|female/i;
const all = () => {
  try {
    return speechSynthesis.getVoices().filter(v => v.localService);
  } catch {
    return [];
  }
};
all(); // the first question only makes the browser look for them
/** A voice of this device for that language, a woman's or a man's if there is one. */
export function find(lang: string, woman: boolean) {
  const l = all().filter(v => v.lang.slice(0, 2).toLowerCase() === lang);
  return (
    l.find(v => (woman ? WOMEN : MEN).test(v.name) && !(woman && MEN.test(v.name) && !WOMEN.test(v.name))) ?? l.find(v => v.default) ?? l[0]
  );
}

const TWO: Record<string, string> = {
    th: 'θ',
    sh: 'ʃ',
    ch: 'ʧ',
    ph: 'f',
    oo: 'u',
    ee: 'i',
    ea: 'i',
    ou: 'W',
    ow: 'O',
    oa: 'O',
    ai: 'A',
    ay: 'A',
    oi: 'Y',
    oy: 'Y',
    ck: 'k',
    ng: 'ŋ',
    wh: 'w',
    qu: 'w',
  },
  ONE: Record<string, string> = { a: 'æ', e: 'ɛ', i: 'ɪ', o: 'ɔ', u: 'ʌ', y: 'i', c: 'k', q: 'k', x: 's', j: 'ʤ', g: 'ɡ', r: 'ɹ' };
type Sound = [string, number, number];
/** The sounds of a word, about: enough for lips that close, round and open where they should. */
function sounds(word: string, from: number): Sound[] {
  const w = word
      .toLowerCase()
      .normalize('NFD')
      .replace(/[^\p{L}]/gu, ''),
    s: string[] = [];
  for (let i = 0; i < w.length; i++) {
    const two = TWO[w.slice(i, i + 2)];
    if (two) {
      s.push(two);
      i++;
    } else if (w[i] === 'e' && i === w.length - 1 && w.length > 3) continue;
    else if (w[i] !== w[i - 1]) s.push(/[a-z]/.test(w[i]) ? (ONE[w[i]] ?? w[i]) : i & 1 ? 'a' : 'ə');
  }
  let t = from;
  return s.map(c => {
    const long = /[æɛɪɔʌiuAIOWY]/.test(c) ? 0.1 : 0.065,
      out: Sound = [c, t, t + long];
    t += long;
    return out;
  });
}

let line: Sound[] = [],
  zero = 0,
  on = false,
  end: (() => void) | undefined;
/** What the lips should do now. */
export const heard = () => (on ? { now: (performance.now() - zero) / 1000, sounds: line } : undefined);
export function hush() {
  on = false;
  end?.();
  try {
    speechSynthesis.cancel();
  } catch {
    /* It has none. */
  }
}
/** Speaks; done when it has been heard, or was stopped. */
export function speak(text: string, voice: SpeechSynthesisVoice, began: () => void) {
  return new Promise<void>((ok, no) => {
    const u = new SpeechSynthesisUtterance(text),
      watch = setTimeout(() => done(new Error('no voice')), 6000);
    let over = false;
    const done = (e?: Error) => {
      if (over) return;
      over = true;
      clearTimeout(watch);
      on = false;
      end = undefined;
      if (e) no(e);
      else ok();
    };
    end = done;
    u.voice = voice;
    u.lang = voice.lang;
    const words = [...text.matchAll(/\S+/g)];
    u.onstart = () => {
      clearTimeout(watch);
      zero = performance.now();
      on = true;
      // until the browser says where it is, and for browsers that never do: one word after the other
      line = [];
      let t = 0.05;
      for (const w of words) {
        const s = sounds(w[0], t);
        line.push(...s);
        t = (s.at(-1)?.[2] ?? t) + (/[.!?,;:]$/.test(w[0]) ? 0.35 : 0.02);
      }
      began();
    };
    u.onboundary = e => {
      if (e.name && e.name !== 'word') return;
      const now = (performance.now() - zero) / 1000,
        before = line.filter(s => s[1] < now).map(s => [s[0], s[1], Math.min(s[2], now)] as Sound);
      line = [...before.slice(-12), ...sounds(/^\S+/.exec(text.slice(e.charIndex))?.[0] ?? '', now)];
    };
    u.onend = () => done();
    u.onerror = e => done(/cancel|interrupt/.test(e.error) ? undefined : new Error(e.error));
    (globalThis as any).spoken = u; // Chrome forgets it otherwise, and never says that it has ended
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  });
}
