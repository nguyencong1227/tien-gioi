// Tờ xem bộ mảnh trấn (QUYET_DINH_M3 mục 114): mỗi vùng một hàng, có hình người 20 điểm để so cỡ.
// `node client/scripts/tran/xem-bo-manh.mjs [thư mục]`
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { composeFrame, LOOKS } from "../avatar/compose.mjs";
import { SIZES } from "../avatar/rig.mjs";
import { Surface } from "../avatar/surface.mjs";
import { KIEU } from "./kieu.mjs";
import { nha, O } from "./nha.mjs";
import { cong, truGoc, tuongDoc, tuongNgang } from "./tuong.mjs";

/** Các cỡ nhà mẫu: nhà dân, tiệm thuốc, quán trà lớn, tiệm vải hai tầng. */
export const NHA_MAU = [
  { ngang: 4, sau: 3 },
  { ngang: 5, sau: 3, hieu: "duoc", cuaSo: "tron" },
  { ngang: 7, sau: 4, hieu: "tra" },
  { ngang: 5, sau: 3, tang: 2, hieu: "vai" },
];

export function toXem() {
  const hang = Object.values(KIEU).map((K) => NHA_MAU.map((d) => nha(K, d)));
  const w = Math.max(...hang.map((h) => h.reduce((s, n) => s + n.hinh.w + 6, 6)));
  const cao = hang.map((h) => Math.max(...h.map((n) => n.hinh.h)) + 26);
  const to = new Surface(w * 2, cao.reduce((a, b) => a + b, 0) * 2).fill(0x8fae6a);
  let y = 0;
  hang.forEach((h, j) => {
    y += cao[j];
    let x = 6;
    for (const n of h) {
      to.blit(n.hinh.s.scale(2), x * 2, (y - 18 - n.hinh.h) * 2);
      x += n.hinh.w + 6;
    }
    // nhân vật thật ở cỡ trong game (1 điểm = 1 px)
    ["nam", "nu"].forEach((g, i) =>
      to.blit(composeFrame(SIZES.S, LOOKS[g], "down", "idle", 0), 60 + i * 230, y * 2 - 62),
    );
  });
  return to;
}

/** Một mặt thành ghép từ tường, trụ góc, cổng; mỗi vùng một hàng. */
export function toTuong() {
  const [w, h] = [400, 200];
  const vung = Object.values(KIEU);
  const to = new Surface(w * 2, h * vung.length * 2).fill(0x8fae6a);
  vung.forEach((K, j) => {
    const y = h * (j + 1) - 24;
    const dat = (m, x, yy) => to.blit(m.hinh.s.scale(2), (x - m.neo[0]) * 2, (yy - m.neo[1]) * 2);
    const c = cong(K);
    const cx = w / 2;
    const nua = (c.long / 2 + c.chan[0]) * O;
    for (const s of [-1, 1]) {
      const goc = cx + s * (nua + 5 * O);
      dat(tuongDoc(K, 7), goc, y - 14 - K.tuong);
      dat(tuongNgang(K, 4), cx + s * (nua + 2 * O), y);
      dat(truGoc(K, { lau: s > 0 }), goc, y + 4);
    }
    dat(tuongDoc(K, 3, { dauNam: true }), 28, y);
    dat(c, cx, y);
    ["nam", "nu"].forEach((g, i) =>
      to.blit(composeFrame(SIZES.S, LOOKS[g], "down", "idle", 0), cx * 2 - 40 + i * 40, y * 2 - 38),
    );
  });
  return to;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const thuMuc =
    process.argv[2] ?? fileURLToPath(new URL("../../../docs/screenshots/tu-lam", import.meta.url));
  fs.writeFileSync(path.join(thuMuc, "bo-manh-tran-nha.png"), toXem().toPNG());
  fs.writeFileSync(path.join(thuMuc, "bo-manh-tran-tuong.png"), toTuong().toPNG());
}
