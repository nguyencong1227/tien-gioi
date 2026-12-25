// KHOẢNH KHẮC CỦA TRÙM, HÌNH NGƯỜI và HỒN (#2900 lô 5): họ Huyết Ma (Huyết Hải Lão Ma, Huyết Ma Hộ Pháp) và họ Chiến Hồn
// (Cổ Chiến Khôi Tướng, Đoạn Thiên Chiến Hồn, Vạn Kiếm Oán Hồn, Ngũ Tổ Tàn Trận). Mỗi khoảnh khắc một hàm vẽ riêng;
// quy ước khung / neo ở `kk-but.mjs`. CHỜ DUYỆT: chỉ ra trang duyệt. Tất định.
import { bam, cong, dan, doi, giot, kep, mang, moTren, net, nhieu } from "./but.mjs";
import { moi, muc, NEO } from "./kk-but.mjs";

const { PI, sin, cos, max, min, floor, hypot, abs, atan2 } = Math;
const TAU = PI * 2;
const [CX, CY] = NEO;

// ───────────────────────────── HỌ HUYẾT MA ─────────────────────────────
const MAU = [0xff9c8c, 0xe02c3c, 0xa41428, 0x640a1c, 0x2c0410];
const SON = [0x7c4854, 0x4c2834, 0x321822, 0x14080e];

/** Ao máu: elip nửa rộng `R` quanh neo, mép rách, vân gợn đồng tâm. */
function aoMau(m, R, k, a, dy = 3) {
  if (R < 2) return;
  m.to((x, y) => {
    const [i, j] = [(x - CX) / R, (y - CY - dy) / (R * 0.32)];
    const d = hypot(i, j) + (nhieu(x / 7, y / 4, 81) - 0.5) * 0.26;
    if (d > 1) return null;
    if (d > 0.9) return [MAU[4], 235 * a];
    const g = sin(d * 13 - k * 1.9 + nhieu(x / 6, y / 4, 82) * 2.5);
    return [g > 0.86 ? MAU[0] : g > 0.35 ? MAU[1] : MAU[2], 235 * a];
  });
}

/** Nửa cỗ quan tài đứng, phía `s`; tách ngang `dx`, nghiêng `ro` quanh chân, chìm `lun` px dưới mặt ao. */
function nuaQuan(m, s, dx, ro, lun, a, sang) {
  const g0 = [CX + s * (18 + dx), CY + 10 + lun];
  const p = (u, v, n) => {
    const [x, y] = [s * (u - 18), v - 10];
    const r = [
      g0[0] + x * cos(s * ro) - y * sin(s * ro),
      g0[1] + x * sin(s * ro) + y * cos(s * ro),
    ];
    return n ? [...r, 1] : r;
  };
  const n = moi();
  mang(
    n,
    [p(0, 10, 1), p(0, -94, 1), p(19, -94, 1), p(31, -68, 1), p(20, 10, 1)],
    (x, y, e) =>
      e < 2.6
        ? 0xc8883c
        : e < 3.8
          ? SON[3]
          : nhieu(x / 2.4, y / 13, 83) > 0.6
            ? SON[0]
            : s < 0
              ? SON[1]
              : SON[2],
    SON[3],
    255,
    1.3,
  );
  // đinh đồng và vân mắt quỷ nửa bên
  for (const v of [-84, -46, -8])
    n.sao(...p(v === -84 ? 13 : 17 + (v + 46) * -0.06, v), 1, 0xe8b860, 0xfff0c0);
  net(n, cong(p(1, -72), p(12, -72), p(14, -62), p(1, -56)), () => 1, [
    [0, sang ? MAU[0] : 0x9c2c3c, 255],
  ]);
  net(n, [p(1, -40), p(11, -32), p(1, -24)], () => 1, [[0, sang ? MAU[0] : 0x9c2c3c, 255]]);
  // phần dưới mặt ao không thấy
  dan(m, n, (x, y) => (y > CY + 5 + 7 * (1 - ((x - CX) / 40) ** 2) ? 0 : a));
}

