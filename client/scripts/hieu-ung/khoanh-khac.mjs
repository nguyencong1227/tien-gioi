// KHOẢNH KHẮC CỦA TRÙM (#2900): hiệu ứng lúc XUẤT HIỆN, CHUYỂN PHA, GỤC, vẽ riêng theo HỌ trùm (chiêu ra đòn là của `hu-*.mjs`).
// Mỗi khoảnh khắc một hàm vẽ, dùng bộ bút chung `but.mjs`; đè lên hình trùm nên lòng giữa để thoáng. CHỜ DUYỆT: chỉ ra trang duyệt.
// Khung 152x156, NEO chân trùm tại (76, 122), vẽ cho trùm cao ~64-80 px; trùm to hơn thì game phóng theo cỡ thân. Tất định.
import { bam, cong, cung, dan, doi, em, gay, giot, kep, khuc, Man, mang, net } from "./but.mjs";

const { PI, sin, cos, max, min, floor, hypot, abs, atan2 } = Math;
const TAU = PI * 2;
export const RONG = 152;
export const CAO = 156;
export const NEO = [76, 122];
const [CX, CY] = NEO;
const moi = () => new Man(RONG, CAO);

/** Thân rắn / giao có vảy theo đường `ds` (vẽ từ đuôi tới đầu): `rong(t)` nửa bề ngang; `P = {sang, giua, toi, bung, vien}`. */
function than(m, ds, rong, P, mo = 1, loc = undefined) {
  if (ds.length < 2 || mo <= 0) return;
  const n = moi();
  const N = ds.length - 1;
  const huong = (i) => {
    const [a, b] = [ds[max(0, i - 1)], ds[min(N, i + 1)]];
    return atan2(b[1] - a[1], b[0] - a[0]);
  };
  for (const vien of [true, false])
    for (let i = 0; i <= N; i++) {
      const r = rong(i / N) + (vien ? 1.1 : 0);
      const [x, y] = ds[i];
      const g = huong(i);
      for (let v = floor(y - r); v <= y + r; v++)
        for (let u = floor(x - r); u <= x + r; u++) {
          const [dx, dy] = [u + 0.5 - x, v + 0.5 - y];
          if (hypot(dx, dy) > r) continue;
          if (vien) {
            n.phu(u, v, P.vien, 255);
            continue;
          }
          const q = (-dx * sin(g) + dy * cos(g)) * (cos(g) >= 0 ? 1 : -1); // < 0: lưng, > 0: bụng
          const e = q / r;
          const vay = (floor(i / 3) + floor((q + 40) / 2.4)) % 2 === 0;
          n.phu(u, v, e > 0.45 ? P.bung : e < -0.5 ? P.sang : vay ? P.giua : P.toi, 255);
        }
    }
  dan(m, n, loc ? (x, y) => mo * loc(x, y) : () => mo);
}

/** Một chiếc vảy nhọn đuôi, tâm (x, y), quay góc `g`, dài `s`; `lat` 0..1 là độ nghiêng (vảy lật khi bay). */
function vay(m, x, y, s, g, lat, C, a = 255) {
  const d = (u, v) => [
    x + cos(g) * u * s - sin(g) * v * s * lat,
    y + sin(g) * u * s + cos(g) * v * s * lat,
  ];
  mang(
    m,
    [
      [...d(-1, 0), 1],
      [...d(-0.35, -0.72)],
      [...d(0.45, -0.5)],
      [...d(1.05, 0), 1],
      [...d(0.45, 0.5)],
      [...d(-0.35, 0.72)],
    ],
    (u, v) => ((u - x) * -sin(g) + (v - y) * cos(g) < 0 ? C[0] : C[1]),
    s > 2.6 ? C[2] : null,
    a,
    0.8,
  );
}

/** Vết nứt toả quanh chân trên mặt đất (dẹt theo phối cảnh): `n` nhánh dài `R`, lõi sáng `loi`, mép `mep`. */
function nut(m, n, R, hat, loi, mep, mo) {
  for (let i = 0; i < n; i++) {
    const g = ((i + bam(i, hat) * 0.6) / n) * TAU;
    const L = R * (0.62 + bam(i, hat, 1) * 0.38);
    const ds = gay(
      [CX + cos(g) * 9, CY + sin(g) * 4],
      [CX + cos(g) * L, CY + sin(g) * L * 0.42],
      5,
      5,
      i + hat,
    );
    net(m, ds, (t) => 2.3 * (1 - t) + 0.7, [[0, mep, 235]], mo);
    if (loi !== null) net(m, ds, (t) => 1.2 * (1 - t) + 0.3, [[0, loi, 255]], mo);
  }
}

/** Đá vụn nảy lên rồi rơi: `t` 0..1 theo đời, `R` tầm văng ngang. */
function daVun(m, n, t, R, cao, C, mo) {
  for (let i = 0; i < n; i++) {
    const g = (i / n) * TAU + bam(i, 71);
    const v = 0.55 + bam(i, 72) * 0.45;
    const [x, y] = [
      CX + cos(g) * (12 + R * t * v),
      CY + sin(g) * (5 + R * 0.4 * t * v) - 4 * t * (1 - t) * cao * v,
    ];
    const s = 1.4 + bam(i, 73) * 2.2;
    mang(
      m,
      [
        [x - s, y + s * 0.5, 1],
        [x - s * 0.4, y - s, 1],
        [x + s, y - s * 0.3, 1],
        [x + s * 0.6, y + s, 1],
      ],
      (_u, w) => (w < y ? C[0] : C[1]),
      null,
      255 * mo,
    );
  }
}

