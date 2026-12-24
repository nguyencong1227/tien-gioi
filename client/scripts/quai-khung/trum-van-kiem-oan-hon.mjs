// Vạn Kiếm Oán Hồn (T-17), 102x126: TRÙM Kiếm Trạch, oán khí của vạn kiếm tu ngấm vào bùn đầm thành một bóng người khổng lồ, thân cắm kín kiếm gãy, đi tới đâu mặt đầm đóng băng tới đó.
// Gù lưng, vai rất rộng, đầu nhỏ đeo mặt nạ băng nứt, KHÔNG có chân: dưới hông là chùm kiếm treo và khói lạnh. Chín thanh kiếm gãy lơ lửng xoè sau lưng, tay gần cầm cự kiếm ghép từ mảnh vỡ.
// Đánh: chém cự kiếm, cả vòng kiếm lao theo ra trước. Động tác riêng: VẠN KIẾM QUY TÔNG, kiếm bay thành vòng quanh người rồi cắm xuống đất. Chết: thân sụp, kiếm rơi cắm quanh thành bãi mộ kiếm.
import { bam, tong, tron } from "../so-sanh-opus-56/net.mjs";
import { lop } from "./bon-chan.mjs";
import { matLua, veVuKhi } from "./giap.mjs";
import { soKhung, veNguoi } from "./xuong-nguoi.mjs";
import { haiTay, xuongVien } from "./xuong-vien.mjs";

const W = 102;
const H = 126;
const DAT = 114;
const PI = Math.PI;
const SO_KIEM = 9;
const GIAP = [0x0a141c, 0x142632, 0x223e4c, 0x366070, 0x568a98, 0x8cbcc4, 0xd6f0f0];
const BUN = [0x14161a, 0x24282c, 0x383c3c, 0x525450, 0x74726a];
const THEP = [0x3a4c58, 0x748e9a, 0xb0c8cc, 0xf0fcfa];
const RI = [0x34221e, 0x6c4430, 0xa87448, 0xd8ac74];
const BANG = [0x3a98c0, 0x8ce4f4, 0xffffff];
const NA = [0x24404c, 0x5c848e, 0x94b8bc, 0xc8e0dc];