/** KT-25 Họ Huyết Ma xuất hiện: HUYẾT QUAN. Ao máu loang, cỗ quan tài sơn đen dựng lên từ ao, bùa dán cháy, nắp nứt sáng rồi toác đôi để lộ trùm. */
function huyetHien(k) {
  const m = moi();
  const mo = [1, 1, 1, 1, 1, 1, 0.76, 0.3][k];
  aoMau(m, [24, 38, 47, 51, 54, 53, 49, 44][k], k, mo);
  // bọt máu trào quanh quan tài lúc dựng
  if (k >= 1 && k <= 5) {
    const lun = [0, 62, 12, 0, 0, 44][k];
    const [dx, ro] = [
      [0, 0],
      [0, 0],
      [0, 0],
      [0.6, 0],
      [9, 0.1],
      [13, 0.22],
    ][k];
    if (k >= 3 && k <= 4)
      m.to((x, y) => {
        // ánh máu trong lòng quan tài
        const v = (y - (CY - 90)) / 98;
        const w = k === 3 ? 2 : 17;
        if (v < 0 || v > 1 || abs(x - CX) > w) return null;
        const d = abs(x - CX) / w + (nhieu(x / 4, y / 6, 84) - 0.5) * 0.5;
        return [d < 0.4 ? 0xffffff : d < 0.75 ? 0xffc8b0 : MAU[1], 250];
      });
    for (const s of [-1, 1]) nuaQuan(m, s, dx, ro, lun, k === 5 ? 0.8 : 1, k >= 3);
    if (k === 3)
      net(
        m,
        [
          [CX, CY - 88],
          [CX, CY + 8],
        ],
        (t) => 1 + sin(PI * t) * 1.6,
        [
          [0.4, 0xffffff, 255],
          [0, MAU[0], 250],
        ],
      );
    // dải bùa vàng: nguyên ở khung 2, cháy ở khung 3
    if (k === 2 || k === 3)
      for (const [x, y, g] of [
        [CX - 15, CY - 66, 0.2],
        [CX + 14, CY - 36, -0.24],
        [CX - 9, CY - 12, 0.1],
      ]) {
        const d = (u, v) => [...doi(...doi(x, y, g, u), g + PI / 2, v), 1];
        const chay = k === 3 ? 6 : 13;
        mang(
          m,
          [d(-4.5, -chay + 2), d(4.5, -chay), d(4.5, 11), d(-4.5, 11)],
          0xf4d070,
          0x8c5c1c,
          255,
          1,
        );
        net(m, [d(-1.5, -2), d(1.8, 1), d(-1.8, 5), d(1, 8)], () => 0.8, [[0, 0xc82028, 255]]);
        if (k === 3)
          for (let i = 0; i < 5; i++)
            net(
              m,
              [d(-4 + i * 2, -chay + 2), d(-5 + i * 2.4, -chay - 5 - bam(i, 85) * 7)],
              (t) => 1.8 * (1 - t) + 0.3,
              [
                [0.5, 0xfff0a0, 255],
                [0, 0xff7c28, 245],
              ],
            );
      }
    for (let i = 0; i < 20; i++) {
      const g = (i / 20) * TAU;
      const [x, y] = [CX + cos(g) * 34, CY + 6 + sin(g) * 9];
      if (k <= 2)
        giot(m, x, y - bam(i + k * 7, 86) * 16, 1.2 + bam(i, 87) * 1.3, -PI / 2 + cos(g) * 0.6);
    }
  }
  // chớp và máu toé khi nắp toác
  if (k >= 4) {
    const t = k - 3;
    if (k === 4)
      for (let i = 0; i < 16; i++) {
        const g = (i / 16) * TAU + 0.1;
        const c = [CX, CY - 42];
        net(m, [doi(...c, g, 22), doi(...c, g, 46 + bam(i, 88) * 20)], (u) => 2.8 * (1 - u) + 0.2, [
          [0.45, 0xffe0d0, 250],
          [0, MAU[1], 240],
        ]);
      }
    for (let i = 0; i < 30; i++) {
      const g = bam(i, 89) * TAU;
      const v = 0.5 + bam(i, 90) * 0.7;
      const x = CX + cos(g) * (16 + t * 13 * v);
      const y = min(CY + 4 + sin(g * 5) * 14, CY - 44 + sin(g) * (18 + t * 10 * v) + t * t * 5);
      giot(m, x, y, 1.2 + bam(i, 91) * 1.7, atan2(t * 6 + sin(g) * 8, cos(g) * 10), mo);
    }
  }
  return m;
}

