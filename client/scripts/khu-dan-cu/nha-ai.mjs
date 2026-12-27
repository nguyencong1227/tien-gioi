// Mảnh riêng của Tuyết Đao Quan (Lang Hoang; QUYET_DINH_M3 mục 114 điểm 4, 115): lều lính, cổng ải có lầu, soái phủ. Cùng quy ước với `nha-vung.mjs`:
// nửa cỡ, trả `Tranh`, chân hình là GIỮA CẠNH ĐÁY; lều và phủ chặn `rong` x 3 ô, cổng chặn mỗi chân 1 ô hai bên lòng `rong` ô.
import { bam, tron } from "../canh-quan/net.mjs";
import { DO, DONG, MUC, to } from "../ky-canh/do-tran.mjs";
import { hop, vien } from "../ky-canh/net-chung.mjs";
import { chon, den, DEN, mai, O, van } from "./nha-vung.mjs";
import { co, DA_AI, daXay, NGOI_AI, THEP, TUNG } from "./nha-vung-2.mjs";

const { abs, floor, hypot, max, round, sin, PI } = Math;
const BAT = [0x5c4c3a, 0x8a7656, 0xb49e76, 0xd6c49c, 0xf0e4c4];
/** Màu dải viền của lều: mỗi đội một màu. */
const DOI = {
  do: [0x5a1f28, 0x9c3436, 0xd8604c],
  lam: [0x1e3448, 0x35607c, 0x6a9cb4],
  xam: [0x33383e, 0x59626a, 0x8c969c],
};
const CO_DO = DOI.do;

/** Đao dựng đứng, lưỡi cong về phía `h`; chân ở (x, y). */
function dao(t, x, y, cao, h = 1) {
  for (let k = 0; k < cao; k++) {
    const luoi = k > cao * 0.55;
    const cong = luoi ? round(((k - cao * 0.55) / (cao * 0.45)) ** 2 * 3) : 0;
    if (!luoi) t.px(x, y - k, k % 5 === 4 ? DONG[2] : TUNG[k % 2 ? 2 : 3]);
    else
      for (let d = 0; d < (k > cao - 3 ? cao - k : 3); d++)
        t.px(x + h * (d - cong), y - k, THEP[d === 0 ? 1 : d === 1 ? 3 : 4]);
  }
  hop(t, x - 1, y - floor(cao * 0.55), x + 1, y - floor(cao * 0.55), DONG[3]);
}

/**
 * Lều lính vải bạt. `dang` "chop" = lều tròn chóp nhọn một cột giữa (hợp 3 ô) | "dai" = lều dài có đòn nóc (hợp 4 ô); `mau` màu đội "do" | "lam" | "xam";
 * `mo` = cửa vén thấy đèn trong lều, không thì khép.
 */
