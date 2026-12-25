// KHOẢNH KHẮC CỦA TRÙM (#2900 lô 6, lô cuối): họ Hàn Băng (Thiên Hàn Vương, Tàn Bằng Lão Tổ) và họ Yêu Hoàng (Linh Hư Yêu Vương, Tàn hồn Yêu Hoàng).
// Mỗi khoảnh khắc một hàm vẽ riêng; quy ước khung / neo ở `kk-but.mjs`. CHỜ DUYỆT: chỉ ra trang duyệt. Tất định.
import { bam, dan, doi, kep, mang, net, nhieu } from "./but.mjs";
import { moi, muc, NEO } from "./kk-but.mjs";

const { PI, sin, cos, max, min, floor, hypot, abs, atan2 } = Math;
const TAU = PI * 2;
const [CX, CY] = NEO;

// ───────────────────────────── HỌ HÀN BĂNG ─────────────────────────────
const BANG = [0xffffff, 0xcdeefc, 0x7cc4ec, 0x3c80c4, 0x1c3c70];

/** Mặt băng loang trên đất, nửa rộng `R`, có vân nứt trắng. */
function matBang(m, R, a, thua = 0) {
  if (R < 3) return;
  m.to((x, y) => {
    const [i, j] = [(x - CX) / R, (y - CY - 3) / (R * 0.32)];
    const g = atan2(j, i);
    const d = hypot(i, j) * (1 + 0.16 * abs(sin(g * 6 + 0.4)));
    if (d > 1 || nhieu(x / 5, y / 3, 121) < thua) return null;
    if (d > 0.92) return [BANG[0], 230 * a];
    const vet = abs(sin(g * 6 + nhieu(x / 9, y / 6, 122) * 2.4)) < 0.1 || abs(d - 0.56) < 0.025;
    return [
      vet ? BANG[0] : nhieu(x / 9, y / 4, 123) > 0.55 ? BANG[1] : BANG[2],
      (vet ? 230 : 175) * a,
    ];
  });
}

/** Cánh sen băng trong không gian: phương vị `A`, độ ngả `f` (0 đứng, PI/2 nằm), dài `L`; `kin` 0..1 độ khép của ngọn. */
function canhSen(m, A, f, L, W, kin, a, sang) {
  const g0 = [CX + cos(A) * 9, CY + 5 + sin(A) * 4];
  const huong = (t, phinh) => [
    g0[0] + cos(A) * (sin(f) * L * t + phinh),
    g0[1] - cos(f) * L * t + sin(A) * (sin(f) * L * t + phinh) * 0.36,
  ];
  const ngon = huong(1, -9 * kin);
  const giua = huong(0.46, 15 * kin);
  const q = atan2(ngon[1] - g0[1], ngon[0] - g0[0]) + PI / 2;
  const w = W * (0.62 + 0.38 * abs(sin(A)));
  const ben = (p, r) => [p[0] + cos(q) * r, p[1] + sin(q) * r];
  const truoc = sin(A) >= 0;
  mang(
    m,
    [
      [...g0, 1],
      ben(huong(0.2, 9 * kin), -w * 0.62),
      ben(giua, -w),
      ben(huong(0.78, 5 * kin), -w * 0.62),
      [...ngon, 1],
      ben(huong(0.78, 5 * kin), w * 0.62),
      ben(giua, w),
      ben(huong(0.2, 9 * kin), w * 0.62),
    ],
    (x, y, e) => {
      const n = (x - giua[0]) * cos(q) + (y - giua[1]) * sin(q);
      if (e < 1.7) return BANG[0];
      if (abs(n) < 0.8 || (sang && abs(abs(n) - w * 0.42) < 0.7)) return sang ? BANG[0] : BANG[1];
      return n < 0 ? (truoc ? BANG[1] : BANG[2]) : truoc ? BANG[2] : BANG[3];
    },
    BANG[4],
    250 * a,
    1.1,
  );
}

/** Tinh thể băng nhỏ bốn cạnh tâm (x, y), quay `g`, cỡ `s`. */
const vunBang = (m, x, y, g, s, a) =>
  mang(
    m,
    [
      [...doi(x, y, g, s * 1.5), 1],
      [...doi(x, y, g + PI / 2, s * 0.62), 1],
      [...doi(x, y, g + PI, s), 1],
      [...doi(x, y, g - PI / 2, s * 0.62), 1],
    ],
    (u, v) => ((v - y) * cos(g) - (u - x) * sin(g) < 0 ? BANG[0] : BANG[2]),
    s > 2.4 ? BANG[3] : null,
    a,
    0.7,
  );

