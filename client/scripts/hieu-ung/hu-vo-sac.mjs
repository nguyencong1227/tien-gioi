// HIỆU ỨNG RIÊNG TỪNG CHIÊU, NHÓM VÔ SẮC (QUYET_DINH_M3 mục 96.2, #2380). Quy ước như `hu-kim.mjs`: mỗi chiêu một hàm vẽ, một bố cục,
// một nhịp, một bảng màu, lấy ý từ tên và mô tả chiêu trong `shared/`; cỡ khung theo TẦM THẬT, `neo` = chỗ người dùng, hướng PHẢI.
import { bam, cong, cung, doi, em, kep, khuc, Man, net, nhieu, Truong } from "./but.mjs";

const { PI, cos, sin, hypot, max, min, floor, abs, sqrt, atan2 } = Math;
const VANG = 0.618034;

/** Khép một vòng điểm điều khiển thành đường cong mềm (Catmull-Rom); điểm có phần tử thứ ba = góc nhọn. */
function vongMem(P, n = 7) {
  const out = [];
  const N = P.length;
  for (let i = 0; i < N; i++) {
    const [a, b, c, d] = [P[(i + N - 1) % N], P[i], P[(i + 1) % N], P[(i + 2) % N]];
    const t1 = [0, 1].map((j) => (b[2] ? 0 : (c[j] - a[j]) / 2));
    const t2 = [0, 1].map((j) => (c[2] ? 0 : (d[j] - b[j]) / 2));
    for (let q = 0; q < n; q++) {
      const t = q / n;
      const [t2_, t3] = [t * t, t * t * t];
      out.push(
        [0, 1].map(
          (j) =>
            (2 * t3 - 3 * t2_ + 1) * b[j] +
            (t3 - 2 * t2_ + t) * t1[j] +
            (3 * t2_ - 2 * t3) * c[j] +
            (t3 - t2_) * t2[j],
        ),
      );
    }
  }
  return out;
}
/** Tô kín một vòng mềm. `mau(x, y, e)` trả màu hoặc [màu, alpha]; `e` = khoảng cách tới mép (px). `vien` = màu viền. */
function mang(m, P, mau, vien = null, a = 255, day = 1.1) {
  const V = vongMem(P);
  const xs = V.map((p) => p[0]);
  const ys = V.map((p) => p[1]);
  const [x0, x1] = [max(0, floor(min(...xs))), min(m.w - 1, max(...xs))];
  const [y0, y1] = [max(0, floor(min(...ys))), min(m.h - 1, max(...ys))];
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) {
      const [u, v] = [x + 0.5, y + 0.5];
      let trong = false;
      let e = 1e9;
      for (let i = 0, j = V.length - 1; i < V.length; j = i++) {
        const [ax, ay] = V[i];
        const [bx, by] = V[j];
        if (ay > v !== by > v && u < ((bx - ax) * (v - ay)) / (by - ay) + ax) trong = !trong;
        const [dx, dy] = [bx - ax, by - ay];
        const t = kep(((u - ax) * dx + (v - ay) * dy) / (dx * dx + dy * dy || 1));
        e = min(e, hypot(u - ax - dx * t, v - ay - dy * t));
      }
      if (!trong) continue;
      const c = vien !== null && e < day ? vien : typeof mau === "function" ? mau(u, v, e) : mau;
      if (c === null) continue;
      if (Array.isArray(c)) m.phu(x, y, c[0], (c[1] * a) / 255);
      else m.phu(x, y, c, a);
    }
}
/** Dán màn `n` lên `m`, giữ điểm mà `loc(x, y)` cho qua (trả hệ số alpha). */
function dan(m, n, loc = () => 1) {
  return m.to((x, y) => {
    const i = (floor(y) * m.w + floor(x)) * 4;
    if (!n.data[i + 3]) return null;
    const q = loc(x, y);
    return q > 0
      ? [(n.data[i] << 16) | (n.data[i + 1] << 8) | n.data[i + 2], n.data[i + 3] * q]
      : null;
  });
}
/** Giọt máu: đầu tròn dưới, đuôi nhọn theo hướng `g` ngược lại. */
function giot(m, x, y, r, g, mo = 1, C = [0xff8c84, 0xc81830, 0x5c0818]) {
  net(
    m,
    [doi(x, y, g + PI, r * 2.6), [x, y]],
    (t) => 0.3 + t * t * r,
    [
      [0.35, C[1], 255],
      [0, C[2], 245],
    ],
    mo,
  );
  if (r > 1.4) m.phu(x - r * 0.35, y - r * 0.35, C[0], 255 * mo);
}

/** HU-55 Huyết Ảnh Xuyên Tâm: mài đầu NGÓN TAY trên đá tới bật máu, điểm một chỉ mảnh; chỉ phong xuyên để lại một LỖ nhỏ, máu rỉ mãi. */
function huyetAnhXuyenTam(k) {
  const m = new Man(188, 84);
  const [oy, dich] = [38, 160];
  const tay = (dx, dy, mo, bong) => {
    const [x, y] = [14 + dx, oy + dy];
    const DA = bong
      ? [
          [0.4, 0xa81830, 200],
          [0, 0x5c0c20, 170],
        ]
      : [
          [0.6, 0xf8e4d8, 255],
          [0.28, 0xdcb4a4, 255],
          [0, 0x7c4c4c, 255],
        ];
    // nắm tay: khối tròn + ba ngón gập, ngón trỏ duỗi thẳng
    const T = new Truong(m.w, m.h).cham(x - 1, y + 4, 11, 1.1);
    T.net(
      [
        [x - 13, y + 5],
        [x - 4, y + 4],
      ],
      () => 6.5,
    );
    T.net(
      cong([x + 3, y - 2], [x + 14, y - 3], [x + 28, y]),
      (t) => 4.1 - t * 1.5,
      () => 1.05,
    );
    m.do(T, DA, mo);
    if (bong) return;
    for (let i = 0; i < 3; i++)
      net(
        m,
        cung(x + 5 - i * 0.8, y + 4 + i * 4, 4.4, 2.6, -1.3, 1.9, 14),
        () => 0.8,
        [[0, 0x8c5450, 230]],
        mo,
      );
    // đầu ngón bật máu
    m.do(
      new Truong(m.w, m.h).cham(x + 27.5, y, 4.2, 1),
      [
        [0.55, 0xff5c50, 255],
        [0.1, 0xb01028, 255],
      ],
      mo,
    );
  };
  if (k === 0) {
    // phiến đá mài với rãnh máu
    mang(
      m,
      [
        [20, 50, 1],
        [62, 46, 1],
        [68, 52, 1],
        [66, 64, 1],
        [22, 66, 1],
        [16, 58, 1],
      ],
      (x, y) =>
        y < 53 - (x - 20) * 0.06 ? 0xb8b0b8 : nhieu(x / 4, y / 3, 3) > 0.55 ? 0x7c7480 : 0x686070,
      0x342c3c,
    );
    net(
      m,
      [
        [36, 50],
        [62, 48.4],
      ],
      (t) => 1 + t * 0.8,
      [[0, 0xb01028, 255]],
    );
    tay(8, 9, 1);
    for (let i = 0; i < 9; i++) {
      const g = -2.7 + i * 0.27;
      giot(m, ...doi(46, 46, g, 9 + bam(i, 3) * 12), 0.8 + bam(i, 4) * 0.9, g);
    }
  } else {
    const lui = [0, -5, 6, 7, 5, 3, 2, 0][k];
    const mo = [1, 1, 1, 1, 1, 0.8, 0.5, 0.22][k];
    if (k === 2 || k === 3) for (const b of [2, 1]) tay(lui - b * 7, b * 2.5, 0.5 / b, true); // huyết ảnh: bóng tay đỏ kéo sau
    tay(lui, 0, mo);
  }
  const mui = 47;
  if (k === 1)
    // máu tụ về đầu ngón: giọt từ mọi phía lao vào, càng gần càng nhỏ
    for (let i = 0; i < 13; i++) {
      const g = i * 2.39996;
      const r = 9 + bam(i, 2) * 22;
      const [x, y] = doi(37, oy, g, r);
      if (x > 14) giot(m, x, y, 0.8 + r * 0.05, g + PI);
    }
  // chỉ phong: tia thuôn rất mảnh, đầu mũi chính là một đầu ngón
  if (k >= 2 && k <= 4) {
    const toi = [104, 180, 180][k - 2];
    const tu = [mui, mui + 4, 112][k - 2];
    net(
      m,
      [
        [tu, oy],
        [toi, oy],
      ],
      (t) => (k === 4 ? 1.1 : 3.4) * sin(PI * (0.06 + 0.88 * t)) ** 0.6,
      [
        [0.66, 0xfff0e8, 255],
        [0.34, 0xff4844, 255],
        [0, 0x9c0c2c, 210],
      ],
      k === 4 ? 0.8 : 1,
    );
    // vành khí bị chỉ xuyên qua, vành sau to hơn
    for (let i = 0; i < 3; i++) {
      const x = 74 + i * 32;
      if (x > toi) continue;
      const r = 6 + (k - 2) * 4.5 - i * 1.2;
      net(
        m,
        cung(x, oy, r * 0.42, r, 0, PI * 2),
        (t) => 0.7 + 0.7 * abs(sin(t * PI)),
        [[0, i % 2 ? 0xd8283c : 0xff7c68, 235]],
        [1, 0.9, 0.45][k - 2],
      );
    }
  }
  // chỗ trúng: lỗ nhỏ, máu phụt ra sau rồi rỉ thành sợi dài
  if (k >= 3) {
    const t = k - 3;
    if (t < 2)
      for (let i = 0; i < 9; i++) {
        const g = -0.85 + i * 0.21;
        const r = 9 + t * 8 + bam(i, 7) * 7;
        const [x, y] = doi(dich, oy, g, r);
        if (x < 184) giot(m, x, y + t * 3, 1.2 + bam(i, 8), g, t ? 0.8 : 1);
      }
    const mo = [1, 1, 1, 1, 0.8][t];
    if (t)
      for (const [dx, s] of [
        [0, 1],
        [-3, 0.55],
        [3.4, 0.72],
      ]) {
        const L = min(38, t * 11) * s;
        net(
          m,
          [
            [dich + dx, oy + 2],
            [dich + dx * 1.1, oy + 4 + L],
          ],
          (q) => 1.1 + q * 0.7,
          [
            [0.4, 0xc81830, 255],
            [0, 0x6c0a1c, 245],
          ],
          mo,
        );
        if (t > 1) giot(m, dich + dx * 1.1, oy + 5 + L, 1.8, PI / 2, mo);
      }
    m.to((x, y) => {
      const d = hypot(x - dich, y - oy);
      return d < 3
        ? [0x1c0408, 255 * mo]
        : d < 5.4
          ? [y < oy ? 0xe03c48 : 0x8c1024, 250 * mo]
          : null;
    });
  }
  // ma niệm: vòng khí đen siết quanh cổ tay rồi bàn tay, mỗi lúc thêm một vòng
  if (k >= 3)
    for (let i = 0; i < min(4, k - 2); i++) {
      const [x, r] = [
        [3, 9],
        [10, 14],
        [18, 13],
        [27, 7],
      ][i];
      net(
        m,
        cung(x + 3, oy + 3 - i * 0.6, 4.5, r, -2.2, 2.2, 40),
        (t) => 0.8 + 1.9 * sin(PI * t),
        [
          [0.5, 0x1c0818, 245],
          [0, 0x8c1838, 220],
        ],
        [1, 1, 1, 0.85, 0.5][k - 3],
      );
    }
  return m;
}