export function leuLinh({
  rong = 3,
  dang = rong > 3 ? "dai" : "chop",
  mau = "do",
  mo = true,
  hat = 1,
} = {}) {
  const V = DOI[mau];
  const dai = dang === "dai";
  const w = rong * O;
  const t = to(w + 18, dai ? 74 : 86);
  const cx = t.w / 2;
  const c = floor(cx);
  const day = t.h - 2;
  const nua = w / 2 - 2;
  const vai = day - 17;
  const yNoc = dai ? vai - 34 : vai - 40;
  const noc = dai ? nua * 0.66 : 1.5;
  // dây ghì, cọc đóng xiên
  for (const h of [-1, 1]) {
    t.net([[cx + h * (nua + 1), vai + 1], [cx + h * (nua + 6), day - 1]], 0xa89468); // prettier-ignore
    hop(t, cx + h * (nua + 6) - 1, day - 4, cx + h * (nua + 6), day, TUNG[2]);
  }
  // vách bạt thấp, nếp dọc
  hop(t, cx - nua, vai, cx + nua - 1, day, (x, y) => {
    const u = (x + 0.5 - cx) / nua;
    const nep = sin(x * 0.9 + hat) * 0.55;
    const m = 2.5 - u * 0.9 + nep - (y > day - 3 ? 1 : 0);
    return y < vai + 5 ? tron(chon(BAT, m), MUC, 0.42) : chon(BAT, m);
  });
  // cửa: lòng tối ấm đèn, hai cánh bạt vén
  if (mo) {
    for (let y = vai - 6; y <= day; y++) {
      const r = 2 + ((y - vai + 6) / 23) * 6;
      hop(t, c - round(r), y, c + round(r) - 1, y, (x) =>
        tron(0x2a1e1c, DEN[1], max(0, 0.75 - hypot(x + 0.5 - c, (y - day + 6) * 0.8) / 11)),
      );
    }
    hop(t, c - 2, day - 7, c + 1, day - 4, (_x, y) => DEN[y > day - 6 ? 3 : 2]);
  } else {
    // hai cánh bạt khép, buộc dây hai nấc
    for (let y = vai; y <= day; y++) {
      const r = 3 + round(((y - vai) / 17) * 3);
      hop(t, c - r, y, c + r - 1, y, (x) =>
        x === c - r || x === c + r - 1 ? BAT[1] : x === c - 1 ? BAT[0] : x < c ? BAT[4] : BAT[3],
      );
    }
    for (const y of [vai + 6, vai + 11]) hop(t, c - 3, y, c + 1, y, V[1]);
  }
  mai(
    t,
    { cx, nua: nua + 3, noc, yNoc, yMai: vai + 3, mu: dai ? 1.25 : 1.35, venh: 1 },
    (dx, v, con, mep, x, y) => {
      if (con < 0) return null;
      // khe cửa xẻ lên mái
      const xe = 1 + ((y - vai + 9) / 12) * 5;
      if (mo && y > vai - 9 && abs(dx) < xe) return null;
      if (mo && y > vai - 10 && abs(dx) < xe + 2.4) return V[dx < 0 ? 2 : 1];
      if (!mo && y > vai - 12 && abs(dx) < 1) return BAT[0];
      // diềm màu đội, răng cưa
      const rc = abs(((x + 90) % 8) - 4);
      if (con < 1) return V[0];
      if (con < 3.4 + rc * 0.6) return V[dx > nua * 0.4 ? 0 : 1];
      if (con < 4.4 + rc * 0.6) return V[2];
      const ban = dx / (abs(dx) + mep + 0.01); // -1 mép trái .. 1 mép phải
      const mui = dai ? ((x + 200) % 13 === 0 ? 1 : 0) : abs(((ban * 3 + 9.5) % 1) - 0.5) < 0.045 + 0.35 / (abs(dx) + mep) ? 1 : 0; // prettier-ignore
      const vong = sin(v * PI) * 0.5; // vải võng
      let m = 3.2 - (dai ? (dx > 0 ? 0.5 : 0) + v * 0.7 : (ban + 0.35) ** 2 * 1.5) - vong;
      m += (bam(x >> 2, y >> 2, hat) - 0.5) * 0.7;
      if (mui) m -= 1.2;
      if (mep < 1.6) m += dx < 0 ? 0.9 : -0.9;
      // miếng vá
      const [px, py] = [nua * (hat % 2 ? 0.42 : -0.46), vai - 13];
      if (abs(dx - px) < 4 && abs(y - py) < 3) return (x + y) % 4 === 0 ? BAT[1] : BAT[4];
      return chon(BAT, m);
    },
  );
  if (dai) {
    // đòn nóc ló hai đầu, cọc chéo
    hop(
      t,
      cx - noc - 5,
      yNoc - 1,
      cx + noc + 4,
      yNoc + 1,
      (_x, y) => TUNG[y === yNoc - 1 ? 4 : y === yNoc ? 3 : 1],
    );
    for (const h of [-1, 1]) t.net([[cx + h * (noc + 2), yNoc + 6], [cx + h * (noc - 1), yNoc - 6]], TUNG[h < 0 ? 4 : 2]); // prettier-ignore
    co(t, round(cx - noc - 1), yNoc - 14, 13, V);
  } else {
    hop(t, c - 1, yNoc - 4, c, yNoc + 1, (x) => TUNG[x < c ? 4 : 2]);
    hop(t, c - 3, yNoc + 2, c + 2, yNoc + 4, (_x, y) => V[y === yNoc + 2 ? 2 : 0]);
    co(t, c, yNoc - 16, 13, V);
  }
  // giá đao bên cửa
  const gx = round(cx + (hat % 2 ? 1 : -1) * nua * 0.62);
  dao(t, gx - 3, day, 21, -1);
  dao(t, gx + 3, day, 21, 1);
  hop(t, gx - 5, day - 7, gx + 5, day - 6, (_x, y) => TUNG[y === day - 7 ? 4 : 1]);
  return vien(t, MUC);
}

