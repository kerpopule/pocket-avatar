// WebKit can write a negative final sample duration into unsigned trun entries
// when draining a real-time canvas. Repair only that overflow, never media bytes.
export async function finishedMovie(chunks: Blob[]) {
  const data = new DataView(await new Blob(chunks).arrayBuffer());
  const u = (i: number) => data.getUint32(i);
  function scan(start: number, limit: number) {
    for (let i = start; i + 8 <= limit; ) {
      const size = u(i), end = i + size, type = u(i + 4);
      if (size < 8 || end > limit) break;
      if (type === 0x6d6f6f66 || type === 0x74726166) scan(i + 8, end);
      if (type === 0x7472756e && size >= 16) {
        const flags = u(i + 8), count = u(i + 12);
        const first = i + 16 + (flags & 1 ? 4 : 0) + (flags & 4 ? 4 : 0);
        const stride = 4 * [256, 512, 1024, 2048].filter(bit => flags & bit).length;
        if ((flags & 256) && count && first + count * stride === end) {
          const last = end - stride;
          if (u(last) > 0x7fffffff) data.setUint32(last, 1);
        }
      }
      i = end;
    }
  }
  scan(0, data.byteLength);
  return new File([data.buffer], 'Pocket Avatar.mp4', { type: 'video/mp4' });
}
