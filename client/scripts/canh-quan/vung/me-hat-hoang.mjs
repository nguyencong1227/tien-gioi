// Đồ cảnh Mê Hạt Hoang (QUYET_DINH_M3 mục 134, #3669): hoang mạc quê nhà Hạt tộc, ban ngày, đất son đỏ. CHỜ người dùng duyệt: game chưa đọc, không tờ nào vào `client/public/`.
// Khác U Hồn Điện (đêm tím chàm, sa thạch vàng, cột điện): ở đây đá vằn đỏ, cây trữ nước, ổ trứng và hang Hạt rỉ độc tím, thành Trung Châu vùi trong cát, dấu thương đoàn. Lore: `docs/SO_LORE_ME_HAT_HOANG.md`.
// Cỡ theo px nhìn (ô 16), game phóng x2; mọi điểm ảnh đặc hẳn.
import { bam, tong, Tranh, tron } from "../net.mjs";
import { phan, vo } from "./u-hung-linh.mjs";

const { abs, ceil, floor, hypot, max, min, PI, round, sin, cos, sqrt } = Math;
export const VIEN = 0x2a1618;
/** Bóng trên nền cát. */
export const BONG = 0xb07a4c;
export const CAT = [0xa86c44, 0xc48c58, 0xdcaa70, 0xecc48c, 0xf8dcac];
export const SON = [0x4a2026, 0x74342e, 0x9c4c38, 0xc26a48, 0xdc9064, 0xf0b888]; // đá son
export const VAN = [0x6a3c38, 0x94604e, 0xbc8a6a, 0xd8b08a, 0xeccca4, 0xf8e4c4]; // lớp đá nhạt xen giữa
export const GO = [0x30201e, 0x50362c, 0x785440, 0xa07c5c, 0xccac84];
export const LUC = [0x1e3c38, 0x2e5a4a, 0x4a7c58, 0x74a068, 0xa4c480, 0xd4e4a8];
export const BAC = [0x3a4c50, 0x587068, 0x809880, 0xa8bc98, 0xd0dcb8, 0xeef0d4];
export const DOC = [0x2c143c, 0x50246a, 0x7c3c9c, 0xac64cc, 0xd89cf0, 0xf8dcff];
const TRUNG = [0x5c3c50, 0x8c6478, 0xbc94a0, 0xe0c0c0, 0xf8e4dc];
export const XUONG = [0x6c5848, 0x9c8468, 0xc8b490, 0xe8dab8, 0xfcf4dc];
const NGOI = [0x1c3438, 0x2c5054, 0x447474, 0x689c94, 0x9cc4b4]; // ngói men lục của thành cũ
const TUONG = [0x6c5044, 0x947464, 0xbc9c84, 0xdcc4a8, 0xf0e0c8];
const VAI = [0x5c1c24, 0x8c2c2c, 0xc04838, 0xe07850, 0xf4b080];
const GIAP = [0x241430, 0x40203c, 0x6c3044, 0x9c4848, 0xcc7458, 0xf0b080];

/** Bóng tiếp đất: đốm đặc so le ở mép, chỉ vào chỗ trống. */
export function bong(v, cx, cy, rx, ry) {
  for (let y = floor(cy - ry); y <= cy + ry; y++)
    for (let x = floor(cx - rx); x <= cx + rx; x++) {
      const d = ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2;
      if (d >= 1 || !v.s.inside(x, y) || v.s.alpha(x, y)) continue;
      if (d < 0.5 || (x + y) % 2 === 0) v.px(x, y, BONG);
    }
}
/** Cát dồn phủ chân: gờ mềm từ cột `x0` tới `x1`, cao nhất `cao` ở giữa (lệch theo `lech`), đè lên vật. */
export function catDon(v, x0, x1, cao, { hat = 1, lech = 0.5, day = v.h - 1 } = {}) {
  for (let x = max(0, round(x0)); x <= min(v.w - 1, x1); x++) {
    const u = (x - x0) / (x1 - x0);
    const k = u < lech ? u / lech : (1 - u) / (1 - lech);
    const h = sin((k * PI) / 2) * cao + sin(x * 0.7 + hat) * 0.5;
    for (let y = ceil(day - h); y <= day; y++) {
      const t = (day - y) / max(1, h);
      const gon = sin(y * 1.9 + x * 0.35 + hat) > 0.72;
      if (v.s.inside(x, y))
        v.px(
          x,
          y,
          t > 0.82
            ? CAT[4]
            : CAT[u > 0.66 + t * 0.2 + sin(y * 0.8 + hat) * 0.05 ? (gon ? 1 : 2) : gon ? 2 : 3],
        );
    }
  }
}
/** Chất đá son có vằn lớp ngang: xen lớp nhạt, lớp đỏ, lớp sẫm theo độ cao, lượn nhẹ. */
export const daVan =
  (hat = 1, nghieng = 0) =>
  (x, y, s) => {
    const t = y + sin(x * 0.22 + hat) * 1.6 + x * nghieng;
    const lop = bam(floor(t / 3.2), hat, 11);
    const ke = ((t % 3.2) + 3.2) % 3.2 < 0.9;
    const l = s * 1.02 - (ke ? 0.16 : 0) + (bam(x, y, hat) - 0.5) * 0.08;
    return tong(lop > 0.62 ? VAN : SON, l);
  };