/** Khối đá xây vát nhẹ, sáng trái tối phải, bóng dưới diềm. */
function khoiDa(t, x0, x1, y0, y1, hat, bongMai = 0) {
  const da = daXay(DA_AI, hat);
  hop(t, x0, y0, x1, y1, (x, y) => {
    const u = (x - x0) / max(1, x1 - x0);
    const m = da(x, y);
    if (y < y0 + bongMai) return tron(m, MUC, 0.5);
    return u > 0.8 ? tron(m, MUC, 0.24) : u < 0.1 ? tron(m, 0xffffff, 0.16) : m;
  });
}
/** Dải gờ đá: sáng trên, tối dưới. */
const go = (t, x0, x1, y0, y1) =>
  hop(t, x0, y0, x1, y1, (_x, y) => DA_AI[y === y0 ? 4 : y === y1 ? 0 : 2]);
/** Bờ nóc: ngói úp, hai đầu vểnh. */
function boNoc(t, cx, r, y, cao = 4) {
  hop(t, cx - r, y - cao, cx + r - 1, y, (_x, b) => NGOI_AI[b === y - cao ? 4 : b === y ? 0 : 2]);
  for (const h of [-1, 1])
    for (let i = 0; i < 6; i++)
      hop(t, cx + h * (r + i * 0.6) - 1, y - cao - i, cx + h * (r + i * 0.6), y - cao - i + 1, NGOI_AI[h < 0 ? 4 : 3]); // prettier-ignore
}
/** Biển gỗ sơn, khắc thanh đao bạc (không chữ). */
function bien(t, cx, y, r, h) {
  hop(t, cx - r - 1, y - 1, cx + r, y + h, DONG[2]);
  hop(t, cx - r, y, cx + r - 1, y + h - 1, (_x, b) => (b === y ? 0x5a2024 : 0x3a1418));
  const g = y + (h >> 1);
  for (let i = -r + 3; i < r - 2; i++) {
    const cong = round(((i / r) * 1.4) ** 2);
    if (i < -r + 7) t.px(cx + i, g, DONG[3]);
    else {
      t.px(cx + i, g - cong, THEP[4]);
      if (i < r - 4) t.px(cx + i, g - cong + 1, THEP[2]);
    }
  }
}

/**
 * Cổng ải có lầu: hai chân đá, vòm đá, sàn canh lỗ châu mai, lầu gỗ hai gian sáng đèn dưới mái ngói. Lòng `rong` ô, mỗi chân 1 ô.
 */