/** HU-56 Sư Tử Hống: khí từ bụng dâng lên cổ, ĐẦU SƯ TỬ hiện ra há họng; tiếng gầm toả nửa vòng thành từng lớp sóng gợn. */
function suTuHong(k) {
  const m = new Man(120, 200);
  const [ox, oy] = [6, 100];
  // sóng âm: lớp vỏ dày, mép răng cưa rung, chừa kẽ
  const song = (r, day, mo, hat) =>
    m.to((x, y) => {
      const [dx, dy] = [x - ox, y - oy];
      const d = hypot(dx, dy);
      if (d < r - day - 4 || d > r + 4 || dx < -2) return null;
      const g = atan2(dy, dx);
      if (abs(g) > 1.52) return null;
      const rung = sin(g * 26 + hat) * 1.9 + sin(g * 11 + hat * 2) * 1.6;
      const e = (r + rung - d) / day;
      if (e < 0 || e > 1) return null;
      if (nhieu(g * 7 + 20, hat, 5) < 0.24 + e * 0.16) return null;
      return [e < 0.24 ? 0xfffbe8 : e < 0.6 ? 0xffd884 : 0xd08c3c, (e < 0.6 ? 235 : 170) * mo];
    });
  if (k >= 3) {
    for (let i = 0; i < 4; i++) {
      const r = 56 + (k - 3) * 16 - i * 17;
      if (r > 34 && r < 95)
        song(r, 7.5 - i * 0.5, (k === 7 ? 0.5 : 1) * kep(1.35 - (r - 40) / 75), i * 2 + k);
    }
  }
  // khí dâng: ba cuộn từ đan điền lên họng
  if (k < 2)
    for (let i = 0; i < 5; i++) {
      const x = 14 + i * 9;
      const day = oy + 44 - abs(i - 2) * 7 - k * 26;
      const cao = 34 + bam(i, 6) * 16;
      net(
        m,
        Array.from({ length: 26 }, (_, j) => [
          x + sin(j / 4 + i * 1.3) * 4 * (1 - j / 40) + ((30 - x) * j) / 60,
          day - (j / 25) * cao,
        ]),
        (t) => 3 * sin(PI * (0.1 + 0.85 * t)),
        [
          [0.55, 0xfff4c8, 240],
          [0, 0xe0a04c, 190],
        ],
      );
    }
  const hien = [0, 0.5, 1, 1, 1, 0.85, 0.45, 0][k];
  if (hien) {
    const S = [0, 0.8, 1, 1.12, 1.16, 1.16, 1.16, 0][k];
    const h = [0, 0, 3, 12, 14, 12, 8, 0][k]; // độ há
    const [cx, cy] = [46, oy - 2];
    const n = new Man(m.w, m.h);
    const P = (ds) => ds.map(([x, y, g]) => [cx + x * S, cy + y * S, g]);
    // bờm: hai lớp lọn cong, lớp sau sẫm và dài
    for (const [lop, N, R0, R1, B] of [
      [
        0,
        15,
        12,
        41,
        [
          [0.5, 0xb05c20, 255],
          [0, 0x5c2814, 255],
        ],
      ],
      [
        1,
        13,
        10,
        32,
        [
          [0.55, 0xffc458, 255],
          [0.2, 0xe08c30, 255],
          [0, 0x8c4818, 255],
        ],
      ],
    ])
      for (let i = 0; i < N; i++) {
        const g = 1.0 + (i / (N - 1)) * 4.25 + lop * 0.12;
        const L = (R1 - bam(i, lop) * 6) * S * (k >= 3 ? 1.06 : 1);
        const u = (i % 2 ? 0.3 : -0.12) + (g < PI ? 0.3 : -0.3);
        net(
          n,
          cong(
            doi(cx - 3, cy, g, R0),
            doi(cx - 3, cy, g + u, L * 0.68),
            doi(cx - 3, cy, g + u * 0.35, L),
          ),
          (t) => 5.6 * S * (1 - t) ** 0.8 + 0.4,
          B,
        );
      }
    const DAU = (x, y, e) => {
      const v = (y - cy) / S;
      const u = (x - cx) / S;
      if (u > 14 && v < -6 && v > -13) return 0xffe8a8;
      return e < 3.2 && v > -4 ? 0xc87c30 : v < -9 ? 0xffd070 : 0xf0ac48;
    };
    // hàm dưới, họng, rồi hàm trên
    mang(
      n,
      P([
        [-8, 2],
        [6, 6],
        [14, 8 + h * 0.8],
        [25, 6 + h * 1.25],
        [26, 11 + h * 1.3],
        [18, 17 + h * 1.1],
        [2, 18 + h * 0.5],
        [-10, 14],
      ]),
      (x, y, e) => (e < 3 ? 0xc87c30 : 0xf4c878),
      0x5c2814,
    );
    if (h > 2) {
      mang(
        n,
        P([
          [2, 2],
          [14, -1],
          [28, -3],
          [25, 6 + h * 1.2],
          [14, 7 + h * 0.8],
          [4, 6],
        ]),
        (x) => (x < cx + 11 * S ? 0x3c0c14 : 0x8c1c24),
        0x3c0c14,
      );
      net(
        n,
        cong(
          ...P([
            [6, 6],
            [13, 4 + h * 0.6],
            [22, 2 + h * 1.05],
          ]),
        ),
        (t) => 2.8 - t,
        [
          [0.4, 0xf07c74, 255],
          [0, 0xb83c44, 255],
        ],
      );
    }
    mang(
      n,
      P([
        [-12, -6],
        [-4, -17],
        [8, -21],
        [17, -15],
        [28, -13],
        [33, -9],
        [32, -2],
        [24, 1],
        [12, 1],
        [4, 5],
        [-6, 7],
      ]),
      DAU,
      0x5c2814,
    );
    if (h > 2)
      for (const [x, y, L, d] of [
        [28, -1.5, 9, 1],
        [20, 0, 5, 1],
        [15, 0.4, 4, 1],
        [23.5, 6 + h * 1.2, 7.5, -1],
        [17, 7 + h * 0.95, 4, -1],
      ])
        net(
          n,
          P([
            [x, y],
            [x - 0.6, y + L * d],
          ]),
          (t) => 2.3 * (1 - t) + 0.3,
          [
            [0.4, 0xffffff, 255],
            [0, 0xd8c8a0, 255],
          ],
        );
    // tai, mũi, mắt cau
    mang(
      n,
      P([
        [-7, -13],
        [-8, -23],
        [0, -24],
        [4, -17],
      ]),
      0xd08030,
      0x5c2814,
    );
    mang(
      n,
      P([
        [28, -14],
        [34, -12],
        [33, -6.5],
        [29, -8],
      ]),
      0x4c2020,
    );
    net(
      n,
      P([
        [7, -14.5],
        [12, -12.5],
        [17, -10.5],
      ]),
      (t) => 1.7 - t * 0.6,
      [[0, 0x4c1c10, 255]],
    );
    mang(
      n,
      P([
        [9, -12],
        [14, -11],
        [16, -8],
        [11, -8.6],
      ]),
      k >= 3 ? 0xfffff0 : 0xffe45c,
      0x3c1410,
      255,
      0.8,
    );
    for (let i = 0; i < 3; i++)
      net(
        n,
        P([
          [23, -5 + i * 1.6],
          [16, -5.4 + i * 2.6],
        ]),
        () => 0.7,
        [[0, 0x8c4818, 220]],
      );
    dan(
      m,
      n,
      k === 6
        ? (x, y) => (nhieu(x / 4, y / 4, 2) > 0.5 ? 0.55 : 0)
        : k === 5
          ? (x, y) => (nhieu(x / 4, y / 4, 2) > 0.2 ? 0.9 : 0.2)
          : () => hien,
    );
  }
  // đứng gần thì lảo đảo: đá vụn nảy khỏi đất theo sóng
  if (k >= 4)
    for (let i = 0; i < 16; i++) {
      const g = (((i * VANG) % 1) - 0.5) * 2.7;
      const r = 52 + bam(i, 1) * 26 + (k - 4) * 5;
      const [x, y] = doi(ox, oy, g, min(r, 92));
      const nay = sin((k - 3) * 0.75 + bam(i, 2)) * 7;
      if (y < 6 || y > 190) continue;
      const c = 1 + floor(bam(i, 4) * 2);
      for (let q = 0; q <= c; q++)
        for (let p = 0; p <= c; p++)
          m.phu(x + p, y - nay + q, q ? 0x6c4c34 : 0xd8b484, k === 7 ? 150 : 240);
    }
  return m;
}

