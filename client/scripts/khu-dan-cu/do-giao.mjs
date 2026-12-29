// Đồ và mốc cảnh của Hàn Giao Lĩnh (QUYET_DINH_M3 mục 121 A1, #3426): sen lạnh, đàn canh, mỏ neo và thuyền vỡ, bia, cờ lệnh, sườn rồng, cầu xương sống.
// Cùng quy ước với `giao-toc.mjs`: nửa cỡ, một ô = 16 điểm, chân hình là GIỮA CẠNH ĐÁY. Riêng `cauXuong` nằm bẹt, phủ đúng 3 x n ô.
import { bam } from "../canh-quan/net.mjs";
import { MUC, to } from "../ky-canh/do-tran.mjs";
import { hop, vien } from "../ky-canh/net-chung.mjs";
import { DA_MO, daMo, HON, SUNG, VAY, vayQuat, XUONG } from "./giao-toc.mjs";
import { chon, O } from "./nha-vung.mjs";

const { abs, cos, floor, hypot, max, PI, round, sin } = Math;
const SEN = [0x5a6fa8, 0x8fa6d8, 0xc3d2f2, 0xf2f6ff];
const LA = [0x1f4f55, 0x2f7470, 0x4f9d8d, 0x8cc9b4];
const SAT = [0x232a35, 0x3e4a5a, 0x63748a, 0x9aabbd];
const RI = 0x8a5238;
const GO = [0x2e2a2c, 0x4a4342, 0x6d625c, 0x948779];
const CO = [0x14304e, 0x235a86, 0x3f8ab4, 0xa6dcea];

const xuong = (p, q, s) => chon(XUONG, 0.5 + s * 3.9 - (bam(p >> 1, q >> 2, 6) > 0.88 ? 1 : 0));
const da = (p, q, s) => chon(DA_MO, 0.4 + s * 4.2 + (bam(p >> 1, q >> 1, 3) - 0.5) * 0.8);
/** Bậc đá mộ: mặt sáng `mat` điểm, thân xếp khối. */
const bac = (t, x0, y0, x1, y1, mat = 2) =>
  hop(t, x0, y0, x1, y1, (x, y) => (y < y0 + mat ? DA_MO[y === y0 ? 4 : 3] : y === y1 ? DA_MO[0] : daMo(x, y, x < (x0 + x1) / 2 ? 0.4 : -0.5))); // prettier-ignore
/** Lửa hồn lam, gốc (x, y). */
const lua = (t, x, y, cao = 10) => {
  t.da([[x - 4, y - 2], [x - 2, y + 1], [x + 3, y + 1], [x + 5, y - 3], [x + 2, y - cao * 0.6], [x + 1, y - cao], [x - 2, y - cao * 0.55]], HON[1]); // prettier-ignore
  t.da(
    [
      [x - 2, y - 1],
      [x + 3, y],
      [x + 3, y - 3],
      [x + 1, y - cao * 0.6],
    ],
    HON[2],
  );
  hop(t, x, y - 2, x + 1, y - 1, HON[3]);
};
/** Tuyết đọng trên các mặt ngửa lên: điểm đặc có khoảng trống ngay trên. */
const tuyet = (t, hat, tyLe = 0.55, tu = 0) => {
  const dinh = [];
  for (let y = 1; y < t.h; y++)
    for (let x = 0; x < t.w; x++)
      if (y >= tu && t.dac(x, y) && !t.dac(x, y - 1) && bam(x >> 2, hat, y >> 3) < tyLe) dinh.push([x, y]); // prettier-ignore
  for (const [x, y] of dinh) {
    t.px(x, y, 0xf4f9fb);
    if (t.dac(x, y + 1) && bam(x, y, hat) < 0.6) t.px(x, y + 1, 0xc9dbe6);
  }
};

