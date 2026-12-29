// HIỆU ỨNG RIÊNG TỪNG CHIÊU, 35 chiêu còn thiếu, LÔ 4 (#2870): năm chiêu Luyện Hư còn lại và chiêu Hợp Thể đầu tiên, HU-112 .. HU-117.
// Quy ước như `hu-luyen-hu.mjs`: không vẽ thân người trúng đòn, nền phủ rộng để trong, mỗi tờ <= 64 KiB. Tất định.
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
import { muc, nac } from "./hu-luyen-hu.mjs";

const { PI, cos, sin, hypot, max, min, floor, abs, atan2 } = Math;
const TAU = PI * 2;

/** Khối MÂY liền: các múi `[x, y, r]` gộp chung một dáng (không viền từng múi), bụng tối, đỉnh múi sáng. `C` = [sáng, thân, tối, viền]. */
function mayKhoi(m, P, C, mo) {
  const cao = (x, y) => {
    let e = -9;
    let v = 0;
    for (const [a, b, r] of P) {
      const d = r - hypot(x - a, y - b);
      if (d > e) [e, v] = [d, (y - b) / r + (x - a) / r / 2.2];
    }
    return [e, v];
  };
  const x0 = min(...P.map((p) => p[0] - p[2]));
  const x1 = max(...P.map((p) => p[0] + p[2]));
  m.to((x, y) => {
    if (x < x0 || x > x1) return null;
    const [e, v] = cao(x, y);
    if (e < 0) return null;
    if (e < 1.2) return [C[3], 235 * mo];
    const g = v + (nhieu(x / 3, y / 3, 17) - 0.5) * 0.5;
    return [g < -0.42 ? C[0] : g < 0.3 ? C[1] : C[2], 240 * mo];
  });
}

/** HU-112 Huyết Sơn Bất Động: máu quanh chân chảy NGƯỢC dồn vào, dựng thành NÚI MÁU ba đỉnh; đòn đánh vào chỉ gợn vòng rồi lặng; cuối cùng núi rã thành thác máu. */
function huyetSonBatDong(k) {
  const m = new Man(148, 150);
  const [cx, dat] = [74, 132];
  const mo = [1, 1, 1, 1, 1, 1, 0.8, 0.36][k];
  const len = [0.12, 0.5, 0.88, 1, 1, 1, 0.8, 0.42][k];
  // vũng máu + dòng máu bò từ ngoài vào
  const r = [0.55, 0.85, 1, 1, 1, 1, 1, 0.95][k];
  m.to((x, y) => {
    const d =
      hypot((x - cx) / (66 * r), (y - dat) / (13 * r)) / (0.9 + nhieu(x / 7, y / 4, 3) * 0.2);
    if (d > 1) return null;
    return d > 0.93 ? [0xff7c6c, 220 * mo] : [d > 0.62 ? 0x8c1424 : 0x5c0c1c, 110 * mo];
  });
  if (k <= 2)
    for (let i = 0; i < 10; i++) {
      const g = ((i + 0.5) / 10) * TAU;
      const a = [cx + cos(g) * 69, dat + sin(g) * 14];
      const b = [cx + cos(g) * 24, dat + sin(g) * 5];
      const ds = khuc(gay(a, b, 6, 3, i + 2), k * 0.25, 0.45 + k * 0.28);
      net(m, ds, (t) => 0.6 + t * 1.8, [
        [0.4, 0xff5c50, 255],
        [0, 0x8c1024, 245],
      ]);
    }
  // dáng núi: ba đỉnh, sườn răng cưa
  const DINH = [
    [0, 112, 46],
    [-38, 66, 28],
    [39, 80, 29],
  ];
  const cao = (x) => {
    let h = 0;
    let q = 0;
    DINH.forEach(([u, H, w], i) => {
      const v = H * (1 - abs(x - cx - u) / w);
      if (v > h) [h, q] = [v, i];
    });
    if (h <= 0) return [0, 0];
    const gon = k >= 6 ? sin(x * 0.5 + k) * 3 : 0;
    return [(h + (nhieu(x / 4, 1, 7) - 0.5) * 9) * len + gon, q];
  };
  m.to((x, y) => {
    const [h, q] = cao(x);
    const v = dat + 3 - y;
    const e = h - v;
    if (e < 0 || v < 0) return null;
    const [u, H] = DINH[q];
    if (e < 1.7) return [0xffb49c, 250 * mo];
    // chóp núi đặc, càng xuống càng trong để thấy người đứng trong
    const chop = v > H * len * (0.72 + nhieu(x / 3, 2, 9) * 0.12);
    const trai = x - cx - u < sin(v * 0.22) * 3;
    if (chop) return [trai ? 0xe83c40 : 0xa01828, 245 * mo];
    if (e < 4.5) return [trai ? 0xd83038 : 0x8c1424, 235 * mo];
    if (abs(x - cx - u - sin(v * 0.22) * 3) < 0.7 && v > 62 * len) return [0xffa08c, 190 * mo];
    const giua = abs(x - cx) < 22 && v < 74;
    const lop = nhieu(x / 9, (v + x * 0.6) / 6, 5) > 0.55;
    return [trai ? (lop ? 0xc8283c : 0xa81c30) : lop ? 0x8c1428 : 0x641020, (giua ? 46 : 108) * mo];
  });
  // khe máu chảy NGƯỢC lên đỉnh: từng đoạn sáng leo dần
  if (k >= 2 && k <= 6)
    for (let i = 0; i < 7; i++) {
      const [u, H, w] = DINH[[0, 1, 2, 0, 2, 1, 0][i]];
      const s = (i % 2 ? 1 : -1) * (0.45 + bam(i, 4) * 0.35);
      const a = [cx + u + s * w * 0.86, dat - 2];
      const b = [cx + u + s * 4, dat - H * len * 0.84];
      const ds = gay(a, b, 9, 2.6, i + 20);
      const p = (bam(i, 5) + k * 0.29) % 1;
      net(m, ds, () => 0.8, [[0, 0x5c0c1c, 200]], mo);
      net(
        m,
        khuc(ds, p - 0.12, p + 0.3),
        (t) => 0.7 + t,
        [
          [0.5, 0xffd8b8, 255],
          [0, 0xff5c50, 250],
        ],
        mo,
      );
    }
  // đòn đánh vào mặt núi: gợn vòng rồi lặng
  if (k === 4 || k === 5)
    for (const [x, y, t] of [
      [cx - 34, dat - 34, k - 4],
      [cx + 36, dat - 44, k - 4.4],
    ])
      for (const R of [6, 12, 18])
        if (t >= 0 && R < 14 + t * 10)
          net(
            m,
            cung(x, y, R * (0.7 + t * 0.5), R * (0.55 + t * 0.4), 0, TAU, 40),
            () => 0.8,
            [[0, 0xffe8d0, 304 - R * 8]],
            mo,
          );
  // giọt máu: lúc dựng bay lên, lúc rã đổ xuống
  for (let i = 0; i < [5, 12, 9, 3, 3, 4, 20, 16][k]; i++) {
    const x = cx + (bam(i, 31) - 0.5) * 124;
    const v = bam(i, 32);
    const y = k >= 6 ? dat - v * 62 + (k - 6) * 16 : dat - 8 - v * cao(x)[0];
    giot(m, x, min(y, dat + 8), 1.4 + bam(i, 33) * 1.3, k >= 6 ? PI / 2 : -PI / 2, mo);
  }
  return m;
}

