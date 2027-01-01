// Đại Thánh Viên (T-26, id `vien_lao_to`), 80x72: TRÙM Linh Viên Sơn. Cụ vượn già bằng quả đồi, ngồi thiền lâu tới mức lưng thành sườn núi: rêu cỏ phủ vai, một cây non mọc trên lưng, mày bạc che mắt, râu bạc dài chấm ngực, đom đóm linh khí bay quanh.
// Đánh: thọc tay nhổ tảng đá dưới đất, giơ qua đầu rồi đập vỡ trước mặt. Động tác riêng: SƠN HÀ CHẤN ĐỊA, giáng hai nắm đấm, đất nứt, măng đá và chồi cây trồi lên, cây trên lưng bung tán nở hoa.
import { bam, tong } from "../so-sanh-opus-56/net.mjs";
import { lop } from "./bon-chan.mjs";
import { phaThu } from "./trum-thu.mjs";
import { haiTay, tuTheVien, veVien, xuongVien } from "./xuong-vien.mjs";

const W = 80;
const H = 72;
const DAT = 63;
const PI = Math.PI;
const NAU = [0x20120c, 0x38221a, 0x543626, 0x745038, 0x94704e, 0xb8946a, 0xdcbc90];
const DA = [0x4c2a20, 0x844c38, 0xb47856, 0xd8a47c, 0xf4cca4];
const REU = [0x1c3c18, 0x32601e, 0x528a2c, 0x80b440, 0xb8dc68];
const BAC = [0x7c7c78, 0xb0b0a4, 0xdcdcd0, 0xfcfcf4];
const GO = [0x3c2414, 0x6c4424, 0x9c6c3c];
const HOA = [0xd8588c, 0xf890b4, 0xffd4e0];
const DAT_DA = [0x34343c, 0x56585c, 0x7c8080, 0xa4a8a0, 0xd0d4c8];
const LINH = [0x70c040, 0xc8f888, 0xffffff];

const SO_DO = {
  rong: W,
  dat: DAT,
  hong: [24, 46],
  than: 0.52,
  dai: 21,
  co: [14, -0.24],
  dui: [9, 9],
  tay: [14, 14.6],
  chanX: [19, 28.6],
  tayX: [44, 61],
  r: { hong: 11.4, bung: 13.6, vai: 12.4, so: 9.6, tay: 5.8, chan: 5.8 },
  saiDi: 11,
  saiChay: 17,
  truDi: 0.64,
  truChay: 0.36,
  nhac: 4,
  dong: {
    // thân nặng nhún theo từng bước chống tay, vai và mông thay nhau nhô lên
    di: (k, t) => ({
      y: -0.4 - 1.5 * Math.cos(t * 4 * PI),
      than: 0.1 * Math.sin(t * 4 * PI),
      dau: -0.09 * Math.sin(t * 4 * PI),
    }),
    chay: (k, t, p) => ({ y: p.y * 1.5, than: p.than * 1.4, dau: p.dau * 1.2 }),
    // bảng trúng đòn / chết chung của họ vượn, chỉ sửa tay để không che mặt
    trung: (k) => ({
      ...tuTheVien("trung", k, CHUNG),
      ...(k < 2 && { tay: [haiTay([19, 6], [23, 1]), haiTay([14, 16], [21, 12])][k] }),
    }),
    chet: (k) => ({
      ...tuTheVien("chet", k, CHUNG),
      ...(k === 0 && { tay: haiTay([18, 8], [22, 2]) }),
    }),
    danh: (k) =>
      [
        { x: -1, y: 1.6, than: -0.14, dau: -0.2, ham: 0.2, tay: haiTay([15, 24], [20, 23]) },
        { x: -3, y: 1, than: 0.02, dau: -0.1, ham: 0.6, tay: haiTay([17, 15], [22, 14]), da: 1 },
        { x: -5, y: 1.4, than: 0.34, dau: 0.12, ham: 1, tay: haiTay([-1, -15], [13, -16]), da: 1 },
        { x: -1, y: 2.4, than: -0.2, dau: -0.2, ham: 1, tay: haiTay([23, 14], [26, 12]), da: 2 },
        { x: -1, y: 2.8, than: -0.24, dau: -0.2, ham: 0.6, tay: haiTay([21, 18], [25, 15]), da: 3 },
        { x: -0.6, y: 0.8, than: -0.05, dau: -0.06, da: 4 },
      ][k],
    rieng: (k) =>
      [
        { x: -2, y: -0.4, than: 0.3, dau: 0.1, ham: 0.4, tay: haiTay([17, 7], [22, 5]) },
        { x: -4, y: 0.4, than: 0.44, dau: 0.2, ham: 1, tay: haiTay([-1, -18], [9, -19]), no: 0.1 },
        {
          x: 0,
          y: 2.6,
          than: -0.18,
          dau: -0.16,
          ham: 1,
          tay: haiTay([12, 23], [20, 22]),
          chan_: 1,
          no: 0.4,
        },
        {
          x: 0,
          y: 3,
          than: -0.22,
          dau: -0.12,
          ham: 1,
          tay: haiTay([12, 23], [20, 22]),
          chan_: 2,
          no: 0.8,
        },
        {
          x: 0,
          y: 2.2,
          than: -0.12,
          dau: 0,
          ham: 0.5,
          tay: haiTay([12, 23], [20, 22]),
          chan_: 3,
          no: 1,
        },
        { x: 0, y: 0.6, than: 0, dau: 0, chan_: 4, no: 0.6 },
      ][k],
  },
};