export function congAi({ rong = 5 } = {}) {
  const lo = rong * O;
  const t = to(lo + 2 * O + 28, 152);
  const cx = t.w / 2;
  const day = t.h - 2;
  const nua = lo / 2 + O;
  const yVom = day - 58; // đỉnh vòm
  const y0 = yVom - 17; // mặt sàn canh
  // thân đá + vòm
  const da = daXay(DA_AI, 5);
  const chanVom = yVom + 16;
  hop(t, cx - nua, y0, cx + nua - 1, day, (x, y) => {
    const dx = abs(x + 0.5 - cx);
    const e = y >= chanVom ? dx / (lo / 2) : hypot(dx / (lo / 2), (chanVom - y) / 16);
    if (e < 1) return null;
    const vong = y >= chanVom ? dx - lo / 2 : (e - 1) * 19;
    if (y < chanVom + 1 && vong < 6) {
      // đá vòm hình nêm
      const g = Math.atan2(chanVom - y, x + 0.5 - cx) * 7.2;
      return DA_AI[vong > 5 ? 0 : abs(g - round(g)) < 0.09 ? 0 : vong < 1.2 ? 1 : x < cx ? 4 : 3];
    }
    const m = da(x, y);
    if (vong < 2.4) return tron(m, MUC, x < cx ? 0.42 : 0.1);
    if (x > cx + nua - 4 || (x < cx && vong < 5)) return tron(m, MUC, 0.2);
    return x < cx - nua + 2 || (x > cx && vong < 4) ? tron(m, 0xffffff, 0.16) : m;
  });
  // đế chân
  for (const h of [-1, 1]) {
    const x = cx + h * (lo / 2 + O / 2);
    go(t, x - 9, x + 8, day - 7, day);
    go(t, x - 9, x + 8, chanVom + 1, chanVom + 3);
    // chậu lửa gắn chân
    const q = round(x);
    t.khoi(
      [[q, chanVom + 11, 2.8, q, chanVom + 7, 0.8]],
      (_x, _y, _s, f) => (f > 1.6 ? 0xfff0a8 : f > 0.8 ? 0xffb23c : 0xec6a24),
      { day: 2 },
    );
    hop(t, q - 4, chanVom + 13, q + 3, chanVom + 15, (a, y) => TUNG[y === chanVom + 13 ? 4 : a < q ? 2 : 1]); // prettier-ignore
    hop(t, q - 1, chanVom + 16, q, chanVom + 19, TUNG[1]);
  }
  // sàn canh nhô ra, lỗ châu mai
  const r = nua + 3;
  go(t, cx - r, cx + r - 1, y0 - 4, y0 + 1);
  for (let i = 0; i < 2 * r; i++) if (i % 11 < 7) hop(t, cx - r + i, y0 - 10, cx - r + i, y0 - 5, (_x, y) => (y === y0 - 10 ? DA_AI[4] : DA_AI[i % 11 === 6 ? 1 : 3])); // prettier-ignore
  // lầu gỗ: cột, cửa chấn song sáng đèn
  const q = nua * 0.72;
  const san = y0 - 7;
  hop(t, cx - q, san - 24, cx + q - 1, san, (x, y) => (y < san - 18 ? 0x2a2024 : TUNG[1]));
  const gian = 5;
  for (let i = 0; i < gian; i++) {
    const a = round(cx - q + 3 + (i * (2 * q - 3)) / gian);
    const b = round(cx - q + ((i + 1) * (2 * q - 3)) / gian) - 1;
    hop(
      t,
      a,
      san - 17,
      b,
      san - 5,
      (x, y) =>
      (x - a) % 4 === 3 || y === san - 11 ? TUNG[1] : DEN[y < san - 14 ? 1 : (x - a) % 4 === 1 ? 3 : 2], // prettier-ignore
    );
  }
  for (let i = 0; i <= gian; i++) {
    const x = round(cx - q + (i * (2 * q - 3)) / gian);
    hop(t, x, san - 24, x + 2, san, (p) => DO[p === x ? 3 : p === x + 1 ? 2 : 0]);
  }
  hop(t, cx - q - 2, san - 4, cx + q + 1, san - 2, (_x, y) => TUNG[y === san - 4 ? 4 : 2]);
  // lan can sau lỗ châu mai đã có; mái ngói hai tầng diềm
  mai(
    t,
    { cx, nua: q + 13, noc: q * 0.7, yNoc: san - 48, yMai: san - 20, mu: 1.7, venh: 7 },
    van(NGOI_AI, 5, 5),
  );
  hop(t, cx - q * 0.7, san - 34, cx + q * 0.7 - 1, san - 34, NGOI_AI[4]);
  boNoc(t, round(cx), round(q * 0.7), san - 47);
  bien(t, round(cx), y0 + 3, 15, 9);
  for (const h of [-1, 1]) {
    den(t, round(cx + h * (q + 8)) - (h > 0 ? 1 : 0), san - 21, [0xb0302c, 0xf0705a, 0xfff0a8]);
    co(t, round(cx + h * (nua - 3)) - (h > 0 ? 1 : 0), y0 - 30, 21, CO_DO, h);
  }
  return vien(t, MUC);
}