// ------------------------------------------------------------------ CÂY CHỊU HẠN
/** Huyết long: thân trơn, cành chẻ đôi nhiều lần, tán dẹt như cái ô; nhựa đỏ rỉ trên thân. */
function huyetLong(_m, d) {
  const v = new Tranh(64, 64);
  const h = d ? -1 : 1;
  const X = (x) => 32 + h * (x - 32);
  const ong = [
    [[32, 62, 4.4, 31, 42, 3.2], [31, 42, 3, 22, 31, 2.2], [31, 42, 3, 41, 30, 2.2], [31, 42, 2.4, 32, 28, 1.7], [22, 31, 1.9, 12, 23, 1.2], [22, 31, 1.8, 24, 21, 1.2], [41, 30, 1.9, 51, 22, 1.2], [41, 30, 1.8, 40, 20, 1.2], [32, 28, 1.5, 32, 19, 1.1]],
    [[32, 62, 4.8, 33, 46, 3.6], [33, 46, 3.2, 23, 36, 2.3], [33, 46, 3.2, 43, 34, 2.2], [23, 36, 1.9, 13, 27, 1.2], [23, 36, 1.8, 27, 24, 1.3], [43, 34, 1.9, 52, 26, 1.2], [43, 34, 1.8, 39, 23, 1.2]],
  ][d].map(([a, b, r, c, e, q]) => [X(a), b, r, X(c), e, q]); // prettier-ignore
  // mặt dưới tán: nan lá tối toả từ cành
  for (let x = 5; x < 59; x++) {
    const u = (x + 0.5 - 32) / 27;
    const t = 22 + d * 3 + u * u * 3;
    for (let y = t - 4; y < t + 3 - abs(u) * 2 + bam(x, d, 3) * 2; y++) v.px(x, y, LUC[bam(x, round(y), 4) < 0.3 ? 1 : 0]); // prettier-ignore
  }
  phan(v, (t) => t.khoi(ong, (x, y, s) => tong(GO, s * 1.02 + (sin(y * 0.9 + sin(x * 0.8)) > 0.8 ? -0.18 : 0)), { dinh: 0.7, day: 3.4 })); // prettier-ignore
  for (const [x, y, n] of [[30, 48, 5], [33, 54, 4], [32, 44, 3]]) for (let q = 0; q < n; q++) if (v.dac(X(x), y + q)) v.px(X(x), y + q, q === n - 1 ? VAI[3] : VAI[1]); // prettier-ignore
  // mặt trên tán: các cụm lá kiếm xếp khít, mép xoè gai
  phan(
    v,
    (t) => {
      const cum = [[11, 19, 8, 5], [53, 18, 8, 5], [21, 17, 9, 6], [43, 16, 9, 6], [32, 17, 10, 6], [15, 13, 8, 5], [49, 12, 8, 5], [26, 10, 9, 5.6], [39, 9.6, 9, 5.6], [32, 7, 8, 4.4]]; // prettier-ignore
      for (const [i, [cx, cy, rx, ry]] of cum.entries()) {
        const y0 = cy + d * 3;
        for (let k = 0; k < 46; k++) {
          const g = (k / 46) * 2 * PI + bam(k, i, 5) * 0.2;
          const r = 0.86 + bam(k, i, 7) * 0.26;
          const [ex, ey] = [X(cx) + cos(g) * rx * r, y0 + sin(g) * ry * r];
          const l = 0.56 - sin(g) * 0.3 - cos(g) * 0.14 - (cy - 6) * 0.018;
          t.net([[X(cx), y0], [ex, ey]], (_i, q) => tong(LUC, l - 0.16 + q * 0.2)); // prettier-ignore
        }
        t.px(X(cx), y0, LUC[1]);
      }
    },
    { vien: tron(LUC[0], VIEN, 0.5) },
  );
  catDon(v, 20, 46, 2, { hat: d });
  bong(v, 33, 61.6, 19, 2.3);
  return v;
}
/** Cây bình nước: thân phình như chum, vỏ xám hồng nứt dọc, chỏm cành cụt ra hoa đỏ. */
function cayBinh(_m, d) {
  const v = new Tranh(48, 64);
  const h = d ? -1 : 1;
  const X = (x) => 24 + h * (x - 24);
  const nhanh = (d ? [[22, 24, 2.2, 14, 13, 1.1], [24, 23, 2.2, 27, 9, 1.1], [27, 25, 2, 36, 15, 1.1], [14, 13, 1, 8, 11, 0.8], [36, 15, 1, 40, 9, 0.8]] : [[21, 22, 2.4, 11, 14, 1.2], [24, 21, 2.2, 23, 8, 1.1], [27, 22, 2.2, 38, 12, 1.2], [23, 12, 1, 30, 5, 0.8], [11, 14, 1, 7, 8, 0.8]]).map(([a, b, r, c, e, q]) => [X(a), b, r, X(c), e, q]); // prettier-ignore
  const than = d ? [[X(24), 56, 10, X(24), 44, 11.4], [X(24), 44, 10.4, X(24), 26, 4]] : [[X(24), 57, 11, X(23), 42, 12], [X(23), 42, 11, X(24), 24, 4.4]]; // prettier-ignore
  const VO = [0x4c3038, 0x74505a, 0xa07c78, 0xc8a898, 0xe6d0b8, 0xf8ead4];
  phan(v, (t) =>
    t.khoi([...than, ...nhanh], (x, y, s) => {
      const nut = sin((x - X(24)) * (0.72 - (y - 40) * 0.004) + sin(y * 0.18) * 1.2) > 0.86 && y > 24;
      const ngan = (y + round(sin(x * 0.3) * 1.2)) % 9 === 0 && bam(x >> 1, y) < 0.6;
      return tong(VO, s * 1.04 - (nut ? 0.2 : 0) - (ngan ? 0.12 : 0));
    }, { dinh: 0.9, day: 9 }),
  ); // prettier-ignore
  const ngon = nhanh.slice(d ? 0 : 0).map(([, , , x, y]) => [x, y]);
  phan(
    v,
    (t) =>
      ngon.forEach(([x, y], i) => {
        for (let k = 0; k < 9; k++) {
          const g = -PI + (k / 8) * PI + (bam(k, i) - 0.5) * 0.3;
          t.net([[x, y], [x + cos(g) * 5, y + sin(g) * 3.6 + 0.6]], tong(LUC, 0.5 - sin(g) * 0.3 - cos(g) * 0.16)); // prettier-ignore
        }
        for (const [a, b, c] of [[-1, -3, 3], [0, -3, 4], [0, -2, 2], [2, -2, 3], [3, -2, 2], [-3, -1, 3]]) t.px(x + a, y + b, VAI[c]); // prettier-ignore
      }),
    { vien: tron(LUC[0], VIEN, 0.5) },
  );
  catDon(v, 8, 40, 3, { hat: d + 2, lech: 0.3 });
  bong(v, 25, 61.4, 19, 2.4);
  return v;
}
/** Khía dọc của xương rồng: gân sáng, rãnh tối, gai trắng rải trên gân. */
const khia = (cx, hat) => (x, y, s) => {
  const q = ((round(x - cx) % 3) + 3) % 3;
  if (q === 0 && (y + hat) % 4 === 0) return LUC[5];
  return tong(LUC, s * 0.98 + (q === 0 ? 0.12 : q === 1 ? -0.16 : 0));
};
/** Xương rồng cột: thân khía, hai nhánh khuỷu lệch nhau, đỉnh nở hoa. */
function xuongRongCot(_m, d) {
  const v = new Tranh(32, 48);
  const ong = d
    ? [[[17, 45, 4, 17, 15, 3.8]], [[16, 34, 2.6, 7, 33, 2.6], [7, 33, 2.6, 7, 25, 2.5]]] // prettier-ignore
    : [[[15, 45, 4.2, 15, 8, 4]], [[16, 32, 2.6, 25, 31, 2.7], [25, 31, 2.7, 25, 18, 2.6]], [[14, 26, 2.3, 6, 25, 2.3], [6, 25, 2.3, 6, 17, 2.2]]]; // prettier-ignore
  for (const o of ong.toReversed()) phan(v, (t) => t.khoi(o, khia(o.at(-1)[3], d), { dinh: 0.5, day: 3.6 })); // prettier-ignore
  const hoa = (x, y) => {
    for (const [a, b, c] of [[-1, 0, 2], [0, 0, 4], [1, 0, 2], [-1, -1, 3], [1, -1, 3], [0, -1, 4], [0, -2, 3]]) v.px(x + a, y + b, VAI[c]); // prettier-ignore
  };
  for (const [x, y] of d ? [[17, 11], [7, 22]] : [[15, 4], [25, 15], [12, 5]]) hoa(x, y); // prettier-ignore
  catDon(v, d ? 8 : 6, d ? 27 : 25, 2.4, { hat: d });
  bong(v, 16, 46, 11, 1.8);
  return v;
}
/** Xương rồng tai: phiến dẹt mọc chồng, mép đeo quả đỏ. */
function xuongRongTai(_m, d) {
  const v = new Tranh(32, 32);
  const h = d ? -1 : 1;
  const X = (x) => 16 + h * (x - 16);
  const P = d ? [[9, 16, 4.6, 5.6], [22, 14, 4.8, 6], [16, 21, 6, 7], [25, 22, 4, 5], [13, 9, 4, 5]] : [[8, 17, 4.6, 5.6], [24, 16, 4.6, 5.8], [16, 21, 6.2, 7.2], [18, 9, 4.6, 5.8], [9, 9, 3.6, 4.4]]; // prettier-ignore
  for (const [i, [cx, cy, rx, ry]] of P.entries())
    phan(
      v,
      (t) => {
        for (let y = floor(cy - ry); y <= cy + ry; y++)
          for (let x = floor(X(cx) - rx); x <= X(cx) + rx; x++) {
            const [a, b] = [(x + 0.5 - X(cx)) / rx, (y + 0.5 - cy) / ry];
            if (a * a + b * b >= 1) continue;
            const gai = (x + 2 * y + i) % 5 === 0 && (y + i) % 2 === 0 && a * a + b * b < 0.7;
            t.px(x, y, gai ? LUC[5] : tong(LUC, 0.6 - a * 0.22 - b * 0.28 - (a * a + b * b > 0.78 ? 0.06 : 0))); // prettier-ignore
          }
      },
      { vien: tron(LUC[0], VIEN, 0.4) },
    );
  for (const [i, [cx, cy, , ry]] of P.entries())
    if (i !== 2)
      for (const a of i % 2 ? [-2, 2] : [0, 3]) {
        const [x, y] = [round(X(cx) + a), round(cy - ry + abs(a) * 0.3)];
        for (const [p, q, c] of [[0, 0, 2], [1, 0, 1], [0, -1, 4], [1, -1, 2], [0, 1, 1]]) v.px(x + p, y + q, VAI[c]); // prettier-ignore
      }
  catDon(v, 5, 28, 3, { hat: d + 4 });
  bong(v, 16, 30, 13, 1.8);
  return v;
}
/** Cỏ lăn: búi cành khô cuộn tròn gió đẩy. */
function coLan(_m, d) {
  const v = new Tranh(16, 16);
  const r = d ? 5 : 6;
  for (let y = 0; y < 16; y++)
    for (let x = 0; x < 16; x++) {
      const [a, b] = [x + 0.5 - 8, y + 0.5 - (14.4 - r)];
      const q = hypot(a, b) / r;
      if (q > 1) continue;
      const g = Math.atan2(b, a);
      const soi = sin(q * 9 + g * (d ? 2 : 3) + bam(x, y, d) * 1.2);
      if (soi > -0.35) v.px(x, y, tong(XUONG, 0.55 - (a + b * 1.4) * 0.05 + soi * 0.18));
      else if (q < 0.9) v.px(x, y, GO[1]);
    }
  for (const [x, y] of [[2, 7], [13, 5], [12, 13], [3, 3]]) v.px(x + (x < 13 ? d : 0), y, XUONG[1]); // prettier-ignore
  v.vien(VIEN, { sang: 0.5, khuat: 0.8 });
  bong(v, 8, 14.6, 7, 1.4);
  return v;
}
/** Bụi ngải bạc: nhánh cứng lá nhỏ xanh bạc, lẫn hạt vàng. */
function ngaiBac(_m, d) {
  const v = new Tranh(16, 16);
  for (let i = 0; i < 15; i++) {
    const u = i / 14 - 0.5;
    const cao = (d ? 9 : 11) - abs(u) * 9 + bam(i, d) * 3;
    const ex = 7.6 + u * 12;
    v.net([[8 + u * 5, 15], [ex, 15 - cao]], (_i, k) => tong(BAC, 0.15 + k * 0.6 - u * 0.2)); // prettier-ignore
    if (i % 3 === d) v.px(round(ex), round(14 - cao), 0xf0c850);
  }
  bong(v, 8, 15, 7, 1.2);
  return v;
}

