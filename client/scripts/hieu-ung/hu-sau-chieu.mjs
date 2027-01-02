// HIỆU ỨNG RIÊNG TỪNG CHIÊU: sáu chiêu Băng / Phong của người mới chưa có tờ hình (QUYET_DINH_M3 mục 150.3, #3848), HU-129 .. HU-134.
// Quy ước như `hu-luyen-hu.mjs`: không vẽ thân người trúng đòn, nền phủ rộng để trong (<= 0,45), mỗi tờ <= 64 KiB. Tất định.
// Hai chiêu mưa tên bay BA mũi một lượt, mỗi mũi một tờ: dải bay giữ trong 14 px mỗi bên trục để không bị thu bề ngang.
import { bam, cong, cung, doi, kep, Man, mang, net, nhieu, Truong } from "./but.mjs";
import { muc } from "./hu-luyen-hu.mjs";

const { PI, cos, sin, hypot, min, floor, abs, atan2 } = Math;
const TAU = PI * 2;

/** Đa giác góc nhọn. */
const goc = (m, P, mau, vien = null, a = 255, day = 1.1) =>
  mang(
    m,
    P.map(([x, y]) => [x, y, 1]),
    mau,
    vien,
    a,
    day,
  );

// --- Băng ------------------------------------------------------------------------------------------------------------
const B = { trang: 0xf4fdff, sang: 0xbce8fc, giua: 0x6cb8ec, toi: 0x3478bc, vien: 0x163c74 };

/** Tinh thể băng: gốc (x, y), hướng `g`, dài `L`, nửa rộng `r`; hai mặt sáng / tối chia theo sống giữa. */
function tinhThe(m, x, y, g, L, r, a = 255) {
  const p = (u, n) => [x + cos(g) * u - sin(g) * n, y + sin(g) * u + cos(g) * n];
  const s = cos(g) >= 0 ? 1 : -1;
  goc(
    m,
    [p(0, -r * 0.7), p(L * 0.66, -r), p(L, 0), p(L * 0.66, r), p(0, r * 0.7)],
    (px, py) => {
      const n = (-(px - x) * sin(g) + (py - y) * cos(g)) * s;
      return abs(n) < 0.6 ? B.trang : n < 0 ? B.sang : B.giua;
    },
    B.toi,
    a,
    0.9,
  );
}
/** Mảnh băng dáng đầu tên: mũi tại (x, y), có ngạnh và chuôi ngắn. */
function mungTen(m, x, y, g, L, r, a = 255) {
  const p = (u, n) => [x - cos(g) * u - sin(g) * n, y - sin(g) * u + cos(g) * n];
  goc(
    m,
    [p(0, 0), p(L * 0.72, r), p(L * 0.55, r * 0.4), p(L, r * 0.3), p(L, -r * 0.3), p(L * 0.55, -r * 0.4), p(L * 0.72, -r)], // prettier-ignore
    (px, py) => {
      const n = -(px - x) * sin(g) + (py - y) * cos(g);
      return abs(n) < 0.6 ? B.trang : n < 0 ? B.sang : B.giua;
    },
    0x2460a8,
    a,
    0.6,
  );
}

