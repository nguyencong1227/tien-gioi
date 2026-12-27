// HIỆU ỨNG RIÊNG TỪNG CHIÊU, HỆ THỦY, ĐỢT HAI (QUYET_DINH_M3 mục 96.2, #2380). Quy ước như `hu-kim.mjs`: mỗi chiêu một hàm vẽ, một
// bố cục, một nhịp, một bảng màu, lấy ý từ tên và mô tả chiêu trong `shared/`; cỡ khung theo TẦM THẬT, `neo` = chỗ người dùng, hướng
// PHẢI; bẫy: `neo` = tâm bẫy.
import { TOA_LONG_MOI } from "./hu-rong-ran.mjs";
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
  net,
  nhieu,
  Truong,
} from "./but.mjs";

const { PI, cos, sin, hypot, max, min, floor } = Math;
const NUOC = [
  [0.72, 0xf4fdff, 255],
  [0.42, 0x84d8f4, 255],
  [0.16, 0x2c8ccc, 255],
  [0, 0x124c88, 255],
];

/** HU-60 Thái Hoa Bổ Nguyên: đoá hoa lớn nghiêng mình, GIỌT SƯƠNG lăn khỏi cánh, rơi xuống vết thương trên CẲNG TAY; vết khép lại, hoa tan thành cánh bay. */
function thaiHoaBoNguyen(k) {
  const m = new Man(116, 140);
  const [hx, hy] = [66, 42];
  const mo = [0.75, 1, 1, 1, 1, 1, 0.75, 0.3][k];
  const no = [0.35, 0.7, 1, 1, 1, 1, 1, 1][k];
  const g0 = PI / 2 + 0.35; // hoa ngoảnh xuống tay
  // cuống uốn từ trái dưới lên
  if (k < 7) {
    const cu = cong([10, 96], [4, 40], [28, 6], [hx - 4, hy - 12]);
    net(
      m,
      cu,
      (t) => 2.6 - t * 0.6,
      [
        [0.45, 0x84c468, 255],
        [0, 0x2c6438, 255],
      ],
      mo,
    );
    for (const [x, y, g, L] of [
      [11, 66, 0.35, 24],
      [20, 36, -2.5, 17],
    ]) {
      const P = (u, v) => doi(...doi(x, y, g, u), g + PI / 2, v);
      mang(
        m,
        [[...P(0, 0), 1], P(L * 0.4, -5.5), [...P(L, 0), 1], P(L * 0.4, 5.5)],
        (a, b) => ((b - y) * cos(g) - (a - x) * sin(g) < 0 ? 0x94d074 : 0x4c9450),
        0x24542c,
        255 * mo,
      );
    }
  }
  /** Một cánh hoa hướng `g`, dài `L`, nửa rộng `r`. */
  const canh = (x, y, g, L, r, sau, a) => {
    const P = (u, v) => doi(...doi(x, y, g, u), g + PI / 2, v);
    mang(
      m,
      [
        [...P(0, 0), 1],
        P(L * 0.45, -r),
        P(L * 0.86, -r * 0.62),
        P(L, 0),
        P(L * 0.86, r * 0.62),
        P(L * 0.45, r),
      ],
      (u, v, e) => {
        const d = hypot(u - x, v - y) / L;
        if (d < 0.34) return sau ? 0xe06c9c : 0xf088b0;
        return e < 2 ? 0xfcfcff : d > 0.72 ? 0xffe8f0 : sau ? 0xf4a8c4 : 0xffc8dc;
      },
      0xa43c70,
      255 * a,
      1,
    );
    net(m, [P(L * 0.2, 0), P(L * 0.75, 0)], () => 0.6, [[0, 0xe078a4, 220]], a);
  };
  if (k < 7) {
    const L = 31;
    for (let i = 0; i < 7; i++)
      canh(hx, hy, g0 + (i - 3) * 0.52 * no, L * (0.8 + 0.2 * no), 9, true, mo);
    for (const i of [-2, 2, -1, 1, 0]) canh(hx, hy, g0 + i * 0.52 * no, L * 0.8, 7.6, false, mo);
    for (let i = -3; i < 4; i++) {
      const p = doi(hx, hy, g0 + i * 0.24 * no, 13 + (i % 2 ? 3 : 0));
      net(m, [[hx, hy], p], () => 0.6, [[0, 0xf0c040, 255]], mo);
      m.do(new Truong(m.w, m.h).cham(...p, 1.7, 1), [[0, 0xffe470, 255]], mo);
    }
    mang(
      m,
      [
        doi(hx, hy, g0 + PI, 8),
        doi(hx, hy, g0 + PI / 2, 7),
        doi(hx, hy, g0, 3),
        doi(hx, hy, g0 - PI / 2, 7),
      ],
      0x6cac58,
      0x24542c,
      255 * mo,
    );
  }
  // cẳng tay: tay áo xanh bên trái, bàn tay ngửa bên phải
  const ty = 116;
  const n = new Man(m.w, m.h);
  // ngón sau vẽ trước, rồi lòng bàn tay ngửa, rồi ngón cái
  const DA = [
    [0.28, 0xf4c8a0, 255],
    [0, 0x6c3c2c, 255],
  ];
  for (const [y, L, c] of [
    [-4, 15, -5],
    [-1.5, 18, -4],
    [1.5, 17, -3],
    [4.5, 14, -2],
  ])
    net(
      n,
      cong([88, ty + y], [88 + L * 0.7, ty + y + 2], [88 + L, ty + y + c]),
      (t) => 2.9 - t * 0.9,
      DA,
    );
  mang(
    n,
    [
      [34, ty - 7],
      [60, ty - 7],
      [76, ty - 5],
      [86, ty - 8],
      [93, ty - 5],
      [94, ty + 5],
      [87, ty + 9],
      [74, ty + 7],
      [60, ty + 8],
      [34, ty + 9],
    ],
    (x, y) => (y > ty + 4 ? 0xdca47c : y < ty - 4 ? 0xffe4c8 : 0xf4c8a0),
    0x6c3c2c,
  );
  net(n, cong([80, ty - 4], [86, ty - 13], [96, ty - 14]), (t) => 3.4 - t * 1.2, DA);
  mang(
    n,
    [
      [8, ty - 12],
      [38, ty - 11, 1],
      [42, ty],
      [38, ty + 13, 1],
      [8, ty + 16],
    ],
    (x, y) => (x > 34 ? 0xf0f4f8 : (x + y) % 11 < 2 ? 0x2c6c9c : 0x4c94c4),
    0x1c3c5c,
  );
  dan(m, n, (x) => mo * kep((x - 6) / 14));
  // vết thương: khép từ hai đầu vào
  const ho = [1, 1, 1, 1, 1, 0.55, 0, 0][k];
  if (ho) {
    const [a, b] = [58, 58 + 22];
    const c = (a + b) / 2;
    const d = ((b - a) / 2) * ho;
    mang(
      m,
      [
        [c - d, ty - 3, 1],
        [c, ty - 3 - 3.4 * ho],
        [c + d, ty + 2, 1],
        [c, ty + 3.4 * ho],
      ],
      (x, y, e) => (e < 1.3 ? 0xe03c48 : 0x84101c),
      0x5c0c18,
      255 * mo,
      0.8,
    );
    if (k < 5)
      for (let i = 0; i < 2; i++)
        giot(m, 64 + i * 9, ty + 9 + ((k * 3 + i * 5) % 9), 1.8, PI / 2, mo);
  } else if (k === 6)
    net(
      m,
      [
        [58, ty - 3],
        [80, ty + 2],
      ],
      () => 1,
      [[0, 0xffffff, 255]],
      mo,
    );
  // giọt sương: tụ ở đầu cánh dưới, rơi, vỡ trên vết thương
  const suong = (x, y, r) => {
    mang(
      m,
      [
        [x, y - r * 2, 1],
        [x + r, y],
        [x, y + r],
        [x - r, y],
      ],
      (u, v) =>
        hypot(u - x + r * 0.35, v - y + r * 0.1) < r * 0.36
          ? 0xffffff
          : v > y + r * 0.3
            ? 0x5cc4f0
            : 0xb4f0ff,
      0x1c70ac,
      255 * mo,
      0.9,
    );
  };
  const dau = [hx - 1, hy + 31];
  if (k >= 1 && k <= 3) suong(dau[0], dau[1] + [0, -2, 1, 5][k], [0, 3, 4.6, 6][k]);
  if (k === 4) {
    suong(69, 96, 6);
    for (let i = 0; i < 3; i++)
      net(
        m,
        [
          [69 + (i - 1) * 4, 82 - (i % 2) * 4],
          [69 + (i - 1) * 4, 74 - (i % 2) * 4],
        ],
        () => 0.7,
        [[0, 0xd4f4ff, 220]],
      );
  }
  if (k === 5) {
    for (let i = 0; i < 7; i++) {
      const g = -PI + (i + 0.5) * (PI / 7);
      net(
        m,
        [doi(69, ty - 5, g, 6), doi(69, ty - 5, g, 15 + bam(i, 2) * 6)],
        (t) => 2.2 * (1 - t) + 0.5,
        NUOC,
      );
    }
  }
  if (k === 5 || k === 6)
    for (const r of k === 5 ? [16] : [22, 31])
      net(m, cung(69, ty, r, r * 0.42, 0, PI * 2), () => 1, [[0, 0x9cecd4, 245]], mo);
  // "hoa không phải hoa": cánh rời bay
  if (k >= 6)
    for (let i = 0; i < 9; i++) {
      const [x, y] = [18 + bam(i, 1) * 84, 18 + bam(i, 2) * 66 + (k - 6) * 9];
      canh(x, y, i * 1.4 + k, 9, 3, i % 2, k === 6 ? 0.9 : 0.55);
    }
  return m;
}

