// Loài RẢI TỰ ĐỘNG của Mê Hạt Hoang (#3669): `docs/canh-quan/me_hat_hoang.md`, gói `map-me_hat_hoang`.
// Khung theo luật tờ cảnh quan: cây rộng Chân x 32 và cao Cao x 16, đá đúng bội ô, thảm một ô. Vật lớn đặt tay (tháp, cổng, lều, hang...) ở `me-hat-hoang.mjs`.
import { bam, tong, Tranh } from "../net.mjs";
import { BAC, bong, CAT, catDon, daToOng, daVan, DOC, GO, HINH as DO_CANH, LUC, SON, VAN, XUONG } from "./me-hat-hoang.mjs"; // prettier-ignore
import { phan } from "./u-hung-linh.mjs";

const { abs, cos, floor, hypot, max, min, PI, round, sin } = Math;
const o16 = () => new Tranh(16, 16);
const CO = [0x7c6034, 0xa08044, 0xc4a458, 0xe0c878, 0xf4e4a4]; // cỏ kim khô
const VAI_DO = [0x8c2c2c, 0xc04838, 0xe07850];
const HONG = [0x7c3450, 0xa8506c, 0xd07c90, 0xeca8b0, 0xfcd4d0];

/** Dùng lại hình đồ cảnh, chèn giữa khung rộng `w` (chân vẫn sát đáy). */
const lai = (ten, w) => (m, d) => {
  const { s } = DO_CANH[ten].ve(m, d);
  if (s.w === w) return { s, w: s.w, h: s.h };
  const v = new Tranh(w, s.h);
  v.s.blit(s, (w - s.w) >> 1, 0);
  return v;
};

