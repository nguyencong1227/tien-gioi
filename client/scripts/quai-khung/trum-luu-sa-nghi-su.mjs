// Lưu Sa Nghĩ Sư (T-36, TÊN TẠM), 152x88: TRÙM Mê Hạt Hoang (mục 134), CHỜ DUYỆT, chưa vào game. LOÀI MỚI của Tiên Giới, KHÔNG theo nguồn Vạn Kiếp.
// Kiến sư tử khổng lồ nằm phễu cát: bụng phồng nhiều đốt mọc lông cứng, lưng đóng vảy cát, đầu dẹt, HAI LƯỠI HÀM cong như liềm ứa độc hổ phách.
// Đánh: hàm mở hết cỡ rồi kẹp sập. Động tác riêng: LƯU SA PHỄU, chìm nửa thân vào phễu cát xoáy, hàm chĩa lên hất cát, rồi trồi lại.
import { bam, tong, Tranh } from "../so-sanh-opus-56/net.mjs";
import { he } from "./bon-chan.mjs";
import { DONG_TAC } from "./dong-tac.mjs";
import { lopNho } from "./xuong-hat.mjs";
import { sauChan, veChanTrung, xuongTrung } from "./xuong-con-trung.mjs";

const W = 152;
const H = 88;
const DAT = 82;
const VO = [0x1a1012, 0x35221e, 0x573a2c, 0x80593e, 0xa87e55, 0xcfa878, 0xf0d8ac];
const BUNG = [0x1c1418, 0x3a282a, 0x5e423a, 0x86604a, 0xb08664, 0xd6b48a, 0xf6e2b8];
const SUNG = [0x120a0c, 0x2c161a, 0x54282a, 0x8a4434, 0xc4743e, 0xf0b060, 0xffe6a8];
const DOC = [0x6c3804, 0xc87c0c, 0xffc838, 0xfffadc];
const CAT = [0x8a6a48, 0xb8945e, 0xdcbc80, 0xf6e2b0];

const SO_DO = {
  dat: DAT,
  tam: [59, 52],
  hong: [
    [-2, 9],
    [11, 10],
    [23, 9],
  ],
  ban: [33, 65, 99],
  xa: 7,
  dui: [19, 25],
  saiDi: 15,
  saiChay: 22,
  truDi: 0.6,
  truChay: 0.5,
  nhac: 6,
  dong: {
    // lùi, hàm mở -> mở hết cỡ -> lao -> kẹp sập -> giật -> thu
    danh: [
      { x: -4, y: 1, nghieng: 0.05, ham: 0.7, dau: 0.1 },
      { x: -5, y: 2, nghieng: 0.1, ham: 1, dau: 0.2, chan: sauChan(0, 1) },
      { x: 5, y: -1, nghieng: 0, ham: 1, dau: -0.05 },
      { x: 9, y: 1, nghieng: -0.05, ham: -0.1, dau: -0.1, sap: 1 },
      { x: 6, y: 1, nghieng: -0.02, ham: 0, dau: 0.14, sap: 2 },
      { x: 2, y: 0.4, ham: 0.24 },
    ],
    trung: [
      { x: -5, y: -2, nghieng: 0.14, ham: 1, dau: 0.35, mat: 0 },
      { x: -3, y: 4, nghieng: -0.02, ham: 0.1, dau: -0.12, mat: 0, chan: sauChan(0, 3) },
      { x: -2, y: 1.6, ham: 0.3 },
    ],
    // chồm lên -> khuỵu -> chân bẹt ra, hàm đập đất -> bụng xẹp -> cát phủ dần
    chet: [
      { x: -6, y: -5, nghieng: 0.24, ham: 1, dau: 0.4, mat: 0 },
      { x: -3, y: 6, nghieng: 0.04, ham: 0.7, dau: 0, mat: 0, chan: sauChan(0, 4) },
      { x: 0, y: 12, nghieng: 0.02, ham: 0.5, dau: 0.1, mat: 0, xep: 0.12, chan: sauChan(0, 7) },
      { x: 0, y: 15, ham: 0.6, dau: 0.2, mat: 0, xep: 0.28, phu: 0.3, chan: sauChan(0, 9) },
      { x: 0, y: 16, ham: 0.5, dau: 0.16, mat: 0, xep: 0.38, phu: 0.65, chan: sauChan(0, 10) },
      { x: 0, y: 17, ham: 0.4, dau: 0.12, mat: 0, xep: 0.44, phu: 1, chan: sauChan(0, 10.6) },
    ],
    // `lun`: số điểm chìm xuống cát; `pheu`: độ lớn phễu
    rieng: [
      { x: 0, y: 3, ham: 0.2, lun: 5, pheu: 0.4, chan: sauChan(0, 3) },
      { x: 0, y: 2, nghieng: 0.06, ham: 0.4, dau: 0.2, lun: 15, pheu: 0.75, chan: sauChan(0, 4) },
      { x: 2, y: 0, nghieng: 0.16, ham: 0.8, dau: 0.5, lun: 23, pheu: 1, chan: sauChan(0, 4) },
      {
        x: 2,
        y: 0,
        nghieng: 0.2,
        ham: 1,
        dau: 0.62,
        lun: 22,
        pheu: 1,
        hat: 1,
        chan: sauChan(0, 4),
      },
      {
        x: 3,
        y: -2,
        nghieng: 0.14,
        ham: 0,
        dau: 0.4,
        lun: 13,
        pheu: 0.9,
        hat: 2,
        chan: sauChan(0, 3),
      },
      { x: 1, y: 0, nghieng: 0.03, ham: 0.2, lun: 4, pheu: 0.4, chan: sauChan(0, 1) },
    ],
  },
};
const xuong = (id, k) => xuongTrung(id, k, SO_DO);

