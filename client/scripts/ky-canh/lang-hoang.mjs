// Kỳ cảnh Lang Hoang (QUYET_DINH_M3 mục 104.3; #2964): trăng lớn nhô khỏi hồ, tượng sói đá hú trăng, cột đá treo. Vẽ ở nửa cỡ (1 điểm = 2 px trong game). Bố cục ở `bo-cuc-lang-hoang.ts`.
import { Tranh, bam, tron } from "../canh-quan/net.mjs";
import { hop, vien } from "./net-chung.mjs";

const DA = [0x161c2c, 0x263147, 0x3b4a66, 0x57698a, 0x86a0be, 0xcfe2f0]; // đá xanh sẫm của tượng sói, cạnh sáng ăn ánh trăng (tách khỏi đá tảng xám của vùng)
const CAT = [0x3a2622, 0x5e3f33, 0x8a6048, 0xb08460, 0xd0a87c, 0xecd0a4]; // sa thạch của cột treo
const TRANG = [0x8d93b0, 0xb0b5c8, 0xd2d3d6, 0xebe6d4, 0xfbf5df, 0xffffff];
const CO = [0x5e5a34, 0x857c46, 0xb0a362, 0xd8cc9c];
const LAM = [0x3a5c86, 0x7fb0dc, 0xd4ecff];
const MUC = 0x17161e;
const kep = (v, n) => Math.max(0, Math.min(n, Math.round(v)));

/** Nhiễu mềm 0..1 (nội suy lưới băm). */
function nhieu(x, y, s) {
  const i = Math.floor(x);
  const j = Math.floor(y);
  const m = (t) => t * t * (3 - 2 * t);
  const u = m(x - i);
  const v = m(y - j);
  const a = bam(i, j, s) * (1 - u) + bam(i + 1, j, s) * u;
  const b = bam(i, j + 1, s) * (1 - u) + bam(i + 1, j + 1, s) * u;
  return a * (1 - v) + b * v;
}

const R = 62; // bán kính trăng
const CAO = 98; // đỉnh trăng tới mặt nước
const HO = [
  [-22, -20, 13],
  [16, -34, 9],
  [27, -4, 15],
  [-6, 8, 8],
  [-38, 8, 9],
  [2, -50, 5],
  [-14, 27, 11],
  [42, -26, 5],
  [-44, -14, 5],
];
/** Trăng: đĩa sáng có biển tối loang và hố tròn; đáy chìm dưới mặt nước. */
function trang() {
  const t = new Tranh(R * 2 + 2, CAO + 1);
  const c = R + 1;
  for (let y = 0; y <= CAO; y++)
    for (let x = 0; x < t.w; x++) {
      const dx = x + 0.5 - c;
      const dy = y + 0.5 - c;
      const r = Math.hypot(dx, dy) / R;
      if (r > 1) continue;
      let l = 4.1 - Math.max(0, (dx + dy) / R) * 0.9 - r ** 6 * 0.9;
      const bien = nhieu(dx / 21 + 9, dy / 17 + 4, 3) * 0.7 + nhieu(dx / 8, dy / 8, 8) * 0.3;
      if (bien > 0.54) l -= 1.25;
      for (const [hx, hy, hr] of HO) {
        const d = Math.hypot(dx - hx, dy - hy) / hr;
        if (d < 0.8) l -= 0.75 - ((dx - hx + dy - hy) / hr) * 0.4;
        else if (d < 1) l += dx - hx + dy - hy > 0 ? 0.9 : -0.6;
        else if (d < 1.9 && bam(Math.floor((Math.atan2(dy - hy, dx - hx) + 4) * 5), hr) > 0.72)
          l += 0.5;
      }
      if (r > 0.965) l = 5;
      l += ((x + y) & 1 ? 0.14 : -0.14) + (bam(x >> 1, y >> 1, 4) - 0.5) * 0.3;
      let m = TRANG[kep(l, 5)];
      const q = (CAO - y) / 20; // sát mặt nước ngả xanh
      if (q < 1) m = tron(m, LAM[1], (1 - q) * 0.45);
      if (CAO - y < 3) m = LAM[2];
      t.px(x, y, m);
    }
  return t;
}
/** Quầng trăng: vành mờ quanh đĩa, tan dần. */
function vang() {
  const n = R + 24;
  const t = new Tranh(n * 2, n + CAO - R);
  for (let y = 0; y < t.h; y++)
    for (let x = 0; x < t.w; x++) {
      const d = Math.hypot(x + 0.5 - n, y + 0.5 - n) - R;
      if (d < -2 || d > 23) continue;
      const bac = Math.floor(d / 6 + ((x + y) & 1 ? 0.25 : -0.25));
      t.px(x, y, TRANG[4], [120, 78, 44, 20][Math.max(0, Math.min(3, bac))]);
    }
  return t;
}
/** Vệt trăng trên nước: các vạch ngang so le, hẹp dần về phía người xem, đổi chỗ theo khung. */
function vetTrang(k) {
  const t = new Tranh(128, 24);
  for (let y = 0; y < 24; y++) {
    if (y % 3 === 2) continue;
    const v = y / 24;
    const nua = 60 * (1 - v * 0.45);
    const h = Math.floor(y / 3);
    for (let x = 0; x < 128; x++) {
      const d = Math.abs(x + 0.5 - 64 - Math.sin(h * 1.7 + k * 1.57) * 4) / nua;
      if (d > 1) continue;
      const b = bam(Math.floor((x + h * 5 + k * 3) / 9), h, 6);
      if (b < 0.18 + d * 0.5 + v * 0.18) continue;
      t.px(x, y, d < 0.4 ? TRANG[4] : LAM[2], Math.round((225 - 110 * d) * (1 - v * 0.55)));
    }
  }
  return t;
}

