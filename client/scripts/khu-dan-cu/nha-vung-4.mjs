// Công trình chính của hai nơi (QUYET_DINH_M3 mục 114 điểm 4): Kiếm đường của trại kiếm tu Kiếm Trạch, cổng trời ở đầu bậc thềm Thiên Môn Hạ.
// Cùng quy ước với `nha-vung.mjs`: nửa cỡ, trả `Tranh`, chân hình là GIỮA CẠNH ĐÁY. Kiếm đường chặn `rong` x 3 ô; cổng chặn mỗi chân 1 ô hai bên lòng `rong` ô (như `congVung`).
import { bam, tron } from "../canh-quan/net.mjs";
import { DA, DONG, MUC, to } from "../ky-canh/do-tran.mjs";
import { hop, vien } from "../ky-canh/net-chung.mjs";
import { bangNhu, chon, cuaVao, den, DEN, mai, O, van } from "./nha-vung.mjs";
import { daXay, THEP } from "./nha-vung-2.mjs";

const { abs, floor, hypot, max, min, round, sin, cos, PI } = Math;
/** Gỗ sẫm, ngói lam lạnh: cùng màu với lư xá `nhaKiem`. */
const G = [0x1e2430, 0x343c4c, 0x505a6c, 0x74808e, 0xa8b2b8];
const NGOI = [0x1c2c40, 0x2e4660, 0x456682, 0x6c90a6, 0xa4c2cc];
const LAM = [0x2c5c94, 0x7cc0e8, 0xf0fcff];

/** Kiếm lớn cắm mũi xuống, chuôi lên trời; chân ở (x, y), cao `h`, nửa bề lưỡi `r`. */
function cuKiem(t, x, y, h, r) {
  const ho = y - h + 20; // tay chắn
  hop(t, x - r, ho, x + r, y, (p, q) => {
    const d = p - x;
    if (d === 0) return q > ho + 6 && q < y - 14 ? THEP[0] : THEP[2]; // rãnh máu
    return d < 0 ? (d === -r ? THEP[3] : THEP[4]) : d === r ? THEP[1] : THEP[2];
  });
  hop(t, x - r - 5, ho - 4, x + r + 5, ho - 1, (p, q) => DONG[q === ho - 4 ? 4 : q === ho - 1 ? 0 : p < x ? 3 : 2]); // prettier-ignore
  hop(t, x - 1, ho - 15, x + 1, ho - 5, (p, q) => ((q + p) % 3 ? 0x2c4a70 : 0x8cb4d0));
  t.khoi([[x + 0.5, ho - 17, 2.8]], (_x, _y, s) => chon(DONG, 1 + s * 3.4), { day: 2 });
}

