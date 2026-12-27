// HIỆU ỨNG RIÊNG TỪNG CHIÊU, HỆ HỎA, ĐỢT HAI (QUYET_DINH_M3 mục 96.2, #2380). Quy ước như `hu-kim.mjs`: mỗi chiêu một hàm vẽ, một
// bố cục, một nhịp, một bảng màu, lấy ý từ tên và mô tả chiêu trong `shared/`; cỡ khung theo TẦM THẬT, `neo` = chỗ người dùng, hướng PHẢI.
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

const { PI, cos, sin, hypot, max, min, floor, abs } = Math;
const LUA = [
  [0.72, 0xfff8c4, 255],
  [0.46, 0xffc040, 255],
  [0.22, 0xf4641c, 255],
  [0, 0xa41c10, 255],
];
/** Ngọn lửa đuôi nheo: chân (x, y), cao `h`, nửa rộng `r`, `ng` độ ngả ngang của ngọn; cộng vào trường `T`. */
const ngon = (T, x, y, h, r, ng = 0) =>
  T.net(
    cong([x, y], [x - ng * 0.5, y - h * 0.4], [x + ng, y - h]),
    (t) => r * (t < 0.25 ? 0.72 + t * 1.12 : ((1 - t) / 0.75) ** 0.8),
    (t) => 1 - t * 0.55,
  );

/** HU-79 Xích Viêm: ẤN ĐỒNG núm sư tử vung tới đóng một dấu chu sa giữa không trung; dấu cháy lên, nhả ra MỘT quả cầu lửa xoáy bay tới nổ. */
function xichViem(k) {
  const m = new Man(116, 124);
  const y0 = 62;
  const mo = [1, 1, 1, 1, 1, 1, 0.8, 0.34][k];
  // dấu chu sa: khung vuông + văn xoắn (hoa văn, không phải chữ)
  if (k >= 1 && k <= 4) {
    const a = [0, 1, 1, 0.8, 0.45][k];
    const [x, y, s] = [40, y0, 17];
    const M =
      k === 1
        ? [
            [0.4, 0xff6c4c, 255],
            [0, 0xb41c1c, 255],
          ]
        : [
            [0.4, 0xffd46c, 255],
            [0, 0xe0401c, 255],
          ];
    net(
      m,
      [
        [x - s, y - s],
        [x + s, y - s],
        [x + s, y + s],
        [x - s, y + s],
        [x - s, y - s],
      ],
      () => 1.9,
      M,
      a,
    );
    net(
      m,
      Array.from({ length: 60 }, (_, i) => doi(x, y, i * 0.21 + 0.4, 1.5 + i * 0.19)),
      () => 1.4,
      M,
      a,
    );
    for (const [u, v] of [
      [-1, -1],
      [1, 1],
      [-1, 1],
      [1, -1],
    ])
      net(
        m,
        [
          [x + u * 13, y + v * 8],
          [x + u * 13, y + v * 13],
          [x + u * 8, y + v * 13],
        ],
        () => 1.1,
        M,
        a,
      );
  }
  // ấn đồng: vung chéo xuống rồi rút lên
  if (k <= 2) {
    const [x, y, g] = [
      [26, 34, -0.75],
      [38, 56, 0],
      [30, 30, -0.45],
    ][k];
    const n = new Man(m.w, m.h);
    const P = (ds) =>
      ds.map(([u, v, q]) => [x + u * cos(g) - v * sin(g), y + u * sin(g) + v * cos(g), q]);
    mang(
      n,
      P([
        [-16, 0, 1],
        [16, 0, 1],
        [16, 13, 1],
        [-16, 13, 1],
      ]),
      (a, b) => {
        const v = -(a - x) * sin(g) + (b - y) * cos(g);
        return v > 9.5
          ? 0xe03c28
          : v < 2.6
            ? 0xfce49c
            : (floor((a + b) / 4) & 3) === 0
              ? 0x8c5c20
              : 0xd49c40;
      },
      0x3c2410,
    );
    mang(
      n,
      P([
        [-10, 1],
        [-11, -9],
        [-6, -16],
        [2, -17],
        [9, -12],
        [12, -15],
        [14, -9],
        [10, -3],
        [10, 1],
      ]),
      (a, b) => ((a - x) * sin(-g) + (b - y) * cos(g) < -11 ? 0xfce49c : 0xc48834),
      0x3c2410,
    );
    n.sao(...P([[-5, -11]])[0], 0, 0x3c2410, 0x3c2410);
    for (const u of [-1, 3, 7])
      net(
        n,
        P([
          [u, -13],
          [u + 2, -7],
        ]),
        () => 0.7,
        [[0, 0x8c5c20, 255]],
      );
    dan(m, n, () => (k === 2 ? 0.75 : 1));
    if (k === 0)
      for (const r of [30, 37, 44])
        net(m, cung(20, 74, r, r, -1.9 - r / 90, -1.25), (t) => 1.6 * t + 0.3, [
          [0, 0xffd48c, 235],
        ]);
  }
  // cầu lửa: cầu tròn có vân xoáy, đuôi lửa kéo sau
  if (k >= 2 && k <= 4) {
    const [x, r] = [
      [46, 9],
      [64, 14],
      [84, 17],
    ][k - 2];
    const T = new Truong(m.w, m.h);
    for (let i = 0; i < 6; i++) {
      const v = (i - 2.5) * r * 0.36;
      const L = (16 + bam(i, k) * 14) * (r / 14);
      T.net(
        cong(
          [x, y0 + v],
          [x - L * 0.7, y0 + v * 1.25],
          [x - L - r * 0.4, y0 + v * 0.9 + sin(i + k) * 5],
        ),
        (t) => r * 0.42 * (1 - t) + 0.4,
        (t) => 0.75 - t * 0.6,
      );
    }
    m.do(T, LUA);
    m.to((u, v) => {
      const d = hypot(u - x, v - y0) / r;
      if (d > 1) return null;
      const g = Math.atan2(v - y0, u - x);
      const w = sin(g * 3 + d * 6 - k * 2);
      return [
        d > 0.9
          ? 0xa41c10
          : d < 0.34
            ? 0xfff8c4
            : w > 0.25
              ? 0xffc040
              : w > -0.5
                ? 0xf4641c
                : 0xd43414,
        255,
      ];
    });
  }
  // nổ: vòng lửa rách, lưỡi lửa toả
  if (k >= 5) {
    const u = k - 5;
    const T = new Truong(m.w, m.h);
    const x = 86;
    for (let i = 0; i < 13; i++) {
      const g = i * 0.4833 + 0.2;
      const r0 = [3, 13, 21][u];
      const L = [23, 28, 27][u] + bam(i, 7) * 9;
      const c = min(1, (110 - x) / max(1, cos(g) * L));
      const e = cos(g) > 0 ? c : 1;
      T.net(
        cong(doi(x, y0, g, r0 * e), doi(x, y0, g + 0.16, L * 0.65 * e), doi(x, y0, g - 0.1, L * e)),
        (t) => [8, 5.4, 3][u] * (1 - t) + 0.5,
        (t) => 1 - t * 0.75,
      );
    }
    m.do(T, u ? LUA.slice(1) : LUA, mo);
    for (let i = 0; i < 12; i++) {
      const [a, b] = doi(x, y0, i * 2.4, 24 + u * 10 + bam(i, 2) * 10);
      if (a < 111) m.sao(a, b, 1, 0xf4641c, 0xffe48c, 255 * mo);
    }
  }
  return m;
}

