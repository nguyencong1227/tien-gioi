// HIỆU ỨNG RIÊNG TỪNG CHIÊU, HỆ LÔI + ÂM, ĐỢT HAI (QUYET_DINH_M3 mục 96.2, #2380). Quy ước như `hu-kim.mjs`: mỗi chiêu một hàm vẽ, một
// bố cục, một nhịp, một bảng màu, lấy ý từ tên và mô tả chiêu trong `shared/`; cỡ khung theo TẦM THẬT, `neo` = chỗ người dùng, hướng PHẢI;
// chiêu giáng xuống đất: `neo` = tâm vùng; đạn bay: `neo` = mũi đạn, `pha` = khoảng khung bay (lặp) và trúng.
import {
  bac3,
  bam,
  cong,
  cung,
  dan,
  doi,
  gay,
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

const { PI, cos, sin, hypot, max, min, floor, abs, atan2 } = Math;

/** HU-68 Lôi Hỏa Chưởng: chưởng đẩy ra, SẤM dẫn đường đánh vào cương thi, LỬA chạy theo đúng đường sấm; cương thi hoá than rồi tan tro. */
function loiHoaChuong(k, nguoi = true) {
  const m = new Man(112, 172);
  const [ox, oy] = [4, 86];
  const [zx, zd] = [82, 122]; // cương thi: tâm, chân
  const chay = [0, 0, 0, 0.35, 0.8, 1, 1, 1][k];
  // cương thi: mũ quan tròn, áo dài, hai tay duỗi thẳng về người dùng (bản cho game bỏ, cả đống tro ở khung cuối)
  if (nguoi && k < 7) {
    const n = new Man(m.w, m.h);
    const than = (goc, sam) => (x, y, e) => {
      const t = (zd - y) / 78;
      if (chay >= 1) return nhieu(x / 4, y / 5, 4) > 0.6 ? 0xff7a2c : e < 2 ? 0x18100c : 0x342824;
      if (chay > 0 && 1 - t < chay) return nhieu(x / 5, y / 5, 4) > 0.5 ? 0x342824 : 0x5c3020;
      return e < 2.4 ? sam : goc;
    };
    const lac = k === 2 ? 2 : 0;
    const X = (x) => zx + lac + x;
    mang(
      n,
      [
        [X(-10), zd - 46],
        [X(9), zd - 47],
        [X(13), zd - 30],
        [X(12), zd - 8],
        [X(15), zd, 1],
        [X(-14), zd, 1],
        [X(-11), zd - 8],
        [X(-12), zd - 30],
      ],
      than(0x3c4c8c, 0x28306c),
      0x14142c,
    );
    net(
      n,
      [
        [X(0), zd - 44],
        [X(1), zd - 2],
      ],
      () => 1.2,
      [[0, chay > 0.3 ? 0x5c3020 : 0xc89c3c, 255]],
    );
    for (const b of [0, 7]) {
      mang(
        n,
        [
          [X(6), zd - 46 + b],
          [X(-16), zd - 45 + b],
          [X(-20), zd - 41 + b],
          [X(-16), zd - 36 + b],
          [X(6), zd - 35 + b],
        ],
        than(0x4c5ca0, 0x303c7c),
        0x14142c,
      );
      for (let i = 0; i < 3; i++)
        net(
          n,
          [
            [X(-19), zd - 43 + b + i * 2.6],
            [X(-27), zd - 43 + b + i * 2.8],
          ],
          (t) => 1.3 - t * 0.7,
          [[0, chay > 0.8 ? 0x342824 : 0x9cc4a4, 255]],
        );
    }
    mang(
      n,
      [
        [X(-9), zd - 62],
        [X(-1), zd - 65],
        [X(8), zd - 62],
        [X(9), zd - 52],
        [X(2), zd - 45],
        [X(-7), zd - 48],
      ],
      than(0xa8ccac, 0x7ca488),
      0x14142c,
    );
    mang(
      n,
      [
        [X(-13), zd - 61, 1],
        [X(12), zd - 62, 1],
        [X(9), zd - 67],
        [X(7), zd - 74],
        [X(-1), zd - 77],
        [X(-9), zd - 73],
        [X(-10), zd - 67],
      ],
      than(0x343044, 0x201c30),
      0x14101c,
    );
    n.sao(X(-1), zd - 78, 1, 0xd83c3c, 0xff8c7c);
    for (const e of [-5, 2]) n.sao(X(e), zd - 56, 1, chay ? 0xff7a2c : 0xd82c2c, 0xffe0a0);
    for (const e of [-4, 0])
      net(
        n,
        [
          [X(e), zd - 50],
          [X(e), zd - 46],
        ],
        (t) => 0.9 - t * 0.5,
        [[0, 0xffffff, 255]],
      );
    dan(
      m,
      n,
      k === 6
        ? (x, y) => (nhieu(x / 4, y / 4, 7) > 0.2 + kep((zd - y) / 78) * 0.5 ? 1 : 0)
        : () => (k === 0 ? 0.75 : 1),
    );
  }
  // bàn tay chưởng: tay áo vàng nghệ, năm ngón dựng
  if (k < 5) {
    const x = ox + [12, 24, 26, 24, 20][k];
    const a = [1, 1, 1, 0.9, 0.5][k];
    const n = new Man(m.w, m.h);
    mang(
      n,
      [
        [ox - 4, oy - 8, 1],
        [x - 8, oy - 7, 1],
        [x - 6, oy + 8, 1],
        [ox - 4, oy + 12, 1],
      ],
      (u, v) => (v < oy ? 0xf0b43c : 0xb87424),
      0x5c3014,
    );
    for (let i = 0; i < 4; i++)
      net(
        n,
        cong([x, oy - 6 + i * 4], [x + 3, oy - 13 + i * 3], [x + 5 - i * 0.4, oy - 21 + i * 4.4]),
        (t) => 2.8 - t * 0.8,
        [
          [0.4, 0xffe4cc, 255],
          [0, 0x8c5040, 255],
        ],
      );
    mang(
      n,
      [
        [x - 7, oy - 6],
        [x + 1, oy - 10],
        [x + 7, oy - 5],
        [x + 7, oy + 6],
        [x, oy + 10],
        [x - 7, oy + 6],
      ],
      (u, v, e) => (e < 2.4 ? 0xe4a88c : 0xffe4cc),
      0x8c5040,
    );
    net(
      n,
      [
        [x - 1, oy + 7],
        [x + 8, oy + 10],
      ],
      () => 2.4,
      [
        [0.4, 0xffe4cc, 255],
        [0, 0x8c5040, 255],
      ],
    );
    dan(m, n, () => a);
    if (k < 2) {
      m.do(new Truong(m.w, m.h).cham(x + 8, oy, 8 + k * 4, 1), [
        [0.6, 0xffffff, 255],
        [0.3, 0xfff08c, 235],
        [0, 0xa078ff, 170],
      ]);
    }
  }
  // ba đường sấm: đường giữa trúng cương thi, hai đường mở quạt 108°
  const D = [-0.78, -0.04, 0.72].map((g, i) =>
    gay(doi(ox + 26, oy, g, 8), i === 1 ? [zx - 6, oy - 2] : doi(ox, oy, g, 90), 9, 6.5, i * 7 + 3),
  );
  if (k >= 1 && k <= 3)
    D.forEach((d, i) => {
      const toi = k === 1 ? 0.55 : 1;
      net(
        m,
        khuc(d, 0, toi),
        (t) => (k === 3 ? 1.2 : 3) * (1.1 - t * 0.5),
        bac3(0xffffff, 0xfff08c, 0x8c60f0),
        k === 3 ? 0.8 : 1,
      );
      if (k === 2)
        for (const q of [3, 6])
          net(
            m,
            gay(d[q], doi(...d[q], (i - 1) * 0.7 + (q === 3 ? 0.9 : -0.9), 17), 3, 3, i + q),
            (t) => 1.8 * (1 - t) + 0.3,
            bac3(0xffffff, 0xfff08c, 0x8c60f0),
          );
    });
  // lửa chạy theo sau: ngọn mọc dọc đúng ba đường sấm, dâng rồi tàn
  if (k >= 3 && k <= 6) {
    const T = new Truong(m.w, m.h);
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 12; j++) {
        const t = (j + 0.5) / 12;
        const den = [0.6, 1.1, 1.1, 1.1][k - 3];
        const tu = [-1, -1, 0.25, 0.6][k - 3];
        if (t > den || t < tu) continue;
        const d = D[i];
        const p = floor(t * (d.length - 1));
        const f = t * (d.length - 1) - p;
        const q = d[min(p + 1, d.length - 1)];
        const [x, y] = [d[p][0] + (q[0] - d[p][0]) * f, d[p][1] + (q[1] - d[p][1]) * f];
        const h = (13 + bam(i, j, k) * 15) * [0.8, 1.05, 0.9, 0.6][k - 3];
        const r = [5, 4.3, 4.6, 3.2][k - 3];
        T.net(
          cong([x, y + 5], [x + 4 * sin(j + k), y - h * 0.5], [x - 5 + bam(j, k) * 6, y + 3 - h]),
          (s) => r * (1 - s) ** 0.75 + 0.3,
          (s) => 1.05 - s * 0.75,
        );
      }
    m.do(T, [
      [0.86, 0xfff4b8, 255],
      [0.62, 0xffb83c, 252],
      [0.36, 0xf8702c, 248],
      [0.14, 0xc82c20, 235],
      [0, 0x7c1c28, 190],
    ]);
  }
  // tro: vảy xám đen bay lên, vài đốm than
  if (k >= 6)
    for (let i = 0; i < 34; i++) {
      const y = zd - bam(i, 1) * 74 - (k - 6) * 12;
      const x = zx - 16 + bam(i, 2) * 34 + (k - 6) * (4 + bam(i, 3) * 8);
      if (x > 107 || y < 6) continue;
      const c = i % 5 === 0 ? 0xff8c3c : i % 2 ? 0x342824 : 0x7c7068;
      net(
        m,
        [
          [x, y],
          [x + 2.5, y - 1.5],
        ],
        () => 1 + bam(i, 4) * 0.8,
        [[0, c, 235]],
        k === 7 ? 0.8 : 1,
      );
    }
  if (nguoi && k === 7)
    mang(
      m,
      [
        [zx - 17, zd + 1],
        [zx - 6, zd - 6],
        [zx + 5, zd - 8],
        [zx + 17, zd + 1],
        [zx, zd + 4],
      ],
      (x, y) => (nhieu(x / 3, y / 2, 5) > 0.55 ? 0x7c7068 : 0x4c403c),
      0x241c18,
      220,
    );
  return m;
}

