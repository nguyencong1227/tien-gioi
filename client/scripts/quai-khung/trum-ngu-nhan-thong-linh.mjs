// Ngư Nhân Thống Lĩnh (T-30, id `ngu_nhan_thong_linh`), 104x104: TRÙM Bãi Neo Đắm ở Hàn Giao Lĩnh (#3434); người dùng đã duyệt hình (mục 127), chờ bản đồ `han_giao_linh` mới vào game.
// Người cá mập đứng hai chân, giáp da cá mập đính đinh sắt gỉ, vây lưng rách, đuôi cá mập, chĩa ba rèn từ MỎ NEO thuyền đắm (khoen neo còn ở đốc cán, dây xích quấn tay).
// Đánh: lao cả người đâm chĩa (Thủy Xoa Thích). Động tác riêng: CẮM NEO DẬY SÓNG, giơ chĩa cắm phập xuống đất, cột nước đội lên hai bên. Chết: buông chĩa, ngã ngửa.
import { bam, tong } from "../so-sanh-opus-56/net.mjs";
import { he, lop } from "./bon-chan.mjs";
import { giapVai, soDoNga, veVuKhi } from "./giap.mjs";
import { soKhung, veDai, veNguoi } from "./xuong-nguoi.mjs";
import { haiChan, haiTay, tuTheVien, xuongVien } from "./xuong-vien.mjs";

const W = 104;
const H = 104;
const DAT = 97;
const PI = Math.PI;
const DA = [0x14222e, 0x21394a, 0x335468, 0x4a7288, 0x6a94a6, 0x96b9c2, 0xc8dede];
const BUNG = [0x5c6c74, 0x8fa0a2, 0xc0cbc6, 0xe6ebe0, 0xfafaf0];
const GIAP = [0x1c1a22, 0x302d38, 0x4a4650, 0x68636a, 0x8c8788];
const SAT = [0x23272f, 0x3d444f, 0x606a76, 0x8f9aa4, 0xccd6da];
const GI = [0x4a2418, 0x84422a, 0xb8683c];
const VAI = [0x16304c, 0x20507a, 0x3478a6, 0x66a8c8];
const VANG = [0x6c4a20, 0xb08838, 0xe8c868];
const NUOC = [0x1c5684, 0x3488b8, 0x78c8e4, 0xe0f8ff];
const MIENG = [0x3a0c18, 0x7c2430];