/** Kiếm đường: hiên năm gian, gian giữa mở thấy KIẾM TỔ phát sáng, mái hai tầng ngói lam, hai cự kiếm cắm bệ đá trấn hai đầu hiên. */
export function kiemDuong({ rong = 7, hat = 1 } = {}) {
  const w = rong * O;
  const t = to(w + 32, 150);
  const cx = t.w / 2;
  const c = round(cx);
  const day = t.h - 2;
  const nua = w / 2 - 1;
  const nen = day - 9;
  // nền đá hai cấp, bậc giữa
  const da = daXay(DA, hat + 2);
  hop(t, cx - nua, nen, cx + nua - 1, day, (x, y) => (y === nen ? DA[4] : y === day ? DA[0] : da(x, y))); // prettier-ignore
  for (let i = 0; i < 4; i++)
    hop(t, c - 14 - i, nen + 1 + i * 2, c + 13 + i, nen + 2 + i * 2, (_x, y) => DA[y === nen + 1 + i * 2 ? 4 : 1]); // prettier-ignore
  const san = nen - 1;
  const y0 = san - 33;
  const [a, b] = [round(cx - nua + 3), round(cx + nua - 4)];
  // vách trắng khung gỗ, bóng dưới mái
  hop(t, a, y0, b, san, (x, y) => (y < y0 + 11 ? tron(G[1], MUC, 0.5) : y > san - 5 ? G[1] : 0xc8d2d0)); // prettier-ignore
  // gian giữa: lòng tối, hào quang lam, kiếm tổ
  const g = 15;
  hop(t, c - g, y0 + 8, c + g - 1, san, (x, y) => {
    const d = hypot((x + 0.5 - cx) * 1.15, y - san + 13);
    return tron(0x141c2c, LAM[1], max(0, 0.8 - d / 19));
  });
  hop(t, c - 1, san - 17, c + 1, san - 3, (x) => (x < c ? 0xffffff : x === c ? LAM[2] : THEP[2]));
  hop(t, c - 4, san - 19, c + 4, san - 18, (_x, y) => DONG[y === san - 19 ? 4 : 2]);
  hop(t, c, san - 23, c, san - 20, 0x8cb4d0);
  hop(t, c - 6, san - 2, c + 6, san, (_x, y) => DA[y === san - 2 ? 4 : 1]);
  // bốn gian bên: cửa sổ chấn song sáng đèn, dải vải kiếm
  const cot = [a, a + (c - g - a) / 2, c - g - 1, c + g, c + g + (b - c - g) / 2, b - 2].map(round);
  for (const i of [0, 1, 3, 4]) {
    const [p, q] = [cot[i] + 5, cot[i + 1] - 3];
    hop(t, p - 1, san - 21, q + 1, san - 7, G[0]);
    hop(t, p, san - 20, q, san - 8, (x, y) => ((x - p) % 4 === 3 || y === san - 14 ? G[1] : DEN[y > san - 13 ? 3 : 2])); // prettier-ignore
  }
  for (const x of cot) {
    hop(t, x - 1, y0, x + 2, san, (p) => G[p === x - 1 ? 4 : p === x ? 3 : p === x + 1 ? 2 : 0]);
    hop(t, x - 2, san - 2, x + 3, san, (_x, y) => DA[y === san - 2 ? 4 : 1]);
  }
  hop(t, a, y0 + 9, b, y0 + 11, (_x, y) => (y === y0 + 9 ? DONG[3] : y === y0 + 11 ? G[0] : G[2]));
  // mái dưới
  const xep = van(NGOI, 4, 5);
  const boNoc = (r, y) => {
    hop(t, cx - r, y - 3, cx + r - 1, y, (_x, q) => G[q === y - 3 ? 4 : q === y ? 0 : 3]);
  };
  mai(t, { cx, nua: nua + 11, noc: nua * 0.76, yNoc: y0 - 14, yMai: y0 + 8, mu: 1.6, venh: 8 }, xep); // prettier-ignore
  boNoc(nua * 0.76, y0 - 13);
  // cổ lầu, mái trên
  const q = nua * 0.58;
  hop(
    t,
    cx - q,
    y0 - 26,
    cx + q - 1,
    y0 - 17,
    (x, y) =>
    y < y0 - 22 ? tron(G[1], MUC, 0.5) : (x + 300) % 9 < 2 ? G[3] : (x + 300) % 9 === 5 ? G[1] : LAM[y > y0 - 19 ? 2 : 1], // prettier-ignore
  );
  // kiếm lớn dựng sau nóc, chuôi lên trời
  cuKiem(t, c, y0 - 50, 40, 4);
  mai(t, { cx, nua: q + 14, noc: q * 0.62, yNoc: y0 - 53, yMai: y0 - 22, mu: 1.8, venh: 9 }, xep);
  boNoc(q * 0.62, y0 - 52);
  for (const h of [-1, 1]) {
    const x = cx + h * q * 0.62;
    t.net([[x, y0 - 54], [x + h * 4, y0 - 57], [x + h * 5, y0 - 62]], G[4]); // prettier-ignore
    t.net([[x, y0 - 53], [x + h * 5, y0 - 56]], G[3]); // prettier-ignore
  }
  // hai cự kiếm trấn hiên
  for (const h of [-1, 1]) {
    const x = c + h * round(nua - 7) - (h > 0 ? 1 : 0);
    hop(t, x - 7, day - 9, x + 7, day, (p, y) => (y === day - 9 ? DA[4] : y === day ? DA[0] : DA[p < x - 3 ? 3 : p > x + 3 ? 1 : 2])); // prettier-ignore
    cuKiem(t, x, day - 10, 66, 3);
  }
  for (const h of [-1, 1]) den(t, c + h * (g + 6) - (h > 0 ? 1 : 0), y0 + 10, LAM);
  return vien(t, MUC);
}

const NGOC = [0x7c90b4, 0xa8bcd8, 0xd0def0, 0xeef4fc, 0xffffff];
const LUU_LY = [0x24407c, 0x3a62ac, 0x5c8cd0, 0x90bcec, 0xd0ecff];
const MAY = [0x9cb4d8, 0xc4d8f0, 0xe8f2fc, 0xffffff];