/** Khóm sen lạnh nổi trên nước: `hat` lẻ có hoa nở, chẵn là nụ. */
export function senLanh(hat = 1) {
  const t = to(34, 28);
  const y = 21;
  for (const [i, [x, dy, r]] of [[8, -2, 7], [25, -1, 6.5], [16, 2, 7.5]].entries())
    for (let b = -4; b <= 4; b++)
      for (let a = -8; a <= 8; a++) {
        const k = hypot(a / r, b / (r * 0.46));
        // lá khuyết một khe về phía ngoài
        if (k > 1 || (abs(b) < 1 && (i === 1 ? a > 1 : a < -1))) continue;
        t.px(x + a, y + dy + b, k > 0.8 ? LA[b < 0 ? 3 : 0] : LA[(a + b * 2 + 40) % 5 === 0 ? 1 : 2]);
      } // prettier-ignore
  const x = 16;
  if (hat % 2) {
    for (const [a, c] of [
      [-9, 1],
      [9, 0],
      [-6, 2],
      [6, 1],
      [-3, 2],
      [3, 2],
      [0, 3],
    ]) {
      const cao = 13 - abs(a) * 0.75;
      t.da([[x - 2.5 + a * 0.2, y], [x + 3.5 + a * 0.2, y], [x + 2.5 + a * 0.8, y - cao * 0.6], [x + 0.5 + a, y - cao], [x - 2 + a * 0.8, y - cao * 0.6]], (_p, q) => (q > y - 3 ? SEN[0] : SEN[c])); // prettier-ignore
    }
    hop(t, x - 1, y - 5, x + 1, y - 4, SUNG[3]);
  } else {
    hop(t, x, y - 9, x, y, LA[1]);
    t.da([[x - 3, y - 9], [x + 0.5, y - 18], [x + 4, y - 9], [x + 0.5, y - 6]], (p, q) => SEN[p < x ? 3 : q < y - 13 ? 2 : 1]); // prettier-ignore
  }
  return vien(t, MUC);
}

/** Đàn canh đầm sen: bệ đá hai bậc, bốn móng xương ôm viên châu băng. */
export function danCanh() {
  const t = to(42, 54);
  const [cx, y] = [21, t.h - 2];
  bac(t, 3, y - 8, 38, y);
  bac(t, 8, y - 17, 33, y - 9);
  hop(t, 18, y - 14, 23, y - 11, (p, q) => HON[(p + q) % 2 ? 1 : 0]);
  t.khoi([[cx, y - 27, 7.5]], (_p, _q, s) => chon(HON, s * 4.2), { day: 6 });
  t.khoi([[cx - 2.5, y - 30, 1.4]], () => HON[3]);
  for (const [h, x, r] of [[-1, 11, 2.6], [1, 11, 2.6], [-1, 4, 2], [1, 4, 2]])
    t.khoi([[cx + h * x, y - 17, r, cx + h * (x + 1), y - 26, r - 0.4], [cx + h * (x + 1), y - 26, r - 0.4, cx + h * x * 0.45, y - 38 + (x < 5 ? 14 : 0), 0.8]], xuong, { day: 3 }); // prettier-ignore
  return vien(t, MUC);
}

/** Mỏ neo thuyền đắm cắm nghiêng, xích buông, tuyết phủ; `hat` đổi chiều nghiêng. */
export function mocNeo(hat = 1) {
  const t = to(46, 60);
  const y = t.h - 6;
  const n = hat % 2 ? 1 : -1;
  const X = (a, b) => 23 + n * (a * 0.94 + b * 0.3);
  const Y = (a, b) => y - 7 + a * n * 0.3 * n - b * 0.94;
  const sat = (p, q, s) => (bam(p >> 1, q >> 1, 17) > 0.86 ? RI : chon(SAT, 0.3 + s * 3.4));
  const ong = (ds, r) =>
    ds.slice(1).map((d, i) => [X(...ds[i]), Y(...ds[i]), r, X(...d), Y(...d), r]);
  t.khoi(ong([[0, 0], [0, 38]], 2.6), sat, { day: 3 }); // prettier-ignore
  t.khoi(ong([[-10, 31], [10, 31]], 1.9), sat, { day: 2 }); // prettier-ignore
  // vòng xích trên đầu
  t.khoi(ong(Array.from({ length: 13 }, (_, k) => [sin((k / 6) * PI) * 4.2, 42 + cos((k / 6) * PI) * 4.2]), 1.2), sat, { day: 2 }); // prettier-ignore
  t.khoi(ong(Array.from({ length: 11 }, (_, k) => { const a = ((k - 5) / 5) * 1.25; return [sin(a) * 16, 12 - cos(a) * 13]; }), 2.3), sat, { day: 3 }); // prettier-ignore
  for (const h of [-1, 1]) t.da([[X(h * 11, 8), Y(h * 11, 8)], [X(h * 19, 6), Y(h * 19, 6)], [X(h * 16, 17), Y(h * 16, 17)]], SAT[h * n < 0 ? 3 : 1]); // prettier-ignore
  tuyet(t, hat, 0.5);
  // gò tuyết che chỗ cắm
  t.khoi([[14, y + 1, 4, 32, y + 1, 4], [20, y - 2, 4, 26, y - 2, 4]], (_p, _q, s) => (s > 0.55 ? 0xf4f9fb : s > 0.35 ? 0xc9dbe6 : 0x9db8c8), { day: 4 }); // prettier-ignore
  return vien(t, MUC);
}