const SO_DO = {
  rong: W,
  dat: DAT,
  hong: [43, 66],
  than: 1.4,
  dai: 21,
  co: [11, 0.22],
  dui: [14.6, 14.6],
  tay: [13, 13],
  chanX: [35, 51],
  tayV: [
    [24.6, 7],
    [17, 17],
  ],
  r: { hong: 8.8, bung: 10, vai: 12.4, so: 8.4, tay: 5, chan: 5.6 },
  saiDi: 15,
  saiChay: 23,
  truDi: 0.62,
  truChay: 0.44,
  nhac: 4.4,
  ngua: true,
  dong: {
    tho: (k, t) => ({
      tho: (1 - Math.cos(t * 2 * PI)) / 2,
      y: -1.3 * Math.sin(t * PI) ** 2,
      ham: 0.12 + 0.12 * Math.sin(t * PI) ** 2,
      vk: -PI / 2,
    }),
    di: (k, t) => ({
      than: -0.07,
      tay: haiTay([24.4, 7 + Math.cos(t * 4 * PI)], [15 + 3 * Math.cos(t * 2 * PI), 18]),
      vk: -PI / 2 - 0.06 + 0.03 * Math.sin(t * 2 * PI),
    }),
    // chạy: chúi người, chĩa cắp ngang hông chĩa ra trước
    chay: (k, t) => ({
      than: -0.34,
      dau: 0.14,
      ham: 0.4,
      tay: haiTay([10, 17 + Math.cos(t * 4 * PI)], [20, 16 + Math.cos(t * 4 * PI)]),
      vk: -0.12 + 0.03 * Math.sin(t * 2 * PI),
      tam: 36,
      doc: 26,
    }),
    // hạ tấn -> kéo chĩa về sau -> lấy đà -> LAO ĐÂM -> ghì -> thu
    danh: (k) =>
      [
        { y: 2, tay: haiTay([15, 9], [17, 14]), vk: -1, tam: 34, doc: 28 },
        {
          x: -5,
          y: 5,
          than: 0.1,
          chan: haiChan([-7, 3]),
          tay: haiTay([-3, 12], [15, 11]),
          vk: -0.16,
          tam: 40,
          doc: 16,
        },
        {
          x: -7,
          y: 7,
          than: 0.14,
          dau: -0.1,
          ham: 0.5,
          chan: haiChan([-8, 4]),
          tay: haiTay([-7, 11], [12, 12]),
          vk: -0.06,
          tam: 38,
          doc: 14,
        },
        {
          x: 1,
          y: 8,
          than: -0.5,
          dau: 0.3,
          ham: 1,
          chan: haiChan([-13, 13]),
          tay: haiTay([20, 9], [10, 14]),
          vk: 0.05,
          tam: 27,
          doc: 34,
          dam: 1,
        },
        {
          x: 1,
          y: 8.6,
          than: -0.46,
          dau: 0.26,
          ham: 0.8,
          chan: haiChan([-13, 13]),
          tay: haiTay([17, 11], [8, 15]),
          vk: 0.08,
          tam: 27,
          doc: 34,
          dam: 2,
        },
        {
          x: -1,
          y: 3,
          than: -0.12,
          ham: 0.3,
          chan: haiChan([-4, 5]),
          tay: haiTay([17, 11], [15, 16]),
          vk: -1.1,
          tam: 34,
          doc: 28,
        },
      ][k],
    trung: (k) => ({
      x: [-2, -3, -1][k],
      y: [0, 2, 1][k],
      than: [0.24, 0.1, 0.04][k],
      dau: [0.42, -0.2, -0.06][k],
      ham: [1, 0.5, 0.2][k],
      mat: k > 1 ? 1 : 0,
      tay: [haiTay([25, 3], [14, -14]), haiTay([24.6, 6], [18, 8]), haiTay([24.6, 7], [17, 15])][k],
      vk: -PI / 2 + [-0.14, -0.06, -0.02][k],
    }),
    // ngã ngửa theo bảng chung; hai khung đầu tay còn ghì chĩa, cách xa mặt
    chet: (k) => ({
      ...tuTheVien("chet", k, { ...SO_DO, dong: {} }),
      ...(k < 2 && {
        tay: [haiTay([25, 2], [12, -16]), haiTay([24, 9], [14, -12])][k],
        vk: -PI / 2 + [-0.16, 0.12][k],
      }),
      // nằm: tay gần vắt lên bụng, tay xa buông qua đầu
      ...(k > 3 && { tay: haiTay([21, -5 + (k - 4) * 1.5], [-9, -9 + (k - 4) * 4]) }),
    }),
    // giơ cao -> dồn sức -> cắm xuống -> nước đội lên -> gầm giữa hai cột nước -> thu
    rieng: (k) => ({
      x: [0, -1, 1, 1, 0, 0][k],
      y: [-1, -2, 9, 9, 6, 1][k],
      than: [0.1, 0.18, -0.3, -0.26, 0.06, 0][k],
      dau: [0.14, 0.24, -0.1, 0.1, 0.42, 0.06][k],
      ham: [0.3, 0.6, 0.6, 0.8, 1, 0.2][k],
      chan: haiChan([0, -2, -8, -8, -6, 0].map((a) => [a, -a])[k]),
      tay: [
        haiTay([23, -7], [17, 4]),
        haiTay([21, -14], [18, -6]),
        haiTay([24, 7], [17, 12]),
        haiTay([24, 8], [17, 13]),
        haiTay([24.6, 6], [6, -20]),
        haiTay([24.6, 7], [17, 17]),
      ][k],
      // giơ thì mũi vẫn chúc xuống để cắm
      vk: [PI / 2 - 0.3, PI / 2 - 0.2, PI / 2 - 0.04, PI / 2 - 0.02, PI / 2 - 0.02, -PI / 2][k],
      tam: [34, 38, undefined, undefined, undefined, undefined][k],
      doc: [18, 12, 28, 28, 28, undefined][k],
      cam: k > 1 && k < 5,
      cot: k,
    }),
  },
};

