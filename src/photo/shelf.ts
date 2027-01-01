// Google's finders (face, outline, pose) work on the processor here, but they still hand the picture over through WebGL: they put it into a texture
// and read it back, and nothing is ever drawn. Where a browser has no WebGL at all, this stands in for it: a shelf that gives back what was put on it.
type Put = { w: number; h: number; data: Uint8Array | Uint8ClampedArray };

function shelf() {
  let on: Put | undefined; // what the bound texture holds
  let framed: Put | undefined; // and the one that is read from
  const made = { texture: new Map<object, Put>(), now: null as object | null };
  const does: Record<string, unknown> = {
    drawingBufferWidth: 1,
    drawingBufferHeight: 1,
    getContextAttributes: () => ({ alpha: true, premultipliedAlpha: true }),
    getSupportedExtensions: () => [],
    getExtension: () => null,
    getError: () => 0,
    isContextLost: () => false,
    getParameter: (what: number) => (what === 7938 ? 'WebGL 2.0' : what === 35724 ? 'WebGL GLSL ES 3.00' : what === 7937 || what === 7936 ? 'none' : what === 34921 ? 16 : 0),
    createTexture: () => ({}),
    createFramebuffer: () => ({}),
    fenceSync: () => ({}),
    clientWaitSync: () => 37146, // already done
    getSyncParameter: () => 37145,
    checkFramebufferStatus: () => 36053,
    bindTexture: (_: number, t: object | null) => {
      made.now = t;
      on = t ? made.texture.get(t) : undefined;
    },
    deleteTexture: (t: object) => void made.texture.delete(t),
    texImage2D: (...a: unknown[]) => {
      const from = a.at(-1) as ImageData | CanvasImageSource | null;
      if (!made.now || a.length !== 6 || !from) return;
      let all = from as ImageData;
      if (!('data' in all)) {
        const { width: w, height: h } = from as ImageBitmap,
          g = new OffscreenCanvas(w, h).getContext('2d')!;
        g.drawImage(from as CanvasImageSource, 0, 0);
        all = g.getImageData(0, 0, w, h);
      }
      made.texture.set(made.now, (on = { w: all.width, h: all.height, data: all.data as Uint8ClampedArray }));
    },
    framebufferTexture2D: (_: number, __: number, ___: number, t: object | null) => void (framed = t ? made.texture.get(t) : undefined),
    readPixels: (x: number, y: number, w: number, h: number, _: number, __: number, to: Uint8Array, at = 0) => {
      if (!framed) return;
      for (let r = 0; r < h; r++) to.set(framed.data.subarray(((y + r) * framed.w + x) * 4, ((y + r) * framed.w + x + w) * 4), at + r * w * 4);
    },
  };
  for (const k of 'activeTexture texParameteri bindFramebuffer deleteFramebuffer deleteSync pixelStorei bindBuffer bindVertexArray viewport useProgram enable disable flush finish'.split(' '))
    does[k] = () => {};
  return does;
}

/** The canvas for one of those finders: with WebGL where there is some. */
export function canvas(): OffscreenCanvas | undefined {
  if (typeof OffscreenCanvas === 'undefined') return;
  const c = new OffscreenCanvas(1, 1),
    real = c.getContext.bind(c) as (k: string, a?: unknown) => unknown;
  let g: unknown;
  c.getContext = ((k: string, a?: unknown) => (g ??= real(k, a) ?? (k.startsWith('webgl') ? shelf() : null))) as typeof c.getContext;
  return c;
}
