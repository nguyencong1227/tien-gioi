// Nhà, tường và cổng của Giao tộc ở Hàn Giao Lĩnh (QUYET_DINH_M3 mục 121 A1, 114 điểm 4): tộc giữ luật cổ, canh mộ rồng bên hồ băng.
// Cùng quy ước với `nha-vung.mjs` / `ranh-toc.mjs`: nửa cỡ, một ô = 16 điểm, chân hình là GIỮA CẠNH ĐÁY; nhà chặn `rong` x 3 ô dưới, cổng mỗi chân gọn trong 1 ô.
// Khác trạm rắn (vảy lục, tường đất) và trạm gấu (gỗ, rêu): vảy lam băng, đá mộ xám lam, xương rồng trắng ngà.
import { bam } from "../canh-quan/net.mjs";
import { MUC, to } from "../ky-canh/do-tran.mjs";
import { hop, vien } from "../ky-canh/net-chung.mjs";
import { bangNhu, chon, den, DEN, mai, O } from "./nha-vung.mjs";
import { them } from "./nha-vung-3.mjs";

const { abs, ceil, cos, floor, hypot, max, PI, round, sin } = Math;
export const VAY = [0x16283f, 0x22466a, 0x35709a, 0x5aa3c4, 0x9cd6e4, 0xe0f8fa];
export const DA_MO = [0x2b3446, 0x435066, 0x61718a, 0x8797ac, 0xb6c4d2];
export const XUONG = [0x7c7468, 0xaea48f, 0xd9d0b8, 0xf3ecd8, 0xfffcf0];
export const SUNG = [0x6a4a2c, 0x9c743c, 0xd0a454, 0xf2d488];
export const HON = [0x1c6c98, 0x48c4e0, 0xb8f4f8, 0xffffff];
/** Xoá hẳn một điểm (chỗ tường vỡ). */
const xoa = (t, x, y) => t.s.set(x, y, 0, 0);
const DEN_LAM = [0x1c5c84, 0x58c0dc, 0xe8ffff];

/** Vảy lớn hình quạt xếp so le; `m` là độ sáng nền (0..5). */
export const vayQuat = (x, y, m, w = 8, h = 5) => {
  const hang = floor((y + 200) / h);
  const p = ((x + 400 + (hang % 2) * (w >> 1)) % w) - (w - 1) / 2;
  const q = (y + 200) % h;
  const mep = hypot(p * (h / (w / 2)), q) - h * 0.86;
  return chon(VAY, mep > 0 ? m - 1.7 : m + (q === 0 ? 0.5 : 0) + (p < 0 ? 0.3 : -0.2));
};
/** Đá mộ xếp khối so le, mạch tối. */
export const daMo = (x, y, sang = 0) => {
  const h = floor((y + 200) / 6);
  const o = x + 400 + (h % 2) * 6;
  if ((y + 200) % 6 === 5 || o % 12 === 0) return DA_MO[0];
  return chon(DA_MO, 1.9 + sang + ((y + 200) % 6 === 0 ? 0.9 : 0) + (bam(floor(o / 12), h, 9) - 0.5) * 1.2); // prettier-ignore
};
/** Vây lưng: tam giác vểnh ngược về `huong`, gốc sẫm, chót sáng. */
const vay = (t, x, y, cao, huong = 1, r = 3) =>
  t.da([[x - r, y + 1], [x + r, y + 1], [x + huong * (r + 1), y - cao]], (_p, q) => chon(VAY, 2 + ((y - q) / cao) * 3)); // prettier-ignore

/** Sừng nai một nhánh, gốc (x, y), nghiêng về `h`. */
const sung = (t, x, y, h, k = 1) => {
  const c = (_x, _y, s) => chon(SUNG, 0.3 + s * 3.2);
  t.khoi([[x, y, 2.2 * k, x + h * 4 * k, y - 8 * k, 1.8 * k], [x + h * 4 * k, y - 8 * k, 1.8 * k, x + h * 3 * k, y - 16 * k, 0.9], [x + h * 4 * k, y - 8 * k, 1.5 * k, x + h * 10 * k, y - 12 * k, 0.8]], c, { day: 2 }); // prettier-ignore
};