/** HU-113 Thi Hống Chấn Hồn: SỌ THI VƯƠNG đội mũ đồng há hàm gào, sóng âm RĂNG CƯA màu đồng xé tới, bia mộ trồi lên nứt vỡ dọc đường. */
function thiHongChanHon(k) {
  const m = new Man(122, 172);
  const [nx, ny] = [6, 86];
  const mo = [0.9, 1, 1, 1, 1, 1, 0.75, 0.34][k];
  const ha = [0, 0.35, 1, 1, 0.9, 0.7, 0.35, 0.1][k]; // độ há hàm
  const X = 104;
  // vết nứt đất toả theo quạt
  const xa = [0, 0.15, 0.45, 0.75, 1, 1, 1, 1][k];
  if (xa)
    for (let i = 0; i < 6; i++) {
      const g = (i / 5 - 0.5) * 1.6;
      const ds = khuc(gay(doi(nx, ny, g, 48), doi(nx, ny, g, X), 7, 3.4, i + 3), 0, xa);
      net(m, ds, (t) => 2 - t * 1.4, [[0, 0x2c1c14, 235]], mo);
      net(m, ds, (t) => 0.8 - t * 0.5, [[0, 0x8cbc94, 230]], mo);
    }
  // bia mộ trồi, nghiêng, rồi vỡ
  [
    [0.62, 62, 2],
    [-0.62, 64, 2],
    [0.28, 86, 3],
    [-0.26, 90, 3],
    [0.7, 96, 4],
    [-0.7, 97, 4],
  ].forEach(([g, R, luc], i) => {
    const t = k - luc;
    if (t < 0) return;
    const [x, y] = doi(nx, ny, g, R);
    const H = [9, 17, 17, 15, 11, 8][t];
    const ng = (bam(i, 6) - 0.35) * 0.9 * min(1, t * 0.6);
    const P = (u, v) => [x + u * cos(ng) + v * sin(ng), y - v * cos(ng) + u * sin(ng)];
    if (t < 3) {
      mang(
        m,
        [[...P(-5, 0), 1], [...P(-5, H * 0.75), 0], P(0, H), P(5, H * 0.75), [...P(5, 0), 1]],
        (px, py) =>
          px < x - 1 + (y - py) * 0.2
            ? 0xb4bca4
            : nhieu(px / 2.4, py / 2.4, i) > 0.6
              ? 0x5c8470
              : 0x7c8878,
        0x28302c,
        255 * mo,
      );
      net(m, gay(P(-2, H * 0.9), P(1, 1), 4, 2, i), () => 0.6, [[0, 0x1c2420, 255]], mo);
    } else
      for (let j = 0; j < 5; j++) {
        const [px, py] = doi(x, y - 6, bam(i, j, 7) * TAU, (t - 2) * (4 + bam(i, j, 8) * 4));
        const z = 2.6 - (t - 3) * 0.4;
        mang(
          m,
          [
            [px - z, py, 1],
            [px, py - z, 1],
            [px + z, py + 0.5, 1],
            [px, py + z, 1],
          ],
          (_x, v) => (v < py ? 0xb4bca4 : 0x5c6c60),
          0x28302c,
          250 * mo,
        );
      }
    // đất đùn quanh chân bia
    if (t < 4)
      net(
        m,
        cung(x, y + 1, 7.5, 2.6, 0, PI, 20),
        () => 1.5,
        [
          [0.4, 0x9c7c54, 255],
          [0, 0x4c3420, 245],
        ],
        mo,
      );
  });
  // sóng âm răng cưa: ba lớp dồn ra xa, lớp sau thưa hơn
  const [hx, hy] = [58, ny + 4];
  for (let j = 0; j < 4; j++) {
    const R = 12 + (k - 1.4 - j) * 13;
    if (k < 2 || R < 12 || R > 57) continue;
    const ds = Array.from({ length: 97 }, (_, i) => {
      const g = (i / 96 - 0.5) * 2.2;
      const rang = (abs(((i / 12) % 1) - 0.5) - 0.25) * (9 + R * 0.2);
      const [x, y] = doi(hx, hy, g, R + rang);
      return [min(x, 116), y];
    });
    const a = mo * kep((62 - R) / 18, 0.35, 1);
    net(m, ds, (t) => 2.6 * sin(PI * t) ** 0.6 + 0.4, [[0, 0x5c3c18, 215]], a);
    net(
      m,
      ds,
      (t) => 1.5 * sin(PI * t) ** 0.6 + 0.3,
      [
        [0.5, 0xfffbe0, 255],
        [0, 0xe8b850, 250],
      ],
      a,
    );
  }
  // sọ thi vương: nhìn nghiêng sang phải, đứng TRƯỚC người dùng (x >= 24) để không che thân người dùng
  const so = mo * [0.8, 0.9, 0.9, 0.9, 0.9, 0.9, 0.8, 0.8][k];
  const [sx, sy] = [43 + (k === 2 || k === 3 ? 2 : 0), ny - 8 - ha * 3];
  const S = (x, v) => (v < sy - 8 ? 0xfff4d0 : x < sx - 6 ? 0xa88850 : 0xdcc488);
  // hàm dưới xoay quanh khớp
  const gh = 0.12 + ha * 0.62;
  const H = (u, v) => [sx - 9 + u * cos(gh) - v * sin(gh), sy + 9 + u * sin(gh) + v * cos(gh)];
  mang(
    m,
    [[...H(0, -2), 1], H(4, 5), H(16, 8), H(28, 7), [...H(30, 0), 1], H(22, 2), H(8, 1)],
    S,
    0x3c2814,
    255 * so,
  );
  for (let i = 0; i < 5; i++)
    mang(
      m,
      [
        [...H(12 + i * 4, 2), 1],
        [...H(14 + i * 4, i === 3 ? -7 : -3.5), 1],
        [...H(16 + i * 4, 2), 1],
      ],
      0xfffbe8,
      null,
      255 * so,
    );
  mang(
    m,
    [
      [sx - 18, sy - 2],
      [sx - 15, sy - 16],
      [sx, sy - 21],
      [sx + 14, sy - 15],
      [sx + 17, sy - 4],
      [sx + 24, sy + 3, 1],
      [sx + 23, sy + 9, 1],
      [sx + 4, sy + 10],
      [sx - 8, sy + 11],
      [sx - 15, sy + 7],
    ],
    S,
    0x3c2814,
    255 * so,
  );
  for (let i = 0; i < 5; i++) {
    const x = sx + 4 + i * 4;
    mang(
      m,
      [
        [x - 2, sy + 8, 1],
        [x, sy + (i === 3 ? 17 : 12), 1],
        [x + 2, sy + 8, 1],
      ],
      0xfffbe8,
      null,
      255 * so,
    );
  }
  // hốc mắt cháy, hốc mũi, vết nứt sọ
  mang(
    m,
    [
      [sx + 2, sy - 6],
      [sx + 9, sy - 9],
      [sx + 13, sy - 3],
      [sx + 6, sy + 1],
    ],
    0x1c100c,
    null,
    255 * so,
  );
  m.sao(sx + 8, sy - 4, k >= 1 && k <= 5 ? 2 : 1, 0x5ce08c, 0xf0ffd8, 255 * so);
  mang(
    m,
    [
      [sx + 17, sy + 1, 1],
      [sx + 20, sy + 5, 1],
      [sx + 16, sy + 5, 1],
    ],
    0x1c100c,
    null,
    255 * so,
  );
  net(m, gay([sx - 6, sy - 17], [sx - 9, sy + 2], 5, 2.4, 3), () => 0.6, [[0, 0x5c4020, 255]], so);
  // mũ đồng xanh: vành + ba sừng
  for (const [u, h] of [
    [-10, 9],
    [0, 14],
    [10, 9],
  ])
    mang(
      m,
      [
        [sx + u - 4, sy - 17 + abs(u) * 0.2, 1],
        [sx + u + u * 0.25, sy - 18 - h, 1],
        [sx + u + 4, sy - 17 + abs(u) * 0.2, 1],
      ],
      (x) => (x < sx + u ? 0x8cd4b0 : 0x3c8470),
      0x183830,
      255 * so,
    );
  net(
    m,
    cong([sx - 17, sy - 10], [sx, sy - 23], [sx + 16, sy - 11]),
    () => 2.4,
    [
      [0.45, 0xf0c868, 255],
      [0.2, 0x9c6c2c, 255],
      [0, 0x3c2814, 255],
    ],
    so,
  );
  return m;
}