/** HU-80 Chúc Ảnh Dao Hồng: CẶP NẾN hỷ long phụng thắp lên, lụa đỏ kết nơ giăng ngang như hỷ đường; lửa lay lắt rồi thổi tắt, khói quấn vào nhau. */
function chucAnhDaoHong(k) {
  const m = new Man(116, 164);
  const mo = [0.8, 1, 1, 1, 1, 1, 0.85, 0.34][k];
  const dat = 146;
  const cao = [62, 72, 70, 67, 64, 60, 58, 58][k];
  const VANG = [
    [0.5, 0xfff0a4, 255],
    [0, 0xe0a030, 255],
  ];
  // lụa đỏ + nơ bông, buông hai dải
  const lua = [0, 0.35, 1, 1, 1, 1, 0.75, 0][k];
  if (lua) {
    const LUA2 = [
      [0.66, 0xff7c70, 255],
      [0.3, 0xdc2434, 255],
      [0.1, 0x9c1024, 255],
      [0, 0x540818, 255],
    ];
    const d = sin(k * 1.3) * 2;
    for (const s of [-1, 1]) {
      const X = (u) => 58 + s * u;
      net(
        m,
        khuc(cong([X(50), 12], [X(38), 38 + d], [X(20), 36 + d], [X(5), 18]), 1 - lua, 1),
        (t) => 5.6 - 2.4 * abs(t - 0.5),
        LUA2,
        mo,
      );
      net(
        m,
        khuc(cong([X(50), 12], [X(56), 32], [X(48), 48 + d], [X(52), 66]), 0, lua),
        (t) => 3 + t * 1.6,
        LUA2,
        mo,
      );
      if (lua === 1) {
        net(m, cong([X(3), 22], [X(12), 36], [X(6) + d, 50]), (t) => 2.2 + t * 1.8, LUA2, mo);
        for (let i = 0; i < 4; i++)
          net(
            m,
            [
              [X(50 + i * 1.6 - 1), 66],
              [X(50 + i * 1.6 - 1), 74],
            ],
            () => 0.7,
            VANG,
            mo,
          );
      }
    }
    if (lua > 0.5) {
      for (let i = 0; i < 7; i++)
        m.do(new Truong(m.w, m.h).cham(...doi(58, 18, i * 0.898 - 1.57, 6.4), 5.4, 1), LUA2, mo);
      m.do(new Truong(m.w, m.h).cham(58, 18, 4.4, 1), LUA2, mo);
    }
  }
  for (const s of [-1, 1]) {
    const x = 58 + s * 25;
    const y = dat - cao;
    // quầng ấm
    if (k >= 1 && k <= 5)
      m.to((u, v) => {
        const r = hypot(u - x, (v - y + 14) * 0.85) + (k % 2) * 1.5;
        return r < 24 ? [r < 15 ? 0xffd070 : 0xff8c3c, r < 15 ? 80 : 46] : null;
      });
    // thân nến + sáp chảy
    mang(
      m,
      [
        [x - 9, y + 1],
        [x - 4, y + 3],
        [x + 4, y + 2],
        [x + 9, y],
        [x + 9, dat, 1],
        [x - 9, dat, 1],
      ],
      (u, v) => (v < y + 5 ? 0xff9c84 : u < x - 5 ? 0xf4584c : u > x + 4.5 ? 0x9c1024 : 0xd42434),
      0x540818,
      255 * mo,
    );
    if (k)
      for (const [u, L] of [
        [-6.5, 9 + k * 2],
        [2, 6 + k * 3],
        [7, 8 + k],
      ])
        net(
          m,
          [
            [x + u, y + 2],
            [x + u, y + 2 + L],
          ],
          (t) => 1.1 + t * 0.8,
          [
            [0.4, 0xffb4a0, 255],
            [0, 0xe45c50, 255],
          ],
          mo,
        );
    // rồng (trái) uốn quanh thân, phượng (phải) xoè đuôi: đắp nổi vàng
    if (s < 0) {
      const ds = Array.from({ length: 50 }, (_, i) => [
        x + sin(i * 0.27) * 6.2,
        dat - 6 - i * 0.92,
      ]);
      net(m, ds, (t) => 1.1 + t * 0.9, VANG, mo);
      for (let i = 6; i < 48; i += 6)
        net(m, [ds[i], [ds[i][0] + (i % 12 ? 2.6 : -2.6), ds[i][1] - 2.4]], () => 0.6, VANG, mo);
      const [a, b] = ds.at(-1);
      net(
        m,
        [
          [a - 2, b],
          [a + 4, b - 1.5],
        ],
        (t) => 2.8 - t * 1.6,
        VANG,
        mo,
      );
      for (const g of [-2.3, -1.8])
        net(m, [[a - 1, b - 1], doi(a - 1, b - 1, g, 6)], () => 0.6, VANG, mo);
    } else {
      net(
        m,
        cong([x - 3, dat - 48], [x + 4, dat - 44], [x + 1, dat - 34]),
        (t) => 1.3 + 2.2 * sin(PI * t),
        VANG,
        mo,
      );
      net(
        m,
        [
          [x - 3, dat - 48],
          [x - 6.5, dat - 46.5],
        ],
        () => 0.7,
        VANG,
        mo,
      );
      for (const g of [-2, -1.5, -1])
        net(m, [[x - 2, dat - 49], doi(x - 2, dat - 49, g, 4)], () => 0.5, VANG, mo);
      for (let i = -2; i < 3; i++) {
        const c = [x + i * 3, dat - 8 - abs(i) * 4];
        net(m, cong([x + 1, dat - 36], [x + 1 + i * 2.4, dat - 26], c), () => 0.65, VANG, mo);
        m.do(
          new Truong(m.w, m.h).cham(...c, 1.9, 1),
          [
            [0.3, 0xfff0a4, 255],
            [0, 0xb07020, 255],
          ],
          mo,
        );
      }
    }
    // đế nến đồng
    mang(
      m,
      [
        [x - 13, dat - 2],
        [x + 13, dat - 2],
        [x + 9, dat + 4],
        [x + 5, dat + 8],
        [x + 14, dat + 13],
        [x - 14, dat + 13],
        [x - 5, dat + 8],
        [x - 9, dat + 4],
      ],
      (u, v) => (v < dat + 1 ? 0xfff0a4 : u < x ? 0xe0a030 : 0xa06820),
      0x4c2c10,
      255 * mo,
    );
    // bấc + lửa lay
    net(
      m,
      [
        [x, y + 3],
        [x + 0.5, y - 4],
      ],
      () => 0.9,
      [[0, 0x2c1410, 255]],
      mo,
    );
    if (k >= 1 && k <= 5) {
      const T = new Truong(m.w, m.h);
      ngon(
        T,
        x,
        y - 3,
        [0, 15, 25, 22, 26, 13][k],
        [0, 4, 5.8, 5.4, 5.6, 3.6][k],
        [0, 0, 4, -5, 6, 13][k],
      );
      m.do(T, LUA);
    } else if (k >= 6)
      net(
        m,
        Array.from({ length: 44 }, (_, i) => [
          x + 0.5 - s * (i / 43) * 24 + sin(i * 0.3 + (s > 0 ? PI : 0)) * (1 + i * 0.14),
          y - 5 - i * (k === 6 ? 1 : 1.35),
        ]),
        (t) => 0.8 + t * 1.8,
        [
          [0.4, 0xe8dcdc, 220],
          [0, 0x9c8c94, 190],
        ],
        mo,
      );
  }
  return m;
}