/** KT-26 Họ Huyết Ma chuyển pha: HUYẾT DỰC. Đôi cánh máu xương nhọn bung sau lưng trùm, vỗ mạnh một nhịp, lông máu cắm thành vòng gai quanh chân. */
function huyetPha(k) {
  const m = moi();
  const mo = [0.85, 1, 1, 1, 1, 0.92, 0.55, 0.16][k];
  const o = [0.12, 0.55, 1, 1.05, 0.94, 0.98, 0.96, 0.92][k];
  const vo = [0, 0, -4, -9, 25, 14, 6, 8][k]; // nhịp vỗ: đầu cánh hạ xuống
  const tron = (a, b) => a + (b - a) * o;
  // màng ngay sau thân tối và bớt đỏ hơn, nhạt dần ra ngoài theo ba nấc: thân trùm cũng đỏ, không tối đi thì chìm vào cánh
  const khuat = (mau, x, y) => {
    const d = hypot((x - CX) / 50, (y - CY + 40) / 48) + (nhieu(x / 4, y / 4, 94) - 0.5) * 0.1;
    const t = d < 0.62 ? 1 : d < 0.82 ? 0.62 : d < 1 ? 0.3 : 0;
    if (!t) return mau;
    const [r, g, b] = [mau >> 16, (mau >> 8) & 255, mau & 255];
    const xam = r * 0.3 + g * 0.59 + b * 0.11;
    const kenh = (c) => floor((c + (xam - c) * 0.22 * t) * (1 - 0.42 * t));
    return (kenh(r) << 16) | (kenh(g) << 8) | kenh(b);
  };
  for (const s of [-1, 1]) {
    const p = ([u, v], n) => {
      const r = [CX + s * u, CY + v];
      return n ? [...r, 1] : r;
    };
    const vai = [5, -44];
    const co = [tron(13, 37), tron(-66, -90) + vo * 0.45];
    const DAU = [
      [tron(16, 65), tron(-84, -102) + vo],
      [tron(20, 70), tron(-62, -66) + vo * 1.1],
      [tron(20, 63), tron(-42, -34) + vo * 0.8],
      [tron(16, 45), tron(-24, -10) + vo * 0.4],
    ];
    const vong = [p(vai), p(co, 1)];
    DAU.forEach((d, i) => {
      vong.push(p(d, 1));
      const sau = DAU[i + 1] ?? [7, -14];
      vong.push(
        p([
          (d[0] + sau[0]) * 0.5 * 0.83 + co[0] * 0.17,
          (d[1] + sau[1]) * 0.5 * 0.86 + co[1] * 0.14,
        ]),
      );
    });
    vong.push(p([6, -14]));
    mang(
      m,
      vong,
      (x, y, e) => {
        const c = nhieu(x / 5, y / 9, 92 + s);
        return khuat(e < 1.6 ? MAU[1] : c > 0.66 ? MAU[1] : c > 0.36 ? MAU[2] : MAU[3], x, y);
      },
      MAU[4],
      240 * mo,
      1.3,
    );
    // xương cánh: từ khớp ra từng đầu nhọn
    const xuong = (a, b, r) =>
      net(
        m,
        cong(p(a), p([(a[0] + b[0]) / 2 + 2, (a[1] + b[1]) / 2 - 5]), p(b)),
        (t) => r * (1 - t * 0.7),
        [
          [0.45, 0xf4dcc4, 255],
          [0, 0x8c4c44, 255],
        ],
        mo,
      );
    xuong(vai, co, 3.6);
    for (const d of DAU) xuong(co, d, 2.3);
    net(
      m,
      [p(co), p([co[0] - 3, co[1] - 11])],
      (t) => 2.4 * (1 - t) + 0.2,
      [[0, 0xf4dcc4, 255]],
      mo,
    ); // vuốt khớp
    // máu nhỏ từ đầu cánh
    if (k >= 1)
      DAU.forEach((d, i) => {
        const [x, y] = p(d);
        const roi = (k * 9 + i * 7) % 26;
        if (y + roi < CY + 10) giot(m, x, y + 5 + roi, 1.7, PI / 2, mo);
      });
  }
  // lông máu bắn xuống rồi cắm thành vòng gai
  if (k >= 4) {
    const moc = [0.55, 1, 0.9, 0.6][k - 4];
    const G = Array.from({ length: 14 }, (_, i) => (i / 14) * TAU + 0.22).sort(
      (a, b) => sin(a) - sin(b),
    );
    for (const g of G) {
      const [x, y] = [CX + cos(g) * 58, CY + 3 + sin(g) * 20];
      const h = (17 + bam(floor(g * 9), 93) * 8) * moc;
      const nga = cos(g) * 9 * moc;
      mang(
        m,
        [
          [x - 4, y + 1, 1],
          [x - 1.5 + nga * 0.5, y - h * 0.6],
          [x + nga, y - h, 1],
          [x + 2.4 + nga * 0.5, y - h * 0.5],
          [x + 4, y + 1, 1],
        ],
        (u, v) => (u < x + (nga * (y - v)) / h ? MAU[0] : MAU[2]),
        MAU[4],
        250 * mo,
        0.9,
      );
    }
    if (k === 4)
      for (const g of G)
        net(
          m,
          [
            [CX + cos(g) * 30, CY - 34 + sin(g) * 8],
            [CX + cos(g) * 54, CY - 14 + sin(g) * 17],
          ],
          (t) => 0.4 + t * 1.8,
          [[0, MAU[1], 240]],
        );
  }
  return m;
}

