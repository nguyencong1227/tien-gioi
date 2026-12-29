// Tờ xem đồ Hàn Giao Lĩnh (#3426): `node client/scripts/khu-dan-cu/xem-do-giao.mjs [đường dẫn ra]`.
/* global process, URL */
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { composeFrame, LOOKS } from "../avatar/compose.mjs";
import { SIZES } from "../avatar/rig.mjs";
import { Surface } from "../avatar/surface.mjs";
import * as D from "./do-giao.mjs";

const [W, H] = [500, 290];
const o = new Surface(W, H);
for (let y = 0; y < H; y++)
  for (let x = 0; x < W; x++) o.set(x, y, y > 200 && x > 330 ? 0x3d718b : 0x8b9da3);
const dat = (t, x, y) => o.blit(t.s, Math.round(x - t.w / 2), y - t.h);
dat(D.suonRong(4), 62, 110);
dat(D.suonRong(4, true), 178, 110);
dat(D.biaVay(), 270, 110);
dat(D.biaLuat(), 330, 110);
dat(D.coLenh(1), 385, 110);
dat(D.coLenh(3), 430, 110);
dat(D.thuyenVo(), 70, 230);
dat(D.mocNeo(1), 158, 230);
dat(D.mocNeo(2), 208, 230);
dat(D.danCanh(), 262, 230);
dat(D.cauXuong(5), 420, 281);
dat(D.senLanh(1), 355, 240);
dat(D.senLanh(2), 365, 272);
dat(D.senLanh(3), 474, 250);
const to = o.scale(2);
const nguoi = composeFrame(SIZES.S, LOOKS.nam, "down", "idle", 0);
for (const [x, y] of [[62, 110], [300, 112], [235, 230], [420, 250]]) to.blit(nguoi, x * 2 - 20, y * 2 - 46); // prettier-ignore
const ra = process.argv[2] ?? fileURLToPath(new URL("../../../docs/screenshots/khu-dan-cu/do-giao.png", import.meta.url)); // prettier-ignore
fs.writeFileSync(ra, to.toPNGBang());
