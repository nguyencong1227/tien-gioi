// KHOẢNH KHẮC CỦA TRÙM, HỌ THÚ phần 3 (#2900 lô 4): họ Hùng (U Hùng Vương) và họ Hạt (Tử Sa Hạt Vương, Hạt Hoàng Thủ Lăng).
// Mỗi khoảnh khắc một hàm vẽ riêng; quy ước khung / neo ở `kk-but.mjs`. CHỜ DUYỆT: chỉ ra trang duyệt. Tất định.
import { bam, cong, dan, doi, giot, kep, mang, net, nhieu } from "./but.mjs";
import { moi, muc, NEO } from "./kk-but.mjs";

const { PI, sin, cos, max, min, floor, hypot, abs, atan2 } = Math;
const TAU = PI * 2;
const [CX, CY] = NEO;

// ───────────────────────────── HỌ HÙNG ─────────────────────────────
const TUYET = [0xffffff, 0xdcecfa, 0xacc8e4, 0x7898c0, 0x3c5478];
const LONG_GAU = [0xa87848, 0x7c5230, 0x553620, 0x24160e];

/** Gò tuyết nửa rộng `w`, cao `h`, chân dẹt; mặt sần theo nhiễu, sáng góc trên trái. */
function goTuyet(m, w, h, a = 255) {
  if (h < 1) return;
  const trong = (x, y) => {
    const v = y < CY + 4 ? (CY + 4 - y) / h : (y - CY - 4) / 11;
    return hypot((x - CX) / w, v) + (nhieu(x / 12, y / 12, 41) - 0.5) * 0.11;
  };
  m.to((x, y) => {
    const d = trong(x, y);
    if (d > 1) return null;
    if (trong(x - 1.2, y) > 1 || trong(x + 1.2, y) > 1 || trong(x, y - 1.2) > 1)
      return [TUYET[3], a];
    const o =
      ((x - CX) / w) * 0.6 - ((CY + 4 - y) / h) * 0.75 + (nhieu(x / 7, y / 5, 42) - 0.5) * 0.9;
    return [o < -0.5 ? TUYET[0] : o < 0.05 ? TUYET[1] : o < 0.5 ? TUYET[2] : TUYET[3], a];
  });
}
/** Bông tuyết bay: `n` hạt trong ô, trôi xuống theo khung. */
function tuyetRoi(m, n, k, y0, y1, a) {
  for (let i = 0; i < n; i++) {
    const cao = y1 - y0;
    const y = y0 + ((bam(i, 161) * cao + k * (7 + bam(i, 162) * 6)) % cao);
    const x = CX + (bam(i, 163) - 0.5) * 128 + sin(k * 0.8 + i) * 4;
    const mep = min(1, (y - y0) / 14);
    if (i % 5 === 0) m.sao(x, y, 1, TUYET[1], TUYET[0], 235 * a * mep);
    else m.phu(x, y, TUYET[i % 2], 235 * a * mep);
  }
}
/** Bàn chân gấu bấu xuống: mu bàn, bốn ngón tròn, bốn vuốt cong; tâm (x, y), cỡ `z`. */
function banChan(m, x, y, z, s) {
  const p = (u, v, n) => (n ? [x + s * u * z, y + v * z, 1] : [x + s * u * z, y + v * z]);
  mang(
    m,
    [p(-12, 2), p(-13, -9), p(-8, -19), p(5, -20), p(12, -10), p(12, 2), p(0, 5)],
    (u, v) => {
      const o = (v - y) / z + sin(u * 1.4) * 1.6;
      return o < -11 ? LONG_GAU[0] : o < -2 ? LONG_GAU[1] : LONG_GAU[2];
    },
    LONG_GAU[3],
    255,
    1.4,
  );
  for (let i = 0; i < 4; i++) {
    const u = -10.2 + i * 6.8;
    const v = 3.5 - abs(i - 1.5) * 1.4;
    mang(
      m,
      [p(u - 2.2, v + 2), p(u + 2.2, v + 2), p(u + 1.4, v + 8), p(u - 2.4, v + 14, 1)],
      (q) => (q * s < (x + s * u * z) * s ? 0xfffaf0 : 0xdcc8a0),
      0x4c3820,
    );
    m.to((q, w) => {
      const d = hypot(q - p(u, v)[0], w - p(u, v)[1]) / (3.5 * z);
      return d > 1
        ? null
        : [d > 0.76 ? LONG_GAU[3] : w < p(u, v)[1] - 1 ? LONG_GAU[0] : LONG_GAU[1], 255];
    });
  }
}

