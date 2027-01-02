import * as THREE from 'three';
const NAMED = /\b(?:chairs?|stools?|desks?|sit|sits|sitting|seated|driving)\b/i, GROUND = /ground|floor|offer|moving/i;
export const seated = (id, c) => !!c && NAMED.test(c.name) && !GROUND.test(c.name) && !/ground|floor/.test(id);
export function seatOf(at, dur, stand) {
  const n = Math.max(12, Math.min(60, Math.round(dur * 6))), L = Array.from({ length: n + 1 }, (_, i) => at(i / n * dur)), low = L.reduce((a, b) => b.p[1] < a.p[1] ? b : a); if (low.p[1] > stand * .9 || low.p[1] < stand * .3) return null;
  let best = [], run = []; for (const q of L) { const a = run[0]; if (q.p[1] < low.p[1] + .07 && (!a || Math.hypot(q.p[0] - a.p[0], q.p[2] - a.p[2]) < .07)) run.push(q); else run = q.p[1] < low.p[1] + .07 ? [q] : []; if (run.length > best.length) best = run; } if (best.length < 2) return null;
  const mid = e => best.map(q => q.p[e]).sort((a, b) => a - b)[best.length >> 1]; let s = 0, c = 0; for (const q of best) { s += Math.sin(q.turn); c += Math.cos(q.turn); } return { x: mid(0), y: mid(1), z: mid(2), turn: Math.atan2(s, c) };
}
export function stool() {
  const G = new THREE.Group(), wood = new THREE.MeshStandardMaterial({ color: '#a9886a', roughness: .62 }), iron = new THREE.MeshStandardMaterial({ color: '#2c2f31', roughness: .5, metalness: .6 }), top = new THREE.Mesh(new THREE.CylinderGeometry(.175, .168, .034, 48), wood), rim = new THREE.Mesh(new THREE.TorusGeometry(.171, .009, 10, 48), wood), legs = Array.from({ length: 4 }, () => new THREE.Mesh(new THREE.CylinderGeometry(.0105, .0095, 1, 12), iron)), ring = new THREE.Mesh(new THREE.TorusGeometry(.158, .006, 8, 48), iron); rim.rotation.x = ring.rotation.x = Math.PI / 2; G.add(top, rim, ring, ...legs); G.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); G.visible = false; G.name = 'seat';
  const up = new THREE.Vector3(0, 1, 0), a = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3();
  G.set = h => { top.position.y = h - .017; rim.position.y = h - .012; ring.position.y = h * .32; const at = 1 - .32; ring.scale.setScalar((.125 + .062 * at) / .158); legs.forEach((l, i) => { const t = Math.PI / 4 + i * Math.PI / 2; a.set(Math.sin(t) * .125, h - .03, Math.cos(t) * .125); b.set(Math.sin(t) * .187, .002, Math.cos(t) * .187); d.subVectors(a, b); l.scale.y = d.length(); l.position.addVectors(a, b).multiplyScalar(.5); l.quaternion.setFromUnitVectors(up, d.normalize()); }); };
  return G;
}
