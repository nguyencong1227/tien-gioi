// HIỆU ỨNG RIÊNG TỪNG CHIÊU, HỆ LÔI + ÂM (QUYET_DINH_M3 mục 96.2, #2380). Quy ước như `hu-kim.mjs`: mỗi chiêu một hàm vẽ, một bố cục,
// một nhịp, một bảng màu, lấy ý từ tên và mô tả chiêu trong `shared/`; cỡ khung theo TẦM THẬT, `neo` = chỗ người dùng, hướng PHẢI;
// chiêu giáng xuống đất và chiêu cắm trụ: `neo` = tâm vùng.
import { bam, cong, cung, doi, kep, khuc, Man, net, nhieu, Truong } from "./but.mjs";

const { PI, cos, sin, hypot, max, min, floor, abs, sqrt } = Math;
const VANG = 0.618034;

/** Đường sét gãy khúc từ `a` tới `b`: `n` khúc, lệch ngang tối đa `lech`, `hat` đổi dáng. */
function gay(a, b, n, lech, hat) {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const L = hypot(dx, dy) || 1;
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const e = i === 0 || i === n ? 0 : (i % 2 ? 1 : -1) * (0.35 + bam(i, hat) * 0.65) * lech;
    return [a[0] + dx * t - (dy / L) * e, a[1] + dy * t + (dx / L) * e];
  });
}
/** Mờ dần `n` hàng trên cùng: thứ rơi từ ngoài khung vào không bị cắt ngang. */
function moTren(m, n) {
  for (let y = 0; y < n; y++) for (let x = 0; x < m.w; x++) m.data[(y * m.w + x) * 4 + 3] *= y / n;
  return m;
}
/** Bậc màu ba nấc: lõi, thân, quầng. */
const bac3 = (l, s, q, a = 255, aq = 150) => [
  [0.62, l, a],
  [0.3, s, a],
  [0, q, aq],
];

/** Ngọn lửa: chân tròn tại (x, y), cao `h`, nửa rộng `r`, ngọn vặn theo `pha`. */
function luaCuon(m, x, y, r, h, pha, mo) {
  m.to((px, py) => {
    const t = (y + r * 0.7 - py) / (h + r * 0.7);
    if (t < 0 || t > 1) return null;
    const truc = x + sin(t * 4.2 + pha) * r * 0.55 * t + t * r * 0.5;
    const rong = r * (t < 0.28 ? sqrt(1 - ((0.28 - t) / 0.28) ** 2) : ((1 - t) / 0.72) ** 1.15);
    const e = abs(px - truc) / max(0.6, rong);
    if (e > 1) return null;
    const n = max(e, t * 1.05);
    return [n < 0.42 ? 0xfff4c0 : n < 0.72 ? 0xffb040 : n < 0.9 ? 0xf0603c : 0xb82860, 250 * mo];
  });
}