/** KT-19 Họ Hùng xuất hiện: NGỦ ĐÔNG TỈNH GIẤC. Tuyết dồn thành gò lớn, miệng hang tối mở đôi mắt, hai bàn chân vuốt xé gò, tuyết nổ tung để lộ trùm. */
function hungHien(k) {
  const m = moi();
  const mo = [1, 1, 1, 1, 1, 1, 0.82, 0.4][k];
  // thảm tuyết sát đất ở lại sau khi gò vỡ
  const R = [26, 44, 56, 62, 66, 66, 66, 64][k];
  m.to((x, y) => {
    const d =
      hypot((x - CX) / R, (y - CY - 3) / (R * 0.32)) + (nhieu(x / 8, y / 4, 43) - 0.5) * 0.4;
    if (d > 1 || (k >= 5 && nhieu(x / 6, y / 3, 44) < (k - 4) * 0.2)) return null;
    return [d > 0.86 ? TUYET[2] : nhieu(x / 5, y / 3, 45) > 0.5 ? TUYET[0] : TUYET[1], 235 * mo];
  });
  if (k <= 3) {
    // gió tuyết cuốn vào gò
    for (let i = 0; i < 5; i++) {
      const g = (i / 5) * TAU + k * 0.9;
      const r = 66 - k * 3;
      const ds = Array.from({ length: 26 }, (_, j) => {
        const q = g + (j / 25) * 1.25;
        const rr = r * (1 - (j / 25) * 0.24);
        return [CX + cos(q) * rr, CY - 5 - k * 6 + sin(q) * rr * 0.36 + (j / 25) * -8];
      });
      net(m, ds, (t) => 1.7 * sin(PI * t) + 0.2, [[0, TUYET[i % 2], 225]]);
    }
    goTuyet(m, [30, 42, 50, 54][k], [9, 46, 82, 98][k]);
  }
  if (k === 2 || k === 3) {
    // miệng hang + đôi mắt
    const [hw, hh] = k === 2 ? [15, 13] : [24, 22];
    const y0 = CY - 36;
    m.to((x, y) => {
      const d = hypot((x - CX) / hw, (y - y0) / hh) + (nhieu(x / 5, y / 5, 46) - 0.5) * 0.25;
      return d > 1.14 ? null : d > 1 ? [TUYET[3], 255] : [d > 0.8 ? 0x2c3a5c : 0x121628, 255];
    });
    for (const s of [-1, 1]) {
      const [x, y] = [CX + s * (k === 2 ? 5.5 : 9), y0 - 2];
      if (k === 2)
        net(
          m,
          [
            [x - 3, y],
            [x + 3, y],
          ],
          () => 0.7,
          [[0, 0xe88820, 255]],
        );
      else {
        mang(
          m,
          [
            [x - s * 5, y + 2.5, 1],
            [x, y - 1.6],
            [x + s * 5.5, y - 4, 1],
            [x + s * 2, y + 3.4],
          ],
          0xffc040,
          0x9c4410,
        );
        m.phu(x, y, 0x1c0804);
        m.phu(x, y + 1, 0x1c0804);
      }
    }
  }
  if (k === 3) {
    // vết xé dưới vuốt
    for (const s of [-1, 1])
      for (let i = 0; i < 4; i++)
        net(
          m,
          cong(
            [CX + s * (24 + i * 7.2), CY - 30],
            [CX + s * (25 + i * 7.4), CY - 14],
            [CX + s * (21 + i * 7), CY - 2 - abs(i - 1.5) * 3],
          ),
          (t) => 1.9 * (1 - t) + 0.3,
          [[0, TUYET[4], 235]],
        );
    for (const s of [-1, 1]) banChan(m, CX + s * 36, CY - 40, 1.05, s);
    // hơi thở nóng phả ra
    m.to((x, y) => {
      const d = hypot((x - CX) / 17, (y - CY + 22) / 7);
      return d > 1 || nhieu(x / 5, y / 4, 47) < 0.3 + d * 0.4 ? null : [TUYET[0], 215];
    });
  }
  if (k >= 4) {
    // tuyết nổ: tảng văng theo vòng cung, bụi tuyết thành vành
    const t = k - 3;
    if (k <= 6) {
      const q = [44, 58, 65][k - 4];
      m.to((x, y) => {
        const d =
          abs(hypot((x - CX) / q, (y - CY + 10) / (q * 0.56)) - 0.88) / [0.34, 0.22, 0.13][k - 4];
        const c = nhieu(x / 6, y / 5 - k, 48);
        return d > 1 || c < 0.26 + d * 0.5
          ? null
          : [c > 0.6 ? TUYET[0] : c > 0.45 ? TUYET[1] : TUYET[2], 225 * mo];
      });
    }
    // quả nổ tuyết: mép rách không đều, đất còn che dưới chân
    if (k === 4)
      m.to((x, y) => {
        const g = atan2(y - CY + 34, x - CX);
        const o = ((g / TAU + 1) * 19) % 19;
        const tia = 1 - abs((o % 1) - 0.5) * 2;
        const r =
          38 + tia ** 1.5 * (4 + bam(floor(o), 169) * 26) + (nhieu(x / 5, y / 5, 49) - 0.5) * 12;
        const d = hypot(x - CX, (y - CY + 34) * 1.05) / r;
        if (d > 1 || y > CY + 8) return null;
        const c = d + (nhieu(x / 7, y / 6, 50) - 0.5) * 0.5;
        return [c < 0.5 ? TUYET[0] : c < 0.86 ? TUYET[1] : TUYET[2], 245];
      });
    for (let i = 0; i < 24; i++) {
      const g = bam(i, 164) * TAU;
      const v = 0.35 + bam(i, 165) * 0.75;
      const x = CX + cos(g) * (20 + t * 13 * v);
      const y = min(CY + 14, CY - 44 + sin(g) * (22 + t * 12 * v) + t * t * 3.6);
      const s = 1.8 + bam(i, 166) ** 2 * 7 - t * 0.3;
      if (s < 1) continue;
      mang(
        m,
        [0, 1.1, 2.5, 3.5, 5].map((o) => [
          ...doi(x, y, i + t * 0.5 + o, s * (0.7 + bam(i, o * 10) * 0.55)),
          1,
        ]),
        (u, w) => (w < y - s * 0.25 ? TUYET[0] : u < x + s * 0.3 ? TUYET[1] : TUYET[2]),
        TUYET[3],
        250 * mo,
        0.8,
      );
    }
    tuyetRoi(m, k === 7 ? 14 : 30, k, 14, 128, mo);
  }
  return m;
}