/** HU-114 Khô Vinh Nhất Niệm: một CÀNH CÂY mọc thẳng từ tay tới địch; nửa gần XANH TƯƠI trổ hoa, nửa xa KHÔ HÉO rụng lá; giọt sinh khí chảy ngược về người đánh. */
function khoVinhNhatNiem(k) {
  const m = new Man(236, 84);
  const [nx, ny] = [6, 42];
  const L = 220;
  const mo = [1, 1, 1, 1, 1, 1, 0.8, 0.3][k];
  const dai = [0.22, 0.62, 1, 1, 1, 1, 1, 1][k];
  const heo = [1, 1, 0.86, 0.66, 0.5, 0.44, 0.4, 0.36][k]; // ranh giới tươi | héo lùi dần về gần
  const than = Array.from({ length: 111 }, (_, i) => {
    const t = i / 110;
    return [nx + t * L, ny + sin(t * 9 + 0.6) * 4 * min(1, t * 5) + sin(t * 23) * 1.4];
  });
  const ra = khuc(than, 0, dai);
  // vầng khí hai đầu: xanh non quanh gốc, tro xám quanh ngọn
  if (k >= 2)
    m.to((x, y) => {
      const t = (x - nx) / L;
      if (t < 0 || t > 1.02) return null;
      const w =
        (t < heo ? 15 : 12) * (0.75 + 0.35 * nhieu(x / 11, k * 0.5, 4)) * min(1, t * 9 + 0.2);
      const e = 1 - abs(y - ny) / w;
      if (e < 0) return null;
      return [t < heo ? 0x8ce070 : 0x6c5c50, nac(84 * e, 20) * mo];
    });
  const mauThan = (a, b, C) => {
    const ds = khuc(ra, a / dai, b / dai);
    if (ds.length < 2) return;
    const r = (t) => 4.2 * (1 - (a + (min(b, dai) - a) * t) * 0.72);
    net(m, ds, (t) => r(t) + 1.2, [[0, C[3], 255]], mo);
    net(
      m,
      ds,
      r,
      [
        [0.6, C[0], 255],
        [0.25, C[1], 255],
        [0, C[2], 255],
      ],
      mo,
    );
  };
  mauThan(min(heo, dai) - 0.02, dai, [0xc4b49c, 0x8c7860, 0x54443c, 0x2c2420]);
  mauThan(0, min(heo, dai), [0xe0d48c, 0x8c8c3c, 0x4c5c24, 0x1c3018]);
  // nhánh + lá + hoa
  for (let i = 0; i < 20; i++) {
    const t = 0.05 + (i / 20) * 0.93;
    if (t > dai - 0.04) continue;
    const [x, y] = than[floor(t * 110)];
    const s = i % 2 ? 1 : -1;
    const g = s * (0.75 + bam(i, 3) * 0.45);
    const D = (9 + bam(i, 4) * 13) * min(1, (dai - t) * 5 + 0.2) * (1 - t * 0.2);
    const tuoi = t < heo;
    const cuoi = [x + cos(g) * D, y + sin(g) * D];
    const nh = cong(
      [x, y],
      [x + cos(g * 0.4) * D * 0.6, y + sin(g) * D * 0.35],
      cuoi,
      undefined,
      24,
    );
    net(m, nh, (u) => 1.7 * (1 - u * 0.6), [[0, tuoi ? 0x4c5c24 : 0x54443c, 255]], mo);
    const la = (u, h, z) => {
      const p = nh[floor(u * 24)];
      const q = doi(p[0], p[1], h, z);
      net(
        m,
        [p, q],
        (v) => 0.4 + sin(PI * v ** 0.7) * z * 0.3,
        tuoi
          ? [
              [0.5, 0xd4f478, 255],
              [0.2, 0x5cb83c, 255],
              [0, 0x246c2c, 255],
            ]
          : [
              [0.5, 0xd8a060, 255],
              [0.2, 0x9c6030, 255],
              [0, 0x4c2c1c, 255],
            ],
        mo,
      );
    };
    // lá héo rụng dần: mỗi khung còn ít hơn
    const con = tuoi ? 3 : max(0, 3 - floor((k - 2) * 0.8 + bam(i, 8)));
    for (let j = 0; j < con; j++) la(0.45 + j * 0.25, g + (j - 1) * 0.9, 6.5 + bam(i, j, 5) * 3);
    // hoa năm cánh ở nửa tươi: nở theo thời gian
    if (tuoi && i % 2 === 0 && k >= 3) {
      const R = min(6, 2.2 + (k - 3) * 1.9);
      for (let c = 0; c < 5; c++) {
        const [px, py] = doi(cuoi[0], cuoi[1], (c / 5) * TAU + i, R * 0.75);
        m.do(
          new Truong(m.w, m.h).cham(px, py, R * 0.72, 1),
          [
            [0.4, 0xfff4f8, 255],
            [0, 0xf07ca8, 250],
          ],
          mo,
        );
      }
      m.sao(cuoi[0], cuoi[1], 1, 0xffd850, 0xfff8b0, 255 * mo);
    }
    // lá khô rơi thành tàn
    if (!tuoi && k >= 3)
      for (let j = 0; j < 2; j++) {
        const q = (k - 2 + bam(i, j, 9)) * 0.2;
        const [px, py] = [cuoi[0] + sin(q * 7 + i) * 4, cuoi[1] + q * 26];
        if (py < 80)
          net(
            m,
            [
              [px - 2, py],
              [px + 1.6, py - 1],
            ],
            () => 0.9,
            [[0, j ? 0x9c6030 : 0x6c5c50, 235]],
            mo,
          );
      }
  }
  // ngọn: gai chồi đâm vào địch, đốt sáng lúc chạm
  const ng = ra[ra.length - 1];
  if (k <= 2)
    net(
      m,
      [
        [ng[0] - 6, ng[1]],
        [ng[0] + 9, ng[1]],
      ],
      (t) => 3.6 * (1 - t) + 0.3,
      bac3(0xffffff, 0xd4f478, 0x3c8c34, 255, 255),
      mo,
    );
  if (k === 2 || k === 3)
    for (let i = 0; i < 9; i++) {
      const g = (i / 9) * TAU + 0.3;
      net(
        m,
        [doi(ng[0] - 6, ng[1], g, 6 + (k - 2) * 5), doi(ng[0] - 6, ng[1], g, 13 + (k - 2) * 5)],
        (t) => 1.3 - t,
        [[0, 0xd4f478, 235]],
        mo,
      );
    }
  // sinh khí rút về: giọt sáng xanh chạy dọc thân ngược về tay
  if (k >= 2 && k <= 6)
    for (let i = 0; i < 9; i++) {
      const t = 1 - ((i / 9 + (k - 2) * 0.17) % 1);
      if (1 - t > (k - 1) * 0.4) continue;
      const [x, y] = than[floor(t * 110)];
      const o = sin(t * 26 + i) * 6;
      net(
        m,
        [
          [min(x + 11, 232), y + o * 0.7],
          [x, y + o],
        ],
        (u) => 0.3 + u * 2.3,
        bac3(0xffffff, 0xb4ff9c, 0x3cc85c, 255, 220),
        mo,
      );
    }
  // gốc: vòng nhỏ sinh khí tụ quanh tay
  if (k >= 4)
    for (let i = 0; i < 8; i++) {
      const [x, y] = doi(nx + 8, ny, bam(i, 12) * TAU, 6 + bam(i, 13) * 12);
      if (x > 2) m.sao(x, y, 1, 0x7ce86c, 0xf4ffd8, 240 * mo);
    }
  return m;
}

