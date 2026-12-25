// Bạch Sát Hổ Vương (T-28), 88x80: TRÙM Liệt Hổ Hoang. Hổ trắng vằn đen rình thấp, u vai nhô cao hơn đầu, giọt máu đỏ giữa trán, mắt xanh băng, đuôi dài uốn chữ S.
// Trong máu có một giọt Bạch Hổ huyết: chỗ nó đặt chân cỏ mọc lên sắc như lưỡi dao, sát khí bạc lướt quanh mình.
// Đánh: thu mình rồi vồ, hai vuốt bạc xé chéo chữ X, hàng cỏ dao đâm lên trước mặt. Động tác riêng: BẠCH HỔ LIỆT SÁT, giọt máu bừng đỏ, quạt lưỡi cỏ khổng lồ dựng sau lưng.
import { bam, tong } from "../so-sanh-opus-56/net.mjs";
import { lop } from "./bon-chan.mjs";
import { gai, giuKhung, veThu } from "./trum-thu.mjs";

const W = 88;
const DAT = 71;
const PI = Math.PI;
const TRANG = [0x58627c, 0x8c98b0, 0xb8c4d6, 0xdce5ef, 0xf3f7fb, 0xffffff];
const DEN = [0x10121c, 0x1c2030, 0x30364a];
const THEP = [0x4c6884, 0x8cb0c8, 0xd4ecf8, 0xffffff]; // cỏ lưỡi dao
const MAU = [0x7c0818, 0xe01c30, 0xff8c88];
const XANH = [0x1c6cb0, 0x58d4ff, 0xe8fcff];

/** Một lưỡi cỏ dao mọc từ đất: chân `x`, cao `l`, ngả `ng` (dương = sang phải), nửa rộng `r`. */
function luoiCo(v, x, l, ng, r = 1.5) {
  if (l < 2 || x < 4 || x > W - 5) return;
  gai(v, DAT, [x, DAT + 0.6], -PI / 2 + ng, l, r, THEP);
}

/** Cỏ dao quanh chân. Đi, chạy: cỏ lùi theo mặt đất đúng một chu kì `2 * buoc` nên khép kín; cao thấp chỉ theo chỗ đứng. */
function thamCo(v, x, k, id, truoc) {
  const di = id === "di" || id === "chay";
  const buoc = 11;
  const cao =
    id === "chet"
      ? [1, 0.9, 0.75, 0.55, 0.4, 0.3][k]
      : id === "rieng"
        ? [1, 0.7, 1.3, 1.5, 1.5, 1.1][k]
        : 1;
  for (let i = truoc ? 1 : 0; i < 10; i += 2) {
    const a = i * buoc - (di ? x.pha * buoc * 2 : 0);
    const cho = ((a % (10 * buoc)) + 10 * buoc) % (10 * buoc);
    if (cho > W - 5) continue;
    // mọc bật lên ở hai chân trước, thấp dần về sau
    const q = di
      ? Math.max(0, 1 - Math.abs(cho - 46) / 46) ** 0.7
      : 0.72 + 0.34 * Math.sin(cho * 0.9);
    const gio = di ? -0.12 : 0.07 * Math.sin((x.pha + cho * 0.02) * 2 * PI);
    const l = (truoc ? 8.5 : 15) * q * cao;
    luoiCo(v, cho, l * 0.7, gio - 0.3, 1.5);
    luoiCo(v, cho + 2.6, l * 1.2, gio + 0.04, 1.9);
    luoiCo(v, cho + 5, l * 0.62, gio + 0.42, 1.4);
  }
}