/** Đầu giao nhìn thẳng: mõm dài, hai mầm sừng, râu dài, mắt hổ phách. */
function dauGiao(t, x, y) {
  for (const h of [-1, 1]) {
    sung(t, x + h * 5, y - 7, h, 0.85);
    // vây má xoè
    for (const [a, b] of [[15, -5], [16, 1], [13, 6]]) t.da([[x + h * 7, y - 4], [x + h * 7, y + 4], [x + h * a, y + b]], VAY[h < 0 ? 4 : 3]); // prettier-ignore
  }
  t.khoi([[x - 3, y - 2, 7.4, x + 3, y - 2, 7.4], [x - 2, y + 7, 5, x + 2, y + 7, 5]], (p, q, s) => (q > y + 9 ? VAY[5] : vayQuat(p, q, 0.8 + s * 4.2, 4, 3)), { day: 5 }); // prettier-ignore
  for (const h of [-1, 1]) {
    const m = round(x + h * 5 - 0.5);
    hop(t, m - 1, y - 3, m + 1, y - 1, 0xffd050);
    hop(t, m, y - 3, m, y - 1, MUC);
    t.net([[x + h * 8 - 0.5, y - 6], [x + h * 3 - 0.5, y - 4]], VAY[0]); // prettier-ignore
    t.px(x + (h < 0 ? -2 : 1), y + 6, MUC);
    t.net([[x + h * 6, y + 7], [x + h * 11, y + 6], [x + h * 15, y + 10], [x + h * 17, y + 17], [x + h * 21, y + 19]], XUONG[3]); // prettier-ignore
  }
}

/**
 * Làm vỡ một đầu tường ngang: khối đá rụng theo bậc từ trên xuống, mất sóng vây, đá rơi và vảy vỡ dưới chân. `ben`: -1 đầu trái, 1 đầu phải.
 */
function voDau(t, ben, n) {
  const y = t.h - 2;
  const q0 = (k) => (ben < 0 ? k : n * O - 1 - k); // k: khoảng cách tới đầu tường
  const BAC = [25, 25, 25, 19, 19, 19, 19, 11, 11, 11]; // đỉnh còn lại của từng cột, tính từ đầu đứt
  for (const [k, cao] of BAC.entries()) {
    const x = q0(k);
    const d = n === 1 ? max(cao, 18) : cao; // khúc một ô: không còn vây nào đứng được
    const tren = d + (bam(k, n, ben + 3) < 0.35 ? 1 : 0);
    for (let q = 0; q < tren; q++) xoa(t, x, q);
    t.px(x, tren, DA_MO[4]);
    if (tren < 17) t.px(x, tren, VAY[3]);
  }
  for (let q = 26; q <= y; q++) if (bam(q >> 1, n, 31) < 0.5) xoa(t, q0(0), q);
  // đá rơi, vảy vỡ
  for (const [k, r, v] of [
    [1, 2.6, 0],
    [6, 2, 0],
    [10, 1.6, 1],
  ]) {
    const [x, c] = [q0(k), y - r + 0.6];
    if (v) t.da([[x - 2, y], [x + 2, y], [x + ben, y - 5]], (p) => VAY[p < x ? 5 : 3]);
    else t.da([[x - r, y], [x - r + 0.4, c - r * 0.5], [x + 0.4, c - r], [x + r, c], [x + r, y]], (p, q) => DA_MO[q < c - r * 0.3 ? 4 : p < x ? 3 : 2]); // prettier-ignore
  }
}

/** Tường đá mộ `n` ô (`dut`: 1 = đầu trái đứt, 2 = đầu phải, 3 = cả hai): khối đá xám lam, trên đỉnh hai con sóng bạc đầu mỗi ô cuộn cùng chiều. */
export function raoGiaoNgang(n = 1, dut = 0) {
  const w = n * O;
  const t = to(w, 36);
  const y = t.h - 2;
  hop(t, 0, 16, w - 1, y, (x, q) => (q > y - 3 ? DA_MO[0] : q === 16 ? DA_MO[4] : daMo(x, q)));
  for (let x = 0; x < w; x++) {
    const m = (x + 0.5) % 8;
    // lưng sóng dốc lên rồi đổ, chân sóng phủ kín đỉnh tường
    const d = round(m < 6 ? 14 - 8 * sin((m / 6) * (PI / 2)) : 6 + (m - 6) * 4);
    for (let q = d; q <= 17; q++)
      t.px(x, q, q <= d + 1 ? VAY[5] : chon(VAY, 4.2 - (q - d) * 0.34 - (m > 6 ? 1.4 : 0)));
  }
  // chốt neo đồng giữa mỗi ô
  for (let i = 0; i < n; i++) {
    const x = i * O + 8;
    hop(t, x - 1, 22, x, 28, (_x, q) => SUNG[q === 22 ? 3 : 1]);
    hop(t, x - 3, 27, x + 2, 28, (p) => SUNG[p < x ? 2 : 1]);
  }
  if (dut & 1) voDau(t, -1, n);
  if (dut & 2) voDau(t, 1, n);
  return vien(t, MUC);
}

