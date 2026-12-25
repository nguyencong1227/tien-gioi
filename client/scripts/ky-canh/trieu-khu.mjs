// Kỳ cảnh Triều Khư (QUYET_DINH_M3 mục 104.3; #2964): phố cổ dưới triều, xương rồng, nước treo ngược. Vẽ ở nửa cỡ (1 điểm = 2 px trong game). Bố cục ở `bo-cuc-trieu-khu.ts`.
import { Tranh, bam, tron } from "../canh-quan/net.mjs";
import { hop, maiVo, vien } from "./net-chung.mjs";
import { xuongRong } from "./xuong-rong.mjs";

const NUOC = [0x2c5260, 0x3f6c78, 0x5c8d95, 0x86b0ae, 0xb9d6cf, 0xf0faf5];
const DA = [0x2b3a36, 0x46544a, 0x627165, 0x7f8f80, 0xa3b0a0, 0xccd4c2];
const NGOI = [0x1c3034, 0x2c4a4c, 0x3f6866, 0x5c8a82, 0x88b0a2];
const DONG = [0x33321f, 0x5f5a36, 0x8d8450, 0xbdb27a, 0xe8dfb0];
const GO = [0x2e2620, 0x4c3f33, 0x6d5c49, 0x917d63];
const LAN = [0x1f7f8c, 0x59d6d2, 0xa8f5e6, 0xf2fffb];
const MUC = 0x14201f;
const mai = (t, ...a) => maiVo(t, { NGOI, DONG }, ...a);

/** Cắt ở mặt nước `y0`: phần dưới nhuộm màu nước rồi tan dần `sau` điểm; mép nước có bọt. */
function chim(t, y0, sau = 9) {
  for (let y = 0; y < t.h; y++)
    for (let x = 0; x < t.w; x++) {
      if (!t.dac(x, y)) continue;
      const m = y0 + Math.sin(x * 0.4) * 0.9;
      const d = y - m;
      if (d > sau) t.s.set(x, y, 0, 0);
      else if (d > 1)
        t.px(x, y, tron(t.mau(x, y), NUOC[1], 0.62), Math.round(190 * (1 - d / (sau + 2))));
      else if (d > -1) t.px(x, y, bam(x >> 1, y0) > 0.3 ? NUOC[5] : NUOC[3]);
      else if (d > -6 && bam(x, y, 3) > 0.45) t.px(x, y, tron(t.mau(x, y), 0x3c6a52, 0.5)); // rêu ngấn nước
    }
  return t;
}

/** Nền phố nhìn xuyên mặt nước: đường lát đá, ngõ ngang, nền nhà; mờ và lượn sóng. */
function phoChim(pha) {
  const W = 224;
  const H = 150;
  const t = new Tranh(W, H);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const u = x + Math.sin(y * 0.16 + pha * 6.28) * 1.6;
      const v = y + Math.sin(x * 0.12 + pha * 6.28 + 1) * 1.2;
      const mep = Math.min(1, Math.min(x, W - 1 - x) / 30, Math.min(y, H - 1 - y) / 24);
      if (mep < 0.12 + bam(x >> 2, y >> 2, 6) * 0.3) continue;
      const doc = Math.abs(u - 112);
      const ngang = Math.min(Math.abs(v - 46), Math.abs(v - 108));
      let c = null;
      if (doc < 15 || ngang < 9) {
        const h = Math.floor(v / 7);
        const g = (u + (h % 2) * 6) % 12;
        c =
          v % 7 < 1 || g < 1
            ? DA[1]
            : DA[2 + Math.floor(bam(Math.floor((u + (h % 2) * 6) / 12), h, 4) * 2.4)];
        if (Math.abs(doc - 14) < 1) c = DA[4];
      } else {
        // nền nhà: ô vuông tường thấp, sàn gỗ
        const nx = (u - (u < 112 ? 6 : 132) + 400) % 46;
        const ny = (v < 46 ? v + 26 : v < 108 ? v - 57 : v - 119 + 0) % 62;
        if (nx > 4 && nx < 42 && ny > 3 && ny < 40)
          c = nx < 7 || nx > 39 || ny < 6 || ny > 37 ? DA[3] : GO[Math.floor(nx / 5) % 2];
      }
      if (c === null) continue;
      const song =
        Math.sin(x * 0.11 + y * 0.23 + pha * 6.28) + Math.sin(x * 0.07 - y * 0.17 - pha * 6.28);
      t.px(
        x,
        y,
        tron(c, song > 1.25 ? NUOC[4] : NUOC[1], song > 1.25 ? 0.5 : 0.42),
        Math.round(150 * Math.min(1, mep * 1.3)),
      );
    }
  return t;
}