/** HU-129 Hàn Thi Tỏa Mạch (khung 2..5 lặp): đất đóng băng in một BÀN TAY XÁC khổng lồ, KINH MẠCH sáng chạy từ lòng bàn tay ra năm ngón, huyệt nhấp nháy; hàn khí bốn phía bị HÚT vào lòng tay; quanh rìa là những bàn tay cứng đờ nhô khỏi băng. */
function hanThiToaMach(k, vuot = false) {
  const m = new Man(164, 152);
  const [cx, cy, RX, RY] = [82, 104, 75, 40];
  const lan = [0.38, 0.76, 1, 1, 1, 1, 1, 1][k];
  const mo = [0.9, 1, 1, 1, 1, 1, 0.72, 0.3][k];
  const q = ((k + 2) % 4) / 4;
  const P = (u, v) => [cx + u * RX * lan, cy + v * RY * lan];
  // mặt băng trong, rìa răng cưa
  m.to((x, y) => {
    const [u, v] = [(x - cx) / (RX * lan), (y - cy) / (RY * lan)];
    const g = atan2(v, u);
    const d = hypot(u, v) / (0.95 + 0.05 * sin(g * 11 + 0.6) * sin(g * 5));
    if (d > 1) return null;
    if (d > 0.965) return [B.trang, 220 * mo];
    if (d > 0.93) return [B.giua, 170 * mo];
    return [nhieu(x / 11, y / 6, 4) > 0.55 ? 0x5c8cb4 : 0x38608c, 72 * mo];
  });
  // bàn tay nằm NGANG (elip dẹt: để dọc thì ngón bị ép ngắn): cổ tay bên trái, bốn ngón chỉ phải, ngón cái chếch lên
  const LONG = [-0.27, 0.04];
  const NGON = [
    [-0.02, -0.34, 0.5, -0.58, 0.066],
    [0.06, -0.12, 0.76, -0.22, 0.07],
    [0.06, 0.14, 0.77, 0.17, 0.068],
    [-0.02, 0.38, 0.54, 0.55, 0.06],
    [-0.3, -0.34, 0.06, -0.8, 0.07],
  ];
  if (k >= 1) {
    const T = new Truong(m.w, m.h);
    for (const [a, b, c, d, r] of NGON)
      T.net([P(...LONG), P(a, b), P(c, d)], (t) => r * RX * lan * (1.1 - 0.3 * t));
    T.net([P(...LONG), P(-0.84, 0.1)], (t) => (0.16 - 0.03 * t) * RX * lan);
    const long = (x, y) =>
      hypot((x - P(...LONG)[0]) / (0.33 * RX * lan), (y - P(...LONG)[1]) / (0.5 * RY * lan)) < 1;
    const trong = (x, y) => long(x, y) || (T.f[floor(y) * m.w + floor(x)] ?? 0) > 0.12;
    m.to((x, y) => {
      if (!trong(x, y)) return null;
      const mep = !trong(x - 1, y) || !trong(x + 1, y) || !trong(x, y - 1) || !trong(x, y + 1);
      return mep ? [0x1c4478, 235 * mo] : [trong(x - 2, y - 2) ? 0xa4d0e8 : 0xe4f8ff, 64 * mo];
    });
    // kinh mạch + huyệt: một đợt sáng chạy từ đầu ngón về lòng bàn tay
    const tam = P(...LONG);
    for (const [i, [a, b, c, d]] of NGON.entries()) {
      const ds = cong(tam, P(a, b), P(c * 0.96, d * 0.96), undefined, 40);
      net(m, ds, () => 1.25, [[0, 0x1c60c0, 235]], mo);
      net(m, ds, () => 0.75, [[0, 0x8cf0ff, 255]], mo);
      for (const t of [0.5, 0.74, 1]) {
        const [x, y] = ds[floor(t * 40)];
        const s = 0.5 + 0.5 * cos(TAU * (q + t + i * 0.2));
        m.do(new Truong(m.w, m.h).cham(x, y, 2.1 + s * 1.5, 1), [[0.45, 0xffffff, 255], [0, 0x40b8ff, 235]], mo); // prettier-ignore
      }
    }
    m.do(
      new Truong(m.w, m.h).cham(tam[0], tam[1], 7 + 1.4 * cos(TAU * q), 1),
      [
        [0.7, 0xffffff, 255],
        [0.35, 0x8cf0ff, 240],
        [0, 0x2c7cd8, 190],
      ],
      mo,
    );
  }
  // hàn khí bị hút vào lòng bàn tay
  if (k >= 1 && k <= 6)
    for (let i = 0; i < 9; i++) {
      const u = (i * 0.37 + q) % 1;
      const r = 0.95 - 0.62 * u;
      const g = (i / 9) * TAU + u * 1.1;
      const ds = Array.from({ length: 9 }, (_, j) =>
        P(LONG[0] * u + cos(g - j * 0.055) * (r + j * 0.022), sin(g - j * 0.055) * (r + j * 0.022)),
      );
      net(m, ds, (t) => 1.9 * (1 - t) + 0.3, [[0.4, B.trang, 225], [0, B.sang, 150]], mo * sin(PI * kep(u * 0.9 + 0.08))); // prettier-ignore
    }
  // bàn tay xác cứng đờ nhô khỏi băng ở rìa: cẳng tay + bốn ngón cong như vuốt
  const TAY = [[-2.6, 1], [-2.0, 1.1], [-0.95, 1.1], [-0.42, 1], [0.85, 1.25], [2.62, 1.25]]; // prettier-ignore
  const moc = [0, 0.5, 1, 1, 1, 1, 0.9, 0.6][k];
  if (moc)
    for (const [i, [g, s0]] of TAY.entries()) {
      const [x, y] = P(cos(g) * 0.9, sin(g) * 0.9);
      const s = s0 * moc;
      const nga = (x < cx ? 1 : -1) * 0.16;
      const co = [x + nga * 15 * s, y - 15 * s];
      const da = [[0.55, 0xc4dce4, 255], [0.2, 0x84a8bc, 255], [0, 0x2c4c6c, 255]]; // prettier-ignore
      net(m, [[x, y + 1], co], (t) => (3.1 - 0.7 * t) * s, da, mo);
      net(m, [co, [co[0] + nga * 4 * s, co[1] - 4 * s]], () => 4.2 * s, da, mo);
      // ngón dài ngắn khác nhau, mỗi tay một ngón gập; ngón cái tách thấp ở bên trong
      const h = x < cx ? 1 : -1;
      const gap = i % 3;
      // bản U: bốn ngón CÙNG quắp như vuốt, không ngón nào giơ thẳng một mình nên không thành ký hiệu tay
      if (vuot)
        for (let j = 0; j < 4; j++) {
          const o = [co[0] + (j - 1.5) * 2.9 * s + nga * 5 * s, co[1] - 5.5 * s];
          const L = [9, 12.5, 11.5, 8.5][h > 0 ? j : 3 - j] * s * (1 + 0.06 * ((i + j) % 3));
          const dinh = [o[0] + (j - 1.5) * 2 * s, o[1] - L];
          net(m, cong(o, dinh, [dinh[0] + h * 3.6 * s, o[1] - L * 0.42]), (t) => (1.5 - 0.7 * t) * s, da, mo); // prettier-ignore
        }
      for (let j = 0; j < 3 && !vuot; j++) {
        const o = [co[0] + (j - 1) * 3.3 * s + nga * 5 * s, co[1] - 6 * s];
        const L = [8.5, 11.5, 9.5][j] * s;
        const xoe = (j - 1) * 2.6 * s;
        const ngon =
          j === gap
            ? cong(o, [o[0] + xoe * 0.4, o[1] - L * 0.85], [o[0] + xoe * 0.4 + h * 3.4 * s, o[1] - L * 0.3]) // prettier-ignore
            : cong(o, [o[0] + xoe * 0.5, o[1] - L * 0.6], [o[0] + xoe + h * 1.6 * s, o[1] - L]);
        net(m, ngon, (t) => (1.55 - 0.55 * t) * s, da, mo);
      }
      const c0 = [co[0] + h * 3 * s, co[1] - 1.5 * s];
      net(m, cong(c0, [c0[0] + h * 4.6 * s, c0[1] - 0.5 * s], [c0[0] + h * 5.4 * s, c0[1] - 5.5 * s]), (t) => (1.7 - 0.6 * t) * s, da, mo); // prettier-ignore
      tinhThe(m, x - 4 * s, y + 2, -PI / 2 - 0.5, 9 * s, 2.3 * s, 255 * mo);
      tinhThe(m, x + 4 * s, y + 2, -PI / 2 + 0.45, (7 + (i % 3)) * s, 2.1 * s, 255 * mo);
    }
  return m;
}

