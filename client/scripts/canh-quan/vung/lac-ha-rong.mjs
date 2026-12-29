// Đồ cảnh cho năm khu mới của Lạc Hà mở rộng (QUYET_DINH_M3 mục 131, #3483): vườn đào, hồ sen, đồi đá, cổ miếu, rừng hoè.
// CHỜ người dùng duyệt bố cục (KC-28/29) và hình: game chưa đọc, không tờ nào vào `client/public/`.
// Chỉ vẽ món Lạc Hà CHƯA có; đào, hoè, tùng, đá, lau nhỏ dùng lại `HINH` của `lac-ha.mjs`. Cỡ theo px nhìn (ô 16), game phóng x2; mọi điểm ảnh đặc hẳn.
import { bam, tong, Tranh, tron } from "../net.mjs";
import { kho } from "./ho-lam-hai.mjs";
import { phan, vo } from "./u-hung-linh.mjs";

const { abs, ceil, floor, hypot, max, min, PI, round, sin, sqrt } = Math;
const VIEN = 0x1e1a1c;
const NEN_TOI = 0x5c8244;
const GO = [0x2c1c1a, 0x4a322a, 0x70503c, 0x987454, 0xc49e76];
const TRE = [0x4c4420, 0x7c7032, 0xa89a4a, 0xccc070, 0xe8e0a0];
const RA = [0x5a4020, 0x86642e, 0xb08c44, 0xd2b066, 0xecd498]; // rạ, nan tre khô
const REU = [0x2c4a24, 0x46702e, 0x6a983c, 0x98c058, 0xcce488];
const LA = [0x24441f, 0x35642a, 0x4f8638, 0x76a84a, 0xa8cc68, 0xd2e894];
const DA = [0x3a363a, 0x5c5856, 0x827c74, 0xa8a096, 0xcac2b4, 0xeae4d6];
const NGOI = [0x343842, 0x505662, 0x727a86, 0x98a2aa, 0xc2cacc];
const VOI = [0x74685c, 0x9c8e7c, 0xc4b69e, 0xe0d4bc, 0xf2ead6]; // tường vôi ố
const SON = [0x4e2420, 0x7c3a30, 0xa45444, 0xc47a62]; // cột sơn đỏ bạc màu
const DONG = [0x26302c, 0x3e4e44, 0x5e7662, 0x86a084, 0xb8ccaa]; // đồng gỉ xanh
const LA_SEN = [0x1f4a3c, 0x2f6a4c, 0x468a5c, 0x68a870, 0x98c88c, 0xc8e4b0];
const DAO = [
  [0x7e3050, 0xb84e78, 0xe47ca0, 0xf6a6be, 0xfcd2de, 0xfff2f2],
  [0x8a7068, 0xb89e8e, 0xdcc8b2, 0xf2e6d2, 0xfcf8ec, 0xffffff],
];
const QUA = [0xa83c40, 0xe4745c, 0xf8a878, 0xffdca8];
const HOE = [
  [0x1e3a20, 0x2f5a2c, 0x477c38, 0x6a9e48, 0x98c060, 0xc6de88],
  [0x2c4422, 0x46682e, 0x688c3c, 0x90b050, 0xbccf70, 0xf0ecc0],
];
const HOA = [
  [[0, 0], [1, 0], [0, 1, 1]],
  [[0, 0], [1, 0], [0, -1], [1, 1, 1]],
  [[0, 0], [0, 1, 1]],
]; // prettier-ignore

/** Bóng tiếp đất: đốm đặc so le ở mép, chỉ vào chỗ trống. */
function bong(v, cx, cy, rx, ry, c = NEN_TOI) {
  for (let y = floor(cy - ry); y <= cy + ry; y++)
    for (let x = floor(cx - rx); x <= cx + rx; x++) {
      const d = ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2;
      if (d >= 1 || !v.s.inside(x, y) || v.s.alpha(x, y)) continue;
      if (d < 0.5 || (x + y) % 2 === 0) v.px(x, y, c);
    }
}
function chanCo(v, ds, y0) {
  for (const x of ds)
    for (const [a, b, c] of [
      [0, 0, 1],
      [0, -1, 2],
      [1, 0, 2],
      [2, -1, 3],
      [2, 0, 1],
      [1, -2, 3],
    ])
      // prettier-ignore
      if (v.s.inside(x + a, y0 + b)) v.px(x + a, y0 + b, REU[c]);
}
function rung(v, ds, C) {
  ds.forEach(([x, y], i) => {
    if (v.s.inside(x, y) && !v.dac(x, y)) v.px(x, y, C[i % C.length]);
  });
}
/** Khối hộp: cạnh trên và trái bắt sáng, phải và dưới khuất. */
function hop(v, x0, y0, x1, y1, R, hat = 1) {
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) {
      const l = y === y0 || x === x0 ? 0.88 : x === x1 ? 0.22 : y === y1 ? 0.34 : 0.62;
      v.px(x, y, tong(R, l + (bam(x, y >> 1, hat) - 0.5) * 0.14));
    }
}
/** Đốm hoa năm cánh rõ nhuỵ rải trên mặt sáng của tán. */
function bongHoa(v, cum, H, hat, nhuy) {
  cum.forEach(([cx, cy, rx, ry], i) => {
    for (let k = 0; k < 4; k++) {
      const x = round(cx + (bam(k, i, hat + 3) - 0.6) * rx * 1.3);
      const y = round(cy + (bam(k, i, hat + 9) - 0.7) * ry * 1.2);
      if (!v.dac(x, y)) continue;
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (v.dac(x + a, y + b)) v.px(x + a, y + b, H[5]); // prettier-ignore
      v.px(x, y, nhuy);
    }
  });
}
/** Trái đào: hai tông má đỏ, một điểm sáng, một lá. */
function quaDao(v, x, y) {
  for (const [a, b, c] of [[0, -1, 3], [1, -1, 2], [-1, 0, 3], [0, 0, 2], [1, 0, 1], [2, 0, 1], [-1, 1, 2], [0, 1, 1], [1, 1, 1], [2, 1, 0], [0, 2, 0], [1, 2, 0]]) v.px(x + a, y + b, QUA[c]); // prettier-ignore
  v.px(x + 1, y - 2, LA[3]);
}

