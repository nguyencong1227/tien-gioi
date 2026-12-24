// Bách Miếu Xà Vương (T-25), 72x72: TRÙM CHƯƠNG Ma Xà Hoang. Hổ mang chúa được trăm miếu thờ tới mức thân HOÁ ĐÁ như pho tượng: vảy đá phủ rêu, thếp vàng bong tróc, mang bạnh viền vàng, vương miện nạm hồng ngọc, dải lụa đỏ buộc cổ, đuôi còn dính xác da lột.
// Khói hương bốn phía chảy VỀ thân. Đánh: bạnh mang rồi bổ cả đầu đá xuống đất, đá vụn văng. Động tác riêng: LỘT XÁC, vỏ đá nứt sáng rồi vỡ tung, lộ vảy ngọc lục, đá lại phủ dần.
// Chết: nứt, sụp thành đống đá, vương miện rơi.
import { bam, tong, tron, Tranh } from "../so-sanh-opus-56/net.mjs";
import { he, lop } from "./bon-chan.mjs";
import { bongRan, hamDuoi, phaCua, toThan, veLuoi, xuongRan } from "./xuong-ran.mjs";

const W = 72;
const DAT = 64;
const PI = Math.PI;
const PHAN_THAN = 0.66;
const DA = [0x1c2420, 0x323e38, 0x4c5a50, 0x6c7a6c, 0x919e8c, 0xbcc6b0];
const REU = [0x24401c, 0x3c6424, 0x5c8c34, 0x8cb850];
const KIM = [0x6c3c0c, 0xa86c18, 0xdca430, 0xf8d468, 0xfff4b8];
const NGOC = [0x06402c, 0x0c6c48, 0x18a068, 0x48d490, 0xa0f8c0, 0xf0fff0];
const BUNG = [0x585448, 0x8c8874, 0xbcb8a0, 0xe4e0c8];
const LUA = [0x6c0c18, 0xb41c28, 0xe83c38, 0xff8068];
const XAC = [0xa8a494, 0xe8e4d4];
const KHOI = 0xe8ecdc;
const VIEN = 0x0a100c;

export const SO_DO = {
  co_the: 1.9,
  dat: DAT,
  than: [10, 42],
  song: 19,
  bien: 4.8,
  dau: [48, 27],
  caoDau: 7.4,
  saiDi: 19,
  saiChay: 19,
  truDi: 1,
  truChay: 1,
  phanThan: PHAN_THAN,
  cuon: [32, 22, 9, 1.86],
  // cổ thon ở chỗ buộc lụa, mang bạnh rộng ngay sau đầu
  r: (s) =>
    (s < 0.45 ? 0.9 + 6.1 * Math.sin((s / 0.45) * PI * 0.5) : 7 - (s - 0.45) * 5.4) +
    6.4 * Math.exp(-(((s - 0.88) / 0.066) ** 2)),
};
const CAO = { ...SO_DO, dau: [47, 22] };

