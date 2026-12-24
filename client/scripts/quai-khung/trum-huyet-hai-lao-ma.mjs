// Huyết Hải Lão Ma (T-08), 72x64: TRÙM nhỏ, ma tu già ba thân xác. Lão khòm áo bào tím viền máu, râu tóc bạc dài tới gối, trượng huyết châu, ba đầu lâu (ba thân xác) bay vòng quanh, biển máu sôi dưới chân.
// Đánh: rút trượng rồi đâm tới, phóng ảnh đầu lâu máu (Huyết ảnh đoạt mệnh). Động tác riêng: HUYẾT TẾ, cắm trượng lơ lửng, máu dưới đất dựng thành cột xoắn chảy ngược vào huyết châu.
import { bam, tong } from "../so-sanh-opus-56/net.mjs";
import { lop } from "./bon-chan.mjs";
import { phaThu } from "./trum-thu.mjs";
import { haiChan, haiTay, tuTheVien, xuongVien } from "./xuong-vien.mjs";
import { theMoi, veDai, veNguoi } from "./xuong-nguoi.mjs";

const TIM = [0x160824, 0x2a1044, 0x44206c, 0x603094, 0x8048b8, 0xa470dc, 0xd0a8f8];
const TOC = [0x807c98, 0xb0acc0, 0xd8d6e0, 0xf4f4f8, 0xffffff];
const MAU = [0x4c0410, 0x940c1c, 0xd8202c, 0xff6458, 0xffd0b8];
const VANG = [0x7c5014, 0xc48c28, 0xf4cc58];
const GO = [0x22120e, 0x482818, 0x7c4c28];
const DAT = 57;

const SO = {
  rong: 72,
  dat: DAT,
  hong: [32, 41.6],
  than: 1.4,
  dai: 12,
  co: [8.6, -0.3],
  dui: [7, 8],
  tay: [7.6, 7.6],
  chanX: [29.4, 35.6],
  tayV: [
    [10.6, 5.4],
    [7, 10],
  ],
  r: { hong: 5.8, bung: 6, vai: 6.4, so: 6.4, tay: 2.8, chan: 3 },
  saiDi: 8.4,
  saiChay: 14,
  truDi: 0.62,
  truChay: 0.42,
  nhac: 2.6,
  ngua: true,
  dong: {
    // tay gần cầm trượng nên không vung như người thường, chỉ nhấp theo bước
    di: (k, t, p) => ({
      tay: [
        { v: [10.6 + 1.6 * Math.sin(t * 2 * Math.PI), 4.6 + 0.8 * Math.cos(t * 4 * Math.PI)] },
        p.tay[1],
      ],
    }),
    chay: (k, t, p) => ({
      than: -0.26,
      tay: [{ v: [11.4 + 1.2 * Math.sin(t * 2 * Math.PI), 4.4] }, p.tay[1]],
      gay: 0.5,
    }),
    // bảng chết chung, chỉ gác tay lên bụng ở hai khung cuối: ống tay loe để xuôi thì lún đất
    chet: (k) => ({
      ...tuTheVien("chet", k, { ...SO, dong: {} }),
      ...(k > 3 && { tay: haiTay([9, 0], [11, -2]) }),
    }),
    danh: (k) =>
      [
        { x: -1, y: 1, tay: haiTay([8, 4], [7, 6]), gay: -0.1 },
        {
          x: -4,
          y: 2,
          than: 0.2,
          chan: haiChan([-3, 2]),
          tay: haiTay([-3, 5], [10, -2]),
          gay: -0.5,
        },
        {
          x: -4,
          y: 0.4,
          than: 0.24,
          dau: 0.1,
          ham: 0.5,
          chan: haiChan([-3, 3]),
          tay: haiTay([4, -9], [11, -3]),
          gay: -0.2,
          chau: 1,
        },
        {
          x: -1,
          y: 2.6,
          than: -0.3,
          dau: 0.16,
          ham: 1,
          chan: haiChan([-4, 5]),
          tay: haiTay([14, 1], [-7, 4]),
          gay: 1.15,
          chau: 2,
          phong: 1,
        },
        {
          x: -1.4,
          y: 2.4,
          than: -0.26,
          dau: 0.12,
          ham: 0.8,
          chan: haiChan([-4, 5]),
          tay: haiTay([13, 2], [-7, 5]),
          gay: 1,
          chau: 1,
          phong: 2,
        },
        {
          x: -0.6,
          y: 1,
          than: -0.06,
          chan: haiChan([-1.4, 1.6]),
          tay: haiTay([11, 4], [3, 9]),
          gay: 0.3,
        },
      ][k],
    rieng: (k) => {
      const n = [0, 0.4, 1, 1, 0.9, 0.2][k];
      return {
        y: [1.6, 0, -3.4, -4, -3, 0.6][k],
        than: 0.16 * n,
        dau: 0.3 * n,
        ham: [0, 0.3, 0.8, 1, 0.6, 0.1][k],
        mat: k === 1 ? 0 : 1,
        chan: haiChan(
          [-0.6 * n, 0.6 * n],
          n > 0.8 ? [3.6, 2.4].map((a) => a + (k === 3 ? 0.6 : 0)) : [0, 0],
        ),
        tay: haiTay([10 + 2 * n, 4 - 9 * n], [8 - 15 * n, 9 - 17 * n]),
        gay: 0,
        chau: [0, 1, 1, 2, 2, 0][k],
        te: k,
      };
    },
  },
};

