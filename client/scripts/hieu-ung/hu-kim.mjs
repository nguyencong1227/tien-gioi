// HIỆU ỨNG RIÊNG TỪNG CHIÊU, HỆ KIM (QUYET_DINH_M3 mục 96.2, #2380). Mỗi chiêu một hàm vẽ, một bố cục, một nhịp, một bảng màu,
// lấy ý từ tên và mô tả chiêu trong `shared/`; KHÔNG chiêu nào dùng lại hình của chiêu khác. Cỡ khung theo TẦM THẬT của chiêu
// (1 điểm ảnh = 1 px thế giới), `neo` = chỗ người dùng đứng, hướng PHẢI. `pha` (chiêu bay): khung bay lặp / khung trúng.
import { bam, cong, cung, em, kep, Man, nhieu, Truong } from "./but.mjs";

const { PI, cos, sin, hypot, atan2, max, min, floor, abs } = Math;
const doi = (x, y, g, r) => [x + cos(g) * r, y + sin(g) * r];

/** HU-01 Ưng Trảo: MỘT móng chim ưng vàng khổng lồ sà xuống, xoè, quắp lại rồi cào ngược về; lông vũ + cát nóng rơi. */
function ungTrao(k) {
  const m = new Man(84, 112);
  const oy = 56;
  const V = { v: 0x5a3410, t: 0x9a6420, g: 0xdca038, s: 0xffe088, l: 0xfffbe0 };
  // rãnh cào: ba rãnh toé từ chỗ quắp về phía người, sáng nhất ở khung 4
  if (k >= 3) {
    const T = new Truong(m.w, m.h);
    const lo = [0, 0, 0, 0.55, 1, 1, 1][k];
    [-1, 0, 1].forEach((i) => {
      const d = cong([74, oy + i * 27], [58, oy + i * 25], [44, oy + i * 17], [27, oy + i * 11]);
      T.net(
        d.slice(0, floor(d.length * lo)),
        (t) => (k === 6 ? 1.6 : 3.6) * sin(PI * kep(t * 0.9 + 0.08)) ** 0.7,
        (t) => 1 - t * 0.35,
      );
    });
    if (k >= 5) T.nhan((x, y) => (nhieu(x / 3, y / 3, 5) > (k === 5 ? 0.38 : 0.56) ? 1 : 0));
    m.do(
      T,
      [
        [0.62, V.l, 255],
        [0.34, V.s, 255],
        [0.14, V.g, 235],
        [0, V.t, 170],
      ],
      [1, 1, 1, 1, 1, 0.8, 0.5][k],
    );
  }
  // chớp quắp ở khung 3
  if (k === 3)
    for (let i = 0; i < 12; i++) {
      const g = (i / 12) * PI * 2 + 0.2;
      const T = new Truong(m.w, m.h);
      T.net([doi(58, oy, g, 13), doi(58, oy, g, 21 + bam(i, 9) * 9)], (t) => 1.7 * (1 - t));
      m.do(T, [
        [0.3, V.l, 255],
        [0, V.s, 220],
      ]);
    }
  // móng chim ưng: cổ chân từ trên trái đưa xuống, ba ngón trước + một ngón sau
  if (k <= 4) {
    const cx = [22, 36, 47, 46, 36][k];
    const cy = oy + [-26, -9, 0, 0, 0][k];
    const nam = [0, 0, 0.35, 1, 1][k]; // mức quắp
    const mo = [0.72, 0.95, 1, 1, 0.45][k];
    const nv = (ds, r0, r1, mong) => {
      const T = new Truong(m.w, m.h);
      T.net(ds, (t) => r0 + (r1 - r0) * t);
      const S = new Truong(m.w, m.h);
      S.net(
        ds.map(([x, y]) => [x - 0.9, y - 1.3]),
        (t) => (r0 + (r1 - r0) * t) * 0.5,
      );
      m.do(
        T,
        mong
          ? [
              [0.3, 0x7a4a18, 255],
              [0, 0x3a1e0a, 255],
            ]
          : [
              [0.3, V.g, 255],
              [0, V.v, 255],
            ],
        mo,
      );
      m.do(
        S,
        mong
          ? [
              [0.4, V.l, 255],
              [0, 0xc08038, 255],
            ]
          : [
              [0.45, V.l, 255],
              [0, V.s, 255],
            ],
        mo,
      );
    };
    nv(cong([cx - 26, cy - 26], [cx - 14, cy - 18], [cx - 6, cy - 3]), 4.5, 6.2, false);
    for (const [i, g0] of [
      [0, -0.95],
      [2, 0.95],
      [1, 0],
      [3, 2.75],
    ]) {
      const sau = i === 3;
      const L = sau ? 10 : 19 - nam * 5;
      const g = sau ? g0 : g0 * (1 - nam * 0.35);
      const kh = doi(cx, cy, g, L * 0.62);
      const dau = doi(cx, cy, g * (1 - nam * 0.2), L);
      nv(cong([cx, cy], kh, dau, null, 24), 5.4, 3.6, false);
      // khoanh vảy ngón
      for (let q = 0.45; q < 1; q += 0.25) {
        const [x, y] = [cx + (dau[0] - cx) * q, cy + (dau[1] - cy) * q];
        for (let e = -2; e <= 2; e++) m.phu(x - sin(g) * e, y + cos(g) * e, V.t, 210 * mo);
      }
      // vuốt cong: quắp vào trong khi nắm
      const cv = sau ? 0.7 : -Math.sign(g0 || 0.001) * (0.35 + nam * 0.75) * (i === 1 ? 0.6 : 1);
      const mui = doi(dau[0], dau[1], g + cv, sau ? 9 : 16);
      nv(cong(dau, doi(dau[0], dau[1], g - cv * 0.3, 9), mui, null, 24), 3.4, 0.5, true);
    }
  }
  // vệt gió sà xuống
  if (k <= 1)
    for (let i = 0; i < 6; i++) {
      const T = new Truong(m.w, m.h);
      const x = 4 + i * 6;
      T.net(
        [
          [x, 6 + bam(i, 3) * 8 + k * 10],
          [x + 14, 24 + bam(i, 4) * 8 + k * 14],
        ],
        (t) => 1.2 * sin(PI * t),
      );
      m.do(T, [[0, V.s, 130]]);
    }
  // cát nóng
  const cat = [0, 0, 4, 18, 26, 26, 20][k];
  for (let i = 0; i < cat; i++) {
    const [x, y] = doi(58, oy, bam(i, 21) * PI * 2, (k - 2) * (3 + bam(i, 22) * 8));
    if (x > 14) m.phu(x, y + (k - 3) * 2, [V.g, V.s, V.t][i % 3], k === 6 ? 130 : 230);
  }
  // lông vũ: ba chiếc chao xuống
  if (k >= 3)
    for (let i = 0; i < 4; i++) {
      const g = 0.6 + sin(k * 1.1 + i * 2) * 0.7;
      const x = 24 + i * 14 + sin(k + i) * 3;
      const y = 18 + bam(i, 31) * 22 + (k - 3) * 6 + (i % 2) * 34;
      for (let u = -6; u <= 6; u++) {
        const r = 2.4 * (1 - abs(u) / 7);
        for (let n = -r; n <= r; n += 0.7)
          m.phu(
            x + cos(g) * u - sin(g) * n,
            y + sin(g) * u + cos(g) * n,
            abs(n) < 0.5 ? V.l : n < 0 ? V.s : V.t,
            [0, 0, 0, 255, 255, 220, 130][k],
          );
      }
    }
  return m;
}