const TU_THE = {
  tho: (k) => {
    const t = (k / 4) * 2 * PI;
    return {
      dau: [0.3 * Math.sin(t), -0.4 * Math.cos(t)],
      goc: 0.04 * Math.sin(t),
      phong: 0.6 - 0.6 * Math.cos(t),
      luoi: [0, 0, 1, 0.5][k],
    };
  },
  danh: (k) =>
    [
      { dau: [-2, 0.4], goc: 0.14, phong: 1 },
      { dau: [-5, -0.6], goc: 0.36, phong: 2.6, ham: 0.5, cong: 1.3 },
      { dau: [3.6, 5], goc: -0.5, phong: 1, ham: 1.1, cong: 0.7, lao: 1 },
      { dau: [4.2, 14.6], goc: -0.36, phong: 0, ham: 0.7, cong: 0.8, bo: 1 },
      { dau: [3.4, 13], goc: -0.24, phong: 0, ham: 0.4, cong: 0.9, bo: 2 },
      { dau: [0.4, 3.4], goc: -0.04, phong: 0.4, bo: 3 },
    ][k],
  trung: (k) =>
    [
      { dau: [-5, 0.6], goc: 0.6, cong: 1.4, ham: 0.9, mat: 0, vun: 1 },
      { dau: [-5.4, 3.6], goc: -0.1, cong: 1.6, ham: 0.4, mat: 0, vun: 2 },
      { dau: [-1.8, 1.2], goc: 0, cong: 1.1 },
    ][k],
  // `vo` = phần vỏ đá còn lại, `nut` = độ sáng của vết nứt
  rieng: (k) =>
    [
      { dau: [-0.6, 1.6], goc: -0.1, nut: 0.4 },
      { dau: [-1.6, 4], goc: -0.3, mat: 0, nut: 1 },
      { dau: [-0.6, -0.6], goc: 0.2, ham: 0.6, nut: 1, vo: 0.62, tung: 1, phong: 1 },
      { dau: [0.4, -1.4], goc: 0.24, ham: 1, vo: 0, tung: 2, phong: 3 },
      { dau: [0.2, -1], goc: 0.1, ham: 0.3, vo: 0.12, tung: 3, phong: 2 },
      { dau: [0, 0], goc: 0, vo: 0.62, phong: 0.8 },
    ][k],
  chet: (k) =>
    [
      { dau: [-2.6, -0.4], goc: 0.6, cong: 1, ham: 1, mat: 0, nutDen: 0.4 },
      { dau: [-3.6, 4], goc: 0.2, cong: 1.4, ham: 0.8, mat: 0, nutDen: 0.7, vun: 1 },
      { dau: [3, 13], goc: -0.5, cong: 0.9, ham: 0.6, mat: 0, nutDen: 1, sup: 0.92, vun: 2 },
      { dau: [4.6, 99], goc: -0.06, cong: 0.8, ham: 0.4, mat: 0, nutDen: 1, sup: 0.76, vun: 2 },
      { dau: [4.8, 99], goc: -0.02, cong: 0.8, ham: 0.3, mat: 0, nutDen: 1, sup: 0.68, vun: 3 },
      { dau: [4.8, 99], goc: 0, cong: 0.8, ham: 0.24, mat: 0, nutDen: 1, sup: 0.64, vun: 4 },
    ][k],
};

const xuong = (id, k) =>
  TU_THE[id]
    ? xuongRan("rieng", k, { ...CAO, rieng: () => ({ cuon: 1, ...TU_THE[id](k) }) })
    : xuongRan(id, k, SO_DO);

const trong = (a, b) => a > 1 && a < W - 2 && b > 1 && b <= DAT + 1;

/** Mảnh đá vụn 2-3 điểm ảnh có mặt sáng, mặt tối. */
function manhDa(v, a, b, to, M) {
  [a, b] = [Math.round(a), Math.round(b)];
  for (let y = 0; y < to; y++)
    for (let x = 0; x < to; x++)
      if (trong(a + x, b + y) && !(to > 2 && x === to - 1 && y === 0))
        v.px(a + x, b + y, x + y === 0 ? M[4] : y === to - 1 ? M[1] : M[3]);
}

/** Dải khói hương từ `o` chảy về `d`: đầu dày lại gần thân, vệt sáng chạy vào theo pha. */
function khoiVe(v, o, d, pha, i, dam) {
  for (let j = 0; j <= 60; j++) {
    const t = j / 60;
    const l = Math.sin(t * PI * 2.4 + i * 1.7) * 3 * (1 - t * 0.5);
    const [ux, uy] = [d[0] - o[0], d[1] - o[1]];
    const n = Math.hypot(ux, uy);
    const [a, b] = [o[0] + ux * t - (uy / n) * l, o[1] + uy * t + (ux / n) * l];
    const sang = 0.5 + 0.5 * Math.sin((t * 1.5 - pha) * 2 * PI + i);
    for (let e = 0; e < 1 + t * 1.4; e++) {
      const [m, q] = [Math.round(a), Math.round(b + e)];
      if (trong(m, q) && !v.dac(m, q))
        v.phu(m, q, KHOI, dam * (0.3 + 0.6 * sang) * Math.min(1, t * 4 + 0.2));
    }
  }
}