/** Bảy sao Bắc Đẩu (chòm Đại Hùng) trên đầu trùm, theo thứ tự nối nét. */
const BAC_DAU = [
  [18, 27],
  [38, 15],
  [55, 17],
  [74, 22],
  [84, 35],
  [113, 33],
  [120, 14],
];
/** Ngôi sao tám cánh cỡ `z`. */
function ngoiSao(m, x, y, z, a = 1) {
  for (let i = 0; i < 8; i++)
    net(
      m,
      [[x, y], doi(x, y, (i * PI) / 4, z * (i % 2 ? 0.55 : 1.25))],
      (t) => z * 0.24 * (1 - t) + 0.2,
      [
        [0.45, 0xffffff, 255],
        [0, 0x8cd0ff, 240],
      ],
      a,
    );
  m.to((u, v) => (hypot(u - x, v - y) < z * 0.36 ? [0xffffff, 255 * a] : null));
}
/** Nối bảy sao; `den` 0..1 phần đã nối. */
function noiSao(m, den, a) {
  const doan = den * 7;
  for (let i = 0; i < 7; i++) {
    const q = kep(doan - i);
    if (!q) continue;
    const [p, c] = i < 6 ? [BAC_DAU[i], BAC_DAU[i + 1]] : [BAC_DAU[6], BAC_DAU[3]];
    const d = [p[0] + (c[0] - p[0]) * q, p[1] + (c[1] - p[1]) * q];
    net(m, [p, d], () => 0.8, [[0, 0xa8dcff, 215]], a);
  }
}

/** KT-20 Họ Hùng chuyển pha: ĐẠI HÙNG TINH GIÁNG. Bảy sao Bắc Đẩu thắp trên đầu trùm, nối nét, cùng rơi xuống đất thành trận thất tinh, tinh thể thép mọc tại bảy điểm. */
function hungPha(k) {
  const m = moi();
  const mo = [1, 1, 1, 1, 1, 1, 0.72, 0.3][k];
  // mảnh trời đêm
  const troi = [0.55, 0.9, 1, 0.8, 0.35, 0, 0, 0][k];
  if (troi)
    m.to((x, y) => {
      const d = hypot((x - CX) / 68, (y - 25) / 21) + (nhieu(x / 11, y / 7, 51) - 0.5) * 0.36;
      if (d > 1) return null;
      if (bam(floor(x), floor(y), 52) > 0.985) return [0xd8ecff, 230 * troi];
      return [d < 0.55 ? 0x141a44 : d < 0.82 ? 0x202c64 : 0x34488c, (d < 0.82 ? 205 : 130) * troi];
    });
  // bảy điểm trên đất
  const DAT = BAC_DAU.map((_, i) => {
    const g = (i / 7) * TAU + 0.45;
    return [CX + cos(g) * 57, CY + sin(g) * 20];
  });
  if (k >= 4) {
    // trận thất tinh {7/2}: nét sáng trên mặt đất
    const a = [1, 1, 1, 0.8][k - 4] * mo;
    for (const buoc of [2, 1])
      for (let i = 0; i < 7; i++)
        net(
          m,
          [DAT[i], DAT[(i + buoc) % 7]],
          () => (buoc === 2 ? 1.5 : 0.9),
          [
            [0.45, k === 4 ? 0xffffff : 0xc4ecff, 235],
            [0, 0x4c9ce8, 170],
          ],
          a,
        );
  }
  // tinh thể thép: hàng sau trước
  const moc = [0, 0, 0, 0, 0.62, 1, 0.86, 0.5][k];
  if (moc)
    for (const [x, y] of [...DAT].sort((a, b) => a[1] - b[1])) {
      const n = (x - CX) / 57;
      const cao = (y > CY + 6 ? 21 : 34) * moc;
      for (const [dx, h, g] of [
        [-5, 0.62, -0.34],
        [5, 0.55, 0.36],
        [0, 1, 0],
      ]) {
        const nga = (g + n * 0.32) * cao * h;
        const [u, w] = [x + dx * moc, 3.7 * (0.6 + h * 0.4)];
        mang(
          m,
          [
            [u - w, y + 2, 1],
            [u - w + nga * 0.72, y - cao * h * 0.74, 1],
            [u + nga, y - cao * h, 1],
            [u + w + nga * 0.72, y - cao * h * 0.68, 1],
            [u + w, y + 2, 1],
          ],
          (p, q) => {
            const giua = u + (nga * (y - q)) / (cao * h + 0.01);
            return p < giua - 0.6 ? 0xf4faff : p < giua + 1.2 ? 0xb8cce4 : 0x7888ac;
          },
          0x2c3858,
          250 * mo,
          0.9,
        );
      }
    }
  // sao: thắp, sáng gắt, rơi
  if (k <= 2) {
    noiSao(m, [0.25, 0.8, 1][k], 1);
    BAC_DAU.forEach(([x, y], i) => {
      if (i <= [2, 5, 6][k]) ngoiSao(m, x, y, [5, 6, 9][k]);
    });
  }
  if (k === 3)
    BAC_DAU.forEach((p, i) => {
      const thu = [...DAT.keys()].sort((a, b) => DAT[a][0] - DAT[b][0]);
      const dich =
        DAT[thu[[...BAC_DAU.keys()].sort((a, b) => BAC_DAU[a][0] - BAC_DAU[b][0]).indexOf(i)]];
      const t = 0.8;
      const d = [p[0] + (dich[0] - p[0]) * t, p[1] + (dich[1] - p[1]) * t];
      net(m, [p, d], (q) => 0.3 + q * q * 3, [
        [0.5, 0xffffff, 250],
        [0, 0x70bcff, 215],
      ]);
      ngoiSao(m, ...d, 7);
    });
  if (k === 4)
    for (const [x, y] of DAT) {
      // cột sáng chạm đất
      for (let i = 0; i < 9; i++) {
        const g = PI + (i / 8) * PI;
        net(m, [doi(x, y, g, 5), doi(x, y, g, 12 + (i % 2) * 5)], (t) => 1.5 * (1 - t) + 0.2, [
          [0, 0xffffff, 250],
        ]);
      }
    }
  if (k >= 5)
    for (let i = 0; i < 24; i++) {
      const [x, y] = DAT[i % 7];
      const t = (k - 4) / 3;
      const q = [x + (bam(i, 167) - 0.5) * 22, y - 12 - bam(i, 168) * 22 - t * 30];
      if (i % 3 === 0) m.sao(...q, 2, 0x8cd0ff, 0xffffff, 250 * mo);
      else m.phu(...q, 0xd8f0ff, 250 * mo);
    }
  return m;
}