/** HU-81 Hỏa Dược Nổ: ỐNG TRE ba đốt nhồi thuốc, ngòi cháy ngắn dần; nổ một chớp trắng, NAN TRE văng, sóng âm dội ra to hơn cả lửa; khói vòng nấm. */
function hoaDuocNo(k) {
  const m = new Man(104, 124);
  const [cx, cy] = [56, 66];
  const mo = [1, 1, 1, 1, 1, 0.95, 0.75, 0.3][k];
  const g = -0.5;
  const P = (u, v, q) => [cx + u * cos(g) - v * sin(g), cy + u * sin(g) + v * cos(g), q];
  if (k <= 2) {
    const phinh = k === 2 ? 1.5 : 0;
    for (let i = 0; i < 3; i++) {
      const u = -27 + i * 18;
      mang(
        m,
        [
          P(u, -8 - phinh),
          P(u + 9, -7.4 - phinh * 2),
          P(u + 18, -8 - phinh),
          P(u + 18, 8 + phinh),
          P(u + 9, 7.4 + phinh * 2),
          P(u, 8 + phinh),
        ],
        (a, b) => {
          const v = -(a - cx) * sin(g) + (b - cy) * cos(g);
          return v < -4.5 ? 0xd4f09c : v < 1.5 ? 0x8cc454 : 0x54903c;
        },
        0x244420,
      );
      net(m, [P(u, -8.6 - phinh), P(u, 8.6 + phinh)], () => 1.5, [
        [0.4, 0xe8f4b4, 255],
        [0, 0x244420, 255],
      ]);
    }
    // dây đỏ buộc + nút thuốc
    for (const u of [-19, -16, 13, 16])
      net(m, [P(u, -8.4 - phinh), P(u, 8.4 + phinh)], () => 1.1, [[0, 0xd43030, 255]]);
    mang(m, [P(27, -6), P(31, -5), P(31, 5), P(27, 6)], 0x6c5848, 0x2c1c18);
    if (k === 2)
      for (const v of [-4, 0, 4])
        net(m, [P(-12 + v, v), P(-2 + v, v + 2), P(8 + v, v - 1)], () => 0.9, [[0, 0xfff49c, 255]]);
    // ngòi: cong ra trước, đang cháy ở đầu
    const ng = khuc(cong(P(31, 0), P(44, 4), P(42, -22), P(24, -28), 60), 0, [1, 0.62, 0.2][k]);
    net(m, ng, () => 1.2, [
      [0.4, 0xe8d0a0, 255],
      [0, 0x6c4c30, 255],
    ]);
    const [a, b] = ng.at(-1);
    for (let i = 0; i < 8; i++)
      net(m, [[a, b], doi(a, b, i * 0.785 + k, 5 + bam(i, k) * 7)], (t) => 1.3 * (1 - t) + 0.3, [
        [0.4, 0xfffcd4, 255],
        [0, 0xffa42c, 255],
      ]);
    m.do(new Truong(m.w, m.h).cham(a, b, 4, 1), LUA);
    for (let i = 0; i < 3; i++)
      m.do(new Truong(m.w, m.h).cham(a - 3 - i * 5, b - 7 - i * 6, 2.4 + i * 1.2, 1), [
        [0.35, 0xd8d4cc, 190],
        [0, 0x9c9890, 150],
      ]);
    return m;
  }
  const u = k - 3;
  // khói xám: vòng rách lan ra (nhiễu cắt mép)
  if (u >= 1) {
    const T = new Truong(m.w, m.h);
    for (let i = 0; i < 16; i++) {
      const h = i * 0.3927;
      T.cham(
        cx + cos(h) * [0, 18, 25, 29, 31][u],
        cy - u * 3 + sin(h) * [0, 16, 24, 29, 32][u],
        [0, 12, 12, 10, 8][u] + bam(i, 3) * 4,
        1,
      );
    }
    T.nhan((x, y) => 0.35 + nhieu(x / 7, y / 7, u) * 1.05);
    m.do(
      T,
      [
        [0.62, 0xe4dcd0, 245],
        [0.42, 0xa89c94, 245],
        [0.24, 0x5c5450, 240],
      ],
      mo,
    );
  }
  // chớp nổ: sao nhọn lệch nhịp
  if (u <= 2) {
    for (const [r, c, v] of [
      [[40, 34, 20][u], 0xf4641c, 0xa41c10],
      [[29, 23, 11][u], 0xffc040, null],
      [[17, 11, 0][u], 0xffffff, null],
    ]) {
      if (!r) continue;
      const Q = [];
      for (let i = 0; i < 22; i++)
        Q.push([
          ...doi(cx, cy, i * 0.2856 + u * 0.15, i % 2 ? r * 0.56 : r * (0.8 + bam(i, 5) * 0.34)),
          1,
        ]);
      mang(m, Q, c, v);
    }
  }
  // nan tre văng
  for (let i = 0; i < 11; i++) {
    const h = i * 0.5712 + 0.3;
    const r = [22, 38, 46, 50, 52][u] * (0.85 + bam(i, 1) * 0.25);
    const [x, y] = [cx + cos(h) * r * 0.86, cy + sin(h) * r + u * u * 1.6];
    if (y > 118 || (u > 2 && i % 2)) continue;
    const q = h + bam(i, 2) * 2 + u * 0.9;
    net(
      m,
      [doi(x, y, q, -6), doi(x, y, q, 6)],
      (t) => 2.1 * sin(PI * (0.2 + t * 0.7)),
      [
        [0.5, 0xd4f09c, 255],
        [0.2, 0x6ca444, 255],
        [0, 0x244420, 255],
      ],
      mo,
    );
  }
  // sóng âm: cung gãy răng cưa dội ra bốn phía
  if (u === 1 || u === 2)
    for (let j = 0; j < 4; j++) {
      const h = j * PI * 0.5 + 0.78;
      for (const r of u === 1 ? [47] : [47, 55]) {
        const ds = Array.from({ length: 13 }, (_, i) =>
          doi(cx, cy, h - 0.42 + i * 0.07, r + (i % 2 ? 2.4 : -2.4)).map((z, c) =>
            c ? z : min(100, max(4, z)),
          ),
        );
        net(m, ds, () => 0.9, [[0, 0xfff4c4, 245]]);
      }
    }
  return m;
}

