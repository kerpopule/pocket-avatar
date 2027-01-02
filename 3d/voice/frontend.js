// @ts-nocheck
// Written by voice/browser.py from voice/nano/frontend.mjs. Change that one.
import { fs, path, zlib, Buffer } from './server.js';
/**
 * From Co-Agent's daemon/src/voice/nano/frontend.mjs; only the word store is changed (class Words).
 *
 * nano-edge-tts's English text front end, ported to JavaScript: text -> phoneme chunks and part-of-speech tags.
 *
 * A line-by-line port of the model's nano_frontend.py (huggingface.co/drmhse/nano-edge-tts-standalone, Apache-2.0),
 * which is itself Kokoro-82M's English front end as data files:
 *   - spaCy en_core_web_sm's tokenizer and tagger (MIT), from tokenizer.json, tagger.json and onnx/tagger.onnx;
 *   - misaki 0.9.4's English G2P (Apache-2.0, (c) hexgrad) with its lexicons (lexicon-us.tsv.gz, lexicon-gb.tsv.gz);
 *   - Kokoro's KPipeline chunking (510 phonemes, sentence punctuation first).
 *
 * NO espeak-ng. The upstream front end consults espeak-ng's answers (frontend/espeak-{us,gb}.tsv.gz, generated with the
 * GPL-3.0 espeak-ng) for words no lexicon or rule covers. Those tables are NOT bundled and NOT read here. Unknown words
 * go to the g2p_en guesser network (Apache-2.0, onnx/g2p_enc.onnx + g2p_dec.onnx), the upstream's own second fallback,
 * plus three small rules of ours (extras): a lower-case word with no vowel is spelled ("npm", "mjs"), an accented word
 * is looked up with its accents folded ("café" -> "cafe"), and a digit run with a leading zero is read digit by digit
 * ("9:05" -> nine oh five). With extras off the output matches nano_frontend.py with its espeak tables absent, exactly
 * (scripts/nano-parity-fixture.py, nano.test.mjs).
 *
 * English only. Every voice pack, whatever its accent, reads English through this front end.
 */

// ---------------------------------------------------------------- character classes (Python str methods)

const RE_ALPHA = /^\p{L}+$/u;
const RE_UPPER = /\p{Uppercase}/u;
const RE_DIGIT = /^\p{Nd}$/u;
const RE_SPACE = /^\s+$/u;
const RE_MN = /\p{Mn}/gu;
const isAlpha = (s) => s.length > 0 && RE_ALPHA.test(s);
const isSpaceStr = (s) => s.length > 0 && RE_SPACE.test(s);
const cps = (s) => Array.from(s);
const lower = (s) => s.toLowerCase();
const upper = (s) => s.toUpperCase();
const capitalize = (s) => { const c = cps(s); return c.length ? upper(c[0]) + lower(c.slice(1).join('')) : s; };
const isDigitStr = (t) => /^[0-9]+$/.test(t);
const foldAccents = (w) => w.normalize('NFKD').replace(RE_MN, '');

// ---------------------------------------------------------------- spaCy's string hashes (BigInt)

const M64 = (1n << 64n) - 1n;
const M32 = (1n << 32n) - 1n;

export function murmur64a(data, seed = 1n) {
  const m = 0xc6a4a7935bd1e995n; const r = 47n;
  const len = BigInt(data.length);
  let h = (seed ^ ((len * m) & M64)) & M64;
  const n = data.length - (data.length % 8);
  for (let i = 0; i < n; i += 8) {
    let k = data.readBigUInt64LE(i);
    k = (k * m) & M64;
    k ^= k >> r;
    h ^= (k * m) & M64;
    h = (h * m) & M64;
  }
  if (data.length > n) {
    const tail = Buffer.alloc(8);
    data.copy(tail, 0, n);
    h ^= tail.readBigUInt64LE(0);
    h = (h * m) & M64;
  }
  h ^= h >> r;
  h = (h * m) & M64;
  return h ^ (h >> r);
}

export function thincHash(key, seed) {
  const c1 = 0x87c37b91114253d5n; const c2 = 0x4cf5ad432745937fn;
  const fmix = (h) => {
    h ^= h >> 33n; h = (h * 0xff51afd7ed558ccdn) & M64;
    h ^= h >> 33n; h = (h * 0xc4ceb9fe1a85ec53n) & M64;
    return h ^ (h >> 33n);
  };
  const s = BigInt(seed);
  let h1 = (BigInt(key) * c1) & M64;
  h1 = ((h1 << 31n) | (h1 >> 33n)) & M64;
  h1 = ((h1 * c2) & M64) ^ s ^ 8n;
  let h2 = (s ^ 8n) & M64;
  h1 = (h1 + h2) & M64;
  h2 = (h2 + h1) & M64;
  h1 = fmix(h1); h2 = fmix(h2);
  h1 = (h1 + h2) & M64;
  h2 = (h2 + h1) & M64;
  return [h1 & M32, h1 >> 32n, h2 & M32, h2 >> 32n];
}

// ---------------------------------------------------------------- Python regex -> JavaScript

/** spaCy's exported patterns are Python `re` syntax: make them valid under the JS `u` flag. */
export function pyRegex(src, flags = 'u') {
  let s = src.replace(/^\(\?u\)/, '');
  let out = '';
  let inClass = false;
  for (let i = 0; i < s.length; i += 1) {
    const c = s[i];
    if (c === '\\') {
      const n = s[i + 1];
      if (n === 'U') { out += `\\u{${s.slice(i + 2, i + 10).replace(/^0+/, '') || '0'}}`; i += 9; continue; }
      if (n === 'u') { out += s.slice(i, i + 6); i += 5; continue; }
      if (n === 'w') { out += inClass ? '\\p{L}\\p{N}_' : '[\\p{L}\\p{N}_]'; i += 1; continue; }
      if (n === 'd') { out += '\\p{Nd}'; i += 1; continue; }
      if (/[A-Za-z0-9]/.test(n) || '\\^$.*+?()[]{}|/'.includes(n) || (n === '-' && inClass)) { out += c + n; i += 1; continue; }
      out += n; i += 1; continue; // identity escapes (\' \! \# \- outside a class) are errors under `u`
    }
    if (inClass) { if (c === ']') inClass = false; out += c; continue; }
    if (c === '[') { inClass = true; out += c; if (s[i + 1] === '^') { out += '^'; i += 1; } if (s[i + 1] === ']') { out += '\\]'; i += 1; } continue; }
    out += c;
  }
  return new RegExp(out, flags);
}

// ---------------------------------------------------------------- tokenizer

class Token {
  constructor(text, whitespace = '', norm = undefined) { this.text = text; this.whitespace = whitespace; this.norm = norm; }
}