/** Vương miện vàng ba ngọn, hồng ngọc ở giữa; `P` đổi toạ độ riêng ra điểm ảnh. */
function mien(v, P) {
  lop(
    v,
    (t) => {
      t.da(
        [
          P(-4.6, 0.6),
          P(-5.6, -5.4),
          P(-3, -2.8),
          P(-0.4, -7.4),
          P(1.8, -2.8),
          P(4.6, -4.8),
          P(3.8, 1),
        ],
        KIM[2],
      );
      t.net([P(-5.2, -4.8), P(-4.4, 0)], KIM[4]);
      t.net([P(-0.6, -6.6), P(-1.6, -2.4)], KIM[4]);
      t.net([P(4.4, -4.2), P(3.6, -1)], KIM[3]);
      t.net([P(-4.6, 0.4), P(3.8, 0.8)], KIM[1]);
    },
    { dam: 0.6, toi: VIEN },
  );
  const [a, b] = P(-0.6, -1.6).map(Math.floor);
  v.px(a, b, 0xff4850);
  v.px(a + 1, b, 0xb81028);
  v.px(a, b - 1, 0xffb0a8);
}

function ve(id, k) {
  const v = new Tranh(W, 72);
  const x = xuong(id, k);
  const { p, dau, diem } = x;
  const t0 = phaCua(id, k);
  const vo = p.vo ?? 1;
  const nut = p.nut ?? 0;
  const den = p.nutDen ?? 0;
  // ô vỏ đá: theo chiều dài và chiều ngang thân; ô nào có `h` >= vo thì đã bong
  const o = (dai, ngang) => bam(Math.floor(dai / 3.4), Math.floor((ngang + 1) * 2.2), 501);

  toThan(
    v,
    x,
    ({ s, dai, bung, ngang, sang, nz }) => {
      const h = o(dai, ngang);
      const hang = Math.floor((ngang + 1) * 2.4);
      const e = (((dai + (hang % 2) * 2.2) % 4.4) + 4.4) % 4.4;
      const gan = e > 3 ? 0.12 : e < 1 ? -0.15 : 0;
      const mang = s > 0.79 && s < 0.985;
      if (h >= vo) {
        // vảy ngọc non bên dưới
        if (bung) return tong(BUNG, sang * 0.7 + 0.4);
        if (mang && ngang < -0.72) return KIM[3];
        return tong(NGOC, Math.min(0.82, sang * 0.84 + 0.06 + gan));
      }
      // xác da lột còn dính ở đuôi: vài vảy rách lẫn trong đá, thưa dần, không thành mảng trắng
      if (s < 0.2 && !bung && bam(Math.round(dai / 1.6), hang, 514) < 0.44 - s * 2.2)
        return XAC[sang > 0.5 ? 1 : 0];
      if (mang && !bung) {
        if (ngang < -0.74) return tong(KIM, sang * 0.6 + 0.26); // viền mang
        if (Math.round(dai) % 4 === 0) return tong(DA, sang * 0.86 - 0.2);
      }
      if (bung) return tong(BUNG, sang * 0.8 + 0.14 - (Math.round(dai) % 4 === 0 ? 0.28 : 0));
      // vết nứt: mép ô vỏ đá
      const mep = h !== o(dai + 0.9, ngang) || h !== o(dai, ngang + 0.12);
      if (mep && nz > 0.1) {
        if (nut > 0 && h < 0.25 + nut * 0.75) return nut > 0.7 ? NGOC[4] : NGOC[3];
        if (h < 0.1 + den * 0.34) return DA[0];
      }
      // vàng thếp bong từng mảng; rêu ở mặt trên
      if (
        h > 0.82 &&
        s < 0.7 &&
        nz > 0.3 &&
        bam(Math.round(dai / 1.4), Math.round(ngang * 5), 513) < 0.6
      )
        return tong(KIM, Math.min(0.74, sang * 0.86 + 0.06));
      if (ngang < -0.3 && bam(Math.round(dai / 1.6), hang, 502) < 0.34)
        return tong(REU, sang * 0.95);
      return tong(DA, sang * 0.92 + gan);
    },
    { ngua: 0 },
  );

  if (p.sup) {
    // sụp: ép đống đá theo chiều dọc, thủng lỗ chỗ
    const goc = [];
    for (let b = 0; b < 72; b++)
      for (let a = 0; a < W; a++) {
        goc.push(v.dac(a, b) ? v.mau(a, b) : -1);
        v.s.set(a, b, 0, 0);
      }
    for (let b = 0; b <= DAT; b++)
      for (let a = 0; a < W; a++) {
        const y = Math.round(DAT - (DAT - b) / p.sup);
        // từng cột đá xô lệch nhau
        const m = a + Math.round((bam(b >> 2, 503) - 0.5) * (1 - p.sup) * 8);
        const c = y >= 0 && m >= 0 && m < W ? goc[y * W + m] : -1;
        if (c >= 0) v.px(a, b, bam(a >> 1, b >> 1, 504) < (1 - p.sup) * 0.22 ? DA[0] : c);
      }
  }

  // dải lụa đỏ buộc dưới mang, hai đuôi lụa bay
  {
    const q = diem.reduce((a, b) => (Math.abs(b.s - 0.745) < Math.abs(a.s - 0.745) ? b : a));
    const y0 = p.sup ? DAT - (DAT - q.y) * p.sup : q.y;
    const n = [-q.t[1], q.t[0]];
    const Q = (l, w) => [q.x + n[0] * l + q.t[0] * w, Math.min(DAT, y0 + n[1] * l + q.t[1] * w)];
    const r = q.r + 0.8;
    v.da([Q(-r, -2.2), Q(r, -2.4), Q(r, 1.2), Q(-r, 1.6)], (a) => (a < q.x - 1 ? LUA[2] : LUA[1]));
    v.net([Q(-r, 1.2), Q(r, 0.8)], LUA[3]);
    const g = Math.sin(t0 * 2 * PI) * 1.2;
    const hat = id === "chay" ? 1 : id === "di" ? 0.5 : p.lao ? 1.2 : 0;
    const m = Q(-r, 0);
    for (const [i, l] of [11, 8].entries()) {
      const c1 = [m[0] - l * 0.5, m[1] + 0.6 + i * 2 - hat * 2 + g * 0.5];
      const c2 = [m[0] - l, Math.min(DAT - 1, m[1] + 4 + i * 2.4 - hat * 5 - g)];
      v.da(
        [
          [m[0], m[1] - 1],
          [c1[0], c1[1] - 1.2],
          c2,
          [c2[0] + 1.6, c2[1] + 2],
          [c1[0] + 1, c1[1] + 1.4],
          [m[0], m[1] + 1.2],
        ].map(([a, b]) => [Math.max(2, a), b]),
        LUA[i ? 1 : 2],
      );
    }
  }

  // đầu hổ mang đá
  const D0 = he(dau, p.goc);
  const D = (a, b) => D0(a * 1.22, b * 1.22);
  const non = vo < 0.5;
  const R = non ? NGOC : DA;
  lop(
    v,
    (t) => {
      const H = hamDuoi(D, -2, 2.2, p.ham * 0.72);
      if (p.ham > 0.2) {
        t.da([D(-2, 1), D(9.2, 1.2), H(8.4, 2.8), H(-2, 3.6)], 0x5c1020);
        t.da([D(0, 2.2), H(6, 2.2), H(0, 3.2)], 0xd84c50);
      }
      t.khoi([[...H(-1.8, 3), 2.4, ...H(6.6, 3), 1.6]], (a, b, s) => tong(BUNG, s * 0.8 + 0.1), {
        dinh: 0.4,
        day: 2.4,
      });
      t.khoi(
        [
          [...D(-4, 0.4), 4.4, ...D(-0.6, -0.6), 4.7],
          [...D(0.6, -0.4), 4.2, ...D(6.8, 0.4), 2.8],
          [...D(8.2, 0.2), 2.1],
        ],
        (a, b, s) => {
          const h = bam(a >> 1, b >> 1, 505);
          if (!non && h < 0.1) return tong(KIM, s * 0.9);
          if (!non && h > 0.9 && s > 0.5) return REU[2];
          return tong(R, s * 0.94 + 0.06);
        },
        { dinh: 0.7, day: 5 },
      );
      // sống mũi thếp vàng, gờ mày
      t.da([D(1.4, -4.2), D(8.4, -2.2), D(8.8, -1), D(3, -2.4)], KIM[2]);
      t.net([D(2, -3.8), D(8.2, -1.8)], KIM[3]);
      t.net([D(-5, 2.6), D(0, 2.4), D(8.4, 2)], R[0]);
    },
    { dam: 0.55, toi: VIEN },
  );
  if ((p.sup ?? 1) > 0.8) mien(v, (a, b) => D(a - 1, b - 4.4));
  else {
    // vương miện lăn xuống cạnh đống đá
    const lan = [0, 0, 0, 0.6, 1.2, 1.5][k];
    const c = [14 - k * 0.6, [0, 0, 0, 52, 59, DAT - 1][k]];
    const F = he(c, lan);
    mien(v, (a, b) => {
      const q = F(a * 1.2, b * 1.2);
      return [Math.max(2, q[0]), Math.min(DAT, q[1])];
    });
  }
  v.vien(VIEN, { sang: 0.74, khuat: 0.92 });

  const cham = (a, b, c) => v.px(...D(a, b).map(Math.floor), c);
  if (p.mat) {
    v.da([D(1, -1.6), D(4.4, -0.8), D(3.8, 0.9), D(1.2, 0.6)], non ? 0xffffff : 0xff8a30);
    v.net([D(1.4, -0.4), D(3, 0)], non ? 0xffd040 : 0xffe088);
    v.net([D(0.4, -2), D(4.8, -1)], R[0]);
  } else v.net([D(1, -0.4), D(3.8, 0.1)], DA[0]);
  cham(8.6, -0.4, DA[0]);
  if (p.ham > 0.2) {
    v.da([D(6.2, 2.4), D(8, 2.4), D(6.8, 6.4)], 0xfffbe8);
    v.da([D(3.6, 2.4), D(4.9, 2.4), D(4, 4.6)], 0xe8dcc0);
  } else v.net([D(-2, 3.2), D(3.6, 3), D(8.8, 2.8)], DA[0]);
  if (p.luoi > 0) veLuoi(v, D(9.6, 2.6), p.luoi > 0.7 ? 5 : 3, DAT);

  // khói hương bốn phía chảy về thân; chết thì hết
  if (id !== "chet" || k < 2) {
    const c = [30, id === "di" || id === "chay" ? 50 : 42];
    const dam = id === "chet" ? 0.4 : p.nut ? 0.9 : 0.62;
    for (const [i, q] of [
      [3, 6],
      [24, 2],
      [2, 32],
      [69, 34],
    ].entries())
      khoiVe(v, q, i === 3 ? [54, 48] : c, t0, i, dam);
  }

  if (p.vun)
    // vụn đá rơi quanh mình
    for (let i = 0; i < (p.vun === 4 ? 9 : 12); i++) {
      const t = [0, 0.3, 0.65, 0.9, 1][p.vun];
      const a = 6 + bam(i, 506) * 58;
      const b = 34 + bam(i, 507) * 14;
      manhDa(
        v,
        a + (a > 32 ? 3 : -3) * t,
        b + (DAT - 1 - b) * t * t,
        2 + (i % 2),
        i % 5 ? DA : KIM.concat(0),
      );
    }
  if (p.lao)
    // vệt lao
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 12; j++) {
        const [a, b] = [
          Math.round(dau[0] - 14 + i * 5 - j * 0.7),
          Math.round(dau[1] - 9 - i * 0.6 - j),
        ];
        if (trong(a, b) && !v.dac(a, b)) v.phu(a, b, KIM[4], 0.8 * (1 - j / 12));
      }
  if (p.bo) {
    // bổ đất: vết nứt đất, bụi và đá văng trước mặt
    const c = 59;
    for (let i = 0; i < 16; i++) {
      const g = -PI * (0.06 + 0.88 * bam(i, 508));
      const l = [0, 9, 17, 22][p.bo] * (0.5 + 0.6 * bam(i, 509));
      const b = DAT - 3 + Math.sin(g) * l * 1.2 + (p.bo - 1) * 4;
      if (b < DAT - 1 && !(p.bo === 3 && i % 2))
        manhDa(v, c + Math.cos(g) * l * 0.9, b, 2 + (i % 3 === 0 ? 1 : 0), DA);
    }
    for (let i = 0; i < 26; i++) {
      const a = c - 14 + i;
      const cao =
        [0, 5, 7, 4][p.bo] * (0.4 + 0.6 * bam(i >> 1, p.bo, 510)) * Math.sin((PI * (i + 1)) / 27);
      for (let j = 0; j < cao; j++)
        if (trong(a, DAT - j) && !v.dac(a, DAT - j))
          v.phu(a, DAT - j, 0xd8ccb0, [0, 0.85, 0.6, 0.35][p.bo] * (1 - j / (cao + 2)));
    }
  }
  if (p.tung) {
    // vỏ đá vỡ tung: mảnh bay toả khắp, kèm ánh ngọc
    const c = [34, 40];
    for (let i = 0; i < 30; i++) {
      const g = bam(i, 511) * 2 * PI;
      const l = [0, 21, 30, 34][p.tung] * (0.72 + 0.42 * bam(i, 512));
      const [a, b] = [
        c[0] + Math.cos(g) * l * 1.05,
        c[1] + Math.sin(g) * l * 0.95 + (p.tung - 1) * 2,
      ];
      if (a < 2 || a > W - 5 || b < 2 || b > DAT - 2 || (p.tung === 3 && i % 3)) continue;
      if (v.dac(Math.round(a), Math.round(b)) && p.tung > 1) continue;
      manhDa(v, a, b, 2 + (i % 3 === 0 ? 1 : 0), i % 6 ? DA : KIM.concat(0));
    }
    if (p.tung < 3)
      for (let i = 0; i < 18; i++) {
        const g = (i / 18) * 2 * PI;
        for (let l = 24; l < (i % 2 ? 31 : 37); l++) {
          const [a, b] = [Math.round(c[0] + Math.cos(g) * l), Math.round(c[1] + Math.sin(g) * l)];
          if (trong(a, b) && !v.dac(a, b))
            v.phu(a, b, tron(NGOC[5], NGOC[3], (l - 24) / 13), p.tung === 1 ? 0.6 : 0.9);
        }
      }
  }
  bongRan(v, x, DAT, 6, 3);
  return v.s;
}

export const BACH_MIEU_XA_VUONG = {
  ma: "T-25",
  w: W,
  h: 72,
  rieng: "Lột xác",
  chu_thich:
    "Bách Miếu Xà Vương 72x72, 39 khung: hổ mang chúa hoá đá phủ rêu thếp vàng, mang bạnh, vương miện, lụa đỏ, khói hương chảy về thân; bổ đầu đá, vỡ vỏ lộ vảy ngọc, chết sụp thành đống đá",
  ngay: "2026-12-25",
  soDo: SO_DO,
  xuong,
  ve,
};
