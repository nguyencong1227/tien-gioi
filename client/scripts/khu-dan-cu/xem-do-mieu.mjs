// Tờ xem đồ Cổ Miếu Hoang và Hồ Sen (mục 131): `node client/scripts/khu-dan-cu/xem-do-mieu.mjs [đường dẫn ra]`.
/* global process, URL */
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { composeFrame, LOOKS } from "../avatar/compose.mjs";
import { SIZES } from "../avatar/rig.mjs";
import { Surface } from "../avatar/surface.mjs";
import { bam } from "../canh-quan/net.mjs";
import * as D from "./do-mieu.mjs";

const [W, H] = [420, 230];
const o = new Surface(W, H);
for (let y = 0; y < H; y++)
  for (let x = 0; x < W; x++)
    o.set(x, y, x > 272 ? 0x3f7f96 : x < 256 && y > 60 ? (x % 16 === 0 || y % 16 === 0 ? 0x7e7a70 : bam(x >> 4, y >> 4) > 0.5 ? 0x98948a : 0x908c82) : 0x6c8e4c); // prettier-ignore
const dat = (t, x, y) => o.blit(t.s, Math.round(x - t.w / 2), y - t.h);
dat(D.mieuDo(), 100, 126);
dat(D.tuongGay(), 218, 126);
dat(D.denDa(), 62, 200);
dat(D.denDa(true), 152, 200);
dat(D.luHuong(), 104, 196);
dat(D.senHa(1), 312, 70);
dat(D.senHa(2), 376, 92);
dat(D.senHa(3), 320, 128);
dat(D.senHa(1), 384, 164);
dat(D.senHa(2), 316, 196);
const to = o.scale(2);
const nguoi = composeFrame(SIZES.S, LOOKS.nam, "down", "idle", 0);
for (const [x, y] of [[104, 218], [196, 170]]) to.blit(nguoi, x * 2 - 20, y * 2 - 46); // prettier-ignore
const ra = process.argv[2] ?? fileURLToPath(new URL("../../../docs/screenshots/khu-dan-cu/do-mieu.png", import.meta.url)); // prettier-ignore
fs.writeFileSync(ra, to.toPNGBang());
