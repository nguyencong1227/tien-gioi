// HIỆU ỨNG RIÊNG TỪNG CHIÊU, LÔ CUỐI: HU-89, 90, 92, 93 (QUYET_DINH_M3 mục 96.2, #2380). Quy ước như `hu-kim.mjs`: mỗi chiêu một hàm
// vẽ, một bố cục, một nhịp, một bảng màu, lấy ý từ tên và mô tả chiêu trong `shared/`; cỡ khung theo TẦM THẬT, `neo` = chỗ người dùng,
// hướng PHẢI; vùng đất / trận: `neo` = tâm vùng; trận lửa: `pha.lap` = khoảng khung lặp khép kín.
import {
  bam,
  cong,
  cung,
  dan,
  doi,
  giot,
  kep,
  khuc,
  Man,
  mang,
  moTren,
  net,
  nhieu,
  Truong,
} from "./but.mjs";

const { PI, cos, sin, hypot, max, min, floor, abs } = Math;

/** HU-89 Xích Luyện Đoạn Hồn: thanh ĐAO sắt nung đỏ chém MỘT nhát; vệt chém nguội dần từ trắng sang đỏ rồi thành vảy sắt đen nứt; HỒN bị cắt đôi. */
function xichLuyenDoanHon(k) {
  const m = new Man(134, 236);
  const [nx, ny] = [6, 118];
  const mo = [1, 1, 1, 1, 1, 1, 0.8, 0.32][k];
  // hồn: bóng trắng đuôi khói, đứng trong tầm chém
  const hon = (x, y, a, nua) => {
    const n = new Man(m.w, m.h);
    const than = [
      [x - 7, y - 30],
      [x, y - 36],
      [x + 7, y - 30],
      [x + 8, y - 20],
      [x + 14, y - 8],
      [x + 13, y + 12],
      [x + 9, y + 26],
      [x + 6, y + 36],
      [x + 13, y + 45],
      [x + 20, y + 44, 1],
      [x + 12, y + 53],
      [x + 1, y + 50],
      [x - 6, y + 38],
      [x - 8, y + 24],
      [x - 13, y + 10],
      [x - 14, y - 8],
      [x - 8, y - 20],
    ];
    mang(
      n,
      than,
      (u, v, e) => (e < 2.4 ? 0xa4c4ec : nhieu(u / 5, v / 7, 2) > 0.6 ? 0xd4e4fc : 0xf8fcff),
      0x4c6ca4,
    );
    for (const s of [-3, 3.4])
      n.do(new Truong(m.w, m.h).cham(x + s, y - 26, 2, 1), [[0, 0x24385c, 255]]);
    n.do(new Truong(m.w, m.h).cham(x, y - 19, k >= 3 ? 3 : 1.6, 1), [[0, 0x24385c, 255]]);
    dan(m, n, (u, v) => ((v - y - (u - x) * 0.35 < 0 ? -1 : 1) === nua || !nua ? a : 0));
  };
  const [hx, hy] = [88, 122];
  if (k <= 2) hon(hx, hy, [0.75, 0.9, 1][k] * 0.85, 0);
  else if (k < 7) {
    const u = k - 2;
    hon(hx - u * 2.4, hy - u * 5, (1 - u * 0.17) * 0.85, -1);
    hon(hx + u * 2.4, hy + u * 5, (1 - u * 0.17) * 0.85, 1);
  }
  // vệt chém: trăng khuyết một mép dày, nguội dần
  const G0 = -1.2;
  const G = [-1.2, -0.5, 1.18, 1.2, 1.2, 1.2, 1.2, 1.2][k];
  if (k >= 1) {
    const nguoi = [0, 0, 0, 0.3, 0.55, 0.8, 1, 1][k];
    const NHIET = [0xfffce4, 0xffdc64, 0xff8c28, 0xe0341c, 0x8c1418, 0x3c2428, 0x241c20];
    m.to((x, y) => {
      const r = hypot(x - nx, y - ny);
      const g = Math.atan2(y - ny, x - nx);
      if (g < G0 || g > G) return null;
      const t = (g - G0) / 2.4;
      const day = 21 * sin(PI * kep(0.04 + t * 0.92)) ** 0.8 * (k === 1 ? 0.7 : 1);
      const v = (117 - r) / max(0.5, day); // 0 mép ngoài .. 1 mép trong
      if (v < 0 || v > 1) return null;
      // vảy nứt: khi nguội, khe nứt còn đỏ rực; khung cuối bong thành mảnh
      const o = nhieu(x / 5, y / 5, 8);
      const nut = abs(o - 0.5) < 0.055;
      if (k === 6 && nhieu(x / 7, y / 7, 3) < 0.4) return null;
      if (k === 7 && nhieu(x / 7, y / 7, 3) < 0.56) return null;
      const h = kep(v * 0.62 + nguoi * 0.95 + (nhieu(x / 9, y / 9, 1) - 0.5) * 0.3 - 0.05);
      const c = nut && nguoi > 0.4 ? (k >= 6 ? 0xe0341c : 0xffa43c) : NHIET[min(6, floor(h * 6.4))];
      return [c, 255 * mo];
    });
  }
  // thanh đao nung: sống dày, mũi cong, vòng khoen
  if (k <= 2) {
    const g = [-1.32, -0.62, 1.08][k];
    const n = g + PI / 2;
    const P = (u, v, q) => [...doi(...doi(nx, ny, g, u), n, v), q];
    const C = new Man(m.w, m.h);
    net(C, [P(4, 0), P(30, 0)], () => 3, [
      [0.4, 0x8c4c34, 255],
      [0, 0x2c1410, 255],
    ]);
    for (let i = 0; i < 4; i++)
      net(C, [P(9 + i * 5.4, -3), P(12 + i * 5.4, 3)], () => 0.8, [[0, 0xd49c5c, 255]]);
    net(
      C,
      Array.from({ length: 20 }, (_, i) => P(1 + cos(i * 0.331) * 4, sin(i * 0.331) * 4)),
      () => 1,
      [[0, 0xe0b050, 255]],
    );
    mang(C, [P(29, -8), P(33, -8), P(33, 9), P(29, 9)], 0xe0b050, 0x2c1410);
    mang(
      C,
      [
        P(33, -5, 1),
        P(66, -6),
        P(88, -9),
        P(97, -15),
        P(108, -9, 1),
        P(104, 6),
        P(88, 13),
        P(60, 10),
        P(33, 6, 1),
      ],
      (x, y) => {
        const v = -(x - nx) * sin(g) + (y - ny) * cos(g);
        return v > 7 ? 0xfffce4 : v > 3 ? 0xffdc64 : v > -2 ? 0xff8c28 : 0xc42c1c;
      },
      0x641014,
    );
    dan(m, C);
  }
  // hoa lửa rèn bắn theo nhát chém + tia hồn ở chỗ đứt
  if (k >= 1 && k <= 5)
    for (let i = 0; i < 20; i++) {
      const g = G0 + (G - G0) * bam(i, 1);
      const [x, y] = doi(nx, ny, g, 88 + bam(i, k) * 32);
      const [a, b] = [x - (k - 1) * 4 * bam(i, 6), y + (k - 1) ** 2 * 1.3];
      if (a < 129 && b < 230 && b > 5)
        net(m, [[a, b], doi(a, b, g + 1.2, 3 + bam(i, 3) * 5)], (t) => 1.2 * (1 - t) + 0.3, [
          [0.4, 0xfffce4, 255],
          [0, 0xff8c28, 255],
        ]);
    }
  if (k === 3 || k === 4)
    for (let i = 0; i < 7; i++)
      giot(m, hx - 20 + i * 6.6, hy - 6 + i * 2.2 + (k - 3) * 8 + bam(i, 4) * 6, 1.9, PI / 2);
  return m;
}