// ------------------------------------------------------------------ CÂY
/** Chà là: thân có mấu cong nhẹ, tàu lá xoè, buồng quả cam. */
function chaLa(m, d) {
  const v = new Tranh(32, 64);
  const R = m ? BAC : LUC;
  const g = [1, -1, 0.4][d];
  const X = (y) => 16 + g * ((62 - y) / 46) ** 1.6 * 4;
  const [cx, cy] = [X(20), 19];
  /** Một tàu lá: vọt ra theo góc `a` rồi cong xuống, lá chét mảnh so le hai bên sống. */
  const la = (a, dai, toi) =>
    phan(v, (t) => {
      const P = (k) => [cx + cos(a) * dai * k, cy + sin(a) * dai * k + k * k * 9];
      for (let i = 0; i <= 26; i++) {
        const k = i / 26;
        const [x, y] = P(k);
        const r = sin(min(1, k * 1.15) * PI) * 2.6 + 0.6;
        if (i % 2) for (let q = 1; q <= r; q++) { t.px(x + cos(a) * q * 0.5, y + q, tong(R, 0.46 - toi)); t.px(x + cos(a) * q * 0.5, y - q * 0.8, tong(R, 0.7 - toi)); } // prettier-ignore
        t.px(x, y, tong(R, 0.9 - toi - k * 0.12));
      }
    });
  for (const a of [-0.1, PI + 0.1, 0.5, PI - 0.5]) la(a, 10, 0.24);
  phan(v, (t) => {
    for (let y = 20; y < 63; y++)
      for (let q = -2.4; q <= 2.4; q++) {
        const mau = (y + (q < 0 ? 0 : 1)) % 4;
        t.px(X(y) + q + (mau === 0 ? Math.sign(q) * 0.6 : 0), y, tong(GO, 0.66 - q * 0.12 - (mau === 3 ? 0.24 : 0))); // prettier-ignore
      }
  });
  for (const a of [-1.57 + [0.2, -0.2, 0][d], -0.95, -2.2, -0.45, PI + 0.45])
    la(a, a < -0.9 && a > -2.3 ? 13.5 : 10.4, 0.04);
  for (const [x, y] of [[-3, 3], [-2, 5], [-4, 5], [3, 4], [4, 6], [2, 6]]) phan(v, (t) => t.khoi([[cx + x, cy + y, 1.5]], (_x, _y, s) => tong([0x9c4820, 0xd07c30, 0xf0b048], s), { dinh: 0.3, day: 1.5 })); // prettier-ignore
  catDon(v, 9, 23, 2, { hat: d });
  return v;
}
/** Liễu hồng ốc đảo: bụi thân chụm, tua hoa hồng li ti rủ. */
function lieuHong(m, d) {
  const v = new Tranh(32, 48);
  const R = m ? [0x6c5c7c, 0x9484a4, 0xbcacc8, 0xdcd0e4, 0xf8f0fc] : HONG;
  // dáng 1: thân chẻ đôi từ gốc, tán thấp ngả phải
  const than = d
    ? [[14, 45, 2.2, 10, 30, 1.5], [10, 31, 1.4, 9, 22, 0.8], [15, 45, 2.2, 21, 31, 1.6], [21, 32, 1.5, 25, 22, 0.8], [20, 33, 1.3, 18, 20, 0.8]]
    : [[16, 45, 2.4, 15, 30, 1.6], [15, 31, 1.6, 8, 18, 0.9], [15, 32, 1.6, 23, 17, 0.9], [15, 30, 1.4, 16, 12, 0.8]]; // prettier-ignore
  phan(v, (t) => t.khoi(than, (_x, _y, s) => tong(GO, s), { dinh: 0.8, day: 2.4 }));
  for (const lop of [0, 1])
    phan(v, (t) => {
      for (let i = 0; i < 17; i++) {
        const a = -PI * (0.06 + (i / 16) * 0.88);
        const r = 7 + bam(i, d, lop) * 4;
        const [x0, y0] = d ? [16 + cos(a) * r, 25 + sin(a) * r * 0.9 - lop * 1.5 - cos(a) * 3] : [15.6 + cos(a) * r, 19 + sin(a) * r * 1.35 - lop * 1.5]; // prettier-ignore
        const dai = 7 + bam(i, d, 3 + lop) * 9;
        for (let k = 0; k < dai; k++) {
          const x = max(2, min(28, x0 + cos(a) * k * 0.3));
          const c = k % 3 === 2 ? LUC[2 + lop] : tong(R, 0.34 + lop * 0.3 - (k / dai) * 0.24 + bam(i, k, d) * 0.22); // prettier-ignore
          t.px(x, y0 + k, c);
          if (k < dai - 2) t.px(x + 1, y0 + k, c);
        }
      }
    });
  catDon(v, 8, 24, 2, { hat: d + 3 });
  return v;
}
/** Gai khô: thân chết bạc nắng, cành rẽ nhọn. */
function gaiKho(m, d) {
  const v = new Tranh(32, 48);
  const R = m ? [0x4a3430, 0x6c4c40, 0x94705c, 0xbc9880] : [0x6c5c54, 0x948478, 0xc0b0a0, 0xe4d8c8];
  const g = d % 2 ? -1 : 1;
  const C = d < 2
    ? [[16, 45, 2.6, 15 + g, 30, 1.9], [15 + g, 30, 1.8, 16 - g * 7, 15, 0.9], [15 + g, 31, 1.6, 16 + g * 8, 20, 0.8], [16 - g * 4, 21, 1, 16 - g * 11, 19, 0.5], [16 - g * 6, 17, 0.9, 16 - g * 3, 7, 0.5], [16 + g * 5, 24, 0.9, 16 + g * 10, 10, 0.5]]
    : [[16, 45, 2.8, 17, 26, 1.8], [17, 27, 1.6, 25, 14, 0.7], [17, 28, 1.6, 9, 20, 0.9], [10, 21, 0.9, 5, 9, 0.5], [17, 26, 1.4, 16, 8, 0.5], [22, 19, 0.8, 27, 22, 0.5]]; // prettier-ignore
  phan(v, (t) => t.khoi(C, (x, y, s) => tong(R, s * 1.05 - (bam(x >> 1, y >> 2, d) > 0.8 ? 0.2 : 0)), { dinh: 0.7, day: 2.6 })); // prettier-ignore
  for (const [x0, y0, , x1, y1] of C.slice(1)) { // gai dọc cành
    for (const k of [0.35, 0.7]) v.px(x0 + (x1 - x0) * k + (k < 0.5 ? 2 : -2), y0 + (y1 - y0) * k, R[1]);
  } // prettier-ignore
  catDon(v, 9, 23, 2, { hat: d });
  return v;
}