/** HU-69 Âm Lôi Chấn Hồn: SẤM ÂM màu đen đánh trúng quả CHUÔNG khói; không một tia sáng, chỉ chuông lắc và BÓNG CHUÔNG rung nhoè ra hai bên. */
function amLoiChanHon(k) {
  const m = new Man(164, 236);
  const [cx, dinh] = [86, 62];
  const lac = [0, 0, 0.26, -0.24, 0.18, -0.12, 0.05, 0][k];
  // chuông: xoay quanh quai treo
  const chuong = (g, s, mau, vien, a, dac) => {
    const [c, q] = [cos(g), sin(g)];
    const P = [
      [-9, 2],
      [9, 2],
      [22, 12],
      [28, 36],
      [31, 66],
      [41, 90, 1],
      [0, 97],
      [-41, 90, 1],
      [-31, 66],
      [-28, 36],
      [-22, 12],
    ].map(([x, y, n]) => [cx + (x * c - y * q) * s, dinh + (x * q + y * c) * s, n]);
    const n = new Man(m.w, m.h);
    mang(n, P, mau, vien, 255, dac ? 1.5 : 2.2);
    if (dac) {
      const T = (x, y) => [cx + (x * c - y * q) * s, dinh + (x * q + y * c) * s];
      net(n, cung(cx, dinh - 5, 7, 8, 2.6, 6.8, 20), () => 2.2, [
        [0.4, 0x8c94c8, 255],
        [0, 0x1c1838, 255],
      ]);
      for (const y of [18, 24, 72, 78])
        net(n, [T(-(24 + y * 0.09), y), T(0, y + 5), T(24 + y * 0.09, y)], () => 0.9, [
          [0, 0x9ca4dc, 235],
        ]);
      for (const x of [-18, -6, 6, 18])
        for (const y of [36, 46, 56])
          n.do(new Truong(m.w, m.h).cham(...T(x, y + (abs(x) < 10 ? 2 : 0)), 3, 1), [
            [0.5, 0xb4bcf0, 255],
            [0, 0x28244c, 255],
          ]);
    }
    dan(m, n, () => a);
  };
  const mo = [0.55, 1, 1, 1, 1, 0.9, 0.6, 0.26][k];
  // bóng rung: viền chuông nhân đôi toả sang hai bên, càng xa càng mờ
  if (k >= 2 && k <= 6)
    for (let i = 3; i >= 1; i--) {
      const s = 1 + i * 0.1 + (k - 2) * 0.03;
      for (const d of [-1, 1])
        chuong(
          lac * 0.8 + d * i * 0.065,
          s,
          () => null,
          i % 2 ? 0x7c84d8 : 0x504c9c,
          [0.85, 0.6, 0.38][i - 1] * (k === 6 ? 0.5 : 1),
          false,
        );
    }
  chuong(
    lac,
    1,
    (x, y, e) => {
      const u = (x - cx + sin(lac) * (y - dinh)) / 34;
      return nhieu(x / 7, y / 11, 3) > 0.72 && k > 4
        ? 0x5c60a0
        : e < 3
          ? 0x342c60
          : u < -0.35
            ? 0x7478b8
            : u > 0.4
              ? 0x342c60
              : 0x504c8c;
    },
    0x1c1838,
    mo,
    true,
  );
  // quả lắc
  if (k >= 1 && k < 7) {
    const g = PI / 2 - lac * 1.7;
    net(
      m,
      [doi(cx, dinh + 60, g, 14), doi(cx, dinh + 60, g, 44)],
      (t) => 1.6 + t * 4.4,
      [
        [0.45, 0x9ca4dc, 255],
        [0, 0x1c1838, 255],
      ],
      mo,
    );
  }
  // sấm âm: tia đen lõi đặc, viền xanh xám lạnh; ba tia dồn xuống quai chuông
  if (k <= 3) {
    const DEN = [
      [0.3, 0x08060f, 255],
      [0, 0x7ca8b4, 225],
    ];
    const so = [1, 3, 3, 2][k];
    for (let i = 0; i < so; i++) {
      const tu = [
        [104, 3],
        [40, 8],
        [152, 10],
      ][i];
      const d = gay(tu, [cx + (i - (i ? 1.5 : 0)) * 6, dinh - 8], 9, 9, i * 5 + 2);
      net(
        m,
        khuc(d, 0, k === 0 ? 0.6 : 1),
        (t) => ([3, 4.4, 3.4, 1.7][k] - i * 0.5) * (0.4 + t * 0.7),
        DEN,
        k === 3 ? 0.7 : 1,
      );
      net(
        m,
        gay(d[4], doi(...d[4], PI / 2 + (i % 2 ? 0.9 : -0.9), 22), 4, 4, i + 9),
        (t) => 2.3 * (1 - t) + 0.4,
        DEN,
        k === 0 ? 0 : k === 3 ? 0.6 : 1,
      );
    }
  }
  // kẻ bị quét mang DẤU HỒN: đốm lửa hồn xanh nhạt cháy lặng trong quạt
  if (k >= 4)
    for (let i = 0; i < 7; i++) {
      const [x, y] = [
        [34, 88],
        [24, 142],
        [52, 186],
        [92, 200],
        [132, 182],
        [150, 126],
        [138, 70],
      ][i];
      const h = (12 + sin(k * 2 + i) * 2.5) * [0.7, 1, 1, 0.9][k - 4];
      net(
        m,
        cong([x, y + 3], [x + 3 * sin(k + i), y - h * 0.4], [x + 1.5, y - h]),
        (t) => 4.2 * (1 - t) ** 0.8 + 0.3,
        [
          [0.6, 0xf0ffff, 250],
          [0.25, 0x7cd0d8, 240],
          [0, 0x2c4c7c, 210],
        ],
        k === 7 ? 0.85 : 1,
      );
    }
  return moTren(m, 5);
}