const CHUNG = { ...SO_DO, dong: {} };

const trong = (a, b) => a > 1 && a < W - 2 && b > 1 && b <= DAT + 1;
const pt = (v, a, b, c) => trong(a, b) && v.px(Math.floor(a), Math.floor(b), c);

/** Túm lông / râu nhọn từ `o` hướng `g`, dài `l`, nửa rộng `r`, uốn `uon`; `M` tối -> sáng. */
function tum(v, o, g, l, r, uon, M) {
  let [a, b] = o;
  let h = g;
  for (let j = 0; j < l; j += 0.6) {
    const q = r * (1 - (j / l) ** 1.6);
    for (let e = -q; e <= q; e += 0.6) {
      const [m, n] = [a - Math.sin(h) * e, b + Math.cos(h) * e];
      if (trong(m, n)) pt(v, m, n, M[e < -q * 0.3 ? 1 : e < q * 0.45 ? 3 : 2]);
    }
    a += Math.cos(h) * 0.6;
    b += Math.sin(h) * 0.6;
    h += uon;
  }
}

/** Tảng đá phủ rêu mặt trên. */
function tang(v, [cx, cy], r, xoay) {
  lop(v, (t) =>
    t.khoi(
      [
        [cx, cy, r],
        [cx + Math.cos(xoay) * r * 0.5, cy + Math.sin(xoay) * r * 0.4, r * 0.76],
        [cx - Math.cos(xoay) * r * 0.55, cy + Math.sin(xoay) * r * 0.3, r * 0.66],
      ],
      (a, b, s) => {
        const h = bam(Math.round(a - cx) >> 1, Math.round(b - cy) >> 1, 521);
        if (b < cy - r * 0.4 + h * 3) return tong(REU, s);
        return tong(DAT_DA, s * 0.95 + (h - 0.5) * 0.2);
      },
      { dinh: 0.3, day: 5 },
    ),
  );
}

