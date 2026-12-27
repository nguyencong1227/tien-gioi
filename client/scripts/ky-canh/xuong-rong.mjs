// Bộ xương rồng phương Đông nổi trên mặt nước (kỳ cảnh Triều Khư, #2964): sọ dài có sừng nhánh, bờm gai, râu, răng nanh; thân uốn thành ba vòm, sườn cắm xuống nước.
import { Tranh, bam, tron } from "../canh-quan/net.mjs";
import { vien } from "./net-chung.mjs";

const XUONG = [0x3e3a3c, 0x6d6457, 0x9c8f78, 0xc6b997, 0xe6dcbc, 0xfbf6e2];
const REU = [0x2c4a40, 0x4a7360, 0x74a183];
const MAT = [0x1f7f8c, 0x59d6d2, 0xd8fff6];
const MUC = 0x17191f;

const mauXuong = (s) => XUONG[Math.max(0, Math.min(5, Math.floor(s * 6)))];
/** Xương ống: khối mềm thuôn từ (x0, y0) tới (x1, y1). */
const ong = (t, x0, y0, r0, x1, y1, r1, toi = 0) =>
  t.khoi([[x0, y0, r0, x1, y1, r1]], (x, y, s) => mauXuong(s - toi));
/** Đường cong Bezier bậc hai, chia đoạn. */
function cong(P0, P1, P2, n) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const s = i / n;
    const a = (1 - s) ** 2;
    const b = 2 * s * (1 - s);
    const c = s * s;
    return [a * P0[0] + b * P1[0] + c * P2[0], a * P0[1] + b * P1[1] + c * P2[1]];
  });
}
/** Vẽ sừng / râu / gai thuôn dần theo một đường. */
function thuon(t, pts, r0, r1, toi = 0) {
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = r0 + ((r1 - r0) * i) / (pts.length - 1);
    const b = r0 + ((r1 - r0) * (i + 1)) / (pts.length - 1);
    ong(t, pts[i][0], pts[i][1], a, pts[i + 1][0], pts[i + 1][1], b, toi);
  }
}

