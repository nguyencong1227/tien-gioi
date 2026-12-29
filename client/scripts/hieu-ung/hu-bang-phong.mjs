// HIỆU ỨNG RIÊNG TỪNG CHIÊU, HỆ BĂNG + PHONG (QUYET_DINH_M3 mục 96.2, #2380). Quy ước như `hu-kim.mjs`: mỗi chiêu một hàm vẽ, một bố cục,
// một nhịp, một bảng màu, lấy ý từ tên và mô tả chiêu trong `shared/`; cỡ khung theo TẦM THẬT, `neo` = chỗ người dùng, hướng PHẢI.
// HU-38 (cũng hệ Băng) là mẫu đầu, nằm ở `hu.mjs`.
import { bam, cong, cung, doi, kep, khuc, Man, net, nhieu, Truong } from "./but.mjs";

const { PI, cos, sin, hypot, max, min, floor, abs, sqrt } = Math;
const VANG = 0.618034;
const BANG = { v: 0x1c3c74, t: 0x3c78b8, g: 0x80c0e4, s: 0xc4eefc, l: 0xffffff };

/** Mảnh băng hai mặt: gốc (x, y), hướng `g`, dài `L`, nửa rộng `r`; mặt trên sáng, mặt dưới tối, viền sẫm. */
function manh(m, x, y, g, L, r, a = 255) {
  const [c, s] = [cos(g), sin(g)];
  for (let j = floor(y - L - 2); j <= y + L + 2; j++)
    for (let i = floor(x - L - 2); i <= x + L + 2; i++) {
      const [dx, dy] = [i + 0.5 - x, j + 0.5 - y];
      const t = (dx * c + dy * s) / L;
      const n = -dx * s + dy * c;
      if (t < 0 || t > 1) continue;
      const rr = r * (t < 0.25 ? 0.4 + t * 2.4 : (1 - t) / 0.75);
      if (abs(n) > rr + 0.35) continue;
      const tren = n * (c >= 0 ? 1 : -1) < 0;
      m.phu(
        i,
        j,
        r > 1.8 && abs(n) > rr - 0.6 ? BANG.t : tren ? (t > 0.5 ? BANG.l : BANG.s) : BANG.g,
        a,
      );
    }
}
/** Bông tuyết sáu nhánh. */
function hoaTuyet(m, x, y, r, g, a = 255) {
  for (let i = 0; i < 6; i++) {
    const h = g + (i * PI) / 3;
    for (let q = 0; q <= r; q += 0.7) m.phu(...doi(x, y, h, q), q > r * 0.7 ? BANG.g : BANG.l, a);
    if (r > 4)
      for (const b of [-1, 1])
        for (let q = 0; q < r * 0.38; q += 0.7)
          m.phu(...doi(...doi(x, y, h, r * 0.55), h + b * 0.95, q), BANG.s, a);
  }
}

/** HU-39 Lạc Tuyết Phân Phi: một nhát kiếm vung ra TÁCH thành trăm mũi tuyết toả quạt, chạm đâu đóng một vệt sương ở đó. */
function lacTuyetPhanPhi(k) {
  const m = new Man(212, 300);
  const [ox, oy] = [6, 150];
  // nhát vung: lưỡi trăng mỏng sát người, vỡ mép ngoài
  if (k < 3) {
    const T = new Truong(m.w, m.h).net(
      cung(ox - 6, oy, 40 + k * 7, 40 + k * 7, -0.95, [0.2, 0.95, 0.95][k]),
      (t) => 5.5 * sin(PI * (0.1 + t * 0.86)) ** 0.8,
    );
    if (k) T.nhan((x, y) => (nhieu(x / 4, y / 4, 3) > 0.25 + k * 0.17 ? 1 : 0));
    m.do(
      T,
      [
        [0.6, BANG.l, 255],
        [0.25, BANG.s, 245],
        [0, BANG.g, 200],
      ],
      [1, 1, 0.6][k],
    );
  }
  // trăm mũi: mũi băng nhỏ xen bông tuyết, bay lệch nhịp, tới đích thì đóng sương
  for (let i = 0; i < 100; i++) {
    const g = (((i * VANG) % 1) - 0.5) * 1.62;
    const dich = 66 + sqrt((i + 0.5) / 100) * 130;
    const di = 34 + (k - 0.5) * (42 + bam(i, 4) * 14);
    if (k < 1) break;
    const toi = di >= dich;
    const r = toi ? dich : di;
    const g1 = g + sin(r / 24 + i) * 0.035;
    const [x, y] = doi(ox, oy, g1, r);
    const cu = max(0, (di - dich) / 46);
    const mo = kep(1.15 - cu * 0.3) * (k === 7 ? 0.55 : 1);
    if (!toi) {
      if (i % 4 === 0) hoaTuyet(m, x, y, 3 + bam(i, 6) * 3, k * 0.5 + i);
      else {
        manh(m, ...doi(x, y, g1, -9), g1, 10 + bam(i, 7) * 5, 1.7);
        if (i % 2)
          net(m, [doi(x, y, g1, -26), doi(x, y, g1, -10)], (t) => t * 0.9, [[0, BANG.s, 130]]);
      }
    } else if (mo > 0.05) {
      // sương đóng: chùm gai nhỏ mọc từ chỗ trúng
      const L = min(1, 0.5 + cu) * (3 + bam(i, 8) * 4);
      for (let j = 0; j < 5; j++)
        net(
          m,
          [[x, y], doi(x, y, -PI / 2 + (j - 2) * 0.62, L * (j % 2 ? 0.75 : 1.15))],
          (t) => 1.1 - t * 0.7,
          [
            [0.4, BANG.l, 245],
            [0, BANG.g, 220],
          ],
          mo,
        );
      if (cu < 0.4) m.sao(x, y, 3, BANG.s, BANG.l);
    }
  }
  return m;
}

