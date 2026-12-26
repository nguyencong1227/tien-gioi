// Tường và cổng của bộ mảnh trấn (QUYET_DINH_M3 mục 114), cùng bảng màu và cùng nửa cỡ với `nha.mjs`.
// Tường dày MỘT ô: đoạn ngang (đông - tây) thấy mặt trước, đoạn dọc (bắc - nam) thấy lưng tường nhìn từ trên. Mọi đoạn ghép liền nhau theo bội số ô.
import { Tranh, bam, tron } from "../canh-quan/net.mjs";
import { hop, vien } from "../ky-canh/net-chung.mjs";
import { mai, O } from "./nha.mjs";

const MUC = 0x1d1820;
/** Bề dày lưng tường nhìn từ trên (chiều sâu một ô nén 0,8 như mái nhà). */
const LUNG = 12;

/** Mặt trước của tường: chân đá, thân vữa, sát mái là dải hoa văn. */
function mat(t, K, x0, x1, y0, y1) {
  hop(t, x0, y0, x1, y1, (x, y) => {
    const d = y1 - y;
    if (d < 6) {
      const h = Math.floor(d / 3);
      return K.DA[
        (x + h * 4) % 8 === 0 || d % 3 === 2
          ? 1
          : bam(Math.floor((x + h * 4) / 8), h, 5) > 0.5
            ? 3
            : 2
      ];
    }
    const v = y - y0;
    if (v < 2) return tron(K.VACH[0], MUC, 0.45);
    if (v < 4) return K.VACH[0];
    if (v === 5) return K.DIEM[x % 8 < 4 ? 1 : 0];
    return K.VACH[bam(x >> 2, y >> 1, 11) > 0.9 ? 1 : 2];
  });
}
/** Sống tường ngang: ngói chạy xuống trước, bờ nóc sáng ở sau. */
function song(t, K, x0, x1, y0) {
  const { NGOI, BO, VANG } = K;
  hop(t, x0, y0, x1, y0 + LUNG + 1, (x, y) => {
    const v = y - y0;
    const p = x % 4;
    if (v < 3) return BO[v === 0 ? 3 : v === 1 ? 2 : 0];
    if (v === LUNG + 1) return p === 1 ? VANG[2] : NGOI[0];
    return NGOI[p === 1 ? (v > 7 ? 4 : 3) : p === 0 ? 0 : v > 7 ? 2 : 1];
  });
}

/** Tường ngang dài `n` ô. Hai đầu cắt phẳng để nối với đoạn kế, trụ góc hoặc cổng. */
export function tuongNgang(K, n = 1) {
  const cao = K.tuong;
  const h = 2 + LUNG + cao + 2;
  const t = new Tranh(n * O, h);
  mat(t, K, 0, n * O - 1, 2 + LUNG, h - 2);
  song(t, K, 0, n * O - 1, 1);
  // viền trên và dưới; hai bên không viền để ghép liền
  hop(t, 0, 0, n * O - 1, 0, MUC);
  hop(t, 0, h - 1, n * O - 1, h - 1, MUC);
  return { hinh: t, neo: [(n * O) / 2, h - 1], chan: [n, 1] };
}
/** Tường dọc dài `n` ô, nhìn từ trên: bờ nóc ở giữa, ngói đổ hai bên. Đầu nam có mặt tường. */
export function tuongDoc(K, n = 1, { dauNam = false } = {}) {
  const { NGOI, BO, VANG } = K;
  const cao = K.tuong;
  const h = n * O + (dauNam ? cao : 0);
  const t = new Tranh(O, h);
  hop(t, 0, 0, O - 1, n * O - 1, (x, y) => {
    const d = Math.abs(x - 7.5);
    if (x === 0 || x === O - 1) return MUC;
    if (d < 2) return BO[x < 7 ? 3 : x < 8 ? 2 : x < 9 ? 1 : 0];
    if (d > 6) return y % 4 === 1 ? VANG[2] : NGOI[0];
    const p = y % 4;
    return NGOI[Math.max(0, (p === 1 ? 4 : p === 0 ? 0 : 2) - (x > 8 ? 1 : 0))];
  });
  if (dauNam) {
    mat(t, K, 1, O - 2, n * O, h - 2);
    hop(t, 0, n * O, 0, h - 1, MUC);
    hop(t, O - 1, n * O, O - 1, h - 1, MUC);
    hop(t, 0, h - 1, O - 1, h - 1, MUC);
  }
  return { hinh: t, neo: [O / 2, h - 1], chan: [1, n] };
}