/** Tường dọc `n` ô (`dut`: 1 = đầu trên đứt, 2 = đầu dưới): sống tường phủ vảy có vây lưng, đầu dưới thấy mặt đá. */
export function raoGiaoDoc(n = 1, dut = 0) {
  const w = 18;
  const t = to(w, n * O + 30);
  const y = t.h - 2;
  hop(t, 2, 12, w - 3, y, (x, q) => (q > y - 3 ? DA_MO[0] : q > y - 14 ? daMo(x, q, x < 5 ? 0.6 : x > 12 ? -0.6 : 0) : DA_MO[x < 5 ? 3 : x > 12 ? 1 : 2])); // prettier-ignore
  const y2 = y - 15;
  for (let q = 7; q <= y2; q++)
    for (let x = 4; x <= w - 5; x++) {
      const u = (x + 0.5 - 9) / 5;
      if (q < 9 && abs(u) > 0.7) continue;
      t.px(x, q, q > y2 - 2 ? VAY[1] : vayQuat(x, q, 3.6 - (u + 0.5) ** 2 * 1.4, 6, 4));
    }
  for (let q = 14; q <= y2; q += 8) {
    t.da([[6, q + 1], [12, q + 1], [10.5, q - 7]], (x) => VAY[x < 9 ? 5 : 4]); // prettier-ignore
    hop(t, 6, q + 1, 11, q + 1, VAY[0]);
  }
  // đầu trên sạt chéo; đầu dưới mất một góc mặt đá
  if (dut & 1)
    for (let x = 0; x < w; x++) {
      const d = 13 + floor(x / 3) * 2 + (bam(x, n, 33) < 0.4 ? 1 : 0);
      for (let q = 0; q < d; q++) xoa(t, x, q);
      if (x > 1 && x < w - 2) t.px(x, d, DA_MO[4]);
    }
  if (dut & 2) {
    // mẻ từng bậc ở hai cạnh mặt đá
    for (const [x, a, b] of [[w - 3, 13, 3], [w - 4, 11, 5], [w - 5, 9, 7], [2, 9, 4]]) for (let q = y - a; q < y - b; q++) xoa(t, x, q); // prettier-ignore
    for (const [x, r] of [[4, 2], [13, 2.6]]) t.da([[x - r, y], [x - r + 0.4, y - r], [x + 0.4, y - r * 1.5], [x + r, y - r * 0.6], [x + r, y]], (p) => DA_MO[p < x ? 4 : 2]); // prettier-ignore
  }
  return vien(t, MUC);
}