/** Oan hồn: đầu tròn, hai hốc mắt, miệng há, đuôi khói uốn xuống; cỡ `z`, pha lượn `pha`. */
function oanHon(m, x, y, z, pha, a) {
  if (a <= 0.03) return;
  const duoi = Array.from({ length: 26 }, (_, i) => {
    const t = i / 25;
    return [x + sin(pha + t * 4.4) * 5.5 * t * z, y + t * 25 * z];
  });
  net(
    m,
    duoi,
    (t) => (6.8 * (1 - t) ** 0.8 + 0.4) * z,
    [
      [0.55, 0xf4fffa, 240],
      [0.25, 0xb4e8dc, 220],
      [0, 0x5ca89c, 190],
    ],
    a,
  );
  m.to((u, v) => {
    const [i, j] = [(u - x) / z, (v - y) / z];
    const d = hypot(i / 7, j / 7.6);
    if (d > 1) return null;
    if (hypot(abs(i) - 2.7, (j + 0.6) * 0.8) < 1.7 || hypot(i, (j - 4) * 0.62) < 1.5)
      return [0x1c4448, 250 * a];
    return [d > 0.84 ? 0x5ca89c : i + j < 1 ? 0xffffff : 0xc4f0e4, 245 * a];
  });
}

/** KT-27 Họ Huyết Ma gục: OAN HỒN THOÁT. Thân tan thành ao máu, từng oan hồn bị giam trồi lên bay về trời, ao co lại thành một viên huyết châu rồi vỡ. */
function huyetGuc(k) {
  const m = moi();
  const mo = [1, 1, 1, 1, 1, 1, 0.9, 0.45][k];
  aoMau(m, [28, 46, 58, 60, 50, 34, 15, 0][k], k, mo);
  // chín hồn, mỗi hồn rời ao một lúc
  const L = Array.from({ length: 9 }, (_, i) => {
    const t = k - 0.6 - i * 0.42;
    const x0 = CX + (((i * 4) % 9) - 4) * 10.5;
    return { i, t, x: x0 + sin(t * 1.1 + i) * 7, y: CY - 2 - t * (19 + bam(i, 94) * 5) };
  });
  for (const { i, t, x, y } of L) {
    if (t <= 0) continue;
    const n = moi();
    oanHon(n, x, y, 0.92 + bam(i, 95) * 0.3, i * 2 + k * 1.3, mo);
    // phần còn dưới mặt ao chưa hiện; lên cao thì tan
    const cao = kep((y - 9) / 26);
    dan(m, n, (_u, v) => (v > CY + 2 ? 0 : cao));
    if (t < 1.1)
      for (let j = 0; j < 5; j++) {
        const g = PI + ((j + 0.5) / 5) * PI;
        giot(m, ...doi(x, CY + 2, g, 8 + bam(i, j, 96) * 5), 1.5, g, mo);
      }
  }
  // huyết châu: ngưng từ ao, nổi lên, nứt rồi vỡ
  if (k >= 4 && k <= 6) {
    const y = [CY - 4, CY - 15, CY - 22][k - 4];
    const r = [5, 8.5, 9.5][k - 4];
    m.to((u, v) => {
      const [i, j] = [(u - CX) / r, (v - y) / r];
      const d = hypot(i, j);
      if (d > 1) return null;
      return [
        d > 0.86
          ? MAU[4]
          : hypot(i + 0.35, j + 0.4) < 0.26
            ? 0xffffff
            : i + j < -0.1
              ? MAU[1]
              : i + j < 0.7
                ? MAU[2]
                : MAU[3],
        255,
      ];
    });
    if (k === 6)
      for (let i = 0; i < 5; i++)
        net(m, [[CX, y], doi(CX, y, i * 1.26 + 0.3, r)], (t) => 1.3 * (1 - t * 0.6), [
          [0, 0xffe8d8, 255],
        ]);
  }
  if (k === 7)
    for (let i = 0; i < 12; i++) {
      const g = (i / 12) * TAU + 0.2;
      const [x, y] = doi(CX, CY - 22, g, 15 + bam(i, 97) * 14);
      mang(
        m,
        [
          [...doi(x, y, g, 4.5), 1],
          [...doi(x, y, g + 2.2, 2.6), 1],
          [...doi(x, y, g - 2, 2.6), 1],
        ],
        i % 2 ? MAU[0] : MAU[1],
        null,
        250 * mo,
      );
    }
  return m;
}

// ───────────────────────────── HỌ CHIẾN HỒN ─────────────────────────────
const MA_LAM = [0xffffff, 0xb4e0ff, 0x5c9cf0, 0x2c4c9c];
const GI = { sang: 0xe0e8f0, giua: 0x7c5c48, toi: 0x8494ac, chan: 0xb07c3c, chuoi: 0x5c3420 };
const TOI = { sang: 0x1c2030, giua: 0x1c2030, toi: 0x1c2030, chan: 0x1c2030, chuoi: 0x1c2030 };
const SANG = { sang: 0xffffff, giua: 0xffffff, toi: 0xc4e8ff, chan: 0x8cc8ff, chuoi: 0x8cc8ff };

