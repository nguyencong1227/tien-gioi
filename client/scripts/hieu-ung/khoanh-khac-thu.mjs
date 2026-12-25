// KHOẢNH KHẮC CỦA TRÙM, HỌ THÚ (#2900 lô 2): họ Sói (Lang Vương, Thiên Lang Vương) và họ Hổ (Bạch Sát Hổ Vương, Hổ Hoàng Tàn Hồn).
// Mỗi khoảnh khắc một hàm vẽ riêng; quy ước khung / neo ở `kk-but.mjs`. CHỜ DUYỆT: chỉ ra trang duyệt. Tất định.
import { bam, cong, cung, doi, gay, kep, khuc, mang, net, nhieu } from "./but.mjs";
import { daVun, moi, muc, NEO } from "./kk-but.mjs";

const { PI, sin, cos, max, min, hypot, abs, atan2 } = Math;
const TAU = PI * 2;
const [CX, CY] = NEO;

/** Khép nửa hình bên phải `[lệch, y, góc?]` (từ trên xuống) thành hình đối xứng qua `x`. */
const doiXung = (x, y, P, z = 1) => {
  const f =
    (s) =>
    ([u, v, n]) =>
      n ? [x + s * u * z, y + v * z, 1] : [x + s * u * z, y + v * z];
  return [
    ...P.map(f(1)),
    ...P.filter(([u]) => u !== 0)
      .reverse()
      .map(f(-1)),
  ];
};

// ───────────────────────────── HỌ SÓI ─────────────────────────────
/** Vầng trăng tâm (x, y) bán kính `r`: vành sáng, vết lõm; `mau(d)` cho [màu, alpha] theo khoảng cách 0..1. */
function trang(m, x, y, r, P, a, che = () => false) {
  if (r < 1 || a <= 0) return;
  m.to((u, v) => {
    const d = hypot(u - x, v - y) / r;
    if (d > 1.28 || che(u, v)) return null;
    if (d > 1) return [P.quang, 70 * a * (1.28 - d) * 3.5];
    if (d > 0.93) return [P.vanh, 235 * a];
    for (const [i, j, q] of [
      [-0.35, -0.2, 0.24],
      [0.3, 0.3, 0.3],
      [0.25, -0.45, 0.16],
      [-0.3, 0.45, 0.17],
    ])
      if (hypot((u - x) / r - i, (v - y) / r - j) < q) return [P.lom, 185 * a];
    return [P.mat, 175 * a];
  });
}
const BAC = { vanh: 0xffffff, mat: 0xcfe0f4, lom: 0xa4bcdc, quang: 0xa8ccf4 };
const HUYET = { vanh: 0xffb0a0, mat: 0xd8343a, lom: 0xa01c30, quang: 0xff4a4a };

/** Sói chạy nhìn ngang (dài ~26 px khi `z` = 1), mặt hướng `s`; `co` 0..1: co chân .. duỗi hết. */
function soi(m, x, y, s, z, co, C, a = 255, g = 0) {
  const c = cos(g);
  const q = sin(g);
  const p = (u, v, n) => {
    const [i, j] = [u * z, v * z];
    const r = [x + s * (i * c - j * q), y + i * q + j * c];
    return n ? [...r, 1] : r;
  };
  // chân: duỗi hết thì vươn trước sau, co thì chụm dưới bụng; hai chân xa tối hơn
  const chan = (u, xa, t) => {
    const k = co > 0.5 ? xa : -xa * 0.45;
    net(
      m,
      [p(u, -1), p(u + k * 0.55 - 1.5, 4.5 - co * 1.5), p(u + k, 9.5 - co * 3)],
      (w) => (2.3 - w * 1.5) * z,
      [[0, C[t], 255]],
      a / 255,
    );
  };
  chan(-7, -9, 1);
  chan(7, 11, 1);
  mang(
    m,
    [p(-9, -4, 1), p(-15, -7 - co * 2), p(-23, -5 - co * 4, 1), p(-16, -2 - co), p(-9, -1, 1)],
    C[0],
    null,
    a,
  ); // đuôi
  // thân: ngực sâu, bụng thon
  mang(
    m,
    [
      p(-11, -3),
      p(-6, -5.5),
      p(1, -5),
      p(7, -8),
      p(12, -7),
      p(11, -1),
      p(6, 2.5),
      p(0, 0),
      p(-6, 0.5),
      p(-11, 1),
    ],
    (u, v) => ((u - x) * -s * q + (v - y) * c < -3.4 * z ? C[2] : C[0]),
    null,
    a,
  );
  // đầu: tai nhọn, mõm dài
  mang(
    m,
    [
      p(6, -8),
      p(8, -11),
      p(8.5, -16, 1),
      p(12, -12),
      p(16, -9.5),
      p(22, -7.5, 1),
      p(21, -5.5, 1),
      p(14, -4.5),
      p(9, -3),
    ],
    C[0],
    null,
    a,
  );
  chan(-9, -10, 0);
  chan(9, 12, 0);
  const e = p(13.5, -9);
  m.phu(e[0], e[1], C[3], a);
}
const BONG = [0x4a5f94, 0x2c3a68, 0x8ca6d8, 0xffffff];
const HON = [0x9cc4f0, 0x6c98d4, 0xe8f6ff, 0xffffff];

