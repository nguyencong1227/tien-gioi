// Ngạ Quỷ (Q-20), 44x46: quỷ đói da xám xanh, bụng phình căng nổi gân, cổ và tay chân như que, đầu to há miệng, lửa xanh cháy trên đỉnh đầu, khố rách.
// Đánh: thu mình rồi vồ tới cắn. Động tác riêng: PHẢ LỬA XANH, bụng căng hết cỡ rồi xẹp, lửa phun ra trước.
import { bam, tong } from "../so-sanh-opus-56/net.mjs";
import { lop } from "./bon-chan.mjs";
import { haiChan, haiTay, xuongVien } from "./xuong-vien.mjs";
import { soKhung, veMong, veNguoi } from "./xuong-nguoi.mjs";

const DA = [0x14242a, 0x28444a, 0x42686a, 0x628c88, 0x86aea6, 0xb0d0c4, 0xdcf0e4];
const LUA = [0x127a74, 0x24c4ac, 0x80f8dc, 0xf0fff8];
const KHO = [0x2c1c14, 0x503624, 0x7a5638, 0xa47c54];
const SO_DO = {
  rong: 44,
  dat: 40,
  hong: [17.4, 29.6],
  than: 1.16,
  dai: 8,
  co: [8.6, -0.22],
  dui: [5.6, 6],
  tay: [6, 6.4],
  chanX: [15, 20.4],
  tayV: [
    [5.4, 8],
    [8.4, 5.6],
  ],
  r: { hong: 4, bung: 6.2, vai: 3.2, so: 5.6, tay: 1.35, chan: 1.5 },
  saiDi: 7,
  saiChay: 11.6,
  truDi: 0.6,
  truChay: 0.4,
  nhac: 3,
  ngua: true,
  dong: {
    danh: (k) =>
      [
        { x: -1, y: 1.6, than: 0.06, ham: 0.3, tay: haiTay([1, 7], [5, 5]) },
        {
          x: -2.4,
          y: 3.6,
          than: 0.2,
          dau: 0.2,
          ham: 0.6,
          chan: haiChan([-1.4, 1]),
          tay: haiTay([-5, -4], [-2.4, -6]),
        },
        {
          x: 1.6,
          y: -0.6,
          than: -0.36,
          dau: 0.3,
          ham: 1,
          chan: haiChan([-3.6, 3.4]),
          tay: haiTay([5, -9], [8, -7.4]),
        },
        {
          x: 2.2,
          y: 1.6,
          than: -0.56,
          dau: 0.3,
          ham: 1,
          chan: haiChan([-4.6, 4.6]),
          tay: haiTay([9.4, 1], [9.6, -1.6]),
        },
        {
          x: 4,
          y: 2.2,
          than: -0.5,
          dau: 0.06,
          ham: 0.1,
          chan: haiChan([-4, 4.4]),
          tay: haiTay([8, 6], [9.6, 4]),
        },
        {
          x: 1,
          y: 0.8,
          than: -0.14,
          ham: 0.3,
          chan: haiChan([-1, 1.4]),
          tay: haiTay([4.4, 8], [7, 6]),
        },
      ][k],
    rieng: (k) =>
      [
        { y: 0.6, than: 0.06, dau: 0.1, ham: 0.3, bung: 0.5, tay: haiTay([5, 4], [7, 3]) },
        {
          x: -1,
          y: 1.4,
          than: 0.2,
          dau: 0.36,
          ham: 0,
          mat: 0,
          bung: 1.5,
          tay: haiTay([4.6, 4.4], [6, 3]),
        },
        {
          x: -1.6,
          y: 1.8,
          than: 0.26,
          dau: 0.46,
          ham: 0.2,
          bung: 2.2,
          tay: haiTay([4, 4.6], [6, 3.4]),
        },
        {
          x: -4.6,
          y: 1.4,
          than: 0.12,
          dau: 0.02,
          ham: 1,
          bung: 0.2,
          chan: haiChan([-3, 1.6]),
          tay: haiTay([-7, 2], [6, 8]),
        },
        {
          x: -4.2,
          y: 1.6,
          than: 0.08,
          dau: -0.02,
          ham: 1,
          bung: -1,
          chan: haiChan([-3, 1.6]),
          tay: haiTay([-7, 2.6], [6, 8]),
        },
        { x: 0.2, y: 0.8, than: -0.08, ham: 0.4, bung: -0.6, tay: haiTay([3, 8.6], [6, 7]) },
      ][k],
  },
};
/** Lưỡi lửa: gốc (a, b), cao `c`, nghiêng `n` px ở ngọn. */
function luoiLua(v, a, b, c, n, dam = 0.95) {
  for (let i = 0; i <= c; i += 0.5) {
    const u = i / c;
    const q = 1.7 * (1 - u) ** 0.8 * (c > 4 ? 1 : 0.7);
    for (let j = -q; j <= q; j += 0.5) {
      const [m, y] = [a + n * u * u + j, b - i];
      if (m < 1 || y < 1 || m > v.w - 2) continue;
      const loi = Math.abs(j) < q * 0.45 && u < 0.6;
      v.px(
        m,
        y,
        loi ? LUA[u < 0.25 ? 3 : 2] : LUA[u > 0.7 ? 0 : 1],
        Math.round(255 * (u > 0.75 ? dam * 0.75 : dam)),
      );
    }
  }
}
const VE = {
  w: 44,
  h: 46,
  soDo: SO_DO,
  R: DA,
  D: [0x1c3438, 0x42686a, 0x6e9892, 0x98bcb0, 0xc4dcd0],
  ao: null,
  quan: DA,
  giay: DA,
  mat: 0x18f0c0,
  trong: 0xf0fff8,
  rang: 0xf4f8e8,
  vien: 0x08100f,
  trenThan(v, x, k, id) {
    const { T, p } = x;
    // bụng phình: khối riêng đổ ra trước, có gân và rốn; xẹp / căng theo động tác
    const no = (p.bung ?? 0) + p.tho * 0.5 - (id === "chet" ? k * 0.22 : 0);
    const r = SO_DO.r.bung * 0.98 + no * 0.5;
    const c = T(-1.4, 2 + no * 0.5);
    c[1] = Math.min(c[1], SO_DO.dat - r + 0.6);
    lop(v, (t) =>
      t.khoi(
        [[...c, r]],
        (a, b, s) => {
          const [dx, dy] = [a + 0.5 - c[0], b + 0.5 - c[1]];
          const gan =
            Math.abs(Math.sin(dx * 0.75 + Math.sin(dy * 0.6) * 1.1)) < 0.16 &&
            Math.hypot(dx, dy) > r * 0.3;
          return gan ? 0x4c8c84 : tong(DA, s * 0.92 + 0.1);
        },
        { dinh: 0.4, day: 5 },
      ),
    );
    v.px(c[0] + r * 0.4, c[1] + 1, DA[1]);
    // xương sườn lộ ở ngực
    for (const u of [2.2, 3.8]) for (let w = -1.6; w <= 2; w += 0.7) v.px(...T(u, w), DA[1]);
    // khố rách buộc dưới bụng, mép răng cưa
    const [m, n] = x.hong;
    const day = Math.min(SO_DO.dat, n + 7);
    lop(
      v,
      (t) =>
        t.da(
          [
            [m - 4.4, n + 0.4],
            [m + 4.8, n + 1.4],
            [m + 4.6, day - 1.6],
            [m + 2.8, day - 0.4],
            [m + 1.4, day - 2.2],
            [m - 0.4, day],
            [m - 2, day - 1.8],
            [m - 4, day - 0.6],
          ],
          (a, b) => tong(KHO, 0.75 - (b - n) * 0.06 + ((a * 3 + b) % 5 === 0 ? -0.2 : 0)),
        ),
      { dam: 0.4 },
    );
  },
  trenDau(v, x, D, r) {
    // tai nhọn dài, gò má hóp
    lop(
      v,
      (t) => t.da([D(-r * 0.5, -r * 0.1), D(-r * 1.5, -r * 0.6), D(-r * 0.5, r * 0.4)], DA[3]),
      { dam: 0.3 },
    );
    v.px(...D(-r * 0.1, r * 0.44), DA[1]);
    v.px(...D(r * 0.02, r * 0.56), DA[1]);
  },
  cam(v, x) {
    veMong(v, x.chan[2], [0x1c3438, DA[5]], 2, 0.6);
    veMong(v, x.chan[0], [0x1c3438, DA[6]], 2, 0.6);
  },
  sau(v, x, D, k, id) {
    const n = soKhung(id);
    const r = SO_DO.r.so;
    // lửa trên đỉnh đầu: năm lưỡi, ngọn ngả ngược hướng chạy; chết thì lụi dần
    const tat = id === "chet" ? [1, 0.8, 0.5, 0.25, 0, 0][k] : 1;
    const nga = { chay: -5, di: -2, danh: [0, 2, -4, -6, -3, -1][k] }[id] ?? -0.6;
    if (tat)
      for (let i = 0; i < 5; i++) {
        const g = -Math.PI / 2 + (i - 2) * 0.42 - 0.24;
        const [a, b] = D(Math.cos(g) * r * 0.86, Math.sin(g) * r * 0.86);
        const cao =
          (3.2 +
            2.6 * (1 - Math.abs(i - 2) / 2.4) +
            1.3 * Math.sin((k / n) * 2 * Math.PI + i * 2.1)) *
          tat;
        luoiLua(v, a, b + 0.6, cao, nga * 0.7 + Math.sin((k / n) * 2 * Math.PI + i) * 0.8);
      }
    const [a, b] = D(r * 0.9, r * 0.6);
    if (id === "rieng" && k === 2) luoiLua(v, a + 1, b + 1, 3.4, 0.4);
    if (id === "rieng" && (k === 3 || k === 4)) {
      // luồng lửa: nón loe tới mép phải, lõi trắng gần miệng
      const dai = v.w - 3 - a;
      for (let i = 1; i <= dai; i++) {
        const u = i / dai;
        const q = 1 + u * (k === 3 ? 5.4 : 6.6) + Math.sin(i * 1.3 + k) * 0.9;
        for (let j = -q; j <= q; j += 0.8) {
          const y = b + u * 3 + j;
          if (y > SO_DO.dat || (k === 4 && bam(i, Math.round(j), 8) < 0.18 + u * 0.3)) continue;
          const w = Math.abs(j) / q + u * 0.45;
          v.px(a + i, y, LUA[w < 0.4 ? 3 : w < 0.75 ? 2 : w < 1.15 ? 1 : 0]);
        }
      }
    }
    if (id === "danh" && k === 4)
      for (const [i, j] of [
        [3, -2],
        [4, 1],
        [2, 3],
      ])
        v.px(Math.min(v.w - 3, a + i), b + j, LUA[2]); // tàn lửa bắn khi ngoạm
  },
};
export const NGA_QUY = {
  ma: "Q-20",
  the: {
    doi_tuong: "Ngạ Quỷ",
    nhom: "Q",
    hien_tai: {
      anh: "Q-20/hien-tai.png",
      chu_thich: "hình đang dùng trong game, một thế đứng",
      co_goc: [44, 46],
    },
  },
  w: 44,
  h: 46,
  rieng: "Phả lửa xanh",
  chu_thich:
    "Ngạ Quỷ 44x46, 39 khung: thở bụng phập phồng, đi, chạy, thu mình vồ cắn, trúng đòn, chết ngã ngửa lửa tắt, căng bụng phả lửa xanh; bụng phình nổi gân, tay chân que, lửa xanh trên đầu",
  ngay: "2026-12-24",
  soDo: SO_DO,
  xuong: (id, k) => xuongVien(id, k, SO_DO),
  ve: (id, k) => veNguoi(VE, id, k),
};
