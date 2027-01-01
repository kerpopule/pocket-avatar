// @ts-nocheck
// What face2d.js lets the graphics chip do, on a plain canvas: for browsers without WebGL. It takes a picture of the film, and mixes up to four mouths
// into it with a soft edge.
const W = 320,
  H = 216;
export function flat(canvas) {
  const g = canvas.getContext('2d', { alpha: false });
  if (!g) return null;
  const sheet = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h }),
    film = sheet(1280, 1072).getContext('2d'),
    lips = sheet(W, H).getContext('2d'),
    edge = sheet(W, H).getContext('2d'),
    im = edge.createImageData(W, H),
    soft = (a, b, x) => {
      x = Math.min(1, Math.max(0, (x - a) / (b - a)));
      return x * x * (3 - 2 * x);
    };
  for (let y = 0, i = 3; y < H; y++)
    for (let x = 0; x < W; x++, i += 4) im.data[i] = 255 * soft(4, 34, Math.min(x + 0.5, W - x - 0.5)) * soft(4, 26, Math.min(y + 0.5, H - y - 0.5));
  edge.putImageData(im, 0, 0);
  let at = [165, 339];
  return {
    place: (x, y) => void (at = [x, y]),
    film: video => film.drawImage(video, 0, 0),
    /** u: four times where the mouth lies in the film (x, y), and how much of it */
    paint(u) {
      g.drawImage(film.canvas, 0, 0, 640, 640, 0, 0, 640, 640);
      lips.globalCompositeOperation = 'source-over';
      for (let i = 0, all = 0; i < 16; i += 4) {
        if (!u[i + 2]) continue;
        all += u[i + 2];
        lips.globalAlpha = Math.min(1, u[i + 2] / all); // one over the other, so that each has its share in the end
        lips.drawImage(film.canvas, u[i], u[i + 1], W, H, 0, 0, W, H);
      }
      lips.globalAlpha = 1;
      lips.globalCompositeOperation = 'destination-in';
      lips.drawImage(edge.canvas, 0, 0);
      g.drawImage(lips.canvas, ...at);
    },
  };
}