export class Tokenizer {
  constructor(folder) {
    const r = JSON.parse(fs.readFileSync(path.join(folder, 'tokenizer.json'), 'utf8'));
    this.prefix = pyRegex(r.prefix_search);
    this.suffix = pyRegex(r.suffix_search);
    this.infix = pyRegex(r.infix_finditer, 'gu');
    this.url = r.url_match ? pyRegex(r.url_match) : null;
    this.specials = new Map(Object.entries(r.exceptions));
    this.symbols = new Map(Object.entries(r.symbols));
    this.baseNorms = new Map(Object.entries(r.base_norms));
    this.lexemeNorm = new Map(Object.entries(r.lexeme_norm));
    this.rematch = new Map();
    for (const key of this.specials.keys()) {
      if (!(this.findPrefix(key) || this.findSuffix(key) || this.#infixTest(key) || key.includes(' '))) continue;
      const orths = this.span(key, false).map((t) => t.text);
      if (orths.length >= 2) {
        if (!this.rematch.has(orths[0])) this.rematch.set(orths[0], []);
        this.rematch.get(orths[0]).push([orths, key]);
      }
    }
  }

  #infixTest(s) { this.infix.lastIndex = 0; const ok = this.infix.test(s); this.infix.lastIndex = 0; return ok; }

  findPrefix(s) { const m = this.prefix.exec(s); return m ? m.index + m[0].length : 0; }

  findSuffix(s) { const m = this.suffix.exec(s); return m ? s.length - m.index : 0; }

  special(key) { return this.specials.get(key).map((e) => new Token(e.orth, '', e.norm ?? null)); }

  span(s, withSpecials = true) {
    const prefixes = []; const suffixes = []; let last = -1;
    while (s && s.length !== last) {
      if (withSpecials && this.specials.has(s)) break;
      last = s.length;
      const pre = this.findPrefix(s);
      const minusPre = pre ? s.slice(pre) : '';
      if (pre && withSpecials && minusPre && this.specials.has(minusPre)) { prefixes.push(s.slice(0, pre)); s = minusPre; break; }
      const suf = this.findSuffix(s.slice(pre));
      const minusSuf = suf ? s.slice(0, s.length - suf) : '';
      if (suf && withSpecials && minusSuf && this.specials.has(minusSuf)) { suffixes.push(s.slice(s.length - suf)); s = minusSuf; break; }
      if (pre && suf && pre + suf <= s.length) { prefixes.push(s.slice(0, pre)); suffixes.push(s.slice(s.length - suf)); s = s.slice(pre, s.length - suf); }
      else if (pre) { prefixes.push(s.slice(0, pre)); s = minusPre; }
      else if (suf) { suffixes.push(s.slice(s.length - suf)); s = minusSuf; }
    }
    const out = prefixes.map((p) => new Token(p));
    if (s) {
      if (withSpecials && this.specials.has(s)) out.push(...this.special(s));
      else if (this.url && this.url.test(s)) out.push(new Token(s));
      else {
        let start = 0;
        for (const m of s.matchAll(this.infix)) {
          const a = m.index; const b = m.index + m[0].length;
          if (a === 0) continue;
          if (a !== start) out.push(new Token(s.slice(start, a)));
          if (a !== b) out.push(new Token(s.slice(a, b)));
          start = b;
        }
        if (start < s.length) out.push(new Token(s.slice(start)));
      }
    }
    return out.concat(suffixes.reverse().map((x) => new Token(x)));
  }

  emit(out, span) { out.push(...(this.specials.has(span) ? this.special(span) : this.span(span))); }

  rejoin(tokens) {
    const spans = [];
    tokens.forEach((t, i) => {
      for (const [seq, key] of this.rematch.get(t.text) ?? []) {
        const end = i + seq.length;
        if (end <= tokens.length && seq.every((a, k) => a === tokens[i + k].text)
            && tokens.slice(i, end - 1).map((x) => x.text + x.whitespace).join('') + tokens[end - 1].text === key) spans.push([i, end, key]);
      }
    });
    if (!spans.length) return tokens;
    spans.sort((x, y) => (y[1] - y[0]) - (x[1] - x[0]) || x[0] - y[0]);
    const seen = new Array(tokens.length).fill(false); const kept = [];
    for (const [a, b, key] of spans) {
      if (!seen[a] && !seen[b - 1]) kept.push([a, b, key]);
      for (let j = a; j < b; j += 1) seen[j] = true;
    }
    kept.sort((x, y) => x[0] - y[0] || x[1] - y[1]);
    const out = []; let i = 0; let k = 0;
    while (i < tokens.length) {
      if (k < kept.length && kept[k][0] === i) {
        const [, b, key] = kept[k]; k += 1;
        const tail = tokens[b - 1].whitespace;
        out.push(...this.special(key));
        out[out.length - 1].whitespace = tail;
        i = b;
      } else { out.push(tokens[i]); i += 1; }
    }
    return out;
  }

  tokenize(text) {
    const out = [];
    if (!text) return out;
    const sp = (c) => /\s/u.test(c);
    let inWs = sp(text[0]); let start = 0;
    for (let i = 0; i < text.length; i += 1) {
      const c = text[i];
      if (sp(c) !== inWs) {
        if (start < i) this.emit(out, text.slice(start, i));
        if (c === ' ') { if (out.length) out[out.length - 1].whitespace = ' '; start = i + 1; }
        else start = i;
        inWs = !inWs;
      }
    }
    if (start < text.length) {
      this.emit(out, text.slice(start));
      if (out.length) out[out.length - 1].whitespace = text.endsWith(' ') && !inWs ? ' ' : '';
    }
    return this.rejoin(out);
  }

  stringId(s) { const v = this.symbols.get(s); return v !== undefined ? BigInt(v) : murmur64a(Buffer.from(s, 'utf8')); }

  norm(t) {
    if (t.norm !== undefined && t.norm !== null) return t.norm;
    if (this.baseNorms.has(t.text)) return this.baseNorms.get(t.text);
    return this.lexemeNorm.get(murmur64a(Buffer.from(t.text, 'utf8')).toString()) ?? lower(t.text);
  }
}

// ---------------------------------------------------------------- tagger (tagger.onnx)

export function shape(text) {
  const c = cps(text);
  if (c.length >= 100) return 'LONG';
  const out = []; let run = 0; let prev = '';
  for (const ch of c) {
    const s = /\p{L}/u.test(ch) ? (RE_UPPER.test(ch) ? 'X' : 'x') : RE_DIGIT.test(ch) ? 'd' : ch;
    run = s === prev ? run + 1 : 1;
    prev = s;
    if (run <= 4) out.push(s);
  }
  return out.join('');
}

export class Tagger {
  constructor(folder, tokenizer, session, ort) {
    this.meta = JSON.parse(fs.readFileSync(path.join(folder, 'tagger.json'), 'utf8'));
    this.tok = tokenizer; this.session = session; this.ort = ort;
  }

  rows(tokens) {
    const { meta } = this;
    const out = new BigInt64Array(tokens.length * 6 * 4);
    tokens.forEach((t, i) => {
      const c = cps(t.text);
      const s = (x) => this.tok.stringId(x);
      const keys = [s(this.tok.norm(t)), s(c.slice(0, 1).join('')), s(c.slice(-3).join('')), s(shape(t.text)), t.whitespace ? 1n : 0n, isSpaceStr(t.text) ? 1n : 0n];
      keys.forEach((k, j) => {
        thincHash(k, meta.seeds[j]).forEach((h, q) => { out[(i * 6 + j) * 4 + q] = h % BigInt(meta.rows[j]); });
      });
    });
    return out;
  }

  async tag(tokens) {
    if (!tokens.length) return [];
    const rows = new this.ort.Tensor('int64', this.rows(tokens), [tokens.length, 6, 4]);
    const { logits } = await this.session.run({ rows });
    const n = logits.dims[1]; const d = logits.data;
    return tokens.map((_, i) => {
      let best = 0;
      for (let k = 1; k < n; k += 1) if (d[i * n + k] > d[i * n + best]) best = k;
      return this.meta.labels[best];
    });
  }
}

// ---------------------------------------------------------------- number words (num2words' English, as misaki uses it)

const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve',
  'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const SCALES = ['', 'thousand', 'million', 'billion', 'trillion', 'quadrillion', 'quintillion'];

const under100 = (v) => (v < 20 ? ONES[v] : TENS[Math.floor(v / 10)] + (v % 10 ? `-${ONES[v % 10]}` : ''));
const under1000 = (v) => { const h = Math.floor(v / 100); const r = v % 100; return h ? `${ONES[h]} hundred${r ? ` and ${under100(r)}` : ''}` : under100(r); };

export function cardinal(n) {
  n = BigInt(n);
  if (n < 0n) return `minus ${cardinal(-n)}`;
  if (n === 0n) return 'zero';
  const groups = []; let scale = 0;
  while (n) { const g = Number(n % 1000n); n /= 1000n; if (g) groups.push([g, scale]); scale += 1; }
  groups.reverse();
  const parts = groups.map(([g, s]) => under1000(g) + (s ? ` ${SCALES[s]}` : ''));
  if (parts.length === 1) return parts[0];
  const [g, s] = groups[groups.length - 1];
  return parts.slice(0, -1).join(', ') + (s === 0 && g < 100 ? ' and ' : ', ') + parts[parts.length - 1];
}

export function ordinal(n) {
  const c = cardinal(n);
  const sp = c.lastIndexOf(' ');
  const head = sp >= 0 ? c.slice(0, sp + 1) : '';
  const tail = sp >= 0 ? c.slice(sp + 1) : c;
  const hyI = tail.lastIndexOf('-');
  const hy = hyI >= 0 ? tail.slice(0, hyI + 1) : '';
  const word = hyI >= 0 ? tail.slice(hyI + 1) : tail;
  const last = { one: 'first', two: 'second', three: 'third', five: 'fifth', eight: 'eighth', nine: 'ninth', twelve: 'twelfth' }[word]
    ?? (word.endsWith('y') ? `${word.slice(0, -1)}ieth` : `${word}th`);
  return head + hy + last;
}

export function year(n) {
  const a = Math.abs(Number(n)); const high = Math.floor(a / 100); const low = a % 100;
  if (high === 0 || (high % 10 === 0 && low < 10) || high >= 100) return cardinal(n);
  const tail = low === 0 ? 'hundred' : low < 10 ? `oh-${cardinal(low)}` : cardinal(low);
  return `${cardinal(high)} ${tail}`;
}

function decimalWords(s) {
  const dot = s.indexOf('.');
  const whole = dot >= 0 ? s.slice(0, dot) : s;
  const frac = (dot >= 0 ? s.slice(dot + 1) : '').replace(/0+$/, '');
  const neg = whole.startsWith('-');
  const head = cardinal(neg ? -BigInt(whole.slice(1) || '0') : BigInt(whole || '0'));
  return head + (frac ? ` point ${cps(frac).map((c) => ONES[Number(c)]).join(' ')}` : '');
}

const pyFloatRepr = (x) => { const s = String(x); return /[.e]/.test(s) || !Number.isFinite(x) ? s : `${s}.0`; };
const pyInt = (s) => BigInt(String(s).trim());

// ---------------------------------------------------------------- guesser (g2p_en) for words no lexicon has

const ARPABET = ['<pad>', '<unk>', '<s>', '</s>', 'AA0', 'AA1', 'AA2', 'AE0', 'AE1', 'AE2', 'AH0', 'AH1', 'AH2', 'AO0', 'AO1',
  'AO2', 'AW0', 'AW1', 'AW2', 'AY0', 'AY1', 'AY2', 'B', 'CH', 'D', 'DH', 'EH0', 'EH1', 'EH2', 'ER0', 'ER1', 'ER2',
  'EY0', 'EY1', 'EY2', 'F', 'G', 'HH', 'IH0', 'IH1', 'IH2', 'IY0', 'IY1', 'IY2', 'JH', 'K', 'L', 'M', 'N', 'NG',
  'OW0', 'OW1', 'OW2', 'OY0', 'OY1', 'OY2', 'P', 'R', 'S', 'SH', 'T', 'TH', 'UH0', 'UH1', 'UH2', 'UW', 'UW0',
  'UW1', 'UW2', 'V', 'W', 'Y', 'Z', 'ZH'];
const VOWEL_IPA = { AA: 'ɑ', AE: 'æ', AO: 'ɔ', AW: 'W', AY: 'I', EH: 'ɛ', EY: 'A', IH: 'ɪ', IY: 'i', OW: 'O', OY: 'Y', UH: 'ʊ' };
const CONS_IPA = { B: 'b', CH: 'ʧ', D: 'd', DH: 'ð', F: 'f', G: 'ɡ', HH: 'h', JH: 'ʤ', K: 'k', L: 'l', M: 'm', N: 'n', NG: 'ŋ',
  P: 'p', R: 'ɹ', S: 's', SH: 'ʃ', T: 't', TH: 'θ', V: 'v', W: 'w', Y: 'j', Z: 'z', ZH: 'ʒ' };

const arpaStress = (p) => (p && /[0-9]$/.test(p) ? p[p.length - 1] : null);
const arpaVowel = (p) => p != null && (arpaStress(p) != null || p === 'UW');

export function arpabetToMisaki(ps, word) {
  const at = (i) => (i >= 0 && i < ps.length ? ps[i] : null);
  const out = []; let i = 0;
  while (i < ps.length) {
    const p = ps[i]; const prev = at(i - 1); const nxt = at(i + 1); const after = at(i + 2);
    if (p === 'T' && arpaVowel(prev) && nxt === 'AH0' && after === 'N' && !arpaVowel(at(i + 3))) { out.push('ʔn'); i += 3; continue; }
    if (arpaVowel(p)) {
      const s = arpaStress(p);
      out.push({ 1: 'ˈ', 2: 'ˌ' }[s] ?? '');
      const base = p.replace(/[012]+$/, ''); const un = s === '0' || s === null;
      if (base === 'AH') {
        const syl = prev !== null && (
          (nxt === 'L' && after === null && !arpaVowel(prev) && !['L', 'R', 'Y', 'W', 'SH', 'ZH', 'CH', 'JH'].includes(prev))
          || (nxt === 'N' && ['T', 'D', 'S', 'Z'].includes(prev) && !arpaVowel(after)));
        out.push(un ? (syl ? 'ᵊ' : 'ə') : 'ʌ');
      } else if (base === 'ER') out.push(un ? 'əɹ' : 'ɜɹ');
      else if (base === 'IH' && un && ((nxt === 'D' && after === null && ['T', 'D'].includes(prev))
        || (nxt === 'S' && after === 'T' && i + 3 === ps.length && word.endsWith('est'))
        || (nxt === 'Z' && after === null && ['S', 'Z', 'SH', 'ZH', 'CH', 'JH'].includes(prev)))) out.push('ᵻ');
      else out.push(VOWEL_IPA[base] ?? 'u');
    } else if (p === 'T' && (arpaVowel(prev) || prev === 'R') && nxt !== null && arpaStress(nxt) === '0') out.push('ɾ');
    else out.push(CONS_IPA[p] ?? 'ʒ');
    i += 1;
  }
  return out.join('');
}

export class Guesser {
  constructor(enc, dec, ort) { this.enc = enc; this.dec = dec; this.ort = ort; this.cache = new Map(); }

  async arpabet(word) {
    const ids = [...cps(word).map((c) => (c >= 'a' && c <= 'z' ? c.charCodeAt(0) - 94 : 1)), 2];
    const T = this.ort.Tensor;
    let { h } = await this.enc.run({ letters: new T('int64', BigInt64Array.from(ids.map(BigInt)), [1, ids.length]) });
    const out = []; let last = 2;
    for (let step = 0; step < 20; step += 1) {
      const r = await this.dec.run({ last: new T('int64', BigInt64Array.from([BigInt(last)]), [1, 1]), h });
      h = r.h_out;
      const d = r.logits.data; let best = 0;
      for (let k = 1; k < d.length; k += 1) if (d[k] > d[best]) best = k;
      if (best === 3) break;
      if (best > 3) out.push(ARPABET[best]);
      last = best;
    }
    return out;
  }

  /** misaki's American phonemes for a word of letters (accents folded), else null. */
  async guess(word) {
    const w = foldAccents(lower(word));
    if (!w || !/^[a-z]+$/.test(w)) return null;
    if (this.cache.has(w)) return this.cache.get(w);
    const a = await this.arpabet(w);
    const ps = a.length ? arpabetToMisaki(a, w) : null;
    if (this.cache.size > 5000) this.cache.clear();
    this.cache.set(w, ps);
    return ps;
  }
}

// ---------------------------------------------------------------- misaki 0.9.4 en.py (Apache-2.0)

class MToken {
  constructor({ text, tag, whitespace, phonemes = null, _ = {} }) { Object.assign(this, { text, tag, whitespace, phonemes }); this._ = { alias: null, stress: null, currency: null, num_flags: '', prespace: false, rating: null, is_head: true, ..._ }; }

  /** dataclasses.replace: the same fields, `over` replacing some (`_` is shared unless given). */
  copy(over = {}) { return Object.assign(Object.create(MToken.prototype), this, over); }
}

const caseWeight = (text) => cps(text).reduce((n, c) => n + (c === lower(c) ? 1 : 2), 0);

function mergeTokens(tokens, unk = null) {
  const stress = new Set(tokens.map((t) => t._.stress).filter((s) => s !== null && s !== undefined));
  const currency = tokens.map((t) => t._.currency).filter((c) => c !== null && c !== undefined);
  const ratings = tokens.map((t) => t._.rating ?? null);
  let phonemes = null;
  if (unk !== null) {
    phonemes = '';
    for (const tk of tokens) {
      if (tk._.prespace && phonemes && !/\s/u.test(phonemes[phonemes.length - 1]) && tk.phonemes) phonemes += ' ';
      phonemes += tk.phonemes === null ? unk : tk.phonemes;
    }
  }
  let best = tokens[0];
  for (const t of tokens) if (caseWeight(t.text) > caseWeight(best.text)) best = t;
  const flags = [...new Set(tokens.flatMap((t) => cps(t._.num_flags ?? '')))].sort().join('');
  return new MToken({
    text: tokens.slice(0, -1).map((t) => t.text + t.whitespace).join('') + tokens[tokens.length - 1].text,
    tag: best.tag, whitespace: tokens[tokens.length - 1].whitespace, phonemes,
    _: { is_head: tokens[0]._.is_head, alias: null, stress: stress.size === 1 ? [...stress][0] : null,
      currency: currency.length ? currency.reduce((a, b) => (b > a ? b : a)) : null, num_flags: flags, prespace: tokens[0]._.prespace,
      rating: ratings.includes(null) ? null : Math.min(...ratings) },
  });
}

const DIPHTHONGS = new Set('AIOQWYʤʧ');
const stressWeight = (ps) => (ps ? cps(ps).reduce((n, c) => n + (DIPHTHONGS.has(c) ? 2 : 1), 0) : 0);

const SUBTOKEN_REGEX = /^['‘’]+|\p{Lu}(?=\p{Lu}\p{Ll})|(?:^-)?(?:\p{Nd}?[,.]?\p{Nd})+|[-_]+|['‘’]{2,}|\p{L}*?(?:['‘’]\p{L})*?\p{Ll}(?=\p{Lu})|\p{L}+(?:['‘’]\p{L})*|[^-_\p{L}'‘’\p{Nd}]|['‘’]+$/gu;
const subtokenize = (word) => [...word.matchAll(SUBTOKEN_REGEX)].map((m) => m[0]);
const LINK_REGEX = /\[([^\]]+)\]\(([^)]*)\)/g;

