// Tờ xem cầu ván, bậc thềm, sân đài theo vùng, có nhân vật đứng trên để so cỡ (x2, đúng cỡ trong game).
// `node client/scripts/khu-dan-cu/xem-loi-di-vung.mjs [tệp png]`
import fs from "node:fs";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { composeFrame, LOOKS } from "../avatar/compose.mjs";
import { SIZES } from "../avatar/rig.mjs";
import { Surface } from "../avatar/surface.mjs";
import { bacThem, CAU, cauVan, sanDai, THEM } from "./loi-di-vung.mjs";

const NUOC = { am_suong: 0x5c8088, trieu_khu: 0x3c5c68, u_hon_dien: 0x2c2c48, lac_ha: 0x5c9cc4 };
const DAT = {
  han_van: 0xdfe9f1,
  lang_hoang: 0xb8b8a0,
  thien_mon_ha: 0xb4d0e4,
  kiem_trach: 0x8c9c98,
};
const [W, H] = [560, 250];
const to = new Surface(W * 2, H * 4);
const o = (i, j, nen, ds) => {
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) to.set(i * W + x, j * H + y, nen);
  let x = 20;
  for (const [k, t] of ds.entries()) {
    const y = Math.round((H - t.h * 2) / 2);
    to.blit(t.s.scale(2), i * W + x, j * H + y);
    const nv = composeFrame(SIZES.S, LOOKS[k % 2 ? "nu" : "nam"], "down", "idle", 0);
    to.blit(nv, i * W + x + t.w - (nv.w >> 1), j * H + (H >> 1) - nv.h + 16);
    x += t.w * 2 + 24;
  }
};
Object.keys(CAU).forEach((v, j) =>
  o(0, j, NUOC[v], [cauVan(v, 9, 3), cauVan(v, 3, 6, { doc: true })]),
);
Object.keys(THEM).forEach((v, j) => o(1, j, DAT[v], [bacThem(v, 4, 4), sanDai(v, 9, 6)]));
const ra =
  process.argv[2] ??
  fileURLToPath(new URL("../../../docs/screenshots/khu-dan-cu/loi-di-vung.png", import.meta.url));
fs.writeFileSync(ra, to.toPNG());