/** HU-70 Lôi Âm: ẤN ĐỒNG vuông khắc sấm nện xuống, đất lún thành dấu ấn sáng, tiếng sét dội từng vòng gãy khúc; sao choáng xoay trên đầu. */
function loiAm(k) {
  const m = new Man(156, 156);
  const [cx, dat] = [78, 112];
  const cao = [74, 34, 0, 0, 9, 17, 27, 34][k];
  const mo = [1, 1, 1, 1, 1, 0.85, 0.42, 0][k];
  // dấu ấn trên đất: hình thoi (vuông nhìn xiên) có tia chớp
  const thoi = (r) => [
    [cx - r, dat, 1],
    [cx, dat - r * 0.5, 1],
    [cx + r, dat, 1],
    [cx, dat + r * 0.5, 1],
  ];
  if (k >= 2) {
    const a = 255 * [1, 1, 1, 1, 0.85, 0.5][k - 2];
    mang(m, thoi(37), (x, y, e) => (e < 3.5 ? 0x8cf0ff : 0x1c3448), 0x0c1c2c, a);
    const z = [
      [cx + 9, dat - 11],
      [cx - 8, dat + 1],
      [cx + 5, dat],
      [cx - 9, dat + 12],
    ];
    net(
      m,
      z,
      () => 2.1,
      [
        [0.4, 0xffffff, 255],
        [0, 0x5cd8f8, 255],
      ],
      a / 255,
    );
    // nứt toả
    for (let i = 0; i < 8; i++) {
      const g = i * 0.785 + 0.39;
      const p = (r) => [cx + cos(g) * r, dat + sin(g) * r * 0.5];
      net(
        m,
        gay(p(36), p(48 + bam(i, 1) * 18), 4, 3, i),
        (t) => 1.9 * (1 - t) + 0.3,
        [[0, 0x2c2420, 235]],
        a / 255,
      );
    }
  }
  // tiếng sét: vòng elip gãy khúc toả tới mép tầm
  if (k >= 2 && k <= 5)
    for (let i = 0; i < 3; i++) {
      const r = 34 + (k - 2) * 15 - i * 14;
      if (r < 36 && k > 2) continue;
      if (r < 20 || r > 71 || (k > 3 && i === 2)) continue;
      const n = 36;
      const ds = Array.from({ length: n + 1 }, (_, j) => {
        const g = ((j % n) / n) * PI * 2;
        const R = r + (j % 2 ? 4 : -3) + bam(j % n, k, i) * 2;
        return [cx + cos(g) * R, dat + sin(g) * R * 0.5];
      });
      net(m, ds, () => 2.1 - i * 0.4, bac3(0xffffff, 0xffe48c, 0x3c8cf0), 1 - (r - 34) / 80);
    }
  // ấn: khối đồng vuông nhìn xiên, núm đầu thú, thân khắc chớp
  if (mo) {
    const n = new Man(m.w, m.h);
    const y0 = dat - cao;
    const bep = k === 2 ? 0.86 : 1;
    const H = 34 * bep;
    const R = 34 * (k === 2 ? 1.06 : 1);
    const Y = (y) => y0 - y;
    mang(
      n,
      [
        [cx - R, Y(0), 1],
        [cx, Y(-R * 0.5), 1],
        [cx, Y(H - R * 0.5), 1],
        [cx - R, Y(H), 1],
      ],
      (x, y, e) => (e < 3 ? 0xf0b464 : nhieu(x / 5, y / 6, 3) > 0.68 ? 0x5c9c84 : 0xc47c38),
      0x3c2010,
    );
    mang(
      n,
      [
        [cx + R, Y(0), 1],
        [cx, Y(-R * 0.5), 1],
        [cx, Y(H - R * 0.5), 1],
        [cx + R, Y(H), 1],
      ],
      (x, y, e) => (e < 3 ? 0xb87438 : nhieu(x / 5, y / 6, 5) > 0.68 ? 0x3c7464 : 0x8c5024),
      0x3c2010,
    );
    mang(
      n,
      [
        [cx - R, Y(H), 1],
        [cx, Y(H + R * 0.5), 1],
        [cx + R, Y(H), 1],
        [cx, Y(H - R * 0.5), 1],
      ],
      (x, y, e) => (e < 3 ? 0xffdc94 : 0xe0a050),
      0x3c2010,
    );
    // chớp khắc hai mặt
    const sang = k >= 1 && k <= 4;
    for (const d of [-1, 1]) {
      const q = (u, v) => [cx + d * R * u, Y(H * v - R * 0.5 * (1 - u))];
      net(n, [q(0.62, 0.86), q(0.36, 0.5), q(0.6, 0.5), q(0.34, 0.14)], () => 1.7, [
        [0.35, sang ? 0xffffff : 0x5c3014, 255],
        [0, sang ? 0x5cd8f8 : 0x3c2010, 255],
      ]);
    }
    // núm: thú phục có hai tai
    const N = Y(H) - 3;
    mang(
      n,
      [
        [cx - 13, N + 3],
        [cx - 11, N - 9],
        [cx - 3, N - 13],
        [cx + 8, N - 11],
        [cx + 14, N - 2],
        [cx + 11, N + 5],
        [cx - 6, N + 6],
      ],
      (x, y, e) => (y < N - 4 ? 0xffdc94 : e < 2.5 ? 0xa86428 : 0xd8944c),
      0x3c2010,
    );
    mang(
      n,
      [
        [cx - 17, N - 6],
        [cx - 14, N - 16],
        [cx - 6, N - 18],
        [cx - 1, N - 11],
        [cx - 4, N - 2],
        [cx - 14, N - 1],
      ],
      (x, y) => (y < N - 11 ? 0xffdc94 : 0xd8944c),
      0x3c2010,
    );
    for (const [a, b] of [
      [-14, -15],
      [-5, -17],
    ])
      net(
        n,
        [
          [cx + a, N + b],
          [cx + a - 1, N + b - 6],
        ],
        (t) => 2.3 * (1 - t) + 0.4,
        [
          [0.4, 0xe0a050, 255],
          [0, 0x3c2010, 255],
        ],
      );
    n.sao(cx - 11, N - 9, 1, 0x5cd8f8, 0xffffff);
    dan(m, n, () => mo);
  }
  // rơi: vệt kéo trên không, bóng trên đất
  if (k < 2) {
    m.to((x, y) =>
      hypot((x - cx) / (22 + k * 12), (y - dat) / (11 + k * 6)) < 1
        ? [0x101820, 90 + k * 50]
        : null,
    );
    if (k === 1)
      for (const b of [-30, -15, 15, 30])
        net(
          m,
          [
            [cx + b, 4 + abs(b) * 0.3],
            [cx + b, dat - cao - 48 + abs(b) * 0.6],
          ],
          (t) => 1.7 * t,
          [[0, 0xffe48c, 215]],
        );
  }
  // bụi toé lúc nện
  if (k === 2 || k === 3)
    for (let i = 0; i < 14; i++) {
      const g = i * 0.449;
      const r = 44 + (k - 2) * 12 + bam(i, 3) * 8;
      const [x, y] = [cx + cos(g) * r, dat + sin(g) * r * 0.5 - 3 - (k - 2) * 4];
      m.do(new Truong(m.w, m.h).cham(x, y, 4.5 - (k - 2) * 1.2, 1), [
        [0.4, 0xe8d8b8, 230],
        [0, 0xa89070, 190],
      ]);
    }
  // sao choáng: vòng sao năm cánh xoay nghiêng
  if (k >= 4)
    for (let i = 0; i < 6; i++) {
      const g = i * 1.047 + k * 0.5;
      const [x, y] = [cx + cos(g) * 64, dat - 82 + sin(g) * 13];
      const r = 6.4 + sin(g) * 1.6;
      mang(
        m,
        Array.from({ length: 10 }, (_, j) => [
          ...doi(x, y, -PI / 2 + j * 0.628, j % 2 ? r * 0.45 : r),
          1,
        ]),
        sin(g) > 0 ? 0xfff08c : 0xe0b440,
        0x7c5014,
        k === 7 ? 190 : 255,
        0.8,
      );
    }
  return moTren(m, 6);
}