// ------------------------------------------------------------------ ĐÁ SON
/** Trụ đá vằn đội mũ: gió bào cổ thắt, lớp trắng đỏ xen nhau. */
function truDa(_m, d) {
  const v = new Tranh(48, 80);
  const ong = d
    ? [[22, 74, 15, 24, 58, 9], [24, 58, 9, 21, 40, 6.4], [21, 40, 6.4, 25, 24, 8], [18, 15, 9, 33, 16, 8.4], [38, 74, 6, 37, 66, 4]] // prettier-ignore
    : [[24, 74, 16, 23, 60, 10], [23, 60, 9, 26, 42, 7], [26, 42, 7, 23, 28, 6], [15, 15, 8, 32, 13, 10], [10, 76, 6, 9, 70, 4]]; // prettier-ignore
  phan(v, (t) => t.khoi(ong, daVan(d + 3, d ? 0.06 : -0.05), { dinh: 1.2, day: 7 }));
  catDon(v, 3, 45, 5, { hat: d, lech: d ? 0.7 : 0.3 });
  bong(v, 25, 77, 22, 2.8);
  return v;
}
/** Vòm đá: hai chân to nhỏ, nhịp võng mỏng, nhìn xuyên qua được. */
function vomDa() {
  const v = new Tranh(96, 64);
  const ong = [[15, 56, 13, 17, 30, 9.5], [17, 30, 9.5, 34, 13, 7.5], [34, 13, 7, 58, 11, 6.4], [58, 11, 6.4, 76, 25, 8], [76, 25, 8, 80, 57, 11.5], [69, 59, 5, 70, 52, 3]]; // prettier-ignore
  phan(v, (t) => t.khoi(ong, daVan(9, 0.02), { dinh: 1, day: 7 }));
  // bụng vòm khuất sáng
  for (let x = 24; x < 72; x++)
    for (let y = 12; y < 34; y++) if (v.dac(x, y) && !v.dac(x, y + 3)) v.px(x, y, tong(SON, 0.12 + bam(x, y) * 0.16)); // prettier-ignore
  for (const [x, y] of [[40, 23], [55, 25]]) for (let q = 0; q < 2; q++) v.px(x + q, y - q, SON[1]); // prettier-ignore
  catDon(v, 1, 33, 6, { hat: 2 });
  catDon(v, 62, 94, 5, { hat: 5, lech: 0.6 });
  bong(v, 17, 61.4, 17, 2.4);
  bong(v, 79, 61.4, 16, 2.4);
  return v;
}
/** Đá tổ ong: khối thấp gió khoét lỗ chỗ. `khoi` thay dáng và bỏ gờ cát (loài rải tự vẽ chân riêng). */
export function daToOng(_m, d, khoi = null) {
  const v = new Tranh(32, 32);
  const ong = khoi ?? (d ? [[9, 23, 7, 22, 22, 8], [18, 14, 6]] : [[10, 20, 8.6, 21, 24, 6.4], [9, 12, 5.4]]); // prettier-ignore
  phan(v, (t) => t.khoi(ong, daVan(d + 6), { dinh: 1.4, day: 6 }));
  for (let j = 0; j < 5; j++)
    for (let i = 0; i < 6; i++) {
      const x = round(4 + i * 4.6 + (j % 2) * 2.2 + bam(i, j, d) * 1.4);
      const y = round(8 + j * 4 + bam(i, j, d + 5));
      if (bam(i, j, 9 + d) < 0.25) continue;
      const lo = [[0, 0], [1, 0], [0, 1], [1, 1], ...(bam(i, j, 3) > 0.5 ? [[2, 0], [2, 1]] : [])]; // prettier-ignore
      if (![...lo, [-1, 0], [3, 1], [0, 3], [0, -1]].every(([a, b]) => v.dac(x + a, y + b))) continue; // prettier-ignore
      for (const [a, b] of lo) v.px(x + a, y + b, b ? SON[1] : SON[0]);
      v.px(x, y + 2, VAN[4]);
      v.px(x + 1, y + 2, VAN[4]);
    }
  if (khoi) return v;
  catDon(v, 1, 31, 2.6, { hat: d + 7 });
  bong(v, 16, 30, 15, 1.8);
  return v;
}
/** Hoa hồng cát: tinh thể mọc thành cánh trong cát. */
function hoaHongCat(_m, d) {
  const v = new Tranh(16, 16);
  const C = [0x8c5444, 0xbc8068, 0xe0ac90, 0xf6d4b8, 0xfff2e0];
  // cánh xa vẽ trước: [góc, dài, nửa rộng], mỗi cánh nửa sáng nửa khuất
  const canh = d ? [[-0.5, 6.5, 2.4], [-2.5, 6, 2.4], [-1.2, 8, 2.6], [-2, 7, 2.4], [-1.6, 5, 2.2]] : [[-0.3, 5.8, 2.2], [-2.8, 5.8, 2.2], [-2.1, 8, 2.6], [-1, 7.4, 2.6], [-1.6, 5, 2.4]]; // prettier-ignore
  for (const [a, dai, rong] of canh)
    phan(v, (t) => {
      const [p, q] = [cos(a), sin(a)];
      const [cx, cy] = [7.5, 13.5];
      const [gx, gy] = [cx + p * dai * 0.55, cy + q * dai * 0.55];
      const ngon = [cx + p * dai, cy + q * dai];
      t.da([[cx, cy], [gx - q * rong, gy + p * rong], ngon, [gx + q * rong, gy - p * rong]], (x, y) => C[(x - cx) * q - (y - cy) * p > 0 ? 3 : 2]); // prettier-ignore
      t.net([[gx, gy], ngon], C[4]);
    }, { vien: C[0] }); // prettier-ignore
  catDon(v, 1, 14, 2, { hat: d });
  return v;
}
/** Sóng cát: gờ đụn thấp, sống lưng sáng, sườn khuất có gợn. */
function songCat(_m, d) {
  const v = new Tranh(64, 16);
  for (let x = 1; x < 63; x++) {
    const u = x / 63;
    const song = 11 - sin(u * PI) * 8 + sin(u * 7 + d * 2) * 1.5;
    for (let y = round(song); y < 15 - abs(u - 0.5) * 3; y++) {
      const k = y - song;
      if (u < 0.06 || u > 0.94 ? (x + y) % 2 : false) continue;
      v.px(x, y, k < 1 ? CAT[4] : k < 2.4 ? CAT[3] : sin(k * 1.7 + x * 0.24) > 0.5 ? CAT[1] : CAT[2]); // prettier-ignore
    }
  }
  return v;
}