/** HU-82 Quỷ Hỏa Phệ Hồn: bãi tha ma BIA NGHIÊNG, năm đốm MA TRƠI xanh mặt quỷ bay lên lượn tới ngoạm; đi qua đâu để lại vệt băng lạnh ở đó. */
function quyHoaPheHon(k) {
  const m = new Man(112, 132);
  const dat = 118;
  const MA = [
    [0.7, 0xf0fffc, 255],
    [0.42, 0x74fce0, 255],
    [0.18, 0x1cacb8, 255],
    [0, 0x104c74, 255],
  ];
  const mo = [1, 1, 1, 1, 1, 1, 0.7, 0.3][k];
  // hai nấm mồ + bia nghiêng, cỏ
  const mm = [0.85, 1, 1, 1, 0.9, 0.75, 0.5, 0.25][k];
  for (const [x, w, ng, h] of [
    [24, 19, -0.16, 32],
    [56, 15, 0.2, 25],
  ]) {
    const n = new Man(m.w, m.h);
    const Q = (u, v, q) => [x + u * cos(ng) - v * sin(ng), dat - 5 + u * sin(ng) + v * cos(ng), q];
    mang(
      n,
      [Q(-8, 6, 1), Q(-8, -h + 6), Q(-4, -h), Q(4, -h), Q(8, -h + 6), Q(8, 6, 1)],
      (a, b, e) => (e < 2 ? 0xa4b0b8 : a > x + 3 - (b - dat) * ng ? 0x54606c : 0x7c8894),
      0x242c38,
    );
    net(n, [Q(-2, -h + 5), Q(1, -h + 11), Q(-2, -h + 16)], () => 0.7, [[0, 0x2c3440, 255]]);
    for (const v of [0.4, 0.55])
      net(n, [Q(-4, -h * v), Q(4, -h * v)], () => 0.6, [[0, 0x3c4854, 255]]);
    mang(
      n,
      [
        [x - w, dat + 5, 1],
        [x - w * 0.7, dat - 3],
        [x, dat - 7],
        [x + w * 0.7, dat - 3],
        [x + w, dat + 5, 1],
      ],
      (a, b) => (nhieu(a / 3, b / 2, 2) > 0.55 ? 0x5c5040 : 0x443c34),
      0x1c1814,
    );
    for (let i = 0; i < 6; i++)
      net(
        n,
        [
          [x - w + 3 + i * w * 0.33, dat + 5],
          [x - w + 1 + i * w * 0.33 + bam(i, x) * 5, dat - 5 - bam(i, 2) * 5],
        ],
        (t) => 1.1 - t * 0.7,
        [[0, 0x5c7c54, 255]],
      );
    dan(m, n, () => mm);
  }
  // năm đường bay: từ mồ vòng lên rồi chụm vào mồi ở bên phải
  const [tx, ty] = [92, 52];
  const D = [
    cong([22, 104], [2, 58], [34, 14], [tx - 13, ty - 17], 60),
    cong([30, 104], [14, 74], [48, 54], [tx - 21, ty + 2], 60),
    cong([54, 106], [40, 74], [72, 70], [tx - 13, ty + 19], 60),
    cong([58, 106], [98, 104], [106, 84], [tx + 7, ty + 20], 60),
    cong([26, 104], [44, 96], [48, 6], [tx + 7, ty - 20], 60),
  ];
  const T = [0.06, 0.26, 0.5, 0.76, 1, 1, 1, 1][k];
  // vệt lạnh: đường băng mảnh có gai sương
  D.forEach((d, i) => {
    const t = kep(T - i * 0.035);
    const a = khuc(d, k < 5 ? max(0, t - 0.62) : 0.38 + (k - 5) * 0.1, max(0.03, t - 0.05));
    net(
      m,
      a,
      (q) => 0.5 + q * 0.8,
      [
        [0.5, 0xe4faff, 245],
        [0, 0x74b8dc, 235],
      ],
      mo,
    );
    for (let j = 3; j < a.length - 1; j += 5) {
      const h = Math.atan2(a[j][1] - a[j - 1][1], a[j][0] - a[j - 1][0]);
      for (const s of [-1, 1])
        net(m, [a[j], doi(...a[j], h + s * 2.1, 4)], () => 0.6, [[0, 0xc8ecfc, 235]], mo);
    }
  });
  // mồi: HỒN NGƯỜI trắng mặt hốt hoảng, hai tay giơ, đuôi khói; bị ngoạm nhỏ dần
  const hon = [0.7, 0.9, 1, 1, 0.8, 0.45, 0, 0][k];
  if (hon) {
    const H = new Truong(m.w, m.h);
    const P = (u, v) => [tx + u * hon + (k % 2 ? 0.6 : -0.6), ty + v * hon];
    H.cham(...P(0, -8), 7.4 * hon, 1);
    H.net(
      cong(P(0, -3), P(-1, 8), P(5, 17)),
      (t) => (6.4 * (1 - t) + 0.8) * hon,
      () => 1,
    );
    for (const e of [-1, 1])
      H.net(
        cong(P(e * 3, 0), P(e * 10, 1), P(e * 11, -8)),
        (t) => (2.7 - t) * hon,
        () => 1,
      );
    m.do(H, [
      [0.4, 0xffffff, 255],
      [0.2, 0xb8cce8, 255],
      [0, 0x5c74a4, 255],
    ]);
    const M = new Truong(m.w, m.h);
    for (const e of [-1, 1]) M.cham(...P(e * 2.7, -9), 1.7 * hon, 1);
    M.cham(...P(0, -4.6), 1.9 * hon, 1);
    if (k < 5) m.do(M, [[0, 0x283c64, 255]]);
    // tóc dài xoã hai bên
    for (const [u, h] of [
      [-6.4, 3],
      [6.4, 1],
      [-4.6, 7],
    ])
      net(m, cong(P(0, -15.4), P(u * 1.25, -14), P(u, h)), (t) => (1.9 - t * 1.3) * hon, [
        [0, 0x344468, 255],
      ]);
  }
  // ma trơi: ngọn lửa xanh có mặt quỷ
  if (k < 7)
    D.forEach((d, i) => {
      const t = kep(T - i * 0.035);
      const [x, y] = d[min(59, floor(t * 59))];
      const r = [4.5, 6.4, 7.4, 8, 8.4, 8, 6][k] * (0.88 + bam(i, 4) * 0.24);
      const F = new Truong(m.w, m.h);
      F.cham(x, y, r * 1.12, 1);
      ngon(F, x, y + r * 0.3, r * 2.7, r * 0.92, sin(k * 1.7 + i * 2) * 4);
      ngon(F, x - r * 0.55, y, r * 1.6, r * 0.45, -3);
      ngon(F, x + r * 0.55, y, r * 1.5, r * 0.45, 3);
      m.do(F, MA, mo);
      const s = x < tx ? 1 : -1;
      // mắt xếch, miệng răng cưa há dần
      for (const e of [-1, 1])
        mang(
          m,
          [
            [x + s + e * r * 0.12, y + r * 0.02, 1],
            [x + s + e * r * 0.68, y - r * 0.42, 1],
            [x + s + e * r * 0.58, y + r * 0.1],
          ],
          0x08202c,
          null,
          255 * mo,
        );
      const ha = k >= 4 ? 0.72 : 0.3;
      const M = [];
      for (let q = 0; q <= 6; q++)
        M.push([x + s + (q / 3 - 1) * r * 0.62, y + r * (0.3 + (q % 2 ? 0.17 : 0)), 1]);
      for (let q = 5; q > 0; q--)
        M.push([x + s + (q / 3 - 1) * r * 0.62, y + r * (0.3 + ha - (q % 2 ? 0 : 0.2)), 1]);
      mang(m, M, 0x08202c, null, 255 * mo);
    });
  // khung 5, 6: vết sương đóng lại chỗ bị cắn
  if (k >= 5)
    for (let i = 0; i < 6; i++) {
      const g = i * 1.047;
      net(m, [[tx, ty], doi(tx, ty, g, 14)], () => 0.9, [[0, 0xe4faff, 250]], mo);
      for (const s of [-0.5, 0.5])
        net(
          m,
          [doi(tx, ty, g, 8), doi(...doi(tx, ty, g, 8), g + s * 1.6, 5)],
          () => 0.7,
          [[0, 0xa4dcf4, 250]],
          mo,
        );
    }
  return m;
}