// ------------------------------------------------------------------ THẢM
/** Khóm nét: `n` lá từ gốc (x, 15) xoè ra, cao tới `cao`. */
function khom(v, R, n, cao, xoe, hat, dau = null) {
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n - 0.5;
    const h = cao * (0.62 + bam(i, hat, 1) * 0.38) * (1 - abs(u) * 0.5);
    const x = max(1, min(14, 7.6 + u * xoe + (bam(i, hat, 2) - 0.5) * 1.6));
    v.net([[7.6 + u * xoe * 0.36, 15], [x, 15 - h]], (_i, k) => tong(R, 0.18 + k * 0.62 - u * 0.24)); // prettier-ignore
    if (dau && i % dau.buoc === hat % dau.buoc) for (const [a, b, c] of dau.hinh) v.px(max(0, min(15, x + a)), 15 - h + b, c); // prettier-ignore
  }
}
const coKim = (m, d) => (khom2((v) => khom(v, m ? CO.map((c) => c - 0x100c04) : CO, 11 + d * 2, 8 + d, 13, d + m * 7))); // prettier-ignore
function khom2(ve) {
  const v = o16();
  ve(v);
  bong(v, 8, 15, 6.5, 1.2);
  return v;
}
/** Hoa cát: nụ nở sau mưa, cánh mỏng. */
const hoaCat = (m, d) =>
  khom2((v) => {
    const C = [[0xfcf4dc, 0xf0c048], [0xe0508c, 0xfcd870], [0xf49040, 0x7c2c28]][m]; // prettier-ignore
    khom(v, BAC, 7, 5, 11, d);
    for (const [x, y] of [[[4, 7], [11, 9]], [[7, 6], [3, 11], [12, 10]], [[10, 6], [5, 9]]][d]) for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) v.px(x + a, y + b, a || b ? C[0] : C[1]); // prettier-ignore
  });
const sayBac = (m, d) =>
  khom2((v) => khom(v, m ? CO : [0x3c6450, 0x588464, 0x80a878, 0xacc890, 0xd8e4b0], 9, 13, 11, d + 2, { buoc: 2, hinh: [[0, 0, XUONG[4]], [0, 1, XUONG[3]], [0, 2, XUONG[3]], [1, 1, XUONG[2]]] })); // prettier-ignore
/** Vỏ lột của Hạt Trùng: giáp đốt rỗng, hai kìm, đuôi cong. */
function voLot(_m, d) {
  const v = o16();
  const g = d % 2 ? -1 : 1;
  const X = (x) => 7.5 + g * x;
  const R = [0x9c6c4c, 0xc89870, 0xe8c8a0, 0xfcecd0];
  phan(v, (t) => t.khoi([[X(-1), 11, 2.8, X(2), 11, 2.2]], (x, _y, s) => (x % 2 ? tong(R, s) : tong(R, s - 0.2)), { dinh: 0.6, day: 2.6 }), { vien: 0x6c4434 }); // prettier-ignore
  const duoi = d < 2 ? [[-4, 10], [-6, 8], [-5, 5], [-3, 4]] : [[-4, 11], [-6, 10], [-7, 7], [-6, 5]]; // prettier-ignore
  for (const [x, y] of duoi) { v.px(X(x), y, R[2]); v.px(X(x), y + 1, R[0]); } // prettier-ignore
  v.px(X(duoi[3][0] + 1), duoi[3][1] + 1, DOC[3]);
  for (const s of [-1, 1]) for (const [x, y] of [[4, 2], [5, 3], [6, 3], [7, 2]]) v.px(X(x), 11 + s * y, R[s < 0 ? 3 : 1]); // prettier-ignore
  for (const x of [-2, 0, 2]) { v.px(X(x), 14, R[0]); v.px(X(x), 7, R[0]); } // prettier-ignore
  return v;
}
/** Địa y tím: mảng bám chân đá ở nơi đất ngấm độc. */
function diaY(m, d) {
  const v = o16();
  const R = m ? [0x9c5030, 0xc87840, 0xe8a858] : [DOC[2], DOC[3], DOC[4]];
  for (let i = 0; i < 6; i++) {
    const [x, y, r] = [3 + bam(i, d, 1) * 10, 8 + bam(i, d, 2) * 5.5, 1.2 + bam(i, d, 3) * 1.5];
    for (let q = -3; q < 4; q++) for (let p = -3; p < 4; p++) if (hypot(p, q * 1.3) < r) v.px(x + p, min(15, y + q), R[hypot(p, q) < r * 0.5 ? 2 : p + q > 0 ? 0 : 1]); // prettier-ignore
  }
  return v;
}