/** HU-40 Hàn Quang Tiễn: CUNG băng kéo căng, tiễn kết tinh trên dây, bắn thành tia lạnh; đích đông thành khối băng rồi nứt. */
function hanQuangTien(k) {
  const m = new Man(248, 84);
  const [ox, oy] = [6, 44];
  const keo = [5, 13, 0, 0][k] ?? 0;
  const mc = [0.8, 1, 0.9, 0.45, 0, 0, 0, 0][k];
  if (mc) {
    const than = cung(ox + 2, oy, 20 - keo * 0.3, 30 - keo * 0.35, -1.25, 1.25);
    net(
      m,
      than,
      (t) => 1.2 + 2.4 * sin(PI * t),
      [
        [0.6, BANG.l, 255],
        [0.3, BANG.s, 255],
        [0, BANG.t, 255],
      ],
      mc,
    );
    // mấu băng trên thân cung
    for (const q of [0.2, 0.36, 0.64, 0.8]) {
      const p = than[floor(q * 72)];
      manh(m, ...p, (q - 0.5) * 2.6, 6, 1.6, 255 * mc);
    }
    const nac = [ox + 8 - keo, oy];
    net(m, [than[0], nac, than.at(-1)], () => 0.8, [[0, 0xe8fcff, 235]], mc);
    if (k < 2) {
      manh(m, ...nac, 0, 26 + k * 8, 2.6);
      // hàn khí tụ vào mũi tên
      for (let i = 0; i < 14; i++) {
        const g = i * 2.4 + k;
        const [x, y] = doi(nac[0] + 30, oy, g, 8 + ((i * 5 + k * 7) % 16));
        net(m, [[x, y], doi(x, y, g + PI, 4)], (t) => 0.5 + t * 0.7, [
          [0, i % 2 ? BANG.g : BANG.l, 230],
        ]);
      }
    }
  }
  // tia bắn: thân sáng mảnh, vòng xoắn hàn khí quấn quanh
  const mui = [0, 0, 132, 208, 208, 208, 208, 208][k];
  if (k >= 2 && k < 5) {
    const duoi = [0, 0, 22, 70, 150][k];
    const ds = Array.from({ length: 90 }, (_, i) => [ox + duoi + ((mui - duoi) * i) / 89, oy]);
    net(
      m,
      ds,
      (t) => 0.5 + 3.4 * t ** 1.4,
      [
        [0.6, BANG.l, 255],
        [0.2, BANG.s, 240],
        [0, BANG.g, 190],
      ],
      [1, 0.95, 0.5][k - 2],
    );
    for (const h of [0, PI])
      net(
        m,
        ds.map(([x], i) => [x, oy + sin(i * 0.34 + h) * (7 - i * 0.045)]),
        () => 0.8,
        [[0, BANG.g, 215]],
        [0.9, 0.8, 0.4][k - 2],
      );
  }
  if (k === 2) {
    manh(m, ox + mui - 26, oy, 0, 38, 4.4);
    for (const h of [-1, 1]) manh(m, ox + mui - 22, oy, PI + h * 0.5, 13, 2);
  }
  // khối băng ở đích
  if (k >= 3) {
    const cao = [0.45, 0.95, 1, 1, 0.8][k - 3];
    const mo = [1, 1, 1, 0.95, 0.42][k - 3];
    const X = ox + 208;
    const Y = oy + 24;
    if (k === 3)
      for (let i = 0; i < 12; i++) {
        const g = (i / 12) * PI * 2;
        net(m, [doi(X, oy, g, 5), doi(X, oy, g, 12 + bam(i, 2) * 9)], (t) => 2 * (1 - t) + 0.2, [
          [0.4, BANG.l, 255],
          [0, BANG.s, 235],
        ]);
      }
    for (const [dx, g, L, r] of [
      [-9, -0.75, 27, 4.6],
      [9, 0.7, 25, 4.6],
      [-5, -0.34, 42, 5.6],
      [6, 0.3, 38, 5.6],
      [0, 0, 52, 7],
      [-12, -1.05, 15, 3.4],
      [12, 1.05, 14, 3.4],
      [3, 0.12, 25, 5],
    ])
      manh(m, X + dx + (k === 7 ? dx * 0.4 : 0), Y, -PI / 2 + g, L * cao, r, 255 * mo);
    // sương bò trên đất
    net(
      m,
      cung(X, Y + 1, 19 * cao, 5 * cao, 0, PI * 2),
      () => 1.3,
      [
        [0.5, BANG.l, 235],
        [0, BANG.g, 190],
      ],
      mo,
    );
    if (k >= 6)
      for (let i = 0; i < 3; i++) {
        const ds = [[X - 8 + i * 8, Y - 8 - (i % 2) * 9]];
        for (let j = 0; j < 3; j++)
          ds.push([ds.at(-1)[0] + (j % 2 ? 2.5 : -2.5) * (0.6 + bam(i, j)), ds.at(-1)[1] - 5]);
        net(m, ds, () => 0.8, [[0, BANG.v, 245]], mo);
      }
    if (k >= 5)
      for (let i = 0; i < 9; i++)
        hoaTuyet(
          m,
          X - 20 + ((i * VANG) % 1) * 40,
          Y - 6 - ((bam(i, 5) * 44 + k * 6) % 50),
          1.5 + (i % 3),
          i,
          220 * mo,
        );
  }
  return m;
}

/** Cánh băng hoa: gốc (x, y), hướng `g`, dài `L`, nửa rộng `r`, trong mờ, gân sáng, đầu cánh chẻ. */
function canhBang(m, x, y, g, L, r, a = 255, sang = 0) {
  const [c, s] = [cos(g), sin(g)];
  for (let j = floor(y - L - r); j <= y + L + r; j++)
    for (let i = floor(x - L - r); i <= x + L + r; i++) {
      const [dx, dy] = [i + 0.5 - x, j + 0.5 - y];
      const t = (dx * c + dy * s) / L;
      const n = -dx * s + dy * c;
      if (t < 0 || t > 1 - (abs(n) < r * 0.24 ? 0.13 * (1 - abs(n) / (r * 0.24)) : 0)) continue;
      const rr = r * sin(PI * t ** 1.25 * 0.94 + 0.12);
      const e = abs(n) / rr;
      if (e > 1) continue;
      const gan = abs(n) < 0.7 || abs(((abs(n) - t * L * 0.55 + 60) % 6) - 3) < 0.55;
      if (e > 1 - 1.3 / rr) m.phu(i, j, BANG.l, a);
      else if (gan) m.phu(i, j, BANG.s, a * 0.95);
      else m.phu(i, j, n < 0 ? (sang ? BANG.s : BANG.g) : BANG.t, a * (0.62 + e * 0.25));
    }
}

