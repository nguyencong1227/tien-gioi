// Thính Kinh Bạch Viên (Q-80), 48x48, bảy động tác. Vượn trắng GIÀ đứng thẳng, khăn cam vắt vai, râu bạc: đứng yên thì mở cuộn kinh ra đọc, đi thì cuộn lại cầm tay.
// Đánh: tung cuộn kinh thành dải dài quất tới; động tác riêng: GIẢNG KINH, giơ ngón tay, vầng sáng sau đầu.
import { bam, tong, tron } from "../so-sanh-opus-56/net.mjs";
import { lop } from "./bon-chan.mjs";
import { haiChan, haiTay, veVien, xuongVien } from "./xuong-vien.mjs";

const CAM = [0x5c2410, 0x9c4418, 0xd8742c, 0xf6a24e, 0xffd28c];
const GIAY = [0x8c7448, 0xd0b884, 0xf0e2b8, 0xfffbe8];
const TRUC = [0x5a2414, 0xa85030, 0xf0c860];
const DOC = haiTay([5.4, 7], [11, 5]);
const SO_DO = {
  rong: 48,
  dat: 41.4,
  hong: [20, 31],
  than: 1.42,
  dai: 10,
  co: [7.2, 0.04],
  dui: [5.2, 5.4],
  tay: [6, 6.2],
  chanX: [19.6, 23.6],
  tayV: [
    [4.6, 9.6],
    [-1, 11],
  ],
  r: { hong: 5.6, bung: 6, vai: 5.4, so: 6.4, tay: 2.5, chan: 2.8 },
  saiDi: 6.4,
  saiChay: 9.6,
  truDi: 0.62,
  truChay: 0.5,
  nhac: 2.4,
  ngua: true,
  dong: {
    tho: (k) => ({ dau: [-0.06, -0.1, -0.12, -0.08][k], tay: DOC }),
    danh: (k) =>
      [
        { x: -1, y: 0.6, than: 0.08, tay: haiTay([1, 8], [9, 5]) },
        {
          x: -1.8,
          y: 1,
          than: 0.2,
          dau: 0.08,
          ham: 0.4,
          chan: haiChan([-1.6, 1.8]),
          tay: haiTay([-7.6, -4], [9, 2]),
        },
        {
          x: 0,
          y: 0.2,
          than: -0.06,
          ham: 0.8,
          chan: haiChan([-2, 2.4]),
          tay: haiTay([3, -11], [-4, 9]),
        },
        {
          x: 1,
          y: 1,
          than: -0.24,
          dau: -0.06,
          ham: 1,
          chan: haiChan([-3, 3.4]),
          tay: haiTay([10.6, -1], [-7, 7]),
        },
        {
          x: 1,
          y: 1.2,
          than: -0.26,
          dau: -0.1,
          ham: 0.4,
          chan: haiChan([-2.6, 3]),
          tay: haiTay([9.6, 5], [-5, 8]),
        },
        { x: 0.2, y: 0.4, than: -0.06, tay: haiTay([7, 7.4], null) },
      ][k],
    // gập kinh -> giơ tay -> ngón trỏ chỉ trời -> giảng (há miệng, gật) -> hạ tay
    rieng: (k) =>
      [
        { y: 0.2, dau: -0.1, mat: 0, tay: haiTay([4, 8.6], [10, 4]) },
        { y: -0.2, than: 0.04, dau: 0.04, mat: 0, tay: haiTay([4, 8.6], [11, -3]) },
        { y: -0.5, than: 0.08, dau: 0.14, ham: 0.8, tay: haiTay([4, 8.4], [11, -7.4]) },
        { y: -0.3, than: 0.04, dau: 0, ham: 0.4, tay: haiTay([4, 8.6], [11.4, -6]) },
        { y: -0.6, than: 0.1, dau: 0.16, ham: 1, tay: haiTay([4, 8.4], [11, -7.8]) },
        { dau: 0, tay: haiTay([4.6, 8], [11, 1]) },
      ][k],
  },
};