/** HU-71 Tử Điện Xuyên Vân: cây TRÂM TÍM hoá tia sét mảnh xuyên qua từng VÀNH MÂY; trúng thì sét chạy rễ, chỗ tê còn lại dấu trâm. */
function tuDienXuyenVan(k) {
  const m = new Man(168, 104);
  const [nx, y0] = [112, 52];
  const SET = bac3(0xffffff, 0xd890ff, 0x6c2cc8);
  const may = (x, r, a, no) => {
    // vành mây: các cụm tròn xếp quanh elip đứng, phần sau vẽ trước
    for (let i = 0; i < 12; i++) {
      const g = i * 0.5236 + 0.2;
      const [u, v] = [x + cos(g) * r * 0.36, y0 + sin(g) * r];
      m.do(new Truong(m.w, m.h).cham(u, v, (4.8 + bam(i, 3) * 2.2) * no, 1), [
        [0.55, 0xf4ecff, 245 * a],
        [0.2, 0xc4b0e4, 235 * a],
        [0, 0x8870b8, 200 * a],
      ]);
    }
  };
  if (k < 4) {
    // bay: hai vành mây trôi ngược về sau (lặp khép kín), sét kéo đuôi
    for (let i = 0; i < 2; i++) {
      const t = (k / 8 + i / 2) % 1;
      may(88 - t * 74, 9 + t * 17, kep(1.15 - t) * (t < 0.1 ? 0.75 : 1), 0.7 + t * 0.35);
    }
    for (let i = 0; i < 2; i++)
      net(
        m,
        gay([6 + i * 14, y0 + (i ? 7 : -5)], [nx - 34, y0], 9, 6 - i * 2, k * 3 + i),
        (t) => (i ? 0.5 : 0.8) + t * (i ? 1 : 2),
        SET,
        i ? 0.8 : 1,
      );
    // trâm: thân thuôn, đầu trâm hình cụm mây tím + hạt ngọc
    net(
      m,
      [
        [nx - 38, y0],
        [nx, y0],
      ],
      (t) => 2.9 * (1 - t) ** 0.6 + 0.4,
      [
        [0.55, 0xf8e4ff, 255],
        [0.2, 0xa050e0, 255],
        [0, 0x3c1470, 255],
      ],
    );
    for (const [a, b, r] of [
      [-41, -5, 5],
      [-41, 5, 5],
      [-47, 0, 5.6],
      [-37, 0, 4],
    ])
      m.do(new Truong(m.w, m.h).cham(nx + a, y0 + b, r, 1), [
        [0.6, 0xf0c4ff, 255],
        [0.25, 0x9c48d8, 255],
        [0, 0x3c1470, 255],
      ]);
    m.do(new Truong(m.w, m.h).cham(nx - 42, y0, 2.6, 1), [[0, 0xfff4c0, 255]]);
    m.sao(nx + 1, y0, 4 + (k % 2) * 2, 0xd890ff, 0xffffff);
    return m;
  }
  const t = k - 4;
  // trúng: vành mây lớn bị thủng, vỡ dần
  if (t < 4) may(nx - 6, 22 + t * 7, [1, 0.85, 0.55, 0.3][t], 1.15 - t * 0.2);
  // sét chạy rễ từ mũi trâm, tự tìm đường: nhánh nào cũng quay về phía dấu cũ
  if (t < 4)
    for (let i = 0; i < 7; i++) {
      const g = -1.5 + i * 0.5 + (bam(i, 2) - 0.5) * 0.3;
      const R = [16, 38, 43, 46][t] * (0.75 + bam(i, 5) * 0.3);
      const d = gay([nx, y0], doi(nx, y0, g, R), 6, 5, i * 3 + (t > 1 ? 1 : t));
      const e = khuc(d, t > 1 ? (t - 1) * 0.3 : 0, 1);
      net(m, e, (q) => [2.6, 2.4, 1.6, 1.1][t] * (1 - q * 0.7), SET, [1, 1, 0.9, 0.7][t]);
      if (t === 1 || t === 2)
        net(
          m,
          gay(d[3], doi(...d[3], g + (i % 2 ? 0.9 : -0.9), 13), 3, 3, i),
          (q) => 1.3 * (1 - q) + 0.3,
          SET,
          0.9,
        );
    }
  if (t === 0) {
    m.do(new Truong(m.w, m.h).cham(nx, y0, 14, 1), [
      [0.5, 0xffffff, 255],
      [0.2, 0xe8b4ff, 235],
      [0, 0x9c48d8, 180],
    ]);
  }
  // trâm cắm lại, rung rồi mờ; vòng tê gợn quanh
  if (t >= 1) {
    const a = [1, 1, 0.9, 0.6][t - 1];
    const lech = [2, -1.6, 1, 0][t - 1];
    net(
      m,
      [
        [nx - 32, y0 + lech * 2.4],
        [nx + 3, y0],
      ],
      (q) => 2.6 * (1 - q) ** 0.6 + 0.4,
      [
        [0.55, 0xf8e4ff, 255],
        [0.2, 0xa050e0, 255],
        [0, 0x3c1470, 255],
      ],
      a,
    );
    for (const [u, v, r] of [
      [-35, -4.4, 4.4],
      [-35, 4.4, 4.4],
      [-40, 0, 5],
    ])
      m.do(
        new Truong(m.w, m.h).cham(nx + u, y0 + v + lech * 2.6, r, 1),
        [
          [0.55, 0xf0c4ff, 255],
          [0.2, 0x9c48d8, 255],
          [0, 0x3c1470, 255],
        ],
        a,
      );
    for (let i = 0; i < 2; i++) {
      const r = 8 + i * 7 + (t % 2) * 3;
      net(
        m,
        cung(nx + 3, y0, r * 0.5, r, -1.9, 1.9, 30),
        (q) => 1.4 * sin(PI * q) + 0.2,
        [[0, 0xd890ff, 225]],
        a * (1 - i * 0.3),
      );
    }
  }
  return m;
}