/** KT-31 Họ Hàn Băng xuất hiện: BĂNG LIÊN. Mặt đất đóng băng, nụ sen băng khổng lồ mọc lên khép kín, gân sáng rồi mười cánh nở bung ra hai tầng để lộ trùm. */
function bangHien(k) {
  const m = moi();
  const mo = [1, 1, 1, 1, 1, 1, 0.78, 0.3][k];
  matBang(m, [18, 24, 28, 32, 36, 42, 44, 42][k], mo * 0.95, k === 7 ? 0.45 : 0);
  if (k >= 1 && k <= 6) {
    const L = [0, 44, 80, 96, 90, 66, 56][k];
    const f = [0, 0.1, 0.12, 0.15, 0.46, 1.2, 1.36][k];
    const kin = [0, 0.7, 1, 1, 0.45, 0, 0][k];
    const C = [];
    for (let i = 0; i < 6; i++) C.push([(i / 6) * TAU + 0.52, 1]);
    for (let i = 0; i < 6; i++) C.push([(i / 6) * TAU, 0.86]);
    const ve = (truoc) =>
      C.filter(([A]) => sin(A) > 0.02 === truoc)
        .sort((a, b) => (sin(a[0]) - sin(b[0])) * 1)
        .forEach(([A, z]) =>
          canhSen(
            m,
            A,
            f * (z < 1 ? 0.84 : 1),
            L * z,
            15 * min(1, L / 70),
            kin,
            mo,
            k === 3 || k === 4,
          ),
        );
    ve(false);
    // ánh lạnh trong lòng sen lúc hé
    if (k === 4)
      m.to((x, y) => {
        const d = hypot((x - CX) / 25, (y - CY + 44) / 46);
        return d > 1 ? null : [d < 0.55 ? 0xffffff : BANG[1], 240 * (d < 0.8 ? 1 : 0.7)];
      });
    ve(true);
    if (k === 4)
      for (let i = 0; i < 14; i++) {
        const g = PI + ((i + 0.5) / 14) * PI;
        const c = [CX, CY - 50];
        net(
          m,
          [doi(...c, g, 40), doi(...c, g, 53 + bam(i, 124) * 13)],
          (t) => 1.9 * (1 - t) + 0.2,
          [[0, 0xffffff, 245]],
        );
      }
  }
  // hơi lạnh cuộn quanh gốc
  m.to((x, y) => {
    const R = [16, 26, 34, 40, 48, 62, 62, 60][k];
    const d = hypot((x - CX) / R, (y - CY - 6) / (R * 0.26));
    const c = nhieu(x / 9 + k, y / 4, 125);
    return d > 1 || y < CY + 1 || c < 0.5 + d * 0.16
      ? null
      : [c > 0.68 ? 0xffffff : 0xdcf2fc, 190 * mo];
  });
  if (k >= 4)
    for (let i = 0; i < 26; i++) {
      const t = k - 3;
      const g = bam(i, 126) * TAU;
      const v = 0.5 + bam(i, 127) * 0.7;
      const x = CX + cos(g) * (22 + t * 10 * v);
      const y = min(CY + 4 + sin(g * 5) * 14, CY - 52 + sin(g) * (24 + t * 8 * v) + t * t * 4.4);
      vunBang(m, x, y, i + t * 0.6, 1.4 + bam(i, 128) * 2.4, 250 * mo);
    }
  return m;
}