/** HU-48 Lôi Đình Nhất Miết: lửa lòng dồn lên khoé MẮT, mắt mở, LIẾC một vệt, sét giáng nối nhau theo vệt liếc; người để lại vệt gió. */
function loiDinhNhatMiet(k) {
  const m = new Man(248, 124);
  const [mx, my, dat] = [32, 34, 100];
  // lửa lòng: sợi lửa từ ngực cuộn lên khoé mắt
  if (k < 2) {
    const [x, y, r] = [
      [18, 92, 13],
      [22, 66, 9],
    ][k];
    luaCuon(m, x, y, r, r * 2.6, 4, 1);
    for (let i = 0; i < 7; i++)
      m.sao(x - 9 + ((i * 7) % 19), y - 12 - i * 4.5, 1, 0xff9c3c, 0xfff4c0, 240);
  }
  // con mắt: khoé dài hất lên, tròng là tia sét đứng
  const mo = [0.12, 0.75, 1, 1, 0.8, 0.3, 0, 0][k];
  const am = [1, 1, 1, 1, 0.75, 0.4, 0, 0][k];
  if (mo) {
    const liec = k >= 2 ? 8 : -2;
    m.to((x, y) => {
      const u = (x - mx) / 23;
      if (abs(u) >= 1) return null;
      const giua = my - u * 3.5 - max(0, u) ** 3 * 3;
      const cao = 10.5 * mo * (1 - u * u) ** 0.9;
      const e = y - giua;
      if (abs(e) > cao + 1.6) return null;
      if (abs(e) > cao - 0.4) return [e < 0 ? 0x3c1450 : 0x8c3490, 255 * am];
      const r = hypot(x - mx - liec, e * 0.9);
      if (r < 7) {
        if (abs(x - mx - liec + (floor(e / 3) % 2 ? 1 : -1)) < 1.3) return [0xffffff, 255 * am];
        return [r > 5.6 ? 0x6c1c80 : 0xffc838, 255 * am];
      }
      return [e < -cao * 0.35 ? 0xd8c0f0 : 0xfff8ff, 250 * am];
    });
    // lửa cháy trên nửa mi ngoài, ngọn cao dần ra khoé
    for (let i = 0; i < 4; i++)
      luaCuon(
        m,
        mx + 3 + i * 6,
        my - 12 * mo - 2 + i * 1.6,
        3.4,
        (10 + i * 4) * (0.5 + mo / 2),
        k + i * 3,
        am,
      );
  }
  // vệt liếc: tia mảnh quét từ mắt xuống dọc đường trúng
  if (k >= 2 && k < 5) {
    const toi = [0.5, 1, 1][k - 2];
    net(
      m,
      khuc(cong([mx + 24, my + 2], [110, 58], [226, dat - 4]), [0, 0.2, 0.7][k - 2], toi),
      (t) => 0.5 + 1.6 * t,
      bac3(0xffffff, 0xffe070, 0xc870e8),
      [1, 1, 0.6][k - 2],
    );
  }
  // sét giáng: năm nhát, nhát sau xa hơn, tới sau hơn
  for (let i = 0; i < 5; i++) {
    const tuoi = k - 2.4 - i * 0.55;
    if (tuoi < 0 || tuoi > 2.6) continue;
    const x = 62 + i * 40;
    const mo2 = kep(1.25 - tuoi * 0.45);
    const ds = gay([x + 14 - i * 3, 4], [x, dat], 9, 7, i + 5);
    if (tuoi < 1.7) {
      const r = tuoi < 0.9 ? 3.4 : 1.5;
      net(m, ds, (t) => r * min(1, 0.15 + t * 3.4), bac3(0xffffff, 0xffdc5c, 0x9c48d8), mo2);
      for (const [q, h] of [
        [3, 1],
        [6, -1],
      ])
        net(
          m,
          gay(ds[q], [ds[q][0] + h * 15, ds[q][1] + 17], 4, 4, i * 3 + q),
          (t) => (r * 0.6 + 0.3) * (1 - t) + 0.3,
          bac3(0xffffff, 0xffdc5c, 0x9c48d8),
          mo2,
        );
    }
    // toé đất
    for (let j = 0; j < 7; j++) {
      const g = PI + (PI * (j + 0.5)) / 7;
      const L = 5 + tuoi * 6 + bam(i, j) * 6;
      net(
        m,
        [doi(x, dat, g, L * 0.5), doi(x, dat, g, L)],
        (t) => 1.5 * (1 - t) + 0.4,
        [[0, j % 2 ? 0xffe890 : 0xc870e8, 245]],
        mo2,
      );
    }
    net(
      m,
      cung(x, dat + 2, 8 + tuoi * 5, 3 + tuoi, 0, PI * 2),
      () => 1.1,
      [[0, 0x7c38b0, 200]],
      mo2,
    );
  }
  // người đã lướt đi: vệt gió vòng ra sau
  if (k >= 4)
    for (let i = 0; i < 4; i++)
      net(
        m,
        khuc(
          cong([26, 72 + i * 9], [6, 80 + i * 8], [10, 108 + i * 3], [54 + i * 10, 112 + i * 2]),
          (k - 4) * 0.2,
          0.5 + (k - 4) * 0.2,
        ),
        (t) => 1.5 * sin(PI * t) + 0.3,
        [
          [0.4, 0xf4f0ff, 230],
          [0, 0xb8a0e0, 160],
        ],
        [1, 1, 0.8, 0.5][k - 4],
      );
  return m;
}