/** HU-115 Thiên Lôi Cửu Giáng: khung 0..3 DẤU SÉT hình thoi xoay bay tới; trúng thì CHÍN đạo lôi nối nhau giáng: mỗi đạo để lại một dấu sét giữa trời, đạo sau theo dấu ấy mà xuống, đạo thứ chín chạm đất. */
function thienLoiCuuGiang(k, gon = false) {
  const m = new Man(120, 180);
  const [cx, cy] = [60, 146];
  const dau = (x, y, R, dep, g, a) => {
    // dấu sét: hai hình thoi lồng nhau + nét sét gãy ở giữa
    for (const [r, h, c, w] of [
      [R, 0, 0x2c48b8, 2.6],
      [R, 0, 0x9cd8ff, 1.3],
      [R * 0.66, PI / 4, 0xf4fcff, 0.9],
    ]) {
      const P = Array.from({ length: 5 }, (_, i) => {
        const q = doi(0, 0, g + h + (i * PI) / 2, r);
        return [x + q[0], y + q[1] * dep];
      });
      net(m, P, () => w, [[0, c, 245]], a);
    }
    net(
      m,
      [
        [x + R * 0.16, y - R * 0.5 * dep],
        [x - R * 0.2, y + R * 0.06 * dep],
        [x + R * 0.2, y - R * 0.04 * dep],
        [x - R * 0.14, y + R * 0.52 * dep],
      ],
      () => 1.3,
      [
        [0.4, 0xffffff, 255],
        [0, 0xffe884, 255],
      ],
      a,
    );
  };
  if (k <= 3 && gon) {
    // bản U: năm vệt điện chụm dần về sau, dấu sét nhỏ lại vừa bề ngang trúng đòn (nửa 8 px + quầng 6), không còn tia phía trước
    for (let i = 0; i < 5; i++) {
      const s = i - 2;
      net(
        m,
        gay([cx - 3, cy + s * 4], [cx - 40 - bam(i, k) * 14, cy + s * 4], 8, 2.4, i * 5 + k),
        (t) => 1.9 * (1 - t) + 0.3,
        bac3(0xffffff, 0x9cd8ff, 0x3c5cd8, 255, 210),
      );
    }
    dau(cx, cy, 10.6, 1, (k / 4) * (PI / 2), 1);
    for (let i = 0; i < 4; i++) {
      const h = i % 2 ? 1 : -1;
      const a = doi(cx, cy, h * (1.7 + (i >> 1) * 0.5), 10);
      const b = [a[0] - 9 - bam(i, k, 3) * 6, cy + h * (9 + bam(i, k, 4))];
      net(m, gay(a, b, 3, 1.4, i + k * 7), () => 0.8, [[0, 0xc4ecff, 240]]);
    }
    return m;
  }
  if (k <= 3) {
    // vệt điện kéo sau + dấu xoay một phần tư vòng mỗi vòng lặp
    for (let i = 0; i < 5; i++) {
      const y = cy + (i - 2) * 5;
      net(
        m,
        gay([cx - 4, y], [cx - 34 - bam(i, k) * 18, cy + (i - 2) * 8], 7, 3.6, i * 5 + k),
        (t) => 1.9 * (1 - t) + 0.3,
        bac3(0xffffff, 0x9cd8ff, 0x3c5cd8, 255, 210),
      );
    }
    dau(cx, cy, 15, 1, (k / 4) * (PI / 2), 1);
    for (let i = 0; i < 6; i++) {
      const g = (i / 6) * TAU + k * 0.9;
      net(m, gay(doi(cx, cy, g, 13), doi(cx, cy, g + 0.5, 23), 3, 2.6, i + k * 7), () => 0.8, [
        [0, 0xc4ecff, 240],
      ]);
    }
    return m;
  }
  const j = k - 4;
  const mo = [1, 1, 1, 0.85, 0.33][j];
  // dấu in trên đất + vết nứt điện quanh dấu
  dau(cx, cy + 4, [16, 22, 34, 38, 40][j], 0.42, 0, mo);
  const nut = [2, 4, 8, 10, 10][j];
  for (let i = 0; i < 12; i++) {
    const g = (i / 12) * TAU + 0.2;
    const c = [cos(g), sin(g)];
    net(
      m,
      gay(
        [cx + c[0] * 8, cy + 4 + c[1] * 4],
        [cx + c[0] * (10 + nut * 3.8), cy + 4 + c[1] * (4 + nut * 1.6)],
        5,
        2.4,
        i,
      ),
      (t) => 1.3 * (1 - t) + 0.3,
      [[0, i % 2 ? 0x9cd8ff : 0x3c5cd8, 225]],
      mo,
    );
  }
  // chín dấu sét giữa trời xếp bậc thang: mỗi đạo giáng từ dấu trước xuống dấu sau, đạo thứ chín chạm đất
  const D = Array.from({ length: 9 }, (_, i) => [
    cx + (i % 2 ? 1 : -1) * (42 - i * 3.6),
    16 + i * 13.6,
    7.5 + i * 0.5,
  ]);
  const toi = [3, 6, 9, 9, 9][j];
  const tu = [0, 3, 6, 9, 9][j];
  for (let i = 0; i < toi; i++) {
    const moi = i >= tu;
    const b = i < 8 ? D[i + 1] : [cx, cy + 4];
    const ds = gay(D[i], b, 6, 4.4, i * 7 + 3);
    if (moi) {
      net(m, ds, () => 4, [[0, 0x3c5cd8, 185]], mo);
      net(m, ds, () => 2.5, bac3(0xffffff, 0xd4f0ff, 0x7cb8ff, 255, 255), mo);
      for (const q of [2, 4]) {
        const h = i % 2 ? 1 : -1;
        net(
          m,
          gay(ds[q], [ds[q][0] + h * 6, ds[q][1] + 15], 4, 3, i + q),
          (u) => 1.2 * (1 - u) + 0.3,
          [[0, 0xc4ecff, 240]],
          mo,
        );
      }
    } else net(m, ds, () => 0.9, [[0, 0x5c8cf0, j === 3 ? 190 : 215]], mo);
    dau(D[i][0], D[i][1], D[i][2], 0.72, 0, mo * (moi ? 1 : 0.8));
  }
  // chỗ đạo thứ chín chạm đất: tia toé thấp
  if (j === 2)
    for (let n = 0; n < 11; n++) {
      const g = PI + (n / 10) * PI;
      net(
        m,
        [doi(cx, cy + 3, g, 5), doi(cx, cy + 3, g, 15 + bam(n, 5) * 12)],
        (u) => 2 * (1 - u) + 0.2,
        [
          [0.3, 0xffffff, 255],
          [0, 0xffe884, 250],
        ],
        mo,
      );
    }
  for (let i = 0; i < 6 + j * 4; i++) {
    const g = bam(i, 21) * TAU;
    const R = 14 + bam(i, 22) * (14 + j * 7);
    m.sao(
      cx + cos(g) * R,
      cy - 2 + sin(g) * R * 0.45 - j * 3,
      i % 3 ? 1 : 2,
      0x7cb8ff,
      0xffffff,
      235 * mo,
    );
  }
  return moTren(m, 8);
}