/** Cổ kiếm lớn có viền sẫm, mũi tại (x, y), hướng mũi `g`. */
function coKiem(m, x, y, g, L, r, P = GI, a = 255) {
  const [u, v] = doi(x, y, g, 1.6);
  m.kiem(u, v, g, L + 3, r + 1.2, TOI, a);
  m.kiem(x, y, g, L, r, P, a);
}
/** Lửa ma: ngọn xanh ở (x, y), cao `h`. */
function luaMa(m, x, y, h, nga, a = 1) {
  if (h < 2) return;
  for (const [q, c, al] of [
    [1, MA_LAM[2], 200],
    [0.68, MA_LAM[1], 235],
    [0.36, MA_LAM[0], 250],
  ])
    mang(
      m,
      [
        [x - h * 0.26 * q, y],
        [x - h * 0.2 * q + nga * 0.3, y - h * 0.45 * q],
        [x + nga, y - h * q, 1],
        [x + h * 0.2 * q + nga * 0.3, y - h * 0.4 * q],
        [x + h * 0.26 * q, y],
        [x, y + h * 0.13 * q],
      ],
      c,
      null,
      al * a,
    );
}

/** Bảy cổ kiếm của kiếm trủng: lệch ngang, lệch sâu, độ nghiêng, dài; xếp hàng sau trước. */
const KIEM_TRUNG = [
  [-20, -7, -0.05, 104],
  [21, -6, 0.06, 101],
  [0, -5, 0.01, 110],
  [-38, 1, -0.13, 90],
  [38, 2, 0.12, 92],
  [-11, 7, 0.03, 99],
  [13, 8, -0.04, 96],
];

/** KT-28 Họ Chiến Hồn xuất hiện: KIẾM TRỦNG. Bảy cổ kiếm gỉ từ trời cắm xuống kín chỗ trùm, lửa ma bén dọc lưỡi, cả rừng kiếm vỡ thành mảnh sáng để lộ trùm. */
function chienHien(k) {
  const m = moi();
  const mo = [1, 1, 1, 1, 1, 1, 0.78, 0.34][k];
  // sương chiến trường
  m.to((x, y) => {
    const R = [40, 52, 60, 66, 68, 68, 66, 64][k];
    const d = hypot((x - CX) / R, (y - CY - 2) / (R * 0.32));
    const c = nhieu(x / 11 + k * 0.7, y / 5, 101) * 0.7 + nhieu(x / 5 - k, y / 3, 102) * 0.3;
    if (d > 1 || c < 0.34 + d * d * 0.34 + (k >= 6 ? (k - 5) * 0.07 : 0)) return null;
    return [c > 0.62 ? 0xdce8f8 : 0x8ca0c4, 170 * mo];
  });
  // dấu kiếm sắp rơi trên đất
  const roi = [0, 3, 5, 7][k] ?? 7;
  if (k <= 2)
    KIEM_TRUNG.forEach(([dx, dy], i) => {
      if (i < roi) return;
      m.to((x, y) => {
        const d = hypot((x - CX - dx) / 7, (y - CY - dy) / 2.6);
        return d > 1 ? null : [d < 0.5 ? MA_LAM[1] : MA_LAM[3], 215];
      });
    });
  if (k <= 4)
    KIEM_TRUNG.forEach(([dx, dy, ng, L], i) => {
      if (i >= roi) return;
      const vua = k <= 2 && i >= ([0, 0, 3][k] ?? 0); // thanh đang lao xuống ở khung này
      const cao = vua && i % 2 === 0 ? 22 : 0;
      const [x, y] = [CX + dx, CY + dy + 5 - cao];
      const g = PI / 2 + ng;
      coKiem(m, x, y, g, L, 7.6, k === 4 ? SANG : GI);
      if (vua)
        for (const q of [-5, 0, 5])
          net(
            m,
            [
              [x + q, max(2, y - L - 26)],
              [x + q, max(3, y - L - 3)],
            ],
            (t) => 0.3 + t * 1.4,
            [[0, MA_LAM[1], 220]],
          );
      if (!cao) {
        // đất văng quanh mũi + lửa ma
        for (const s of [-1, 1])
          mang(
            m,
            [
              [x + s * 2, y + 1, 1],
              [x + s * 8, y - 5, 1],
              [x + s * 13, y + 2, 1],
              [x + s * 7, y + 4, 1],
            ],
            0x6c5c54,
            0x2c2428,
            250,
            0.8,
          );
        if (k === 3) {
          luaMa(m, x, y, 25, i % 2 ? 4 : -4);
          net(m, [[x, y - 12], [...doi(x, y, g + PI, L * 0.72)]], (t) => 1.8 * (1 - t * 0.6), [
            [0, MA_LAM[1], 250],
          ]);
        }
      }
    });
  if (k === 4)
    for (let i = 0; i < 18; i++) {
      const g = (i / 18) * TAU + 0.09;
      const c = [CX, CY - 44];
      net(m, [doi(...c, g, 30), doi(...c, g, 52 + bam(i, 103) * 16)], (t) => 2.6 * (1 - t) + 0.2, [
        [0.4, 0xffffff, 250],
        [0, MA_LAM[1], 235],
      ]);
    }
  // mảnh kiếm văng
  if (k >= 5) {
    const t = k - 4;
    for (let i = 0; i < 34; i++) {
      const g = bam(i, 104) * TAU;
      const v = 0.6 + bam(i, 105) * 0.6;
      const x = CX + cos(g) * (24 + t * 11 * v);
      const y = min(CY + 4 + sin(g * 5) * 13, CY - 46 + sin(g) * (32 + t * 7 * v) + t * t * 5);
      const [q, s] = [i + t * 0.8, 3 + bam(i, 106) * 5];
      mang(
        m,
        [
          [...doi(x, y, q, s), 1],
          [...doi(x, y, q + 2.5, s * 0.6), 1],
          [...doi(x, y, q - 2.3, s * 0.8), 1],
        ],
        i % 3 === 0 ? 0xffffff : i % 3 === 1 ? 0xc8d8e8 : 0x7c90ac,
        i % 2 ? 0x2c3450 : null,
        250 * mo,
        0.7,
      );
    }
    for (let i = 0; i < 9; i++) {
      const g = (i / 9) * TAU + 0.3;
      luaMa(m, CX + cos(g) * 55, CY + 4 + sin(g) * 18, [20, 15, 9][t - 1], sin(k + i) * 4, mo);
    }
  }
  return moTren(m, 5);
}

