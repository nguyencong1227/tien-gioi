// Công trình chính của hai nơi (QUYET_DINH_M3 mục 114 điểm 4): Kiếm đường của trại kiếm tu Kiếm Trạch, cổng trời ở đầu bậc thềm Thiên Môn Hạ.
// Cùng quy ước với `nha-vung.mjs`: nửa cỡ, trả `Tranh`, chân hình là GIỮA CẠNH ĐÁY. Kiếm đường chặn `rong` x 3 ô; cổng chặn mỗi chân 1 ô hai bên lòng `rong` ô (như `congVung`).
import { bam, tron } from "../canh-quan/net.mjs";
import { DA, DONG, MUC, to } from "../ky-canh/do-tran.mjs";
import { hop, vien } from "../ky-canh/net-chung.mjs";
import { chon, den, DEN, mai, O, van } from "./nha-vung.mjs";
import { daXay, THEP } from "./nha-vung-2.mjs";

const { floor, hypot, max, round, sin, cos, PI } = Math;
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
  const t = to(w + 32, 126);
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
  mai(t, { cx, nua: q + 14, noc: q * 0.62, yNoc: y0 - 53, yMai: y0 - 22, mu: 1.8, venh: 9 }, xep);
  boNoc(q * 0.62, y0 - 52);
  for (const h of [-1, 1]) {
    const x = cx + h * q * 0.62;
    t.net([[x, y0 - 54], [x + h * 4, y0 - 57], [x + h * 5, y0 - 62]], G[4]); // prettier-ignore
    t.net([[x, y0 - 53], [x + h * 5, y0 - 56]], G[3]); // prettier-ignore
  }
  // đĩa Thái cực kiếm trên nóc: vành đồng, hai kiếm bắt chéo
  t.khoi([[cx, y0 - 59, 5.4]], (x, y) => (hypot(x + 0.5 - cx, y + 0.5 - y0 + 59) > 3.9 ? DONG[x < c ? 4 : 2] : NGOI[1]), { day: 3 }); // prettier-ignore
  for (const h of [-1, 1])
    t.net(
      [
        [cx - h * 3, y0 - 62],
        [cx + h * 3, y0 - 56],
      ],
      THEP[h > 0 ? 4 : 3],
    );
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