function veHam(v, D, mo, toi) {
  // lưỡi hàm: cung liềm vươn tới rồi quặp vào, ba răng ở mé trong, chóp ứa độc
  const A = he(D(8, toi ? -2.5 : 1.5), mo);
  const P = [
    [0, 0],
    [9, -5.4],
    [19, -6.4],
    [26, -3],
    [31, 3],
  ].map(([a, b]) => A(a, toi ? b : -b * 0.9));
  const r = [4.2, 3.6, 2.9, 2, 0.8];
  const d = toi ? 1 : -1;
  for (const [a, b, l] of [
    [11, -3.4, 6],
    [18, -4.2, 7],
    [24.5, -2.4, 5.4],
  ]) {
    const o = A(a, toi ? b : -b * 0.9);
    const c = A(a + 2.4, (toi ? b : -b * 0.9) + d * l);
    lopNho(v, [[...o, 1.7, ...c, 0.5]], (m, n, s) => tong(SUNG, s * 0.7 + 0.3 - (toi ? 0.16 : 0)), {
      dam: 0.4,
      day: 1.4,
    });
  }
  lopNho(
    v,
    P.slice(1).map((q, i) => [...P[i], r[i], ...q, r[i + 1]]),
    (m, n, s) => {
      const f = Math.hypot(m - P[0][0], n - P[0][1]) / 34;
      return tong(SUNG, s * 0.72 + 0.06 + f * 0.26 - (toi ? 0.2 : 0));
    },
    { dam: 0.7, dinh: 0.4, day: 3.2 },
  );
  return P[4];
}

