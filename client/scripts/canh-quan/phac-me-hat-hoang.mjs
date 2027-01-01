// Ảnh đặt thử Mê Hạt Hoang cho trang duyệt (#3669): `node client/scripts/canh-quan/phac-me-hat-hoang.mjs <tệp png ra>`. Cảnh ghép tay ở cỡ nhìn 1:1 rồi phóng 2 như trong game, dưới là tờ hình.
/* global process */
import fs from "node:fs";
import { composeFrame, LOOKS } from "../avatar/compose.mjs";
import { SIZES } from "../avatar/rig.mjs";
import { Surface } from "../avatar/surface.mjs";
import { bam, tron } from "./net.mjs";
import { BONG, HINH } from "./vung/me-hat-hoang.mjs";

const { floor, hypot, round, sin, max } = Math;
const [RONG, CAO] = [560, 340];

/** Nhiễu mượt nội suy từ lưới băm, bước `b` px. */
export function nhieu(x, y, b, hat) {
  const [u, v] = [x / b, y / b];
  const [i, j] = [floor(u), floor(v)];
  const em = (t) => t * t * (3 - 2 * t);
  const [p, q] = [em(u - i), em(v - j)];
  const [a, c] = [bam(i, j, hat), bam(i + 1, j, hat)];
  const [d, e] = [bam(i, j + 1, hat), bam(i + 1, j + 1, hat)];
  return (a + (c - a) * p) * (1 - q) + (d + (e - d) * p) * q;
}

/** Nền: cát sáng có gợn gió, sàn đá son nứt, cát ám tím quanh hang, vệt bánh xe của đường buôn. */
function nen(s) {
  const CAT = [0xcc9860, 0xd4a268, 0xdcaa70, 0xe2b47c];
  const DA = [0xa85c40, 0xb86a4a, 0xc47854];
  for (let y = 0; y < CAO; y++)
    for (let x = 0; x < RONG; x++) {
      const le = (bam(x, y, 1) - 0.5) * 0.05;
      const n = nhieu(x, y * 1.5, 46, 3) * 0.7 + nhieu(x, y, 17, 5) * 0.3 + le;
      let c = CAT[n < 0.34 ? 0 : n < 0.5 ? 1 : n < 0.68 ? 2 : 3];
      // gợn gió: nét mảnh đứt quãng chạy theo sườn
      const gon = y + sin(x * 0.045 + nhieu(x, y, 60, 9) * 5) * 5;
      if (((floor(gon) % 9) + 9) % 9 === 0 && nhieu(x, y, 24, 7) > 0.52) c = CAT[3];
      if (((floor(gon) % 9) + 9) % 9 === 1 && nhieu(x, y, 24, 7) > 0.56) c = CAT[0];
      // sàn đá son
      const da = nhieu(x, y * 1.3, 62, 11) + nhieu(x, y, 11, 12) * 0.16 + max(0, 1 - hypot((x - 440) / 150, (y - 90) / 120)) * 0.3; // prettier-ignore
      if (da > 0.82) {
        const o = [
          floor((x + nhieu(x, y, 9, 2) * 9) / 15),
          floor((y + nhieu(x, y, 9, 4) * 9) / 11),
        ];
        const p = [floor((x + 1 + nhieu(x + 1, y, 9, 2) * 9) / 15), floor((y + 1 + nhieu(x, y + 1, 9, 4) * 9) / 11)]; // prettier-ignore
        c = o[0] !== p[0] || o[1] !== p[1] ? 0x8c4834 : DA[floor(bam(o[0], o[1], 6) * 3)];
        if (da < 0.845) c = 0x9c5840;
      }
      // cát ám tím ở đất Hạt
      const tim = 1 - hypot((x - 455) / 120, (y - 250) / 78) + (nhieu(x, y, 14, 20) - 0.5) * 0.4;
      if (tim > 0.5 || (tim > 0.3 && (x + y) % 2 === 0)) c = tron(c, 0x8c5c94, 0.34);
      else if (tim > 0.12) c = tron(c, 0xa06888, 0.16);
      // hai vệt bánh xe
      const duong = 262 - x * 0.2 + sin(x * 0.02) * 16;
      for (const k of [-6, 6]) if (Math.abs(y - duong - k) < 1.6 && nhieu(x, y, 13, 15) > 0.3 && tim < 0.3 && x < 400) c = tron(c, 0x9c6840, 0.4); // prettier-ignore
      s.set(x, y, c);
    }
}