/** Cây trên lưng: `no` 0 = cây non hai lá, 1 = tán tròn nở hoa; `heo` 0..1 = héo rụng lá. */
function cay(v, o, g, no, heo, lay) {
  const l = 7.4 + no * 3.6;
  const D = (d, w = 0) => [
    o[0] + Math.cos(g) * d - Math.sin(g) * w,
    o[1] + Math.sin(g) * d + Math.cos(g) * w,
  ];
  for (let d = -2; d <= l; d += 0.5) {
    const uon = Math.sin(d * 0.5) * 0.5 + (lay * d) / l;
    const r = 1.2 * (1 - d / (l + 6)) + no * 0.6;
    for (let e = -r; e <= r; e += 0.5)
      pt(v, ...D(d, uon + e), GO[e < -r * 0.2 ? 2 : e < r * 0.4 ? 1 : 0]);
  }
  if (no > 0.3) {
    const c = D(l + 1.6, lay);
    const R = 2.6 + no * 3.4;
    v.tan(
      [
        [c[0] - R * 0.8, Math.max(R * 0.7 + 3, c[1] + 1), R * 0.9, R * 0.7],
        [c[0] + R * 0.8, Math.max(R * 0.7 + 3, c[1] + 0.6), R * 0.9, R * 0.7],
        [c[0], Math.max(R * 0.8 + 3, c[1] - R * 0.4), R, R * 0.8],
      ],
      REU,
      { hat: 7, la: 2 },
    );
    if (no > 0.5)
      for (let i = 0; i < 13; i++) {
        const [a, b] = [
          c[0] + (bam(i, 522) - 0.5) * R * 3,
          c[1] - R * 0.2 + (bam(i, 523) - 0.5) * R * 1.8,
        ];
        if (!v.dac(Math.floor(a), Math.floor(b))) continue;
        pt(v, a, b, HOA[1 + (i % 2)]);
        pt(v, a + 1, b, HOA[1]);
        pt(v, a, b + 1, HOA[0]);
      }
    return;
  }
  if (heo > 0.7) return;
  // hai cặp lá lưỡi mác
  for (const [d, e, dai] of [
    [l, -1, 5.4],
    [l, 1, 5.8],
    [l * 0.6, 1, 3.8],
    [l * 0.62, -1, 3.4],
  ]) {
    const q = D(d, lay);
    const h = g + e * (0.95 + heo * 1.4);
    const N = (a, w) => [
      q[0] + Math.cos(h) * a - Math.sin(h) * w,
      q[1] + Math.sin(h) * a + Math.cos(h) * w,
    ];
    v.da(
      [N(0, 0), N(dai * 0.45, -1.7), N(dai, 0), N(dai * 0.45, 1.7)],
      heo > 0.3 ? 0x8c8440 : REU[e < 0 ? 3 : 2],
    );
    v.net([N(0, 0), N(dai - 1, 0)], REU[heo > 0.3 ? 2 : 4]);
  }
}

/** Tô lại chi to đã vẽ: lông từng lọn theo ống, sáng theo mặt quay; chỉ đổi điểm đang mang màu lông `R`. `chi` = [[khớp, bán kính], ...]. */
export function toLongChi(v, chi, R) {
  const long = new Set(R);
  for (const [c, r] of chi)
    for (const [p, q, r0, r1] of [
      [c.goc, c.gap, r, r * 0.74],
      [c.gap, c.ban, r * 0.74, r * 0.66],
    ]) {
      const [dx, dy] = [q[0] - p[0], q[1] - p[1]];
      const l2 = dx * dx + dy * dy || 1;
      const L = Math.sqrt(l2);
      for (let b = Math.floor(Math.min(p[1], q[1]) - r); b <= Math.max(p[1], q[1]) + r; b++)
        for (let a = Math.floor(Math.min(p[0], q[0]) - r); a <= Math.max(p[0], q[0]) + r; a++) {
          const t = ((a + 0.5 - p[0]) * dx + (b + 0.5 - p[1]) * dy) / l2;
          if (t < 0 || t > 1 || !v.dac(a, b) || !long.has(v.mau(a, b))) continue;
          const w = (dx * (b + 0.5 - p[1]) - dy * (a + 0.5 - p[0])) / L / (r0 + (r1 - r0) * t);
          if (Math.abs(w) > 0.86) continue;
          // mặt quay lên trên-trái sáng
          const nx = (-dy / L) * w;
          const ny = (dx / L) * w;
          const s = 0.5 - nx * 0.34 - ny * 0.36;
          const lon = (((t * L + bam(Math.round(w * 3), 537) * 5) % 5) + 5) % 5;
          v.px(a, b, tong(R, s + (lon < 1.1 ? -0.14 : lon > 3.8 ? 0.1 : 0)));
        }
    }
}

