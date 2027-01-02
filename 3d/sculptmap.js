const bell = d => d >= 1 ? 0 : (1 - d * d) ** 2, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ease = x => (x = clamp(x), x * x * (3 - 2 * x));
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], unit = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); };

export function marks(S) {
  const { X, N, list, c, B } = S, bone = n => { const i = c.ix[n] * 3; return [c.H[i], c.H[i + 1], c.H[i + 2]]; }, M = {}, P = i => [X[i * 3], X[i * 3 + 1], X[i * 3 + 2]], head = c.ix.head;
  const best = (ok, f) => { let b = -1, v = -1e9; for (const i of list) { const p = P(i); if (!ok(p, i)) continue; const x = f(p, i); if (x > v) { v = x; b = i; } } return b; }, put = (n, i) => { if (i >= 0) M[n] = { i, p: P(i) }; return i < 0 ? [0, 0, 0] : P(i); };
  const front = (n, x, y, r = .012) => put(n, best((p, i) => Math.hypot(p[0] - x, p[1] - y) < r && N[i * 3 + 2] > 0, p => p[2] - 60 * ((p[0] - x) ** 2 + (p[1] - y) ** 2))), side = (n, y, z, r = .014) => put(n, best((p, i) => p[0] > 0 && Math.hypot(p[1] - y, p[2] - z) < r && N[i * 3] > 0, p => p[0] - 60 * ((p[1] - y) ** 2 + (p[2] - z) ** 2)));
  const mid = p => Math.abs(p[0]) < .0025, eye = bone('eye_l'), up = bone('lip_upper'), low = bone('lip_lower'), corner = bone('lip_corner_l'), scale = eye[1] - up[1];
  const outside = (p, i) => N[i * 3 + 2] > .02;
  const tip = put('nose_tip', best((p, i) => mid(p) && p[1] < eye[1] - .2 * scale && p[1] > up[1] + .1 * scale, p => p[2]));
  put('nose_root', best((p, i) => mid(p) && outside(p, i) && Math.abs(p[1] - eye[1] - .003) < .012, p => -p[2])); front('nose_bridge', 0, tip[1] + (eye[1] - tip[1]) * .55); put('nose_base', best((p, i) => mid(p) && outside(p, i) && p[2] > tip[2] - .04 && p[1] < tip[1] - .004 && p[1] > up[1] + .003, p => -p[2]));
   const WING = 7098; put('nostril_l', X[WING * 3] > .008 && X[WING * 3] < .024 && Math.abs(X[WING * 3 + 1] - tip[1]) < .4 * scale ? WING : best((p, i) => Math.abs(p[1] - tip[1]) < .3 * scale && p[2] > tip[2] - .035 && p[0] > .008 && p[0] < .028, p => p[0] - 1.2 * Math.abs(p[1] - tip[1] + .003) + .5 * p[2]));
  const nod = (n, x, y, z, r = .02) => { const [q] = S.find(x, y, z, 1); return put(n, q[1]); };
   nod('eye_inner_l', eye[0] - .0095, eye[1] - .003, eye[2] + .0145); nod('eye_outer_l', eye[0] + .0115, eye[1] - .001, eye[2] + .012); nod('lid_upper_l', eye[0], eye[1] + .0025, eye[2] + .0175); front('lid_lower_l', eye[0], eye[1] - .009, .005); front('eye_bag_l', eye[0], eye[1] - .019, .007);
  front('brow_inner_l', ...bone('brow_inner_l').slice(0, 2)); front('brow_outer_l', eye[0] + .019, eye[1] + .021); front('brow_mid_l', eye[0] + .003, eye[1] + .024); front('glabella', 0, eye[1] + .02);
  nod('lip_upper', up[0], up[1], up[2] + .006); nod('lip_lower', low[0], low[1], low[2] + .006); nod('lip_corner_l', corner[0], corner[1], corner[2] + .004); nod('lip_upper_l', corner[0] * .5, up[1] + .001, up[2] + .004); nod('lip_lower_l', corner[0] * .5, low[1], low[2] + .003);
  const chin = put('chin', best((p, i) => mid(p) && p[1] < low[1] - .35 * scale && p[1] > low[1] - 1.1 * scale && N[i * 3 + 2] > .5, p => p[2] + .1 * p[1])); const low2 = put('chin_low', best((p, i) => mid(p) && p[2] > chin[2] - .022 && p[2] < chin[2] + .01 && p[1] > chin[1] - .04 && p[1] < chin[1], p => -p[1] - .2 * p[2])); front('chin_crease', 0, (low[1] + chin[1]) / 2, .005); front('philtrum', 0, (up[1] + M.nose_base.p[1]) / 2 + .001, .005);
  put('jaw_angle_l', best((p, i) => p[0] > .03 && p[1] < up[1] + .1 * scale && p[1] > low2[1] - .005 && N[i * 3] > .3 && p[2] < chin[2] - .03 && B[i][head] + (B[i][c.ix.jaw] || 0) > .5, p => .75 * p[0] - .95 * p[1] - .42 * p[2])); const J = M.jaw_angle_l?.p || [.06, low[1], eye[2] - .06]; nod('jaw_mid_l', (J[0] + chin[0] + .025) / 2 + .008, (J[1] + low2[1]) / 2, (J[2] + chin[2]) / 2); nod('jowl_l', corner[0] + .012, (corner[1] + low2[1]) / 2 + .004, corner[2] - .012);
  put('under_chin', best((p, i) => mid(p) && p[2] < low2[2] - .015 && p[2] > low2[2] - .045 && p[1] < low[1] && p[1] > low2[1] - .03, p => -p[1] - Math.abs(p[2] - low2[2] + .028)));
  front('cheekbone_l', eye[0] + .017, eye[1] - .026); side('zygoma_l', eye[1] - .022, eye[2] - .035); front('cheek_l', eye[0] + .008, (eye[1] + up[1]) / 2 - .006); nod('cheek_hollow_l', corner[0] + .024, corner[1] + .006, corner[2] - .03); front('smile_line_l', (M.nostril_l.p[0] + corner[0]) / 2 + .0125, (M.nostril_l.p[1] + corner[1]) / 2 + .003);
  side('temple_l', eye[1] + .022, eye[2] - .03); front('forehead', 0, eye[1] + .055); front('forehead_l', .032, eye[1] + .05); const crown = put('crown', best(p => mid(p), p => p[1])); put('back_of_head', best(p => mid(p) && p[1] > eye[1] - .02, p => -p[2])); side('skull_l', eye[1] + .06, (crown[2] + eye[2]) / 2 - .05);
  { let w = 0; for (const i of list) if (B[i][head] > .9 && X[i * 3 + 1] > eye[1] + .03) w = Math.max(w, X[i * 3]); const E = []; for (const i of list) { const p = P(i); if (B[i][head] > .7 && p[0] > w + .003 && p[1] < eye[1] + .035 && p[1] > up[1] - .012) E.push(p); } const m = [0, 1, 2].map(e => E.reduce((a, p) => a + p[e], 0) / (E.length || 1)); put('ear_l', S.find(...m, 1)[0][1]); const near = (p, r) => p[0] > w - .006 && Math.hypot(p[1] - m[1], p[2] - m[2]) < r; put('ear_top_l', best(p => p[0] > w + .005 && near(p, .05), p => p[1] + .3 * p[0])); put('ear_lobe_l', best(p => near(p, .05) && p[0] > w + .001, p => -p[1] + .2 * p[0])); S.earAt = m; S.earW = w; }
  const nk = bone('neck_01'), sp = n => bone('spine_0' + n), sh = bone('upperarm_l'), hip = bone('thigh_l'), pel = bone('pelvis'), arm = i => { let t = 0; for (const b in B[i]) if (/arm|wrist|hand|thumb|(?:index|middle|ring)(?!toe)|pinky|elbow/.test(c.bones[b])) t += B[i][b]; return t; }, trunk = i => arm(i) < .25, fr = (n, x, y, r = .025) => put(n, best((p, i) => trunk(i) && Math.hypot(p[0] - x, p[1] - y) < r && N[i * 3 + 2] > 0, p => p[2] - 20 * ((p[0] - x) ** 2 + (p[1] - y) ** 2))), bk = (n, x, y, r = .025) => put(n, best((p, i) => trunk(i) && Math.hypot(p[0] - x, p[1] - y) < r && N[i * 3 + 2] < 0, p => -p[2] - 20 * ((p[0] - x) ** 2 + (p[1] - y) ** 2))), sd = (n, y, z, r = .03) => put(n, best((p, i) => trunk(i) && p[0] > 0 && p[0] < .3 && Math.hypot(p[1] - y, p[2] - z) < r, p => p[0] - 20 * ((p[1] - y) ** 2 + (p[2] - z) ** 2)));
  const ny = (nk[1] + low2[1]) / 2; put('throat', best((p, i) => mid(p) && N[i * 3 + 2] > .5 && p[2] < low2[2] - .02 && p[1] < low2[1] - .022 && p[1] > nk[1] - .03, p => p[2] - Math.abs(p[1] - ny) * .5)); sd('neck_l', ny + .01, nk[2] + .005, .02); bk('nape', 0, ny + .02, .02); put('trapezius_l', best((p, i) => Math.abs(p[0] - sh[0] * .45) < .015 && p[1] < nk[1] + .02, p => p[1]));
  put('shoulder_l', best((p, i) => Math.abs(p[1] - sh[1]) < .05, (p, i) => p[0] * .7 + p[1] * .7 - Math.abs(p[2] - sh[2]) * .5 - (arm(i) > .1 ? 0 : 1))); fr('collarbone_l', sh[0] * .5, sh[1] + .01); fr('chest_top', 0, sh[1] - .045); fr('chest_l', sh[0] * .5, sp(5)[1] - .02, .03); fr('breastbone', 0, sp(5)[1] - .03); fr('under_chest_l', sh[0] * .5, sp(5)[1] - .085, .02);
  const wy = (sp(3)[1] + sp(2)[1]) / 2; fr('belly_top', 0, sp(4)[1] + .01); fr('belly', 0, sp(2)[1] + .01); fr('belly_low', 0, pel[1] - .005); sd('ribs_l', sp(4)[1] + .07, sp(4)[2]); sd('waist_l', wy + .02, sp(3)[2]); sd('flank_l', sp(1)[1] + .015, sp(1)[2]); sd('hip_l', hip[1] - .03, hip[2]); fr('hip_bone_l', hip[0] * 1.05, pel[1] + .035);
  bk('upper_back', 0, sh[1] - .06); bk('shoulder_blade_l', sh[0] * .55, sh[1] - .07); bk('lat_l', sh[0] * .72, sp(4)[1] + .05, .03); bk('lower_back', 0, sp(2)[1] + .01); bk('lower_back_l', .045, sp(2)[1] + .01); bk('glute_l', hip[0] * .95, hip[1] - .02, .03); bk('glute_fold_l', hip[0] * .95, hip[1] - .1, .02); bk('tailbone', 0, hip[1] + .035);
  M.mouth_ = null; delete M.mouth_; const O = { names: M, bone, eye, tip, chin, corner, up, low, scale, mouth: [0, (up[1] + low[1]) / 2, corner[2] - .005], hip, sh, pel, wy, foot: 0 };
  O.limb = (a, b, t, dir) => { const A = bone(a), Z = bone(b), ax = unit(sub(Z, A)), p = A.map((x, e) => x + (Z[e] - x) * t); let d = sub(dir, ax.map(x => x * dot(dir, ax))); d = unit(d); return { p, d, ax, len: Math.hypot(...sub(Z, A)) }; };
  const far = (n, a, b, t, dir) => { const { p, d, ax } = O.limb(a, b, t, dir); put(n, best((q, i) => { const o = sub(q, p), al = dot(o, ax), h = Math.hypot(...o); return q[0] > .004 && Math.abs(al) < .02 && h < .16 && dot(o, d) > .8 * Math.hypot(...sub(o, ax.map(x => x * al))) && (/thigh|calf|foot/.test(a) ? arm(i) < .1 : arm(i) > .4); }, q => dot(sub(q, p), d))); };
  far('biceps_l', 'upperarm_l', 'lowerarm_l', .58, [0, 0, 1]); far('triceps_l', 'upperarm_l', 'lowerarm_l', .5, [0, 0, -1]); far('elbow_l', 'upperarm_l', 'lowerarm_l', .99, [0, 0, -1]); far('forearm_l', 'lowerarm_l', 'hand_l', .28, [1, 0, 0]); far('wrist_l', 'lowerarm_l', 'hand_l', .95, [1, 0, 0]);
  far('thigh_front_l', 'thigh_l', 'calf_l', .45, [0, 0, 1]); far('thigh_back_l', 'thigh_l', 'calf_l', .5, [0, 0, -1]); far('thigh_outer_l', 'thigh_l', 'calf_l', .3, [1, 0, 0]); far('thigh_inner_l', 'thigh_l', 'calf_l', .3, [-1, 0, 0]); far('knee_l', 'thigh_l', 'calf_l', 1, [0, 0, 1]); far('calf_l', 'calf_l', 'foot_l', .3, [0, 0, -1]); far('shin_l', 'calf_l', 'foot_l', .5, [0, 0, 1]); far('ankle_l', 'calf_l', 'foot_l', .97, [1, 0, 0]);
  put('heel_l', best(p => p[0] > 0 && p[1] < .06, p => -p[2] - .2 * p[1])); put('toes_l', best(p => p[0] > 0 && p[1] < .05, p => p[2])); put('hand_l', S.find(...bone('middle_01_l'), 1)[0][1]);
  return O;
}