/** HU-61 Cổ Nhập Huyết Mạch: con CỔ TRÙNG nhiều đốt bò theo vệt máu, chui vào vết thương ở cuối tầm; mạch máu nổi lên, hoá TÍM lan ra. */
function coNhapHuyetMach(k) {
  const m = new Man(244, 84);
  const y0 = 42;
  const [tx, ty] = [204, 42];
  const duong = (x) => y0 + sin(x / 17) * 6 * min(1, x / 40) * min(1, (tx - x) / 40 + 0.15);
  const mo = [1, 1, 1, 1, 1, 1, 0.8, 0.36][k];
  const dau = [28, 78, 130, 180, 214, 238, 250, 250][k];
  // vệt máu loang mảnh trên đường đi, khô dần từ đuôi
  const T = new Truong(m.w, m.h);
  const het = min(dau, tx);
  const dx = [0, 0, 0, 0, 20, 70, 110, 140][k];
  for (let x = 4 + dx; x < het; x += 2)
    T.cham(x, duong(x) + (nhieu(x / 5, 3) - 0.5) * 4, 1.8 + nhieu(x / 7, 1) * 2.6, 1);
  m.do(
    T,
    [
      [0.45, 0xb01c34, 245],
      [0.12, 0x5c0c24, 235],
    ],
    mo,
  );
  for (let i = 0; i < 9; i++) {
    const x = 14 + i * 22;
    if (x > dx && x < het)
      giot(m, x, duong(x) + (i % 2 ? 9 : -8), 1.4 + bam(i, 3), PI / 2 + (i % 2 ? 0.6 : 2.4), mo);
  }
  // mảng thịt bị cắn: vết thương hở ở cuối tầm, mạch máu toả
  if (k >= 2) {
    const tim = [0, 0, 0, 0, 0.25, 0.7, 1.1, 1.1][k];
    const lon = [0, 0, 0.6, 1, 1, 1, 1, 1][k];
    const mach = (ds, r, d0) => {
      const n = ds.length;
      for (const [vien, w] of [
        [true, r + 1.1],
        [false, r],
      ])
        for (let i = 1; i < n; i++) {
          const u = (d0 + (i / n) * 30) / 62;
          const la = u < tim;
          const phinh = k >= 4 && k < 7 && Math.abs(u - tim + 0.08) < 0.06 ? 1.7 : 0;
          net(
            m,
            [ds[i - 1], ds[i]],
            () => max(0.6, w * (1 - (i / n) * 0.55) + phinh),
            [[0, vien ? (la ? 0x2c0844 : 0x5c0c1c) : la ? 0xb44cf0 : 0xe04454, 255]],
            mo,
          );
        }
    };
    for (let i = 0; i < 7; i++) {
      const g = i * 0.898 + 0.45;
      const L = 24 * lon + bam(i, 4) * 6;
      const a = doi(tx, ty, g, 5);
      const b = doi(tx, ty, g + (bam(i, 1) - 0.5) * 0.5, L);
      if (b[0] > 238) b[0] = 238;
      const c = doi(...doi(tx, ty, g, L * 0.5), g + PI / 2, (bam(i, 2) - 0.5) * 16);
      mach(cong(a, c, b, undefined, 18), 2.1, 0);
      if (lon === 1)
        for (const d of [-0.6, 0.55]) {
          const e = doi(...b, g + d, 9 + bam(i, d > 0 ? 7 : 8) * 5);
          mach(
            cong(b, doi(...b, g + d * 0.3, 6), [min(239, e[0]), kep(e[1], 4, 80)], undefined, 10),
            1.3,
            30,
          );
        }
    }
    mang(
      m,
      [
        [tx - 9, ty, 1],
        [tx - 2, ty - 6 * lon],
        [tx + 9, ty - 1, 1],
        [tx + 1, ty + 6 * lon],
      ],
      (x, y, e) => (e < 1.6 ? (tim > 0.4 ? 0x9c3cd8 : 0xf06c74) : 0x2c0414),
      tim > 0.4 ? 0x2c0844 : 0x5c0c1c,
      255 * mo,
    );
    if (k >= 5)
      for (let i = 0; i < 6; i++)
        giot(
          m,
          tx - 16 + i * 7,
          ty + 12 + bam(i, 1) * 12 + (k - 5) * 5,
          1.7 + bam(i, 2),
          PI / 2,
          mo,
          [0xe8b4ff, 0x8c2cd0, 0x2c0844],
        );
  }
  // cổ trùng: từng đốt có chân, đầu có ngàm; phần đã qua vết thương thì không vẽ
  if (k < 6) {
    const D = 14;
    for (let i = D; i >= 0; i--) {
      const x = dau - i * 4.6 - (i ? 3 : 0);
      if (x > tx - 2 || x < 3) continue;
      const y = duong(x) + sin(i * 0.9 + k * 1.9) * 2.6;
      const r = i === 0 ? 5.4 : 4.6 * (1 - (i / D) ** 2 * 0.62);
      if (i)
        for (const d of [-1, 1]) {
          const v = sin(i * 1.3 + k * 2.2 + d) * 2;
          net(
            m,
            [
              [x, y + d * r * 0.7],
              [x + v, y + d * (r + 3)],
              [x + v - 2, y + d * (r + 5.4)],
            ],
            (t) => 1 - t * 0.5,
            [[0, 0x3c0c2c, 255]],
          );
        }
      mang(
        m,
        [
          [x - r * 0.8, y],
          [x, y - r],
          [x + r * 0.8, y],
          [x, y + r],
        ],
        (u, v) => (v < y - r * 0.25 ? (i % 2 ? 0xe88ca0 : 0xf4acb0) : i % 2 ? 0x9c2c50 : 0xb83c5c),
        0x340820,
        255,
        0.9,
      );
      if (i === 0) {
        for (const d of [-1, 1])
          net(
            m,
            cong(
              [x + 4, y + d * 3],
              [x + 11, y + d * (k % 2 ? 7 : 5)],
              [x + 13, y + d * (k % 2 ? 2.6 : 0.8)],
            ),
            (t) => 1.6 - t,
            [[0, 0xf4e4b4, 255]],
          );
        for (const d of [-1.8, 1.8]) m.sao(x + 2, y + d, 0, 0xf0fc5c, 0xf0fc5c);
      }
    }
  }
  return m;
}