/** Trụ góc `co` ô vuông, cao hơn tường, có mái riêng; `lau` = vọng lâu có cửa sổ sáng đèn. */
export function truGoc(K, { co = 2, lau = false } = {}) {
  const rong = co * O;
  const cao = K.tuong + (lau ? 26 : 9);
  const sauMai = Math.round(co * O * 0.8);
  const w = rong + 20;
  const h = 13 + sauMai + cao + 3;
  const t = new Tranh(w, h);
  const [a, b] = [10, 10 + rong - 1];
  const y0 = h - 2 - cao;
  mat(t, K, a, b, y0, h - 2);
  // cạnh trụ ghép đá
  for (const [x, s] of [[a, 1], [b - 2, 0]]) hop(t, x, y0 + 4, x + 2, h - 2, (_x, y) => K.DA[(y >> 2) % 2 ? 2 + s : 1 + s]); // prettier-ignore
  if (lau) {
    const [c, d] = [a + 5, b - 5];
    hop(t, c - 1, y0 + 7, d + 1, y0 + 18, (_x, y) => K.COT[y === y0 + 7 ? 4 : 1]);
    hop(t, c, y0 + 8, d, y0 + 17, (x, y) =>
      (x - c) % 5 === 4 || (y - y0) % 5 === 2 ? K.CUA[1] : K.GIAY[y < y0 + 12 ? 2 : 1],
    );
    hop(t, a, y0 + 20, b, y0 + 22, (x, y) => (y === y0 + 20 ? K.COT[4] : K.COT[x % 4 ? 0 : 2]));
  }
  mai(t, K, {
    cx: w / 2,
    nua: rong / 2 + 5,
    noc: rong * 0.26,
    chau: false,
    yNoc: y0 + 2 - sauMai,
    yMai: y0 + 2,
    hat: 7,
  });
  return { hinh: vien(t, MUC), neo: [w / 2, h - 1], chan: [co, co] };
}

const denTreo = (t, K, x, y) => {
  hop(t, x, y, x, y + 2, K.COT[1]);
  t.khoi([[x + 0.5, y + 6.5, 3.6]], (px, _y, s, f) => (f > 1.7 ? K.GIAY[2] : f > 1 ? K.GIAY[1] : [0x962430, 0xcb3b3a, 0xf0705a][px < x ? 2 : s > 0.4 ? 1 : 0]), { day: 3 }); // prettier-ignore
  hop(t, x - 1, y + 3, x + 2, y + 3, K.VANG[2]);
  hop(t, x - 1, y + 10, x + 2, y + 10, K.VANG[1]);
  hop(t, x, y + 11, x + 1, y + 13, 0xb8323a);
};

/**
 * Cổng quay nam, lòng rộng `long` ô (người đi lọt dưới xà), mỗi bên một chân dày `chanBen` ô.
 * `phuong` = bài phường ba mái; `thanh` = cổng vòm xây trên tường thành, có lầu. `chan` chỉ gồm hai chân cổng: [bề ngang một chân, sâu], `long` là số ô trống ở giữa.
 */
