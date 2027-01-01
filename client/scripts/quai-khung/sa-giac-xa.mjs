// Sa Giác Xà (Mê Hạt Hoang, QUYET_DINH_M3 mục 134), 84x68: rắn lục sừng sa mạc, loài MỚI của Tiên Giới, không theo nguồn nào. Thân to ngắn nâu đen, yên ngựa vàng cam dọc lưng,
// đầu tam giác bè có hai sừng xương cong, chóp đuôi là lục lạc xương luôn dựng. Khác các loài rắn cũ (thân thon, không sừng, không lục lạc).
// Động tác riêng: VÙI CÁT, chìm dần tới khi chỉ còn sừng và mắt, rồi bật lên đớp trong cột cát.
import { bam, tong, Tranh } from "../so-sanh-opus-56/net.mjs";
import { he, lop } from "./bon-chan.mjs";
import { bongRan, hamDuoi, phaCua, toThan, veLuoi, xuongRan } from "./xuong-ran.mjs";

const W = 84;
const H = 68;
const DAT = 60;
const PI = Math.PI;
const NAU = [0x140c14, 0x2a1820, 0x472832, 0x6c3e42, 0x98605a, 0xc89484];
const CAM = [0x8a3c10, 0xd8741c, 0xffb438, 0xffe694];
const BUNG = [0x8c6a54, 0xc8a47c, 0xf0dab0, 0xfffaea];
const XUONG = [0x6a5440, 0xac9068, 0xe4cc9c, 0xfff8dc];
const DOC = [0x4c7414, 0x9ccc2c, 0xe6f88c];
const CAT = [0xa87c44, 0xcca460, 0xe8c888, 0xfaecbc];
const VIEN = 0x0c060c;

const SO_DO = {
  co_the: 2,
  dat: DAT,
  than: [15, 45],
  song: 19,
  bien: 4.4,
  dau: [57, 34],
  caoDau: 6.5,
  saiDi: 19,
  saiChay: 19,
  truDi: 1,
  truChay: 1,
  cuon: [36, 20, 8, 1.5],
  r: (s) => (s < 0.45 ? 2 + 5.4 * Math.sin((s / 0.45) * PI * 0.5) : 7.4 - (s - 0.45) * 5),
  // thu mình -> chìm nửa thân -> chỉ còn sừng và mắt -> bật đớp -> rơi sập -> thu thế
  rieng(k) {
    return [
      { dau: [-3, 3], cong: 1.3, bien: 1.2, cuon: 0.25, chim: 3, vui: 0.5 },
      { dau: [-4, 2], cong: 1.3, cuon: 0.9, goc: 0.06, chim: 9, vui: 0.9 },
      { dau: [-4, 3], cong: 1.2, cuon: 1, goc: 0.1, chim: 13.5, vui: 1.1, anMinh: 1 },
      { dau: [-0.5, -4], cong: 0.5, bien: 0.7, goc: 0.5, ham: 1, chim: 2, vui: 0.8, bat: 1 },
      { dau: [4, 7], cong: 0.5, bien: 0.9, goc: -0.24, ham: 0.5, vui: 0.35, bat: 2 },
      { dau: [-1, 1], cong: 1.1, luoi: 1, vui: 0.12, bat: 3 },
    ][k];
  },
};