/** Cổng trời: bốn cột ngọc chạm mây, hai tầng mái lưu ly diềm vàng, vầng dương sau nóc, mây vắt ngang thân cổng. Lòng `rong` ô, mỗi chân 1 ô. */
export function congTroi({ rong = 5, hat = 1 } = {}) {
  const lo = rong * O;
  const t = to(lo + 2 * O + 44, 164);
  const cx = t.w / 2;
  const c = round(cx);
  const day = t.h - 2;
  const nua = lo / 2 + O;
  const xa = day - 66; // đáy xà ngang
  // vầng dương sau nóc: đĩa sáng, khe hở, vành vàng ngoài
  const yD = xa - 60;
  for (let y = 0; y < yD + 20; y++)
    for (let x = 0; x < t.w; x++) {
      const d = hypot(x + 0.5 - cx, y + 0.5 - yD);
      if (d < 25) t.px(x, y, d > 23.4 ? DONG[3] : tron(0xfffbe4, 0xffd070, (d / 24) ** 1.6));
      else if (d < 28.5) t.px(x, y, 0xb07a34);
      else if (d < 32) t.px(x, y, DONG[y < yD - 12 ? 4 : 3]);
    }
  // cột: mỗi chân hai cột sát nhau trên bệ
  for (const h of [-1, 1]) {
    const m = cx + h * (lo / 2 + O / 2);
    hop(
      t,
      m - 8,
      day - 9,
      m + 7,
      day,
      (x, y) =>
      y === day - 9 ? NGOC[4] : y === day - 6 ? DONG[3] : y === day ? NGOC[0] : NGOC[x < m - 3 ? 3 : x < m + 3 ? 2 : 1], // prettier-ignore
    );
    for (const k of [-4, 4])
      hop(t, m + k - 3, xa - 2, m + k + 2, day - 10, (x, y) => {
        const u = x - m - k + 3; // 0..5
        // vân mây xoắn quanh cột
        const s = (y + u * 2 + (k > 0 ? 9 : 0)) % 18;
        if (y < xa + 5 || y > day - 14) return DONG[u < 2 ? 4 : u < 4 ? 3 : 1];
        return s < 2 ? LUU_LY[u < 3 ? 3 : 2] : s === 2 ? NGOC[1] : NGOC[[3, 4, 4, 3, 2, 1][u]];
      });
  }
  // xà ngang hai tầng, ô khảm
  hop(t, cx - nua - 2, xa - 13, cx + nua + 1, xa, (x, y) => {
    if (y === xa - 13 || y === xa - 6) return DONG[4];
    if (y === xa || y === xa - 5) return DONG[1];
    if (y > xa - 5) return NGOC[(x + 300) % 10 < 5 ? 3 : 2];
    return (x + 300) % 12 === 0 ? DONG[2] : LUU_LY[(x + 300) % 12 < 6 ? 1 : 2];
  });
  // mái dưới
  const L = van(LUU_LY, 4, 5);
  const lop = (dx, v, con, mep, x, y) => (con >= 0 && con < 3 ? DONG[con < 1 ? 1 : con < 2 ? 3 : 4] : L(dx, v, con, mep, x, y)); // prettier-ignore
  mai(
    t,
    { cx, nua: nua + 13, noc: nua * 0.66, yNoc: xa - 34, yMai: xa - 12, mu: 1.7, venh: 9 },
    lop,
  );
  const go = (r, y) => hop(t, cx - r, y - 3, cx + r - 1, y, (_x, q) => DONG[q === y - 3 ? 4 : q === y ? 1 : 3]); // prettier-ignore
  go(nua * 0.66, xa - 33);
  // cổ lầu ngọc, mái trên
  const q = nua * 0.5;
  hop(t, cx - q, xa - 48, cx + q - 1, xa - 37, (x, y) => (y < xa - 44 ? LUU_LY[0] : (x + 300) % 8 < 2 ? NGOC[4] : DEN[y > xa - 40 ? 3 : 2])); // prettier-ignore
  mai(t, { cx, nua: q + 14, noc: q * 0.6, yNoc: xa - 72, yMai: xa - 44, mu: 1.9, venh: 10 }, lop);
  go(q * 0.6, xa - 71);
  for (const h of [-1, 1])
    for (const [r, y] of [[nua * 0.66, xa - 36], [q * 0.6, xa - 74]]) // prettier-ignore
      t.net([[cx + h * r, y + 1], [cx + h * (r + 4), y - 3], [cx + h * (r + 3), y - 8]], DONG[4]); // prettier-ignore
  // ngọc trời giữa nóc
  t.khoi([[cx, xa - 79, 4.4]], (_x, _y, s) => LUU_LY[max(1, 2 + floor(s * 3))], { day: 3 });
  // biển ngọc khắc sao tám cánh (không chữ)
  hop(t, c - 13, xa - 20, c + 12, xa - 5, (x, y) => (x === c - 13 || x === c + 12 || y === xa - 20 || y === xa - 5 ? DONG[4] : LUU_LY[0])); // prettier-ignore
  for (let i = 0; i < 8; i++) {
    const r = i % 2 ? 4 : 6.4;
    const g = (i / 8) * 2 * PI;
    t.net([[cx, xa - 12.5], [cx + cos(g) * r * 1.3, xa - 12.5 + sin(g) * r]], i % 2 ? DONG[3] : 0xfff4c0); // prettier-ignore
  }
  // mây vắt: hai đầu mái dưới và quanh chân cột (chừa lòng cổng)
  const may = (x, y, z, h) =>
    t.khoi(
      [[x, y, 5 * z], [x + h * 7 * z, y + 1, 4 * z], [x - h * 6 * z, y + 1.5, 3.4 * z], [x + h * 13 * z, y + 2.4, 2.4 * z]], // prettier-ignore
      (p, r, s) => MAY[max(0, round(1.4 + s * 2 + (bam(p >> 1, r >> 1, hat) - 0.5) * 0.4))],
      { day: 3 },
    );
  for (const h of [-1, 1]) {
    may(cx + h * (nua - 4), xa - 22, 1.15, h * -1);
    may(cx + h * (nua * 0.55), xa - 46, 0.8, h);
  }
  return vien(t, 0x1c2848);
}