/** HU-03 Bạch Kim Trảo: NĂM vuốt bạch kim của bàn tay người rạch chéo từ trên xuống, mép kim loại sáng lạnh, rỉ máu đỏ. */
function bachKimTrao(k) {
  const m = new Man(104, 144);
  const B = { l: 0xffffff, s: 0xe4eef8, g: 0xa8bace, t: 0x5c6c88, v: 0x2a3148 };
  const D = [0xff5a5a, 0xc01c30, 0x6a0c20];
  const dau = [0.22, 0.6, 1, 1, 1, 1, 1][k];
  const duoi = [0, 0, 0.12, 0.3, 0, 0, 0][k];
  // năm vệt cong song song, dài ngắn như năm ngón
  const vet = [0, 1, 2, 3, 4].map((i) => {
    const dai = [0.72, 0.94, 1, 0.92, 0.7][i];
    const x = 34 + i * 12.5;
    return cong(
      [x - 10, 72 - 58 * dai],
      [x + 14 + i, 72 - 22],
      [x + 13 + i, 72 + 20],
      [x - 14, 72 + 56 * dai],
      64,
    );
  });
  vet.forEach((ds, i) => {
    const tre = kep(dau - i * 0.035);
    const a = floor(ds.length * duoi);
    const doan = ds.slice(a, max(a + 2, floor(ds.length * tre)));
    // rãnh thịt đỏ sẫm hiện ra SAU khi vuốt đi qua
    if (k >= 2) {
      const R = new Truong(m.w, m.h);
      R.net(ds, (t) => [0, 0, 2.6, 3.2, 3, 2.4, 1.6][k] * sin(PI * t) ** 0.6);
      if (k >= 5) R.nhan((x, y) => (nhieu(x / 2.5, y / 4, i) > (k - 4) * 0.27 ? 1 : 0));
      m.do(
        R,
        [
          [0.5, D[1], 235],
          [0, D[2], 210],
        ],
        [0, 0, 1, 1, 0.95, 0.75, 0.5][k],
      );
    }
    if (k < 4) {
      const T = new Truong(m.w, m.h);
      T.net(
        doan,
        (t) => (0.6 + 4.4 * t ** 0.8) * (t > 0.93 ? (1 - t) / 0.07 : 1),
        (t) => 0.25 + 0.75 * t,
      );
      m.do(
        T,
        [
          [0.72, B.l, 255],
          [0.45, B.s, 255],
          [0.2, B.g, 240],
          [0, B.t, 190],
        ],
        k === 3 ? 0.7 : 1,
      );
      // sống kim loại tối chạy lệch bên phải
      const S = new Truong(m.w, m.h);
      S.net(
        doan.map(([x, y]) => [x + 2.4, y + 0.6]),
        (t) => 1.1 * t,
        (t) => t,
      );
      m.do(S, [[0.25, B.v, 220]], k === 3 ? 0.4 : 1);
      if (k < 3) m.sao(...doan.at(-1), 4, B.s, B.l);
    }
    // giọt máu rỉ
    if (k >= 3)
      for (let q = 0; q < 3; q++) {
        const [x, y] = ds[floor(ds.length * (0.3 + q * 0.2 + bam(i, q) * 0.1))];
        const d = (k - 2) * (2 + bam(i, q, 2) * 2.4);
        for (let j = 0; j < d; j++) m.phu(x, y + j, j > d - 2 ? D[0] : D[1], k === 6 ? 140 : 235);
      }
  });
  // mảnh bạch kim hình thoi văng về phía địch
  const n = [0, 5, 12, 16, 14, 9, 0][k];
  for (let i = 0; i < n; i++) {
    const t = (k - 1) / 4;
    const x = 52 + bam(i, 41) * 26 + t * 22 * bam(i, 42);
    const y = 16 + (i / n) * 112 + t * 8;
    const r = 1 + floor(bam(i, 43) * 2.6);
    for (let q = -r; q <= r; q++)
      for (let p = -r + abs(q); p <= r - abs(q); p++)
        m.phu(x + p, y + q, p + q < 0 ? B.l : B.g, k >= 5 ? 150 : 245);
  }
  return m;
}