/** Dấu chân gấu sáng: đệm lớn, năm ngón, năm vuốt; tâm (x, y), hướng đi `g`, cỡ `z`. */
function dauChan(m, x, y, z, g, a) {
  if (a <= 0.03) return;
  const d = (u, v) => [x + cos(g) * u * z - sin(g) * v * z, y + sin(g) * u * z + cos(g) * v * z];
  const C = (_u, _v, e) => (e > 1.5 ? 0xffffff : 0x9cdcff);
  mang(
    m,
    [d(-7, 0), d(-4, -6), d(1.5, -6.4), d(3, 0), d(1.5, 6.4), d(-4, 6)],
    C,
    0x3c84d0,
    245 * a,
  );
  for (let i = 0; i < 5; i++) {
    const v = (i - 2) * 3.5;
    const u = 8 - abs(i - 2) * 1.3;
    const [p, q] = d(u, v);
    m.to((s, t) => {
      const r = hypot(s - p, t - q);
      return r > 2.2 * z ? null : [r < 1.2 * z ? 0xffffff : 0x7cc8ff, 245 * a];
    });
    net(
      m,
      [d(u + 3, v), d(u + 5.6, v * 1.06)],
      (t) => 0.8 * (1 - t) + 0.2,
      [[0, 0xe8f8ff, 245]],
      a,
    );
  }
}

/** KT-21 Họ Hùng gục: HÙNG HỒN VỀ TRỜI. Tuyết phủ kín xác, dấu chân gấu sáng bước từng bước lên trời rồi hoá thành bảy sao Bắc Đẩu. */
function hungGuc(k) {
  const m = moi();
  const mo = [1, 1, 1, 1, 1, 1, 0.9, 0.42][k];
  // sao hiện dần ở cuối lối
  const sao = [0, 0, 0, 0, 0.35, 0.8, 1, 1][k];
  if (sao) {
    noiSao(m, sao, mo * 0.8);
    BAC_DAU.forEach(([x, y], i) => i / 7 < sao && ngoiSao(m, x, y, k === 5 ? 6 : 5, mo));
  }
  // lối dấu chân: từ xác vòng sang phải rồi lượn lên trời, bảy bước cách đều
  const loi = cong(
    [CX - 30, CY - 26],
    [CX + 96, CY - 22],
    [CX + 34, CY - 80],
    [CX - 44, CY - 76],
    120,
  );
  const den = [0, 1, 2, 4, 6, 7, 7, 7][k];
  for (let i = 0; i < den; i++) {
    const j = floor(8 + (i / 6) * 106);
    const [p, q] = [loi[j - 5], loi[min(120, j + 5)]];
    const g = atan2(q[1] - p[1], q[0] - p[0]);
    const [x, y] = doi(...loi[j], g + PI / 2, i % 2 ? 4.5 : -4.5);
    dauChan(
      m,
      x,
      y,
      0.94 - i * 0.03,
      g,
      mo * kep([9, 9, 9, 6, 6, 5, 2.6, 0][k] - (6 - i) * (k >= 5 ? 0.7 : 0)),
    );
  }
  // gò tuyết phủ xác
  goTuyet(
    m,
    [0, 40, 48, 53, 56, 57, 58, 58][k],
    [0, 7, 15, 24, 31, 34, 27, 14][k],
    250 * [1, 1, 1, 1, 1, 1, 0.8, 0.36][k],
  );
  tuyetRoi(m, [16, 24, 32, 36, 36, 32, 22, 12][k], k, 44, 130, mo);
  return m;
}

// ───────────────────────────── HỌ HẠT ─────────────────────────────
const CAT = [0xf4dca0, 0xdcb870, 0xb08848, 0x7c5a30, 0x4c3420];
const VO = [0xb898e8, 0x7c54b4, 0x4c3080, 0x1c1034];
/** Vỏ của hồn bọ cạp: tím sáng, để không lẫn với đuôi thật của trùm. */
const VO_HON = [0xffe4ff, 0xe4a4fc, 0xb068e4, 0x6c2c9c];
const DOC = [0xffffff, 0xf0a0ff, 0xc048f0, 0x6c18a0];