/** HU-130 Băng Tiễn Vũ (khung 0..3 bay, 4..8 trúng): một nắm MẢNH BĂNG DÁNG ĐẦU TÊN so le lao tới như mưa xiên; trúng thì găm chùm, bung khóm tinh thể chĩa về trước rồi vỡ thành mưa vụn rơi. */
function bangTienVu(k) {
  const m = new Man(160, 104);
  const [tx, ty] = [108, 52];
  const MUI = [
    [0, 0, 24, 6],
    [-19, -7.5, 20, 5],
    [-25, 7.5, 20, 5],
    [-45, -2, 18, 4.6],
    [-58, -8.5, 14, 3.8],
    [-62, 7.5, 14, 3.8],
  ];
  if (k < 4) {
    for (const [i, [x, y, L, r]] of MUI.entries()) {
      const d = i ? 1.4 * sin((TAU * k) / 4 + i * 1.9) : 0;
      const [u, v] = [tx + x + d, ty + y];
      net(
        m,
        [
          [u - L - 20 - ((k + i) % 4) * 2, v],
          [u - L + 1, v],
        ],
        (t) => 0.4 + 1.5 * t,
        [[0.5, B.trang, 200], [0, B.sang, 130]], // prettier-ignore
      );
      mungTen(m, u, v, 0, L, r);
    }
    for (let i = 0; i < 7; i++) {
      const x = tx - 14 - ((i * 23 + k * 22) % 88);
      m.phu(x, ty + (bam(i, 3) - 0.5) * 24, i % 3 ? B.sang : B.trang, 220);
      m.phu(x - 1, ty + (bam(i, 3) - 0.5) * 24, B.giua, 150);
    }
    return m;
  }
  const j = k - 4;
  // loé lúc găm
  if (j < 2)
    m.do(
      new Truong(m.w, m.h).cham(tx, ty, 15 - j * 5, 1),
      [[0.6, 0xffffff, 245], [0.25, B.sang, 200], [0, B.giua, 110]], // prettier-ignore
    );
  const G = [-1.25, 1.2, -0.85, 0.8, -0.45, 0.42, 0, -2.0, 2.05, -2.7, 2.65];
  const to = [0.35, 0.8, 1, 0.94, 0][j];
  const a = [255, 255, 255, 170, 0][j];
  if (to)
    for (const [i, g] of G.entries()) {
      const L = (i < 7 ? 41 - abs(g) * 9 : 17) * to;
      const o = doi(tx - 3, ty, g, 3);
      if (j < 3) tinhThe(m, o[0], o[1], g, L, (i < 7 ? 5 : 3.4) * (0.6 + 0.4 * to), a);
      else
        for (const [b, c] of [
          [2, 0.4],
          [0.52, 0.34],
        ]) {
          const p = doi(o[0], o[1], g, b === 2 ? 4 : L * b + 5); // prettier-ignore
          tinhThe(m, p[0], p[1] + 2, g + (bam(i, 7) - 0.5) * 0.5, L * c, 3.6, a);
        }
    }
  if (j === 2)
    m.do(new Truong(m.w, m.h).cham(tx - 2, ty, 7, 1), [[0.5, 0xffffff, 255], [0, B.sang, 240]]); // prettier-ignore
  // mảnh tên còn cắm phía sau
  if (j < 3)
    for (const [x, y, g] of [
      [-5, -9, 0.3],
      [-7, 8, -0.28],
      [-10, 0, 0],
    ])
      // prettier-ignore
      mungTen(m, tx + x + 3, ty + y * 0.8, g, 19, 3.8);
  // mưa vụn xiên xuống
  if (j >= 1)
    for (let i = 0; i < 26; i++) {
      const g = bam(i, 11) * TAU;
      const r = (14 + bam(i, 12) * 30) * [0, 0.7, 1, 1.12, 1.2][j];
      const x = tx + cos(g) * r;
      const y = ty + sin(g) * r * 0.85 + [0, 0, 2, 7, 13][j];
      if (x > 155 || y > 99 || y < 5) continue;
      const mo = [0, 1, 1, 0.9, 0.6][j];
      net(m, [[x + 1.6, y - 4], [x, y]], (t) => 0.5 + 0.9 * t, [[0.5, B.trang, 255], [0, B.giua, 220]], mo); // prettier-ignore
    }
  return m;
}