/** HU-49 Thiên La Lôi Cấm: NĂM trận nhãn cắm xuống, sợi sét kéo từ đó lên giữa trời đan thành LƯỚI vòm, trút xuống rồi để lại dấu sét. */
function thienLaLoiCam(k) {
  const m = new Man(248, 208);
  const [cx, cy] = [124, 128];
  const nhan = Array.from({ length: 5 }, (_, i) => {
    const g = PI / 2 + (i * 2 * PI) / 5;
    return [cx + cos(g) * 108, cy + sin(g) * 68];
  });
  const dinh = [cx, 22];
  const mo = [1, 1, 1, 1, 1, 0.75, 0.4, 0][k];
  /** Điểm trên vòm: đi từ nhãn `i` (thập phân) lên đỉnh theo `t`. */
  const vom = (i, t) => {
    const g = PI / 2 + (i * 2 * PI) / 5;
    const r = cos((t * PI) / 2);
    return [cx + cos(g) * 108 * r, cy + sin(g) * 68 * r - sin((t * PI) / 2) * (cy - dinh[1])];
  };
  const TIM = bac3(0xf8f0ff, 0xa88cff, 0x4c34c0, 255, 150);
  // vòng trận trên đất
  if (k >= 1 && k < 7)
    net(m, cung(cx, cy, 108, 68, 0, PI * 2, 120), () => 1.2, [[0, 0x5c48c8, 190]], mo);
  // năm sợi chính + mắt lưới
  const len = [0, 0.4, 0.8, 1, 1, 1, 1, 0][k];
  if (len && mo) {
    for (let i = 0; i < 5; i++) {
      const ds = Array.from({ length: 15 }, (_, j) => {
        const [x, y] = vom(i, (j / 14) * len);
        const e = j && j < 14 ? (bam(i, j, k) - 0.5) * 7 : 0;
        return [x + e, y + e * 0.4];
      });
      net(m, ds, () => (k === 4 ? 2.5 : 1.9), TIM, mo);
    }
    for (const [v, tu] of [
      [0.25, 2],
      [0.5, 2],
      [0.75, 3],
    ]) {
      if (k < tu) continue;
      const ds = Array.from({ length: 41 }, (_, j) => {
        const [x, y] = vom(j / 8, v);
        // mắt lưới võng xuống giữa hai sợi chính
        return [x + (bam(j % 40, v * 40, k) - 0.5) * 3, y + sin((PI * (j % 8)) / 8) * 7];
      });
      net(m, ds, () => 1.2, TIM, mo * 0.9);
    }
    if (k >= 3) m.sao(dinh[0], dinh[1], 9, 0xa88cff, 0xffffff, 255 * mo);
  }
  // lưới trút sét: từ mắt lưới đánh xuống đất trong vòng
  if (k === 4 || k === 5)
    for (let i = 0; i < 9; i++) {
      const g = i * 2.4;
      const r = sqrt((i + 0.4) / 9) * 0.82;
      const [x, y] = [cx + cos(g) * 100 * r, cy + sin(g) * 62 * r];
      if (k === 4)
        net(
          m,
          gay([x * 0.7 + cx * 0.3, y - 62 + r * 20], [x, y], 6, 5, i),
          (t) => 0.8 + t * 1.3,
          bac3(0xffffff, 0xd0c4ff, 0x6c50e0),
        );
      net(m, cung(x, y, 7, 3.6, 0, PI * 2), () => 1, [[0, 0xd0c4ff, 235]], k === 4 ? 1 : 0.7);
    }
  // dấu sét ở lại: ngòi chớp nhỏ trong vòng tròn
  if (k >= 5)
    for (let i = 0; i < 9; i++) {
      const g = i * 2.4;
      const r = sqrt((i + 0.4) / 9) * 0.82;
      const [x, y] = [cx + cos(g) * 100 * r, cy + sin(g) * 62 * r - 6];
      net(
        m,
        [
          [x + 3, y - 7],
          [x - 3, y + 0.5],
          [x + 2, y + 0.5],
          [x - 2, y + 7],
        ],
        () => 1.3,
        [[0, 0xf0e8ff, 250]],
        [1, 1, 0.7][k - 5],
      );
    }
  // năm trận nhãn: cọc linh khí rơi rồi cắm
  nhan.forEach(([x, y], i) => {
    const roi = k === 0 ? 26 + i * 9 : 0;
    const a = 255 * (k === 7 ? 0.6 : 1);
    m.to((px, py) => {
      const v = (py - (y - roi)) / 1;
      if (v > 5 || v < -20) return null;
      const r = v > -13 ? 4.2 * ((5 - v) / 18) + 0.4 : 4.6 * ((v + 20) / 7);
      if (abs(px - x) > r) return null;
      return [abs(px - x) > r - 1 ? 0x34248c : px < x ? 0xe8e0ff : 0x8c74f0, a];
    });
    if (k === 0)
      net(
        m,
        [
          [x, y - roi - 48],
          [x, y - roi - 20],
        ],
        (t) => 2 * t,
        [[0, 0xa88cff, 170]],
      );
    if (k === 1) net(m, cung(x, y + 3, 13, 6, 0, PI * 2), () => 1.5, [[0, 0xe8e0ff, 240]]);
  });
  return m;
}