const SUBTOKEN_JUNKS = new Set("',-._‘’/");
const PUNCTS = new Set(';:,.!?—…"“”');
const NON_QUOTE_PUNCTS = new Set([...PUNCTS].filter((p) => !'"“”'.includes(p)));
const PUNCT_TAGS = new Set(['.', ',', '-LRB-', '-RRB-', '``', '""', "''", ':', '$', '#', 'NFP']);
const PUNCT_TAG_PHONEMES = { '-LRB-': '(', '-RRB-': ')', '``': '\u201c', '""': '\u201d', "''": '\u201d' };
const LEXICON_ORDS = new Set([39, 45, ...Array.from({ length: 26 }, (_, i) => 65 + i), ...Array.from({ length: 26 }, (_, i) => 97 + i)]);
const lexiconChars = (w) => cps(w).every((c) => LEXICON_ORDS.has(c.codePointAt(0)));
const CONSONANTS = new Set('bdfhjklmnpstvwzðŋɡɹɾʃʒʤʧθ');
const US_TAUS = new Set('AIOWYiuæɑəɛɪɹʊʌ');
const CURRENCIES = { $: ['dollar', 'cent'], '£': ['pound', 'pence'], '€': ['euro', 'cent'] };
const ORDINALS = new Set(['st', 'nd', 'rd', 'th']);
const ADD_SYMBOLS = { '.': 'dot', '/': 'slash' };
const SYMBOLS = { '%': 'percent', '&': 'and', '+': 'plus', '@': 'at' };
const PRIMARY = 'ˈ'; const SECONDARY = 'ˌ';
const VOWELS = new Set('AIOQWYaiuæɑɒɔəɛɜɪʊʌᵻ');
const hasVowel = (ps) => cps(ps).some((c) => VOWELS.has(c));
const hasStress = (ps) => ps.includes(PRIMARY) || ps.includes(SECONDARY);
const rsplitOnce = (s, sep) => { const i = s.lastIndexOf(sep); return i < 0 ? [s] : [s.slice(0, i), s.slice(i + sep.length)]; };

