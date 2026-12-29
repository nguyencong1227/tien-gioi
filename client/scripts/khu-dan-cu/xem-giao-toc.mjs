// Tờ xem nhà, tường, cổng Giao tộc (mục 121 A1): `node client/scripts/khu-dan-cu/xem-giao-toc.mjs [đường dẫn ra]`.
/* global process, URL */
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { composeFrame, LOOKS } from "../avatar/compose.mjs";
import { SIZES } from "../avatar/rig.mjs";
import { Surface } from "../avatar/surface.mjs";
import { congGiao, dienGiao, nhaGiao, raoGiaoDoc, raoGiaoNgang } from "./giao-toc.mjs";

const [W, H] = [500, 290];
const o = new Surface(W, H);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) o.set(x, y, 0xa3b8bc);
const dat = (t, x, y) => o.blit(t.s, Math.round(x - t.w / 2), y - t.h);
dat(dienGiao(), 85, 146);
dat(nhaGiao({ rong: 5 }), 222, 146);
dat(nhaGiao({ rong: 4, hat: 2 }), 320, 146);
dat(nhaGiao({ rong: 6, hat: 3 }), 430, 146);
dat(raoGiaoDoc(5), 22, 280);
dat(raoGiaoNgang(5), 84, 280);
dat(congGiao(3), 172, 280);
dat(raoGiaoNgang(3), 230, 280);
dat(raoGiaoNgang(2), 300, 280);
dat(congGiao(4), 380, 280);
const to = o.scale(2);
const nguoi = composeFrame(SIZES.S, LOOKS.nam, "down", "idle", 0);
for (const [x, y] of [[172, 280], [380, 280], [160, 156]]) to.blit(nguoi, x * 2 - 20, y * 2 - 46); // prettier-ignore
const ra = process.argv[2] ?? fileURLToPath(new URL("../../../docs/screenshots/khu-dan-cu/giao-toc.png", import.meta.url)); // prettier-ignore
fs.writeFileSync(ra, to.toPNGBang());