function than(id, k) {
  const v = new Tranh(W, H);
  const x = xuong(id, k);
  const { p, B, t } = x;
  const xep = p.xep ?? 0;
  for (const c of x.chan.slice(3)) veChanTrung(v, c, 3, VO, 0.26);

  // bụng: sáu đốt phồng, đốt sau nhỏ dần
  const dot = [
    [-37, 3, 9.5],
    [-30, -1, 14],
    [-20, -3.6, 18.4],
    [-8, -3.6, 19.4],
    [4, -1.4, 16.6],
    [14, 1.4, 12.6],
  ];
  const ho = p.tho * 0.9;
  const tamDot = dot.map(([a, b, r]) => [...B(a, b + xep * r * 0.9), (r + ho) * (1 - xep * 0.55)]);
  // lông cứng mọc từng chùm sau mỗi đốt
  const long = (o, g, l, toi) => {
    for (let j = 0; j < l; j++) {
      const q = [o[0] + Math.cos(g) * j, Math.min(DAT - 1, o[1] - Math.sin(g) * j + j * j * 0.012)];
      v.px(Math.floor(q[0]), Math.floor(q[1]), j > l - 3 ? BUNG[4] : toi ? VO[1] : VO[2]);
    }
  };
  tamDot.forEach(([a, b, r], i) => {
    for (let j = 0; j < 9; j++) {
      const g = 0.9 + j * 0.26 + (bam(i, j, 381) - 0.5) * 0.2 + Math.sin(t * 6.283 + i) * 0.03;
      long(
        [a + Math.cos(g) * (r - 1), b - Math.sin(g) * (r - 1)],
        g + 0.25,
        4 + bam(i, j, 382) * 5,
        j % 2,
      );
    }
  });
  tamDot.forEach(([a, b, r], i) => {
    lopNho(
      v,
      [[a - 1.5, b, r, a + 2.5, b + 0.4, r * 0.98]],
      (m, n, s) => {
        const w = (n - b) / r;
        const u = (m - a) / r;
        // vệt chữ V sẫm giữa lưng, hàng lỗ thở dưới sườn
        if (w > 0.56) return tong(VO, s * 0.9);
        if (Math.abs(w - 0.3) < 0.09 && Math.abs(u + 0.1) < 0.13) return VO[0];
        if (w < -0.1 && Math.abs(u * 0.9 - Math.abs(w + 0.45) * 0.9 + 0.12) < 0.24)
          return tong(VO, s * 0.7 + 0.12);
        const hat = bam(m - Math.round(a), n - Math.round(b), 383 + i);
        return tong(BUNG, s * 0.86 - 0.04 + (hat > 0.9 ? 0.16 : hat < 0.1 ? -0.14 : 0));
      },
      { dam: 0.72, day: r * 0.8 },
    );
  });
  // vảy cát đóng trên lưng
  for (let i = 0; i < 46; i++) {
    const q = tamDot[1 + (i % 5)];
    const g = 1.0 + bam(i, 384) * 1.5;
    const l = q[2] * (0.72 + bam(i, 385) * 0.26);
    const [a, b] = [q[0] + Math.cos(g) * l, q[1] - Math.sin(g) * l].map(Math.floor);
    if (v.dac(a, b)) {
      v.px(a, b, CAT[2 + (i % 2)]);
      if (v.dac(a + 1, b)) v.px(a + 1, b, CAT[2]);
      if (v.dac(a, b + 1)) v.px(a, b + 1, CAT[0]);
    }
  }
  // ngực + cổ
  const ng = B(24, 4 + xep * 6);
  lopNho(
    v,
    [[...ng, 10.4 * (1 - xep * 0.3), ...B(31, 5 + xep * 6), 8.4 * (1 - xep * 0.2)]],
    (m, n, s) => tong(VO, s * 0.96),
    { dam: 0.75, day: 8 },
  );
  for (let j = 0; j < 7; j++)
    long([ng[0] - 5 + j * 2, ng[1] - 9.6 * (1 - xep * 0.3)], 1.9 - j * 0.1, 5 + (j % 3) * 2, j % 2);

  // đầu dẹt hình nêm
  const dauTam = B(38, 5 + xep * 5);
  dauTam[1] = Math.min(dauTam[1], DAT - 9);
  const D = he(dauTam, p.nghieng + (p.dau ?? 0));
  const mo =
    id === "tho"
      ? 0.16 + 0.2 * p.tho
      : id === "di"
        ? 0.2 + 0.1 * Math.sin(t * 6.283)
        : id === "chay"
          ? 0.34 + 0.12 * Math.sin(t * 6.283)
          : (p.ham ?? 0.2);
  const chop = [veHam(v, D, mo * 0.72, true)];
  lopNho(
    v,
    [
      [...D(-2, 0), 8.2, ...D(7, 0), 7.6],
      [...D(7, 0), 7.6, ...D(11, 0.4), 5.6],
    ],
    (m, n, s) => tong(VO, s * 0.95 + 0.08 + (bam(m, n, 386) > 0.93 ? 0.12 : 0)),
    { dam: 0.75, dinh: 0.8, day: 6 },
  );
  chop.push(veHam(v, D, -mo * 0.72 + 0.04, false));
  for (const c of x.chan.slice(0, 3)) veChanTrung(v, c, 3.3, VO, 0, [VO[3], VO[5]]);
  for (let y = DAT + 1; y < H; y++) for (let a = 0; a < W; a++) v.s.set(a, y, 0, 0); // hàm, chân không lún dưới đất
  v.vien(0x0c0608, { sang: 0.76, khuat: 0.92 });
  // cụm sáu mắt
  for (const [a, b, r] of [
    [4.4, -4.4, 1.8],
    [8.6, -3.6, 1.4],
    [1, -4.6, 1.3],
    [6.6, -1, 1],
    [10.6, -1.2, 0.9],
  ])
    for (let n = -2; n <= 2; n++)
      for (let m = -2; m <= 2; m++) {
        const l = Math.hypot(m, n);
        if (l > r + 0.6) continue;
        const o = D(a, b);
        v.px(
          Math.floor(o[0] + m),
          Math.floor(o[1] + n),
          !p.mat || l > r ? VO[0] : l < 0.8 ? DOC[3] : DOC[2],
        );
      }
  // râu
  const rau = D(9, -6);
  for (let j = 0; j < 9; j++)
    v.px(rau[0] + j * 0.8, rau[1] - j * 0.9 + j * j * 0.06, j > 6 ? VO[6] : VO[3]);
  return { v, x, D, chop };
}