/** HU-83 Ma Trảo Phệ Huyết: BÀN TAY QUỶ năm ngón bốc lửa máu quét từ trên xuống theo vòng cung; để lại năm vệt cháy, vệt ứa máu BA lượt mới tàn. */
function maTraoPheHuyet(k) {
  const m = new Man(116, 144);
  const [nx, ny] = [6, 72];
  const mo = [1, 1, 1, 1, 1, 1, 0.85, 0.32][k];
  const HUYET = [
    [0.7, 0xffb48c, 255],
    [0.42, 0xff3c30, 255],
    [0.18, 0xb0102c, 255],
    [0, 0x4c0420, 255],
  ];
  const G = [0.06, 0.2, 0.4, 0.6, 0.74, 0.74, 0.74, 0.74][k];
  const R = [44, 57, 70, 83, 95];
  // năm vệt cong theo tay: mép lửa
  if (k >= 1) {
    const nhip = [0, 1, 1, 1, 0.62, 1, 0.55, 0.4][k]; // bùng lại ở khung 5
    const T = new Truong(m.w, m.h);
    R.forEach((r, i) => {
      const g0 = -0.86 + abs(i - 2) * 0.07;
      const g1 = min(G - 0.02, [0.62, 0.74, 0.7, 0.76, 0.6][i]);
      if (g1 <= g0) return;
      T.net(
        cung(nx, ny, r, r, g0, g1, 60),
        (t) => (0.8 + 2.1 * sin(PI * (0.06 + t * 0.88))) * (0.55 + nhip * 0.45),
        () => 0.62 + nhip * 0.38,
      );
      if (nhip === 1)
        for (let j = 0; j < 7; j++) {
          const g = g0 + (g1 - g0) * ((j + 0.5) / 7);
          const [x, y] = doi(nx, ny, g, r);
          ngon(T, x, y, 7 + bam(i * 7 + j, k) * 6, 2.1, -3);
        }
    });
    m.do(T, HUYET, mo);
  }
  // ứa máu từng lượt
  if (k >= 4)
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 3; j++) {
        const [x, y] = doi(nx, ny, -0.45 + j * 0.48 + bam(i, j) * 0.16, R[i]);
        const L = min(130 - y, (4 + bam(i, j + 5) * 9) * [1, 0.7, 1.3, 1.6][k - 4] + 3);
        if (L < 3) continue;
        net(
          m,
          [
            [x, y],
            [x, y + L],
          ],
          () => 0.9,
          [[0, 0xb0102c, 250]],
          mo,
        );
        giot(m, x, y + L + 2, 1.9, PI / 2, mo);
      }
  // bàn tay quỷ nhìn từ MU TAY: ngón chĩa theo chiều quét, mỗi đầu ngón trên một vệt; cổ tay kéo phía sau, tan thành lửa
  if (k <= 4) {
    const n = new Man(m.w, m.h);
    const g0 = G - 0.5;
    const O = doi(nx, ny, g0, 71); // hàng khớp gốc ngón
    // u: ngang ra phía ngoài, v: tới theo chiều quét
    const Q = (u, v, q) => [O[0] + u * cos(g0) - v * sin(g0), O[1] + u * sin(g0) + v * cos(g0), q];
    const DA = (x, y, e) => (e < 2 ? 0xb83440 : nhieu(x / 4, y / 4, 3) > 0.6 ? 0x5c1428 : 0x842034);
    const VIEN = [0, 0x240410, 255];
    const F = new Truong(m.w, m.h);
    for (let i = 0; i < 6; i++)
      F.net(
        [Q(-10 + i * 4, -26), Q(-15 + i * 6 + bam(i, k) * 4, -33 - bam(k, i) * 9 - k * 2)],
        (t) => 4.6 * (1 - t) + 0.4,
        (t) => 1 - t * 0.6,
      );
    // ngón cái ở phía trong, thấp và choãi; bốn ngón dài, giữa dài nhất
    const NG = [
      [[-13, -15], [-25, -10], -0.4, 4.6],
      [[-13, -1], [-15, 13], -0.05, 4.4],
      [[-4, 1], [-2, 17], 0.02, 4.6],
      [[5, 0], [10, 14], -0.03, 4.4],
      [[13, -4], [21, 6], -0.13, 3.8],
    ];
    NG.forEach(([goc, khop, lui, r], i) => {
      const c = doi(nx, ny, G - 0.1 + lui, R[i]);
      const A = Q(...goc);
      const B = Q(...khop);
      net(n, [B, c], (t) => r - 0.3 - t * 1.1, [[0.62, 0xb83440, 255], [0.3, 0x842034, 255], VIEN]);
      net(n, [A, B], (t) => r + 0.5 - t * 0.4, [[0.62, 0x9c2838, 255], [0.3, 0x842034, 255], VIEN]);
      n.do(new Truong(m.w, m.h).cham(...B, 2.3, 1), [[0, 0xdc6460, 255]]);
      const h = Math.atan2(c[1] - B[1], c[0] - B[0]);
      net(
        n,
        [doi(...c, h, -1), doi(...c, h, 4), doi(...c, h + 0.25, 9)],
        (t) => 2.7 * (1 - t) + 0.4,
        [
          [0.35, 0xf4dcc0, 255],
          [0, 0x3c1c14, 255],
        ],
      );
    });
    mang(
      n,
      [
        Q(-8, -44),
        Q(-8, -28),
        Q(-15, -19),
        Q(-17, -4),
        Q(-9, 3),
        Q(0, 4),
        Q(10, 2),
        Q(17, -4),
        Q(14, -17),
        Q(8, -28),
        Q(8, -44),
      ],
      DA,
      0x240410,
    );
    // gân mu bàn tay toả từ cổ tay tới khớp, khớp gồ sáng
    for (const [u, v] of [
      [-11, -2],
      [-3, 0],
      [5, -1],
      [12, -5],
    ]) {
      net(n, [Q(u * 0.35, -23), Q(u, v - 3)], () => 0.8, [[0, 0x3c0818, 235]]);
      n.do(new Truong(m.w, m.h).cham(...Q(u, v), 2.5, 1), [
        [0.4, 0xdc6460, 255],
        [0, 0xb83440, 255],
      ]);
    }
    const a = k === 4 ? 0.55 : 1;
    m.do(F, HUYET, a);
    dan(m, n, (x, y) => a * kep(((x - O[0]) * -sin(g0) + (y - O[1]) * cos(g0) + 36) / 14));
  }
  return m;
}