/** KT-07 Họ Sói xuất hiện: trăng tròn lên, bầy sói bóng từ hai phía phóng tới nhập làm một chỗ trùm đứng, rồi tiếng hú toả vòng cung lên trăng. */
function soiHien(k) {
  const m = moi();
  const mo = [0.8, 1, 1, 1, 1, 1, 0.7, 0.3][k];
  trang(
    m,
    CX,
    [78, 60, 46, 40, 38, 38, 38, 38][k],
    [13, 19, 24, 27, 28, 28, 27, 26][k],
    BAC,
    mo * 0.95,
  );
  // vệt cỏ bụi bầy sói để lại
  const xa = [45, 39, 27, 15, 0, 0, 0, 0][k];
  if (k <= 3)
    for (const [i, s, dy, z] of [
      [0, 1, -20, 0.85],
      [1, -1, -14, 0.9],
      [3, -1, 5, 1.25],
      [4, 1, 9, 1.3],
    ]) {
      const x = CX - s * (xa + (i % 3) * 5 - (k === 3 ? 4 : 0));
      if (x < 30 || x > 122) continue;
      const y = CY - 5 + dy - abs(sin(k * 1.7 + i)) * 4;
      for (let j = 0; j < 4; j++)
        net(
          m,
          [
            [x - s * (16 + j * 5), y + 6 - j * 2],
            [x - s * (26 + j * 3), y + 5 - j * 2.4],
          ],
          (t) => (1.6 - j * 0.2) * (1 - t),
          [[0, j % 2 ? 0xb8cdea : 0xe8f2ff, 170]],
          mo,
        );
      soi(m, x, y, s, z, (k + i) % 2 ? 1 : 0.2, BONG, 250 * mo);
    }
  // nhập bóng: cuộn khói xanh dựng thành cột rồi tan
  const cot = [0, 0, 0.25, 0.85, 1, 0.35, 0, 0][k];
  if (cot)
    for (let i = 0; i < 11; i++) {
      const g = (i / 11) * TAU + k * 0.8;
      const ds = Array.from({ length: 26 }, (_, j) => {
        const t = j / 25;
        const r = (25 - t * 11) * (0.7 + cot * 0.3);
        return [CX + cos(g + t * 2.6) * r, CY - 2 + sin(g + t * 2.6) * r * 0.36 - t * 74 * cot];
      });
      net(
        m,
        ds,
        (t) => 3.8 * sin(PI * min(1, t * 0.85 + 0.12)),
        [
          [0.6, 0xdcecff, 200],
          [0.25, 0x7c9cd4, 185],
          [0, 0x3c5088, 165],
        ],
        mo * (k === 5 ? 0.55 : 0.9),
      );
    }
  // tiếng hú: vòng cung nở về phía trăng
  if (k >= 4)
    for (let i = 0; i < 3; i++) {
      const r = 14 + (k - 4) * 12 + i * 11;
      if (r > 62) continue;
      net(
        m,
        cung(CX, CY - 52, r, r * 0.8, -PI * 0.86, -PI * 0.14, 50),
        (t) => (2.2 - i * 0.5) * sin(PI * t) + 0.2,
        [
          [0.4, 0xffffff, 235],
          [0, 0x9cc8ff, 200],
        ],
        mo,
      );
    }
  // vành bụi dưới chân lúc nhập: một dải khói rách theo nhiễu, loãng dần khi nở
  if (k >= 3) {
    const R = [23, 38, 48, 54, 57][k - 3];
    const day = 0.42 - (k - 3) * 0.05;
    m.to((x, y) => {
      const [u, v] = [(x - CX) / R, (y - CY + 2) / (R * 0.4)];
      const d = abs(hypot(u, v) - 1) / day;
      const c = nhieu(x / 6 + k * 3, y / 4, 11) * 0.65 + nhieu(x / 3, y / 2.4, 12) * 0.35;
      if (d > 1 || c < 0.34 + d * 0.4) return null;
      return [c > 0.62 + d * 0.3 ? 0xe4eefc : 0x9cb0d4, 150 * mo];
    });
  }
  return m;
}