const goc = (x) => x.p.vk ?? -PI / 2;
/** Phần cán trước / sau tay. Đứng thẳng: đốc sát đất; cắm xuống: mũi ngập đất. */
function tamCan(x) {
  const [, b] = x.chan[0].ban;
  const s = Math.max(0.3, Math.abs(Math.sin(goc(x))));
  if (x.p.cam) return [(DAT + 3 - b) / s, x.p.doc];
  return [x.p.tam ?? Math.min(48, (b - 3) / s), x.p.doc ?? (DAT - b) / s];
}

/** Chĩa ba mỏ neo: `i` dọc cán (0 ở tay), mũi ở `truoc`, khoen neo ở đốc. */
function chiaNeo(v, tay, g, sau, truoc) {
  const sat = (i, j, l) =>
    bam(Math.round(i / 4), Math.round(j / 5), 401) + bam(Math.round(i), Math.round(j), 410) * 0.3 >
    0.98
      ? GI[l > 2 ? 2 : l > 1 ? 1 : 0]
      : SAT[Math.min(4, l)];
  const mat = (j) => (j < -0.5 ? 3 : j < 0.6 ? 2 : 1);
  lop(
    v,
    (t) =>
      veVuKhi(t, tay, g, sau, truoc, 11, DAT, (i, j) => {
        const q = truoc - i;
        const a = Math.abs(j);
        // khoen neo ở đốc
        const kh = Math.hypot(i + sau - 3.4, j);
        if (i < -sau + 7) return kh < 3.6 && kh > 1.7 ? sat(i, j, mat(j) + 1) : null;
        // ngạnh giữa
        if (q < 9 && a <= Math.min(2.6, q * 0.42)) return a < 0.5 ? SAT[4] : sat(i, j, mat(j));
        // hai tay neo cong như chữ U, chót có ngạnh loe
        if (q < 21) {
          const d = Math.hypot((q - 10.6) * 0.92, j);
          if (q > 10 && d < 10.2 && d > 7.4) return sat(i, j, d > 9.3 ? 1 : mat(j) + 1);
          if (q <= 10 && q > 1.6) {
            const m = Math.min(1.9, (q - 1.6) * 0.5) + (q > 5 && q < 8.4 ? (8.4 - q) * 0.5 : 0);
            if (Math.abs(a - 8.7) < m) return sat(i, j, a > 9 ? 1 : mat(j) + 1);
          }
        }
        // cán sắt thuôn, đai vàng ở chỗ giao
        if (q >= 9 && a < 1.9) {
          if (q > 21 && q < 23.4) return VANG[j < -0.4 ? 2 : 1];
          return sat(i, j, mat(j));
        }
        return null;
      }),
    { dam: 0.45 },
  );
}

