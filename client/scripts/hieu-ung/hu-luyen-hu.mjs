// HIỆU ỨNG RIÊNG TỪNG CHIÊU, 35 chiêu còn thiếu, LÔ 3 (#2870): sáu chiêu Luyện Hư (bậc 6), HU-106 .. HU-111. Quy ước như `hu-hoa-than.mjs`, thêm:
//  - KHÔNG vẽ thân người / quái trúng đòn: mục tiêu thật phải hiện qua (góp ý B ở #2872).
//  - Vùng trên đất: nền phủ rộng để TRONG (alpha <= 115, trần độ đục 0,45 ở `docs/THANG_HAO_NHOANG.md` mục 4), chỉ viền và vật dựng là đặc.
// HU-106 tầm thật 140 px vẽ ở 0,85 tầm cho vừa trần 0,8 MB, game phóng lên. Tất định.
import { QUY_XA_MOI } from "./hu-rong-ran-2.mjs";
import {
  bac3,
  bam,
  cong,
  cung,
  doi,
  em,
  gay,
  kep,
  khuc,
  Man,
  mang,
  net,
  nhieu,
  Truong,
} from "./but.mjs";

const { PI, cos, sin, hypot, max, min, floor, abs, atan2 } = Math;
const TAU = PI * 2;
/** Độ mờ theo nấc: chuyển tiếp có bậc như nét pixel, và ảnh nén nhỏ hơn nhiều so với dải mịn. */
export const nac = (a, n = 32) => Math.round(a / n) * n;

/** HU-106 Cương Phong Liệt Không: một sợi gió cứng như đao xé KHÔNG TRUNG thành ba nhát chéo, trong vết rách thấy trời sao; mép vỡ như gương, nắm lông chim bay lả tả. */
function cuongPhongLietKhong(k) {
  const m = new Man(126, 190);
  const [nx, ny] = [5, 95];
  const mo = [1, 1, 1, 1, 1, 1, 0.8, 0.38][k];
  // ba vết rách nối nhau ra xa, vết sau dài và rộng hơn
  const V = [
    { a: [24, ny - 27], b: [44, ny + 29], W: 4.4, mo: [0, 0.5, 1, 1, 0.9, 0.6, 0.3, 0.1] },
    { a: [47, ny - 52], b: [76, ny + 54], W: 6.6, mo: [0, 0, 0.5, 1, 1, 0.85, 0.5, 0.2] },
    { a: [76, ny - 82], b: [112, ny + 82], W: 9, mo: [0, 0, 0, 0.5, 1, 1, 0.7, 0.3] },
  ];
  // sợi gió: nét thép từ tay tới vết đang mở
  if (k <= 4)
    for (let i = 0; i < 7; i++) {
      const g = (i / 6 - 0.5) * 1.25;
      const L = [22, 44, 74, 104, 112][k] * (0.75 + bam(i, k) * 0.25);
      const a = doi(nx, ny, g, max(8, L - 42));
      net(m, [a, doi(nx, ny, g + 0.03, L)], (t) => 0.4 + t * 1.5, [
        [0.5, 0xffffff, 240],
        [0, 0x8ca8c8, 190],
      ]);
    }
  if (k === 0)
    net(m, cung(nx + 6, ny, 9, 15, -1.2, 1.2), (t) => 0.5 + sin(PI * t) * 2.6, [
      [0.5, 0xffffff, 255],
      [0, 0x7c9cc4, 240],
    ]);
  V.forEach(({ a, b, W, mo: M }, v) => {
    const o = M[k];
    if (!o) return;
    const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
    const L = hypot(dx, dy);
    const [c, s] = [dx / L, dy / L];
    const gap = (u, ben) => {
      const i = floor(u / 7);
      const f = u / 7 - i;
      const r = (j) => 0.55 + bam(j, v, ben + 5) * 0.75;
      return W * o * sin(PI * kep(u / L)) ** 0.7 * (r(i) * (1 - f) + r(i + 1) * f);
    };
    m.to((x, y) => {
      const u = (x - a[0]) * c + (y - a[1]) * s;
      if (u < 0 || u > L) return null;
      // sống vết rách hơi cong theo quạt
      const n = -(x - a[0]) * s + (y - a[1]) * c + sin((PI * u) / L) * 5;
      const r = gap(u, n < 0 ? 0 : 1);
      const e = r - abs(n);
      if (e < -2.2) return null;
      if (e < -0.9) return [0x9cc4e8, 150 * mo];
      if (e < 0.5) return [0xffffff, 255 * mo];
      if (e < 1.7) return [0x7c8cd8, 250 * mo];
      const sao = bam(floor(x), floor(y), 3);
      if (sao > 0.972) return [sao > 0.988 ? 0xffffff : 0xfff0b8, 255 * mo];
      const may = nhieu(x / 7, y / 7, 4);
      return [may > 0.62 ? 0x4c3c98 : may > 0.45 ? 0x24286c : 0x0c1038, 245 * mo];
    });
    // mảnh không trung vỡ như gương, văng về phía trước
    const tuoi = k - 1 - v;
    if (tuoi >= 0 && tuoi < 5)
      for (let i = 0; i < 7 + v * 3; i++) {
        const u = (0.08 + 0.84 * bam(i, 21, v)) * L;
        const xa = 6 + tuoi * (3 + bam(i, 22, v) * 5);
        const [x, y] = [
          a[0] + c * u + s * xa,
          a[1] + s * u - c * xa * 0.4 + (bam(i, 23, v) - 0.5) * tuoi * 5,
        ];
        const z = 1.8 + bam(i, 24, v) * 3 - tuoi * 0.25;
        const g = bam(i, 25, v) * TAU + tuoi * 0.8;
        if (x > 120 || z < 1) continue;
        mang(
          m,
          [
            [...doi(x, y, g, z * 1.5), 1],
            [...doi(x, y, g + 2.2, z), 1],
            [...doi(x, y, g + 4, z), 1],
          ],
          (_x, w) => (w < y ? 0xffffff : 0xa4c8ec),
          null,
          245 * mo,
        );
      }
  });
  // lông chim: một nắm tung lên lúc đầu, rơi chao về sau
  for (let i = 0; i < 9; i++) {
    const g = (bam(i, 31) - 0.5) * 1.7;
    const [x, y] = doi(nx + 6, ny, g, (8 + bam(i, 32) * 26) * min(1, 0.4 + k * 0.3));
    const Y = y + k * k * (0.4 + bam(i, 33) * 0.5);
    const h = sin(k * 1.1 + i) * 0.8 + i;
    if (Y > 184) continue;
    net(
      m,
      cong(doi(x, Y, h, -4.5), doi(x, Y, h + 1.2, 1.6), doi(x, Y, h, 4.5)),
      (t) => 0.4 + sin(PI * t ** 0.8) * 1.7,
      [
        [0.4, 0xf8f4ec, 255],
        [0, 0x8c8478, 240],
      ],
      mo,
    );
  }
  return m;
}