/** HU-84 Phật Hỏa Hàng Ma: BÀN TAY dựng trên toà sen, giữa lòng bàn tay cháy ngọn đèn vàng; đốm lửa bắn sang tà vật, bám da thiêu DẦN TỪ NGOÀI VÀO. */
function phatHoaHangMa(k, nguoi = true) {
  const m = new Man(116, 144);
  const mo = [0.8, 1, 1, 1, 1, 1, 0.8, 0.32][k];
  const [hx, hy] = [36, 78];
  const VANG = [
    [0.7, 0xfffce0, 255],
    [0.42, 0xffe070, 255],
    [0.18, 0xf0a020, 255],
    [0, 0xa05c10, 255],
  ];
  // hào quang: vòng tròn mảnh + tia ngắn
  if (k >= 1 && k <= 6) {
    const r = [0, 27, 31, 34, 34, 34, 34][k];
    net(m, cung(hx, hy - 14, min(r, 31), r, 0, PI * 2), () => 1.1, [[0, 0xffe89c, 240]], mo);
    for (let i = 0; i < 12; i++)
      if (abs(cos(i * 0.5236)) < 0.8 && (i + k) % 2)
        net(
          m,
          [
            [hx + cos(i * 0.5236) * 33, hy - 14 + sin(i * 0.5236) * (r + 3)],
            [hx + cos(i * 0.5236) * 37, hy - 14 + sin(i * 0.5236) * (r + 9)],
          ],
          (t) => 1.3 - t,
          [[0, 0xffe070, 245]],
          mo,
        );
  }
  // toà sen: hàng sau ở sau tay, hàng trước che cổ tay
  const sen = (hang) => {
    for (const [N, r, y, c, d] of [
      [7, 27, 118, 0xf4b4c4, 0xe07c9c],
      [7, 24, 124, 0xffe0e8, 0xf4a0b8],
    ].slice(hang, hang + 1))
      for (let i = 0; i < N; i++) {
        const u = (i - (N - 1) / 2) / ((N - 1) / 2);
        const x = hx + u * r * 0.86;
        const g = -PI / 2 + u * 0.75;
        const Q = (a, b) => doi(...doi(x, y + 4, g, a), g + PI / 2, b);
        mang(
          m,
          [Q(0, 0), Q(8, -6), [...Q(20, 0), 1], Q(8, 6)],
          (a, b) => (b < y - 6 ? d : c),
          0x943c5c,
          255 * mo,
        );
      }
  };
  sen(0);
  // bàn tay dựng: bốn ngón khép, ngón cái, lòng bàn tay hướng người xem
  if (k <= 6) {
    const n = new Man(m.w, m.h);
    const DA = [
      [0.5, 0xffdc94, 255],
      [0.24, 0xe8ac50, 255],
      [0, 0x7c4814, 255],
    ];
    const y = hy - (k === 0 ? -8 : 0);
    net(
      n,
      [
        [hx, y + 40],
        [hx, y + 16],
      ],
      () => 10,
      DA,
    );
    for (const [u, L] of [
      [-11.4, 23],
      [-3.9, 30],
      [3.8, 28],
      [11, 20],
    ])
      net(
        n,
        [
          [hx + u, y - 4],
          [hx + u * 1.1, y - 10 - L],
        ],
        (t) => 4.6 - t * 0.9,
        DA,
      );
    net(n, cong([hx - 11, y + 14], [hx - 23, y + 4], [hx - 21, y - 12]), (t) => 5 - t * 1.4, DA);
    mang(
      n,
      [
        [hx - 15, y - 7],
        [hx, y - 9],
        [hx + 15, y - 7],
        [hx + 16, y + 8],
        [hx + 10, y + 21],
        [hx - 10, y + 21],
        [hx - 16, y + 8],
      ],
      (a, b, e) => (e < 3 ? 0xe8ac50 : 0xffdc94),
      0x7c4814,
    );
    for (const ds of [
      cong([hx - 12, y + 1], [hx, y - 4], [hx + 13, y - 1]),
      cong([hx - 5, y - 4], [hx - 11, y + 6], [hx - 6, y + 18]),
    ])
      net(n, ds, () => 0.7, [[0, 0xc07c30, 255]]);
    dan(m, n, () => (k === 0 ? 0.6 : 1) * (k === 6 ? 0.75 : 1));
  }
  sen(1);
  // ngọn đèn trong lòng bàn tay
  if (k >= 1 && k <= 6) {
    const T = new Truong(m.w, m.h);
    ngon(
      T,
      hx,
      hy + 9,
      [0, 13, 23, 27, 25, 27, 17][k],
      [0, 4, 6.6, 7.4, 7, 7.4, 5][k],
      sin(k * 2) * 3,
    );
    m.do(T, VANG, mo);
  }
  // đốm lửa bay sang
  if (k === 2 || k === 3) {
    const T = new Truong(m.w, m.h);
    for (let i = 0; i < 4; i++) {
      const t = (k === 2 ? 0.34 : 0.78) - i * 0.11;
      const [x, y] = cong([hx + 12, hy], [66, hy - 34], [88, hy - 6], undefined, 40)[
        floor(max(0, t) * 40)
      ];
      T.net(
        [
          [x - 7, y + 1],
          [x, y],
        ],
        (q) => (4.8 - i) * (0.3 + q * 0.7),
      );
    }
    m.do(T, VANG);
  }
  // tà vật: con quỷ nhỏ đen có sừng; lửa ăn từ ngoài vào
  const an = [0, 0, 0, 0.12, 0.36, 0.62, 0.86, 1][k];
  if (k < 7) {
    const [x, y] = [90, 104];
    const n = new Man(m.w, m.h);
    const TOI = (a, b) => (nhieu(a / 4, b / 4, 6) > 0.6 ? 0x4c3c64 : 0x2c2440);
    for (const s of [-1, 1]) {
      net(
        n,
        cong([x + s * 7, y - 34], [x + s * 13, y - 42], [x + s * 9, y - 52]),
        (t) => 3.2 * (1 - t) + 0.6,
        [
          [0.3, 0x8c7ca4, 255],
          [0, 0x140c24, 255],
        ],
      );
      net(
        n,
        cong(
          [x + s * 9, y - 12],
          [x + s * 19, y - 20 - (k > 2 ? 8 : 0)],
          [x + s * 20, y - 30 - (k > 2 ? 10 : 0)],
        ),
        (t) => 4 - t,
        [
          [0.3, 0x3c3054, 255],
          [0, 0x140c24, 255],
        ],
      );
      net(
        n,
        [
          [x + s * 5, y + 12],
          [x + s * 7, y + 26],
        ],
        () => 4,
        [
          [0.3, 0x2c2440, 255],
          [0, 0x140c24, 255],
        ],
      );
    }
    mang(
      n,
      [
        [x - 9, y - 16],
        [x + 9, y - 16],
        [x + 13, y + 4],
        [x + 9, y + 18],
        [x - 9, y + 18],
        [x - 13, y + 4],
      ],
      TOI,
      0x140c24,
    );
    mang(
      n,
      [
        [x, y - 38],
        [x + 11, y - 32],
        [x + 10, y - 20],
        [x, y - 13],
        [x - 10, y - 20],
        [x - 11, y - 32],
      ],
      TOI,
      0x140c24,
    );
    // khoảng cách từ mép vào: đo bằng ô rỗng gần nhất
    const co = (a, b) =>
      a >= 0 && b >= 0 && a < m.w && b < m.h && n.data[(floor(b) * m.w + floor(a)) * 4 + 3] > 0;
    const sau = (a, b) => {
      for (let r = 1; r < 14; r++)
        for (let i = 0; i < 12; i++)
          if (!co(a + cos(i * 0.5236) * r, b + sin(i * 0.5236) * r)) return r;
      return 14;
    };
    // bản cho game không vẽ tà vật: lửa liếm quanh quái thật
    if (nguoi)
      m.to((a, b) => {
        if (!co(a, b)) return null;
        const i = (floor(b) * m.w + floor(a)) * 4;
        const d = sau(a, b) / 13 + (nhieu(a / 4, b / 4, 9) - 0.5) * 0.14;
        if (an && d < an - 0.12) return null;
        if (an && d < an) return [d < an - 0.05 ? 0xf0a020 : 0xffe070, 255];
        return [(n.data[i] << 16) | (n.data[i + 1] << 8) | n.data[i + 2], 255];
      });
    if (nguoi && k < 6) for (const s of [-4, 4]) m.sao(x + s, y - 26, 1, 0xf43c3c, 0xffd4c4);
    // lửa nhỏ liếm quanh
    if (k >= 3) {
      const T = new Truong(m.w, m.h);
      for (let i = 0; i < 11; i++) {
        const g = i * 0.571;
        const c = 1 - an * 0.62;
        ngon(
          T,
          x + cos(g) * 17 * c,
          y - 6 + sin(g) * 31 * c,
          11 + bam(i, k) * 8,
          2.8,
          sin(i + k) * 3,
        );
      }
      m.do(T, VANG, k === 6 ? 0.8 : 1);
    }
  } else
    for (let i = 0; i < 12; i++)
      m.sao(76 + bam(i, 1) * 30, 62 + bam(i, 2) * 58, i % 3 ? 0 : 1, 0x6c5c74, 0x3c3048, 210);
  return m;
}