/** Vệt vằn đen vắt ngang một đốt chi / đuôi: tại `t` trên đoạn A-B, nửa rộng `r`, dừng ở `den` (theo `r`; 1 = vắt hết bề ngang). Chỉ tô lên chỗ đã có hình. */
function vanChi(v, A, B, t, r, day = 0.7, den = 1) {
  const [dx, dy] = [B[0] - A[0], B[1] - A[1]];
  const l = Math.hypot(dx, dy) || 1;
  const [ux, uy] = [dx / l, dy / l];
  const o = [A[0] + dx * t, A[1] + dy * t];
  for (let e = -r; e <= r * den; e += 0.4) {
    const n = day * (1 - ((e + r) / (2 * r)) * 0.75);
    const cong = 1.5 * (1 - (e / r) ** 2);
    for (let j = -n; j <= n; j += 0.4) {
      const [a, b] = [o[0] - uy * e + ux * (j + cong), o[1] + ux * e + uy * (j + cong)];
      if (v.dac(Math.round(a), Math.round(b))) v.px(a, b, DEN[e < -r * 0.3 ? 1 : 0]);
    }
  }
}

/** Vệt vuốt bạc lưỡi liềm từ `A` tới `B`, phình giữa, cong `cong`; `tan` = đang tan. */
function vetVuot(v, A, B, cong, day, tan) {
  const [dx, dy] = [B[0] - A[0], B[1] - A[1]];
  const l = Math.hypot(dx, dy);
  for (let j = 0; j <= l * 2; j++) {
    const f = j / (l * 2);
    if (tan && bam(j >> 3, Math.round(day * 10 + cong), 611) < 0.4) continue;
    const c = cong * Math.sin(PI * f);
    const n = day * Math.sin(PI * f) ** 0.8 * (tan ? 0.5 : 1);
    for (let e = -n; e <= n; e += 0.5) {
      const a = Math.round(A[0] + dx * f - (dy / l) * (c + e));
      const b = Math.round(A[1] + dy * f + (dx / l) * (c + e));
      if (a < 2 || a > W - 3 || b < 2 || b > DAT) continue;
      v.phu(a, b, Math.abs(e) < n * 0.45 ? THEP[3] : THEP[e > 0 ? 0 : 1], tan ? 0.6 : 0.94);
    }
  }
}