// ───────────────────────────── HỌ XÀ (Xích Mãng, Thanh Xà, Huyền Lân Xà Quân...) ─────────────────────────────
const XA_SAU = { sang: 0xb8602c, giua: 0x942c22, toi: 0x6c1c20, bung: 0xb08850, vien: 0x2c0810 };
const XA = { sang: 0xffb04a, giua: 0xe04426, toi: 0xa82420, bung: 0xffd88a, vien: 0x3a0c14 };

/** Đầu rắn ngẩng tại (x, y), quay mặt `s` (-1 trái, 1 phải); `ha` 0..1 độ há miệng. */
function dauXa(m, x, y, s, ha, P, a = 255) {
  const p = (u, v, n) => (n ? [x + s * u * 1.3, y + v * 1.3, 1] : [x + s * u * 1.3, y + v * 1.3]);
  // mang bành sau gáy, viền sáng
  if (ha > 0.2)
    for (const q of [-1, 1])
      mang(
        m,
        [p(3, q * 3, 1), p(-3, q * 8 * ha - 1), p(-11, q * 8.5 * ha), p(-19, q * 2, 1)],
        (_u, v) => (abs(v - y) > 7 * ha ? P.sang : P.toi),
        P.vien,
        a,
      );
  mang(
    m,
    [p(-6, 3), p(-7, -4), p(-1, -7), p(7, -5 - ha * 3), p(13, -2 - ha * 5, 1), p(4, 0, 1)],
    (_u, v) => (v < y - 5 ? P.sang : P.giua),
    P.vien,
    a,
  );
  mang(
    m,
    [p(-6, 1, 1), p(4, 0, 1), p(11, 1 + ha * 7, 1), p(4, 5 + ha * 4), p(-5, 5)],
    P.bung,
    P.vien,
    a,
  );
  if (ha > 0.3) {
    for (const u of [9.5, 6.5])
      net(
        m,
        [p(u, -1 - ha * 3), p(u - 0.6, 3.4 - ha)],
        (t) => 1.2 * (1 - t) + 0.2,
        [[0, 0xffffff, 255]],
        a / 255,
      );
    net(m, cong(p(5, 1), p(13, 1), p(17, 4)), () => 0.6, [[0, 0xff5a6a, 255]], a / 255);
  }
  const [mx, my] = p(1.5, -4);
  for (const [u, c] of [
    [-1, 0xfff27a],
    [0, 0xfff27a],
    [1, 0x1c0408],
  ])
    m.phu(mx + s * u, my, c, a);
}

/** KT-01 Họ Xà xuất hiện: đất nứt đỏ, hai con mãng lửa từ miệng hang trồi lên, QUẤN XOẮN quanh chỗ trùm rồi toẽ ra há miệng. */
function xaHien(k) {
  const m = moi();
  const mo = [1, 1, 1, 1, 1, 1, 0.75, 0.35][k];
  const len = [0, 0.12, 0.42, 0.75, 1, 1, 1, 1][k]; // đầu mãng lên tới đâu
  const duoi = [0, 0, 0, 0.05, 0.22, 0.5, 0.82, 1][k]; // đuôi rút theo
  nut(
    m,
    11,
    [26, 44, 60, 66, 66, 66, 66, 66][k],
    4,
    k < 7 ? 0xffc85a : 0xd2603a,
    0x4a1418,
    mo * (k < 6 ? 1 : 0.8),
  );
  // miệng hang: quầng tối có vành sáng
  const mh = [0.25, 0.8, 1, 1, 0.95, 0.7, 0.4, 0][k];
  if (mh > 0)
    m.to((x, y) => {
      const d = hypot((x - CX) / (27 * mh), (y - CY) / (10 * mh));
      return d > 1
        ? null
        : d > 0.86
          ? [0xff8a3a, 235]
          : d > 0.7
            ? [0x8a2418, 225]
            : [0x22080e, 170];
    });
  if (k >= 1 && k < 6) daVun(m, 14, k / 6, 46, 58, [0xc89a78, 0x6a4238], 1);
  // hai thân xoắn ốc: nửa sau lưng trùm vẽ mờ, nửa trước vẽ rõ
  const duong = (s) =>
    Array.from({ length: 260 }, (_, i) => {
      const t = i / 259;
      const g = s * PI * 0.5 + t * TAU * 1.35;
      const loe = 25 + em(0.75, 1, t) * 14;
      return [CX + cos(g) * loe, CY - 4 - t * 92 + sin(g) * 9, sin(g)];
    });
  if (k >= 1 && duoi < 1)
    for (const truoc of [false, true])
      for (const s of [-1, 1]) {
        const D = duong(s);
        const ds = khuc(D, duoi, len);
        // cắt thành từng khúc cùng phía để khúc sau lưng nằm dưới
        let i = 0;
        while (i < ds.length) {
          let j = i;
          while (j < ds.length && ds[j][2] >= 0 === ds[i][2] >= 0) j++;
          if (ds[i][2] >= 0 === truoc) {
            const [a, b, N] = [i, min(j + 2, ds.length), ds.length];
            than(
              m,
              ds.slice(a, b),
              (t) => {
                const u = (a + t * (b - a)) / N;
                return 1 + min(1, u * 1.7) ** 0.8 * 5.2;
              },
              truoc ? XA : XA_SAU,
              mo,
            );
          }
          i = j;
        }
        const c = ds.at(-1);
        if (c && c[2] >= 0 === truoc)
          dauXa(
            m,
            c[0],
            c[1] - 2,
            c[0] >= CX ? 1 : -1,
            em(0.6, 1, len),
            truoc ? XA : XA_SAU,
            255 * mo,
          );
      }
  // tàn lửa bốc theo
  if (k >= 2)
    for (let i = 0; i < 22; i++) {
      const t = (bam(i, 5) + k * 0.13) % 1;
      const x = CX + (bam(i, 6) - 0.5) * 96;
      const s = 1.8 * (1 - t);
      if (s > 0.4)
        net(
          m,
          [
            [x + 2, CY - t * 104],
            [x, CY - t * 104 + 5],
          ],
          (u) => s * (1 - u) + 0.2,
          [[0, i % 3 ? 0xff9a3a : 0xfff0a0, 255]],
          mo,
        );
    }
  return m;
}