/** HU-72 Thực Hồn Nhất Chỉ: ngón tay ĐEN như nhúng mực chấm tới, mực loang thành VẾT BẦM tím vàng ăn dần ra, giữa vết là lỗ hồn rỉ khói. */
function thucHonNhatChi(k) {
  const m = new Man(108, 140);
  const [oy, bx] = [70, 72];
  // vết bầm: nhiều tầng màu như bầm cũ, mép thuỳ
  if (k >= 2) {
    const R = [10, 20, 28, 31, 32, 32][k - 2];
    const a = [1, 1, 1, 1, 0.8, 0.42][k - 2];
    m.to((x, y) => {
      const d = hypot(x - bx, (y - oy) * 0.92);
      const g = atan2(y - oy, x - bx);
      const r =
        R *
        (0.8 +
          0.24 * sin(g * 3 + 1) * 0.5 +
          0.34 * (nhieu(cos(g) * 2.4 + 9, sin(g) * 2.4 + 9, 2) - 0.3));
      const t = d / r + (nhieu(x / 5, y / 5, 6) - 0.5) * 0.3;
      if (t > 1) return null;
      return [
        t < 0.2
          ? 0x0c0610
          : t < 0.42
            ? 0x2c1040
            : t < 0.62
              ? 0x5c2470
              : t < 0.78
                ? 0x4c5490
                : t < 0.9
                  ? 0x7c9058
                  : 0xc8b860,
        (t < 0.9 ? 245 : 200) * a,
      ];
    });
    // mao mạch thâm toả khỏi vết
    if (k >= 3)
      for (let i = 0; i < 9; i++) {
        const g = i * 0.698 + 0.25;
        const L = R + 5 + bam(i, 4) * 8;
        if (bx + cos(g) * L > 105) continue;
        net(
          m,
          gay(doi(bx, oy, g, R * 0.55), doi(bx, oy, g, L), 6, 3, i),
          (t) => 1.5 * (1 - t) + 0.4,
          [[0, 0x341448, 245]],
          a,
        );
      }
  }
  // hồn bị ăn: khói lam nhạt rút khỏi lỗ, uốn về đầu ngón
  if (k >= 4 && k < 8)
    for (let i = 0; i < 3; i++) {
      const di = Array.from({ length: 40 }, (_, j) => {
        const t = j / 39;
        const cao = sin(PI * t) * (30 + i * 13);
        return [bx - t * (bx - 24), oy - 4 * t - cao + sin(t * 11 + i * 2 + k) * 3.4 * sin(PI * t)];
      });
      net(
        m,
        khuc(di, kep((k - 5) * 0.28), min(1, 0.5 + (k - 4) * 0.27)),
        (t) => (2.9 - i * 0.5) * sin(PI * (0.06 + 0.86 * t)),
        [
          [0.55, 0xe8fbff, 235],
          [0.2, 0xa4d4ec, 215],
          [0, 0x5c7ca8, 170],
        ],
        [1, 1, 0.9, 0.6][k - 4],
      );
    }
  // bàn tay: tay áo xám rách, da tái, ngón trỏ đen dần tới đầu ngón
  const x = [18, 30, 40, 40, 36, 28, 20, 12][k]; // đốt gốc ngón trỏ
  const a = [1, 1, 1, 1, 1, 0.9, 0.6, 0.25][k];
  const n = new Man(m.w, m.h);
  mang(
    n,
    [
      [x - 52, oy - 12, 1],
      [x - 20, oy - 8, 1],
      [x - 17, oy + 13, 1],
      [x - 24, oy + 11, 1],
      [x - 27, oy + 20, 1],
      [x - 36, oy + 14, 1],
      [x - 52, oy + 20, 1],
    ],
    (u, v) => (nhieu(u / 9, v / 5, 2) > 0.55 ? 0x5c5c6c : 0x44445c),
    0x1c1c28,
  );
  for (let i = 2; i >= 0; i--)
    mang(
      n,
      [
        [x - 6 - i, oy - 1 + i * 4],
        [x + 6 - i * 2, oy + i * 4],
        [x + 7 - i * 2, oy + 5 + i * 4],
        [x - 6 - i, oy + 6 + i * 4],
      ],
      0xb4b8ac,
      0x3c3444,
    );
  mang(
    n,
    [
      [x - 21, oy - 6],
      [x - 8, oy - 9],
      [x + 3, oy - 6],
      [x + 4, oy + 1],
      [x - 4, oy + 9],
      [x - 20, oy + 9],
    ],
    (u, v, e) => (e < 2.5 ? 0xa0a498 : 0xd4d8c8),
    0x3c3444,
  );
  // ngón trỏ: hai đốt, mực đen từ đầu ngón lan vào
  mang(
    n,
    [
      [x - 2, oy - 7],
      [x + 12, oy - 6],
      [x + 26, oy - 4],
      [x + 32, oy, 1],
      [x + 25, oy + 3],
      [x + 12, oy + 2],
      [x - 2, oy + 1],
    ],
    (u, v) => {
      const t = (u - x) / 32 + (nhieu(u / 3, v / 2, 4) - 0.5) * 0.3;
      return t < 0.18 ? 0xd4d8c8 : t < 0.36 ? 0x7c7088 : v < oy - 3 ? 0x342c44 : 0x0c0812;
    },
    0x0c0812,
  );
  net(n, cong([x - 10, oy - 7], [x - 2, oy - 14], [x + 9, oy - 11]), (t) => 3.1 - t, [
    [0.4, 0xd4d8c8, 255],
    [0, 0x3c3444, 255],
  ]);
  dan(m, n, () => a);
  // mực nhỏ giọt từ đầu ngón
  if (k < 2)
    for (let i = 0; i < 3; i++)
      giot(
        m,
        x + 24 - i * 7,
        oy + 9 + i * 8 + k * 7,
        2.2 - i * 0.3,
        PI / 2,
        1,
        [0x9c90b8, 0x1c1428, 0x0c0812],
      );
  // chạm: mực bắn toé
  if (k === 2)
    for (let i = 0; i < 12; i++) {
      const g = i * 0.5236 + 0.2;
      giot(
        m,
        ...doi(bx, oy, g, 16 + bam(i, 1) * 13),
        1.5 + bam(i, 2) * 1.3,
        g,
        1,
        [0x9c90b8, 0x1c1428, 0x0c0812],
      );
    }
  return m;
}