/** HU-107 Thái Âm Hàn Vực (khung 2..5 lặp): mặt BĂNG NGUYÊN trong như gương soi VẦNG TRĂNG tròn, màn cực quang phất phơ sau lưng, cụm pha lê băng mọc quanh mép. */
function thaiAmHanVuc(k) {
  const m = new Man(160, 152);
  const [cx, cy, RX, RY] = [80, 102, 72, 42];
  const lan = [0.4, 0.8, 1, 1, 1, 1, 1, 1][k];
  const mo = [0.9, 1, 1, 1, 1, 1, 0.7, 0.32][k];
  const q = (((k + 2) % 4) / 4) * TAU;
  // cực quang: ba tấm màn dựng từ mép sau, chân sáng, ngọn tan
  const quang = [0, 0.45, 1, 1, 1, 1, 0.75, 0.4][k];
  if (quang)
    for (const [v, C, lech] of [
      [0, [0x8c78e8, 0xc4b4ff], 0],
      [1, [0x44c4c8, 0xb4fff0], 2.1],
      [2, [0x5ce4a4, 0xe0ffd8], 4.2],
    ])
      m.to((x, y) => {
        const u = (x - cx) / (RX * 0.96);
        if (abs(u) > 1) return null;
        const uon = sin(u * 5 + lech + q) * 5 + sin(u * 11 - q + lech) * 2;
        const day = cy - RY * 0.9 * (1 - u * u) ** 0.5 + uon - v * 7 + 4;
        const H = (30 + sin(u * 7 + lech * 2 - q) * 11) * quang * (1 - abs(u) ** 4);
        const t = (day - y) / H;
        if (t < 0 || t > 1) return null;
        const soi = sin(u * 60 + uon * 0.6 + v * 2) > 0 ? 1 : 0.55;
        return [t < 0.07 ? C[1] : C[0], (t < 0.07 ? 190 : nac(215 * (1 - t) ** 1.2 * soi)) * mo];
      });
  // mặt băng trong, vân nứt mảnh
  m.to((x, y) => {
    const g = atan2((y - cy) / RY, (x - cx) / RX);
    const d =
      hypot((x - cx) / RX, (y - cy) / RY) /
      (lan * (0.94 + nhieu(cos(g) * 4 + 9, sin(g) * 4 + 9, 2) * 0.1));
    if (d > 1) return null;
    if (d > 0.955) return [0xf4fdff, 235 * mo];
    if (d > 0.9)
      return nhieu(x / 2.5, y / 2, 7) > 0.45 ? [0xc4ecff, 190 * mo] : [0x5c9cd4, 112 * mo];
    const van = nhieu(x / 16 + 3, y / 5, 5);
    return [van > 0.6 ? 0xa8dcf8 : van > 0.4 ? 0x5c98d0 : 0x3c6cac, 100 * mo];
  });
  for (let i = 0; i < 11; i++) {
    const g = (i / 11) * TAU + 0.2;
    const r = 0.5 + bam(i, 41) * 0.12;
    const p = [cx + cos(g) * RX * r * lan, cy + sin(g) * RY * r * lan];
    const e = [cx + cos(g + 0.12) * RX * 0.9 * lan, cy + sin(g + 0.12) * RY * 0.9 * lan];
    net(m, gay(p, e, 5, 2.5, i + 5), () => 0.6, [[0, 0xdcf6ff, 170]], mo);
  }
  // trăng soi trong băng: đĩa dẹt gợn nhẹ theo vòng lặp, quầng mảnh quanh trăng
  const tr = [0, 0.6, 1, 1, 1, 1, 0.9, 0.7][k];
  if (tr) {
    m.to((x, y) => {
      const X = x - cx + sin(y * 0.4 + q) * 0.9;
      const d = hypot(X / (26 * tr), (y - cy - 1) / (15 * tr));
      if (d > 1) return null;
      const v = nhieu(X / 6 + 5, (y - cy) / 3.4 + 5, 11);
      return [d > 0.9 ? 0xffffff : v > 0.62 ? 0xb8c8ec : 0xf4f4ff, (d > 0.9 ? 220 : 150) * mo];
    });
    for (const r of [1.28, 1.5])
      net(
        m,
        cung(cx, cy + 1, 26 * r * tr, 15 * r * tr, 0, TAU, 90),
        () => 0.6,
        [[0, 0xf0f4ff, 130]],
        mo,
      );
  }
  // cụm pha lê sáu cạnh quanh mép: cụm sau trước, cụm trước sau
  const cao = [0, 0.5, 1, 1, 1, 1, 0.85, 0.7][k];
  if (cao)
    Array.from({ length: 10 }, (_, i) => {
      const g = -PI / 2 + ((i + 0.5) / 10) * TAU;
      return { i, x: cx + cos(g) * RX * lan * 0.97, y: cy + sin(g) * RY * lan * 0.97, g };
    })
      .sort((a, b) => a.y - b.y)
      .forEach(({ i, x, y, g }) => {
        if (k >= 6 && bam(i, 45) < (k - 5) * 0.33) return;
        for (const [u, h, w, ng] of [
          [-4.5, 0.55, 2.6, -0.35],
          [4.5, 0.65, 2.6, 0.3],
          [0, 1, 3.6, cos(g) * 0.25],
        ]) {
          const H = (13 + bam(i, 46) * 9) * h * cao;
          const T = (a, b) => [x + u + a + ng * b, y + 2 - b];
          mang(
            m,
            [
              [...T(-w, 0), 1],
              [...T(-w, H * 0.72), 1],
              [...T(0, H), 1],
              [...T(w, H * 0.72), 1],
              [...T(w, 0), 1],
            ],
            (X, Y) => {
              const b = y + 2 - Y;
              const a = X - x - u - ng * b;
              return a < -w * 0.3 ? 0xffffff : a < w * 0.35 ? 0xb8e4fc : 0x6cb0e4;
            },
            0x346cb0,
            250 * mo,
          );
        }
      });
  // bụi tuyết rơi, mỗi hạt đi trọn quãng trong một vòng lặp
  for (let i = 0; i < 18; i++) {
    const t = (((k + 2) % 4) / 4 + bam(i, 51)) % 1;
    const x = cx + (bam(i, 52) - 0.5) * RX * 1.7 + sin(t * TAU + i) * 3;
    const y = cy - 58 + bam(i, 53) * 40 + t * 46;
    if (k) m.sao(x, y, i % 4 ? 1 : 2, 0xc4ecff, 0xffffff, 240 * mo * sin(PI * t));
  }
  return m;
}

