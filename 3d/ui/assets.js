import { readGLB, writeGLB } from '../formats.js';

export const KINDS = [
  ['body', 'Body', /^(Body|Teeth|Tongue|Eyes|Cornea|EyeShadow|TearLine|Eyelashes|Eyebrows|Under)$/],
  ['hair', 'Hair', /^(Hair|Beard)/],
  ['top', 'Top', /^sim_.*_1$/],
  ['bottom', 'Bottom', /^sim_.*_0$/],
  ['outfit', 'Outfit', /^(Shorts|TankTop|SportsTop)$/],
  ['shoes', 'Shoes', /^shoes/],
];
const partOf = (name, worn) => KINDS.find(([, , test]) => test.test(name))?.[0] || (worn.has(name) ? 'outfit' : 'extras');
const CREDIT = 'Made with Crayon Humans by Crayon. CC BY 4.0, https://creativecommons.org/licenses/by/4.0/';

const TEXTURES = (m) => {
  const p = m.pbrMetallicRoughness || {};
  return [p.baseColorTexture, p.metallicRoughnessTexture, m.normalTexture, m.occlusionTexture, m.emissiveTexture, ...Object.values(m.extensions || {}).flatMap((x) => Object.entries(x).filter(([k]) => /Texture$/.test(k)).map(([, v]) => v))].filter(Boolean);
};

function squeeze(list, used) {
  const at = new Map([...used].sort((a, b) => a - b).map((x, i) => [x, i]));
  return [at, [...at.keys()].map((i) => list[i])];
}

export function only(bytes, { keep = () => false, clips = false }) {
  const g = readGLB(bytes), j = structuredClone(g.j);
  const [nodeAt, nodes] = squeeze(j.nodes, j.nodes.map((n, i) => (n.mesh === undefined || keep(n.name) ? i : -1)).filter((i) => i >= 0));
  for (const n of nodes) if (n.children) { n.children = n.children.filter((i) => nodeAt.has(i)).map((i) => nodeAt.get(i)); if (!n.children.length) delete n.children; }
  j.nodes = nodes;
  for (const s of j.scenes) s.nodes = s.nodes.map((i) => nodeAt.get(i));
  for (const s of j.skins) { s.joints = s.joints.map((i) => nodeAt.get(i)); if (s.skeleton !== undefined) s.skeleton = nodeAt.get(s.skeleton); }

  const [meshAt, meshes] = squeeze(j.meshes, new Set(nodes.filter((n) => n.mesh !== undefined).map((n) => n.mesh)));
  for (const n of nodes) if (n.mesh !== undefined) n.mesh = meshAt.get(n.mesh);
  const [matAt, materials] = squeeze(j.materials, new Set(meshes.flatMap((m) => m.primitives.map((p) => p.material)).filter((m) => m !== undefined)));
  for (const m of meshes) for (const p of m.primitives) if (p.material !== undefined) p.material = matAt.get(p.material);
  const seen = new Set(materials.flatMap(TEXTURES)), [texAt, textures] = squeeze(j.textures, new Set([...seen].map((t) => t.index)));
  for (const t of seen) t.index = texAt.get(t.index);
  const [picAt, images] = squeeze(j.images, new Set(textures.map((t) => t.source)));
  for (const t of textures) t.source = picAt.get(t.source);

  if (clips && j.animations) for (const a of j.animations) {
    a.channels = a.channels.filter((c) => nodeAt.has(c.target.node));
    const [at, samplers] = squeeze(a.samplers, new Set(a.channels.map((c) => c.sampler)));
    a.samplers = samplers;
    for (const c of a.channels) { c.sampler = at.get(c.sampler); c.target.node = nodeAt.get(c.target.node); }
  } else delete j.animations;

  Object.assign(j, { meshes, materials, textures, images });
  const extensions = new Set(materials.flatMap((m) => Object.keys(m.extensions || {})));
  if (j.extensionsUsed) j.extensionsUsed = j.extensionsUsed.filter((x) => extensions.has(x));
  for (const k of ['meshes', 'materials', 'textures', 'images', 'samplers', 'extensionsUsed']) if (!j[k]?.length || (k === 'samplers' && !textures.length)) delete j[k];
  j.asset.copyright = CREDIT;
  return writeGLB(j, g);
}

export function assetsOf(bytes, worn = new Set()) {
  const { j } = readGLB(bytes), found = new Map();
  for (const n of j.nodes) {
    if (n.mesh === undefined) continue;
    const id = partOf(n.name, worn), a = found.get(id) || { id, names: new Set(), triangles: 0 };
    a.names.add(n.name);
    for (const p of j.meshes[n.mesh].primitives) a.triangles += j.accessors[p.indices].count / 3;
    found.set(id, a);
  }
  return [...KINDS.map(([id]) => id), 'extras'].filter((id) => found.has(id)).map((id) => {
    const a = found.get(id), data = only(bytes, { keep: (name) => a.names.has(name) });
    return { ...a, data };
  });
}

export function picturesIn(bytes) {
  const { j } = readGLB(bytes);
  return j.images?.length || 0;
}