/** HU-41 Băng Hoa Loạn: ĐOÁ BĂNG HOA năm cánh nở tung trên không, vỡ thành năm cánh xoay tít toả quạt, để lại dải lạnh xoáy theo. */
function bangHoaLoan(k) {
  const m = new Man(212, 300);
  const [ox, oy] = [6, 150];
  const X = ox + 48;
  if (k < 4) {
    const no = [0.3, 0.72, 1, 1.08][k];
    for (const [n, L, r, lech] of [
      [5, 42, 14, 0],
      [5, 27, 9, PI / 5],
    ])
      for (let i = 0; i < n; i++) {
        const g = -PI / 2 + lech + (i / n) * PI * 2 + k * 0.12;
        canhBang(
          m,
          ...doi(X, oy, g, k === 3 ? 7 : 2),
          g,
          L * no,
          r * (0.45 + no * 0.55),
          255,
          lech,
        );
      }
    m.do(new Truong(m.w, m.h).cham(X, oy, 5 * no + 1, 1), [
      [0.5, BANG.l, 255],
      [0, 0xfff0b8, 255],
    ]);
    for (let i = 0; i < 10; i++)
      m.sao(...doi(X, oy, i * 0.628 + k, 6 * no + 2), 1, BANG.l, 0xfff4c8);
    if (k >= 2)
      for (let i = 0; i < 15; i++) {
        const g = (i / 15) * PI * 2;
        net(
          m,
          [doi(X, oy, g, 47), doi(X, oy, g, 53 + bam(i, 3) * 9)].map(([x, y]) => [max(1, x), y]),
          (t) => 1.6 * (1 - t) + 0.2,
          [[0, BANG.l, 235]],
        );
      }
  } else {
    // năm cánh bay toả, xoay; dải xoáy theo sau từng cánh
    const q = [0.3, 0.62, 0.92, 1, 1][k - 4];
    const mo = [1, 1, 1, 0.75, 0.34][k - 4];
    for (let i = 0; i < 5; i++) {
      const g = (i - 2) * 0.36;
      const duong = Array.from({ length: 70 }, (_, j) => {
        const t = j / 69;
        const r = 48 + t * 128;
        const w = sin(t * 11 + i * 1.7) * (5 + t * 12);
        const [x, y] = doi(ox, oy, g, r);
        return [x - sin(g) * w, y + cos(g) * w];
      });
      net(
        m,
        khuc(duong, max(0, q - 0.55), q - 0.17),
        (t) => 0.3 + 2 * sin(PI * t),
        [
          [0.6, BANG.l, 235],
          [0.2, BANG.s, 210],
          [0, BANG.g, 150],
        ],
        mo,
      );
      const [x, y] = duong[floor(q * 69)];
      const gg = g + k * 1.25 + i;
      if (k < 7) {
        // vệt xoay quanh cánh
        for (const b of [0, PI])
          net(m, cung(x, y, 23, 23, gg + b - 1.5, gg + b - 0.35), (t) => 0.3 + 1.7 * t, [
            [0.5, BANG.l, 235],
            [0, BANG.s, 190],
          ]);
        // cánh mờ của nhịp trước rồi cánh chính: đọc ra đang xoay
        canhBang(m, ...doi(x, y, gg - 0.5, -17), gg - 0.5, 34, 10, 90);
        canhBang(m, ...doi(x, y, gg, -19), gg, 38, 12, 255, 1);
      } else
        for (let j = 0; j < 5; j++) {
          // lớp lớp phủ nhau trên đất
          const h = gg + (j * PI * 2) / 5;
          canhBang(m, ...doi(x, y, h, 1), h, 19, 7, 235 * mo, j % 2);
        }
    }
    for (let i = 0; i < 40; i++) {
      const g = (((i * VANG) % 1) - 0.5) * 1.7;
      const r = 50 + bam(i, 11) * 130 * q;
      const [x, y] = doi(ox, oy, g, r);
      if (i % 5) m.phu(x, y, i % 2 ? BANG.l : BANG.s, 235 * mo);
      else hoaTuyet(m, x, y, 2.6, i + k * 0.4, 235 * mo);
    }
  }
  return m;
}

/** HU-42 Hàn Băng Nhất Chưởng: vảy cá lấp lánh tuôn theo tay, đánh trúng thì SƯƠNG mọc hình dương xỉ quanh dấu bàn tay để trống. */
function hanBangNhatChuong(k) {
  const m = new Man(112, 148);
  const [ox, oy] = [4, 74];
  const cx = 60;
  // vảy cá óng nhiều sắc
  const V = [0xb8f4e8, 0x8cd8f0, 0xd0c8f8, 0xf4f8ff];
  const vay = (x, y, r, c, a) => {
    for (let j = -r; j <= r; j++)
      for (let i = -r; i <= r; i++) {
        const d = hypot(i, j * 1.1);
        if (d > r || (j < 0 && abs(i) > r + j * 0.8)) continue;
        m.phu(x + i, y + j, d > r - 1 ? BANG.t : j < -r * 0.2 ? BANG.l : c, a);
      }
  };
  if (k < 6)
    for (let i = 0; i < 34; i++) {
      const t = (i * VANG) % 1;
      const r = 8 + t * 24 + k * [13, 13, 11, 9, 8, 7][k] * (0.6 + bam(i, 2) * 0.6);
      const g = (bam(i, 3) - 0.5) * (0.7 + k * 0.2);
      if (r > 88 || (k > 2 && i % 2)) continue;
      const [x, y] = doi(ox, oy + sin(t * 9 + k) * 4, g, r);
      vay(x, y + max(0, k - 2) * 3, 3 + bam(i, 4) * 1.6, V[(i + k) % 4], k < 4 ? 245 : 170);
    }
  if (k < 2) return m;
  const no = [0.35, 0.75, 1, 1, 1, 0.96][k - 2];
  const mo = [1, 1, 1, 1, 0.85, 0.36][k - 2];
  const tay = new Truong(m.w, m.h);
  tay.net(
    [
      [cx, oy + 12],
      [cx, oy + 4],
    ],
    () => 10,
  );
  for (const [a, b, c, d, r] of [
    [-6, 0, -12, -15, 2.7],
    [-2, -3, -4, -21, 2.9],
    [3, -3, 4.5, -20, 2.9],
    [7, 0, 12, -13, 2.6],
    [-7, 9, -17, 2, 3],
  ])
    tay.net(
      [
        [cx + a, oy + b],
        [cx + c, oy + d],
      ],
      (t) => r - t * 0.4,
    );
  // sương: chín nhành dương xỉ mọc ra từ mép bàn tay, lá con hai bên
  const S = new Truong(m.w, m.h);
  for (let i = 0; i < 9; i++) {
    const g = (i / 9) * PI * 2 + 0.1;
    const L = (31 + bam(i, 6) * 8) * no;
    const goc = [cx + cos(g) * 14, oy - 2 + sin(g) * 19];
    const h = i % 2 ? 1 : -1;
    const ds = cong(goc, doi(...goc, g, L * 0.55), doi(...goc, g + h * 0.28, L), undefined, 24);
    S.net(ds, (t) => 1.5 - t * 0.9);
    for (let j = 3; j < 23; j += 3)
      for (const b of [-1, 1]) {
        const l = (9 - j * 0.3) * no;
        S.net(
          [ds[j], doi(...ds[j], g + b * 0.95, l)],
          (t) => 1.15 - t * 0.7,
          () => 0.7,
        );
      }
  }
  if (k >= 6) S.nhan((x, y) => (nhieu(x / 5, y / 5, 8) > (k - 5) * 0.26 ? 1 : 0));
  // quầng sương mỏng ôm bàn tay
  m.to((x, y) => {
    const f = tay.f[floor(y) * m.w + floor(x)];
    const d = hypot((x - cx) / 16, (y - oy + 2) / 22);
    if (f > 0) return f < 0.34 ? [BANG.l, 250 * mo] : [BANG.v, 215 * mo];
    if (d > no * (0.92 + nhieu(x / 5, y / 5, 7) * 0.3)) return null;
    return nhieu(x / 2.5, y / 2.5, 9) > 0.4 ? [d > 0.7 ? BANG.g : BANG.s, 205 * mo] : null;
  });
  m.do(
    S,
    [
      [0.5, BANG.l, 250],
      [0.2, BANG.s, 240],
      [0, BANG.g, 200],
    ],
    mo,
  );
  if (k === 2)
    for (let i = 0; i < 16; i++) {
      const g = (i / 16) * PI * 2;
      net(
        m,
        [doi(cx, oy, g, 31), doi(cx, oy, g, 38 + bam(i, 9) * 11)],
        (t) => 2.2 * (1 - t) + 0.2,
        [
          [0.4, BANG.l, 255],
          [0, BANG.g, 230],
        ],
      );
    }
  if (k >= 5)
    for (let i = 0; i < 12; i++)
      manh(
        m,
        cx - 34 + ((i * VANG) % 1) * 68,
        oy - 26 + bam(i, 12) * 54 + (k - 5) * 9,
        i,
        6,
        1.5,
        230 * mo,
      );
  return m;
}