/** HU-108 Cửu Minh Truy Hồn: khung 0..3 đạo U QUANG kéo theo CHÍN VÒNG u minh xếp thành đường hầm (lặp); trúng (4..8) xuyên qua không dừng, chín vòng lần lượt nở ra rồi tắt. */
function cuuMinhTruyHon(k) {
  const m = new Man(176, 112);
  const [cx, cy] = [122, 56];
  const C = [0xf4e8ff, 0xa878f4, 0x5430a8, 0x1c0c40];
  const vong = (x, ry, day, a, sang, g0 = 0, g1 = TAU) => {
    const ds = cung(x, cy, ry * 0.36, ry, g0, g1, 80);
    net(m, ds, () => day + 1.1, [[0, C[3], 235]], a);
    net(
      m,
      ds,
      (t) => day * (0.75 + 0.25 * sin(t * TAU * 3)),
      [
        [0.55, sang ? C[0] : C[1], 255],
        [0, sang ? C[1] : C[2], 250],
      ],
      a,
    );
  };
  const muiTen = (x, a) => {
    // thân u quang: giọt dài nhọn hai đầu, lõi trắng tím
    net(
      m,
      [
        [x - 62, cy],
        [x + 16, cy],
      ],
      (t) => 9 * sin(PI * t ** 1.9) ** 0.9 + 0.3,
      [
        [0.72, 0xffffff, 255],
        [0.5, C[0], 255],
        [0.3, C[1], 250],
        [0.12, C[2], 240],
        [0, C[3], 225],
      ],
      a,
    );
  };
  if (k <= 3) {
    const pha = k / 4;
    for (let i = 9; i >= 0; i--) {
      const p = i + pha; // vòng trôi dần về đuôi, nhỏ đi và mờ đi
      if (p > 9) continue;
      const x = cx + 2 - p * 11.6;
      vong(x, 24 - p * 1.9, 1.25, kep(p + 0.15) * kep((9.2 - p) / 2.2), i % 2 === 0);
    }
    // tơ hồn uốn dọc đường hầm
    for (let i = 0; i < 4; i++)
      net(
        m,
        Array.from({ length: 40 }, (_, j) => {
          const t = j / 39;
          return [cx - t * 104, cy + sin(t * 9 - pha * TAU + (i * TAU) / 4) * (14 - t * 9)];
        }),
        (t) => 1.3 * (1 - t) + 0.3,
        [[0, i % 2 ? 0x7c54d0 : 0xc8a8ff, 175]],
      );
    muiTen(cx, 1);
    return m;
  }
  const j = k - 4;
  const mo = [1, 1, 1, 0.75, 0.36][j];
  // chín vòng nở lệch nhịp quanh điểm trúng: vòng ngoài đi trước; lòng vòng để trống
  for (let i = 8; i >= 0; i--) {
    const t = j * 0.3 + 0.1 - (8 - i) * 0.035;
    const r = (7 + i * 5.2) * em(0, 0.55, t);
    if (r < 3 || i < [0, 0, 0, 5, 6][j]) continue;
    // mỗi vòng đứt thành hai cung xoay lệch nhau: thấy được mục tiêu qua khe
    for (const n of [0, 1]) {
      const g = i * 0.8 + j * 0.35 + n * PI;
      vong(
        cx + (i - 4) * 6.4 * min(1, j * 0.5),
        r,
        i % 3 === 2 ? 1.5 : 0.9,
        mo,
        i % 2 === 0,
        g,
        g + 1.9,
      );
    }
  }
  if (j <= 2) muiTen(cx + 12 + j * 11, [1, 0.95, 0.6][j]);
  // lỗ xuyên + tơ hồn bị kéo theo hướng bay
  if (j >= 1)
    for (let i = 0; i < 6; i++) {
      const y = (i - 2.5) * 8;
      const L = min(33, (20 + bam(i, 3) * 24) * min(1, j * 0.6));
      net(
        m,
        Array.from({ length: 20 }, (_, q) => {
          const t = q / 19;
          return [
            cx + 13 + min(j, 2) * 3 + t * L,
            cy + y * (1 + t * 0.35) + sin(t * 7 + i + j) * 2.6 * t,
          ];
        }),
        (t) => 1.7 * (1 - t) + 0.3,
        [
          [0.5, C[0], 240],
          [0, C[1], 210],
        ],
        mo,
      );
    }
  if (j === 0)
    for (let i = 0; i < 16; i++) {
      const g = (i / 16) * TAU;
      net(
        m,
        [doi(cx, cy, g, 12), doi(cx, cy, g, 20 + bam(i, 9) * 16)],
        (t) => 1.8 * (1 - t) + 0.3,
        bac3(0xffffff, C[0], C[1]),
      );
    }
  for (let i = 0; i < j * 7; i++) {
    const [x, y] = doi(cx, cy, bam(i, 11) * TAU, 12 + bam(i, 12) * (14 + j * 9));
    m.sao(x, y, 1, C[1], C[0], 230 * mo);
  }
  return m;
}