// ------------------------------------------------------------------ VƯỜN ĐÀO
/** Đào cổ thụ: thân vặn thấp, cành vươn ngang rất xa phải kê cọc chống, hoa phủ thành mái. */
function daoCoThu(m, d) {
  const v = new Tranh(64, 64);
  const H = DAO[m];
  const h = d ? -1 : 1;
  const X = (x) => 32 + h * (x - 32);
  const o = (ds) => ds.map(([a, b, r, c, e, q]) => [X(a), b, r, X(c), e, q]);
  const c = (ds) => ds.map(([a, b, r, q]) => [X(a), b, r, q]);
  v.tan(c([[30, 24, 20, 9], [49, 31, 10, 6], [13, 30, 9, 6]]), H.slice(0, 3), { hat: 5, dauLa: HOA }); // prettier-ignore
  phan(v, (t) =>
    t.khoi(
      o([[29, 59, 7, 26, 49, 5.4], [26, 49, 5.2, 34, 40, 4.4], [34, 40, 4, 48, 34, 2.4], [48, 34, 2.2, 57, 33, 1.3], [27, 48, 3.8, 15, 38, 2.2], [15, 38, 2, 7, 35, 1.2], [33, 41, 3.4, 29, 26, 2], [25, 61, 3, 13, 62.6, 1], [34, 61, 3, 46, 62.6, 1]]), // prettier-ignore
      (x, y, s) => {
        const van = sin(x * 1.1 + sin(y * 0.3) * 2.4 + y * 0.5) > 0.74 ? -0.2 : 0;
        const reu = s > 0.5 && sin(x * 0.4 + y * 0.34) > 0.72;
        return tong(reu ? REU : GO, s * 0.96 + van + (bam(x, y >> 2, 5) - 0.5) * 0.14);
      },
      { dinh: 1, day: 5 },
    ),
  );
  // cọc chống cành: đòn tre ngả, buộc thừng
  for (const [a, b, e] of d
    ? [[52, 36, 55]]
    : [
        [52, 36, 55],
        [10, 38, 7],
      ])
    // prettier-ignore
    phan(v, (t) => {
      for (let y = b; y < 62; y++) {
        const x = round(X(a) + (h * (e - a) * (y - b)) / (62 - b));
        t.px(x, y, y % 7 === 0 ? TRE[1] : TRE[4]);
        t.px(x + 1, y, y % 7 === 0 ? TRE[0] : TRE[2]);
      }
      t.net([[X(a) - 2, b + 1], [X(a) + 3, b + 1]], RA[3]); // prettier-ignore
    });
  const cum = c(d ? [[9, 31, 7, 5], [56, 29, 7, 5.4], [18, 27, 9, 6], [45, 27, 8, 5.4], [33, 25, 7, 4.4], [12, 20, 9, 6.4], [49, 20, 10, 7], [30, 15, 12, 8], [21, 9, 9, 6], [41, 12, 9, 6]] : [[9, 30, 8, 5.6], [55, 28, 8, 6], [20, 25, 9, 6], [45, 25, 9, 6.4], [33, 27, 7, 4.4], [14, 18, 10, 7], [50, 17, 10, 7.4], [32, 17, 11, 7.4], [23, 9.6, 10, 6.6], [40, 9, 10.4, 6.6]]); // prettier-ignore
  phan(
    v,
    (t) => {
      t.tan(cum, H, { hat: 21 + d * 7, dauLa: HOA, la: 2.1, sangThem: 0.08 });
      bongHoa(t, cum, H, 21 + d * 7, m ? 0xe0a030 : H[1]);
    },
    { vien: tron(H[0], VIEN, 0.45) },
  );
  chanCo(v, [18, 40], 63);
  rung(v, Array.from({ length: 26 }, (_, i) => [round(4 + bam(i, d, 81) * 56), round(50 + bam(i, d, 83) * 13)]), [H[3], H[4], H[2]]); // prettier-ignore
  bong(v, 32, 61.4, 26, 2.6);
  return v;
}
/** Đào sai quả: tán lá xanh trĩu trái chín. */
function daoSaiQua(_m, d) {
  const v = new Tranh(32, 48);
  const h = d ? -1 : 1;
  const X = (x) => 16 + h * (x - 16);
  v.tan([[16, 23, 11, 7]], LA.slice(0, 3), { hat: 3 + d });
  phan(
    v,
    (t) =>
    t.khoi([[14, 46, 2.8, 17, 36, 2.1], [17, 36, 2, 9, 27, 1.2], [17, 36, 1.9, 25, 26, 1.2], [17, 34, 1.4, 16, 20, 0.8], [12, 46.4, 1.2, 8, 47, 0.6], [16, 46.4, 1.2, 21, 47, 0.6]].map(([a, b, r, c, e, q]) => [X(a), b, r, X(c), e, q]), vo(GO, 3 + d), { dinh: 0.4, day: 2.2 }), // prettier-ignore
  );
  const cum = (d ? [[7, 25, 6, 5], [25, 23, 6.2, 5.4], [16, 24, 6, 4.6], [10, 15, 7, 6], [22, 13.6, 7, 6], [15, 8, 7, 5.4]] : [[7, 23, 6.2, 5.2], [25, 25, 6, 5], [15, 25, 6, 4.4], [9.4, 13.6, 7, 6], [22, 15, 7.4, 6], [17, 7.6, 7, 5.2]]); // prettier-ignore
  phan(v, (t) => t.tan(cum, LA, { hat: 31 + d * 5, la: 2.4 }), { vien: tron(LA[0], VIEN, 0.5) });
  for (const [x, y] of [[6, 24], [12, 17], [21, 11], [25, 20], [17, 25], [9, 12], [27, 27], [17, 16], [15, 7]]) quaDao(v, X(x), y); // prettier-ignore
  quaDao(v, X(24), 45);
  chanCo(v, [X(9), X(19)], 47);
  bong(v, 16, 46.4, 10, 1.6);
  return v;
}
/** Giỏ nan đầy đào; dáng 1 là giỏ nghiêng, đào lăn ra. */
function gioDao(_m, d) {
  const v = new Tranh(16, 16);
  const nan = (x, y, l) => tong(RA, l + ((x + (y >> 1)) % 2 ? 0.14 : -0.12));
  if (d === 0) {
    v.net([[3, 7], [4, 3], [8, 1], [12, 3], [13, 7]], RA[1]); // prettier-ignore
    for (const [x, y] of [[4, 6], [11, 6], [8, 5], [6, 7], [9, 7]]) quaDao(v, x, y); // prettier-ignore
    for (let y = 8; y < 15; y++)
      for (let x = 2 + floor((y - 8) / 3); x < 14 - floor((y - 8) / 3); x++)
        v.px(x, y, y === 8 ? RA[4] : nan(x, y, 0.62 - (x - 8) * 0.045 - (y > 12 ? 0.16 : 0)));
  } else {
    for (let y = 4; y < 14; y++)
      for (let x = 0; x < 10; x++) {
        const q = hypot((x + 0.5 - 5.4) / 4.6, (y + 0.5 - 9) / 5);
        if (q < 1) v.px(x, y, x > 6 ? (x === 7 ? RA[4] : RA[0]) : nan(x, y, 0.8 - (y - 4) * 0.06));
      }
    for (const [x, y] of [[8, 9], [11, 11], [10, 7], [14, 13]]) quaDao(v, min(13, x), min(13, y)); // prettier-ignore
  }
  v.vien(VIEN);
  bong(v, 8, 14.6, 7.6, 1.4);
  return v;
}
/** Thang chữ A của người hái đào. */
function thangHai() {
  const v = new Tranh(16, 32);
  phan(v, (t) => t.net([[9, 5], [14, 28]], GO[1])); // prettier-ignore
  phan(v, (t) => {
    for (const [a, b] of [
      [6, 2],
      [10, 12],
    ])
      // prettier-ignore
      for (let y = 3; y < 31; y++) {
        const x = round(a + ((b - a) * (y - 3)) / 28);
        t.px(x, y, TRE[4]);
        t.px(x + 1, y, TRE[1]);
      }
    for (let y = 7; y < 30; y += 5) {
      const k = (y - 3) / 28;
      for (let x = round(6 - 4 * k); x <= round(10 + 2 * k) + 1; x++) {
        t.px(x, y, TRE[3]);
        t.px(x, y + 1, TRE[1]);
      }
    }
  });
  chanCo(v, [0, 12], 31);
  return v;
}
/** Rào tre thấp quanh vườn: ghép ngang liền nhau được. */
function raoTre(_m, d) {
  const v = new Tranh(32, 16);
  for (const y of [6, 11])
    for (let x = 0; x < 32; x++) {
      const [q, t] = [(x + y) % 11 === 0, y + (d && x > 14 && x < 25 ? round(sin((x - 14) / 3.5) * 1.6) : 0)]; // prettier-ignore
      v.px(x, t, q ? TRE[1] : TRE[4]);
      v.px(x, t + 1, q ? TRE[0] : TRE[2]);
    }
  for (let x = 1; x < 32; x += 6) {
    const dinh = 2 + floor(bam(x, d, 3) * 3) + (d && x === 19 ? 5 : 0);
    for (let y = dinh; y < 15; y++) {
      v.px(x, y, y === dinh ? TRE[4] : TRE[3]);
      v.px(x + 1, y, TRE[y % 5 === 0 ? 0 : 1]);
    }
    v.px(x, 7, RA[4]);
    v.px(x + 1, 7, RA[2]);
  }
  v.vien(VIEN);
  chanCo(v, [3, 14, 27], 15);
  return v;
}
/** Chòi canh vườn: sàn tre trên cọc, mái rạ dày. */
function choiVuon() {
  const v = new Tranh(48, 64);
  bong(v, 24, 60, 21, 3);
  for (const [x, y] of [
    [9, 57],
    [38, 57],
    [13, 53],
    [34, 53],
  ])
    // prettier-ignore
    phan(v, (t) => {
      for (let q = 26; q <= y + 3; q++) for (let a = 0; a < 3; a++) t.px(x + a, q, GO[3 - a]); // prettier-ignore
    });
  // lòng chòi tối, vách phên lửng
  for (let y = 27; y < 46; y++) for (let x = 12; x < 37; x++) if (!v.dac(x, y)) v.px(x, y, y < 32 ? 0x241a18 : 0x35261f); // prettier-ignore
  phan(v, (t) => {
    for (let y = 38; y < 47; y++)
      for (let x = 10; x < 39; x++)
        t.px(x, y, y === 38 ? RA[4] : tong(RA, 0.56 + ((floor(x / 2) + floor(y / 2)) % 2 ? 0.18 : -0.1) - (x - 24) * 0.008)); // prettier-ignore
    for (let y = 47; y < 51; y++)
      for (let x = 7; x < 42; x++) t.px(x, y, y === 47 ? TRE[4] : x % 4 === 0 ? TRE[0] : TRE[y === 50 ? 1 : 2]); // prettier-ignore
  });
  for (const [x, y] of [[17, 36], [21, 36], [19, 34], [29, 36]]) quaDao(v, x, y); // prettier-ignore
  // thang lên sàn
  phan(v, (t) => {
    for (const x of [19, 27]) for (let y = 50; y < 62; y++) t.px(x, y, TRE[3]); // prettier-ignore
    for (const y of [52, 55, 58, 61]) for (let x = 19; x < 28; x++) t.px(x, y, TRE[4]); // prettier-ignore
  });
  // mái rạ: lớp rạ xếp tầng, mép dưới tua rua
  phan(v, (t) => {
    for (let x = 1; x < 47; x++) {
      const u = (x + 0.5 - 24) / 23;
      const tren = 5 + max(0, abs(u) - 0.3) * 25;
      const duoi = 27 + (bam(x, 7) - 0.4) * 4 + abs(u) * 2;
      for (let y = ceil(tren); y <= duoi; y++) {
        const k = (y - 5) / 24;
        const lop = (y + round(abs(u) * 5)) % 6;
        t.px(x, y, tong(RA, 0.86 - k * 0.3 - u * 0.16 - (lop === 5 ? 0.3 : lop === 0 ? -0.1 : 0) + (bam(x, y >> 2, 9) - 0.5) * 0.34)); // prettier-ignore
      }
    }
  });
  phan(v, (t) => {
    for (let x = 16; x < 33; x++) for (let y = 3; y < 7; y++) t.px(x, y, x % 5 === 0 ? RA[0] : RA[y === 3 ? 4 : y === 6 ? 1 : 3]); // prettier-ignore
  });
  chanCo(v, [5, 14, 33, 41], 63);
  return v;
}