/** HU-57 Cầm Long Khấu: cánh tay VẢY SẮT vươn dài, năm ngón như gọng kìm chụp lấy CỔ TAY địch, chốt khoá sập lại rồi giật về. */
function camLongKhau(k) {
  const m = new Man(128, 132);
  const [ox, oy] = [4, 66];
  const px = [16, 34, 56, 66, 66, 48, 30, 26][k]; // vị trí lòng bàn tay
  const c = [0.75, 0.25, 0, 0.92, 1, 1, 1, 1][k]; // 0 xoè .. 1 khép
  const mo = [1, 1, 1, 1, 1, 1, 0.8, 0.36][k];
  const tx = px + 25;
  const THEP = [
    [0.86, 0xf0f8fc, 255],
    [0.56, 0x9cb0bc, 255],
    [0.2, 0x546874, 255],
    [0, 0x1c2830, 255],
  ];
  // cổ tay địch: cẳng tay dựng đứng, nắm tay phía trên
  const dich = k >= 2;
  const x0 = k === 2 ? 91 : tx;
  const nghieng = k >= 5 ? 0.22 : 0;
  if (dich) {
    const n = new Man(m.w, m.h);
    const X = (y) => x0 + (y - oy) * nghieng;
    n.do(
      new Truong(m.w, m.h).net(
        [
          [X(oy + 46), oy + 46],
          [X(oy - 16), oy - 16],
        ],
        (t) => 11 - 5.4 * sin((PI / 2) * min(1, t * 1.25)),
      ),
      [
        [0.5, 0xf0c8a4, 255],
        [0.2, 0xc88c6c, 255],
        [0, 0x5c3430, 255],
      ],
    );
    // nắm tay siết: bốn ngón gập xếp cạnh nhau, ngón cái vắt ngang
    const nx = X(oy - 26);
    mang(
      n,
      [
        [nx - 9, oy - 15],
        [nx + 9, oy - 15],
        [nx + 13, oy - 25],
        [nx + 11, oy - 36],
        [nx - 10, oy - 36],
        [nx - 13, oy - 25],
      ],
      0xdca484,
      0x5c3430,
    );
    for (let i = 0; i < 4; i++) {
      const x = nx - 9.4 + i * 6.2;
      mang(
        n,
        [
          [x - 2.8, oy - 38 + abs(i - 1.4)],
          [x + 2.8, oy - 38 + abs(i - 1.4)],
          [x + 3, oy - 25],
          [x - 3, oy - 25],
        ],
        (u) => (u < x ? 0xf8d8b8 : 0xecbc98),
        0x5c3430,
      );
    }
    net(n, cong([nx - 12, oy - 20], [nx - 2, oy - 25], [nx + 7, oy - 21]), () => 3.4, [
      [0.5, 0xf8d8b8, 255],
      [0.24, 0xdca484, 255],
      [0, 0x5c3430, 255],
    ]);
    // tay áo
    mang(
      n,
      [
        [X(oy + 24) - 11, oy + 24, 1],
        [X(oy + 24) + 11, oy + 26, 1],
        [X(oy + 50) + 15, oy + 52, 1],
        [X(oy + 50) - 15, oy + 50, 1],
      ],
      (x) => ((x - X(oy + 40)) % 7 < -4 ? 0x4c3c64 : 0x70588c),
      0x281c38,
    );
    dan(m, n, () => mo);
  }
  // cánh tay vảy sắt
  m.to((x, y) => {
    if (x < ox || x > px - 4) return null;
    const t = (x - ox) / max(1, px - ox);
    const r = 6 + 3.2 * t + 1.5 * sin(t * 9);
    const v = (y - oy - sin(t * PI) * 3) / r;
    if (abs(v) > 1) return null;
    if (abs(v) > 0.86) return [0x1c2830, 255 * mo];
    const q = (((x - abs(v) * 5) / 6) % 1) * 1;
    if (q > 0.8) return [0x2c404c, 255 * mo];
    return [v < -0.35 ? (q < 0.3 ? 0xf0f8fc : 0xb4c8d0) : v < 0.35 ? 0x7c949c : 0x546874, 255 * mo];
  });
  // ngón cái luồn dưới
  const ngon = (goc, g, L, uon, r) => {
    const a = doi(...goc, g, L * 0.52);
    const b = doi(...a, g + uon, L * 0.5);
    const T = new Truong(m.w, m.h).net([goc, a], () => r).net([a, b], (t) => r * (1 - t * 0.28));
    m.do(T, THEP, mo);
    // đốt khớp + móng nhọn
    m.do(
      new Truong(m.w, m.h).cham(...a, r * 0.8, 1),
      [
        [0.5, 0xffd878, 255],
        [0, 0x7c5820, 255],
      ],
      mo,
    );
    net(
      m,
      [b, doi(...b, g + uon * 1.5, r * 2.1)],
      (t) => r * 0.72 * (1 - t) + 0.3,
      [
        [0.4, 0xffffff, 255],
        [0, 0x546874, 255],
      ],
      mo,
    );
  };
  const tron = (a, b) => a + (b - a) * em(0, 1, c);
  ngon([px + 2, oy + tron(12, 15)], tron(1.05, 0.12), tron(38, 34), tron(-0.6, -0.35), 4.6);
  // mu bàn tay: tấm thép có đinh
  mang(
    m,
    [
      [px - 9, oy - 9],
      [px + 2, oy - 17],
      [px + 11, oy - 14],
      [px + 13, oy + 2],
      [px + 10, oy + 16],
      [px - 2, oy + 15],
      [px - 9, oy + 8],
    ],
    (x, y, e) => (y < oy - 7 ? 0xb4c8d0 : e < 3.4 ? 0x546874 : 0x7c949c),
    0x1c2830,
    255 * mo,
  );
  for (let i = 0; i < 3; i++) m.sao(px + 1 + i, oy - 9 + i * 8, 1, 0xffd878, 0xfff8d8, 255 * mo);
  for (let i = 0; i < 4; i++)
    ngon(
      [px + 9, oy + tron(-12 + i * 7, -12 + i * 7.4)],
      tron(-1.0 + i * 0.48, -0.05 + i * 0.03),
      tron([40, 47, 47, 40][i], 33),
      tron(i < 2 ? 0.55 : -0.35, 0.28),
      3.9,
    );
  // chốt khoá sập: vòng kìm toé lửa; muốn bấm quyết, ấn quyết vỡ
  if (k === 3 || k === 4) {
    for (let i = 0; i < 10; i++) {
      const g = i * 0.628 + k;
      net(
        m,
        [doi(tx, oy, g, 22 + (k - 3) * 8), doi(tx, oy, g, 31 + (k - 3) * 9 + bam(i, k) * 5)],
        (t) => 1.9 * (1 - t) + 0.3,
        [
          [0.4, 0xffffff, 255],
          [0, 0xffb83c, 240],
        ],
        k === 3 ? 1 : 0.8,
      );
    }
  }
  if (k >= 3 && k <= 6)
    // ấn quyết trên đầu ngón tay địch: vòng sáng vỡ thành cung rời
    for (let i = 0; i < 5; i++) {
      const vo = (k - 3) * 3.6;
      const g = i * 1.257 - 0.6;
      const [x, y] = doi(x0 + 2 - nghieng * 24, oy - 40, g, vo);
      net(
        m,
        cung(x, y + vo * 0.4, 8.5, 8.5, g - 0.52, g + 0.52, 12),
        () => 1.3,
        [[0, i % 2 ? 0xb48cff : 0xe4d4ff, 245]],
        [1, 1, 0.8, 0.4][k - 3],
      );
    }
  // giật về: vệt gió ngang phía sau cổ tay
  if (k >= 5)
    for (let i = 0; i < 6; i++) {
      const y = oy - 34 + i * 14;
      net(
        m,
        [
          [tx + 12 + bam(i, 2) * 6, y],
          [min(122, tx + 44 + bam(i, 3) * 16), y],
        ],
        (t) => 1.1 * sin(PI * t) + 0.1,
        [[0, 0xc8dce4, 215]],
        [1, 0.8, 0.4][k - 5],
      );
    }
  return m;
}