/** Nhà ngập tới mái: mái cong, đầu hồi, một ô cửa còn sáng lân tinh. */
function nhaNgap(nua, lo, seed, sang) {
  const h = Math.round(nua * 0.62) + 30;
  const t = new Tranh(nua * 2 + 12, h);
  const cx = nua + 6;
  const yMai = Math.round(nua * 0.5) + 8;
  const than = Math.round(nua * 0.72);
  hop(t, cx - than, yMai - 2, cx + than, yMai + 20, (x, y) =>
    (x - cx + 200) % 9 === 0 ? GO[0] : y < yMai + 2 ? GO[0] : GO[1 + ((x >> 2) & 1)],
  );
  for (const k of [-0.55, 0.1, 0.62]) {
    const x0 = Math.round(cx + than * k) - 3;
    hop(t, x0, yMai + 2, x0 + 7, yMai + 9, (x, y) =>
      (x - x0) % 3 === 0 || (y - yMai) % 4 === 0
        ? GO[0]
        : tron(LAN[0], LAN[2], k > 0 && k < 0.5 ? 0.4 + sang * 0.6 : 0.1),
    );
  }
  mai(t, cx, nua, yMai, 6, Math.round(nua * 0.16), Math.round(nua * 0.5), lo, seed);
  hop(t, cx - Math.round(nua * 0.5) - 1, 4, cx + Math.round(nua * 0.5) + 1, 6, (x, y) =>
    y === 4 ? DONG[3] : DONG[1],
  );
  return chim(vien(t, MUC), yMai + 9);
}

/** Cổng phường nghiêng, ngập tới lưng cột; hoành phi trơn. */
function congPhuong() {
  const t = new Tranh(104, 92);
  for (const [x, y0, w] of [
    [13, 34, 6],
    [34, 22, 8],
    [62, 22, 8],
    [85, 34, 6],
  ])
    hop(
      t,
      x,
      y0,
      x + w - 1,
      90,
      (a, b) =>
        DA[a < x + w * 0.3 ? 4 : a < x + w * 0.65 ? 3 : 1 + Number(bam(a, b >> 2, 5) > 0.6)],
    );
  hop(t, 10, 40, 94, 45, (x, y) => DA[y === 40 ? 5 : y === 45 ? 1 : 3]);
  hop(t, 32, 27, 72, 39, (x, y) =>
    y === 27 || y === 39 || x === 32 || x === 72 ? DONG[3] : NGOI[0],
  );
  for (const x of [40, 49, 58])
    t.net(
      [
        [x, 34],
        [x + 3, 32],
        [x + 6, 34],
      ],
      DONG[3],
    );
  mai(t, 16, 15, 34, 24, 4, 4, 0.4, 3);
  mai(t, 88, 15, 34, 24, 4, 4, 0, 5);
  mai(t, 52, 27, 24, 9, 5, 11, 0.3, 9);
  // nghiêng: xô ngang theo chiều cao
  const n = new Tranh(104, 92);
  for (let y = 0; y < 92; y++)
    for (let x = 0; x < 104; x++)
      if (t.dac(x, y)) n.px(x + Math.round((70 - y) * 0.09), y, t.mau(x, y));
  return chim(vien(n, MUC), 74, 12);
}

