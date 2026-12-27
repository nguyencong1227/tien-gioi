// Tờ xem rào, tường, cổng năm tộc yêu và cổng bài phường (mục 114): `node client/scripts/khu-dan-cu/xem-ranh-toc.mjs [đường dẫn ra]`.
/* global process, URL */
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { composeFrame, LOOKS } from "../avatar/compose.mjs";
import { SIZES } from "../avatar/rig.mjs";
import { Surface } from "../avatar/surface.mjs";
import { congPhuong } from "./cong-phuong.mjs";
import { congToc, raoTocDoc, raoTocNgang, TOC } from "./ranh-toc.mjs";

const NEN = [0x86a878, 0x9aa070, 0x9c9a70, 0xb0a478, 0x8cb480, 0x8fac6a];
const [W, H] = [270, 114];
const to = new Surface(W * 4, H * 6);
[...TOC, null].forEach((k, j) => {
  const [ox, oy] = [(j % 2) * W * 2, (j >> 1) * H * 2];
  const o = new Surface(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) o.set(x, y, NEN[j]);
  const dat = (t, x) => o.blit(t.s, x, H - 10 - t.h);
  if (k) {
    dat(raoTocDoc(k, 4), 4);
    dat(raoTocNgang(k, 4), 28);
    dat(raoTocNgang(k, 5), 172);
    const g = congToc(k, 3);
    dat(g, 132 - g.w / 2);
  } else [3, 4].forEach((r, i) => dat(congPhuong(undefined, r), 16 + i * 122));
  to.blit(o.scale(2), ox, oy);
  const nguoi = composeFrame(SIZES.S, LOOKS[j % 2 ? "nu" : "nam"], "down", "idle", 0);
  to.blit(nguoi, ox + (k ? 240 : 112), oy + H * 2 - 62);
});
const ra = process.argv[2] ?? fileURLToPath(new URL("../../../docs/screenshots/khu-dan-cu/ranh-toc.png", import.meta.url)); // prettier-ignore
fs.mkdirSync(new URL(".", `file://${ra}`), { recursive: true });
fs.writeFileSync(ra, to.toPNG());