/** HU-58 Hóa Huyết Phệ Nguyên: máu mình bốc cháy đúc thành lưỡi ĐAO rộng, bổ một vòng; máu địch tan thành giọt rồi bay NGƯỢC về người dùng. */
function hoaHuyetPheNguyen(k) {
  const m = new Man(116, 208);
  const [ox, oy] = [6, 104];
  const goc = [-1.18, -1.22, -0.55, 0.35, 1.08, 1.14, 1.14, 1.14][k];
  const L = 96;
  // vệt đao: quạt máu cháy, thớ chạy theo vòng, càng xa lưỡi càng rách
  if (k >= 2 && k <= 6) {
    const dau = [-1.25, -1.25, -0.95, -0.35, 0.15][k - 2];
    m.to((x, y) => {
      const d = hypot(x - ox, y - oy);
      if (d < 54 || d > L) return null;
      const g = atan2(y - oy, x - ox);
      if (g < dau || g > goc) return null;
      const t = (g - dau) / (goc - dau); // 1 = sát lưỡi
      const s = (d - 54) / (L - 54);
      if (s < 0.5 * (1 - t) + 0.08) return null;
      const n = nhieu(d / 3.4, g * 5 + k * 0.7, 4);
      if (n > 0.32 + t * 0.62 - (k >= 5 ? 0.18 * (k - 4) : 0)) return null;
      const q = n + (1 - t) * 0.35;
      return [q < 0.18 ? 0xffc48c : q < 0.36 ? 0xff5434 : q < 0.6 ? 0xb8142c : 0x5c0820, 235];
    });
  }
  // lưỡi đao
  const co = [0.45, 1, 1, 1, 1, 0.6, 0, 0][k];
  if (co) {
    const [cg, sg] = [cos(goc), sin(goc)];
    m.to((x, y) => {
      const u = ((x - ox) * cg + (y - oy) * sg) / L;
      const v = -(x - ox) * sg + (y - oy) * cg;
      if (u < 0.05 || u > (k === 0 ? 0.62 : 1)) return null;
      if (k === 0 && nhieu(x / 4, y / 4, 6) < (u - 0.1) * 1.3) return null;
      if (k === 5 && nhieu(x / 4, y / 5, 6) > 0.62) return null;
      const giua = -5 * sin(PI * u) ** 1.2 + 7 * max(0, u - 0.6); // sống cong
      const e = v - giua;
      if (u < 0.24) {
        // chuôi quấn vải + chắn tay
        if (u > 0.2) return abs(e) < 8 ? [abs(e) > 6.4 ? 0x3c0818 : 0xd8a058, 255] : null;
        return abs(e) < 2.4 ? [floor((x + y) / 3) % 2 ? 0x2c1018 : 0x7c2434, 255] : null;
      }
      const t = (u - 0.24) / 0.76;
      const rong =
        (6 + 11 * t ** 0.8) * (t > 0.78 ? sqrt(max(0, 1 - ((t - 0.78) / 0.22) ** 2)) : 1);
      if (e < -3.4 || e > rong) return null;
      if (e < -2.2) return [0x3c0414, 255];
      if (e > rong - 2) return [0xfff0e0, 255];
      if (e > rong - 4.6) return [0xff8468, 255];
      if (abs(e - 1.6) < 0.8 && t < 0.72) return [0x5c0820, 255]; // rãnh máu
      return [nhieu(u * 14, e / 3, 9) > 0.55 ? 0xe4283c : 0xb4142c, 255];
    });
    // lửa máu cháy dọc sống đao: một mảng liền, ngọn dài ngắn ngả về phía sau
    if (k < 5) {
      const [px, py] = [-sg, cg];
      m.to((x, y) => {
        const v = (x - ox) * px + (y - oy) * py;
        const dai = -v - 1;
        const u = ((x - ox) * cg + (y - oy) * sg) / L + dai * 0.0042; // ngả về mũi
        if (u < 0.27 || u > (k === 0 ? 0.6 : 0.97)) return null;
        const t = (u - 0.27) / 0.7;
        const e = dai - 5 * sin(PI * u) ** 1.2 + 7 * max(0, u - 0.6);
        const luoi = abs(((((u * 13 + k * 0.37) % 1) + 1) % 1) - 0.5) * 2;
        const h =
          (7 + 21 * bam(floor(u * 13 + k * 0.37), k, 3) * luoi ** 0.8 + 7 * luoi) *
          (0.35 + 0.65 * sin(PI * kep(t * 0.9 + 0.1)));
        if (e < 1.5 || e > h) return null;
        const q = e / h;
        return [q < 0.3 ? 0xffe4a0 : q < 0.55 ? 0xff9448 : q < 0.8 ? 0xf03c2c : 0x8c0c24, 250];
      });
    }
  }
  if (k === 0)
    // máu từ cổ tay rút lên thành đao
    for (let i = 0; i < 5; i++)
      net(
        m,
        cong(
          [ox + 2 + i * 5, oy + 34 - i * 3],
          [ox + 26 - i * 4, oy + 8],
          doi(ox, oy, goc, 20 + i * 7),
        ),
        (t) => 0.6 + 2 * sin(PI * t),
        [
          [0.4, 0xe4283c, 255],
          [0, 0x6c0818, 240],
        ],
      );
  // máu địch tan: giọt rời khỏi vòng chém, cuốn ngược về người dùng
  if (k >= 4)
    for (let i = 0; i < 24; i++) {
      const g = -1.1 + ((i * VANG) % 1) * 2.2;
      const r0 = 58 + bam(i, 1) * 34;
      const t = kep((k - 3.6 - bam(i, 2) * 0.9) / 3.4);
      if (t <= 0) continue;
      const r = 14 + (r0 - 14) * (1 - t ** 1.3);
      const gg = g * (1 - t * 0.55) + t * 0.5 * (i % 2 ? 1 : -1);
      const [x, y] = doi(ox, oy, gg, r);
      if (r > 20)
        net(
          m,
          [doi(x, y, gg - (i % 2 ? 0.25 : -0.25), 13 + t * 9), [x, y]],
          (q) => 0.2 + q * 1.1,
          [[0, 0xa81830, 215]],
          k === 7 ? 0.6 : 0.9,
        );
      giot(
        m,
        x,
        y,
        1.3 + bam(i, 3) * 1.7 * (1 - t * 0.4),
        gg + PI + (i % 2 ? 0.4 : -0.4),
        k === 7 ? 0.75 : 1,
      );
    }
  // tàn củi ma niệm: than đen viền đỏ quanh chỗ đứng
  if (k >= 5)
    for (let i = 0; i < 8; i++) {
      const [x, y] = [ox + 3 + bam(i, 8) * 24, oy + 20 - bam(i, 9) * 40 - (k - 5) * 5];
      m.sao(x, y, 1, 0x5c0820, 0x18060c, 235);
    }
  return m;
}