/** HU-04 Thanh Vân Kiếm Khí: đạo kiếm khí xanh da trời rẽ BIỂN MÂY; mây cuộn hai bên dạt ra, khép lại rồi tan. */
function thanhVanKiemKhi(k) {
  const m = new Man(232, 56);
  const [ox, oy] = [6, 28];
  const X = { l: 0xffffff, s: 0xc8f6ff, g: 0x62cfe8, t: 0x2a86b8, v: 0x1c4c82 };
  const toi = [30, 96, 170, 224, 224, 224, 224][k];
  // biển mây: nền mây liền hai bên bị rẽ ra (mép phồng theo nhiễu), rồi các cuộn lớn nhỏ không đều; tan bằng cách RÁCH dần
  const rach = [0, 0, 0, 0.12, 0.34, 0.52, 0.68][k];
  const con = (x, y) => nhieu(x / 7 + k * 0.4, y / 5, 21) >= rach;
  m.to((x, y) => {
    if (x < ox + 10 || x > toi - 4) return null;
    const mo = min(1, (toi - x) / 50) * min(1, (x - ox - 6) / 30);
    const xa = abs(y - oy);
    const khe = 2 + mo * 3 + max(0, k - 3) * 1.6;
    const day = khe + mo * (4 + 11 * nhieu(x / 13, y > oy ? 4 : 9, 17));
    if (xa < khe || xa > day || !con(x, y)) return null;
    const u = (xa - khe) / (day - khe);
    return u > 0.82 ? [X.g, 150] : u > 0.55 ? [X.s, 200] : [X.l, 215];
  });
  for (let i = 0; i < 12; i++) {
    const x = ox + 22 + i * 17 + (bam(i, 1) - 0.5) * 15;
    if (x > toi - 8) continue;
    const ben = bam(i, 4) > 0.5 === i % 3 > 0 ? 1 : -1;
    const tuoi = (toi - x) / 60 + max(0, k - 3) * 0.6;
    const r = min(1, 0.35 + tuoi * 0.7) * (4 + bam(i, 2) * 6.5);
    const y = oy + ben * (6 + min(8, tuoi * 4) + bam(i, 3) * 3);
    const nen = new Truong(m.w, m.h);
    nen.cham(x, y, r, 1).cham(x + r, y + ben * r * 0.35, r * 0.68, 1);
    if (i % 2) nen.cham(x - r * 0.95, y + ben * r * 0.4, r * 0.6, 1);
    nen.nhan((a, b) => (con(a, b) ? 1 : 0));
    m.do(nen, [
      [0.4, X.l, 240],
      [0.18, X.s, 235],
      [0, X.g, 190],
    ]);
    if (r < 5) continue;
    const xoay = new Truong(m.w, m.h);
    xoay.net(
      Array.from({ length: 24 }, (_, q) =>
        doi(x, y, -ben * (q * 0.27 + k * 0.45), r * 0.7 * (1 - q / 27)),
      ),
      () => 0.8,
    );
    xoay.nhan((a, b) => (con(a, b) ? 1 : 0));
    m.do(xoay, [[0, X.t, 220]]);
  }
  // thân kiếm khí: lưỡi mảnh dài, mũi nhọn hoắt, đuôi loe thành hai dải lụa
  if (k < 5) {
    const dau = toi;
    const duoi = ox + 6 + [0, 0, 24, 60, 130][k];
    const T = new Truong(m.w, m.h);
    const mg = k === 4 ? 0.55 : 1;
    T.net(
      [
        [duoi, oy],
        [dau, oy],
      ],
      (t) => mg * 5.6 * min(1, t * 2.2) * min(1, (1 - t) * 4.2) + 0.7,
    );
    m.do(
      T,
      [
        [0.62, X.l, 255],
        [0.36, X.s, 255],
        [0.14, X.g, 245],
        [0, X.t, 200],
      ],
      k === 4 ? 0.7 : 1,
    );
    for (const b of [-1, 1]) {
      const D = new Truong(m.w, m.h);
      const L = min(70, dau - duoi - 14);
      if (L < 8) continue;
      D.net(
        Array.from({ length: 40 }, (_, q) => [
          dau - 14 - (q / 39) * L,
          oy + b * (3 + sin((q / 39) * PI * 1.6 + k) * 3 + (q / 39) * 6),
        ]),
        (t) => 1.7 * (1 - t),
      );
      m.do(D, [
        [0.4, X.s, 235],
        [0, X.g, 190],
      ]);
    }
    if (k < 4) m.sao(dau - 1, oy, 5 - (k === 0 ? 1 : 0), X.s, X.l);
  }
  // đầu ngón tay chỉ: hai vòng ấn nghiêng
  if (k < 3)
    for (const [d, r] of [
      [4, 7],
      [10, 10],
    ]) {
      const T = new Truong(m.w, m.h);
      T.net(cung(ox + d + k * 2, oy, r * 0.34, r, 0, PI * 2), () => 0.8);
      m.do(T, [[0, d === 4 ? X.s : X.g, 235 - k * 60]]);
    }
  return m;
}

/** HU-05 Thu Thủy Kiếm Ảnh: mặt HỒ THU dựng thành ba lớp lưỡi nước mỏng chém nối nhau, gợn sóng và lá phong đỏ in bóng. */
function thuThuyKiemAnh(k) {
  const m = new Man(118, 176);
  const [ox, oy] = [4, 88];
  const N = { l: 0xffffff, s: 0xdcf4f0, g: 0x8cc8cc, t: 0x3f8494, v: 0x1f4c64 };
  const L = [0xffc860, 0xe8702c, 0xa8341c];
  // ba nhát: nhát sau rộng và xa hơn, xen chiều (xuống, lên, xuống)
  for (let i = 0; i < 3; i++) {
    const tuoi = k - i * 1.4;
    if (tuoi < 0 || tuoi > 4.2) continue;
    const R = 62 + i * 18;
    const mo = kep(1.35 - tuoi / 3.4);
    const xuoi = i % 2 === 0 ? 1 : -1;
    const g1 = -0.98 + 1.96 * em(-0.6, 1.3, tuoi);
    const ds = cung(ox, oy, R, R, -0.98 * xuoi, g1 * xuoi, 90);
    // màng nước: phần lòng cong trong suốt với các vạch phản chiếu nằm ngang
    m.to((x, y) => {
      const r = hypot(x - ox, y - oy);
      const g = atan2(y - oy, x - ox) * xuoi;
      if (g < -0.98 || g > g1 || r > R || r < R - 17) return null;
      const u = (R - r) / 17;
      const vach = sin(y * 0.9 + nhieu(x / 9, y / 5, i) * 7 + k);
      if (vach > 0.72 && u < 0.85) return [N.l, 165 * mo * (1 - u)];
      return [u < 0.35 ? N.g : N.t, (1 - u) * 120 * mo];
    });
    // lưỡi: sợi sáng mảnh như dao
    const T = new Truong(m.w, m.h);
    T.net(
      ds,
      (t) => 0.5 + 2.3 * sin(PI * kep(t * 0.85 + 0.12)),
      (t) => 0.4 + 0.6 * t,
    );
    m.do(
      T,
      [
        [0.5, N.l, 255],
        [0.18, N.s, 250],
        [0, N.g, 210],
      ],
      mo,
    );
    if (tuoi < 1.3) m.sao(...ds.at(-1), 5, N.s, N.l);
  }
  // gợn sóng đồng tâm (mặt nước nằm ngang) nơi kiếm khí chạm
  if (k >= 2)
    for (const [i, x, y] of [
      [0, 62, 104],
      [1, 80, 62],
      [2, 92, 118],
    ]) {
      const t = k - 2 - i;
      if (t < 0 || t > 3) continue;
      for (const q of [0, 1]) {
        const r = 4 + t * 5 - q * 4;
        if (r < 2) continue;
        const T = new Truong(m.w, m.h);
        T.net(cung(x, y, r, r * 0.42, 0, PI * 2), () => 0.8);
        m.do(T, [[0, q ? N.g : N.s, 220 - t * 55]]);
      }
    }
  // lá phong: năm thuỳ nhọn, chao theo nhịp chém
  for (let i = 0; i < 7; i++) {
    const g = -0.85 + (i / 6) * 1.7;
    const r = 46 + bam(i, 7) * 44 + k * 1.6;
    const [x, y0] = doi(ox, oy, g + (k - 3) * 0.035 * (i % 2 ? 1 : -1), r);
    const y = y0 + k * 1.5;
    const a = [0, 170, 255, 255, 255, 230, 160, 80][k];
    const q0 = bam(i, 8) * 6 + k * 0.5;
    const to = i % 3 === 0 ? 5.4 : 4.2;
    m.to((px, py) => {
      const d = hypot(px - x, py - y);
      if (d > to) return null;
      const h = atan2(py - y, px - x) + q0;
      const thuy = to * (0.42 + 0.58 * abs(cos(h * 2.5)) ** 1.6);
      if (d > thuy) return null;
      return [d < 1 ? L[0] : py < y ? L[i % 2] : L[1 + (i % 2)], a];
    });
    if (a) m.phu(x + cos(q0) * to, y + sin(q0) * to, L[2], a);
  }
  return m;
}