const da = (seed) => (x, y, s) =>
  DA[
    kep(
      0.4 +
        s * 4.7 +
        (nhieu(x / 5, y / 4, seed) - 0.5) * 1.5 -
        (Math.abs(nhieu(x / 9, y / 7, seed + 5) - 0.5) < 0.025 ? 1.6 : 0),
      5,
    )
  ];
/** Chỏm cỏ khô trên mặt đá: từ `y` xuống vài điểm, tua lệch. */
function coKho(t, x0, x1, yTren, seed) {
  for (let x = x0; x <= x1; x++) {
    const y = Math.round(yTren(x));
    const h = 2 + Math.floor(bam(x, seed) * 5);
    for (let k = -1; k < h; k++) t.px(x, y + k, CO[k < 0 ? 3 : k === 0 ? 2 : k < h - 1 ? 1 : 0]);
    if (bam(x, seed, 2) > 0.7) t.px(x, y - 2, CO[2]);
  }
}

/** Tượng sói ngồi hú, quay về phía trăng (phải); `sang` = nhịp sáng của mắt và trăng khuyết trên bệ. */
function soi(sang) {
  const t = new Tranh(82, 112);
  // bệ: khối đá đẽo hai bậc
  for (const [a, b, y0, y1, s] of [
    [10, 71, 95, 109, 3],
    [13, 68, 84, 95, 9],
  ])
    hop(t, a, y0, b, y1, (x, y) => {
      if (y === y0) return DA[5];
      if ((x === a || x === b) && bam(y, s) > 0.6) return null;
      const u = (x - a) / (b - a);
      const nut = Math.abs(nhieu(x / 7, y / 5, s) - 0.5) < 0.035;
      return DA[
        kep(3.8 - u * 1.9 - (y === y1 ? 1.4 : 0) - (nut ? 1.4 : 0) + (y === y0 + 1 ? 0.6 : 0), 5)
      ];
    });
  // đuôi, thân, chân, cổ, đầu
  const ve = (ong, seed, o) => t.khoi(ong, da(seed), o);
  ve(
    [
      [17, 79, 5.5, 8, 70, 4.5],
      [8, 70, 4.5, 7, 60, 2],
    ],
    5,
    { dinh: 1.5, day: 5 },
  );
  ve(
    [
      [47, 62, 5, 49, 80, 3.6],
      [49, 81, 3.8, 53, 82, 3],
    ],
    8,
    { dinh: 1.2, day: 5 },
  );
  ve(
    [
      [28, 69, 15.5],
      [30, 64, 13, 45, 47, 13],
      [45, 47, 13, 51, 33, 9.5],
      [51, 33, 9, 55, 24, 8],
    ],
    12,
    { dinh: 2.4, day: 11 },
  );
  ve(
    [
      [30, 72, 10, 36, 79, 6],
      [36, 81, 4, 44, 82, 3],
    ],
    15,
    { dinh: 1.6, day: 7 },
  );
  ve(
    [
      [54, 57, 6, 57, 80, 3.9],
      [57, 81, 4, 62, 82, 3],
    ],
    18,
    { dinh: 1.3, day: 5 },
  );
  // tai cụp về sau
  t.da(
    [
      [48, 25],
      [38, 15],
      [53, 17],
    ],
    (x, y) => DA[x + y < 62 ? 4 : 2],
  );
  ve(
    [
      [55, 22, 8],
      [58, 18, 6, 67, 5, 2.6],
    ],
    21,
    { dinh: 1.4, day: 6 },
  );
  ve([[61, 24, 3.2, 72, 14, 1.8]], 24, { dinh: 1, day: 3 });
  t.da(
    [
      [52, 21],
      [46, 9],
      [58, 15],
    ],
    (x, y) => DA[x < 51 + (y - 9) * 0.3 ? 5 : 2],
  );
  // khoang miệng, nanh, mũi, mắt
  t.da(
    [
      [62, 20],
      [69, 8],
      [72, 12],
      [64, 21],
    ],
    MUC,
  );
  for (const [x, y] of [
    [69, 10],
    [70, 12],
  ])
    t.px(x, y, DA[5]);
  hop(t, 67, 3, 69, 4, MUC);
  t.net(
    [
      [56, 17],
      [59, 14],
    ],
    MUC,
  );
  t.px(58, 16, tron(LAM[1], LAM[2], sang));
  t.px(57, 17, tron(LAM[0], LAM[2], sang));
  // bờm: từng lớp lông đẽo nhọn dọc cổ và ức
  for (let i = 0; i < 26; i++) {
    const v = i / 25;
    const x = 46 + bam(i, 1) * 14 - v * 6;
    const y = 30 + v * 30 + bam(i, 2) * 3;
    const d = 4 + bam(i, 3) * 3;
    if (!t.dac(Math.round(x), Math.round(y))) continue;
    t.net(
      [
        [x, y],
        [x + 1.5, y + d],
      ],
      DA[1],
    );
    t.net(
      [
        [x - 1, y],
        [x + 0.5, y + d - 1],
      ],
      DA[5],
    );
  }
  // lông gáy lởm chởm
  for (let i = 0; i < 7; i++) {
    const x = 44 - i * 3.6;
    const y = 27 + i * 5.2;
    t.da(
      [
        [x + 4, y - 2],
        [x - 4, y + 1],
        [x + 3, y + 6],
      ],
      DA[4],
    );
  }
  // trăng khuyết khắc giữa bệ
  for (let y = 86; y <= 96; y++)
    for (let x = 34; x <= 47; x++)
      if (Math.hypot(x - 40, y - 91) < 5 && Math.hypot(x - 42.2, y - 89.8) > 4)
        t.px(x, y, tron(LAM[0], LAM[2], 0.25 + sang * 0.75));
  coKho(t, 11, 19, () => 95, 3);
  coKho(t, 62, 70, () => 95, 6);
  return vien(t, MUC);
}