/** HU-116 Khai Thiên Nhất Quyền: NẮM ĐẤM cổ đồng khổng lồ quấn dải vải tống thẳng, đấm THỦNG vách mây kiếp; lỗ thủng loe tròn để trời quang rọi qua, tia sét trong mây gãy vụn. */
function khaiThienNhatQuyen(k) {
  const m = new Man(128, 160);
  const ny = 80;
  const mo = [1, 1, 1, 1, 1, 1, 0.78, 0.34][k];
  const mui = [30, 48, 78, 104, 110, 110, 110, 110][k]; // mặt nắm đấm
  const lo = [0, 0, 0.25, 0.75, 1, 1.12, 1.2, 1.25][k]; // lỗ thủng
  const tay = [0.9, 1, 1, 1, 0.38, 0.18, 0, 0][k];
  // vách mây kiếp: dải cong đứng cuối tầm, thủng ở giữa
  const day = [0.5, 0.9, 1, 1, 1, 1, 1, 1][k];
  const mui2 = [];
  for (let i = 0; i < 60; i++) {
    const g = (i / 59 - 0.5) * 1.44;
    const y0 = ny + g * 94;
    const x0 = 92 + (i % 3) * 8 + bam(i, 1) * 5 + sin(i * 0.9) * 4 + g * 28;
    const ly = y0 - ny;
    const mep = 32 * lo;
    if (lo && abs(ly) < mep) continue;
    const dat = lo ? 3 * lo * max(0, 1 - (abs(ly) - mep) / 26) : 0; // mây bị thổi dạt ra
    const R = (6 + bam(i, 2) * 5) * day * (k >= 6 ? 0.85 : 1);
    mui2.push([min(x0 + dat, 114), y0 + sin(g) * dat * 2, R]);
  }
  // ngang tầm thân (chỗ mục tiêu đứng) vách chỉ là sương trong; trên và dưới mới là mây đặc
  const vach = new Man(m.w, m.h);
  mayKhoi(vach, mui2, [0xe0d0e4, 0x9c8cac, 0x5c5078, 0x2c2440], mo);
  dan(m, vach, (_x, y) => (abs(y - ny) < 28 ? 0.52 : abs(y - ny) < 34 ? 0.7 : 1));
  // sét kiếp trong mây: trước còn nguyên, sau khi thủng thì gãy vụn văng ra
  for (let i = 0; i < 6; i++) {
    const g = (i / 5 - 0.5) * 1.4;
    const p = [98 + g * 28, ny + g * 88];
    if (k <= 2 && (i + k) % 2 === 0)
      net(
        m,
        gay([p[0] - 5, p[1] - 11], [p[0] + 4, p[1] + 11], 5, 4, i + k),
        () => 1,
        [
          [0.4, 0xffffff, 255],
          [0, 0xe06cf0, 250],
        ],
        mo,
      );
    if (k >= 3 && k <= 6) {
      const q = doi(p[0], p[1], g * 2.2 + PI * (i % 2 ? 0.1 : 0.9), (k - 2) * 5);
      if (q[0] < 118)
        net(
          m,
          gay(doi(q[0], q[1], i, -4), doi(q[0], q[1], i, 4), 3, 2.4, i),
          () => 0.8,
          [[0, 0xf0a4ff, 245]],
          mo,
        );
    }
  }
  // trời quang rọi qua lỗ: các tia sáng ấm toả NGƯỢC về phía người đánh, trong
  if (k >= 3)
    m.to((x, y) => {
      const u = 116 - x;
      if (u < 0 || u > 78) return null;
      const w = 30 * min(1, lo) * (1 - u / 190);
      if (abs(y - ny) > w) return null;
      const tia = sin(((y - ny) / w) * 11) > 0.1;
      return [0xfff0b8, nac((tia ? 96 : 44) * (1 - u / 78), 16) * mo];
    });
  // viền lỗ thủng: vòng khí nén
  if (k >= 3 && k <= 6)
    for (const [q, c, a] of [
      [1, 0xfffbe8, 250],
      [1.22, 0xe8b868, 210],
    ])
      net(
        m,
        cung(108 - (q - 1) * 20, ny, 8 * lo * q, 32 * lo * q, 0, TAU, 80),
        (t) => 1.2 + abs(sin(PI * t * 2)) * 0.8,
        [
          [0.4, 0xffffff, a],
          [0, c, a],
        ],
        mo * (k === 6 ? 0.6 : 1),
      );
  // nắm đấm
  if (tay) {
    const a = 255 * tay * mo;
    const S = [0.62, 0.8, 1, 1.08, 1.05, 1, 1, 1][k];
    const P = (u, v, n) => [mui + u * S, ny + v * S, n];
    const [L, D, T, V] = [0xf4c888, 0xc0803c, 0x7c4820, 0x2c180c];
    // cẳng tay quấn vải
    mang(
      m,
      [
        [...P(-62, -9), 1],
        P(-44, -12),
        [...P(-26, -14), 1],
        [...P(-26, 15), 1],
        P(-44, 13),
        [...P(-62, 9), 1],
      ],
      (x, y) => {
        const u = (x - mui) / S;
        const v = (y - ny) / S;
        if (u < -56) return null;
        const dai = ((u + v * 0.5 + 200) % 9) / 9;
        return dai < 0.16 ? 0x5c4c38 : v < -4 ? 0xf0e4c8 : v < 6 ? 0xc8b48c : 0x8c7854;
      },
      V,
      a,
    );
    // mu bàn tay
    mang(
      m,
      [
        P(-28, -15),
        P(-14, -21),
        P(-4, -20),
        [...P(0, -16), 1],
        [...P(-1, 17), 1],
        P(-10, 21),
        P(-26, 16),
      ],
      (_x, y) => (y < ny - 9 * S ? L : y < ny + 7 * S ? D : T),
      V,
      a,
    );
    // bốn đốt ngón gập, mặt đấm phẳng
    for (let i = 0; i < 4; i++) {
      const v = -14.5 + i * 9.3;
      mang(
        m,
        [P(-9, v - 4), P(2, v - 5), P(7, v - 3), P(7.5, v + 3), P(2, v + 4.8), P(-9, v + 4)],
        (x, y) => (y < ny + (v - 1.6) * S ? L : x > mui + 3 * S ? D : T),
        V,
        a,
      );
    }
    // ngón cái đè ngang
    mang(
      m,
      [P(-20, 6), P(-10, 3), P(1, 5), P(3, 10), P(-6, 12.5), P(-19, 14)],
      (_x, y) => (y < ny + 7 * S ? L : D),
      V,
      a,
    );
    // vân cổ phát sáng trên mu tay
    net(
      m,
      gay(P(-25, -4).slice(0, 2), P(-11, -11).slice(0, 2), 4, 3, 4),
      () => 0.9,
      [[0, 0xfff8c0, 255]],
      tay * mo,
    );
    net(
      m,
      gay(P(-25, 1).slice(0, 2), P(-12, -3).slice(0, 2), 4, 2.4, 9),
      () => 0.8,
      [[0, 0xffe070, 255]],
      tay * mo,
    );
    // khí rẽ quanh nắm đấm
    if (k >= 1 && k <= 3)
      for (const s of [-1, 1])
        for (const q of [0, 1])
          net(
            m,
            cong(
              [min(mui + 13, 116), ny + s * (3 + q * 4)],
              [mui + 6, ny + s * (31 + q * 8)],
              [mui - 40 - q * 8, ny + s * (32 + q * 12)],
            ),
            (t) => (2.4 - q) * (1 - t) + 0.3,
            [
              [0.45, 0xffffff, 250],
              [0, 0xe8b868, 225],
            ],
            mo,
          );
  }
  // mảnh mây văng dạt sau khi thủng
  if (k >= 3)
    for (let i = 0; i < 14; i++) {
      const g = PI * 0.5 + (bam(i, 31) - 0.5) * 1.5 + (i % 2 ? PI : 0);
      const [x, y] = [
        104 + (bam(i, 32) - 0.8) * 26,
        ny + sin(g) * (30 * lo + bam(i, 33) * (k - 2) * 7),
      ];
      if (y < 6 || y > 154) continue;
      m.do(
        new Truong(m.w, m.h).cham(min(x, 117), y, 2 + bam(i, 34) * 2, 1),
        [
          [0.4, 0xe4d8e4, 245],
          [0, 0x6c5c84, 230],
        ],
        mo,
      );
    }
  return m;
}