function restress(ps) {
  const ips = cps(ps).map((p, i) => [i, p]);
  for (let i = 0; i < ips.length; i += 1) {
    if (ips[i][1] === PRIMARY || ips[i][1] === SECONDARY) {
      const j = ips.slice(i).find(([, v]) => VOWELS.has(v))?.[0];
      if (j !== undefined) ips[i] = [j - 0.5, ips[i][1]];
    }
  }
  ips.sort((a, b) => a[0] - b[0] || (a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0));
  return ips.map(([, p]) => p).join('');
}

export function applyStress(ps, stress) {
  if (stress === null || stress === undefined || ps === null || ps === undefined) return ps;
  if (stress < -1) return ps.replaceAll(PRIMARY, '').replaceAll(SECONDARY, '');
  if (stress === -1 || ((stress === 0 || stress === -0.5) && ps.includes(PRIMARY))) return ps.replaceAll(SECONDARY, '').replaceAll(PRIMARY, SECONDARY);
  if ([0, 0.5, 1].includes(stress) && !hasStress(ps)) return hasVowel(ps) ? restress(SECONDARY + ps) : ps;
  if (stress >= 1 && !ps.includes(PRIMARY) && ps.includes(SECONDARY)) return ps.replaceAll(SECONDARY, PRIMARY);
  if (stress > 1 && !hasStress(ps)) return hasVowel(ps) ? restress(PRIMARY + ps) : ps;
  return ps;
}

// Changed from Co-Agent's file: the words stay as they lie in the file, sorted, and are looked up there. As two Maps with
// their capital and small forms they took some 90 MB for American alone; this takes 7. words-same.test.mjs compares both.
class Words {
  constructor(text, kind) {
    const at = [];
    for (let i = 0; i < text.length;) { let e = text.indexOf(10, i); if (e < 0) e = text.length; if (text[i] === kind) at.push(i + 2); i = e + 1; }
    const end = (i) => text.indexOf(9, i);
    this.text = text; this.at = Uint32Array.from(at).sort((x, y) => text.compare(text, y, end(y), x, end(x)));
  }

  own(word) {
    const w = Buffer.from(word); const { text, at } = this; let lo = 0; let hi = at.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1; const i = at[mid]; const e = text.indexOf(9, i); const c = text.compare(w, 0, w.length, i, e);
      if (c === 0) { let z = text.indexOf(10, e); if (z < 0) z = text.length; const v = text.toString('utf8', e + 1, z); return v.startsWith('{') ? JSON.parse(v) : v; }
      if (c < 0) lo = mid + 1; else hi = mid - 1;
    }
    return undefined;
  }

  /** The word itself, else its other form: "Apple" from "apple", "paris" from "Paris". */
  get(word) {
    const v = this.own(word); if (v !== undefined || cps(word).length < 2) return v;
    const small = lower(word); const big = capitalize(word);
    if (word === small) return word === big ? undefined : this.own(capitalize(word));
    return word === big && capitalize(small) === word ? this.own(small) : undefined;
  }

  has(word) { return this.get(word) !== undefined; }
}

const lexCache = new Map();
function loadLexicon(folder, british) {
  const file = path.join(folder, `lexicon-${british ? 'gb' : 'us'}.tsv.gz`);
  if (lexCache.has(file)) return lexCache.get(file);
  const text = zlib.gunzipSync(fs.readFileSync(file));
  const out = { golds: new Words(text, 103), silvers: new Words(text, 115) }; // g and s
  lexCache.set(file, out);
  return out;
}

const parentTag = (tag) => {
  if (tag === null || tag === undefined) return tag;
  if (tag.startsWith('VB')) return 'VERB';
  if (tag.startsWith('NN')) return 'NOUN';
  if (tag.startsWith('ADV') || tag.startsWith('RB')) return 'ADV';
  if (tag.startsWith('ADJ') || tag.startsWith('JJ')) return 'ADJ';
  return tag;
};

export class Lexicon {
  constructor(british, folder) {
    this.british = british;
    this.capStresses = [0.5, 2];
    Object.assign(this, loadLexicon(folder, british));
  }

  getNNP(word) {
    const ps = cps(word).filter((c) => /\p{L}/u.test(c)).map((c) => this.golds.get(upper(c)));
    if (ps.some((p) => p === undefined || p === null || typeof p !== 'string')) return [null, null];
    const parts = rsplitOnce(applyStress(ps.join(''), 0), SECONDARY);
    return [parts.join(PRIMARY), 3];
  }