/** Hình vỏ mãng bành mang (nửa trái/phải `s`), cao `H`, tách ngang `x0`. */
const voMang = (s, x0, y0, H) => [
  [x0, y0 - H * 1.02, 1],
  [x0 + s * 7, y0 - H * 0.98],
  [x0 + s * 8, y0 - H * 0.9],
  [x0 + s * 20, y0 - H * 0.8],
  [x0 + s * 22, y0 - H * 0.64],
  [x0 + s * 10, y0 - H * 0.44],
  [x0 + s * 11, y0 - H * 0.34],
  [x0 + s * 26, y0 - H * 0.26],
  [x0 + s * 25, y0 - H * 0.15],
  [x0 + s * 31, y0 - H * 0.08],
  [x0 + s * 27, y0 + 2],
  [x0, y0 + 4, 1],
];

/** KT-02 Họ Xà chuyển pha: LỘT XÁC. Vỏ cũ trong mờ phồng khỏi thân, rách dọc giữa, hai nửa vỏ đổ sang hai bên; lửa mới bùng từ khe, vảy cũ bắn vòng. */
function xaLot(k) {
  const m = moi();
  const mo = [1, 1, 1, 1, 1, 0.9, 0.6, 0.28][k];
  const tach = [0, 0, 2, 9, 17, 22, 25, 27][k];
  const H = [70, 78, 86, 88, 84, 74, 62, 52][k];
  // vòng nhiệt trên đất nở ra
  const R = [0, 14, 26, 42, 56, 66, 71, 73][k];
  if (R)
    m.to((x, y) => {
      const d = hypot(x - CX, (y - CY) / 0.4);
      const day = 9 - k * 0.7;
      const rg = R + sin(atan2((y - CY) / 0.4, x - CX) * 13 + k) * 2.4;
      if (d > rg || d < rg - day) return null;
      return [d > rg - day * 0.35 ? 0xfff0a8 : d > rg - day * 0.7 ? 0xff9a34 : 0xd83c20, 235 * mo];
    });
  // cột lửa trong khe rách
  const lua = [0, 0, 0.7, 1, 1, 0.75, 0.35, 0][k];
  for (const i of [0, 6, 1, 5, 2, 4, 3]) {
    if (!lua) break;
    const x = CX + (i - 3) * (2.4 + tach * 0.3);
    const cao = lua * (94 - abs(i - 3) * 15) * (0.82 + bam(i, k) * 0.32);
    const nga = sin(i * 2.1 + k * 1.3) * 9;
    const y = CY + 5 - abs(i - 3) * 1.6;
    const ds = cong(
      [x, y],
      [x + nga, y - cao * 0.35],
      [x - nga, y - cao * 0.65],
      [x + nga * 1.2, y - cao],
    );
    net(
      m,
      ds,
      (t) =>
        (4 + tach * 0.09) *
        min(1, 0.35 + lua * 0.65) *
        (0.55 + sin(PI * min(1, t * 1.3 + 0.12)) * 0.6) *
        (1 - t ** 2.2),
      [
        [0.66, 0xfff4b4, 205],
        [0.32, 0xffa838, 180],
        [0, 0xe24a22, 150],
      ],
      mo,
    );
  }
  // hai nửa vỏ: da trong mờ có vân vảy, đổ ra ngoài khi tách
  for (const s of [-1, 1]) {
    const n = moi();
    mang(n, voMang(s, CX, CY, H), (x, y, e) => {
      if (e < 1.2) return [0xffe9c8, 230];
      const [u, v] = [abs(x - CX), CY - y];
      const dm = hypot(u - 12, (v - H * 0.71) * 0.9);
      if (dm < 5.4 && v > H * 0.5)
        return dm > 3.6 ? [0xc8583a, 215] : dm > 1.8 ? [0xffe2a0, 215] : [0x8a2a2a, 215]; // hoa văn mắt trên mang
      if (u < 7 && v > H * 0.28 && v < H * 0.92)
        return v % 4 < 1 ? [0xd89a68, 175] : [0xffe4bc, 105]; // yếm bụng chia đốt
      const [a, b] = [(u + v) % 7, (u - v + 700) % 7]; // vảy thoi
      return a < 1 || b < 1 ? [0xe8b080, 165] : a > 5 && b > 5 ? [0xfff4dc, 170] : [0xe8a878, 84];
    });
    const g = s * tach * 0.022;
    m.to((x, y) => {
      // quay quanh gốc chân rồi dời ngang
      const [dx, dy] = [x - CX - s * tach, y - CY];
      const [u, v] = [
        floor(dx * cos(-g) - dy * sin(-g) + CX),
        floor(dx * sin(-g) + dy * cos(-g) + CY),
      ];
      if (u < 0 || v < 0 || u >= RONG || v >= CAO) return null;
      const i = (v * RONG + u) * 4;
      if (!n.data[i + 3]) return null;
      // rách dần thành mảnh từ khung 5
      if (k >= 5 && bam(floor(u / 4), floor(v / 4), 9) < (k - 4) * 0.24) return null;
      return [
        (n.data[i] << 16) | (n.data[i + 1] << 8) | n.data[i + 2],
        n.data[i + 3] * mo * (k ? 1 : 0.55),
      ];
    });
  }
  // vảy cũ bắn thành vòng
  if (k >= 2)
    for (let i = 0; i < 20; i++) {
      const g = (i / 20) * TAU + bam(i, 12) * 0.6;
      const r = 12 + bam(i, 14) * 16 + (k - 2) * 10.5 * (0.6 + bam(i, 13) * 0.5);
      const x = CX + cos(g) * r;
      const y = CY - 40 + sin(g) * r * 0.72 + (k - 2) ** 2 * 1.1;
      vay(
        m,
        x,
        y,
        4.6 - k * 0.3,
        g + k * 0.5,
        0.35 + 0.65 * abs(sin(k + i)),
        [0xffd27a, 0xe2482a, 0x5a1218],
        255 * mo,
      );
    }
  return m;
}