/** Đầu sói nhìn thẳng, tâm trán (x, y), cỡ `z`; mắt `mat`. */
function matSoi(m, x, y, z, C, mat, a) {
  mang(
    m,
    doiXung(
      x,
      y,
      [
        [0, -13],
        [8, -15, 1],
        [17, -36, 1],
        [25, -13, 1],
        [29, -3],
        [37, 9, 1],
        [28, 11, 1],
        [31, 21, 1],
        [20, 20, 1],
        [14, 27],
        [9, 34],
        [0, 37],
      ],
      z,
    ),
    (u, v) => {
      const [i, j] = [abs(u - x) / z, (v - y) / z];
      if (i > 12 && i < 21 && j < -13 && j > -30 + abs(i - 17) * 4) return [C[2], 215]; // lòng tai
      if (i < 7 && j > 9 + i * 0.6) return [C[1], 235]; // mõm
      if (i > 20 && (i * 0.8 + j + 60) % 6 < 1.4) return [C[2], 215]; // lông má
      return [C[0], 228];
    },
    C[3],
    a,
    1.3,
  );
  for (const s of [-1, 1])
    mang(
      m,
      [
        [x + s * 7 * z, y + 6 * z, 1],
        [x + s * 11 * z, y - 1 * z],
        [x + s * 20 * z, y - 4 * z, 1],
        [x + s * 14 * z, y + 6 * z],
      ],
      mat,
      0xffffff,
      a,
      0.8,
    );
  mang(
    m,
    doiXung(
      x,
      y,
      [
        [0, 20],
        [5, 20],
        [3, 25],
        [0, 26],
      ],
      z,
    ),
    0x180408,
    null,
    a,
  ); // mũi
  net(
    m,
    cong([x - 12 * z, y + 27 * z], [x, y + 33 * z], [x + 12 * z, y + 27 * z]),
    () => 0.9,
    [[0, C[3], 255]],
    a / 255,
  );
  for (const s of [-1, 1])
    net(
      m,
      [
        [x + s * 7 * z, y + 28 * z],
        [x + s * 6 * z, y + 37 * z],
      ],
      (t) => 2 * (1 - t) + 0.2,
      [[0, 0xffffff, 255]],
      a / 255,
    );
}

/** KT-08 Họ Sói chuyển pha: HUYẾT NGUYỆT. Trăng bạc bị bóng đỏ nuốt dần, đầu sói đỏ khổng lồ hiện sau lưng trùm sáng mắt, ba vệt vuốt xé ngang rồi tan thành sợi lông máu. */
function soiPha(k) {
  const m = moi();
  const mo = [0.85, 1, 1, 1, 1, 1, 0.65, 0.28][k];
  const [tx, ty, r] = [CX, 43, 32];
  const nuot = [0, 0.35, 0.75, 1, 1, 1, 1, 1][k];
  const bien = (u) => tx - r + nuot * r * 2.3 - ((u - ty) / r) ** 2 * 5;
  trang(m, tx, ty, r, BAC, mo, (u, v) => u < bien(v));
  trang(m, tx, ty, r, HUYET, mo, (u, v) => u >= bien(v));
  // đầu sói đỏ
  const hien = [0, 0, 0.45, 0.9, 1, 0.95, 0.45, 0][k];
  if (hien)
    matSoi(
      m,
      CX,
      [0, 0, 56, 48, 46, 46, 44, 0][k],
      0.9 + min(k, 5) * 0.03,
      [0x3c0a1c, 0x68142c, 0x9c2438, 0xff7a70],
      k >= 3 ? 0xffe27a : 0xff6a5a,
      245 * hien * mo,
    );
  // sóng cỏ rạp quanh chân
  if (k >= 3) {
    const R = [26, 44, 58, 66, 70][k - 3];
    for (let i = 0; i < 30; i++) {
      const g = (i / 30) * TAU + bam(i, 14) * 0.15;
      const L = (13 - (k - 3) * 1.6) * (0.6 + bam(i, 15) * 0.5);
      const a = [CX + cos(g) * (R - L), CY + sin(g) * (R - L) * 0.4];
      net(
        m,
        cong(a, [a[0] + cos(g) * L * 0.5, a[1] - 3], [CX + cos(g) * R, CY + sin(g) * R * 0.4]),
        (t) => 2 * (1 - t) + 0.3,
        [
          [0.5, 0xffc8b8, 240],
          [0, 0xe0404a, 220],
        ],
        mo,
      );
    }
  }
  // ba vệt vuốt
  if (k >= 4 && k <= 6)
    for (let i = 0; i < 3; i++) {
      const o = (i - 1) * 17;
      const S = cong(
        [CX + 52 + o * 0.5, CY - 84 + o * 0.5],
        [CX + 6 + o, CY - 60 + o * 0.4],
        [CX - 40 + o * 0.9, CY - 4 + o * 0.2],
      );
      const ds = khuc(S, k === 4 ? 0 : (k - 4) * 0.33, k === 4 ? 0.72 : 1);
      net(
        m,
        ds,
        (t) => 4.6 * sin(PI * t) ** 0.8 * (1 - (k - 4) * 0.24) + 0.2,
        [
          [0.62, 0xffffff, 255],
          [0.3, 0xffa090, 245],
          [0, 0xc81c34, 225],
        ],
        mo,
      );
    }
  // lông máu bay lên
  if (k >= 4)
    for (let i = 0; i < 26; i++) {
      const t = (k - 4) / 4 + bam(i, 16) * 0.25;
      const g = bam(i, 17) * TAU;
      const [x, y] = [CX + cos(g) * (22 + t * 34), CY - 56 + sin(g) * 38 - t * 16];
      net(
        m,
        cong([x, y], [x + 4 * cos(g), y - 5], [x + 8 * cos(g), y - 3 + sin(g) * 5]),
        (u) => 1.4 * sin(PI * u) + 0.2,
        [[0, i % 3 ? 0xe0404a : 0xffb0a0, 235]],
        mo,
      );
    }
  return m;
}