/** Đuôi cá mập: thân đuôi thon rồi vây trăng khuyết, thuỳ trên dài hơn. */
function duoiCa(v, x, k, id) {
  const t = k / soKhung(id);
  const nam = id === "chet" && k > 2;
  const vay = { tho: 0.1, di: 0.2, chay: 0.16, danh: 0.1, trung: 0.1, chet: 0, rieng: 0.12 }[id];
  const g0 = nam ? 0.1 : PI - 0.5 - (id === "chay" ? -0.36 : 0);
  const cong = nam ? 0 : 0.5 + vay * Math.sin(t * 2 * PI);
  // ngã ngửa: đuôi bẹp dưới hai chân
  const o = nam ? [x.hong[0] + 3, DAT - 5] : [x.hong[0] - 4, x.hong[1] + 2];
  const d = veDai(v, o, [7, 7, 6, 5], g0, g0 + cong, [6.4, 2.4], DA.slice(0, 6), DAT - 2, 0.4);
  const [m, n] = d.at(-1);
  const p = d.at(-2);
  const D = he([m, n], -Math.atan2(n - p[1], m - p[0]));
  const giu = ([a, b]) => [Math.max(2, Math.min(W - 3, a)), Math.max(2, Math.min(DAT, b))];
  const s = nam ? 0.5 : 1;
  lop(
    v,
    (q) =>
      q.da(
        [
          D(-3, -1.6),
          D(3, -7 * s),
          D(10, -12 * s),
          D(6, -4 * s),
          D(4.6, 0),
          D(6, 4 * s),
          D(7, 8 * s),
          D(1, 5 * s),
          D(-3, 1.6),
        ].map(giu),
        (a, b) => tong(DA, 0.56 - (b - n) * 0.025 - (bam(a, b >> 1, 402) - 0.5) * 0.14),
      ),
    { dam: 0.3 },
  );
}