/** HU-06 Vạn Kiếm Quy Tông: kiếm luân mười hai thanh mở sau lưng rồi HÀNG CHỤC phi kiếm vàng phóng xoè, cắm đất, tan vàng. */
function vanKiemQuyTong(k) {
  const m = new Man(240, 296);
  const [ox, oy] = [34, 148];
  const P = { sang: 0xfffbe0, giua: 0xffffff, toi: 0xe8b440, chan: 0xb87418, chuoi: 0x7a3c14 };
  const V = [0xffffff, 0xffeea0, 0xf2be48, 0xb87418];
  // kiếm luân: hai vòng ấn + kiếm chỉ ra ngoài, xoay
  if (k <= 5) {
    const mo = [0.75, 1, 1, 0.9, 0.55, 0.25][k];
    const R = [12, 17, 20, 20, 21, 22][k];
    for (const [r, day] of [
      [R, 1],
      [R * 0.62, 0.8],
    ]) {
      const T = new Truong(m.w, m.h);
      T.net(cung(ox, oy, r, r, 0, PI * 2, 120), () => day);
      m.do(
        T,
        [
          [0.3, V[1], 255],
          [0, V[2], 220],
        ],
        mo,
      );
    }
    for (let i = 0; i < 12; i++) {
      const g = (i / 12) * PI * 2 + k * 0.22;
      const [x, y] = doi(ox, oy, g, R + 9);
      m.kiem(x, y, g, 21, 1.5, P, 255 * mo);
    }
  }
  // phi kiếm: ba đợt, đợt giữa thưa mà to; mỗi thanh một góc, một tầm
  const dot = [
    [1, 9, 27, 1.6],
    [2, 7, 40, 2.5],
    [3, 12, 27, 1.6],
  ];
  dot.forEach(([tu, n, L, r], d) => {
    for (let i = 0; i < n; i++) {
      const g = ((i + 0.5) / n - 0.5) * (PI / 2) + (bam(d, i) - 0.5) * 0.09;
      const tam = 158 + bam(i, d, 3) * 40;
      const di = (k - tu) * 62 + 40 + bam(i, d, 4) * 16;
      if (k < tu) continue;
      const cam = di >= tam;
      const xa = min(di, tam);
      const [x, y] = doi(ox, oy, g, xa);
      const sauCam = (di - tam) / 62;
      const mo = cam ? kep(1.15 - sauCam * 0.42) : 1;
      if (!cam || sauCam < 0.6) {
        const T = new Truong(m.w, m.h);
        T.net(
          [doi(ox, oy, g, max(34, xa - 58)), doi(ox, oy, g, xa - L * 0.7)],
          (t) => r * 0.95 * t,
          (t) => t,
        );
        m.do(
          T,
          [
            [0.6, V[1], 215],
            [0.25, V[2], 160],
            [0, V[3], 90],
          ],
          cam ? 0.45 : 1,
        );
      }
      if (cam && sauCam < 1.4) {
        // chỗ cắm: vành khí dẹt lan trên mặt đất
        const T = new Truong(m.w, m.h);
        const q = 6 + sauCam * 8;
        T.net(cung(x, y, q, q * 0.5, 0, PI * 2, 40), () => 0.85);
        m.do(T, [[0, V[1], 235 * kep(1.1 - sauCam * 0.7)]]);
      }
      if (mo > 0.05) m.kiem(x, y, g, L, r, P, 255 * mo);
    }
  });
  // kiếm tan thành bụi vàng bốc lên
  if (k >= 5)
    for (let i = 0; i < 70; i++) {
      const [x, y] = doi(ox, oy, (bam(i, 51) - 0.5) * 1.6, 90 + bam(i, 52) * 105);
      m.phu(x, y - (k - 4) * (3 + bam(i, 53) * 5), V[i % 3], k === 7 ? 130 : 225);
    }
  return m;
}