  getSpecialCase(word, tag, stress, ctx) {
    if (tag === 'ADD' && word in ADD_SYMBOLS) return this.lookup(ADD_SYMBOLS[word], null, -0.5, ctx);
    if (Object.hasOwn(SYMBOLS, word)) return this.lookup(SYMBOLS[word], null, null, ctx);
    const stripped = word.replace(/^\.+|\.+$/g, '');
    if (stripped.includes('.') && isAlpha(word.replaceAll('.', '')) && Math.max(...word.split('.').map((x) => cps(x).length)) < 3) return this.getNNP(word);
    if (word === 'a' || word === 'A') return [tag === 'DT' ? 'ɐ' : 'ˈA', 4];
    if (['am', 'Am', 'AM'].includes(word)) {
      if (tag?.startsWith('NN')) return this.getNNP(word);
      if (ctx.future_vowel === null || word !== 'am' || (stress && stress > 0)) return [this.golds.get('am'), 4];
      return ['ɐm', 4];
    }
    if (['an', 'An', 'AN'].includes(word)) {
      if (word === 'AN' && tag?.startsWith('NN')) return this.getNNP(word);
      return ['ɐn', 4];
    }
    if (word === 'I' && tag === 'PRP') return [`${SECONDARY}I`, 4];
    if (['by', 'By', 'BY'].includes(word) && parentTag(tag) === 'ADV') return ['bˈI', 4];
    if (word === 'to' || word === 'To' || (word === 'TO' && (tag === 'TO' || tag === 'IN'))) {
      return [ctx.future_vowel === null ? this.golds.get('to') : ctx.future_vowel === false ? 'tə' : 'tʊ', 4];
    }
    if (word === 'in' || word === 'In' || (word === 'IN' && tag !== 'NNP')) {
      return [(ctx.future_vowel === null || tag !== 'IN' ? PRIMARY : '') + 'ɪn', 4];
    }
    if (word === 'the' || word === 'The' || (word === 'THE' && tag === 'DT')) return [ctx.future_vowel === true ? 'ði' : 'ðə', 4];
    if (tag === 'IN' && /^vs\.?$/i.test(word)) return this.lookup('versus', null, null, ctx);
    if (['used', 'Used', 'USED'].includes(word)) {
      if ((tag === 'VBD' || tag === 'JJ') && ctx.future_to) return [this.golds.get('used').VBD, 4];
      return [this.golds.get('used').DEFAULT, 4];
    }
    return [null, null];
  }

  isKnown(word, tag) {
    if (this.golds.has(word) || Object.hasOwn(SYMBOLS, word) || this.silvers.has(word)) return true;
    if (!isAlpha(word) || !lexiconChars(word)) return false;
    if (cps(word).length === 1) return true;
    if (word === upper(word) && this.golds.has(lower(word))) return true;
    return word.slice(1) === upper(word.slice(1));
  }

  lookup(word, tag, stress, ctx) {
    let isNNP = null;
    if (word === upper(word) && !this.golds.has(word)) { word = lower(word); isNNP = tag === 'NNP'; }
    let ps = this.golds.get(word) ?? null; let rating = 4;
    if (ps === null && !isNNP) { ps = this.silvers.get(word) ?? null; rating = 3; }
    if (ps !== null && typeof ps === 'object') {
      if (ctx && ctx.future_vowel === null && Object.hasOwn(ps, 'None')) tag = 'None';
      else if (!(typeof tag === 'string' && Object.hasOwn(ps, tag))) tag = parentTag(tag);
      ps = typeof tag === 'string' && Object.hasOwn(ps, tag) ? ps[tag] : ps.DEFAULT;
    }
    if (ps === null || ps === undefined || (isNNP && !ps.includes(PRIMARY))) {
      const [p, r] = this.getNNP(word);
      if (p !== null) return [p, r];
      return [null, null];
    }
    return [applyStress(ps, stress), rating];
  }

  _s(stem) {
    if (!stem) return null;
    const l = stem[stem.length - 1];
    if ('ptkfθ'.includes(l)) return `${stem}s`;
    if ('szʃʒʧʤ'.includes(l)) return `${stem}${this.british ? 'ɪ' : 'ᵻ'}z`;
    return `${stem}z`;
  }

  stemS(word, tag, stress, ctx) {
    if (word.length < 3 || !word.endsWith('s')) return [null, null];
    let stem;
    if (!word.endsWith('ss') && this.isKnown(word.slice(0, -1), tag)) stem = word.slice(0, -1);
    else if ((word.endsWith("'s") || (word.length > 4 && word.endsWith('es') && !word.endsWith('ies'))) && this.isKnown(word.slice(0, -2), tag)) stem = word.slice(0, -2);
    else if (word.length > 4 && word.endsWith('ies') && this.isKnown(`${word.slice(0, -3)}y`, tag)) stem = `${word.slice(0, -3)}y`;
    else return [null, null];
    const [ps, rating] = this.lookup(stem, tag, stress, ctx);
    return [this._s(ps), rating];
  }

  _ed(stem) {
    if (!stem) return null;
    const l = stem[stem.length - 1];
    if ('pkfθʃsʧ'.includes(l)) return `${stem}t`;
    if (l === 'd') return `${stem}${this.british ? 'ɪ' : 'ᵻ'}d`;
    if (l !== 't') return `${stem}d`;
    if (this.british || stem.length < 2) return `${stem}ɪd`;
    if (US_TAUS.has(stem[stem.length - 2])) return `${stem.slice(0, -1)}ɾᵻd`;
    return `${stem}ᵻd`;
  }

  stemEd(word, tag, stress, ctx) {
    if (word.length < 4 || !word.endsWith('d')) return [null, null];
    let stem;
    if (!word.endsWith('dd') && this.isKnown(word.slice(0, -1), tag)) stem = word.slice(0, -1);
    else if (word.length > 4 && word.endsWith('ed') && !word.endsWith('eed') && this.isKnown(word.slice(0, -2), tag)) stem = word.slice(0, -2);
    else return [null, null];
    const [ps, rating] = this.lookup(stem, tag, stress, ctx);
    return [this._ed(ps), rating];
  }

  _ing(stem) {
    if (!stem) return null;
    if (this.british) { if ('əː'.includes(stem[stem.length - 1])) return null; }
    else if (stem.length > 1 && stem[stem.length - 1] === 't' && US_TAUS.has(stem[stem.length - 2])) return `${stem.slice(0, -1)}ɾɪŋ`;
    return `${stem}ɪŋ`;
  }

  stemIng(word, tag, stress, ctx) {
    if (word.length < 5 || !word.endsWith('ing')) return [null, null];
    let stem;
    if (word.length > 5 && this.isKnown(word.slice(0, -3), tag)) stem = word.slice(0, -3);
    else if (this.isKnown(`${word.slice(0, -3)}e`, tag)) stem = `${word.slice(0, -3)}e`;
    else if (word.length > 5 && /([bcdgklmnprstvxz])\1ing$|cking$/.test(word) && this.isKnown(word.slice(0, -4), tag)) stem = word.slice(0, -4);
    else return [null, null];
    const [ps, rating] = this.lookup(stem, tag, stress, ctx);
    return [this._ing(ps), rating];
  }

  getWord(word, tag, stress, ctx) {
    const sc = this.getSpecialCase(word, tag, stress, ctx);
    if (sc[0] !== null && sc[0] !== undefined) return sc;
    const wl = lower(word);
    if (cps(word).length > 1 && isAlpha(word.replaceAll("'", '')) && word !== wl && (tag !== 'NNP' || cps(word).length > 7)
        && !this.golds.has(word) && !this.silvers.has(word) && (word === upper(word) || word.slice(1) === lower(word.slice(1)))
        && (this.golds.has(wl) || this.silvers.has(wl) || [this.stemS, this.stemEd, this.stemIng].some((fn) => fn.call(this, wl, tag, stress, ctx)[0]))) word = wl;
    if (this.isKnown(word, tag)) return this.lookup(word, tag, stress, ctx);
    if (word.endsWith("s'") && this.isKnown(`${word.slice(0, -2)}'s`, tag)) return this.lookup(`${word.slice(0, -2)}'s`, tag, stress, ctx);
    if (word.endsWith("'") && this.isKnown(word.slice(0, -1), tag)) return this.lookup(word.slice(0, -1), tag, stress, ctx);
    let r = this.stemS(word, tag, stress, ctx); if (r[0] !== null && r[0] !== undefined) return r;
    r = this.stemEd(word, tag, stress, ctx); if (r[0] !== null && r[0] !== undefined) return r;
    r = this.stemIng(word, tag, stress === null ? 0.5 : stress, ctx); if (r[0] !== null && r[0] !== undefined) return r;
    return [null, null];
  }