/** Cổng: hai xương sườn rồng cắm vào đế đá cong chụm lên trên, đầu giao giữa đỉnh, dây chuông băng. Lòng `rong` ô. */
export function congGiao(rong = 3) {
  const lo = rong * O;
  const t = to(lo + 2 * O + 24, 94);
  const cx = t.w / 2;
  const y1 = t.h - 2;
  const nua = lo / 2 + 7.5;
  for (const h of [-1, 1]) {
    const x = cx + h * nua;
    // xương sườn phụ phía sau, thấp hơn
    const cong = (lech, cao, r, toi) => {
      const ong = [];
      const f = (k) => {
        const a = (k / 10) * (PI / 2);
        return [x + h * (sin(a * 2) * 3 + lech) - h * (1 - cos(a)) * (nua - toi), y1 - 26 - sin(a) * cao]; // prettier-ignore
      };
      ong.push([x, y1 - 6, r, ...f(0), r]);
      for (let k = 0; k < 10; k++) ong.push([...f(k), r - k * 0.22, ...f(k + 1), r - (k + 1) * 0.22]); // prettier-ignore
      return ong;
    };
    t.khoi(cong(0, 40, 4.6, 6), (p, q, s) => chon(XUONG, 0.5 + s * 3.9 - (bam(p >> 1, q >> 2, 6) > 0.88 ? 1 : 0)), { day: 4 }); // prettier-ignore
    // đốt xương và mảng vảy còn sót
    for (const q of [y1 - 24, y1 - 38]) t.khoi([[x - 4, q, 2.2, x + 4, q, 2.2]], (_p, _q, s) => chon(XUONG, s * 4.4), { day: 2 }); // prettier-ignore
    hop(t, round(x - 7.5), y1 - 11, round(x + 6.5), y1, (p, q) => (q === y1 - 11 ? DA_MO[4] : q > y1 - 2 ? DA_MO[0] : daMo(p, q, p < x ? 0.5 : -0.5))); // prettier-ignore
    // vây mọc dọc lưng xương, bám theo đường cong
    for (const k of [1, 3, 5]) {
      const a = (k / 10) * (PI / 2);
      const [px, py] = [x + h * sin(a * 2) * 3 - h * (1 - cos(a)) * (nua - 6), y1 - 26 - sin(a) * 40]; // prettier-ignore
      t.da([[px + h * 2, py + 4], [px + h * 1, py - 5], [px + h * 9, py - 7]], (_p, q) => chon(VAY, 2 + (py + 4 - q) * 0.3)); // prettier-ignore
    }
  }
  // dây chùng treo chuông băng
  for (let x = ceil(cx - lo / 2); x < cx + lo / 2; x++) {
    const v = round(4 * sin(((x + 0.5 - cx + lo / 2) / lo) * PI));
    t.px(x, y1 - 45 + v, SUNG[1]);
    if ((x + 200) % 8 === 0 && abs(x - cx) > 9) {
      hop(t, x - 1, y1 - 44 + v, x + 1, y1 - 41 + v, (p) => VAY[p < x ? 5 : p > x ? 3 : 4]);
      t.px(x, y1 - 40 + v, SUNG[3]);
    }
  }
  dauGiao(t, cx, y1 - 64);
  return vien(t, MUC);
}

/** Nhà thường: mái vòm phủ vảy như lưng giao nổi trên nước, vây chạy dọc nóc, hai mắt là cửa sổ, cửa là miệng có nanh băng. */
export function nhaGiao({ rong = 5, hat = 1 } = {}) {
  const w = rong * O;
  const t = to(w + 26, 92);
  const cx = t.w / 2;
  const day = t.h - 2;
  const nua = w / 2 - 1;
  const y0 = day - 25;
  hop(t, ceil(cx - nua), y0 - 6, floor(cx + nua) - 1, day, (x, y) =>
    y > day - 3 ? DA_MO[0] : daMo(x, y, (cx - x) / w),
  );
  const yNoc = y0 - 36;
  const yMai = y0 + 1;
  // hai mầm sừng ở vai mái, vẽ trước để mái che gốc
  for (const h of [-1, 1]) sung(t, cx + h * nua * 0.62, yNoc + 14, h, 1);
  for (let i = -2; i <= 2; i++)
    vay(t, cx + i * 8 + (hat % 2), yNoc + 3 + abs(i) * 1.5, 16 - abs(i) * 3, hat % 2 ? 1 : -1, 5);
  mai(t, { cx, nua: nua + 6, noc: nua * 0.34, yNoc, yMai, mu: 0.52, venh: 5 }, (dx, v, con, _m, x, y) => {
    if (con < 0) return null;
    if (con < 3) return con < 1 ? VAY[1] : VAY[5]; // diềm bọt sóng
    return vayQuat(x, y, 3.7 - ((dx / nua + 0.35) ** 2) * 1.8 - v * 0.7);
  }); // prettier-ignore
  bangNhu(t, cx, nua + 3, yMai, hat);
  // cửa vòm, nanh băng
  t.da([[cx - 12, day + 1], [cx - 12, day - 14], [cx - 7, day - 22], [cx + 7, day - 22], [cx + 12, day - 14], [cx + 12, day + 1]], (x) => DA_MO[x < cx ? 4 : 2]); // prettier-ignore
  t.da([[cx - 9, day + 1], [cx - 9, day - 13], [cx - 5, day - 19], [cx + 5, day - 19], [cx + 9, day - 13], [cx + 9, day + 1]], (_x, y) => DEN[y > day - 5 ? 3 : y < day - 14 ? 0 : y < day - 9 ? 1 : 2]); // prettier-ignore
  for (const h of [-1, 1]) t.da([[cx + h * 7, day - 18], [cx + h * 3, day - 19], [cx + h * 5, day - 10]], VAY[5]); // prettier-ignore
  // mõm: khối vảy sáng đè diềm mái, lỗ mũi, râu vắt hai bên mái
  for (const h of [-1, 1]) for (const d of [0, 1]) t.net([[cx + h * 9, y0 - 5 + d], [cx + h * 17, y0 - 7 + d], [cx + h * (nua - 6), y0 - 3 + d], [cx + h * (nua + 1), y0 + 5 + d], [cx + h * (nua + 4), y0 + 8 + d]], d ? XUONG[1] : XUONG[4]); // prettier-ignore
  t.khoi([[cx - 6, y0 - 5, 6.6, cx + 6, y0 - 5, 6.6]], (x, y, s) => (y > y0 - 1 ? VAY[5] : vayQuat(x, y, 1.4 + s * 3.8, 6, 4)), { day: 5 }); // prettier-ignore
  for (const h of [-1, 1]) hop(t, round(cx + h * 4 - 0.5) - (h > 0 ? 0 : 1), y0 - 7, round(cx + h * 4 - 0.5) + (h > 0 ? 1 : 0), y0 - 6, MUC); // prettier-ignore
  // mắt: cửa sổ tròn khoét trên mái
  for (const h of [-1, 1]) {
    const x = cx + h * nua * 0.46;
    t.khoi([[x, y0 - 12, 6.2]], (_x, _y, _s, f) => (f < 1.6 ? SUNG[h < 0 ? 3 : 2] : DEN[f > 4 ? 3 : 2]), { day: 3 }); // prettier-ignore
    hop(t, round(x) - 1, y0 - 16, round(x), y0 - 9, MUC);
  }
  return vien(t, MUC);
}

