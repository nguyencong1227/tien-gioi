// Huyết Ảnh (Q-23), 44x46: BÓNG đỏ trên đàn tế cũ, áo trùm rách không thấy mặt, chỉ hai mắt than hồng; vạt áo lê trên đất tan thành máu loãng.
// Đánh (đứng xa phóng đạn): dang tay bắn ba tia máu. Động tác riêng: HOÁ VŨNG MÁU, sụp thành vũng rồi trồi lên.
import { bam, tong } from "../so-sanh-opus-56/net.mjs";
import { lop } from "./bon-chan.mjs";
import { haiChan, haiTay, xuongVien } from "./xuong-vien.mjs";
import { soKhung, theMoi, veCau, veMong, veNguoi } from "./xuong-nguoi.mjs";

const BONG = [0x1c060c, 0x360c16, 0x561422, 0x7a2030, 0xa03440, 0xc85a5c, 0xe89088];
const LUA = [0x9c1424, 0xf03c40, 0xffb090];
const SO_DO = {
  rong: 44,
  dat: 40,
  hong: [18.6, 28],
  than: 1.36,
  dai: 8.4,
  co: [6.6, -0.12],
  dui: [5.8, 6.2],
  tay: [6, 6.4],
  chanX: [17, 21.4],
  tayV: [
    [6, 5],
    [8.6, 3],
  ],
  r: { hong: 4.6, bung: 5, vai: 4.8, so: 5.2, tay: 1.9, chan: 2 },
  saiDi: 6.4,
  saiChay: 11,
  truDi: 0.62,
  truChay: 0.42,
  nhac: 1.4,
  ngua: true,
  dong: {
    danh: (k) =>
      [
        { x: -0.8, y: 0.8, than: -0.04, tay: haiTay([4, 4], [6, 2]) },
        { x: -2, y: 1.6, than: 0.14, dau: -0.1, tay: haiTay([2.6, 3], [4, 1.6]) },
        { x: -2.4, y: 1, than: 0.22, dau: 0.1, tay: haiTay([-7, -6], [6, -8]) },
        {
          x: 1,
          y: 0.6,
          than: -0.14,
          dau: 0.06,
          chan: haiChan([-1.6, 2]),
          tay: haiTay([9, -4], [9.4, -6]),
        },
        {
          x: 0.6,
          y: 0.8,
          than: -0.1,
          chan: haiChan([-1.6, 2]),
          tay: haiTay([9.6, 0], [10, -2]),
        },
        { x: 0, y: 0.4, than: -0.02, tay: haiTay([7.4, 4], [9, 2]) },
      ][k],
    rieng: (k) =>
      [
        { y: 1, than: -0.04, dau: -0.1, tay: haiTay([4, 7], [6, 6]) },
        { y: 3, than: -0.1, dau: -0.16, tay: haiTay([5, 8], [7, 7]) },
        { y: 4, than: -0.1, dau: -0.1, tay: haiTay([7, 6], [8, 5]) },
        { y: 2, than: 0.1, dau: 0.1, tay: haiTay([7, -7], [9, -8]) },
        { y: 0, than: 0.14, dau: 0.14, tay: haiTay([-6, -8], [8, -9]) },
        { y: 0.2, than: 0.02, tay: haiTay([5, 3], [8, 1]) },
      ][k],
  },
};
/** Độ bẹp: 1 = đứng, nhỏ = sụp thành vũng. */
const BEP = [0.94, 0.58, 0.2, 0.46, 0.96, 1];
/** Ép cả hình về phía mặt đất theo hệ số `f`, loang ngang ra. */
function bep(v, cx, dat, f) {
  if (f >= 1) return;
  const cu = v.s.data.slice();
  v.s.data.fill(0);
  const ngang = 1 + (1 - f) * 0.4;
  for (let y = 0; y <= dat + 2 && y < v.h; y++)
    for (let x = 2; x < v.w - 2; x++) {
      const sy = y > dat ? y : Math.round(dat - (dat - y) / f);
      const sx = Math.round(cx + (x - cx) / ngang);
      if (sy < 0 || sy >= v.h || sx < 0 || sx >= v.w) continue;
      const o = (sy * v.w + sx) * 4;
      if (cu[o + 3]) v.s.data.set(cu.subarray(o, o + 4), (y * v.w + x) * 4);
    }
}
const VE = {
  w: 44,
  h: 46,
  soDo: SO_DO,
  R: BONG,
  D: [0x1c060c, 0x360c16, 0x561422, 0x7a2030, 0xa03440],
  quan: BONG,
  giay: [0x1c060c, 0x2c0a12, 0x360c16, 0x561422],
  vay: { toi: 0.96, r: [4.6, 3.6] },
  loe: 1.7,
  cheMat: true,
  mat: 0xff5040,
  vien: 0x0c0206,
  trenThan(v, x) {
    // vệt máu chảy dọc áo: sáng hơn nền một bậc
    for (const [w, d] of [
      [-2, 5],
      [0.6, 8],
      [3, 4],
    ])
      for (let i = 0; i < d; i++) {
        const [a, b] = x.T(3 - i, w + Math.sin(i * 0.8) * 0.5);
        if (v.dac(Math.round(a), Math.round(b))) v.px(a, b, i === d - 1 ? LUA[1] : LUA[0]);
      }
  },
  trenDau(v, x, D, r) {
    // mũ trùm chóp nhọn ngả sau, trong mũ là khoảng tối
    lop(
      v,
      (t) => {
        t.khoi(
          [
            [...D(-r * 0.12, -r * 0.1), r * 1.16],
            [...D(-r * 0.3, -r * 0.8), r * 0.6, ...D(-r * 1.1, -r * 1.36), r * 0.22],
            [...D(-r * 0.4, r * 0.7), r * 0.8],
          ],
          (a, b, s) => tong(BONG, s * 0.9 + 0.04),
          { dinh: 0.5, day: 3.4 },
        );
      },
      { dam: 0.3 },
    );
    v.khoi(
      [[...D(r * 0.42, r * 0.1), r * 0.66, ...D(r * 0.42, r * 0.4), r * 0.5]],
      () => 0x080104,
      { dinh: 0.3 },
    );
  },
  cam(v, x) {
    veMong(v, x.chan[2], [BONG[4], LUA[1]], 2, 0.6);
    veMong(v, x.chan[0], [BONG[5], LUA[1]], 3, 0.6);
  },
  sau(v, x, D, k, id) {
    const r = SO_DO.r.so;
    const n = soKhung(id);
    const tat = id === "chet" && k > 2;
    if (x.p.mat || id === "rieng")
      for (const e of [r * 0.16, r * 0.68]) {
        const [a, b] = D(e, r * 0.06).map(Math.floor);
        v.px(a, b, LUA[2]);
        v.px(a + 1, b, LUA[1]);
        if (id === "danh" && k > 1) v.px(a, b - 1, LUA[1]);
      }
    else if (!tat) v.net([D(r * 0.1, r * 0.1), D(r * 0.86, r * 0.1)], LUA[0]);
    // gấu áo rách: thủng răng cưa sát đất, máu loãng nhỏ xuống
    if (!tat)
      for (let a = 1; a < v.w - 1; a++)
        for (let b = SO_DO.dat - 4; b <= SO_DO.dat; b++)
          if (v.dac(a, b) && bam(a >> 1, 7) * 5 > SO_DO.dat - b + 2.6)
            v.s.set(a, b, bam(a, b) > 0.6 ? LUA[0] : BONG[1], 235);
    // tàn ảnh sau lưng
    const keo = { chay: 5, di: 3, danh: 2 }[id] ?? 0;
    if (keo) {
      const bong = [];
      for (let y = 0; y < SO_DO.dat; y++)
        for (let a = 0; a < v.w; a++) if (v.dac(a, y)) bong.push([a, y]);
      for (const m of [1, 2])
        for (const [a, y] of bong) {
          const i = a - keo * m;
          if (i > 1 && !v.s.alpha(i, y) && (m === 1 || (i + y) % 2))
            v.s.set(i, y, BONG[4], m === 1 ? 135 : 95);
        }
    }
    if (id === "danh" && (k === 3 || k === 4)) {
      const [a, b] = x.chan[0].ban;
      for (const h of [-1, 0, 1]) {
        const t = k === 3 ? 3 : 7;
        veCau(
          v,
          [Math.min(v.w - 4.4, a + t + (h ? 0 : 1.4)), b + h * (k === 3 ? 3 : 5) - 1],
          1.7,
          LUA,
          k === 3 ? 3 : 5,
        );
      }
    }
    if (id === "rieng") {
      bep(v, x.hong[0] + 1, SO_DO.dat, BEP[k]);
      const rong = [5, 12, 17, 14, 8, 3][k];
      for (let a = -rong; a <= rong; a++)
        for (let j = -1; j <= 1; j++) {
          const m = x.hong[0] + 1 + a;
          if (m < 2 || m > v.w - 3 || (a / rong) ** 2 + (j / 1.8) ** 2 > 1) continue;
          if (!v.dac(Math.round(m), SO_DO.dat + j) || j > 0)
            v.px(m, SO_DO.dat + j, LUA[bam(a, j, k) > 0.8 ? 1 : 0]);
        }
      if (k === 2 || k === 3)
        for (let i = 0; i < 7; i++)
          v.px(
            x.hong[0] - 9 + i * 3.2,
            SO_DO.dat - 5 - bam(i, k, 2) * (k === 3 ? 16 : 6),
            LUA[i % 2],
          );
    } else if (id === "tho" || id === "trung") {
      const t = k / n;
      v.px(x.hong[0] - 4, Math.min(SO_DO.dat, 30 + t * 10), LUA[1]);
    }
  },
};
export const HUYET_ANH = {
  ma: "Q-23",
  the: theMoi("Q-23", "Huyết Ảnh", 44, 46),
  w: 44,
  h: 46,
  rieng: "Hoá vũng máu",
  chu_thich:
    "Huyết Ảnh 44x46, 39 khung: thở, lướt lê vạt áo, chạy kéo tàn ảnh, dang tay bắn ba tia máu, trúng đòn, chết đổ xuống, sụp thành vũng máu rồi trồi lên; áo trùm đỏ sẫm, chỉ thấy hai mắt",
  ngay: "2026-12-24",
  soDo: SO_DO,
  xuong: (id, k) => xuongVien(id, k, SO_DO),
  ve: (id, k) => veNguoi(VE, id, k),
};