const part = (re, b) => b.startsWith('wrist') ? (re.test('lowerarm' + b.slice(-2)) + re.test('hand' + b.slice(-2))) / 2 : +re.test(b);
const mass = (S, name, re) => (S.mass ??= {})[name] ??= Float32Array.from({ length: S.n }, (_, i) => { let t = 0; const m = S.B[i]; if (m) for (const b in m) t += m[b] * part(re, S.c.bones[b]); return t; });
const KEEP = { arm: S => mass(S, 'arm', /^(upperarm|elbow|lowerarm|wrist|hand|thumb|(?:index|middle|ring)(?!toe)|pinky|soft_arm)/), low: S => mass(S, 'low', /^(jaw|lip_lower|tongue)/), leg: S => mass(S, 'leg', /^(thigh|knee|calf|foot|ball|bigtoe|indextoe|middletoe|ringtoe|littletoe|soft_thigh)/) };
const only = { lower: (S, i) => ease((KEEP.low(S)[i] - .1) / .6), upper: (S, i) => 1 - ease((KEEP.low(S)[i] - .1) / .6), trunk: (S, i) => 1 - ease((KEEP.arm(S)[i] - .15) / .7), arm: (S, i) => ease((KEEP.arm(S)[i] - .1) / .6), left: (S, i) => ease((S.X[i * 3] + .002) / .006), leg: (S, i) => ease(KEEP.leg(S)[i] / .7) };
const place = (S, at) => typeof at === 'string' ? S.marks.names[at].p : at(S.marks), radii = r => Array.isArray(r) ? r : [r, r, r];
function near(S, at, r, keep, fn) { const p = place(S, at), R = radii(r), K = keep && only[keep]; for (const i of S.list) { const a = i * 3, d = [S.X[a] - p[0], S.X[a + 1] - p[1], S.X[a + 2] - p[2]], q = Math.hypot(d[0] / R[0], d[1] / R[1], d[2] / R[2]); if (q >= 1) continue; const w = bell(q) * (K ? K(S, i) : 1); if (w) fn(i, d, w, p); } }
const put = (f, i, x, y, z) => { f[i * 3] += x; f[i * 3 + 1] += y; f[i * 3 + 2] += z; };
const LIP = n => M => { const p = M.names[n].p; return [p[0], p[1] - .0075, p[2]]; };
const move = (at, r, v, keep) => (S, _, f) => near(S, at, r, keep, (i, d, w) => put(f, i, v[0] * w, v[1] * w, v[2] * w));
const taper = by => (S, _, f) => { const M = S.marks.names, top = S.marks.eye[1] - .008, low = M.chin_low.p[1], neck = low - .035, z0 = M.ear_l.p[2] - .01; for (const i of S.list) { const x = S.X[i * 3], y = S.X[i * 3 + 1], z = S.X[i * 3 + 2]; if (y > top || y < neck) continue; const h = y > low ? ease((top - y) / (top - low) * 1.25) : ease((y - neck) / (low - neck)), w = h * ease((z - z0) / .035) * (1 - ease((KEEP.arm(S)[i]) / .2)); if (w) f[i * 3] += by * x * w; } };
const soft = S => S.soft ??= (() => { let N = S.N; for (let r = 0; r < 6; r++) { const M = N.slice(); for (const i of S.list) { for (const j of S.near[i]) for (let e = 0; e < 3; e++) M[i * 3 + e] += N[j * 3 + e]; const l = Math.hypot(M[i * 3], M[i * 3 + 1], M[i * 3 + 2]) || 1; for (let e = 0; e < 3; e++) M[i * 3 + e] /= l; } N = M; } return N; })();
const swell = (at, r, h, keep) => (S, _, f) => { const n = [0, 0, 0]; near(S, at, r, keep, (i, d, w) => { for (let e = 0; e < 3; e++) n[e] += w * S.N[i * 3 + e]; }); const u = unit(n); near(S, at, r, keep, (i, d, w) => put(f, i, ...[0, 1, 2].map(e => w * h * (.6 * u[e] + .4 * soft(S)[i * 3 + e])))); };
const size = (at, r, k, keep) => (S, _, f) => near(S, at, r, keep, (i, d, w) => put(f, i, d[0] * w * k[0], d[1] * w * k[1], d[2] * w * k[2]));
const turn = (at, r, ax, deg, keep) => (S, _, f) => { const a = unit(ax), g = deg * Math.PI / 180; near(S, at, r, keep, (i, d, w) => put(f, i, (a[1] * d[2] - a[2] * d[1]) * w * g, (a[2] * d[0] - a[0] * d[2]) * w * g, (a[0] * d[1] - a[1] * d[0]) * w * g)); };
const muscle = (a, b, t, len, dir, h, keep = /^thigh|^calf/.test(a) ? 'leg' : 'arm') => (S, _, f) => { const L = S.marks.limb(a, b, t, dir || [0, 0, 1]), K = only[keep], reach = L.len * .62; for (const i of S.list) { const k = i * 3; if (S.X[k] < -.002) continue; const o = [S.X[k] - L.p[0], S.X[k + 1] - L.p[1], S.X[k + 2] - L.p[2]], al = dot(o, L.ax), q = bell(Math.abs(al) / (len * L.len)); if (!q) continue; const out = sub(o, L.ax.map(x => x * al)), r = Math.hypot(...out); if (r > reach || r < 1e-5) continue; const u = out.map(x => x / r), c = dir ? clamp(.35 + .65 * dot(u, L.d)) ** 1.6 : 1, w = q * c * K(S, i) * ease(S.X[k] / .02) * h; put(f, i, u[0] * w, u[1] * w, u[2] * w); } };
const long = (a, b, after, by, legs) => (S, _, f) => { const L = S.marks.limb(a, b, 0, [0, 0, 1]), own = mass(S, a, new RegExp(`^(${a.replace(/_l$/, '')}|${{ upperarm_l: 'soft_arm', thigh_l: 'soft_thigh', lowerarm_l: 'lowerarm' }[a] || a.replace(/_l$/, '')}|${{ upperarm_l: 'elbow_mid', thigh_l: 'knee_mid' }[a] || a.replace(/_l$/, '')}).*_l$`)), past = mass(S, a + '>', after), sides = legs ? [1, -1] : [1]; for (const i of S.list) { const k = i * 3, s = S.X[k] < 0 ? -1 : 1, j = s < 0 ? S.twin[i] : i; if (s < 0 && !legs) continue; const o = [S.X[j * 3] - L.p[0], S.X[j * 3 + 1] - L.p[1], S.X[j * 3 + 2] - L.p[2]], w = (own[j] * clamp(dot(o, L.ax) / L.len) + past[j]) * by; put(f, i, s * L.ax[0] * w, L.ax[1] * w, L.ax[2] * w); if (legs) put(f, i, 0, -L.ax[1] * by, 0); } };
const finger = (n, longer, thicker) => (S, _, f) => { const c = S.c, chain = [1, 2, 3].map(k => `${n}_0${k}_l`), m = mass(S, n, new RegExp(`^${n}_0[123]_l$`)), bone = S.marks.bone, A = bone(chain[0]), Z = bone(chain[2]), ax = unit(sub(Z, A)), pts = chain.map(bone), reach = Math.hypot(...sub(Z, A)) * 1.5; for (const i of S.list) { if (!m[i]) continue; const k = i * 3, p = [S.X[k], S.X[k + 1], S.X[k + 2]], w = ease(m[i] / .8), t = clamp(dot(sub(p, A), ax) / reach, 0, 1.2) * longer * w; put(f, i, ax[0] * t, ax[1] * t, ax[2] * t); if (thicker) { const g = thicker * w * ease(dot(sub(p, A), ax) / reach / .4); let b = null; for (let e = 0; e < 3; e++) { const a = pts[e], z = pts[e + 1] || Z.map((x, q) => x + ax[q] * .025), l = sub(z, a), u = clamp(dot(sub(p, a), l) / dot(l, l)), o = sub(p, a.map((x, q) => x + l[q] * u)), d = Math.hypot(...o); if (!b || d < b[1]) b = [o, d]; } put(f, i, b[0][0] * g, b[0][1] * g, b[0][2] * g); } } };
const extremity = (re, from, k) => (S, _, f) => { const m = mass(S, String(re), re), p = S.marks.bone(from); for (const i of S.list) if (m[i]) { const a = i * 3, w = ease(m[i]); put(f, i, (S.X[a] - p[0]) * k[0] * w, (S.X[a + 1] - p[1]) * k[1] * w, (S.X[a + 2] - p[2]) * k[2] * w); } };
const all = (...L) => (S, r, f) => { for (const g of L) g(S, r, f); };
const earlobe = fn => (S, _, f) => { const p = S.earAt, w0 = S.earW, m = mass(S, 'headonly', /^head$/); for (const i of S.list) { const k = i * 3, d = [S.X[k] - w0 + .004, S.X[k + 1] - p[1], S.X[k + 2] - p[2]]; if (S.X[k] < 0 || m[i] < .5) continue; const q = Math.hypot(d[1] / .05, (d[2]) / .036); if (q >= 1) continue; const w = ease((d[0] + .003) / .009) * ease((1 - q) / .25); if (w) fn(f, i, d, w); } };
const HAND = /^(hand|thumb|(?:index|middle|ring)(?!toe)|pinky).*_l$/, FOOT = /^(foot|ball|bigtoe|indextoe|middletoe|ringtoe|littletoe).*_l$/, TOES = /^(ball|bigtoe|indextoe|middletoe|ringtoe|littletoe).*_l$/, BELOW_KNEE = /^(calf|foot|ball|bigtoe|indextoe|middletoe|ringtoe|littletoe).*_l$/, BELOW_ELBOW = /^(lowerarm|hand|thumb|(?:index|middle|ring)(?!toe)|pinky).*_l$/;
const mm = .001;
const eartip = by => (S, _, f) => { const t = S.marks.names.ear_top_l.p, w0 = S.earW, m = mass(S, 'headonly', /^head$/); for (const i of S.list) { const k = i * 3, x = S.X[k] - w0 + .004; if (x < 0 || m[i] < .5) continue; const q = Math.hypot(Math.min(0, S.X[k + 1] - t[1]) / .03, (S.X[k + 2] - t[2]) / .02), w = Math.max(0, 1 - q) ** 1.4 * ease((x + .003) / .009); if (w) put(f, i, by[0] * w, by[1] * w, by[2] * w); } };
const LIST = [
  ['Skull', 'skull_top', 'Crown', 'higher', 'flatter', move('crown', [.11, .10, .12], [0, 14 * mm, 0])],
  ['Skull', 'skull_back', 'Back of the head', 'fuller', 'flatter', move('back_of_head', [.10, .10, .09], [0, 0, -14 * mm])],
  ['Skull', 'skull_side*', 'Sides of the head', 'wider', 'narrower', move('skull_l', [.06, .08, .11], [9 * mm, 0, 0])],
  ['Skull', 'forehead_bulge', 'Middle of the forehead', 'rounder', 'flatter', swell('forehead', [.045, .035, .04], 7 * mm)],
  ['Skull', 'forehead_corner*', 'Corners of the forehead', 'squarer', 'softer', swell('forehead_l', [.034, .035, .04], 6 * mm)],
  ['Skull', 'temple*', 'Temples', 'fuller', 'hollow', move('temple_l', [.03, .035, .035], [6 * mm, 0, 0])],
  ['Brow', 'brow_inner_height*', 'Inner end, height', 'higher', 'lower', move('brow_inner_l', [.02, .017, .03], [0, 6 * mm, 0])],
  ['Brow', 'brow_arch*', 'Arch', 'higher', 'flatter', move('brow_mid_l', [.021, .015, .03], [0, 6 * mm, 0])],
  ['Brow', 'brow_outer_height*', 'Outer end, height', 'higher', 'lower', move('brow_outer_l', [.02, .018, .03], [0, 7 * mm, 0])],
  ['Brow', 'brow_bone_inner*', 'Bone near the nose', 'heavier', 'finer', move('brow_inner_l', [.022, .014, .03], [0, 0, 6 * mm])],
  ['Brow', 'brow_bone_outer*', 'Bone at the side', 'heavier', 'finer', move('brow_outer_l', [.022, .015, .03], [2 * mm, 0, 5.5 * mm])],
  ['Brow', 'glabella', 'Between the brows', 'fuller', 'hollow', move('glabella', [.014, .015, .025], [0, 0, 5 * mm])],
  ['Eyes', 'eye_awake', 'Look, awake or sleepy', 'wide awake', 'sleepy', () => { }],
  ['Eyes', 'iris_size', 'Iris, size', 'larger', 'smaller', () => { }],
  ['Eyes', 'eye_depth*', 'Depth in the head', 'deeper', 'further out', move(M => M.eye, [.026, .019, .035], [0, 0, -5 * mm])],
  ['Eyes', 'lid_upper_height*', 'Upper lid', 'more open', 'heavier', move('lid_upper_l', [.017, .0085, .022], [0, 3 * mm, 0])],
  ['Eyes', 'lid_fold*', 'Fold over the lid', 'fuller', 'hollow', move(M => [M.eye[0] + .002, M.eye[1] + .0145, M.eye[2] + .018], [.021, .0085, .024], [0, -1.2 * mm, 4.5 * mm])],
  ['Eyes', 'lid_hood*', 'Outer end of the fold', 'hangs lower', 'lifted', move(M => [M.eye[0] + .013, M.eye[1] + .011, M.eye[2] + .012], [.013, .0095, .022], [0, -3 * mm, 1.6 * mm])],
  ['Eyes', 'lid_lower_height*', 'Lower lid', 'lower', 'raised', move('lid_lower_l', [.017, .008, .022], [0, -2.2 * mm, 0])],
  ['Eyes', 'eye_bag*', 'Under the eye', 'puffier', 'hollow', move('eye_bag_l', [.019, .010, .02], [0, 0, 4 * mm])],
  ['Eyes', 'eye_inner_height*', 'Inner corner, height', 'higher', 'lower', move('eye_inner_l', [.009, .009, .016], [0, 3 * mm, 0])],
  ['Eyes', 'eye_inner_in*', 'Inner corner, length', 'longer', 'shorter', move('eye_inner_l', [.009, .009, .016], [-2.6 * mm, 0, 0])],
  ['Eyes', 'eye_outer_height*', 'Outer corner, height', 'higher', 'lower', move('eye_outer_l', [.012, .010, .018], [0, 3.6 * mm, 0])],
  ['Eyes', 'eye_outer_out*', 'Outer corner, length', 'longer', 'shorter', move('eye_outer_l', [.012, .010, .018], [3 * mm, 0, -1.2 * mm])],
  ['Nose', 'nose_root', 'Root, height', 'higher', 'deeper', move('nose_root', [.013, .016, .022], [0, 0, 6 * mm])],
  ['Nose', 'nose_root_width', 'Root, width', 'wider', 'narrower', size('nose_root', [.018, .018, .03], [.42, 0, 0])],
  ['Nose', 'nose_hump', 'Bridge, profile', 'humped', 'scooped', move('nose_bridge', [.012, .014, .024], [0, 0, 5.5 * mm])],
  ['Nose', 'nose_bridge_width', 'Bridge, width', 'wider', 'narrower', size('nose_bridge', [.02, .018, .03], [.45, 0, 0])],
  ['Nose', 'nose_bend', 'Bridge, bent', 'to the left', 'to the right', move('nose_bridge', [.02, .018, .032], [5 * mm, 0, 0])],
  ['Nose', 'nose_tip_out', 'Tip, length', 'longer', 'shorter', move('nose_tip', [.019, .018, .026], [0, 0, 7.5 * mm])],
  ['Nose', 'nose_tip_height', 'Tip, height', 'turned up', 'drooping', move('nose_tip', [.017, .016, .022], [0, 6 * mm, 0])],
  ['Nose', 'nose_tip_width', 'Tip, width', 'broader', 'finer', size('nose_tip', [.017, .015, .02], [.5, .12, 0])],
  ['Nose', 'nose_tip_side', 'Tip, sideways', 'to the left', 'to the right', move('nose_tip', [.021, .02, .03], [5 * mm, 0, 0])],
  ['Nose', 'nostril_out*', 'Nostril, width', 'wider', 'narrower', move('nostril_l', [.0145, .014, .02], [3.2 * mm, 0, 0])],
  ['Nose', 'nostril_height*', 'Nostril, height', 'higher', 'lower', move('nostril_l', [.0115, .013, .018], [0, 4 * mm, 0])],
  ['Nose', 'nose_base', 'Under the nose', 'lower', 'higher', move('nose_base', [.012, .009, .02], [0, -3.6 * mm, 1 * mm])],
  ['Nose', 'nose_wing*', 'Nostril wing', 'rounder', 'flatter', swell('nostril_l', [.0085, .0095, .013], 2.6 * mm)],
  ['Nose', 'nose_wing_groove*', 'Groove behind the nostril', 'softer', 'deeper', move(M => { const p = M.names.nostril_l.p; return [p[0] + .0035, p[1] + .003, p[2] - .006]; }, [.0065, .010, .012], [.4 * mm, 0, 2.6 * mm])],
  ['Cheeks', 'cheekbone_out*', 'Cheekbone, sideways', 'wider', 'narrower', move('zygoma_l', [.026, .024, .045], [8 * mm, 0, 1 * mm])],
  ['Cheeks', 'cheekbone_front*', 'Cheekbone, forward', 'stronger', 'flatter', swell('cheekbone_l', [.022, .016, .026], 6 * mm)],
  ['Cheeks', 'cheek_apple*', 'Front of the cheek', 'fuller', 'flatter', swell('cheek_l', [.022, .021, .026], 6.5 * mm)],
  ['Cheeks', 'cheek_hollow*', 'Below the cheekbone', 'fuller', 'hollow', swell('cheek_hollow_l', [.03, .026, .036], 9 * mm)],
  ['Cheeks', 'smile_line*', 'Nose to mouth fold', 'softer', 'deeper', swell('smile_line_l', [.009, .017, .018], 3 * mm)],
  ['Cheeks', 'jowl*', 'Jowl', 'heavier', 'tighter', swell('jowl_l', [.022, .022, .028], 8 * mm)],
  ['Mouth', 'mouth_corner_height*', 'Corner, height', 'raised', 'drooping', move('lip_corner_l', [.014, .012, .02], [0, 4.5 * mm, 0])],
  ['Mouth', 'mouth_corner_out*', 'Corner, sideways', 'wider', 'narrower', move('lip_corner_l', [.018, .014, .022], [5.5 * mm, 0, -1.2 * mm])],
  ['Mouth', 'mouth_corner_depth*', 'Corner, depth', 'softer', 'deeper', move('lip_corner_l', [.0085, .007, .014], [0, 0, 2.6 * mm])],
  ['Mouth', 'cupid_bow', 'Bow of the upper lip', 'more pointed', 'rounder', (S, r, f) => { const p = S.marks.names.lip_upper.p, q = [p[0], p[1] + .004, p[2]]; near(S, () => [.0052, q[1], q[2]], [.0048, .007, .014], 'upper', (i, d, w) => { put(f, i, 0, 1.7 * mm * w, .5 * mm * w); if (S.twin[i] !== i) put(f, S.twin[i], 0, 1.7 * mm * w, .5 * mm * w); }); near(S, () => q, [.0036, .007, .014], 'upper', (i, d, w) => put(f, i, 0, -1.8 * mm * w, -.3 * mm * w)); }],
  ['Mouth', 'lip_upper_middle', 'Upper lip, middle', 'fuller', 'thinner', move('lip_upper', [.010, .009, .016], [0, 2.6 * mm, 2.4 * mm], 'upper')],
  ['Mouth', 'lip_upper_side*', 'Upper lip, side', 'fuller', 'thinner', move('lip_upper_l', [.0125, .009, .016], [0, 2.6 * mm, 2.2 * mm], 'upper')],
  ['Mouth', 'lip_upper_out', 'Upper lip, forward', 'further out', 'further in', move('lip_upper', [.028, .013, .022], [0, 0, 5 * mm], 'upper')],
  ['Mouth', 'lip_lower_middle', 'Lower lip, middle', 'fuller', 'thinner', move(LIP('lip_lower'), [.012, .009, .016], [0, -2.2 * mm, 3.4 * mm], 'lower')],
  ['Mouth', 'lip_lower_side*', 'Lower lip, side', 'fuller', 'thinner', move(LIP('lip_lower_l'), [.0125, .0085, .016], [0, -2 * mm, 3 * mm], 'lower')],
  ['Mouth', 'lip_lower_out', 'Lower lip, forward', 'further out', 'further in', move('lip_lower', [.028, .014, .022], [0, 0, 5 * mm], 'lower')],
  ['Mouth', 'philtrum', 'Groove above the lip', 'softer', 'deeper', move(M => [0, (M.names.nose_base.p[1] + M.up[1]) / 2, M.names.lip_upper.p[2] - .004], [.0065, .009, .014], [0, 0, 2.4 * mm], 'upper')],
  ['Mouth', 'chin_crease', 'Dip under the lower lip', 'softer', 'deeper', move('chin_crease', [.018, .0095, .018], [0, 0, 4 * mm], 'lower')],
  ['Mouth', 'mouth_side', 'Mouth, sideways', 'to the left', 'to the right', move(M => [0, M.mouth[1], M.mouth[2] + .01], [.045, .022, .035], [4.5 * mm, 0, 0])],
  ['Jaw', 'lower_face', 'Lower face, width', 'broad', 'small and narrow', taper(.2)],
  ['Jaw', 'jaw_angle_out*', 'Corner, sideways', 'wider', 'narrower', move('jaw_angle_l', [.03, .036, .045], [10 * mm, 0, 0])],
  ['Jaw', 'jaw_angle_height*', 'Corner, height', 'lower', 'higher', move('jaw_angle_l', [.03, .03, .04], [1 * mm, -9 * mm, 0])],
  ['Jaw', 'jaw_line*', 'Jaw line', 'fuller', 'leaner', swell('jaw_mid_l', [.026, .026, .038], 8 * mm)],
  ['Jaw', 'chin_forward', 'Chin, forward', 'further out', 'further in', move('chin', [.032, .028, .034], [0, 0, 10 * mm])],
  ['Jaw', 'chin_drop', 'Chin, length', 'longer', 'shorter', move('chin_low', [.038, .034, .045], [0, -10 * mm, 0])],
  ['Jaw', 'chin_width', 'Chin, width', 'broader', 'pointed', size('chin_low', [.042, .032, .04], [.5, 0, 0])],
  ['Jaw', 'chin_side', 'Chin, sideways', 'to the left', 'to the right', move('chin', [.05, .034, .055], [7 * mm, 0, 0])],
  ['Jaw', 'under_chin', 'Under the chin', 'fuller', 'tighter', move('under_chin', [.042, .03, .038], [0, -9 * mm, 2 * mm])],
  ['Ears', 'ear_size*', 'Size', 'bigger', 'smaller', earlobe((f, i, d, w) => put(f, i, d[0] * .22 * w, d[1] * .3 * w, d[2] * .3 * w))],
  ['Ears', 'ear_out*', 'Stand out', 'further', 'closer', earlobe((f, i, d, w) => { const k = clamp((.022 - d[2]) / .045); put(f, i, 9 * mm * w * k, 0, 0); })],
  ['Ears', 'ear_top*', 'Upper edge', 'taller', 'shorter', earlobe((f, i, d, w) => put(f, i, 0, 9 * mm * w * ease((d[1] - .004) / .03), 0))],
  ['Ears', 'ear_point*', 'Tip', 'pointed', 'round', eartip([4 * mm, 22 * mm, -9 * mm]), .25],
  ['Ears', 'ear_lobe*', 'Lobe', 'longer', 'shorter', earlobe((f, i, d, w) => put(f, i, 0, -8 * mm * w * ease((-d[1] - .006) / .024), 0))],
  ['Ears', 'ear_tilt*', 'Tilt', 'backwards', 'forwards', earlobe((f, i, d, w) => put(f, i, 0, d[2] * .3 * w, -d[1] * .3 * w))],
  ['Neck', 'throat', 'Throat', 'stronger', 'flatter', move('throat', [.022, .024, .03], [0, 0, 8 * mm])],
  ['Neck', 'neck_side*', 'Side', 'thicker', 'thinner', move('neck_l', [.05, .055, .06], [11 * mm, 0, 0])],
  ['Neck', 'nape', 'Nape', 'thicker', 'thinner', move('nape', [.06, .055, .05], [0, 0, -12 * mm])],
  ['Neck', 'trapezius*', 'Trapezius', 'higher', 'lower', move('trapezius_l', [.07, .055, .07], [0, 20 * mm, 0], 'trunk')],
  ['Shoulders', 'shoulder_top*', 'Shoulder cap, top', 'rounder', 'flatter', swell('shoulder_l', [.075, .065, .075], 14 * mm)],
  ['Shoulders', 'deltoid_side*', 'Shoulder muscle, side', 'bigger', 'smaller', muscle('upperarm_l', 'lowerarm_l', .22, .34, [1, .4, 0], 17 * mm)],
  ['Shoulders', 'deltoid_front*', 'Shoulder muscle, front', 'bigger', 'smaller', muscle('upperarm_l', 'lowerarm_l', .12, .32, [0, 0, 1], 14 * mm)],
  ['Shoulders', 'deltoid_back*', 'Shoulder muscle, back', 'bigger', 'smaller', muscle('upperarm_l', 'lowerarm_l', .12, .32, [0, 0, -1], 14 * mm)],
  ['Shoulders', 'collarbone*', 'Collarbone', 'stands out', 'covered', swell('collarbone_l', [.085, .018, .05], 7 * mm, 'trunk')],
  ['Chest', 'chest_upper*', 'Upper chest', 'fuller', 'flatter', move(M => { const a = M.names.collarbone_l.p, b = M.names.chest_l.p; return a.map((x, e) => x * .45 + b[e] * .55); }, [.085, .055, .08], [0, 2 * mm, 17 * mm], 'trunk')],
  ['Chest', 'chest_size*', 'Chest', 'bigger', 'smaller', swell('chest_l', [.085, .08, .10], 28 * mm, 'trunk')],
  ['Chest', 'chest_height*', 'Chest, height', 'higher', 'lower', move('chest_l', [.085, .075, .09], [0, 20 * mm, 0], 'trunk')],
  ['Chest', 'chest_apart*', 'Chest, spacing', 'further apart', 'closer', move('chest_l', [.08, .075, .08], [15 * mm, 0, 0], 'trunk')],
  ['Chest', 'chest_edge*', 'Lower edge', 'sharper', 'softer', all(move('under_chest_l', [.075, .022, .05], [0, 0, -8 * mm], 'trunk'), move('chest_l', [.07, .035, .06], [0, -3 * mm, 5 * mm], 'trunk'))],
  ['Chest', 'breastbone', 'Breastbone', 'flatter', 'deeper', move('breastbone', [.022, .085, .05], [0, 0, 8 * mm], 'trunk')],
  ['Chest', 'ribs_side*', 'Ribs, sideways', 'wider', 'narrower', move('ribs_l', [.075, .12, .11], [18 * mm, 0, 0], 'trunk')],
  ['Back', 'upper_back', 'Between the shoulders', 'rounder', 'flatter', move('upper_back', [.10, .10, .08], [0, 0, -18 * mm], 'trunk')],
  ['Back', 'shoulder_blade*', 'Shoulder blade', 'stronger', 'flatter', swell('shoulder_blade_l', [.065, .08, .07], 15 * mm, 'trunk')],
  ['Back', 'lat*', 'Lats', 'wider', 'narrower', all(swell('lat_l', [.075, .12, .09], 20 * mm, 'trunk'), move('ribs_l', [.05, .10, .07], [8 * mm, 0, 0], 'trunk'))],
  ['Back', 'spine_groove', 'Line of the spine', 'softer', 'deeper', move('lower_back', [.017, .14, .05], [0, 0, -7 * mm], 'trunk')],
  ['Back', 'lower_back*', 'Beside the spine', 'fuller', 'flatter', swell('lower_back_l', [.05, .10, .06], 12 * mm, 'trunk')],
  ['Waist', 'waist_side*', 'Waist', 'wider', 'narrower', move('waist_l', [.085, .085, .12], [22 * mm, 0, 0], 'trunk')],
  ['Waist', 'belly_top', 'Upper belly', 'rounder', 'flatter', move('belly_top', [.15, .10, .11], [0, 0, 20 * mm], 'trunk')],
  ['Waist', 'belly', 'Belly', 'rounder', 'flatter', move('belly', [.18, .14, .16], [0, 0, 32 * mm], 'trunk')],
  ['Waist', 'belly_low', 'Lower belly', 'rounder', 'flatter', move('belly_low', [.16, .095, .13], [0, 0, 20 * mm], 'trunk')],
  ['Waist', 'flank*', 'Love handles', 'fuller', 'flatter', move('flank_l', [.09, .075, .15], [20 * mm, 0, 0], 'trunk')],
  ['Hips', 'hip_side*', 'Hips, sideways', 'wider', 'narrower', move('hip_l', [.085, .11, .13], [22 * mm, 0, 0], 'trunk')],
  ['Hips', 'hip_bone*', 'Hip bone', 'stands out', 'covered', swell('hip_bone_l', [.04, .035, .05], 9 * mm, 'trunk')],
  ['Hips', 'glute*', 'Buttock, size', 'rounder', 'flatter', move('glute_l', [.095, .095, .11], [2 * mm, 0, -28 * mm], 'trunk')],
  ['Hips', 'glute_height*', 'Buttock, height', 'higher', 'lower', move('glute_l', [.085, .085, .09], [0, 18 * mm, 0], 'trunk')],
  ['Hips', 'glute_dent*', 'Buttock, side', 'fuller', 'hollow', swell(M => { const a = M.names.glute_l.p, b = M.names.hip_l.p; return a.map((x, e) => (x + b[e]) / 2); }, [.045, .06, .05], 13 * mm, 'trunk')],
  ['Arms', 'arm_length', 'Upper arm, length', 'longer', 'shorter', all(long('upperarm_l', 'lowerarm_l', BELOW_ELBOW, 40 * mm))],
  ['Arms', 'biceps*', 'Biceps', 'bigger', 'smaller', muscle('upperarm_l', 'lowerarm_l', .58, .38, [0, 0, 1], 17 * mm)],
  ['Arms', 'triceps*', 'Triceps', 'bigger', 'smaller', muscle('upperarm_l', 'lowerarm_l', .5, .42, [0, 0, -1], 16 * mm)],
  ['Arms', 'elbow*', 'Elbow', 'thicker', 'thinner', muscle('upperarm_l', 'lowerarm_l', 1, .2, null, 7 * mm)],
  ['Arms', 'forearm_length', 'Forearm, length', 'longer', 'shorter', all(long('lowerarm_l', 'hand_l', HAND, 35 * mm))],
  ['Arms', 'forearm*', 'Forearm', 'thicker', 'thinner', muscle('lowerarm_l', 'hand_l', .28, .42, null, 11 * mm)],
  ['Arms', 'wrist*', 'Wrist', 'thicker', 'thinner', muscle('lowerarm_l', 'hand_l', .95, .24, null, 6 * mm)],
  ['Hands', 'hand_size*', 'Hand, size', 'bigger', 'smaller', extremity(HAND, 'hand_l', [.18, .18, .18])],
  ['Hands', 'thumb_length*', 'Thumb, length', 'longer', 'shorter', finger('thumb', .013, 0)], ['Hands', 'index_length*', 'Index finger, length', 'longer', 'shorter', finger('index', .016, 0)], ['Hands', 'middle_length*', 'Middle finger, length', 'longer', 'shorter', finger('middle', .017, 0)], ['Hands', 'ring_length*', 'Ring finger, length', 'longer', 'shorter', finger('ring', .016, 0)], ['Hands', 'pinky_length*', 'Little finger, length', 'longer', 'shorter', finger('pinky', .013, 0)],
  ['Hands', 'finger_thickness*', 'Fingers, thickness', 'thicker', 'thinner', all(...['thumb', 'index', 'middle', 'ring', 'pinky'].map(n => finger(n, 0, .3)))],
  ['Legs', 'thigh_length', 'Thigh, length', 'longer', 'shorter', long('thigh_l', 'calf_l', BELOW_KNEE, 45 * mm, true)],
  ['Legs', 'thigh_front*', 'Thigh, front', 'bigger', 'smaller', muscle('thigh_l', 'calf_l', .48, .5, [.2, 0, 1], 22 * mm)],
  ['Legs', 'thigh_outer*', 'Thigh, outside', 'bigger', 'smaller', muscle('thigh_l', 'calf_l', .4, .5, [1, 0, 0], 20 * mm)],
  ['Legs', 'thigh_inner*', 'Thigh, inside', 'bigger', 'smaller', muscle('thigh_l', 'calf_l', .3, .34, [-1, 0, 0], 13 * mm)],
  ['Legs', 'thigh_back*', 'Thigh, back', 'bigger', 'smaller', muscle('thigh_l', 'calf_l', .55, .45, [0, 0, -1], 20 * mm)],
  ['Legs', 'knee*', 'Knee', 'thicker', 'thinner', muscle('thigh_l', 'calf_l', 1, .16, null, 9 * mm)],
  ['Legs', 'shin_length', 'Shin, length', 'longer', 'shorter', long('calf_l', 'foot_l', FOOT, 45 * mm, true)],
  ['Legs', 'calf*', 'Calf', 'bigger', 'smaller', muscle('calf_l', 'foot_l', .28, .38, [0, 0, -1], 19 * mm)],
  ['Legs', 'calf_inner*', 'Calf, sides', 'bigger', 'smaller', all(muscle('calf_l', 'foot_l', .28, .34, [-1, 0, 0], 10 * mm), muscle('calf_l', 'foot_l', .28, .34, [1, 0, 0], 10 * mm))],
  ['Legs', 'shin*', 'Shin', 'fuller', 'flatter', muscle('calf_l', 'foot_l', .4, .45, [0, 0, 1], 9 * mm)],
  ['Legs', 'ankle*', 'Ankle', 'thicker', 'thinner', muscle('calf_l', 'foot_l', .9, .17, null, 7 * mm)],
  ['Feet', 'foot_length*', 'Foot, length', 'longer', 'shorter', (S, _, f) => { const m = mass(S, String(FOOT), FOOT), p = S.marks.bone('foot_l'); for (const i of S.list) if (m[i]) put(f, i, 0, 0, (S.X[i * 3 + 2] - p[2]) * .15 * ease(m[i])); }],
  ['Feet', 'foot_width*', 'Foot, width', 'wider', 'narrower', (S, _, f) => { const m = mass(S, String(FOOT), FOOT), p = S.marks.bone('ball_l'); for (const i of S.list) if (m[i]) put(f, i, (S.X[i * 3] - p[0]) * .22 * ease(m[i]) * ease((S.X[i * 3 + 2] - p[2] + .16) / .12), 0, 0); }],
  ['Feet', 'instep*', 'Instep', 'higher', 'flatter', (S, _, f) => { const m = mass(S, String(FOOT), FOOT), p = S.marks.bone('ball_l'); near(S, () => [p[0], .05, p[2] - .05], [.06, .06, .08], null, (i, d, w) => put(f, i, 0, 10 * mm * w * m[i] * ease((S.X[i * 3 + 1] - .015) / .03), 0)); }],
  ['Feet', 'toe_length*', 'Toes, length', 'longer', 'shorter', (S, _, f) => { const p = S.marks.bone('bigtoe_01_l'), m = mass(S, String(TOES), TOES); for (const i of S.list) if (m[i]) put(f, i, 0, 0, clamp((S.X[i * 3 + 2] - p[2] + .01) / .05, 0, 1.2) * 11 * mm * ease(m[i])); }],
];
export const CONTROLS = Object.fromEntries(LIST.map(([area, id, name, more, less, make, low = 1]) => [id.replace('*', ''), { area, name, more, less, pair: id.endsWith('*'), make, low }]));
for (const id of ['arm_length', 'forearm_length']) { const u = CONTROLS[id], one = u.make; u.make = (S, r, f) => { const g = new Float32Array(f.length); one(S, r, g); for (const i of S.list) { const j = S.twin[i] * 3, k = i * 3; f[k] += g[k] - g[j]; f[k + 1] += g[k + 1] + g[j + 1]; f[k + 2] += g[k + 2] + g[j + 2]; } }; }
export const AREAS = { Face: ['Skull', 'Brow', 'Eyes', 'Nose', 'Cheeks', 'Mouth', 'Jaw', 'Ears', 'Neck'], Body: ['Shoulders', 'Chest', 'Back', 'Waist', 'Hips', 'Arms', 'Hands', 'Legs', 'Feet'] };
export const LOOK = { Skull: ['nose_bridge', .36, 40], Brow: ['glabella', .19, 18], Eyes: ['nose_root', .17, 12], Nose: ['nose_bridge', .17, 38], Cheeks: ['nose_tip', .23, 28], Mouth: ['lip_upper', .15, 22], Jaw: ['lip_lower', .25, 38], Ears: ['ear_l', .17, 78], Neck: ['throat', .34, 30], Shoulders: ['chest_top', .75, 25], Chest: ['chest_top', .7, 28], Back: ['upper_back', .85, 160], Waist: ['belly', .7, 25], Hips: ['tailbone', .75, 125], Arms: ['elbow_l', .75, 35], Hands: ['hand_l', .3, 60], Legs: ['knee_l', 1.15, 28], Feet: ['toes_l', .4, 45] };