/** HU-90 Thái Sơn Áp Đỉnh: BÓNG núi đè xuống trước, rồi cả ngọn núi năm chóp, đai mây rơi sập lên lưng kẻ đứng dưới; đất lún nứt vòng; núi vỡ thành đá. */
function thaiSonApDinh(k) {
  const m = new Man(192, 214);
  const [cx, dat] = [96, 156];
  const mo = [1, 1, 1, 1, 1, 1, 0.85, 0.34][k];
  const cao = [0, 104, 52, 0, 4, 0, 0, 0][k]; // đáy núi cách đất
  // bóng đổ loang dần
  const R = [30, 52, 72, 84, 84, 84, 78, 70][k];
  m.to((x, y) => {
    const d = hypot((x - cx) / R, (y - dat) / (R * 0.42));
    return d < 1 ? [0x1c1814, (k < 3 ? 112 : 95) * mo] : null;
  });
  // vết nứt lún: vòng gãy + tia
  if (k >= 3) {
    for (const r of [66, 88]) {
      const ds = Array.from({ length: 49 }, (_, i) => {
        const g = (i / 48) * PI * 2;
        const q = r * (1 + (bam(i % 48, r) - 0.5) * 0.09);
        return [cx + cos(g) * q, dat + 4 + sin(g) * q * 0.42];
      });
      for (let i = 0; i < 48; i++)
        if (bam(i, r + 1) > (r > 80 ? 0.45 : 0.15))
          net(
            m,
            [ds[i], ds[i + 1]],
            () => (r > 80 ? 1.2 : 1.9),
            [
              [0.4, 0x2c1c10, 255],
              [0, 0x5c4028, 255],
            ],
            mo,
          );
    }
    for (let i = 0; i < 14; i++) {
      const g = i * 0.4488 + 0.15;
      net(
        m,
        [0, 1, 2, 3].map((j) => {
          const q = 56 + j * 11;
          return [
            cx + cos(g + (bam(i, j) - 0.5) * 0.14) * q,
            dat + 4 + sin(g + (bam(i, j) - 0.5) * 0.14) * q * 0.42,
          ];
        }),
        (t) => 2 * (1 - t) + 0.4,
        [
          [0.4, 0x1c100c, 255],
          [0, 0x5c4028, 255],
        ],
        mo,
      );
    }
  }
  // kẻ bị đè: khom lưng chống đỡ, tới khi núi chạm thì chỉ còn bàn tay
  if (k <= 2) {
    const lun = [0, 3, 8][k];
    const y = dat + 6;
    const n = new Man(m.w, m.h);
    for (const s of [-1, 1]) {
      net(
        n,
        cong([cx + s * 5, y - 22 + lun], [cx + s * 14, y - 26 + lun], [cx + s * 11, y - 44 + lun]),
        () => 2.8,
        [
          [0.3, 0x5c88b8, 255],
          [0, 0x14202c, 255],
        ],
      );
      net(
        n,
        [
          [cx + s * 3, y - 8 + lun * 0.5],
          [cx + s * (7 + lun * 0.5), y - 3 + lun * 0.3],
          [cx + s * 6, y + 3],
        ],
        () => 2.8,
        [
          [0.3, 0x3c4458, 255],
          [0, 0x14202c, 255],
        ],
      );
      n.do(new Truong(m.w, m.h).cham(cx + s * 11, y - 46 + lun, 3, 1), [
        [0.3, 0xf0c49c, 255],
        [0, 0x5c3420, 255],
      ]);
    }
    mang(
      n,
      [
        [cx - 8, y - 25 + lun],
        [cx + 8, y - 25 + lun],
        [cx + 9, y - 6 + lun * 0.5],
        [cx - 9, y - 6 + lun * 0.5],
      ],
      (x) => (x < cx ? 0x6c9ccc : 0x4c78a8),
      0x14202c,
    );
    mang(
      n,
      [
        [cx, y - 41 + lun],
        [cx + 6, y - 35 + lun],
        [cx, y - 27 + lun],
        [cx - 6, y - 35 + lun],
      ],
      0xf0c49c,
      0x5c3420,
    );
    mang(
      n,
      [
        [cx - 7, y - 34 + lun],
        [cx, y - 44 + lun],
        [cx + 7, y - 34 + lun],
        [cx, y - 37 + lun],
      ],
      0x2c2028,
      0x0c0810,
    );
    dan(m, n);
  }
  // núi: năm chóp đá, sườn chia mặt sáng / tối theo sống núi, đai mây
  if (k >= 1 && k <= 5) {
    const y0 = dat + 10 - cao;
    const S = k === 3 ? 0.93 : 1; // nén khi chạm đất
    const H = (h) => y0 - h * S;
    const dinh = [
      [57, 70],
      [28, 62],
      [0, 46],
      [-28, 74],
      [-57, 140],
    ];
    const n = new Man(m.w, m.h);
    const X = 0.94; // bề ngang
    const vien = [
      [cx + 80, H(3), 1],
      [cx + 74, H(36)],
      [cx + 66, H(58)],
      [cx + 57, H(70)],
      [cx + 49, H(54)],
      [cx + 43, H(32)],
      [cx + 39, H(16)],
      [cx + 34, H(50)],
      [cx + 28, H(62)],
      [cx + 21, H(48)],
      [cx + 14, H(14)],
      [cx + 8, H(38)],
      [cx, H(46)],
      [cx - 7, H(38)],
      [cx - 13, H(13)],
      [cx - 19, H(56)],
      [cx - 28, H(74)],
      [cx - 36, H(56)],
      [cx - 40, H(22)],
      [cx - 45, H(76)],
      [cx - 51, H(127)],
      [cx - 57, H(140)],
      [cx - 66, H(120)],
      [cx - 75, H(56)],
      [cx - 81, H(3), 1],
      [cx - 58, H(-4)],
      [cx - 34, H(-9), 1],
      [cx - 12, H(-5)],
      [cx + 12, H(-11), 1],
      [cx + 40, H(-4)],
      [cx + 62, H(-6), 1],
    ];
    mang(
      n,
      vien.map(([x, y, q]) => [cx + (x - cx) * X, y, q]),
      (x1, y, e) => {
        const x = cx + (x1 - cx) / X;
        const h = (y0 - y) / S;
        const [px, ph] = dinh.reduce((a, b) => (abs(x - cx - b[0]) < abs(x - cx - a[0]) ? b : a));
        const song = px + sin(h / 9 + px) * 3 + (ph - h) * 0.03;
        const sang = x - cx < song;
        const o = nhieu(x / 8 + h / 26, h / 15, 5);
        if (h > ph - 13 + o * 9) return sang ? 0x94c464 : 0x4c8448; // cây trên chóp
        if (h < 3) return o > 0.5 ? 0x4c3828 : 0x38281c;
        if (h < 7 + nhieu(x / 5, 3, 9) * 15) return sang ? 0x6c9454 : 0x3c6440;
        if (e < 2.2 && sang) return 0xd4c4a4;
        return sang
          ? o > 0.6
            ? 0xb4a080
            : o > 0.36
              ? 0x98846c
              : 0x84705c
          : o > 0.55
            ? 0x64544c
            : 0x4c4040;
      },
      0x241814,
      255,
      1.3,
    );
    dan(m, n);
    for (const [h, w, d] of [
      [28, 56, 8],
      [62, 30, -44],
      [46, 22, 58],
    ]) {
      // dải mây: ba sợi thuôn dài so le, có cuộn ở đầu
      const T = new Truong(m.w, m.h);
      for (let j = 0; j < 4; j++) {
        const x0 = cx + (d - w) * X + j * w * 0.36 + sin(k + j) * 2;
        const y1 = H(h) + (j % 2 ? 4 : -3) + bam(j, h) * 2;
        T.net(
          cong(
            [x0 - 12, y1 + 2],
            [x0 + w * 0.3, y1 - 5],
            [x0 + w * 0.5, y1 + 4],
            [x0 + w * 0.95, y1],
          ),
          (t) => 0.6 + 3.6 * sin(PI * t) ** 1.3 + 1.6 * sin(t * 15 + j) ** 2 * sin(PI * t),
        );
      }
      m.do(T, [
        [0.42, 0xffffff, 240],
        [0.12, 0xc8d8e8, 230],
      ]);
    }
    // vệt rơi
    if (k <= 2)
      for (let i = 0; i < 9; i++) {
        const x = cx - 68 + i * 17;
        const t = H(k === 1 ? 20 : 30 + (62 - abs(x - cx)) * 1.15) - 18;
        net(
          m,
          [
            [x, max(3, t - 30)],
            [x, max(5, t)],
          ],
          (q) => 0.4 + q * 1.1,
          [[0, 0xf4ece0, 235]],
        );
      }
    if (k <= 2) moTren(m, 16);
  }
  // bụi hất vòng quanh chân + đá văng
  if (k >= 3) {
    const u = k - 3;
    // tường bụi bò sát đất, toé thành lưỡi ra ngoài (nhiễu xé mép); nửa sau nằm sau núi nên chỉ hé hai bên
    const T = new Truong(m.w, m.h);
    const q = [66, 74, 78, 70, 68][u];
    for (let i = 0; i < 34; i++) {
      const g = -0.32 + (i / 33) * (PI + 0.64);
      const goc = [cx + cos(g) * q * 0.86, dat + 7 + sin(g) * q * 0.36];
      const L = [16, 15, 12, 14, 12][u] * (0.5 + bam(i, k) * 0.8);
      const x = min(184, max(8, goc[0] + cos(g) * L));
      T.net(
        cong(
          goc,
          [(goc[0] + x) / 2, goc[1] - 3 - L * 0.5],
          [x, goc[1] - L * (0.35 + bam(i, 5) * 0.5) + sin(g) * 5],
        ),
        (t) =>
          ([6.6, 5.6, 4.4, 8, 6][u] + bam(i, 2) * 3) * (0.75 + 0.5 * sin(PI * t)) * (1 - t * 0.45),
        (t) => 1 - t * 0.35,
      );
    }
    T.nhan((x, y) => 0.36 + nhieu(x / 7, y / 5, k) * 1.02);
    m.do(
      T,
      [
        [0.66, 0xf0e0c4, 240],
        [0.44, 0xc8ac84, 238],
        [0.27, 0x8c7050, 230],
      ],
      mo,
    );
  }
  if (k === 3 || k >= 6)
    for (let i = 0; i < (k === 3 ? 12 : 26); i++) {
      const g = -PI * bam(i, 3);
      const q = k === 3 ? 84 + bam(i, 4) * 8 : 12 + bam(i, 4) * 70;
      const [x, y] =
        k === 3
          ? [cx + cos(g) * q, dat - 8 + sin(g) * 34]
          : [cx + cos(g) * q, dat + 4 + sin(g) * (k === 6 ? 52 : 16) * (1 - q / 110)];
      const r = 3 + bam(i, 5) * (k === 3 ? 3 : 7);
      mang(
        m,
        Array.from({ length: 6 }, (_, j) => [
          ...doi(min(186, max(6, x)), y, j * 1.047 + i, r * (0.75 + bam(i, j) * 0.4)),
          1,
        ]),
        (a, b) => (b < y - r * 0.2 ? 0xb4a080 : a < x ? 0x84705c : 0x54463c),
        0x241814,
        255 * mo,
      );
    }
  return m;
}