/** Kiếm lư: lò đúc kiếm hở mặt trước. Trái là lò đá vòm đỏ lửa có ống khói, phải là xà treo hàng kiếm mới rèn trên máng tôi nước, giữa là đe với thanh kiếm còn đỏ. */
export function kiemLu({ rong = 5, hat = 1 } = {}) {
  const w = rong * O;
  const t = to(w + 22, 104);
  const cx = t.w / 2;
  const day = t.h - 2;
  const nua = w / 2 - 1;
  const san = day - 5;
  const y0 = san - 31;
  const da = daXay(DA, hat + 5);
  const [a, b] = [round(cx - nua + 2), round(cx + nua - 3)];
  hop(t, cx - nua, san, cx + nua - 1, day, (x, y) => (y === san ? DA[4] : y === day ? DA[0] : da(x, y))); // prettier-ignore
  const lx = round(cx - nua * 0.5); // tâm lò
  // lòng nhà tối, lửa hắt
  hop(
    t,
    a,
    y0,
    b,
    san - 1,
    (x, y) =>
    tron(0x1c1a22, 0xc85a24, max(0, 0.62 - hypot(x - lx, (y - san + 8) * 1.2) / (nua * 1.5)) * (y < y0 + 8 ? 0.4 : 1)), // prettier-ignore
  );
  // ống khói đá xuyên mái (vẽ trước mái)
  const yMai = y0 + 5;
  hop(t, lx - 6, yMai - 42, lx + 5, yMai, (x, y) => (y < yMai - 39 ? DA[y === yMai - 42 ? 4 : 1] : x > lx + 1 ? tron(da(x, y), MUC, 0.3) : da(x, y))); // prettier-ignore
  hop(t, lx - 4, yMai - 43, lx + 3, yMai - 43, 0xf07a2c);
  // lò đá, miệng vòm
  hop(t, lx - 14, y0 + 6, lx + 13, san - 1, (x, y) => (x > lx + 9 ? tron(da(x, y), MUC, 0.3) : da(x, y))); // prettier-ignore
  for (let y = san - 19; y < san; y++)
    for (let x = lx - 10; x < lx + 10; x++) {
      const e =
        y >= san - 10 ? abs(x + 0.5 - lx) / 10 : hypot((x + 0.5 - lx) / 10, (san - 10 - y) / 9);
      if (e < 1) t.px(x, y, e > 0.8 ? DA[x < lx ? 4 : 1] : 0x3a1410);
    }
  t.khoi(
    [[lx, san - 4, 6, lx + 0.5, san - 13, 1.4], [lx - 5, san - 3, 3, lx - 5, san - 9, 0.8], [lx + 5, san - 3, 3, lx + 5.4, san - 8, 0.8]], // prettier-ignore
    (_x, _y, _s, f) => (f > 3 ? 0xfff4c0 : f > 1.5 ? 0xffc048 : 0xf0702c),
    { day: 2 },
  );
  // xà treo kiếm, máng tôi
  const [p, q] = [lx + 20, b - 3];
  hop(t, p - 2, y0 + 9, q + 1, y0 + 10, (_x, y) => G[y === y0 + 9 ? 4 : 1]);
  const so = max(3, floor((q - p) / 6));
  for (let i = 0; i < so; i++) {
    const x = round(p + 1 + (i * (q - p - 2)) / (so - 1));
    const h = 15 - (i % 2) * 3;
    hop(t, x, y0 + 11, x, y0 + 12, 0x8c5048);
    hop(t, x - 1, y0 + 13, x + 1, y0 + 13, DONG[3]);
    hop(t, x - 1, y0 + 14, x, y0 + 13 + h, (u) => THEP[u < x ? 4 : 2]);
    t.px(x, y0 + 14 + h, THEP[3]);
  }
  hop(t, p, san - 5, q, san - 1, (_x, y) => (y === san - 5 ? 0x8cd0e8 : y === san - 4 ? 0x3c7c9c : G[y === san - 1 ? 0 : 2])); // prettier-ignore
  // cột, xà, mái
  for (const x of [a, round(cx + 4), b - 2]) hop(t, x - 1, y0, x + 2, san - 1, (u) => G[u === x - 1 ? 4 : u === x ? 3 : u === x + 1 ? 2 : 0]); // prettier-ignore
  // đe và thanh kiếm còn đỏ, đặt trước cột
  const dx = lx + 18;
  hop(t, dx - 3, day - 4, dx + 2, day, (_x, y) => G[y === day - 4 ? 3 : 1]);
  hop(t, dx - 6, day - 8, dx + 5, day - 5, (x, y) => THEP[y === day - 8 ? 3 : x < dx ? 1 : 0]);
  hop(t, dx - 9, day - 10, dx + 6, day - 9, (x, y) => (x < dx - 4 ? 0x8c5048 : y === day - 10 ? 0xffe08c : 0xf06a2c)); // prettier-ignore
  const noc = nua * 0.66;
  const xep = van(NGOI, 4, 5);
  mai(
    t,
    { cx, nua: nua + 8, noc, yNoc: yMai - 27, yMai, mu: 1.6, venh: 6 },
    (dx2, v, con, mep, x, y) =>
      // ống khói nhô trước sườn mái
      abs(x - lx + 0.5) < 6 && y < yMai - 15 ? null : xep(dx2, v, con, mep, x, y),
  );
  hop(t, cx - noc - 1, yMai - 30, cx + noc, yMai - 27, (x, y) => (abs(x - lx + 0.5) < 6 ? null : G[y === yMai - 30 ? 4 : y === yMai - 27 ? 0 : 3])); // prettier-ignore
  for (const h of [-1, 1]) t.net([[cx + h * (noc + 1), yMai - 29], [cx + h * (noc + 4), yMai - 32], [cx + h * (noc + 5), yMai - 36]], G[4]); // prettier-ignore
  return vien(t, MUC);
}