/** HU-109 Quy Xà Hộ Thể: nước biển dồn lên kết thành MAI RÙA trong suốt úp quanh người, RẮN biển quấn một vòng dưới chân rồi ngóc đầu bên vai; đòn đánh vào chỉ gợn vân nước. */
/** `moi` = { w, ran(m, T, k, truoc, mo) }: bản U thay con rắn (`hu-rong-ran-2.mjs`); bỏ trống là bản T. */
function quyXaHoThe(k, moi = null) {
  const m = new Man(moi?.w ?? 144, 144);
  const [cx, dat] = [70, 128];
  const mo = [1, 1, 1, 1, 1, 1, 0.75, 0.36][k];
  const len = [0, 0.4, 0.85, 1, 1, 1, 1, 1][k]; // mai mọc từ chân lên
  const [RX, RY] = [44, 92];
  // sóng quanh chân: nửa sau trước
  const song = (truoc) => {
    const cao = [9, 15, 13, 9, 7, 7, 5, 3][k];
    for (let i = 0; i < 15; i++) {
      const g = (truoc ? 0 : PI) + ((i + 0.5) / 15) * PI;
      const [x, y] = [cx + cos(g) * 52, dat + sin(g) * 10];
      const h = cao * (0.7 + 0.5 * sin(i * 1.9 + k * 1.3)) * (truoc ? 1 : 0.85);
      mang(
        m,
        [
          [x - 6, y + 3],
          [x - 3, y - h * 0.55],
          [x + 3.5, y - h, 1],
          [x + 3, y - h * 0.4],
          [x + 6.5, y + 3],
        ],
        (_x, v) => (v < y - h * 0.55 ? 0xf0ffff : v < y ? 0x5cc4e0 : 0x2478b4),
        0x144c88,
        (truoc ? 245 : 190) * mo,
      );
    }
  };
  // mai rùa: vòm trứng, ô lục giác; lòng rất trong, gờ ô và viền sáng
  const O = 17;
  const oMai = (x, y) => {
    let [a, b, id] = [1e9, 1e9, 0];
    const v = (y - dat) / (O * 0.87);
    for (let r = floor(v) - 1; r <= floor(v) + 1; r++) {
      const l = r & 1 ? 0.5 : 0;
      const u = floor((x - cx) / O - l);
      for (let c = u - 1; c <= u + 2; c++) {
        const d = hypot(x - cx - (c + l) * O, y - dat - r * O * 0.87);
        if (d < a) [b, a, id] = [a, d, r * 31 + c];
        else if (d < b) b = d;
      }
    }
    return [b - a, id];
  };
  const mai = () => {
    const sau = k >= 6 ? k - 5 : 0;
    m.to((x, y) => {
      const v = (dat - y) / RY;
      const dinh = len < 1 ? len + sin(x * 0.45 + k) * 0.018 : 1; // lúc còn đang dâng: mép trên gợn sóng
      if (!len || v < -0.02 || v > dinh) return null;
      const w = RX * (1 - max(0, v) ** 2.4) ** 0.5;
      const e = w - abs(x - cx);
      if (e < 0) return null;
      const [khe, id] = oMai(x, y);
      if (sau && bam(id, 7) < sau * 0.34) return null;
      if (e < 1.6 || (len < 1 && v > dinh - 0.025)) return [0xe8ffff, 250 * mo];
      if (e < 4.2) return [x < cx ? 0x6cd4e8 : 0x2c88bc, 225 * mo];
      const chop = k >= 4 && k <= 5 && abs(hypot(x - cx - 22, y - dat + 58) - (k - 3) * 15) < 1.6;
      if (chop) return [0xffffff, 235 * mo];
      if (khe < 2) return [e < 15 ? 0xa8f0f4 : 0x7cd8e8, (e < 15 ? 225 : 120) * mo];
      return [x < cx ? 0x54bcd8 : 0x2c80b4, (e < 13 ? 105 : 44) * mo];
    });
  };
  // rắn: thân quấn quanh chân mai một vòng rưỡi rồi ngóc lên bên phải
  const dai = [0, 0.3, 0.62, 1, 1, 1, 1, 0][k];
  const T = Array.from({ length: 91 }, (_, i) => {
    const t = i / 90;
    if (t < 0.7) {
      const g = PI * 0.75 + (t / 0.7) * TAU * 1.12;
      return [cx + cos(g) * 50, dat - 6 - t * 26 + sin(g) * 11, sin(g) >= 0];
    }
    const s = (t - 0.7) / 0.3;
    const g0 = PI * 0.75 + TAU * 1.12;
    const [x0, y0] = [cx + cos(g0) * 50, dat - 24 + sin(g0) * 11];
    const p = [
      [x0, y0],
      [cx + 34, dat - 4],
      [cx + 70, dat - 36],
      [cx + 52 + sin(k * 1.2) * 2, dat - 74],
    ];
    const r = 1 - s;
    return [
      ...[0, 1].map(
        (c) =>
          r ** 3 * p[0][c] + 3 * r * r * s * p[1][c] + 3 * r * s * s * p[2][c] + s ** 3 * p[3][c],
      ),
      true,
    ];
  });
  const ran = (truoc) => {
    if (moi) return moi.ran(m, T.slice(0, floor(dai * 90) + (dai === 1)), k, truoc, mo);
    const n = floor(dai * 90);
    if (n < 3) return;
    let i = 0;
    while (i < n) {
      if (T[i][2] !== truoc) {
        i++;
        continue;
      }
      let e = i;
      while (e < n && T[e][2] === truoc) e++;
      const ds = T.slice(max(0, i - 1), e + 1);
      const [t0, t1] = [i / 90, e / 90];
      const r = (t) => {
        const u = t0 + (t1 - t0) * t;
        return 1.4 + 4.6 * min(1, u * 3) * (u > 0.86 ? 0.82 : 1);
      };
      net(m, ds, (t) => r(t) + 1.2, [[0, 0x0c2c3c, truoc ? 255 : 200]], mo);
      net(
        m,
        ds,
        r,
        [
          [0.66, 0xb4f0c0, truoc ? 255 : 190],
          [0.34, 0x3ca890, truoc ? 255 : 190],
          [0, 0x1c6470, truoc ? 255 : 190],
        ],
        mo,
      );
      if (truoc)
        for (let q = i; q < e; q += 3)
          m.do(new Truong(m.w, m.h).cham(T[q][0], T[q][1] - 1, 1.5, 1), [[0, 0xf0ffd8, 230]], mo);
      i = e;
    }
  };
  song(false);
  ran(false);
  mai();
  ran(true);
  if (dai === 1 && !moi) {
    // đầu rắn quay ra ngoài, lưỡi chẻ
    const [x, y] = T[90];
    mang(
      m,
      [
        [x - 6, y + 4],
        [x - 5, y - 5],
        [x + 3, y - 7],
        [x + 12, y - 2],
        [x + 13, y + 1, 1],
        [x + 4, y + 5],
      ],
      (_x, v) => (v > y + 1.5 ? 0xe4f4c8 : v < y - 3.5 ? 0xb4f0c0 : 0x3ca890),
      0x0c2c3c,
      255 * mo,
    );
    m.phu(x + 4, y - 3, 0xffe048, 255 * mo);
    m.phu(x + 5, y - 3, 0x0c1418, 255 * mo);
    if (k % 2) {
      net(
        m,
        [
          [x + 13, y + 1],
          [x + 18, y + 2],
        ],
        () => 0.7,
        [[0, 0xe83c54, 255]],
        mo,
      );
      net(
        m,
        [
          [x + 17, y + 2],
          [x + 20, y],
        ],
        () => 0.6,
        [[0, 0xe83c54, 255]],
        mo,
      );
      net(
        m,
        [
          [x + 17, y + 2],
          [x + 20, y + 4],
        ],
        () => 0.6,
        [[0, 0xe83c54, 255]],
        mo,
      );
    }
  }
  song(true);
  // giọt nước: lúc dâng bắn lên, lúc tan rơi xuống
  for (let i = 0; i < [6, 14, 12, 8, 10, 10, 26, 18][k]; i++) {
    const s = i % 2 ? 1 : -1;
    const x = cx + s * (k >= 6 ? bam(i, 61) * 48 : 40 + bam(i, 61) * 24);
    const y =
      k >= 6
        ? dat - 78 + bam(i, 62) * 60 + (k - 6) * 18
        : dat - 12 - ((bam(i, 62) * 70 + k * 11) % 78);
    net(
      m,
      [
        [x, y - 3],
        [x, y],
      ],
      (t) => 0.4 + t * 1.3,
      [
        [0.4, 0xf0ffff, 250],
        [0, 0x3c9ccc, 235],
      ],
      mo,
    );
  }
  return m;
}