/** HU-62 Tỏa Long Cầm Nã: hai dải NƯỚC mềm quấn lấy con giao long đang vẫy, hoá thành MẮT XÍCH nước siết lại rồi kéo giật nó về phía người ra đòn. */
function toaLongCamNa(k) {
  const m = new Man(116, 140);
  const [nx, ny] = [6, 70];
  const keo = [0, 0, 0, 2, 12, 24, 28, 28][k];
  const siet = [0, 0.3, 0.7, 1, 1, 1, 1, 1][k];
  const mo = [1, 1, 1, 1, 1, 1, 0.75, 0.3][k];
  const vay = [15, 14, 11, 6, 4, 4, 5, 6][k];
  // giao long dựng đứng, thân uốn sóng
  const cx = 82 - keo;
  const than = Array.from({ length: 70 }, (_, i) => {
    const t = i / 69;
    return [cx + sin(t * 7.2 + k * 1.1) * vay * (0.5 + 0.5 * sin(PI * t)), 128 - t * 92];
  });
  const rong = (t) => 1.5 + 6.6 * sin(PI * min(0.72, 0.08 + t * 0.7));
  const veRong = () => {
    net(
      m,
      than,
      rong,
      [
        [0.62, 0xc4f09c, 255],
        [0.3, 0x5cac64, 255],
        [0.1, 0x2c7450, 255],
        [0, 0x0c3430, 255],
      ],
      mo,
    );
    // bụng vảy ngang + vây lưng
    for (let i = 6; i < 66; i += 3) {
      const [x, y] = than[i];
      const r = rong(i / 69);
      net(
        m,
        [
          [x + r * 0.1, y],
          [x + r * 0.75, y + 1],
        ],
        () => 0.6,
        [[0, 0xf4f4c4, 235]],
        mo,
      );
      if (i % 6 === 0)
        net(
          m,
          [
            [x - r + 1, y],
            [x - r - 5, y - 3],
          ],
          (t) => 2 * (1 - t) + 0.3,
          [[0, 0xe8a43c, 255]],
          mo,
        );
    }
    // đầu: mõm chếch lên trái, há kêu
    const [x, y] = than.at(-1);
    const h = k >= 3 ? 5 : 2;
    const P = (ds) => ds.map(([u, v, s]) => [x - u, y + v, s]);
    for (let i = 0; i < 3; i++)
      net(
        m,
        cong(
          ...P([
            [-3, -2 + i * 3],
            [-13, -6 + i * 5],
            [-17, -1 + i * 7],
          ]),
        ),
        (t) => 2.4 * (1 - t) + 0.3,
        [
          [0.4, 0xffcc6c, 255],
          [0, 0xa45c20, 255],
        ],
        mo,
      );
    net(
      m,
      cong(
        ...P([
          [-2, -6],
          [-7, -16],
          [-16, -19],
        ]),
      ),
      (t) => 2.2 * (1 - t) + 0.5,
      [
        [0.4, 0xfff4d4, 255],
        [0, 0x84683c, 255],
      ],
      mo,
    );
    mang(
      m,
      P([
        [-6, 5],
        [4, 6 + h * 0.5],
        [17, 3 + h * 1.4],
        [16, 7 + h * 1.4],
        [4, 11 + h * 0.6],
        [-6, 9],
      ]),
      0x4c9458,
      0x0c3430,
      255 * mo,
    );
    mang(
      m,
      P([
        [-8, -3],
        [0, -9],
        [8, -7],
        [18, -6],
        [21, -2],
        [17, 2],
        [6, 3],
        [-6, 7],
      ]),
      (u, v) => (v < y - 4 ? 0xb4e88c : 0x5cac64),
      0x0c3430,
      255 * mo,
    );
    for (const [u, v, d] of [
      [17, 2, 1],
      [12, 2, 1],
      [15, 3 + h * 1.4, -1],
    ])
      net(
        m,
        P([
          [u, v],
          [u, v + 3.6 * d],
        ]),
        (t) => 1.4 * (1 - t) + 0.3,
        [[0, 0xffffff, 255]],
        mo,
      );
    m.sao(x - 5, y - 3.5, 1, 0xfce04c, 0x3c0c0c, 255 * mo);
  };
  /** Dải nước -> xích nước: `s` 0 là dải trơn, 1 là mắt xích tách rời. */
  const day = (ds, s, r) => {
    if (s < 0.65) {
      net(m, ds, (t) => r * (1.15 - 0.4 * t), NUOC, mo);
      return;
    }
    let d = 9;
    let j = 0;
    for (let i = 1; i < ds.length; i++) {
      d += hypot(ds[i][0] - ds[i - 1][0], ds[i][1] - ds[i - 1][1]);
      if (d < 7.4) continue;
      d = 0;
      const g = Math.atan2(ds[i][1] - ds[i - 1][1], ds[i][0] - ds[i - 1][0]);
      const [x, y] = ds[i];
      if (j++ % 2) net(m, [doi(x, y, g, -4.6), doi(x, y, g, 4.6)], () => 2.1, NUOC, mo);
      else
        net(
          m,
          Array.from({ length: 25 }, (_, q) =>
            doi(...doi(x, y, g, cos(q * 0.2618) * 5.6), g + PI / 2, sin(q * 0.2618) * 3.6),
          ),
          () => 1.7,
          NUOC,
          mo,
        );
    }
  };
  if (k < 7) veRong();
  if (k < 6) {
    const V = [
      [104, 0],
      [78, 1],
      [54, 0],
    ].slice(0, [1, 2, 3, 3, 3, 3][k]);
    // hai tay nước từ người ra đòn tới vòng quấn đầu và cuối
    const L = [0.62, 1, 1, 1, 1, 1][k];
    for (const [i, [y]] of V.entries()) {
      const tai = than.reduce((a, b) => (Math.abs(b[1] - y) < Math.abs(a[1] - y) ? b : a));
      const chung = (1 - siet) * 18 + (k < 4 ? 6 : 0);
      if (i !== 1 || V.length < 3)
        day(
          khuc(
            cong(
              [nx, ny],
              [nx + 22, ny + (y - ny) * 0.3 + (y > ny ? chung : -chung)],
              [tai[0] - 24, y + (y > ny ? chung : -chung) * 0.7],
              [tai[0] - 11 - (1 - siet) * 5, y],
              80,
            ),
            0,
            L,
          ),
          siet,
          3.4,
        );
      if (L === 1)
        day(cung(tai[0], y, 11.5 + (1 - siet) * 7, 5 + (1 - siet) * 2, PI, -0.25, 60), siet, 3.2);
    }
  }
  // giật: vạch lực + nước bắn
  if (k === 4 || k === 5)
    for (let i = 0; i < 5; i++)
      net(
        m,
        [
          [cx + 17 + bam(i, 1) * 4, 46 + i * 17],
          [min(112, cx + 32 + bam(i, 2) * 10), 46 + i * 17],
        ],
        (t) => 1.6 * (1 - t) + 0.3,
        [[0, 0xe4faff, 240]],
      );
  if (k >= 5)
    for (let i = 0; i < 20; i++) {
      const g = i * 2.39996;
      const r = 10 + (k - 5) * 13 + bam(i, 1) * 26;
      const [x, y] = [cx + cos(g) * r * 0.7, 78 + sin(g) * r + (k - 5) * 5];
      if (x > 4 && x < 112 && y < 135)
        giot(m, x, y, 1.6 + bam(i, 2) * 1.6, PI / 2, mo, [0xf4fdff, 0x5cb8e8, 0x124c88]);
    }
  return m;
}