/** HU-92 Huyết Ma Thôn Thiên: giữa LÒNG BÀN TAY xoè nứt một MIỆNG đầy răng, há rộng dần nuốt cả bàn tay; máu từ khắp phía xoáy vào; ngậm sập lại. */
function huyetMaThonThien(k) {
  const m = new Man(124, 208);
  const mo = [1, 1, 1, 1, 1, 1, 0.9, 0.34][k];
  const [cx, cy] = [49, 104];
  const ha = [0.06, 0.3, 0.62, 0.85, 1, 1, 0.1, 0.08][k];
  const MAU = [
    [0.62, 0xff9c8c, 255],
    [0.34, 0xe0283c, 255],
    [0.12, 0x94102c, 255],
    [0, 0x3c0414, 255],
  ];
  // dòng máu xoáy vào miệng từ mép quạt
  if (k >= 2 && k <= 6)
    for (let i = 0; i < 9; i++) {
      const g = -1.1 + i * 0.275;
      const a = [min(118, 6 + cos(g) * 112), 104 + sin(g) * 104 * 0.94];
      const c = doi(a[0] * 0.5 + cx * 0.5, a[1] * 0.5 + cy * 0.5, g + PI / 2, 17);
      const b = [cx + 12 * cos(g), cy + 16 * sin(g)];
      const ds = cong(a, c, b, undefined, 60);
      const u = (k * 0.23 + bam(i, 2)) % 1;
      if (k < 6)
        net(m, khuc(ds, max(0, u - 0.55), min(1, u + 0.45)), (t) => 0.6 + 1.9 * sin(PI * t), MAU);
      for (let j = 0; j < 3; j++) {
        const [x, y] = ds[floor(((u + j * 0.31) % 1) * 55)];
        giot(m, x, y, 1.7 + bam(i, j), g + PI, mo);
      }
    }
  // bàn tay xoè: cổ tay bên trái, năm ngón toả như cánh hoa quanh miệng
  if (k < 7) {
    const n = new Man(m.w, m.h);
    const DA = [
      [0.5, 0xc48c94, 255],
      [0.22, 0x94505c, 255],
      [0, 0x340c18, 255],
    ];
    const no = 26 + ha * 9;
    net(
      n,
      [
        [4, cy + 3],
        [cx - 14, cy + 2],
      ],
      (t) => 11 + t * 3,
      DA,
    );
    const N = [
      [-1.72, 46, 7.4],
      [-0.98, 50, 7.2],
      [-0.3, 23, 8.2],
      [0.36, 25, 7.8],
      [1.06, 46, 7.4],
    ];
    const cup = k === 6 ? 1 : 0; // ngậm: ngón co quắp
    for (const [g, L, r] of N) {
      const a = doi(cx, cy, g, no - 8);
      const b = doi(cx, cy, g, no + L * (cup ? 0.3 : 0.5));
      const c = cup ? doi(...b, g + 2.1, 13) : doi(...b, g + 0.16, L * 0.52);
      net(n, cong(a, b, c), (t) => r * (1 - t * 0.36 + 0.13 * sin(PI * 2 * t) ** 2), DA);
      net(
        n,
        [doi(...c, g + (cup ? 2.1 : 0.16), -1), doi(...c, g + (cup ? 2.3 : 0.3), 10)],
        (t) => 4.4 * (1 - t) + 0.4,
        [
          [0.35, 0x54303c, 255],
          [0, 0x14040c, 255],
        ],
      );
      // mạch máu nổi trên ngón
      net(n, khuc(cong(a, b, c), 0, 0.75), () => 0.8, [[0, 0xd42c40, 255]]);
    }
    mang(
      n,
      Array.from({ length: 14 }, (_, i) => doi(cx, cy, i * 0.4488, no + (i % 2 ? 0.8 : -0.8))),
      (x, y, e) => (e < 3 ? 0x94505c : 0xc48c94),
      0x340c18,
    );
    dan(m, n, (x) => mo * kep((x - 2) / 10));
  }
  // miệng: môi rách, hai hàm răng nhọn, họng xoáy, lưỡi
  if (k < 7) {
    const [rx, ry] = [15 + ha * 13, 1.8 + ha * 27];
    const vong = (q, z = 0) =>
      Array.from({ length: 16 }, (_, i) => [
        cx + cos(i * 0.3927) * (rx + q),
        cy + sin(i * 0.3927) * (ry + q) * (1 + (i % 2 ? z : -z)),
      ]);
    mang(m, vong(4, 0.03), 0xe0283c, 0x54041c, 255 * mo);
    mang(
      m,
      vong(0),
      (x, y) => {
        const d = hypot((x - cx) / rx, (y - cy) / ry);
        const w = sin(Math.atan2((y - cy) / ry, (x - cx) / rx) * 3 + d * 7 + k * 1.6);
        return d < 0.3 ? 0x0c0008 : w > 0.35 ? 0x7c0c24 : 0x34041a;
      },
      0x1c0008,
      255 * mo,
    );
    if (ha > 0.25) {
      if (k >= 3 && k <= 5)
        net(
          m,
          cong(
            [cx - 6, cy + ry * 0.62],
            [cx + 6, cy + ry * 0.05],
            [cx + 24, cy + 6 + (k % 2) * 6],
            [cx + 36, cy - 5 + (k % 2) * 9],
          ),
          (t) => 5.4 * (1 - t * 0.72),
          [
            [0.5, 0xff8c94, 255],
            [0.2, 0xd43c54, 255],
            [0, 0x5c0c24, 255],
          ],
        );
      for (let i = 0; i < 22; i++) {
        const g = i * 0.2856 + 0.14;
        const p = [cx + cos(g) * rx, cy + sin(g) * ry];
        const L = (4 + ha * 8) * (i % 3 ? 0.75 : 1.15);
        const h = Math.atan2(cy - p[1], cx - p[0]);
        net(
          m,
          [p, doi(...p, h, L)],
          (t) => 2.5 * (1 - t) + 0.3,
          [
            [0.35, 0xfff8e4, 255],
            [0, 0xb49c84, 255],
          ],
          mo,
        );
      }
    } else
      for (let i = 0; i < 9; i++)
        net(
          m,
          [
            [cx - rx + 2 + i * (rx / 4.4), cy - 3],
            [cx - rx + 4 + i * (rx / 4.4), cy + 3],
          ],
          () => 0.9,
          [[0, 0xfff8e4, 255]],
          mo,
        );
  }
  // ngậm sập: máu bắn
  if (k >= 6)
    for (let i = 0; i < 18; i++) {
      const g = i * 0.349;
      const q = (k - 5) * 17 + 16 + bam(i, 4) * 16;
      const [x, y] = doi(cx + 4, cy, g, q);
      giot(m, x, y, 2.2 + bam(i, 5) * 1.6, g, mo);
    }
  return m;
}