/** HU-73 Tịch Dạ Phân Ảnh: màn ĐÊM không trăng trùm xuống, một kiếm tách thành NĂM bóng kiếm đen; để lại vết cắt mảnh như chỉ, máu rỉ dọc chỉ. */
function tichDaPhanAnh(k) {
  const m = new Man(164, 240);
  const [ox, oy] = [6, 120];
  const xoe = [0, 0.45, 1, 1, 1, 1, 1, 1][k];
  const dem_ = [0.5, 0.9, 1, 0.9, 0.55, 0.25, 0, 0][k];
  // màn đêm: quạt tím than thủng sao, mép tơi
  if (dem_)
    m.to((x, y) => {
      const d = hypot(x - ox, y - oy);
      const g = abs(atan2(y - oy, x - ox));
      const R = [60, 104, 142, 146, 148, 150][k] - nhieu(x / 9, y / 9, 3) * 22;
      if (d > R || g > 0.84 - nhieu(d / 11, y > oy ? 1 : 5, 8) * 0.16) return null;
      if (nhieu(x / 13, y / 8, 5 + k) > dem_ + 0.12) return null;
      if (bam(floor(x / 2), floor(y / 2), 7) > 0.992) return [0xe8ecff, 215];
      return [
        d > R - 5 ? 0x34386c : nhieu(x / 17, y / 9, 1) > 0.55 ? 0x181a3c : 0x10102c,
        [105, 118, 118, 112, 95, 70][k],
      ];
    });
  // vầng trăng tắt: chỉ còn viền mảnh
  if (k < 4) {
    const [x, y] = [58, oy - 26 + k];
    m.to((u, v) => {
      const d = hypot(u - x, v - y);
      return d < 11 ? [0x060610, 255] : d < 12.4 && u < x + 2 ? [0xb4bce8, 235] : null;
    });
  }
  // năm bóng kiếm: từ một kiếm giữa tách ra, bay tới
  const P = { sang: 0x5c6090, giua: 0xb4bce8, toi: 0x0a0a18, chan: 0x3c3c68, chuoi: 0x14142c };
  const xa = [44, 66, 104, 140, 0, 0, 0, 0][k];
  if (k < 4)
    for (const i of [0, 4, 1, 3, 2]) {
      const g = (i - 2) * 0.34 * xoe;
      const [x, y] = doi(ox, oy, g, xa + (i === 2 ? 4 : 0));
      // dư ảnh sau lưng
      if (k >= 1)
        for (const s of [2, 1])
          m.kiem(
            ...doi(x, y, g, -s * 9),
            g,
            44,
            2.6,
            { sang: 0x34386c, giua: 0x34386c, toi: 0x20224c, chan: 0x20224c, chuoi: 0x20224c },
            90,
          );
      m.kiem(x, y, g, 46, 3.1, P);
      net(m, [doi(x, y, g + PI, 3), doi(x, y, g + PI, 30)], () => 0.7, [[0, 0xb4bce8, 220]]);
    }
  // vết cắt: năm sợi chỉ sáng dọc đường kiếm, rồi đỏ và rỉ máu
  if (k >= 3)
    for (let i = 0; i < 5; i++) {
      const g = (i - 2) * 0.34;
      const [a, b] = [
        doi(ox, oy, g - 0.03, 44 + abs(i - 2) * 3),
        doi(ox, oy, g + 0.03, k === 3 ? 100 : 146),
      ];
      const mo = [1, 1, 1, 0.85, 0.5][k - 3];
      net(
        m,
        [a, b],
        (t) => (k < 5 ? 1.3 : 0.95) * sin(PI * (0.05 + 0.9 * t)),
        [[0, k < 5 ? 0xf4f6ff : 0xd82840, 255]],
        mo,
      );
      if (k >= 4)
        for (let j = 0; j < 7; j++) {
          const t = 0.08 + j * 0.135 + bam(i, j) * 0.05;
          const L = (k - 3) * 3.4 * (0.4 + bam(j, i, 3));
          const [x, y] = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
          net(
            m,
            [
              [x, y],
              [x, min(236, y + L)],
            ],
            (q) => 0.7 + q * 0.7,
            [
              [0.3, 0xe03048, 255],
              [0, 0x7c1028, 250],
            ],
            mo,
          );
        }
    }
  return m;
}

/** HU-74 Thực Phách Âm Trảo: bàn tay xương tím MÓC vào đốm KHÍ của địch, giật rách khí ra; đốm khí còn lại năm vết móng tím, tê cóng dần. */
function thucPhachAmTrao(k) {
  const m = new Man(112, 144);
  const [ox, kx, ky] = [4, 72, 74];
  // khí của địch: ngọn lửa khí tròn màu ngọc, bị kéo méo về trái
  const keo = [0, 0, 0.1, 0.7, 1, 0.15, 0, 0][k];
  const lanh = [0, 0, 0, 0.15, 0.35, 0.65, 0.9, 1][k];
  const a = [0.85, 1, 1, 1, 1, 1, 0.75, 0.36][k];
  m.to((x, y) => {
    // kéo: phần bên trái giãn ra thành cuống
    const u0 = x - kx;
    const u = u0 < 0 ? u0 / (1 + keo * 1.3) : u0;
    const v = y - ky;
    const hep = u0 < -12 ? 1 + keo * ((-u0 - 12) / 14) : 1;
    const g = atan2(v, u);
    const ngon = v < 0 ? 1 + 0.4 * kep(-v / 24) * (0.6 + 0.4 * sin(x * 0.42 + k * 1.4)) : 1;
    const r = 25 * ngon * (0.95 + 0.07 * sin(g * 6 + k));
    const t = hypot(u, v * hep) / r;
    if (t > 1) return null;
    const c =
      t < 0.34
        ? [0xffffff, 0xd0d8ec]
        : t < 0.66
          ? [0xa4fcdc, 0x94a4d0]
          : t < 0.88
            ? [0x3cd0a8, 0x6470b0]
            : [0x14807c, 0x3c4480];
    return [c[nhieu(x / 6, y / 6, 3) < lanh ? 1 : 0], (t < 0.88 ? 245 : 215) * a];
  });
  // năm vết móng: rãnh cong tím ở lại
  if (k >= 4)
    for (let i = 0; i < 5; i++) {
      // vết cào chéo từ phải trên xuống trái dưới, dài ngắn không đều
      const y = ky - 19 + i * 9;
      const [dai, lech] = [
        [14, 0],
        [19, 2],
        [21, -1],
        [18, 1],
        [12, 0],
      ][i];
      net(
        m,
        cong([kx + dai, y - 9 + lech], [kx + 3, y - 3 + lech], [kx - dai * 0.95, y + 7 + lech]),
        (t) => 3.1 * sin(PI * (0.06 + 0.8 * t ** 1.4)),
        [
          [0.55, 0xf4b4ff, 255],
          [0.25, 0xa030d0, 255],
          [0, 0x34104c, 255],
        ],
        a,
      );
    }
  // khí rách: mảnh ngọc theo tay về người dùng
  if (k >= 4 && k <= 6)
    for (let i = 0; i < 9; i++) {
      const t = kep((k - 3.7 + bam(i, 1) * 0.6) / 3);
      const x = kx - 22 - t * 44 + bam(i, 2) * 10;
      const y = ky - 16 + i * 4 + sin(i + k) * 3;
      net(
        m,
        [
          [x + 9, y + 1],
          [x, y],
        ],
        (q) => 0.4 + q * 2.6 * (1 - t * 0.5),
        [
          [0.5, 0xffffff, 250],
          [0.15, 0xa4fcdc, 240],
          [0, 0x3cd0a8, 200],
        ],
      );
    }
  // bàn tay xương tím
  const px = [22, 40, 45, 34, 20, 12, 0, 0][k];
  const co = [0, 0.15, 1, 1, 1, 0.6, 0, 0][k];
  const ma = [0.9, 1, 1, 1, 1, 0.5, 0, 0][k];
  if (ma) {
    const n = new Man(m.w, m.h);
    const XUONG = [
      [0.74, 0xe8b8ff, 255],
      [0.36, 0x9444cc, 255],
      [0, 0x24083c, 255],
    ];
    // cẳng tay hai xương, khói tím bám
    for (const b of [-4, 4])
      net(
        n,
        [
          [ox - 4 - b, ky - 60 + b],
          [px - 7 - b * 0.7, ky - 7 + b * 0.8],
        ],
        (t) => 2.9 - sin(PI * t) * 0.9,
        XUONG,
      );
    n.to((x, y) =>
      x < px - 6 &&
      abs(y - ky + 5 - ((x - px + 6) * 53) / (px - ox)) < 13 &&
      nhieu(x / 5 + k, y / 4, 4) > 0.66
        ? [0x5c2484, 150]
        : null,
    );
    // mu tay: khối xương đốt
    mang(
      n,
      [
        [px - 11, ky - 9],
        [px, ky - 13],
        [px + 7, ky - 8],
        [px + 7, ky + 5],
        [px - 1, ky + 8],
        [px - 11, ky + 2],
      ],
      (x, y, e) => (e < 2.6 ? 0x8438bc : 0xc47cf0),
      0x2c0c48,
    );
    for (let i = 0; i < 5; i++) {
      const cai = i === 4;
      const goc = cai ? [px - 3, ky + 7] : [px + 6, ky - 10 + i * 5];
      const mo_ = cai ? 0.95 : -0.95 + i * 0.42;
      const khep = cai ? 0.62 : -0.85 + i * 0.36;
      const g = mo_ + (khep - mo_) * co;
      const j1 = doi(...goc, g, cai ? 14 : 16);
      const cong_ = (cai ? -0.7 : i < 2 ? 1 : 0.35) * (0.35 + co * 0.75);
      const j2 = doi(...j1, g + cong_, 12);
      const j3 = doi(...j2, g + cong_ * 2, 13);
      net(n, [goc, j1], (t) => 2.9 - sin(PI * t) * 1.1, XUONG);
      net(n, [j1, j2], (t) => 2.6 - sin(PI * t) * 1, XUONG);
      net(n, cong(j2, doi(...j2, g + cong_ * 1.4, 7), j3), (t) => 2.8 * (1 - t) + 0.3, [
        [0.5, 0xffffff, 255],
        [0.2, 0x7c2cb8, 255],
        [0, 0x2c0c48, 255],
      ]);
      n.do(new Truong(m.w, m.h).cham(...j1, 3, 1), XUONG);
    }
    dan(m, n, () => ma);
  }
  // giật: tia khí đứt phựt giữa tay và đốm khí
  if (k === 3 || k === 4)
    for (let i = 0; i < 5; i++)
      net(
        m,
        cong([px + 26, ky - 14 + i * 7], [px + 34, ky - 18 + i * 9], [kx - 12, ky - 12 + i * 6]),
        (t) => 1.5 * abs(cos(PI * t)) + 0.2,
        [[0, 0xd4fff0, 235]],
        k === 3 ? 1 : 0.6,
      );
  // tê: tinh thể lạnh nhỏ bám quanh
  if (k >= 5)
    for (let i = 0; i < 8; i++) {
      const [x, y] = doi(kx, ky - 3, i * 0.785 + 0.3, 27 + bam(i, 6) * 6);
      if (x < 107)
        for (let q = 0; q < 3; q++)
          net(
            m,
            [doi(x, y, q * 1.047, -3.6), doi(x, y, q * 1.047, 3.6)],
            () => 0.7,
            [[0, 0xdce8ff, 245]],
            k === 7 ? 0.65 : 1,
          );
    }
  return m;
}