// ------------------------------------------------------------------ HỒ SEN (nằm trên ô nước)
/** Một lá sen nổi: đĩa dẹt khuyết một khía, gân toả, mép dưới có bóng nước. */
function laSen(v, cx, cy, rx, ry, hat) {
  const khia = bam(hat, 3) * PI * 2;
  for (let y = floor(cy - ry); y <= cy + ry + 1; y++)
    for (let x = floor(cx - rx); x <= cx + rx; x++) {
      const [a, b] = [(x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry];
      const q = hypot(a, b);
      if (q > 1) {
        if (hypot(a, (y - 0.5 - cy) / ry) < 1 && !v.dac(x, y)) v.px(x, y, 0x3a6c80);
        continue;
      }
      const g = Math.atan2(b, a);
      const lech = abs(Math.atan2(sin(g - khia), Math.cos(g - khia)));
      if (lech < 0.26 && q > 0.25) {
        if (!v.dac(x, y)) v.px(x, y, 0x3a6c80);
        continue;
      }
      const gan = abs(sin((g - khia) * 3.5)) < 0.17 && q > 0.2;
      const l = q < 0.16 ? 0.9 : q > 0.84 ? (b < 0 ? 0.8 : 0.3) : 0.6 - a * 0.1 - b * 0.16 + (gan ? 0.17 : 0); // prettier-ignore
      v.px(x, y, tong(LA_SEN, l));
    }
}
/** Lá đứng: vươn khỏi nước trên cuống, loe như cái ô. */
function laDung(v, x, y, day, r) {
  v.net([[x, y + 1], [x + 1, day]], LA_SEN[1]); // prettier-ignore
  phan(
    v,
    (t) => {
      for (let q = -r * 0.6; q <= r * 0.5; q++)
        for (let p = -r; p <= r; p++) {
          const k = hypot((p + 0.2) / r, q / (r * 0.56));
          if (k >= 1) continue;
          const vien = q > 0 && k > 0.62;
          t.px(x + p, y + q, tong(LA_SEN, vien ? 0.24 : 0.72 - (p / r) * 0.16 - (k < 0.24 ? 0.24 : 0) + (abs(sin(Math.atan2(q, p) * 3)) < 0.2 ? 0.14 : 0))); // prettier-ignore
        }
    },
    { vien: 0x163a34 },
  );
}
/** Bông sen: `no` 0 búp, 1 hé, 2 nở lộ gương vàng. */
function hoaSen(v, x, y, day, H, no) {
  v.net([[x, y + 2], [x, day]], LA_SEN[2]); // prettier-ignore
  const D = [
    ["..4..", ".453.", ".443.", ".332.", "..2.."],
    ["...4...", ".4.5.3.", ".45543.", "3445432", ".33322.", "..221.."],
    ["....5....", ".4.454.3.", ".44yyy33.", "4454y5432", "344554322", ".3344322.", "...221..."],
  ][no]; // prettier-ignore
  phan(
    v,
    (t) =>
      D.forEach(
        (hang, j) =>
        [...hang].forEach((c, i) => c !== "." && t.px(x - (hang.length >> 1) + i, y - D.length + 2 + j, c === "y" ? 0xf4c84c : H[+c])), // prettier-ignore
      ),
    { vien: tron(H[0], VIEN, 0.35) },
  );
}
/** Cụm sen dày: lá nổi, lá đứng, hoa cao thấp. */
function senNoi(m, d) {
  const v = new Tranh(32, 32);
  const H = DAO[m];
  const NOI = [
    [[8, 22, 7, 4], [23, 25, 7.4, 4.2], [15, 28, 5, 2.8], [25, 17, 5.4, 3], [13, 15.4, 5, 2.8]],
    [[10, 26, 8, 4.4], [24, 21, 7, 4], [23, 28, 5, 2.8], [8, 17, 6, 3.2], [18, 14, 4.6, 2.6]],
    [[16, 26, 9, 5], [5.6, 20, 5, 2.8], [26, 19, 5.4, 3], [15, 16, 5.6, 3]],
  ][d]; // prettier-ignore
  [...NOI].sort((a, b) => a[1] - b[1]).forEach((l, i) => laSen(v, ...l, i + d * 7));
  const DUNG = [
    [[21, 11, 20, 5], [7, 14, 21, 5]],
    [[12, 9, 18, 5.4], [25, 13, 22, 4.6]],
    [[8, 11, 19, 5], [23, 9, 18, 5], [15, 18, 25, 4.6]],
  ][d]; // prettier-ignore
  for (const l of DUNG) laDung(v, ...l);
  const BONG = [
    [[14, 9, 20, 2], [27, 17, 23, 1], [3, 22, 25, 0]],
    [[19, 17, 25, 2], [5, 11, 19, 1], [28, 8, 14, 0]],
    [[16, 7, 16, 1], [26, 21, 26, 2], [5, 24, 27, 0]],
  ][d]; // prettier-ignore
  for (const [x, y, q, no] of BONG) hoaSen(v, x, y, q, H, no);
  return v;
}
/** Vài lá nổi rời, rìa đám sen. */
function laNoi(_m, d) {
  const v = new Tranh(32, 16);
  const DS = [
    [[8, 9, 6, 3.4], [21, 6, 5, 2.8], [25, 12, 5, 2.8]],
    [[13, 6, 6, 3.2], [5, 12, 4, 2.2], [24, 10, 6, 3.4]],
  ][d]; // prettier-ignore
  DS.forEach((l, i) => laSen(v, ...l, i + 31 + d * 5));
  return v;
}
/** Thuyền nan hái sen: lòng thuyền chất bó sen, một mái chèo gác ngang. */
function thuyenSen() {
  const v = new Tranh(64, 32);
  // gợn nước ôm mạn thuyền
  for (let x = 5; x < 60; x++) if (bam(x >> 1, 9) < 0.75) v.px(x, 27 - round(((x - 32) / 28) ** 2 * 6), 0xc4e2e8); // prettier-ignore
  phan(v, (t) => {
    for (let x = 2; x < 62; x++) {
      const u = (x + 0.5 - 32) / 30;
      const mep = 16 - abs(u) ** 3 * 8;
      const sau = 13 + abs(u) ** 3 * -7;
      const day = 26 - u * u * 11;
      for (let y = round(sau); y <= day; y++) {
        const long = y < mep + 1 && abs(u) < 0.86;
        const vanh = y === round(sau) || abs(y - mep - 1) < 1;
        t.px(x, y, vanh ? RA[4] : long ? GO[0] : tong(RA, 0.62 - (y - mep) * 0.05 - u * 0.12 + ((floor(x / 2) + floor(y / 2)) % 2 ? 0.1 : -0.12))); // prettier-ignore
      }
    }
  });
  // bó sen trong lòng thuyền
  for (const [x, y, r] of [[21, 11, 5], [28, 9, 5], [36, 11, 5]]) laDung(v, x, y, 15, r); // prettier-ignore
  for (const [x, y, no] of [[24, 7, 1], [32, 6, 2], [40, 9, 0], [18, 8, 0]]) hoaSen(v, x, y, 14, DAO[0], no); // prettier-ignore
  phan(v, (t) => {
    t.net([[43, 14], [58, 22]], GO[4]); // prettier-ignore
    t.net([[43, 15], [58, 23]], GO[2]); // prettier-ignore
    for (let q = 0; q < 6; q++) t.net([[55 + q, 21 + (q >> 1)], [55 + q, 24 + (q >> 1)]], GO[3]); // prettier-ignore
  });
  return v;
}

// ------------------------------------------------------------------ ĐỒI ĐÁ VÂN MỘNG
/** Đá vân mây: khối đá mòn nước, vân trắng cuộn từng lớp như mây trôi ngang thân. */
function daVan(t, ong, hat, { reu = 0.5 } = {}) {
  const dinh = min(...ong.map(([, b, r, , e = b]) => min(b, e) - r));
  t.khoi(
    ong,
    (x, y, s, f) => {
      // vân: đường đồng mức của một trường méo, thưa dày không đều, đứt quãng
      const w = sin(x * 0.11 + hat) * 4 + sin(x * 0.23 - y * 0.13 + hat * 2) * 2.6;
      const u = (y + w) * 0.62 + sin((y + w) * 0.21 + hat) * 2.4;
      const lop = ((u % 7) + 7) % 7;
      const hien = sin(x * 0.19 + floor(u / 7) * 2.3 + hat) > -0.35;
      const n = (bam(x >> 1, y >> 1, hat) - 0.5) * 0.1;
      if (y - dinh < 9 * reu + sin(x * 0.6 + hat) * 2.4 && s > 0.42) return tong(REU, s * 0.94 + n);
      if (hien && lop < 0.8 && f > 1.6) return DA[s > 0.55 ? 5 : 3];
      return tong(
        DA,
        s * 0.92 + n - (hien && lop > 6.1 ? 0.15 : 0) + (floor(u / 7) % 2 ? 0.05 : -0.03),
      );
    },
    { dinh: 1.4, day: 8 },
  );
}
function daVanMay(_m, d) {
  const v = new Tranh(64, 64);
  const KHOI = [
    [[[44, 31, 8, 50, 40, 9], [44, 48, 13, 51, 50, 9]], [[25, 13, 7, 17, 24, 9], [28, 24, 9, 23, 46, 16], [12, 49, 8, 14, 38, 7]], [[42, 54, 6, 51, 55, 5]]],
    [[[23, 29, 7, 15, 38, 8], [22, 46, 12, 15, 50, 9]], [[44, 11, 5, 38, 21, 8], [47, 27, 9, 41, 45, 15], [53, 50, 7, 52, 40, 5]], [[13, 56, 4.6, 24, 55, 6]]],
  ][d]; // prettier-ignore
  KHOI.forEach((ong, i) => phan(v, (t) => daVan(t, ong, 3 + i * 4 + d * 11, { reu: i === 2 ? 0.2 : 0.6 }))); // prettier-ignore
  chanCo(v, [6, 20, 34, 52], 63);
  bong(v, 32, 61, 29, 2.6);
  return v;
}
/** Đá xếp chồng chênh vênh: viên to dưới, viên nhỏ trên, khe hở trời. */
function daChong(_m, d) {
  const v = new Tranh(32, 48);
  const DS = [
    [[[9, 39, 6, 23, 40, 6.4]], [[13, 28, 4.6, 21, 27, 5]], [[13, 19.4, 3, 17, 19, 3.6]], [[17, 11, 3, 18, 10, 2.8]]],
    [[[12, 38, 7.4, 20, 40, 6.6]], [[10, 25, 4, 24, 26.6, 4.4]], [[18, 14, 5.4, 17, 16, 5]]],
  ][d]; // prettier-ignore
  DS.forEach((ong, i) => phan(v, (t) => daVan(t, ong, 7 + i * 5 + d * 3, { reu: i ? 0.2 : 0.35 })));
  chanCo(v, [2, 13, 26], 47);
  bong(v, 16, 45.6, 14, 1.9);
  return v;
}
/** Tùng ôm đá: rễ bò quanh tảng đá, thân ngả ra ngoài, tán xếp lớp dẹt như mây. */
function tungOmDa(_m, d) {
  const v = new Tranh(64, 64);
  const h = d ? -1 : 1;
  const X = (x) => 32 + h * (x - 32);
  const T = [0x16302a, 0x20463a, 0x31624a, 0x4c8258, 0x78a670, 0xaccc90];
  phan(v, (t) => daVan(t, [[X(21), 47, 12, X(37), 51, 10]], 5 + d * 6, { reu: 0.3 }));
  phan(
    v,
    (t) =>
    t.khoi([[22, 37, 4, 27, 28, 3.2], [27, 28, 3, 38, 20, 2.4], [38, 20, 2.2, 47, 19, 1.4], [28, 28, 2, 22, 16, 1.4], [23, 36, 2.6, 13, 46, 1.6], [13, 46, 1.5, 10, 58, 1], [23, 37, 2.4, 29, 48, 1.5], [29, 48, 1.4, 27, 60, 0.9], [24, 36, 2.2, 38, 42, 1.4], [38, 42, 1.3, 44, 58, 0.9]].map(([a, b, r, c, e, q]) => [X(a), b, r, X(c), e, q]), vo(GO, 13), { dinh: 0.5, day: 3 }), // prettier-ignore
  );
  for (const [i, [a, b, rx, ry]] of [
    [22, 13, 11, 4.6],
    [39, 11, 10, 4.2],
    [12, 21, 8, 3.6],
    [34, 21, 8, 3.4],
    [52, 19, 10, 4.6],
  ].entries())
    // prettier-ignore
    phan(
      v,
      (t) => {
        const cx = X(a);
        for (let x = ceil(cx - rx); x < cx + rx; x++) {
          const u = (x + 0.5 - cx) / rx;
          const cong = sqrt(1 - u * u);
          const tren = b - ry * cong + sin(u * 8 + i * 2) * 0.8 * cong;
          const duoi = b + ry * 0.4 * cong + [0, 1.4, 0.4, -0.5, 1][(x + i * 3) % 5];
          for (let y = round(tren); y <= duoi; y++)
            t.px(x, y, tong(T, 0.94 - ((y - tren) / (duoi - tren + 1)) * 0.76 - u * 0.12 + (bam(x, y, i) - 0.5) * 0.26)); // prettier-ignore
        }
      },
      { vien: 0x101c1a },
    );
  chanCo(v, [8, 22, 40, 50], 63);
  bong(v, 32, 61, 25, 2.4);
  return v;
}

// ------------------------------------------------------------------ CỔ MIẾU HOANG
/** Mảng tường xây gạch dưới lớp vôi bong; `tren(x)` là mép vỡ phía trên. */
function tuong(t, x0, x1, tren, day, hat) {
  for (let x = x0; x <= x1; x++)
    for (let y = ceil(tren(x)); y <= day; y++) {
      const bongVoi = sin(x * 0.31 + hat) + sin(y * 0.37 + x * 0.12 + hat * 2) + (y - tren(x) < 3 ? 1.4 : 0) > 1.05; // prettier-ignore
      if (bongVoi) {
        const hang = floor(y / 3);
        const mach = y % 3 === 2 || (x + (hang % 2) * 3) % 6 === 0;
        t.px(x, y, mach ? 0x4e3a30 : tong([0x74503e, 0x8e6450, 0xa87c64], bam(floor((x + (hang % 2) * 3) / 6), hang, hat))); // prettier-ignore
      } else t.px(x, y, tong(VOI, 0.74 - ((y - 30) / 60) * 0.3 + (bam(x >> 1, y >> 1, hat) - 0.5) * 0.18)); // prettier-ignore
    }
}
/** Ngói âm dương trên mặt dốc: gờ dọc 3 px, hàng ngói 4 px. */
const ngoi = (x, y, l, hat) =>
  bam(floor(x / 3), floor(y / 4), hat) < 0.09
    ? tong(REU, 0.3 + l * 0.4)
    : tong(NGOI, l + [0.16, 0, -0.24][((x % 3) + 3) % 3] - (y % 4 === 3 ? 0.14 : 0));
/** Cột sơn đỏ bong, chân kê đá. */
function cot(t, x, y0, y1, w = 5) {
  for (let y = y0; y <= y1; y++)
    for (let a = 0; a < w; a++) {
      const tro = bam((x + a) >> 1, y >> 2, 17) < 0.24;
      t.px(x + a, y, tong(tro ? GO.slice(1) : SON, 0.86 - (a / w) * 0.72));
    }
  hop(t, x - 1, y1 - 1, x + w, y1 + 2, DA, 19);
}
/** Điện đổ: nửa trái còn mái, nửa phải sập trơ kèo; trong tối thấy bệ thờ trống. */
function dienDo() {
  const v = new Tranh(128, 96);
  bong(v, 64, 90, 62, 5, 0x7c7660);
  // nền đá hai bậc
  phan(v, (t) => {
    hop(t, 6, 78, 121, 87, DA, 23);
    for (let x = 6; x < 122; x++) for (let y = 79; y < 87; y++) if (y === 82 || (x + (y > 82 ? 7 : 0)) % 14 === 0) t.px(x, y, DA[1]); // prettier-ignore
    hop(t, 46, 84, 72, 92, DA, 25);
    for (let x = 46; x < 73; x++) t.px(x, 88, DA[1]);
  });
  // gian trong tối
  for (let y = 34; y < 78; y++) for (let x = 14; x < 112; x++) if (y > 38 + max(0, x - 78) * 0.7) v.px(x, y, y > 72 ? 0x3a2f2a : 0x241c1c); // prettier-ignore
  // tường sau và hông phải vỡ nham nhở
  phan(v, (t) => tuong(t, 80, 113, (x) => 47 + (x - 80) * 0.5 + sin(x * 0.7) * 2.4 + (x % 7 < 3 ? 2 : 0), 77, 3)); // prettier-ignore
  phan(v, (t) => tuong(t, 12, 34, () => 40, 77, 5));
  // cửa sổ song gỗ gãy
  for (let y = 50; y < 64; y++) for (let x = 18; x < 29; x++) v.px(x, y, y === 50 || y === 63 || x === 18 || x === 28 ? GO[2] : (x - 18) % 3 === 0 && !(x === 24 && y > 55) ? GO[3] : 0x1c1618); // prettier-ignore
  // bệ thờ và tấm màn rách
  phan(v, (t) => {
    hop(t, 50, 66, 68, 77, DA.slice(0, 5), 31);
    hop(t, 47, 63, 71, 66, DA, 33);
  });
  for (const [x, n] of [[40, 15], [43, 11], [73, 13], [76, 18]]) for (let y = 0; y < n; y++) for (let a = 0; a < 3; a++) if (y < n - a) v.px(x + a, 43 + y, [0x8c4438, 0x6c2e2a, 0x4e2224][a]); // prettier-ignore
  // hàng cột: cột phải gãy ngang
  phan(v, (t) => {
    cot(t, 10, 40, 77);
    cot(t, 35, 40, 77);
    cot(t, 77, 44, 77);
    cot(t, 107, 62, 77);
  });
  // kèo và đòn tay trơ ở nửa sập
  phan(v, (t) => {
    for (const [a, b, c, e] of [[70, 20, 112, 52], [72, 30, 98, 49]]) for (let q = 0; q < 3; q++) t.net([[a, b + q], [c, e + q]], GO[3 - q]); // prettier-ignore
    for (const [x, y, n] of [[82, 26, 10], [92, 33, 12], [101, 40, 11]]) for (let q = 0; q < n; q++) for (let a = 0; a < 2; a++) t.px(x + a + floor(q / 4), y + q, GO[a ? 1 : 3]); // prettier-ignore
  });
  // xà ngang sơn đỏ
  phan(v, (t) => {
    for (let x = 8; x < 82; x++) for (let y = 38; y < 43; y++) t.px(x, y, y === 38 ? SON[3] : y === 42 ? SON[0] : x % 9 < 2 ? 0x6e7c60 : SON[y === 41 ? 1 : 2]); // prettier-ignore
  });
  // mái còn lại: dốc xoè, đầu đao cong, mép phải vỡ, một lỗ thủng
  phan(v, (t) => {
    for (let y = 12; y < 40; y++) {
      const k = (y - 12) / 27;
      const trai = 26 - k ** 1.5 * 24 - (k > 0.86 ? (k - 0.86) * 8 : 0);
      const phai = 70 + k * 12 + sin(y * 0.9) * 2.4 + (y % 8 < 4 ? 3 : 0);
      for (let x = ceil(trai); x < phai; x++) {
        if (hypot((x - 57) / 8, (y - 27) / 4.4) < 1 + (bam(x >> 1, y >> 1, 41) - 0.5) * 0.4)
          continue;
        t.px(x, y, y > 37 ? NGOI[x % 3 === 0 ? 4 : 1] : ngoi(x, y, 0.74 - k * 0.2 - (x - 40) * 0.003, 43)); // prettier-ignore
      }
    }
    for (let q = 0; q < 6; q++) for (let a = 0; a < 3; a++) t.px(2 - floor(q / 3) + a, 37 - q, NGOI[a ? 2 : 4]); // prettier-ignore
  });
  for (let y = 21; y < 34; y++) for (let x = 47; x < 68; x++) if (!v.dac(x, y)) v.px(x, y, 0x241c1c); // prettier-ignore
  for (const [x, y] of [[54, 25], [59, 28], [55, 29]]) for (let a = 0; a < 7; a++) if (!v.dac(x + a, y) || a < 6) v.px(x + a, y, GO[a % 3 ? 2 : 1]); // prettier-ignore
  // bờ nóc, con kìm gãy
  phan(v, (t) => {
    for (let x = 25; x < 72; x++) for (let y = 8; y < 13; y++) t.px(x, y, y === 8 ? NGOI[4] : y === 12 ? NGOI[0] : NGOI[x % 6 === 0 ? 1 : 3]); // prettier-ignore
    t.khoi([[25, 9, 2.6, 21, 4, 1.8], [21, 4, 1.6, 25, 2.6, 1]], (_x, _y, s) => tong(NGOI, s), { day: 2 }); // prettier-ignore
  });
  // đống ngói gạch sập, dây leo
  phan(v, (t) => {
    for (let i = 0; i < 44; i++) {
      const x = 84 + round(bam(i, 1, 51) * 36);
      const y = 88 - round(bam(i, 2, 51) * (11 - abs(x - 102) * 0.5));
      for (let a = 0; a < 4; a++) for (let b = 0; b < 2; b++) t.px(min(125, x + a), y + b, i % 4 === 0 ? [0xa87c64, 0x74503e][b] : NGOI[b ? 1 : 3 + (a === 0)]); // prettier-ignore
    }
    for (let q = 0; q < 3; q++) t.net([[82, 89 + q], [117, 79 + q]], GO[3 - q]); // prettier-ignore
  });
  for (const [x, y, n] of [[13, 42, 24], [31, 41, 15], [85, 50, 20], [109, 63, 12]]) for (let q = 0; q < n; q++) { const a = x + round(sin(q * 0.6) * 1.6); v.px(a, y + q, REU[1 + (q % 3)]); if (q % 3 === 0) { v.px(a + 1, y + q, REU[3]); v.px(a - 1, y + q + 1, REU[2]); } } // prettier-ignore
  v.tan(
    [
      [34, 10, 4, 2.4],
      [47, 9, 3, 2],
    ],
    REU,
    { hat: 5, la: 2 },
  );
  chanCo(v, [3, 24, 41, 76, 94, 120], 93);
  return v;
}
/** Lư hương đồng ba chân, một chân lún, tro tàn mọc cỏ. */
function luHuong() {
  const v = new Tranh(32, 32);
  phan(v, (t) => {
    for (const [x, c] of [[7, 0], [15, 3], [23, 0]]) for (let y = 20; y < 27 + c; y++) for (let a = 0; a < 3; a++) t.px(x + a, y, DONG[y > 24 + c ? 3 - a : 2 - a]); // prettier-ignore
  });
  phan(v, (t) => {
    t.khoi([[11, 16, 7, 20, 16, 7]], (x, y, s) => {
      const hoi = y === 14 || y === 19;
      const van = y > 14 && y < 19 && (x + (y > 16 ? 2 : 0)) % 5 < 2;
      return tong(DONG, s * 0.94 + (hoi ? 0.18 : van ? -0.22 : 0) + (bam(x >> 1, y >> 1, 3) - 0.5) * 0.16); // prettier-ignore
    }, { day: 5 }); // prettier-ignore
  });
  phan(v, (t) => {
    for (const x of [4, 25]) for (let y = 4; y < 12; y++) for (let a = 0; a < 3; a++) if (a === (x < 9 ? 0 : 2) || y < 6 || y > 10) t.px(x + a, y, DONG[y < 5 ? 4 : 2]); // prettier-ignore
    for (let x = 4; x < 28; x++) for (let y = 8; y < 12; y++) t.px(x, y, y === 8 ? DONG[4] : y === 11 ? DONG[0] : DONG[x < 15 ? 3 : 2]); // prettier-ignore
  });
  for (let x = 7; x < 25; x++) v.px(x, 8, 0x8a8478);
  kho(
    v,
    [
      [12, 8, 10, 2, 0, 2],
      [13, 8, 15, 1, 0.5, 3],
      [15, 8, 19, 4, 0.5, 2],
    ],
    REU,
  );
  v.net([[21, 8], [22, 3]], 0xa45444); // prettier-ignore
  chanCo(v, [3, 12, 24], 30);
  bong(v, 16, 28, 14, 2.6, 0x7c7660);
  return v;
}
/** Tượng đá ngồi trên bệ sen: gãy một tay, sứt mặt, rêu phủ vai; mảnh tay rơi dưới bệ. */
function tuongGay() {
  const v = new Tranh(32, 48);
  phan(v, (t) => {
    hop(t, 2, 42, 29, 46, DA, 61);
    hop(t, 5, 39, 26, 42, DA, 63);
  });
  // toà sen: một hàng cánh ngửa
  phan(v, (t) => {
    for (let i = 0; i < 6; i++)
      for (let q = 0; q < 4; q++)
        for (let a = 0; a < 4; a++)
          if (!(q === 0 && (a === 0 || a === 3))) t.px(4 + i * 4 + a, 36 + q, DA[a === 0 ? 5 : a === 3 ? 1 : q < 2 ? 4 : 3]); // prettier-ignore
  });
  // gối xếp bằng, thân áo có vạt chéo
  phan(v, (t) => t.khoi([[8, 33, 3, 24, 33, 3]], (x, y, s) => tong(DA, s * 0.94 - (abs(x - 16) < 1 ? 0.2 : 0) + (bam(x, y, 3) - 0.5) * 0.08), { day: 3 })); // prettier-ignore
  phan(v, (t) => {
    [3, 5.4, 6.8, 7.2, 7, 6.6, 6.2, 5.8, 5.6, 5.6, 5.8, 6].forEach((r, j) => {
      for (let x = ceil(16 - r); x < 16 + r; x++) {
        const vat = abs(x - 12.4 - j * 0.6) < 0.6 || (j < 5 && abs(x - 19.4 + j * 0.6) < 0.6);
        t.px(x, 20 + j, tong(DA, 0.84 - ((x - 16) / r) * 0.24 - (vat ? 0.34 : 0) + (bam(x, j, 7) - 0.5) * 0.08)); // prettier-ignore
      }
    });
  });
  // tay trái đặt trên gối; tay phải gãy ở bắp, mặt gãy sáng
  phan(v, (t) => t.khoi([[9.6, 23, 2, 7.4, 28, 2], [7.4, 28, 1.8, 13, 31, 1.6]], (_x, _y, s) => tong(DA, s * 0.96), { day: 2, dinh: 0.4 })); // prettier-ignore
  phan(v, (t) => t.khoi([[22.6, 23, 2, 23.6, 25.4, 2]], (_x, y, s) => (y > 25 ? DA[5] : tong(DA, s * 0.8)), { day: 2 })); // prettier-ignore
  // đầu: búi tóc, dái tai dài, mắt khép; sứt một mảng bên phải
  phan(v, (t) => {
    t.khoi([[16, 6.4, 2.2]], (_x, _y, s) => tong(DA, s * 0.62), { day: 2 }); // prettier-ignore
    t.khoi([[16, 12.6, 5, 16, 14.4, 4.4]], (_x, y, s) => tong(DA, y < 11 ? s * 0.62 : s * 0.4 + 0.52), { day: 4 }); // prettier-ignore
    for (const [x, y, c] of [[11, 14, 4], [11, 15, 4], [11, 16, 3], [21, 14, 2], [21, 15, 2], [13, 14, 1], [14, 14, 1], [17, 14, 1], [18, 14, 1], [15, 15, 3], [16, 16, 3], [15, 17, 1], [16, 17, 1], [16, 11, 5]]) t.px(x, y, DA[c]); // prettier-ignore
    for (const [x, y, c] of [[19, 9, 5], [20, 10, 5], [20, 11, 1], [19, 10, 1], [19, 11, 0], [18, 12, 1], [19, 13, 1]]) t.px(x, y, DA[c]); // prettier-ignore
  });
  for (const [x, y] of [[10, 21], [11, 20], [12, 20], [9, 22], [10, 22], [14, 5], [15, 4], [16, 5], [6, 32], [7, 31], [8, 32], [22, 42], [23, 42], [23, 43]]) v.px(x, y, REU[2 + ((x + y) % 2)]); // prettier-ignore
  phan(v, (t) => t.khoi([[25, 45, 1.6, 29, 44, 1.4]], (_x, _y, s) => tong(DA, s), { day: 1.6 }));
  chanCo(v, [0, 10, 17], 47);
  bong(v, 16, 45.6, 15.4, 2, 0x7c7660);
  return v;
}
/** Cột đá gãy: 0 đứng cụt, 1 cụt thấp, 2 đổ nằm ngang. */
function cotGay(_m, d) {
  if (d === 2) {
    const v = new Tranh(32, 16);
    phan(v, (t) => {
      for (let x = 2; x < 25; x++) for (let y = 4; y < 13; y++) t.px(x, y, (x === 9 || x === 17) ? DA[0] : tong(DA, 0.95 - ((y - 4) / 9) * 0.85 + (bam(x, y, 5) - 0.5) * 0.12)); // prettier-ignore
      for (let y = 3; y < 14; y++) for (let x = 24; x < 30; x++) if (hypot((x - 26) / 3.4, (y - 8.5) / 5) < 1) t.px(x, y, DA[hypot((x - 26) / 2, (y - 8.5) / 3) < 1 ? 3 : 5]); // prettier-ignore
    });
    chanCo(v, [0, 13, 28], 15);
    bong(v, 15, 13.4, 14, 2, 0x7c7660);
    return v;
  }
  const v = new Tranh(16, 32);
  const dinh = d ? 17 : 5;
  phan(v, (t) => {
    for (let x = 4; x < 12; x++) for (let y = dinh + [2, 0, 1, 3, 2, 4, 5, 6][x - 4]; y < 28; y++) t.px(x, y, (y - x * 0.3) % 9 < 1 && d === 0 ? DA[1] : tong(DA, 0.92 - ((x - 4) / 8) * 0.8 + (bam(x, y >> 1, 9) - 0.5) * 0.14)); // prettier-ignore
    hop(t, 2, 26, 13, 30, DA, 71);
  });
  for (let y = dinh + 7; y < 28; y++)
    if (bam(y, d, 3) < 0.7) v.px(5 + (y % 3), y, REU[1 + (y % 3)]);
  chanCo(v, [0, 11], 31);
  bong(v, 8, 30, 7.6, 1.6, 0x7c7660);
  return v;
}
/** Bia nứt đôi, không chữ. */
function biaNut() {
  const v = new Tranh(32, 32);
  // rùa đá: bốn chân, đuôi, đầu ngẩng bên phải
  phan(v, (t) => t.khoi([[7, 27, 2.4, 6, 29, 1.8], [19, 27, 2.4, 20, 29, 1.8], [24, 24, 2.2, 27, 20, 2.2], [27, 19.4, 2.6, 28.6, 20, 2.2]], (_x, _y, s) => tong(DA, s * 0.92), { day: 2.4, dinh: 0.5 })); // prettier-ignore
  v.px(28, 19, DA[0]);
  phan(v, (t) => {
    for (let x = 3; x < 25; x++) {
      const u = (x + 0.5 - 14) / 11;
      for (let y = round(28 - 7.4 * sqrt(1 - u * u)); y < 29; y++) {
        const mai = y < 27 && ((x + (y % 6 < 3 ? 0 : 3)) % 6 === 0 || y % 3 === 0);
        t.px(x, y, y > 26 ? DA[y === 27 ? 4 : 1] : mai ? DA[1] : tong(DA, 0.9 - (y - 20) * 0.05 - u * 0.16)); // prettier-ignore
      }
    }
  });
  phan(v, (t) => {
    for (let y = 1; y < 23; y++)
      for (let x = 8; x < 20; x++) {
        if ((y === 1 && (x < 10 || x > 17)) || (x > 13 && y < 6 + (x - 13) * 0.7)) continue;
        const nut = abs(x - 13 - sin(y * 0.8) * 1.4 + (y - 12) * 0.2) < 0.6;
        const vien = x === 9 || x === 18;
        t.px(x, y, nut ? DA[0] : tong(DA, 0.86 - (x - 8) * 0.04 - (vien ? 0.16 : 0) + (bam(x, y, 11) - 0.5) * 0.1)); // prettier-ignore
      }
  });
  for (const [x, y] of [[8, 19], [9, 20], [8, 21], [10, 21], [17, 18], [18, 20], [11, 22], [5, 24], [6, 23], [7, 23]]) v.px(x, y, REU[2 + (x % 2)]); // prettier-ignore
  chanCo(v, [1, 12, 25], 31);
  bong(v, 15, 29.6, 14.6, 1.8, 0x7c7660);
  return v;
}
/** Đoạn tường miếu còn sót, đội vài viên ngói. */
function tuongDo(_m, d) {
  const v = new Tranh(48, 32);
  const tren = d ? (x) => 26 - 17 * max(0, 1 - ((x - 34) / 24) ** 2) + sin(x * 0.9) * 1.6 : (x) => 9 + max(0, x - 24) * 0.55 + (x % 6 < 3 ? 1.6 : 0); // prettier-ignore
  phan(v, (t) => tuong(t, 2, 45, tren, 29, 7 + d * 3));
  if (d === 0)
    phan(v, (t) => {
      for (let x = 1; x < 25; x++) for (let y = 4; y < 11; y++) if (x < 22 + (y % 3)) t.px(x, y, y === 4 ? NGOI[4] : y === 10 ? NGOI[x % 3 ? 1 : 4] : ngoi(x, y, 0.7, 9)); // prettier-ignore
    });
  phan(v, (t) => {
    for (const [x, y] of d ? [[5, 27], [12, 28], [18, 27]] : [[36, 28], [42, 27], [30, 28]]) hop(t, x, y, x + 4, y + 2, [0x5c4032, 0x8e6450, 0xa87c64], x); // prettier-ignore
  });
  chanCo(v, [1, 15, 27, 43], 31);
  bong(v, 24, 29.6, 23.6, 2, 0x7c7660);
  return v;
}
/** Ngói vỡ rải trên sân. */
function ngoiVo(_m, d) {
  const v = new Tranh(16, 16);
  for (let i = 0; i < 6 + d; i++) {
    const [x, y] = [1 + round(bam(i, d, 91) * 10), 3 + round(bam(i, d, 93) * 10)];
    const n = 2 + round(bam(i, d, 95) * 2);
    for (let a = 0; a < n; a++) {
      v.px(x + a, y, NGOI[a === 0 ? 4 : 3]);
      v.px(x + a, y + 1, NGOI[1]);
    }
  }
  v.vien(0x5a5648);
  return v;
}

// ------------------------------------------------------------------ RỪNG HOÈ GIÀ
/** Hoè già rỗng gốc: thân to như cái chum, hốc tối chui lọt một đứa trẻ, rễ nổi bò xa. */
function hoeRong(m, d) {
  const v = new Tranh(64, 80);
  const R = HOE[m];
  const h = d ? -1 : 1;
  const X = (x) => 32 + h * (x - 32);
  const c = (ds) => ds.map(([a, b, r, q]) => [X(a), b, r, q]);
  v.tan(
    c([
      [32, 32, 23, 11],
      [12, 37, 8, 6],
      [53, 34, 8, 6],
    ]),
    R.slice(0, 2),
    { hat: 61 },
  );
  phan(v, (t) =>
    t.khoi(
      [[31, 73, 12, 30, 58, 10], [29, 58, 8, 20, 42, 4.4], [20, 42, 3.8, 10, 34, 2], [34, 57, 7, 44, 42, 4], [44, 42, 3.4, 54, 35, 1.8], [31, 52, 5, 32, 34, 2.8], [21, 75, 4, 6, 78, 1.2], [41, 75, 4, 57, 78, 1.2], [28, 77, 3, 24, 79, 1.6], [37, 77, 3, 41, 79, 1.6]].map(([a, b, r, e, f, q]) => [X(a), b, r, X(e), f, q]), // prettier-ignore
      (x, y, s) => {
        const ran = sin(x * 1.25 + sin(y * 0.2) * 2.6) > 0.68 ? -0.2 : 0;
        const reu = s > 0.4 && sin(x * 0.42 + y * 0.24) + sin(x * 0.19 - y * 0.33) > 0.95;
        return tong(reu ? REU : GO, s * 0.96 + ran + (bam(x, y >> 2, 63) - 0.5) * 0.14);
      },
      { dinh: 1.4, day: 8 },
    ),
  );
  // hốc: vành vỏ bắt sáng, trong có nấm phát sáng nhẹ
  for (let y = 54; y < 78; y++)
    for (let x = 20; x < 44; x++) {
      const q = hypot(
        (x + 0.5 - X(31)) / (6.4 - (y < 62 ? (62 - y) * 0.16 : 0)),
        (y + 0.5 - 67) / 9.6,
      );
      if (q < 1) v.px(x, y, 0x1a1214);
      else if (q < 1.24 && v.dac(x, y)) v.px(x, y, x < X(31) || y < 60 ? GO[4] : GO[1]);
    }
  for (const [x, y] of [[29, 73], [33, 74], [31, 71]]) { v.px(X(x), y, 0xf4e0a8); v.px(X(x) + 1, y, 0xd8a860); v.px(X(x), y + 1, 0xc4b494); } // prettier-ignore
  const cum = c([[9, 34, 8, 6], [55, 32, 8, 6.4], [20, 36, 8, 5], [45, 35, 8, 5], [14, 23, 11, 8.4], [50, 21, 11, 8.6], [32, 28, 11, 7], [24, 13, 12, 8.4], [41, 12, 12, 8.4]]); // prettier-ignore
  phan(v, (t) => t.tan(cum, R, { hat: 65 + d * 7, la: 2.5 }), { vien: tron(R[0], VIEN, 0.5) });
  // chùm hoa hoè rủ dưới mép tán
  for (let i = 0; i < 15; i++) {
    const x = round(6 + i * 3.7 + bam(i, d, 67) * 2);
    let y = 24 + round(bam(i, d, 68) * 6);
    while (y < 50 && !(v.dac(x, y) && !v.dac(x, y + 1)) && y < 40) y++;
    const n = 2 + round(bam(i, d, 69) * 2);
    for (let q = 0; q < n; q++) {
      v.px(x, y + q, [0xf4eec8, 0xdcd498, 0xc8c484, 0xb4b474][q]);
      if (q < n - 1) v.px(x + 1, y + q, [0xdcd498, 0xc0bc7c, 0xa8a868][q]);
    }
  }
  chanCo(v, [3, 18, 44, 57], 79);
  bong(v, 32, 77, 28, 2.8);
  return v;
}
/** Thân hoè đổ: khúc gỗ mục nằm ngang, rêu phủ lưng, nấm mọc sườn. */
function thanDo(_m, d) {
  const v = new Tranh(48, 32);
  const h = d ? -1 : 1;
  const X = (x) => (d ? 47 - x : x);
  phan(
    v,
    (t) =>
    t.khoi([[8, 21, 7, 40, 23, 5.4], [30, 18, 2, 35, 9, 1.2], [18, 17, 1.8, 15, 9, 1]].map(([a, b, r, e, f, q]) => [X(a), b, r, X(e), f, q]), (x, y, s) => // prettier-ignore
      s > 0.56 && sin(x * 0.5) + sin(x * 0.23 + 2) > -0.7 && y < 20 ? tong(REU, s * 0.95) : tong(GO, s * 0.94 + (sin(y * 1.9 + sin(x * 0.2) * 2) > 0.6 ? -0.18 : 0) + (bam(x >> 2, y, 5) - 0.5) * 0.12), { dinh: 0.8, day: 5 }), // prettier-ignore
  );
  for (let y = 13; y < 30; y++)
    for (let x = 0; x < 48; x++) {
      const q = hypot((x + 0.5 - X(6)) / 4.4, (y + 0.5 - 21.4) / 6.6);
      if (q < 1) v.px(x, y, q < 0.56 ? 0x1c1416 : GO[floor(q * 9) % 2 ? 4 : 3]);
    }
  for (const [x, y] of [[20, 22], [24, 24], [29, 22], [36, 24]]) for (let a = -2; a < 3; a++) { v.px(X(x) + a, y, abs(a) === 2 ? 0xb07840 : 0xe8bc78); if (abs(a) < 2) { v.px(X(x) + a, y - 1, 0xf8dca4); v.px(X(x) + a, y + 1, 0x8a5a34); } } // prettier-ignore
  chanCo(
    v,
    [X(12) - 1, X(26), X(41) - 1].map((x) => max(0, min(45, x))),
    31,
  );
  bong(v, 24, 28.6, 23 + h * 0, 2.4);
  return v;
}
/** Gốc hoè cụt, mặt cưa lộ vân. */
function gocCut(_m, d) {
  const v = new Tranh(16, 16);
  phan(v, (t) => t.khoi([[8, 11, 4.4, 8, 7, 4.2], [4, 13, 1.6, 2, 14, 1], [12, 13, 1.6, 14, 14, 1]], vo(GO, 5 + d), { dinh: 0.5, day: 3 })); // prettier-ignore
  const MAT = ["..eeeeee..", ".eccccccd.", "ecddddddcd", "ecdceecdcd", "ecddddddcd", ".dccccccd.", "..dddddd.."]; // prettier-ignore
  const C = { e: 0xf0dcb4, c: 0xdcbc8c, d: 0xb08c5c };
  phan(v, (t) => MAT.forEach((g, j) => [...g].forEach((c, i) => c !== "." && t.px(3 + i, 2 + j, C[c])))); // prettier-ignore
  // mầm non nhú bên mép
  if (d) for (const [x, y, c] of [[11, 5, 2], [11, 4, 2], [11, 3, 3], [12, 2, 4], [13, 2, 3], [10, 2, 3], [9, 1, 4]]) v.px(x, y, REU[c]); // prettier-ignore
  chanCo(v, [0, 12], 15);
  bong(v, 8, 14, 7.6, 1.6);
  return v;
}
/** Hoa hoè rụng thành vạt dưới gốc. */
function hoaHoeRung(_m, d) {
  const v = new Tranh(16, 16);
  for (let i = 0; i < 20; i++) {
    const [x, y] = [round(bam(i, d, 71) * 14), 2 + round(bam(i, d, 73) * 12)];
    v.px(x, y, [0xfaf4d4, 0xe4d8a0, 0xf0e8bc][i % 3]);
    if (i % 3 === 0) v.px(x + 1, y, 0xccc084);
  }
  return v;
}

/** slug -> { dang, ve(màu, dáng), khu, ten, chan }: `chan` = số ô chặn đi lại [rộng, sâu] ở chân, 0 là đi qua được. */
export const HINH = {
  dao_co_thu: { dang: 2, mau: 2, ve: daoCoThu, khu: "dao", ten: "Đào cổ thụ", chan: [2, 1] },
  dao_sai_qua: { dang: 2, mau: 1, ve: daoSaiQua, khu: "dao", ten: "Đào sai quả", chan: [1, 1] },
  choi_vuon: { dang: 1, mau: 1, ve: choiVuon, khu: "dao", ten: "Chòi canh vườn", chan: [3, 1] },
  thang_hai: { dang: 1, mau: 1, ve: thangHai, khu: "dao", ten: "Thang hái đào", chan: [0, 0] },
  gio_dao: { dang: 2, mau: 1, ve: gioDao, khu: "dao", ten: "Giỏ đào", chan: [0, 0] },
  rao_tre: { dang: 2, mau: 1, ve: raoTre, khu: "dao", ten: "Rào tre", chan: [2, 1] },
  sen_noi: { dang: 3, mau: 2, ve: senNoi, khu: "sen", ten: "Cụm sen", chan: [0, 0] },
  la_noi: { dang: 2, mau: 1, ve: laNoi, khu: "sen", ten: "Lá sen nổi", chan: [0, 0] },
  thuyen_sen: { dang: 1, mau: 1, ve: thuyenSen, khu: "sen", ten: "Thuyền nan hái sen", chan: [0, 0] }, // prettier-ignore
  da_van_may: { dang: 2, mau: 1, ve: daVanMay, khu: "da", ten: "Đá vân mây", chan: [3, 2] },
  da_chong: { dang: 2, mau: 1, ve: daChong, khu: "da", ten: "Đá chồng", chan: [2, 1] },
  tung_om_da: { dang: 2, mau: 1, ve: tungOmDa, khu: "da", ten: "Tùng ôm đá", chan: [3, 1] },
  dien_do: { dang: 1, mau: 1, ve: dienDo, khu: "mieu", ten: "Điện đổ", chan: [7, 3] },
  lu_huong: { dang: 1, mau: 1, ve: luHuong, khu: "mieu", ten: "Lư hương đồng", chan: [2, 1] },
  tuong_gay: { dang: 1, mau: 1, ve: tuongGay, khu: "mieu", ten: "Tượng gãy", chan: [2, 1] },
  bia_nut: { dang: 1, mau: 1, ve: biaNut, khu: "mieu", ten: "Bia nứt", chan: [2, 1] },
  cot_gay: { dang: 3, mau: 1, ve: cotGay, khu: "mieu", ten: "Cột gãy", chan: [1, 1] },
  tuong_do: { dang: 2, mau: 1, ve: tuongDo, khu: "mieu", ten: "Tường đổ", chan: [3, 1] },
  ngoi_vo: { dang: 2, mau: 1, ve: ngoiVo, khu: "mieu", ten: "Ngói vỡ", chan: [0, 0] },
  hoe_rong: { dang: 2, mau: 2, ve: hoeRong, khu: "hoe", ten: "Hoè già rỗng gốc", chan: [2, 1] },
  than_do: { dang: 2, mau: 1, ve: thanDo, khu: "hoe", ten: "Thân hoè đổ", chan: [3, 1] },
  goc_cut: { dang: 2, mau: 1, ve: gocCut, khu: "hoe", ten: "Gốc cụt", chan: [1, 1] },
  hoa_hoe_rung: { dang: 2, mau: 1, ve: hoaHoeRung, khu: "hoe", ten: "Hoa hoè rụng", chan: [0, 0] },
};
