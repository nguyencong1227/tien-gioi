// Thiết Giáp Âm Binh (Q-40), 68x84: thân binh tướng chết trận, giáp sắt nặng kín người, bên trong chỉ còn khói xanh rỉ qua kẽ giáp; vác đại đao.
// Đánh: vung đại đao bổ dọc, chậm và nặng. Động tác riêng: TỤ KHÓI, mũ nhấc khỏi cổ, khói trào ra rồi hút lại vào giáp.
import { bam, tong } from "../so-sanh-opus-56/net.mjs";
import { lop } from "./bon-chan.mjs";
import { haiChan, haiTay, xuongVien } from "./xuong-vien.mjs";
import { soKhung, theMoi, veNguoi, vetCao } from "./xuong-nguoi.mjs";
import { giapLa, giapVai, matLua, veKiem, soDoNga } from "./giap.mjs";

const SAT = [0x0c1016, 0x1c222c, 0x303947, 0x4a5568, 0x6a778c, 0x94a2b4, 0xcad4de];
const DONG = [0x4a3418, 0x8a6830, 0xc8a458];
const NGU = [0x2c0c14, 0x5c1a24, 0x943038];
const KHOI = [0x1c5c8c, 0x3ca4dc, 0x9ce4ff, 0xf0fcff];
const DAO = { sat: [0x3a4656, 0x71849a, 0xa8bccc, 0xf0f8ff], chan: [0x2c2018, 0x8a6830], me: 9 };
const VAC = -1.3;
const DAI = 31;
const NGA = [0, 1, 4, 10, 11, 11]; // dời ra trước khi ngã
const SO_DO = {
  rong: 68,
  dat: 74,
  hong: [26, 54.6],
  than: 1.5,
  dai: 15.4,
  co: [11.4, -0.04],
  dui: [9, 9.4],
  tay: [9, 9.4],
  chanX: [22, 31],
  tayV: [
    [11, 9.6],
    [12, 8],
  ],
  r: { hong: 8, bung: 8.8, vai: 9.4, so: 7.4, tay: 3.7, chan: 4.4 },
  saiDi: 9,
  saiChay: 13,
  truDi: 0.68,
  truChay: 0.52,
  nhac: 4,
  ngua: true,
  dong: {
    di: (k, t) => ({
      // nặng: thân chìm xuống mỗi khi một chân dậm
      y: 0.9 - 0.9 * Math.cos(t * 4 * Math.PI),
      tay: haiTay([11, 9.6], [7 + 4 * Math.cos(t * 2 * Math.PI), 13]),
      vk: VAC + 0.05 * Math.sin(t * 4 * Math.PI),
    }),
    chay: (k, t) => ({
      than: -0.24,
      y: 0.6 - 1.2 * Math.abs(Math.sin(t * 2 * Math.PI)),
      tay: haiTay([4, 13], [13, 8]),
      vk: -2.5 + 0.06 * Math.sin(t * 4 * Math.PI),
    }),
    danh: (k) =>
      [
        { x: -1, y: 1, than: 0.04, tay: haiTay([8, 6], [10, 6]), vk: -1.6 },
        {
          x: -4,
          y: 3,
          than: 0.2,
          chan: haiChan([-4, 2]),
          tay: haiTay([0, -5], [4, -6]),
          vk: -2.2,
        },
        {
          x: -4,
          y: 0.6,
          than: 0.1,
          chan: haiChan([-4, 5]),
          tay: haiTay([10, -5], [12, -4]),
          vk: -1.35,
        },
        {
          x: -5,
          y: 4,
          than: -0.36,
          dau: 0.06,
          chan: haiChan([-6, 7]),
          tay: haiTay([11, 7], [12, 5]),
          vk: 0.36,
        },
        {
          x: -5,
          y: 5,
          than: -0.42,
          dau: 0.02,
          chan: haiChan([-6, 7]),
          tay: haiTay([9, 9], [11, 7]),
          vk: 0.46,
        },
        {
          x: -2,
          y: 2,
          than: -0.14,
          chan: haiChan([-2, 3]),
          tay: haiTay([10, 9], [11, 7]),
          vk: -0.85,
        },
      ][k],
    rieng: (k) =>
      [
        { y: 1.4, than: -0.04, dau: -0.1, nhac: 1, ra: 0.25 },
        { y: 0.4, than: 0.04, dau: 0.06, nhac: 4, ra: 0.6, tay: haiTay([10, 8], [-2, 11]) },
        { y: -0.6, than: 0.1, dau: 0.14, nhac: 7, ra: 1, tay: haiTay([10, 7], [-5, 8]) },
        { y: -0.6, than: 0.1, dau: 0.1, nhac: 6, ra: 0.8, tay: haiTay([10, 7], [-5, 8]) },
        { y: 0.6, than: 0, dau: 0, nhac: 2.4, ra: 0.45, tay: haiTay([10, 9], [4, 11]) },
        { y: 1.8, than: -0.06, dau: -0.12, nhac: 0, ra: 0.12 },
      ][k],
  },
};
/** Cụm khói tròn, sáng ở trên. */
function cum(v, cx, cy, r, dam, dac = 0.3) {
  for (let j = Math.floor(cy - r); j <= cy + r; j++)
    for (let i = Math.floor(cx - r); i <= cx + r; i++) {
      const d = Math.hypot(i - cx, j - cy) / r;
      if (d > 1 || i < 2 || j < 2 || i > v.w - 3 || j > SO_DO.dat) continue;
      v.phu(i, j, KHOI[j < cy - r * 0.3 ? 2 : d > 0.7 ? 0 : 1], v.dac(i, j) ? dam * dac : dam);
    }
}
const VE = {
  w: 68,
  h: 84,
  soDo: SO_DO,
  R: SAT,
  D: [0x061420, 0x0c2436, 0x143c58, 0x1c5c8c, 0x3ca4dc],
  ao: SAT,
  quan: [0x141a22, 0x242c38, 0x384354, 0x526074, 0x74839a],
  giay: SAT,
  vay: { toi: 0.24, r: [8.6, 5.8], gau: DONG },
  loe: 1.12,
  cheMat: true,
  mat: KHOI[2],
  vien: 0x04070c,
  mauThan(u, w, s) {
    // tấm hộ tâm liền ở ngực, dưới là giáp lá
    if ((u - 3) ** 2 + (w - 3.4) ** 2 < 17)
      return (u - 3) ** 2 + (w - 3.4) ** 2 > 11.6 ? DONG[1] : tong(SAT, s + 0.12);
    return giapLa(SAT, 3.2)(u, w, s);
  },
  sauLung(v, x, k, id) {
    if (x.p.nhac) x.dau[1] -= x.p.nhac; // mũ nhấc khỏi cổ
    if (id === "chet" && k > 2) return;
    // vải choàng rách sau lưng
    const lac = Math.sin((k / soKhung(id)) * 2 * Math.PI);
    const bay = { chay: 6, di: 2, danh: [0, 0, 2, 6, 5, 2][k] }[id] ?? 0;
    const [a, b] = x.vai;
    const day = Math.min(SO_DO.dat - 3, b + 32 - bay);
    const X = (m) => Math.max(3, m);
    v.da(
      [
        [a, b - 4],
        [a - 8, b - 2],
        [X(a - 12 - bay * 0.6), (b + day) / 2],
        [X(a - 13 - bay + lac), day - 2],
        [X(a - 10 - bay), day - 6],
        [X(a - 8 - bay + lac), day],
        [X(a - 5 - bay * 0.6), day - 5],
        [a - 2, day - 1],
      ],
      (m, n) =>
        tong([0x0c1420, 0x16243a, 0x223a58, 0x34547a], 0.6 + Math.sin(m * 0.9 + n * 0.12) * 0.24),
    );
  },
  trenThan(v, x, k, id) {
    const tat = id === "chet" ? k * 0.18 : 0;
    // khói xanh rỉ qua kẽ giáp ở eo và nách
    for (let w = -7; w <= 8; w += 0.6) {
      const [a, b] = x.T(-6.6, w);
      if (v.dac(Math.round(a), Math.round(b)))
        v.px(a, b, tat > 0.5 ? SAT[1] : KHOI[bam(Math.round(w * 2), k) > 0.5 ? 2 : 1]);
    }
    for (let w = -7.4; w <= 8.4; w += 0.5)
      for (const u of [-4.8, -5.6]) {
        const [a, b] = x.T(u, w);
        if (v.dac(Math.round(a), Math.round(b)))
          v.px(a, b, DONG[u < -5 ? 0 : w > 3 && w < 6 ? 2 : 1]);
      }
    if (x.p.nhac)
      for (let i = 0; i < 8; i++)
        cum(
          v,
          x.vai[0] + 1 + (bam(i, 1) - 0.5) * 6,
          x.vai[1] - 5 - bam(i, 2) * x.p.nhac * 1.4,
          2 + bam(i, 3) * 1.6,
          0.9,
          0.9,
        );
  },
  trenDau(v, x, D, r) {
    lop(
      v,
      (t) => {
        // mũ trụ kín: vòm, chóp đồng có ngù, tấm che mặt có khe
        t.khoi(
          [[...D(-r * 0.86, r * 0.3), r * 0.46, ...D(-r * 1.06, r * 1), r * 0.36]],
          (a, b, s) => tong(SAT, s * 0.7),
          { dinh: 0.4, day: 2.4 },
        );
        t.khoi(
          [
            [...D(0, -r * 0.26), r * 1.02],
            [...D(r * 0.2, r * 0.5), r * 0.66],
          ],
          (a, b, s) => tong(SAT, s * 0.95),
          { dinh: 0.5, day: 4 },
        );
        // chóp nhọn và ngù lông đỏ sẫm ngả về sau
        t.khoi(
          [
            [...D(-r * 0.1, -r * 1.3), r * 0.26, ...D(-r * 0.8, -r * 1.5), r * 0.26],
            [...D(-r * 0.8, -r * 1.5), r * 0.26, ...D(-r * 1.4, -r * 1), r * 0.14],
          ],
          (a, b, s) => tong(NGU, s),
          { dinh: 0.3, day: 1.6 },
        );
        t.khoi(
          [[...D(0, -r * 1.1), r * 0.24, ...D(0, -r * 1.72), r * 0.1]],
          (a, b, s) => tong(DONG, s),
          { dinh: 0.3, day: 1.4 },
        );
        t.khoi(
          [[...D(-r * 1, -r * 0.34), r * 0.16, ...D(r * 1.04, -r * 0.34), r * 0.16]],
          (a, b, s) => tong(DONG, s),
          { dinh: 0.3, day: 1 },
        );
      },
      { dam: 0.4 },
    );
    v.da(
      [D(-r * 0.24, -r * 0.18), D(r * 1, -r * 0.18), D(r * 0.98, r * 0.2), D(-r * 0.2, r * 0.2)],
      0x04080e,
    );
    for (const a of [0.2, 0.5, 0.8]) v.net([D(r * a, r * 0.42), D(r * a, r * 0.82)], SAT[0]);
  },
  cam(v, x, k, id) {
    const g = x.chan[0].ban;
    if (id === "chet" && k > 2) veKiem(v, [33, SO_DO.dat - 1.6], 0.02, DAI, 2.6, SO_DO.dat, DAO);
    else {
      const goc =
        x.p.vk ??
        (id === "chet" ? [-1.2, -0.9, -0.5][k] : id === "trung" ? [-1.15, -1.2, -1.28][k] : VAC);
      veKiem(v, g, goc, DAI, 2.6, SO_DO.dat, DAO);
      v.khoi([[...g, 3.1]], (a, b, s) => tong(SAT, s), { dinh: 0.4, day: 2.4 });
    }
    giapVai(v, x, SAT, 6, DONG[1], SO_DO.dat);
  },
  sau(v, x, D, k, id) {
    const n = soKhung(id);
    const tat = id === "chet" ? k : 0;
    if (tat < 3)
      matLua(v, D, SO_DO.r.so, KHOI.slice(1), {
        y: -0.04,
        chay: tat ? 0 : id === "danh" || id === "rieng" ? 2 : 1,
        x: [0.16, 0.62],
      });
    // sợi khói bốc từ vai và gót
    for (let i = 0; i < 9 && tat < 4; i++) {
      const t = (k / n + i / 9) % 1;
      const tren = i % 2;
      const a = (tren ? x.vai[0] - 7 : x.hong[0]) + (bam(i, 31) - 0.5) * (tren ? 9 : 22) - t * 3;
      const b = (tren ? x.vai[1] - 3 : SO_DO.dat) - t * 10;
      cum(v, a, b, 1 + (1 - t) * 1.2, 0.6 * (1 - t), 0);
    }
    if (x.p.ra)
      for (let i = 0; i < 44; i++) {
        // khói trào ra quanh thân, dày và rộng theo `ra`
        const g = bam(i, 4) * 6.283 + k * 0.3;
        const q = 9 + x.p.ra * (6 + bam(i, 5) * 11);
        cum(
          v,
          x.hong[0] + 3 + Math.cos(g) * q,
          x.hong[1] - 8 + Math.sin(g) * q * 1.05,
          1.6 + x.p.ra * 3.4 * bam(i, 6),
          0.16 + 0.26 * x.p.ra,
          0,
        );
      }
    const [a, b] = x.chan[0].ban;
    if (id === "danh" && k === 3) {
      vetCao(v, [a - 10, b - 6], 34, -1.2, 0.36, [KHOI[1], KHOI[3]], 7);
    }
    if (id === "danh" && k === 4)
      for (let i = 0; i < 8; i++) cum(v, 46 + i * 2.6, SO_DO.dat - bam(i, 8) * 5, 1.4, 0.5, 0);
    if (id === "chet" && k > 1)
      // hồn khói thoát khỏi giáp rỗng, bay lên và nhạt dần
      for (let i = 0; i < 10; i++)
        cum(
          v,
          x.vai[0] + 6 + (bam(i, 9) - 0.5) * 18,
          SO_DO.dat - 14 - (k - 2) * 9 - bam(i, 10) * 12,
          3.4 - (k - 2) * 0.6,
          0.7 - (k - 2) * 0.17,
          0.2,
        );
  },
};
export const THIET_GIAP_AM_BINH = {
  ma: "Q-40",
  the: theMoi("Q-40", "Thiết Giáp Âm Binh", 68, 84),
  w: 68,
  h: 84,
  rieng: "Tụ khói",
  chu_thich:
    "Thiết Giáp Âm Binh 68x84, 39 khung: đứng vác đại đao, bước nặng, chạy kéo đao, bổ dọc, trúng đòn, chết giáp rỗng đổ hồn khói bay, nhấc mũ khói trào rồi hút lại; giáp đen, mũ chóp ngù đỏ",
  ngay: "2026-12-24",
  soDo: SO_DO,
  xuong: (id, k) => xuongVien(id, k, soDoNga(SO_DO, id, k, NGA)),
  ve: (id, k) => veNguoi({ ...VE, soDo: soDoNga(SO_DO, id, k, NGA) }, id, k),
};