/** HU-50 Chưởng Tâm Lôi Bạo: NẮM TAY giữ sét (tia rỉ qua kẽ ngón), vỗ mở ra, nổ nhỏ rồi nổ thứ hai to GẤP ĐÔI. */
function chuongTamLoiBao(k) {
  const m = new Man(108, 144);
  const [ox, oy] = [4, 72];
  const SET = bac3(0xffffff, 0x7cf0ff, 0x1c70e0, 255, 170);
  // nắm tay: bốn đốt ngón xếp dọc, ngón cái gập ngang
  if (k < 3) {
    const x = [14, 20, 34][k];
    if (k < 2) {
      for (let i = 0; i < 8; i++) {
        const g = -1.5 + i * 0.43;
        net(
          m,
          gay(
            doi(x + 8, oy, g, 8),
            doi(x + 8, oy, g, 19 + k * 9 + bam(i, k) * 6),
            4,
            3.5,
            i + k * 9,
          ),
          (t) => 1.7 * (1 - t) + 0.4,
          SET,
        );
      }
      m.to((px, py) => {
        const u = (px - x) / 12;
        const v = (py - oy) / 13;
        if (u < -1 || u > 1.05 || abs(v) > 1) return null;
        const d = floor((v + 1) * 2);
        const tv = ((v + 1) * 2) % 1;
        const bien = 0.72 + 0.3 * sin(PI * tv);
        if (u > bien) return null;
        if (tv < 0.14 && u > -0.25) return [0xf0ffff, 255]; // kẽ ngón rỉ sét
        if (d === 2 && u < 0.35 && u > -0.7 && tv > 0.3) return [0xffd8b0, 255];
        return [u > bien - 0.2 ? 0xffe8c8 : u < -0.6 ? 0x9c5c50 : 0xe0a078, 255];
      });
    } else {
      // vỗ mở: cổ tay, lòng bàn tay, năm ngón xoè, tâm chưởng rực
      const T = new Truong(m.w, m.h).net(
        [
          [x - 26, oy],
          [x - 6, oy],
        ],
        () => 7,
      );
      T.cham(x, oy, 15, 1.4);
      m.do(T, [
        [0.3, 0xe0a078, 255],
        [0, 0x9c5c50, 255],
      ]);
      for (let i = 0; i < 5; i++) {
        const g = -1.15 + i * 0.575;
        net(m, [doi(x, oy, g, 10), doi(x, oy, g, i === 0 || i === 4 ? 24 : 30)], (t) => 3.4 - t, [
          [0.35, 0xffe0bc, 255],
          [0, 0x9c5c50, 255],
        ]);
      }
      m.do(new Truong(m.w, m.h).cham(x + 1, oy, 9, 1), [
        [0.45, 0xffffff, 255],
        [0.2, 0x7cf0ff, 255],
        [0, 0xe0a078, 255],
      ]);
    }
  }
  /** Một vụ nổ: gai sáng dài ngắn xen kẽ, vỡ dần từ trong ra. */
  const no = (x, r, n, q, mo, hat) => {
    m.to((px, py) => {
      const d = hypot(px - x, py - oy);
      const g = Math.atan2(py - oy, px - x);
      const xa = hypot(px - ox, py - oy);
      if (xa > 98 || abs(Math.atan2(py - oy, px - ox)) > 0.84) return null;
      const s = ((g / (2 * PI) + 1) * n) % 1;
      const i = floor((g / (2 * PI) + 1) * n) % n;
      const ria = r * (0.62 + 0.38 * bam(i, hat)) * (0.34 + 0.66 * (1 - abs(s - 0.5) * 2) ** 1.3);
      if (d > ria || d < ria * q) return null;
      const t = d / ria;
      return [t > 0.86 ? 0x1c70e0 : t > 0.62 ? 0x7cf0ff : t > 0.4 ? 0xf0ffff : 0xffffff, 250 * mo];
    });
  };
  if (k === 3) no(44, 24, 11, 0, 1, 2);
  if (k === 4) {
    no(44, 29, 11, 0.7, 0.7, 2);
    m.sao(60, oy, 12, 0x7cf0ff, 0xffffff);
  }
  if (k === 5) no(50, 48, 13, 0, 1, 5);
  if (k === 6) no(50, 48, 13, 0.66, 0.85, 5);
  // nổ xong: tia sét dài toé khỏi tâm, chẻ nhánh, đứt dần
  if (k >= 6)
    for (let i = 0; i < 5; i++) {
      const g = -0.62 + i * 0.31;
      const ds = gay(doi(ox, oy, g, k === 6 ? 34 : 56), doi(ox, oy, g, 95), 7, 3.6, i * 5);
      const mo = k === 6 ? 1 : 0.7;
      net(m, ds, (t) => 2.1 * (1 - t) + 0.4, SET, mo);
      net(
        m,
        gay(ds[3], doi(...ds[3], g + (i % 2 ? 0.8 : -0.8), 15), 3, 2.4, i),
        (t) => 1.2 * (1 - t) + 0.3,
        SET,
        mo,
      );
    }
  return m;
}