/** KT-03 Họ Xà gục: vảy thân rã bay lên, hồn mãng khói quấn quanh NỘI ĐAN đang nổi, đan nứt rồi vỡ, vảy nguội rơi về đất. */
function xaGuc(k) {
  const m = moi();
  const mo = [1, 1, 1, 1, 1, 1, 0.8, 0.4][k];
  const len = [0.02, 0.2, 0.45, 0.72, 0.92, 1, 1, 1][k];
  const dy = CY - 14 - len * 76;
  // tro nguội loang trên đất
  const R = 22 + k * 5;
  m.to((x, y) => {
    const d =
      hypot((x - CX) / R, (y - CY) / (R * 0.36)) + bam(floor(x / 3), floor(y / 2), 3) * 0.28;
    return d > 1 ? null : [d > 0.8 ? 0x8a4a3a : 0x3c1c20, 120 * mo * min(1, (8 - k) / 5)];
  });
  // hồn mãng: xoắn theo sau nội đan, tan từ đuôi
  if (k <= 6) {
    const D = Array.from({ length: 200 }, (_, i) => {
      const t = i / 199;
      return [CX + sin(t * 9 + k * 0.7) * (24 - t * 11), CY - 4 - t * (len * 76 + 4)];
    });
    const a = [0.5, 0.75, 0.85, 0.85, 0.7, 0.45, 0.2][k];
    than(
      m,
      khuc(D, k * 0.09, 1),
      (t) => 1 + sin(PI * min(1, t * 0.8 + 0.12)) * 5.4,
      { sang: 0xffe2c4, giua: 0xf09a80, toi: 0xc8685c, bung: 0xfff0dc, vien: 0x8a3438 },
      a,
      (x, y) => (bam(floor(x / 2), floor(y / 2), 8) < k * 0.07 ? 0 : 1),
    );
  }
  // vảy: bốc lên (0-4) rồi rơi (5-7)
  for (let i = 0; i < 26; i++) {
    const g = bam(i, 31) * TAU;
    const r = 10 + bam(i, 32) * 34 + k * 3;
    const t = kep((k + bam(i, 33)) / 7);
    const cao = sin(PI * min(1, t * 0.95)) * (34 + bam(i, 34) * 62);
    const nong = k < 5;
    vay(
      m,
      CX + cos(g) * r,
      CY - 4 + sin(g) * r * 0.36 - cao,
      2.2 + bam(i, 35) * 2,
      i + k * 0.7,
      0.3 + 0.7 * abs(sin(i + k * 0.9)),
      nong ? [0xffc060, 0xdc3e28, 0x54121a] : [0xb89088, 0x6e4448, 0x34181e],
      255 * mo,
    );
  }
  // nội đan
  if (k <= 5) {
    const r = [4, 6, 7.5, 8.5, 9.5, 11][k];
    const no = k === 5;
    m.to((x, y) => {
      const d = hypot(x - CX, y - dy);
      if (d > r * 1.9) return null;
      if (d > r) return no || (floor(d) + k) % 3 === 0 ? [0xffc860, 150 * (1.9 - d / r)] : null;
      if (d > r - 1.2) return [0xb8401c, 255];
      const s = hypot(x - CX + r * 0.35, y - dy + r * 0.35) / r;
      return [s < 0.35 ? 0xffffff : s < 0.85 ? 0xffe68a : 0xff9a34, 255];
    });
    if (k >= 3)
      for (let i = 0; i < k + 1; i++)
        net(m, gay([CX, dy], doi(CX, dy, i * 1.7 + 0.4, r), 3, 2.4, i), () => 0.8, [
          [0, k === 5 ? 0xffffff : 0x7a1c10, 255],
        ]);
  }
  // đan vỡ: tia dài ngắn xen kẽ + vòng sáng
  if (k >= 5) {
    const p = k - 5;
    for (let i = 0; i < 14; i++) {
      const g = ((i + bam(i, 78) * 0.7) / 14) * TAU;
      const [a, b] = [
        6 + p * (6 + bam(i, 79) * 9),
        6 + p * 12 + (8 + bam(i, 77) * 22) * (1 - p * 0.25),
      ];
      net(
        m,
        [doi(CX, dy + 10, g, a), doi(CX, dy + 10, g, min(b, 34))].map(([x, y]) => [x, y - 4]),
        (t) => 2.4 * sin(PI * t) * (1 - p * 0.25) + 0.3,
        [
          [0.5, 0xfffbdc, 255],
          [0, 0xffb648, 230],
        ],
        mo,
      );
    }
  }
  return m;
}