/** Âm binh: mũ trụ có chùm, vai giáp, thân khói tan xuống, tay cầm thương. `giuong` 0..1 thương giơ, `dam` 0..1 đâm ra phía `s`. */
function amBinh(m, x, y, z, s, giuong, dam, a) {
  if (a <= 0.03) return;
  const n = moi();
  const p = (u, v, q) => (q ? [x + s * u * z, y + v * z, 1] : [x + s * u * z, y + v * z]);
  mang(
    n,
    [p(-8, -29), p(8, -29), p(11, -14), p(9, 3), p(-10, 3), p(-11, -14)],
    (_u, v, e) => (e < 2 ? MA_LAM[1] : v < y - 16 * z ? 0x86b4f0 : MA_LAM[2]),
    MA_LAM[3],
    225,
  );
  for (const q of [-1, 1])
    mang(
      n,
      [p(q * 4, -31), p(q * 12, -30), p(q * 14, -22), p(q * 6, -22)],
      MA_LAM[1],
      MA_LAM[3],
      240,
      0.9,
    );
  mang(
    n,
    [p(-6, -31), p(-7, -39), p(0, -46), p(7, -39), p(6, -31)],
    (_u, v) => (v < y - 38 * z ? MA_LAM[1] : 0x1c2c5c),
    MA_LAM[3],
    250,
  );
  net(n, cong(p(0, -46), p(-4, -53), p(-11, -48)), (t) => 2.6 * (1 - t) + 0.4, [
    [0, MA_LAM[0], 240],
  ]);
  for (const u of [0.5, 4.2]) n.phu(...p(u, -34.5), 0xffffff, 255);
  dan(m, n, (_u, v) => a * kep((y + 3 * z - v) / (17 * z)));
  // thương: từ dựng đứng tới chĩa ngang
  const g = -PI / 2 + s * (0.12 + dam * 1.32);
  const tay = p(10 + dam * 5, -20 - giuong * 7);
  const [goc, mui] = [doi(...tay, g + PI, 17 * z), doi(...tay, g, (31 - dam * 8) * z)];
  net(m, [goc, mui], () => 1.1, [[0, 0xdcecff, 245]], a);
  mang(
    m,
    [[...doi(...mui, g, 9 * z), 1], doi(...mui, g + PI / 2, 3 * z), doi(...mui, g - PI / 2, 3 * z)],
    0xffffff,
    MA_LAM[3],
    250 * a,
    0.8,
  );
}