/** Đuôi bọ cạp theo đường `ds` (gốc tới ngòi): đốt chồng nhau có khoang vàng, cuối là nang độc và ngòi cong. `r` bề ngang gốc, `V` màu vỏ. */
function duoiHat(m, ds, r, a = 1, sang = 0, V = VO) {
  if (!ds.length) return;
  // đo theo độ dài thật để các đốt luôn chồng mép nhau
  const S = [0];
  for (let i = 1; i < ds.length; i++)
    S.push(S[i - 1] + hypot(ds[i][0] - ds[i - 1][0], ds[i][1] - ds[i - 1][1]));
  const L = S.at(-1);
  const at = (d) =>
    ds[
      max(
        0,
        S.findIndex((q) => q >= min(d, L) - 1e-6),
      )
    ];
  const n = moi();
  const than = L - r * 0.9;
  const so = max(2, Math.ceil(than / (r * 1.3)));
  for (let i = 0; i < so; i++) {
    const t = i / (so - 1);
    const [x, y] = at(than * t);
    const [u, v] = at(than * t + 3);
    const g = atan2(v - y, u - x);
    const s = r * (1 - t * 0.36);
    n.to((p, q) => {
      const [dx, dy] = [p - x, q - y];
      const ng = -dx * sin(g) + dy * cos(g);
      const l = dx * cos(g) + dy * sin(g);
      const d = hypot(ng / s, l / (s * 1.05));
      if (d > 1) return null;
      if (d > 1 - 1.15 / s) return [V[3], 255];
      if (l > s * 0.36 && l < s * 0.66) return [ng * cos(g) < 0 ? 0xffe08c : 0xd09030, 255]; // khoang vàng ở khớp
      const o = (dx + dy * 1.3) / s;
      return [o < -0.5 ? V[0] : o < 0.5 ? V[1] : V[2], 255];
    });
  }
  const [x, y] = ds.at(-1);
  const [u, v] = at(L - 4);
  const g = atan2(y - v, x - u);
  const s = r * 0.92;
  net(
    n,
    cong([x, y], doi(x, y, g, s * 1.7), doi(...doi(x, y, g, s * 2.2), g + PI / 2, s * 0.8)),
    (t) => s * 0.5 * (1 - t) + 0.4,
    [
      [0.4, DOC[1], 255],
      [0, DOC[3], 255],
    ],
  );
  n.to((p, q) => {
    const d = hypot(p - x, q - y) / s;
    if (d > 1) return null;
    if (d > 1 - 1.15 / s) return [V[3], 255];
    const o = (p - x + (q - y) * 1.3) / s;
    return [o < (sang ? 0.4 : -0.4) ? DOC[sang ? 0 : 1] : o < 0.6 ? DOC[2] : DOC[3], 255];
  });
  dan(m, n, () => a);
}

/** Càng bọ cạp khổng lồ dựng từ (x, y) lên cao `h`; `s` phía (mở vào giữa), `mo2` 0..1 độ há. */
function cang(m, x, y, h, s, ha) {
  const V = (u, v) => (u * s < x * s - 3 ? VO[0] : v < y - h * 0.5 ? VO[1] : VO[2]);
  // cánh tay hai đốt
  net(m, cong([x, y], [x + s * 9, y - h * 0.25], [x + s * 4, y - h * 0.52]), () => 6.2, [
    [0, VO[3], 255],
  ]);
  net(m, cong([x, y], [x + s * 9, y - h * 0.25], [x + s * 4, y - h * 0.52]), () => 5, [
    [0.5, VO[1], 255],
    [0, VO[2], 255],
  ]);
  const [bx, by] = [x + s * 3, y - h * 0.5];
  const z = h / 74;
  const p = (u, v, n) => {
    const r = [bx - s * u * z, by + v * z];
    return n ? [...r, 1] : r;
  };
  // ngón ngoài (cố định), ngón trong (khép mở)
  mang(
    m,
    [
      p(-11, 4),
      p(-15, -10),
      p(-10, -28),
      p(6, -42, 1),
      p(0, -26),
      p(1, -14),
      p(8, -8),
      p(9, 4),
      p(0, 9),
    ],
    V,
    VO[3],
    255,
    1.3,
  );
  const o = ha * 13;
  mang(
    m,
    [
      p(3, -4),
      p(10, -12),
      p(14 + o * 0.5, -24),
      p(9 + o, -39, 1),
      p(18 + o, -25),
      p(18, -8),
      p(12, 2),
    ],
    V,
    VO[3],
    255,
    1.3,
  );
  for (let i = 0; i < 3; i++) m.sao(...p(-8 + i * 2, -4 - i * 8), 1, 0xffe08c, 0xfff4c8, 235);
}

/** Vành cát quanh miệng hố: mép trước đè lên chân vật nhô ra. */
function vanhCat(m, R, k, truoc, mo) {
  m.to((x, y) => {
    if (y >= CY + 2 !== truoc) return null;
    const [i, j] = [(x - CX) / R, (y - CY - 2) / (R * 0.36)];
    const d = hypot(i, j);
    if (d > 1) return null;
    if (d < 0.34) return truoc ? null : [d < 0.26 ? 0x241610 : CAT[4], 240 * mo];
    const xoay = sin(atan2(j, i) * 3 + d * 11 + k * 1.5) + (nhieu(x / 4, y / 3, 61) - 0.5) * 1.1;
    const mep = d > 0.88 ? (1 - d) * 8 : 1;
    return [
      xoay > 0.55 ? CAT[0] : xoay > -0.25 ? CAT[1] : xoay > -0.8 ? CAT[2] : CAT[3],
      245 * mo * mep,
    ];
  });
}