/** HU-51 Liên Châu Lôi: sét nảy qua NĂM kẻ, mỗi chặng là một CHUỖI HẠT võng; hạt trúng nhỏ dần theo từng lần nảy. */
function lienChauLoi(k) {
  const m = new Man(268, 116);
  const P = [
    [6, 60],
    [72, 34],
    [128, 82],
    [180, 36],
    [224, 78],
    [256, 48],
  ];
  const R = [0, 12, 10, 8.2, 6.6, 5.2];
  const hat = (x, y, r, a) =>
    m.to((px, py) => {
      const d = hypot(px - x, py - y) / r;
      if (d > 1) return null;
      const s = hypot(px - x + r * 0.35, py - y + r * 0.38) / r;
      return [
        s < 0.3
          ? 0xffffff
          : d > 0.84
            ? 0x0c4c6c
            : s < 0.75
              ? 0x9cfce0
              : s < 1.05
                ? 0x34c8b8
                : 0x1c84a0,
        a,
      ];
    });
  for (let i = 1; i <= 5; i++) {
    const tuoi = k - (i - 1);
    if (tuoi < 0) continue;
    const [a, b] = [P[i - 1], P[i]];
    const day = 1 - (i - 1) * 0.13;
    const mo = k >= 6 ? 0 : [1, 0.95, 0.8, 0.6, 0.5, 0.4][tuoi];
    const vong = cong(a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 20], b, undefined, 40);
    if (tuoi === 0)
      // chặng đang nảy: tia gãy khúc chạy dọc dây
      net(m, gay(a, b, 8, 8, i), () => 2.7 * day, bac3(0xffffff, 0x9cfce0, 0x1c9cc0));
    else if (mo) net(m, vong, () => 0.8, [[0, 0x5ce0d0, 220]], mo);
    // hạt nhỏ xâu trên dây, rơi lả tả ở khung cuối
    const n = 6;
    for (let j = 1; j < n && tuoi; j++) {
      const p = vong[floor((j / n) * 40)];
      const roi = k >= 6 ? 10 + bam(i, j) * 16 : 0;
      hat(
        p[0],
        p[1] + roi,
        (3 - (i - 1) * 0.22) * (k >= 6 ? 0.8 : 1),
        250 * (k >= 6 ? 0.8 : max(mo, 0.7)),
      );
    }
    // kẻ trúng: hạt lớn + gai chớp
    if (tuoi < 2)
      for (let j = 0; j < 8; j++) {
        const g = j * 0.785 + i;
        net(
          m,
          gay(doi(...b, g, R[i]), doi(...b, g, R[i] * (1.9 - tuoi * 0.3)), 3, 2.5, i + j),
          (t) => 1.6 * (1 - t) + 0.3,
          [[0, j % 2 ? 0xffffff : 0x5ce0d0, 240]],
        );
      }
    if (k < 6) hat(b[0], b[1], R[i], 255);
    else net(m, cung(...b, R[i] + 3, R[i] + 3, 0, PI * 2), () => 0.9, [[0, 0x5ce0d0, 200]]);
  }
  return m;
}

/** HU-52 Minh Ảnh Phúc Chưởng: bóng chạy sát đất, DỰNG lên thành bàn tay đen, ÚP xuống; vũng bóng tan, hơi lạnh còn lại. */
function minhAnhPhucChuong(k) {
  const m = new Man(104, 140);
  const [ox, oy, dat] = [4, 70, 96];
  const DEN = [
    [0.4, 0x0c0a18, 250],
    [0.18, 0x241c40, 240],
    [0, 0x5c7ca8, 190],
  ];
  // lưỡi bóng trườn từ chân người dùng
  if (k < 5) {
    const dai = [30, 52, 58, 56, 40][k];
    const T = new Truong(m.w, m.h).net(
      cong([ox, oy + 14], [ox + dai * 0.4, dat + 6], [ox + dai, dat]),
      (t) => 3 + t * (k ? 6 : 5),
    );
    T.nhan((x, y) => (nhieu(x / 5, y / 3, k) > 0.22 ? 1 : 0.3));
    m.do(T, DEN, [1, 1, 1, 0.9, 0.55][k]);
  }
  // bàn tay bóng nhìn nghiêng: cổ tay ở sau, ngón chúi xuống dần
  if (k >= 1 && k <= 3) {
    const up = [0, 0, 0.35, 0.85][k]; // 0 dựng đứng .. 1 úp sát
    const cao = [0, 62, 84, 50][k];
    const lon = [0, 0.7, 1, 1][k];
    const co = [46 + up * 6, dat - cao * 0.55];
    const T = new Truong(m.w, m.h);
    // cánh tay bóng từ vũng vươn lên rồi gập
    T.net(
      cong([44, dat + 2], [22, dat - cao * 0.9], [co[0] - 22, dat - cao * 0.82], co),
      (t) => (8 - t * 1.5) * lon,
    );
    T.cham(co[0] + 4, co[1], 16 * lon, 1.2);
    for (let i = 0; i < 5; i++) {
      const g0 = -1.25 + up * 0.75 + i * 0.36;
      const L = [24, 32, 35, 32, 22][i] * lon;
      const a = doi(co[0] + 4, co[1], g0, 11 * lon);
      const b = doi(...a, g0, L * 0.55);
      const c = doi(...b, g0 + 0.5 + up * 0.75, L * 0.6);
      T.net(
        cong(a, b, c),
        (t) => (6.4 - t * 4.6) * lon,
        () => 1.1,
      );
    }
    m.do(T, DEN);
  }
  // úp xuống: vũng bóng hình bàn tay loang, không có gió, không có tia
  if (k >= 4) {
    const q = [0.8, 1, 1.02, 0.95][k - 4];
    const T = new Truong(m.w, m.h);
    // bàn tay in bẹp trên đất: lòng bàn tay + năm ngón xoè về trước
    const bep = (g, r) => [46 + cos(g) * r * q, dat + sin(g) * r * 0.55 * q];
    for (let j = -8; j <= 8; j++) T.cham(46 + j * 0.9, dat, 13 * q, 1);
    for (let i = 0; i < 5; i++) {
      const g = [-1.45, -0.62, -0.08, 0.46, 1.1][i];
      T.net([bep(g, 12), bep(g, [32, 46, 50, 46, 38][i])], (t) => (6 - t * 2.6) * q);
    }
    if (k > 4) {
      const n = [0, 0.24, 0.46, 0.62][k - 4];
      T.nhan((x, y) => (nhieu(x / 5, y / 3.5, 7) > n ? 1 : 0));
    }
    m.do(
      T,
      [
        [0.5, 0x0c0a18, 245],
        [0.12, 0x241c40, 235],
        [0, 0x5c7ca8, 220],
      ],
      [1, 1, 0.9, 0.7][k - 4],
    );
    // hơi lạnh: sợi mảnh bốc thẳng, uốn rất nhẹ
    if (k > 4)
      for (let i = 0; i < 7; i++) {
        const x = 30 + i * 9.4;
        const y = dat - 4 - (k - 5) * 7 - bam(i, 3) * 6;
        const L = 16 + bam(i, 5) * 18;
        net(
          m,
          Array.from({ length: 20 }, (_, j) => [x + sin(j / 4 + i) * 2.4, y - (j / 19) * L]),
          (t) => 1.7 * sin(PI * (0.1 + t * 0.85)),
          [
            [0.45, 0xe0f4ff, 220],
            [0, 0x8cb0d0, 150],
          ],
          [0, 1, 0.9, 0.6][k - 4],
        );
      }
  }
  return m;
}

