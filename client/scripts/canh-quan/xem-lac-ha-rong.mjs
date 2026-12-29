// Tờ xem đồ cảnh năm khu mới của Lạc Hà (#3483): `node client/scripts/canh-quan/xem-lac-ha-rong.mjs <thư mục ra>` ghi `<khu>.png`, phóng 3 lần, kèm nhân vật để so cỡ.
/* global process */
import fs from "node:fs";
import path from "node:path";
import { composeFrame, LOOKS } from "../avatar/compose.mjs";
import { SIZES } from "../avatar/rig.mjs";
import { Surface } from "../avatar/surface.mjs";
import { HINH } from "./vung/lac-ha-rong.mjs";

const NEN = { dao: 0x8fb06c, sen: 0x74abc4, da: 0x8fb06c, mieu: 0xa39a7c, hoe: 0x8fb06c };
const RONG = 455;
const KHE = 6;
const ra = process.argv[2];
if (!ra) throw new Error("thiếu thư mục ra");
fs.mkdirSync(ra, { recursive: true });
for (const [khu, nen] of Object.entries(NEN)) {
  const dat = [];
  let [x, y, cao] = [KHE, KHE, 0];
  for (const h of Object.values(HINH).filter((v) => v.khu === khu))
    for (let i = 0; i < h.mau * h.dang; i++) {
      const { s } = h.ve(Math.floor(i / h.dang), i % h.dang);
      if (x + s.w > RONG - 30) [x, y, cao] = [KHE, y + cao + KHE, 0];
      dat.push([s, x, y]);
      x += s.w + KHE;
      cao = Math.max(cao, s.h);
    }
  const to = new Surface(RONG, y + Math.max(cao, 32) + KHE);
  for (let q = 0; q < to.h; q++) for (let p = 0; p < to.w; p++) to.set(p, q, nen);
  for (const [s, a, b] of dat) to.blit(s, a, b);
  const lon = to.scale(3);
  // hình nhìn phóng 2 lần trong game, nhân vật vẽ sẵn đúng cỡ game: ở tờ phóng 3 thì nhân vật phóng 1,5 lần (lấy mẫu gần nhất)
  const nv = composeFrame(SIZES.S, LOOKS.nam, "down", "idle", 0);
  const [w, h] = [Math.round(nv.w * 1.5), Math.round(nv.h * 1.5)];
  for (let q = 0; q < h; q++)
    for (let p = 0; p < w; p++) {
      const [a, b] = [Math.floor(p / 1.5), Math.floor(q / 1.5)];
      if (nv.alpha(a, b) === 255) lon.set(lon.w - w - 9 + p, lon.h - h - 9 + q, nv.rgb(a, b));
    }
  fs.writeFileSync(path.join(ra, `${khu}.png`), lon.toPNG());
}