// ------------------------------------------------------------------ ĐẤT HẠT TỘC
/** Trứng Hạt: vỏ ngà vằn tím, trong như có lửa độc. */
function trung(v, x, y, r, sang) {
  phan(v, (t) =>
    t.khoi([[x, y, r, x + 0.4, y - r * 0.7, r * 0.76]], (p, q, s, f) => {
      const van = sin(p * 1.1 + q * 0.8 + x) > 0.72;
      if (sang && f > r * 0.45 && q > y - r * 0.6) return tong(DOC, 0.5 + s * 0.4);
      return tong(TRUNG, s * 1.05 - (van ? 0.2 : 0));
    }, { dinh: 0.5, day: r }),
  ); // prettier-ignore
}
/** Ổ trứng: vành cát nén, trứng chen nhau, vài quả rực tím sắp nở; dáng 1 có quả đã vỡ. */
function oTrung(_m, d) {
  const v = new Tranh(48, 32);
  phan(v, (t) =>
    t.khoi(
      [
        [8, 23, 5, 24, 18, 4],
        [24, 18, 4, 40, 23, 5],
      ],
      daVan(d + 2),
      { dinh: 1, day: 5 },
    ),
  );
  for (let y = 17; y < 27; y++) for (let x = 7; x < 41; x++) if (((x - 24) / 17) ** 2 + ((y - 23) / 6) ** 2 < 1) v.px(x, y, DOC[(x + y) % 3 ? 0 : 1]); // prettier-ignore
  const T = d ? [[14, 19, 4, 0], [32, 18, 4.4, 1], [24, 20, 4.6, 0], [18, 24, 3.6, 1]] : [[15, 18, 4.2, 1], [24, 16, 4.8, 0], [33, 19, 4.4, 1], [20, 23, 4, 0], [29, 24, 3.8, 0]]; // prettier-ignore
  for (const [x, y, r, s] of T) trung(v, x, y, r, s);
  if (d) {
    // quả vỡ: mép răng cưa, lòng tối
    trung(v, 32, 25, 3.6, 0);
    for (let x = 29; x < 36; x++) for (let y = 19; y < 24 - (x % 2) * 2; y++) if (y > 20) v.px(x, y, x % 2 ? TRUNG[4] : DOC[0]); // prettier-ignore
  }
  phan(v, (t) =>
    t.khoi([[7, 25, 4.6, 24, 28, 3.6], [24, 28, 3.6, 41, 25, 4.6]], daVan(d + 8), { dinh: 1, day: 5 }),
  ); // prettier-ignore
  for (const [x, y] of [[12, 29], [27, 31], [36, 28]]) for (let q = 0; q < 3; q++) if (v.dac(x, y - q)) v.px(x, y - q, DOC[3 - (q % 2)]); // prettier-ignore
  bong(v, 24, 29, 23, 2.6);
  return v;
}
/** Hang Hạt: gò đất nén, miệng hang tối có càng cào và khói độc. */
function hangHat(_m, d) {
  const v = new Tranh(64, 48);
  const h = d ? -1 : 1;
  const X = (x) => 32 + h * (x - 32);
  const ong = [[18, 38, 13, 30, 25, 14], [30, 25, 14, 47, 36, 12], [47, 36, 11, 54, 42, 5]].map(([a, b, r, c, e, q]) => [X(a), b, r, X(c), e, q]); // prettier-ignore
  phan(v, (t) => t.khoi(ong, daVan(d + 12, 0.04), { dinh: 2, day: 9 }));
  const mx = X(29);
  for (let y = 22; y < 46; y++)
    for (let x = mx - 13; x < mx + 13; x++) {
      const q = ((x + 0.5 - mx) / 11.4) ** 2 + ((y - 44) / (20 + sin(x * 1.3) * 1.2)) ** 2;
      if (q < 1) v.px(x, y, q > 0.84 ? SON[1] : q > 0.6 ? DOC[0] : 0x140a1c);
      else if (q < 1.2 && v.dac(x, y) && y < 43) v.px(x, y, (x + y) % 3 ? VAN[3] : VAN[4]);
    }
  // đôi mắt trong hang
  for (const a of [-3, 2]) for (let q = 0; q < 2; q++) v.px(mx + a + q, 36, q ? DOC[4] : DOC[3]); // prettier-ignore
  // vết càng cào trước cửa
  for (const a of [-7, -3, 2, 6]) v.net([[mx + a, 42], [mx + a * 1.4, 46]], DOC[2]); // prettier-ignore
  for (const [x, y] of [
    [X(12), 30],
    [X(46), 28],
    [X(38), 15],
  ]) {
    // gai đá tím mọc trên gò
    phan(v, (t) => t.da([[x - 3, y + 4], [x + h, y - 6], [x + 4, y + 4]], (p) => tong(DOC, p < x ? 0.72 : 0.36))); // prettier-ignore
  }
  catDon(v, 2, 20, 4, { hat: 3 });
  catDon(v, 42, 62, 4, { hat: 6 });
  bong(v, 32, 45.4, 31, 2.6);
  return v;
}
/** Đuôi Hạt hoá đá: chín đốt vươn cong khỏi cát, ngòi độc còn rỉ. */
function duoiHat(_m, d) {
  const v = new Tranh(48, 64);
  const h = d ? -1 : 1;
  const X = (x) => 24 + h * (x - 24);
  const D = [[13, 58, 8], [10, 48, 7.4], [10, 38, 6.8], [13, 28.6, 6.2], [19, 20.6, 5.6], [27, 15.6, 5.2], [34.6, 16.6, 5]]; // prettier-ignore
  for (const [i, [x, y, r]] of D.entries())
    phan(v, (t) =>
      t.khoi([[X(x) - 1, y, r, X(x) + 1, y - 0.6, r * 0.94]], (p, q, s, f) => {
        const go = f < 1.8 && i < 6;
        return tong(GIAP, s * 1.08 - (go ? 0.1 : 0) + (bam(p, q, i) < 0.1 ? 0.16 : 0));
      }, { dinh: 0.5, day: 4 }),
    ); // prettier-ignore
  // ngòi: bầu độc và móc
  phan(v, (t) => t.khoi([[X(39), 23, 5, X(39), 26, 4.4]], (_x, _y, s) => tong(DOC, s * 1.05), { dinh: 0.5, day: 4 })); // prettier-ignore
  phan(v, (t) => t.da([[X(36), 28], [X(42), 28], [X(36.6), 39], [X(35.4), 38]], (x) => (h * (x - X(38)) < 0 ? GIAP[4] : GIAP[1]))); // prettier-ignore
  for (const [y, c] of [[42, 3], [43, 4], [49, 3], [50, 2]]) v.px(X(36), y, DOC[c]); // prettier-ignore
  catDon(v, d ? 20 : 1, d ? 46 : 27, 6, { hat: d });
  bong(v, X(15), 61.4, 15, 2.2);
  return v;
}
/** Vũng độc: cát ngấm tím, sủi bọt. Đi đè lên được. */
function vungDoc(_m, d) {
  const v = new Tranh(32, 16);
  for (let y = 0; y < 16; y++)
    for (let x = 0; x < 32; x++) {
      const q = hypot((x + 0.5 - 16) / 15, (y + 0.5 - 8.4) / 6.6) + sin(x * 0.6 + d * 2) * 0.07 + sin(y * 1.1 + d) * 0.05; // prettier-ignore
      if (q < 0.74)
        v.px(x, y, sin(x * 0.5 + y * 1.3 + d) > 0.6 ? DOC[3] : q < 0.45 ? DOC[2] : DOC[1]);
      else if (q < 0.84) v.px(x, y, y < 8 ? DOC[0] : DOC[4]);
      else if (q < 0.98 && (x + y) % 2) v.px(x, y, tron(CAT[1], DOC[2], 0.4));
    }
  for (const [x, y] of d ? [[11, 7], [20, 9]] : [[13, 9], [21, 6], [8, 7]]) for (const [a, b, c] of [[0, 0, 5], [1, 0, 4], [0, 1, 4], [1, 1, 2]]) v.px(x + a, y + b, DOC[c]); // prettier-ignore
  return v;
}