/** KT-32 Họ Hàn Băng chuyển pha: TAM TRỌNG HÀN PHONG. Ba vòng gió tuyết mang lưỡi băng quay quanh thân ở ba tầng cao, siết lại rồi nổ bung thành vành băng nhọn. */
function bangPha(k) {
  const m = moi();
  const mo = [0.8, 1, 1, 1, 1, 1, 0.66, 0.24][k];
  matBang(m, [18, 30, 40, 44, 56, 62, 62, 60][k], mo * 0.85, k >= 6 ? 0.36 : 0);
  const no = k >= 4;
  const TANG = [
    { y: CY - 6, r: 54, ch: 1 },
    { y: CY - 38, r: 46, ch: -1 },
    { y: CY - 70, r: 37, ch: 1 },
  ];
  const ve = (truoc) =>
    TANG.forEach(({ y, r, ch }, j) => {
      if (k === 0 && j > 0) return;
      if (k === 1 && j > 1) return;
      const R = no ? min(70, r + (k - 3) * [9, 12, 14][j]) : r * [1.12, 1.08, 1, 0.82][k];
      const dep = 0.3;
      const quay = ch * k * 0.95 + j * 1.3;
      // dải gió: hai lớp lệch nhau cho dày, sau khi nổ thì tan nhanh
      for (let i = 0; i < (no ? (k === 4 ? 4 : 0) : 8); i++) {
        const g = quay + (i / 4) * TAU + (i > 3 ? 0.5 : 0);
        const lech = i > 3 ? 5 : 0;
        const ds = [];
        for (let q = 0; q <= 34; q++) {
          const h = g + ch * (q / 34) * 1.3;
          if (sin(h) >= 0 === truoc)
            ds.push([CX + cos(h) * (R - lech), y - lech + sin(h) * R * dep]);
        }
        if (ds.length > 3)
          net(
            m,
            ds,
            (t) =>
              (no ? 2 : i > 3 ? 2.4 : 4.4) *
                sin(PI * (0.1 + t * 0.85)) *
                (0.7 + 0.5 * bam(floor(t * 16), i, j)) +
              0.3,
            [
              [0.5, BANG[0], 240],
              [0, BANG[2], 190],
            ],
            mo * (no ? 0.8 : 1),
          );
      }
      // lưỡi băng
      for (let i = 0; i < 7; i++) {
        const h = quay * 1.1 + (i / 7) * TAU;
        if (sin(h) >= 0 !== truoc) continue;
        const [x, v] = [CX + cos(h) * R, y + sin(h) * R * dep + (no ? (k - 3) * 2 : 0)];
        const g = no ? atan2(sin(h) * dep, cos(h)) : atan2(cos(h) * dep * ch, -sin(h) * ch);
        const s = (no ? 6.4 : 6.8) * (1 - j * 0.12);
        if (x > 11 && x < 141) vunBang(m, x, v, g, s, 250 * mo);
      }
    });
  ve(false);
  // gai băng nhọn mọc vòng sau khi nổ
  if (no) {
    const h0 = [15, 25, 22, 14][k - 4];
    const G = Array.from({ length: 16 }, (_, i) => (i / 16) * TAU + 0.12).sort(
      (a, b) => sin(a) - sin(b),
    );
    for (const g of G) {
      const [x, y] = [CX + cos(g) * 52, CY + 3 + sin(g) * 18];
      const h = h0 * (0.7 + bam(floor(g * 9), 129) * 0.6);
      const nga = cos(g) * h * 0.62;
      mang(
        m,
        [
          [x - 4, y + 1, 1],
          [x + nga, y - h, 1],
          [x + 4, y + 1, 1],
        ],
        (u, v) => (u < x + (nga * (y - v)) / h ? BANG[0] : BANG[2]),
        BANG[3],
        245 * mo,
        0.9,
      );
    }
    if (k === 4)
      for (let i = 0; i < 20; i++) {
        const g = (i / 20) * TAU;
        const p = (r) => [CX + cos(g) * r, CY - 38 + sin(g) * r * 0.62];
        net(m, [p(40), p(56 + (i % 2) * 9)], (t) => 2.3 * (1 - t) + 0.2, [
          [0.4, 0xffffff, 250],
          [0, BANG[2], 230],
        ]);
      }
  }
  ve(true);
  return m;
}

/** Bướm băng: thân (x, y), hướng bay `g`, sải `s`, độ xoè `f` 0..1. */
function buomBang(m, x, y, g, s, f, a) {
  for (const q of [-1, 1]) {
    const d = (u, v) => [
      x + cos(g) * u * s + -sin(g) * q * v * s * f,
      y + sin(g) * u * s + cos(g) * q * v * s * f,
    ];
    mang(
      m,
      [[...d(0.1, 0.05), 1], [...d(0.95, 1.05), 1], d(0.1, 1.25), [...d(-0.12, 0.3), 1]],
      q < 0 ? BANG[1] : BANG[2],
      BANG[3],
      245 * a,
      0.7,
    );
    mang(
      m,
      [[...d(-0.05, 0.05), 1], d(-0.25, 0.85), [...d(-0.95, 0.8), 1], [...d(-0.4, 0.1), 1]],
      q < 0 ? BANG[0] : BANG[1],
      null,
      245 * a,
    );
  }
  net(m, [doi(x, y, g, s * 0.45), doi(x, y, g + PI, s * 0.45)], () => 0.7, [[0, BANG[4], 250]], a);
}