/** HU-07 Kim Thoa Xuyên Tâm: cây TRÂM vàng đầu phượng, tua ngọc trai; trúng thì một đoá mẫu đơn đỏ nở rồi rụng cánh. */
function kimThoaXuyenTam(k) {
  const m = new Man(120, 92);
  const [tx, ty] = [78, 42]; // mũi trâm / chỗ trúng
  const V = { l: 0xfffce8, s: 0xffe27a, g: 0xe0a028, t: 0x8a5010 };
  const D = [0xffd0d8, 0xff6a80, 0xd42448, 0x7c1030];
  if (k < 4) {
    // tia bay: một sợi chỉ sáng, phía sau rải bụi phấn hồng
    const T = new Truong(m.w, m.h);
    T.net(
      [
        [2, ty],
        [30, ty],
      ],
      (t) => 1.5 * t,
      (t) => t,
    );
    m.do(T, [
      [0.5, V.s, 230],
      [0.2, V.g, 160],
      [0, V.t, 90],
    ]);
    for (let i = 0; i < 9; i++) {
      const u = (i * 5 + k * 9) % 36;
      m.phu(34 - u, ty + sin(i * 2.1 + k * 1.57) * (2 + u * 0.16), D[i % 2], 235 - u * 5);
    }
    // thân trâm hai chạc mảnh dần tới mũi
    for (let x = 42; x <= tx; x++) {
      const t = (x - 42) / (tx - 42);
      const r = 1.6 * (1 - t);
      m.phu(x, ty - 1, V.l, 255);
      m.phu(x, ty, V.g, 255);
      if (r > 0.7) m.phu(x, ty + 1, V.t, 255);
      if (r > 0.4) m.phu(x, ty - 2, V.s, 255);
    }
    m.sao(tx, ty - 1, 3 + (k % 2), V.s, V.l);
    // đầu phượng: thân tròn, mào ba lông, cánh xoè, mắt ngọc đỏ
    const T2 = new Truong(m.w, m.h);
    T2.cham(39, ty - 1, 5.6, 1).cham(34, ty - 5, 4.2, 1);
    [-2.5, -2.05, -1.6].forEach((g, i) =>
      T2.net(
        cong([34, ty - 7], doi(34, ty - 7, g, 7), doi(34, ty - 7, g - 0.5, 12 - i)),
        (t) => 1.9 * (1 - t) + 0.4,
      ),
    );
    [2.6, 2.2, 1.8].forEach((g, i) =>
      T2.net(
        cong([38, ty], doi(38, ty, g, 8), doi(38, ty, g + 0.35, 15 - i * 2)),
        (t) => 2.4 * (1 - t) + 0.5,
      ),
    );
    m.do(T2, [
      [0.66, V.l, 255],
      [0.4, V.s, 255],
      [0.12, V.g, 255],
      [0, V.t, 255],
    ]);
    m.phu(35, ty - 6, D[2]);
    m.phu(39, ty - 1, D[1]);
    m.phu(40, ty - 1, D[2]);
    // ba chuỗi ngọc trai đung đưa theo nhịp 4 khung
    for (let c = 0; c < 3; c++)
      for (let q = 1; q <= 4; q++) {
        const x = 36 - c * 4 - q * 1.6;
        const y = ty + 3 + q * 3 + sin((k / 4) * PI * 2 + q * 0.6 + c) * q * 0.55;
        m.phu(x, y, q === 4 ? D[2] : V.l);
        m.phu(x + 1, y, q === 4 ? D[1] : 0xe8d8d0);
        m.phu(x, y + 1, q === 4 ? D[3] : 0xb89c98);
      }
    return m;
  }
  // TRÚNG: xuyên một lỗ kim, mẫu đơn nở (4-6), rụng cánh (7-8)
  const t = k - 4;
  const no = [0.35, 0.8, 1, 1, 0.9][t];
  if (t === 0) {
    const T = new Truong(m.w, m.h);
    T.net(
      [
        [tx - 30 + t * 14, ty],
        [tx + 22, ty],
      ],
      (u) => 2.2 * sin(PI * u) * (1 - t * 0.25),
    );
    m.do(T, [
      [0.5, V.l, 255],
      [0, V.s, 235],
    ]);
  }
  for (let lop = 2; lop >= 0; lop--) {
    const n = 5 + lop * 2;
    for (let i = 0; i < n; i++) {
      const g = (i / n) * PI * 2 + lop * 0.5;
      const rung = t >= 3 && bam(i, lop, 6) > 0.28 ? t - 2 : 0;
      if (t === 4 && !rung) continue;
      const r = (5 + lop * 5.4) * no + rung * 7;
      const [x, y0] = doi(tx, ty, g, r);
      const y = y0 + rung * rung * 2.5;
      const a = [255, 255, 255, 235, 150][t];
      const [dai, rg] = [5.6 * no, 4.4 * no];
      const h = g + rung * 0.9;
      m.to((px, py) => {
        const u = ((px - x) * cos(h) + (py - y) * sin(h)) / dai;
        const v = (-(px - x) * sin(h) + (py - y) * cos(h)) / rg;
        const d = u * u + v * v;
        if (d > 1) return null;
        const c =
          d > 0.78
            ? D[3]
            : u > 0.42
              ? D[lop === 2 ? 1 : 0]
              : u > -0.1
                ? D[lop ? 2 : 1]
                : D[2 + (lop > 0)];
        return [c, a];
      });
    }
  }
  if (t < 4)
    for (let i = 0; i < 7; i++) m.phu(...doi(tx, ty, i * 0.9, i ? 2 : 0), i % 2 ? V.s : V.l, 255);
  for (let i = 0; i < 12; i++) {
    const [x, y] = doi(tx, ty, bam(i, 61) * 6.3, 8 + t * (3 + bam(i, 62) * 3));
    m.phu(x, y, i % 2 ? V.s : V.g, 230 - t * 35);
  }
  return m;
}

/** HU-08 Thực Giáp Phi Tán: hất nắm BỘT GỈ từ lòng tay; bụi bò lan, đàn bọ ăn sắt bò trong bụi, mảnh giáp sủi bọt thủng dần. */
function thucGiapPhiTan(k) {
  const m = new Man(124, 172);
  const [ox, oy] = [4, 86];
  const G = [0xf4cc84, 0xd88c3c, 0x9a4e20, 0x5a2a18];
  const X = [0xeaf59a, 0x9cb83c, 0x54701c];
  const xa = [34, 66, 94, 110, 114, 116, 118, 118][k];
  const mo = [1, 1, 1, 1, 0.9, 0.7, 0.45, 0.2][k];
  // mây bột: nhiễu hai tầng, mép rách, đặc ở mặt trước, để hở dần từ phía người ném
  m.to((x, y) => {
    const dx = x - ox;
    const dy = y - oy;
    const r = hypot(dx, dy);
    const g = abs(atan2(dy, dx));
    const mep = 0.78 * (1 + 0.12 * sin(r * 0.12));
    const bien = xa - 15 * nhieu(atan2(dy, dx) * 9 + 20, k * 0.5, 6) - 5 * nhieu(x / 4, y / 4, 7);
    if (r < 14 || r > bien || g > mep) return null;
    const truoc = 1 - (bien - r) / 74;
    const v =
      nhieu((x - k * 5) / 13, y / 11, 1) * 0.62 +
      nhieu((x - k * 7) / 5, y / 5, 2) * 0.38 +
      truoc * 0.34 -
      (g / mep) ** 3 * 0.42 -
      max(0, k - 3) * 0.045;
    if (v < 0.52) return null;
    const c = v > 0.9 ? G[0] : v > 0.76 ? G[1] : v > 0.62 ? G[2] : G[3];
    return [c, (v > 0.76 ? 225 : v > 0.62 ? 190 : 120) * mo];
  });
  // ba mảnh giáp bị ăn: khoét lỗ theo thời gian, mép lỗ sủi bọt vàng xanh
  for (const [i, x0, y0, g] of [
    [0, 72, 58, 0.3],
    [1, 92, 92, -0.4],
    [2, 66, 116, 0.7],
  ]) {
    if (k < 2 || k > 6) continue;
    const y1 = y0 + (k - 2) * 1.5;
    m.to((x, y) => {
      const u = (x - x0) * cos(g) + (y - y1) * sin(g);
      const v = -(x - x0) * sin(g) + (y - y1) * cos(g);
      if (abs(u) > 8 || v < -9 || v > 9 - abs(u) * 0.55) return null;
      const an = nhieu(u / 3.4 + 9, v / 3.4 + 9, i + 3) + 0.02;
      const ng = (k - 1.4) * 0.145;
      if (an < ng) return null;
      if (an < ng + 0.09) return [k % 2 ? X[0] : X[1], 255];
      const vien = abs(u) > 6.8 || v < -7.8 || v > 7.6 - abs(u) * 0.55;
      return [vien ? 0x3c4454 : u < -1 ? 0xb8c2d0 : u < 3 ? 0x8a94a8 : 0x5e677c, 255];
    });
  }
  // bọ ăn sắt: mai tròn bóng, hai càng, sáu chân đổi nhịp, bò ra theo mặt bụi
  for (let i = 0; i < 9; i++) {
    const g = (bam(i, 71) - 0.5) * 1.3;
    const r = 20 + bam(i, 72) * 46 + k * 7;
    if (r > xa - 6 || k > 6) continue;
    const [x, y] = doi(ox, oy, g + sin(k * 1.3 + i) * 0.03, r);
    const a = 255 * min(1, mo + 0.2);
    for (const [q, c] of [
      [-1, 0],
      [0, 1],
      [1, 0],
    ])
      for (const b of [-1, 1]) m.phu(x + q * 2 + (((k + c) % 2) - 0.5), y + b * 3, 0x2a1410, a);
    for (let q = -3; q <= 3; q++)
      for (let p = -2; p <= 2; p++)
        if ((q / 3.4) ** 2 + (p / 2.5) ** 2 < 1)
          m.phu(x + q, y + p, p < 0 && q < 1 ? 0xf09a50 : p === 0 ? 0x4a1c14 : 0x8c3420, a);
    m.phu(x + 4, y - 1, 0x2a1410, a);
    m.phu(x + 4, y + 1, 0x2a1410, a);
    m.phu(x - 1, y - 1, 0xffe0b0, a);
  }
  // bọt khí độc nổi lên cuối chiêu
  if (k >= 3)
    for (let i = 0; i < 12; i++) {
      const x = 48 + bam(i, 81) * 60;
      const y = 54 + bam(i, 82) * 68 - (k - 3) * (3 + bam(i, 83) * 3);
      const r = 1.4 + ((k + i) % 3) * 0.9;
      const T = new Truong(m.w, m.h);
      T.net(cung(x, y, r, r, 0, PI * 2, 20), () => 0.75);
      m.do(T, [[0, i % 3 ? X[1] : X[0], 230 - (k - 3) * 38]]);
      m.phu(x - r * 0.4, y - r * 0.4, 0xffffff, 200 - (k - 3) * 35);
    }
  return m;
}