/** Cuộn kinh đã cuộn lại: ống giấy ngắn, hai đầu trục. */
function cuon(v, [x, y], g) {
  const c = Math.cos(g) * 4;
  const s = Math.sin(g) * 4;
  v.khoi([[x - c, y - s, 1.9, x + c, y + s, 1.9]], (a, b, l) => tong(GIAY, l), {
    dinh: 0.4,
    day: 1.8,
  });
  for (const d of [-1, 1]) {
    v.px(x + c * d * 1.45, y + s * d * 1.45, TRUC[2]);
    v.px(x + c * d * 1.2, y + s * d * 1.2, TRUC[1]);
  }
}
/** Dải kinh đang tung: giấy uốn từ `a` tới `b`, cao 5 px, vạch mực đứt (không phải chữ). */
function dai(v, a, b, uon, pha) {
  const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]));
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const x = Math.round(a[0] + (b[0] - a[0]) * t);
    const y = Math.round(a[1] + (b[1] - a[1]) * t + Math.sin(t * 6.3 + pha) * uon);
    if (x < 1 || x > v.w - 3) continue;
    const nghieng = Math.cos(t * 6.3 + pha);
    for (let j = -2; j <= 2; j++) {
      if (y + j < 1 || y + j > SO_DO.dat) continue;
      const muc = Math.abs(j) < 2 && i % 2 === 1 && bam(i, j, 4) > 0.35;
      v.px(x, y + j, muc ? 0x5a463a : tong(GIAY, 0.8 + nghieng * 0.2 - (j === 2 ? 0.35 : 0)));
    }
  }
  for (let j = -3; j <= 3; j++)
    v.px(
      Math.min(v.w - 3, b[0]),
      b[1] + Math.sin(6.3 + pha) * uon + j,
      Math.abs(j) === 3 ? TRUC[2] : TRUC[1],
    );
}