const SO_DO = {
  rong: W,
  dat: DAT,
  hong: [45, 82],
  than: 1.3,
  dai: 23,
  co: [15, -0.42],
  dui: [16, 17],
  tay: [16, 16],
  chanX: [38, 54],
  tayV: [
    [13, 23],
    [22, 16],
  ],
  r: { hong: 9.4, bung: 11, vai: 15, so: 8.6, tay: 5.4, chan: 3 },
  saiDi: 14,
  saiChay: 22,
  truDi: 0.62,
  truChay: 0.42,
  nhac: 3,
  dong: {
    tho: (k, t) => ({
      tho: (1 - Math.cos(t * 2 * PI)) / 2,
      y: -2 * Math.sin(t * 2 * PI),
      than: 0,
      mat: 1,
      vk: 0.72,
    }),
    di: (k, t) => ({
      y: -1.6 * Math.sin(t * 2 * PI),
      than: -0.08,
      tay: haiTay([14 + 2 * Math.sin(t * 2 * PI), 22], [21 - 2 * Math.sin(t * 2 * PI), 17]),
      vk: 0.7 + 0.05 * Math.sin(t * 2 * PI),
    }),
    chay: (k, t) => ({
      x: -1,
      y: 2 - 1.6 * Math.sin(t * 2 * PI),
      than: -0.36,
      dau: 0.1,
      tay: haiTay([-8 + Math.sin(t * 2 * PI), 22], [22, 14 + Math.sin(t * 2 * PI)]),
      vk: 2.5,
    }),
    // thu kiếm -> kéo ra sau -> giơ qua đầu -> bổ, vạn kiếm lao theo -> ghì -> thu
    danh: (k) =>
      [
        { x: -1, y: 1, than: 0.02, tay: haiTay([6, 22], [22, 10]), vk: 1.2 },
        { x: -5, y: 1, than: 0.16, tay: haiTay([-6, 2], [22, 2]), vk: -2.5 },
        { x: -4, y: -3, than: 0.12, tay: haiTay([10, -16], [20, 6]), vk: -1.5 },
        { x: -3, y: 4, than: -0.34, dau: 0.1, tay: haiTay([24, 10], [6, 22]), vk: 0.42 },
        { x: -3, y: 6, than: -0.4, dau: 0.06, tay: haiTay([22, 16], [4, 23]), vk: 0.56 },
        { x: -1, y: 2, than: -0.12, tay: haiTay([18, 20], [18, 18]), vk: 0.66 },
      ][k],
    trung: (k) => ({
      x: [-4, -5, -2][k],
      y: [-1, 2, 1][k],
      than: [0.3, 0.14, 0.04][k],
      dau: [0.5, -0.2, -0.08][k],
      tay: [haiTay([22, 6], [24, 2]), haiTay([16, 18], [22, 12]), haiTay([14, 22], [22, 15])][k],
      vk: [0.1, 0.5, 0.66][k],
    }),
    // khựng -> kiếm bung ra -> rơi -> thân sụp xuống bùn -> gục -> im
    chet: (k) => ({
      x: [-3, -2, -1, 0, 0, 0][k],
      y: [-1, 3, 12, 21, 24, 24][k],
      than: [0.24, 0.1, -0.1, -0.34, -0.62, -0.72][k],
      dau: [0.5, 0.1, -0.2, -0.4, -0.6, -0.7][k],
      mat: 0,
      tho: 0,
      tay: [
        haiTay([20, 2], [24, -4]),
        haiTay([18, 12], [24, 4]),
        haiTay([18, 20], [24, 14]),
        haiTay([20, 22], [25, 18]),
        haiTay([24, 20], [27, 15]),
        haiTay([25, 19], [28, 11]),
      ][k],
      vk: [0.2, 0.5, 0.4, 0.12, 0.03, 0.02][k],
    }),
    // dang tay -> nhấc kiếm lên -> vòng xoay -> xoay rộng -> cắm xuống -> gọi về
    rieng: (k) => ({
      y: [0, -3, -4, -5, 3, 0][k],
      than: [0.04, 0.12, 0.12, 0.14, -0.2, 0][k],
      dau: [0.1, 0.24, 0.24, 0.3, -0.1, 0][k],
      tay: [
        haiTay([16, 18], [24, 12]),
        haiTay([20, 4], [24, -4]),
        haiTay([18, -4], [22, -12]),
        haiTay([16, -8], [20, -16]),
        haiTay([24, 14], [26, 8]),
        haiTay([16, 21], [23, 15]),
      ][k],
      vk: [0.5, 0, -0.5, -0.7, 0.7, 0.72][k],
      tan: [0.2, 0.5, 0.8, 1, 0.7, 0.2][k],
    }),
  },
};