const loai = {
  w: W,
  h: 80,
  R: TRANG,
  B: [0x8a96ae, 0xc4cede, 0xeaf0f6, 0xffffff],
  vuot: [0x8cb0c8, 0xffffff],
  vien: 0x141826,
  mat: [XANH[0], XANH[1], XANH[2]],
  may: DEN[0],
  mui: 0xd86878,
  hong: 0x6c1024,
  luoi: 0xe87080,
  rChan: [6, 7, 3.4],
  than: { hong: 8.6, lung: 8.2, nguc: 11, u: 8.8, uCao: 6.4, co: 9.4, gay: 8.2, bung: 6.8 },
  duoi: { dai: [6, 6, 6, 5.6, 5, 4.4], goc: 0.1, cong: -0.42, r: [3.1, 2.3], le: 4 },
  dau: {
    to: 1.36,
    mom: 5.6,
    momR: 4,
    ha: 3.2,
    mau(m, w, s) {
      // vằn trán ngắn, ba vằn má quét về gáy
      if (m > -6 && m < 0 && w < -3.2 && Math.abs(((m + 12) % 2.8) - 1.4) < 0.5) return DEN[1];
      if (m < -1.6 && w > -2 && Math.abs(((w - m * 0.5 + 20) % 3.2) - 1.6) < 0.55) return DEN[1];
      if (w > 1 && m > 3) return tong([0xa4b0c4, 0xdce4ee, 0xffffff], s * 0.9 + 0.12);
      return undefined;
    },
  },
  bong: 31,
  soDo: {
    co_the: 1.7,
    dat: DAT,
    hong: [31, 45],
    vai: [53, 42.6],
    dui: [13.8, 13],
    tay: [14, 13],
    ban: [6, 4],
    co: [15.6, 0.06],
    chan: [55, 28, 62, 36],
    saiDi: 15,
    saiChay: 23,
    nhac: 5.4,
    dauSan: 60.8,
    haToiDa: 15.6,
    // rình: hít vào vai nhô lưng căng, thở ra hạ thấp đầu, đuôi quất qua lại
    tho: (k) => ({
      tho: [0, 0.6, 1.4, 0.7][k],
      y: [1.4, 0.2, -1.2, 0.2][k],
      gu: [0, 0.5, 1.2, 0.5][k],
      co_: [-0.1, 0.02, 0.08, -0.02][k],
      dau: [0.05, 0, -0.04, 0][k],
      duoi: [0, 0.3, 0.04, -0.26][k],
      duoiCong: [0.3, 0.9, -0.1, -0.8][k],
    }),
    danh: (k, chan) =>
      [
        { x: -2, y: 4, co: -1, co_: -0.1, dau: 0.06, ham: 0.3, chan: chan([0, 0, 0, 0]) },
        {
          x: -5,
          y: 9,
          nghieng: -0.1,
          co: -2,
          gu: 1.6,
          co_: -0.02,
          dau: 0.14,
          ham: 0.5,
          duoi: 0.4,
          chan: chan([1, 1, 1, 1]),
        },
        {
          x: -1,
          y: -3,
          nghieng: 0.3,
          co: 1.6,
          co_: 0,
          ham: 1.4,
          vuot: 2,
          duoi: -0.3,
          chan: chan([11, -5, 7, -4], [22, 0, 27, 0], [-0.7, 0.3, -0.7, 0.3]),
        },
        {
          x: -7,
          y: 6,
          nghieng: -0.14,
          co: 1.6,
          co_: 0.02,
          dau: 0.02,
          ham: 1.5,
          vuot: 2,
          duoi: 0.4,
          chem: 1,
          chan: chan([9, -6, 5, -5]),
        },
        {
          x: -6,
          y: 6,
          nghieng: -0.12,
          co: 1.2,
          co_: 0,
          ham: 0.8,
          vuot: 1,
          duoi: 0.3,
          chem: 2,
          chan: chan([8, -5, 4, -4]),
        },
        { x: 0, y: 2.4, co_: 0, ham: 0.3, chan: chan([3, -1.6, 1.6, -1]) },
      ][k],
    rieng: (k, chan) => ({
      x: [0, -2, -3, -3, -3, -1][k],
      y: [1, 6, 1, 0, 0, 0.6][k],
      nghieng: [0, -0.08, 0.12, 0.14, 0.14, 0.04][k],
      co_: [0, -0.24, 0.36, 0.44, 0.42, 0.12][k],
      dau: [0, -0.1, 0.12, 0.16, 0.12, 0][k],
      mat: k === 1 ? 0 : 1,
      ham: [0.2, 0, 1.1, 1.6, 1.5, 0.5][k],
      tho: [0.2, 1, 1.2, 0.5, 0.3, 0][k],
      duoi: [0, 0.5, 0.1, -0.2, -0.1, 0][k],
      vuot: k > 1 ? 1 : 0,
      chan: chan(k > 1 && k < 5 ? [3, -3, 2, -2] : [0, 0, 0, 0]),
    }),
  },
  mauThan(u, w, s, x) {
    // vằn: nêm đen từ sống lưng xuống, xen vằn dài và vằn ngắn, lượn nhẹ
    const q = u + 1.5 * Math.sin(w * 0.42 + 0.6) + 60;
    const i = Math.floor(q / 6.2);
    const d = Math.abs(q - i * 6.2 - 3.1);
    const f = (w + 11) / (i % 2 ? 19 : 14);
    if (x.p.nam !== 1 && u > 28) return undefined; // cổ, bờm má để trắng
    if (f < 1 && d < 1.75 * (1 - f * 0.75)) return DEN[s > 0.62 ? 2 : s > 0.3 ? 1 : 0];
    return undefined;
  },
  nen(v, x, k, id) {
    if (id === "tho" || id === "di") x.p.ham = Math.max(x.p.ham, 0.42);
    if (id === "chay") x.p.ham = Math.max(x.p.ham, 0.7);
    if (id === "rieng" && k > 1) {
      // quạt lưỡi cỏ khổng lồ dựng sau lưng, khung 3-4 cao nhất
      const cao = [0, 0, 0.5, 1, 1, 0.42][k];
      for (const i of [0, 8, 1, 7, 2, 6, 3, 5, 4]) {
        const e = (i - 4) / 4;
        const l = (66 - Math.abs(e) * 18 - (i % 2) * 9) * cao;
        luoiCo(v, 41 + e * 27, l, e * 0.46, 5.4 - Math.abs(e) * 1.4);
      }
    }
    thamCo(v, x, k, id, false);
  },
  truocThan(v, x) {
    // khoang đuôi đen, chót đen
    const P = x.dotDuoi;
    for (let i = 0; i < P.length - 2; i++) vanChi(v, P[i], P[i + 1], 0.6, 3.8, 0.9);
    const [c, d] = [P.at(-2), P.at(-1)];
    lop(v, (t) =>
      t.khoi([[...c, 2.3, ...d, 2.5]], (a, b, s) => DEN[s > 0.7 ? 2 : s > 0.35 ? 1 : 0], {
        dinh: 0.4,
        day: 2,
      }),
    );
  },
  sauDau(v, x) {
    for (const i of [1, 0]) {
      const c = x.chan[i];
      const r = i ? 6.4 : 5.6;
      // vằn chân thưa, chỉ là nêm từ một mép vào nửa chân: ống chân và bàn chân để trắng cho đọc được từng chân khi chạy
      vanChi(v, c.goc, c.gap, 0.3, r, 0.8, 0.1);
      vanChi(v, c.goc, c.gap, 0.74, r * 0.92, 0.7, 0);
      vanChi(v, c.gap, c.co, 0.34, r * 0.72, 0.6, 0);
    }
    const g = -x.gocDau;
    const { D } = x;
    lop(v, (t) =>
      t.khoi([[...D(1.6, -6.4), 2.6]], (a, b, s) => (s > 0.5 ? DEN[2] : DEN[0]), {
        dinh: 0.4,
        day: 2,
      }),
    );
    // vành lông má xù, chót đen xen trắng
    for (let i = 0; i < 6; i++)
      gai(v, DAT, D(-4.2 + i * 0.7, -2 + i * 1.3), g + PI - 0.1 - i * 0.24, 7.6 - i * 0.5, 2.8, [
        TRANG[1],
        TRANG[3],
        TRANG[4],
        TRANG[3],
      ]);
  },
  trenDau(v, x) {
    // tai gần tròn: vành đen, lòng hồng
    const o = x.D(-3, -6.2);
    lop(v, (t) =>
      t.khoi([[...o, 3.4]], (a, b, s) => DEN[s > 0.55 ? 2 : 0], { dinh: 0.4, day: 2.4 }),
    );
    lop(v, (t) => t.khoi([[o[0] + 0.7, o[1] + 0.7, 1.7]], () => 0xe8a4ac, { dinh: 0.4, day: 1 }), {
      dam: 0,
    });
  },
  sau(v, x, k, id) {
    const { p, D } = x;
    const giu = giuKhung(v, DAT);
    if (p.ham > 0.2 && !p.nam) {
      const { H } = x;
      v.da([D(1.6, 3.4), D(8.6, 3.6), H(7, 3.6), H(2, 4)], 0x4a0818);
      v.da([D(2.6, 4.6), H(6, 3.4), H(2.6, 3.8)], loai.luoi);
      for (const [a, l] of [
        [7.4, 4.4],
        [4.4, 2.8],
      ])
        v.da([D(a - 1, 3.2), D(a + 1, 3.2), D(a + 0.1, 3.2 + l)], 0xffffff);
      v.da([H(5, 4.4), H(6.6, 4.4), H(6, 1.8)], 0xe4eaf0);
    }
    // giọt máu Bạch Hổ giữa trán: nhọn trên, tròn dưới; động tác riêng thì toả sáng
    const sang = id === "rieng" ? [0.2, 0.6, 1, 1, 1, 0.5][k] : id === "danh" && k > 1 ? 0.5 : 0;
    const q = D(2, -5);
    if (sang > 0)
      for (let a = -7; a <= 7; a++)
        for (let b = -7; b <= 7; b++) {
          const r = Math.hypot(a, b) / (3 + 4 * sang);
          if (r < 1 && q[1] + b > 2) v.phu(q[0] + a, q[1] + b, MAU[1], (1 - r) * 0.7 * sang);
        }
    v.da([D(1.4, -7.6), D(3.7, -4.9), D(3.3, -3.3), D(1.6, -3.4), D(0.5, -4.8)], MAU[0]);
    v.da([D(1.6, -6.6), D(3, -4.8), D(2.6, -3.8), D(1.6, -4), D(1.2, -5)], MAU[1]);
    v.px(...D(1.8, -5).map(Math.floor), MAU[2]);
    // mắt: khe xếch gọn dưới mày đen, mí dưới đen
    v.da([D(0.4, -2.6), D(6, -1), D(5.4, 2.2), D(0.4, 2)], TRANG[4]);
    v.da([D(-0.6, -3.6), D(5.6, -1.2), D(5.4, 0), D(-0.4, -2.2)], DEN[0]);
    if (p.mat) {
      v.da([D(1.2, -1.9), D(4.8, -0.3), D(4.4, 0.9), D(1.8, 0.1)], XANH[1]);
      v.px(...D(3.6, -0.1).map(Math.floor), XANH[2]);
      v.net([D(1.2, 0.2), D(4.2, 1.4)], DEN[1]);
    } else v.net([D(1.2, -0.4), D(4.2, 0.8)], DEN[1]);
    // mắt kéo vệt sáng khi lao
    if (p.mat && (id === "chay" || (id === "danh" && k > 1 && k < 4)))
      for (let i = 0; i < 9; i++) {
        const [a, b] = D(0.4 - i, -1.4 - i * 0.3);
        v.phu(a, b, XANH[1], 0.8 * (1 - i / 9));
      }
    // sát khí bạc: vệt mảnh lướt ngang phía sau
    if (!(id === "chet" && k > 2))
      for (let i = 0; i < 6; i++) {
        const f = (x.pha + bam(i, 612)) % 1;
        const l = 7 + bam(i, 613) * 6;
        const a0 = 74 - f * 66;
        const b0 = 8 + i * 8 + bam(i, 614) * 5;
        for (let j = 0; j < l; j++) {
          const [a, b] = [Math.round(a0 + j), Math.round(b0 - j * 0.24)];
          if (a < 3 || a > W - 4 || b < 3 || v.dac(a, b)) continue;
          v.phu(a, b, THEP[3], 0.85 * Math.sin((PI * (j + 0.5)) / l) * Math.sin(PI * f));
        }
      }
    if (p.chem) {
      // hai vuốt xé chéo chữ X + hàng cỏ dao đâm lên trước mặt
      const tan = p.chem === 2;
      for (const e of [-9, 0, 9]) vetVuot(v, [84, 17 + e], [77, 60 + e * 0.4], 2, 2.6, tan);
      vetVuot(v, [64, 20], [84, 56], -7, 2.2, tan);
      for (let i = 0; i < 6; i++)
        luoiCo(v, 66 + i * 3.4, (tan ? 9 : 16) + bam(i, 615) * 7, 0.1 + i * 0.05, 1.8);
    }
    if (id === "rieng" && (k === 3 || k === 4)) {
      // tiếng gầm: ba cung bạc trước miệng
      const c = D(9, 4);
      for (let i = 0; i < 3; i++) {
        const r = 5 + i * 4 + (k - 3) * 2;
        for (let j = -14; j <= 14; j++) {
          const h = -x.gocDau + j * 0.055;
          const [a, b] = giu([c[0] + Math.cos(h) * r, c[1] + Math.sin(h) * r]);
          if (a < W - 3 && b > 2) v.phu(a, b, THEP[i ? 2 : 3], 0.9 - i * 0.2);
        }
      }
    }
    thamCo(v, x, k, id, true);
  },
};

export const BACH_SAT_HO_VUONG = {
  ma: "T-28",
  w: W,
  h: 80,
  rieng: "Bạch Hổ Liệt Sát",
  chu_thich:
    "Bạch Sát Hổ Vương 88x80, 39 khung: hổ trắng vằn đen rình thấp, giọt máu đỏ giữa trán, mắt xanh, cỏ lưỡi dao mọc dưới chân; vồ xé vuốt bạc, quạt lưỡi cỏ dựng sau lưng, chết thì cỏ rụi",
  ngay: "2026-12-25",
  soDo: loai.soDo,
  ve: (id, k) => veThu(loai, id, k),
};