/** Đình bia: bốn cột, mái chóp ngói lam, giữa là bia đá TRƠN (không chữ) dựng trên lưng rùa đá. */
export function dinhBia({ rong = 3, hat = 1 } = {}) {
  const w = rong * O;
  const t = to(w + 24, 98);
  const cx = t.w / 2;
  const c = round(cx);
  const day = t.h - 2;
  const nua = w / 2 - 1;
  const san = day - 6;
  const y0 = san - 34;
  const da = daXay(DA, hat + 8);
  hop(t, cx - nua, san, cx + nua - 1, day, (x, y) => (y === san ? DA[4] : y === day ? DA[0] : da(x, y))); // prettier-ignore
  hop(t, c - 9, san + 2, c + 8, day, (_x, y) => DA[(y - san) % 2 ? 1 : 4]);
  // lòng đình: vách lan can phía sau, bóng mái
  const [a, b] = [round(cx - nua + 3), round(cx + nua - 4)];
  hop(t, a, y0, b, san - 1, (x, y) => (y > san - 10 ? G[(x + 90) % 5 < 2 ? 1 : 0] : tron(0x2a3446, 0x4c6078, (y - y0) / 40))); // prettier-ignore
  hop(t, a, san - 11, b, san - 10, (_x, y) => G[y === san - 11 ? 3 : 1]);
  // bia: trán vòm, mặt trơn, vết nứt và rêu
  for (let y = san - 24; y < san - 5; y++)
    for (let x = c - 8; x < c + 8; x++) {
      const e =
        y > san - 17 ? abs(x + 0.5 - c) / 8 : hypot((x + 0.5 - c) / 8, (san - 17 - y) / 7.5);
      if (e >= 1) continue;
      const u = x - c;
      t.px(
        x,
        y,
        u < -5 ? 0xe4e8e4 : u > 5 ? 0x7c8890 : bam(x, y >> 1, hat) > 0.9 ? 0xa4aeb0 : 0xbcc6c6,
      );
    }
  t.net(
    [
      [c + 2, san - 22],
      [c + 4, san - 18],
      [c + 2, san - 14],
    ],
    0x6c7880,
  );
  for (let i = 0; i < 9; i++) t.px(c - 7 + bam(i, hat) * 6, san - 7 - bam(i, 3) * 6, i % 2 ? 0x6c9468 : 0x4c7450); // prettier-ignore
  // rùa đá đội bia
  t.khoi([[c - 5, san - 4, 4, c + 5, san - 4, 4]], (_x, _y, s) => DA[max(0, min(4, floor(s * 5)))], { day: 4 }); // prettier-ignore
  t.khoi([[c - 11, san - 5, 2.6]], (x, y) => (x === c - 12 && y === san - 6 ? MUC : DA[y < san - 5 ? 4 : 2]), { day: 2 }); // prettier-ignore
  // cột trước
  for (const x of [a, b - 2])
    hop(t, x, y0, x + 3, san - 1, (u, y) => (y > san - 4 ? DA[y === san - 3 ? 4 : 1] : G[[4, 3, 2, 0][u - x]])); // prettier-ignore
  hop(t, a - 1, y0 + 6, b + 2, y0 + 9, (x, y) => (y === y0 + 6 ? DONG[3] : y === y0 + 9 ? G[0] : (x + 90) % 6 < 3 ? NGOI[2] : G[2])); // prettier-ignore
  mai(t, { cx, nua: nua + 9, noc: 3, yNoc: y0 - 27, yMai: y0 + 7, mu: 1.8, venh: 7 }, van(NGOI, 4, 5)); // prettier-ignore
  hop(t, c - 4, y0 - 29, c + 3, y0 - 27, (_x, y) => DONG[y === y0 - 29 ? 4 : 1]);
  // mũi kiếm nhỏ làm chóp
  hop(t, c - 1, y0 - 44, c, y0 - 30, (x) => THEP[x < c ? 4 : 1]);
  t.px(c - 1, y0 - 45, THEP[4]);
  hop(t, c - 4, y0 - 33, c + 3, y0 - 32, (_x, y) => DONG[y === y0 - 33 ? 4 : 2]);
  return vien(t, MUC);
}