// ───────────────────────────── HỌ GIAO (Hắc Giao, Trầm Uyên Lão Giao, Giao Hoàng...) ─────────────────────────────
const NUOC = { sang: 0xe8fbff, giua: 0x58c4d8, toi: 0x1f7c9c, dam: 0x123c5c };

/** Vệt nước dựng đứng có lõi sáng và ngọn toẽ. */
function cotNuoc(m, x, y, cao, r, hat, mo) {
  if (cao < 3) return;
  const nga = sin(hat * 1.7) * 5;
  const ds = cong(
    [x, y],
    [x + nga, y - cao * 0.4],
    [x - nga, y - cao * 0.75],
    [x + nga * 0.6, y - cao],
  );
  net(
    m,
    ds,
    (t) => r * (1.15 - t * 0.35 + 0.16 * sin(t * 17 + hat * 2)),
    [
      [0.8, NUOC.sang, 235],
      [0.45, NUOC.giua, 225],
      [0, NUOC.toi, 210],
    ],
    mo,
  );
  // bọt trào ở ngọn, đổ sang hai bên
  const [tx, ty] = ds.at(-1);
  const B = Array.from({ length: 7 }, (_, i) => {
    const u = (i - 3) / 3;
    return [
      tx + u * r * 1.25,
      ty + u * u * r * 0.8 - bam(i, hat) * 7 * (1 - abs(u) * 0.6),
      r * (0.62 - abs(u) * 0.3) + bam(i, hat, 2) * 1.1,
    ];
  });
  for (const [dy, c] of [
    [0.9, NUOC.giua],
    [0, NUOC.sang],
  ])
    for (const [u, v, q] of B)
      m.to((a, b) => (hypot(a - u, b - v - dy) < q - (dy ? 0 : 0.9) ? [c, 235 * mo] : null));
}

/** Vành sóng dựng liền một dải quanh chân: bán kính `r`, cao `h`, ngọn răng cưa ngả ra ngoài. */
function vanhSong(m, r, h, hat, mo) {
  const N = 420;
  const V = Array.from({ length: N }, (_, i) => (i / N) * TAU).sort((a, b) => sin(a) - sin(b));
  const n = moi();
  for (const g of V) {
    const cu = h * (0.55 + 0.45 * abs(sin(g * 6.5 + hat)) ** 0.7);
    for (let v = 0; v <= cu; v += 0.5) {
      const t = v / h;
      const R = r + t * t * 5;
      const [x, y] = [floor(CX + cos(g) * R), floor(CY + sin(g) * R * 0.4 - v)];
      n.phu(
        x,
        y,
        v > cu - 1.6 ? NUOC.sang : t > 0.45 ? 0x8cdcea : t > 0.18 ? NUOC.giua : NUOC.toi,
        255,
      );
      n.phu(
        x + 1,
        y,
        v > cu - 1.6 ? NUOC.sang : t > 0.45 ? 0x8cdcea : t > 0.18 ? NUOC.giua : NUOC.toi,
        255,
      );
    }
  }
  dan(m, n, () => 0.86 * mo);
}

/** Đầu giao: sừng, bờm vây, râu; `s` hướng mặt. Thân trong màu nước. */
function dauGiao(m, x, y, s, P, a = 255) {
  const p = (u, v, n) => (n ? [x + s * u, y + v, 1] : [x + s * u, y + v]);
  for (const [u, L] of [
    [-4, 12],
    [1, 9],
  ]) {
    const S = cong(p(u, -5), p(u - 2, -10), p(u - 9, -6 - L));
    net(m, S, (t) => 1.3 * (1 - t) + 0.4, [[0, P.vien, 255]], a / 255);
    net(m, S, (t) => 0.8 * (1 - t) + 0.3, [[0, P.sung, 255]], a / 255);
    net(
      m,
      [S[24], [S[24][0] + s * 3.5, S[24][1] - 5]],
      (t) => 0.8 * (1 - t) + 0.2,
      [[0, P.sung, 255]],
      a / 255,
    );
  }
  for (let i = 0; i < 3; i++)
    mang(
      m,
      [p(-4, -4 + i * 4, 1), p(-15 + i * 2, -7 + i * 6, 1), p(-4, 1 + i * 4, 1)],
      P.giua,
      P.vien,
      a,
    );
  mang(
    m,
    [
      p(-6, 5),
      p(-6, -5),
      p(1, -7),
      p(8, -4),
      p(16, -4),
      p(18, -1, 1),
      p(7, 1, 1),
      p(15, 4, 1),
      p(5, 7),
    ],
    (_u, v) => (v < y - 3 ? P.sang : v > y + 2 ? P.bung : P.giua),
    P.vien,
    a,
  );
  net(m, cong(p(16, -1), p(22, 3), p(18, 10)), () => 0.7, [[0, P.sang, 255]], a / 255);
  m.phu(x + s * 4, y - 4, 0xfff6a0, a);
  m.phu(x + s * 5, y - 4, 0x081828, a);
}
const GIAO_HON = {
  sang: 0xe4fbff,
  giua: 0x7cd4e4,
  toi: 0x4aa8c4,
  bung: 0xc8f2f8,
  vien: 0x1c5878,
  sung: 0xf4feff,
};