/** HU-117 Độc Hoa Khai Nở (khung 2..5 lặp): giọt độc nhỏ xuống, CÁT nở ra từng đoá HOA TÍM quanh vùng, nhuỵ hình đuôi bọ cạp cong lên; phấn độc bốc theo từng đoá, vết độc loang dưới cát. */
function docHoaKhaiNo(k) {
  const m = new Man(160, 148);
  const [cx, cy, RX, RY] = [80, 100, 70, 38];
  const lan = [0.2, 0.72, 1, 1, 1, 1, 1, 1][k];
  const mo = [1, 1, 1, 1, 1, 1, 0.75, 0.34][k];
  const q = ((k + 2) % 4) / 4;
  // cát: nền trong, gợn cồn, vệt độc loang tím lan theo mạch
  m.to((x, y) => {
    const g = atan2((y - cy) / RY, (x - cx) / RX);
    const d =
      hypot((x - cx) / RX, (y - cy) / RY) /
      (lan * (0.9 + nhieu(cos(g) * 3 + 7, sin(g) * 3 + 7, 6) * 0.2));
    if (d > 1) return null;
    if (d > 0.95) return [0xf0d898, 200 * mo];
    const con = sin(y * 0.9 + sin(x * 0.09) * 3);
    if (con > 0.86) return [0xf4e0a8, 114 * mo];
    const doc = nhieu(x / 13 + 2, y / 7, 8) > 0.56;
    return [doc ? 0x6c3484 : con > 0 ? 0xd4b070 : 0xb48c50, (doc ? 112 : 84) * mo];
  });
  // giọt độc rơi
  if (k === 0) {
    giot(m, cx, cy - 16, 5.5, PI / 2, 1, [0xf0c4ff, 0xa83cd4, 0x441060]);
    net(m, cung(cx, cy, 20, 9, 0, TAU, 50), () => 1.1, [[0, 0xd48cf0, 235]]);
  }
  // mạch độc nối các đoá
  const HOA = [
    [-0.02, -0.84, 1],
    [0.62, -0.62, 0.9],
    [-0.64, -0.6, 0.95],
    [0.9, -0.04, 1.05],
    [-0.9, 0, 1],
    [0.72, 0.6, 1.1],
    [-0.7, 0.62, 1.15],
    [0.04, 0.86, 1.25],
  ].map(([u, v, z], i) => ({ i, x: cx + u * RX * 0.94, y: cy + v * RY * 0.94, z }));
  const mach = [0.1, 0.7, 1, 1, 1, 1, 1, 1][k];
  for (const { i, x, y } of HOA)
    net(
      m,
      khuc(gay([cx, cy], [x, y], 6, 4, i + 11), 0.15, mach),
      (t) => 0.7 + t * 0.6,
      [[0, 0xa83cd4, 215]],
      mo,
    );
  const no = [0, 0.4, 1, 1, 1, 1, 0.8, 0.55][k];
  if (no)
    for (const { i, x, y, z } of HOA) {
      const th = sin(q * TAU + i * 1.7); // cánh thở theo vòng lặp
      const R = (15 + th * 1.2) * z * no;
      const cao = (y < cy - 5 ? 24 : 13) * z * no; // đài nhô khỏi cát
      const [fx, fy] = [x, y - cao];
      net(
        m,
        [
          [x, y + 2],
          [fx, fy],
        ],
        () => 1.8,
        [
          [0.4, 0x7ca84c, 255],
          [0, 0x2c4c24, 255],
        ],
        mo,
      );
      // tám cánh nhọn, dẹt theo phối cảnh; cánh sau trước
      const C = Array.from({ length: 8 }, (_, c) => (c / 8) * TAU + 0.2 + i * 0.3).sort(
        (a, b) => sin(a) - sin(b),
      );
      for (const g of C) {
        const ng = [fx + cos(g) * R, fy + sin(g) * R * 0.5 - (sin(g) < 0 ? 5 : 1) * z * no];
        const b = g + PI / 2;
        const s = [cos(b) * R * 0.24, sin(b) * R * 0.14];
        const gi = [(fx + ng[0]) / 2, (fy + ng[1]) / 2 - 1.5];
        mang(
          m,
          [
            [fx, fy, 1],
            [gi[0] + s[0], gi[1] + s[1]],
            [...ng, 1],
            [gi[0] - s[0], gi[1] - s[1]],
          ],
          (px, py) => {
            const d = hypot(px - fx, (py - fy) * 1.6) / R;
            return d < 0.34 ? 0x5c1c7c : d < 0.68 ? (sin(g) < 0 ? 0xa04cd0 : 0xb860e4) : 0xecb0ff;
          },
          0x3c1058,
          252 * mo,
        );
      }
      // nhuỵ: đuôi bọ cạp ba đốt cong, ngòi vàng
      const N = cong(
        [fx, fy],
        [fx - 6 * z, fy - 10 * z],
        [fx + (4 + th) * z, fy - 12 * z],
        undefined,
        16,
      );
      net(
        m,
        khuc(N, 0, no),
        (t) => 1.9 - t * 0.7,
        [
          [0.45, 0xffe884, 255],
          [0.15, 0xe89c2c, 255],
          [0, 0x6c2c14, 255],
        ],
        mo,
      );
      if (no === 1) m.sao(N[16][0] + 1, N[16][1] + 1, 1, 0xb4ff5c, 0xf4ffd0, 255 * mo);
    }
  // phấn độc bốc lên từng đoá, đi trọn quãng trong một vòng lặp
  if (k >= 2)
    for (const { i, x, y, z } of HOA)
      for (let n = 0; n < 4; n++) {
        const t = (q + bam(i, n, 41)) % 1;
        const [px, py] = [
          x + sin(t * 5 + n * 2 + i) * 6 * z + (bam(i, n, 42) - 0.5) * 14,
          y - (y < cy ? 32 : 22) * z - t * 22,
        ];
        const a = 230 * mo * sin(PI * t);
        if (py > 5) m.sao(px, py, n % 3 ? 1 : 2, 0xc478f0, 0xf4d8ff, a);
      }
  return m;
}