/** Đầu lâu nhỏ 7x8 tâm `o`; `sang` = mắt cháy đỏ. */
function dauLau(v, [cx, cy], sang, toi = 0) {
  const X = Math.round(Math.max(5, Math.min(v.w - 6, cx)));
  const Y = Math.round(Math.max(5, Math.min(DAT - 3, cy)));
  const C = [0x6c5c58, 0xb4a48c, 0xe8dcc0, 0xfffcf0];
  const hinh = [" 2333 ", "233332", "233332", "2..3..", "233.32", " 1221 ", " 1.1. "];
  for (let y = -5; y <= 5; y++)
    for (let x = -5; x <= 5; x++) {
      const d = Math.hypot(x, y);
      if (sang && d < 5.4) v.phu(X + x, Y + y, MAU[2], 0.34 * (1 - d / 6));
    }
  hinh.forEach((h, y) =>
    [...h].forEach((c, x) => {
      if (c === " ") return;
      const mat = y === 3 && c === ".";
      const mau =
        c !== "." ? C[Math.max(0, +c - toi)] : mat && sang ? MAU[x % 3 === 1 ? 3 : 2] : 0x180810;
      v.px(X - 3 + x, Y - 3 + y, mau);
    }),
  );
}

/** Ba đầu lâu trên quỹ đạo quanh thân; đi / chạy mỗi chu kì tiến một phần ba vòng nên khép kín; đứng thở chỉ bốn khung nên lượn qua lại một cung nhỏ, không nhảy chỗ. `truoc` = nửa gần người xem. */
function bayLau(v, x, k, id, truoc) {
  const p = x.p;
  if (id === "chet" && k > 2) {
    // chủ gục thì đầu lâu rơi xuống đất, tắt mắt
    if (truoc)
      for (const [a, b] of [
        [8, 2],
        [54, 3],
        [64, 2],
      ])
        dauLau(v, [a, DAT - b - (k === 3 ? 6 : 0)], false, 1);
    return;
  }
  const lap = ["tho", "di", "chay"].includes(id);
  const goc =
    id === "tho"
      ? 0.13 * Math.sin(x.pha * 2 * Math.PI) - 0.35 // lệch để cả ba đầu lâu ló ra khỏi thân
      : lap
        ? (x.pha * 2 * Math.PI) / 3
        : k * (id === "rieng" ? 0.5 : 0.16);
  const rong = 25 + (p.te !== undefined ? [0, 1, 3, 4, 4, 1][k] : 0);
  for (let i = 0; i < 3; i++) {
    const g = goc + 0.5 + (i * 2 * Math.PI) / 3;
    const s = Math.sin(g);
    if (s > 0 !== truoc) continue;
    dauLau(v, [34 + Math.cos(g) * rong, 30 + s * 9 + Math.sin(g * 2 + i) * 2], true, truoc ? 0 : 1);
  }
}

