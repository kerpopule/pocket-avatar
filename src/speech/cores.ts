/** How many processor cores a voice may use. More than one needs a page that is served with these two headers, and a computer: a phone keeps its memory.
 * Cross-Origin-Opener-Policy: same-origin
 * Cross-Origin-Embedder-Policy: require-corp */
export const cores = () =>
  self.crossOriginIsolated &&
  !/iPhone|iPad|Android|Mobile/.test(navigator.userAgent) &&
  !(/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)
    ? Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 2) - 1))
    : 1;
