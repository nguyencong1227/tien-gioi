// Xích Mãng (T-01), 64x64, bảy động tác. TRÙM rắn lửa: hai sừng vàng, mang bành có văn mắt, vảy vàng hình thoi dọc sườn; động tác riêng: PHUN ĐỘC.
import { bam, tong, Tranh } from "../so-sanh-opus-56/net.mjs";
import { he, lop } from "./bon-chan.mjs";
import { bongRan, chanGai, hamDuoi, phaCua, toThan, veLuoi, xuongRan } from "./xuong-ran.mjs";

const DO = [0x2c0610, 0x5c0c18, 0x941822, 0xc82c28, 0xec5438, 0xff9468];
const BUNG = [0x8c4420, 0xcc8438, 0xf4c468, 0xffecb0];
const VANG = [0x7c4410, 0xc88420, 0xf8cc40, 0xfff4b0];
const DOC = [0x2c6418, 0x58a820, 0xa4e43c, 0xecffa8];
const VIEN = 0x1c060c;

export const SO_DO = {
  co_the: 1.9,
  dat: 57,
  than: [7, 37],
  song: 15,
  bien: 4.6,
  dau: [40, 18.6],
  caoDau: 6,
  saiDi: 15,
  saiChay: 15,
  truDi: 1,
  truChay: 1,
  phanThan: 0.66,
  cuon: [30, 20, 8, 1.7],
  r: (s) => (s < 0.36 ? 1 + 5.6 * Math.sin((s / 0.36) * Math.PI * 0.5) : 6.6 - (s - 0.36) * 2.4),
  // ngửa cổ nuốt hơi -> họng phồng sáng xanh -> bành mang -> phun -> phun rộ -> khép miệng
  rieng(k) {
    return [
      { dau: [-1.6, -0.6], goc: 0.12, mang: 0.7, doc: 0.2 },
      { dau: [-3.6, -1], goc: 0.36, mang: 1.1, doc: 0.6, cong: 1.3 },
      { dau: [-4.2, -0.6], goc: 0.3, mang: 1.35, doc: 1, cong: 1.45, ham: 0.4 },
      { dau: [1, 1.4], goc: -0.14, mang: 1.3, ham: 1, phun: 0.6, cong: 0.7 },
      { dau: [1.6, 2], goc: -0.2, mang: 1.2, ham: 0.95, phun: 1, cong: 0.7 },
      { dau: [0, 0.8], goc: -0.04, mang: 0.8, ham: 0.3, phun: 0.3 },
    ][k];
  },
};
// Đi: hạ cổ vươn đầu tới trước, uốn sâu hơn; chạy: gần duỗi thẳng, đầu sát đất. Để hai hàng này khác hẳn khung đứng ngẩng cổ
const LUOT = {
  di: { ...SO_DO, dau: [44, 24.6], bien: 6 },
  chay: { ...SO_DO, dau: [43.4, 24], bien: 5.4 },
};
const xuongXich = (id, k) => xuongRan(id, k, LUOT[id] ?? SO_DO);
const MANG = { tho: 0.75, di: 0.55, chay: 0.25, danh: 1.15, trung: 0.5, chet: 0.3 };

