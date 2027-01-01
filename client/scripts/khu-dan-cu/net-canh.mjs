// Bảng màu và nét dùng chung cho đồ cảnh các bản đồ mở rộng (`do-hac-phong.mjs`, `do-am-suong.mjs`): đá, rêu, đất xới, dây leo.
import { bam } from "../canh-quan/net.mjs";
import { chon } from "./nha-vung.mjs";

const { abs, cos, floor, max, min, round, sin } = Math;
export const DA = [0x2a2b36, 0x41434f, 0x5f626d, 0x838690, 0xaaacb2, 0xcfd0d0];
export const REU = [0x3a4a34, 0x566b42, 0x7c9058];
export const SAT = [0x23272f, 0x3d444f, 0x626c78, 0x97a2ac, 0xd3dade];
export const RI = [0x5a3626, 0x86502f, 0xb07242];
export const GO = [0x2c2420, 0x4a3b30, 0x6d5744, 0x94795c, 0xb89c78];
export const VAI = [0x4c1a20, 0x7c2a2c, 0xa8413a, 0xcf6a52];
export const DAT = [0x4c4034, 0x6e5d48, 0x917c5e];
export const DONG = [0x5c4420, 0x94702e, 0xcca64c, 0xf0d888];
export const LA = [0x1d3a36, 0x2b5548, 0x43735a, 0x6b9870, 0x9bbd88];
export const DA_RAN = [0x5f6a52, 0x8c9672, 0xb9bf98, 0xdfe2c4];
export const XUONG = [0x7c7468, 0xaea48f, 0xd9d0b8, 0xf3ecd8];

export const go = (p, q, s) => chon(GO, 0.5 + s * 3.6 - (bam(p >> 1, q >> 2, 4) > 0.8 ? 0.8 : 0));
export const xuong = (p, q, s) =>
  chon(XUONG, 0.3 + s * 3.4 - (bam(p >> 1, q >> 2, 6) > 0.88 ? 1 : 0));
/** Đá xám: khối tối dần sang phải, sứt mẻ theo mảng. */
export const da = (p, q, s) => chon(DA, 0.3 + s * 4.6 + (bam(p >> 1, q >> 1, 3) - 0.5) * 0.9);
/** Rêu / cỏ bám trên mặt ngửa. */
export const reu = (t, hat, tyLe = 0.5, mau = REU) => {
  const dinh = [];
  for (let y = 1; y < t.h; y++)
    for (let x = 0; x < t.w; x++)
      if (t.dac(x, y) && !t.dac(x, y - 1) && bam(x >> 2, hat, y >> 3) < tyLe) dinh.push([x, y]);
  for (const [x, y] of dinh) {
    t.px(x, y, mau[2]);
    if (t.dac(x, y + 1)) t.px(x, y + 1, mau[bam(x, y, hat) < 0.5 ? 1 : 0]);
  }
};
/** Đất xới che chỗ cắm, (x, y) là giữa chân: vài cục đất lệch nhau, cỏ mọc ven. */
export const goDat = (t, x, y, r) => {
  const cuc = [[-0.55, 0.4, 2.4], [0.05, -0.8, 3], [0.6, 0.3, 2.2], [0.95, 1, 1.4], [-0.95, 1, 1.3]]; // prettier-ignore
  t.khoi(cuc.map(([a, b, d]) => [x + a * r, y + b, d]), (p, q, s) => chon(DAT, s * 3.2 - (bam(p, q, 2) > 0.75 ? 0.9 : 0)), { day: 2 }); // prettier-ignore
  for (const a of [-1.05, -0.7, 0.75, 1.1])
    for (const k of [-1, 0, 1]) t.net([[x + a * r, y + 2], [x + a * r + k * 2, y - 3 + abs(k)]], REU[k + 1]);
}; // prettier-ignore
/**
 * Cột đá núi: chân (x, y), nửa bề ngang `r`, cao `cao`, ngả `ng`. Mặt đá chia phiến dọc có cạnh gãy, gờ ngang nhô ra, mép lởm chởm; `nhon` = độ thuôn (0 đầu bằng, 1 đầu nhọn).
 */