/** HU-59 Long Tượng Hộ Thể: TƯỜNG THÀNH mọc quanh chân, đầu VOI trắng dựng sau lưng, RỒNG vàng quấn quanh; pháp thuật dội vào vỡ tan. */
function longTuongHoThe(k) {
  const m = new Man(148, 148);
  const [cx, dat] = [74, 120];
  const mo = [1, 1, 1, 1, 1, 1, 0.7, 0.3][k];
  const len = [0, 0.5, 1, 1, 1, 1, 1, 1][k];
  // rồng: xoắn từ đất lên, đầu ở trên bên phải
  const vong = Array.from({ length: 141 }, (_, i) => {
    const t = i / 140;
    const g = 2.2 + t * 8.6;
    return [cx + cos(g) * (62 - t * 8), dat - 4 - t * 78 + sin(g) * (13 - t * 3), sin(g), t];
  });
  const toi = [0, 0.42, 0.8, 1, 1, 1, 1, 1][k];
  const rong = (truoc) => {
    const n = new Man(m.w, m.h);
    let ds = [];
    const xa = () => {
      if (ds.length > 2) {
        const [t0, t1] = [ds[0][3], ds.at(-1)[3]];
        const r = (q) => {
          const t = t0 + (t1 - t0) * q;
          return 1.2 + 5.2 * min(1, t * 3.4) * (1 - 0.25 * max(0, t - 0.8) * 5);
        };
        net(n, ds, r, [
          [0.84, 0xfff0a4, 255],
          [0.5, 0xf4bc44, 255],
          [0.2, 0xc07c24, 255],
          [0, 0x6c3c10, 255],
        ]);
        // vảy + kỳ lưng
        ds.forEach((p, i) => {
          if (i % 3 || i < 1 || p[3] > toi - 0.03) return;
          const R = r(i / ds.length);
          net(
            n,
            [
              [p[0], p[1] - R + 0.5],
              [p[0] - 2.4, p[1] - R - 4],
            ],
            (t) => 1.7 * (1 - t) + 0.3,
            [[0, 0xe8603c, 255]],
          );
          net(n, cung(p[0], p[1] + 0.6, R * 0.55, R * 0.6, -1.2, 1.2, 8), () => 0.7, [
            [0, 0xa8681c, 235],
          ]);
        });
      }
      ds = [];
    };
    for (const p of vong) {
      if (p[3] > toi) break;
      if (p[2] >= 0 === truoc) ds.push(p);
      else xa();
    }
    xa();
    dan(m, n, () => mo);
  };
  const vo = (x, y) => (k < 6 ? 1 : nhieu(x / 5, y / 5, 3) > (k === 6 ? 0.34 : 0.52) ? mo : 0);
  if (k >= 1) rong(false);
  // đầu voi nhìn thẳng: tai quạt, trán hai gò, vòi buông, ngà cong
  if (k >= 1 && k < 8) {
    const n = new Man(m.w, m.h);
    const cy = 62 + (1 - len) * 30;
    const P = (ds, d = 1) => ds.map(([x, y, g]) => [cx + x * d, cy + y, g]);
    const DA = (x, y, e) => {
      const u = (x - cx) / 24;
      return e < 2.6 ? 0x9ca0b8 : u < -0.2 ? 0xf8f8ff : u > 0.55 ? 0xb8bcd0 : 0xdcdcec;
    };
    for (const d of [-1, 1])
      mang(
        n,
        P(
          [
            [14, -20],
            [30, -30],
            [45, -22],
            [47, -2],
            [38, 18],
            [26, 24],
            [16, 12],
          ],
          d,
        ),
        (x, y, e) => (e < 5 ? 0xb8bcd0 : nhieu(x / 5, y / 8, 2) > 0.6 ? 0xe8b8b8 : 0xf0ccc8),
        0x4c5070,
      );
    // vòi: buông rồi cong
    const voi = cong([cx, cy + 8], [cx + 1, cy + 40], [cx - 14, cy + 50], [cx - 17, cy + 34]);
    net(n, voi, (t) => 9.4 - t * 5, [
      [0.5, 0xe8e8f4, 255],
      [0.2, 0xb8bcd0, 255],
      [0, 0x4c5070, 255],
    ]);
    for (let i = 5; i < 44; i += 5)
      net(
        n,
        [
          [voi[i][0] - 6 + i * 0.08, voi[i][1]],
          [voi[i][0] + 6 - i * 0.08, voi[i][1] + 0.5],
        ],
        () => 0.7,
        [[0, 0x8c90ac, 235]],
      );
    for (const d of [-1, 1])
      net(
        n,
        cong(
          ...P(
            [
              [12, 16],
              [17, 34],
              [25, 38],
              [33, 24],
            ],
            d,
          ),
        ),
        (t) => 4 * (1 - t) + 0.6,
        [
          [0.55, 0xffffff, 255],
          [0.2, 0xf4e4b8, 255],
          [0, 0x7c6440, 255],
        ],
      );
    mang(
      n,
      P([
        [0, -29],
        [9, -35],
        [19, -28],
        [22, -12],
        [18, 6],
        [11, 17],
        [0, 19],
        [-11, 17],
        [-18, 6],
        [-22, -12],
        [-19, -28],
        [-9, -35],
      ]),
      DA,
      0x4c5070,
    );
    net(n, voi.slice(0, 12), (t) => 7 + t, [
      [0.4, 0xdcdcec, 255],
      [0, 0xb8bcd0, 255],
    ]);
    for (const d of [-1, 1]) {
      mang(
        n,
        P(
          [
            [8, -5],
            [13, -8],
            [18, -4],
            [13, -1.5],
          ],
          d,
        ),
        k >= 3 && k <= 5 ? 0xffd850 : 0x342c44,
        0x2c2c48,
      );
      net(
        n,
        P(
          [
            [6, -10],
            [18, -11],
          ],
          d,
        ),
        () => 0.8,
        [[0, 0x8c90ac, 240]],
      );
    }
    // ấn vàng giữa trán
    mang(
      n,
      P([
        [0, -26, 1],
        [4, -19],
        [0, -11, 1],
        [-4, -19],
      ]),
      0xffc838,
      0x9c5c18,
    );
    dan(m, n, (x, y) => (k === 1 ? (y < 104 ? 0.8 : 0) : vo(x, y)));
  }
  // tường thành: vòng gạch có lỗ châu mai, mọc từ đất
  const cao = [5, 13, 20, 22, 22, 22, 20, 17][k];
  m.to((x, y) => {
    const u = (x - cx) / 60;
    if (abs(u) > 1) return null;
    const chan = dat + 3 + sqrt(1 - u * u) * 15;
    const g = Math.asin(u) * 14;
    const rang = (((floor(g / 1.6) % 2) + 2) % 2) * (k > 1 ? 5 : 2);
    const v = chan - y;
    if (v < 0 || v > cao - rang) return null;
    if (vo(x, y) === 0) return null;
    const hang = floor(v / 5.5);
    const cot = (((g / 2.4 + (hang % 2) * 0.5) % 1) + 1) % 1;
    const a = 255 * mo;
    if (v > cao - rang - 1.3) return [0xfff0c8, a];
    if (v % 5.5 < 1 || cot < 0.11) return [0x5c4838, a];
    return [
      abs(u) > 0.8
        ? 0x8c7458
        : bam(hang, floor(g / 2.4 + (hang % 2) * 0.5), 2) > 0.5
          ? 0xd8bc8c
          : 0xc0a074,
      a,
    ];
  });
  if (k >= 1) rong(true);
  // đầu rồng
  if (k >= 3) {
    const n = new Man(m.w, m.h);
    const [hx, hy] = vong[140];
    const P = (ds) => ds.map(([x, y, g]) => [hx - x, hy + y, g]);
    for (const b of [0, 5])
      net(
        n,
        cong(
          ...P([
            [-2 + b, -7],
            [-10 + b, -13],
            [-14 + b, -22],
          ]),
        ),
        (t) => 2.2 * (1 - t) + 0.5,
        [
          [0.4, 0xfff4d0, 255],
          [0, 0x9c6c30, 255],
        ],
      );
    for (let i = 0; i < 5; i++)
      net(
        n,
        cong(
          ...P([
            [-3, -4 + i * 3],
            [-12, -6 + i * 4],
            [-17, -9 + i * 6],
          ]),
        ),
        (t) => 2.4 * (1 - t) + 0.3,
        [[0, 0xe8603c, 255]],
      );
    mang(
      n,
      P([
        [-7, 0],
        [2, 6],
        [11, 9],
        [17, 12],
        [14, 15],
        [3, 13],
        [-7, 8],
      ]),
      0xe0a030,
      0x6c3c10,
    );
    mang(
      n,
      P([
        [-7, -6],
        [1, -10],
        [8, -5],
        [17, -5],
        [22, -1],
        [20, 4],
        [10, 3],
        [-4, 7],
      ]),
      (x, y) => (y < hy - 3 ? 0xffe88c : 0xf0b83c),
      0x6c3c10,
    );
    net(
      n,
      P([
        [15, 4],
        [15, 8],
      ]),
      (t) => 1.6 * (1 - t) + 0.3,
      [[0, 0xffffff, 255]],
    );
    n.sao(hx - 6, hy - 4, 1, 0xffffff, 0xc81c1c);
    for (const d of [-1, 1])
      net(
        n,
        cong(
          ...P([
            [19, 1],
            [27, 2 + d * 7],
            [25, 12 + d * 9],
          ]),
        ),
        () => 0.8,
        [[0, 0xffd860, 245]],
      );
    dan(m, n, () => mo);
  }
  // pháp thuật dội vào: bốn đạo màu khác nhau vỡ ngay ngoài vòng rồng
  if (k >= 3 && k <= 5)
    [
      [-2.7, 0xff7c34],
      [-0.75, 0x5cc8ff],
      [-2.05, 0xa878ff],
      [0.0, 0x7cdc5c],
    ].forEach(([g, c], i) => {
      const t = k - 3 - (i % 2) * 0.5;
      if (t < 0 || t > 2) return;
      const [x, y] = [cx + cos(g) * 64, 70 + sin(g) * 58];
      if (t < 0.6)
        net(m, [doi(x, y, g, 7), [x, y]], (q) => 0.8 + q * 3.4, [
          [0.5, 0xffffff, 255],
          [0, c, 245],
        ]);
      for (let j = 0; j < 6; j++) {
        const gg = g + PI / 2 + (j - 2.5) * 0.5 * (j % 2 ? 1 : -1);
        const p = doi(x, y, gg, 4 + t * 7);
        net(
          m,
          [p, doi(...p, gg, 5)],
          (q) => 1.6 * (1 - q) + 0.3,
          [[0, j % 2 ? 0xffffff : c, 240]],
          1 - t * 0.35,
        );
      }
    });
  if (k === 0) {
    net(m, cung(cx, dat + 3, 60, 15, 0, PI * 2, 90), () => 1.8, [
      [0.4, 0xfff0c8, 250],
      [0, 0xd8a040, 200],
    ]);
    for (let i = 0; i < 10; i++) {
      const x = cx - 50 + i * 11;
      net(
        m,
        [
          [x, dat - 2 - bam(i, 1) * 10],
          [x, dat - 24 - bam(i, 2) * 18],
        ],
        (t) => 1.8 * (1 - t) + 0.3,
        [[0, 0xffd878, 220]],
      );
    }
  }
  return m;
}