// ------------------------------------------------------------------ ĐÁ
/**
 * Chân đá: mỗi khung vài vệt cát ngắn dồn một bên, chỗ khác để hở viền đá. Đá rải theo lưới nên một gờ cát kẻ ngang cả ô là lộ hàng gạch.
 */
function chanDa(v, hat) {
  const day = Array.from({ length: v.w }, (_, x) => {
    for (let y = v.h - 1; y >= 0; y--) if (v.dac(x, y)) return y;
    return -1;
  });
  const n = v.w > 16 ? 3 : 2;
  for (let i = 0; i < n; i++) {
    const dai = 4 + floor(bam(i, hat, 31) * 5);
    const x0 = floor(((i + bam(i, hat, 32) * 0.7) / n) * v.w);
    for (let x = x0; x < min(v.w, x0 + dai); x++) {
      if (day[x] < v.h - 6) continue;
      const k = sin(((x - x0 + 0.5) / dai) * PI);
      for (let q = 0; q < 1 + k * 1.6; q++) v.px(x, min(v.h - 1, day[x] + 1) - q, CAT[q ? 4 : 3]);
    }
  }
  return v;
}
const da = (w, h, khoi, to) => {
  const v = new Tranh(w, h);
  phan(v, (t) => t.khoi(khoi, to, { dinh: 0.8, day: 4 }));
  return chanDa(v, khoi.length * 7 + round(khoi[0][0] * 3));
};
/** Đá son thấp, vằn lớp. Chân cao thấp khác nhau, vài tảng chạm mép khung để khối liền kề dính nhau. */
const daSon = (_m, d) => da(16, 16, [[[6, 9, 5, 11, 11, 3.6]], [[4.4, 11, 3.6], [10.6, 7.4, 5.2]], [[8.6, 9, 5.6, 5, 11, 3.6]], [[5, 7, 4.8, 6, 11, 3.4], [12, 11.4, 3.2]]][d], daVan(d + 1)); // prettier-ignore
/** Đá nhạt vát cạnh vì gió. */
const daGio = (_m, d) => da(16, 16, [[[4, 12, 2.8, 11, 7, 4]], [[11.6, 11.4, 3.2, 5, 6, 3.8]], [[3.6, 12, 2.4, 8.6, 8, 4.4], [12.6, 12, 2.4]]][d], (x, y, s) => tong(VAN, s * 0.95 - (abs(y + x * (d === 1 ? -0.5 : 0.5)) % 3 < 1 ? 0.16 : 0))); // prettier-ignore
const cuoiSon = (_m, d) => {
  const v = o16();
  for (const [x, y, r] of [[[4, 11, 3], [10.6, 8.6, 3.8], [8, 13, 1.8]], [[5, 7.6, 3.6], [11.6, 11.4, 3.2], [5, 13, 1.8]], [[8.6, 7, 3.6], [3.8, 12, 2.6], [12.4, 12.4, 2.4]]][d]) phan(v, (t) => t.khoi([[x, y, r]], (_x, _y, s) => tong(x > 7 ? SON : VAN, s), { dinh: 0.4, day: 3 })); // prettier-ignore
  return chanDa(v, d + 40);
};
const phienDa = (_m, d) => da(32, 16, [[[5, 10.6, 4.4, 25, 8, 5]], [[6, 7, 5.4, 16, 10, 4.6], [25, 10.6, 4.4]], [[5, 11.6, 3.2, 18, 7.4, 5.4], [27, 11, 4]]][d], daVan(d + 6)); // prettier-ignore
/** Trụ non: chồng đá thót eo, mũ đá đội lệch. */
const truNon = (_m, d) => da(16, 32, [[[8, 27, 4.6, 8, 15, 2.6], [7, 8, 4.4, 10, 8, 4]], [[8, 26, 5, 9, 17, 3], [8, 10, 3.6, 7, 6, 3.4]], [[7, 26.6, 4.6, 8, 16, 2.4], [6, 9, 3.6, 10, 7, 3.6]]][d], daVan(d + 3)); // prettier-ignore
/** Đá tổ ong rải thành gò: bốn dáng chiếm gần kín khung, tảng thấp đứng lệch trước tảng cao. */
const toOng = (_m, d) =>
  chanDa(
    daToOng(0, d, [
      [[10, 17, 10, 23, 24, 7.4], [10, 9, 6.4]],
      [[9, 24, 7, 22, 19, 9.4], [21, 9, 6.6]],
      [[8, 13, 8, 12, 23, 7.6], [25, 24.6, 6.6]],
      [[24, 12, 7.6, 20, 21, 9], [6, 25, 5.6]],
    ][d]), // prettier-ignore
    d + 50,
  );