const VE = {
  w: W,
  h: H,
  soDo: SO_DO,
  R: GIAP,
  D: DA.slice(1, 6),
  ao: null,
  quan: DA.slice(0, 6),
  giay: DA.slice(1),
  cheMat: true,
  vien: 0x0a1018,
  // bụng da trắng hở giữa hai vạt giáp; giáp da cá mập đính đinh, đai vải xanh Giao tộc
  mauThan(u, w, s) {
    if (u < -7 && u > -11.4) return u > -8 ? VANG[1] : tong(VAI, s * 0.95);
    if (u >= -7 && u < 9 && w > 3.4 + Math.abs(u) * 0.16)
      return tong(BUNG, s * 0.9 - (Math.round(u + 40) % 4 === 0 ? 0.2 : 0));
    if (Math.abs(w - 2.6 - Math.abs(u) * 0.16) < 0.9 && u > -7 && u < 9.6) return VANG[0];
    const [a, b] = [((u % 5) + 5) % 5, ((w % 5) + 5) % 5];
    if (a < 1.1 && b < 1.1) return SAT[4];
    return tong(GIAP, s * 0.94 - (a > 4.2 ? 0.16 : 0));
  },
  sauLung(v, x, k, id) {
    duoiCa(v, x, k, id);
    // vây lưng cá mập, mép sau rách hai khấc
    if (id === "chet" && k > 2) return;
    const N = (a, b) => x.T(a, b);
    lop(
      v,
      (t) =>
        t.da(
          [
            N(15, -6),
            N(17, -15),
            N(16, -25),
            N(11, -21),
            N(9.6, -22),
            N(7, -16),
            N(5, -16.6),
            N(1, -8),
          ],
          (a, b) => tong(DA, 0.62 - (b - x.vai[1]) * 0.018 - (bam(a >> 1, b, 403) - 0.5) * 0.12),
        ),
      { dam: 0.3 },
    );
  },
  trenThan(v, x, k, id) {
    // hai vạt da cá mập và khăn xanh rủ trước đùi
    const t = k / soKhung(id);
    if (id === "chet" && k > 2) {
      // nằm: vạt giáp và khăn trải dọc theo đùi, chùng xuống đất
      for (const [i, b] of [-3, 4, 1].entries())
        veDai(
          v,
          [x.hong[0] + 2, x.hong[1] + b],
          i === 2 ? [7, 7, 6] : [7, 7, 4],
          0.06 + i * 0.04,
          0.3,
          i === 2 ? [3.6, 2.6] : [5.4, 4.4],
          i === 2 ? VAI : GIAP,
          DAT - 1,
          0.35,
        );
      return;
    }
    for (const [i, a] of [-6, 6, 0].entries())
      veDai(
        v,
        [x.hong[0] + a, x.hong[1] + 3],
        i === 2 ? [6, 6, 5] : [6, 6],
        PI / 2 + (id === "chay" ? 0.6 : 0.06),
        PI / 2 + (id === "chay" ? 0.9 : 0.1) + 0.14 * Math.sin((t + i * 0.2) * 2 * PI),
        i === 2 ? [3.6, 2.4] : [5, 4],
        i === 2 ? VAI : GIAP,
        DAT,
        0.35,
      );
  },
  trenDau(v, x, D, r) {
    const ha = x.p.ham * r * 0.62;
    // cổ dày nối vai
    lop(
      v,
      (t) =>
        t.khoi([[...x.vai, r * 1.1, ...D(-r * 0.2, r * 0.2), r * 1.02]], (a, b, s) =>
          tong(DA, s * 0.9),
        ),
      { dam: 0.2 },
    );
    // hàm dưới trắng
    lop(
      v,
      (t) =>
        t.khoi(
          [[...D(0, r * 0.55), r * 0.62, ...D(r * 1.4, r * 0.62 + ha), r * 0.3]],
          (a, b, s) => tong(BUNG, s * 0.96),
          { dinh: 0.4, day: 3 },
        ),
      { dam: 0.4 },
    );
    // khoang miệng
    v.da(
      [
        D(r * 0.1, r * 0.22),
        D(r * 1.7, r * 0.2),
        D(r * 1.5, r * 0.5 + ha * 0.9),
        D(r * 0.4, r * 0.46 + ha * 0.5),
      ],
      (a, b) => MIENG[(a + b) % 5 === 0 ? 1 : 0],
    );
    // đầu trên: nêm dài, mõm nhọn; nửa dưới trắng dần
    lop(
      v,
      (t) =>
        t.khoi(
          [
            [...D(-r * 0.36, -r * 0.16), r * 1.02, ...D(r * 0.8, -r * 0.24), r * 0.72],
            [...D(r * 0.8, -r * 0.24), r * 0.72, ...D(r * 2.06, -r * 0.22), r * 0.26],
          ],
          (a, b, s) => tong(DA, s * 0.92 + 0.02),
          { dinh: 0.7, day: 4.4 },
        ),
      { dam: 0.3 },
    );
    v.net([D(r * 0.2, r * 0.34), D(r * 1, r * 0.3), D(r * 1.9, r * 0.04)], BUNG[3]);
    v.net([D(r * 0.3, r * 0.22), D(r * 1, r * 0.2), D(r * 1.9, -r * 0.06)], BUNG[2]);
    // răng nhọn so le hai hàm
    for (let i = 0; i < 6; i++) {
      const e = 0.44 + i * 0.22;
      v.px(...D(r * e, r * (0.46 - i * 0.04)).map(Math.floor), 0xffffff);
      if (x.p.ham > 0.3)
        v.px(...D(r * e, r * 0.36 + ha * (0.5 + i * 0.09)).map(Math.floor), 0xffffff);
    }
    // ba khe mang
    for (const e of [-0.36, -0.62, -0.88])
      v.net([D(r * e, -r * 0.02), D(r * (e - 0.1), r * 0.62)], DA[0]);
    // sẹo lưới cũ vắt qua sống mũi, vòng vàng ở vây má
    v.net([D(r * 0.9, -r * 0.86), D(r * 1.24, -r * 0.3)], DA[6]);
    v.net([D(r * 1.16, -r * 0.74), D(r * 1.4, -r * 0.34)], DA[6]);
  },
  cam(v, x, k, id) {
    const nam = id === "chet" && k > 1;
    if (nam)
      chiaNeo(
        v,
        [[0, 0, 52, 59, 63, 63][k], DAT - [0, 0, 24, 6, 3.4, 3.4][k]],
        [0, 0, -0.7, -0.06, 0, 0][k],
        26,
        34,
      );
    else {
      const [truoc, sau] = tamCan(x);
      chiaNeo(v, x.chan[0].ban, goc(x), sau, truoc);
    }
    const g = [x.chan[0].ban[0], Math.min(x.chan[0].ban[1], DAT - 3)];
    v.khoi([[...g, 4]], (a, b, s) => tong(DA.slice(1), s * 0.95), { dinh: 0.4, day: 2.4 });
    // vây ở cẳng tay + xích quấn cổ tay
    const c = x.chan[0];
    const D = he(c.gap, -Math.atan2(c.ban[1] - c.gap[1], c.ban[0] - c.gap[0]));
    if (!nam)
      v.da([D(1, 3), D(-3, 10), D(5, 7.6), D(9, 3)], (a, b) => tong(DA, 0.6 - (b % 3) * 0.12));
    for (let i = 0; i < 9; i++) {
      const [a, b] = D(9.4 + (i % 2) * 1.6, -4 + i);
      if (b < DAT) v.px(a, b, SAT[i % 2 ? 4 : 2]);
    }
    // giáp vai: nửa vỏ sò lớn, gân toả
    giapVai(v, x, SAT, 8.4, VANG[1], DAT);
    const [m, n] = [c.goc[0] - 0.4, Math.min(c.goc[1], DAT - 13)];
    for (const e of [-2.5, -2, -PI / 2, -1.1, -0.6])
      v.net(
        [
          [m, n + 3],
          [m + Math.cos(e) * 7, n + 1 + Math.sin(e) * 7],
        ],
        SAT[1],
      );
  },
  sau(v, x, D, k, id) {
    const r = SO_DO.r.so;
    // mắt nhỏ vàng, con ngươi đen, mày xương tối
    const cham = (a, b, c) => v.px(...D(r * a, r * b).map(Math.floor), c);
    v.net([D(r * 0.36, -r * 0.5), D(r * 0.92, -r * 0.34)], DA[0]);
    if (x.p.mat !== 0) {
      cham(0.54, -0.26, 0xffd84a);
      cham(0.68, -0.26, 0xfff4b0);
      cham(0.8, -0.24, 0x1a1008);
    } else cham(0.62, -0.26, DA[0]);
    if (x.p.dam) tiaDam(v, x);
    if (x.p.cot !== undefined) cotNuoc(v, x.p.cot);
    // nước nhỏ từ người xuống
    const t = k / soKhung(id);
    if (id !== "chet")
      for (let i = 0; i < 6; i++) {
        const f = (t + bam(i, 404)) % 1;
        const [a, b] = [x.hong[0] - 18 + i * 7, x.hong[1] + 2 + f * 26];
        if (!v.dac(Math.round(a), Math.round(b))) v.phu(a, b, NUOC[2], 0.85 * (1 - f * 0.6));
      }
  },
};