/** HU-131 Hàn Tiêm Phục (khung 0 chờ): ụ tuyết phủ TRO xám, lấm tấm đầu kim; dẫm phải thì KIM BĂNG dài mảnh bật thẳng lên từng vòng, tro tung, rồi băng nở từ giữa ra và vỡ. */
function hanTiemPhuc(k) {
  const m = new Man(160, 152);
  const [cx, cy, RX, RY] = [80, 108, 74, 33];
  const mo = [1, 1, 1, 1, 1, 1, 0.8, 0.3][k];
  // tuyết phủ tro: lúc chờ gần như lẫn vào đất, khi bật thì tuyết toạc ra
  const bk = [0.62, 0.72, 0.84, 0.94, 1, 1, 1, 1][k];
  m.to((x, y) => {
    const [u, v] = [(x - cx) / (RX * bk), (y - cy) / (RY * bk)];
    const g = atan2(v, u);
    const d = hypot(u, v) / (0.9 + 0.1 * sin(g * 6 + 2) * sin(g * 4));
    if (d > 1) return null;
    const tro = nhieu(x / 6, y / 3.5, 8);
    if (k === 0) {
      if (d > 0.93) return [0xb4bcc4, 150];
      return tro > 0.52 ? [0x6c6c70, 165] : [v < -0.25 ? 0xf0f6fa : 0xccd6de, 190];
    }
    if (d > 0.96) return [B.trang, 200 * mo];
    return [tro > 0.66 ? 0x6c6c70 : 0xa8d4ec, 92 * mo];
  });
  // ba vòng kim, vòng trong bật trước; xếp theo hàng y để kim trước che kim sau
  const KIM = [];
  for (const [v, n, r, cao] of [
    [0, 6, 0.3, 66],
    [1, 10, 0.6, 50],
    [2, 15, 0.88, 34],
  ])
    // prettier-ignore
    for (let i = 0; i < n; i++) {
      const g = (i / n) * TAU + v * 0.5 + 0.2;
      KIM.push({ v, x: cx + cos(g) * RX * r, y: cy + sin(g) * RY * r, h: cao * (0.84 + 0.3 * bam(i, v, 5)), g }); // prettier-ignore
    }
  KIM.sort((a, b) => a.y - b.y);
  const len = (v) =>
    k === 0 ? 0 : [[0.85, 0.25, 0], [1.08, 0.9, 0.3], [1, 1.06, 1], [1, 1, 1.04], [1, 1, 1], [0.55, 0.6, 0.7], [0.2, 0.25, 0.3]][k - 1][v]; // prettier-ignore
  for (const c of KIM) {
    if (k === 0) {
      // đầu kim chỉ nhú vài điểm
      if (c.v < 2) {
        m.phu(cx + (c.x - cx) * 0.62, cy + (c.y - cy) * 0.62 - 1, 0xffffff, 255);
        m.phu(cx + (c.x - cx) * 0.62, cy + (c.y - cy) * 0.62, B.giua, 255);
      }
      continue;
    }
    const h = c.h * len(c.v);
    if (h < 2) continue;
    const nga = cos(c.g) * (3 + c.v * 3.5) * (h / c.h);
    const r = 3.1 - c.v * 0.5;
    goc(
      m,
      [[c.x - r, c.y], [c.x + nga, c.y - h], [c.x + r, c.y], [c.x, c.y + 1.6]], // prettier-ignore
      (x, y) => (x < c.x + (nga * (c.y - y)) / h - 0.2 ? B.trang : y > c.y - h * 0.3 ? B.giua : B.sang), // prettier-ignore
      B.toi,
      255 * mo,
      0.7,
    );
  }
  // băng nở từ trong ra: khóm cánh băng thấp quanh tâm (khung 4..6)
  const no = [0, 0, 0, 0.45, 1, 1.1, 1.1, 0][k];
  if (no)
    for (let i = 0; i < 12; i++) {
      const g = (i / 12) * TAU + 0.13;
      const dai = (i % 2 ? 23 : 32) * no;
      const o = [cx + cos(g) * 10, cy + sin(g) * 5];
      const h = hypot(cos(g), sin(g) * 0.5);
      tinhThe(m, o[0], o[1], atan2(sin(g) * 0.5 - 0.18, cos(g)), dai * h, 4.2, (k === 6 ? 150 : 250) * mo); // prettier-ignore
    }
  // tro tung lên rồi rơi
  if (k >= 1)
    for (let i = 0; i < 34; i++) {
      const g = bam(i, 21) * TAU;
      const r = 0.25 + 0.7 * bam(i, 22);
      const t = k / 7;
      const y = cy + sin(g) * RY * r - (70 + 60 * bam(i, 23)) * t * (1.25 - t) * 1.5;
      const x = cx + cos(g) * RX * r * (0.8 + 0.35 * t);
      if (y < 4 || x < 3 || x > 156) continue;
      const c = i % 3 ? 0x5c5c62 : 0xa0a4ac;
      m.phu(x, y, c, 235 * mo);
      if (i % 2) m.phu(x + 1, y, c, 200 * mo);
      if (i % 4 === 0) m.phu(x, y + 1, c, 180 * mo);
    }
  return m;
}