/** KT-22 Họ Hạt xuất hiện: LƯU SA. Cát lún thành phễu xoáy, hai càng khổng lồ và đuôi độc trồi lên khép quanh chỗ trùm, đuôi đâm xuống, cột cát tung để lộ trùm. */
function hatHien(k) {
  const m = moi();
  const mo = [1, 1, 1, 1, 1, 1, 0.72, 0.26][k];
  const R = [34, 50, 60, 66, 68, 68, 67, 66][k];
  vanhCat(m, R, k, false, mo);
  if (k >= 1 && k <= 5) {
    const h = [0, 34, 76, 82, 78, 40][k];
    const goc = [CX, CY + 2];
    const duoi =
      k === 1
        ? cong(goc, [CX - 2, CY - 12], [CX - 1, CY - 26])
        : k === 2
          ? cong(goc, [CX - 26, CY - 50], [CX - 14, CY - 100], [CX + 16, CY - 86])
          : k === 3
            ? cong(goc, [CX - 34, CY - 62], [CX - 16, CY - 122], [CX + 20, CY - 92])
            : k === 4
              ? cong(goc, [CX - 40, CY - 62], [CX - 4, CY - 128], [CX + 3, CY - 52])
              : [];
    duoiHat(m, duoi, k === 1 ? 7 : 9, 1, k === 3 ? 1 : 0);
    for (const s of [-1, 1])
      cang(m, CX + s * [0, 22, 30, 28, 40, 46][k], CY + 6, h, s, [0, 0.2, 1, 0.1, 0.7, 0.5][k]);
  }
  vanhCat(m, R, k, true, mo);
  if (k >= 1 && k <= 3)
    for (let i = 0; i < 26; i++) {
      const g = bam(i, 171) * TAU;
      const r = 14 + bam(i, 172) * 34;
      const y = CY + sin(g) * r * 0.36 - bam(i + k * 31, 173) * 26;
      m.phu(CX + cos(g) * r, y, CAT[i % 3], 245);
      m.phu(CX + cos(g) * r + 1, y, CAT[i % 3], 245);
    }
  if (k >= 4) {
    // cát phun: vòi cát toé quanh miệng hố rồi rơi thành cục, thành hạt
    const t = k - 4;
    for (let i = 0; i < 18 && t === 0; i++) {
      const g = (i / 18) * TAU + bam(i, 174) * 0.2;
      const [c, s] = [cos(g), sin(g)];
      const cao = (s > 0 ? 34 : 58) * (0.7 + bam(i, 175) * 0.4);
      const ds = Array.from({ length: 24 }, (_, j) => {
        const q = (j / 23) * 0.42;
        return [
          CX + c * (24 + q * 38),
          min(CY + 20, CY + 4 + s * (9 + q * 14) - 4 * q * (1 - q) * cao),
        ];
      });
      net(
        m,
        ds,
        (q) => 4.4 * sin(PI * (0.12 + q * 0.8)) + 0.3,
        [
          [0.55, CAT[0], 250],
          [0.25, CAT[1], 245],
          [0, CAT[2], 235],
        ],
        mo,
      );
    }
    // cục cát rơi theo vòng cung, kéo đuôi hạt
    for (let i = 0; i < 46 && t >= 1; i++) {
      const g = (i / 46) * TAU + bam(i, 184) * 0.4;
      const q = [0, 0.4, 0.7, 0.98][t] + (bam(i, 185) - 0.5) * 0.34;
      const s = sin(g);
      const cao = (s > 0 ? 30 : 56) * (0.6 + bam(i, 186) * 0.6);
      const x = CX + cos(g) * (24 + q * 38);
      const y = min(CY + 22, CY + 4 + s * (9 + q * 14) - 4 * max(0, q * (1 - q)) * cao);
      const r = (1.6 + bam(i, 187) * 3) * [0, 1, 0.8, 0.5][t];
      m.to((u, v) => {
        const d = hypot(u - x, v - y) / (r * (0.75 + nhieu(u / 2, v / 2, i) * 0.5));
        return d > 1
          ? null
          : [v < y - r * 0.2 ? CAT[0] : v < y + r * 0.4 ? CAT[1] : CAT[2], 245 * mo];
      });
      for (let j = 1; j < 5; j++)
        m.phu(x - cos(g) * j * 1.6, y - j * (q > 0.5 ? 2.2 : -1.2), CAT[j % 3], 225 * mo);
    }
    for (let i = 0; i < 70; i++) {
      const g = bam(i, 176) * TAU;
      const r = (30 + t * 11) * (0.7 + bam(i, 177) * 0.36);
      const y = CY + 3 + sin(g) * r * 0.36 - bam(i, 178) * [66, 58, 34, 10][t];
      const z = i % 4 === 0 ? 2 : 1;
      for (let p = 0; p < z; p++)
        for (let q = 0; q < z; q++) m.phu(CX + cos(g) * r + p, y + q, CAT[(i + q) % 3], 245 * mo);
    }
    if (k === 4)
      for (let i = 0; i < 12; i++) {
        const g = (i / 12) * TAU + 0.13;
        net(
          m,
          [
            [CX + cos(g) * 12, CY - 6 + sin(g) * 6],
            [CX + cos(g) * 40, CY - 6 + sin(g) * 22],
          ],
          (u) => 2.4 * (1 - u) + 0.2,
          [
            [0.4, DOC[0], 250],
            [0, DOC[1], 235],
          ],
        );
      }
  }
  return m;
}

/** Vũng độc: elip sủi bọt tại (x, y), nửa rộng `r`. */
function vungDoc(m, x, y, r, k, a) {
  if (r < 1) return;
  m.to((u, v) => {
    const d = hypot((u - x) / r, (v - y) / (r * 0.4)) + (nhieu(u / 4, v / 3, 62) - 0.5) * 0.3;
    return d > 1
      ? null
      : [d > 0.8 ? DOC[3] : nhieu(u / 3 + k, v / 2, 63) > 0.58 ? DOC[1] : DOC[2], 230 * a];
  });
}