/** HU-85 Huyết Mang Phá Giáp: SỢI MANG ĐỎ từ đầu ngón đâm xuyên GIÁP TRỤ như kim qua lụa, khâu qua khâu lại; sợi rút một cái giáp bung vảy. */
function huyetMangPhaGiap(k, nguoi = true) {
  const m = new Man(116, 132);
  const [nx, ny] = [6, 66];
  const mo = [1, 1, 1, 1, 1, 1, 0.8, 0.32][k];
  const [gx, gy] = [73, 66];
  const SOI = [
    [0.55, 0xffe0d0, 255],
    [0.2, 0xff2c3c, 255],
    [0, 0x9c0420, 255],
  ];
  // giáp: vai, thân vảy lá xếp hàng, đai
  const vay = [];
  for (let j = 0; j < 5; j++)
    for (let i = 0; i < 5; i++) vay.push([gx - 16 + i * 8, gy - 21 + j * 7.6, i, j]);
  // hai tà giáp loe, tách giữa
  for (const s of [-1, 1])
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 3; i++)
        // không có người mặc thì hai tà khép lại thành vạt áo, không xoè như đôi chân
        vay.push([
          gx + s * (nguoi ? 8 + i * 7.2 + j * 3.6 : 4 + i * 7.6 + j * 0.9),
          gy + 26 + j * 7.4,
          i + (s > 0 ? 3 : 0),
          j + 5,
        ]);
  const LO = [
    [gx - 12, gy - 18],
    [gx + 12, gy - 8],
    [gx - 12, gy + 4],
    [gx + 14, gy + 26],
    [gx - 14, gy + 38],
  ];
  const roi = k >= 6 ? k - 5 : 0;
  const nua = k === 5 ? 1.5 : 0;
  // bản cho game chỉ giữ TẤM GIÁP vảy (thứ bị phá): không mũ, không mặt, không cánh tay
  if (nguoi && !roi) {
    // mũ trụ có chòm lông đỏ
    net(m, cong([gx, gy - 54], [gx + 4, gy - 66], [gx + 16, gy - 56]), (t) => 3.4 * (1 - t) + 0.8, [
      [0.4, 0xf4584c, 255],
      [0, 0x5c0c18, 255],
    ]);
    mang(
      m,
      [
        [gx - 11, gy - 33, 1],
        [gx - 12, gy - 43],
        [gx - 5, gy - 52],
        [gx + 5, gy - 52],
        [gx + 12, gy - 43],
        [gx + 11, gy - 33, 1],
        [gx + 6, gy - 38],
        [gx - 6, gy - 38],
      ],
      (x, y) => (y > gy - 44 && y < gy - 41 ? 0xe8c468 : x < gx - 3 ? 0xb4c4dc : 0x647890),
      0x141c2c,
    );
    mang(
      m,
      [
        [gx - 7, gy - 39],
        [gx + 7, gy - 39],
        [gx + 6, gy - 31],
        [gx - 6, gy - 31],
      ],
      0x10141c,
    );
  }
  if (!roi) {
    // vai hổ, bao tay
    for (const s of [-1, 1]) {
      if (nguoi)
        net(
          m,
          [
            [gx + s * 27, gy - 18],
            [gx + s * 38, gy],
          ],
          (t) => 5.6 - t * 1.2,
          [
            [0.45, 0x647890, 255],
            [0.2, 0x4c5c78, 255],
            [0, 0x141c2c, 255],
          ],
        );
      for (const t of nguoi ? [0.35, 0.65, 0.95] : [])
        net(
          m,
          [
            [gx + s * (22 + t * 12), gy - 14 + t * 19],
            [gx + s * (30 + t * 11), gy - 21 + t * 19],
          ],
          () => 0.8,
          [[0, 0xe8c468, 255]],
        );
      mang(
        m,
        [
          [gx + s * 13, gy - 31],
          [gx + s * 25, gy - 32],
          [gx + s * 34, gy - 22],
          [gx + s * 30, gy - 12],
          [gx + s * 18, gy - 18],
        ],
        (x, y, e) => (e < 2.4 ? 0xe8c468 : 0x4c5c78),
        0x141c2c,
      );
    }
    mang(
      m,
      [
        [gx - 14, gy - 31],
        [gx, gy - 27],
        [gx + 14, gy - 31],
        [gx + 21, gy - 14],
        [gx + 19, gy + 18],
        [gx - 19, gy + 18],
        [gx - 21, gy - 14],
      ],
      0x2c3448,
      0x141c2c,
    );
  }
  for (const [x, y, i, j] of vay) {
    const b = bam(i, j);
    if (roi === 2 && b > 0.6) continue;
    const g = roi ? (b - 0.5) * 5 * roi : 0;
    const s = x < gx ? -1 : 1;
    const u = min(109, x + (roi ? s * (3 + b * 9) * roi * 0.6 : s * nua * (1 + j * 0.2)));
    const v = min(122, y + (roi ? (b * 12 - 7) * roi + roi * roi * 6 : 0));
    const Q = (a, c, q) => [u + a * cos(g) - c * sin(g), v + a * sin(g) + c * cos(g), q];
    mang(
      m,
      [Q(-3.6, -4.6, 1), Q(3.6, -4.6, 1), Q(3.6, 2.4), Q(0, 5.4), Q(-3.6, 2.4)],
      (a, c, e) => (e < 1.6 && a < u ? 0xd4e0f0 : a < u + 0.6 ? 0x94a8c4 : 0x647890),
      0x1c2438,
      255 * mo,
      0.8,
    );
  }
  if (!roi) {
    mang(
      m,
      [
        [gx - 21, gy + 14],
        [gx + 21, gy + 14],
        [gx + 21, gy + 20],
        [gx - 21, gy + 20],
      ],
      (x) => (abs(x - gx) < 5 ? 0xffe89c : 0xb03c34),
      0x3c1414,
    );
  }
  // ngón tay chỉ
  if (k <= 5) {
    const n = new Man(m.w, m.h);
    const DA = [
      [0.3, 0xf4c8a0, 255],
      [0, 0x6c3c2c, 255],
    ];
    net(
      n,
      [
        [nx - 4, ny + 3],
        [nx + 8, ny + 3],
      ],
      () => 7.5,
      DA,
    );
    net(
      n,
      [
        [nx + 8, ny - 1],
        [nx + 21, ny - 1],
      ],
      (t) => 3.6 - t * 0.9,
      DA,
    );
    for (let i = 0; i < 3; i++)
      net(
        n,
        cong([nx + 9, ny + 3 + i * 3], [nx + 15, ny + 3 + i * 3], [nx + 11, ny + 6 + i * 2.4]),
        () => 2.4,
        DA,
      );
    dan(m, n, (x) => kep((x - 1) / 6));
    if (k === 0) giot(m, nx + 24, ny - 1, 3.2, 0, 1);
  }
  // sợi mang: bay tới, xuyên, khâu qua các lỗ (đoạn sau giáp vẽ mờ)
  const goc = [nx + 21, ny - 1];
  if (k === 1) net(m, cong(goc, [38, ny - 9], [gx - 21, LO[0][1]]), (t) => 1.1 + t * 0.7, SOI);
  if (k >= 2 && k <= 5) {
    const so = [0, 0, 2, 4, 5, 5][k];
    const keo = k === 5 ? 0 : 1;
    net(m, cong(goc, [40, ny - 14 * keo], LO[0]), () => 1.7, SOI);
    for (let i = 1; i < so; i++) {
      const [a, b] = [LO[i - 1], LO[i]];
      const x = i % 2 ? 114 : 40;
      // vòng chỉ lượn ra ngoài mép giáp rồi quay lại
      net(
        m,
        keo ? cong(a, [x * 0.5 + b[0] * 0.5, a[1] - 5], [x, (a[1] + b[1]) / 2], b) : [a, b],
        () => 1.6,
        SOI,
      );
    }
    for (let i = 0; i < so; i++) {
      const [x, y] = LO[i];
      for (let q = 0; q < 5; q++)
        net(m, [[x, y], doi(x, y, q * 1.2566 + i, k === 5 ? 9 : 5)], () => 0.8, [
          [0, 0x140408, 255],
        ]);
      m.do(new Truong(m.w, m.h).cham(x, y, 2.6, 1), [
        [0.3, 0xffe0d0, 255],
        [0, 0xff2c3c, 255],
      ]);
      if (k >= 3) giot(m, x, y + 8 + bam(i, k) * 7, 1.9, PI / 2, 1);
    }
    // đầu kim
    const d = LO[so - 1];
    if (k < 5)
      net(m, [d, [d[0] + (so % 2 ? -1 : 1) * 15, d[1] + 5]], (t) => 2.2 * (1 - t) + 0.3, SOI);
  }
  if (k >= 6)
    for (let i = 0; i < 9; i++)
      giot(m, gx - 26 + i * 7, gy - 8 + bam(i, 3) * 44 + (k - 6) * 9, 1.8 + bam(i, 4), PI / 2, mo);
  return m;
}