const GIO = { l: 0xffffff, s: 0xdcfcec, g: 0x9ce4c8, t: 0x4ca894, v: 0x1c5c5c };
/** Chiếc lá gió cuốn: `lat` 0..1 độ lật (mảnh lại). */
function laBay(m, x, y, g, L, lat, M, a = 255) {
  net(
    m,
    cong(doi(x, y, g, -L), doi(x, y, g + PI / 2, L * 0.35), doi(x, y, g, L)),
    (t) => (0.5 + L * 0.42 * lat) * sin(PI * t ** 0.8) + 0.35,
    [
      [0.55, M[0], 255],
      [0, M[1], 255],
    ],
    a / 255,
  );
}

/** HU-43 Phiêu Phong Bộ: lướt sang phải để lại DẢI LỤA xiếc đỏ vàng uốn lượn và lá khô bị gió cuốn, vệt gió mảnh kéo dài. */
function phieuPhongBo(k) {
  const m = new Man(152, 88);
  const [ox, oy] = [20, 70];
  const dau = [0.22, 0.6, 1, 1, 1, 1, 1, 1][k];
  const duoi = [0, 0, 0.06, 0.24, 0.45, 0.66, 0.84, 0.94][k];
  const mo = [1, 1, 1, 1, 0.95, 0.85, 0.7, 0.45][k];
  const duong = (lech, bien, pha) =>
    Array.from({ length: 110 }, (_, i) => {
      const t = i / 109;
      return [
        ox + t * 118,
        oy + lech + sin(t * 9.5 + pha + k * 0.35) * bien * (0.5 + 0.5 * sin(PI * t)) - t * 4,
      ];
    });
  // vệt gió mảnh sau lưng
  for (let i = 0; i < 9; i++) {
    const ds = duong(-6 - i * 6, 1.6, i);
    net(
      m,
      khuc(ds, duoi + bam(i, 2) * 0.2, dau - bam(i, 3) * 0.25),
      (t) => 0.3 + 1 * sin(PI * t),
      [[0, i % 3 ? GIO.s : GIO.g, 200]],
      mo,
    );
  }
  // hai dải lụa bắt chéo: mặt sáng / mặt khuất đổi theo nhịp uốn
  for (const [lech, pha, s, t0] of [
    [-20, 0, 0xf05040, 0x9c1c2c],
    [-34, 2.4, 0xffcc48, 0xb87418],
  ]) {
    const ds = khuc(duong(lech, 11, pha), duoi, dau);
    for (let i = 1; i < ds.length; i++) {
      const [x, y] = ds[i];
      const doc = ds[i][1] - ds[i - 1][1];
      const r = 3.6 * min(1, i / 14, (ds.length - i) / 5 + 0.35);
      for (let q = -r; q <= r; q += 0.5)
        for (const b of [0, 0.55])
          m.phu(x + b, y + q, abs(q) > r - 0.9 ? t0 : doc > 0.12 ? t0 : s, 250 * mo);
    }
  }
  // lá khô: cuộn quanh đường lướt, rơi dần
  for (let i = 0; i < 17; i++) {
    const t = (i * VANG) % 1;
    if (t > dau + 0.05) continue;
    const cham = max(0, k - 2 - t * 3);
    const g = i * 1.3 + k * 0.9;
    laBay(
      m,
      ox + t * 112 + sin(k + i) * 4 - 4,
      min(oy + 12, oy - 50 + bam(i, 8) * 48 + sin(k * 0.9 + i) * 4 + cham * 4.5),
      g,
      4.6,
      abs(cos(k * 0.8 + i)),
      [
        [0xf0a040, 0x9c4c1c],
        [0xe8d058, 0x94781c],
        [0xa8cc50, 0x4c7c28],
      ][i % 3],
      255 * mo,
    );
  }
  // bụi chân lúc bật
  if (k < 3)
    for (let i = 0; i < 9; i++) {
      const [x, y] = [ox + 6 - i * (1.6 + k * 0.7), oy + 9 - bam(i, 7) * (4 + k * 4)];
      m.do(new Truong(m.w, m.h).cham(x, y - k, 3.4 - k * 0.7, 1), [[0.2, 0xe8dcc0, 200 - k * 40]]);
    }
  return m;
}