/** HU-93 Âm Hỏa Thiêu Cốt: vòng LỬA ĐEN không khói viền tím lạnh, giữa trận bộ XƯƠNG cháy thành than; khung 2..5 lặp khép kín, 6..7 lửa lụi. */
function amHoaThieuCot(k) {
  const m = new Man(232, 156);
  const [cx, dat] = [116, 98];
  const lap = k >= 2 && k <= 5 ? k - 2 : k; // pha của vòng lặp bốn khung
  const w = (lap / 4) * PI * 2;
  const no = [0.4, 0.8, 1, 1, 1, 1, 0.55, 0.22][k];
  const mo = [1, 1, 1, 1, 1, 1, 0.85, 0.42][k];
  const DEN = [
    [0.6, 0x0c0610, 255],
    [0.3, 0x2c1444, 255],
    [0.13, 0x7c3cc0, 255],
    [0, 0xc89cf4, 255],
  ];
  // nền cháy: vành tro sẫm
  m.to((x, y) => {
    const g = Math.atan2((y - dat) / 0.44, x - cx);
    const d =
      hypot(x - cx, (y - dat) / 0.44) / 108 +
      (nhieu(cos(g) * 4 + 5, sin(g) * 4 + 5, 3) - 0.5) * 0.045;
    return d < 1 ? [d > 0.94 ? 0x7c3cc0 : 0x140c1c, (d > 0.94 ? 235 : 100) * mo] : null;
  });
  /** Một lưỡi lửa đen; dao động theo w nên khung sau khung cuối trùng khung đầu. */
  const luoi = (T, x, y, h, r, i) => {
    const f = i * 2.39996;
    const cao = h * no * (0.86 + 0.2 * sin(w + f));
    const ng = 6 * sin(w + f + 1.3);
    T.net(
      cong([x, y], [x - ng * 0.7, y - cao * 0.45], [x + ng, y - cao]),
      (t) => r * (t < 0.22 ? 0.75 + t * 1.14 : ((1 - t) / 0.78) ** 0.85) + 0.3,
      (t) => 1 - t * 0.5,
    );
  };
  const vong = (truoc) => {
    const N = 46;
    {
      const lop = 0.94;
      const T = new Truong(m.w, m.h);
      // chân lửa liền một dải
      T.net(
        cung(cx, dat, 104 * lop, 46 * lop, truoc ? 0 : PI, truoc ? PI : PI * 2),
        () => 5.6 * no + 1.4,
      );
      for (let i = 0; i < N; i++) {
        const g = (i / N) * PI * 2 + 0.05;
        if (sin(g) >= 0 !== truoc) continue;
        luoi(
          T,
          cx + cos(g) * 104 * lop,
          dat + sin(g) * 46 * lop,
          (truoc ? 25 : 38) * (i % 3 ? 0.62 + bam(i, 7) * 0.3 : 1.05 + bam(i, 7) * 0.35),
          8.4 * (0.4 + 0.6 * no),
          i,
        );
      }
      m.do(T, DEN, mo);
    }
  };
  vong(false);
  // bộ xương quỳ giữa trận: sọ, sườn, tay; than hoá dần
  {
    const n = new Man(m.w, m.h);
    const chay = [0, 0.15, 0.35, 0.35, 0.35, 0.35, 0.75, 1][k];
    const X = [
      [0.4, 0xf4ecd4, 255],
      [0, 0x3c3034, 255],
    ];
    const y = dat + 8;
    net(n, cong([cx, y], [cx - 3, y - 16], [cx + 2, y - 34]), () => 2.2, X);
    for (let i = 0; i < 4; i++)
      for (const s of [-1, 1])
        net(
          n,
          cong(
            [cx, y - 31 + i * 5.6],
            [cx + s * (15 - i), y - 33 + i * 5.6],
            [cx + s * (10 - i), y - 22 + i * 5],
          ),
          () => 1.5,
          X,
        );
    for (const s of [-1, 1]) {
      net(
        n,
        [
          [cx + s * 3, y - 34],
          [cx + s * 14, y - 32],
          [cx + s * 21, y - 17],
          [cx + s * 15, y - 2],
        ],
        () => 1.8,
        X,
      );
      net(
        n,
        [
          [cx + s * 3, y + 1],
          [cx + s * 17, y + 5],
          [cx + s * 6, y + 9],
        ],
        () => 2,
        X,
      );
    }
    mang(
      n,
      [
        [cx - 9, y - 47],
        [cx - 6, y - 56],
        [cx + 6, y - 56],
        [cx + 9, y - 47],
        [cx + 5, y - 41],
        [cx + 4, y - 36],
        [cx - 4, y - 36],
        [cx - 5, y - 41],
      ],
      (a) => (a < cx + 3 ? 0xf4ecd4 : 0xc8b8a4),
      0x3c3034,
    );
    for (const s of [-3.6, 3.6])
      n.do(new Truong(m.w, m.h).cham(cx + s, y - 47, 2.8, 1), [[0, 0x140810, 255]]);
    for (const s of [-2, 0, 2])
      net(
        n,
        [
          [cx + s, y - 40],
          [cx + s, y - 36.5],
        ],
        () => 0.5,
        [[0, 0x3c3034, 255]],
      );
    m.to((a, b) => {
      const i = (floor(b) * m.w + floor(a)) * 4;
      if (!n.data[i + 3]) return null;
      const o = nhieu(a / 4, b / 4, 6);
      if (chay > 0.7 && o < (chay - 0.7) * 1.9) return null;
      const c = (n.data[i] << 16) | (n.data[i + 1] << 8) | n.data[i + 2];
      return [o < chay ? (o > chay - 0.07 ? 0x9c5ce0 : 0x241c28) : c, 255 * mo];
    });
    // lửa đen trong hốc mắt, bấc cháy trên đỉnh sọ
    if (k < 7) {
      const T = new Truong(m.w, m.h);
      luoi(T, cx, y - 54, 27, 5.4, 3);
      m.do(T, DEN, mo);
      for (const s of [-3.6, 3.6]) m.sao(cx + s, y - 47, 0, 0xc89cf4, 0xc89cf4, 255 * mo);
    }
  }
  vong(true);
  // tàn lạnh bay lên, chạy tuần hoàn
  for (let i = 0; i < 16; i++) {
    const t = (bam(i, 1) + lap / 4) % 1;
    const g = i * 2.39996;
    const y = dat + sin(g) * 40 - t * 52 * no;
    if (y > 4)
      m.sao(
        cx + cos(g) * 96 * (0.5 + bam(i, 2) * 0.5) + sin(t * 6.28 + i) * 3,
        y,
        t < 0.5 ? 1 : 0,
        0x9c5ce0,
        0xe4ccfc,
        240 * mo * (1 - t * 0.35),
      );
  }
  return m;
}