/** KT-29 Họ Chiến Hồn chuyển pha: ÂM BINH HIỆN. Tám âm binh trồi từ sương đứng hộ sau lưng và hai bên trùm, cùng giơ thương, cùng đâm ra, sóng thương quét vòng. */
function chienPha(k) {
  const m = moi();
  const mo = [1, 1, 1, 1, 1, 0.95, 0.6, 0.2][k];
  const len = [0.2, 0.62, 1, 1, 1, 1, 1, 1][k];
  const giuong = [0, 0, 0.2, 1, 0, 0, 0, 0][k];
  const dam = [0, 0, 0, 0, 1, 0.9, 0.7, 0.5][k];
  // sóng thương trên đất
  if (k >= 4) {
    const R = [46, 62, 70, 71][k - 4];
    for (let i = 0; i < 26; i++) {
      const g = (i / 26) * TAU;
      const d = (r, e) => [CX + cos(g + e) * r, CY + 3 + sin(g + e) * r * 0.36];
      mang(
        m,
        [
          [...d(R - 15, 0), 1],
          [...d(R - 6, 0.06), 1],
          [...d(R + 2, 0), 1],
          [...d(R - 6, -0.06), 1],
        ],
        i % 2 ? MA_LAM[0] : MA_LAM[1],
        MA_LAM[2],
        235 * mo,
        0.7,
      );
    }
  }
  const L = Array.from({ length: 8 }, (_, i) => {
    const g = PI + 0.24 - 0.62 + ((i + 0.5) / 8) * (PI + 0.76);
    return { i, x: CX + cos(g) * 56, y: CY + 2 + sin(g) * 17, s: cos(g) < 0 ? -1 : 1 };
  }).sort((a, b) => a.y - b.y);
  for (const { i, x, y, s } of L) {
    const rung = k === 3 ? (i % 2 ? 1 : -1) : 0;
    const n = moi();
    // phần tay thương chĩa ra không vượt mép: lính ngoài rìa lùi vào khi đâm
    amBinh(
      n,
      x - s * (dam ? 20 : 0),
      y + (1 - len) * 40 + rung,
      0.86 + (y - CY) * 0.008,
      s,
      giuong,
      dam,
      0.94,
    );
    dan(m, n, (_u, v) => (v > y + 4 ? 0 : mo));
  }
  // sương chân lính
  m.to((x, y) => {
    const d = hypot((x - CX) / 71, (y - CY + 1) / 23);
    if (d > 1 || (d < 0.5 && k > 0)) return null;
    const c = nhieu(x / 9 - k, y / 4, 107);
    return c < 0.44 + abs(d - 0.76) * 0.7 ? null : [c > 0.66 ? 0xe4f0ff : 0x9cb8e4, 165 * mo];
  });
  if (k === 3) for (const { x, y, s } of L) m.sao(x + s * 12, y - 60, 2, MA_LAM[1], 0xffffff, 240);
  return m;
}