export function cotDa(t, x, y, r, cao, hat, { ng = 0, nhon = 0.8 } = {}) {
  // gờ đá mỗi phiến một nhịp riêng, cao thấp không đều: không thành vòng đều như tháp xây
  const PHIEN = [0, 1, 2, 3].map((i) => {
    const g = [-floor(bam(i, hat, 70) * 14)];
    while (g.at(-1) < cao + 30) g.push(g.at(-1) + 9 + floor(bam(g.length, hat * 7 + i, 71) * 24));
    return g;
  });
  const o = (i, q) => PHIEN[i].findIndex((g) => g > q) - 1;
  for (let q = 0; q <= cao; q++) {
    const k = q / cao;
    const than = r * (1 - nhon * k ** 1.5) + max(0, 0.14 - k) * r * 1.7;
    const tho = (i) => (bam(o(i, q), hat * 3 + i, 72) - 0.5) * r * 0.5 * (1 - k * 0.4);
    const cx = x + ng * k + sin(q * 0.05 + hat) * r * 0.12;
    const [a, b] = [
      max(1, than + tho(0)) + bam(q >> 1, hat, 73),
      max(1, than + tho(3)) + bam(q >> 1, hat, 74),
    ];
    const canh = [-0.4, 0.1, 0.52].map((c, i) => (c + (bam(floor(q / 17), hat, 75 + i) - 0.5) * 0.28) * (than / r)); // prettier-ignore
    for (let p = -a; p <= b; p++) {
      const u = p / r;
      const phien = canh.filter((c) => u > c).length;
      const l = o(phien, q);
      const [duoi, tren] = [q - PHIEN[phien][l], PHIEN[phien][l + 1] - q];
      let m = [3.6, 2.8, 1.7, 0.8][phien] + (bam(l, hat * 5 + phien, 78) - 0.5) * 0.9 + (bam(round(p + 60) >> 1, q >> 2, hat) - 0.5) * 0.8; // prettier-ignore
      if (canh.some((c) => abs(u - c) * r < 0.55)) m -= 0.8;
      if (duoi < 1) m -= 1.4;
      if (tren <= 2) m += 1.1;
      if (q > cao - 2) m = 4.4;
      t.px(round(cx + p), round(y - q), chon(DA, m - max(0, 0.16 - k) * 5));
    }
  }
}
/** Dây leo rủ từ (x, y) dài `d`, chỉ mọc trên đá. */
export const dayLeo = (t, x, y, d) => {
  for (let k = 0; k < d; k++) {
    const [p, q] = [x + round(sin(k * 0.5)), y + k];
    if (!t.dac(p, q)) continue;
    t.px(p, q, LA[k % 3 ? 2 : 3]);
    if (k % 3 === 0) t.px(p + (k % 2 ? 1 : -1), q, LA[4]);
  }
};
/** Đá lở quanh chân. */
export const daLo = (t, ds, y) => {
  for (const [x, r] of ds) t.khoi([[x - r * 0.3, y + 0.6 - r, r, x + r * 0.3, y + 0.6 - r, r * 0.9]], da, { day: 3 }); // prettier-ignore
};
/** Ụ cát / đất vùi chân từ `x0` tới `x1`: lưng nhấp nhô, hai đầu thoai thoải, cao nhất `cao` điểm trên mặt `y`. */
export const vui = (t, x0, x1, y, cao, R, hat) => {
  for (let p = x0; p <= x1; p++) {
    const mep = min(1, (p - x0) / 9, (x1 - p) / 9) ** 0.7;
    const h =
      mep * cao * (0.62 + 0.38 * sin(p * 0.17 + hat) * cos(p * 0.071 + hat * 2)) +
      bam(p >> 1, hat, 81);
    const d = mep * 1.8 + (bam(p >> 2, hat, 82) < 0.5 ? 0.6 : 0);
    for (let q = round(y - h); q <= y + d; q++) {
      const v = q - (y - h);
      t.px(p, q, chon(R, v < 1.2 ? 2.4 : v < 3 ? 1.6 - bam(p >> 1, q, 83) * 0.7 : 0.7 + bam(p >> 1, q >> 1, 84) * 0.7)); // prettier-ignore
    }
  }
};