/** HU-53 Minh Vũ Lạc Hồn: kiếm hất lên, kiếm khí tản thành MƯA ĐEN rơi xiên khắp quạt; hạt chạm xuyên một LỖ nhỏ, máu rỉ dài ra. */
function minhVuLacHon(k) {
  const m = new Man(164, 244);
  const [ox, oy] = [6, 122];
  // nhát hất: lưỡi đen viền tím nhạt, mép trên tơi thành hạt
  if (k < 3) {
    const T = new Truong(m.w, m.h).net(
      cong(
        [ox + 4, oy + 24],
        [ox + 46, oy + 12],
        [ox + 40, oy - 34 - k * 6],
        [ox + 14, oy - 56 - k * 8],
      ),
      (t) => 7 * sin(PI * t) ** 0.8,
    );
    if (k) T.nhan((x, y) => (nhieu(x / 3, y / 5, 1) > k * 0.33 ? 1 : 0));
    m.do(
      T,
      [
        [0.45, 0x100c20, 255],
        [0.15, 0x3c3064, 250],
        [0, 0xb4a4e0, 220],
      ],
      [1, 1, 0.7][k],
    );
  }
  for (let i = 0; i < 74; i++) {
    const g = (((i * VANG) % 1) - 0.5) * 1.6 + (bam(i, 9) - 0.5) * 0.1;
    const r = 34 + sqrt((i + 0.5) / 74) * 108 + bam(i, 8) * 7;
    const [x, y] = doi(ox, oy, g, r);
    const cham = 1.6 + (r / 150) * 2.6 + bam(i, 2) * 1.1; // khung chạm: gần trước, xa sau
    const t = k - cham;
    if (t < 0 && t > -1.7) {
      // hạt mưa: kim đen xiên, mép tím sáng
      const h = -t * 44;
      const [px, py] = [x - h * 0.3, y - h];
      const L = 20 + bam(i, 5) * 9;
      const p0 = [px - L * 0.29, py - L];
      net(
        m,
        [
          [p0[0] + 1, p0[1]],
          [px + 1, py],
        ],
        (s) => 0.4 + s * 1.3,
        [[0, 0xb4a4e0, 230]],
      );
      net(m, [p0, [px, py]], (s) => 0.2 + s * s * 1.9, [[0, 0x100c20, 255]]);
    } else if (t >= 0) {
      const mo = k === 8 ? 0.62 : 1;
      if (t < 1)
        for (const b of [-1, 0, 1])
          net(m, [doi(x, y, -PI / 2 + b * 0.8, 3), doi(x, y, -PI / 2 + b * 0.8, 7)], () => 0.8, [
            [0, 0xb4a4e0, 235],
          ]);
      // lỗ kim + giọt máu bò xuống
      if (bam(i, 7) < 0.6 || t < 1.4) {
        const dai = min(6 + bam(i, 6) * 11, t * 4.2);
        net(
          m,
          [
            [x, y],
            [x + sin(i) * 1.2, y + dai],
          ],
          (s) => 0.8 + s * 0.9,
          [
            [0.3, 0xd82c3c, 250],
            [0, 0x7c1028, 240],
          ],
          mo,
        );
        m.phu(x, y, 0x100c20, 255 * mo);
        m.phu(x - 1, y, 0x100c20, 255 * mo);
        m.phu(x - 1, y - 1, 0xe89ca4, 235 * mo);
      }
    }
  }
  return moTren(m, 14);
}