/** HU-63 Huyết Ti Phược Thân: giọt máu bay lên KÉO TƠ, tơ đỏ căng khắp quạt đòn rồi cuốn kẻ địch thành KÉN treo lơ lửng, chỉ thò bàn tay; kén siết, tơ đứt. */
function huyetTiPhuocThan(k, nguoi = true) {
  const m = new Man(112, 164);
  const [cx, cy] = [66, 84];
  const mo = [1, 1, 1, 1, 1, 1, 0.75, 0.3][k];
  const cuon = [0, 0.12, 0.45, 0.8, 1, 1, 1, 1][k];
  const TO = [
    [0.5, 0xff7c84, 255],
    [0, 0xa40c28, 255],
  ];
  // neo tơ quanh mép quạt
  const N = [
    [8, 82],
    [30, 22],
    [66, 10],
    [100, 24],
    [107, 66],
    [106, 112],
    [94, 146],
    [58, 157],
    [26, 140],
  ];
  const vao = [0.12, 0.6, 1, 1, 1, 1, 0.75, 0][k];
  const siet = k === 5 ? 0.86 : k === 4 ? 0.94 : 1;
  const rx = (t) => (4 + 17 * sin(PI * kep(t)) ** 0.75) * siet;
  if (vao)
    N.forEach((p, i) => {
      for (const o of [-7, 6]) {
        const den = [
          cx + (p[0] < cx ? -1 : 1) * (p[1] < 20 || p[1] > 150 ? 3 : 12),
          cy + (p[1] - cy) * 0.55 + o,
        ];
        const ds = khuc(
          cong(p, [(p[0] + den[0]) / 2, (p[1] + den[1]) / 2 + (k < 3 ? 8 : 0)], den),
          0,
          vao,
        );
        // khung 6: tơ đứt, co về phía mép
        if (k === 6 && i % 2) continue;
        net(m, ds, () => 0.95, TO, mo);
      }
      if (k < 7) giot(m, p[0], p[1], k === 0 ? 4 : 2.8, PI / 2, mo);
    });
  // kẻ địch: áo lam, vẫy vùng; nửa bị cuốn hiện thành kén (bản cho game bỏ: tơ cuốn quanh quái thật)
  const n = new Man(m.w, m.h);
  if (nguoi && k < 6) {
    const r = k === 3 || k === 5 ? 1.2 : 0;
    const x = cx + r;
    mang(
      n,
      [
        [x - 9, cy - 24],
        [x + 9, cy - 24],
        [x + 12, cy + 4],
        [x + 15, cy + 34],
        [x, cy + 38],
        [x - 15, cy + 34],
        [x - 12, cy + 4],
      ],
      (u) => (u < x - 4 ? 0x5c80bc : 0x3c5c98),
      0x141c34,
    );
    for (const d of [-1, 1]) {
      net(
        n,
        [
          [x + d * 5, cy + 36],
          [x + d * 6, cy + 45],
        ],
        () => 3.2,
        [
          [0.3, 0x2c2c44, 255],
          [0, 0x0c0c1c, 255],
        ],
      );
      // tay: một giơ lên cầu cứu, một dang
      const T =
        d > 0
          ? [
              [x + 8, cy - 19],
              [x + 21, cy - 27],
              [x + 24, cy - 43],
            ]
          : [
              [x - 8, cy - 19],
              [x - 20, cy - 12],
              [x - 25, cy + 1],
            ];
      if (d > 0 || k < 3) {
        net(n, cong(...T), (t) => 4 - t, [
          [0.3, 0x4c6ca8, 255],
          [0, 0x141c34, 255],
        ]);
        const [a, b] = T[2];
        n.do(new Truong(m.w, m.h).cham(a, b, 3.6, 1), [
          [0.25, 0xf4c8a0, 255],
          [0, 0x6c3c2c, 255],
        ]);
        for (let i = -1.5; i < 2; i++)
          net(n, [[a, b], doi(a, b, (d > 0 ? -PI / 2 : 2) + i * 0.42, 7.5)], (t) => 1.3 - t * 0.4, [
            [0, 0xe8b48c, 255],
          ]);
      }
    }
    mang(
      n,
      [
        [x, cy - 45],
        [x + 9, cy - 41],
        [x + 8, cy - 29],
        [x, cy - 23],
        [x - 8, cy - 29],
        [x - 9, cy - 41],
      ],
      0xf4c8a0,
      0x4c2418,
    );
    mang(
      n,
      [
        [x - 10, cy - 34],
        [x - 10, cy - 44],
        [x, cy - 50],
        [x + 10, cy - 44],
        [x + 10, cy - 34],
        [x + 4, cy - 41],
        [x - 4, cy - 41],
      ],
      0x2c2030,
      0x0c0814,
    );
    for (const d of [-3.5, 3.5]) n.sao(x + d, cy - 34, 0, 0x140810, 0x140810);
    n.do(new Truong(m.w, m.h).cham(x, cy - 28.5, 2, 1), [[0, 0x641820, 255]]);
    dan(m, n, () => mo);
  }
  // kén: vòng tơ chéo hai chiều, dâng từ chân lên đầu
  const [y0, y1] = [cy - 56, cy + 54];
  if (cuon) {
    const tren = y1 - (y1 - y0) * cuon;
    if (k >= 3 && k < 7)
      m.to((x, y) => {
        const t = (y - y0) / (y1 - y0);
        if (y < tren || t < 0 || t > 1 || Math.abs(x - cx) > rx(t)) return null;
        const u = (x - cx) / rx(t);
        return [
          u < -0.45 ? 0xc42c40 : u > 0.5 ? 0x5c0818 : 0x8c1428,
          255 * mo * (k === 6 && nhieu(x / 5, y / 5, 7) > 0.5 ? 0 : 1),
        ];
      });
    for (let i = 0; i < 26; i++) {
      const y = y1 - (i / 25) * (y1 - y0);
      if (y < tren || (k >= 6 && bam(i, 9) < (k === 6 ? 0.35 : 0.5))) continue;
      const t = (y - y0) / (y1 - y0);
      const d = (i % 2 ? 1 : -1) * (3 + bam(i, 3) * 5);
      const roi = k >= 6 ? (k - 5) * (4 + bam(i, 4) * 9) : 0;
      net(
        m,
        cong(
          [cx - rx(t) - roi * 0.6, y - d + roi],
          [cx, y + 5 + roi * 1.5],
          [cx + rx(t) + roi * 0.6, y + d + roi],
        ),
        (q) => 1.5 * sin(PI * (0.12 + 0.76 * q)) + 0.3,
        i % 3
          ? TO
          : [
              [0.5, 0xffc4c0, 255],
              [0, 0xd42c44, 255],
            ],
        mo,
      );
    }
  }
  // siết: giọt máu ứa quanh kén
  if (k >= 4 && k < 7)
    for (let i = 0; i < 7; i++)
      giot(
        m,
        cx - 17 + i * 5.6,
        cy + 42 + bam(i, 6) * 10 + (k - 4) * 8,
        1.7 + bam(i, 7),
        PI / 2,
        mo,
      );
  return m;
}