/** HU-110 Ám Nguyệt Phược Hồn: VẦNG TRĂNG ĐEN mọc trên đầu địch rải ánh tối xuống; quầng bóng dưới chân mọc sáu dải bóng đen vươn lên khép hai bên, hai đai bóng thắt lại. */
function amNguyetPhuocHon(k) {
  const m = new Man(148, 168);
  const [cx, dat] = [74, 134];
  const mo = [1, 1, 1, 1, 1, 1, 0.75, 0.36][k];
  const len = [0.35, 0.7, 1, 1, 1, 1, 1, 1][k];
  const [ty, R] = [30 + (1 - len) * 14, 22 * (0.5 + len * 0.5)];
  // ánh trăng tối: chùm tia trong suốt có vạch dọc
  if (k >= 1)
    m.to((x, y) => {
      const t = (y - ty) / (dat - ty);
      if (t < 0.1 || t > 1) return null;
      if (k === 1 && t > 0.6) return null;
      const w = R * 0.8 + t * 30;
      const u = (x - cx) / w;
      if (abs(u) > 1) return null;
      const soi = sin(u * 17 + k * 0.7) * 0.5 + 0.5;
      return [soi > 0.6 ? 0x6c5cb8 : 0x2c2060, nac((34 + soi * 44) * (1 - abs(u) ** 3), 16) * mo];
    });
  // quầng bóng trên đất
  const r = [0.2, 0.55, 0.9, 1, 1, 1, 1, 1][k];
  m.to((x, y) => {
    const g = atan2((y - dat) / 17, (x - cx) / 56);
    const d =
      hypot((x - cx) / (56 * r), (y - dat) / (17 * r)) / (0.92 + 0.1 * sin(g * 9 + k * 0.8));
    if (d > 1) return null;
    if (d > 0.93) return [0xa890f0, 225 * mo];
    if (abs(d - 0.7) < 0.028) return [0x8c74e0, 190 * mo];
    return [0x140c34, 112 * mo];
  });
  // sáu dải bóng: từ mép quầng vươn lên, chụm về phía trên rồi thắt
  const vuon = [0, 0.15, 0.5, 0.9, 1, 1, 0.8, 0.45][k];
  const siet = [0, 0, 0, 0.3, 1, 0.85, 0.7, 0.5][k];
  if (vuon)
    for (const i of [3, 4, 5, 0, 1, 2]) {
      const g = 0.35 + (i / 6) * TAU;
      const goc = [cx + cos(g) * 44 * r, dat + sin(g) * 12 * r];
      const s = cos(g) > 0 ? 1 : -1;
      const nut = [cx - s * (6 - 21 * siet), dat - 40 - (i % 3) * 13];
      const ds = cong(
        goc,
        [goc[0] + s * (14 - siet * 10), goc[1] - 34],
        [cx + s * (36 - siet * 10), nut[1] + 10],
        nut,
        60,
      );
      const doan = khuc(ds, 0, vuon);
      net(m, doan, (t) => 4 * (1 - t * 0.72) + 0.8, [[0, 0x8c74e0, 225]], mo);
      net(
        m,
        doan,
        (t) => 3.1 * (1 - t * 0.75) + 0.4,
        [
          [0.5, 0x2c2058, 255],
          [0, 0x0c0820, 255],
        ],
        mo,
      );
    }
  // vòng thắt: hai đai bóng quanh chỗ giữ, lòng trống
  if (k >= 4)
    for (const [y, w] of [
      [dat - 44, 21],
      [dat - 66, 17],
    ]) {
      const ds = cung(cx, y, w, 4.6, 0, TAU, 70);
      net(m, ds, () => 2.4, [[0, 0xa890f0, 235]], mo);
      net(m, ds, () => 1.4, [[0, 0x140c30, 255]], mo);
    }
  // trăng đen: đĩa mực, quầng tím, gờ liềm sáng; vài vết lõm
  m.to((x, y) => {
    const d = hypot(x - cx, y - ty);
    if (d < R) {
      const liem = hypot(x - cx - R * 0.2, y - ty - R * 0.16);
      if (liem > R * 0.98) return [0xf0e8ff, 255 * mo];
      if (liem > R * 0.9) return [0x9c84e8, 255 * mo];
      return [nhieu(x / 5, y / 5, 9) > 0.64 ? 0x241848 : 0x0c081c, 255 * mo];
    }
    const g = atan2(y - ty, x - cx);
    const tia = 4 + 4 * abs(sin(g * 5 + k * 0.5)) + 2 * sin(g * 11 - k);
    if (d < R + 1.4) return [0xc8b4ff, 245 * mo];
    return d < R + tia ? [0x6c4cc8, nac(170 * (1 - (d - R) / (tia + 1))) * mo] : null;
  });
  // dơi bóng / tàn tối rơi quanh chùm sáng
  for (let i = 0; i < 12; i++) {
    const t = (bam(i, 71) + k * 0.13) % 1;
    const x = cx + (bam(i, 72) - 0.5) * (40 + t * 62);
    const y = ty + 24 + t * 82;
    if (k >= 1) m.sao(x, y, i % 3 ? 1 : 2, 0x9c84e8, 0xf0e8ff, 220 * mo * sin(PI * t));
  }
  return m;
}