/** KT-09 Họ Sói gục: trăng khuyết nứt vỡ thành mảnh rơi, thân trùm tan thành bầy hồn sói chạy vòng lên trời theo lối trăng. */
function soiGuc(k) {
  const m = moi();
  const mo = [1, 1, 1, 1, 1, 0.95, 0.75, 0.4][k];
  // lối trăng: dải sáng xoắn từ chân lên
  const loi = (t) => {
    const g = -0.6 + t * 5.6;
    const r = 43 - t * 18;
    return [CX + cos(g) * r, CY - 4 - t * 92 + sin(g) * r * 0.2, -sin(g)];
  };
  const dau = [0.12, 0.35, 0.6, 0.82, 1, 1, 1, 1][k];
  const D = Array.from({ length: 160 }, (_, i) => loi(i / 159));
  net(
    m,
    khuc(D, max(0, (k - 3) * 0.2), dau),
    (t) => 3.4 * sin(PI * min(1, t * 0.9 + 0.08)),
    [
      [0.6, 0xf4faff, 120],
      [0, 0x9cc4f4, 85],
    ],
    mo,
  );
  // trăng khuyết: nguyên (0-2), nứt (3-4), rồi mảnh rơi
  const [tx, ty, r] = [CX, 32, 20];
  const khuyet = (u, v) => hypot(u - tx - 9, v - ty + 4) < 17;
  if (k <= 4) {
    trang(m, tx, ty, r, BAC, [0.5, 0.85, 1, 1, 1][k], khuyet);
    if (k >= 3)
      for (let i = 0; i < k; i++) {
        const g = 1.5 + i * 0.75;
        net(m, gay(doi(tx, ty, g, 21), doi(tx + 2, ty, g + 0.2, 6), 4, 2.4, i), () => 0.9, [
          [0, 0x2c4474, 255],
        ]);
      }
  } else {
    const t = k - 4;
    for (let i = 0; i < 15; i++) {
      const g = 0.9 + (i / 15) * 4.4;
      const q = 10 + bam(i, 23) * 9;
      const x = tx + cos(g) * (q + t * 7 * (0.6 + bam(i, 24)));
      const y = ty + sin(g) * q + t * t * 5.5 * (0.5 + bam(i, 25) * 0.8);
      const s = 5.4 - t * 0.9;
      const w = i * 1.3 + t * 0.6;
      mang(
        m,
        [
          [...doi(x, y, w, s), 1],
          [...doi(x, y, w + 1.9, s * 0.8), 1],
          [...doi(x, y, w + 3.9, s * 0.95), 1],
        ],
        i % 2 ? 0xcfe0f4 : 0xa4bcdc,
        0xffffff,
        245 * mo,
        0.8,
      );
    }
  }
  // bầy hồn sói
  for (let i = 0; i < 4; i++) {
    const t = -0.08 + k * 0.185 - i * 0.2;
    if (t < 0 || t > 1) continue;
    const [x, y, huong] = loi(t);
    soi(
      m,
      x,
      y,
      huong >= 0 ? 1 : -1,
      1.2 - t * 0.45,
      (k + i) % 2 ? 1 : 0.25,
      HON,
      240 * mo * min(1, (1.05 - t) * 5),
      -0.28,
    );
  }
  // lông tan từ xác
  for (let i = 0; i < 24; i++) {
    const t = kep(k / 7 + bam(i, 26) * 0.3 - 0.1);
    if (t <= 0 || t >= 1) continue;
    const x = CX + (bam(i, 27) - 0.5) * 78 + sin(t * 6 + i) * 4;
    const y = CY - 4 - t * (28 + bam(i, 28) * 40);
    net(
      m,
      [
        [x - 2.4, y + 1.4],
        [x + 2.4, y - 1.4],
      ],
      (u) => 1.3 * sin(PI * u) + 0.2,
      [[0, i % 3 ? 0xa8c8f0 : 0xf4faff, 230 * (1 - t)]],
      mo,
    );
  }
  return m;
}