/** Thuyền vỡ mắc trong băng: mũi thuyền chổng lên, sườn gỗ trơ, cột gãy còn mảnh buồm. */
export function thuyenVo() {
  const t = to(112, 84);
  const y = t.h - 4;
  // sống đáy từ đuôi (trái, chìm) lên mũi (phải, chổng)
  const S = (k) => [12 + k * 80, y - 4 - k * k * 34];
  const M = (k) => [6 + k * 95, y - 20 - k * k * 40 - 6 * sin(k * PI)];
  const go = (p, q, s = 0.5) => ((q + round(p * p * 0.004)) % 6 === 0 ? GO[0] : chon(GO, 0.8 + s * 2 + (bam(p >> 3, floor((q + round(p * p * 0.004)) / 6), 5) - 0.5) * 1.4)); // prettier-ignore
  // cột gãy và buồm rách ở phía sau
  t.khoi([[44, y - 14, 2.8, 37, y - 58, 2.2]], (p, q, s) => chon(GO, 0.6 + s * 3), { day: 3 });
  t.khoi([[24, y - 47, 1.4, 56, y - 53, 1.4]], (p, q, s) => chon(GO, 0.6 + s * 3), { day: 2 });
  t.da([[27, y - 47], [54, y - 52], [52, y - 38], [48, y - 31], [45, y - 38], [40, y - 25], [35, y - 35], [31, y - 30]], (p, q) => chon(CO, 1.8 + sin(p * 0.5 + q * 0.12) * 0.9 - (q > y - 36 ? 0.7 : 0))); // prettier-ignore
  const K = Array.from({ length: 17 }, (_, i) => i / 16);
  t.da([...K.map(M), ...K.map(S).reverse()], (p, q) => go(p, q, 0.6));
  // lỗ thủng giữa thân, thấy sườn bên trong
  t.da([[36, y - 14], [44, y - 19], [58, y - 22], [64, y - 15], [58, y - 8], [46, y - 5], [38, y - 7]], MUC); // prettier-ignore
  for (const x of [42, 49, 56]) t.khoi([[x, y - 5, 1.3, x + 3, y - 20, 1.2]], (_p, _q, s) => chon(GO, 1 + s * 2.6), { day: 2 }); // prettier-ignore
  t.khoi(K.slice(1).map((k, i) => [...M(K[i]), 1.7, ...M(k), 1.7]), (_p, _q, s) => chon(GO, 1 + s * 3), { day: 2 }); // prettier-ignore
  // mũi thuyền
  t.khoi([[92, y - 38, 2.4, 103, y - 62, 1.6]], (_p, _q, s) => chon(GO, 0.8 + s * 3), { day: 2 });
  tuyet(t, 4, 0.6);
  // băng ôm quanh đáy
  for (const [i, x] of [9, 17, 30, 46, 57, 72, 80, 91].entries()) {
    const c = [15, 8, 6, 10, 5, 12, 17, 7][i];
    t.da([[x - 7, y + 2], [x + 8, y + 2], [x + 5, y - c * 0.5], [x + (i % 2 ? 3 : -2), y - c], [x - 5, y - c * 0.4]], (p, q) => (p < x - 1 ? VAY[5] : q > y - 2 ? VAY[3] : VAY[4])); // prettier-ignore
  }
  return vien(t, MUC);
}

