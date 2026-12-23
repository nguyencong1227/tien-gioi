// NEN-05: thẻ bản đồ ÂM SƯƠNG TRẠCH tự làm, 270x180, dựng bằng bộ khung `khung.mjs` (#2379, lô 2).
// Cảnh: đầm lầy tông lục rêu (màu `am_suong` #7c9a76) chìm trong sương nhiều lớp; mặt nước tù tối phản chiếu; cây chết trơ cành
// (đen rêu, vài sợi rêu rủ) đứng xa gần; lau sậy và gò rêu ven nước; vài đốm lửa ma lục nhạt. Không chữ, không người.
import { mix, Nen, rng } from "./khung.mjs";

export const W = 270;
export const H = 180;
const HAT = 2026122105;

const P = {
  troi0: 0x3a4a40,
  troi1: 0x7c9a76,
  troi2: 0xa8b89c,
  suong: 0xc8d4bc,
  cay: 0x1a2220,
  cayXa: 0x4a5a50,
  reu: 0x5a7a4a,
  reuSang: 0x8aa868,
  nuoc: 0x2a3a34,
  lau: 0x3a4a2a,
  lauSang: 0x8a9a5a,
  lua: 0xb8f0a0,
};

/** Cây chết trơ cành: thân nghiêng thắt nút, các cành cong gãy vươn lên, sợi rêu rủ ở vài nhánh. */
export function cayChet(n, seed, x, y, cao, mau, reu) {
  const r = rng(seed);
  const nhanh = (x0, y0, goc, dai, day, tang) => {
    let cx = x0;
    let cy = y0;
    let g = goc;
    for (let i = 0; i < dai; i++) {
      g += (r() - 0.5) * 0.25;
      cx += Math.cos(g);
      cy += Math.sin(g);
      const d = Math.max(1, Math.round(day * (1 - i / dai)));
      for (let k = 0; k < d; k++) n.set(cx + k, cy, mau);
      if (tang > 0 && i > dai * 0.4 && r() < 0.12)
        nhanh(cx, cy, g + (r() < 0.5 ? -0.8 : 0.8), dai * 0.45, Math.max(1, d - 1), tang - 1);
      if (reu && tang < 2 && r() < 0.06)
        for (let k = 1; k < 3 + r() * 6; k++) n.set(cx, cy + k, reu);
    }
    return [cx, cy];
  };
  const [tx, ty] = nhanh(x, y, -Math.PI / 2 + (r() - 0.5) * 0.3, cao, Math.max(2, cao / 8), 0);
  for (let i = 0; i < 5; i++)
    nhanh(tx, ty + i * 4, -Math.PI / 2 + (i - 2) * 0.55, cao * 0.45, Math.max(1, cao / 16), 2);
}

/** Bụi lau sậy: các cọng thẳng hơi nghiêng, bông sẫm ở đầu, mép sáng. */
function lau(n, seed, x0, x1, yFn, so) {
  const r = rng(seed);
  for (let i = 0; i < so; i++) {
    const x = x0 + r() * (x1 - x0);
    const y = yFn(x);
    const cao = 6 + r() * 12;
    const ng = (r() - 0.4) * 0.3;
    for (let k = 0; k < cao; k++)
      n.set(x + k * ng, y - k, k > cao - 3 ? P.lau : r() < 0.3 ? P.lauSang : P.lau);
    n.set(x + cao * ng, y - cao - 1, 0x5a4a2a);
    n.set(x + cao * ng, y - cao - 2, 0x5a4a2a);
  }
}

export function theAmSuong() {
  const n = new Nen(W, H);
  const MAT_NUOC = 118;
  n.troi([
    [0, P.troi0],
    [0.45, P.troi1],
    [0.66, P.troi2],
    [1, P.troi2],
  ]);
  // rặng cây xa mờ trong sương (nền), cây chết xa
  n.nui(HAT + 1, { y: 112, cao: 16, buoc: 10, mau: mix(P.cayXa, P.troi2, 0.35), nhon: 1.2 });
  for (const [x, c] of [
    [40, 26],
    [150, 30],
    [214, 22],
  ])
    cayChet(n, HAT + x, x, 114, c, mix(P.cayXa, P.troi2, 0.25), null);
  n.suong(HAT + 2, { y: 102, day: 12, mau: P.suong, dac: 0.6 });
  // gò rêu bờ xa
  for (let x = 0; x < W; x++) {
    const top = Math.round(MAT_NUOC - 3 + Math.sin(x * 0.09) * 2);
    for (let y = top; y < MAT_NUOC; y++) n.set(x, y, y === top ? P.reuSang : P.reu);
  }
  n.nuoc(HAT + 3, { y0: MAT_NUOC, mau: P.nuoc, tron: 0.5, gon: P.suong, soGon: 24 });
  // gò rêu nổi giữa đầm + cây chết gần (đen) đóng khung
  const go = (x, y, rx) => {
    for (let yy = -3; yy <= 1; yy++)
      for (let xx = -rx; xx <= rx; xx++)
        if ((xx * xx) / (rx * rx) + (yy * yy) / 9 <= 1)
          n.set(x + xx, y + yy, yy < -1 ? P.reuSang : P.reu);
  };
  go(96, 140, 16);
  go(196, 152, 22);
  cayChet(n, HAT + 4, 98, 140, 40, P.cay, P.reu);
  cayChet(n, HAT + 5, 22, 178, 70, P.cay, P.reu);
  cayChet(n, HAT + 6, 246, 180, 60, P.cay, P.reu);
  lau(n, HAT + 7, 0, 60, () => 178, 22);
  lau(n, HAT + 8, 176, 222, () => 151, 14);
  lau(n, HAT + 9, 220, 270, () => 179, 18);
  // sương sát mặt nước + sương gần
  n.suong(HAT + 10, { y: 124, day: 6, mau: P.suong, dac: 0.5 });
  n.suong(HAT + 11, { y: 164, day: 8, mau: P.suong, dac: 0.32 });
  // lửa ma lục nhạt
  n.dom(HAT + 12, { n: 9, vung: [60, 110, 230, 160], mau: P.lua, loi: 0xf0fff0, a: 0.45 });
  n.gonMau(12);
  return n.s;
}