export function veXichMang(id, k) {
  const v = new Tranh(64, 64);
  const x = xuongXich(id, k);
  const { p, dau, diem } = x;
  const t0 = phaCua(id, k);
  const D = he(dau, p.goc);
  const T = (q) => q.map(([a, b]) => D(a, b));

  const chu = toThan(
    v,
    x,
    ({ s, dai, bung, ngang, sang }) => {
      if (bung) return tong(BUNG, sang * 0.85 + 0.16 - (Math.round(dai) % 3 === 0 ? 0.26 : 0));
      // khoang lưng: dải sậm viền vàng vắt ngang thân, nhọn dần xuống sườn, cách nhau 14 px, bám thân
      const o = Math.abs((((dai % 14) + 14) % 14) - 7);
      const rong = 3.1 - Math.max(0, ngang + 0.1) * 3.4;
      if (s > 0.08 && s < 0.9 && rong > 0.6) {
        if (o < rong - 1.1) return tong(DO, sang * 0.55 + (o < 0.7 ? 0.1 : 0));
        if (o < rong) return tong(VANG, sang * 0.95 + 0.08);
      }
      // vảy nhỏ so le
      const hang = Math.floor((ngang + 1) * 3.2);
      const e = (((dai + (hang % 2) * 1.5) % 3) + 3) % 3;
      return tong(DO, sang * 0.92 + 0.04 + (e < 1 ? -0.13 : 0));
    },
    { ngua: p.ngua },
  );
  // gai lưng vàng, to dần về gáy
  const tongDai = diem.at(-1).dai;
  if (p.ngua <= 0)
    for (let d = tongDai * 0.16; d < tongDai - 9; d += 4.5) {
      const g = chanGai(v, x, chu, d);
      if (!g) continue;
      const cao = 1.8 + 2.6 * g.s;
      const N = (l, w) => [g.x + g.u[0] * l + g.t[0] * w, g.y + g.u[1] * l + g.t[1] * w];
      v.da([N(0, -1.9), N(cao + 1, -2.2), N(0, 1.7)], VANG[1]);
      v.px(...N(cao * 0.6, -1.2).map(Math.floor), VANG[2]);
    }

  // mang bành sau gáy: hai cánh, văn mắt vàng
  const m = p.ngua > 0 ? 0 : (p.mang ?? MANG[id] + (id === "tho" ? p.phong * 0.25 : 0));
  const G = he([dau[0] - 2.4, dau[1] + 1.2], p.goc * 0.5);
  if (m > 0.2)
    lop(
      v,
      (t) => {
        const w = 5 + 6 * m;
        const h = 11 + 6 * m;
        const vien = [];
        for (let i = 0; i <= 16; i++) {
          const a = (i / 16) * Math.PI * 2;
          const y = -Math.cos(a) * h * 0.5;
          vien.push(G(Math.sin(a) * w * (1 - 0.32 * (y / h + 0.2)) - 1.4, y + h * 0.32));
        }
        const tam = G(-1.4, h * 0.32);
        t.da(vien, (a, b) => {
          const dx = (a + 0.5 - tam[0]) / w;
          const dy = (b + 0.5 - tam[1]) / h;
          const xa = Math.abs(dx);
          if (dx > 0.08 && dx < 0.62)
            return tong(BUNG, 0.95 - dx * 0.5 - dy * 0.5 - (b % 3 ? 0 : 0.28));
          // mép mang viền vàng, trong có nan xoè và một vệt trăng khuyết
          const mep = Math.hypot(dx * 1.05, dy * 1.9);
          if (dx < -0.2 && mep > 0.82) return VANG[dy < 0 ? 2 : 1];
          const kh = Math.hypot(dx + 0.3, dy * 1.7) - 0.3;
          if (Math.abs(kh) < 0.09 && dx < -0.24) return VANG[2];
          const nan = Math.abs(Math.sin(Math.atan2(dy, dx - 0.5) * 9));
          return tong(DO, 0.56 - dy * 0.6 - xa * 0.2 - (nan < 0.35 ? 0.2 : 0));
        });
      },
      { dam: 0.5, toi: VIEN },
    );
  // họng phồng hơi độc
  if (p.doc) {
    const [a, b] = G(1.8, 7);
    for (let y = -6; y <= 6; y++)
      for (let q = -5; q <= 5; q++) {
        const l = Math.hypot(q / 4, y / 5.4);
        if (l < 1 && v.dac(Math.floor(a + q), Math.floor(b + y)))
          v.phu(a + q, b + y, DOC[l < 0.45 ? 3 : 2], (1 - l * 0.6) * p.doc * 0.85);
      }
  }

  lop(
    v,
    (t) => {
      // sừng xa rồi sừng gần: cong ra sau, sáng ở lưng sừng
      const sung = (ox, oy, c) => {
        const g = p.ngua > 0.5 ? 0.4 : 1;
        const q = [
          [ox, oy, 1.9],
          [ox - 4, oy - 2.4 * g, 1.6],
          [ox - 7.4, oy - 5.4 * g, 1.15],
          [ox - 8.6, oy - 9 * g, 0.6],
        ].map(([a, b, r]) => [...D(a, b), r]);
        t.khoi(
          [0, 1, 2].map((i) => [...q[i], ...q[i + 1]]),
          (a, b, s) => tong(VANG, s * 0.95 + c),
          { dinh: 0.35, day: 2 },
        );
      };
      sung(1.6, -4, -0.22);
      sung(-1.8, -3, 0.08);
      const H = hamDuoi(D, -2, 2.2, p.ham * 0.72);
      if (p.ham > 0.25) {
        t.da([D(-2, 1), D(8.6, 1.2), H(8, 2.8), H(-2, 3.6)], 0x5c0c1c);
        t.da([D(-0.4, 2.2), H(5.6, 2.2), H(-0.4, 3.2)], 0xd84c58);
      }
      t.khoi(
        [[...H(-1.6, 3.2), 2.2, ...H(6.4, 3.1), 1.5]],
        (a, b, s) => tong(BUNG, s * 0.8 + 0.1),
        {
          dinh: 0.4,
          day: 2.4,
        },
      );
      // đầu nêm: sọ rộng, gò mày nổi, mõm vát
      t.khoi(
        [
          [...D(-3, -0.4), 5, ...D(0.6, -0.6), 4.7],
          [...D(1, 0), 4, ...D(6.8, 0.6), 2.6],
        ],
        (a, b, s) => tong(DO, s * 0.95 + 0.06),
        { dinh: 0.8, day: 5 },
      );
      // vảy trán vàng + gò mày
      t.da(
        T([
          [-3.4, -3.6],
          [-0.4, -5],
          [1, -3.6],
          [-1.2, -2.4],
        ]),
        VANG[2],
      );
      t.da(
        T([
          [0.2, -3],
          [5.4, -1.8],
          [5, -0.6],
          [0.4, -1.6],
        ]),
        DO[1],
      );
    },
    { dam: 0.5, toi: VIEN },
  );
  v.vien(VIEN, { sang: 0.74, khuat: 0.92 });

  const cham = (a, b, c) => v.px(...D(a, b).map(Math.floor), c);
  if (p.mat) {
    for (const [a, b, c] of [
      [1.6, -0.6, VANG[3]],
      [2.6, -0.4, 0x140408],
      [3.6, -0.2, VANG[2]],
      [2.2, 0.5, VANG[1]],
      [3.2, 0.6, VANG[1]],
    ])
      cham(a, b, c);
  } else for (const a of [1.4, 2.4, 3.4]) cham(a, 0, DO[0]);
  cham(8, -0.2, DO[0]);
  if (p.ham > 0.25) {
    for (const [a, b, c] of [
      [7, 2.8, 0xffffff],
      [7, 3.8, 0xfff4d0],
      [6.6, 4.8, 0xe8d8b0],
      [4.2, 3, 0xffffff],
      [4.2, 4, 0xe8d8b0],
    ])
      cham(a, b, c);
  } else {
    v.net(
      T([
        [-1.4, 2.2],
        [3.6, 2.9],
        [8.6, 2.6],
      ]),
      DO[0],
    );
    cham(6.6, 3.8, 0xffffff);
    if (p.luoi > 0) veLuoi(v, D(10, 2.4), p.luoi > 0.7 ? 6 : 3, SO_DO.dat);
  }

  // luồng độc: từ miệng chúi xuống đất phía trước, toé thành vũng
  if (p.phun) {
    const [a0, b0] = D(8.4, 3.4);
    const S = p.phun;
    const den = [Math.min(60, a0 + 9), SO_DO.dat];
    for (let i = 0; i <= 70; i++) {
      const t = i / 70;
      if (S < 0.5 && t < 0.55) continue; // cuối đòn: luồng đứt, chỉ còn phần rơi
      const a = a0 + (den[0] - a0) * t ** 0.7;
      const b = b0 + (den[1] - b0) * t ** 1.5;
      const r = 0.7 + t * 1.8 * S;
      for (let q = -3; q <= 3; q++) {
        if (Math.abs(q) > r) continue;
        const c = DOC[Math.abs(q) < 0.6 ? 3 : bam(i >> 2, q, k) < 0.4 ? 1 : 2];
        if (a + q < 62) v.phu(a + q, b, c, 0.95);
      }
    }
    for (let a = -10 * S; a <= 6; a++) {
      const X = Math.round(den[0] - 2 + a);
      if (X < 62) for (const y of [0, 1]) v.phu(X, SO_DO.dat + y, DOC[y ? 1 : 2], 0.9);
    }
    for (let i = 0; i < 9 * S; i++)
      v.phu(
        Math.min(61, den[0] - 9 + bam(i, k, 5) * 14),
        SO_DO.dat - 1 - bam(i, k, 6) * 9,
        DOC[i % 2 ? 2 : 3],
        0.9,
      );
  }
  // tàn lửa bốc quanh thân, tắt khi chết
  if (id !== "chet" || k < 2)
    for (let i = 0; i < 6; i++) {
      const t = (t0 + i / 6) % 1;
      v.phu(
        8 + bam(i, 3) * 26 + Math.sin((t + i * 0.3) * Math.PI * 2) * 1.5,
        SO_DO.dat - 16 - t * 20,
        t < 0.5 ? VANG[2] : DO[4],
        0.9 - t * 0.6,
      );
    }
  bongRan(v, x, SO_DO.dat, 7, 3);
  return v.s;
}

export const XICH_MANG = {
  ma: "T-01",
  w: 64,
  h: 64,
  rieng: "Phun độc",
  chu_thich:
    "Xích Mãng 64x64, 39 khung: thở, trườn, lao, phóng cắn, trúng đòn, chết lật bụng, phồng họng phun độc; mang bành văn mắt, hai sừng vàng, vảy thoi vàng",
  ngay: "2026-12-24",
  soDo: SO_DO,
  xuong: xuongXich,
  ve: veXichMang,
};
