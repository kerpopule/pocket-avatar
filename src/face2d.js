// @ts-nocheck
import { flat } from './flat';
/** The graphics chip takes a picture of the film, and mixes up to four mouths into it. */
function chip(canvas) {
  const S = canvas.width,
    gl = canvas.getContext('webgl', { alpha: false, antialias: false });
  if (!gl) return null;
  gl.viewport(0, 0, S, S);
  const sh = (t, s) => {
      const o = gl.createShader(t);
      gl.shaderSource(o, s);
      gl.compileShader(o);
      if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o));
      return o;
    },
    pr = gl.createProgram();
  gl.attachShader(
    pr,
    sh(gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 q;void main(){q=vec2(p.x*.5+.5,.5-p.y*.5)*640.;gl_Position=vec4(p,0,1);}'),
  );
  gl.attachShader(
    pr,
    sh(
      gl.FRAGMENT_SHADER,
      `precision highp float;varying vec2 q;uniform sampler2D v;uniform vec4 c[4];uniform vec2 b;
vec3 at(vec2 p){return texture2D(v,p/vec2(1280.,1072.)).rgb;}
void main(){vec3 o=at(clamp(q,vec2(.5),vec2(638.5)));vec2 r=q-b;vec2 e=min(r,vec2(320.,216.)-r);
if(e.x>3.&&e.y>3.){vec3 m=vec3(0.);for(int i=0;i<4;i++)m+=c[i].z*at(c[i].xy+r);vec2 k=smoothstep(vec2(4.),vec2(34.,26.),e);o=mix(o,m,k.x*k.y);}gl_FragColor=vec4(o,1.);}`,
    ),
  );
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const [k, x] of [
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
  ])
    gl.texParameteri(gl.TEXTURE_2D, k, x);
  const uni = gl.getUniformLocation(pr, 'c'),
    ub = gl.getUniformLocation(pr, 'b');
  gl.uniform2f(ub, 165, 339);
  return {
    place: (x, y) => gl.uniform2f(ub, x, y),
    film: video => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, video),
    paint(u) {
      gl.uniform4fv(uni, u);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}