const VE = {
  w: 48,
  h: 48,
  soDo: SO_DO,
  R: [0x5c5a60, 0x86848a, 0xaeacae, 0xcfccc8, 0xe6e4de, 0xf6f5f0, 0xffffff],
  D: [0x5c342a, 0x9a6450, 0xc88c70, 0xe6b092, 0xfad4ba],
  mat: 0x3868b0,
  vien: 0x24222a,
  duoi: { dai: [4, 4, 3.6, 3.2, 2.6], goc: 0.5, cong: -0.6, r: 1.4 },
  trenThan(v, x, k, id) {
    // khăn cam: dải chéo từ vai sau xuống hông trước, đuôi khăn bay sau lưng
    const T = x.T;
    lop(
      v,
      (t) => {
        t.da([T(6.4, -5), T(7.4, 0), T(-3, 7), T(-7.6, 5.6), T(-6.4, 0.4)], (a, b) => {
          const [o, q] = T(0, 0);
          const nep = Math.sin((a - o) * 0.9 + (b - q) * 0.9);
          return v.dac(a, b) ? tong(CAM, 0.56 + nep * 0.2) : null;
        });
      },
      { dam: 0.4 },
    );
    const bay = { di: 1.6, chay: 5, danh: 3 }[id] ?? 0;
    const lac = Math.sin((k / ({ tho: 4, di: 8, chay: 6 }[id] ?? 6)) * 2 * Math.PI);
    const [m, n] = T(5.4, -5.4);
    const san = (y) => Math.min(y, SO_DO.dat - 0.4); // ngã xuống thì khăn trải trên đất
    v.da(
      [
        [m + 1.4, n - 1],
        [m - 1.8, n + 0.6],
        [m - 3.4 - bay, san(n + 11 - bay + lac)],
        [m - 0.6 - bay * 0.7, san(n + 12 - bay + lac * 0.6)],
      ],
      (a, b) => tong(CAM, 0.62 - (b - n) * 0.03 + ((a + b) % 4 === 0 ? -0.18 : 0)),
    );
  },
  trenDau(v, x, D0, r) {
    // nằm ngửa thì tóc gáy trải trên đất, không lún
    const D = (a, b) => {
      const [m, n] = D0(a, b);
      return [m, Math.min(n, SO_DO.dat + 0.4)];
    };
    // tóc bạc dựng sau gáy + râu cằm dài
    lop(
      v,
      (t) => {
        t.da([D(-r * 0.7, -r * 0.7), D(-r * 1.36, -r * 0.5), D(-r * 0.9, 0)], this.R[4]);
        t.da([D(-r * 0.8, -r * 0.1), D(-r * 1.4, r * 0.4), D(-r * 0.7, r * 0.6)], this.R[3]);
        t.da([D(r * 0.2, r * 0.8), D(r * 0.95, r * 0.8), D(r * 0.62, r * 1.75)], this.R[5]);
      },
      { dam: 0.3 },
    );
  },
  cam(v, x, k, id) {
    const [g, xa] = [x.chan[0].ban, x.chan[2].ban];
    if (id === "tho") {
      // kinh mở giữa hai tay
      const [a, b, c] = [
        Math.round(g[0]) - 1,
        Math.round(xa[0]) + 3,
        Math.round((g[1] + xa[1]) / 2) - 1,
      ];
      for (let i = a; i <= b; i++)
        for (let j = -4; j <= 4; j++) {
          const muc =
            i > a + 1 &&
            i < b - 1 &&
            (i - a) % 2 === 0 &&
            Math.abs(j) < 4 &&
            bam(i - a, j, 3) > 0.25;
          v.px(
            i,
            c + j,
            i === a || i === b
              ? TRUC[1]
              : muc
                ? 0x5a463a
                : j === 4
                  ? GIAY[1]
                  : tron(GIAY[3], GIAY[2], (i - a) / (b - a)),
          );
        }
      for (const i of [a, b]) for (const j of [-5, 5]) v.px(i, c + j, TRUC[2]);
      return;
    }
    if (id === "chet" && k > 1) return cuon(v, [38.6, 39], 0.1); // rơi xuống đất, lăn ra chân
    if (id === "danh" && k === 3) return dai(v, [g[0] + 1, g[1]], [45, g[1] + 3], 1.6, 0.4);
    if (id === "danh" && k === 2)
      return dai(v, [g[0] + 1, g[1] + 1], [Math.min(44, g[0] + 13), g[1] + 7], 1.6, 2);
    if (id === "danh" && k === 4) return dai(v, [g[0] + 1, g[1]], [45, 36], 1.2, 1);
    cuon(v, [g[0] + 1, g[1] - 0.6], id === "danh" ? -0.6 : -0.25);
  },
  sau(v, x, D, k, id) {
    if (id !== "rieng" || k === 0) return;
    const [a, b] = x.chan[2].ban;
    if (k < 5)
      v.net(
        [
          [a + 0.4, b - 2],
          [a + 0.6, b - 4.6],
        ],
        this.D[4],
      ); // ngón trỏ
    if (k < 2) return;
    // vầng sáng sau đầu: vòng đứt quay theo khung
    const [m, n] = x.dau;
    const r = SO_DO.r.so + 4.4;
    for (let i = 0; i < 40; i++) {
      const q = (i / 40) * 6.283;
      const [e, f] = [m + Math.cos(q) * r, n + Math.sin(q) * r];
      if (e < 1 || f < 1 || f > 26 || v.dac(Math.round(e), Math.round(f))) continue;
      v.phu(e, f, 0xffe89c, (i + k * 2) % 5 === 0 ? 0.35 : k === 5 ? 0.4 : 0.85);
    }
    if (k < 5)
      for (const [i, j] of [
        [0, -7],
        [-2, -6],
        [3, -6],
      ])
        if (b + j > 1) v.phu(a + 0.6 + i, b + j, 0xfff6c8, 0.9);
  },
};

export const THINH_KINH_VIEN = {
  ma: "Q-80",
  w: 48,
  h: 48,
  rieng: "Giảng kinh",
  chu_thich:
    "Thính Kinh Bạch Viên 48x48, 39 khung: đứng đọc kinh, đi, chạy, tung dải kinh quất, trúng đòn, chết ngã ngửa kinh rơi, giơ ngón tay giảng có vầng sáng; vượn trắng già, khăn cam",
  ngay: "2026-12-24",
  soDo: SO_DO,
  xuong: (id, k) => xuongVien(id, k, SO_DO),
  ve: (id, k) => veVien(VE, id, k),
};