export function cong(K, { long = 3 } = {}) {
  const phuong = K.cong === "phuong";
  const ben = 2;
  const rong = (long + ben * 2) * O;
  const w = rong + 26;
  const cx = w / 2;
  const [a, b] = [13, 13 + rong - 1];
  if (phuong) {
    const h = 100;
    const t = new Tranh(w, h);
    const day = h - 2;
    // chân đế rộng hơn cột 2 điểm, nằm trọn trong hai ô chân cổng
    const cot = [a, a + ben * O - 8, b - ben * O + 3, b - 5];
    // vách lửng giữa hai cột mỗi bên: chỗ này không đi được nên không để trống
    for (const [x0, x1] of [
      [cot[0], cot[1]],
      [cot[2], cot[3]],
    ]) {
      // prettier-ignore
      mat(t, K, x0 + 5, x1, day - 24, day);
      hop(
        t,
        x0 + 5,
        day - 26,
        x1,
        day - 24,
        (_x, y) => K.BO[y === day - 26 ? 3 : y === day - 25 ? 2 : 0],
      );
    }
    cot.forEach((x, i) => {
      const cao = i === 1 || i === 2 ? 66 : 48;
      hop(t, x, day - cao, x + 5, day - 6, (px) => K.COT[[3, 4, 3, 2, 1, 0][px - x]]);
      hop(
        t,
        x - 2,
        day - 7,
        x + 7,
        day,
        (px, y) => K.DA[y === day - 7 ? 4 : px < x + 2 ? 3 : px < x + 5 ? 2 : 1],
      );
      hop(
        t,
        x,
        day - 11,
        x + 5,
        day - 9,
        (px, y) => K.VANG[y === day - 11 ? 3 : px < x + 3 ? 2 : 1],
      );
    });
    // xà dưới, bảng giữa có hình mây nước, xà trên
    const xa = (x0, x1, y) => hop(t, x0, y, x1, y + 5, (x, v) => (v === y ? K.COT[4] : v === y + 5 ? K.COT[0] : (x - Math.round(cx) + 402) % 8 < 4 && v > y + 1 && v < y + 4 ? K.DIEM[v < y + 3 ? 2 : 1] : K.COT[v < y + 2 ? 3 : 2])); // prettier-ignore
    xa(cot[0], cot[3] + 5, day - 44);
    xa(cot[1], cot[2] + 5, day - 62);
    hop(t, Math.round(cx) - 21, day - 57, Math.round(cx) + 20, day - 44, (x, y) => {
      if (y === day - 57 || y === day - 44 || Math.abs(x + 0.5 - cx) > 20)
        return K.VANG[y === day - 57 ? 4 : 2];
      const s = Math.sin((x - cx) * 0.55) * 1.8;
      return Math.abs(y - (day - 53) - s) < 0.8 || Math.abs(y - (day - 48) + s) < 0.8
        ? K.VANG[3]
        : K.NGOI[y < day - 51 ? 1 : 0];
    });
    const R = (x, nua, y, s) =>
      mai(t, K, { cx: x, nua, noc: nua * 0.55, yNoc: y - s, yMai: y, chau: nua > 20, hat: 5 });
    R(a + 13, 18, day - 44, 11);
    R(b - 12, 18, day - 44, 11);
    R(cx, (cot[2] - cot[1]) / 2 + 12, day - 62, 19);
    denTreo(t, K, cot[1] + 13, day - 38);
    denTreo(t, K, cot[2] - 9, day - 38);
    return { hinh: vien(t, MUC), neo: [cx, h - 1], chan: [ben, 1], long };
  }
  const thanCao = K.tuong + 16;
  const h = 13 + 30 + 20 + thanCao + 8;
  const t = new Tranh(w, h);
  const day = h - 2;
  const y0 = day - thanCao;
  mat(t, K, a, b, y0, day);
  // lỗ vòm: thấy bóng tối ở trên, đất ở dưới để trống cho người đi qua
  const nua = (long * O) / 2;
  const yVom = day - 22;
  for (let y = y0; y <= day; y++)
    for (let x = a; x <= b; x++) {
      const dx = Math.abs(x + 0.5 - cx);
      const r = y >= yVom ? dx / nua : Math.hypot(dx / nua, (yVom - y) / 17);
      if (r <= 1) t.px(x, y, 0, 0);
      else if (r < 1 + 4 / nua)
        t.px(
          x,
          y,
          K.DA[Math.floor((y >= yVom ? y : Math.atan2(yVom - y, x - cx) * 18) / 4) % 2 ? 4 : 2],
        );
    }
  for (const x of [a, b - 3]) hop(t, x, y0 + 4, x + 3, day, (_x, y) => K.DA[(y >> 2) % 2 ? 3 : 2]);
  // đầu thú đồng hai bên vòm
  for (const h2 of [-1, 1]) t.khoi([[cx + h2 * (nua + 15), day - 24, 4.4]], (_x, _y, s, f) => K.VANG[f < 1 ? 1 : Math.min(4, 1 + Math.floor(s * 3.8))], { day: 3 }); // prettier-ignore
  // lỗ châu mai
  for (let x = a; x <= b; x++) {
    const p = (((x - Math.round(cx)) % 8) + 8) % 8;
    if (p < 5)
      hop(t, x, y0 - 5, x, y0 - 1, (_x, y) => (y === y0 - 5 ? K.DA[4] : K.VACH[p === 4 ? 1 : 3]));
  }
  // lầu trên cổng
  const nuaLau = rong / 2 - 14;
  const [c, d] = [Math.round(cx - nuaLau), Math.round(cx + nuaLau) - 1];
  hop(t, c, y0 - 20, d, y0 - 1, (x, y) => {
    const p = (((x - Math.round(cx)) % 14) + 14) % 14;
    if (p < 3) return K.COT[4 - p];
    if (y < y0 - 17) return K.DIEM[y === y0 - 18 ? 2 : 0];
    if (y > y0 - 6) return y === y0 - 5 ? K.COT[4] : K.COT[x % 3 ? 0 : 2];
    return p === 3 || p === 13 || p === 8 || y === y0 - 11 ? K.CUA[1] : K.GIAY[y < y0 - 11 ? 2 : 1];
  });
  mai(t, K, {
    cx,
    nua: nuaLau + 12,
    noc: nuaLau * 0.66,
    yNoc: y0 - 18 - 27,
    yMai: y0 - 18,
    hat: 9,
  });
  return { hinh: vien(t, MUC), neo: [cx, h - 1], chan: [ben, 1], long };
}
