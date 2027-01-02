let R = null, kind = '', last = 0, still = false;
onmessage = async ({ data: d }) => {
  if (d.open) try {
    kind = d.open; still = !!d.still; const [{ PoseLandmarker, FaceLandmarker, HandLandmarker }, see] = await Promise.all([import('./see/vision.js'), import('./see/see.js')]); self.ModuleFactory = see.default;
    const files = { wasmLoaderPath: '', wasmBinaryPath: URL.createObjectURL(d.wasm) }, baseOptions = { modelAssetBuffer: d.model, delegate: 'CPU' };
    R = kind === 'face' ? await FaceLandmarker.createFromOptions(files, { baseOptions, runningMode: d.still ? 'IMAGE' : 'VIDEO', numFaces: d.still ? 4 : 1, outputFaceBlendshapes: true, outputFacialTransformationMatrixes: true }) : kind === 'hand' ? await HandLandmarker.createFromOptions(files, { baseOptions, runningMode: 'IMAGE', numHands: 4, minHandDetectionConfidence: .35, minHandPresenceConfidence: .4 }) : await PoseLandmarker.createFromOptions(files, { baseOptions, runningMode: 'VIDEO', numPoses: 1 });
    return postMessage({ ready: true });
  } catch (e) { return postMessage({ failed: String(e?.message || e) }); }
  const { img, t } = d, a = performance.now(); let out = null; last = Math.max(last + 1, Math.round(t));
  try {
    const r = still || kind === 'hand' ? R.detect(img) : R.detectForVideo(img, last);
    if (kind === 'face') { let n = 0; if (still) { const big = q => { let a = 1, b = 0; for (const k of q) { a = Math.min(a, k.y); b = Math.max(b, k.y); } return b - a; }; (r.faceLandmarks || []).forEach((q, i, L) => { if (big(q) > big(L[n])) n = i; }); } const p = r.faceLandmarks?.[n]; if (p) { const e = {}; for (const c of r.faceBlendshapes?.[n]?.categories || []) if (c.categoryName !== '_neutral') e[c.categoryName] = c.score; let x0 = 1, y0 = 1, x1 = 0, y1 = 0; for (const q of p) { x0 = Math.min(x0, q.x); y0 = Math.min(y0, q.y); x1 = Math.max(x1, q.x); y1 = Math.max(y1, q.y); } out = { e, m: [...r.facialTransformationMatrixes[n].data], box: [x0, y0, x1, y1], ...(still ? { faces: r.faceLandmarks.length } : {}), ...(d.points ? { p: p.map(q => [q.x, q.y, q.z]) } : {}) }; } }
    else if (kind === 'hand') { out = { l: null, r: null }; (r.landmarks || []).forEach((p, k) => { const c = p.reduce((a, q) => [a[0] + q.x / 21, a[1] + q.y / 21], [0, 0]), s = c[0] < .5 ? 'l' : 'r', off = Math.hypot(c[0] * 2 - (s === 'l' ? .5 : 1.5), c[1] - .5); if (off < .42 && !(out[s]?.off < off)) out[s] = { off, sure: r.handedness?.[k]?.[0]?.score ?? 1, side: r.handedness?.[k]?.[0]?.categoryName, w: r.worldLandmarks[k].map(q => [q.x, -q.y, -q.z]), i: p.map(q => [q.x * 2 - (s === 'l' ? 0 : 1), 1 - q.y, -q.z * 2]) }; }); }
    else if (r.worldLandmarks?.[0]) out = { w: r.worldLandmarks[0].map(p => [p.x, -p.y, -p.z]), i: r.landmarks[0].map(p => [p.x, p.y, p.z]), v: r.landmarks[0].map(p => p.visibility ?? 1) };
  } catch (e) { console.error(e); }
  img.close?.(); postMessage({ t, ms: performance.now() - a, [kind]: out });
};