/** Bia luật cổ: phiến đá mộ khắc vạch sóng (không chữ), giao cuộn quanh bệ. */
export function biaLuat() {
  const t = to(40, 66);
  const y = t.h - 2;
  bac(t, 3, y - 7, 36, y);
  hop(t, 9, y - 50, 30, y - 8, (p, q) => (p < 11 ? DA_MO[4] : p > 28 ? DA_MO[1] : chon(DA_MO, 2.6 + (bam(p >> 2, q >> 2, 4) - 0.5) * 0.8))); // prettier-ignore
  t.da(
    [
      [8, y - 49],
      [32, y - 49],
      [28, y - 58],
      [20, y - 61],
      [12, y - 58],
    ],
    (p) => DA_MO[p < 20 ? 4 : 2],
  );
  for (let h = 0; h < 5; h++)
    for (let x = 13; x <= 26; x++) {
      if (bam(x >> 2, h, 12) < 0.18) continue;
      t.px(x, y - 45 + h * 6 + round(sin(x * 0.9 + h)), h === 2 ? HON[1] : DA_MO[0]);
    }
  t.khoi([[20, y - 53, 3.4]], (_p, _q, s) => chon(HON, s * 4), { day: 3 });
  // thân giao vắt chéo chân bia
  const g = (k) => [20 + sin(k * PI * 2.2) * 14, y - 7 - k * 17];
  const n = 18;
  t.khoi(Array.from({ length: n }, (_, i) => [...g(i / n), 3.4 - (i / n) * 1.4, ...g((i + 1) / n), 3.4 - ((i + 1) / n) * 1.4]).filter((_, i) => i < 5 || i > 10), (p, q, s) => vayQuat(p, q, 0.8 + s * 4, 4, 3), { day: 3, dinh: 0.5 }); // prettier-ignore
  tuyet(t, 7, 0.6, 0);
  return vien(t, MUC);
}

/** Bia vảy tổ tiên rồng: một chiếc vảy xám đá cao hơn đầu người, dựng trên bệ, hai lửa hồn chầu. */
export function biaVay() {
  const t = to(58, 78);
  const [cx, y] = [29, t.h - 2];
  bac(t, 3, y - 7, 54, y);
  bac(t, 11, y - 14, 46, y - 8);
  // chóp nhọn ở trên, phình rộng ở hai phần ba, chân thu lại cắm vào bệ
  const nua = (v) =>
    19 * (v < 0.62 ? sin((v / 0.62) * PI * 0.5) ** 0.75 : cos(((v - 0.62) / 0.38) * PI * 0.36));
  for (let q = 0; q < 56; q++) {
    const r = nua((q + 0.5) / 56);
    for (let p = -19; p <= 19; p++) {
      if (abs(p) > r) continue;
      // vân lớn dần: mỗi vân là một vảy nhỏ hơn đồng dạng, chụm về chân
      const k = (55 - q) / 55;
      const u = hypot(p / 19, k * 1.02) * 6;
      const van = u % 1 < 0.17 ? -1.5 : u % 1 < 0.34 ? 0.7 : 0;
      t.px(cx + p, y - 69 + q, chon(DA_MO, 2.3 - p * 0.075 + van + (abs(p) > r - 1.6 ? (p < 0 ? 1.4 : 0.6) : 0) + (abs(p) < 1 ? 0.8 : 0))); // prettier-ignore
    }
  }
  // vết nứt còn rỉ sáng lam
  t.net([[cx + 9, y - 60], [cx + 5, y - 50], [cx + 8, y - 43], [cx + 3, y - 34], [cx + 5, y - 28]], HON[1]); // prettier-ignore
  for (const h of [-1, 1]) {
    const x = cx + h * 21 - (h > 0 ? 1 : 0);
    hop(t, x - 4, y - 12, x + 4, y - 8, (p) => SUNG[p < x - 1 ? 3 : p > x + 2 ? 0 : 1]);
    lua(t, x, y - 13, 12);
  }
  return vien(t, MUC);
}