/** HU-111 Phần Thiên Liệt Diễm (khung 2..5 lặp): LÒ ĐAN ba chân nghiêng ở mép sau trút dòng đá chảy xuống; mặt đất hoá ao dung nham trong đỏ, vành lửa cao sau thấp trước. */
function phanThienLietDiem(k) {
  const m = new Man(160, 156);
  const [cx, cy, RX, RY] = [80, 112, 70, 36];
  const lan = [0.12, 0.62, 1, 1, 1, 1, 1, 0.96][k];
  const mo = [1, 1, 1, 1, 1, 1, 0.72, 0.34][k];
  const q = ((k + 2) % 4) / 4;
  const luaNhon = (x, y, h, w, hat) => {
    // một lưỡi lửa: ba lớp lồng nhau, ngọn lắc theo vòng lặp
    const lac = sin(q * TAU + hat * 2.4) * w * 0.55;
    for (const [s, C] of [
      [1, 0xc02c14],
      [0.7, 0xff7c1c],
      [0.4, 0xffe078],
    ])
      mang(
        m,
        [
          [x - w * s, y + 1],
          [x - w * s * 0.85, y - h * s * 0.36],
          [x + lac * s, y - h * s, 1],
          [x + w * s * 0.75, y - h * s * 0.42],
          [x + w * s, y + 1],
          [x, y + 3],
        ],
        C,
        null,
        245 * mo,
      );
  };
  const vanh = Array.from({ length: 22 }, (_, i) => {
    const g = ((i + 0.5) / 22) * TAU;
    return { i, g, x: cx + cos(g) * RX * lan * 0.97, y: cy + sin(g) * RY * lan * 0.97 };
  }).sort((a, b) => a.y - b.y);
  const chay = [0.3, 0.8, 1, 1, 1, 1, 0.6, 0.3][k];
  const veVanh = (truoc) => {
    if (k === 0) return;
    for (const { i, g, x, y } of vanh) {
      if (sin(g) > 0 !== truoc) continue;
      if (k >= 6 && bam(i, 81) < (k - 5) * 0.32) continue;
      const cao = (truoc ? 13 : 27) + sin(q * TAU + i * 2.1) * 5 + bam(i, 82) * 8;
      luaNhon(x, y, cao * chay, 5.4, i);
    }
  };
  veVanh(false);
  // ao dung nham: nền trong, kẽ nóng sáng, mảng đá nguội trôi
  m.to((x, y) => {
    const d = hypot((x - cx) / (RX * lan), (y - cy) / (RY * lan));
    if (d > 1) return null;
    if (d > 0.96) return [0xffd860, 235 * mo];
    const v = nhieu(x / 9 + 4, y / 5 + 4, 13) + sin(q * TAU + x * 0.12 + y * 0.2) * 0.05;
    if (abs(v - 0.5) < 0.028) return [0xffe88c, 215 * mo];
    if (abs(v - 0.5) < 0.06) return [0xff9430, 160 * mo];
    return [v > 0.5 ? 0x8c2010 : 0xd84818, (v > 0.5 ? 112 : 104) * mo];
  });
  // dòng đá chảy từ miệng lò
  const [lx, ly] = [80, 40];
  const ng = [0, -0.5, -0.95, -0.95, -0.95, -0.95, -0.7, -0.4][k];
  const P = (u, v, n) => [lx + u * cos(ng) - v * sin(ng), ly + u * sin(ng) + v * cos(ng), n];
  if (k >= 1 && k <= 6) {
    const mieng = P(-11, -13);
    const day = [mieng[0] - 12, [0, 92, 106, 106, 106, 106, 106][k]];
    const ds = cong(mieng, [mieng[0] - 11, mieng[1] + 4], day);
    const doan = khuc(ds, k === 6 ? 0.45 : 0, 1);
    net(
      m,
      doan,
      (t) => 5 + t * 1.6 + sin(t * 12 - q * TAU) * 0.8,
      [
        [0.6, 0xfffbd0, 255],
        [0.34, 0xffc840, 255],
        [0.12, 0xff7c1c, 255],
        [0, 0xb02810, 245],
      ],
      mo,
    );
    for (let i = 0; i < 9; i++) {
      const t = (q + bam(i, 85)) % 1;
      const s = (bam(i, 86) - 0.5) * 2;
      m.sao(day[0] + s * 17 * t, day[1] - 15 * sin(PI * t), 1, 0xff9430, 0xfff4b0, 245 * mo);
    }
    net(
      m,
      cung(day[0], day[1] + 1, 13 + q * 7, 4.6 + q * 2, 0, TAU, 50),
      () => 1,
      [[0, 0xffe88c, 210 * (1 - q * 0.5)]],
      mo,
    );
  }
  // lò đan: bụng tròn đồng cổ, hai quai, ba chân, cửa lò hoa sen rực lửa
  {
    const [D, S, T] = [0x8c5c2c, 0xe0a850, 0x4c2c1c];
    for (const u of [-9, 0, 9])
      mang(
        m,
        [P(u - 2.4, 9, 1), P(u + 2.4, 9, 1), P(u + 1.6, 19, 1), P(u - 1.6, 19, 1)],
        D,
        T,
        255 * mo,
      );
    for (const s of [-1, 1])
      net(
        m,
        cong(P(s * 14, -8), P(s * 23, -13), P(s * 17, 0)),
        () => 1.7,
        [
          [0.4, S, 255],
          [0, T, 255],
        ],
        mo,
      );
    mang(
      m,
      [
        P(-11, -13, 1),
        P(11, -13, 1),
        P(12, -9, 1),
        P(17, -1),
        P(14, 9),
        P(0, 13),
        P(-14, 9),
        P(-17, -1),
        P(-12, -9, 1),
      ],
      (x, y) => {
        const u = (x - lx) * cos(ng) + (y - ly) * sin(ng);
        const v = -(x - lx) * sin(ng) + (y - ly) * cos(ng);
        if (v < -9.4) return S;
        if (abs(v - 6.5) < 0.8) return S;
        return u < -6 ? 0xc48c44 : u < 7 ? D : 0x6c4020;
      },
      T,
      255 * mo,
    );
    m.do(
      new Truong(m.w, m.h).cham(...P(0, -1), 5.4, 1),
      [
        [0.55, 0xfffbd0, 255],
        [0.25, 0xffb030, 255],
        [0, 0xc03810, 255],
      ],
      mo,
    );
    if (k === 0) luaNhon(lx, ly - 12, 18, 7, 3);
  }
  veVanh(true);
  // tàn lửa bốc lên theo vòng lặp
  for (let i = 0; i < 16; i++) {
    const t = (q + bam(i, 91)) % 1;
    const x = cx + (bam(i, 92) - 0.5) * RX * 1.8 * lan + sin(t * 6 + i) * 3;
    const y = cy + (bam(i, 93) - 0.5) * RY - t * 62;
    if (k && y > 5) m.sao(x, y, i % 4 ? 1 : 2, 0xff8c28, 0xfff0a0, 240 * mo * sin(PI * t));
  }
  return m;
}