/** Mốc đá xếp: đá dẹt chồng so le, trên nhỏ dưới to, dải vải đỏ buộc ngang bay theo gió. */
function mocDa(_m, d) {
  const v = new Tranh(16, 32);
  const lop = d
    ? [[7.6, 28, 5.8, 2.4], [8.6, 24, 4.6, 2], [7.2, 20.6, 3.8, 1.8], [8.4, 17.4, 2.6, 1.6]]
    : [[8, 28, 6, 2.6], [7, 23.8, 4.8, 2.2], [8.8, 19.8, 4, 2], [7.8, 16.2, 3.2, 1.8], [8.6, 13.2, 2, 1.4]]; // prettier-ignore
  for (const [i, [x, y, rx, ry]] of lop.entries())
    phan(v, (t) => t.khoi([[x - rx + ry, y, ry, x + rx - ry, y, ry]], (_x, _y, s) => tong(i % 2 ? VAN : SON, s), { dinh: 0.7, day: 2.4 })); // prettier-ignore
  const [x, y] = lop[2];
  for (let i = -3; i <= 3; i++) v.px(x + i, y + (abs(i) > 2 ? 0 : 1), VAI_DO[i < 0 ? 1 : 0]);
  for (let i = 0; i < 5; i++) for (const k of [0, 1]) v.px(x + 3 + i, y + k + [0, 1, 1, 2, 2][i], VAI_DO[k ? 0 : 2]); // prettier-ignore
  catDon(v, 1, 14, 2, { hat: d });
  return v;
}

/** Cỏ cao: vạt cỏ kim kín ô. */
function coCao(d) {
  const v = o16();
  khom(v, CO, 17, 13, 17, d + 20, d > 2 ? { buoc: 4, hinh: [[0, 0, XUONG[4]], [0, 1, XUONG[3]], [1, 1, XUONG[2]]] } : null); // prettier-ignore
  for (let x = 1; x < 15; x++) if (!v.dac(x, 15)) v.px(x, 15, CO[0]);
  return v;
}
export const CO_CAO = { so: 6, ve: coCao };

export const HINH = {
  huyet_long: { dang: 2, ve: lai("huyet_long", 64) },
  cay_binh: { dang: 2, ve: lai("cay_binh", 64) },
  xuong_rong_cot: { dang: 2, ve: lai("xuong_rong_cot", 32) },
  xuong_rong_tai: { dang: 2, ve: lai("xuong_rong_tai", 32) },
  cha_la: { dang: 3, ve: chaLa },
  lieu_hong: { dang: 2, ve: lieuHong },
  gai_kho: { dang: 3, ve: gaiKho },
  co_kim: { dang: 3, ve: coKim },
  co_lan: { dang: 2, ve: lai("co_lan", 16) },
  ngai_bac: { dang: 2, ve: lai("ngai_bac", 16) },
  hoa_hong_cat: { dang: 2, ve: lai("hoa_hong_cat", 16) },
  hoa_cat: { dang: 3, ve: hoaCat },
  say_bac: { dang: 3, ve: sayBac },
  vo_hat_trung: { dang: 3, ve: voLot },
  dia_y: { dang: 3, ve: diaY },
  da_son: { dang: 4, ve: daSon },
  da_gio: { dang: 3, ve: daGio },
  cuoi_son: { dang: 3, ve: cuoiSon },
  da_to_ong: { dang: 4, ve: toOng },
  phien_da: { dang: 3, ve: phienDa },
  tru_non: { dang: 3, ve: truNon },
  // đồ cảnh nhỏ, đi qua được, rải thưa ven đường
  chum_vo: { dang: 2, ve: lai("chum_vo", 32) },
  moc_da: { dang: 2, ve: mocDa },
};
/** Số màu của từng loài (mặc định 1), khớp cột Biến thể. */
export const SO_MAU = { cha_la: 2, lieu_hong: 2, gai_kho: 2, co_kim: 2, hoa_cat: 3, say_bac: 2, dia_y: 2 }; // prettier-ignore