const BANG = [0x4a78a8, 0x78a8d0, 0xa6d0ea, 0xd2ecf8, 0xffffff];
const LAM_TUYET = [0x3c5488, 0x5878b0, 0x86a6d4, 0xb8d0ec, 0xecf6ff];
const VIEN_BANG = 0x1c2848;
/** Mái ngói lam phủ tuyết ở nóc, diềm vàng. */
const maiTuyet = (hat, muc = 0.26) => {
  const L = van(LAM_TUYET, 4, 6);
  return (dx, v, con, mep, x, y) => {
    if (con >= 0 && con < 3) return con < 1 ? DONG[1] : con < 2 ? DONG[3] : 0xffffff;
    if (con >= 0 && v < muc + sin(x * 0.37 + hat) * 0.08) return dx > 0 ? 0xe0ecf8 : 0xffffff;
    return L(dx, v, con, mep, x, y);
  };
};
/** Gạch băng xếp so le. */
const gachBang = (hat) => (x, y) => {
  const h = floor((y + 300) / 7);
  const o = x + 300 + (h % 2) * 6;
  const [p, q] = [o % 13, (y + 300) % 7];
  if (p === 0 || q === 6) return BANG[1];
  if (q === 0 || p === 1) return BANG[4];
  return chon(BANG, 2.3 + (bam(floor(o / 13), h, hat) - 0.5) * 1.4);
};
/** Cột ngọc đai vàng, rộng 5 điểm, tâm `x`. */
const cotNgoc = (t, x, y0, y1) =>
  hop(
    t,
    x - 2,
    y0,
    x + 2,
    y1,
    (p, y) =>
    y === y0 + 9 || y === y1 - 4 ? DONG[p < x ? 4 : 2] : [0xffffff, 0xf2f6fa, 0xdce6f0, 0xb4c6dc, 0x90a6c4][p - x + 2], // prettier-ignore
  );
/** Bờ nóc vàng, hai đầu cong lên. */
function bNoc(t, cx, r, y) {
  hop(t, cx - r, y - 3, cx + r - 1, y, (_x, q) => DONG[q === y - 3 ? 4 : q === y ? 1 : 3]);
  for (const h of [-1, 1]) t.net([[cx + h * r, y - 2], [cx + h * (r + 4), y - 5], [cx + h * (r + 4), y - 9]], DONG[4]); // prettier-ignore
}

/** Vân các: lầu băng hai tầng ở được cả hai (tầng trên lùi vào, có lan can vàng), mái tuyết lam, mây ôm chân lầu. */
export function vanCac({ rong = 7, hat = 1 } = {}) {
  const w = rong * O;
  const t = to(w + 34, 146);
  const cx = t.w / 2;
  const c = round(cx);
  const day = t.h - 2;
  const nua = w / 2 - 1;
  const gach = gachBang(hat);
  const nen = day - 8;
  hop(t, cx - nua, nen, cx + nua - 1, day, (x, y) => (y === nen ? BANG[4] : y === nen + 3 ? DONG[3] : BANG[y === day ? 0 : (x + 90) % 14 === 0 ? 1 : 2])); // prettier-ignore
  for (let i = 0; i < 4; i++)
    hop(t, c - 14 - i, nen + i * 2 + 1, c + 13 + i, nen + i * 2 + 2, (_x, y) => BANG[y === nen + i * 2 + 1 ? 4 : 1]); // prettier-ignore
  const san = nen - 1;
  const y0 = san - 30;
  const [a, b] = [round(cx - nua + 3), round(cx + nua - 4)];
  hop(t, a, y0, b, san, (x, y) => (y < y0 + 8 ? tron(gach(x, y), 0x2c4474, 0.55) : gach(x, y)));
  // cửa sổ nguyệt môn sáng đèn hai bên
  for (const h of [-1, 1])
    for (const k of [0.4, 0.79]) {
      const m = round(cx + h * (nua - 6) * k);
      for (let y = san - 21; y < san - 4; y++)
        for (let x = floor(m - 9); x <= m + 9; x++) {
          const d = hypot(x + 0.5 - m, y + 0.5 - san + 13);
          if (d < 6.2) t.px(x, y, d > 4.8 ? DONG[x < m ? 4 : 2] : abs(x + 0.5 - m) < 0.8 || abs(y + 0.5 - san + 13) < 0.8 ? DONG[2] : DEN[y > san - 12 ? 3 : 2]); // prettier-ignore
        }
    }
  for (const k of [-1, -0.58, -0.22, 0.22, 0.58, 1]) cotNgoc(t, round(cx + k * (nua - 6)), y0, san);
  cuaVao(t, cx, san, [0x5a4018, 0x8c6424, 0xc49438, 0xe8c464, 0xfff0b0], { rong: 9, cao: 21 });
  const M = maiTuyet(hat, 0.16);
  mai(t, { cx, nua: nua + 12, noc: nua * 0.78, yNoc: y0 - 14, yMai: y0 + 6, mu: 1.6, venh: 8 }, M);
  bangNhu(t, cx, nua * 0.9, y0 + 7, hat);
  // tầng trên: vách băng, cửa sổ, lan can
  const q = nua * 0.62;
  const s2 = y0 - 12;
  hop(t, cx - q, s2 - 24, cx + q - 1, s2, (x, y) => (y < s2 - 17 ? tron(gach(x, y), 0x2c4474, 0.55) : gach(x, y))); // prettier-ignore
  for (const k of [-0.62, 0, 0.62]) {
    const m = round(cx + k * q);
    hop(t, m - 6, s2 - 17, m + 5, s2 - 4, (x, y) => (x === m - 6 || x === m + 5 || y === s2 - 17 ? DONG[3] : (x - m + 60) % 4 === 0 || y === s2 - 11 ? DONG[1] : DEN[y > s2 - 10 ? 3 : 2])); // prettier-ignore
  }
  for (const k of [-1, -0.31, 0.31, 1]) cotNgoc(t, round(cx + k * (q - 3)), s2 - 24, s2);
  hop(t, cx - q - 5, s2 - 6, cx + q + 4, s2, (x, y) => (y === s2 - 6 ? DONG[4] : y === s2 ? DONG[1] : (x + 90) % 6 < 2 ? DONG[3] : (x + 90) % 6 === 4 ? BANG[4] : BANG[2])); // prettier-ignore
  const y2 = s2 - 21;
  mai(t, { cx, nua: q + 15, noc: q * 0.6, yNoc: y2 - 32, yMai: y2, mu: 1.9, venh: 10 }, maiTuyet(hat + 2)); // prettier-ignore
  bNoc(t, cx, q * 0.6, y2 - 31);
  bangNhu(t, cx, q, y2 + 1, hat + 3);
  // chóp băng giữa nóc
  t.da([[cx - 5, y2 - 34], [cx - 5, y2 - 41], [cx, y2 - 51], [cx + 5, y2 - 41], [cx + 5, y2 - 34]], (x) => BANG[x + 0.5 < cx - 1 ? 4 : x + 0.5 < cx + 2 ? 2 : 1]); // prettier-ignore
  // mây ôm hai góc nền
  for (const h of [-1, 1])
    t.khoi(
      [[cx + h * (nua - 5), day - 4, 4.4], [cx + h * (nua - 13), day - 2.6, 3], [cx + h * (nua + 1), day - 2.6, 3]], // prettier-ignore
      (_x, _y, s) => MAY[max(0, min(3, round(1.4 + s * 2)))],
      { day: 3 },
    );
  return vien(t, VIEN_BANG);
}