/** HU-09 Phi Kiếm Tam Liên: BA phi kiếm khác nhau (vàng, bạc, đồng đỏ) nối bằng sợi chỉ khí, bay lệch nhịp thành quạt hẹp. */
function phiKiemTamLien(k) {
  const m = new Man(196, 176);
  const [ox, oy] = [4, 88];
  const K = [
    { g: 0, tre: 0, L: 50, r: 2.7, v: [0xffffff, 0xffe99a, 0xe8a830, 0x90560e], chuoi: 0x7a2418 },
    {
      g: -0.36,
      tre: 0.8,
      L: 42,
      r: 2.2,
      v: [0xffffff, 0xdce8f6, 0x8ea4c4, 0x46587c],
      chuoi: 0x24406a,
    },
    {
      g: 0.36,
      tre: 1.6,
      L: 42,
      r: 2.2,
      v: [0xfff4e4, 0xffbc8c, 0xd4683c, 0x7a2c1c],
      chuoi: 0x3c4a28,
    },
  ];
  const mui = K.map((q) => {
    const t = k - q.tre;
    return t < 0 ? null : { t, d: min(160, 54 + t * 34), qua: 54 + t * 34 - 160 };
  });
  // sợi chỉ khí nối ba chuôi: rung như dây đàn
  const chuoi = mui.map((p, i) => p && p.qua < 20 && doi(ox, oy, K[i].g, p.d - K[i].L));
  for (const [a, b] of [
    [1, 0],
    [0, 2],
  ])
    if (chuoi[a] && chuoi[b]) {
      const [p, q] = [chuoi[a], chuoi[b]];
      const giua = [(p[0] + q[0]) / 2 - 12, (p[1] + q[1]) / 2 + (k % 2 ? 3 : -3)];
      const T = new Truong(m.w, m.h);
      T.net(cong(p, giua, q), () => 0.8);
      m.do(T, [[0, 0xfff2c0, 200]]);
    }
  K.forEach((q, i) => {
    const p = mui[i];
    if (!p) return;
    const [x, y] = doi(ox, oy, q.g, p.d);
    if (p.qua < 20) {
      // đuôi khí riêng từng thanh: vàng = dải thẳng, bạc = hai sợi xoắn, đồng = đốm lửa rèn
      const goc = p.d - q.L;
      if (i === 0) {
        const T = new Truong(m.w, m.h);
        T.net(
          [doi(ox, oy, q.g, max(12, goc - 46)), doi(ox, oy, q.g, goc + 8)],
          (t) => 4.2 * t,
          (t) => t,
        );
        m.do(T, [
          [0.6, q.v[1], 230],
          [0.3, q.v[2], 180],
          [0, q.v[3], 100],
        ]);
      } else if (i === 1)
        for (const b of [-1, 1]) {
          const T = new Truong(m.w, m.h);
          const n = 40;
          T.net(
            Array.from({ length: n }, (_, j) => {
              const [a, c] = doi(ox, oy, q.g, max(12, goc - (j / n) * 44));
              const l = sin(j * 0.36 + k * 1.4) * 4 * b * (j / n + 0.2);
              return [a - sin(q.g) * l, c + cos(q.g) * l];
            }),
            (t) => 1.3 * (1 - t),
          );
          m.do(T, [
            [0.3, q.v[1], 240],
            [0, q.v[2], 190],
          ]);
        }
      else
        for (let j = 0; j < 22; j++) {
          const [a, c] = doi(
            ox,
            oy,
            q.g + (bam(j, k) - 0.5) * 0.1 * (j / 9),
            max(10, goc - j * 2.1),
          );
          m.phu(a, c, q.v[j % 3], 250 - j * 9);
          if (j < 9) m.phu(a - 1, c, q.v[2], 200);
        }
      m.kiem(
        x,
        y,
        q.g,
        q.L,
        q.r,
        { sang: q.v[1], giua: q.v[0], toi: q.v[2], chan: q.v[3], chuoi: q.chuoi },
        p.qua > 0 ? 255 * (1 - p.qua / 26) : 255,
      );
      if (p.t % 2 < 1) m.sao(x, y, 3, q.v[1], q.v[0]);
    } else {
      // điểm trúng: hoa kiếm tám cánh dài ngắn xen nhau, xoay theo từng thanh, nở rồi rỗng ruột dần
      const t = (p.qua - 20) / 34;
      const T = new Truong(m.w, m.h);
      for (let j = 0; j < 8; j++) {
        const g = q.g + (j / 8) * PI * 2 + i * 0.25;
        const xa = (j % 2 ? 9 : 17) * em(-0.6, 1, t);
        T.net(
          [doi(x - 6, y, g, 1 + t * 5), doi(x - 6, y, g, 3 + t * 3 + xa)],
          (u) => 2.4 * (1 - u) * kep(1.25 - t * 0.35),
        );
      }
      m.do(
        T,
        [
          [0.45, q.v[0], 255],
          [0.15, q.v[1], 245],
          [0, q.v[2], 215],
        ],
        kep(1.3 - t * 0.35),
      );
      for (let j = 0; j < 9; j++)
        m.phu(
          ...doi(x - 6, y, j * 0.7 + i, 8 + t * 6 + bam(j, i) * 5),
          q.v[1 + (j % 2)],
          240 - t * 60,
        );
    }
  });
  return m;
}