  static isCurrency(word) {
    if (!word.includes('.')) return true;
    if (word.split('.').length - 1 > 1) return false;
    return word.split('.')[1].length < 3;
  }

  getNumber(word, currency, isHead, numFlags) {
    const sm = /[a-z']+$/.exec(word);
    const suffix = sm ? sm[0] : null;
    if (suffix) word = word.slice(0, -suffix.length);
    const result = [];
    if (word.startsWith('-')) { result.push(this.lookup('minus', null, null, null)); word = word.slice(1); }
    const extendNum = (num, first = true, escape = false) => {
      const splits = (escape ? num : cardinal(pyInt(num))).split(/[^a-z]+/);
      splits.forEach((w, i) => {
        if (w !== 'and' || numFlags.includes('&')) {
          if (first && i === 0 && splits.length > 1 && w === 'one' && numFlags.includes('a')) result.push(['ə', 4]);
          else result.push(this.lookup(w, null, w === 'point' ? -2 : null, null));
        } else if (w === 'and' && numFlags.includes('n') && result.length) {
          result[result.length - 1] = [result[result.length - 1][0] + 'ən', result[result.length - 1][1]];
        }
      });
    };
    if (isDigitStr(word) && ORDINALS.has(suffix)) extendNum(ordinal(pyInt(word)), true, true);
    else if (!result.length && word.length === 4 && !Object.hasOwn(CURRENCIES, currency ?? '') && isDigitStr(word)) extendNum(year(Number(word)), true, true);
    else if (!isHead && !word.includes('.')) {
      const num = word.replaceAll(',', '');
      if (num[0] === '0' || num.length > 3) for (const n of num) extendNum(n, false);
      else if (num.length === 3 && !num.endsWith('00')) {
        extendNum(num[0]);
        if (num[1] === '0') { result.push(this.lookup('O', null, -2, null)); extendNum(num[2], false); }
        else extendNum(num.slice(1), false);
      } else extendNum(num);
    } else if (word.split('.').length - 1 > 1 || !isHead) {
      let first = true;
      for (const num of word.replaceAll(',', '').split('.')) {
        if (!num) { /* skip */ } else if (num[0] === '0' || (num.length !== 2 && [...num.slice(1)].some((n) => n !== '0'))) for (const n of num) extendNum(n, false);
        else extendNum(num, first);
        first = false;
      }
    } else if (Object.hasOwn(CURRENCIES, currency ?? '') && Lexicon.isCurrency(word)) {
      const nums = word.replaceAll(',', '').split('.'); const units = CURRENCIES[currency];
      let pairs = nums.slice(0, units.length).map((num, i) => [num ? Number(num) : 0, units[i]]);
      if (pairs.length > 1) { if (pairs[1][0] === 0) pairs = pairs.slice(0, 1); else if (pairs[0][0] === 0) pairs = pairs.slice(1); }
      pairs.forEach(([num, unit], i) => {
        if (i > 0) result.push(this.lookup('and', null, null, null));
        extendNum(String(num), i === 0);
        result.push(Math.abs(num) !== 1 && unit !== 'pence' ? this.stemS(`${unit}s`, null, null, null) : this.lookup(unit, null, null, null));
      });
    } else {
      if (isDigitStr(word)) word = cardinal(pyInt(word));
      else if (!word.includes('.')) word = ORDINALS.has(suffix) ? ordinal(pyInt(word.replaceAll(',', ''))) : cardinal(pyInt(word.replaceAll(',', '')));
      else {
        word = word.replaceAll(',', '');
        if (word[0] === '.') word = `point ${[...word.slice(1)].map((n) => cardinal(Number(n))).join(' ')}`;
        else word = decimalWords(pyFloatRepr(Number(word)));
      }
      extendNum(word, true, true);
    }
    if (!result.length) return [null, null];
    const ps = result.map(([p]) => p).join(' ');
    const rating = Math.min(...result.map(([, r]) => r ?? Infinity));
    if (suffix === 's' || suffix === "'s") return [this._s(ps), rating];
    if (suffix === 'ed' || suffix === "'d") return [this._ed(ps), rating];
    if (suffix === 'ing') return [this._ing(ps), rating];
    return [ps, rating];
  }

  appendCurrency(ps, currency) {
    if (!currency) return ps;
    const c = CURRENCIES[currency];
    const w = c ? this.stemS(`${c[0]}s`, null, null, null)[0] : null;
    return w ? `${ps} ${w}` : ps;
  }

  static isNumber(word, isHead) {
    if (cps(word).every((c) => !isDigitStr(c))) return false;
    for (const s of ['ing', "'d", 'ed', "'s", ...ORDINALS, 's']) { if (word.endsWith(s)) { word = word.slice(0, -s.length); break; } }
    return cps(word).every((c, i) => isDigitStr(c) || ',.'.includes(c) || (isHead && i === 0 && c === '-'));
  }

  call(tk, ctx) {
    let word = (tk._.alias ?? tk.text).replaceAll('\u2018', "'").replaceAll('\u2019', "'");
    word = word.normalize('NFKC');
    const stress = word === lower(word) ? null : this.capStresses[word === upper(word) ? 1 : 0];
    let [ps, rating] = this.getWord(word, tk.tag, stress, ctx);
    if (ps !== null && ps !== undefined) return [applyStress(this.appendCurrency(ps, tk._.currency), tk._.stress), rating];
    if (Lexicon.isNumber(word, tk._.is_head)) {
      [ps, rating] = this.getNumber(word, tk._.currency, tk._.is_head, tk._.num_flags ?? '');
      return [applyStress(ps, tk._.stress), rating];
    }
    return [null, null];
  }
}

function tokenContext(ctx, ps, token) {
  let vowel = ctx.future_vowel;
  if (ps) {
    for (const c of cps(ps)) {
      if (VOWELS.has(c) || CONSONANTS.has(c) || NON_QUOTE_PUNCTS.has(c)) { vowel = NON_QUOTE_PUNCTS.has(c) ? null : VOWELS.has(c); break; }
    }
  }
  const futureTo = token.text === 'to' || token.text === 'To' || (token.text === 'TO' && (token.tag === 'TO' || token.tag === 'IN'));
  return { future_vowel: vowel, future_to: futureTo };
}

function resolveTokens(tokens) {
  const text = tokens.slice(0, -1).map((t) => t.text + t.whitespace).join('') + tokens[tokens.length - 1].text;
  const kinds = new Set(cps(text).filter((c) => !SUBTOKEN_JUNKS.has(c)).map((c) => (/\p{L}/u.test(c) ? 0 : isDigitStr(c) ? 1 : 2)));
  const prespace = text.includes(' ') || text.includes('/') || kinds.size > 1;
  tokens.forEach((tk, i) => {
    if (tk.phonemes === null) {
      if (i === tokens.length - 1 && NON_QUOTE_PUNCTS.has(tk.text)) { tk.phonemes = tk.text; tk._.rating = 3; }
      else if (cps(tk.text).every((c) => SUBTOKEN_JUNKS.has(c))) { tk.phonemes = ''; tk._.rating = 3; }
    } else if (i > 0) tk._.prespace = prespace;
  });
  if (prespace) return;
  let idx = tokens.map((tk, i) => (tk.phonemes ? [tk.phonemes.includes(PRIMARY) ? 1 : 0, stressWeight(tk.phonemes), i] : null)).filter(Boolean);
  if (idx.length === 2 && cps(tokens[idx[0][2]].text).length === 1) {
    const i = idx[1][2];
    tokens[i].phonemes = applyStress(tokens[i].phonemes, -0.5);
    return;
  }
  if (idx.length < 2 || idx.reduce((n, [b]) => n + b, 0) <= Math.floor((idx.length + 1) / 2)) return;
  idx = idx.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]).slice(0, Math.floor(idx.length / 2));
  for (const [, , i] of idx) tokens[i].phonemes = applyStress(tokens[i].phonemes, -0.5);
}