/** Lục lạc: năm đốt xương xếp chồng trên chóp đuôi, rung theo động tác. */
function veLucLac(v, x, id, k) {
  const d0 = x.diem[0];
  const chet = id === "chet" ? k : -1;
  const rung = chet < 0 ? (k % 2 ? 0.2 : -0.12) * (id === "tho" || id === "di" ? 0.7 : 1.3) : 0;
  const nga = chet < 0 ? -0.3 + rung : -0.3 - Math.min(1, chet / 3) * 1.2;
  const u = [Math.sin(nga), -Math.cos(nga)];
  const g = [Math.max(d0.x - 1, 7), Math.min(d0.y, DAT - 3)];
  const G = (l) => [Math.max(5, g[0] + u[0] * l), Math.min(g[1] + u[1] * l, DAT - 2.6)];
  const L = chet > 2 ? 0.55 : 1;
  lop(v, (t) =>
    t.khoi([[d0.x + 2, d0.y, 2.4, ...G(4 * L), 2]], (a, b, s) => tong(NAU, s * 0.9), {
      dinh: 0.3,
      day: 2,
    }),
  );
  for (let i = 0; i < 5; i++) {
    const [a, b] = G((5.5 + i * 2.5) * L);
    lop(v, (t) =>
      t.khoi([[a, b, 2.7 - i * 0.32]], (m, n, s) => (n > DAT ? null : tong(XUONG, s + 0.06)), {
        dinh: 0.3,
        day: 2.2,
      }),
    );
  }
  // vạch rung hai bên
  if (chet < 0 && (k % 2 || id === "danh" || id === "rieng")) {
    const [a, b] = G(11);
    return [
      [a - 5, b - 1],
      [a - 5, b],
      [a - 4, b + 2],
      [a + 5, b - 1],
      [a + 5, b],
      [a + 4, b + 2],
    ];
  }
  return [];
}
/** Sừng cong ngược ra sau từ gờ mày; `xa` là sừng bên kia. */
function veSung(v, D, xa) {
  lop(v, (t) => {
    let [a, b, g] = xa ? [4.6, -3.4, -0.95] : [-1.6, -4, -1.25];
    for (let i = 0; i <= 14; i += 0.4) {
      const r = 2 * (1 - (i / 14) * 0.86);
      for (let d = -r; d <= r; d += 0.4) {
        const [m, n] = D(a - Math.sin(g) * d, b + Math.cos(g) * d);
        if (n <= DAT && n >= 2 && m >= 2 && m < W - 2)
          t.px(m, n, tong(XUONG, 0.66 - (d / r) * 0.3 - (xa ? 0.3 : 0) + (i > 10 ? 0.14 : 0)));
      }
      a += Math.cos(g) * 0.4;
      b += Math.sin(g) * 0.4;
      g -= 0.05;
    }
  });
}
function veDau(v, x) {
  const { p, dau } = x;
  const D = he(dau, p.goc);
  veSung(v, D, true);
  lop(
    v,
    (t) => {
      const J = hamDuoi(D, -3.4, 2.6, p.ham * 0.9);
      if (p.ham > 0.25) {
        t.da([D(-3, 1.4), D(10.6, 1.4), J(9.6, 3.2), J(-3, 4.4)], 0x6c1030);
        t.da([D(-1, 2.4), J(7, 2.6), J(-1, 3.8)], 0xd45474);
      }
      t.khoi([[...J(-3, 3.9), 2.7, ...J(8, 3.6), 1.4]], (a, b, s) =>
        b > DAT ? null : tong(BUNG, s * 0.75 + 0.14),
      );
      // đầu tam giác bè: tuyến độc phình hai bên má
      t.khoi(
        [
          [...D(-5, 0.6), 5.6 + p.phong * 0.5],
          [...D(-1.6, -1), 5.4],
          [...D(0.6, -0.4), 4.9, ...D(9, 1), 2.1],
        ],
        (a, b, s) => (b > DAT ? null : tong(NAU, s * 0.94 + 0.08)),
        { dinh: 0.9, day: 5 },
      );
      const T = (q) => q.map(([a, b]) => D(a, b));
      t.da(
        T([
          [-9, 1.6],
          [-2, 0.8],
          [8.6, 2],
          [0, 2.8],
          [-8, 3.6],
        ]),
        CAM[1],
      ); // sọc má
      t.da(
        T([
          [-6, -4.4],
          [-2.4, -5.2],
          [-0.6, -3.2],
          [-4.6, -2],
        ]),
        CAM[2],
      ); // yên trên gáy
      t.da(
        T([
          [-1, -4.8],
          [5.4, -3],
          [5.2, -1.6],
          [-0.4, -2.8],
        ]),
        NAU[1],
      ); // gờ mày
    },
    { dam: 0.5 },
  );
  veSung(v, D, false);
  return D;
}
function veMatNanh(v, x, D) {
  const { p } = x;
  const cham = (a, b, c) => {
    const [m, n] = D(a, b).map(Math.floor);
    if (n <= DAT) v.px(m, n, c);
  };
  if (p.mat) {
    for (const [a, b, c] of [
      [0.6, -1.6, NAU[0]],
      [0.6, -0.6, NAU[0]],
      [1.6, -2.4, NAU[0]],
      [2.6, -2.4, NAU[0]],
      [1.6, -1.6, CAM[3]],
      [2.6, -1.6, 0xffffff],
      [3.6, -1.6, 0x1c0408],
      [4.6, -1.4, CAM[3]],
      [1.6, -0.6, CAM[2]],
      [2.6, -0.6, CAM[3]],
      [3.6, -0.6, 0x1c0408],
      [4.6, -0.4, CAM[2]],
      [5.6, -1, NAU[0]],
      [1.6, 0.4, NAU[0]],
      [2.6, 0.4, CAM[1]],
      [3.6, 0.4, NAU[0]],
    ])
      cham(a, b, c);
  } else for (const a of [1, 2, 3, 4]) cham(a, -1 + (a % 2) * 0.6, NAU[0]);
  cham(9.4, 0.4, NAU[0]);
  if (p.ham > 0.25) {
    for (let b = 2.6; b <= 7; b += 0.7) cham(7.6 - (b - 2.6) * 0.3, b, BUNG[3]);
    for (let b = 2.6; b <= 5.4; b += 0.7) cham(4.6, b, BUNG[2]);
    cham(6.2, 8, DOC[2]);
    cham(6.2, 9, DOC[1]);
  } else {
    v.net([D(-1, 3), D(10, 2.8)], NAU[0]);
    if (p.luoi > 0) veLuoi(v, D(11.4, 2.4), p.luoi > 0.7 ? 7 : 4, DAT);
  }
}
/** Chìm: dời cả hình xuống `n` px, phần dưới mặt đất mất đi. */
function chim(v, n) {
  const t = new Tranh(W, H);
  n = Math.round(n);
  for (let y = 0; y + n <= DAT; y++)
    for (let x = 0; x < W; x++) if (v.s.alpha(x, y)) t.px(x, y + n, v.mau(x, y), v.s.alpha(x, y));
  return t;
}
/** Gò cát quanh thân: mép trên gợn, sáng ở sườn trái. */
function veGo(v, n) {
  const [a0, a1] = [6, 76];
  for (let a = a0; a <= a1; a++) {
    const q = (a - a0) / (a1 - a0);
    const cao =
      n * (Math.sin(q * PI) ** 0.7 * 7 + Math.sin(q * 11) * 1.4 + Math.sin(q * 23 + 1) * 0.7);
    for (let b = 0; b <= cao; b++) {
      const l = 0.34 + (b / (cao + 1)) * 0.5 - q * 0.16 + (bam(a, b, 2) - 0.5) * 0.22;
      v.px(a, DAT - b, b > cao - 1 ? CAT[3] : tong(CAT, l));
    }
  }
}
function hieuUng(v, x, id, k) {
  const { p } = x;
  const hat = (a, b, m, mo) => {
    if (a >= 2 && a <= W - 3 && b >= 2 && b <= DAT && !v.dac(Math.round(a), Math.round(b)))
      v.phu(a, b, m, mo);
  };
  if (id === "di" || id === "chay") {
    // cát hất lên sau các khúc lượn
    const t = phaCua(id, k);
    const n = id === "chay" ? 20 : 9;
    for (let i = 0; i < n; i++) {
      const q = (i / n + t) % 1;
      const [a, b] = [
        34 - q * 30,
        DAT - Math.sin(q * PI) * (2 + bam(i, 20) * (id === "chay" ? 9 : 4)),
      ];
      hat(a, b, CAT[1 + (i % 3)], 0.95 - q * 0.5);
      hat(a + 1, b, CAT[i % 3], 0.95 - q * 0.5);
    }
  }
  if (id === "danh" && (k === 2 || k === 3))
    // vệt phóng đầu
    for (let i = 0; i < 5; i++)
      for (let a = 0; a < 15 - i * 2; a++)
        hat(
          x.dau[0] - 10 - a,
          x.dau[1] - 6 + i * 3 - a * (k === 2 ? 0.16 : -0.1),
          i % 2 ? CAM[2] : 0xffffff,
          0.85 - a * 0.05,
        );
  if (id === "danh" && k === 3)
    for (let i = 0; i < 9; i++)
      hat(70 + bam(i, 3) * 10, x.dau[1] + 4 + bam(i, 4) * 12, DOC[1 + (i % 2)], 1);
  if (id === "trung" && k < 2)
    for (let i = 0; i < 11; i++) {
      const g = -1.2 + bam(i, 4) * 1.8;
      const L = 9 + bam(i, 5) * 7 + k * 6;
      const [a, b] = [x.dau[0] + 4 + Math.cos(g) * L, x.dau[1] + Math.sin(g) * L + k * 4];
      hat(a, b, i % 3 ? NAU[4] : CAM[2], 1);
      hat(a + 1, b, i % 3 ? NAU[2] : CAM[1], 1);
    }
  if (id === "chet" && k === 3)
    for (let i = 0; i < 30; i++) hat(6 + bam(i, 21) * 72, DAT - bam(i, 22) * 12, CAT[i % 4], 0.85);
  if (p.bat) {
    // cột cát: bật lên, rơi, tan
    const n = [0, 150, 90, 20][p.bat];
    for (let i = 0; i < n; i++) {
      const g = -PI / 2 + (bam(i, 6) - 0.5) * (p.bat === 1 ? 1.5 : 2.3);
      const L = bam(i, 7) * [0, 46, 34, 16][p.bat];
      const [a, b] = [46 + Math.cos(g) * L * 1.1, DAT - 3 + Math.sin(g) * L + (p.bat - 1) * 5];
      const m = CAT[Math.floor(bam(i, 8) * 4)];
      hat(a, b, m, p.bat === 3 ? 0.6 : 0.95);
      hat(a + 1, b, m, p.bat === 3 ? 0.6 : 0.95);
      if (i % 3 && p.bat < 3) {
        hat(a, b + 1, CAT[0], 0.95);
        hat(a + 1, b + 1, CAT[1], 0.95);
      }
    }
  }
}
function ve(id, k) {
  let v = new Tranh(W, H);
  const x = xuongRan(id, k, SO_DO);
  const { p } = x;
  const vach = p.anMinh ? [] : veLucLac(v, x, id, k); // ẩn mình thì lục lạc cũng chìm
  toThan(
    v,
    x,
    ({ dai, bung, ngang, sang }) => {
      if (bung) return tong(BUNG, sang * 0.8 + 0.12 - (Math.round(dai) % 3 === 0 ? 0.22 : 0));
      // yên ngựa: lục giác vàng cam viền đen, lõi nâu, bám lưng
      const q = Math.abs(((((dai + 3) % 13) + 13) % 13) - 6.5) / 6.5;
      const u = Math.abs(ngang + 0.34) / 0.62 + q * 0.9;
      if (u < 0.42) return tong(NAU, sang * 0.7 + 0.1);
      if (u < 0.92) return tong(CAM, sang * 0.96 + 0.04);
      if (u < 1.12) return NAU[0];
      // vảy sần
      const o = (Math.round(dai * 0.8) + Math.round((ngang + 1) * 4)) % 2 ? 0.1 : 0;
      if (ngang > 0.4 && q > 0.7) return tong(CAM, sang * 0.5);
      return tong(NAU, sang * 0.96 - o + 0.04);
    },
    { ngua: p.ngua },
  );
  const D = veDau(v, x);
  v.vien(VIEN, { sang: 0.74, khuat: 0.92 });
  veMatNanh(v, x, D);
  for (const [a, b] of vach)
    if (a > 1 && !v.dac(Math.round(a), Math.round(b))) v.phu(a, b, XUONG[3], 0.8);
  if (p.chim) v = chim(v, p.chim);
  if (p.vui) veGo(v, p.vui);
  hieuUng(v, x, id, k);
  if (p.vui > 0.7) v.bong(41, DAT + 1, 37, 2.6, 76);
  else bongRan(v, x, DAT, 7);
  return v.s;
}

export const SA_GIAC_XA = {
  ma: "Q-92",
  // quái mới: không có hình cũ để so, trang duyệt chỉ có phương án U
  the: { doi_tuong: "Sa Giác Xà", nhom: "Q" },
  w: W,
  h: H,
  rieng: "Vùi cát",
  chu_thich:
    "Sa Giác Xà 84x68, 39 khung: rắn sừng sa mạc nâu đen hoa vàng cam, đuôi lục lạc xương; thở, trườn, lao, phóng cắn, trúng đòn, chết lật bụng, vùi mình dưới cát rồi bật lên đớp",
  ngay: "2027-01-01",
  soDo: SO_DO,
  xuong: (id, k) => xuongRan(id, k, SO_DO),
  ve,
};