/** HU-44 Mê Tung Bộ: vết chân sáng đi theo hình HOA MAI năm cánh, mỗi cánh để lại một BÓNG NGƯỜI, bóng chồng lên bóng rồi tan. */
function meTungBo(k) {
  const m = new Man(128, 132);
  const [ox, oy] = [64, 98];
  const [RX, RY] = [38, 18];
  const mo = [1, 1, 1, 1, 1, 1, 0.75, 0.38][k];
  // năm điểm theo thứ tự bước chéo (nhảy cách một cánh)
  const diem = [0, 2, 4, 1, 3].map((i) => {
    const g = -PI / 2 + (i / 5) * PI * 2;
    return [ox + cos(g) * RX, oy + sin(g) * RY];
  });
  // hoa mai trên đất: năm cánh tròn viền hồng, nhuỵ vàng
  const hien = min(5, k + 1);
  diem.forEach(([x, y], i) => {
    if (i >= hien) return;
    m.to((a, b) => {
      const d = hypot((a - x) / 19, (b - y) / 9.5);
      if (d > 1) return null;
      return d > 0.88 ? [0xffd0e0, 235 * mo] : [d > 0.55 ? 0xff7cac : 0xffc0d4, 118 * mo];
    });
  });
  for (let i = 0; i < 14; i++) {
    const g = (i / 14) * PI * 2;
    net(
      m,
      [
        [ox, oy],
        [ox + cos(g) * 9, oy + sin(g) * 4.5],
      ],
      () => 0.7,
      [[0, 0xffe888, 230]],
      mo,
    );
  }
  // đường bước chéo nối các điểm
  const di = [];
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 20; j++)
      di.push([
        diem[i][0] + ((diem[i + 1][0] - diem[i][0]) * j) / 20,
        diem[i][1] + ((diem[i + 1][1] - diem[i][1]) * j) / 20,
      ]);
  net(
    m,
    khuc(di, max(0, (k - 4) * 0.25), min(1, k * 0.25)),
    () => 1.1,
    [
      [0.4, 0xffffff, 240],
      [0, 0xf090b0, 200],
    ],
    mo,
  );
  // bóng người: áo dài, tay áo, búi tóc; bóng mới đậm, bóng cũ nhạt; vẽ từ sau ra trước
  const bong = diem.map((p, i) => ({ p, i, tuoi: k - i })).filter((b) => b.tuoi >= 0 && b.tuoi < 5);
  bong.sort((a, b) => a.p[1] - b.p[1]);
  for (const { p, i, tuoi } of bong) {
    const [x, y] = p;
    const a = [0.95, 0.72, 0.5, 0.32, 0.16][tuoi];
    const h = i % 2 ? -1 : 1;
    const nga = h * (tuoi ? 5 : 8);
    const T = new Truong(m.w, m.h);
    T.net(
      [
        [x + nga, y - 34],
        [x + nga * 0.5, y - 18],
        [x, y - 2],
      ],
      (t) => 5.4 + t * 4.2,
    );
    T.cham(x + nga * 1.25, y - 43, 6, 1).cham(x + nga * 1.2, y - 50, 2.8, 1);
    T.net(
      cong([x + nga, y - 34], [x + nga - h * 10, y - 33], [x - h * 15, y - 22]),
      (t) => 2.8 + t * 1.6,
    );
    T.net(
      cong([x + nga, y - 34], [x + nga + h * 9, y - 36], [x + nga + h * 16, y - 40]),
      (t) => 2.8 + t * 1.2,
    );
    T.net(
      cong([x - h * 3, y - 6], [x - h * 11, y - 3], [x - h * 17, y - 7]),
      (t) => 4 * (1 - t) + 0.5,
    );
    m.do(
      T,
      [
        [0.55, tuoi ? 0x7c70a8 : 0x4c4478, 235],
        [0.22, tuoi ? 0x9c90c8 : 0x6c60a0, 230],
        [0, 0xe8dcff, 220],
      ],
      a * mo,
    );
  }
  // cánh mai bay
  for (let i = 0; i < 14; i++) {
    const g = i * 2.4 + k * 0.45;
    const r = 0.35 + ((i * VANG) % 1) * 0.85;
    laBay(
      m,
      ox + cos(g) * 50 * r,
      oy - 14 - bam(i, 9) * 46 + sin(g) * 14 + k * 2,
      g,
      2.6,
      0.9,
      [0xffe4ec, 0xf088a8],
      245 * mo,
    );
  }
  return m;
}