/** KT-33 Họ Hàn Băng gục: BĂNG ĐIỆP. Sương giá lan khắp xác, thân vỡ thành đàn bướm băng bay xoáy lên trời, để lại mặt đất đóng băng tan dần. */
function bangGuc(k) {
  const m = moi();
  const mo = [1, 1, 1, 1, 1, 1, 0.92, 0.55][k];
  matBang(
    m,
    [26, 40, 50, 56, 58, 58, 56, 50][k],
    [0.9, 1, 1, 1, 0.95, 0.8, 0.5, 0.2][k],
    [0, 0, 0, 0, 0.1, 0.25, 0.42, 0.55][k],
  );
  // sương giá bám thân: đốm lục giác lan từ dưới lên
  if (k <= 4)
    for (let i = 0; i < 26; i++) {
      const t = k * 0.34 + 0.2 - bam(i, 130);
      if (t < 0 || t > 1.05) continue;
      const [x, y] = [CX + (bam(i, 131) - 0.5) * 66, CY - bam(i, 130) * 46 + 2];
      for (let q = 0; q < 3; q++)
        net(
          m,
          [doi(x, y, (q * PI) / 3 + i, 4.2), doi(x, y, (q * PI) / 3 + i + PI, 4.2)],
          () => 0.6,
          [[0, BANG[0], 245]],
        );
    }
  // đàn bướm xoáy lên
  for (let i = 0; i < 30; i++) {
    const t = (k - 0.8 - bam(i, 132) * 2.6) / 5;
    if (t <= 0) continue;
    const g = bam(i, 133) * TAU + t * 5.2;
    const r = 12 + t * 40 * (0.6 + bam(i, 134) * 0.5);
    const [x, y] = [CX + cos(g) * r, CY - 10 - t * 104 + sin(g) * r * 0.32];
    if (y < 12 || x < 10 || x > 142) continue;
    const huong = atan2(-104 + cos(g) * r * 1.6, -sin(g) * r * 5.2);
    const cao = kep((y - 10) / 20);
    buomBang(
      m,
      x,
      y,
      huong,
      4.4 + bam(i, 135) * 2.6,
      0.35 + 0.65 * abs(sin(k * 1.9 + i * 1.7)),
      mo * cao,
    );
  }
  // bụi sáng theo đàn
  for (let i = 0; i < 34; i++) {
    const t = (k - bam(i, 136) * 3) / 5;
    if (t <= 0 || t > 1) continue;
    const g = bam(i, 137) * TAU + t * 5;
    const r = 10 + t * 44;
    m.phu(CX + cos(g) * r, CY - 6 - t * 98 + sin(g) * r * 0.3, i % 3 ? BANG[1] : BANG[0], 240 * mo);
  }
  return m;
}

// ───────────────────────────── HỌ YÊU HOÀNG ─────────────────────────────
const HU = [0xf0dcff, 0xb478f8, 0x7434c4, 0x3c1470, 0x12061f];
const KIM = [0xfff4c4, 0xf4c850, 0xbc7c24, 0x5c3410];