/** HU-88 Tâm Kiếm Vô Hình: không thấy kiếm: con mắt NHẮM, cánh hoa rơi bỗng đứt đôi, rồi một khe mực đen rạch không gian. */
function tamKiemVoHinh(k) {
  const m = new Man(272, 64);
  const [ox, oy] = [6, 32];
  const M = { l: 0xffffff, s: 0xe6e0f2, g: 0xa49cc4, t: 0x4c4470, v: 0x14101f };
  const V = 0xf0cc70;
  // tâm nhãn: một nét mi nhắm, vầng tròn mảnh (khung 0-2), hé thành vệt vàng ở khung 2
  if (k <= 3) {
    const mo = [0.8, 1, 1, 0.45][k];
    const T = new Truong(m.w, m.h);
    T.net(
      cong([ox + 4, oy - 3], [ox + 16, oy + 8], [ox + 28, oy - 3]),
      (t) => 0.7 + 1.3 * sin(PI * t),
    );
    for (let i = 0; i < 5; i++) {
      const t = (i + 0.5) / 5;
      const [x, y] = [ox + 4 + 24 * t, oy - 3 + 11 * 2 * t * (1 - t)];
      T.net(
        [
          [x, y],
          [x + (t - 0.5) * 7, y + 6],
        ],
        (u) => 0.95 - u * 0.4,
      );
    }
    m.do(
      T,
      [
        [0.3, M.v, 255],
        [0, M.t, 230],
      ],
      mo,
    );
    const H = new Truong(m.w, m.h);
    H.net(
      cung(ox + 16, oy, 19, 19, -PI / 2, -PI / 2 + PI * 2 * [0.35, 0.75, 1, 1][k], 90),
      () => 0.8,
    );
    m.do(H, [[0, k === 2 ? V : M.g, 230]], mo);
    if (k === 2) m.sao(ox + 16, oy + 2, 5, V, M.l);
  }
  // khe rạch: trước là đường xám gần như không thấy, rồi bật mở lõi mực viền trắng, rồi khép từng đoạn
  const mo = [0, 0, 0.18, 0.62, 1, 0.5, 0.2, 0][k];
  if (k === 1 || k === 2)
    for (let x = ox + 34; x < 266; x += k === 1 ? 6 : 3) m.phu(x, oy, M.g, 120);
  if (mo > 0) {
    m.to((x, y) => {
      const t = (x - ox - 32) / 230;
      if (t < 0 || t > 1) return null;
      const lech = (nhieu(x / 17, 3, 8) - 0.5) * 5;
      const r = 9.5 * mo * sin(PI * t ** 0.75) ** 0.6 * (0.72 + nhieu(x / 6, 1, 9) * 0.5);
      if (k >= 5 && nhieu(x / 13, 7, 4) < (k - 4) * 0.27) return null;
      const d = abs(y - oy - lech);
      if (d > r + 1.6) return null;
      if (d > r) return [M.l, 255];
      if (d > r - 1.2) return [M.g, 255];
      // trong khe: đêm sao
      return bam(floor(x), floor(y), 5) > 0.975 ? [V, 255] : [d > r * 0.55 ? M.t : M.v, 255];
    });
  }
  // bóng kiếm rỗng: chỉ có đường viền trắng, lộ một thoáng đúng khung 3
  if (k === 3) {
    const vien = [
      [262, oy],
      [246, oy - 7],
      [150, oy - 7],
      [150, oy - 14],
      [145, oy - 14],
      [145, oy - 4],
      [118, oy - 4],
      [118, oy + 4],
      [145, oy + 4],
      [145, oy + 14],
      [150, oy + 14],
      [150, oy + 7],
      [246, oy + 7],
      [262, oy],
    ];
    const T = new Truong(m.w, m.h);
    T.net(vien, () => 0.9);
    m.do(T, [[0, V, 255]]);
  }
  // cánh hoa trắng rơi: nguyên ở khung 0-2, từ khung 3 đứt đôi, hai nửa trôi ngược nhau
  for (let i = 0; i < 12; i++) {
    const x = 52 + i * 17.5 + bam(i, 91) * 8;
    const y = oy - 18 + bam(i, 92) * 26 + min(k, 3) * 3.2;
    const g = bam(i, 93) * 3 + k * 0.35;
    const cat = k >= 3 ? (k - 2) * 2.3 : 0;
    const a = [150, 230, 255, 255, 240, 190, 120, 50][k];
    m.to((px, py) => {
      const nua = py < y ? -1 : 1;
      const u0 = px - x - nua * cat * 0.5;
      const v0 = py - y - nua * cat;
      if (cat && v0 * nua < 0) return null;
      const u = (u0 * cos(g) + v0 * sin(g)) / 4.6;
      const v = (-u0 * sin(g) + v0 * cos(g)) / 2.9;
      const d = u * u + v * v;
      if (d > 1) return null;
      return [d > 0.7 ? M.g : u > 0.3 ? 0xffc8d8 : M.l, a];
    });
  }
  return m;
}

/**
 * HU-09, bản cho game: máy chủ bắn BA viên đạn rời (quạt hẹp), nên mỗi tờ chỉ vẽ MỘT phi kiếm, mũi ở neo (92, 32). Khung 0-3 bay (lặp khít nhịp 4): dải khí thẳng
 * của kiếm vàng, hai sợi bạc xoắn quanh, đốm lửa đồng đỏ rơi lại; khung 4-8 trúng: hoa kiếm tám cánh nở rồi rỗng ruột.
 */