/** Soái phủ: nền đá có bậc, hàng cột sơn đỏ, cửa lớn mở đèn, mái ngói hai tầng, đôi đao dựng trước cửa. Rộng nhất trong ải. */
export function soaiPhu({ rong = 7 } = {}) {
  const w = rong * O;
  const t = to(w + 30, 122);
  const cx = t.w / 2;
  const c = round(cx);
  const day = t.h - 2;
  const nua = w / 2 - 1;
  const nen = day - 8;
  // nền đá, bậc giữa
  khoiDa(t, cx - nua, cx + nua - 1, nen, day, 3);
  go(t, cx - nua - 1, cx + nua, nen - 1, nen + 1);
  for (let i = 0; i < 4; i++)
    hop(t, c - 13 - i, nen + i * 2 + 1, c + 12 + i, nen + i * 2 + 2, (_x, y) => DA_AI[y % 2 === nen % 2 ? 1 : 4]); // prettier-ignore
  // tường đá sau hàng cột
  const y0 = nen - 32;
  khoiDa(t, cx - nua + 3, cx + nua - 4, y0, nen - 2, 7, 11);
  const cot = 6;
  const X = (i) => round(cx - nua + 5 + (i * (2 * nua - 14)) / cot);
  for (let i = 0; i < cot; i++) {
    if (i === 2 || i === 3) continue;
    const [a, b] = [X(i) + 7, X(i + 1) - 3];
    hop(t, a - 1, nen - 22, b + 1, nen - 7, (_x, y) => TUNG[y === nen - 22 ? 3 : 0]);
    hop(t, a, nen - 21, b, nen - 8, (x, y) =>
      (x - a) % 3 === 2 || (y - nen + 60) % 5 === 0 ? TUNG[1] : DEN[y > nen - 13 ? 3 : 2],
    );
  }
  // cửa lớn mở hé
  hop(t, c - 13, nen - 26, c + 12, nen - 2, (x, y) => (y === nen - 26 ? DONG[3] : TUNG[1]));
  hop(t, c - 12, nen - 25, c + 11, nen - 2, (x, y) => {
    const d = abs(x + 0.5 - c);
    if (d < 5) return DEN[y > nen - 8 ? 3 : y > nen - 18 ? 2 : 1];
    if (d < 6) return 0x3a1418;
    if ((nen - y) % 6 === 2 && floor(d) % 3 === 1) return DONG[4];
    return DO[x < c ? (d < 7 ? 3 : 1) : d < 7 ? 2 : 0];
  });
  for (let i = 0; i <= cot; i++) {
    if (i === 3) continue;
    hop(t, X(i), y0, X(i) + 3, nen - 2, (p) => DO[[3, 2, 1, 0][p - X(i)]]);
    hop(t, X(i) - 1, nen - 4, X(i) + 4, nen - 2, (_x, y) => DA_AI[y === nen - 4 ? 4 : 1]);
  }
  hop(t, cx - nua + 3, y0 + 8, cx + nua - 4, y0 + 11, (x, y) => (y === y0 + 8 ? DONG[3] : y === y0 + 11 ? TUNG[0] : (x + 200) % 9 < 4 ? 0x2c5f7c : 0x9c3436)); // prettier-ignore
  // mái dưới
  const xep = van(NGOI_AI, 5, 5);
  mai(t, { cx, nua: nua + 11, noc: nua * 0.8, yNoc: y0 - 13, yMai: y0 + 8, mu: 1.5, venh: 6 }, xep);
  hop(t, cx - nua * 0.8 - 1, y0 - 15, cx + nua * 0.8, y0 - 12, (_x, y) => NGOI_AI[y === y0 - 15 ? 4 : y === y0 - 12 ? 0 : 2]); // prettier-ignore
  // cổ lầu
  const q = nua * 0.62;
  hop(t, cx - q, y0 - 27, cx + q - 1, y0 - 16, (x, y) => (y < y0 - 23 ? 0x2a2024 : (x + 300) % 11 < 2 ? DO[2] : (x + 300) % 11 === 6 || y === y0 - 17 ? TUNG[1] : DEN[2])); // prettier-ignore
  mai(t, { cx, nua: q + 15, noc: q * 0.72, yNoc: y0 - 54, yMai: y0 - 23, mu: 1.75, venh: 8 }, xep);
  boNoc(t, c, round(q * 0.72), y0 - 53);
  // viên châu giữa nóc, biển đao
  t.khoi([[c, y0 - 61, 3, c, y0 - 61, 3]], (_x, _y, s) => DONG[s > 0.3 ? 4 : s > -0.3 ? 3 : 2], { day: 3 }); // prettier-ignore
  bien(t, c, y0 - 6, 14, 10);
  for (const h of [-1, 1]) {
    den(t, round(cx + h * 17) - (h > 0 ? 1 : 0), y0 + 10);
    // đại đao dựng trước thềm
    const x = round(cx + h * 30) - (h > 0 ? 1 : 0);
    hop(t, x - 3, day - 3, x + 3, day, (_x, y) => DA_AI[y === day - 3 ? 4 : 1]);
    dao(t, x, day - 4, 25, h);
  }
  return vien(t, MUC);
}