/** KT-34 Họ Yêu Hoàng xuất hiện: HƯ KHÔNG LIỆT. Không gian nứt một khe tím, mở thành cổng hư không đầy sao viền răng vàng, lòng cổng vỡ từ giữa ra để lộ trùm. */
function hoangHien(k) {
  const m = moi();
  const mo = [1, 1, 1, 1, 1, 1, 0.8, 0.34][k];
  const O = [CX, CY - 45];
  // vết nứt không gian trên đất
  for (let i = 0; i < 9; i++) {
    const g = (i / 9) * TAU + 0.3;
    const L = [20, 32, 44, 54, 58, 58, 56, 54][k] * (0.65 + bam(i, 141) * 0.35);
    const ds = Array.from({ length: 7 }, (_, j) => {
      const r = 5 + (j / 6) * L;
      const e = (bam(i, j, 142) - 0.5) * 0.24;
      return [CX + cos(g + e) * r, CY + 4 + sin(g + e) * r * 0.34];
    });
    net(m, ds, (t) => 2.4 * (1 - t) + 0.6, [[0, HU[4], 235]], mo);
    net(m, ds, (t) => 1.1 * (1 - t) + 0.3, [[0, k % 2 ? HU[1] : HU[0], 250]], mo);
  }
  const [rx, ry] = [
    [0, 0],
    [5, 38],
    [22, 52],
    [38, 58],
    [41, 60],
    [45, 60],
    [0, 0],
    [0, 0],
  ][k];
  const thung = [0, 0, 0, 0, 0.24, 0.8][k] ?? 0; // lòng cổng vỡ từ giữa
  if (rx)
    m.to((x, y) => {
      const [i, j] = [(x - O[0]) / rx, (y - O[1]) / ry];
      const g = atan2(j, i);
      const d = hypot(i, j) * (1 + (nhieu(x / 6, y / 6, 143) - 0.5) * 0.14);
      if (d > 1) return null;
      if (d < thung + (bam(floor((g + PI) * 3), 144) - 0.5) * 0.22 * (thung ? 1 : 0)) return null;
      if (thung && d < thung + 0.12) return [0xffffff, 250];
      if (d > 0.9) return [HU[0], 250];
      if (d > 0.78) return [HU[1], 250];
      if (bam(floor(x), floor(y), 145) > 0.975)
        return [bam(floor(x), 146) > 0.5 ? 0xffffff : KIM[1], 255];
      const xoay = sin(g * 2 + d * 9 - k * 1.4);
      return [xoay > 0.62 ? HU[2] : xoay > -0.1 ? HU[3] : HU[4], 250];
    });
  // vành răng vàng quanh cổng
  if (k >= 2 && k <= 5) {
    const n = 16;
    for (let i = 0; i < n; i++) {
      const g = (i / n) * TAU + k * 0.14;
      const p = (r, e = 0) => [O[0] + cos(g + e) * (rx + r), O[1] + sin(g + e) * (ry + r)];
      const dai = i % 4 === 0 ? 11 : 6;
      mang(
        m,
        [
          [...p(1, -0.11), 1],
          [...p(dai), 1],
          [...p(1, 0.11), 1],
          [...p(-3), 1],
        ],
        (u) => (u < p(3)[0] ? KIM[0] : KIM[1]),
        KIM[3],
        250 * mo,
        0.8,
      );
    }
  }
  if (k === 1)
    for (let i = 0; i < 10; i++) {
      const g = (i / 10) * TAU + 0.2;
      net(
        m,
        [
          [O[0] + cos(g) * 9, O[1] + sin(g) * 34],
          [O[0] + cos(g) * 25, O[1] + sin(g) * 47],
        ],
        (t) => 1.7 * (1 - t) + 0.2,
        [[0, HU[1], 245]],
      );
    }
  // mảnh hư không văng
  if (k >= 5) {
    const t = k - 4;
    for (let i = 0; i < 28; i++) {
      const g = (i / 28) * TAU + bam(i, 147) * 0.3;
      const v = 0.6 + bam(i, 148) * 0.6;
      const x = O[0] + cos(g) * (38 + t * 9 * v);
      const y = min(CY + 4 + sin(g * 5) * 13, O[1] + sin(g) * (42 + t * 5 * v) + t * t * 3.2);
      const s = 2.6 + bam(i, 149) * 3.8 - t * 0.3;
      if (y < 5) continue;
      mang(
        m,
        [
          [...doi(x, y, i + t * 0.5, s * 1.3), 1],
          [...doi(x, y, i + t * 0.5 + 2.3, s), 1],
          [...doi(x, y, i + t * 0.5 - 2, s * 0.8), 1],
        ],
        i % 4 === 0 ? KIM[1] : i % 2 ? HU[3] : HU[2],
        i % 4 === 0 ? KIM[3] : HU[0],
        250 * mo,
        0.8,
      );
    }
  }
  return m;
}