/** Một thanh kiếm gãy: `o` là chỗ chắn tay, lưỡi dài `l` theo góc `g`; kiểu `i` quyết định bề rộng, mũi gãy hay còn nhọn, rỉ nhiều hay ít. */
function kiemGay(v, o, g, l, i) {
  const rong = 1.2 + bam(i, 301) * 0.8;
  const cut = bam(i, 302) < 0.5;
  veVuKhi(v, o, g, 6, l, 4, DAT, (a, j) => {
    if (a < -4.8) return Math.abs(j) < 1.6 ? RI[2] : null;
    if (a < -0.6) return Math.abs(j) < 1.1 ? RI[Math.round(a) & 1] : null;
    if (a < 1.2) return Math.abs(j) < 3.6 ? RI[j < 0 ? 3 : 1] : null;
    const q = l - a;
    if (cut ? q < 1.6 + j * 1.1 : Math.abs(j) > q * 0.55) return null;
    if (Math.abs(j) > rong) return null;
    if (bam(Math.round(a / 2), Math.round(j), i + 303) < 0.05) return RI[2]; // vết rỉ
    return THEP[j < -rong * 0.35 ? 3 : j < rong * 0.3 ? 2 : j < rong * 0.75 ? 1 : 0];
  });
}
/** Cự kiếm ghép từ mảnh lưỡi vỡ, băng xanh hàn ở kẽ. */
function cuKiem(v, tay, g, l) {
  veVuKhi(v, tay, g, 10, l, 7, DAT, (a, j) => {
    if (a < -8) return Math.abs(j) < 2.4 ? RI[2] : null;
    if (a < 2) return Math.abs(j) < 1.4 ? RI[Math.round(a / 2) & 1] : null;
    if (a < 5) return Math.abs(j) < 6.4 ? RI[j < -1 ? 3 : j < 2 ? 2 : 0] : null;
    const manh = Math.floor((a - 5 + j * 0.8) / 8);
    const m = 4 + (bam(manh, 311) - 0.4) * 1.8;
    if (Math.abs(j) > Math.min(m, (l - a) * 0.8 + (j < 0 ? 1.4 : 0))) return null;
    const ke = (((a - 5 + j * 0.8) % 8) + 8) % 8;
    if (ke < 1) return BANG[1];
    return THEP[j < -m * 0.5 ? 3 : j < 0 ? 2 : j < m * 0.6 ? 1 : 0];
  });
}

/** Chỗ đứng của từng thanh kiếm bay ở khung này: `[x, y, góc lưỡi, dài, che trước người?]`. */
function banKiem(x, k, id) {
  // đẩy cả thanh vào trong khung để không thanh nào bị cắt ở mép
  return choKiem(x, k, id).map(([a, b, g, l, truoc]) => {
    const [m, n] = [a + Math.cos(g) * l, b + Math.sin(g) * l];
    const [p, q] = [a - Math.cos(g) * 6, b - Math.sin(g) * 6];
    const dx = Math.max(0, 5 - Math.min(m, p)) - Math.max(0, Math.max(m, p) - W + 6);
    return [a + dx, b + Math.max(0, 5 - Math.min(n, q)), g, l, truoc];
  });
}
function choKiem(x, k, id) {
  const t = k / soKhung(id);
  const c = [x.vai[0] - 8, x.vai[1] + 3];
  return Array.from({ length: SO_KIEM }, (_, i) => {
    const f = i / (SO_KIEM - 1);
    const l = 18 + bam(i, 304) * 8;
    const xoe = (r, doi = 0, a0 = -3.7, a1 = -0.5) => {
      // cao thấp, lệch góc không đều cho ra bãi kiếm lơ lửng chứ không phải cánh quạt; hai bên ngắn hơn vì sát mép khung
      const a = a0 + (a1 - a0) * f + doi + (bam(i, 313) - 0.5) * 0.16;
      const R = r + (i % 2) * 6;
      return [
        c[0] + Math.cos(a) * R,
        c[1] + Math.sin(a) * R,
        a,
        l * (0.72 + 0.5 * Math.max(0, -Math.sin(a))),
        false,
      ];
    };
    const nhap = Math.sin((t + i * 0.37) * 2 * PI);
    if (id === "chay") return xoe(20 + nhap, 0, -3.9, -1.9); // gió dạt cả vòng kiếm về sau
    if (id === "trung") return xoe([28, 25, 22][k], (bam(i, 305) - 0.5) * [0.7, 0.4, 0.1][k]);
    if (id === "danh") {
      if (k === 0) return xoe(19);
      if (k === 1) return xoe(24, -0.25);
      if (k === 2) return [6 + ((i * 5) % 14), 12 + i * 9, 0.04, l, false]; // xếp hàng sau lưng, mũi chĩa ra trước
      if (k === 3) return [40 + ((i * 17) % 34), 12 + i * 10.4, 0.1, l, i % 2 === 1];
      if (k === 4)
        return [44 + i * 5.6, DAT - 9 - bam(i, 325) * 8, 1.05 + bam(i, 306) * 0.4, l, i % 2 === 1];
      return xoe(16, -0.1);
    }
    if (id === "chet") {
      if (k === 0) return xoe(25, (bam(i, 305) - 0.5) * 0.5);
      const cx = 8 + ((i * 4) % SO_KIEM) * 10.6; // chỗ cắm cuối cùng, trải khắp bãi
      const nga = PI / 2 + (bam(i, 307) - 0.5) * 0.8;
      if (k === 1) return xoe(30, (bam(i, 305) - 0.5) * 1.6);
      if (k === 2) return [cx, 40 + bam(i, 308) * 44, nga + (bam(i, 309) - 0.5), l, i % 3 === 0];
      const ho = 9 + bam(i, 308) * 7 - (k > 3 ? 1 : 0) - (k > 4 ? 0.6 : 0);
      return [cx, DAT - ho, nga, l, i % 3 === 0];
    }
    if (id === "rieng" && k > 0 && k < 5) {
      const a = (f * 2 * PI * (SO_KIEM - 1)) / SO_KIEM + k * 0.9;
      if (k === 4) {
        // cắm phập xuống quanh người
        const [m, n] = [51 + Math.cos(a) * 41, DAT - 9 + Math.sin(a) * 5];
        return [m, n - 5, PI / 2 + Math.cos(a) * 0.24, l, Math.sin(a) > 0];
      }
      const rx = [0, 30, 36, 39][k];
      const [m, n] = [50 + Math.cos(a) * rx, [0, 50, 44, 40][k] + Math.sin(a) * 13];
      // lưỡi theo chiều xoay, càng về sau càng chúc xuống
      return [
        m,
        n,
        k === 3 ? PI / 2 + Math.cos(a) * 0.3 : Math.atan2(Math.cos(a) * 13, -Math.sin(a) * rx),
        l * 0.9,
        Math.sin(a) > 0.2,
      ];
    }
    return xoe(20 + nhap * 1.2, 0.02 * nhap);
  });
}