const VE = {
  w: 72,
  h: 64,
  soDo: SO,
  R: TIM,
  D: [0x5c3c38, 0x94685c, 0xc49880, 0xe4c0a0, 0xf8e0c8],
  quan: TIM,
  giay: GO,
  vay: { toi: 0.86, r: [5.6, 4], gau: [MAU[0], MAU[1], MAU[2]] },
  loe: 1.6,
  mat: 0xf01820,
  trong: 0xffd8c0,
  may: 0xf4f4f8,
  rang: 0xfff8e8,
  vien: 0x0c0414,
  sauLung(v, x, k, id) {
    x.pha = phaThu(id, k);
    const tat = id === "chet" ? Math.max(0, 1 - k / 7) : 1;
    // biển máu: mặt sóng sau lưng, ngọn sóng chạy vòng theo pha
    const te = x.p.te !== undefined ? [0.2, 0.5, 1, 1, 0.8, 0.3][k] : 0;
    for (let a = 4; a < v.w - 4; a++) {
      const mep = 1 - ((a - 35.5) / 32) ** 2;
      const s =
        Math.sin((a / 11 - x.pha) * 2 * Math.PI) +
        0.6 * Math.sin((a / 5.5 + x.pha) * 2 * Math.PI + 1);
      const cao = Math.max(1, (4.6 + s * 1.7 + te * 3) * Math.sqrt(Math.max(0, mep)) * tat);
      for (let j = 0; j < cao; j++)
        v.phu(
          a,
          DAT - j,
          MAU[j > cao - 1.4 ? 3 : j > cao - 3 ? 2 : 1],
          j > cao - 1.4 ? 0.95 : 0.85,
        );
    }
    if (te > 0.4)
      // cột máu xoắn dựng lên hai bên rồi chảy vào huyết châu
      for (const [i, a0] of [8, 19, 52, 63].entries())
        for (let j = 0; j < 44 * te; j++) {
          const t = j / 44;
          const a =
            a0 + (36 - a0) * t * t * 0.9 + Math.sin(t * 9 + i * 1.7 - k * 1.3) * 2.6 * (1 - t);
          const r = 2.1 * (1 - t) + 0.5;
          for (let q = -Math.ceil(r); q <= r; q++)
            if (a + q > 2 && a + q < v.w - 3)
              v.phu(a + q, DAT - 2 - j, MAU[Math.abs(q + 0.6) < r * 0.4 ? 3 : 2], 0.95 - t * 0.35);
        }
    bayLau(v, x, k, id, false);
    // cổ áo dựng cao sau gáy
    if (!(id === "chet" && k > 1)) {
      const { T } = x;
      lop(v, (t) =>
        t.da(
          [T(3, 5), T(12, 8.6), T(16, 6), T(13, -1), T(15, -7), T(9.6, -7.4), T(3, -5)].map(
            ([a, b]) => [Math.max(3, a), Math.max(3, b)],
          ),
          (a, b) => tong(MAU, 0.42 + Math.sin(a * 0.9 + b * 0.4) * 0.12),
        ),
      );
    }
    // tóc bạc dài sau lưng
    const nam = id === "chet" && k > 2;
    const lac = Math.sin(x.pha * 2 * Math.PI);
    const bay = id === "chay" ? 0.8 : id === "di" ? 0.25 : te * 0.8;
    const g = [x.dau[0] - 4.4, x.dau[1] + 0.4];
    veDai(
      v,
      g,
      nam ? [3, 3, 3] : [4, 5, 5, 5, 4],
      nam ? 2.6 : 2.1 + bay * 0.5,
      nam ? 2.9 : 1.6 + bay + lac * 0.16,
      [2.9, 0.8],
      TOC,
      DAT,
      0.3,
    );
  },
  trenThan(v, x) {
    const { T } = x;
    // nẹp ngực máu + đai vàng + ngọc
    lop(
      v,
      (t) =>
        t.da([T(9, 1), T(9, 4), T(-2, 5.4), T(-2, 1.6)], (a, b) => (v.dac(a, b) ? MAU[1] : null)),
      { dam: 0.2 },
    );
    for (let w = -7; w <= 7; w += 0.5)
      for (const [u, c] of [
        [-0.6, 2],
        [-1.6, 1],
        [-2.6, 0],
      ]) {
        const [a, b] = T(u, w).map(Math.round);
        if (v.dac(a, b)) v.px(a, b, VANG[c]);
      }
  },
  trenDau(v, x, D, r) {
    const nam = (x.p.goc ?? 0) > 2;
    // trán hói, tóc bạc hai bên thái dương, khăn buộc đen
    lop(
      v,
      (t) =>
        t.khoi(
          [[...D(-r * 0.66, -r * 0.1), r * 0.56, ...D(-r * 0.5, r * 0.6), r * 0.44]],
          (a, b, s) => tong(TOC, s * 0.92),
          {
            dinh: 0.4,
            day: 2.6,
          },
        ),
      { dam: 0.3 },
    );
    v.net([D(-r * 0.9, -r * 0.46), D(-r * 0.1, -r * 0.6), D(r * 0.86, -r * 0.44)], 0x1c0c28);
    v.net([D(-r * 0.86, -r * 0.62), D(-r * 0.1, -r * 0.76), D(r * 0.76, -r * 0.6)], 0x3c2458);
    v.px(...D(r * 0.5, -r * 0.6).map(Math.floor), MAU[3]);
    // râu dài tới gối, lay nhẹ
    const lac = Math.sin(x.pha * 2 * Math.PI + 0.8);
    const goc = nam ? 2.5 : Math.PI / 2;
    const m = D(r * 0.3, r * 0.86 + x.p.ham * 1.6);
    veDai(
      v,
      m,
      nam ? [3, 3, 3, 2] : [4, 4.4, 4.4, 4.4, 3.4],
      goc - 0.1,
      goc + (nam ? 0.4 : 0.1 + lac * 0.16 + (x.p.gay === 0.5 ? 0.6 : 0)),
      [3, 0.6],
      TOC,
      DAT,
      0.35,
    );
    // ria
    v.net([D(r * 0.3, r * 0.42), D(r * 1, r * 0.46)], TOC[3]);
  },
  cam(v, x, k, id) {
    const { p } = x;
    const roi = id === "chet" && k > 1;
    const g = roi ? [0, 0, 1.1, 1.5, 1.57, 1.57][k] : (p.gay ?? 0.08);
    const o = roi ? [40, DAT - [0, 0, 8, 4, 2, 2][k]] : x.chan[0].ban;
    const [ux, uy] = [Math.sin(g), -Math.cos(g)];
    const giu = ([a, b]) => [
      Math.max(3, Math.min(v.w - 5, a)),
      Math.max(3, Math.min(DAT - 0.6, b)),
    ];
    // gốc trượng dừng ở mặt đất
    const duoi = roi ? 20 : Math.min(26, uy < -0.05 ? (DAT - 0.6 - o[1]) / -uy : 26);
    const cao = roi ? 18 : 17;
    const A = giu([o[0] - ux * duoi, o[1] - uy * duoi]);
    const B = giu([o[0] + ux * cao, o[1] + uy * cao]);
    lop(
      v,
      (t) => t.khoi([[...A, 1, ...B, 1.3]], (a, b, s) => tong(GO, s), { dinh: 0.3, day: 1.4 }),
      { dam: 0.3 },
    );
    // bàn tay nắm đè lên cán
    if (!roi)
      lop(v, (t) =>
        t.khoi([[...o, 2.1]], (a, b, s) => tong(VE.D, s * 0.95), { dinh: 0.4, day: 1.8 }),
      );
    // đầu trượng: ba ngạnh vàng ôm huyết châu
    const C = giu([B[0] + ux * 3.4, B[1] + uy * 3.4]);
    C[1] = Math.max(6.4, C[1]);
    for (const e of [-1, 1])
      v.net(
        [
          B,
          giu([B[0] + ux * 2 - uy * 4 * e, B[1] + uy * 2 + ux * 4 * e]),
          giu([B[0] + ux * 6.4 - uy * 3.4 * e, B[1] + uy * 6.4 + ux * 3.4 * e]),
        ],
        VANG[e > 0 ? 1 : 2],
      );
    lop(v, (t) =>
      t.khoi([[...C, 3.1]], (a, b, s) => tong(MAU.slice(1), s * (roi ? 0.6 : 1)), {
        dinh: 0.5,
        day: 2.6,
      }),
    );
    x.chauO = C;
  },
  sau(v, x, D, k, id) {
    const { p } = x;
    const C = x.chauO;
    if (p.chau) {
      // huyết châu bừng: quầng + tia chữ thập
      const r = 5 + p.chau * 2.4;
      for (let b = -r; b <= r; b++)
        for (let a = -r; a <= r; a++) {
          const d = Math.hypot(a, b);
          const [m, n] = [C[0] + a, C[1] + b];
          if (d > r || m < 2 || n < 2 || m > v.w - 3) continue;
          v.phu(m, n, MAU[d < 2 ? 4 : 3], d < 2 ? 1 : 0.5 * (1 - d / r));
          if ((Math.abs(a) < 0.6 || Math.abs(b) < 0.6) && d < r * 0.9) v.phu(m, n, MAU[4], 0.8);
        }
    }
    bayLau(v, x, k, id, true);
    if (p.phong) {
      // huyết ảnh: đầu lâu máu lớn há hàm lao đi, kéo vệt dài
      const [cx, cy] = p.phong === 1 ? [57, 24] : [60, 25];
      const m = p.phong === 1 ? 1 : 0.72;
      const giu = (a) => a > 2 && a < v.w - 3;
      for (let i = 0; i < 34; i++) {
        const b = cy - 8 + bam(i, k, 101) * 17;
        const l = 8 + bam(i, k, 102) * 16;
        for (let j = 0; j < l; j++)
          if (giu(cx - 4 - j)) v.phu(cx - 4 - j, b, MAU[j < 5 ? 3 : 2], 0.7 * m * (1 - j / l));
      }
      for (let b = -10; b <= 12; b++)
        for (let a = -9; a <= 9; a++) {
          const so = Math.hypot(a, (b + 1) * 1.05) < 8.6;
          const ham = Math.abs(a - 1) < 5.4 && b > 6 && b < 11;
          if (!(so || ham) || !giu(cx + a)) continue;
          const hoc = Math.hypot(a - 4, b) < 2.4 || Math.hypot(a + 2.6, b) < 2.4;
          const rang = b > 5 && b < 9 && Math.abs(a - 1) < 5;
          const c = hoc
            ? MAU[0]
            : rang
              ? b === 7 || a % 2 === 0
                ? MAU[0]
                : MAU[4]
              : MAU[b < -4 || a > 6 ? 3 : 2];
          if (p.phong === 2 && bam(a >> 1, b >> 1, 103) < 0.34) continue;
          v.phu(cx + a, cy + b, c, m);
        }
    }
    if (p.te > 1 && p.te < 5)
      // giọt máu chảy ngược lên quanh thân
      for (let i = 0; i < 18; i++) {
        const t = (bam(i, 104) + k * 0.21) % 1;
        const [a, b] = [12 + bam(i, 105) * 48, DAT - 4 - t * 44];
        v.phu(a, b, MAU[3], 0.95 * (1 - t * 0.6));
        v.phu(a, b + 1, MAU[2], 0.8 * (1 - t * 0.6));
        v.phu(a, b + 2, MAU[1], 0.5 * (1 - t * 0.6));
      }
  },
};

const THE = theMoi("T-08", "Huyết Hải Lão Ma", 72, 64);
export const HUYET_HAI_LAO_MA = {
  ma: "T-08",
  the: { ...THE, nhom: "T" },
  w: 72,
  h: 64,
  rieng: "Huyết tế",
  chu_thich:
    "Huyết Hải Lão Ma 72x64, 39 khung: thở, đi, chạy, đâm trượng phóng ảnh đầu lâu máu, trúng đòn, chết ngã, lơ lửng hút cột máu vào huyết châu; lão ma áo tím râu bạc, ba đầu lâu bay quanh",
  ngay: "2026-12-24",
  soDo: SO,
  xuong: (id, k) => xuongVien(id, k, SO),
  ve: (id, k) => veNguoi(VE, id, k),
};
