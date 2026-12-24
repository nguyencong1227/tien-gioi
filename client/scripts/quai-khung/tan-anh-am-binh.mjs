// Tàn Ảnh Âm Binh (Q-43), 52x46: BÓNG của lính chết trận còn đứng thành hàng dưới cửa trời: giáp xám khói, mũ mào gãy, lưng cắm cờ lệnh rách, tay cầm mã tấu cong; từ gối xuống tan hẳn.
// Khác Âm Binh thật (Q-37: giáp rỉ, giáo dài): dáng lom khom, kéo tàn ảnh. Đánh: gồng thấp rồi LAO chém ngang. Động tác riêng: NHẬP HÀNG, hai bóng lính bước ra hai bên thành hàng ngang.
import { bam, tong, tron } from "../so-sanh-opus-56/net.mjs";
import { lop } from "./bon-chan.mjs";
import { haiChan, haiTay, xuongVien } from "./xuong-vien.mjs";
import { soKhung, theMoi, veNguoi, vetCao } from "./xuong-nguoi.mjs";
import { giapLa, giapVai, matLua, soDoNga, veVuKhi } from "./giap.mjs";

const W = 52;
const H = 46;
const BONG = [0x1c2634, 0x334254, 0x506276, 0x73889c, 0x9cb0c0, 0xc6d4de, 0xeef6fa];
const VAI = [0x2e2a44, 0x4a4468, 0x6c648e, 0x968eb4];
const TUA = [0x5c2c3c, 0x9a4c5c];
const LUA = [0x5c94c0, 0xb4e4fa, 0xffffff];
const SAT = [0x5a6c7c, 0x94a8b6, 0xccdae2, 0xffffff];
const NGA = [0, 0, 1, 3, 3, 3]; // dời ra trước khi ngã
const DAT = 40;
const SO_DO = {
  rong: W,
  dat: DAT,
  hong: [23, 28.6],
  than: 1.32,
  dai: 8,
  co: [6.6, -0.1],
  dui: [5.6, 5.8],
  tay: [5.4, 5.6],
  chanX: [20.6, 26],
  tayV: [
    [6.4, 5.4],
    [7.4, 4],
  ],
  r: { hong: 4.2, bung: 4.4, vai: 4.7, so: 4.8, tay: 1.8, chan: 2.1 },
  saiDi: 6.4,
  saiChay: 11,
  truDi: 0.62,
  truChay: 0.42,
  nhac: 2.4,
  ngua: true,
  dong: {
    di: (k, t) => ({
      than: -0.05,
      tay: haiTay([5.6 + Math.cos(t * 2 * Math.PI), 6], [3 - 5 * Math.cos(t * 2 * Math.PI), 7.6]),
      vk: 0.62 + 0.08 * Math.sin(t * 2 * Math.PI),
    }),
    chay: (k, t) => ({
      than: -0.34,
      dau: 0.2,
      tay: haiTay([-6, 4 + Math.sin(t * 4 * Math.PI) * 0.8], [9, 1]),
      vk: 2.86 + 0.06 * Math.sin(t * 4 * Math.PI),
    }),
    danh: (k) =>
      [
        { x: -1, y: 2, than: -0.12, chan: haiChan([-1, 1]), tay: haiTay([1, 7], [8, 3]), vk: 1.4 },
        {
          x: -4,
          y: 4,
          than: -0.24,
          dau: 0.2,
          chan: haiChan([-4, 2]),
          tay: haiTay([-7, 1], [8, 3]),
          vk: 3.3,
        },
        {
          x: -4.6,
          y: 4.4,
          than: -0.2,
          dau: 0.24,
          chan: haiChan([-4.6, 2]),
          tay: haiTay([-7, -3], [8, 2]),
          vk: 3.9,
        },
        {
          x: 3,
          y: 2.6,
          than: -0.5,
          dau: 0.24,
          chan: haiChan([-5, 9]),
          tay: haiTay([9.4, 2], [-5, 5]),
          vk: 0.1,
        },
        {
          x: 3,
          y: 3,
          than: -0.44,
          dau: 0.18,
          chan: haiChan([-4.4, 8.6]),
          tay: haiTay([7, 6], [-4, 6]),
          vk: 0.66,
        },
        { x: 1, y: 1.2, than: -0.14, chan: haiChan([-1, 3]), tay: haiTay([6, 6], [4, 7]), vk: 0.7 },
      ][k],
    rieng: (k) => {
      const n = [0.2, 0.6, 1, 1, 0.6, 0.2][k];
      return {
        than: 0.14 * n,
        dau: 0.1 * n,
        y: -0.6 * n,
        // giơ mã tấu ngang mặt như chào hàng quân
        tay: haiTay([6.4 + n, 5.4 - 7 * n], [7.4, 4 + 2 * n]),
        vk: 0.62 - 2.1 * n,
        hang: n,
      };
    },
  },
};
/** Mã tấu: chuôi quấn tua đỏ, lưỡi cong nở ở mũi. */
function veDao(v, tay, goc) {
  const dai = 14;
  veVuKhi(v, tay, goc, 4, dai, 3.6, DAT, (i, j) => {
    if (i < 0.8) return Math.abs(j) < 0.8 ? (i < -2.6 ? SAT[1] : TUA[Math.round(i) & 1]) : null;
    if (i < 2) return Math.abs(j) < 2.2 ? SAT[0] : null;
    const cong = ((i - 2) / 12) ** 2 * -2.2;
    const u = j - cong;
    const m = Math.min(1.1 + ((i - 2) / 12) * 1.2, (dai - i) * 1.1);
    if (u < -0.9 || u > m) return null;
    return SAT[u < 0 ? 1 : u > m - 0.8 ? 3 : 2];
  });
}
/** Cờ lệnh rách cắm sau lưng: cán gỗ nhạt thấy rõ, vải đuôi nheo bay ra sau, mép tua rách, một sọc sáng. */
function veCo(v, [x0, y0], h, f, phan) {
  const [ux, uy] = [Math.cos(h), Math.sin(h)];
  const dai = Math.min(20, (y0 - 3) / Math.max(0.2, -uy));
  const [tx, ty] = [x0 + ux * dai, y0 + uy * dai];
  lop(v, (t) => {
    for (let j = 0; j < 9; j++) {
      // đuôi nheo: giữa khoét vào, hai chót dài
      const l = 6 + Math.abs(j - 4) * 1.3 + (bam(j, 61) - 0.5) * 2;
      for (let i = 0; i < l; i += 0.5) {
        if (j === 6 && i > 3 && i < 5) continue; // lỗ thủng
        const s = Math.sin((f - i / 9) * 2 * Math.PI) * 1.2 * (i / 10);
        const a = tx - ux * (j + 1.6) - i * (0.7 + 0.3 * phan);
        const b = ty - uy * (j + 1.6) + s + i * (1 - phan) * 0.4;
        if (a < 2 || b < 2) continue;
        t.px(a, b, VAI[j === 4 ? 3 : j === 0 || j === 8 ? 0 : i > l - 1.5 ? 1 : s > 0.3 ? 1 : 2]);
      }
    }
    t.net(
      [
        [x0, y0],
        [tx, ty],
      ],
      0xa8987c,
    );
    t.net(
      [
        [x0 + 1, y0],
        [tx + 1, ty],
      ],
      0x5c5044,
    );
    t.px(tx, ty - 1, SAT[3]);
    t.px(tx + 1, ty - 1, SAT[1]);
  });
}
const VE = {
  w: W,
  h: H,
  soDo: SO_DO,
  R: BONG,
  D: [0x1c2634, 0x334254, 0x506276, 0x73889c, 0x9cb0c0],
  ao: [0x28344a, 0x3e4e64, 0x5a6c82, 0x7c90a4, 0xa2b4c2],
  quan: [0x222e40, 0x384860, 0x546680, 0x768aa0, 0x9cb0c0],
  giay: BONG,
  vay: { toi: 0.5, r: [4.5, 3.6], gau: VAI },
  cheMat: true,
  mat: LUA[1],
  vien: 0x0c121c,
  mauThan(u, w, s) {
    if (Math.abs(u + 3.4) < 0.8) return VAI[w > 1.6 ? 3 : 0];
    return giapLa(BONG, 2.4)(u, w, s);
  },
  sauLung(v, x, k, id) {
    if (id === "chet" && k > 2) return;
    const f = k / soKhung(id);
    const gio = { chay: 1, danh: 0.9, di: 0.6 }[id] ?? 0.35;
    const goc = -Math.PI / 2 - 0.3 + (1.32 - Math.min(2, x.p.goc ?? 1.32 + x.p.than)) * 0.5;
    veCo(v, [x.vai[0] - 4, x.vai[1] + 6], goc, f, gio);
  },
  trenDau(v, x, D, r) {
    lop(
      v,
      (t) => {
        t.khoi(
          [[...D(-r * 0.7, r * 0.2), r * 0.5, ...D(-r * 1.06, r * 1.06), r * 0.36]],
          (a, b, s) => tong(BONG, s * 0.66),
          { dinh: 0.4, day: 2 },
        );
        t.khoi([[...D(-r * 0.06, -r * 0.34), r * 1]], (a, b, s) => tong(BONG, s * 0.96), {
          dinh: 0.35,
          day: 3,
        });
        // mào gãy: một nửa còn dựng, một nửa cụt
        t.da(
          [
            D(-r * 0.7, -r * 1.06),
            D(-r * 1.3, -r * 1.86),
            D(-r * 0.1, -r * 1.7),
            D(r * 0.1, -r * 1.2),
          ],
          (a, b) => TUA[(a + b) % 3 ? 1 : 0],
        );
      },
      { dam: 0.4 },
    );
    v.da(
      [D(-r * 0.1, -r * 0.2), D(r * 1.06, -r * 0.2), D(r * 0.94, r * 0.8), D(r * 0.1, r * 0.8)],
      0x0a0f18,
    );
    v.net([D(-r * 0.9, -r * 0.3), D(r * 1.16, -r * 0.3)], BONG[5]);
    v.net([D(r * 0.44, -r * 0.2), D(r * 0.5, r * 0.8)], BONG[3]);
  },
  cam(v, x, k, id) {
    const g = x.chan[0].ban;
    if (id === "chet" && k > 2) veDao(v, [34, DAT - 1], 0);
    else {
      const goc =
        x.p.vk ?? (id === "chet" ? [-1, -0.8, -0.5][k] : id === "trung" ? [-0.8, 0, 0.4][k] : 0.62);
      veDao(v, g, goc);
      v.khoi([[...g, 1.6]], (a, b, s) => tong(BONG, s * 0.8), { dinh: 0.4, day: 1.6 });
    }
    giapVai(v, x, BONG, 2.9, BONG[5], DAT);
  },
  sau(v, x, D, k, id) {
    const n = soKhung(id);
    const t = k / n;
    const chet = id === "chet" ? k : 0;
    if (chet < 3)
      matLua(v, D, SO_DO.r.so, LUA, { y: 0.14, chay: id === "danh" || id === "rieng" ? 1 : 0 });
    const than = [];
    for (let y = 1; y <= DAT + 1; y++)
      for (let a = 1; a < W - 1; a++) if (v.dac(a, y)) than.push([a, y, v.mau(a, y)]);
    if (id !== "chet")
      // từ gối xuống tan dần: mép răng khói cuộn theo khung
      for (const [a, y, c] of than) {
        const q = (y - (DAT - 9)) / 9;
        if (q <= 0) continue;
        const song = 0.5 + 0.5 * Math.sin(a * 0.9 + (t + bam(y, 5) * 0.2) * 2 * Math.PI);
        v.s.set(a, y, tron(c, LUA[0], q * 0.45), Math.round(255 - q * (90 + song * 90)));
      }
    else if (k > 2)
      // chết: vài mảng rã thành khói
      for (const [a, y, c] of than)
        if (bam(a >> 1, y >> 1, 71) < (k - 2) * 0.07) v.s.set(a, y, tron(c, LUA[0], 0.5), 150);
    // tàn ảnh: đúng dáng khung này, dời đi, chỉ vào chỗ trống
    const an = (dx, dam, thua, mau = LUA[0]) => {
      for (const [a, y, c] of than) {
        const i = Math.round(a + dx);
        if (i < 1 || i > W - 2 || y > DAT || v.s.alpha(i, y)) continue;
        if (thua && (i + y) % 2) continue;
        // nhạt dần về mép khung để bóng không bị cắt thẳng
        const mep = Math.min(1, i / 6, (W - 1 - i) / 6);
        v.s.set(i, y, tron(c, mau, 0.45), Math.round(dam * mep * 255 * (y > DAT - 8 ? 0.6 : 1)));
      }
    };
    if (x.p.hang) {
      an(15 * x.p.hang, 0.7, false);
      an(-15 * x.p.hang, 0.7, false);
    } else if (chet < 3) {
      const keo = { chay: 5, danh: [1, 2, 2, 8, 5, 2][k], di: 3 }[id] ?? 2;
      an(-keo, 0.42, false);
      if (id === "chay" || id === "danh") an(-keo * 2, 0.32, true);
    }
    // sợi khói bốc
    for (let i = 0; i < 7; i++) {
      const q = (t + i / 7) % 1;
      const a = x.hong[0] + (bam(i, 73) - 0.5) * 20 - q * 3;
      const b = DAT - q * (chet > 2 ? 20 : 9);
      if (a > 2 && a < W - 4 && !v.dac(Math.round(a), Math.round(b)))
        for (const d of [0, 1]) v.phu(a + d, b, LUA[d ? 0 : 1], 0.5 * (1 - q));
    }
    if (id === "danh" && k === 3) vetCao(v, [31, 23], 17, -1.1, 0.7, [LUA[0], LUA[2]], 4);
    if (id === "danh" && k === 4) vetCao(v, [31, 24], 17.4, -0.2, 0.9, [LUA[0], LUA[1]], 2.4);
  },
};
export const TAN_ANH_AM_BINH = {
  ma: "Q-43",
  the: theMoi("Q-43", "Tàn Ảnh Âm Binh", W, H),
  w: W,
  h: H,
  rieng: "Nhập hàng",
  chu_thich:
    "Tàn Ảnh Âm Binh 52x46, 39 khung: đứng lom khom, lê bước, chạy kéo tàn ảnh, gồng rồi lao chém, trúng đòn, chết ngã rã khói, hai bóng lính bước ra thành hàng; cờ rách sau lưng",
  ngay: "2026-12-24",
  soDo: SO_DO,
  xuong: (id, k) => xuongVien(id, k, soDoNga(SO_DO, id, k, NGA)),
  ve: (id, k) => veNguoi({ ...VE, soDo: soDoNga(SO_DO, id, k, NGA) }, id, k),
};