/** Sọ rồng nhìn nghiêng, mõm quay phải; (x, y) là khớp cổ. `sang` 0..1: lửa trong hốc mắt. */
export function soRong(t, x, y, sang) {
  const p = (a, b) => [x + a, y + b];
  // sừng phía xa (tối hơn)
  thuon(t, cong(p(14, -20), p(2, -40), p(-22, -44), 9), 3, 0.8, 0.28);
  thuon(t, cong(p(0, -36), p(-4, -46), p(-2, -54), 5), 1.8, 0.7, 0.28);
  // bờm gai sau gáy
  for (const [a, b, c, d] of [
    [2, -16, -20, -26],
    [-2, -9, -26, -13],
    [-3, -1, -26, 2],
    [0, 7, -19, 15],
  ])
    thuon(t, cong(p(a, b), p((a + c) / 2, (b + d) / 2 - 4), p(c, d), 6), 3, 0.7, 0.1);
  // hàm dưới: há, có góc hàm, cằm vểnh
  t.da(
    [
      p(6, 6),
      p(16, 13),
      p(34, 19),
      p(54, 21),
      p(70, 17),
      p(74, 19),
      p(71, 25),
      p(56, 29),
      p(32, 28),
      p(12, 21),
      p(3, 13),
    ],
    (a, b) => {
      const v = (b - y - 8) / 22;
      return mauXuong(0.86 - v * 0.62 + (bam(a >> 1, b >> 1, 3) - 0.5) * 0.12);
    },
  );
  // hốc trong hàm
  t.da(
    [p(14, 5), p(30, 9), p(52, 12), p(66, 12), p(68, 16), p(52, 20), p(34, 18), p(17, 12)],
    0x2a262b,
  );
  // sọ trên: trán gồ, gờ mày, sống mũi dài, mũi hếch
  t.khoi(
    [
      [14, -10, 13],
      [26, -11, 11],
      [40, -4, 9, 60, 1, 7.5],
      [66, -2, 6.5],
      [12, 2, 8, 24, 3, 6],
    ].map((q) => {
      const [a, b, r, c, d, r2] = q;
      return c === undefined ? [x + a, y + b, r] : [x + a, y + b, r, x + c, y + d, r2];
    }),
    (a, b, s) => mauXuong(s * 0.92 + 0.1 + (bam(a >> 1, b >> 1, 9) - 0.5) * 0.08),
    { dinh: 2.2, day: 8 },
  );
  // gờ mày sắc hất ra sau
  t.da([p(18, -18), p(34, -15), p(44, -9), p(36, -9), p(24, -12), p(10, -22), p(4, -29)], (a, b) =>
    mauXuong(b < y - 14 ? 0.98 : 0.8),
  );
  // hốc mắt + lửa
  t.da([p(24, -10), p(33, -9), p(37, -5), p(33, -1), p(26, -2), p(22, -6)], 0x1c1a22);
  t.khoi([[x + 30, y - 5, 2.6]], (a, b, s) =>
    s > 0.62 ? MAT[2] : tron(MAT[0], MAT[1], 0.4 + 0.6 * sang),
  );
  t.px(x + 27, y - 7, MAT[1]);
  // hốc thái dương, lỗ mũi, vết nứt
  t.da([p(8, -6), p(15, -7), p(18, -2), p(13, 2), p(7, 0)], 0x2a262b);
  t.da([p(64, -5), p(69, -4), p(68, -1), p(63, -2)], 0x2a262b);
  t.net([p(40, -11), p(44, -6), p(43, -3), p(48, 0)], XUONG[1]);
  // hàng răng: nanh lớn phía trước, răng nhỏ dần về sau
  for (const [a, h, w] of [
    [69, 12, 3.4],
    [62, 7, 2.6],
    [56, 9, 2.8],
    [50, 6, 2.4],
    [45, 7, 2.4],
    [39, 5, 2.2],
    [34, 5, 2],
  ]) {
    const b = 5 + (a < 50 ? 2 : a > 66 ? -1 : 1);
    t.da([p(a - w, b - 1), p(a + w, b - 1), p(a - 0.5, b + h)], (c) =>
      c < x + a ? XUONG[5] : XUONG[3],
    );
  }
  for (const [a, h, w] of [
    [66, 9, 2.8],
    [59, 6, 2.2],
    [53, 5, 2],
    [47, 6, 2],
    [41, 4, 1.8],
    [35, 4, 1.8],
  ])
    t.da([p(a - w, 21 - (66 - a) * 0.02), p(a + w, 21), p(a + 0.5, 20 - h)], (c) =>
      c < x + a ? XUONG[5] : XUONG[3],
    );
  // râu xương dài cong từ mép mũi
  thuon(t, cong(p(66, 2), p(88, 0), p(86, 22), 12), 1.7, 0.6);
  thuon(t, cong(p(58, 27), p(52, 38), p(62, 44), 8), 1.6, 0.6, 0.1);
  thuon(t, cong(p(46, 28), p(38, 38), p(44, 46), 8), 1.6, 0.6, 0.1);
  // sừng phía gần: hai nhánh
  thuon(t, cong(p(20, -19), p(8, -42), p(-18, -52), 10), 4, 1);
  thuon(t, cong(p(6, -38), p(6, -50), p(14, -58), 6), 2.4, 0.8);
  thuon(t, cong(p(-6, -47), p(-10, -57), p(-6, -64), 5), 1.9, 0.7);
  // rêu bám
  for (let i = 0; i < 90; i++) {
    const a = Math.floor(x - 4 + bam(i, 1) * 74);
    const b = Math.floor(y - 24 + bam(i, 2) * 50);
    if (t.dac(a, b) && !t.dac(a, b - 3) && bam(i, 4) > 0.35)
      for (let k = 0; k < 2 + bam(i, 3) * 3; k++)
        if (t.dac(a + k, b)) t.px(a + k, b, REU[1 + (k & 1)]);
  }
}