/** HU-75 Khô Mạch Đoạn Lưu: hình người trong suốt lộ KINH MẠCH sáng; một chỉ điểm trúng ngực, mạch ĐEN dần từng đoạn từ đó ra tới tay chân. */
function khoMachDoanLuu(k, nguoi = true) {
  const m = new Man(112, 152);
  const [cx, y0] = [70, 20];
  const mo = [0.6, 1, 1, 1, 1, 1, 0.75, 0.32][k];
  // hình người: dang tay, viền sáng, thân lam đêm; khô dần thì ngả nâu xám
  const den = [0, 0, 6, 26, 53, 82, 92, 92][k]; // mạch đen đã lan bao xa (px từ ngực)
  const kho = (x, y) => hypot(x - cx, y - y0 - 40) < den - 10;
  const n = new Man(m.w, m.h);
  const DA = (x, y, e) =>
    kho(x, y)
      ? nhieu(x / 3, y / 5, 5) > 0.6
        ? 0x4c4038
        : 0x6c5c4c
      : e < 2.6
        ? 0x3c6c9c
        : 0x1c3458;
  const NGUOI = [
    [0, 0],
    [7, 3],
    [8, 12],
    [4, 19],
    [5, 23],
    [15, 26],
    [24, 36],
    [33, 54],
    [36, 63],
    [31, 64],
    [25, 54],
    [17, 42],
    [13, 46],
    [13, 62],
    [15, 84],
    [15, 116],
    [21, 122],
    [8, 122],
    [5, 92],
    [0, 72],
  ];
  const P = [
    ...NGUOI,
    ...NGUOI.slice(1, -1)
      .reverse()
      .map(([x, y]) => [-x, y]),
  ].map(([x, y]) => [cx + x, y0 + y]);
  // bản cho game bỏ thân: chỉ còn mạng kinh mạch hiện lên trên quái thật
  if (nguoi) {
    mang(n, P, DA, 0x7cc0e8, 255, 1.2);
    dan(m, n, (x, y) => (kho(x, y) ? 0.95 : 0.85) * mo);
  }
  // kinh mạch: mỗi đường đi từ ngực ra, có huyệt là chấm tròn
  const ng = [0, 40];
  const M = [
    [ng, [0, 30], [0, 20], [0, 6]],
    [ng, [0, 52], [0, 66]],
  ];
  for (const d of [-1, 1])
    M.push(
      [ng, [d * 9, 31], [d * 18, 35], [d * 26, 48], [d * 33, 61]],
      [ng, [d * 6, 50], [d * 7, 66], [d * 10, 88], [d * 10, 106], [d * 13, 119]],
      [
        [0, 20],
        [d * 4, 14],
        [d * 3, 6],
      ],
      [
        [d * 7, 66],
        [0, 58],
      ],
    );
  // bản cho game cắt mạch ở mặt và đôi chân: để nguyên thì vẫn ra một hình người que
  const MACH = nguoi
    ? M
    : M.map((d) => d.filter(([, y]) => y >= 20 && y <= 66)).filter((d) => d.length > 1);
  for (const duong of MACH) {
    const p = duong.map(([x, y]) => [cx + x, y0 + y]);
    for (let i = 1; i < p.length; i++) {
      const [a, b] = [p[i - 1], p[i]];
      const xa = max(hypot(a[0] - cx, a[1] - y0 - 40), hypot(b[0] - cx, b[1] - y0 - 40));
      if (xa < den) {
        // đoạn đã khô: thâm đen, đứt quãng
        const g = atan2(b[1] - a[1], b[0] - a[0]);
        const L = hypot(b[0] - a[0], b[1] - a[1]);
        net(
          m,
          gay(doi(...a, g, 1.6), doi(...a, g, L - 2.6), 5, 1.6, i),
          () => 1.7,
          [
            [0.45, 0x0c060c, 255],
            [0, 0x4c1c40, 235],
          ],
          mo,
        );
      } else
        net(
          m,
          [a, b],
          (t) => 1.2 + 0.7 * sin(PI * 2 * (t - k * 0.35)) ** 2,
          [
            [0.5, 0xf0ffff, 255],
            [0, 0x5ce0f0, 235],
          ],
          mo,
        );
    }
    for (const [x, y] of p) {
      const d = hypot(x - cx, y - y0 - 40) < den;
      m.do(
        new Truong(m.w, m.h).cham(x, y, 2.6, 1),
        d
          ? [
              [0.4, 0x0c060c, 255],
              [0, 0x7c2c5c, 245],
            ]
          : [
              [0.4, 0xffffff, 255],
              [0, 0x3cb0e0, 235],
            ],
        mo,
      );
    }
  }
  // bàn tay điểm: ngón trỏ + ngón giữa chụm, khí âm chạy dọc ngón
  const x = [18, 38, 40, 38, 28, 16, 0, 0][k];
  const at = [1, 1, 1, 1, 0.8, 0.4, 0, 0][k];
  if (at) {
    const t = new Man(m.w, m.h);
    const y = y0 + 40;
    mang(
      t,
      [
        [x - 46, y - 8, 1],
        [x - 16, y - 6, 1],
        [x - 14, y + 10, 1],
        [x - 46, y + 15, 1],
      ],
      (u, v) => (v < y + 1 ? 0x3c5c50 : 0x283c38),
      0x101c18,
    );
    mang(
      t,
      [
        [x - 16, y - 5],
        [x - 6, y - 8],
        [x + 4, y - 5],
        [x + 5, y + 5],
        [x - 3, y + 10],
        [x - 16, y + 8],
      ],
      (u, v, e) => (e < 2.4 ? 0xb8a898 : 0xe8dccc),
      0x40343c,
    );
    for (const b of [2.4, -1.8])
      mang(
        t,
        [
          [x, y + b - 2.6],
          [x + 14, y + b - 2.6],
          [x + 28, y + b * 0.4 - 1.6],
          [x + 28, y + b * 0.4 + 1.4],
          [x + 14, y + b + 2],
          [x, y + b + 2.4],
        ],
        (u) => (u > x + 19 ? 0x5c3458 : 0xe8dccc),
        0x40343c,
      );
    for (let i = 0; i < 2; i++)
      net(t, cung(x + 1 - i * 2, y + 5 + i * 3.4, 4, 2.2, -1.4, 1.8, 12), () => 0.8, [
        [0, 0x7c6060, 240],
      ]);
    dan(m, t, () => at);
  }
  // chạm huyệt: vòng gợn lạnh
  if (k === 1 || k === 2) {
    const r = k === 1 ? 7 : 15;
    for (let i = 0; i < 12; i++)
      net(m, cung(cx, y0 + 40, r, r, i * 0.5236, i * 0.5236 + 0.3, 6), () => 1.2, [
        [0, i % 2 ? 0xc884d8 : 0xf0e0ff, 245],
      ]);
  }
  // khô: da nứt, vụn rơi dưới tay chân
  if (k >= 5)
    for (let i = 0; i < (nguoi ? 16 : 8); i++) {
      const s = i % 2 ? 1 : -1;
      const [u, v] =
        i < 8
          ? [s * (26 + bam(i, 1) * 9), 52 + bam(i, 2) * 12]
          : [s * (6 + bam(i, 1) * 10), 88 + bam(i, 2) * 28];
      const y = min(146, y0 + v + (k - 4) * 7 * (0.4 + bam(i, 3)));
      net(
        m,
        [
          [cx + u, y],
          [cx + u + 1.5, y + 1.5],
        ],
        () => 1.1,
        [[0, i % 3 ? 0x4c4038 : 0x8c7864, 240]],
        k === 7 ? 0.75 : 1,
      );
    }
  return m;
}