/** HU-76 Huyết Trảo Phá Mạch: dải LỤA TRẮNG tung ra, năm ngón cào dọc, lụa rách thành SÁU mảnh; máu theo năm đường chảy không dứt. */
function huyetTraoPhaMach(k) {
  const m = new Man(104, 144);
  const [ox, oy] = [4, 72];
  const dai = [0.5, 1, 1, 1, 1, 1, 1, 1][k];
  const bay = [0, 0, 0, 0.15, 0.5, 1, 1.5, 2][k];
  /** Nửa bề cao và độ võng của dải lụa ở `u`. */
  const nua = (u) => 13 + 17 * em(0, 0.5, u) + 6 * sin(u * 9 - k);
  const gon = (u) => sin(u * 6.6 - k * 0.8 + 0.6) * 25 * em(0, 0.4, u);
  /** Điểm trên lụa: u dọc 0..1 (gần -> xa), v ngang -1..1. */
  const lua = (u, v) => {
    const r = 12 + u * 78;
    return [ox + r, oy + gon(u) + nua(u) * v];
  };
  const cao = [0, 0, 0.35, 0.8, 1, 1, 1, 1][k]; // đường cào đã tới đâu
  // lụa: nghịch ảnh theo hàng
  if (k < 8)
    m.to((x, y) => {
      const u = (x - ox - 12) / 78;
      if (u < 0 || u > dai) return null;
      const v = (y - oy - gon(u)) / nua(u);
      const w = (v + 1) * 3; // sáu dải
      const i = floor(w);
      if (w < 0 || w >= 6) return null;
      const t = w - i;
      const rach = u < cao ? 0.05 + 0.13 * kep((cao - u) * 3) + bay * 0.1 * u : 0;
      if ((i > 0 && t < rach) || (i < 5 && t > 1 - rach)) return null;
      // mảnh rách rơi dần: ăn từ đầu xa vào, theo từng dải
      if (bay > 0.6 && u > 1.25 - (bay - 0.5) * (0.42 + bam(i, 4) * 0.3)) return null;
      if (dai < 1 && u > dai - 0.05) return [0xb8a8b8, 255];
      const mep = i > 0 && u < cao ? t - rach : 9;
      if (mep < 0.07 || (i < 5 && u < cao && 1 - rach - t < 0.06)) return [0xc81c34, 255];
      if (mep < 0.16) return [0xf09c9c, 250];
      if (w < 0.12 || w > 5.88) return [0xa898ac, 255];
      const nep = sin(u * 15 - k * 1.2 + v * 2.2);
      return [
        nep > 0.45 ? 0xffffff : nep < -0.55 ? 0xc4b8cc : 0xece4ec,
        [255, 255, 255, 255, 255, 250, 225, 150][k],
      ];
    });
  // bàn tay cào từ gần ra xa: cổ tay + tay áo đen ở sau, mu bàn tay, năm ngón
  const giuaTay = lua(max(0, cao - 0.36), 0);
  const tay = [giuaTay[0] - (k === 2 ? 0 : 2), (giuaTay[1] + lua(min(1, cao), 0)[1]) / 2];
  for (let i = 0; i < 5; i++) {
    const v = -0.667 + i * 0.333;
    if (k >= 2 && k <= 4) {
      const p = lua(min(1, cao), v);
      if (k < 4) {
        // ngón mọc từ đốt bàn tay, co ở đốt giữa, đầu ngón đẫm máu, móng nhọn
        const mg = lua(min(1.02, cao + 0.1), v);
        const q = [tay[0] + 7 - abs(i - 2) * 1.6, tay[1] - 10 + i * 5];
        const dot = [(q[0] + p[0]) / 2 + 1, (q[1] + p[1]) / 2 - 4 + i * 1.6];
        const T = new Truong(m.w, m.h).net([q, dot], () => 3.2).net([dot, p], (t) => 3.1 - t * 1.1);
        m.do(T, [
          [0.5, 0xf8d8c4, 255],
          [0.2, 0xd8a08c, 255],
          [0, 0x5c2028, 255],
        ]);
        net(
          m,
          [[dot[0] * 0.35 + p[0] * 0.65, dot[1] * 0.35 + p[1] * 0.65], p],
          (t) => 2.6 - t * 0.6,
          [
            [0.4, 0xe83c48, 255],
            [0, 0x8c1020, 255],
          ],
        );
        net(m, [p, mg], (t) => 2.1 * (1 - t) + 0.3, [
          [0.45, 0xffe4d8, 255],
          [0, 0x5c0c18, 255],
        ]);
      } else
        for (let j = 0; j < 3; j++) {
          const g = -0.7 + j * 0.7 + v * 0.6;
          giot(m, ...doi(p[0] - 4, p[1], g, 5 + j), 1.4, g);
        }
    }
    // mu bàn tay đè lên gốc năm ngón, vẽ sau cùng
    if (i === 4 && (k === 2 || k === 3)) {
      const [x, y] = tay;
      mang(
        m,
        [
          [x - 34, y - 11, 1],
          [x - 12, y - 8, 1],
          [x - 10, y + 9, 1],
          [x - 34, y + 13, 1],
        ],
        (u, w) => (w < y - 3 ? 0x54445c : 0x342838),
        0x140c18,
      );
      net(
        m,
        [
          [x - 11, y - 8],
          [x - 10, y + 9],
        ],
        () => 1.4,
        [[0, 0xb01c34, 255]],
      );
      mang(
        m,
        [
          [x - 11, y - 5],
          [x - 3, y - 11],
          [x + 7, y - 13],
          [x + 10, y - 5],
          [x + 10, y + 5],
          [x + 7, y + 13],
          [x - 3, y + 11],
          [x - 11, y + 6],
        ],
        (u, w, e) => (e < 2.6 ? 0xd8a08c : 0xf8d8c4),
        0x5c2028,
      );
      for (let j = 0; j < 4; j++)
        net(
          m,
          [
            [x - 3, y - 6 + j * 4],
            [x + 6, y - 7.5 + j * 5],
          ],
          () => 0.7,
          [[0, 0xc08070, 235]],
        );
    }
    // máu chảy theo rãnh, đọng rồi nhỏ
    if (k >= 4)
      for (let j = 0; j < 4; j++) {
        const u = 0.18 + j * 0.25 + bam(i, j) * 0.1;
        const [x, y] = lua(u, v);
        const L = min((k - 3) * 6 * (0.5 + bam(i, j, 2) * 0.8), 134 - y);
        if (L < 2) continue;
        net(
          m,
          [
            [x, y],
            [x + 0.5, y + L],
          ],
          (t) => 0.9 + t * t * 1.3,
          [
            [0.35, 0xd81c34, 255],
            [0, 0x7c0c1c, 250],
          ],
          k === 7 ? 0.8 : 1,
        );
        if (k >= 6 && (i + j) % 2) giot(m, x + 0.5, min(136, y + L + 5), 1.5, PI / 2, 0.85);
      }
  }
  // mùi máu ngấm ngược về lòng người ra trảo
  if (k >= 5)
    for (let i = 0; i < 3; i++)
      net(
        m,
        khuc(
          cong([56, oy - 26 + i * 26], [34, oy - 34 + i * 34], [ox + 4, oy - 4 + i * 4]),
          (k - 5) * 0.25,
          0.55 + (k - 5) * 0.22,
        ),
        (t) => 2.1 * sin(PI * (0.1 + 0.85 * t)),
        [[0, 0xb83048, 150]],
      );
  return m;
}