/** Đòn đâm: ba luồng nước xoắn chạy dọc ba ngạnh, bọt toé ở mũi. */
function tiaDam(v, x) {
  const D = he(x.chan[0].ban, -goc(x));
  const [truoc] = tamCan(x);
  const manh = x.p.dam === 1 ? 1 : 0.55;
  for (const j of [-9, 0, 9])
    for (let i = 0; i < 30; i += 0.5) {
      const [a, b] = D(truoc - 2 - i, j + Math.sin(i * 0.5 + j) * 1.6 + Math.sign(j) * 2);
      if (a > 2 && a < W - 3 && b > 2 && b < DAT && !v.dac(Math.round(a), Math.round(b)))
        for (const [d, c] of [
          [0, 3],
          [1, 2],
          [-1, 2],
        ])
          if (!v.dac(Math.round(a), Math.round(b + d)))
            v.phu(a, b + d, NUOC[i > 20 ? 1 : c], manh * (1 - i / 34));
    }
  for (let i = 0; i < 26; i++) {
    const h = (bam(i, 405) - 0.5) * 2.6;
    const l = 2 + bam(i, 406) * (x.p.dam === 1 ? 9 : 15);
    const [a, b] = D(truoc - 3 + Math.cos(h) * l, Math.sin(h) * l * 1.6);
    if (a > 2 && a < W - 4 && b > 2 && b < DAT)
      for (const d of [0, 1]) v.phu(a + d, b, NUOC[i % 3 ? 3 : 2], 0.95);
  }
}