export const HU_HOA_2 = {
  "HU-79": {
    w: 116,
    h: 124,
    so_khung: 8,
    neo: [6, 62],
    ve: xichViem,
    chu_thich:
      "Xích Viêm (Hỏa, cone): VẼ RIÊNG: ấn đồng núm thú đóng một dấu chu sa giữa không trung, dấu cháy lên nhả ra quả cầu lửa xoáy bay tới nổ tung",
  },
  "HU-80": {
    w: 116,
    h: 164,
    so_khung: 8,
    neo: [6, 82],
    dung: true,
    ve: chucAnhDaoHong,
    chu_thich:
      "Chúc Ảnh Dao Hồng (Hỏa, cone): VẼ RIÊNG: cặp nến đỏ đắp rồng phượng vàng, lụa kết nơ giăng như hỷ đường; lửa lay lắt rồi tắt, hai làn khói quấn nhau",
  },
  "HU-81": {
    w: 104,
    h: 124,
    so_khung: 8,
    neo: [6, 62],
    ve: hoaDuocNo,
    chu_thich:
      "Hỏa Dược Nổ (Hỏa, cone): VẼ RIÊNG: ống tre ba đốt nhồi thuốc, ngòi cháy ngắn dần; nổ chớp trắng, nan tre văng, sóng âm răng cưa dội ra, khói vòng",
  },
  "HU-82": {
    w: 112,
    h: 132,
    so_khung: 8,
    neo: [6, 66],
    dung: true,
    ve: quyHoaPheHon,
    chu_thich:
      "Quỷ Hỏa Phệ Hồn (Hỏa, cone): VẼ RIÊNG: bãi tha ma bia nghiêng, năm đốm ma trơi xanh mặt quỷ lượn tới ngoạm hồn, để lại vệt băng lạnh trên đường bay",
  },
  "HU-83": {
    w: 116,
    h: 144,
    so_khung: 8,
    neo: [6, 72],
    ve: maTraoPheHuyet,
    chu_thich:
      "Ma Trảo Phệ Huyết (Hỏa, cone): VẼ RIÊNG: bàn tay quỷ năm ngón bốc lửa máu quét một vòng cung, để lại năm vệt cháy; vệt bùng lại và ứa máu nhiều lượt",
  },
  "HU-84": {
    w: 116,
    h: 144,
    so_khung: 8,
    neo: [6, 72],
    dung: true,
    ve: phatHoaHangMa,
    u: {
      ten: "bản cho game: bỏ người mẫu",
      ve: (k) => phatHoaHangMa(k, false),
      chu_thich:
        "Như bản T nhưng KHÔNG vẽ sẵn tà vật (trong game quái thật đứng ở đó): bàn tay trên toà sen bắn đốm lửa, lửa liếm quanh rồi khép dần vào trong",
    },
    chu_thich:
      "Phật Hỏa Hàng Ma (Hỏa, cone): VẼ RIÊNG: bàn tay dựng trên toà sen, lòng tay cháy ngọn đèn vàng; lửa bắn sang tà vật, thiêu dần từ ngoài vào trong",
  },
  "HU-85": {
    w: 116,
    h: 132,
    so_khung: 8,
    neo: [6, 66],
    ve: huyetMangPhaGiap,
    u: {
      ten: "bản cho game: bỏ người mẫu",
      ve: (k) => huyetMangPhaGiap(k, false),
      chu_thich:
        "Như bản T nhưng KHÔNG vẽ sẵn người mặc giáp: chỉ còn tấm giáp vảy hiện lên trước quái thật, sợi mang đỏ khâu xuyên rồi giáp bung từng lá",
    },
    chu_thich:
      "Huyết Mang Phá Giáp (Hỏa, cone): VẼ RIÊNG: sợi mang đỏ từ đầu ngón tay khâu xuyên qua giáp vảy như kim qua lụa; rút chỉ thì giáp bung từng lá",
  },
};