/** HU-64 Nộ Đào Bài Không: ba LỚP SÓNG bạc đầu nối nhau, lớp sau cao và nặng hơn lớp trước, móng bọt quặp xuống; lớp ba đổ sập thành bọt tung. */
function noDaoBaiKhong(k) {
  const m = new Man(116, 172);
  const dat = 150;
  const mo = [1, 1, 1, 1, 1, 1, 0.8, 0.36][k];
  /** Sóng: chân trái x, cao H, rộng W, `g` độ đổ (0 dựng .. 1 sập). */
  const song = (x, H, W, g, S, a) => {
    const P = (u, v) => [x + u * W, dat - v * H];
    const o = g * 0.22;
    const ds = [
      [...P(-0.35, 0), 1],
      P(-0.05, 0.34),
      P(0.2, 0.74),
      P(0.5 + o * 0.4, 1 - o * 0.4),
      P(0.82 + o * 0.5, 0.96 - o),
      P(1.02 + o * 0.4, 0.74 - o * 1.4),
      [...P(1.0 + o * 0.3, 0.56 - o * 1.6), 1],
      P(0.84 + o * 0.2, 0.76 - o),
      P(0.57, 0.82 - o * 0.6),
      P(0.35, 0.48),
      P(0.42, 0.14),
      [...P(1.0, 0), 1],
    ];
    const n = new Man(m.w, m.h);
    // vân nước chạy song song lưng sóng
    mang(
      n,
      ds,
      (u, v, e) => {
        const h = (dat - v) / H;
        const q = (u - x) / W - h * 0.34 - h * h * 0.3;
        const w = nhieu(q * 15 + 9, h * 1.6 + 2, H) * 2 - 1 + sin(q * 17) * 0.35;
        return e < 2.2 && v < dat - H * 0.4 ? 0xf8ffff : w > 0.42 ? S[0] : w > -0.22 ? S[1] : S[2];
      },
      S[3],
      255,
      1.2,
    );
    // móng bọt: răng cong quặp xuống dọc mép đổ
    for (let i = 0; i < 9; i++) {
      const t = i / 8;
      const [cx, cy] = cong(
        P(0.42, 0.99 - o * 0.3),
        P(0.86 + o, 1.12 - o),
        P(1.06 + o * 0.4, 0.58 - o * 1.5),
        undefined,
        9,
      )[i];
      const g0 = 0.2 + t * 1.5;
      const L = (7 + bam(i, H) * 6) * (H / 110 + 0.35);
      const dau = doi(cx, cy, g0, L);
      net(
        n,
        cong(
          [cx, cy],
          doi(...doi(cx, cy, g0, L * 0.7), g0 - PI / 2, L * 0.35),
          doi(...dau, g0 + PI / 2, L * 0.45),
        ),
        (q) => (L / 3.4) * (1 - q) + 0.5,
        [
          [0.3, 0xffffff, 255],
          [0, 0x7cc4e4, 255],
        ],
      );
      if (i % 2)
        n.do(new Truong(m.w, m.h).cham(...doi(cx, cy, g0 + 0.5, L * 1.5 + bam(i, 5) * 4), 1.7, 1), [
          [0, 0xffffff, 255],
        ]);
    }
    dan(m, n, () => a * mo);
  };
  const S1 = [0xb4f0ec, 0x5cc8d4, 0x3498b8, 0x1c5c84];
  const S2 = [0x8cd8f0, 0x3c9cd0, 0x2470ac, 0x103c70];
  const S3 = [0x6cb4e8, 0x2c70bc, 0x184c94, 0x0c2454];
  // lớp ba (sau cùng, vẽ trước), lớp hai, lớp một
  if (k >= 3 && k <= 5)
    song(
      [0, 0, 0, 8, 12, 14][k],
      [0, 0, 0, 92, 136, 122][k],
      [0, 0, 0, 62, 80, 86][k],
      [0, 0, 0, 0, 0.25, 1][k],
      S3,
      1,
    );
  if (k >= 1 && k <= 4)
    song(
      [0, 6, 18, 36, 56][k],
      [0, 54, 88, 84, 52][k],
      [0, 42, 54, 56, 48][k],
      [0, 0, 0.1, 0.6, 1][k],
      S2,
      k === 4 ? 0.9 : 1,
    );
  if (k <= 3)
    song([6, 34, 58, 78][k], [38, 50, 42, 22][k], [34, 40, 38, 30][k], [0, 0.2, 0.7, 1][k], S1, 1);
  // sập: cột bọt và tia nước
  if (k >= 5) {
    const u = k - 5;
    // tia nước toé hình vương miện, đầu tia có bọt
    for (let i = 0; i < 11; i++) {
      const g = -PI * (0.06 + (i / 10) * 0.88);
      const L = (26 + bam(i, 2) * 30) * [0.8, 1.35, 0.9][u];
      const goc = [78 + cos(g) * 14, dat + 2];
      const dau = [min(110, max(8, 78 + cos(g) * (14 + L * 0.8))), dat - 4 + sin(g) * L + u * 4];
      net(
        m,
        cong(goc, [goc[0] + cos(g) * L * 0.2, dat - L * 0.7], dau),
        (t) => (4.2 - u) * (1 - t) + 0.9,
        [
          [0.5, 0xf4fdff, 255],
          [0.2, 0x7cc8ec, 255],
          [0, 0x2470ac, 255],
        ],
        mo,
      );
      if (u)
        for (let j = 0; j < 2; j++)
          m.do(
            new Truong(m.w, m.h).cham(dau[0] + (j - 0.5) * 6, dau[1] - 5 - bam(i, j) * 7, 2, 1),
            [
              [0.3, 0xffffff, 255],
              [0, 0x7cc8ec, 255],
            ],
            mo,
          );
    }
    // bọt trải thấp trên mặt nước
    const T = new Truong(m.w, m.h);
    for (let i = 0; i < 15; i++)
      T.cham(48 + i * 4.3, dat + 1 - bam(i, 3) * 5, 5.4 - u + bam(i, 1) * 2.4, 1);
    m.do(
      T,
      [
        [0.45, 0xffffff, 255],
        [0.22, 0xb4e4f4, 255],
        [0, 0x4ca0d0, 255],
      ],
      mo,
    );
  }
  // bụi nước hất lên trước đỉnh sóng
  if (k >= 2 && k <= 5)
    for (let i = 0; i < 5 + k * 2; i++) {
      const x = 30 + ((i * 37) % 80);
      m.sao(
        x,
        dat - [0, 0, 104, 112, 146, 134][k] - 3 + bam(i, k) * 26 - (x - 30) * 0.05,
        i % 3 ? 0 : 1,
        0xb4e4f4,
        0xffffff,
        245,
      );
    }
  // mặt nước loang dưới chân
  const R = [22, 40, 48, 52, 52, 52, 50, 46][k];
  for (const [i, y] of [3, 8, 13].entries())
    for (let j = 0; j < 4; j++) {
      const x = 58 - R + (j + 0.2 + 0.35 * (i % 2)) * (R / 2) + (k % 2) * 4;
      net(
        m,
        cong([x, dat + y], [x + R * 0.17, dat + y - 2.6], [x + R * 0.34, dat + y]),
        (t) => 1.5 * sin(PI * (0.1 + 0.8 * t)),
        [
          [0.4, 0xe4faff, 245],
          [0, 0x3c94c8, 235],
        ],
        mo,
      );
    }
  return m;
}

