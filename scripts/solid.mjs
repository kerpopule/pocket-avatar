// Fetches what the 3D avatar needs besides its code (models, skin, hair, clothes, moves: about 300 MB) from Hugging Face into 3d/ :
//   npm run assets:3d
// What is there already, with the right size, is not fetched again.
import fs from 'node:fs';
import path from 'node:path';
const HUB = 'https://huggingface.co/darlow/pocket-avatar/resolve/main/3d/',
  to = process.argv[2] ?? '3d',
  all = Object.entries(JSON.parse(fs.readFileSync(path.join('3d', 'files.json'), 'utf8'))).filter(([f]) => f);
let n = 0,
  got = 0;
const one = async ([f, [, size]]) => {
  const p = path.join(to, f);
  if (fs.existsSync(p) && (/\.(js|mjs|css|html|md)$/.test(f) || fs.statSync(p).size === size)) return;
  for (let k = 0; ; k++) {
    try {
      const r = await fetch(HUB + f);
      if (!r.ok) throw new Error(`${r.status} ${f}`);
      const b = Buffer.from(await r.arrayBuffer());
      if (b.length !== size) throw new Error(`${f}: ${b.length} instead of ${size} bytes`);
      fs.mkdirSync(path.dirname(p), { recursive: true });
      fs.writeFileSync(p, b);
      got += size;
      break;
    } catch (e) {
      if (k > 3) throw e;
      await new Promise(r => setTimeout(r, 2000 * (k + 1)));
    }
  }
};
await Promise.all(
  Array.from({ length: 8 }, async () => {
    while (n < all.length) {
      const i = n++;
      await one(all[i]);
      if (i % 50 === 0) process.stdout.write(`\r${i} of ${all.length} files, ${Math.round(got / 1e6)} MB fetched `);
    }
  }),
);
console.log(`\nReady. npm run dev, then /examples/solid.html`);