/** Hai cột nước đội lên từ đất, thân xoắn, đầu cột xoè bọt; chỉ hiện SAU người. */
function cotNuoc(v, k) {
  const cao = [0, 0, 16, 52, 78, 26][k];
  if (!cao) return;
  const dam = k === 5 ? 0.6 : 0.95;
  for (const [i, cx] of [13, 89].entries()) {
    const h = cao * (i ? 1 : 0.88);
    for (let j = 0; j < h; j++) {
      const q = j / h;
      const r =
        4.4 +
        5 * (1 - q) ** 2.4 +
        3.4 * Math.exp(-(((q - 0.9) / 0.1) ** 2)) +
        bam(j >> 1, i, k + 412) * 1.6;
      const tam = cx + Math.sin(j * 0.16 + k) * 1.4;
      for (let a = -r; a <= r; a++) {
        const [m, n] = [Math.round(tam + a), Math.round(DAT - j)];
        if (m < 2 || m > W - 3 || n < 2 || v.dac(m, n)) continue;
        if (j > h - 1 - (a / r) ** 2 * 7) continue; // đỉnh cột vồng tròn
        // sợi nước chạy dọc cột, xô lệch từng đoạn chứ không thành sọc chéo đều
        const van = Math.sin(
          a * 1.25 + Math.sin(j * 0.13 + i * 2 - k) * 2.2 + bam(j >> 2, i, 411) * 1.6,
        );
        const mep = Math.abs(a) > r - 1.4 || j > h - 3.4 - (a / r) ** 2 * 7;
        v.phu(m, n, NUOC[mep ? 3 : van > 0.55 ? 2 : van > -0.4 ? 1 : 0], dam);
      }
    }
    for (let j = 0; j < 14; j++) {
      const g = -PI * bam(j, i, 407);
      const l = 5 + bam(j, i, 408) * 9;
      const [m, n] = [cx + Math.cos(g) * l, DAT - h + 4 + Math.sin(g) * l];
      if (m > 2 && m < W - 3 && n > 2) v.phu(m, n, NUOC[3], 0.9 * dam);
    }
  }
  // đất nứt, nước loang quanh mũi chĩa
  for (let a = 6; a < W - 6; a++)
    if (bam(a >> 1, k, 409) > 0.35 && !v.dac(a, DAT)) v.phu(a, DAT, NUOC[a % 3 ? 2 : 3], dam);
}

const sdKhung = (id, k) => soDoNga(SO_DO, id, k, [0, 0, 2, 0, -3, -3]);

export const NGU_NHAN_THONG_LINH = {
  ma: "T-30",
  the: { doi_tuong: "Ngư Nhân Thống Lĩnh", nhom: "T" },
  w: W,
  h: H,
  rieng: "Cắm Neo Dậy Sóng",
  chu_thich:
    "Ngư Nhân Thống Lĩnh 104x104, 39 khung: người cá mập cầm chĩa mỏ neo; thở, đi, chạy, lao đâm, trúng đòn, ngã ngửa, cắm neo gọi hai cột nước",
  ngay: "2026-12-29",
  soDo: SO_DO,
  xuong: (id, k) => xuongVien(id, k % soKhung(id), sdKhung(id, k % soKhung(id))),
  ve: (id, k) => veNguoi({ ...VE, soDo: sdKhung(id, k % soKhung(id)) }, id, k),
};