/** Nhà đò bến mây: hiên gỗ trước nhà, chuông gọi đò treo giữa hiên, cọc neo cuộn dây. */
export function nhaDo({ rong = 4, hat = 1 } = {}) {
  const w = rong * O;
  const t = to(w + 22, 92);
  const cx = t.w / 2;
  const c = round(cx);
  const day = t.h - 2;
  const nua = w / 2 - 1;
  const GO = [0x3c3444, 0x5c5060, 0x84747c, 0xac9c9c, 0xd8ccc8];
  // sàn hiên ván
  const san = day - 7;
  hop(t, cx - nua, san, cx + nua - 1, day, (x, y) => (y === san ? 0xffffff : y === san + 1 ? GO[4] : (x + 90) % 9 === 0 ? GO[0] : GO[y > day - 2 ? 1 : 3])); // prettier-ignore
  const y0 = san - 28;
  const [a, b] = [round(cx - nua + 3), round(cx + nua - 4)];
  hop(t, a, y0, b, san - 1, (x, y) => {
    const m = (y - y0) % 6 === 5 ? GO[0] : (y - y0) % 6 === 0 ? GO[3] : GO[2];
    return y < y0 + 9 ? tron(m, 0x1c2848, 0.5) : m;
  });
  // cửa lệch trái, cửa sổ tròn lệch phải
  cuaVao(t, cx - nua * 0.46, san - 1, GO, { rong: 6, cao: 18 });
  const m = cx + nua * 0.52;
  for (let y = san - 20; y < san - 4; y++)
    for (let x = floor(m - 8); x <= m + 8; x++) {
      const d = hypot(x + 0.5 - m, y + 0.5 - san + 12);
      if (d < 6.8) t.px(x, y, d > 5.2 ? GO[x < m ? 4 : 1] : DEN[y > san - 12 ? 3 : 2]);
    }
  // cột hiên
  for (const x of [a, b - 2]) hop(t, x - 1, y0, x + 2, san - 1, (u) => GO[[4, 3, 2, 0][u - x + 1]]);
  const yMai = y0 + 5;
  const noc = nua * 0.7;
  mai(t, { cx, nua: nua + 8, noc, yNoc: yMai - 27, yMai, mu: 1.5, venh: 6 }, maiTuyet(hat, 0.42));
  hop(t, cx - noc - 1, yMai - 30, cx + noc, yMai - 27, (_x, y) => (y === yMai - 30 ? 0xffffff : LAM_TUYET[y === yMai - 27 ? 1 : 4])); // prettier-ignore
  bangNhu(t, cx, nua * 0.9, yMai + 1, hat);
  // chuông đồng treo dưới diềm hiên
  hop(t, c + 1, yMai + 1, c + 1, yMai + 4, GO[0]);
  t.khoi([[c + 1.5, yMai + 7, 2.6, c + 1.5, yMai + 10, 3.6]], (x) => DONG[x < c ? 4 : x < c + 3 ? 3 : 1], { day: 2 }); // prettier-ignore
  hop(t, c - 3, yMai + 13, c + 5, yMai + 14, (_x, y) => DONG[y === yMai + 13 ? 4 : 1]);
  hop(t, c + 1, yMai + 15, c + 1, yMai + 17, 0xc83828);
  // hai cọc neo, dây cuộn vắt dưới mép hiên
  const X = [round(cx - nua + 5), round(cx + nua - 6)];
  t.net([[X[0], day - 9], [cx - nua * 0.5, day - 4], [cx, day - 3], [cx + nua * 0.5, day - 4], [X[1], day - 9]], 0xf0dca4); // prettier-ignore
  t.net([[X[0], day - 8], [cx - nua * 0.5, day - 3], [cx, day - 2], [cx + nua * 0.5, day - 3], [X[1], day - 8]], 0x9c7c48); // prettier-ignore
  for (const x of X) {
    hop(t, x - 2, day - 14, x + 2, day, (u, y) =>
      y === day - 14 ? 0xffffff : GO[u < x ? 3 : u === x ? 2 : 0],
    );
    for (const y of [day - 10, day - 8]) hop(t, x - 3, y, x + 3, y, 0xf0dca4);
    hop(t, x - 3, day - 9, x + 3, day - 9, 0x9c7c48);
  }
  return vien(t, VIEN_BANG);
}