// ───────────────────────────── HỌ HỔ ─────────────────────────────
/** Lá cỏ tranh: gốc (x, y), cao `L`, ngả `nga`; phần dưới `cat` (0..1) còn lại, `phan` 1 vẽ ngọn đã đứt. */
function co(x, y, L, nga) {
  return cong(
    [x, y],
    [x + nga * 0.15, y - L * 0.45],
    [x + nga * 0.5, y - L * 0.8],
    [x + nga, y - L],
  );
}
const CO = [
  [
    [0.5, 0x5c8840, 250],
    [0, 0x24442c, 250],
  ],
  [
    [0.55, 0x9cc45c, 250],
    [0.2, 0x5c8c3c, 250],
    [0, 0x2c5030, 248],
  ],
  [
    [0.62, 0xe8f4b4, 250],
    [0.25, 0x94bc50, 250],
    [0, 0x3c6430, 248],
  ],
];

/** KT-10 Họ Hổ xuất hiện: cỏ tranh mọc kín, trong bóng tối sáng lên một đôi mắt, rồi vuốt chém ngang, ngọn cỏ đứt bay tung để lộ trùm. */
function hoHien(k) {
  const m = moi();
  const mo = [1, 1, 1, 1, 1, 1, 0.8, 0.4][k];
  const cao = [0.18, 0.62, 1, 1, 1, 0.85, 0.55, 0.24][k];
  // bóng tối trong bụi cỏ
  const toi = [0, 0.5, 0.9, 0.95, 0.3, 0, 0, 0][k];
  if (toi)
    m.to((x, y) => {
      const d = hypot((x - CX) / 47, (y - CY + 32) / 40) + (nhieu(x / 9, y / 9, 2) - 0.5) * 0.3;
      return d > 1 ? null : [0x101c18, 205 * toi * min(1, (1 - d) * 3)];
    });
  // cỏ ba hàng từ sau ra trước
  const cat = k >= 4;
  for (let h = 0; h < 3; h++)
    for (let i = 0; i < 17; i++) {
      const u = (i + (h % 2) * 0.5 - 8.2) / 8.2;
      const x = CX + u * 54;
      const y = CY - 8 + h * 8 + (1 - u * u) * 4 * (h - 0.5);
      const L = (62 + bam(i, h) * 30 - abs(u) * 26 - h * 7) * cao;
      const nga = u * 10 + (bam(i, h, 2) - 0.5) * 12 + sin(k * 1.4 + i) * 3;
      const D = co(x, y, L, nga);
      const c = 0.34 + 0.1 * sin(i * 1.7 + h);
      net(
        m,
        cat ? khuc(D, 0, c) : D,
        (t) => (cat ? 2.7 - t * 0.8 : 2.8 * (1 - t) ** 0.7 + 0.2),
        CO[h],
        mo,
      );
      if (!cat || (i + h) % 2) continue;
      // ngọn đứt văng ra
      const t = k - 3;
      const g = i * 0.9 + t * 0.9;
      const [nx, ny] = [
        x + u * t * 4 + (bam(i, h, 5) - 0.5) * 9 * t,
        y - L * 0.7 - t * 11 + t * t * 3.6,
      ];
      const s = 13 - t * 1.6;
      net(
        m,
        cong(doi(nx, ny, g, -s), [nx, ny - 3], doi(nx, ny, g, s)),
        (q) => 2.2 * (1 - q) + 0.3,
        CO[h],
        mo * 0.95,
      );
    }
  // đôi mắt
  if (k === 2 || k === 3)
    for (const s of [-1, 1]) {
      const [x, y] = [CX + s * 15, CY - 46];
      m.to((u, v) => {
        const d = hypot((u - x) / 15, (v - y) / 11);
        return d < 1 ? [0x6ce0a8, 175 * (1 - d)] : null;
      });
      mang(
        m,
        [
          [x - s * 8, y + 4, 1],
          [x, y - 4],
          [x + s * 10, y - 5, 1],
          [x + s * 3, y + 5],
        ],
        k === 3 ? 0xfcffd8 : 0xd8ffb0,
        0x0c2c20,
        255,
      );
      net(
        m,
        [
          [x, y - 3],
          [x, y + 3],
        ],
        () => 1.1,
        [[0, 0x0c1814, 255]],
      );
    }
  // vuốt chém ngang
  if (k >= 3 && k <= 5)
    for (let i = 0; i < 4; i++) {
      const o = i * 10;
      const S = cong(
        [CX - 64 + i * 3, CY - 74 + o],
        [CX, CY - 46 + o * 0.9],
        [CX + 64 - i * 3, CY - 58 + o * 1.05],
      );
      const ds = khuc(S, [0, 0.15, 0.55][k - 3], [0.5, 1, 1][k - 3]);
      net(
        m,
        ds,
        (t) => 3.8 * sin(PI * t) ** 0.7 + 0.2,
        [
          [0.5, 0xffffff, 255],
          [0.2, 0xd8f4ff, 235],
          [0, 0x7cb4d0, 200],
        ],
        mo * (k === 5 ? 0.7 : 1),
      );
    }
  return m;
}