/** Cờ lệnh Giao tộc: cán chĩa ba, dải cờ lam thêu một con giao; `hat` đổi pha gió. */
export function coLenh(hat = 1) {
  const t = to(40, 72);
  const [x, y] = [9, t.h - 2];
  hop(t, x - 1, 14, x + 1, y - 2, (p) => GO[p < x ? 3 : p > x ? 0 : 2]);
  // chĩa ba
  hop(t, x - 6, 12, x + 6, 14, (_p, q) => SAT[q === 12 ? 3 : 1]);
  for (const a of [-6, 0, 6]) t.da([[x + a - 1.5, 13], [x + a + 2.5, 13], [x + a + 0.5, a ? 4 : 1]], (p) => SAT[p < x + a + 0.5 ? 3 : 2]); // prettier-ignore
  const song = (k) => sin(k * 0.32 + hat * 1.7) * (k / 26) * 3;
  for (let k = 0; k < 28; k++) {
    const d = round(17 + song(k));
    const cao = 25 - max(0, k - 18) * 1.1;
    for (let q = 0; q < cao; q++) {
      const vienCo = q < 2 || q > cao - 3;
      // huy hiệu: vành trăng ôm viên châu, dưới là một gợn sóng (không ra hình chữ)
      const c = hypot(k - 11, q - 10);
      const g =
        c < 2 ||
        (c > 3.6 && c < 5.7 && q > 6) ||
        (k > 3 && k < 20 && q === 18 + round(sin(k * 0.9)));
      t.px(x + 2 + k, d + q, vienCo ? SUNG[q < 2 ? 3 : 1] : g ? CO[3] : chon(CO, 1.5 + cos(k * 0.32 + hat * 1.7) * 0.8)); // prettier-ignore
    }
  }
  bac(t, x - 7, y - 5, x + 7, y);
  return vien(t, MUC);
}

/** Một đôi sườn rồng mọc hai bên lối đi, lòng `rong` ô; `vo` thì bên phải gãy ngang. */
export function suonRong(rong = 4, vo = false) {
  const lo = rong * O;
  const t = to(lo + 2 * O + 12, 88);
  const [cx, y] = [t.w / 2, t.h - 5];
  const nua = lo / 2 + 8;
  for (const h of [-1, 1]) {
    const f = (k) => {
      const a = (k / 12) * PI * 0.5;
      return [cx + h * (nua + sin(a * 2) * 4 - (1 - cos(a)) * (nua - 7)), y - 2 - sin(a) * 74];
    };
    const n = vo && h > 0 ? 5 : 12;
    t.khoi(Array.from({ length: n }, (_, k) => [...f(k), 5.6 - k * 0.38, ...f(k + 1), 5.6 - (k + 1) * 0.38]), xuong, { day: 4 }); // prettier-ignore
    if (n === 5) {
      // mặt gãy lởm chởm, tuỷ sẫm
      const [px, py] = f(5);
      t.da([[px - 4, py + 1], [px - 3, py - 6], [px, py - 2], [px + 2, py - 5], [px + 4, py + 2]], XUONG[2]); // prettier-ignore
      hop(t, round(px) - 1, round(py) - 1, round(px) + 1, round(py) + 1, XUONG[0]);
    }
    const x = cx + h * nua;
    t.khoi([[x - 3, y - 1, 3.4, x + 3, y - 1, 3.4], [x - 1, y - 4, 3, x + 1, y - 4, 3]], da, { day: 3 }); // prettier-ignore
  }
  tuyet(t, vo ? 3 : 2, 0.4);
  return vien(t, MUC);
}

/** Cầu xương sống rồng dọc `n` ô, rộng 3 ô: đốt sống lát mặt cầu, gai xương hai mép. Nằm bẹt, không viền ngoài khung. */
export function cauXuong(n = 4) {
  const [w, h] = [3 * O, n * O];
  const t = to(w, h);
  const cx = w / 2;
  for (let y = 0; y < h; y++) {
    const q = y % 8;
    for (let x = 0; x < w; x++) {
      const a = abs(x + 0.5 - cx);
      // mỗi đốt 8 điểm: giữa phình, khe tối; gai ngang nhọn dần ra mép
      const than = 15 - (q === 0 || q === 7 ? 2 : 0);
      const gai = a > than && a < 23.5 && abs(q - 3.5) < 3.4 - (a - than) * 0.3;
      if (a > than && !gai) continue;
      const trai = x < cx ? 0.5 : -0.5;
      const m = q === 7 ? 0 : q === 0 ? 3.9 : 2.5 - (q - 3) * 0.22 + trai - (bam(x >> 1, y >> 1, 6) > 0.9 ? 1 : 0); // prettier-ignore
      t.px(x, y, a > than - 1 && a <= than ? XUONG[1] : gai ? XUONG[q < 3 ? 3 : q < 5 ? 2 : 1] : chon(XUONG, m)); // prettier-ignore
      // gờ sống chạy giữa mỗi đốt, bóng đổ về phải
      if (a < 2.5 && q > 0 && q < 7) t.px(x, y, XUONG[x < cx ? 4 : x < cx + 1 ? 2 : 1]);
    }
  }
  return t;
}