/** HU-77 Bạch Cốt Hồng Nhan: giai nhân tuyệt sắc hiện ra giữa phấn hồng; phấn NỨT, nửa mặt lộ xương, rồi đầu lâu cài trâm lao tới cắn. */
function bachCotHongNhan(k) {
  const m = new Man(120, 156);
  const [cx, cy] = [[58, 58, 60, 60, 62, 78, 72, 74][k], 82];
  const S = [0, 0.94, 1, 1, 1, 1.16, 1.16, 0][k];
  const P = (ds, d = 1) => ds.map(([x, y, g]) => [cx + x * d * S, cy + y * S, g]);
  const TOC = (x, y) =>
    nhieu((x - cx) / 3 + 40, (y - cy) / 13 + 9, 1) > 0.62 ? 0x5c4468 : 0x241828;
  const toc = (n, bat = false) => {
    // tóc mây: búi cao hai vòng, tóc buông hai bên
    if (!bat)
      mang(
        n,
        P([
          [0, -47],
          [22, -40],
          [30, -18],
          [31, 8],
          [37, 34],
          [31, 47],
          [22, 36],
          [0, 30],
          [-22, 36],
          [-31, 47],
          [-37, 34],
          [-31, 8],
          [-30, -18],
          [-22, -40],
        ]),
        TOC,
        0x140c18,
      );
    for (const d of [-1, 1]) {
      mang(
        n,
        P(
          [
            [2, -42],
            [5, -60],
            [17, -66],
            [25, -56],
            [19, -42],
          ],
          d,
        ),
        TOC,
        0x140c18,
      );
      mang(
        n,
        P(
          [
            [9, -47],
            [11, -56],
            [17, -57],
            [18, -49],
          ],
          d,
        ),
        (x, y) => (nhieu(x / 3, y / 3, 4) > 0.5 ? 0x5c4468 : 0x3c2c48),
        0x140c18,
      );
    }
  };
  const tram = (n) => {
    // trâm vàng + hoa mẫu đơn + tua ngọc
    net(
      n,
      P([
        [-31, -50],
        [31, -40],
      ]),
      () => 1.4,
      [
        [0.4, 0xffe88c, 255],
        [0, 0xa86c20, 255],
      ],
    );
    for (let i = 0; i < 6; i++) {
      const g = i * 1.047;
      n.do(
        new Truong(m.w, m.h).cham(
          cx + (-19 + cos(g) * 5) * S,
          cy + (-40 + sin(g) * 5) * S,
          5 * S,
          1,
        ),
        [
          [0.5, 0xffb4c8, 255],
          [0.12, 0xf0708c, 255],
          [0, 0x9c2c4c, 255],
        ],
      );
    }
    n.do(new Truong(m.w, m.h).cham(cx - 19 * S, cy - 40 * S, 3 * S, 1), [[0, 0xffe070, 255]]);
    for (let i = 0; i < 5; i++)
      n.sao(cx + 31 * S + sin(i + k) * 1.2, cy + (-37 + i * 5) * S, 1, 0x7ce0c0, 0xf0fff8);
  };
  const nguoi = (n) => {
    toc(n);
    mang(
      n,
      P([
        [-7, 24],
        [7, 24],
        [9, 44],
        [-9, 44],
      ]),
      0xe8b8a8,
      0x8c5058,
    );
    mang(
      n,
      P([
        [0, -32],
        [15, -29],
        [22, -14],
        [22, 4],
        [15, 21],
        [0, 32],
        [-15, 21],
        [-22, 4],
        [-22, -14],
        [-15, -29],
      ]),
      (x, y, e) =>
        e < 2.6
          ? 0xf0c4b4
          : hypot((abs(x - cx) / S - 13) / 6, ((y - cy) / S - 9) / 4) < 1
            ? 0xffc0b8
            : 0xfff0e4,
      0x9c5c60,
    );
    // mái rẽ ngôi
    for (const d of [-1, 1])
      mang(
        n,
        P(
          [
            [0, -34, 1],
            [14, -34],
            [25, -20],
            [25, 2],
            [20, -10],
            [10, -20],
            [1, -25, 1],
          ],
          d,
        ),
        TOC,
      );
    for (const d of [-1, 1]) {
      net(
        n,
        cong(
          ...P(
            [
              [5, -9],
              [11, -14],
              [18, -9],
            ],
            d,
          ),
        ),
        (t) => 1.3 * (1 - t) + 0.5,
        [[0, 0x3c2430, 255]],
      );
      const mo2 = k === 1 ? 0.35 : 1;
      mang(
        n,
        P(
          [
            [4.5, 1],
            [9, -3.6 * mo2],
            [15, -3 * mo2],
            [19, -2.5],
            [14, 3],
            [8, 3.4],
          ],
          d,
        ),
        0xffffff,
      );
      if (k > 1)
        n.do(new Truong(m.w, m.h).cham(cx + (11.4 * d + 0.6) * S, cy - 0.2, 4.2 * S, 1), [
          [0.8, 0xfff8ff, 255],
          [0.5, 0x281020, 255],
          [0, 0x8c3c60, 255],
        ]);
      net(
        n,
        cong(
          ...P(
            [
              [4, 1],
              [10, -7 * mo2],
              [21, -5],
            ],
            d,
          ),
        ),
        (t) => 0.8 + t * 1.1,
        [[0, 0x281020, 255]],
      );
    }
    net(
      n,
      P([
        [1.5, 2],
        [2.4, 10],
        [-0.5, 11.4],
      ]),
      () => 0.7,
      [[0, 0xdc9c90, 235]],
    );
    mang(
      n,
      P([
        [-6.4, 18, 1],
        [-2.4, 15.6],
        [0, 16.8],
        [2.4, 15.6],
        [6.4, 18, 1],
        [0, 22.6],
      ]),
      (x, y) => (y < cy + 18.4 * S ? 0xb81c3c : 0xe83c58),
    );
    // hoa điền giữa trán: ba cánh
    for (const g of [-PI / 2, -PI / 2 - 0.75, -PI / 2 + 0.75])
      net(
        n,
        [[cx, cy - 16 * S], doi(cx, cy - 16 * S, g, 6)],
        (t) => 1.7 * sin(PI * (0.15 + 0.7 * t)),
        [[0, 0xe0304c, 255]],
      );
    tram(n);
  };
  const xuong = (n, ha) => {
    // lao tới: tóc bạt hết ra sau thành từng lọn dài uốn sóng
    if (k === 5)
      for (const lop of [1, 0])
        for (let i = 0; i < 6; i++) {
          const y = cy - 38 + i * 8 + lop * 4;
          const xa = 5 + bam(i, 9, lop) * 26;
          const duong = Array.from({ length: 30 }, (_, j) => {
            const t = j / 29;
            return [
              cx - 6 - t * (cx - 6 - xa),
              y - t * 26 + sin(t * 5.5 + i * 0.45) * 7 * t + i * t * 1.2,
            ];
          });
          net(n, duong, (t) => 6.6 * (1 - t) ** 0.7 + 0.3, [
            [lop ? 2 : 0.75, 0x5c4468, 255],
            [0.2, lop ? 0x241828 : 0x3c2c48, 255],
            [0, 0x140c18, 255],
          ]);
        }
    toc(n, k === 5);
    const X = (x, y, e) =>
      e < 2.6 ? 0xb8a890 : nhieu(x / 5, y / 5, 8) > 0.66 ? 0xd8ccb4 : 0xf8f0dc;
    // hàm dưới
    mang(
      n,
      P([
        [-13, 14 + ha],
        [0, 19 + ha],
        [13, 14 + ha],
        [13, 26 + ha],
        [7, 34 + ha],
        [-7, 34 + ha],
        [-13, 26 + ha],
      ]),
      X,
      0x4c3c34,
    );
    if (ha > 3)
      mang(
        n,
        P([
          [-11, 16],
          [11, 16],
          [10, 20 + ha],
          [0, 23 + ha],
          [-10, 20 + ha],
        ]),
        0x2c0c18,
      );
    mang(
      n,
      P([
        [0, -32],
        [15, -29],
        [23, -14],
        [22, 3],
        [15, 9],
        [13, 20],
        [0, 22],
        [-13, 20],
        [-15, 9],
        [-22, 3],
        [-23, -14],
        [-15, -29],
      ]),
      X,
      0x4c3c34,
    );
    for (const d of [-1, 1]) {
      mang(
        n,
        P(
          [
            [4, -5],
            [11, -9],
            [18, -5],
            [17, 4],
            [9, 6],
            [4, 2],
          ],
          d,
        ),
        0x180c14,
        0x6c5848,
      );
      n.sao(cx + 11 * d * S, cy - 1, 2, 0xf04c70, 0xffd8e0);
    }
    mang(
      n,
      P([
        [0, 5, 1],
        [4, 12],
        [0, 11],
        [-4, 12],
      ]),
      0x2c1820,
    );
    // răng trên / dưới, son môi còn quệt
    for (let i = -3; i <= 3; i++) {
      mang(
        n,
        P([
          [i * 3.4 - 1.5, 14.5, 1],
          [i * 3.4 + 1.5, 14.5, 1],
          [i * 3.2 + 1.3, 20.5, 1],
          [i * 3.2 - 1.3, 20.5, 1],
        ]),
        0xfffff4,
        0x6c5848,
        255,
        0.5,
      );
      if (ha > 3)
        mang(
          n,
          P([
            [i * 3 - 1.3, 18 + ha, 1],
            [i * 3 + 1.3, 18 + ha, 1],
            [i * 3 + 1.4, 24 + ha, 1],
            [i * 3 - 1.4, 24 + ha, 1],
          ]),
          0xfffff4,
          0x6c5848,
          255,
          0.5,
        );
    }
    net(
      n,
      P([
        [-8, 15],
        [0, 13.6],
        [8, 15],
      ]),
      () => 1,
      [[0, 0xd02c4c, 220]],
    );
    // vết nứt sọ
    net(
      n,
      P([
        [9, -30],
        [6, -23],
        [10, -18],
        [7, -12],
      ]),
      () => 0.7,
      [[0, 0x6c5848, 255]],
    );
    tram(n);
  };
  const phan = (n, r, a, hat, X = cx) => {
    m.to((x, y) => {
      const d = hypot(x - X, (y - cy + 4) / 1.05) / r;
      const v =
        nhieu(x / 9, y / 7, hat) * 0.7 + nhieu(x / 4, y / 4, hat + 1) * 0.3 - d ** 2 * 0.62 + n;
      return v < 0.2
        ? null
        : [v > 0.46 ? 0xfff6f4 : v > 0.32 ? 0xffdce0 : 0xf4b0c0, a * (v > 0.32 ? 1 : 0.75)];
    });
  };
  if (k === 0) {
    phan(0.12, 46, 235, 1);
    // bóng người đẹp thấp thoáng trong phấn
    net(m, cung(cx, cy - 4, 17, 25, 0, PI * 2), () => 1.6, [[0, 0xe07c98, 230]]);
  }
  const [A, B] = [new Man(m.w, m.h), new Man(m.w, m.h)];
  if (k >= 1 && k <= 3) nguoi(A);
  if (k >= 3 && k <= 6) xuong(B, [0, 0, 0, 0, 1, 11, 8][k]);
  const nut = (y) => {
    const i = floor(y / 6);
    const diem = (j) => (j % 2 ? 4 : -4) + (bam(j, 2) - 0.5) * 5;
    return cx - 1 + diem(i) + (diem(i + 1) - diem(i)) * (y / 6 - i);
  };
  if (k === 1) {
    dan(m, A, (x, y) => (nhieu(x / 6, y / 6, 2) > 0.16 ? 1 : 0.5));
  } else if (k === 2) dan(m, A);
  else if (k === 3) {
    dan(m, A, (x, y) => (x < nut(y) ? 1 : 0));
    dan(m, B, (x, y) => (x >= nut(y) ? 1 : 0));
    m.to((x, y) => {
      if (y < cy - 32 || y > cy + 32) return null;
      const [a, b] = [nut(y), nut(y - 1)];
      return x > min(a, b) - 1 && x < max(a, b) + 1 ? [0x6c2c3c, 255] : null;
    });
    // mảnh phấn bong
    for (let i = 0; i < 9; i++) {
      const [x, y] = [cx + 6 + bam(i, 1) * 34, cy - 26 + i * 7];
      mang(
        m,
        [
          [x, y, 1],
          [x + 5, y + 2, 1],
          [x + 2, y + 6, 1],
        ],
        0xfff0e4,
        0xe0a49c,
      );
    }
  } else if (k >= 4 && k <= 5) dan(m, B);
  else if (k === 6)
    dan(m, B, (x, y) => (nhieu(x / 5, y / 5, 5) > 0.42 + (y - cy) / 260 ? 0.95 : 0));
  // cánh hoa rơi suốt chiêu
  if (k >= 1)
    for (let i = 0; i < 11; i++) {
      const t = (bam(i, 3) + k * 0.13) % 1;
      const [x, y] = [14 + ((i * VANG) % 1) * 94 + sin(k + i) * 4, 14 + t * 122];
      const g = i + k * 0.7;
      net(
        m,
        [doi(x, y, g, -3.4), doi(x, y, g, 3.4)],
        (q) => 2.3 * sin(PI * (0.12 + 0.8 * q)),
        [
          [0.4, 0xffb4c8, 245],
          [0, 0xd85c80, 240],
        ],
        k === 7 ? 0.8 : 1,
      );
    }
  if (k === 7) {
    phan(-0.02, 48, 120, 6);
    for (let i = 0; i < 4; i++)
      net(
        m,
        [
          [58 + i * 11, cy + 26 + (i % 2) * 8],
          [66 + i * 11, cy + 22 + (i % 2) * 11],
        ],
        () => 1.6,
        [
          [0.4, 0xf8f0dc, 235],
          [0, 0x9c8c74, 235],
        ],
      );
  }
  return m;
}