/** Một vòm thân nhô khỏi nước: xương sống liền mạch có gai, lồng sườn cong thuôn nhọn ôm vào lòng vòm (bên xa tối, bên gần sáng). */
function vom(t, x0, x1, dinh, nuoc, r, seed) {
  const cx = (x0 + x1) / 2;
  const a = (x1 - x0) / 2;
  const b = nuoc - dinh;
  // rải đốt đều theo độ dài cung
  const P = [];
  let di = r * 2;
  for (let k = 0; k <= 400; k++) {
    const g = (Math.PI * k) / 400;
    const x = cx - Math.cos(g) * a;
    const y = nuoc + 3 - Math.sin(g) * (b + 3);
    const q = P.at(-1);
    if (q) di = Math.hypot(x - q[0], y - q[1]);
    if (di < r * 1.45) continue;
    // pháp tuyến hướng vào lòng vòm
    const tx = Math.sin(g) * a;
    const ty = -Math.cos(g) * (b + 3);
    const l = Math.hypot(tx, ty) || 1;
    P.push([x, y, -ty / l, tx / l, Math.sin(g), tx / l, ty / l]);
  }
  const suon = (i, xa) => {
    const [x, y, nx, ny, cao, tx, ty] = P[i];
    if (cao < 0.3 || bam(i, seed, 3 + xa) > 0.93) return;
    const L = r * (2.8 + 2.7 * cao) * (bam(i, seed, 7 + xa) > 0.88 ? 0.55 : 1);
    const nga = (xa ? 0.2 : 0.62) * L; // sườn ngả về đuôi
    thuon(
      t,
      cong(
        [x, y],
        [x + nx * L * 0.55 + tx * L * (xa ? 0.12 : 0.3), y + ny * L * 0.55 + ty * L * 0.2],
        [x + nx * L - tx * nga, y + ny * L - ty * nga * 0.4],
        9,
      ),
      r * 0.36,
      0.5,
      xa ? 0.36 : 0,
    );
  };
  for (let i = 0; i < P.length; i += 2) suon(i, 1);
  for (let i = 0; i < P.length; i++) {
    const [x, y, nx, ny, , tx, ty] = P[i];
    if (i % 2 === 0)
      thuon(
        t,
        cong(
          [x, y],
          [x - nx * r * 1.6, y - ny * r * 1.6],
          [x - nx * r * 2.5 - tx * r * 1.3, y - ny * r * 2.5 - ty * r * 1.3],
          5,
        ),
        r * 0.55,
        0.5,
        0.06,
      );
  }
  for (const [x, y] of P) t.khoi([[x, y, r]], (c, d, q) => mauXuong(q * 0.95 + 0.02));
  for (let i = 1; i < P.length; i += 2) suon(i, 0);
}

/** Cả bộ xương: đuôi ở trái, ba vòm lớn dần, cổ dựng lên, sọ quay phải nhìn ra đường. */
export function xuongRong(sang) {
  const t = new Tranh(372, 150);
  const nuoc = 136;
  // đuôi: chuỗi đốt nhỏ vểnh khỏi nước
  thuon(t, cong([30, nuoc], [6, nuoc - 6], [8, nuoc - 40], 10), 3.2, 1);
  for (const [a, b] of [
    [10, -28],
    [9, -18],
    [13, -9],
  ])
    thuon(t, cong([a, nuoc + b], [a - 7, nuoc + b - 3], [a - 9, nuoc + b - 10], 4), 1.5, 0.6);
  vom(t, 32, 92, 101, nuoc, 3.4, 5);
  vom(t, 84, 170, 80, nuoc, 4.6, 11);
  vom(t, 160, 262, 64, nuoc, 5.6, 17);
  // cổ: từ mặt nước cong lên gáy
  const co = cong([250, nuoc + 4], [292, nuoc - 4], [283, 72], 16);
  for (let i = 0; i < co.length; i++) {
    const [x, y] = co[i];
    thuon(
      t,
      [
        [x, y],
        [x - 9, y - 5],
        [x - 14, y - 11],
      ],
      3.4,
      0.6,
      0.08,
    );
    if (i > 1 && i < 8)
      thuon(
        t,
        cong([x, y], [x + 14, y + 6], [x + 10, Math.min(nuoc + 2, y + 26)], 6),
        2.2,
        1,
        0.04,
      );
    t.khoi([[x, y, 6.4 - i * 0.12]], (a, b, s) => mauXuong(s * 0.95 + 0.02));
  }
  soRong(t, 284, 68, sang);
  // cắt dưới mặt nước: mép nước ăn vào xương, bọt trắng
  for (let y = 0; y < t.h; y++)
    for (let x = 0; x < t.w; x++) {
      if (!t.dac(x, y)) continue;
      const m = nuoc + Math.sin(x * 0.35) * 1.2;
      if (y > m + 1) t.s.set(x, y, 0, 0);
      else if (y > m - 7) t.px(x, y, tron(t.mau(x, y), REU[0], 0.25 + (0.5 * (y - m + 7)) / 7));
    }
  return vien(t, MUC);
}