/** HU-54 Hồn Phiên Tượng: cây PHIÊN ĐEN cắm giữa trận, rèm phiên xổ xuống; oan hồn chui khỏi phiên, lượn ra vồ rồi tan. */
function honPhienTuong(k) {
  const m = new Man(176, 172);
  const [cx, dat] = [88, 138];
  const roi = k === 0 ? 34 : 0;
  const mo = [1, 1, 1, 1, 1, 1, 1, 0.75, 0.38][k];
  // vòng âm khí dưới chân
  if (k)
    net(
      m,
      cung(cx, dat + 2, 34 + k * 5, 13 + k * 1.8, 0, PI * 2, 90),
      (t) => 1.1 + sin(t * 40 + k) * 0.7,
      [
        [0.5, 0xb8c8a0, 210],
        [0, 0x4c5c50, 180],
      ],
      mo * (1 - k * 0.07),
    );
  /** Oan hồn: đầu có hai hốc mắt, miệng há, đuôi thuôn; `g` hướng bay. */
  const hon = (duong, t, a, r) => {
    const n = duong.length - 1;
    const e = floor(kep(t) * n);
    const d = duong.slice(max(0, e - 20), e + 1);
    if (d.length < 3) return;
    net(
      m,
      d,
      (s) => 0.6 + s ** 1.5 * r * 0.86,
      [
        [0.5, 0xe4ecd0, 225],
        [0.2, 0xa4b890, 205],
        [0, 0x5c7460, 150],
      ],
      a,
    );
    const [x, y] = d.at(-1);
    const h = x >= cx ? 1 : -1;
    m.to((px, py) => {
      const [u, v] = [((px - x) * h) / r, (py - y) / (r * 1.12)];
      const q = hypot(u, v);
      if (q > 1) return null;
      if (
        hypot((u - 0.5) / 0.24, (v + 0.2) / 0.3) < 1 ||
        hypot((u + 0.16) / 0.24, (v + 0.2) / 0.3) < 1
      )
        return [0x141c18, 250 * a];
      if (hypot((u - 0.2) / 0.24, (v - 0.52) / 0.34) < 1) return [0x3c1420, 250 * a];
      return [q > 0.86 ? 0x7c9474 : v < -0.3 ? 0xfcfff0 : 0xdce8c8, 255 * a];
    });
    // hai tay vươn ra trước
    for (const b of [0.5, 1.1])
      net(
        m,
        cong(
          [x + h * r * 0.4, y + r * b],
          [x + h * r * 1.3, y + r * (b - 0.5)],
          [x + h * r * 2, y + r * b],
        ),
        (s) => 1.6 - s,
        [[0, 0xdce8c8, 230]],
        a,
      );
  };
  const D = [
    cong([cx, 58], [cx + 50, 14], [cx + 88, 52], [cx + 66, 96], 60),
    cong([cx, 62], [cx - 52, 22], [cx - 86, 56], [cx - 64, 100], 60),
    cong([cx, 82], [cx + 34, 82], [cx + 50, 128], [cx + 58, 142], 60),
    cong([cx, 78], [cx - 36, 74], [cx - 44, 126], [cx - 54, 144], 60),
  ];
  D.forEach((d, i) => {
    const t = (k - 2 - (i > 1 ? 1 : 0) + 0.3) / 4;
    if (t > 0.1 && k < 8) hon(d, t, k === 7 ? 0.6 : 1, i > 1 ? 6.5 : 8);
  });
  // cán phiên + đầu nhọn + xà ngang
  const y0 = 18 - roi;
  const y1 = dat + 4 - roi;
  m.to((x, y) => {
    if (y < y0 - 14 || y > y1) return null;
    if (y < y0) {
      const r = 3.6 * (1 - abs((y - (y0 - 6)) / 8));
      return abs(x - cx) < r ? [x < cx ? 0xd8dcc4 : 0x747c68, 255 * mo] : null;
    }
    if (abs(x - cx) < 2) return [x < cx - 0.6 ? 0x7c6c74 : 0x2c2430, 255 * mo];
    if (y > y0 + 3 && y < y0 + 7 && abs(x - cx) < 23)
      return [y < y0 + 4.2 ? 0x8c7c84 : 0x342a38, 255 * mo];
    return null;
  });
  // rèm phiên: xổ dần, gấu rách, phồng khi hồn chui ra
  const xo = [0.12, 0.6, 1, 1, 1, 1, 1, 1, 1][k];
  const top = y0 + 7;
  m.to((x, y) => {
    const v = (y - top) / (76 * xo);
    if (v < 0) return null;
    const phong = sin(v * 5 - k * 1.1) * 3 * v;
    const u = (x - cx - phong) / (17 + (k >= 2 && k < 6 ? 2.5 * sin(PI * kep(v)) : 0));
    if (abs(u) > 1) return null;
    const cot = floor((u + 1) * 4);
    if (v > 0.8 + bam(cot, 3) * 0.24 - abs((((u + 1) * 4) % 1) - 0.5) * 0.12) return null;
    if (abs(u) > 0.9) return [0x9ca884, 255 * mo];
    if (v < 0.05) return [0x9ca884, 255 * mo];
    // mặt quỷ mờ trên rèm: hai hốc mắt sáng + miệng
    const s = [0, 0, 1, 1, 1, 1, 0.6, 0.3, 0][k];
    if (s && hypot((abs(u) - 0.42) / 0.2, (v - 0.34 - abs(u) * 0.06) / 0.07) < 1)
      return [0xd4fc9c, 255 * mo * (0.4 + 0.6 * s)];
    if (s && abs(u) < 0.5 && abs(v - 0.56 - (abs((u * 6) % 1) - 0.5) * 0.05) < 0.018)
      return [0xa8d078, 255 * mo];
    const nep = sin(u * 7 + v * 4 - k);
    return [nep > 0.6 ? 0x3c3444 : nep < -0.6 ? 0x0c0a10 : 0x1c1822, 255 * mo];
  });
  // cắm xuống: đất nứt
  if (k === 1)
    for (let i = 0; i < 9; i++) {
      const g = i * 0.698 + 0.2;
      const p = [cx + cos(g) * 9, dat + 3 + sin(g) * 4];
      const q = [cx + cos(g) * 30, dat + 3 + sin(g) * 13];
      net(m, gay(p, q, 4, 3, i), (t) => 1.8 * (1 - t) + 0.4, [
        [0.4, 0xd4fc9c, 240],
        [0, 0x2c3828, 230],
      ]);
    }
  if (k === 0)
    for (const b of [-20, 0, 20])
      net(
        m,
        [
          [cx + b, 0],
          [cx + b, 14 + abs(b) * 0.3],
        ],
        (t) => 1.5 * t,
        [[0, 0x9ca884, 170]],
      );
  return k ? m : moTren(m, 20);
}