const NGAY = "2026-12-25";
export const muc = (w, h, neo, ve, ten, y, them = {}) => ({
  w,
  h,
  so_khung: 8,
  ngay: NGAY,
  neo,
  ve,
  ten,
  chu_thich: `${ten}: VẼ RIÊNG${y}`,
  ...them,
});
export const HU_LUYEN_HU = {
  "HU-106": muc(
    126,
    190,
    [5, 95],
    cuongPhongLietKhong,
    "Cương Phong Liệt Không (Phong, fan)",
    ": gió cứng như đao xé không trung thành ba nhát chéo, trong vết rách thấy trời sao, mép vỡ như gương, lông chim lả tả",
  ),
  "HU-107": muc(
    160,
    152,
    [80, 102],
    thaiAmHanVuc,
    "Thái Âm Hàn Vực (Băng, zone)",
    ", khung 2-5 lặp: mặt băng trong soi vầng trăng tròn, màn cực quang phất phơ phía sau, pha lê băng mọc quanh mép",
    { pha: { lap: [2, 5] } },
  ),
  "HU-108": muc(
    176,
    112,
    [122, 56],
    cuuMinhTruyHon,
    "Cửu Minh Truy Hồn (Âm, bolt)",
    ", 4 khung bay + 5 khung trúng: đạo u quang kéo chín vòng u minh; trúng thì xuyên qua, chín vòng lần lượt nở rồi tắt",
    { so_khung: 9, pha: { bay: [0, 3], trung: [4, 8] } },
  ),
  "HU-109": muc(
    144,
    144,
    [70, 128],
    quyXaHoThe,
    "Quy Xà Hộ Thể (Thủy, self)",
    ": nước biển dâng kết thành mai rùa trong suốt úp quanh người, rắn biển quấn dưới chân ngóc đầu bên vai",
    { u: QUY_XA_MOI((k, moi) => quyXaHoThe(k, moi)) },
  ),
  "HU-110": muc(
    148,
    168,
    [74, 134],
    amNguyetPhuocHon,
    "Ám Nguyệt Phược Hồn (Âm, trap)",
    ": vầng trăng đen rải ánh tối xuống, quầng bóng dưới chân mọc sáu dải bóng vươn lên khép hai bên, đai bóng thắt lại",
  ),
  "HU-111": muc(
    160,
    156,
    [80, 112],
    phanThienLietDiem,
    "Phần Thiên Liệt Diễm (Hỏa, zone)",
    ", khung 2-5 lặp: lò đan nghiêng trút đá chảy, mặt đất hoá ao dung nham trong đỏ, vành lửa cao sau thấp trước",
    { pha: { lap: [2, 5] } },
  ),
};