/** HU-78 Nhiếp Hồn Đoạt Phách: đôi MẮT mở, vòng thôi miên lồng nhau chụp tới; hồn bị RÚT khỏi thân, kéo dài vào mắt; người còn đứng như tượng gỗ. */
function nhiepHonDoatPhach(k) {
  const m = new Man(120, 156);
  const [mx, my, tx, dat] = [18, 60, 94, 112];
  const mo = [0.35, 1, 1, 1, 1, 1, 0.5, 0][k];
  // vòng thôi miên: elip đứng, nhỏ ở mắt, to ở chỗ trúng, trôi dần ra xa
  if (k >= 1 && k <= 5)
    for (let i = 0; i < 6; i++) {
      const t = ((i + k * 0.45) % 6) / 6;
      if (k === 1 && t > 0.7) continue;
      const x = mx + 16 + t * 72;
      const r = 6 + t * 50;
      net(
        m,
        cung(x, my + 14 * t, r * 0.24, r, 0, PI * 2, 80),
        (q) => 0.9 + 0.9 * abs(sin(q * PI * 2 + 0.6)),
        [
          [0.5, 0xf0c8ff, 220],
          [0, i % 2 ? 0x9c40d0 : 0x5c2ca0, 180],
        ],
        (k === 5 ? 0.6 : 1) * (1 - t * 0.35),
      );
    }
  // thân địch: da màu gỗ, đứng thẳng đơ, vân gỗ lan dần
  if (k >= 1) {
    const go = [0, 0, 0.3, 0.6, 1, 1, 1, 1][k];
    const a = [0, 1, 1, 1, 1, 1, 0.85, 0.4][k];
    const n = new Man(m.w, m.h);
    const mau = (thit, goS, goT) => (x, y, e) => {
      if ((dat - y) / 60 > go) return thit;
      return e < 1.8 ? goT : sin(x * 1.1 + nhieu(x / 5, y / 14, 3) * 9) > 0.35 ? goT : goS;
    };
    const Ao = mau(0x3c6c8c, 0xb08454, 0x7c5430);
    mang(
      n,
      [
        [tx - 5, dat - 40],
        [tx + 5, dat - 40],
        [tx + 11, dat - 34],
        [tx + 12, dat - 12],
        [tx + 8, dat - 8],
        [tx + 10, dat, 1],
        [tx - 10, dat, 1],
        [tx - 8, dat - 8],
        [tx - 12, dat - 12],
        [tx - 11, dat - 34],
      ],
      Ao,
      0x2c1c18,
    );
    for (const d of [-1, 1])
      net(
        n,
        [
          [tx + d * 7, dat - 32],
          [tx + d * 7.4, dat - 13],
        ],
        () => 0.7,
        [[0, 0x2c1c18, 235]],
      );
    net(
      n,
      [
        [tx - 10, dat - 21],
        [tx + 10, dat - 21],
      ],
      () => 1.4,
      [[0, 0x4c3020, 255]],
    );
    mang(
      n,
      [
        [tx, dat - 57],
        [tx + 7, dat - 53],
        [tx + 7, dat - 45],
        [tx, dat - 39],
        [tx - 7, dat - 45],
        [tx - 7, dat - 53],
      ],
      mau(0xf0c8a4, 0xc89c68, 0x8c6038),
      0x2c1c18,
    );
    mang(
      n,
      [
        [tx - 8, dat - 49],
        [tx - 8, dat - 57],
        [tx, dat - 61],
        [tx + 8, dat - 57],
        [tx + 8, dat - 49],
        [tx, dat - 54],
      ],
      mau(0x241c28, 0x7c5430, 0x543418),
    );
    n.do(new Truong(m.w, m.h).cham(tx, dat - 62, 4, 1), [[0, go >= 1 ? 0x7c5430 : 0x241c28, 255]]);
    // mắt trống rỗng
    for (const d of [-3, 3]) n.phu(tx + d, dat - 48, k >= 4 ? 0xe88cff : 0x241018, 255);
    n.phu(tx - 1, dat - 43, 0x4c2020, 255);
    n.phu(tx, dat - 43, 0x4c2020, 255);
    dan(m, n, () => a);
  }
  // hồn: đầu và hai tay còn níu lại thân, bị kéo ngang về phía mắt
  if (k >= 2 && k <= 5) {
    const t = [0.16, 0.48, 0.8, 1][k - 2];
    const dg = cong([tx, dat - 34], [tx - 18, dat - 60], [tx - 46, my - 4], [mx + 10, my]);
    const j = floor(t * 48);
    const tail = dg.slice(k === 5 ? 26 : max(0, k === 4 ? 6 : 0), j + 1);
    const HON = [
      [0.55, 0xf4ffff, 235],
      [0.2, 0x9ce4f8, 215],
      [0, 0x4c8cd0, 170],
    ];
    if (tail.length > 2)
      net(m, tail, (q) => (k === 5 ? 3 * (1 - q) + 0.4 : 1.4 + 5.6 * q * (1.15 - q * 0.25)), HON);
    if (k < 5) {
      const [x, y] = dg[j];
      const co = k === 4 ? 0.74 : 1;
      // tay duỗi ngược về thân xác
      for (const b of [-1, 1])
        net(
          m,
          cong(
            [x + 5 * co, y + b * 4],
            [x + 15 * co, y + b * 13 * co - 2],
            [x + 25 * co, y + b * 7 * co + 5],
          ),
          (q) => 2.6 * co * (1 - q * 0.55),
          HON,
        );
      m.do(new Truong(m.w, m.h).cham(x, y, 9.4 * co, 1), HON);
      m.do(new Truong(m.w, m.h).cham(x - 6 * co, y - 7 * co, 3.4 * co, 1), HON);
      for (const b of [-3, 3])
        m.do(new Truong(m.w, m.h).cham(x + b * co, y - 1.5, 1.9 * co, 1), [[0, 0x18306c, 255]]);
      net(
        m,
        [
          [x - 1, y + 3],
          [x + 1, y + 4.6 * co],
        ],
        () => 1.6 * co,
        [[0, 0x18306c, 255]],
      );
    }
  }
  // đôi mắt người thi pháp
  if (mo)
    for (const d of [-1, 1]) {
      const [x, y] = [mx + d * 9.5 + 2, my];
      m.to((u, v) => {
        const a = (u - x) / 8.6;
        if (abs(a) >= 1) return null;
        const giua = y - a * d * 2.4;
        const h = 5.8 * mo * (1 - a * a) ** 0.75;
        const e = v - giua;
        if (abs(e) > h + 1.3) return null;
        if (abs(e) > h - 0.5) return [e < 0 ? 0x18081c : 0x5c1c74, 255];
        const r = hypot(u - x - 1.6, e);
        return [
          r < 1.5
            ? k === 5
              ? 0x9cf0ff
              : 0x18081c
            : r < 3.9
              ? r > 3
                ? 0x7c1ca8
                : 0xf070ff
              : 0xf8ecff,
          255,
        ];
      });
      if (k >= 2 && k <= 5) m.sao(x + 1.6, y, k === 5 ? 6 : 3, 0xf070ff, 0xffffff, 230);
      net(
        m,
        cong([x - 9, y - 9 + d * 1.6], [x, y - 13], [x + 9, y - 9 - d * 1.6]),
        (t) => 1.6 * sin(PI * (0.15 + 0.75 * t)) + 0.3,
        [[0, 0x3c1450, 245]],
        mo,
      );
    }
  // dấu hồn ở lại: con ngươi lớn, trong lòng in BÓNG người thi pháp
  if (k >= 6) {
    const [x, y] = [tx, 34];
    const a = k === 6 ? 1 : 0.8;
    m.to((u, v) => {
      const w = (u - x) / 21;
      if (abs(w) >= 1) return null;
      const h = 12.5 * (1 - w * w) ** 0.8;
      const e = v - y;
      if (abs(e) > h) return null;
      if (abs(e) > h - 1.6) return [0x5c1c74, 250 * a];
      const r = hypot(u - x, e);
      // bóng người tí hon: đầu + thân áo xoè
      const b = abs(u - x);
      const than = e < -2 ? 0 : e < 2.4 ? 4.6 + e * 0.3 : e < 7.6 ? 1.6 + (e - 2.4) * 0.45 : 0;
      if (hypot(b, e + 4.8) < 2.4 || hypot(b, e + 7.6) < 1.2 || b < than)
        return [0x18081c, 255 * a];
      return [r > 10.4 ? 0xf8ecff : r > 9 ? 0x5c1c74 : r > 5.6 ? 0xc050e8 : 0xf4a8ff, 250 * a];
    });
  }
  return m;
}

export const HU_VO_SAC = {
  "HU-55": {
    w: 188,
    h: 84,
    so_khung: 8,
    neo: [4, 42],
    ve: huyetAnhXuyenTam,
    chu_thich:
      "Huyết Ảnh Xuyên Tâm (Vô sắc, line): VẼ RIÊNG: mài đầu ngón trỏ trên đá tới bật máu, điểm một chỉ mảnh xuyên qua; để lại một lỗ nhỏ rỉ máu mãi, ma niệm quấn cổ tay",
  },
  "HU-56": {
    w: 120,
    h: 200,
    so_khung: 8,
    neo: [6, 100],
    ve: suTuHong,
    chu_thich:
      "Sư Tử Hống (Vô sắc, cone): VẼ RIÊNG: khí từ bụng dâng lên họng, đầu sư tử hiện ra há miệng gầm, sóng âm toả nửa vòng từng lớp, đá vụn nảy khỏi đất",
  },
  "HU-57": {
    w: 128,
    h: 132,
    so_khung: 8,
    neo: [4, 66],
    ve: camLongKhau,
    chu_thich:
      "Cầm Long Khấu (Vô sắc, cone): VẼ RIÊNG: cánh tay vảy sắt vươn ra, năm ngón như gọng kìm khoá cổ tay địch, ấn quyết trên tay địch vỡ, rồi giật về",
  },
  "HU-58": {
    w: 116,
    h: 208,
    so_khung: 8,
    neo: [6, 104],
    ve: hoaHuyetPheNguyen,
    chu_thich:
      "Hóa Huyết Phệ Nguyên (Vô sắc, cone): VẼ RIÊNG: máu mình bốc cháy đúc thành lưỡi đao rộng, bổ một vòng; máu địch tan thành giọt bay ngược về người dùng",
  },
  "HU-59": {
    w: 148,
    h: 148,
    so_khung: 8,
    neo: [74, 120],
    ve: longTuongHoThe,
    chu_thich:
      "Long Tượng Hộ Thể (Vô sắc, self): VẼ RIÊNG: tường thành mọc quanh chân, đầu voi trắng dựng sau lưng, rồng vàng quấn quanh; pháp thuật dội vào vỡ tan",
  },
  "HU-76": {
    w: 104,
    h: 144,
    so_khung: 8,
    neo: [4, 72],
    ve: huyetTraoPhaMach,
    chu_thich:
      "Huyết Trảo Phá Mạch (Vô sắc, cone): VẼ RIÊNG: dải lụa trắng tung ra, năm ngón máu cào dọc, lụa rách thành sáu mảnh, máu theo năm đường chảy không dứt",
  },
  "HU-77": {
    w: 120,
    h: 156,
    so_khung: 8,
    neo: [6, 78],
    ve: bachCotHongNhan,
    chu_thich:
      "Bạch Cốt Hồng Nhan (Vô sắc, cone): VẼ RIÊNG: giai nhân hiện ra giữa phấn hồng, phấn nứt lộ nửa mặt xương, rồi đầu lâu cài trâm lao tới cắn, tan thành phấn",
  },
  "HU-78": {
    w: 120,
    h: 156,
    so_khung: 8,
    neo: [6, 78],
    ve: nhiepHonDoatPhach,
    chu_thich:
      "Nhiếp Hồn Đoạt Phách (Vô sắc, cone): VẼ RIÊNG: đôi mắt mở, vòng thôi miên chụp tới, hồn bị rút khỏi thân kéo vào mắt; thân còn lại đứng như tượng gỗ, mang dấu hồn",
  },
};