/** KT-11 Họ Hổ chuyển pha: VẰN HỔ RỜI THÂN. Vằn đen viền lửa bay ra kết thành lồng xoay quanh trùm, rồi tiếng gầm thổi bung: vằn văng, đất nứt, đá nảy. */
function hoPha(k) {
  const m = moi();
  const mo = [0.8, 1, 1, 1, 1, 1, 0.7, 0.3][k];
  const bung = max(0, k - 4);
  // vòng gầm răng cưa trên đất
  if (k >= 4) {
    const R = [30, 50, 63, 70][k - 4];
    m.to((x, y) => {
      const [dx, dy] = [x - CX, (y - CY) / 0.4];
      const d = hypot(dx, dy);
      const rg = R - 5 + abs((((atan2(dy, dx) / TAU) * 26 + 26) % 1) - 0.5) * 11;
      if (d > rg || d < rg - 11 + bung * 1.6) return null;
      return [d > rg - 3 ? 0xfff4c8 : d > rg - 7 ? 0xffb03c : 0xc85c20, 230 * mo];
    });
    daVun(m, 16, (k - 3) / 5, 50, 60, [0xc8b494, 0x6c5840], mo);
  }
  // lồng vằn: 3 tầng x 8 vằn trên mặt bầu dục, vằn phía sau tối hơn
  const thu = [1.35, 1.12, 1, 0.94, 0.88, 1.12, 1.36, 1.5][k];
  const V = [];
  for (let h = 0; h < 3; h++)
    for (let i = 0; i < 7; i++) V.push({ g: ((i + h * 0.5) / 7) * TAU + k * 0.36, h, i });
  V.sort((a, b) => sin(a.g) - sin(b.g));
  for (const { g, h, i } of V) {
    const sau = sin(g) < -0.15;
    const cy = CY - 14 - h * 26;
    const rx = [44, 46, 34][h] * thu;
    const at = (o, v) => [CX + cos(g + o) * rx, cy + sin(g + o) * rx * 0.24 + v - bung * h * 3];
    const da = [0.35, 0.75, 1, 1, 1, 0.85, 0.65, 0.45][k];
    const ds = cong(at(-0.3, -20 * da), at(0.16, -9 * da), at(0.2, 6 * da), at(-0.22, 17 * da));
    const day = (3 - bung * 0.45) * da;
    const nong = k >= 3;
    net(
      m,
      ds,
      (t) => day * (1 - abs(t * 1.7 - 0.6) ** 1.6 * 0.75) * (1 - t ** 5) + 1.1,
      [[0, nong ? 0xffa030 : 0xd87828, sau ? 120 : 225]],
      mo,
    );
    net(
      m,
      ds,
      (t) => day * (1 - abs(t * 1.7 - 0.6) ** 1.6 * 0.75) * (1 - t ** 5),
      [
        [0.75, nong ? 0x5a2410 : 0x38201c, sau ? 150 : 255],
        [0, 0x180c10, sau ? 150 : 255],
      ],
      mo,
    );
    // lửa liếm trên vằn trước
    if (nong && !sau && k <= 5) {
      const [x, y] = ds[24];
      const L = 9 + bam(i, h, k) * 8;
      net(
        m,
        cong([x, y - 1], [x + 3, y - L * 0.5], [x + (bam(i, k) - 0.5) * 6, y - L]),
        (t) => 2.5 * (1 - t),
        [
          [0.5, 0xfff0a0, 250],
          [0, 0xff8a28, 235],
        ],
        mo,
      );
    }
  }
  // sóng gầm: chùm vệt gió toả từ trước ngực
  if (k === 4 || k === 5)
    for (let i = 0; i < 18; i++) {
      const g = (i / 18) * TAU + 0.1;
      const a = 30 + (k - 4) * 14;
      const L = (12 + bam(i, 52) * 12) * (k === 4 ? 1 : 0.8);
      net(
        m,
        [doi(CX, CY - 44, g, a), doi(CX, CY - 44, g, a + L)],
        (t) => 2 * sin(PI * t) + 0.2,
        [[0, 0xfff8dc, 235]],
        mo,
      );
    }
  return m;
}