/** KT-23 Họ Hạt chuyển pha: LỤC VĨ ĐỘC TRẬN. Sáu đuôi bọ cạp trồi khỏi cát thành vòng quanh trùm, nang độc sáng lên, cùng đâm ra ngoài, độc bắn thành vũng. */
function hatPha(k) {
  const m = moi();
  const mo = [1, 1, 1, 1, 1, 1, 0.75, 0.32][k];
  const V = Array.from({ length: 6 }, (_, i) => {
    const g = (i / 6) * TAU;
    return { g, i, x: CX + cos(g) * 47, y: CY + 1 + sin(g) * 15 };
  }).sort((a, b) => a.y - b.y);
  const cao = [0, 0.5, 0.95, 1.05, 0.9, 0.8, 0.45, 0][k];
  const DICH = ({ g }) => [CX + cos(g) * 60, CY + 3 + sin(g) * 22];
  // vũng độc nằm dưới
  if (k >= 4) for (const v of V) vungDoc(m, ...DICH(v), [8, 11, 12, 12][k - 4], k, mo);
  if (k === 5 || k === 6) {
    const q = k === 5 ? 0.86 : 1.02;
    m.to((x, y) => {
      const d = abs(hypot((x - CX) / 68, (y - CY - 3) / 26) - q * 0.92);
      return d > 0.05 ? null : [d < 0.022 ? DOC[0] : DOC[1], 215 * mo];
    });
  }
  for (const v of V) {
    const { g, x, y } = v;
    const [c, s] = [cos(g), sin(g)];
    // ụ cát ở gốc
    const u = [6, 9, 11, 11, 11, 11, 10, 8][k];
    const cat = () =>
      m.to((p, q) => {
        const d = hypot((p - x) / u, (q - y - 1) / (u * 0.5));
        return d > 1
          ? null
          : [q < y ? CAT[0] : bam(floor(p), floor(q), 64) > 0.5 ? CAT[1] : CAT[2], 245 * mo];
      });
    if (cao) {
      const h = (s > 0.1 ? 42 : s < -0.1 ? 78 : 62) * cao;
      const [tx, ty] = DICH(v);
      const ds =
        k === 4 || k === 5
          ? cong([x, y], [x - c * 12, y - h * 1.1], [tx + c * 4, ty - h * 1.1], [tx, ty - 11])
          : k === 3
            ? cong(
                [x, y],
                [x + c * 20, y - h * 0.5],
                [x + c * 4, y - h * 1.2],
                [x - c * 6, y - h * 0.86],
              ) // co lấy đà
            : cong(
                [x, y],
                [x + c * 8, y - h * 0.6],
                [x + c * 14, y - h * 1.1],
                [x + c * 20, y - h * 0.8],
              );
      duoiHat(m, ds, 6.2, mo, k === 3 ? 1 : 0);
    }
    cat();
    if (k === 0)
      for (let i = 0; i < 5; i++)
        m.phu(x + (i - 2) * 2.4, y - 5 - bam(i, v.i, 65) * 7, CAT[i % 2], 245);
  }
  // độc bắn lúc đâm
  if (k === 4 || k === 5)
    for (const v of V) {
      const [x, y] = DICH(v);
      for (let i = 0; i < 7; i++) {
        const g = PI + ((i + 0.5) / 7) * PI;
        const r = (k === 4 ? 7 : 12) + bam(i, v.i, 66) * 5;
        const [p, q] = doi(x, y, g, r);
        giot(m, p, q + (k === 5 ? 3 : 0), 1.9, g, 1, [DOC[0], DOC[1], DOC[3]]);
      }
    }
  return m;
}

const HAT_CON = [
  [
    "..##.........",
    ".#..#........",
    ".#........##.",
    ".#.......#...",
    "..#.####..##.",
    "...#######...",
    "...#.#.#.##..",
    "..#.#.#......",
  ],
  [
    "..##.........",
    ".#..#........",
    ".#.......##..",
    ".#.......#.#.",
    "..#.####.#...",
    "...#######...",
    "...#.#.#..##.",
    "....#.#.#....",
  ],
];
/** Bọ cạp con nhìn ngang (13x8), `s` hướng chạy; viền sẫm để nổi trên cát. */
function hatCon(m, x, y, s, buoc, a) {
  const S = HAT_CON[buoc % 2];
  for (const vien of [true, false])
    S.forEach((h, j) =>
      [...h].forEach((c, i) => {
        if (c !== "#") return;
        const [u, v] = [x + s * (i - 6), y + j - 7];
        if (vien) {
          for (const [p, q] of [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ])
            m.phu(u + p, v + q, VO[3], 235 * a);
        } else m.phu(u, v, j <= 1 ? DOC[1] : j <= 4 ? 0xe0ccff : VO[0], 255 * a);
      }),
    );
}