/** KT-35 Họ Yêu Hoàng chuyển pha: ĐẾ QUANG LUÂN. Vầng nhật luân vàng hai lớp hiện sau lưng trùm, quay, chín ngọn yêu hoả thắp quanh vành rồi cả vầng chói toả tia. */
function hoangPha(k) {
  const m = moi();
  const mo = [0.8, 1, 1, 1, 1, 0.95, 0.6, 0.18][k];
  const z = [0.35, 0.72, 1, 1.02, 1.04, 1.02, 1, 0.98][k];
  const O = [CX, CY - 50];
  const quay = k * 0.17;
  // tia toả lúc chói
  if (k === 4 || k === 5)
    m.to((x, y) => {
      const [i, j] = [x - O[0], y - O[1]];
      const r = hypot(i, j);
      const o = (((atan2(j, i) + quay) / TAU + 1) * 18) % 18;
      const w = abs((o % 1) - 0.5) * 2;
      const het = floor(o) % 2 ? 71 : 62;
      if (r < 46 || r > het || w > 0.62 * (1 - (r - 46) / 30)) return null;
      return [w < 0.24 ? 0xffffff : KIM[1], (k === 4 ? 235 : 160) * mo];
    });
  // đĩa hư không mờ trong vành
  m.to((x, y) => {
    const d = hypot(x - O[0], y - O[1]) / (37 * z);
    if (d > 1) return null;
    const g = atan2(y - O[1], x - O[0]);
    const v = sin(g * 3 - d * 7 + k * 1.2);
    return [v > 0.6 ? HU[2] : HU[3], (v > 0.6 ? 170 : 130) * mo];
  });
  // răng nhật luân: mười hai gai lớn xen gai nhỏ
  for (let i = 0; i < 24; i++) {
    const g = (i / 24) * TAU + quay;
    const lon = i % 2 === 0;
    const p = (r, e = 0) => doi(...O, g + e, r * z);
    mang(
      m,
      [
        [...p(45, -0.1), 1],
        [...p(lon ? 60 : 52), 1],
        [...p(45, 0.1), 1],
      ],
      (u, v) => ((u - O[0]) * sin(g) - (v - O[1]) * cos(g) > 0 ? KIM[0] : KIM[1]),
      KIM[3],
      250 * mo,
      0.9,
    );
  }
  // hai vành vàng
  m.to((x, y) => {
    const r = hypot(x - O[0], y - O[1]) / z;
    const g = atan2(y - O[1], x - O[0]);
    if (r > 39 && r < 47) {
      if (r > 46 || r < 40) return [KIM[3], 250 * mo];
      const khac = abs(sin((g + quay) * 12)) < 0.2;
      return [khac ? KIM[2] : sin(g + 2.3) > 0.2 ? KIM[0] : KIM[1], 250 * mo];
    }
    if (r > 28 && r < 31.5) return [sin(g * 8 - quay * 14) > -0.5 ? KIM[1] : KIM[2], 235 * mo]; // vành trong quay ngược
    return null;
  });
  // chín ngọn yêu hoả thắp dần
  const so = [0, 3, 6, 9, 9, 9, 9, 9][k];
  for (let i = 0; i < so; i++) {
    const g = (i / 9) * TAU - PI / 2 - quay * 0.6;
    const [x, y] = doi(...O, g, 35 * z);
    const h = (k === 4 ? 15 : 11) + sin(k * 2 + i) * 1.6;
    for (const [q, c] of [
      [1, HU[2]],
      [0.7, HU[1]],
      [0.38, 0xffffff],
    ])
      mang(
        m,
        [
          [x - h * 0.3 * q, y + 1],
          [x - h * 0.16 * q, y - h * 0.5 * q],
          [x + sin(k + i) * 2, y - h * q, 1],
          [x + h * 0.2 * q, y - h * 0.42 * q],
          [x + h * 0.3 * q, y + 1],
          [x, y + h * 0.26 * q],
        ],
        c,
        null,
        245 * mo,
      );
  }
  return m;
}