/** KT-30 Họ Chiến Hồn gục: CHIẾN KỲ HOÁ TRO. Cờ trận rách dựng từ xác bay phần phật, bén lửa ma cháy ngược về cán, cán gãy, tàn lửa lên trời, thanh kiếm mộ còn cắm lại. */
function chienGuc(k) {
  const m = moi();
  const mo = [1, 1, 1, 1, 1, 1, 0.9, 0.42][k];
  const X = CX - 34;
  const len = [0.6, 0.88, 1, 1, 1, 1, 1, 1][k];
  const dinh = CY + 4 - 108 * len;
  const chay = [2, 2, 2, 0.94, 0.62, 0.26, -1, -1][k]; // cờ cháy tới đâu (theo bề ngang)
  // cờ
  if (chay > 0)
    m.to((x, y) => {
      const u = x - X;
      if (u < 1 || u > 92) return null;
      const song = sin(u / 11 - k * 1.7) * 5.5 * min(1, u / 34) + u * 0.06;
      const v = y - dinh - 8 - song;
      const dai = 84 - 13 * nhieu(v / 5, k * 0.4, 111) - (floor(v / 9) % 2 ? 9 : 0);
      if (v < 0 || v > 47 || u > dai * [0.32, 0.8, 1, 1, 1, 1, 1, 1][k]) return null; // cờ mở dần ra
      const lo = nhieu(u / 5, v / 5, 112);
      if (u > 40 && lo > 0.8) return null; // lỗ rách
      const q = u / 84 + (lo - 0.5) * 0.34;
      if (q > chay) return null;
      if (q > chay - 0.05) return [MA_LAM[0], 255];
      if (q > chay - 0.13) return [MA_LAM[1], 255];
      if (q > chay - 0.2) return [0x2c2430, 255];
      const doc = cos(u / 11 - k * 1.7); // sườn sóng: sáng / tối
      if (v < 4 || v > 43) return [doc > 0 ? 0xe4b464 : 0x9c6c30, 250];
      const r = hypot(u - 36, v - 23.5); // huy hiệu trăng khuyết
      if (r < 15 && hypot(u - 42, v - 20) > 12.5) return [doc > 0 ? 0xf4d088 : 0xb88040, 250];
      return [doc > 0.45 ? 0xc84c3c : doc > -0.35 ? 0x982c2c : 0x641c28, 250];
    });
  // cán cờ: gãy đôi ở hai khung cuối
  const can = (a, b) =>
    net(
      m,
      [a, b],
      () => 2.3,
      [
        [0.55, 0xd8a868, 255],
        [0, 0x6c4424, 255],
      ],
      mo,
    );
  if (k <= 5) {
    can([X, CY + 5], [X, dinh]);
    mang(
      m,
      [
        [X, dinh - 11, 1],
        [X + 4, dinh - 2],
        [X, dinh + 2, 1],
        [X - 4, dinh - 2],
      ],
      0xe8f0f8,
      0x3c4458,
    );
  } else {
    can([X, CY + 5], [X, CY - 32]);
    const g = k === 6 ? -0.62 : 0.02;
    const goc = k === 6 ? [X + 2, CY - 34] : [X + 8, CY + 10];
    can(goc, doi(...goc, g, 58));
    const mui = doi(...goc, g, 58);
    mang(
      m,
      [[...doi(...mui, g, 11), 1], doi(...mui, g + PI / 2, 4), doi(...mui, g - PI / 2, 4)],
      0xe8f0f8,
      0x3c4458,
      255 * mo,
    );
  }
  // tàn lửa bay lên
  if (k >= 3)
    for (let i = 0; i < 40; i++) {
      const t = (k - 3) / 4 - bam(i, 113) * 0.5 + 0.16;
      if (t <= 0) continue;
      const x = X + 78 * (1 - bam(i, 113) * 0.9) + sin(t * 9 + i) * 6;
      const y = CY - 62 + bam(i, 114) * 36 - t * 58;
      if (y < 6 || x > 148) continue;
      const c = MA_LAM[i % 3];
      m.phu(x, y, c, 250 * mo);
      if (i % 2) {
        m.phu(x + 1, y, c, 250 * mo);
        m.phu(x, y + 1, c, 250 * mo);
        m.phu(x + 1, y + 1, c, 210 * mo);
      }
    }
  // kiếm mộ rơi xuống cắm trước xác
  if (k >= 1) {
    const y = k === 1 ? CY - 16 : CY + 10;
    coKiem(m, CX + 34, y, PI / 2 + 0.07, 60, 5, GI, 255 * mo);
    if (k >= 2) {
      for (const s of [-1, 1])
        mang(
          m,
          [
            [CX + 34 + s, y + 1, 1],
            [CX + 34 + s * 6, y - 4, 1],
            [CX + 34 + s * 11, y + 2, 1],
            [CX + 34 + s * 5, y + 4, 1],
          ],
          0x6c5c54,
          0x2c2428,
          250 * mo,
          0.8,
        );
      luaMa(m, CX + 24, y + 2, [0, 0, 9, 13, 16, 14, 11, 7][k], sin(k * 2) * 3, mo);
      luaMa(m, CX + 45, y + 1, [0, 0, 7, 11, 12, 15, 9, 6][k], cos(k * 2) * 3, mo);
    }
  }
  return m;
}

export const KHOANH_KHAC_NGUOI = {
  "KT-25": muc(
    "Họ Huyết Ma: xuất hiện",
    huyetHien,
    "Ao máu loang, cỗ quan tài sơn đen dựng lên, bùa dán cháy, nắp nứt sáng rồi toác đôi để lộ trùm. Hiện nay lúc này không có hiệu ứng nào.",
  ),
  "KT-26": muc(
    "Họ Huyết Ma: chuyển pha",
    huyetPha,
    "Đôi cánh máu xương nhọn bung ra, vỗ mạnh, lông máu cắm thành vòng gai. Vẽ SAU LƯNG trùm. Hiện nay chỉ có rung khung hình và thanh máu chớp.",
    "sau",
  ),
  "KT-27": muc(
    "Họ Huyết Ma: gục",
    huyetGuc,
    "Thân tan thành ao máu, chín oan hồn bị giam bay về trời, ao co lại thành viên huyết châu rồi vỡ. Hiện nay là 20 hạt tròn đổi màu theo loài.",
  ),
  "KT-28": muc(
    "Họ Chiến Hồn: xuất hiện",
    chienHien,
    "Bảy cổ kiếm gỉ từ trời cắm xuống kín chỗ trùm, lửa ma bén dọc lưỡi, rừng kiếm vỡ thành mảnh sáng. Hiện nay lúc này không có hiệu ứng nào.",
  ),
  "KT-29": muc(
    "Họ Chiến Hồn: chuyển pha",
    chienPha,
    "Tám âm binh trồi từ sương đứng hộ quanh trùm, cùng giơ thương rồi cùng đâm ra, sóng thương quét vòng. Hiện nay chỉ có rung khung hình và thanh máu chớp.",
  ),
  "KT-30": muc(
    "Họ Chiến Hồn: gục",
    chienGuc,
    "Cờ trận rách dựng từ xác, bén lửa ma cháy ngược về cán, cán gãy, thanh kiếm mộ cắm lại. Hiện nay là 20 hạt tròn đổi màu theo loài.",
  ),
};