// ------------------------------------------------------------------ THÀNH TRUNG CHÂU VÙI CÁT
/** Một tầng mái ngói men cong, tâm `cx`, sống ở `y`, nửa rộng `r`, bờ nóc nằm ngang nửa dài `noc`. */
function mai(v, cx, y, r, cao, ng = 0, noc = 0) {
  phan(v, (t) => {
    for (let x = -r; x <= r; x++) {
      const u = abs(x) / r;
      const tren =
        y +
        sqrt(max(0, abs(x) - noc) / (r - noc)) * cao * 0.72 -
        (u > 0.82 ? (u - 0.82) * 16 : 0) +
        x * ng;
      const duoi = y + cao - (u > 0.72 ? (u - 0.72) * 14 : 0) + x * ng;
      for (let q = round(tren); q <= duoi; q++) {
        const song = ((x % 4) + 4) % 4;
        const mep = q >= floor(duoi);
        t.px(cx + x, q, mep ? (song < 2 ? NGOI[4] : NGOI[1]) : q === round(tren) ? NGOI[4] : tong(NGOI, 0.62 - (x / r) * 0.18 - (song === 0 ? 0.26 : song === 2 ? -0.14 : 0))); // prettier-ignore
      }
    }
  });
}
/** Ngọn tháp vùi cát: hai tầng trên cùng nghiêng, cửa tối, chóp đồng. */
function thapVui(_m, d) {
  const v = new Tranh(64, 80);
  const ng = d ? -0.1 : 0.12;
  const X = (y) => 32 + (62 - y) * ng;
  const tang = (y0, y1, r) =>
    phan(v, (t) => {
      for (let y = y0; y <= y1; y++)
        for (let x = -r; x <= r; x++) {
          const q = round(y + x * ng);
          const cot = abs(x) > r - 3 || abs(x) === 6 || abs(x) === 7;
          const cua = abs(x) < 5 && y > y0 + 4;
          const l =
            0.66 - (x / r) * 0.2 - (y < y0 + 4 ? 0.3 : 0) + (bam(x >> 1, y >> 1, 4) - 0.5) * 0.2;
          t.px(round(X(y) + x), q, cua ? (abs(x) === 4 ? VAI[0] : 0x22161a) : cot ? VAI[x < 0 ? 2 : 1] : tong(TUONG, l)); // prettier-ignore
        }
    });
  tang(50, 74, 17);
  mai(v, round(X(42)), 41, 27, 12, ng);
  tang(27, 42, 12);
  mai(v, round(X(18)), 15, 20, 13, ng);
  // chóp đồng
  phan(v, (t) => t.khoi([[X(13), 15, 2.8], [X(8), 9.4, 2], [X(4), 7, 0.8, X(0), 2, 0.4]], (_x, _y, s) => tong([0x5c4020, 0x947030, 0xc8a048, 0xf0d884], s * 1.05), { dinh: 0.4, day: 2.4 })); // prettier-ignore
  catDon(v, 2, 62, 13, { hat: d, lech: d ? 0.72 : 0.26 });
  catDon(v, d ? 4 : 30, d ? 34 : 60, 8, { hat: 5 });
  return v;
}
/** Nóc nhà vùi cát: chỉ còn sống mái và đầu hồi. */
function nocVui(_m, d) {
  const v = new Tranh(64, 32);
  mai(v, 32, 6, 27, 19, d ? 0.08 : -0.06, 14);
  phan(v, (t) => {
    for (let x = 16; x < 49; x++) for (let y = 0; y < 4; y++) t.px(x, round(4 + y - (x < 18 || x > 46 ? 1 : 0) + (x - 32) * (d ? 0.08 : -0.06)), y === 0 ? NGOI[4] : NGOI[y === 3 ? 0 : 2]); // prettier-ignore
  });
  // mảng ngói tróc lộ rui gỗ
  const k = d ? 40 : 20;
  for (let y = 13; y < 21; y++) for (let x = k - 5; x < k + 5; x++) if (v.dac(x, y) && hypot((x - k) / 5, (y - 16.5) / 4) < 1) v.px(x, y, x % 3 === 0 ? GO[3] : 0x20161a); // prettier-ignore
  catDon(v, 1, 63, 9, { hat: d + 2, lech: d ? 0.3 : 0.7 });
  return v;
}
/** Cổng thành vùi nửa: hai trụ gạch, xà đá, lối bị cát lấp. */
function congVui() {
  const v = new Tranh(80, 64);
  const gach = (x0, y0, x1, y1) =>
    phan(v, (t) => {
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
          const hang = floor(y / 5);
          const mach = y % 5 === 0 || (x + (hang % 2) * 4) % 8 === 0;
          const l = 0.7 - ((x - x0) / (x1 - x0)) * 0.3 + (bam(floor((x + (hang % 2) * 4) / 8), hang, 3) - 0.5) * 0.26; // prettier-ignore
          t.px(x, y, mach ? TUONG[0] : tong(TUONG, l));
        }
    });
  for (let y = 20; y < 62; y++) for (let x = 22; x < 58; x++) v.px(x, y, y < 32 ? 0x24181c : 0x38262a); // prettier-ignore
  gach(7, 16, 24, 62);
  gach(56, 24, 73, 62);
  // xà gãy gác nghiêng
  phan(v, (t) => t.da([[3, 12], [58, 19], [57, 29], [3, 21]], (x, y) => tong(TUONG, 0.86 - ((y - 12 - x * 0.13) / 10) * 0.5 - (x % 13 === 0 ? 0.3 : 0)))); // prettier-ignore
  for (const x of [13, 24, 35, 46]) for (const [a, b] of [[0, 0], [1, -1], [2, 0], [1, 1]]) v.px(x + a, round(17 + x * 0.13 + b), NGOI[3]); // prettier-ignore
  mai(v, 20, 2, 18, 12, 0.12);
  // vết đục trên trụ gãy
  for (let x = 55; x <= 74; x++) {
    const g = floor(25 + bam(x >> 1, 5) * 6 + max(0, x - 70));
    for (let y = 22; y < g; y++) if (x > 58 || y > 30) v.s.set(x, y, 0, 0);
    if (x > 58) v.px(x, g, VIEN);
  }
  catDon(v, 14, 66, 21, { hat: 1, lech: 0.6 });
  catDon(v, 0, 34, 8, { hat: 4 });
  catDon(v, 48, 79, 8, { hat: 7, lech: 0.5 });
  return v;
}
/** Giếng cổ: miệng đá tròn, lòng còn nước, giá gỗ treo gàu. */
function giengCo(_m, d) {
  const v = new Tranh(32, 48);
  const [X, Y] = [15.5, 34];
  // thân giếng xếp đá hai hàng
  phan(v, (t) => {
    for (let y = 26; y < 46; y++)
      for (let x = 2; x < 30; x++) {
        const u = (x + 0.5 - X) / 12.5;
        if (abs(u) >= 1) continue;
        const cong = sqrt(1 - u * u);
        const [tren, duoi] = [Y - cong * 5, Y + 5.5 + cong * 4.5];
        if (y < tren || y > duoi) continue;
        const long = hypot(u / 0.72, (y - Y) / 3.2);
        if (long < 1)
          t.px(x, y, y > Y + 0.5 ? (bam(x >> 1, y, 2) > 0.7 ? 0x8cd4d0 : 0x2c7c88) : 0x1c2430); // prettier-ignore
        else if (y < Y + cong * 5)
          t.px(x, y, floor((u + 1) * 6 + 0.3) !== floor((u + 1) * 6) && u > -0.9 ? TUONG[2] : TUONG[y < Y ? 3 : 4]); // prettier-ignore
        else {
          const hang = floor(y - Y - cong * 5) > 2 ? 1 : 0;
          t.px(x, y, (x + hang * 3) % 6 === 0 ? TUONG[0] : tong(TUONG, 0.62 - u * 0.3 - hang * 0.14)); // prettier-ignore
        }
      }
  });
  // giá gỗ: hai cột, xà ngang, dây; dáng hai cột phải đã gãy
  const go = (ds) => phan(v, (t) => t.da(ds, (x, y) => GO[(x + (y >> 2)) % 3 === 0 ? 2 : 3])); // prettier-ignore
  go([[3, 7], [6, 7], [6, 34], [3, 34]]); // prettier-ignore
  if (d) {
    go([[25, 22], [28, 20], [28, 34], [25, 34]]); // prettier-ignore
    go([[2, 5], [18, 12], [17, 15], [1, 8]]); // prettier-ignore
  } else {
    go([[25, 7], [28, 7], [28, 34], [25, 34]]); // prettier-ignore
    go([[1, 5], [30, 5], [30, 8], [1, 8]]); // prettier-ignore
    for (let y = 9; y < 20; y++) v.px(15, y, XUONG[y % 2 ? 2 : 1]);
    phan(v, (t) => t.da([[11, 20], [20, 20], [19, 27], [12, 27]], (x, y) => (y === 22 || y === 25 ? VAI[1] : GO[x < 15 ? 4 : 2]))); // prettier-ignore
  }
  catDon(v, 1, 30, 3, { hat: d + 1, lech: 0.3 });
  return v;
}
/** Chum vỡ: mảnh gốm men còn hoa văn, cát tràn trong lòng. Đi đè lên được. */
function chumVo(_m, d) {
  const v = new Tranh(32, 16);
  const cx = d ? 21 : 11;
  phan(v, (t) =>
    t.khoi([[cx, 9, 5.4]], (x, y, s) => {
      if (hypot((x - cx - (d ? -3 : 3)) / 2.6, (y - 8) / 4) < 1) return y > 9 ? CAT[3] : 0x24181c;
      return y === 7 || y === 11 ? VAI[2] : tong(NGOI, s * 1.05);
    }, { dinh: 0.4, day: 5 }),
  ); // prettier-ignore
  for (const [x, y] of d ? [[6, 11], [11, 13], [3, 7]] : [[21, 12], [26, 8], [28, 13]]) phan(v, (t) => t.da([[x - 2.4, y + 1.6], [x - 1, y - 2], [x + 2.6, y - 1], [x + 2, y + 2]], (p, q) => (q === y ? VAI[2] : NGOI[p < x ? 3 : 2]))); // prettier-ignore
  catDon(v, d ? 12 : 2, d ? 31 : 21, 2, { hat: d });
  return v;
}