/** Vực xoáy trên mặt đất: tâm sâu tối, ba tay xoáy trắng. */
function vuc(m, R, quay, mo) {
  if (R < 2) return;
  m.to((x, y) => {
    const [u, v] = [(x - CX) / R, (y - CY) / (R * 0.4)];
    const d = hypot(u, v);
    if (d > 1) return null;
    const tay = sin(atan2(v, u) * 3 + d * 8 - quay);
    if (d > 0.94 || (tay > 0.82 && d > 0.22)) return [NUOC.sang, 235 * mo];
    return [tay > 0.25 ? NUOC.giua : d < 0.42 ? NUOC.dam : NUOC.toi, (d < 0.42 ? 190 : 165) * mo];
  });
}

/** KT-04 Họ Giao xuất hiện: đất hoá VỰC XOÁY, vòng cột nước dựng lên thành giếng che chỗ trùm, rồi đổ sập thành vành sóng để lộ trùm. */
function giaoHien(k) {
  const m = moi();
  const mo = [1, 1, 1, 1, 1, 0.95, 0.75, 0.35][k];
  vuc(m, [18, 38, 48, 52, 54, 50, 42, 30][k], k * 1.1, mo * (k < 5 ? 1 : 0.8));
  const cao = [0, 26, 72, 104, 92, 40, 8, 0][k];
  const loe = [30, 31, 32, 34, 40, 51, 0, 0][k];
  const cot = Array.from({ length: 10 }, (_, i) => ({
    g: (i / 10) * TAU + 0.26 + k * 0.16,
    i,
  })).sort((a, b) => sin(a.g) - sin(b.g));
  // màn nước nối các cột, che chỗ trùm lúc giếng dựng cao nhất
  if (k >= 1 && k <= 4)
    m.to((x, y) => {
      const u = (x - CX) / loe;
      if (abs(u) > 1) return null;
      const day = CY + Math.sqrt(1 - u * u) * loe * 0.36;
      const dinh = CY - cao * (0.66 + 0.1 * sin(x * 0.5 + k) + 0.06 * sin(x * 1.3));
      if (y > day || y < dinh) return null;
      const soc = bam(floor(x), floor((y + k * 9 + bam(floor(x), 3) * 40) / 13), 47);
      const a = (k === 4 ? 0.55 : 1) * mo;
      return y < dinh + 2.5
        ? [NUOC.sang, 215 * a]
        : soc > 0.84
          ? [NUOC.sang, 200 * a]
          : soc > 0.5
            ? [NUOC.giua, 185 * a]
            : [NUOC.toi, 185 * a];
    });
  for (const { g, i } of cot) {
    if (!loe) break;
    const truoc = sin(g) > 0.35;
    cotNuoc(
      m,
      CX + cos(g) * loe,
      CY + sin(g) * loe * 0.36,
      cao * (0.72 + bam(i, 41) * 0.28) * (truoc ? 0.62 : 1),
      6 - (k === 5 ? 1.8 : 0),
      i + k,
      mo * (truoc ? 0.95 : 0.8),
    );
  }
  // vành sóng đổ ra ngoài
  if (k >= 4) vanhSong(m, [44, 54, 62, 66][k - 4], [17, 14, 9, 4][k - 4], k * 0.8, mo);
  // giọt nước văng cao rồi rơi
  if (k >= 3)
    for (let i = 0; i < 24; i++) {
      const g = bam(i, 44) * TAU;
      const t = (k - 2) / 6;
      const v = 0.5 + bam(i, 45) * 0.5;
      giot(
        m,
        CX + cos(g) * (18 + 52 * t * v),
        CY - 30 + sin(g) * 12 - sin(PI * min(1, t + 0.18)) * 68 * v + t * 44,
        1 + bam(i, 46) * 1.5,
        PI / 2 + cos(g) * -0.5 * (1 - t),
        mo,
        [0xffffff, 0x9ce8f4, 0x3a9cb8],
      );
    }
  return m;
}