/** Cột đá treo: bó thớ đá dài ngắn khác nhau (giữa dài nhất), đầu phủ cỏ khô, rễ rủ, đá vụn lơ lửng quanh mũi. */
function cotTreo(w, h, seed) {
  const t = new Tranh(w + 10, h + 12);
  const x0 = 5;
  const cx = x0 + w / 2;
  const tren = (x) => 5 + ((x + 0.5 - cx) / (w / 2)) ** 2 * 5 + bam(x >> 2, seed) * 2;
  // chia thớ rộng 3-6 điểm; mỗi thớ một tông, một độ dài, các khớp ngang riêng
  let k = 0;
  for (let a = x0; a < x0 + w; k++) {
    const r = Math.min(3 + Math.floor(bam(k, seed) * 4), x0 + w - a);
    const u = (a + r / 2 - cx) / (w / 2);
    const dai = h * (1 - Math.abs(u) ** 1.35 * 0.82) * (0.84 + bam(k, seed, 1) * 0.16);
    const nhip = 13 + Math.floor(bam(k, seed, 2) * 9);
    const lech = Math.floor(bam(k, seed, 3) * nhip);
    for (let x = a; x < a + r; x++)
      for (let y = Math.round(tren(x)); y < 5 + dai; y++) {
        if (5 + dai - y < Math.abs(x + 0.5 - a - r / 2) * 1.6) continue; // mũi thớ vát nhọn
        let l = 3.3 - u * 1.7 + (bam(k, seed, 4) - 0.5) * 1.3 - ((y - 5) / h) * 1.3;
        if (x === a) l += 0.9;
        else if (x === a + r - 1) l -= 1.1;
        const j = (y + lech) % nhip;
        if (j === 0) l -= 1.3;
        else if (j === 1) l += 0.7;
        t.px(x, y, CAT[kep(l + (nhieu(x / 3, y / 5, seed) - 0.5) * 0.8, 5)]);
      }
    a += r;
  }
  coKho(t, x0, x0 + w - 1, tren, seed);
  for (const q of [-0.62, 0.12, 0.66]) {
    const x = cx + (q * w) / 2;
    const d = 9 + bam(Math.round(q * 9), seed) * 12;
    for (let y = 9; y < 9 + d; y++) t.px(x + Math.sin(y * 0.4 + q * 5), y, CO[y % 3 ? 0 : 1]);
  }
  for (const [q, v, r] of [
    [-0.7, 0.86, 2.4],
    [0.56, 0.93, 1.8],
    [0.8, 0.72, 1.5],
  ])
    t.khoi([[cx + (q * w) / 2, h * v + 5, r]], (x, y, s) => CAT[kep(1 + s * 3.5, 5)], { day: 3 });
  return vien(t, MUC);
}
function bongCot() {
  const t = new Tranh(44, 16);
  for (let y = 0; y < 16; y++)
    for (let x = 0; x < 44; x++) {
      const d = Math.hypot((x + 0.5 - 22) / 22, (y + 0.5 - 8) / 8);
      if (d + (bam(x >> 1, y >> 1, 2) - 0.5) * 0.12 < 1) t.px(x, y, MUC, d < 0.7 ? 100 : 55);
    }
  return t;
}

export const VAT = {
  trang: { khung: [trang()], neo: [R + 1, CAO] },
  vang: { khung: [vang()], neo: [R + 24, CAO + 24 - 1] },
  vet_trang: { khung: [0, 1, 2, 3].map(vetTrang), neo: [64, 0] },
  soi: { khung: [0, 0.5, 1, 0.5].map(soi), neo: [41, 109] },
  cot_lon: { khung: [cotTreo(38, 78, 4)], neo: [24, 84] },
  cot_nho: { khung: [cotTreo(24, 48, 11)], neo: [17, 54] },
  bong_cot: { khung: [bongCot()], neo: [22, 8] },
};