/** Đình băng bát giác, bốn mặt hở: cột ngọc, mái chóp hai lớp phủ tuyết, giữa đình khối băng tinh lơ lửng trên đài sen. */
export function dinhBang({ rong = 3, hat = 1 } = {}) {
  const w = rong * O;
  const t = to(w + 26, 104);
  const cx = t.w / 2;
  const c = round(cx);
  const day = t.h - 2;
  const nua = w / 2 - 1;
  const san = day - 8;
  // nền bát giác: mặt trên sáng, ba mặt đứng
  hop(t, cx - nua, san - 1, cx + nua - 1, day, (x, y) => {
    const e = abs(x + 0.5 - cx);
    if (y > day - 3 && e > nua - (y - day + 3) * 2) return null;
    if (y < san + 1) return BANG[4];
    if (y === san + 3) return DONG[3];
    return BANG[e > nua * 0.62 ? (x < cx ? 2 : 0) : e > nua * 0.6 ? 0 : 1 + (y < san + 3 ? 1 : 0)];
  });
  const y0 = san - 33;
  const [a, b] = [round(cx - nua + 5), round(cx + nua - 6)];
  // mặt sau: trời lạnh nhìn xuyên đình, lan can sau
  hop(t, a, y0, b, san - 2, (x, y) => tron(0x6c98c8, 0xdcf0fc, (y - y0) / 34));
  for (const k of [-0.36, 0.36]) hop(t, cx + k * nua - 1, y0, cx + k * nua, san - 2, (x) => BANG[x < cx + k * nua - 0.5 ? 3 : 1]); // prettier-ignore
  hop(t, a, san - 9, b, san - 2, (x, y) => (y === san - 9 ? DONG[3] : y === san - 2 ? BANG[1] : (x + 90) % 5 < 2 ? BANG[4] : 0x8cb4d8)); // prettier-ignore
  // đài sen và băng tinh
  t.khoi([[c - 5, san - 4, 3, c + 5, san - 4, 3]], (x, y) => (((x + 90) % 4 === 0) ? BANG[1] : BANG[y < san - 5 ? 4 : 3]), { day: 2 }); // prettier-ignore
  hop(t, c - 8, san - 2, c + 7, san - 2, DONG[3]);
  for (let y = -11; y <= 11; y++) for (let x = -11; x <= 11; x++) if (hypot(x, y) < 11 && t.dac(c + x, san - 18 + y)) t.phu(c + x, san - 18 + y, 0xffffff, 0.7 * (1 - hypot(x, y) / 11)); // prettier-ignore
  t.da([[cx - 5, san - 17], [cx, san - 28], [cx + 5, san - 17], [cx, san - 9]], (x, y) => (x + 0.5 < cx ? (y < san - 17 ? BANG[4] : BANG[2]) : y < san - 17 ? LUU_LY[3] : LUU_LY[2])); // prettier-ignore
  for (const x of [a, b]) cotNgoc(t, x, y0, san - 2);
  hop(t, a - 3, y0 + 5, b + 3, y0 + 8, (x, y) => (y === y0 + 5 ? DONG[4] : y === y0 + 8 ? DONG[1] : LUU_LY[(x + 90) % 6 < 3 ? 1 : 3])); // prettier-ignore
  mai(t, { cx, nua: nua + 9, noc: nua * 0.5, yNoc: y0 - 12, yMai: y0 + 5, mu: 1.5, venh: 7 }, maiTuyet(hat, 0.2)); // prettier-ignore
  hop(t, cx - nua * 0.42, y0 - 17, cx + nua * 0.42 - 1, y0 - 12, (x, y) => (y === y0 - 12 ? DONG[2] : (x + 90) % 5 === 0 ? DONG[3] : BANG[3])); // prettier-ignore
  mai(t, { cx, nua: nua * 0.72, noc: 2, yNoc: y0 - 36, yMai: y0 - 14, mu: 1.9, venh: 6 }, maiTuyet(hat + 1, 0.4)); // prettier-ignore
  hop(t, c - 3, y0 - 38, c + 2, y0 - 36, (_x, y) => DONG[y === y0 - 38 ? 4 : 2]);
  t.khoi([[cx, y0 - 41, 2.8]], (_x, _y, s) => chon(DONG, 1 + s * 3.4), { day: 2 });
  bangNhu(t, cx, nua * 0.9, y0 + 9, hat);
  return vien(t, VIEN_BANG);
}