/** Vương miện vàng năm chấu đáy tại (x, y), nghiêng `g`, cỡ `z`. */
function vuongMien(m, x, y, g, z, a) {
  const d = (u, v, n) => {
    const p = [x + (cos(g) * u - sin(g) * v) * z, y + (sin(g) * u + cos(g) * v) * z];
    return n ? [...p, 1] : p;
  };
  mang(
    m,
    [
      d(-13, 0, 1),
      d(-16, -14, 1),
      d(-9, -7, 1),
      d(-7, -19, 1),
      d(-3, -8, 1),
      d(0, -23, 1),
      d(3, -8, 1),
      d(7, -19, 1),
      d(9, -7, 1),
      d(16, -14, 1),
      d(13, 0, 1),
    ],
    (u, v) => {
      const l = (u - x) * cos(g) + (v - y) * sin(g);
      return l < -5 * z ? KIM[0] : l < 6 * z ? KIM[1] : KIM[2];
    },
    KIM[3],
    255 * a,
    1.2,
  );
  net(m, [d(-13, -2), d(13, -2)], () => 1.6 * z, [[0, KIM[2], 255]], a);
  for (const [u, v, c] of [
    [-16, -15, HU[1]],
    [-7, -20, HU[1]],
    [0, -24, 0xff70b8],
    [7, -20, HU[1]],
    [16, -15, HU[1]],
    [0, -3, 0xff70b8],
  ])
    m.to((p, q) => {
      const [i, j] = d(u, v);
      const r = hypot(p - i, q - j);
      return r > 2.1 * z ? null : [p < i && q < j ? 0xffffff : c, 255 * a];
    });
}

/** KT-36 Họ Yêu Hoàng gục: HƯ KHÔNG THÔN. Hố đen mở trên xác, hút thân thành những dải tím xoáy vào, co lại một điểm rồi chớp vành sáng, chỉ nhả lại vương miện rơi từ tâm hố xuống đất. */
function hoangGuc(k) {
  const m = moi();
  const mo = [1, 1, 1, 1, 1, 1, 1, 0.5][k];
  const O = [CX, CY - 66];
  const r0 = [5, 11, 17, 21, 19, 12, 0, 0][k];
  // dải vật chất bị hút: xoắn từ mặt đất lên hố
  const hut = [0.35, 0.75, 1, 1, 1, 0.8, 0, 0][k];
  if (hut) {
    for (let i = 0; i < 11; i++) {
      const g0 = PI * (0.06 + (i / 10) * 0.88) + (bam(i, 151) - 0.5) * 0.14; // đi lên từ phía dưới
      const ds = Array.from({ length: 44 }, (_, j) => {
        const t = j / 43;
        const r = (76 - (i % 3) * 7) * (1 - t) ** 1.25 + r0;
        const g = g0 + t * 2.7;
        return [O[0] + cos(g) * r * 0.76, O[1] + sin(g) * r];
      }).filter(([, y]) => y < CY + 9);
      // khúc sáng chạy dọc dải theo khung
      const a = max(0, 1 - hut) * 0.4;
      const n = moi();
      net(n, ds, (t) => (1 - t) * 1.6 + sin(PI * t) * 2.6 + 0.3, [
        [0.62, i % 3 ? HU[1] : HU[0], 240],
        [0.25, HU[2], 225],
        [0, HU[3], 205],
      ]);
      dan(m, n, (x, y) => {
        const d = hypot(x - O[0], y - O[1]) / 84;
        const chay = sin(d * 15 + k * 2.1 + i * 1.7);
        return d > hut + 0.02 || d < a || chay < -0.55 ? 0 : 1;
      });
    }
  }
  // hố đen và đĩa bồi tụ
  if (r0) {
    m.to((x, y) => {
      const [i, j] = [(x - O[0]) / (r0 * 1.95), (y - O[1]) / (r0 * 0.62)];
      const d = hypot(i, j);
      if (d > 1 || d < 0.45) return null;
      const c = sin(atan2(j, i) * 3 + d * 9 - k * 2);
      return [c > 0.3 ? KIM[0] : c > -0.4 ? KIM[1] : HU[1], 235];
    });
    m.to((x, y) => {
      const d = hypot(x - O[0], y - O[1]) / r0;
      if (d > 1.16) return null;
      return d > 1 ? [HU[0], 245] : [d > 0.86 ? HU[3] : 0x05020c, 255];
    });
    // nửa trước của đĩa vắt ngang hố
    m.to((x, y) => {
      const [i, j] = [(x - O[0]) / (r0 * 1.95), (y - O[1]) / (r0 * 0.62)];
      const d = hypot(i, j);
      return j < 0 || d > 1 || d < 0.62 ? null : [d > 0.86 ? KIM[1] : KIM[0], 245];
    });
  }
  // co về một điểm rồi chớp
  if (k === 6) {
    // vành chấn động dẹt nằm ngang, một luồng sáng dọc
    m.to((x, y) => {
      const [i, j] = [(x - O[0]) / 64, (y - O[1]) / 17];
      const d = hypot(i, j) + (nhieu(x / 5, y / 3, 153) - 0.5) * 0.16;
      return d > 1 || d < 0.72 ? null : [d > 0.92 ? HU[2] : d > 0.82 ? HU[1] : 0xffffff, 240];
    });
    for (const [g, L, w] of [
      [-PI / 2, 52, 4.6],
      [PI / 2, 60, 4.6],
      [0.5, 20, 2.4],
      [PI - 0.5, 20, 2.4],
      [-0.6, 24, 2.4],
      [PI + 0.6, 24, 2.4],
    ])
      net(m, [O, doi(...O, g, L)], (t) => w * (1 - t) + 0.2, [
        [0.4, 0xffffff, 255],
        [0, HU[1], 240],
      ]);
  }
  if (k === 7)
    for (let i = 0; i < 16; i++)
      m.sao(...doi(...O, (i / 16) * TAU, 48 + bam(i, 152) * 8), 1, HU[1], 0xffffff, 235 * mo);
  // vương miện: hố đen không nuốt nổi, nhả ra từ tâm hố, lớn dần theo đường rơi, chạm đất toé sáng, nảy rồi nằm lại
  const [x, y, g, co] = [
    null,
    null,
    [...O, -0.5, 0.42],
    [CX + 8, CY - 55, 0.1, 0.62],
    [CX + 22, CY - 24, 0.8, 0.8],
    [CX + 33, CY + 8, 0.45, 0.86],
    [CX + 39, CY - 2, 0, 0.86],
    [CX + 42, CY + 11, -0.24, 0.86],
  ][k] ?? [0, 0, 0, 0];
  if (co) vuongMien(m, x, y, g, co, k === 7 ? 0.7 : 1);
  if (k === 5)
    for (const s of [-1, 1])
      for (let i = 0; i < 3; i++)
        net(
          m,
          [
            [x + s * (12 + i * 2), y - 1 - i * 3],
            [x + s * (18 + i * 2), y - 4 - i * 5],
          ],
          (t) => 1.2 * (1 - t) + 0.2,
          [[0, KIM[0], 245]],
        );
  return m;
}