/** Điện Canh Mộ: ba cặp sườn rồng vươn khỏi mái vảy, sọ rồng cổ đội trên nóc, hốc mắt cháy lửa hồn lam, thềm đá mộ. */
export function dienGiao({ rong = 7, hat = 1 } = {}) {
  const w = rong * O;
  const t = to(w + 34, 140);
  const cx = t.w / 2;
  const day = t.h - 2;
  const nua = w / 2 - 1;
  const nen = day - 9;
  const y0 = nen - 28;
  // sườn rồng, cặp ngoài vẽ trước
  for (const [g, cao] of [
    [0.96, 58],
    [0.7, 74],
    [0.44, 86],
  ])
    // prettier-ignore
    for (const h of [-1, 1]) {
      const ong = [];
      const f = (k) => {
        const a = (k / 9) * PI * 0.62;
        return [cx + h * (nua * g + sin(a * 1.5) * 9 - k * k * 0.2), y0 - 4 - sin(a * 0.8) * cao];
      };
      for (let k = 0; k < 9; k++) ong.push([...f(k), 4.4 - k * 0.38, ...f(k + 1), 4 - k * 0.38]);
      t.khoi(ong, (p, q, s) => chon(XUONG, 0.4 + s * 3.9 - (bam(p >> 1, q >> 2, 6) > 0.88 ? 1 : 0)), { day: 4 }); // prettier-ignore
    }
  // thân điện: đá mộ, cột vảy, vách sáng lửa lam
  hop(t, ceil(cx - nua + 2), y0 - 4, floor(cx + nua) - 3, nen, (x, y) => daMo(x, y, (cx - x) / w - 0.4)); // prettier-ignore
  const nhip = (nua * 2 - 16) / 4;
  for (const i of [0, 1, 2, 3]) {
    const x = round(cx - nua + 8 + nhip * (i + 0.5));
    const r = i % 3 ? 6 : 5;
    hop(t, x - r, y0 + 6, x + r - 1, nen, (p, q) => ((p - x + r) % 4 === 0 || q === y0 + 14 ? VAY[1] : HON[q > nen - 7 ? 2 : q > y0 + 13 ? 1 : 0])); // prettier-ignore
  }
  for (const i of [0, 1, 2, 3, 4]) {
    const x = round(cx - nua + 8 + nhip * i);
    hop(t, x - 3, y0, x + 2, nen, (p, q) => (q > nen - 4 ? DA_MO[p < x ? 4 : 2] : vayQuat(p, q, 3.6 - (p - x + 3) * 0.45, 4, 4))); // prettier-ignore
  }
  const cua = round(cx);
  hop(t, cua - 9, y0 + 3, cua + 8, nen, (x) => SUNG[x < cua ? 2 : 1]);
  hop(t, cua - 7, y0 + 5, cua + 6, nen, (x, y) => HON[y > nen - 6 ? 3 : abs(x + 0.5 - cua) < 4 ? 2 : 1]); // prettier-ignore
  them(t, cx, nen + 1, nua - 4, 4, DA_MO);
  hop(t, ceil(cx - nua), day - 1, floor(cx + nua) - 1, day, DA_MO[1]);
  // mái vảy hai tầng diềm bọt sóng
  const yMai = y0 + 3;
  const yNoc = yMai - 34;
  mai(t, { cx, nua: nua + 9, noc: nua * 0.4, yNoc, yMai, mu: 1.25, venh: 9 }, (dx, v, con, _m, x, y) => {
    if (con < 0) return null;
    if (con < 4) return con < 1 ? VAY[1] : con < 2 ? SUNG[2] : VAY[5];
    return vayQuat(x, y, 3.5 - ((dx / nua + 0.3) ** 2) * 1.5 - (v < 0.12 ? -0.8 : v * 0.5), 10, 6);
  }); // prettier-ignore
  for (const h of [-1, 1]) for (let i = 0; i < 4; i++) vay(t, cx + h * (nua * 0.5 + i * 9), yNoc + 10 + i * 7, 9 - i, h, 4); // prettier-ignore
  bangNhu(t, cx, nua + 5, yMai - 1, hat);
  // sọ rồng
  const sy = yNoc + 2;
  for (const h of [-1, 1]) {
    t.khoi([[cx + h * 9, sy - 9, 3.6, cx + h * 20, sy - 20, 2.8], [cx + h * 20, sy - 20, 2.8, cx + h * 23, sy - 36, 1], [cx + h * 20, sy - 20, 2.2, cx + h * 32, sy - 25, 0.9], [cx + h * 13, sy - 13, 2.2, cx + h * 14, sy - 27, 0.9]], (_x, _y, s) => chon(SUNG, 0.2 + s * 3.4), { day: 3 }); // prettier-ignore
    t.da(
      [
        [cx + h * 9, sy - 2],
        [cx + h * 12, sy + 9],
        [cx + h * 20, sy + 4],
      ],
      XUONG[h < 0 ? 3 : 1],
    );
  }
  t.khoi([[cx - 7, sy - 3, 10.5, cx + 7, sy - 3, 10.5], [cx - 4.5, sy + 13, 6.5, cx + 4.5, sy + 13, 6.5]], (x, y, s) => chon(XUONG, 0.9 + s * 3.4 - (bam(x >> 2, y >> 1, 3) > 0.9 ? 1 : 0)), { day: 7 }); // prettier-ignore
  for (const h of [-1, 1]) {
    t.khoi([[cx + h * 8, sy - 1, 4.8, cx + h * 6.4, sy + 1.6, 3.2]], (_x, _y, _s, f) => (f < 1.3 ? XUONG[0] : HON[f > 3.6 ? 3 : f > 2.4 ? 1 : 0]), { day: 3 }); // prettier-ignore
    t.net(
      [
        [cx + h * 14 - 0.5, sy - 9],
        [cx + h * 4 - 0.5, sy - 4],
      ],
      XUONG[0],
    );
    t.da(
      [
        [cx + h * 2, sy + 10],
        [cx + h * 4.4, sy + 10],
        [cx + h * 3.4, sy + 14],
      ],
      XUONG[0],
    );
  }
  t.net(
    [
      [cx - 1, sy - 12],
      [cx, sy - 7],
      [cx - 2, sy - 3],
      [cx - 1, sy + 2],
    ],
    XUONG[1],
  );
  for (let i = -4; i <= 4; i++) {
    const c = abs(i) === 3 ? 8 : 4;
    t.da([[cx + i * 2.3 - 1.1, sy + 17], [cx + i * 2.3 + 1.1, sy + 17], [cx + i * 2.3, sy + 17 + c]], XUONG[4]); // prettier-ignore
  }
  for (const h of [-1, 1]) den(t, round(cx + h * (nua - 2)) - (h > 0 ? 1 : 0), yMai + 1, DEN_LAM);
  return vien(t, MUC);
}