/** KT-05 Họ Giao chuyển pha: NGHỊCH LÂN. Chín vảy lớn kết vòm quanh thân, lần lượt lật dựng, sáng gắt rồi bung ra; mây giông trên đầu giáng sét. */
function giaoNghichLan(k) {
  const m = moi();
  const mo = [0.8, 1, 1, 1, 1, 1, 0.75, 0.35][k];
  // sóng áp trên đất
  if (k >= 4) {
    const R = [30, 50, 64, 72][k - 4];
    for (const [q, c] of [
      [1, NUOC.giua],
      [0.86, NUOC.sang],
    ])
      for (let i = 0; i < 9; i++) {
        const g = ((i + bam(i, 91) * 0.4 + (q < 1 ? 0.45 : 0)) / 9) * TAU;
        net(
          m,
          cung(CX, CY, R * q, R * q * 0.4, g, g + 0.42 + bam(i, 92) * 0.3, 30),
          (t) => (3.6 - (k - 4) * 0.6) * sin(PI * t) * q + 0.3,
          [[0, c, 235]],
          mo,
        );
      }
  }
  // mây giông: ba lớp cuộn
  const may = [0.35, 0.7, 1, 1, 1, 0.9, 0.7, 0.4][k];
  const cum = Array.from({ length: 15 }, (_, i) => {
    const u = (i - 7) / 7;
    return [
      CX + u * 60 * may + sin(k * 0.5 + i) * 1.6,
      21 + (bam(i, 95) - 0.5) * 9 + u * u * 2,
      (12.5 - abs(u) * 6.5) * (0.75 + bam(i, 96) * 0.35) * may,
    ];
  });
  const chop = k >= 3 && k <= 5;
  for (const [lech, bot, mau] of [
    [0, 0, 0x182c46],
    [1.6, 1.8, chop ? 0x486c94 : 0x2c4a6a],
    [3.4, 4.6, chop ? 0xa8d0ec : 0x54799a],
  ])
    for (const [x, y, r] of cum)
      if (r > bot + 0.6)
        m.to((u, v) =>
          hypot(u - x + lech * 0.6, (v - y + lech) / 0.82) < r - bot ? [mau, 238 * mo] : null,
        );
  // vòm chín vảy
  for (let i = 0; i < 9; i++) {
    const g = PI + (i / 8) * PI;
    const lat = kep((k - 1) * 0.42 - i * 0.07); // 0 úp xuôi .. 1 dựng ngược
    const bung = k >= 5 ? (k - 4) * 9 : 0;
    const r = 1 + em(0, 1, kep(1 - k / 2)) * 0.25;
    const x = CX + cos(g) * (43 * r + bung);
    const y = CY - 26 + sin(g) * (50 * r + bung * 0.9);
    const huong = atan2(y - (CY - 26), x - CX) + PI * (1 - em(0, 1, lat));
    const nong = lat > 0.85;
    const quay = abs(cos(lat * PI)) * 0.65 + 0.35;
    if (nong && k < 7) vay(m, x, y, 17, huong, quay, [0xa8f4ff, 0x58d0f0, 0x58d0f0], 90 * mo);
    vay(
      m,
      x,
      y,
      14 - (k >= 6 ? (k - 5) * 2 : 0),
      huong,
      quay,
      nong ? [0xffffff, 0x9cecfc, 0x1c5878] : [0x5aa4b4, 0x24566c, 0x0c2438],
      255 * mo,
    );
  }
  // sét giáng từ mây xuống hai bên rồi vào chóp vòm
  const SET =
    {
      3: [[-34, 1]],
      4: [[30, 2]],
      5: [
        [-22, 3],
        [38, 4],
      ],
    }[k] ?? [];
  for (const [dx, h] of SET) {
    const cuoi = dx === 0 ? [CX, CY - 78] : [CX + dx, CY + 6];
    const ds = gay([CX + dx * 0.55, 26], cuoi, 13, 6.5, h * 7);
    net(m, ds, () => 2.8, [
      [0.55, 0xffffff, 255],
      [0, 0x7cd8ff, 215],
    ]);
    const nh = ds[6];
    net(
      m,
      gay(nh, [nh[0] + (dx < 0 ? -15 : 15), nh[1] + 22], 4, 4, h + 9),
      (t) => 1.5 * (1 - t) + 0.3,
      [[0, 0xc4f0ff, 240]],
    );
    if (dx)
      for (let i = 0; i < 7; i++)
        net(
          m,
          [doi(...cuoi, PI + (i / 6) * PI, 4), doi(...cuoi, PI + (i / 6) * PI, 9 + (i % 2) * 5)],
          (t) => 1.3 * (1 - t) + 0.2,
          [[0, 0xffffff, 255]],
        );
  }
  return m;
}