function align(x, y) {
  const owner = [];
  x.forEach((t, k) => { for (let n = 0; n < t.length; n += 1) owner.push(k); });
  const out = []; let pos = 0;
  for (const t of y) { out.push(pos < owner.length ? owner[pos] : -1); pos += t.length; }
  return out;
}

export class G2P {
  constructor({ folder, british, tokenizer, tagger, fallback = null, unk = '' }) {
    Object.assign(this, { british, tokenizer, tagger, fallback, unk });
    this.lexicon = new Lexicon(british, folder);
  }

  static preprocess(text) {
    let result = ''; const tokens = []; const features = new Map(); let lastEnd = 0;
    text = text.replace(/^\s+/u, '');
    const words = (s) => s.split(/\s+/u).filter(Boolean);
    for (const m of text.matchAll(LINK_REGEX)) {
      result += text.slice(lastEnd, m.index);
      tokens.push(...words(text.slice(lastEnd, m.index)));
      let f = m[2];
      if (isDigitStr(f.slice(['-', '+'].includes(f.slice(0, 1)) ? 1 : 0))) f = Number(f);
      else if (f === '0.5' || f === '+0.5') f = 0.5;
      else if (f === '-0.5') f = -0.5;
      else if (f.length > 1 && f[0] === '/' && f.endsWith('/')) f = f[0] + f.slice(1).replace(/\/+$/, '');
      else if (f.length > 1 && f[0] === '#' && f.endsWith('#')) f = f[0] + f.slice(1).replace(/#+$/, '');
      else f = null;
      if (f !== null) features.set(tokens.length, f);
      result += m[1];
      tokens.push(m[1]);
      lastEnd = m.index + m[0].length;
    }
    if (lastEnd < text.length) { result += text.slice(lastEnd); tokens.push(...words(text.slice(lastEnd))); }
    return [result, tokens, features];
  }

  async tokenize(text, tokens, features) {
    const doc = this.tokenizer.tokenize(text);
    const tags = await this.tagger.tag(doc);
    const mt = doc.map((tk, i) => new MToken({ text: tk.text, tag: tags[i], whitespace: tk.whitespace, _: { is_head: true, num_flags: '', prespace: false } }));
    if (!features.size) return mt;
    const y2x = align(tokens, mt.map((t) => t.text));
    for (const [k, v] of features) {
      let i = 0;
      y2x.forEach((x, j) => {
        if (x !== k) return;
        if (j < mt.length) {
          if (typeof v !== 'string') mt[j]._.stress = v;
          else if (v.startsWith('/')) { mt[j]._.is_head = i === 0; mt[j].phonemes = i === 0 ? v.replace(/^\/+/, '') : ''; mt[j]._.rating = 5; }
          else if (v.startsWith('#')) mt[j]._.num_flags = v.replace(/^#+/, '');
        }
        i += 1;
      });
    }
    return mt;
  }

  foldLeft(tokens) {
    const result = [];
    for (let tk of tokens) {
      if (result.length && !tk._.is_head) tk = mergeTokens([result.pop(), tk], this.unk);
      result.push(tk);
    }
    return result;
  }

  static retokenize(tokens) {
    const words = []; let currency = null;
    tokens.forEach((token, i) => {
      let tks;
      if (token._.alias === null && token.phonemes === null) {
        tks = subtokenize(token.text).map((t) => token.copy({ text: t, whitespace: '', _: { is_head: true, num_flags: token._.num_flags, stress: token._.stress, prespace: false, alias: null, currency: null, rating: null } }));
      } else tks = [token];
      tks[tks.length - 1].whitespace = token.whitespace;
      tks.forEach((tk, j) => {
        if (tk._.alias !== null || tk.phonemes !== null) { /* kept */ }
        else if (tk.tag === '$' && Object.hasOwn(CURRENCIES, tk.text)) { currency = tk.text; tk.phonemes = ''; tk._.rating = 4; }
        else if (tk.tag === ':' && (tk.text === '-' || tk.text === '–')) { tk.phonemes = '—'; tk._.rating = 3; }
        else if (PUNCT_TAGS.has(tk.tag) && !cps(tk.text).every((c) => { const o = lower(c).codePointAt(0); return o >= 97 && o <= 122; })) {
          tk.phonemes = PUNCT_TAG_PHONEMES[tk.tag] ?? cps(tk.text).filter((c) => PUNCTS.has(c)).join(''); tk._.rating = 4;
        } else if (currency !== null) {
          if (tk.tag !== 'CD') currency = null;
          else if (j + 1 === tks.length && (i + 1 === tokens.length || tokens[i + 1].tag !== 'CD')) tk._.currency = currency;
        } else if (j > 0 && j < tks.length - 1 && tk.text === '2' && isAlpha(tks[j - 1].text.slice(-1) + tks[j + 1].text.slice(0, 1))) tk._.alias = 'to';
        if (tk._.alias !== null || tk.phonemes !== null) words.push(tk);
        else if (words.length && Array.isArray(words[words.length - 1]) && !words[words.length - 1][words[words.length - 1].length - 1].whitespace) {
          tk._.is_head = false; words[words.length - 1].push(tk);
        } else words.push(tk.whitespace ? tk : [tk]);
      });
    });
    return words.map((w) => (Array.isArray(w) && w.length === 1 ? w[0] : w));
  }

  /** Text -> { result, tokens }: the phoneme string and the merged tokens (misaki's G2P.__call__). */
  async run(text) {
    const [t, toks, features] = G2P.preprocess(text);
    let tokens = await this.tokenize(t, toks, features);
    tokens = this.foldLeft(tokens);
    tokens = G2P.retokenize(tokens);
    let ctx = { future_vowel: null, future_to: false };
    for (let i = tokens.length - 1; i >= 0; i -= 1) {
      const w = tokens[i];
      if (!Array.isArray(w)) {
        if (w.phonemes === null) [w.phonemes, w._.rating] = this.lexicon.call(w, ctx);
        if (w.phonemes === null && this.fallback) [w.phonemes, w._.rating] = await this.fallback(w);
        ctx = tokenContext(ctx, w.phonemes, w);
        continue;
      }
      let left = 0; let right = w.length; let shouldFallback = false;
      while (left < right) {
        const slice = w.slice(left, right);
        const tk = slice.some((x) => x._.alias !== null || x.phonemes !== null) ? null : mergeTokens(slice);
        const [ps, rating] = tk === null ? [null, null] : this.lexicon.call(tk, ctx);
        if (ps !== null && ps !== undefined) {
          w[left].phonemes = ps; w[left]._.rating = rating;
          for (const x of w.slice(left + 1, right)) x.phonemes = '';
          ctx = tokenContext(ctx, ps, tk);
          right = left; left = 0;
        } else if (left + 1 < right) left += 1;
        else {
          right -= 1;
          const x = w[right];
          if (x.phonemes === null) {
            if (cps(x.text).every((c) => SUBTOKEN_JUNKS.has(c))) { x.phonemes = ''; x._.rating = 3; }
            else if (this.fallback) { shouldFallback = true; break; }
          }
          left = 0;
        }
      }
      if (shouldFallback) {
        const tk = mergeTokens(w);
        [w[0].phonemes, w[0]._.rating] = await this.fallback(tk);
        for (let j = 1; j < w.length; j += 1) { w[j].phonemes = ''; w[j]._.rating = w[0]._.rating; }
      } else resolveTokens(w);
    }
    tokens = tokens.map((tk) => (Array.isArray(tk) ? mergeTokens(tk, this.unk) : tk));
    for (const tk of tokens) if (tk.phonemes) tk.phonemes = tk.phonemes.replaceAll('ɾ', 'T').replaceAll('ʔ', 't');
    return { result: tokens.map((tk) => (tk.phonemes ?? this.unk) + tk.whitespace).join(''), tokens };
  }
}

// ---------------------------------------------------------------- Kokoro's KPipeline, English path (Apache-2.0)

const tokensToPs = (tokens) => tokens.map((t) => t.phonemes + (t.whitespace ? ' ' : '')).join('').trim();

function waterfallLast(tokens, nextCount, waterfall = ['!.?…', ':;', ',—'], bumps = [')', '”']) {
  for (const w of waterfall) {
    let z = null;
    for (let i = tokens.length - 1; i >= 0; i -= 1) if (tokens[i].phonemes.length === 1 && w.includes(tokens[i].phonemes)) { z = i; break; }
    if (z === null) continue;
    z += 1;
    if (z < tokens.length && bumps.includes(tokens[z].phonemes)) z += 1;
    if (nextCount - cps(tokensToPs(tokens.slice(0, z))).length <= 510) return z;
  }
  return tokens.length;
}

function* enTokenize(tokens) {
  let tks = []; let pcount = 0;
  for (const t of tokens) {
    t.phonemes = t.phonemes ?? '';
    let nextPs = t.phonemes + (t.whitespace ? ' ' : '');
    const nextPcount = pcount + cps(nextPs.trimEnd()).length;
    if (nextPcount > 510) {
      const z = waterfallLast(tks, nextPcount);
      yield [tks.slice(0, z).map((x) => x.text + x.whitespace).join('').trim(), tokensToPs(tks.slice(0, z)), tks.slice(0, z)];
      tks = tks.slice(z);
      pcount = cps(tokensToPs(tks)).length;
      if (!tks.length) nextPs = nextPs.trimStart();
    }
    tks.push(t);
    pcount += cps(nextPs).length;
  }
  if (tks.length) yield [tks.map((x) => x.text + x.whitespace).join('').trim(), tokensToPs(tks), tks];
}

const CONTRACTION_ENDS = { s: '', ll: 'l', d: 'd', ve: 'v', re: 'ɹ', t: 't', m: 'm' };
const SYMBOL_WORDS = { '+': 'plus', '°': 'degrees', '%': 'percent', '&': 'and', '=': 'equals', '@': 'at', '/': 'slash' };
const RUNS = /[\p{L}\p{Nl}\p{No}]+(?:['’][\p{L}\p{Nl}\p{No}]+)*|\p{Nd}+|\s+|./gsu;
const CAMEL = /(?<=[a-z])(?=[A-Z])/;
const APOSTROPHE_PREFIX = { o: 'O', d: 'd', l: 'l' };
const LETTER_VOWELS = /[aeiouy]/;

function possessive(ps, spelling) {
  if (!ps) return ps;
  return ps + (/(s|x|z|sh|ch)$/.test(lower(spelling)) ? 'ᵻz' : 'z');
}

/**
 * One chunk -> the model's input: phoneme ids and one tag id per phoneme, each with a 0 at both ends; null for a
 * chunk without phonemes. vocab, tagset: config.json's.
 */
export function modelInput(chunk, vocab, tagset) {
  if (!chunk.phonemes) return null;
  const ids = [0, ...cps(chunk.phonemes).map((c) => vocab[c]).filter((i) => i !== undefined), 0];
  const tags = [0];
  for (const t of chunk.tokens ?? []) {
    const n = cps(t.phonemes ?? '').filter((c) => Object.hasOwn(vocab, c)).length;
    for (let k = 0; k < n; k += 1) tags.push(tagset[t.tag || '<none>'] ?? 0);
    if (t.whitespace) tags.push(tagset['<sp>']);
  }
  while (tags.length > 1 && tags[tags.length - 1] === tagset['<sp>']) tags.pop();
  tags.push(0);
  return { ids, tags: tags.length === ids.length ? tags : ids.map(() => 0) };
}

/**
 * Text -> chunks of at most 510 phonemes, as Kokoro's KPipeline(lang_code, model=False) yields them.
 * `lang` 'a' American or 'b' British. `extras` (default on): the three small rules named at the top of this file.
 */
export class Frontend {
  constructor({ lang = 'a', folder, tokenizer, tagger, guesser, extras = true }) {
    this.extras = extras;
    const word = async (w) => {
      w = w.replaceAll('’', "'").replace(/^'+|'+$/g, '');
      const parts = w.split(CAMEL).filter(Boolean);
      if (parts.length > 1) {
        const got = [];
        for (const x of parts) got.push(await word(x));
        if (parts[0] === 'Mc') got[0] = ['k', 'ɡ'].includes((got[1] ?? '').slice(0, 1)) ? 'mə' : 'mək';
        return got.filter(Boolean).join(' ');
      }
      const q = w.lastIndexOf("'");
      const head = q >= 0 ? w.slice(0, q) : ''; const tail = q >= 0 ? w.slice(q + 1) : w;
      if (head && Object.hasOwn(CONTRACTION_ENDS, lower(tail))) {
        const ps = await word(head);
        return lower(tail) === 's' ? possessive(ps, head) : (ps ?? '') + CONTRACTION_ENDS[lower(tail)];
      }
      if (w.includes("'")) {
        const k = w.indexOf("'");
        const first = w.slice(0, k); const rest = w.slice(k + 1);
        const got = await word(rest);
        const lead = APOSTROPHE_PREFIX[lower(first)];
        if (lead === undefined) return (await word(first) ?? '') + (got ?? '');
        return lead + (got ?? '');
      }
      if (this.extras) {
        if (/^[a-z]{2,5}$/.test(w) && !LETTER_VOWELS.test(w)) {
          const [ps] = this.g2p.lexicon.getNNP(w);
          if (ps) return ps;
        }
        const folded = foldAccents(w);
        if (folded !== w && /^[A-Za-z]+$/.test(folded)) {
          const [ps] = this.g2p.lexicon.lookup(folded, null, null, null);
          if (ps) return ps;
        }
      }
      return guesser.guess(w.replaceAll('æ', 'ae').replaceAll('œ', 'oe').replaceAll('Æ', 'Ae').replaceAll('Œ', 'Oe'));
    };
    const number = async (d) => {
      if (this.extras && d.length > 1 && d[0] === '0') {
        const out = [];
        for (const c of d) out.push(c === '0' ? this.g2p.lexicon.lookup('O', null, -2, null)[0] : (await this.g2p.run(cardinal(Number(c)))).result.trim());
        return out.join(' ');
      }
      return (await this.g2p.run(cardinal(pyInt(d)))).result;
    };
    const fallback = async (tk) => {
      const runs = [...tk.text.matchAll(RUNS)].map((m) => m[0]);
      const kind = (r) => (/^\p{L}/u.test(r) ? 'L' : /^\p{Nd}/u.test(r) ? 'D' : /^\s+$/u.test(r) ? ' ' : r);
      let out = '';
      for (let i = 0; i < runs.length; i += 1) {
        const r = runs[i]; const k = kind(r); const prev = i ? kind(runs[i - 1]) : ''; const nxt = i + 1 < runs.length ? kind(runs[i + 1]) : '';
        if (k === 'L' || k === 'D') {
          const ps = k === 'L' ? await word(r) : await number(r);
          if (ps) out += (out && (prev === 'L' || prev === 'D') && prev !== k ? ' ' : '') + ps;
        } else if (k === '-') out += prev === 'D' && nxt === 'D' ? ` ${await word('dash')} ` : (prev === 'L' && nxt === 'L' ? '' : ' ');
        else if (k === '–') out += ' ';
        else if (PUNCTS.has(k)) out += k;
        else if (Object.hasOwn(SYMBOL_WORDS, k)) out += ` ${await word(SYMBOL_WORDS[k])} `;
        else if (k === ' ') out += ' ';
      }
      out = out.replace(/ +/g, ' ').trim();
      return [out || null, 1];
    };
    this.g2p = new G2P({ folder, british: lang === 'b', tokenizer, tagger, fallback, unk: '' });
  }

  /** [{ graphemes, phonemes, tokens }] for the whole text (one entry per chunk of at most 510 phonemes). */
  async chunks(text, splitPattern = /\n+/) {
    const out = [];
    for (const graphemes of text.trim().split(splitPattern)) {
      if (!graphemes.trim()) continue;
      const { tokens } = await this.g2p.run(graphemes);
      for (const [gs, ps, tks] of enTokenize(tokens)) {
        if (!ps) continue;
        out.push({ graphemes: gs, phonemes: cps(ps).slice(0, 510).join(''), tokens: tks });
      }
    }
    return out;
  }
}