function phiKiemDon(k) {
  const m = new Man(124, 64);
  const [tx, ty] = [92, 32];
  const V = [0xffffff, 0xffe99a, 0xe8a830, 0x90560e];
  const B = [0xdce8f6, 0x8ea4c4];
  const D = [0xffbc8c, 0xd4683c];
  if (k < 4) {
    const goc = tx - 50; // chuôi
    const T = new Truong(m.w, m.h);
    T.net([[3, ty], [goc + 8, ty]], (t) => 4 * t, (t) => t); // prettier-ignore
    m.do(T, [
      [0.6, V[1], 230],
      [0.3, V[2], 180],
      [0, V[3], 100],
    ]);
    for (const b of [-1, 1]) {
      const T2 = new Truong(m.w, m.h);
      const ds = Array.from({ length: 40 }, (_, j) => [goc - j, ty + sin(j * 0.36 - (k / 4) * PI * 2) * 4.6 * b * (j / 40 + 0.3)]); // prettier-ignore
      T2.net(ds, (t) => 1.2 * (1 - t) + 0.2);
      m.do(T2, [
        [0.3, B[0], 235],
        [0, B[1], 180],
      ]);
    }
    // đốm lửa trôi ngược: mỗi khung lùi một phần tư quãng nên khung 3 nối khít khung 0
    for (let j = 0; j < 8; j++) {
      const u = (j * 5 + (k / 4) * 40) % 40;
      m.phu(goc - u, ty + (bam(j, 3) - 0.5) * (6 + u * 0.4), D[j % 2], 250 - u * 5);
    }
    m.kiem(tx, ty, 0, 50, 2.7, { sang: V[1], giua: V[0], toi: V[2], chan: V[3], chuoi: 0x7a2418 }, 255); // prettier-ignore
    if (k % 2 === 0) m.sao(tx, ty, 3, V[1], V[0]);
    return m;
  }
  const t = (k - 4) / 4;
  const mo = [1, 1, 0.85, 0.6, 0.32][k - 4];
  const T = new Truong(m.w, m.h);
  for (let j = 0; j < 8; j++) {
    const g = (j / 8) * PI * 2 + 0.2;
    const xa = (j % 2 ? 9 : 17) * em(-0.8, 0.7, t);
    T.net([doi(tx, ty, g, 1 + t * 9), doi(tx, ty, g, 4 + t * 7 + xa)], (u) => 2.6 * (1 - u) * (1.25 - t * 0.4)); // prettier-ignore
  }
  m.do(T, [[0.45, V[0], 255], [0.15, V[1], 245], [0, V[2], 215]], mo); // prettier-ignore
  // mảnh sáng ba màu vàng, bạc, đồng văng ra
  for (let j = 0; j < 12; j++)
    m.phu(
      ...doi(tx, ty, j * 0.55, 7 + t * 14 + bam(j, 1) * 6),
      [V[1], B[0], D[0]][j % 3],
      245 * mo,
    );
  return m;
}

/** Mã -> cỡ khung, số khung, neo người dùng, hàm vẽ riêng, chú thích trang duyệt. */
export const HU_KIM = {
  "HU-01": {
    w: 84,
    h: 112,
    so_khung: 7,
    neo: [4, 56],
    ve: ungTrao,
    chu_thich:
      "Ưng Trảo (Kim, cone): VẼ RIÊNG, 7 khung: móng chim ưng vàng sà xuống, xoè, quắp lại, cào ba rãnh về phía mình; lông vũ và cát nóng rơi",
  },
  "HU-03": {
    w: 104,
    h: 144,
    so_khung: 7,
    neo: [4, 72],
    ve: bachKimTrao,
    chu_thich:
      "Bạch Kim Trảo (Kim, cone): VẼ RIÊNG, 7 khung: năm vuốt bạch kim rạch từ trên xuống, mảnh kim loại văng, năm rãnh đỏ rỉ máu lâu khép",
  },
  "HU-04": {
    w: 232,
    h: 56,
    so_khung: 7,
    neo: [6, 28],
    ve: thanhVanKiemKhi,
    chu_thich:
      "Thanh Vân Kiếm Khí (Kim, line): VẼ RIÊNG, 7 khung: ngón tay kết ấn, đạo kiếm khí xanh rẽ biển mây, mây cuộn dạt hai bên rồi tan",
  },
  "HU-05": {
    w: 118,
    h: 176,
    so_khung: 8,
    neo: [4, 88],
    ve: thuThuyKiemAnh,
    chu_thich:
      "Thu Thủy Kiếm Ảnh (Kim, cone): VẼ RIÊNG, 8 khung: ba lưỡi nước hồ thu mỏng chém nối nhau, vạch phản chiếu, gợn sóng, lá phong đỏ chao",
  },
  "HU-06": {
    w: 240,
    h: 296,
    so_khung: 8,
    neo: [34, 148],
    ve: vanKiemQuyTong,
    chu_thich:
      "Vạn Kiếm Quy Tông (Kim, fan): VẼ RIÊNG, 8 khung: kiếm luân mười hai thanh mở quanh người, ba đợt phi kiếm phóng xoè, cắm đất, tan bụi vàng",
  },
  "HU-07": {
    w: 120,
    h: 92,
    so_khung: 9,
    neo: [78, 42],
    pha: { bay: [0, 3], trung: [4, 8] },
    ve: kimThoaXuyenTam,
    chu_thich:
      "Kim Thoa Xuyên Tâm (Kim, bolt): VẼ RIÊNG, 4 khung bay + 5 khung trúng: trâm vàng đầu phượng tua ngọc trai, trúng thì mẫu đơn đỏ nở rồi rụng cánh",
  },
  "HU-08": {
    w: 124,
    h: 172,
    so_khung: 8,
    neo: [4, 86],
    ve: thucGiapPhiTan,
    chu_thich:
      "Thực Giáp Phi Tán (Kim, cone): VẼ RIÊNG, 8 khung: bột gỉ hất ra, đàn bọ ăn sắt bò trong bụi, ba mảnh giáp sủi bọt thủng dần, khí độc nổi lên",
  },
  "HU-09": {
    w: 196,
    h: 176,
    so_khung: 8,
    neo: [4, 88],
    ve: phiKiemTamLien,
    u: {
      ten: "bản cho game: mỗi viên đạn một kiếm",
      w: 124,
      h: 64,
      so_khung: 9,
      neo: [92, 32],
      pha: { bay: [0, 3], trung: [4, 8] },
      ve: phiKiemDon,
      chu_thich:
        "Trong game chiêu bắn ba viên đạn rời, nên mỗi viên một phi kiếm vàng quấn hai sợi khí bạc, đốm lửa đồng rơi sau (4 khung bay lặp) + hoa kiếm khi trúng (5 khung)",
    },
    chu_thich:
      "Phi Kiếm Tam Liên (Kim, bolt): VẼ RIÊNG, 8 khung: ba phi kiếm vàng, bạc, đồng đỏ lệch nhịp, đuôi khí khác nhau, nối bằng sợi chỉ khí",
  },
  "HU-88": {
    w: 272,
    h: 64,
    so_khung: 7,
    neo: [6, 32],
    ve: tamKiemVoHinh,
    chu_thich:
      "Tâm Kiếm Vô Hình (Kim, line): VẼ RIÊNG, 7 khung: mắt nhắm, cánh hoa rơi bỗng đứt đôi, khe mực đen rạch không gian, kiếm chỉ lộ viền một thoáng",
  },
};
