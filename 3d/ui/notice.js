const NOTICE = "Made with Crayon Humans by Crayon. These notices are for the animations. The character keeps the terms of its own author.\n\nMesh2Motion animations: CC0.\n\nCMU motion data. The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217. It may be used in commercial products such as games, but the motion data must not be resold on its own, in any format. Do not sell the animation files here as an animation pack.\n\nHOLD. The moves marked HOLD in moves.json (ids that start with hd-) are adapted from \"HOLD: Humanoid Omniskill Loco-manipulation Dataset\", RAI Institute and Boston Dynamics, October 2026, https://github.com/rai-opensource/hold, licensed under the Creative Commons Attribution 4.0 International licence (https://creativecommons.org/licenses/by/4.0/). Changes: cut into single moves, fitted to this project's skeleton, made to repeat where the name of a move says walk, jog, run or sprint, and renamed. The authors do not endorse this project. Keep this credit with every copy, also in a game that uses these moves.\n\nMicrosoft Rocketbox. The moves marked Rocketbox in moves.json and clips.json come from this library. Keep this notice with every copy:\n\nMIT License\n\nCopyright (c) 2020 Microsoft\n\nPermission is hereby granted, free of charge, to any person obtaining a copy\nof this software and associated documentation files (the \"Software\"), to deal\nin the Software without restriction, including without limitation the rights\nto use, copy, modify, merge, publish, distribute, sublicense, and/or sell\ncopies of the Software, and to permit persons to whom the Software is\nfurnished to do so, subject to the following conditions:\n\nThe above copyright notice and this permission notice shall be included in all\ncopies or substantial portions of the Software.\n\nTHE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR\nIMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,\nFITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE\nAUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER\nLIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,\nOUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE\nSOFTWARE.\n\nCrayon's own art and characters. The art made for Crayon Humans, and characters made with it, are licensed under the Creative Commons Attribution 4.0 International licence (https://creativecommons.org/licenses/by/4.0/). You can use them in anything, also in games you sell, with the credit above. What you add yourself stays yours.\n\nhumanforge. Copyright (c) 2026 humanforge contributors, under the same MIT terms as the notice above.";
export function withNotice(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const size = view.getUint32(12, true);
  const doc = JSON.parse(new TextDecoder().decode(bytes.subarray(20, 20 + size)));
  doc.asset.copyright = NOTICE;
  const text = new TextEncoder().encode(JSON.stringify(doc));
  const padded = Math.ceil(text.length / 4) * 4;
  const rest = bytes.subarray(20 + size);
  const out = new Uint8Array(20 + padded + rest.length).fill(32, 20, 20 + padded);
  out.set(bytes.subarray(0, 20));
  out.set(text, 20);
  out.set(rest, 20 + padded);
  const head = new DataView(out.buffer);
  head.setUint32(8, out.length, true);
  head.setUint32(12, padded, true);
  return out;
}