export const HU_CUOI = {
  "HU-89": {
    w: 134,
    h: 236,
    so_khung: 8,
    neo: [6, 118],
    ve: xichLuyenDoanHon,
    chu_thich:
      "Xích Luyện Đoạn Hồn (Hỏa, cone): VẼ RIÊNG: thanh đao sắt nung đỏ chém một nhát, vệt chém nguội dần thành vảy sắt đen nứt; hồn kẻ trúng bị cắt đôi",
  },
  "HU-90": {
    w: 192,
    h: 214,
    so_khung: 8,
    neo: [96, 156],
    ve: thaiSonApDinh,
    chu_thich:
      "Thái Sơn Áp Đỉnh (Thổ, ground): VẼ RIÊNG: bóng núi loang trước, rồi ngọn núi năm chóp đai mây sập lên kẻ đứng dưới; đất nứt vòng, núi vỡ thành đá",
  },
  "HU-92": {
    w: 124,
    h: 208,
    so_khung: 8,
    neo: [6, 104],
    ve: huyetMaThonThien,
    chu_thich:
      "Huyết Ma Thôn Thiên (Hỏa, cone): VẼ RIÊNG: giữa lòng bàn tay xoè nứt một miệng đầy răng, càng lúc càng há rộng; máu khắp phía xoáy vào rồi miệng ngậm sập",
  },
  "HU-93": {
    w: 232,
    h: 156,
    so_khung: 8,
    neo: [116, 98],
    pha: { lap: [2, 5] },
    ve: amHoaThieuCot,
    chu_thich:
      "Âm Hỏa Thiêu Cốt (Hỏa, zone): VẼ RIÊNG, khung 2-5 lặp: vòng lửa đen viền tím không khói, giữa trận bộ xương quỳ cháy dần thành than",
  },
};