/** Mặt hổ nhìn thẳng (hồn): tai tròn, má bành, vằn trán ba vạch cong. */
function matHo(m, x, y, z, a) {
  mang(
    m,
    doiXung(
      x,
      y,
      [
        [0, -21],
        [12, -20, 1],
        [14, -28],
        [22, -31],
        [28, -25],
        [25, -15, 1],
        [29, -4],
        [37, 5, 1],
        [30, 9],
        [33, 18, 1],
        [22, 20],
        [13, 28],
        [0, 31],
      ],
      z,
    ),
    (u, v) => {
      const [i, j] = [abs(u - x) / z, (v - y) / z];
      if (hypot(i - 20.5, j + 22) < 4) return [0xa85c20, 200];
      if (j < -4 && i < 10 && abs(((j + 20 + i * 0.35) % 5) - 1) < 1) return [0x5c3014, 205]; // vằn trán
      if (i > 17 && j > -8 && j < 14 && abs(((j + 20 - i * 0.4) % 7) - 1) < 1)
        return [0x5c3014, 205]; // vằn má
      if (hypot(i / 12, (j - 17) / 10) < 1) return [0xfff4d0, 190];
      return [0xf0b04c, 150];
    },
    0xffe8a8,
    a,
    1.3,
  );
  for (const s of [-1, 1])
    mang(
      m,
      [
        [x + s * 5 * z, y + 1 * z, 1],
        [x + s * 11 * z, y - 5 * z],
        [x + s * 17 * z, y - 4 * z, 1],
        [x + s * 11 * z, y + 2 * z],
      ],
      0xffffff,
      0xc87818,
      a,
      0.8,
    );
  mang(
    m,
    doiXung(
      x,
      y,
      [
        [0, 9],
        [5, 9],
        [2, 14],
        [0, 15],
      ],
      z,
    ),
    0x8c3c28,
    null,
    a,
  );
  for (const s of [-1, 1])
    net(
      m,
      [
        [x + s * 6 * z, y + 17 * z],
        [x + s * 5 * z, y + 26 * z],
      ],
      (t) => 2.2 * (1 - t) + 0.3,
      [[0, 0xffffff, 255]],
      a / 255,
    );
}