// --- Phong -----------------------------------------------------------------------------------------------------------
const G = { trang: 0xfafff4, sang: 0xc8f4dc, giua: 0x6cc4a4, toi: 0x2c7c6c, vien: 0x124440 };
/** Lưỡi gió hình liềm: tâm cung (x, y), bán kính `R`, hướng lồi `g`, nửa góc mở `mo_`, dày `d`. */
function liem(m, x, y, R, g, mo_, d, a = 1, det = 1) {
  const ds = cung(0, 0, R, R, -mo_, mo_, 40).map(([u, v]) => {
    const w = v * det;
    return [x + cos(g) * u - sin(g) * w, y + sin(g) * u + cos(g) * w];
  });
  net(
    m,
    ds,
    (t) => d * sin(PI * t) ** 0.8 + 0.25,
    [[0.74, G.trang, 255], [0.44, G.sang, 245], [0.3, G.giua, 245], [0, G.vien, 255]], // prettier-ignore
    a,
  );
}

/** HU-132: hai đường chém ngang rừng dao gió (khung 3..5). */
function chemNgang(m, k) {
  const [cx, cy] = [82, 112];
  if (k >= 3 && k <= 5)
    for (const [i, [y, g0]] of [
      [-22, 0.1],
      [-40, -0.12],
      [-58, 0.06],
    ].entries()) {
      if ((i + k) % 3 === 0) continue;
      const w = 62;
      net(
        m,
        cong([cx - w, cy + y + g0 * 60], [cx, cy + y - 9], [cx + w, cy + y - g0 * 60]),
        (t) => 1.7 * sin(PI * t) + 0.2,
        [[0.4, 0xffffff, 255], [0, G.sang, 170]], // prettier-ignore
      );
    }
  return m;
}
/** HU-132 Phong Lâm Phục (khung 0 chờ): vòng trận gió xoáy chìm trong đất; dẫm phải thì RỪNG DAO GIÓ trong suốt mọc quanh, thân cong như trúc, lá là lưỡi dao, cả rừng nghiêng quét rồi tan. */
function phongLamPhuc(k) {
  const m = new Man(164, 152);
  const [cx, cy, RX, RY] = [82, 112, 75, 31];
  const mo = [1, 1, 1, 1, 1, 1, 0.72, 0.3][k];
  // vòng trận: hai vòng + sáu móc xoáy
  const sang = k === 0 ? 0.72 : 1;
  m.to((x, y) => {
    const d = hypot((x - cx) / RX, (y - cy) / RY);
    return d < 0.98 ? [0x1c5850, (k ? 62 : 44) * mo] : null;
  });
  for (const r of [0.97, 0.5])
    net(m, cung(cx, cy, RX * r, RY * r, 0, TAU, 120), () => 1.15, [[0.3, G.sang, 230], [0, G.toi, 190]], mo * sang); // prettier-ignore
  for (let i = 0; i < 6; i++) {
    const g = (i / 6) * TAU + k * 0.17;
    const ds = Array.from({ length: 26 }, (_, j) => {
      const r = 0.93 - j * 0.017;
      return [cx + cos(g + j * 0.05) * RX * r, cy + sin(g + j * 0.05) * RY * r];
    });
    net(m, ds, (t) => 2.1 * (1 - t) + 0.4, [[0.4, G.sang, 240], [0, G.giua, 200]], mo * sang); // prettier-ignore
  }
  if (k === 0) return m;
  // dao gió: mọc ở vành, chừa giữa cho quái đứng; thân TRONG, chỉ lưỡi bén và mũi là sáng rõ; xếp theo y
  const cao = [0, 0.35, 0.85, 1.06, 1, 1, 0.9, 0.7][k];
  const nghieng = [0, 0, 4, 9, 14, 7, -3, -7][k];
  const DAO = [];
  for (const [n, r, h] of [
    [9, 0.8, 74],
    [5, 0.46, 80],
  ])
    // prettier-ignore
    for (let i = 0; i < n; i++) {
      const g = (i / n) * TAU + (n === 5 ? 0.95 : 0.15);
      const y = cy + sin(g) * RY * r;
      const truoc = y > cy + 4;
      DAO.push({ x: cx + cos(g) * RX * r, y, h: h * (0.78 + 0.3 * bam(i, n)) * cao * (truoc ? 0.5 : 1), s: bam(i, n, 3) }); // prettier-ignore
    }
  DAO.sort((a, b) => a.y - b.y);
  for (const c of DAO) {
    const n = nghieng * (c.h / 80) + 7;
    const W = 3.1 + c.h * 0.045;
    // sống dao cong nhẹ, bụng lưỡi phình về phía trước, mũi hất
    const song = cong([c.x - W, c.y], [c.x - W - n * 0.3, c.y - c.h * 0.62], [c.x + n, c.y - c.h], undefined, 10); // prettier-ignore
    const luoi = cong([c.x + n, c.y - c.h], [c.x + W * 1.9 + n * 0.1, c.y - c.h * 0.6], [c.x + W * 0.6, c.y], undefined, 10); // prettier-ignore
    goc(m, [...song, ...luoi.slice(1)], (_x, y) => [y < c.y - c.h * 0.72 ? G.sang : G.giua, y > c.y - 6 ? 50 : 105], null, 255 * mo); // prettier-ignore
    net(m, song, () => 0.75, [[0, G.toi, 210]], mo); // prettier-ignore
    net(m, luoi, (t) => 1.6 * sin(PI * (0.06 + 0.8 * t)) + 0.2, [[0.45, G.trang, 255], [0, G.sang, 210]], mo); // prettier-ignore
  }
  chemNgang(m, k);
  // vụn gió + vài vệt đỏ: chiêu gây chảy máu
  if (k >= 2)
    for (let i = 0; i < 20; i++) {
      const g = bam(i, 31) * TAU + k * 0.35;
      const r = 0.45 + 0.5 * bam(i, 32);
      const [x, y] = [cx + cos(g) * RX * r, cy + sin(g) * RY * r - bam(i, 33) * 62 - k * 2];
      if (y < 5 || x < 4 || x > 159) continue;
      const mau = i % 5 === 0 && k >= 3 ? 0xd83444 : i % 2 ? G.sang : G.giua;
      net(m, [[x - 2.4, y + 0.8], [x + 2.4, y - 0.8]], (t) => 1.2 * sin(PI * (0.15 + 0.7 * t)), [[0, mau, 240]], mo); // prettier-ignore
    }
  return m;
}