const VE = {
  w: W,
  h: H,
  soDo: SO_DO,
  R: NAU,
  D: DA,
  mat: 0xffd850,
  vien: 0x140a06,
  dauTruoc: true,
  mauThan(u, w, s) {
    // rêu cỏ phủ lưng, rủ xuống từng vệt dài ngắn
    const ru = -5.4 + bam(Math.round(u / 1.6), 524) * 6 - Math.abs(u + 2) * 0.12;
    if (w < ru)
      return tong(REU, s * 0.86 + 0.04 + (bam(Math.round(u), Math.round(w), 525) - 0.5) * 0.24);
    if (w < ru + 1.2) return NAU[1];
    // lông dày: từng lọn xếp ngói
    const l = (((w + bam(Math.round(u / 2.4), 526) * 4) % 4.4) + 4.4) % 4.4;
    return tong(NAU, s * 0.84 + (l < 1 ? -0.13 : l > 3.2 ? 0.08 : 0));
  },
  trenThan(v, x, k, id) {
    const { p } = x;
    const t = phaThu(id, k) * 2 * PI;
    const lap = id === "tho" || id === "di" || id === "chay";
    // ngọn cỏ dựng dọc mép lưng
    for (let i = 0; i < 13; i++) {
      const [a, b] = x.T(-15 + i * 2.5, -11.4 - Math.sin((PI * i) / 12) * 2.2);
      const nga = (id === "chay" ? -1.6 : -0.5) + (lap ? 0.5 * Math.sin(t + i) : 0);
      const l = (2.6 + bam(i, 527) * 2.4) * (id === "chet" && k > 1 ? 0.1 : 1);
      for (let j = -1; j < l; j++)
        pt(v, a + (nga * j) / l, b - j, REU[j > l - 2 ? 4 : i % 2 ? 2 : 3]);
    }
    if (id === "chet" && k > 3) {
      // cây đổ nằm dài trên lưng
      v.net([x.T(-13, -11.6), x.T(-4, -12.6)], GO[1]);
      v.net([x.T(-13, -10.8), x.T(-4, -11.8)], GO[0]);
      return;
    }
    const heo = id === "chet" ? Math.min(1, k / 4) : 0;
    const g = -PI / 2 + (id === "chet" ? -k * 0.12 : 0) - (id === "chay" ? 0.3 : 0) - p.than * 0.3;
    cay(v, x.T(-5, -12.4), g, p.no ?? 0, heo, lap ? 0.9 * Math.sin(t) : 0);
  },
  trenDau(v, x, D, r) {
    const { p } = x;
    const g = -x.gocDau;
    const lay = 0.012 * Math.sin((p.tho ?? 0) * 3) - p.x * 0.006;
    // mào lông dựng trên đỉnh sọ
    for (const [i, q] of [-0.62, -0.3, 0.02, 0.3].entries())
      tum(
        v,
        D(r * q, -r * (0.72 + (i === 1 || i === 2 ? 0.14 : 0))),
        g - PI / 2 - 0.42 + i * 0.16,
        [5, 7, 6.4, 4.4][i],
        2.2,
        0.03,
        [NAU[1], NAU[2], NAU[3], NAU[5]],
      );
    // râu bạc: từ má xuống cằm, chấm ngực; luôn rủ theo trọng lực
    const ha = p.ham * r * 0.34;
    const nam = p.xep ?? 0;
    const rau = [
      [-0.16, 0.5, 11],
      [0.92, 0.72, 11],
      [0.08, 0.72, 15],
      [0.68, 0.8, 15],
      [0.36, 0.84, 18],
    ];
    for (const [a, b, l] of rau)
      tum(
        v,
        D(r * a, r * b + ha),
        PI / 2 + 0.16 - (a - 0.4) * 0.3 - nam * 1.1,
        l * (1 - nam * 0.35),
        2.5,
        lay,
        BAC,
      );
  },
  cam(v, x) {
    toLongChi(
      v,
      [
        [x.chan[1], SO_DO.r.chan],
        [x.chan[0], SO_DO.r.tay],
      ],
      NAU,
    );
    const [m, n] = x.chan[0].ban;
    const [e, h] = x.chan[1].ban;
    // chỉ khía lên da, không khía lên râu hay lông đang che bàn tay
    for (const [a, b, l] of [
      [m - 1.6, n + 0.4, 3],
      [m + 0.4, n + 0.4, 3],
      [m + 2.4, n + 0.4, 3],
      [e + 2, h, 2],
      [e + 3.6, h, 2],
    ])
      for (let j = 0; j < l; j++) {
        const [q, y] = [Math.floor(a), Math.floor(b + j)];
        if (v.dac(q, y) && DA.includes(v.mau(q, y))) v.px(q, y, DA[1]);
      }
  },
  sau(v, x, D, k, id) {
    const { p, dau } = x;
    const r = SO_DO.r.so;
    // xoá mắt nhỏ của khung chung, vẽ hốc mắt sâu + mày bạc dài rủ
    v.da(
      [
        D(r * 0.06, -r * 0.44),
        D(r * 0.98, -r * 0.44),
        D(r * 0.92, -r * 0.08),
        D(r * 0.1, -r * 0.08),
      ],
      DA[1],
    );
    for (const e of [0.18, 0.68]) {
      if (p.mat) {
        v.da(
          [
            D(r * e, -r * 0.34),
            D(r * e + 2.8, -r * 0.34),
            D(r * e + 2.4, -r * 0.08),
            D(r * e + 0.2, -r * 0.08),
          ],
          0xffd850,
        );
        pt(v, ...D(r * e + 1.9, -r * 0.2), 0x2c1404);
      } else v.net([D(r * e, -r * 0.2), D(r * e + 2.4, -r * 0.16)], NAU[0]);
    }
    v.da(
      [
        D(-r * 0.02, -r * 0.56),
        D(r * 0.5, -r * 0.48),
        D(r * 0.46, -r * 0.24),
        D(r * 0.06, -r * 0.34),
        D(-r * 0.24, r * 0.06),
      ],
      BAC[3],
    );
    v.da(
      [
        D(r * 0.58, -r * 0.48),
        D(r * 1.06, -r * 0.54),
        D(r * 1.2, -r * 0.04),
        D(r * 1, -r * 0.32),
        D(r * 0.62, -r * 0.26),
      ],
      BAC[2],
    );
    // lỗ mũi, nanh dưới
    for (const e of [0.78, 1.02]) pt(v, ...D(r * e, r * 0.2), DA[0]);
    if (p.ham > 0.3)
      for (const e of [0.42, 0.94])
        v.da([D(r * e - 1, r * 0.62), D(r * e + 1, r * 0.62), D(r * e, r * 0.62 + 3.6)], 0xfffbe8);

    // tảng đá trong tay: nhổ lên, giơ cao, đập vỡ
    const tayG = x.chan[0].ban;
    const tayX = x.chan[2].ban;
    const c = [(tayG[0] + tayX[0]) / 2 + 1.6, (tayG[1] + tayX[1]) / 2];
    if (p.da === 1) {
      const nhac = k === 1 ? 2 : -4.6;
      const o = [Math.min(W - 13, c[0] + (k === 1 ? 3 : 1)), Math.max(10, c[1] + nhac - 1)];
      tang(v, o, k === 1 ? 8.6 : 7.8, k);
      // ngón tay bấu
      for (const [m, n] of [
        [o[0] - 7, o[1] + 4],
        [o[0] + 6, o[1] + 5],
      ])
        for (let i = 0; i < 3; i++) {
          pt(v, m + i * 2, n + (k === 1 ? 1 : 2), DA[3]);
          pt(v, m + i * 2, n + (k === 1 ? 2 : 3), DA[1]);
        }
      if (k === 1)
        for (let i = 0; i < 9; i++)
          pt(v, o[0] - 10 + i * 2.4, DAT - bam(i, 528) * 5, i % 2 ? GO[1] : GO[2]);
    }
    if (p.da > 1) {
      const m = 68;
      const l0 = [0, 0, 9, 16, 20][p.da];
      for (let i = 0; i < 20; i++) {
        const g = -PI * (0.04 + 0.92 * bam(i, 529));
        const l = l0 * (0.45 + 0.7 * bam(i, 530));
        // bên phải chỉ còn 11 cột tới mép khung: ép tầm văng lại để mảnh đá không bị cắt thẳng
        const ep = Math.cos(g) > 0 ? Math.min(1, 7 / l0) : 1;
        const [a, b] = [m + Math.cos(g) * l * ep, DAT - 3 + Math.sin(g) * l * 1.3 + (p.da - 2) * 4];
        const to = p.da === 4 ? 2 : 2 + (i % 3);
        if (b > DAT - 1 || a < (p.da === 2 ? 56 : 62) || (p.da === 4 && i % 2)) continue;
        for (let q = 0; q < to; q++)
          for (let e = 0; e < to; e++)
            pt(
              v,
              a + e,
              b + q,
              i % 5 === 0 ? REU[3 - q] : DAT_DA[Math.max(0, 4 - q - (e > 1 ? 1 : 0))],
            );
      }
      buiDat(v, m - 2, 9, [0, 0, 7, 8, 4][p.da], [0, 0, 0.9, 0.65, 0.35][p.da], k);
    }

    if (p.chan_) {
      // đất nứt; măng đá và chồi cây trồi lên hai bên, thấp dần ra xa
      const n = p.chan_;
      const cao = [0, 0.55, 1, 0.9, 0.35][n];
      for (const [a, h, loaiMoc] of [
        [6, 11, 1],
        [13, 8, 0],
        [71, 15, 0],
        [75, 9, 1],
        [66, 9, 1],
        [35, 6, 0],
      ]) {
        const l = h * cao;
        if (loaiMoc) {
          // chồi: thân cong hai lá
          for (let j = 0; j < l; j++) pt(v, a + Math.sin(j * 0.4) * 0.8, DAT - j, REU[1]);
          for (const e of [-1, 1])
            v.da(
              [
                [a, DAT - l + 1],
                [Math.max(2, Math.min(W - 3, a + e * 2.6)), DAT - l - 2.4],
                [Math.max(2, Math.min(W - 3, a + e * 4.4)), DAT - l - 1],
              ],
              REU[e < 0 ? 4 : 3],
            );
        } else {
          const D2 = (q, w) => [Math.max(2, Math.min(W - 3, a + w)), DAT + 0.6 - q];
          v.da([D2(0, -3.4), D2(l * 0.6, -2), D2(l, 0.6), D2(l * 0.5, 2.6), D2(0, 3.6)], DAT_DA[2]);
          v.da([D2(0, -3.4), D2(l * 0.6, -2), D2(l, 0.6), D2(0, -0.4)], DAT_DA[4]);
          v.net([D2(l, 0.6), D2(l * 0.5, 2.6), D2(0, 3.6)], DAT_DA[0]);
        }
      }
      if (n < 4)
        for (let a = 3; a < W - 3; a++) {
          const b = DAT + 1 - (bam(a >> 1, 531) < 0.4 ? 1 : 0);
          if (!v.dac(a, b) && bam(a >> 2, 532) < 0.8) v.phu(a, b, n < 3 ? LINH[1] : LINH[0], 0.9);
        }
      if (n < 3) buiDat(v, tayG[0] + 6, 22, n === 1 ? 6 : 9, n === 1 ? 0.85 : 0.6, k);
    }

    // đom đóm linh khí quanh mình; chết thì bay hết lên trời
    const t = phaThu(id, k);
    for (let i = 0; i < 12; i++) {
      const g = (t + i / 12) * 2 * PI;
      let a = 8 + bam(i, 533) * 64 + Math.sin(g) * 2;
      let b = 6 + bam(i, 534) * 34 + Math.cos(g) * 1.6;
      if (id === "chet") b += 14 - k * 5;
      [a, b] = [Math.round(a), Math.round(b)];
      if (!trong(a, b) || v.dac(a, b)) continue;
      const sang = 0.6 + 0.35 * Math.sin(g * 1 + i * 2);
      v.phu(a, b, LINH[2], 0.94);
      for (const [d, e, m] of [
        [1, 0, 0.7],
        [-1, 0, 0.7],
        [0, 1, 0.7],
        [0, -1, 0.7],
        [1, 1, 0.3],
        [-1, -1, 0.3],
        [1, -1, 0.3],
        [-1, 1, 0.3],
      ])
        if (trong(a + d, b + e) && !v.dac(a + d, b + e))
          v.phu(a + d, b + e, LINH[m > 0.5 ? 1 : 0], m * sang);
    }
    if (id === "chet" && k > 2)
      // lá héo rơi quanh cây
      for (let i = 0; i < 6; i++) {
        const [a, b] = x.T(-9 + i * 2.4, -14 + bam(i, k, 535) * 3);
        pt(v, a, Math.min(DAT, b), i % 2 ? 0x8c8440 : 0xb8a050);
      }
    if (p.ham > 0.8 && id !== "chet" && id !== "trung")
      // hơi gầm
      for (let i = -1; i <= 1; i++)
        for (let j = 0; j < 4; j++) {
          const [a, b] = [dau[0] + r + 6 + j, dau[1] + r * 0.5 + i * (3 + j * 0.8)].map(Math.round);
          if (trong(a, b) && !v.dac(a, b)) v.phu(a, b, 0xf4f0e0, 0.8 - j * 0.16);
        }
  },
};