export const HU_LOI_AM_2 = {
  "HU-68": {
    w: 112,
    h: 172,
    so_khung: 8,
    neo: [4, 86],
    ve: loiHoaChuong,
    u: {
      ten: "bản cho game: bỏ người mẫu",
      ve: (k) => loiHoaChuong(k, false),
      chu_thich:
        "Như bản T nhưng KHÔNG vẽ sẵn cương thi và đống tro: chưởng đẩy ra, ba đường sấm mở quạt, lửa chạy theo đúng đường sấm, tàn tro bay",
    },
    chu_thich:
      "Lôi Hỏa Chưởng (Lôi, cone): VẼ RIÊNG: chưởng đẩy ra, ba đường sấm dẫn trước, lửa chạy theo đúng đường sấm; cương thi trúng phải hoá than rồi tan tro",
  },
  "HU-69": {
    w: 164,
    h: 236,
    so_khung: 8,
    neo: [6, 118],
    dung: true,
    ve: amLoiChanHon,
    chu_thich:
      "Âm Lôi Chấn Hồn (Lôi, fan): VẼ RIÊNG: sấm đen không ánh sáng đánh vào quả chuông khói, chuông lắc, bóng chuông rung nhoè hai bên; để lại lửa dấu hồn",
  },
  "HU-70": {
    w: 156,
    h: 156,
    so_khung: 8,
    neo: [78, 112],
    ve: loiAm,
    chu_thich:
      "Lôi Âm (Lôi, ground): VẼ RIÊNG: ấn đồng khắc sấm nện xuống, đất in dấu ấn sáng, tiếng sét dội từng vòng gãy khúc, sao choáng xoay",
  },
  "HU-71": {
    w: 168,
    h: 104,
    so_khung: 9,
    neo: [112, 52],
    pha: { bay: [0, 3], trung: [4, 8] },
    ve: tuDienXuyenVan,
    chu_thich:
      "Tử Điện Xuyên Vân (Lôi, bolt): VẼ RIÊNG, 4 khung bay + 5 khung trúng: trâm tím kéo tia sét mảnh xuyên qua vành mây; trúng thì sét chạy rễ, trâm cắm rung",
  },
  "HU-72": {
    w: 108,
    h: 140,
    so_khung: 8,
    neo: [4, 70],
    ve: thucHonNhatChi,
    chu_thich:
      "Thực Hồn Nhất Chỉ (Âm, cone): VẼ RIÊNG: ngón tay đen như nhúng mực chấm tới, mực loang thành vết bầm tím vàng ăn dần ra, hồn rỉ khói về đầu ngón",
  },
  "HU-73": {
    w: 164,
    h: 240,
    so_khung: 8,
    neo: [6, 120],
    ve: tichDaPhanAnh,
    chu_thich:
      "Tịch Dạ Phân Ảnh (Âm, fan): VẼ RIÊNG: màn đêm không trăng trùm xuống, một kiếm tách thành năm bóng kiếm đen; vết cắt mảnh như chỉ rồi rỉ máu",
  },
  "HU-74": {
    w: 112,
    h: 144,
    so_khung: 8,
    neo: [4, 72],
    ve: thucPhachAmTrao,
    chu_thich:
      "Thực Phách Âm Trảo (Âm, cone): VẼ RIÊNG: bàn tay xương tím móc vào đốm khí của địch, giật rách khí ra; đốm khí còn năm vết móng tím, tê cóng dần",
  },
  "HU-75": {
    w: 112,
    h: 152,
    so_khung: 8,
    neo: [4, 60],
    ve: khoMachDoanLuu,
    u: {
      ten: "bản cho game: bỏ người mẫu",
      ve: (k) => khoMachDoanLuu(k, false),
      chu_thich:
        "Như bản T nhưng KHÔNG vẽ sẵn thân người: chỉ còn mạng kinh mạch hiện lên trên quái thật, một chỉ điểm trúng, mạch đen dần từ ngực ra",
    },
    chu_thich:
      "Khô Mạch Đoạn Lưu (Âm, cone): VẼ RIÊNG: hình người lộ kinh mạch sáng, một chỉ điểm trúng ngực, mạch thâm đen dần từng đoạn ra tới tay chân, thân khô nứt",
  },
};