/**
 * Vọng lâu của ải: thân đá thuôn dần, chòi gỗ nhô ra trên hàng dầm, mái ngói một chóp, đỉnh có lòng chảo LỬA HIỆU. Cao gần gấp đôi doanh trại.
 * `chuong` treo chuông báo trong chòi (không thì trống trận da bò, vành son).
 */
export function vongLauAi({ rong = 3, chuong = true, hat = 1 } = {}) {
  const w = rong * O;
  const t = to(w + 42, 148);
  const cx = t.w / 2;
  const c = round(cx);
  const day = t.h - 2;
  const nua = w / 2 - 1;
  const co0 = day - 62; // đỉnh thân đá
  const rongO = (y) => nua - ((day - y) / 62) * 5; // thân thuôn
  const da = daXay(DA_AI, hat + 3);
  for (let y = co0; y <= day; y++) {
    const r = round(rongO(y));
    for (let x = c - r; x < c + r; x++) {
      const u = (x + 0.5 - cx) / r;
      const m = da(x, y);
      t.px(x, y, y < co0 + 9 ? tron(m, MUC, 0.48) : u > 0.62 ? tron(m, MUC, 0.26) : u < -0.84 ? tron(m, 0xffffff, 0.18) : m); // prettier-ignore
    }
  }
  go(t, c - nua - 1, c + nua, day - 5, day);
  // cửa vòm gỗ đai sắt
  for (let y = day - 24; y <= day; y++)
    for (let x = c - 11; x < c + 11; x++) {
      const e =
        y >= day - 15 ? abs(x + 0.5 - cx) / 11 : hypot((x + 0.5 - cx) / 11, (day - 15 - y) / 10);
      if (e >= 1) continue;
      t.px(x, y, e > 0.76 ? DA_AI[x < c ? 4 : 3] : (day - y) % 8 === 5 ? THEP[1] : (x - c + 40) % 4 === 0 ? TUNG[0] : TUNG[x < c ? 3 : 2]); // prettier-ignore
    }
  // khe bắn tên hai tầng, sáng đèn
  for (const [dx, y] of [
    [-rongO(day - 38) * 0.55, day - 40],
    [rongO(day - 38) * 0.55, day - 40],
    [0, day - 45],
  ]) {
    // prettier-ignore
    const x = round(cx + dx);
    hop(t, x - 2, y - 1, x + 1, y + 9, DA_AI[0]);
    hop(t, x - 1, y, x, y + 8, (_x, b) => DEN[b < y + 3 ? 1 : 2]);
  }
  // dầm chìa đỡ chòi
  const r = nua + 5;
  for (let i = 0; i < 5; i++) {
    const x = round(cx - r + 5 + (i * (2 * r - 12)) / 4);
    hop(t, x, co0 - 1, x + 2, co0 + 4, (p, y) => TUNG[y > co0 + 2 ? 0 : p === x ? 4 : 2]);
  }
  hop(t, c - r, co0 - 4, c + r - 1, co0 - 1, (_x, y) => TUNG[y === co0 - 4 ? 4 : y === co0 - 1 ? 0 : 2]); // prettier-ignore
  // lòng chòi tối, hắt đèn
  const san = co0 - 5;
  hop(t, c - r + 3, san - 27, c + r - 4, san, (x, y) =>
    tron(0x241a1e, DEN[1], max(0, 0.62 - hypot((x + 0.5 - cx) * 0.7, y - san + 14) / 24)),
  );
  if (chuong) {
    // chuông đồng treo xà
    hop(t, c - 1, san - 27, c, san - 25, TUNG[0]);
    t.khoi([[cx, san - 22, 3, cx, san - 17, 5]], (x) => DONG[x < c - 2 ? 4 : x < c + 2 ? 3 : 2], { day: 3 }); // prettier-ignore
    hop(t, c - 7, san - 14, c + 6, san - 13, (x, y) => DONG[y === san - 14 ? 4 : x < c ? 2 : 1]);
    hop(t, c - 1, san - 12, c, san - 11, DONG[1]);
  } else {
    // trống trận: mặt da, vành son đinh đồng, bệ gỗ
    for (let y = san - 26; y < san - 10; y++)
      for (let x = c - 9; x < c + 9; x++) {
        const e = hypot(x + 0.5 - cx, y + 0.5 - san + 18);
        if (e >= 8.6) continue;
        const dinh = floor((Math.atan2(y - san + 18, x + 0.5 - cx) / PI) * 8 + 16) % 2;
        t.px(x, y, e > 6.2 ? (e > 7 && dinh ? DONG[4] : CO_DO[x < c ? 2 : 1]) : BAT[x + y < c + san - 20 ? 4 : 3]); // prettier-ignore
      }
    hop(t, c - 1, san - 19, c, san - 18, BAT[1]);
  }
  // vách ván thấp có lỗ, cột góc
  hop(t, c - r, san - 10, c + r - 1, san, (x, y) => {
    if (y === san - 10) return TUNG[4];
    if (y === san) return TUNG[0];
    return (x - c + 90) % 5 === 0 ? TUNG[0] : TUNG[(x - c + 90) % 5 === 1 ? 3 : 2];
  });
  // khiên đỏ treo giữa vách
  t.khoi([[cx, san - 4, 5, cx, san - 4, 5]], (x, y, s) => (hypot(x + 0.5 - cx, y - san + 4) < 1.7 ? DONG[4] : CO_DO[s > 0.4 ? 2 : s > -0.2 ? 1 : 0]), { day: 3 }); // prettier-ignore
  for (const h of [-1, 1]) {
    const x = h < 0 ? c - r + 1 : c + r - 4;
    hop(t, x, san - 28, x + 2, san, (p) => TUNG[p === x ? 4 : p === x + 1 ? 2 : 1]);
  }
  // mái
  mai(t, { cx, nua: r + 7, noc: 8, yNoc: san - 47, yMai: san - 24, mu: 1.7, venh: 6 }, van(NGOI_AI, 5, 5)); // prettier-ignore
  // lòng chảo lửa hiệu trên nóc
  const n = san - 47;
  hop(t, c - 7, n - 4, c + 6, n, (x, y) => (y === n - 4 ? DONG[4] : x < c - 2 ? DONG[2] : DONG[1]));
  hop(t, c - 4, n + 1, c + 3, n + 2, DONG[0]);
  t.khoi(
    [[cx, n - 6, 5.4, cx + 0.6, n - 14, 1.2], [cx - 4, n - 5, 2.4, cx - 4.6, n - 10, 0.6], [cx + 4, n - 5, 2.4, cx + 5, n - 9, 0.6]], // prettier-ignore
    (_x, _y, _s, f) => (f > 2.6 ? 0xfff0a8 : f > 1.2 ? 0xffb23c : 0xec6a24),
    { day: 2 },
  );
  for (const h of [-1, 1]) co(t, h < 0 ? c - r + 1 : c + r - 2, san - 41, 16, CO_DO, h);
  return vien(t, MUC);
}