// A ready-made person speaking live on any phone: one small looping video holds her face and, beside it, her mouth in twelve shapes for every moment.
// The voice comes with the time of each sound; the graphics chip only mixes the right mouths into the picture. Nothing is computed by AI here.
export function liveFace(canvas, video) {
  const S = 640,
    CW = 320,
    CH = 216,
    VW = 1280,
    VH = 1072;
  const AT = {
      REST: [640, 0],
      PBM: [960, 0],
      FV: [640, 216],
      UW: [960, 216],
      OW: [0, 640],
      SH: [320, 640],
      S: [640, 640],
      IY: [960, 640],
      O1: [0, 856],
      O2: [320, 856],
      O3: [640, 856],
      O4: [960, 856],
    },
    NAMES = Object.keys(AT);
  const STEPS = [
    ['REST', 0],
    ['O1', 0.05],
    ['O2', 0.1],
    ['O3', 0.155],
    ['O4', 0.215],
  ];
  canvas.width = canvas.height = S;
  const art = chip(canvas) ?? flat(canvas);
  if (!art) return null;

  // a target is a shape by name or, for open mouths, a number: how far open. Two-part vowels glide.
  const T = {};
  const put = (s, ...v) => {
    for (const c of s) T[c] = v;
  };
  put('pbm', 'PBM');
  put('fvʋ', 'FV');
  put('wu', 'UW');
  put('ʊ', 'UW');
  put('ʃʒʧʤɹr', 'SH');
  put('sz', 'S');
  put('tdnlɾʔ', 0.055);
  put('θð', 0.075);
  put('kɡŋx', 0.075);
  put('h', 0.09);
  put('ij', 'IY');
  put('ɪᵻɨ', 0.085);
  put('eɛ', 0.135);
  put('æ', 0.165);
  put('ɑɒa', 0.19);
  put('ʌɐ', 0.125);
  put('əᵊ', 0.075);
  put('ɜɚ', 0.1);
  put('ɔo', 'OW');
  put('A', 0.135, 'IY');
  put('I', 0.19, 'IY');
  put('O', 'OW', 'UW');
  put('Q', 0.1, 'UW');
  put('W', 0.19, 'UW');
  put('Y', 'OW', 'IY');
  const LEAST = { PBM: 0.13, FV: 0.12, S: 0.078, UW: 0.08, OW: 0.075, SH: 0.075 };
  /** [[sign, from, to]] -> [{x: target, a, b}] with no gaps */
  function plan(sounds) {
    const l = [];
    let strong = 1;
    for (let [c, a, b] of sounds) {
      if (c === 'ˈ' || c === 'ˌ') {
        strong = c === 'ˈ' ? 1.12 : 1;
        if (l.length) l[l.length - 1].b = b;
        continue;
      }
      if (c === 'ː') {
        if (l.length) l[l.length - 1].b = b;
        continue;
      }
      const v = T[c];
      if (!v) {
        if (b - a < 0.09 && l.length) {
          l[l.length - 1].b = b;
          continue;
        }
        l.push({ x: 0, a, b, still: true });
        continue;
      }
      const one = (x, a, b) => l.push({ x: typeof x === 'number' ? Math.min(0.215, x * (x > 0.1 ? strong : 1)) : x, a, b });
      if (v.length === 1) one(v[0], a, b);
      else {
        const m = a + (b - a) * 0.55;
        one(v[0], a, m);
        one(v[1], m, b);
      }
      if (v[0] !== 'PBM' && v[0] !== 'FV') strong = 1;
    }
    // the tongue sounds hardly shape the lips: they take half their opening from the neighbours
    for (let i = 1; i < l.length - 1; i++)
      if (typeof l[i].x === 'number' && l[i].x < 0.09 && !l[i].still) {
        const n = [l[i - 1].x, l[i + 1].x].filter(x => typeof x === 'number');
        if (n.length) l[i].y = (l[i].x + n.reduce((s, x) => s + x, 0) / n.length) / 2;
      }
    for (const s of l) if (s.y) s.x = s.y;
    // sounds people read from the lips are held long enough to be seen
    for (let i = 0; i < l.length; i++) {
      const need = (LEAST[l[i].x] || 0) - (l[i].b - l[i].a);
      if (need > 0) {
        l[i].a -= need / 2;
        l[i].b += need / 2;
        for (let k = i - 1; k >= 0 && l[k].b > l[i].a; k--) {
          l[k].b = l[i].a;
          l[k].a = Math.min(l[k].a, l[i].a);
        }
        if (i && l[i - 1].b < l[i].a) l[i - 1].b = l[i].a;
        for (let k = i + 1; k < l.length && l[k].a < l[i].b; k++) {
          l[k].a = l[i].b;
          l[k].b = Math.max(l[k].b, l[i].b);
        }
      }
    }
    return l;
  }
  const soft = x => {
    x = Math.min(1, Math.max(0, x));
    return x * x * (3 - 2 * x);
  };
  function add(w, x, g) {
    if (g <= 0.001) return;
    if (typeof x === 'string') {
      w[x] = (w[x] || 0) + g;
      return;
    }
    let i = 0;
    while (i < STEPS.length - 2 && x > STEPS[i + 1][1]) i++;
    const [a, p] = STEPS[i],
      [b, q] = STEPS[i + 1],
      k = Math.min(1, Math.max(0, (x - p) / (q - p)));
    w[a] = (w[a] || 0) + g * (1 - k);
    w[b] = (w[b] || 0) + g * k;
  }
  const HALF = 0.036,
    part = x => (x <= -1 ? 0 : x >= 1 ? 1 : 0.5 + x / 2 + Math.sin(Math.PI * x) / (2 * Math.PI));
  /** which mouths, and how much of each, at time t of a planned line */
  function mouth(l, t) {
    const w = {};
    if (!l || !l.length || t < l[0].a - 0.08 || t > l[l.length - 1].b + 0.12) {
      w.REST = 1;
      return w;
    }
    // every shape counts by how much of a short moment around t it fills, so the mouth always glides; open mouths meet at a middle opening
    let open = 0,
      much = 0,
      all = 0;
    for (const s of l) {
      const g = part((s.b - t) / HALF) - part((s.a - t) / HALF);
      if (g < 1e-4) continue;
      all += g;
      if (typeof s.x === 'string') add(w, s.x, g);
      else {
        open += s.x * g;
        much += g;
      }
    }
    if (all < 0.999) much += 1 - all;
    if (much > 1e-3) add(w, open / much, much);
    return w;
  }
  // Bringing a picture of the film to the graphics chip can take 10 ms, much more on an old computer, and the page waits meanwhile. So only new pictures are
  // brought there, and no more of them than fit into a third of the time; the lips move between them.
  let on = false,
    look = () => null,
    drawn = 0,
    last = -1,
    free = 0,
    cost = 0,
    put_ = '';
  function frame() {
    if (!on) return;
    requestAnimationFrame(frame);
    if (video.readyState < 2) return;
    const u = new Float32Array(16),
      w = look() || { REST: 1 };
    let i = 0;
    for (const n of Object.keys(w)
      .filter(n => w[n] > 0.004)
      .sort((a, b) => w[b] - w[a])
      .slice(0, 4)) {
      u.set([AT[n][0], AT[n][1], w[n], 0], i++ * 4);
    }
    let s = 0;
    for (let k = 0; k < 4; k++) s += u[k * 4 + 2];
    for (let k = 0; k < 4; k++) u[k * 4 + 2] /= s || 1;
    const now = performance.now(),
      fresh = video.currentTime !== last && now >= free,
      lips = u.map(x => Math.round(x * 100)).join();
    if (!fresh && lips === put_ && drawn) return;
    if (fresh) {
      try {
        art.film(video);
      } catch {
        return;
      }
      last = video.currentTime;
      const t = performance.now();
      cost += (t - now - cost) * 0.3;
      free = t + Math.min(500, cost * 2);
    }
    put_ = lips;
    art.paint(u);
    if (!drawn++) canvas.classList.add('on');
  }
  return {
    plan,
    mouth,
    box(x, y) {
      art.place(x, y);
      last = -1;
      put_ = '';
    },
    start(f) {
      look = f;
      video.play().catch(() => {});
      if (!on) {
        on = true;
        requestAnimationFrame(frame);
      }
    },
    stop() {
      on = false;
      video.pause();
    },
    get drawn() {
      return drawn;
    },
  };
}

/** The voice follower's sounds (ARPABET) in the signs plan() knows. */
const SIGN = {
  AA: 'ɑ',
  AE: 'æ',
  AH: 'ʌ',
  AO: 'ɔ',
  AW: 'W',
  AY: 'I',
  EY: 'A',
  OW: 'O',
  OY: 'Y',
  EH: 'ɛ',
  ER: 'ɜ',
  IH: 'ɪ',
  IY: 'i',
  UH: 'ʊ',
  UW: 'u',
  CH: 'ʧ',
  JH: 'ʤ',
  DH: 'ð',
  TH: 'θ',
  NG: 'ŋ',
  HH: 'h',
  SH: 'ʃ',
  ZH: 'ʒ',
  R: 'ɹ',
  Y: 'j',
};
export function signs(phones) {
  const out = [];
  let end;
  for (const q of phones) {
    if (end !== undefined && q.t0 - end > 0.02) out.push(['_', end, q.t0]);
    out.push([
      q.p === 'AH' && !q.stress ? 'ə' : SIGN[q.p] || q.p.toLowerCase(),
      end !== undefined && q.t0 - end <= 0.02 ? end : q.t0,
      q.t1,
    ]);
    end = q.t1;
  }
  return out;
}