// ------------------------------------------------------------------ DẤU THƯƠNG ĐOÀN
/** Xương lạc đà: lồng sườn nhô khỏi cát, sọ gục, yên đỏ còn vắt. */
function xuongLacDa(_m, d) {
  const v = new Tranh(64, 32);
  const h = d ? -1 : 1;
  const X = (x) => 32 + h * (x - 32);
  const doan = (ds, r = 1.3) =>
    phan(v, (t) =>
      t.khoi(ds.slice(1).map((b, i) => [X(ds[i][0]), ds[i][1], r, X(b[0]), b[1], r * 0.9]), (_x, _y, s) => tong(XUONG, s * 1.1), { dinh: 0.3, day: 1.6 }),
    ); // prettier-ignore
  for (let i = 0; i < 6; i++) doan([[20 + i * 5, 9 - sin((i / 5) * PI) * 2], [23 + i * 5, 17], [20 + i * 5, 25]], 1); // prettier-ignore
  doan(
    [
      [14, 14],
      [20, 9],
      [30, 6],
      [40, 7],
      [48, 12],
      [55, 21],
    ],
    1.9,
  );
  for (let i = 0; i < 6; i++) doan([[18 + i * 5, 9 - sin((i / 5) * PI) * 2], [13 + i * 5, 16], [14 + i * 5, 26]], 1.2); // prettier-ignore
  doan(
    [
      [14, 14],
      [9, 20],
    ],
    1.6,
  );
  // sọ
  phan(v, (t) => t.khoi([[X(8), 21, 3.6, X(3.6), 26, 2]], (_x, _y, s) => tong(XUONG, s * 1.1), { dinh: 0.5, day: 3 })); // prettier-ignore
  for (const [x, y] of [[8, 20], [9, 20], [8, 21], [4, 26]]) v.px(X(x), y, 0x2c1c1c); // prettier-ignore
  // yên vải đỏ tua vàng
  phan(v, (t) => t.da([[X(27), 4], [X(38), 4], [X(40), 15], [X(36), 18], [X(33), 15], [X(29), 18], [X(26), 14]], (x, y) => (y === 6 || y === 13 ? 0xe8b850 : tong(VAI, 0.66 - h * (x - X(33)) * 0.04 + (x % 4 === 0 ? -0.16 : 0))))); // prettier-ignore
  catDon(v, 1, 62, 5, { hat: d + 1, lech: 0.6 });
  return v;
}
/** Xe hàng gãy trục: một bánh nghiêng vùi cát, thùng hàng đổ. */
function xeVui(_m, d) {
  const v = new Tranh(48, 48);
  const h = d ? -1 : 1;
  const X = (x) => 24 + h * (x - 24);
  // thùng xe nghiêng
  phan(v, (t) =>
    t.da([[X(6), 21], [X(39), 13], [X(42), 27], [X(9), 36]], (x, y) => {
      const k = y + h * (x - 24) * 0.24;
      return tong(GO, 0.66 - (floor(k) % 5 === 0 ? 0.36 : 0) + (bam(x >> 2, floor(k / 5), d) - 0.5) * 0.26);
    }),
  ); // prettier-ignore
  for (const [x, y0, y1] of [[10, 17, 37], [24, 14, 33], [38, 10, 30]]) phan(v, (t) => { for (let y = y0; y < y1; y++) for (let a = 0; a < 2; a++) t.px(X(x) + a, y, GO[a ? 1 : 4]); }); // prettier-ignore
  // càng xe gãy chỉ trời
  phan(v, (t) => t.khoi([[X(39), 20, 1.4, X(46), 5, 1]], (_x, _y, s) => tong(GO, s * 1.1), { dinh: 0.3, day: 1.6 })); // prettier-ignore
  // bánh xe
  const [bx, by, r] = [X(17), 32, 10.6];
  phan(v, (t) => {
    for (let y = floor(by - r); y <= by + r; y++)
      for (let x = floor(bx - r); x <= bx + r; x++) {
        const [a, b] = [x + 0.5 - bx, y + 0.5 - by];
        const q = hypot(a, b);
        const g = (((Math.atan2(b, a) + 0.3) / (PI / 4)) % 1 + 1) % 1; // prettier-ignore
        if (q <= r && (q > r - 2.6 || q < 2.6 || min(g, 1 - g) * q < 0.9)) t.px(x, y, tong(GO, 0.72 - (a + b) * 0.02 - (q > r - 1 ? 0.1 : 0) + (q < 2.6 ? 0.1 : 0))); // prettier-ignore
      }
  });
  // bao vải, hũ lăn ra
  phan(v, (t) => t.khoi([[X(35), 40, 5, X(39), 41, 4]], (x, y, s) => (abs(y - 38) < 1 ? VAI[1] : tong(CAT, s * 1.05)), { dinh: 0.8, day: 4 })); // prettier-ignore
  catDon(v, 2, 46, 6, { hat: d + 3, lech: d ? 0.6 : 0.35 });
  return v;
}
/** Lều lái buôn: mái vải sọc đỏ ngà căng bốn cọc, cửa vén, thảm trước lều. */
function leuBuon() {
  const v = new Tranh(80, 64);
  bong(v, 40, 59, 38, 3);
  // lòng lều
  phan(v, (t) => t.da([[12, 30], [68, 30], [72, 58], [8, 58]], (x, y) => (y < 38 ? 0x2c1a1e : 0x46282a))); // prettier-ignore
  // hàng bên trong
  for (const [x, y, R] of [[30, 50, NGOI], [38, 48, VAI], [47, 50, XUONG]]) phan(v, (t) => t.khoi([[x, y, 4, x, y + 3, 4]], (_x, _y, s) => tong(R, s), { dinh: 0.4, day: 3.6 })); // prettier-ignore
  for (let x = 27; x < 53; x++) for (let y = 55; y < 59; y++) v.px(x, y, y === 55 ? GO[4] : GO[x % 7 === 0 ? 0 : 2]); // prettier-ignore
  const soc = (x, y, l, k) =>
    tong(floor((k + 400) / 5) % 2 ? VAI : TUONG, l + (bam(x, y, 3) - 0.5) * 0.08);
  // vách vải hai bên, vén lại
  phan(v, (t) => {
    for (let y = 26; y < 60; y++)
      for (let x = 4; x < 76; x++) {
        const mep = 23 - max(0, y - 30) * 0.34 + (y > 44 ? (y - 44) * 0.2 : 0);
        const a = x < 40 ? x : 79 - x;
        if (a < 9 - (y - 26) * 0.12 || a > mep) continue;
        t.px(x, y, soc(x, y, (x < 40 ? 0.62 : 0.42) - sin(a * 0.9) * 0.14, a));
      }
  });
  for (const x of [18, 60]) for (let a = 0; a < 3; a++) v.px(x + a, 44, 0xe8b850); // prettier-ignore
  // mái chóp võng, diềm răng cưa
  phan(v, (t) => {
    for (let x = 0; x < 80; x++) {
      const u = (x + 0.5 - 40) / 38;
      if (abs(u) > 1) continue;
      const tren = 4 + abs(u) ** 0.72 * 24;
      const duoi = 31 + (((x % 8) + 8) % 8 < 4 ? x % 4 : 3 - (x % 4)) * 0.8 - abs(u) * 2;
      for (let y = round(tren); y <= duoi; y++) {
        const k = (x - 40) / (0.34 + (y - 2) / 42);
        t.px(x, y, y >= 27 - abs(u) * 2 && y < 28 - abs(u) * 2 ? 0xe8b850 : soc(x, y, 0.74 - u * 0.24 - (y > 28 ? 0.18 : 0), k)); // prettier-ignore
      }
    }
  });
  // ngọn cột và cờ đuôi nheo
  phan(v, (t) => {
    for (let y = 1; y < 8; y++) t.px(40, y, GO[3]);
    t.da([[41, 1], [53, 3], [41, 6]], (x) => VAI[x > 47 ? 2 : 3]); // prettier-ignore
  });
  // dây căng và cọc
  for (const [a, b] of [[3, 30], [76, 30]]) v.net([[a, b], [a < 40 ? 1 : 78, 59]], GO[2]); // prettier-ignore
  catDon(v, 0, 18, 3, { hat: 1, day: 61 });
  catDon(v, 62, 79, 3, { hat: 2, day: 61 });
  return v;
}
/** Cọc dẫn đường: cột gỗ buộc dải vải đỏ bay theo gió, chân chất đá. */
function cocDan(_m, d) {
  const v = new Tranh(32, 48);
  phan(v, (t) => t.khoi([[12, 45, 1.8, 13, 5, 1.4]], (_x, y, s) => tong(GO, s * 1.08 - (y % 9 === 0 ? 0.2 : 0)), { dinh: 0.3, day: 2 })); // prettier-ignore
  for (const [i, y0] of [7, 14, 21].entries())
    phan(v, (t) => {
      const dai = 17 - i * 4 - d * 2;
      for (let x = 0; x < dai; x++) {
        const y = y0 + sin(x * 0.5 + i * 1.7 + d * 1.4) * 1.7 + x * 0.1;
        const day = 3.4 - (x / dai) * 1.8;
        for (let q = 0; q < day; q++) t.px(13 + x, y + q, i === 1 ? tong(XUONG, 0.9 - q * 0.16) : tong(VAI, 0.78 - q * 0.16 + sin(x * 0.5 + i * 1.7) * 0.14)); // prettier-ignore
      }
      for (let a = -2; a < 3; a++) for (let q = 0; q < 3; q++) t.px(13 + a, y0 + q, i === 1 ? XUONG[2] : VAI[1]); // prettier-ignore
    });
  // sọ thú treo đỉnh
  phan(v, (t) => t.khoi([[13, 4, 2.8, 13, 7, 1.4]], (_x, _y, s) => tong(XUONG, s * 1.1), { dinh: 0.4, day: 2.4 })); // prettier-ignore
  v.px(12, 4, VIEN);
  v.px(14, 4, VIEN);
  for (const [x, y, r] of [[7, 43.5, 3], [17, 43.6, 3.2], [12, 44.4, 3]]) phan(v, (t) => t.khoi([[x, y, r]], vo(SON, x), { dinh: 0.4, day: 3 })); // prettier-ignore
  bong(v, 12, 46, 10, 1.6);
  return v;
}