/** KT-24 Họ Hạt gục: HỒN ĐUÔI sáng dựng đứng lần cuối, NANG ĐỘC nổ thành mưa độc, các đốt đuôi rụng từng khúc, đàn bọ cạp con từ xác chạy tứ tán rồi lặn xuống cát. */
function hatGuc(k) {
  const m = moi();
  const mo = [1, 1, 1, 1, 1, 1, 0.85, 0.4][k];
  // cát phủ xác
  const R = [30, 38, 46, 52, 56, 60, 62, 62][k];
  m.to((x, y) => {
    const d = hypot((x - CX) / R, (y - CY - 3) / (R * 0.3)) + (nhieu(x / 7, y / 3, 67) - 0.5) * 0.4;
    const c = nhieu(x / 4, y / 2, 68);
    return d > 1 || (k >= 6 && c < (k - 5) * 0.28)
      ? null
      : [c > 0.6 ? CAT[0] : c > 0.35 ? CAT[1] : CAT[2], 215 * mo];
  });
  const goc = [CX + 4, CY - 4];
  const dinh = [
    [CX - 10, CY - 40],
    [CX - 6, CY - 72],
    [CX, CY - 92],
    [CX, CY - 94],
  ][min(k, 3)];
  const ds = cong(goc, [CX + 26, CY - 30], [CX - 34, dinh[1] + 34], dinh);
  if (k <= 3) duoiHat(m, ds, [7, 8, 8.5, 8.5][k], [0.6, 0.85, 0.95, 1][k], k === 3 ? 1 : 0, VO_HON);
  if (k === 3) {
    // nang sắp vỡ: vết nứt trắng + tia
    for (let i = 0; i < 10; i++) {
      const g = (i / 10) * TAU;
      net(m, [doi(...dinh, g, 11), doi(...dinh, g, 17 + (i % 2) * 5)], (t) => 1.6 * (1 - t) + 0.2, [
        [0, DOC[0], 245],
      ]);
    }
  }
  if (k >= 4) {
    const t = k - 3;
    // các đốt rụng: rơi xuống, nằm trên cát rồi lún
    for (let i = 0; i < 7; i++) {
      const [x0, y0] = ds[floor((i / 7) * 0.92 * 48)];
      const x = x0 + (bam(i, 177) - 0.35) * 13 * t;
      const y = min(CY + 4 + bam(i, 178) * 8, y0 + t * t * 9);
      const s = 8 * (1 - (i / 7) * 0.38);
      const g = i + t * 0.8;
      mang(
        m,
        [0, 1.05, 2.1, 3.15, 4.2, 5.25].map((o) => doi(x, y, g + o, s * (o % 2 > 1 ? 0.78 : 1))),
        (u, v) => {
          const l = (u - x) * cos(g) + (v - y) * sin(g);
          return l > s * 0.4
            ? 0xffe08c
            : v < y - s * 0.2
              ? VO_HON[0]
              : v < y + s * 0.4
                ? VO_HON[1]
                : VO_HON[2];
        },
        VO_HON[3],
        250 * mo * (k === 7 ? 0.7 : 1),
      );
    }
    // nang nổ + mưa độc
    if (k === 4)
      m.to((x, y) => {
        const g = atan2(y - dinh[1], x - dinh[0]);
        const o = ((g / TAU + 1) * 13) % 13;
        const tia = 1 - abs((o % 1) - 0.5) * 2;
        const d = hypot(x - dinh[0], y - dinh[1]) / (13 + tia * (6 + bam(floor(o), 179) * 6));
        return d > 1 ? null : [d < 0.4 ? DOC[0] : d < 0.72 ? DOC[1] : DOC[2], 245];
      });
    if (k <= 6)
      for (let i = 0; i < 26; i++) {
        const g = (i / 26) * TAU + bam(i, 180) * 0.3;
        const r = (10 + t * 13) * (0.55 + bam(i, 181) * 0.6);
        const [x, y] = [dinh[0] + cos(g) * r, dinh[1] + sin(g) * r * 0.62 + t * t * 8.5];
        if (y > 7 && y < CY + 12)
          giot(m, x, y, 1.5 + bam(i, 182) * 1.3, k === 4 ? g : PI / 2, mo, [
            DOC[0],
            DOC[1],
            DOC[3],
          ]);
      }
  }
  // đàn con chạy: con sau vẽ trước
  if (k >= 1) {
    const L = Array.from({ length: 11 }, (_, i) => {
      const g = (i / 11) * TAU + 0.2;
      const tre = bam(i, 183) * 2.4;
      const r = 8 + max(0, k - tre) * 9.2;
      return {
        i,
        g,
        r,
        x: CX + cos(g) * min(r, 60),
        y: CY + 6 + sin(g) * min(r, 60) * 0.36,
        hien: k - tre > 0.6,
      };
    }).sort((a, b) => a.y - b.y);
    for (const { i, g, r, x, y, hien } of L) {
      if (!hien) continue;
      const lan = r > 50; // tới rìa thì lặn: chỉ còn ụ cát
      if (!lan) hatCon(m, x, y, cos(g) >= 0 ? 1 : -1, k + i, mo);
      else
        m.to((u, v) => {
          const d = hypot((u - x) / 6, (v - y) / 2.6);
          return d > 1 ? null : [v < y ? CAT[0] : CAT[2], 240 * mo];
        });
    }
  }
  return m;
}

export const KHOANH_KHAC_THU_3 = {
  "KT-19": muc(
    "Họ Hùng: xuất hiện",
    hungHien,
    "Tuyết dồn thành gò lớn, trong hang tối mở đôi mắt, hai bàn chân vuốt xé gò rồi tuyết nổ tung để lộ trùm. Hiện nay lúc này không có hiệu ứng nào.",
  ),
  "KT-20": muc(
    "Họ Hùng: chuyển pha",
    hungPha,
    "Bảy sao Bắc Đẩu (chòm Đại Hùng) thắp trên đầu, rơi xuống thành trận thất tinh, tinh thể thép mọc lên. Hiện nay chỉ có rung khung hình và thanh máu chớp.",
  ),
  "KT-21": muc(
    "Họ Hùng: gục",
    hungGuc,
    "Tuyết phủ kín xác, dấu chân gấu sáng bước từng bước lên trời rồi hoá thành bảy sao Bắc Đẩu. Hiện nay là 20 hạt tròn đổi màu theo loài.",
  ),
  "KT-22": muc(
    "Họ Hạt: xuất hiện",
    hatHien,
    "Cát lún thành phễu xoáy, hai càng khổng lồ và đuôi độc trồi lên khép lại, đuôi đâm xuống, cát tung để lộ trùm. Hiện nay lúc này không có hiệu ứng nào.",
  ),
  "KT-23": muc(
    "Họ Hạt: chuyển pha",
    hatPha,
    "Sáu đuôi bọ cạp trồi khỏi cát quanh trùm, nang độc sáng lên rồi cùng đâm ra ngoài, độc bắn thành vũng. Hiện nay chỉ có rung khung hình và thanh máu chớp.",
  ),
  "KT-24": muc(
    "Họ Hạt: gục",
    hatGuc,
    "Hồn đuôi sáng dựng đứng lần cuối, nang độc nổ, các đốt đuôi rụng, đàn bọ cạp con chạy tứ tán rồi lặn xuống cát. Hiện nay là 20 hạt tròn đổi màu theo loài.",
  ),
};