/** HU-91 Huyết Lao Khốn Thiên: màn máu đổ từ trên thành LỒNG thịt mềm trùm ba kẻ; kẻ trong đẩy vách phồng ra thì lồng càng thắt; rồi nhũn chảy thành vũng. */
function huyetLaoKhonThien(k, coNguoi = true) {
  const m = new Man(164, 156);
  const [cx, dat] = [82, 108];
  const mo = [1, 1, 1, 1, 1, 1, 0.9, 0.4][k];
  const MAU = [
    [0.62, 0xff8c8c, 255],
    [0.35, 0xd02440, 255],
    [0.12, 0x84102c, 255],
    [0, 0x3c0418, 255],
  ];
  const R = [0.5, 0.95, 1, 0.94, 0.8, 0.68, 0.74, 0.9][k];
  const rx = 68 * R;
  const ry = 27 * R;
  // vũng máu nền, mép sánh
  m.to((x, y) => {
    const g = Math.atan2((y - dat) / ry, (x - cx) / rx);
    const d =
      hypot((x - cx) / rx, (y - dat) / ry) +
      (nhieu(3 + cos(g) * 2.4, 3 + sin(g) * 2.4, 1) - 0.5) * 0.16;
    if (d > 1.04) return null;
    return [
      d > 0.95
        ? 0x3c0418
        : d > 0.86
          ? 0xb01c38
          : nhieu(x / 9, y / 4, 4) > 0.62
            ? 0x9c1830
            : 0x640c24,
      (d > 0.86 ? 245 : 105) * mo,
    ];
  });
  if (k === 7) {
    for (let i = 0; i < 6; i++)
      net(
        m,
        cung(cx - 38 + i * 15, dat - 6 + (i % 3) * 8, 5, 2.4, 0, PI * 2, 20),
        () => 0.9,
        [[0, 0xe04458, 235]],
        mo,
      );
    return m;
  }
  const dinh = [cx, [6, 14, 18, 24, 30, 34, 62][k]];
  // ba kẻ bị nhốt
  const nguoi = (x, y, c, t, tay) => {
    const n = new Man(m.w, m.h);
    mang(
      n,
      [
        [x - 5, y - 24],
        [x + 5, y - 24],
        [x + 8, y],
        [x, y + 2],
        [x - 8, y],
      ],
      (u) => (u < x ? c : t),
      0x140814,
    );
    mang(
      n,
      [
        [x, y - 37],
        [x + 6, y - 32],
        [x, y - 24],
        [x - 6, y - 32],
      ],
      0xf0c49c,
      0x3c1c14,
    );
    mang(
      n,
      [
        [x - 6, y - 31],
        [x, y - 40],
        [x + 6, y - 31],
        [x, y - 34],
      ],
      0x241824,
      0x0c0610,
    );
    for (const d of tay)
      net(
        n,
        [
          [x + Math.sign(d) * 4, y - 21],
          [x + d, y - 25],
        ],
        () => 2,
        [
          [0.4, c, 255],
          [0, 0x140814, 255],
        ],
      );
    dan(m, n);
  };
  const cum = k >= 4 ? 0.72 : 1;
  /** Gân lồng thứ i: từ đỉnh phình ra vai rồi cắm xuống vành; `phong` = chỗ bị đẩy phồng. */
  const N = 12;
  const gan = (i) => {
    const g = (i / N) * PI * 2 + 0.26;
    const c = [cx + cos(g) * rx, dat + sin(g) * ry];
    const phong = k >= 3 && k <= 5 && (i === 0 || i === 6) ? 11 : 0;
    const lung = k === 4 ? 0.72 : k === 5 ? 0.6 : 0.92; // eo thắt giữa chừng
    return cong(
      dinh,
      [cx + cos(g) * rx * 1.02, dinh[1] + 2 + sin(g) * 7],
      [cx + cos(g) * (rx * lung + phong * 2), dat - 34 + sin(g) * ry * lung],
      c,
      44,
    );
  };
  const ro = [0, 0.62, 1, 1, 1, 1, 1][k];
  const ve = (truoc) => {
    for (let i = 0; i < N; i++) {
      const g = (i / N) * PI * 2 + 0.26;
      if (sin(g) >= 0 !== truoc) continue;
      const ds = khuc(gan(i), 0, ro);
      if (k === 6) {
        // nhũn: gân đứt khúc, trễ xuống
        const d = khuc(gan(i), 0.3 + bam(i, 1) * 0.3, 1);
        net(
          m,
          d,
          (t) => 1.4 + t * 3,
          truoc
            ? MAU
            : [
                [0.4, 0x84102c, 255],
                [0, 0x3c0418, 255],
              ],
          mo,
        );
        continue;
      }
      net(
        m,
        ds,
        (t) => (truoc ? 2.9 : 2) + sin(t * 17 + i * 2 + k) * 0.7 + (k === 1 && t > 0.92 ? 1.6 : 0),
        truoc
          ? MAU
          : [
              [0.4, 0x84102c, 255],
              [0, 0x3c0418, 255],
            ],
        mo,
      );
      // màng máu võng giữa hai gân
      if (k >= 2 && truoc && i < N / 2 - 1) {
        const b = gan(i + 1);
        for (const q of [0.34, 0.55, 0.76]) {
          const [p, e] = [ds[floor(q * 44)], b[floor(q * 44)]];
          net(
            m,
            cong(p, [(p[0] + e[0]) / 2, (p[1] + e[1]) / 2 + 7], e),
            (t) => 1.5 - sin(PI * t) * 0.8,
            MAU,
            mo,
          );
        }
      }
    }
  };
  if (k === 0) {
    // máu tụ trên cao, nhỏ xuống
    for (let i = 0; i < 9; i++)
      net(
        m,
        [
          [cx - 26 + i * 6.5, 8 + bam(i, 1) * 5],
          [cx - 26 + i * 6.5, 22 + bam(i, 2) * 34],
        ],
        (t) => 1.4 + t * 2.2,
        MAU,
      );
    net(m, cung(cx, 11, 33, 6, 0, PI * 2), () => 4, MAU);
    return m;
  }
  ve(false);
  // bản cho game không vẽ nạn nhân: quái thật đứng trong lồng
  if (coNguoi) {
    nguoi(cx - 24 * cum, dat - 1, 0x6c9cc8, 0x44709c, k >= 3 ? [-13, -9] : [-7, 7]);
    nguoi(cx + 25 * cum, dat, 0x9cb464, 0x6c8440, k >= 3 ? [13, 9] : [-7, 7]);
    nguoi(cx, dat + 11 * cum, 0xe0c07c, 0xac8c4c, k >= 3 ? [-9, 9] : [-7, 7]);
  }
  ve(true);
  // búi máu ở đỉnh
  if (k < 6)
    m.do(
      new Truong(m.w, m.h)
        .cham(...dinh, 8, 1)
        .cham(dinh[0] - 6, dinh[1] + 2, 5, 0.9)
        .cham(dinh[0] + 6, dinh[1] + 2, 5, 0.9),
      [
        [0.7, 0xff8c8c, 255],
        [0.35, 0xd02440, 255],
        [0.15, 0x84102c, 255],
        [0, 0x3c0418, 255],
      ],
    );
  // máu nhỏ giọt quanh vành
  if (k >= 2)
    for (let i = 0; i < 8; i++)
      giot(
        m,
        cx - rx + 6 + i * ((rx * 2 - 12) / 7),
        dat + ry * sin(PI * ((i + 0.5) / 8)) + 5 + ((k * 4 + i * 3) % 9),
        1.8,
        PI / 2,
        mo,
      );
  return m;
}

