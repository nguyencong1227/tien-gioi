// HIỆU ỨNG RIÊNG TỪNG CHIÊU, HỆ BĂNG + PHONG, ĐỢT HAI (QUYET_DINH_M3 mục 96.2, #2380). Quy ước như `hu-kim.mjs`: mỗi chiêu một hàm vẽ,
// một bố cục, một nhịp, một bảng màu, lấy ý từ tên và mô tả chiêu trong `shared/`; cỡ khung theo TẦM THẬT, `neo` = chỗ người dùng, hướng
// PHẢI; bẫy: `neo` = tâm bẫy; đạn bay: `neo` = mũi đạn, `pha` = khoảng khung bay (lặp) và trúng.
import { HAN_GIAO_MOI } from "./hu-rong-ran.mjs";
import {
  bam,
  cong,
  cung,
  dan,
  doi,
  gay,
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

/** Gai băng: gốc (x, y), hướng `g`, dài `L`, nửa rộng `r`; hai mặt sáng / tối, sống giữa trắng. */
function gaiBang(m, x, y, g, L, r, a = 255) {
  const n = g + PI / 2;
  const p = (u, v) => [...doi(...doi(x, y, g, u), n, v), 1];
  mang(m, [p(0, 0), p(L * 0.3, -r), p(L, 0), p(L * 0.3, 0)], 0xe4fbff, 0x3c84b8, a, 0.7);
  mang(m, [p(0, 0), p(L * 0.3, 0), p(L, 0), p(L * 0.3, r)], 0x74c4ec, 0x3c84b8, a, 0.7);
  net(m, [p(1, 0), p(L * 0.94, 0)], () => 0.7, [[0, 0xffffff, a]]);
}

/** HU-65 Hàn Giao Tiễn: mũi tên băng bay, GIAO LONG băng uốn quanh thân tên kéo dài phía sau; trúng thì giao há miệng ngoạm, gai băng bật tua tủa. */
function hanGiaoTien(k) {
  const m = new Man(176, 108);
  const [nx, y0] = [128, 54];
  const GIAO = [
    [0.8, 0xf0fdff, 255],
    [0.45, 0x94dcf4, 255],
    [0.18, 0x3c94cc, 255],
    [0, 0x14406c, 255],
  ];
  /** Đầu giao nhìn nghiêng sang phải, `h` độ há; (x, y) = gáy. */
  const dau = (x, y, S, h, a) => {
    const n = new Man(m.w, m.h);
    const P = (ds) => ds.map(([u, v, s]) => [x + u * S, y + v * S, s]);
    for (let i = 0; i < 4; i++)
      net(
        n,
        cong(
          ...P([
            [-2, -5 + i * 3.4],
            [-11, -9 + i * 5],
            [-17, -8 + i * 6],
          ]),
        ),
        (t) => 2.4 * S * (1 - t) + 0.3,
        [
          [0.5, 0xe4fbff, 255],
          [0, 0x2c74ac, 255],
        ],
      );
    net(
      n,
      cong(
        ...P([
          [1, -7],
          [-6, -15],
          [-14, -17],
        ]),
      ),
      (t) => 2.2 * S * (1 - t) + 0.5,
      [
        [0.4, 0xffffff, 255],
        [0, 0x3c84b8, 255],
      ],
    );
    mang(
      n,
      P([
        [-5, 2],
        [4, 4 + h * 0.6],
        [16, 4 + h * 1.4],
        [17, 7 + h * 1.4],
        [5, 9 + h * 0.9],
        [-5, 8],
      ]),
      0x74c4ec,
      0x14406c,
    );
    mang(
      n,
      P([
        [-7, -5],
        [2, -9],
        [9, -5],
        [18, -4],
        [21, 0],
        [18, 3],
        [6, 2],
        [-5, 5],
      ]),
      (u, v) => (v < y - 3 * S ? 0xe4fbff : 0x94dcf4),
      0x14406c,
    );
    if (h > 2)
      for (const [u, v, d] of [
        [17, 2.5, 1],
        [11, 2, 1],
        [15, 4 + h * 1.4, -1],
        [9, 4 + h, -1],
      ])
        net(
          n,
          P([
            [u, v],
            [u, v + 4.6 * d],
          ]),
          (t) => 1.6 * (1 - t) + 0.3,
          [[0, 0xffffff, 255]],
        );
    n.sao(x + 5 * S, y - 3.5 * S, 1, 0x1c3cc8, 0x0c1c5c);
    dan(m, n, () => a);
  };
  const than = (ds, r, a) => {
    net(m, ds, (t) => r * (0.25 + 0.75 * t), GIAO, a);
    // vây lưng băng
    for (let i = 3; i < ds.length - 2; i += 4) {
      const t = i / ds.length;
      const [x, y] = ds[i];
      net(
        m,
        [
          [x, y - r * (0.25 + 0.75 * t) + 0.6],
          [x - 3, y - r * (0.25 + 0.75 * t) - 3.4],
        ],
        (q) => 1.3 * (1 - q) + 0.2,
        [[0, 0xe4fbff, 245]],
        a,
      );
    }
  };
  if (k < 4) {
    const pha = (k / 4) * PI * 2;
    const duong = Array.from({ length: 70 }, (_, i) => {
      const t = i / 69;
      return [8 + t * 88, y0 + sin(t * 9.4 - pha) * 15 * (1 - t * 0.72), cos(t * 9.4 - pha)];
    });
    // nửa thân sau tên vẽ trước, rồi tên, rồi nửa thân trước
    const nua = (truoc) => {
      let d = [];
      for (const p of [...duong, null]) {
        if (p && p[2] >= 0 === truoc) d.push(p);
        else {
          if (d.length > 3) than(d, 6 * (0.45 + (0.55 * d.at(-1)[0]) / 96), 1);
          d = [];
        }
      }
    };
    nua(false);
    net(
      m,
      [
        [30, y0],
        [nx - 10, y0],
      ],
      () => 1.6,
      [
        [0.4, 0xffffff, 255],
        [0, 0x5cb4e4, 255],
      ],
    );
    for (const d of [-1, 1])
      for (let i = 0; i < 3; i++)
        net(
          m,
          [
            [34 + i * 5, y0],
            [25 + i * 5, y0 + d * 7],
          ],
          (t) => 1.7 - t,
          [[0, 0xe4fbff, 250]],
        );
    nua(true);
    dau(100, y0 + sin(9.4 - pha) * 4, 0.95, 0, 1);
    gaiBang(m, nx - 20, y0, 0, 23, 5.4);
    for (let i = 0; i < 7; i++) {
      const u = (((bam(i, 1) - k / 4) % 1) + 1) % 1;
      m.sao(6 + u * 104, y0 - 24 + bam(i, 2) * 48, 1, 0xa4e4fc, 0xffffff, 210);
    }
    return m;
  }
  const t = k - 4;
  // gai băng bật ra từ chỗ trúng, quanh nửa trước và trên dưới
  const G = [0.5, 1, 1, 0.9, 0.75][t];
  const a = [1, 1, 1, 0.8, 0.42][t];
  for (const i of [0, 8, 1, 7, 2, 6, 3, 5, 4]) {
    const g = -1.85 + i * 0.4625;
    const L = (26 + bam(i, 3) * 15) * G;
    const roi = t > 2 ? (t - 2) * (4 + bam(i, 5) * 5) : 0;
    if (t === 4 && i % 2) continue;
    gaiBang(
      m,
      ...doi(nx, y0 + roi, g, 3 + (t > 2 ? (t - 2) * 6 : 0)),
      g,
      L * (t > 2 ? 0.7 : 1),
      5.4 * (t > 2 ? 0.8 : 1),
      255 * a,
    );
  }
  // thân giao dồn tới rồi ngoạm
  if (t < 3) {
    const co = [1, 0.72, 0.4][t];
    const d = Array.from({ length: 50 }, (_, i) => {
      const q = i / 49;
      return [nx - 20 - (1 - q) * 88 * co, y0 + sin(q * 8 + t * 1.5) * 13 * (1 - q * 0.8)];
    });
    than(d, 6.4, [1, 1, 0.6][t]);
    dau(nx - 18, y0 - 1, 1.35, [9, 3, 0][t], [1, 1, 0.65][t]);
  }
  // sương toả
  if (t >= 1)
    for (let i = 0; i < 9; i++) {
      const [x, y] = doi(nx, y0, i * 0.7, 26 + t * 5 + bam(i, 9) * 8);
      if (x < 172 && y > 4 && y < 104)
        for (let q = 0; q < 3; q++)
          net(
            m,
            [doi(x, y, q * 1.047, -2.6), doi(x, y, q * 1.047, 2.6)],
            () => 0.7,
            [[0, 0xf0fdff, 230]],
            a,
          );
    }
  return m;
}

/** HU-66 Hàn Sương Phong Mạch: bốn CỌC BĂNG kéo xích mảnh quấn người, sương trắng BÒ dần từ chân lên; hai nhịp thở sau băng vỡ. */
function hanSuongPhongMach(k, coNguoi = true) {
  const m = new Man(140, 136);
  const [cx, dat] = [70, 102];
  const mo = [1, 1, 1, 1, 1, 1, 0.8, 0.36][k];
  const vo = k >= 6;
  // vòng sương trên đất: tinh thể lông chim toả ra
  const R = [0.35, 0.8, 1, 1, 1, 1, 1, 1][k];
  for (let i = 0; i < 16; i++) {
    const g = i * 0.3927;
    const p = (r) => [cx + cos(g) * r * R, dat + sin(g) * r * 0.5 * R];
    net(m, [p(12), p(i % 2 ? 46 : 60)], (t) => 1.2 - t * 0.6, [[0, 0xd4f4ff, 215]], mo);
    for (const r of i % 2 ? [28, 38] : [30, 42, 52])
      for (const d of [-0.16, 0.16])
        net(
          m,
          [p(r), [cx + cos(g + d) * (r + 7) * R, dat + sin(g + d) * (r + 7) * 0.5 * R]],
          () => 0.7,
          [[0, 0x94d4f4, 215]],
          mo,
        );
  }
  if (k === 0) {
    // bẫy nằm chờ: một vòng xích mảnh trên đất
    net(m, cung(cx, dat, 24, 12, 0, PI * 2), () => 1.3, [[0, 0xffffff, 245]]);
    return m;
  }
  // người bị trói: áo đỏ sẫm, tay ép sát; run nhẹ
  const run = k >= 3 && k <= 5 ? (k % 2 ? 0.8 : -0.8) : 0;
  const x0 = cx + run;
  const suong = [0, 0, 0.2, 0.45, 0.72, 0.95, 0.6, 0.3][k];
  const n = new Man(m.w, m.h);
  const bang = (goc, toi) => (x, y, e) => {
    const h = (dat + 4 - y) / 66;
    if (h < suong + (nhieu(x / 3, 4, 2) - 0.5) * 0.16)
      return vo && nhieu(x / 4, y / 4, 9) > 0.5
        ? goc
        : e < 2
          ? 0x74c4ec
          : nhieu(x / 3, y / 4, 5) > 0.5
            ? 0xffffff
            : 0xc8ecfc;
    return e < 2 ? toi : goc;
  };
  mang(
    n,
    [
      [x0 - 8, dat - 40],
      [x0 + 8, dat - 40],
      [x0 + 13, dat - 33],
      [x0 + 12, dat - 14],
      [x0 + 15, dat + 3],
      [x0, dat + 6],
      [x0 - 15, dat + 3],
      [x0 - 12, dat - 14],
      [x0 - 13, dat - 33],
    ],
    bang(0xa83c44, 0x742430),
    0x2c1420,
  );
  for (const d of [-1, 1])
    net(
      n,
      [
        [x0 + d * 8, dat - 32],
        [x0 + d * 8.6, dat - 12],
      ],
      () => 0.8,
      [[0, suong > 0.6 ? 0x5ca4cc : 0x5c1c28, 235]],
    );
  mang(
    n,
    [
      [x0, dat - 60],
      [x0 + 8, dat - 56],
      [x0 + 8, dat - 46],
      [x0, dat - 39],
      [x0 - 8, dat - 46],
      [x0 - 8, dat - 56],
    ],
    bang(0xf0c8a4, 0xc89474),
    0x2c1420,
  );
  mang(
    n,
    [
      [x0 - 9, dat - 49],
      [x0 - 9, dat - 58],
      [x0, dat - 63],
      [x0 + 9, dat - 58],
      [x0 + 9, dat - 49],
      [x0 + 4, dat - 55],
      [x0 - 4, dat - 55],
    ],
    bang(0x2c2430, 0x1c1420),
    0x140c18,
  );
  n.do(new Truong(m.w, m.h).cham(x0, dat - 64, 4.4, 1), [[0, 0x2c2430, 255]]);
  for (const d of [-3, 3])
    net(
      n,
      [
        [x0 + d - 1.4, dat - 48.5],
        [x0 + d + 1.4, dat - 48.5 + (k > 2 ? 0 : 0.1)],
      ],
      () => 0.8,
      [[0, 0x1c1018, 255]],
    );
  if (coNguoi) dan(m, n, () => mo);
  else
    // bản cho game: không vẽ nạn nhân (quái thật đứng đó); vành gai băng mọc cao dần ôm quanh chân
    for (let i = 0; i < 12; i++) {
      const g = -PI + (i + 0.5) * (PI / 6);
      const cao = (8 + suong * 20 + bam(i, 7) * 6) * (vo ? 0.6 : 1);
      gaiBang(m, cx + cos(g) * 27, dat + 3 + sin(g) * 10, -PI / 2 + cos(g) * 0.3, cao, 4, 255 * mo); // prettier-ignore
    }
  // xích: hạt mắt xích xen kẽ dẹt / tròn
  const xich = (ds, a) => {
    let d = 0;
    let i = 0;
    for (let j = 1; j < ds.length; j++) {
      d += hypot(ds[j][0] - ds[j - 1][0], ds[j][1] - ds[j - 1][1]);
      if (d < 4.2) continue;
      d = 0;
      const [x, y] = ds[j];
      const g = Math.atan2(ds[j][1] - ds[j - 1][1], ds[j][0] - ds[j - 1][0]);
      if (i++ % 2)
        net(m, [doi(x, y, g, -2.4), doi(x, y, g, 2.4)], () => 1.1, [[0, 0xffffff, 255]], a);
      else
        net(
          m,
          Array.from({ length: 13 }, (_, q) =>
            doi(...doi(x, y, g, cos(q * 0.5236) * 3), g + PI / 2, sin(q * 0.5236) * 2),
          ),
          () => 0.8,
          [[0, 0x5cb4e4, 255]],
          a,
        );
    }
  };
  const V = [
    [-56, -10],
    [56, -10],
    [-50, 17],
    [50, 17],
  ].map(([u, v]) => [cx + u, dat + v]);
  const keo = [0, 0.55, 1, 1, 1, 1, 0, 0][k];
  if (keo)
    V.forEach((c, i) => {
      const den = [x0 + (i % 2 ? 11 : -11), dat - [30, 30, 12, 12][i]];
      const goc = [c[0], c[1] - 15];
      xich(
        khuc(
          cong(
            goc,
            [(goc[0] + den[0]) / 2, (goc[1] + den[1]) / 2 + (k === 1 ? -20 : 5)],
            den,
            undefined,
            90,
          ),
          0,
          keo,
        ),
        1,
      );
    });
  // xích quấn: ba vòng quanh thân
  if (k >= 2 && k <= 5)
    for (const [i, y] of [-33, -22, -11].entries())
      if (k > 2 || i < 2) xich(cung(x0, dat + y, 14.5, 4.6, PI, 0, 90), 1);
  // cọc băng
  for (const [x, y] of V) {
    const L = k === 1 ? 14 : 22;
    if (k < 7) gaiBang(m, x, y + 4, -PI / 2 + (x < cx ? -0.16 : 0.16), L, 5, 255 * mo);
  }
  // hai nhịp thở: hơi trắng phả ra trước mặt
  if (coNguoi && (k === 3 || k === 5))
    for (let i = 0; i < 3; i++)
      m.do(new Truong(m.w, m.h).cham(x0 + 11 + i * 6, dat - 46 - i * 2.6, 3.4 + i * 1.3, 1), [
        [0.4, 0xffffff, 215],
        [0, 0xc8e4f4, 160],
      ]);
  // vỡ: mắt xích và mảnh băng văng
  if (vo)
    for (let i = 0; i < 22; i++) {
      const g = i * 2.39996;
      const r = 16 + (k - 6) * 13 + bam(i, 1) * 24;
      const [x, y] = [cx + cos(g) * r, min(130, dat - 28 + sin(g) * r * 0.85 + (k - 6) * 13)];
      if (i % 3) gaiBang(m, x, y, g + i, 7 + bam(i, 2) * 5, 2.2, 255 * mo);
      else net(m, cung(x, y, 3, 2, 0, PI * 1.6, 12), () => 0.9, [[0, 0xffffff, 255]], mo);
    }
  return m;
}

/** HU-67 Băng Phách Xuyên Tâm: BẢY kim băng bay xếp cánh nhạn; trúng thì hiện QUẢ TIM đỏ, kim găm vào, băng lan kín tim, tim run rồi nứt vỡ. */
function bangPhachXuyenTam(k) {
  const m = new Man(152, 108);
  const [nx, y0] = [104, 54];
  const kim = (x, y, g, L, a = 1) => {
    net(
      m,
      [doi(x, y, g, -L), [x, y]],
      (t) => (t < 0.12 ? 1.9 : 1.5 * (1 - t) ** 0.5 + 0.35),
      [
        [0.45, 0xffffff, 255],
        [0, 0x3c94e4, 255],
      ],
      a,
    );
    m.do(
      new Truong(m.w, m.h).cham(...doi(x, y, g, -L), 2.6, 1),
      [
        [0.4, 0xffffff, 255],
        [0, 0x2c5cc8, 255],
      ],
      a,
    );
  };
  if (k < 4) {
    for (const i of [-3, 3, -2, 2, -1, 1, 0]) {
      const x = nx - abs(i) * 13;
      const y = y0 + i * 9 + sin((k / 4) * PI * 2 + i * 1.3) * 1.6;
      // vệt lạnh: sợi mảnh đứt khúc trôi về sau
      for (let j = 0; j < 3; j++) {
        const u = (((j / 3 + k / 4 / 3 + abs(i) * 0.13) % 1) + 1) % 1;
        const a = x - 28 - u * 40;
        if (a > 8)
          net(
            m,
            [
              [a, y],
              [a - 9, y],
            ],
            (t) => 1.1 * (1 - t) + 0.3,
            [[0, 0xa4d8fc, 225]],
            1 - u * 0.6,
          );
      }
      kim(x, y, 0, 26);
      m.sao(x + 1, y, 2, 0xa4e4fc, 0xffffff, 235);
    }
    return m;
  }
  const t = k - 4;
  const [tx, ty] = [nx + 3, y0 + 2];
  const S = [0.94, 1, 0.94, 1.02, 1][t];
  const run = [0, 0, 1.4, -1.4, 0][t];
  const lan = [0, 0.3, 0.9, 3.2, 3.2][t];
  const TIM = [
    [0, -15],
    [8, -25],
    [21, -25],
    [28, -13],
    [24, 4],
    [12, 18],
    [0, 31, 1],
    [-12, 18],
    [-24, 4],
    [-28, -13],
    [-21, -25],
    [-8, -25],
  ].map(([x, y, g]) => [tx + run + x * S, ty + y * S, g]);
  const n = new Man(m.w, m.h);
  // bảy điểm kim găm: băng lan ra từ đó
  const D = [
    [-15, -17],
    [-21, -8],
    [-9, -2],
    [-20, 3],
    [-4, 8],
    [-13, 13],
    [-4, 20],
  ];
  mang(
    n,
    TIM,
    (x, y, e) => {
      const d = min(...D.map(([u, v]) => hypot(x - tx - u, y - ty - v))) / 15;
      const nh = nhieu(x / 4, y / 4, 3) * 0.35;
      if (d < lan - nh)
        return e < 3 ? 0x5cb4e4 : nhieu(x / 5, y / 3, 6) > 0.52 ? 0xffffff : 0xb4e4fc;
      if (d < lan - nh + 0.12) return 0x7c7cd0;
      return e < 3.4
        ? 0x8c1430
        : hypot(x - tx + 13, y - ty + 14) < 7
          ? 0xff9c9c
          : x > tx + 13
            ? 0xb01c38
            : 0xdc3448;
    },
    t >= 2 ? 0x2c5c94 : 0x4c0c20,
    255,
    1.4,
  );
  if (t < 3) {
    dan(m, n, () => 1);
    // mạch: cung động mạch chủ vòng sang phải, tĩnh mạch nhỏ bên trái
    const M =
      t >= 2
        ? [
            [0.4, 0xc8ecfc, 255],
            [0, 0x2c5c94, 255],
          ]
        : [
            [0.4, 0xdc3448, 255],
            [0, 0x4c0c20, 255],
          ];
    const T =
      t >= 2
        ? [
            [0.4, 0xa4c8f0, 255],
            [0, 0x2c5c94, 255],
          ]
        : [
            [0.4, 0x5c6cc4, 255],
            [0, 0x1c1c54, 255],
          ];
    const P = (x, y) => [tx + run + x * S, ty + y * S];
    net(m, [P(-8, -20), P(-9, -33)], () => 2.8, T);
    net(m, cong(P(0, -18), P(-1, -46), P(22, -44), P(21, -27)), (q) => 4.6 - q * 0.8, M);
    for (const [x, y] of [
      [6, -39],
      [13, -40],
    ])
      net(m, [P(x, y), P(x + 1, y - 8)], () => 1.7, M);
  } else {
    // nứt đôi theo vết gãy, hai nửa tách và rơi
    const nut = (y) =>
      tx + (floor(y / 7) % 2 ? 4 : -4) + (((y % 7) + 7) % 7) * (floor(y / 7) % 2 ? -1.1 : 1.1);
    const tach = t === 3 ? 12 : 15;
    for (const d of [-1, 1]) {
      const nua = new Man(m.w, m.h);
      nua.to((x, y) => {
        const [u, v] = [x - d * tach, y - (t - 3) * 9];
        if (u < 0 || v < 0 || u >= m.w || v >= m.h || (u - nut(v)) * d < 0) return null;
        const i = (floor(v) * m.w + floor(u)) * 4;
        return n.data[i + 3]
          ? [(n.data[i] << 16) | (n.data[i + 1] << 8) | n.data[i + 2], 255]
          : null;
      });
      dan(m, nua, (x, y) => (t === 3 ? 1 : nhieu(x / 5, y / 5, 4) > 0.46 ? 0.7 : 0));
    }
    for (let i = 0; i < 14; i++) {
      const [x, y] = doi(tx, ty + (t - 3) * 8, i * 2.39996, 13 + (t - 2) * 12 + bam(i, 1) * 10);
      if (y < 102 && y > 5 && x < 146)
        gaiBang(m, x, y, i * 1.7, 6 + bam(i, 2) * 5, 2.2, t === 3 ? 255 : 170);
    }
  }
  // kim: găm dần, đuôi kim còn ló ra
  if (t < 3)
    D.forEach(([u, v], i) => {
      const g = -v * 0.017;
      const chua = t === 0 && i % 2 ? 9 : 0;
      kim(...doi(tx + run + u, ty + v, g, -chua), g, [48, 50, 38][t], 1);
    });
  if (t === 1 || t === 2)
    for (const d of [-1, 1])
      for (let i = 0; i < 2; i++)
        net(
          m,
          cung(
            tx,
            ty,
            33 + i * 5,
            32 + i * 6,
            d > 0 ? -0.5 : PI + 0.75,
            d > 0 ? 0.5 : PI + 1.25,
            16,
          ),
          () => 1,
          [[0, 0xa4e4fc, 235]],
          1 - i * 0.3,
        );
  return m;
}

/** HU-86 Quỷ Ảnh Mê Tung: hồn ma đội NÓN, áo dài rách gấu, chân không chạm đất; lướt hình chữ S, lúc mờ lúc tỏ, để lại viền ảnh; rồi tan. */
function quyAnhMeTung(k) {
  const m = new Man(152, 140);
  const dat = 122;
  const D = [
    [76, 0],
    [104, -3],
    [118, -8],
    [92, -13],
    [58, -9],
    [34, -4],
    [54, -10],
    [78, -16],
  ];
  const TO = [0.5, 1, 0.42, 1, 0.42, 1, 0.55, 0.3][k];
  /** Bóng ma đứng tại x, nhấc khỏi đất `cao`, ngả theo `ng`; `ro` độ tỏ; `rong` = chỉ viền. */
  const ma = (x, cao, ng, ro, chiVien, pha) => {
    const n = new Man(m.w, m.h);
    const y = dat - 12 + cao;
    const X = (u, v) => [x + u - ng * (v / 62) * 9, y - v];
    const gau = [16, 9, 3, -3, -9, -16].map((u, i) =>
      X(u - ng * 5, i % 2 ? -5 - sin(pha + i) * 3 : 5 + bam(i, 3) * 3),
    );
    const AO = (u, v, e) => {
      if (chiVien) return null;
      const h = (y - v) / 62;
      if (e < 2.2) return 0x5c8478;
      const nep = sin((u - x) * 0.62 + h * 3 + pha);
      return h < 0.22 ? 0x3c5c58 : nep > 0.55 ? 0xb4d8c4 : nep < -0.6 ? 0x4c7468 : 0x7ca898;
    };
    mang(
      n,
      [X(-7, 44), X(7, 44), X(12, 32), X(13, 14), ...gau, X(-13, 14), X(-12, 32)],
      AO,
      chiVien ? 0xb4f0d4 : 0x142c2c,
      255,
      chiVien ? 1.5 : 1.1,
    );
    // tay áo dài buông, bay về phía sau
    for (const d of [-1, 1])
      mang(
        n,
        [
          X(d * 7, 41),
          X(d * 15, 34),
          X(d * 19 - ng * 9, 20 + sin(pha + d) * 3),
          X(d * 16 - ng * 13, 11),
          X(d * 11 - ng * 5, 21),
          X(d * 6, 30),
        ],
        AO,
        chiVien ? 0xb4f0d4 : 0x142c2c,
        255,
        chiVien ? 1.5 : 1.1,
      );
    // mặt chìm trong bóng nón: hai đốm mắt
    mang(
      n,
      [X(-7, 54), X(7, 54), X(6, 45), X(0, 41), X(-6, 45)],
      chiVien ? () => null : 0x101c20,
      chiVien ? 0xb4f0d4 : 0x0c1418,
      255,
      1.1,
    );
    if (!chiVien) for (const d of [-3, 3]) n.sao(...X(d + ng, 49), 1, 0x5cfcb4, 0xf0fff8);
    // nón rộng vành
    mang(
      n,
      [[...X(-20, 52), 1], X(-9, 60), [...X(0, 68), 1], X(9, 60), [...X(20, 52), 1], X(0, 49)],
      (u, v) =>
        chiVien
          ? null
          : (floor((u - x) / 3 + 40) + floor(v / 3)) % 2
            ? 0x8c8c6c
            : v < y - 58
              ? 0xc8c49c
              : 0xa8a480,
      chiVien ? 0xb4f0d4 : 0x24241c,
      255,
      chiVien ? 1.5 : 1,
    );
    dan(m, n, (u, v) => ro * (v > y - 14 ? kep(1 - (v - y + 14) / 26) : 1));
  };
  const huong = (i) => (i ? kep((D[i][0] - D[i - 1][0]) / 24, -1, 1) : 0);
  // bóng đổ tách rời: chân không chạm đất
  m.to((x, y) =>
    hypot((x - D[k][0]) / 17, (y - dat - 4) / 4.6) < 1
      ? [0x0c1c1c, 125 * (k === 7 ? 0.35 : 1)]
      : null,
  );
  // vệt hơi âm nối các bước
  if (k > 0) {
    const d = D.slice(max(0, k - 3), k + 1).map(([x, c]) => [x, dat - 10 + c]);
    for (let i = 1; i < d.length; i++)
      for (const o of [0, 13, 27])
        net(
          m,
          cong(
            [d[i - 1][0], d[i - 1][1] - o],
            [(d[i - 1][0] + d[i][0]) / 2, d[i][1] - o - 9],
            [d[i][0], d[i][1] - o],
          ),
          (t) => 1.7 * sin(PI * (0.1 + t * 0.8)),
          [
            [0.5, 0xd4ffe8, 200],
            [0, 0x5cb494, 150],
          ],
          0.4 + 0.5 * (i / d.length),
        );
  }
  // viền ảnh các bước trước
  for (let i = max(0, k - 2); i < k; i++)
    ma(D[i][0], D[i][1], huong(i), [0.38, 0.75][i - k + 2] * (k === 7 ? 0.38 : 1), true, i);
  if (k < 7) ma(D[k][0], D[k][1], huong(k), TO, false, k * 1.3);
  else {
    // tan: ma vỡ thành làn khói và đốm lân tinh
    for (let i = 0; i < 4; i++)
      net(
        m,
        Array.from({ length: 30 }, (_, j) => [
          66 + i * 8 + sin(j / 4.5 + i * 1.7) * (2 + j * 0.2),
          106 - j * (1.5 + bam(i, 2) * 0.9),
        ]),
        (t) => 2.8 * sin(PI * (0.08 + t * 0.86)),
        [
          [0.5, 0xd4ffe8, 135],
          [0, 0x5c9c84, 90],
        ],
      );
  }
  for (let i = 0; i < 6; i++) {
    const [x, y] = [
      D[k][0] + cos(i * 1.047 + k * 0.6) * 30,
      dat - 40 + sin(i * 2.1 + k * 0.7) * 26,
    ];
    if (x > 5 && x < 147) m.sao(x, y, 2, 0x5cfcb4, 0xf0fff8, k === 7 ? 150 : 225);
  }
  return m;
}

/** HU-87 Âm Phong Quyển Hồn: đất nứt, GIÓ ÂM cuốn lên thành cột xoáy nhiều tầng, hồn oan há miệng rên trôi theo từng vòng; rồi tắt gió. */
function amPhongQuyenHon(k) {
  const m = new Man(136, 200);
  const [cx, dat] = [68, 176];
  const cao = [0.12, 0.42, 0.78, 1, 1, 1, 0.9, 0.7][k] * 150;
  const mo = [1, 1, 1, 1, 1, 0.9, 0.6, 0.28][k];
  const tam = (h) => cx + sin(h * 3.2 + k * 0.7) * 7 * h;
  const bk = (h) => 11 + 41 * h ** 1.15;
  // đất nứt, hơi lục rỉ
  for (let i = 0; i < 9; i++) {
    const g = i * 0.698 + 0.2;
    const p = (r) => [cx + cos(g) * r, dat + sin(g) * r * 0.36];
    net(
      m,
      gay(p(5), p(26 + bam(i, 2) * 20), 5, 3, i),
      (t) => 2 * (1 - t) + 0.4,
      [
        [0.5, k < 6 ? 0x9cf0a4 : 0x3c5c44, 245],
        [0, 0x142018, 240],
      ],
      mo,
    );
  }
  /** Hồn oan: mặt dài, mắt rỗng, miệng há, đuôi kéo ngược chiều xoáy. */
  const hon = (x, y, r, d, a) => {
    net(
      m,
      cong([x, y], [x - d * r * 2, y + r * 0.9], [x - d * r * 3.6, y - r * 0.4]),
      (t) => r * 0.95 * (1 - t) ** 0.8 + 0.3,
      [
        [0.5, 0xe8f4dc, 235],
        [0.15, 0xa8c8a4, 215],
        [0, 0x5c8468, 170],
      ],
      a,
    );
    mang(
      m,
      [
        [x, y - r * 1.2],
        [x + r * 0.95, y - r * 0.5],
        [x + r * 0.7, y + r * 0.9],
        [x, y + r * 1.45],
        [x - r * 0.7, y + r * 0.9],
        [x - r * 0.95, y - r * 0.5],
      ],
      (u, v) => (v < y - r * 0.4 ? 0xfcfff0 : 0xd4e4c4),
      0x4c6c54,
      255 * a,
    );
    for (const e of [-0.4, 0.4])
      m.do(
        new Truong(m.w, m.h).cham(x + e * r + d * r * 0.12, y - r * 0.32, r * 0.34, 1),
        [[0, 0x0c1814, 255]],
        a,
      );
    mang(
      m,
      [
        [x + d * r * 0.1, y + r * 0.15],
        [x + d * r * 0.1 + r * 0.3, y + r * 0.6],
        [x + d * r * 0.1, y + r * 1.1],
        [x + d * r * 0.1 - r * 0.3, y + r * 0.6],
      ],
      0x0c1814,
      null,
      255 * a,
    );
  };
  // tầng gió: cung sau vẽ trước, hồn ở sau, cung trước, hồn ở trước
  const N = 11;
  const tang = (truoc) => {
    for (let i = 0; i < N; i++) {
      const h = (i + 0.4) / N;
      if (h * 150 > cao) continue;
      const [x, y, r] = [tam(h), dat - 4 - h * 150, bk(h)];
      const g0 = k * 1.15 + i * 0.9;
      for (let j = 0; j < 3; j++) {
        const a0 = g0 + j * 2.094;
        const ds = cung(x, y, r, r * 0.27, a0, a0 + 1.55, 44).map((p, q) => [
          p[0],
          p[1],
          sin(a0 + (q / 44) * 1.55),
        ]);
        let d = [];
        for (const p of [...ds, null]) {
          if (p && p[2] >= 0 === truoc) d.push(p);
          else {
            if (d.length > 2)
              net(
                m,
                d,
                (t) => (truoc ? 2.9 : 1.9) * sin(PI * (0.12 + 0.8 * t)) + 0.3,
                truoc
                  ? [
                      [0.6, 0xe0f8d4, 235],
                      [0.25, 0x84b48c, 220],
                      [0, 0x3c5c4c, 175],
                    ]
                  : [
                      [0.4, 0x5c8468, 200],
                      [0, 0x24382c, 165],
                    ],
                mo,
              );
            d = [];
          }
        }
      }
    }
  };
  const H = [0.22, 0.42, 0.6, 0.78, 0.93].map((h, i) => ({
    h,
    g: i * 2.3 + k * 0.85,
    r: 5.4 + i * 0.95,
  }));
  const veHon = (truoc) => {
    if (k < 2 || k > 6) return;
    for (const { h, g, r } of H) {
      if (h * 150 > cao || sin(g) >= 0 !== truoc) continue;
      hon(
        tam(h) + cos(g) * bk(h) * 0.68,
        dat - 4 - h * 150 + sin(g) * bk(h) * 0.25,
        r * (truoc ? 1 : 0.8),
        sin(g) >= 0 ? -1 : 1,
        (truoc ? 1 : 0.6) * (k === 6 ? 0.55 : 1),
      );
    }
  };
  tang(false);
  veHon(false);
  tang(true);
  veHon(true);
  // lá khô, bụi bị cuốn
  if (k >= 1)
    for (let i = 0; i < 12; i++) {
      const h = (bam(i, 5) + k * 0.11) % 1;
      if (h * 150 > cao) continue;
      const g = i * 1.7 + k * 1.3;
      const [x, y] = [tam(h) + cos(g) * bk(h) * 1.08, dat - h * 150 + sin(g) * bk(h) * 0.3];
      if (x > 4 && x < 130)
        net(
          m,
          [doi(x, y, g, -2.4), doi(x, y, g, 2.4)],
          (t) => 1.5 * sin(PI * (0.15 + 0.7 * t)),
          [[0, i % 2 ? 0x8c7848 : 0x4c4430, 245]],
          mo,
        );
    }
  return moTren(m, 5);
}

export const HU_BANG_PHONG_2 = {
  "HU-65": {
    w: 176,
    h: 108,
    so_khung: 9,
    neo: [128, 54],
    pha: { bay: [0, 3], trung: [4, 8] },
    ve: hanGiaoTien,
    u: HAN_GIAO_MOI,
    chu_thich:
      "Hàn Giao Tiễn (Băng, bolt): VẼ RIÊNG, 4 khung bay + 5 khung trúng: mũi tên băng có giao long băng uốn quanh thân; trúng thì giao ngoạm, gai băng tua tủa",
  },
  "HU-66": {
    w: 140,
    h: 136,
    so_khung: 8,
    neo: [70, 102],
    pha: { lap: [0, 0] },
    ve: hanSuongPhongMach,
    u: {
      ten: "bản cho game: bỏ người mẫu",
      ve: (k) => hanSuongPhongMach(k, false),
      chu_thich:
        "Như bản T nhưng KHÔNG vẽ sẵn người bị trói (trong game quái thật đứng ở đó): xích và cọc băng quấn quanh, gai băng mọc ôm chân, rồi vỡ",
    },
    chu_thich:
      "Hàn Sương Phong Mạch (Băng, trap): VẼ RIÊNG: bốn cọc băng kéo xích mảnh quấn người, sương trắng bò từ chân lên, hai nhịp thở sau băng vỡ",
  },
  "HU-67": {
    w: 152,
    h: 108,
    so_khung: 9,
    neo: [104, 54],
    pha: { bay: [0, 3], trung: [4, 8] },
    ve: bangPhachXuyenTam,
    chu_thich:
      "Băng Phách Xuyên Tâm (Băng, bolt): VẼ RIÊNG, 4 khung bay + 5 khung trúng: bảy kim băng xếp cánh nhạn; găm vào quả tim, băng lan kín, tim run rồi nứt đôi",
  },
  "HU-86": {
    w: 152,
    h: 140,
    so_khung: 8,
    neo: [76, 122],
    ve: quyAnhMeTung,
    chu_thich:
      "Quỷ Ảnh Mê Tung (Phong, self): VẼ RIÊNG: hồn ma đội nón áo rách gấu, chân không chạm đất, lướt hình chữ S lúc mờ lúc tỏ, để lại viền ảnh rồi tan",
  },
  "HU-87": {
    w: 136,
    h: 200,
    so_khung: 8,
    neo: [6, 100],
    dung: true,
    ve: amPhongQuyenHon,
    chu_thich:
      "Âm Phong Quyển Hồn (Phong, fan): VẼ RIÊNG: đất nứt, gió âm cuốn lên thành cột xoáy nhiều tầng, năm hồn oan há miệng rên trôi theo từng vòng",
  },
};