/** HU-45 Vân Hành Bộ: đôi ĐÁM TƯỜNG VÂN cuộn đầu dưới chân nâng người lên, khí gió lượn quanh ống chân, đuôi mây trôi về sau. */
function vanHanhBo(k) {
  const m = new Man(124, 100);
  const [ox, oy] = [66, 74];
  const no = [0.4, 0.8, 1, 1.03, 1, 0.97, 0.85, 0.66][k];
  const mo = [0.8, 1, 1, 1, 1, 0.95, 0.75, 0.4][k];
  const nhun = sin(k * 1.25) * 1.6;
  // khí gió quanh ống chân (vẽ nửa sau trước)
  const vong = (truoc) => {
    for (let i = 0; i < 2; i++) {
      const y = oy - 13 - i * 9 - k * 0.5;
      const r = (27 - i * 5) * no;
      const g0 = k * 0.9 + i * 1.7;
      const ds = cung(ox, y, r, r * 0.3, g0, g0 + 4.2).filter(([, b]) => b > y === truoc);
      for (let j = 1; j < ds.length; j++)
        if (hypot(ds[j][0] - ds[j - 1][0], ds[j][1] - ds[j - 1][1]) < 4)
          net(
            m,
            [ds[j - 1], ds[j]],
            () => (truoc ? 1.3 : 0.8),
            [
              [0.3, truoc ? GIO.l : GIO.s, truoc ? 235 : 150],
              [0, GIO.g, truoc ? 210 : 120],
            ],
            mo,
          );
    }
  };
  vong(false);
  // mây: nhiều múi tròn viền, mỗi múi có nét xoắn ốc kiểu vân cổ; đuôi vuốt về trái
  // đôi mây: đám sau (trái) thấp, đám trước (phải) cao hơn, nhịp nhún ngược nhau như hai bước chân
  const mui = [
    [-47, 9, 5.5],
    [-37, 6, 8],
    [-25, 4, 10],
    [-13, 9, 6.5],
    [12, -2, 6],
    [23, -7, 9.5],
    [36, -4, 8.5],
    [46, 0, 5.5],
  ].map(([x, y, r], i) => [x, y + (i < 4 ? -nhun : nhun) * 1.6, r]);
  const T = new Truong(m.w, m.h);
  mui.forEach(([x, y, r], i) => T.cham(ox + x * no, oy + y + sin(k * 0.9 + i) * 0.8, r * no, 1));
  for (const [x, y, d] of [
    [-42, mui[0][1] + 3, 14],
    [15, mui[7][1] + 1, 11],
  ])
    T.net(
      cong(
        [ox + (x + 26) * no, oy + y],
        [ox + x * no, oy + y + 2],
        [ox + (x - d) * no, oy + y - 4],
      ),
      (t) => 3.6 * (1 - t) + 0.5,
    );
  m.do(
    T,
    [
      [0.62, 0xffffff, 245],
      [0.3, 0xe0f4fc, 240],
      [0.12, 0xa8d4ec, 240],
      [0, 0x4c84b4, 240],
    ],
    mo,
  );
  mui.forEach(([x, y, r], i) => {
    const h = x < 0 ? 1 : -1;
    const [cx, cy] = [ox + x * no, oy + y + sin(k * 0.9 + i) * 0.8];
    const ds = Array.from({ length: 40 }, (_, j) => {
      const t = j / 39;
      return doi(cx, cy, h * (t * 7.4 + k * 0.35) + i, r * no * (0.72 - t * 0.58));
    });
    net(m, ds, (t) => 1.05 - t * 0.35, [[0, i % 2 ? 0x5c98c8 : 0x4cb0b0, 235]], mo);
  });
  vong(true);
  // vụn mây tách ra phía sau
  for (let i = 0; i < 6; i++) {
    const t = (k * 0.16 + i * 0.19) % 1;
    if (k < 1) break;
    const [x, y] = [ox - 40 - t * 20, oy - 4 + (i % 3) * 5 - t * 7];
    m.do(
      new Truong(m.w, m.h).cham(max(4, x), y, 3.6 * (1 - t) + 0.8, 1),
      [
        [0.4, 0xffffff, 235],
        [0, 0xa8d4ec, 210],
      ],
      mo * (1 - t * 0.5),
    );
  }
  return m;
}

/** HU-46 Hồi Phong Liên Chưởng: LỐC XOÁY nằm ngang mở miệng về trước, trong lốc ba chưởng nối đuôi nhau xoắn ra, chưởng trước chưa tan chưởng sau đã tới. */
function hoiPhongLienChuong(k) {
  const m = new Man(108, 152);
  const [ox, oy] = [4, 76];
  const dau = [0.3, 0.62, 0.95, 1, 1, 1, 1, 1][k];
  const duoi = [0, 0, 0, 0, 0, 0.2, 0.48, 0.74][k];
  const mo = [1, 1, 1, 1, 1, 0.95, 0.75, 0.42][k];
  const R = (t) => 5 + t ** 1.15 * 52;
  // thân lốc: dải xoắn quanh trục ngang; nửa sau nhạt, nửa trước sáng
  const xoan = (truoc) => {
    for (let b = 0; b < 2; b++) {
      const n = 260;
      let doan = [];
      const ve = () => {
        if (doan.length > 2)
          net(
            m,
            doan,
            (q) => (truoc ? 2.5 : 1.4) * (0.35 + 0.65 * sin(PI * q)),
            [
              [0.62, truoc ? GIO.l : GIO.s, truoc ? 245 : 130],
              [0.25, truoc ? GIO.s : GIO.g, truoc ? 235 : 120],
              [0, truoc ? GIO.t : GIO.g, truoc ? 190 : 90],
            ],
            mo,
          );
        doan = [];
      };
      for (let i = 0; i <= n; i++) {
        const t = duoi + ((dau - duoi) * i) / n;
        const g = t * 13 - k * 1.5 + b * PI;
        if (cos(g) > 0 !== truoc) {
          ve();
          continue;
        }
        doan.push([ox + 4 + t * 84 + cos(g) * R(t) * 0.2, oy + sin(g) * R(t)]);
      }
      ve();
    }
  };
  xoan(false);
  xoan(true);
  // ba chưởng: bàn tay gió hướng phải, mỗi chưởng cách nhau một khung rưỡi, lượn theo xoắn
  for (let i = 0; i < 3; i++) {
    const t = (k + 0.6 - i * 1.4) * 0.27;
    if (t < 0.08 || t > 1.12) continue;
    const g = t * 6 + i * 2.2;
    const x = ox + 10 + t * 66;
    const y = oy + sin(g) * R(t) * 0.52;
    const c = 0.55 + t * 0.5;
    const am = kep(1.5 - t * 1.05) * mo;
    const T = new Truong(m.w, m.h);
    T.net(
      [
        [x - 7 * c, y],
        [x + 2 * c, y],
      ],
      () => 7.6 * c,
    );
    for (const [j, a] of [-0.42, -0.14, 0.14, 0.42].entries())
      T.net(
        [
          [x + 2 * c, y + (j - 1.5) * 3.6 * c],
          doi(x + 2 * c, y + (j - 1.5) * 3.6 * c, a, (j === 0 || j === 3 ? 13 : 16.5) * c),
        ],
        (q) => (2.3 - q * 0.5) * c,
      );
    T.net(
      [
        [x - 5 * c, y + 5 * c],
        [x + 3 * c, y + 15 * c],
      ],
      (q) => (2.6 - q * 0.6) * c,
    );
    m.do(
      T,
      [
        [0.6, 0xf4fff8, 252],
        [0.24, 0x8ce8c8, 252],
        [0, GIO.v, 250],
      ],
      am,
    );
    // vệt đuôi
    net(
      m,
      [
        [x - 26 * c, y - 4],
        [x - 9 * c, y],
      ],
      (q) => 4 * c * q + 0.3,
      [[0.3, GIO.s, 170]],
      am,
    );
  }

  for (let i = 0; i < 10; i++) {
    const t = ((i * VANG + k * 0.13) % 1) * dau;
    if (t < duoi) continue;
    const g = t * 13 - k * 1.5 + i;
    laBay(
      m,
      ox + 4 + t * 84,
      oy + sin(g) * R(t) * 1.02,
      g,
      3,
      abs(cos(g)),
      [0xc8f078, 0x5c9c3c],
      245 * mo,
    );
  }
  return m;
}