/** HU-133 Cuồng Phong Vũ (khung 0..3 bay, 4..8 trúng): chuỗi LƯỠI LIỀM GIÓ xoay quanh trục, luồng gió xoắn nối sau; trúng thì năm nhát chém chéo nhau, VẢY GIÁP sắt bị xé văng ra cùng vệt máu. */
function cuongPhongVu(k) {
  const m = new Man(160, 112);
  const [tx, ty] = [108, 56];
  if (k < 4) {
    const p = (k / 4) * PI;
    // hai dải gió xoắn
    for (const s of [0, PI]) {
      const ds = Array.from({ length: 60 }, (_, i) => [
        tx - 92 + i * 1.36,
        ty + sin(i * 0.2 - p * 2 + s) * (2 + i * 0.13),
      ]);
      net(m, ds, (t) => 0.3 + 1.3 * t, [[0.5, G.sang, 215], [0, G.toi, 190]]); // prettier-ignore
    }
    for (const [i, x, R, d] of [
      [3, -62, 8, 2.3],
      [2, -42, 10, 2.9],
      [1, -21, 12, 3.5],
      [0, 0, 13.5, 4.2],
    ]) {
      // prettier-ignore
      // lưỡi xoay quanh trục bay: bề cao co giãn, không bao giờ mất hẳn
      const det = 0.72 + 0.28 * cos(2 * (p + i * 0.9));
      liem(m, tx + x - R - 1, ty, R, 0, 1.25, d, 1, det);
    }
    for (let i = 0; i < 8; i++) {
      const x = tx - 10 - ((i * 19 + k * 21) % 84);
      const y = ty + (bam(i, 41) - 0.5) * 24;
      net(m, [[x - 5, y], [x, y]], () => 0.7, [[0, G.trang, 200]]); // prettier-ignore
    }
    return m;
  }
  const j = k - 4;
  // năm nhát chém mở lần lượt
  const CHEM = [
    [-0.72, 0, 0, 44],
    [0.66, 2, 1, 42],
    [-1.25, -7, 2, 36],
    [0.12, 4, -9, 40],
    [1.3, 9, 3, 34],
  ];
  const mo = [1, 1, 1, 0.62, 0.22][j];
  for (const [i, [g, x, y, L]] of CHEM.entries()) {
    const mocc = kep((j + 1) * 2 - i, 0, 1);
    if (!mocc || (j === 4 && i > 2)) continue;
    const c = [tx + x, ty + y];
    const u = doi(c[0], c[1], g, -L);
    const v = doi(c[0], c[1], g, L);
    const b = doi(c[0], c[1], g + PI / 2, 9);
    const d = (i < 2 ? 4.2 : 3.2) * [1, 1, 0.85, 0.5, 0.3][j];
    net(
      m,
      cong(u, b, v),
      (t) => d * sin(PI * t) ** 1.2 + 0.15,
      [[0.62, 0xffffff, 255], [0.3, G.sang, 245], [0, G.toi, 215]], // prettier-ignore
      mo,
    );
  }
  // vảy giáp bị xé
  if (j >= 1)
    for (let i = 0; i < 13; i++) {
      const g = (i / 13) * TAU + bam(i, 51) * 0.5;
      const r = (12 + bam(i, 52) * 16) * [0, 0.9, 1.35, 1.6, 1.75][j];
      const [x, y] = [tx + cos(g) * r, ty + sin(g) * r * 0.9 + j * j * 0.8];
      if (x > 152 || y > 104 || y < 7) continue;
      const s = 3.5 + bam(i, 53) * 1.8;
      const q = g + j * 0.8;
      goc(
        m,
        [doi(x, y, q, s), doi(x, y, q + 1.35, s * 0.9), doi(x, y, q + PI, s), doi(x, y, q - 1.35, s * 0.8)], // prettier-ignore
        (_u, w) => (w < y ? 0xc8ccd4 : 0x80889c),
        0x343848,
        [0, 255, 255, 215, 105][j],
        0.9,
      );
    }
  // máu văng theo nhát chém
  if (j >= 1 && j < 4)
    for (let i = 0; i < 12; i++) {
      const g = [-0.72, 0.66, PI - 0.72, PI + 0.66][i % 4] + (bam(i, 54) - 0.5) * 0.5;
      const r = 10 + bam(i, 55) * 22 + j * 4;
      const [x, y] = doi(tx, ty, g, r);
      net(m, [[x, y], doi(x, y, g, 4.5)], (t) => 1.6 * (1 - t) + 0.3, [[0.4, 0xe83c48, 255], [0, 0x8c1428, 235]], mo); // prettier-ignore
    }
  return m;
}