export const HU_THUY_2 = {
  "HU-60": {
    w: 116,
    h: 140,
    so_khung: 8,
    neo: [58, 122],
    ve: thaiHoaBoNguyen,
    chu_thich:
      "Thái Hoa Bổ Nguyên (Thủy, self): VẼ RIÊNG: đoá hoa lớn nghiêng mình, giọt sương lăn khỏi cánh rơi xuống vết thương trên cẳng tay; vết khép, hoa tan thành cánh bay",
  },
  "HU-61": {
    w: 244,
    h: 84,
    so_khung: 8,
    neo: [6, 42],
    ve: coNhapHuyetMach,
    chu_thich:
      "Cổ Nhập Huyết Mạch (Thủy, line): VẼ RIÊNG: cổ trùng nhiều đốt bò theo vệt máu, chui vào vết thương cuối tầm; mạch máu nổi lên hoá tím, rỉ máu tím",
  },
  "HU-62": {
    w: 116,
    h: 140,
    so_khung: 8,
    neo: [6, 70],
    ve: toaLongCamNa,
    u: TOA_LONG_MOI,
    chu_thich:
      "Tỏa Long Cầm Nã (Thủy, cone): VẼ RIÊNG: dải nước mềm quấn giao long đang vẫy, hoá thành mắt xích nước siết lại rồi giật nó về phía người ra đòn",
  },
  "HU-63": {
    w: 112,
    h: 164,
    so_khung: 8,
    neo: [6, 82],
    ve: huyetTiPhuocThan,
    u: {
      ten: "bản cho game: bỏ người mẫu",
      ve: (k) => huyetTiPhuocThan(k, false),
      chu_thich:
        "Như bản T nhưng KHÔNG vẽ sẵn người bị trói (trong game quái thật đứng ở đó): tơ máu căng khắp quạt rồi cuốn thành kén, kén siết, tơ đứt",
    },
    chu_thich:
      "Huyết Ti Phược Thân (Thủy, cone): VẼ RIÊNG: giọt máu kéo tơ căng khắp quạt đòn, cuốn kẻ địch thành kén đỏ chỉ thò một bàn tay; kén siết rồi tơ đứt",
  },
  "HU-64": {
    w: 116,
    h: 172,
    so_khung: 8,
    neo: [6, 86],
    dung: true,
    ve: noDaoBaiKhong,
    chu_thich:
      "Nộ Đào Bài Không (Thủy, cone): VẼ RIÊNG: ba lớp sóng bạc đầu nối nhau, lớp sau cao và nặng hơn lớp trước; lớp ba đổ sập thành bọt tung",
  },
  "HU-91": {
    w: 164,
    h: 156,
    so_khung: 8,
    neo: [82, 108],
    pha: { lap: [0, 0] },
    ve: huyetLaoKhonThien,
    u: {
      ten: "bản cho game: bỏ người mẫu",
      ve: (k) => huyetLaoKhonThien(k, false),
      chu_thich:
        "Như bản T nhưng KHÔNG vẽ sẵn ba người trong lồng (trong game quái thật đứng ở đó): lồng máu chụp xuống, thắt lại, rồi nhũn thành vũng",
    },
    chu_thich:
      "Huyết Lao Khốn Thiên (Thủy, trap): VẼ RIÊNG: màn máu đổ xuống thành lồng thịt mềm trùm ba kẻ, càng đẩy vách phồng lồng càng thắt, rồi nhũn thành vũng",
  },
};
