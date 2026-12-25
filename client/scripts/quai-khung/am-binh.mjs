// Âm Binh (Q-37), 44x54: lính chết trận mặc giáp rỉ, trong mũ chỉ có hai đốm lửa xanh, ống chân tan dần thành khói; bước đều như còn nghe trống trận, vác giáo.
// Đánh: thu giáo rồi lao đâm. Động tác riêng: DỘNG GIÁO, nện cán giáo xuống đất ba nhịp, lửa xanh bùng lên.
import { bam, tong, tron } from "../so-sanh-opus-56/net.mjs";
import { lop } from "./bon-chan.mjs";
import { haiChan, haiTay, xuongVien } from "./xuong-vien.mjs";
import { theMoi, veNguoi } from "./xuong-nguoi.mjs";
import { giapLa, giapVai, matLua, veGiao, soDoNga } from "./giap.mjs";

const SAT = [0x10202c, 0x20384a, 0x34566c, 0x4e7690, 0x7098b0, 0x98bccc, 0xc8e2ea];
const RI = [0x3c2018, 0x6c3c24, 0x9c6038];
const LUA = [0x2470b0, 0x54c4f8, 0xe4fbff];
const GIAO = {
  go: [0x3a2418, 0x6e4a2c],
  sat: [0x50707e, 0x9cc0cc, 0xe8f8fc],
  ngu: [0x6c1c1c, 0xb03a30],
};
const VAC = -1.46; // giáo dựng gần thẳng đứng
const NGA = [0, 0, 1, 4, 4, 4]; // dời ra trước khi ngã
const SO_DO = {
  rong: 44,
  dat: 47,
  hong: [17, 34.4],
  than: 1.52,
  dai: 9,
  co: [7.4, 0.04],
  dui: [5.8, 6.2],
  tay: [5.6, 5.8],
  chanX: [15, 20],
  tayV: [
    [8.2, 5],
    [6.4, 7.4],
  ],
  r: { hong: 4.6, bung: 4.8, vai: 4.8, so: 5.2, tay: 1.9, chan: 2.2 },
  saiDi: 7.4,
  saiChay: 11,
  truDi: 0.6,
  truChay: 0.42,
  nhac: 3.4,
  ngua: true,
  dong: {
    di: (k, t) => ({
      // bước đều: tay cầm giáo giữ yên, tay kia đánh thẳng
      tay: haiTay([8.2, 5], [Math.cos(t * 2 * Math.PI) * 6, 9]),
      vk: VAC + 0.04 * Math.sin(t * 4 * Math.PI),
    }),
    chay: (k, t) => ({
      tay: haiTay([5, 7], [10, 4.4]),
      vk: -0.24 + 0.05 * Math.sin(t * 4 * Math.PI),
    }),
    danh: (k) =>
      [
        { x: -0.6, y: 0.6, tay: haiTay([3, 6.4], [8.6, 4]), vk: -0.9 },
        {
          x: -4,
          y: 2.4,
          than: 0.06,
          chan: haiChan([-3, 2]),
          tay: haiTay([-7, 4], [5, 4]),
          vk: -0.14,
        },
        {
          x: -3,
          y: 2,
          than: -0.2,
          chan: haiChan([-4, 4.6]),
          tay: haiTay([1, 5], [9, 3]),
          vk: -0.06,
        },
        {
          x: -1.6,
          y: 3,
          than: -0.42,
          dau: 0.14,
          chan: haiChan([-4.4, 7]),
          tay: haiTay([8.4, 3], [10, 2]),
          vk: 0,
        },
        {
          x: -1.6,
          y: 3,
          than: -0.36,
          dau: 0.1,
          chan: haiChan([-4, 6.4]),
          tay: haiTay([5, 4], [10, 2]),
          vk: 0.03,
        },
        {
          x: -0.6,
          y: 1,
          than: -0.1,
          chan: haiChan([-1, 2]),
          tay: haiTay([6, 6], [8, 5]),
          vk: -0.8,
        },
      ][k],
    rieng: (k) =>
      [
        { y: -0.4, than: 0.04, dau: 0.06, tay: haiTay([8, 1], [6, 7]), nhac: 5 },
        { y: 1, than: -0.04, dau: -0.08, tay: haiTay([8.4, 5.6], [6, 7.6]), nhac: 0, nen: 1 },
        { y: -0.4, than: 0.04, dau: 0.06, tay: haiTay([8, 0], [6, 7]), nhac: 6 },
        { y: 1.2, than: -0.04, dau: -0.08, tay: haiTay([8.4, 5.8], [6, 7.6]), nhac: 0, nen: 2 },
        { y: -0.6, than: 0.08, dau: 0.16, tay: haiTay([8, -1], [6, 7]), nhac: 7 },
        { y: 1.4, than: -0.06, dau: -0.1, tay: haiTay([8.4, 6], [6, 7.8]), nhac: 0, nen: 3 },
      ][k],
  },
};
const VE = {
  w: 44,
  h: 54,
  soDo: SO_DO,
  R: SAT,
  D: [0x0c1822, 0x14283a, 0x20405a, 0x3a6884, 0x5c90ac],
  ao: [0x142430, 0x22384a, 0x304e62, 0x44687e, 0x5e8498],
  quan: [0x122230, 0x1e3648, 0x2e5068, 0x467086, 0x6694a8],
  giay: [0x10202c, 0x20384a, 0x34566c, 0x4e7690],
  vay: { toi: 0.12, r: [4.9, 3.4], gau: RI },
  cheMat: true,
  mat: LUA[1],
  vien: 0x060e14,
  mauThan(u, w, s) {
    // vảy sắt, đôi mảng rỉ nâu
    const ri = bam(Math.round(u / 1.6), Math.round(w / 1.6), 21) > 0.82;
    const c = giapLa(SAT)(u, w, s);
    return ri ? tron(c, RI[1], 0.6) : c;
  },
  trenThan(v, x) {
    // đai da + khoá, lửa âm ở chỗ giáp thủng bên sườn
    for (let w = -4.8; w <= 5; w += 0.5) {
      const [a, b] = x.T(-3.8, w);
      if (v.dac(Math.round(a), Math.round(b))) v.px(a, b, RI[w > 2 && w < 3.4 ? 2 : 0]);
    }
    for (const [u, w, c] of [
      [1, 1.6, LUA[2]],
      [1, 2.6, LUA[1]],
      [0, 1.6, LUA[1]],
      [2, 1.4, LUA[0]],
      [-0.6, 2.4, LUA[0]],
    ])
      v.px(...x.T(u, w), c);
  },
  trenDau(v, x, D, r) {
    lop(
      v,
      (t) => {
        // mũ trụ: vòm, vành, che gáy; chóp gãy
        t.khoi(
          [[...D(-r * 0.9, r * 0.3), r * 0.4, ...D(-r * 1, r * 0.9), r * 0.34]],
          (a, b, s) => tong(SAT, s * 0.7),
          { dinh: 0.4, day: 2 },
        );
        t.khoi(
          [
            [...D(-r * 0.1, -r * 0.42), r * 0.94],
            [...D(-r * 0.1, -r * 1.3), r * 0.24, ...D(-r * 0.3, -r * 1.62), r * 0.14],
          ],
          (a, b, s) => tong(SAT, s * 0.95),
          { dinh: 0.35, day: 3 },
        );
        t.khoi(
          [[...D(-r * 1.1, -r * 0.2), r * 0.2, ...D(r * 1.1, -r * 0.24), r * 0.18]],
          (a, b, s) => tong(RI, s + 0.1),
          { dinh: 0.3, day: 1 },
        );
      },
      { dam: 0.4 },
    );
  },
  cam(v, x, k, id) {
    const g = x.chan[0].ban;
    if (id === "chet" && k > 2) veGiao(v, [20, SO_DO.dat - 0.4], 0.02, 15, 19, SO_DO.dat, GIAO);
    else {
      const goc =
        x.p.vk ??
        (id === "chet" ? [-1.2, -0.8, -0.4][k] : id === "trung" ? [-1.1, -1.25, -1.4][k] : VAC);
      const dung = Math.abs(goc) > 1.2;
      // cán trượt trong tay: đoạn trước dài nhất mà mũi còn trong khung, cả cây luôn dài như nhau
      const truoc = dung
        ? 29 - Math.max(0, 31 - g[1])
        : Math.min(18, (v.w - 4 - g[0]) / Math.cos(goc));
      veGiao(
        v,
        [g[0] + 0.6, g[1]],
        goc,
        dung ? SO_DO.dat - g[1] - (x.p.nhac ?? 0) : 30 - truoc,
        truoc,
        SO_DO.dat,
        GIAO,
      );
      v.khoi([[...g, 1.7]], (a, b, s) => tong(this.D, s * 0.9 + 0.2), { dinh: 0.4, day: 1.6 });
    }
    giapVai(v, x, SAT, 3.1, RI[1], SO_DO.dat);
  },
  sau(v, x, D, k, id) {
    const n = { tho: 4, di: 8, chay: 6 }[id] ?? 6;
    const tat = id === "chet" ? k : 0;
    if (tat < 3)
      matLua(v, D, SO_DO.r.so, LUA, { chay: tat ? 0 : id === "rieng" && x.p.nen ? 2 : 1 });
    if (id !== "chet")
      // ống chân tan thành khói: trong dần về phía đất, vài sợi khói cuộn quanh gót
      for (let b = SO_DO.dat - 7; b <= SO_DO.dat; b++)
        for (let a = 1; a < v.w - 1; a++) {
          if (!v.dac(a, b)) continue;
          const q = (b - SO_DO.dat + 7) / 7;
          v.s.set(a, b, tron(v.mau(a, b), 0x4c9cc8, q * 0.5), Math.round(255 - q * 95));
        }
    for (let i = 0; i < 7 && tat < 5; i++) {
      const t = (k / n + i / 7) % 1;
      const a = x.hong[0] + (bam(i, 31) - 0.5) * 16 - t * 3;
      const b = SO_DO.dat - t * (tat ? 16 : 8);
      if (a > 2 && a < v.w - 3 && !v.dac(Math.round(a), Math.round(b))) {
        v.phu(a, b, LUA[1], 0.55 * (1 - t));
        v.phu(a + 1, b, LUA[0], 0.4 * (1 - t));
      }
    }
    if (id === "danh" && k === 3) {
      const [a, b] = x.chan[0].ban;
      for (const j of [-3, 3])
        v.net(
          [
            [a + 2, b + j],
            [Math.min(v.w - 4, a + 13), b + j * 0.6],
          ],
          LUA[1],
        );
    }
    if (x.p.nen) {
      // sóng lửa xanh lan trên đất, mỗi nhịp rộng thêm
      const g = x.chan[0].ban[0];
      const r = 5 + x.p.nen * 4;
      for (let i = -r; i <= r; i++) {
        const [a, b] = [g + i, SO_DO.dat - (Math.abs(i) > r - 3 ? 2 : 0)];
        if (a < 2 || a > v.w - 3) continue;
        v.phu(a, b, LUA[1], 0.85);
        if (Math.abs(i) > r - 3) v.phu(a, b - 1.4, LUA[2], 0.8);
      }
    }
  },
};
export const AM_BINH = {
  ma: "Q-37",
  the: theMoi("Q-37", "Âm Binh", 44, 54),
  w: 44,
  h: 54,
  rieng: "Dộng giáo",
  chu_thich:
    "Âm Binh 44x54, 39 khung: đứng vác giáo, bước đều, chạy chĩa giáo, thu giáo lao đâm, trúng đòn, chết ngã giáo rơi, nện cán giáo ba nhịp; giáp rỉ, mắt lửa xanh, ống chân tan khói",
  ngay: "2026-12-24",
  soDo: SO_DO,
  xuong: (id, k) => xuongVien(id, k, soDoNga(SO_DO, id, k, NGA)),
  ve: (id, k) => veNguoi({ ...VE, soDo: soDoNga(SO_DO, id, k, NGA) }, id, k),
};