export const KHOANH_KHAC_HOANG = {
  "KT-31": muc(
    "Họ Hàn Băng: xuất hiện",
    bangHien,
    "Mặt đất đóng băng, nụ sen băng khổng lồ mọc lên khép kín, gân sáng rồi các cánh nở bung để lộ trùm. Hiện nay lúc này không có hiệu ứng nào.",
  ),
  "KT-32": muc(
    "Họ Hàn Băng: chuyển pha",
    bangPha,
    "Ba vòng gió tuyết mang lưỡi băng quay quanh thân, siết lại rồi nổ bung thành vành gai băng. Hiện nay chỉ có rung khung hình và thanh máu chớp.",
  ),
  "KT-33": muc(
    "Họ Hàn Băng: gục",
    bangGuc,
    "Sương giá lan khắp xác, thân vỡ thành đàn bướm băng bay xoáy lên trời, mặt đất đóng băng tan dần. Hiện nay là 20 hạt tròn đổi màu theo loài.",
  ),
  "KT-34": muc(
    "Họ Yêu Hoàng: xuất hiện",
    hoangHien,
    "Không gian nứt một khe tím, mở thành cổng hư không đầy sao viền răng vàng, lòng cổng vỡ ra để lộ trùm. Hiện nay lúc này không có hiệu ứng nào.",
  ),
  "KT-35": muc(
    "Họ Yêu Hoàng: chuyển pha",
    hoangPha,
    "Vầng nhật luân vàng hai lớp quay, chín ngọn yêu hoả thắp quanh vành rồi chói toả tia. Vẽ SAU LƯNG trùm. Hiện nay chỉ có rung khung hình và thanh máu chớp.",
    "sau",
  ),
  "KT-36": muc(
    "Họ Yêu Hoàng: gục",
    hoangGuc,
    "Hố đen mở trên xác, hút thân thành những dải tím xoáy vào rồi chớp tắt, chỉ nhả lại vương miện từ tâm hố rơi xuống đất. Hiện nay là 20 hạt tròn đổi màu theo loài.",
  ),
};