/** HU-134 Phong Huyền Hào (khung 2..5 lặp): VẦNG GIÓ LỐC bám thân: sáu lưỡi gió nằm ngang đuổi nhau quanh eo, ba lưỡi nhỏ quay ngược trên vai, vòng bụi xoáy dưới chân; giữa để trống cho người dùng đứng. */
function phongHuyenHao(k) {
  const m = new Man(128, 124);
  const [cx, dat] = [64, 96];
  const to = [0.55, 0.85, 1, 1, 1, 1, 1.05, 1.12][k];
  const mo = [0.7, 1, 1, 1, 1, 1, 0.66, 0.26][k];
  const q = (k - 2) / 4;
  // vòng bụi dưới chân: rỗng ở giữa
  const [RX, RY] = [50 * min(1, to), 21 * min(1, to)];
  m.to((x, y) => {
    const d = hypot((x - cx) / RX, (y - dat) / RY);
    if (d > 1 || d < 0.52) return null;
    return [d > 0.95 ? G.sang : G.toi, (d > 0.95 ? 190 : 20 + 75 * (d - 0.5)) * mo];
  });
  for (let i = 0; i < 4; i++) {
    const g = (i / 4) * TAU + (q * TAU) / 4;
    const ds = Array.from({ length: 30 }, (_, j) => {
      const r = 0.93 - j * 0.012;
      return [cx + cos(g - j * 0.045) * RX * r, dat + sin(g - j * 0.045) * RY * r];
    });
    net(m, ds, (t) => 1.7 * (1 - t) + 0.3, [[0.45, G.trang, 235], [0, G.giua, 175]], mo); // prettier-ignore
  }
  /** Lưỡi gió nằm ngang trên vành elip: đuôi nhọn, bụng phình ra ngoài, mũi nhọn. */
  const luoi = (y, rx, ry, g, chieu, dai, day) => {
    const N = 12;
    const o = (t, e) => {
      const u = g - chieu * dai * (1 - t);
      const r = 1 + e;
      return [cx + cos(u) * rx * r, y + sin(u) * ry * r];
    };
    const sau = sin(g - chieu * dai * 0.5) < 0;
    const P = [];
    for (let i = 0; i <= N; i++) P.push(o(i / N, day * sin(PI * (i / N) ** 1.7)));
    for (let i = N - 1; i > 0; i--) P.push(o(i / N, -day * 0.16 * sin((PI * i) / N)));
    mang(
      m,
      P,
      (u, v) => {
        const d = hypot((u - cx) / rx, (v - y) / ry);
        return d > 1 + day * 0.5 ? (sau ? G.sang : G.trang) : sau ? G.giua : G.sang;
      },
      sau ? G.toi : G.vien,
      (sau ? 190 : 255) * mo,
      1,
    );
  };
  const VE = [];
  for (let i = 0; i < 6; i++)
    VE.push([dat - 27, 43 * to, 16 * to, ((i + q) / 6) * TAU, 1, 0.9, 0.34]);
  for (let i = 0; i < 3; i++)
    VE.push([dat - 62, 27 * to, 9.5 * to, -((i + q) / 3) * TAU, -1, 1.35, 0.36]);
  VE.sort((a, b) => sin(a[3]) - sin(b[3]));
  for (const v of VE) luoi(...v);
  // sợi gió nối hai tầng, chỉ ở hai bên sườn
  for (const b of [-1, 1])
    for (let i = 0; i < 2; i++) {
      const u = (q + i / 2 + 1) % 1;
      const y = dat - 30 - u * 30;
      const x = cx + b * (40 - u * 13) * to;
      net(m, cong([x, y + 7], [x + b * 5, y], [x - b * 2, y - 8]), (t) => 1.3 * sin(PI * t) + 0.2, [[0.4, G.trang, 225], [0, G.giua, 160]], mo * sin(PI * u)); // prettier-ignore
    }
  // tàn: lưỡi gió rã thành vụn
  if (k >= 6)
    for (let i = 0; i < 16; i++) {
      const g = bam(i, 61) * TAU;
      const r = 40 + bam(i, 62) * 13 + (k - 6) * 3;
      const [x, y] = [cx + cos(g) * r, dat - 27 + sin(g) * r * 0.5 - bam(i, 63) * 24];
      net(m, [[x - 2.5, y], [x + 2.5, y - 1]], () => 0.9, [[0, G.sang, 220]], k === 6 ? 1 : 0.6); // prettier-ignore
    }
  return m;
}

/**
 * Bản U của ba chiêu Phong (QUYET_DINH_M3 mục 153.2): cùng nét vẽ với bản T, tăng tương phản để nổi trên cỏ. Sắc gió tách hai đầu (sáng gần trắng, tối lam thẫm),
 * rồi kẻ viền mực lam 1 điểm quanh mọi nét sáng. Nền phủ rộng và màu máu, vảy giáp giữ nguyên.
 */