/** Bóng thú chạy sang phải (gốc chân ở (0, 0)), vẽ vào trường `T`; `c` cỡ, `h` hướng, `p` pha chạy. */
function bongThu(T, loai, x, y, c, h, p) {
  const P = (a, b) => [x + a * c * h, y + b * c];
  const s = sin(p) * 4;
  const chan = (a, b, len) => {
    T.net([P(a, -8), P(a + b * 0.6, -4), P(a + b, 0)], (t) => (1.9 - t * 0.8) * c * len);
  };
  if (loai === "ung") {
    T.net([P(-9, -14), P(9, -15)], (t) => (1.4 + 3 * sin(PI * t)) * c);
    T.net([P(9, -15), P(15, -13)], (t) => (2.6 - t * 2) * c);
    for (const b of [-1, 0.45])
      T.net(
        cong(P(2, -15), P(-2, -15 + b * (16 + s)), P(-15, -15 + b * (19 + s))),
        (t) => (4.2 * (1 - t) + 0.6) * c,
      );
    T.net([P(-9, -14), P(-18, -12)], (t) => (1.6 + t * 1.4) * c);
    return;
  }
  const cao = loai === "huou" ? 4 : 0;
  T.net([P(-11, -11 - cao), P(9, -12 - cao)], (t) => (loai === "ho" ? 5.6 : 4.2 + t * 0.6) * c);
  chan(8, 7 + s, 1);
  chan(6, 2 - s, 0.9);
  chan(-10, -6 - s, 1);
  chan(-8, -1 + s, 0.9);
  if (loai === "huou") {
    T.net([P(9, -15), P(14, -25)], (t) => (3 - t) * c);
    T.net([P(14, -26), P(21, -24)], (t) => (2.5 - t * 1.2) * c);
    for (const [a, b] of [
      [9, -38],
      [17, -39],
    ]) {
      T.net(cong(P(13, -28), P(a, -31), P(a, b)), () => 0.9 * c);
      T.net([P(a, -34), P(a + 4, -37)], () => 0.8 * c);
    }
    T.net([P(-11, -16), P(-15, -18)], () => 1.4 * c);
  } else {
    T.net([P(9, -13), P(15, -17)], () => (loai === "ho" ? 4.4 : 3.6) * c);
    T.net([P(15, -17), P(23, -15)], (t) => ((loai === "ho" ? 4.4 : 3.3) - t * 2) * c);
    T.net([P(14, -19), P(12, -25)], (t) => (1.7 - t) * c);
    T.net(
      loai === "ho"
        ? cong(P(-11, -13), P(-20, -10), P(-23, -20))
        : cong(P(-11, -12), P(-17, -12), P(-24, -7)),
      (t) => (loai === "ho" ? 1.5 : 2.8 - t * 2) * c,
    );
  }
}

/** HU-47 Bách Thú Khiếu Phong: ĐẦU SÓI gió ngửa lên hú sau lưng, rồi bầy thú bằng gió (sói, hươu, hổ, ưng) chạy vòng quanh, rải đốm lành thương. */
function bachThuKhieuPhong(k) {
  const m = new Man(176, 156);
  const [ox, oy] = [88, 108];
  const md = [0.55, 1, 1, 0.65, 0.25, 0, 0, 0, 0][k];
  if (md) {
    // đầu sói ngửa: cổ bờm, mõm chĩa lên phải, hai tai cụp sau
    const T = new Truong(m.w, m.h);
    T.net(cong([ox - 14, oy + 2], [ox - 16, oy - 30], [ox - 4, oy - 50]), (t) => 24 - t * 11);
    T.net(
      [
        [ox - 3, oy - 53],
        [ox + 10, oy - 74],
      ],
      (t) => 12.5 - t * 6.8,
    );
    T.net(
      [
        [ox + 4, oy - 50],
        [ox + 19, oy - 64],
      ],
      (t) => 7 - t * 3.8,
    );
    for (const [a, b, c, d] of [
      [-11, -59, -23, -78],
      [-15, -53, -31, -67],
    ])
      T.net(
        [
          [ox + a, oy + b],
          [ox + c, oy + d],
        ],
        (t) => 6 * (1 - t) + 0.3,
      );
    // bờm xù sau gáy
    for (let i = 0; i < 8; i++)
      T.net(
        [
          [ox - 24 - i, oy - 46 + i * 6],
          [ox - 38 - i * 1.4, oy - 43 + i * 7.5],
        ],
        (t) => 6 * (1 - t) + 0.3,
      );
    // thân tan thành gió ở phần dưới
    T.nhan((x, y) => (nhieu(x / 11 + k * 0.6, y / 3, 13) > kep((y - oy + 34) / 40) ? 1 : 0));
    m.do(
      T,
      [
        [0.6, GIO.s, 225],
        [0.3, GIO.g, 220],
        [0.1, GIO.t, 220],
        [0, GIO.v, 230],
      ],
      md,
    );
    net(
      m,
      [
        [ox + 8, oy - 57],
        [ox + 17, oy - 70],
      ],
      () => 1.6,
      [[0, 0x1c4448, 240]],
      md,
    );
    net(
      m,
      [
        [ox - 5, oy - 60],
        [ox + 1, oy - 65],
      ],
      (t) => 1.6 * sin(PI * t) + 0.4,
      [[0, 0x14383c, 250]],
      md,
    );
    // tiếng hú: cung sóng toả lên
    for (let i = 0; i < 3; i++) {
      const r = 10 + i * 9 + (k % 3) * 4;
      net(
        m,
        cung(ox + 18, oy - 74, r, r, -PI / 3 - 0.75, -PI / 3 + 0.75).map(([x, y]) => [
          x,
          max(2, y),
        ]),
        (t) => 1.6 * sin(PI * t) + 0.2,
        [
          [0.4, GIO.l, 240],
          [0, GIO.g, 210],
        ],
        md * (1 - i * 0.2),
      );
    }
  }
  // vòng gió trên đất
  const mv = [0.2, 0.6, 1, 1, 1, 1, 0.9, 0.7, 0.35][k];
  for (let i = 0; i < 4; i++) {
    const r = 56 + i * 7;
    net(
      m,
      cung(ox, oy, r, r * 0.42, i * 1.6 + k * 0.7, i * 1.6 + k * 0.7 + 2.6),
      (t) => 0.3 + 1.7 * t,
      [
        [0.5, GIO.l, 225],
        [0, GIO.g, 185],
      ],
      mv,
    );
  }
  // bầy thú: bốn loài, cách đều, chạy cùng chiều; con phía sau nhỏ và nhạt
  const mt = [0, 0, 0.6, 1, 1, 1, 0.9, 0.65, 0.32][k];
  if (mt) {
    const bay = ["soi", "huou", "ho", "ung"].map((loai, i) => ({
      loai,
      i,
      g: i * (PI / 2) + k * 0.42 + 0.3,
    }));
    bay.sort((a, b) => sin(a.g) - sin(b.g));
    for (const { loai, i, g } of bay) {
      const xa = sin(g);
      const [x, y] = [ox + cos(g) * 58, oy + xa * 25 + 3];
      const c = 0.92 + xa * 0.16;
      const h = xa > 0 ? -1 : 1; // cùng chiều kim đồng hồ
      // đuôi gió kéo theo đường chạy
      const T0 = new Truong(m.w, m.h).net(
        Array.from({ length: 26 }, (_, j) => {
          const q = g - 0.75 + (j / 25) * 0.6;
          return [ox + cos(q) * 58, oy + sin(q) * 25 - 7];
        }),
        (t) => 5.5 * t + 0.4,
      );
      T0.nhan((a, b) => (nhieu(a / 9, b / 2.2, k + i) > 0.42 ? 1 : 0));
      m.do(T0, [[0.15, GIO.g, 170]], mt);
      const T = new Truong(m.w, m.h);
      bongThu(T, loai, x, y, c, h, k * 1.5 + i);
      m.do(
        T,
        [
          [0.5, xa > -0.2 ? GIO.l : GIO.s, 245],
          [0.2, GIO.g, 240],
          [0, GIO.v, 240],
        ],
        mt * (0.85 + xa * 0.15),
      );
      if (loai === "ho")
        for (let j = 0; j < 4; j++)
          net(
            m,
            [
              [x + (-8 + j * 5) * c * h, y - 16 * c],
              [x + (-7 + j * 5) * c * h, y - 9 * c],
            ],
            () => 0.8,
            [[0, GIO.v, 235]],
            mt,
          );
    }
  }
  // đốm lành thương: dấu cộng lục bay lên
  if (k >= 3)
    for (let i = 0; i < 16; i++) {
      const g = i * 2.4;
      const x = ox + cos(g) * (14 + ((i * VANG) % 1) * 52);
      const y = oy + sin(g) * 18 - ((bam(i, 5) * 40 + k * 7) % 56);
      m.sao(x, y, 1 + (i % 3 === 0 ? 1 : 0), 0x7cf08c, 0xf0fff0, k === 8 ? 150 : 245);
    }
  return m;
}