/** slug -> { dang, mau, ve(màu, dáng), khu, ten, chan }: `chan` = số ô chặn đi lại [rộng, sâu] ở chân, 0 là đi qua được.
 *  `tam` = cột giữa chân của từng dáng khi chân không nằm giữa khung (đặt hình thì lấy cột này làm tâm ô chặn). */
export const HINH = {
  huyet_long: { dang: 2, mau: 1, ve: huyetLong, khu: "cay", ten: "Huyết long", chan: [1, 1] },
  cay_binh: { dang: 2, mau: 1, ve: cayBinh, khu: "cay", ten: "Cây bình nước", chan: [2, 1] },
  xuong_rong_cot: { dang: 2, mau: 1, ve: xuongRongCot, khu: "cay", ten: "Xương rồng cột", chan: [1, 1] }, // prettier-ignore
  xuong_rong_tai: { dang: 2, mau: 1, ve: xuongRongTai, khu: "cay", ten: "Xương rồng tai", chan: [1, 1] }, // prettier-ignore
  co_lan: { dang: 2, mau: 1, ve: coLan, khu: "cay", ten: "Cỏ lăn", chan: [0, 0] },
  ngai_bac: { dang: 2, mau: 1, ve: ngaiBac, khu: "cay", ten: "Ngải bạc", chan: [0, 0] },
  tru_da_van: { dang: 2, mau: 1, ve: truDa, khu: "da", ten: "Trụ đá vằn", chan: [2, 1] },
  vom_da: { dang: 1, mau: 1, ve: vomDa, khu: "da", ten: "Vòm đá son", chan: [6, 1] },
  da_to_ong: { dang: 2, mau: 1, ve: daToOng, khu: "da", ten: "Đá tổ ong", chan: [2, 1] },
  hoa_hong_cat: { dang: 2, mau: 1, ve: hoaHongCat, khu: "da", ten: "Hoa hồng cát", chan: [0, 0] },
  song_cat: { dang: 2, mau: 1, ve: songCat, khu: "da", ten: "Sóng cát", chan: [0, 0] },
  o_trung_hat: { dang: 2, mau: 1, ve: oTrung, khu: "hat", ten: "Ổ trứng Hạt", chan: [3, 1] },
  hang_hat: { dang: 2, mau: 1, ve: hangHat, khu: "hat", ten: "Hang Hạt", chan: [4, 1] },
  duoi_hat_da: { dang: 2, mau: 1, ve: duoiHat, khu: "hat", ten: "Đuôi Hạt hoá đá", chan: [1, 1], tam: [12, 35] }, // prettier-ignore
  vung_doc: { dang: 2, mau: 1, ve: vungDoc, khu: "hat", ten: "Vũng độc", chan: [0, 0] },
  thap_vui: { dang: 2, mau: 1, ve: thapVui, khu: "thanh", ten: "Ngọn tháp vùi cát", chan: [3, 1] },
  noc_vui: { dang: 2, mau: 1, ve: nocVui, khu: "thanh", ten: "Nóc nhà vùi cát", chan: [4, 1] },
  cong_vui: { dang: 1, mau: 1, ve: congVui, khu: "thanh", ten: "Cổng thành vùi cát", chan: [5, 1] },
  gieng_co: { dang: 2, mau: 1, ve: giengCo, khu: "thanh", ten: "Giếng cổ", chan: [2, 1] },
  chum_vo: { dang: 2, mau: 1, ve: chumVo, khu: "thanh", ten: "Chum vỡ", chan: [0, 0] },
  xuong_lac_da: { dang: 2, mau: 1, ve: xuongLacDa, khu: "doan", ten: "Xương lạc đà", chan: [4, 1] },
  xe_vui: { dang: 2, mau: 1, ve: xeVui, khu: "doan", ten: "Xe hàng vùi cát", chan: [3, 1] },
  leu_buon: { dang: 1, mau: 1, ve: leuBuon, khu: "doan", ten: "Lều lái buôn", chan: [5, 2] },
  coc_dan: { dang: 2, mau: 1, ve: cocDan, khu: "doan", ten: "Cọc dẫn đường", chan: [1, 1], tam: [12, 12] }, // prettier-ignore
};