const XEP = { ...VE, soDo: { ...SO_DO, r: { ...SO_DO.r, bung: 12, hong: 10.6 } } };

/** Bụi đất phụt thành vòm quanh `m`. */
function buiDat(v, m, rong, cao, mo, k) {
  for (let i = -rong; i <= rong; i++) {
    const a = Math.round(m + i);
    const h = cao * Math.cos(((i / rong) * PI) / 2) * (0.45 + 0.6 * bam(a >> 1, k, 536));
    for (let j = 0; j < h; j++)
      if (trong(a, DAT - j) && !v.dac(a, DAT - j))
        v.phu(a, DAT - j, j > h - 2 ? 0xf0e4c4 : 0xc4ac84, mo * (1 - j / (h + 3)));
  }
}

export const DAI_THANH_VIEN = {
  ma: "T-26",
  w: W,
  h: H,
  rieng: "Sơn Hà Chấn Địa",
  chu_thich:
    "Đại Thánh Viên 80x72, 39 khung: cụ vượn nâu to như quả đồi, lưng phủ rêu cỏ mọc cây non, mày râu bạc dài, đom đóm bay quanh; nhổ tảng đá đập vỡ, giáng đất trồi măng đá và chồi cây, chết gục sấp",
  ngay: "2026-12-25",
  soDo: SO_DO,
  xuong: (id, k) => xuongVien(id, k, SO_DO),
  ve(id, k) {
    // nắm tay, bụng to tì đất: phần lún quá mặt đất thì cắt phẳng
    // trút hơi: hai khung cuối bụng xẹp xuống
    const s = veVien(id === "chet" && k > 3 ? XEP : VE, id, k);
    for (let a = 0; a < W; a++) {
      if (s.alpha(a, DAT + 3) === 255) s.set(a, DAT + 2, VE.vien, 255);
      for (let b = DAT + 3; b < H; b++) if (s.alpha(a, b) === 255) s.set(a, b, 0, 0);
    }
    return s;
  },
};
