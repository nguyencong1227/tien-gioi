// Tờ xem cây, đá, thảm của Hàn Giao Lĩnh (#3426): `node client/scripts/canh-quan/xem-han-giao.mjs [đường dẫn ra]`.
/* global process, URL */
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { composeFrame, LOOKS } from "../avatar/compose.mjs";
import { SIZES } from "../avatar/rig.mjs";
import { Surface } from "../avatar/surface.mjs";
import { HINH, SO_MAU } from "./vung/han-giao-linh.mjs";

const HANG = [
  ["tung_nga_gio", "san_ho_da"],
  ["tao_dong_bang", "lieu_bang"],
  ["da_tang_vay", "da_dai_vay", "tru_bang", "da_vay"],
  ["co_bac", "vo_oc_xuong_ca", "vay_giao_rung", "bang_vun"],
];
const to = new Surface(570, 176);
for (let y = 0; y < to.h; y++) for (let x = 0; x < to.w; x++) to.set(x, y, 0x8b9da3);
let day = 54;
for (const hang of HANG) {
  let x = 6;
  for (const ten of hang)
    for (let m = 0; m < (SO_MAU[ten] ?? 1); m++)
      for (let d = 0; d < HINH[ten].dang; d++) {
        const t = HINH[ten].ve(m, d);
        to.blit(t.s, x, day - t.h);
        x += t.w + 5;
      }
  day += hang[0] === "tao_dong_bang" ? 38 : hang[0] === "da_tang_vay" ? 24 : 54;
}
const ra = to.scale(2);
ra.blit(composeFrame(SIZES.S, LOOKS.nam, "down", "idle", 0), 1020, 160);
fs.writeFileSync(process.argv[2] ?? fileURLToPath(new URL("../../../docs/screenshots/khu-dan-cu/han_giao_linh-cay-da.png", import.meta.url)), ra.toPNG()); // prettier-ignore