export const HU_BANG_PHONG = {
  "HU-39": {
    w: 212,
    h: 300,
    so_khung: 8,
    neo: [6, 150],
    ve: lacTuyetPhanPhi,
    chu_thich:
      "Lạc Tuyết Phân Phi (Băng, fan): VẼ RIÊNG: một nhát kiếm tách thành trăm mũi băng và bông tuyết toả quạt, chạm đâu đóng sương ở đó",
  },
  "HU-40": {
    w: 248,
    h: 84,
    so_khung: 8,
    neo: [6, 44],
    ve: hanQuangTien,
    chu_thich:
      "Hàn Quang Tiễn (Băng, line): VẼ RIÊNG: cung băng kéo căng, tiễn kết tinh trên dây, bắn thành tia lạnh, đích đông thành khối băng rồi nứt",
  },
  "HU-41": {
    w: 212,
    h: 300,
    so_khung: 9,
    neo: [6, 150],
    ve: bangHoaLoan,
    chu_thich:
      "Băng Hoa Loạn (Băng, fan): VẼ RIÊNG: đoá băng hoa nở trên không, vỡ thành năm cánh xoay tít toả quạt, phủ lớp lớp lên nhau",
  },
  "HU-42": {
    w: 112,
    h: 148,
    so_khung: 8,
    neo: [4, 74],
    ve: hanBangNhatChuong,
    chu_thich:
      "Hàn Băng Nhất Chưởng (Băng, cone): VẼ RIÊNG: vảy cá óng tuôn theo tay, trúng thì sương dương xỉ mọc quanh dấu bàn tay rồi rã",
  },
  "HU-43": {
    w: 152,
    h: 88,
    so_khung: 8,
    neo: [20, 46], // trục đánh ở giữa thân, dải lụa cuốn đều hai bên (mục 128); lúc vẽ chân ở hàng 70
    ve: phieuPhongBo,
    chu_thich:
      "Phiêu Phong Bộ (Phong, dash): VẼ RIÊNG: hai dải lụa xiếc đỏ vàng uốn theo bước lướt, lá khô bị gió cuốn, vệt gió mảnh",
  },
  "HU-44": {
    w: 128,
    h: 132,
    so_khung: 8,
    neo: [64, 98],
    ve: meTungBo,
    chu_thich:
      "Mê Tung Bộ (Phong, self): VẼ RIÊNG: bước chéo theo hoa mai năm cánh, mỗi cánh để lại một bóng người, bóng chồng lên bóng rồi tan",
  },
  "HU-45": {
    w: 124,
    h: 100,
    so_khung: 8,
    neo: [66, 74],
    ve: vanHanhBo,
    chu_thich:
      "Vân Hành Bộ (Phong, self): VẼ RIÊNG: đôi đám tường vân cuộn dưới hai chân, khí gió lượn quanh ống chân, đuôi mây trôi về sau",
  },
  "HU-46": {
    w: 108,
    h: 152,
    so_khung: 8,
    neo: [4, 76],
    ve: hoiPhongLienChuong,
    chu_thich:
      "Hồi Phong Liên Chưởng (Phong, cone): VẼ RIÊNG: lốc xoáy nằm ngang mở về trước, trong lốc ba chưởng nối đuôi nhau xoắn ra",
  },
  "HU-47": {
    w: 176,
    h: 156,
    so_khung: 9,
    neo: [88, 108],
    ve: bachThuKhieuPhong,
    chu_thich:
      "Bách Thú Khiếu Phong (Phong, self): VẼ RIÊNG: đầu sói gió ngửa lên hú, rồi sói, hươu, hổ, ưng bằng gió chạy vòng quanh, đốm lành thương",
  },
};