/** KT-12 Họ Hổ gục: HỔ PHÁCH. Hồn mặt hổ chìm xuống đất (hổ chết, tinh phách thấm đất hoá hổ phách), khối hổ phách mọc lên bọc xác rồi vỡ thành bụi vàng. */
function hoGuc(k) {
  const m = moi();
  const mo = [1, 1, 1, 1, 1, 1, 0.85, 0.45][k];
  // vũng tinh phách
  const R = [12, 24, 38, 46, 48, 50, 52, 50][k];
  m.to((x, y) => {
    const d = hypot((x - CX) / R, (y - CY) / (R * 0.36)) + (nhieu(x / 7, y / 4, 5) - 0.5) * 0.24;
    return d > 1
      ? null
      : d > 0.86
        ? [0xffe08c, 215 * mo]
        : [d > 0.5 ? 0xd88a24 : 0xf0b040, (k >= 6 ? 110 : 165) * mo];
  });
  // mặt hổ chìm, phần dưới mặt đất bị nuốt dần
  if (k <= 3)
    matHo(
      m,
      CX,
      [CY - 82, CY - 72, CY - 52, CY - 28][k],
      [1.05, 1.1, 1, 0.8][k],
      [150, 235, 205, 95][k],
    );
  // dòng tinh phách chảy xuống
  if (k <= 4)
    for (let i = 0; i < 13; i++) {
      const x = CX + (i - 6) * 7 + sin(i * 2 + k) * 3;
      const t = (bam(i, 61) + k * 0.24) % 1;
      const y = CY - 78 + t * 72;
      net(
        m,
        [
          [x, y - 13],
          [x, y],
        ],
        (u) => 0.3 + u * 1.7,
        [
          [0.6, 0xfffbe0, 245],
          [0, 0xffbc48, 225],
        ],
        mo,
      );
    }
  // khối hổ phách: chùm tinh thể
  const moc = [0, 0, 0.25, 0.65, 1, 1, 0, 0][k];
  if (moc)
    for (const [dx, L, w, nga] of [
      [-15, 52, 11, -8],
      [17, 48, 11, 10],
      [0, 70, 14, 1],
      [-33, 32, 9, -13],
      [35, 30, 9, 14],
      [-9, 30, 9, -4],
      [13, 27, 9, 6],
    ]) {
      const [x, y, h] = [CX + dx, CY + 5 - abs(dx) * 0.12, L * moc];
      const dinh = [x + nga * moc, y - h];
      mang(
        m,
        [
          [x - w, y, 1],
          [dinh[0] - w * 0.75, dinh[1] + 11, 1],
          [...dinh, 1],
          [dinh[0] + w * 0.8, dinh[1] + 14, 1],
          [x + w, y, 1],
        ],
        (u, v) => {
          const t = kep((y - v) / max(1, h));
          const q = (u - x - nga * moc * t) / w;
          if (abs(q + 0.18) < 0.08) return [0xfff6cc, 235];
          return q < -0.18 ? [0xffd06a, 185] : q < 0.4 ? [0xe89a30, 175] : [0xac6018, 195];
        },
        0xffeca8,
        245 * mo,
      );
    }
  // vết nứt trước khi vỡ
  if (k === 5)
    for (let i = 0; i < 7; i++)
      net(
        m,
        gay(
          [CX, CY - 30],
          [CX + cos(i * 0.9 + 0.3) * 34, CY - 30 + sin(i * 0.9 + 0.3) * 30],
          5,
          5,
          i,
        ),
        (t) => 1.7 * (1 - t) + 0.4,
        [[0, 0xffffff, 255]],
      );
  // vỡ: mảnh và bụi vàng
  if (k >= 6) {
    const t = k - 5;
    for (let i = 0; i < 24; i++) {
      const g = (i / 24) * TAU + bam(i, 62);
      const r = 12 + t * 16 * (0.5 + bam(i, 63) * 0.7);
      const [x, y] = [CX + cos(g) * r, CY - 30 + sin(g) * r * 0.8 + t * t * 4];
      const s = (6 - t * 1.3) * (0.6 + bam(i, 64) * 0.6);
      mang(
        m,
        [
          [...doi(x, y, i, s), 1],
          [...doi(x, y, i + 2, s * 0.8), 1],
          [...doi(x, y, i + 4, s), 1],
        ],
        i % 2 ? 0xffd06a : 0xd88428,
        0xfff0b8,
        250 * mo,
        0.7,
      );
    }
    for (let i = 0; i < 22; i++)
      m.sao(
        CX + (bam(i, 65) - 0.5) * 118,
        CY - 6 - bam(i, 66) * 84 - t * 5,
        i % 3 ? 1 : 2,
        0xffc858,
        0xffffff,
        235 * mo,
      );
  }
  return m;
}

export const KHOANH_KHAC_THU = {
  "KT-07": muc(
    "Họ Sói: xuất hiện",
    soiHien,
    "Trăng tròn lên, bầy sói bóng từ hai phía phóng tới nhập làm một chỗ trùm đứng, rồi tiếng hú toả vòng cung. Hiện nay lúc này không có hiệu ứng nào.",
  ),
  "KT-08": muc(
    "Họ Sói: chuyển pha",
    soiPha,
    "Huyết nguyệt: trăng bạc bị nuốt đỏ, đầu sói lớn hiện sau lưng trùm, ba vệt vuốt xé ngang. Hiện nay chỉ có rung khung hình và thanh máu chớp.",
  ),
  "KT-09": muc(
    "Họ Sói: gục",
    soiGuc,
    "Trăng khuyết nứt vỡ, thân trùm tan thành bầy hồn sói chạy vòng lên trời. Hiện nay là 20 hạt tròn đổi màu theo loài.",
  ),
  "KT-10": muc(
    "Họ Hổ: xuất hiện",
    hoHien,
    "Cỏ tranh mọc kín, đôi mắt sáng lên trong bóng tối, vuốt chém ngang, ngọn cỏ đứt bay để lộ trùm. Hiện nay lúc này không có hiệu ứng nào.",
  ),
  "KT-11": muc(
    "Họ Hổ: chuyển pha",
    hoPha,
    "Vằn hổ viền lửa rời thân kết thành lồng xoay, tiếng gầm thổi bung, đá nảy. Hiện nay chỉ có rung khung hình và thanh máu chớp.",
  ),
  "KT-12": muc(
    "Họ Hổ: gục",
    hoGuc,
    "Hồn mặt hổ chìm xuống đất hoá khối hổ phách bọc xác, rồi nứt vỡ thành bụi vàng. Hiện nay là 20 hạt tròn đổi màu theo loài.",
  ),
};