/** Thuyền đắm chổng mũi. */
function thuyen() {
  const t = new Tranh(66, 52);
  t.da(
    [
      [4, 42],
      [16, 30],
      [40, 18],
      [58, 6],
      [61, 9],
      [54, 26],
      [40, 40],
      [22, 50],
    ],
    (x, y) => {
      const d = (x * 0.52 + y) % 6;
      return d < 1 ? GO[0] : (x * 0.52 + y) % 12 < 6 ? GO[2] : GO[1];
    },
  );
  t.net(
    [
      [4, 42],
      [16, 30],
      [40, 18],
      [58, 6],
    ],
    GO[3],
  );
  t.net(
    [
      [5, 43],
      [17, 31],
      [41, 19],
      [59, 7],
    ],
    GO[3],
  );
  for (const [x, y] of [
    [20, 31],
    [30, 27],
    [40, 22],
  ])
    t.net(
      [
        [x, y],
        [x + 7, y + 10],
      ],
      GO[0],
    );
  t.khoi([[33, 24, 1.8, 21, 4, 1.2]], (x, y, s) => GO[Math.min(3, Math.floor(s * 4))]); // cột buồm gãy
  t.da(
    [
      [22, 6],
      [36, 12],
      [33, 22],
      [27, 17],
      [25, 12],
    ],
    (x, y) => (bam(x >> 1, y >> 1, 4) > 0.8 ? null : (x + y) % 5 ? 0x8f9a8a : 0x6f7c70),
  );
  return chim(vien(t, MUC), 40);
}

/** Đèn đá phố cổ, lửa lân tinh vẫn cháy trên mặt nước. */
function denPho(pha) {
  const t = new Tranh(24, 44);
  for (let y = 0; y < 44; y++)
    for (let x = 0; x < 24; x++) {
      const d = Math.hypot(x + 0.5 - 12, y + 0.5 - 14);
      if (d < 11.5) t.px(x, y, LAN[1], Math.round(d < 8 ? 80 + pha * 12 : 40));
    }
  hop(t, 10, 20, 13, 42, (x) => DA[x < 11 ? 4 : x < 13 ? 3 : 1]);
  hop(t, 7, 19, 16, 21, (x, y) => DA[y === 19 ? 5 : 2]);
  hop(t, 8, 10, 15, 18, (x, y) => (x === 8 || x === 15 ? DA[2] : LAN[y > 14 - (pha % 2) ? 3 : 2]));
  t.da(
    [
      [5, 10],
      [12, 3],
      [19, 10],
    ],
    (x, y) => DA[x < 12 ? 4 : y > 7 ? 1 : 2],
  );
  return chim(t, 36, 6);
}

/** Nước treo ngược: từ mặt hồ một cột nước dựng ngược lên, xoè thành mặt hồ lơ lửng úp xuống, cá lân tinh bơi trong đó. `pha` 0..5. */
function nuocNguoc(pha) {
  const W = 172;
  const H = 104;
  const t = new Tranh(W, H);
  const cx = 86;
  const T2 = Math.PI * 2;
  for (let y = 0; y < H; y++) {
    const s = y / (H - 1); // 0 = trên
    // nửa bề rộng: hồ úp dày và rộng ở trên, thắt nhanh thành cột, loe nhẹ ở chân
    const k = Math.max(0, Math.min(1, (0.44 - s) / 0.26));
    const r = 12 + 66 * k * k * (3 - 2 * k) + 24 * Math.max(0, (s - 0.78) / 0.22) ** 2;
    const lac = Math.sin(s * 5 + pha * 1.047) * 2.5 * Math.min(1, s * 3) * Math.min(1, (1 - s) * 5);
    for (let x = 0; x < W; x++) {
      const v = (x + 0.5 - cx - lac) / r;
      const m = Math.abs(v);
      const rang = Math.sin(x * 0.33 + pha * 1.047) * 1.6 + Math.sin(x * 0.13 - pha * 1.047) * 2;
      if (m > 1 || y < 6 + rang + 5 * m * m) continue;
      // từng sợi nước chạy LÊN nhanh chậm khác nhau; trong hồ úp thì loang ngang
      const soi = Math.floor((v + 1) * 9);
      const q = (y + pha * 4 + Math.floor(bam(soi, 3) * 24)) % 24;
      const loang = Math.sin(x * 0.16 + pha * 1.047) + Math.sin(x * 0.07 + y * 0.5 - pha * 1.047);
      let i =
        s < 0.3
          ? loang > 1.2
            ? 5
            : loang > 0.3
              ? 4
              : loang > -1
                ? 3
                : 2
          : q < 4
            ? 5
            : q < 10
              ? 4
              : bam(soi, 8) > 0.45
                ? 3
                : 2;
      if (m > 0.86) i = Math.max(1, i - 2);
      if (y < 9 + rang + 5 * m * m) i = 5; // mặt hồ úp: bọt trắng
      const tan = s > 0.93 ? (1 - s) / 0.07 : 1;
      t.px(x, y, NUOC[i], Math.round(225 * Math.max(0.2, tan)));
    }
  }
  // cá lân tinh bơi vòng trong hồ treo
  for (let k = 0; k < 4; k++) {
    const g = ((k * 6 + pha) / 24) * T2;
    const x = cx + Math.cos(g) * 44;
    const y = 20 + Math.sin(g) * 5;
    const h = Math.sin(g) > 0 ? 1 : -1;
    for (let a = -4; a <= 4; a++)
      for (let b = -1; b <= 1; b++)
        if (Math.abs(b) < 2 - Math.abs(a) / 3) t.px(x + a, y + b, a * h < -2 ? LAN[2] : LAN[1]);
    for (const b of [-2, -1, 1, 2]) t.px(x + h * (4 + Math.abs(b) / 2), y + b, LAN[1]);
    t.px(x - h * 3, y - 1, MUC);
  }
  // giọt nước bay lên quanh cột
  for (let k = 0; k < 26; k++) {
    const q = (bam(k, 1) + (1 - pha / 6)) % 1;
    const x = cx + (bam(k, 2) - 0.5) * (50 + 60 * (1 - q));
    const y = 16 + q * 84;
    if (!t.dac(Math.round(x), Math.round(y)))
      hop(
        t,
        Math.round(x),
        Math.round(y),
        Math.round(x) + (k & 1),
        Math.round(y) + 1 + (k % 3 === 0 ? 1 : 0),
        NUOC[k % 2 ? 5 : 4],
      );
  }
  return t;
}