function ve(id, k0) {
  const n = DONG_TAC.find((d) => d.id === id).khung;
  const k = k0 % n;
  const o = than(id, k);
  const { x } = o;
  const { p, t } = x;
  let v = o.v;
  let chop = o.chop;
  if (p.lun) {
    // chìm: dời cả thân xuống, phần dưới mặt cát cắt bỏ
    const m = new Tranh(W, H);
    for (let y = 0; y < DAT - 1 - p.lun; y++)
      for (let a = 0; a < W; a++)
        if (v.s.alpha(a, y)) m.s.set(a, y + p.lun, v.s.rgb(a, y), v.s.alpha(a, y));
    v = m;
    chop = chop.map(([a, b]) => [a, b + p.lun]);
  }
  const phu = (a, b, c, d = 0.94, de = false) => {
    if (a < 2 || a > W - 3 || b < 2 || b > DAT + 1) return;
    if (de || !v.dac(Math.floor(a), Math.floor(b))) v.phu(Math.floor(a), Math.floor(b), c, d);
  };
  // độc hổ phách đọng ở chóp hàm
  for (const [i, c] of chop.entries()) {
    phu(c[0], c[1], DOC[3], 1, true);
    phu(c[0], c[1] + 1, DOC[2], 1, true);
    phu(c[0] + 1, c[1], DOC[1], 1, true);
    if (["tho", "di", "chay"].includes(id)) {
      const f = (t + i * 0.5) % 1;
      const y = c[1] + 2 + f * f * 18;
      phu(c[0], y, DOC[2]);
      phu(c[0], y + 1, DOC[1]);
    }
  }
  if (id === "di" || id === "chay")
    for (let i = 0; i < 16; i++) {
      // cát rơi khỏi lưng, tung dưới chân
      const f = (t + bam(i, 391)) % 1;
      phu(
        10 + bam(i, 392) * 94 - f * 6,
        DAT - Math.sin(f * 3.1416) * (3 + bam(i, 393) * 5),
        CAT[1 + (i % 3)],
        0.9,
      );
    }
  if (p.sap) {
    // kẹp sập: chớp hình thoi giữa hai hàm, độc bắn nan quạt
    const c = [(chop[0][0] + chop[1][0]) / 2, (chop[0][1] + chop[1][1]) / 2];
    for (let i = 0; i < (p.sap === 1 ? 30 : 18); i++) {
      const g = -1.9 + bam(i, 394) * 3.6;
      const l = 5 + bam(i, 395) * (p.sap === 1 ? 20 : 27);
      const [a, b] = [c[0] - 3 + Math.cos(g) * l, Math.min(DAT, c[1] + Math.sin(g) * l * 0.9)];
      for (const [e, q, m] of [
        [0, 0, 3],
        [1, 0, 2],
        [0, 1, 2],
        [-1, 0, 1],
        [1, 1, 1],
      ])
        phu(a + e, b + q, DOC[m], p.sap === 1 ? 1 : 0.8);
    }
    if (p.sap === 1)
      for (let b = -9; b <= 9; b++)
        for (let a = -5; a <= 5; a++) {
          const l = Math.abs(a) / 5 + Math.abs(b) / 9;
          if (l < 1) phu(c[0] + a, c[1] + b, l < 0.5 ? DOC[3] : DOC[2], 1, true);
        }
  }
  if (p.pheu) {
    // phễu cát: vành cát đùn cao hai bên, lòng xoáy thấp ở giữa che chân và nửa bụng
    const r = 38 + 27 * p.pheu;
    for (let a = -r; a <= r; a++) {
      const u = a / r;
      const cao =
        1 +
        p.pheu *
          (2.5 +
            11 * Math.exp(-(((Math.abs(u) - 0.76) / 0.15) ** 2)) +
            3.5 * (1 - Math.min(1, Math.abs(u) / 0.6))) +
        bam(Math.round(a) >> 1, k, 396) * 1.6;
      for (let b = 0; b < cao * (Math.abs(u) > 0.97 ? 0.4 : 1); b++) {
        const xoay = Math.sin(a * 0.16 + b * 0.75 - k * 1.5);
        const c = b > cao - 1.6 ? 3 : xoay > 0.35 ? 2 : xoay > -0.5 ? 1 : 0;
        phu(70 + a, DAT - b, CAT[c], 1, true);
      }
    }
    for (let i = 0; i < 40 * p.pheu; i++) {
      const g = bam(i, 397) * 6.283 + k * 1.1;
      const l = r * (0.55 + bam(i, 398) * 0.42);
      phu(
        70 + Math.cos(g) * l,
        DAT - 12 - bam(i, 399) * 14 * p.pheu + Math.sin(g) * 4,
        CAT[1 + (i % 3)],
        0.9,
      );
    }
  }
  if (p.hat) {
    // hất cát lên thành hai vòi
    for (let i = 0; i < 170; i++) {
      const ben = i % 2 ? 1 : -1;
      const f = bam(i, 401);
      const l = f * (p.hat === 1 ? 46 : 62);
      const g = 1.57 - ben * (0.28 + bam(i, 402) * 0.5);
      const [a, b] = [
        86 + Math.cos(g) * l + (p.hat === 2 ? ben * 5 : 0),
        DAT - 24 - Math.sin(g) * l + (p.hat === 2 ? f * f * 26 : 0),
      ];
      const c = CAT[i % 7 ? 1 + (i % 3) : 3];
      phu(a, b, c, 0.95);
      phu(a + 1, b, c, 0.95);
      if (i % 3) phu(a, b + 1, CAT[0], 0.9);
    }
  }
  if (p.phu) {
    // cát trôi về phủ chân xác
    for (let a = 8; a < W - 8; a++) {
      const cao =
        p.phu *
        (2 + 4.5 * (0.5 + 0.5 * Math.sin(a * 0.11 + 1)) + bam(a >> 1, 403) * 1.2) *
        Math.min(1, (a - 7) / 12, (W - 8 - a) / 12);
      for (let b = 0; b < cao; b++)
        phu(a, DAT - b, CAT[b > cao - 1.4 ? 3 : bam(a >> 1, b, 404) > 0.7 ? 1 : 2], 1, true);
    }
  }
  v.bong(x.tam[0] + 6, DAT + 0.6, 50 + (id === "chet" ? k * 2 : 0), 3.6, 80);
  return v.s;
}

export const LUU_SA_NGHI_SU = {
  ma: "T-36",
  the: { doi_tuong: "Lưu Sa Nghĩ Sư", nhom: "T" },
  w: W,
  h: H,
  rieng: "Lưu Sa Phễu",
  chu_thich:
    "Lưu Sa Nghĩ Sư 152x88, 39 khung: kiến sư tử bụng phồng lông cứng, hai hàm liềm ứa độc hổ phách; bò, chạy, kẹp sập, chết cát phủ, chìm vào phễu cát xoáy rồi hất cát",
  ngay: "2027-01-01",
  soDo: SO_DO,
  xuong,
  ve,
};