/** KT-06 Họ Giao gục: nước trong thân vỡ thành vũng, LONG HỒN tách ra uốn khúc bay lên trời, để lại mưa rơi gợn vũng. */
function giaoGuc(k) {
  const m = moi();
  const mo = [1, 1, 1, 1, 1, 1, 0.8, 0.42][k];
  // vũng nước loang có gợn đồng tâm
  const R = [16, 30, 42, 50, 55, 58, 58, 56][k];
  m.to((x, y) => {
    const [u, v] = [(x - CX) / R, (y - CY) / (R * 0.36)];
    const d = hypot(u, v) / (0.92 + 0.08 * sin(atan2(v, u) * 5 + 1));
    if (d > 1) return null;
    if (d > 0.93) return [0xb4ecf4, 210 * mo];
    return (d * 5 - k * 0.45 + 40) % 1 < 0.14 ? [0x9ce0ec, 170 * mo] : [0x2a7c98, 120 * mo];
  });
  // toé nước lúc thân vỡ
  if (k <= 2)
    for (let i = 0; i < 9; i++) {
      const g = PI + ((i + 0.5) / 9) * PI;
      const L = [16, 34, 26][k] * (0.7 + bam(i, 51) * 0.4);
      net(
        m,
        [
          [CX + cos(g) * 14, CY - 2],
          [CX + cos(g) * (18 + L * 0.7), CY + sin(g) * L - 4],
        ],
        (t) => 3.6 * (1 - t) + 0.5,
        [
          [0.5, NUOC.sang, 240],
          [0, NUOC.giua, 215],
        ],
        mo,
      );
    }
  // long hồn bay lên theo đường chữ S, đầu thoát mép trên rồi thân theo sau, mờ dần
  if (k >= 1) {
    const D = Array.from({ length: 320 }, (_, i) => {
      const t = i / 319;
      return [CX + sin(t * 7.4) * (31 - t * 10), CY - 6 - t * 96];
    });
    const dau = [0, 0.26, 0.5, 0.72, 0.9, 1, 1, 1][k];
    const duoi = [0, 0, 0, 0.06, 0.2, 0.42, 0.66, 0.86][k];
    const a = [0, 0.9, 0.95, 0.95, 0.9, 0.75, 0.5, 0.25][k];
    const ds = khuc(D, duoi, dau);
    const r = (t) => 1.2 + sin(PI * min(1, t * 0.75 + 0.1)) * 6;
    // vây lưng
    for (let i = 6; i < ds.length - 12; i += 9) {
      const [x, y] = ds[i];
      const g =
        atan2(ds[i + 1][1] - ds[i - 1][1], ds[i + 1][0] - ds[i - 1][0]) +
        (cos((i / 319 + duoi) * 7.4) >= 0 ? -1 : 1) * (PI / 2);
      const L = r(i / ds.length) + 5;
      mang(
        m,
        [
          [...doi(x, y, g + 1.1, 4), 1],
          [...doi(x, y, g + 0.45, L), 1],
          [...doi(x, y, g - 1.1, 4), 1],
        ],
        0xb8f0f8,
        0x2a7c98,
        235 * a,
        0.7,
      );
    }
    than(m, ds, r, GIAO_HON, a, (_x, y) => kep(y / 12));
    const c = ds.at(-1);
    dauGiao(m, c[0], c[1] - 3, cos(dau * 7.4) >= 0 ? 1 : -1, GIAO_HON, 255 * a);
  }
  // mưa rơi, chạm vũng thì nở vòng nhỏ
  if (k >= 3)
    for (let i = 0; i < 20; i++) {
      const t = (bam(i, 61) + k * 0.31) % 1;
      const x = CX + (bam(i, 62) - 0.5) * 104;
      const day = CY + (bam(i, 63) - 0.5) * 24;
      const y = 14 + t * (day - 14);
      if (t > 0.86) net(m, cung(x, day, 4.5, 1.8, 0, TAU, 24), () => 0.6, [[0, 0xe8fbff, 230]], mo);
      else
        net(
          m,
          [
            [x + 1, y - 8],
            [x, y],
          ],
          (u) => 0.3 + u * 0.7,
          [[0, 0xc4f0fa, 225]],
          mo,
        );
    }
  return m;
}

const NGAY = "2026-12-25";
const muc = (ten, ve, chu_thich) => ({
  w: RONG,
  h: CAO,
  so_khung: 8,
  neo: NEO,
  ms: 95,
  ngay: NGAY,
  ten,
  chu_thich,
  ve,
});

/** Mã trang duyệt -> khoảnh khắc. `KT` = khoảnh khắc trùm. */
export const KHOANH_KHAC = {
  "KT-01": muc(
    "Họ Xà: xuất hiện",
    xaHien,
    "Đất nứt đỏ mở miệng hang, hai con mãng lửa quấn xoắn quanh chỗ trùm trồi lên rồi há miệng toẽ ra. Hiện nay lúc này không có hiệu ứng nào.",
  ),
  "KT-02": muc(
    "Họ Xà: chuyển pha",
    xaLot,
    "Lột xác: vỏ cũ trong mờ rách dọc, đổ sang hai bên, lửa mới bùng từ khe, vảy bắn vòng. Hiện nay chỉ có rung khung hình và thanh máu chớp.",
  ),
  "KT-03": muc(
    "Họ Xà: gục",
    xaGuc,
    "Vảy rã bay lên, hồn mãng quấn nội đan đang nổi, đan nứt rồi vỡ, vảy nguội rơi. Hiện nay là 20 hạt tròn đổi màu theo loài.",
  ),
  "KT-04": muc(
    "Họ Giao: xuất hiện",
    giaoHien,
    "Đất hoá vực xoáy, vòng cột nước dựng thành giếng che chỗ trùm rồi đổ thành vành sóng để lộ trùm. Hiện nay lúc này không có hiệu ứng nào.",
  ),
  "KT-05": muc(
    "Họ Giao: chuyển pha",
    giaoNghichLan,
    "Nghịch lân: chín vảy lớn kết vòm, lật dựng sáng gắt rồi bung ra, mây giông giáng sét. Hiện nay chỉ có rung khung hình và thanh máu chớp.",
  ),
  "KT-06": muc(
    "Họ Giao: gục",
    giaoGuc,
    "Thân vỡ thành vũng nước, long hồn uốn khúc bay lên trời, mưa rơi gợn vũng. Hiện nay là 20 hạt tròn đổi màu theo loài.",
  ),
};