/** Gợn sóng quanh vật nhô khỏi nước. */
function gon(i) {
  const t = new Tranh(72, 24);
  for (const [k, a] of [
    [i / 3, 1 - i / 3],
    [(i + 1.5) / 3, 1 - (i + 1.5) / 3],
  ]) {
    if (a <= 0) continue;
    const rx = 18 + 16 * k;
    for (let g = 0; g < 220; g++) {
      const p = (g / 220) * Math.PI * 2;
      if (bam(g >> 3, i, 3) > 0.8) continue;
      t.px(36 + Math.cos(p) * rx, 12 + Math.sin(p) * rx * 0.31, NUOC[5], Math.round(150 * a));
    }
  }
  return t;
}

/** Lửa trong hốc mắt rồng, sáng tối theo nhịp. */
function matRong(pha) {
  const t = new Tranh(20, 20);
  const R = [5, 7.5, 9.5, 7.5][pha];
  for (let y = 0; y < 20; y++)
    for (let x = 0; x < 20; x++) {
      const d = Math.hypot(x + 0.5 - 10, y + 0.5 - 10);
      if (d < 2.4) t.px(x, y, LAN[3]);
      else if (d < R) t.px(x, y, LAN[1], Math.round(150 * (1 - d / R)) + 30);
    }
  return t;
}

export const VAT = {
  mat_rong: { khung: [0, 1, 2, 3].map(matRong), neo: [10, 10] },
  xuong_rong: { khung: [xuongRong(0.5)], neo: [186, 136] },
  pho_chim: { khung: [0, 0.5].map(phoChim), neo: [112, 75] },
  nha_a: { khung: [0, 1].map((s) => nhaNgap(38, 0.3, 7, s)), neo: [44, 36] },
  nha_b: { khung: [0, 1].map((s) => nhaNgap(28, 0, 21, s)), neo: [34, 31] },
  cong: { khung: [congPhuong()], neo: [52, 74] },
  thuyen: { khung: [thuyen()], neo: [32, 40] },
  den: { khung: [0, 1, 2, 3].map(denPho), neo: [12, 36] },
  nuoc_nguoc: { khung: [0, 1, 2, 3, 4, 5].map(nuocNguoc), neo: [86, 100] },
  gon: { khung: [0, 1, 2].map(gon), neo: [36, 12] },
};
