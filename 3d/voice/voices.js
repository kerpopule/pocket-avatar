// @ts-nocheck
// Written by voice/browser.py from voice/nano/voices.mjs. Change that one.
import { fs, path, zlib, Buffer } from './server.js';
/**
 * Nano's voices: the 54 Kokoro-82M style packs (510 x 256 rows each), all speaking ENGLISH through the English front end.
 *
 *   voice.nanoVoice = "af_heart"                                   one pack (the default)
 *   voice.nanoVoice = { "blend": [["af_heart", 0.5], ["bf_emma", 0.5]] }   two packs mixed, weights normalised
 *
 * Accent: American ('a') and British ('b') packs read with their own lexicon; every other pack (French, Spanish,
 * Italian, Portuguese, Hindi, Japanese, Chinese) reads English with the American one. Nothing here speaks another
 * language: those packs give an accented English voice, nothing more.
 */
const NAMES = {
  af_alloy: 'Alloy', af_aoede: 'Aoede', af_bella: 'Bella', af_heart: 'Heart', af_jessica: 'Jessica', af_kore: 'Kore',
  af_nicole: 'Nicole', af_nova: 'Nova', af_river: 'River', af_sarah: 'Sarah', af_sky: 'Sky',
  am_adam: 'Adam', am_echo: 'Echo', am_eric: 'Eric', am_fenrir: 'Fenrir', am_liam: 'Liam', am_michael: 'Michael',
  am_onyx: 'Onyx', am_puck: 'Puck', am_santa: 'Santa',
  bf_alice: 'Alice', bf_emma: 'Emma', bf_isabella: 'Isabella', bf_lily: 'Lily',
  bm_daniel: 'Daniel', bm_fable: 'Fable', bm_george: 'George', bm_lewis: 'Lewis',
  ef_dora: 'Dora', em_alex: 'Alex', em_santa: 'Santa',
  ff_siwis: 'Siwis',
  hf_alpha: 'Alpha', hf_beta: 'Beta', hm_omega: 'Omega', hm_psi: 'Psi',
  if_sara: 'Sara', im_nicola: 'Nicola',
  jf_alpha: 'Alpha', jf_gongitsune: 'Gongitsune', jf_nezumi: 'Nezumi', jf_tebukuro: 'Tebukuro', jm_kumo: 'Kumo',
  pf_dora: 'Dora', pm_alex: 'Alex', pm_santa: 'Santa',
  zf_xiaobei: 'Xiaobei', zf_xiaoni: 'Xiaoni', zf_xiaoxiao: 'Xiaoxiao', zf_xiaoyi: 'Xiaoyi',
  zm_yunjian: 'Yunjian', zm_yunxi: 'Yunxi', zm_yunxia: 'Yunxia', zm_yunyang: 'Yunyang',
};
const ACCENT = { a: 'US', b: 'UK', e: 'Spanish accent', f: 'French accent', h: 'Hindi accent', i: 'Italian accent', j: 'Japanese accent', p: 'Portuguese accent', z: 'Chinese accent' };

export const NANO_DEFAULT_VOICE = 'af_heart';
export const NANO_VOICE_IDS = Object.freeze(Object.keys(NAMES));

/** The settings list: id, friendly label ("Heart (US, female)"), group, and the front end's accent. */
export const NANO_VOICES = Object.freeze(NANO_VOICE_IDS.map((id) => {
  const group = id[0] === 'a' ? 'American' : id[0] === 'b' ? 'British' : 'Accented English';
  const sex = id[1] === 'f' ? 'female' : 'male';
  return Object.freeze({ id, label: `${NAMES[id]} (${ACCENT[id[0]]}, ${sex})`, group, lang: id[0] === 'b' ? 'b' : 'a' });
}));

const BY_ID = new Map(NANO_VOICES.map((v) => [v.id, v]));

/**
 * A settings value -> { key, packs: [[id, weight]], lang }, or the default when it is missing or not valid.
 * `key` names the voice for cached clips ("af_heart", "blend:af_heart@0.5+bf_emma@0.5").
 */
export function resolveNanoVoice(value) {
  const one = (id) => ({ key: id, packs: [[id, 1]], lang: BY_ID.get(id).lang, valid: true });
  if (typeof value === 'string' && BY_ID.has(value.trim().toLowerCase())) return one(value.trim().toLowerCase());
  const b = value && typeof value === 'object' && !Array.isArray(value) ? value.blend : null;
  if (Array.isArray(b) && b.length >= 1 && b.length <= 2) {
    const parts = b.map((p) => (Array.isArray(p) ? [String(p[0] ?? '').toLowerCase(), Number(p[1])] : null));
    if (parts.every((p) => p && BY_ID.has(p[0]) && Number.isFinite(p[1]) && p[1] >= 0) && new Set(parts.map((p) => p[0])).size === parts.length) {
      const sum = parts.reduce((n, p) => n + p[1], 0);
      if (sum > 0) {
        const packs = parts.map(([id, w]) => [id, Math.round((w / sum) * 1000) / 1000]).filter(([, w]) => w > 0);
        if (packs.length === 1) return one(packs[0][0]);
        const lead = [...packs].sort((x, y) => y[1] - x[1])[0][0];
        return { key: `blend:${packs.map(([id, w]) => `${id}@${w}`).join('+')}`, packs, lang: BY_ID.get(lead).lang, valid: true };
      }
    }
  }
  return { ...one(NANO_DEFAULT_VOICE), valid: value === undefined || value === null || value === '' };
}

export const nanoVoiceLabel = (id) => BY_ID.get(id)?.label ?? null;