// [slug, dáng, cột giữa chân, hàng chân]
const DAT = [
  ["vom_da", 0, 408, 92], ["tru_da_van", 0, 342, 96], ["tru_da_van", 1, 508, 108], ["da_to_ong", 1, 466, 86], ["da_to_ong", 0, 372, 128],
  ["thap_vui", 0, 82, 104], ["noc_vui", 1, 150, 62], ["cong_vui", 0, 216, 128], ["noc_vui", 0, 32, 150], ["thap_vui", 1, 276, 92], ["gieng_co", 1, 132, 138], ["chum_vo", 0, 168, 146], ["chum_vo", 1, 100, 124],
  ["leu_buon", 0, 84, 236], ["xe_vui", 0, 148, 222], ["coc_dan", 0, 200, 252], ["coc_dan", 1, 352, 218], ["xuong_lac_da", 0, 262, 244], ["gieng_co", 0, 22, 232],
  ["hang_hat", 0, 462, 226], ["o_trung_hat", 0, 404, 252], ["o_trung_hat", 1, 512, 262], ["vung_doc", 0, 444, 262], ["vung_doc", 1, 492, 296], ["duoi_hat_da", 0, 352, 292], ["duoi_hat_da", 1, 544, 222], ["vung_doc", 1, 410, 300],
  ["huyet_long", 0, 318, 166], ["huyet_long", 1, 40, 318], ["cay_binh", 0, 244, 206], ["cay_binh", 1, 296, 326], ["xuong_rong_cot", 0, 190, 190], ["xuong_rong_cot", 1, 380, 330], ["xuong_rong_tai", 0, 114, 294], ["xuong_rong_tai", 1, 268, 146],
  ["co_lan", 0, 210, 290], ["co_lan", 1, 330, 250], ["ngai_bac", 0, 92, 300], ["ngai_bac", 1, 246, 284], ["ngai_bac", 0, 300, 180], ["ngai_bac", 1, 166, 312], ["hoa_hong_cat", 0, 386, 168], ["hoa_hong_cat", 1, 140, 264], ["song_cat", 0, 196, 326], ["song_cat", 1, 430, 158], ["song_cat", 0, 120, 176], ["song_cat", 1, 330, 30], ["song_cat", 0, 190, 34],
]; // prettier-ignore
/** Người đứng trong cảnh: [cột, hàng chân, bộ, hướng]. */
const NGUOI = [[172, 240, "nam", "down"], [104, 246, "nu", "down"], [420, 214, "nam", "down"], [204, 150, "nu", "up"]]; // prettier-ignore

/** Dựng cảnh rồi phóng 2; người vẽ sẵn đúng cỡ game nên đặt sau khi phóng, vẫn xếp lớp theo hàng chân. */
export function canh() {
  const s = new Surface(RONG, CAO);
  nen(s);
  return xepCanh(s.scale(2));
}

/** Xếp đồ cảnh và người lên nền `to` đã ở cỡ game; `bo` = ["loài@cột", ...] bỏ bớt hình nằm trên chỗ nền khác đi; `them` = [[hình, cột giữa, hàng chân], ...]. */
export function xepCanh(to, { bo = [], dat = DAT, nguoi = NGUOI, them = [] } = {}) {
  const lop = [
    ...them.map(([h, x, y]) => ({
      y,
      h: h.scale(2),
      x: round(x * 2 - h.w),
      t: round((y - h.h) * 2),
    })),
    ...dat
      .filter(([t, , x]) => !bo.includes(`${t}@${x}`))
      .map(([t, d, x, y]) => {
        const { s: h } = HINH[t].ve(0, d);
        return { y: HINH[t].chan[0] ? y : t === "song_cat" ? -1 : y - 40, h: h.scale(2), x: round((x - (HINH[t].tam?.[d] ?? h.w / 2)) * 2), t: (y - h.h) * 2 }; // prettier-ignore
      }),
    ...nguoi.map(([x, y, bo, huong]) => {
      const h = composeFrame(SIZES.S, LOOKS[bo], huong, "idle", 0);
      return { y, h, x: x * 2 - (h.w >> 1), t: y * 2 - h.h + 2, nguoi: true };
    }),
  ].sort((a, b) => a.y - b.y);
  for (const l of lop) {
    if (l.nguoi)
      for (let q = -4; q < 5; q++) for (let p = -11; p < 12; p++) if (hypot(p / 11, q / 4) < 1) to.set(l.x + (l.h.w >> 1) + p, l.y * 2 - 2 + q, BONG); // prettier-ignore
    to.blit(l.h, l.x, l.t);
  }
  return to;
}

/** Tờ hình: mọi loài, mọi dáng, xếp hàng, chân cùng một mức. */
export function toHinh(hinh, rong, mau) {
  const KHE = 5;
  const hang = [[]];
  let x = KHE;
  for (const h of Object.values(hinh))
    for (let d = 0; d < h.dang; d++) {
      const { s } = h.ve(0, d);
      if (x + s.w + KHE > rong) [x] = [KHE, hang.push([])];
      hang.at(-1).push([s, x]);
      x += s.w + KHE;
    }
  const cao = hang.map((h) => max(...h.map(([s]) => s.h)) + KHE);
  const to = new Surface(
    rong,
    cao.reduce((a, b) => a + b, KHE),
  );
  to.fill(mau);
  let y = KHE;
  for (const [i, h] of hang.entries()) {
    y += cao[i];
    for (const [s, a] of h) to.blit(s, a, y - KHE - s.h);
  }
  return to.scale(2);
}

if (process.argv[1]?.endsWith("phac-me-hat-hoang.mjs")) {
  if (!process.argv[2]) throw new Error("thiếu tệp ra");
  const [a, b] = [canh(), toHinh(HINH, RONG, 0xd4a268)];
  const ra = new Surface(a.w, a.h + b.h + 8);
  ra.fill(0x1c1a24);
  ra.blit(a, 0, 0);
  ra.blit(b, 0, a.h + 8);
  fs.writeFileSync(process.argv[2], ra.toPNG());
}