export const HU_LOI_AM = {
  "HU-48": {
    w: 248,
    h: 124,
    so_khung: 8,
    neo: [20, 100],
    ve: loiDinhNhatMiet,
    chu_thich:
      "Lôi Đình Nhất Miết (Lôi, line): VẼ RIÊNG: lửa lòng dồn lên khoé mắt, mắt mở, liếc một vệt là năm nhát sét giáng nối nhau ra xa; người đã lướt đi, để lại vệt gió",
  },
  "HU-49": {
    w: 248,
    h: 208,
    so_khung: 8,
    neo: [124, 128],
    ve: thienLaLoiCam,
    chu_thich:
      "Thiên La Lôi Cấm (Lôi, ground): VẼ RIÊNG: năm trận nhãn cắm xuống, sét kéo lên giữa trời đan thành lưới vòm, trút xuống rồi để lại dấu sét",
  },
  "HU-50": {
    w: 108,
    h: 144,
    so_khung: 8,
    neo: [4, 72],
    ve: chuongTamLoiBao,
    chu_thich:
      "Chưởng Tâm Lôi Bạo (Lôi, cone): VẼ RIÊNG: nắm tay giữ sét, tia rỉ qua kẽ ngón, vỗ mở ra nổ một tiếng rồi nổ tiếp to gấp đôi",
  },
  "HU-51": {
    w: 268,
    h: 116,
    so_khung: 7,
    neo: [6, 60],
    ve: lienChauLoi,
    chu_thich:
      "Liên Châu Lôi (Lôi, chain): VẼ RIÊNG: sét nảy qua năm kẻ như chuỗi hạt ngọc, mỗi lần nảy hạt nhỏ đi, cuối cùng đứt dây rơi hạt",
  },
  "HU-52": {
    w: 104,
    h: 140,
    so_khung: 8,
    neo: [4, 70],
    ve: minhAnhPhucChuong,
    chu_thich:
      "Minh Ảnh Phúc Chưởng (Âm, cone): VẼ RIÊNG: bóng trườn sát đất, dựng lên thành bàn tay đen rồi úp xuống; bóng tan mà hơi lạnh còn bốc lên",
  },
  "HU-53": {
    w: 164,
    h: 244,
    so_khung: 9,
    neo: [6, 122],
    ve: minhVuLacHon,
    chu_thich:
      "Minh Vũ Lạc Hồn (Âm, fan): VẼ RIÊNG: kiếm hất lên, kiếm khí tản thành mưa đen rơi xiên; hạt chạm xuyên một lỗ nhỏ, máu rỉ dài ra",
  },
  "HU-54": {
    w: 176,
    h: 172,
    so_khung: 9,
    neo: [88, 138],
    ve: honPhienTuong,
    chu_thich:
      "Hồn Phiên Tượng (Âm, totem): VẼ RIÊNG: cây phiên đen cắm giữa trận, rèm xổ xuống hiện mặt quỷ, oan hồn chui ra lượn quanh vồ kẻ lại gần",
  },
};