export const HU_LUYEN_HU_2 = {
  "HU-112": muc(
    148,
    150,
    [74, 132],
    huyetSonBatDong,
    "Huyết Sơn Bất Động (Thổ, self)",
    ": máu quanh chân chảy ngược dồn lên thành núi máu ba đỉnh, lòng núi trong; đòn đánh vào chỉ gợn vòng rồi lặng, cuối cùng núi rã xuống",
  ),
  "HU-113": muc(
    122,
    172,
    [6, 86],
    thiHongChanHon,
    "Thi Hống Chấn Hồn (Kim, cone)",
    ": sọ thi vương đội mũ đồng há hàm gào, sóng âm răng cưa xé tới, đất nứt, bia mộ trồi lên rồi vỡ",
  ),
  "HU-114": muc(
    236,
    84,
    [6, 42],
    khoVinhNhatNiem,
    "Khô Vinh Nhất Niệm (Mộc, line)",
    ": cành cây mọc thẳng tới địch, nửa gần xanh tươi trổ hoa, nửa xa khô héo rụng lá, sinh khí chảy ngược về",
  ),
  "HU-115": muc(
    120,
    180,
    [60, 146],
    thienLoiCuuGiang,
    "Thiên Lôi Cửu Giáng (Lôi, bolt)",
    ", 4 khung bay + 5 khung trúng: dấu sét hình thoi bay tới in xuống đất, chín đạo lôi nối nhau qua từng dấu giữa trời mà xuống",
    {
      dung: true,
      so_khung: 9,
      pha: { bay: [0, 3], trung: [4, 8] },
      u: {
        ten: "dấu sét gọn, điện vuốt ra sau",
        ngay: "2026-12-29",
        ve: (k) => thienLoiCuuGiang(k, true),
        chu_thich:
          "Dấu sét lúc bay thu vừa bề ngang trúng đòn, vệt điện chụm về sau: ở bản T, tia điện toả ra trước và hai bên nên có lúc chạm quái mà không trúng. Năm khung trúng (chín đạo lôi) giữ nguyên",
      },
    },
  ),
  "HU-116": muc(
    128,
    160,
    [6, 80],
    khaiThienNhatQuyen,
    "Khai Thiên Nhất Quyền (Vô sắc, cone)",
    ": nắm đấm cổ đồng khổng lồ đấm thủng vách mây kiếp, trời quang rọi qua lỗ, sét trong mây gãy vụn",
  ),
  "HU-117": muc(
    160,
    148,
    [80, 100],
    docHoaKhaiNo,
    "Độc Hoa Khai Nở (Mộc, zone)",
    ", khung 2-5 lặp: giọt độc rơi, cát nở tám đoá hoa tím nhuỵ đuôi bọ cạp, phấn độc bốc lên",
    { pha: { lap: [2, 5] } },
  ),
};