function noiNen(m, tru = null) {
  /** Nét của lớp `tru` chỉ được làm sáng, không kẻ viền. */
  const boQua = (j) => tru !== null && tru.data[j * 4 + 3] > 0;
  const { w, h, data: d } = m;
  const nhat = (i) => (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) / 255;
  /** Sắc gió: lục trội hơn cả đỏ (máu) lẫn lam (vảy giáp). */
  const gio = (i) => d[i + 1] >= d[i] + 4 && d[i + 1] >= d[i + 2];
  const ro = new Uint8Array(w * h);
  for (let j = 0, i = 0; j < w * h; j++, i += 4) {
    if (d[i + 3] < 100 || !gio(i)) continue;
    const L = nhat(i);
    if (d[i + 3] >= 150 && L > 0.5 && !boQua(j)) ro[j] = 1;
    const [c, n] = L > 0.78 ? [0xffffff, 0.5] : L > 0.5 ? [0x9cffdc, 0.6] : [0x08343c, 0.55];
    for (let k = 0; k < 3; k++) d[i + k] += (((c >> (16 - 8 * k)) & 255) - d[i + k]) * n;
    d[i + 3] = min(255, d[i + 3] * 1.2);
  }
  const co = (x, y) => x >= 0 && y >= 0 && x < w && y < h && ro[y * w + x];
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (ro[y * w + x] || boQua(y * w + x) || (d[i + 3] >= 150 && (nhat(i) < 0.3 || !gio(i))))
        continue;
      const canh = co(x - 1, y) || co(x + 1, y) || co(x, y - 1) || co(x, y + 1);
      const cheo = co(x - 1, y - 1) || co(x + 1, y - 1) || co(x - 1, y + 1) || co(x + 1, y + 1);
      if (canh || cheo) m.phu(x, y, 0x062830, canh ? 235 : 120);
    }
  return m;
}
/** Phương án U: như bản T, qua `noiNen`. */
const banU = (ve, tru = () => null) => ({
  ten: "viền đậm, nổi trên cỏ",
  ngay: "2027-01-02",
  ve: (k) => noiNen(ve(k), tru(k)),
  chu_thich:
    "Cùng thiết kế với bản T: nét gió sáng hơn, viền lam thẫm quanh từng nét để nổi trên nền cỏ",
});

const NGAY = "2027-01-02";
export const HU_SAU_CHIEU = {
  "HU-129": muc(164, 152, [82, 104], hanThiToaMach, "Hàn Thi Tỏa Mạch (Băng, zone)", ", khung 2-5 lặp: bàn tay xác in dưới băng, kinh mạch sáng chạy ra năm ngón, hàn khí bị hút vào lòng tay; tay cứng đờ nhô ở rìa", { pha: { lap: [2, 5] }, ngay: NGAY, u: { ten: "ngón quắp như vuốt", ngay: NGAY, ve: (k) => hanThiToaMach(k, true), chu_thich: "Cùng thiết kế với bản T: sáu bàn tay ở rìa quắp cả bốn ngón như vuốt, hết giống ký hiệu tay" } }), // prettier-ignore
  "HU-130": muc(160, 104, [108, 52], bangTienVu, "Băng Tiễn Vũ (Băng, bolt)", ", 4 khung bay + 5 khung trúng: nắm mảnh băng dáng đầu tên lao so le; trúng thì bung khóm tinh thể rồi vỡ thành mưa vụn", { so_khung: 9, pha: { bay: [0, 3], trung: [4, 8] }, ngay: NGAY }), // prettier-ignore
  "HU-131": muc(160, 152, [80, 108], hanTiemPhuc, "Hàn Tiêm Phục (Băng, trap)", ": ụ tuyết phủ tro lấm tấm đầu kim; dẫm phải thì kim băng bật thẳng lên từng vòng, tro tung, băng nở từ trong ra", { pha: { lap: [0, 0] }, ngay: NGAY }), // prettier-ignore
  "HU-132": muc(164, 152, [82, 112], phongLamPhuc, "Phong Lâm Phục (Phong, trap)", ": vòng trận xoáy chìm dưới đất; dẫm phải thì rừng dao gió trong suốt mọc quanh như trúc, nghiêng quét rồi tan", { pha: { lap: [0, 0] }, ngay: NGAY, u: banU(phongLamPhuc, (k) => chemNgang(new Man(164, 152), k)) }), // prettier-ignore
  "HU-133": muc(160, 112, [108, 56], cuongPhongVu, "Cuồng Phong Vũ (Phong, bolt)", ", 4 khung bay + 5 khung trúng: chuỗi lưỡi liềm gió xoay quanh trục; trúng thì năm nhát chém chéo, vảy giáp bị xé văng", { so_khung: 9, pha: { bay: [0, 3], trung: [4, 8] }, ngay: NGAY, u: banU(cuongPhongVu) }), // prettier-ignore
  "HU-134": muc(128, 124, [64, 96], phongHuyenHao, "Phong Huyền Hào (Phong, aura)", ", khung 2-5 lặp: sáu lưỡi gió đuổi nhau quanh eo, ba lưỡi nhỏ quay ngược trên vai, vòng bụi dưới chân; giữa trống", { pha: { lap: [2, 5] }, ngay: NGAY, u: banU(phongHuyenHao) }), // prettier-ignore
};