const VE = {
  w: W,
  h: H,
  soDo: SO_DO,
  R: GIAP,
  D: BUN,
  ao: GIAP.slice(0, 6),
  loe: 0.95,
  quan: Array(5).fill(null), // không có chân: chùm kiếm treo thay chỗ
  giay: Array(5).fill(null),
  cheMat: true,
  mat: BANG[1],
  vien: 0x060c12,
  mauThan(u, w, s) {
    // giáp vỡ từng mảng lộ bùn đen, kẽ đóng băng
    const m = Math.sin(u * 0.42 + w * 0.3) + Math.sin(w * 0.55 - u * 0.2 + 1.2);
    if (m > 1.16) return tong(BUN, s * 0.9);
    if (m > 1) return BANG[0];
    if ([-9, -4.6, -0.2].some((q) => Math.abs(u - q + w * w * 0.02) < 0.55)) return GIAP[0];
    return tong(GIAP, s * 0.92);
  },
  sauLung(v, x, k, id) {
    const t = k / soKhung(id);
    for (const [i, [a, b, g, l, truoc]] of banKiem(x, k, id).entries())
      if (!truoc) kiemGay(v, [a, b], g, l, i);
    // vạt giáp và chùm kiếm treo dưới hông
    const [hx, hy] = x.hong;
    const gio = { chay: 0.7, di: 0.25, danh: 0.15 }[id] ?? 0.08;
    for (const [i, d] of [-9, 7, -4, 2].entries()) {
      const g = PI / 2 + gio - d * 0.022 + 0.06 * Math.sin((t + i * 0.24) * 2 * PI);
      kiemGay(v, [hx + d, hy + 7], g, 17 + (i % 3) * 3, 20 + i);
    }
    lop(v, (s) => {
      for (const [d, l] of [
        [-8, 13],
        [7, 12],
        [0, 15],
      ]) {
        const o = [hx + d, Math.min(hy + 3, DAT - 4)];
        const e = [o[0] + d * 0.25 - gio * l, Math.min(o[1] + l, DAT - 2)];
        s.khoi(
          [[...o, 6, ...e, 4]],
          (a, b, m) =>
            b > e[1] + 1 + (a % 3) ? null : tong(GIAP, m * 0.8 - (b % 5 === 0 ? 0.16 : 0)),
          { dinh: 0.4, day: 3 },
        );
      }
    });
  },
  trenThan(v, x) {
    // ba thanh kiếm cắm xuyên thân, chuôi chĩa ra ngoài
    for (const [i, [u, w, g]] of [
      [7, 9, 2.5],
      [-4, 9, 2.9],
      [12, 1, 2.1],
    ].entries()) {
      const [a, b] = x.T(u, w);
      kiemGay(v, [a - Math.cos(g) * 9, Math.min(DAT - 3, b - Math.sin(g) * 9)], g, 9, 30 + i);
    }
  },
  trenDau(v, x, D, r) {
    lop(
      v,
      (s) => {
        // mũ trùm bùn đóng băng, ba mảnh kiếm làm mào
        s.khoi(
          [
            [...D(-r * 0.2, -r * 0.2), r * 1.08],
            [...D(-r * 0.6, r * 0.6), r * 0.8],
          ],
          (a, b, m) => tong(GIAP, m * 0.82),
          { dinh: 0.5, day: 3.6 },
        );
        for (const [a, l] of [
          [-0.9, 0.9],
          [-0.3, 1.3],
          [0.3, 0.9],
        ])
          s.da(
            [
              D(r * (a - 0.2), -r * 0.96),
              D(r * (a - 0.12), -r * (1 + l)),
              D(r * (a + 0.22), -r * 0.96),
            ],
            (m) => THEP[m % 2 ? 3 : 2],
          );
        // mặt nạ băng: nửa trên phẳng, cằm nhọn
        s.da(
          [
            D(-r * 0.24, -r * 0.62),
            D(r * 0.84, -r * 0.7),
            D(r * 1.08, -r * 0.1),
            D(r * 0.94, r * 0.66),
            D(r * 0.46, r * 1.2),
            D(-r * 0.14, r * 0.6),
          ],
          (a, b) => tong(NA, 0.86 - (b - x.dau[1]) * 0.035 - (a - x.dau[0]) * 0.02),
        );
      },
      { dam: 0.5 },
    );
    // hốc mắt đen xếch vào giữa, vết nứt toác từ trán xuống, hàm dưới là kẽ răng cưa đen
    v.da(
      [D(-r * 0.12, -r * 0.34), D(r * 0.42, -r * 0.02), D(r * 0.4, r * 0.24), D(0, r * 0.16)],
      0x050a10,
    );
    v.da(
      [
        D(r * 1.06, -r * 0.34),
        D(r * 0.62, -r * 0.02),
        D(r * 0.64, r * 0.24),
        D(r * 0.98, r * 0.16),
      ],
      0x050a10,
    );
    v.net(
      [D(r * 0.6, -r * 0.7), D(r * 0.44, -r * 0.4), D(r * 0.54, -r * 0.1), D(r * 0.5, r * 0.4)],
      NA[0],
    );
    for (let i = 0; i < 5; i++)
      v.net(
        [
          D(r * (0.06 + i * 0.19), r * (0.52 + (i % 2) * 0.1)),
          D(r * (0.12 + i * 0.17), r * (0.9 - (i % 2) * 0.12)),
        ],
        0x0a1820,
      );
  },
  cam(v, x, k, id) {
    const g = x.chan[0].ban;
    const vk = x.p.vk;
    const xa =
      vk > 0.9 || vk < -0.9 ? 36 : Math.min(36, (W - 6 - g[0]) / Math.max(0.2, Math.cos(vk)));
    cuKiem(v, id === "chet" && k > 2 ? [Math.min(g[0], 62), DAT - 4] : g, vk, Math.max(24, xa));
    v.khoi([[g[0], Math.min(g[1], DAT - 3.6), 4.6]], (a, b, s) => tong(GIAP, s * 0.9), {
      dinh: 0.4,
      day: 2.6,
    });
    // vai gần: tảng giáp lớn đóng băng, hai mũi kiếm gãy đâm ngược lên
    const [a, b] = [x.chan[0].goc[0] - 1, Math.min(x.chan[0].goc[1] - 1, DAT - 12)];
    for (const [i, e] of [-2.4, -1.8].entries())
      kiemGay(v, [a + Math.cos(e) * 5, b + Math.sin(e) * 5], e, 13 - i * 2, 40 + i);
    lop(
      v,
      (s) => {
        s.khoi([[a - 0.6, b + 6, 8.4]], (m, n, q) => tong(GIAP, q * 0.78 - 0.06), {
          dinh: 0.4,
          day: 3,
        });
        s.khoi(
          [[a, b, 9.4]],
          (m, n, q, f) =>
            f < 1 ? GIAP[5] : bam(m >> 1, n >> 1, 312) < 0.08 ? BANG[1] : tong(GIAP, q),
          { dinh: 0.4, day: 4 },
        );
      },
      { dam: 0.5 },
    );
    for (const [i, [m, n, h, l, truoc]] of banKiem(x, k, id).entries())
      if (truoc) kiemGay(v, [m, n], h, l, i);
  },
  sau(v, x, D, k, id) {
    const n = soKhung(id);
    const t = k / n;
    const chet = id === "chet" ? k : 0;
    if (chet < 4)
      matLua(v, D, SO_DO.r.so, chet > 1 ? [BANG[0], BANG[0], BANG[0]] : BANG, {
        y: 0.06,
        x: [0.18, 0.72],
        chay: chet > 1 ? 0 : id === "danh" || id === "rieng" ? 2 : 1,
      });
    // khói lạnh từ hông xuống, thuôn dần và cuộn về sau, chỉ vẽ chỗ trống
    const [hx, hy] = x.hong;
    const dai = DAT - hy;
    for (let y = Math.round(hy); y <= DAT; y++) {
      const q = Math.max(0, (y - hy) / Math.max(8, dai));
      const giua =
        hx - q * q * ({ chay: 22, di: 9 }[id] ?? 4) + Math.sin((q * 1.3 - t) * 2 * PI) * 2.6 * q;
      const r = 15 - q * 7 + (chet > 2 ? 14 : 0);
      for (let a = Math.ceil(giua - r); a <= giua + r; a++) {
        if (a < 2 || a > W - 3 || v.s.alpha(a, y)) continue;
        const e = Math.abs(a - giua) / r;
        const soi = 0.6 + 0.4 * Math.sin(a * 0.8 + (q * 2 - t) * 2 * PI);
        v.s.set(
          a,
          y,
          tron(GIAP[3], BANG[1], 0.2 + q * 0.5),
          Math.round(255 * 0.75 * (1 - e ** 2) * soi * (1 - q * 0.35)),
        );
      }
    }
    matBang(
      v,
      hx,
      t,
      { chay: 34, danh: 40, rieng: 46, chet: 30 + 3 * chet }[id] ?? 32,
      id === "rieng" && k === 4 ? 2 : 1,
    );
    // hạt băng bay quanh
    for (let i = 0; i < 14; i++) {
      const q = (t + bam(i, 321)) % 1;
      const [a, b] = [
        Math.round(8 + bam(i, 322) * 84 - q * 6),
        Math.round(DAT - 4 - q * (chet > 2 ? 40 : 84)),
      ];
      if (a < 3 || v.dac(a, b) || (id === "tho" && i % 2)) continue;
      v.phu(a, b, BANG[2], 0.9 * (1 - q));
      v.phu(a + 1, b, BANG[1], 0.6 * (1 - q));
    }
    if (id === "danh" && (k === 3 || k === 4)) {
      // vệt gió sau từng thanh kiếm lao, và vệt chém của cự kiếm
      if (k === 3)
        for (const [i, [a, b]] of banKiem(x, k, id).entries())
          for (let d = 8; d < 32; d++) {
            const [m, o] = [Math.round(a - d), Math.round(b - d * 0.1)];
            if (m > 2 && !v.dac(m, o)) v.phu(m, o, BANG[i % 2 ? 1 : 2], 0.75 * (1 - d / 32));
          }
      else
        for (let i = 0; i < 26; i++) {
          const h = -PI * (0.08 + 0.7 * bam(i, 323));
          const l = 6 + 24 * bam(i, 324);
          const [a, b] = [Math.round(84 + Math.cos(h) * l), Math.round(DAT - 1 + Math.sin(h) * l)];
          if (a > 3 && a < W - 4 && !v.dac(a, b)) {
            v.phu(a, b, BANG[2], 0.95);
            v.phu(a, b + 1, BANG[0], 0.8);
          }
        }
    }
    if (id === "rieng" && (k === 2 || k === 3))
      // vệt sáng elip nối vòng kiếm
      for (let i = 0; i < 220; i++) {
        const a = (i / 220) * 2 * PI;
        const [m, o] = [
          Math.round(50 + Math.cos(a) * [0, 0, 40, 44][k]),
          Math.round([0, 0, 44, 40][k] + Math.sin(a) * 15),
        ];
        if (m > 2 && m < W - 3 && !v.dac(m, o))
          v.phu(m, o, BANG[i % 5 ? 1 : 2], 0.35 + 0.35 * Math.sin(a * 3 + k));
      }
  },
};
/** Mặt đất đóng băng dưới bóng: lớp băng mỏng loang theo `r`, viền gai băng nhỏ; `cao` nhân chiều cao gai. */
function matBang(v, cx, t, r, cao) {
  for (let a = Math.ceil(cx - r); a <= cx + r; a++) {
    if (a < 3 || a > W - 4) continue;
    const e = Math.abs(a - cx) / r;
    for (let y = DAT - 1; y <= DAT + 2; y++) {
      if (((y - DAT - 0.5) / 3) ** 2 + e * e > 1 || v.dac(a, y)) continue;
      v.s.set(
        a,
        y,
        bam(a, y, 331) < 0.24 ? BANG[2] : BANG[y < DAT + 1 ? 1 : 0],
        Math.round(200 * (1 - e * 0.6)),
      );
    }
    const g = bam(a >> 1, 332);
    if (g < 0.62) continue;
    const l = Math.round((g - 0.6) * 16 * cao * (1 - e * 0.4));
    for (let j = 0; j < l; j++)
      if (!v.dac(a, DAT - 1 - j)) v.phu(a, DAT - 1 - j, BANG[j > l - 2 ? 2 : a % 2 ? 0 : 1], 0.9);
  }
}

export const VAN_KIEM_OAN_HON = {
  ma: "T-17",
  w: W,
  h: H,
  rieng: "Vạn Kiếm Quy Tông",
  chu_thich:
    "Vạn Kiếm Oán Hồn 102x126, 39 khung: bóng giáp gù khổng lồ lơ lửng, mặt nạ băng nứt, vòng kiếm gãy sau lưng; chém cho vạn kiếm lao theo, kiếm xoay vòng rồi cắm xuống, chết thành bãi mộ kiếm",
  ngay: "2026-12-25",
  soDo: SO_DO,
  xuong: (id, k) => xuongVien(id, k, SO_DO),
  ve: (id, k) => veNguoi(VE, id, k),
};
