// Nhà chính 6-7 ô của năm trạm yêu tộc (QUYET_DINH_M3 mục 114 điểm 4): cáo, rắn, gấu, hổ, vượn; dáng khác hẳn nhà thường của tộc (`nha-vung-3.mjs`).
// Cùng quy ước với `nha-vung.mjs`: nửa cỡ, trả `Tranh`, chân hình là GIỮA CẠNH ĐÁY, chặn `rong` x 3 ô dưới.
import { bam, tron } from "../canh-quan/net.mjs";
import { DA, DO, DONG, MUC, to } from "../ky-canh/do-tran.mjs";
import { hop, vien } from "../ky-canh/net-chung.mjs";
import { bangNhu, chon, den, DEN, mai, O, VACH, van } from "./nha-vung.mjs";
import { cuaTron, them } from "./nha-vung-3.mjs";

const { abs, asin, cos, floor, hypot, max, min, PI, round, sin } = Math;
const GO = [0x2e211e, 0x50392e, 0x755642, 0x9c775a, 0xc9a37e];
const VANG_HO = [0x7c3414, 0xb8581c, 0xe08a2c, 0xf6b450, 0xffdc94];
const DEN_HO = 0x2a1c1c;

/** Điện Cửu Vĩ (Mị Ảnh): chín cái đuôi lửa chóp trắng xoè quạt sau nóc, sảnh cột son mở rộng, thềm ngọc trắng, mặt nạ cáo giữa diềm mái. */
export function dienCao({ rong = 7, hat = 1 } = {}) {
  const R = [0x6a2a1a, 0xa34a22, 0xd8752e, 0xf2a04c, 0xffd08a];
  const V = [0x9c8878, 0xcbb8a2, 0xece0cc, 0xfcf6e8];
  const w = rong * O;
  const t = to(w + 32, 146);
  const cx = t.w / 2;
  const day = t.h - 2;
  const nua = w / 2 - 1;
  const nen = day - 11;
  const san = nen - 1;
  const y0 = san - 27;
  const yMai = y0 + 5;
  // chín đuôi, vẽ từ ngoài vào giữa
  const goc = [cx, yMai - 12];
  for (const i of [-4, 4, -3, 3, -2, 2, -1, 1, 0]) {
    const a = i * 0.33;
    const dai = 80 - abs(i) * 4;
    const ong = [];
    let [x, y] = goc;
    for (let k = 1; k <= 8; k++) {
      const g = a * (0.75 + k * 0.05) + sin(k * 0.8 + 0.4) * 0.2 * (i < 0 ? -1 : 1);
      const [p, q] = [x + (sin(g) * dai) / 8, y - (cos(g) * dai) / 8];
      const r = (j) => [3, 4, 5.4, 6.8, 7.8, 8, 6.8, 4.4, 0.8][j];
      ong.push([x, y, r(k - 1), p, q, r(k)]);
      [x, y] = [p, q];
    }
    const [mx, my] = [x, y];
    t.khoi(ong, (px, py, s, f) => {
      const d = hypot(px - mx, py - my) + (bam(px, py, 3) - 0.5) * 5;
      if (f < 0.9) return R[0];
      return d < 22 ? V[max(1, min(3, floor(s * 4.4)))] : chon(R, s * 3.7 + 0.2);
    }, { day: 5, dinh: 1.2 }); // prettier-ignore
  }
  // nền ngọc trắng
  hop(t, cx - nua, nen, cx + nua - 1, day, (x, y) => (y === nen ? 0xffffff : y === nen + 1 ? V[2] : y > day - 2 ? V[0] : (x + 90) % 12 === 0 ? V[0] : (x + 90) % 12 < 3 ? V[1] : V[2])); // prettier-ignore
  // sảnh: lòng tối ấm, bình phong, cột son
  const [a, b] = [round(cx - nua + 4), round(cx + nua - 5)];
  hop(t, a, y0, b, san, (x, y) => (y < y0 + 9 ? 0x4a1c20 : (x + 90) % 6 === 0 ? R[0] : (y - y0) % 7 === 0 ? R[0] : y > san - 8 ? 0xf6c878 : DEN[1])); // prettier-ignore
  hop(t, a, san - 5, b, san, (_x, y) => (y === san - 5 ? R[3] : R[1]));
  for (const k of [-1, -0.62, -0.27, 0.27, 0.62, 1]) {
    const x = round(cx + k * (nua - 6));
    hop(t, x - 2, y0, x + 1, san, (p, y) => (y > san - 3 ? V[p < x ? 3 : 1] : DO[p === x - 2 ? 3 : p < x + 1 ? 2 : 0])); // prettier-ignore
    hop(t, x - 3, y0 + 9, x + 2, y0 + 10, (_x, y) => DONG[y === y0 + 9 ? 4 : 2]);
  }
  cuaTron(t, cx, san - 11, 10, DONG, san);
  them(t, round(cx), nen, 11, 6, V);
  // mái cong vút, diềm lông trắng, hai tai trên bờ nóc
  const yNoc = yMai - 27;
  for (const h of [-1, 1]) {
    const x = cx + h * nua * 0.5;
    t.da([[x - h * 9, yNoc + 6], [x + h * 5, yNoc - 17], [x + h * 10, yNoc + 6]], (p) => ((p - x) * h > 4 ? R[1] : R[3])); // prettier-ignore
    t.da([[x - h * 4, yNoc + 6], [x + h * 4, yNoc - 9], [x + h * 6, yNoc + 6]], 0xe89a90); // prettier-ignore
  }
  mai(t, { cx, nua: nua + 13, noc: nua * 0.6, yNoc, yMai, mu: 1.9, venh: 9 }, (dx, v, con, mep, x, y) => (con < 0 ? null : con < 3.2 + sin(x * 0.8) * 1.2 ? V[con < 0.6 ? 1 : 3] : van(R, 7, 5)(dx, v, con, mep, x, y))); // prettier-ignore
  hop(t, cx - nua * 0.6 - 2, yNoc - 3, cx + nua * 0.6 + 1, yNoc, (_x, y) => V[y - yNoc + 3 > 2 ? 0 : 3 - (y - yNoc + 3)]); // prettier-ignore
  // mặt nạ cáo
  const ym = yMai - 9;
  t.da([[cx - 13, ym - 13], [cx - 4, ym - 6], [cx + 4, ym - 6], [cx + 13, ym - 13], [cx + 11, ym + 2], [cx, ym + 13], [cx - 11, ym + 2]], (x) => V[x < cx - 6 ? 2 : x > cx + 5 ? 1 : 3]); // prettier-ignore
  for (const h of [-1, 1]) {
    t.da([[cx + h * 11.5, ym - 10], [cx + h * 6, ym - 5], [cx + h * 10, ym - 3]], DO[2]); // prettier-ignore
    t.net([[cx + h * 3 - 0.5, ym + 2], [cx + h * 8 - 0.5, ym - 1]], DO[1]); // prettier-ignore
    t.net([[cx + h * 3 - 0.5, ym + 3], [cx + h * 7 - 0.5, ym + 1]], MUC); // prettier-ignore
    t.net([[cx + h * 8 - 0.5, ym + 5], [cx + h * 5 - 0.5, ym + 6]], DO[2]); // prettier-ignore
  }
  t.khoi([[cx, ym - 3, 1.8]], () => DO[2], { day: 1 });
  hop(t, cx - 1, ym + 9, cx, ym + 11, MUC);
  for (const h of [-1, 1]) for (const k of [0.45, 0.84]) den(t, round(cx + h * nua * k - 1), yMai + 1, [0x9c3458, 0xf08cb0, 0xfff0e0]); // prettier-ignore
  bangNhu(t, cx, 0, day, hat);
  return vien(t, MUC);
}

/** Xà tháp (Vạn Xà): tháp đá phủ rêu bốn bậc, cầu thang giữa kẹp hai rắn đá bò xuống ngẩng đầu, đền nhỏ trên đỉnh có viên ngọc lục. */
export function thapRan({ rong = 6, hat = 1 } = {}) {
  const S = [0x34403c, 0x55645a, 0x7a8a78, 0xa3b096, 0xccd4b8];
  const L = [0x18302a, 0x28533e, 0x3f7c50, 0x6aa862, 0xb0d888];
  const w = rong * O;
  const t = to(w + 18, 138);
  const cx = t.w / 2;
  const c = round(cx);
  const day = t.h - 2;
  const nua = w / 2 - 1;
  const BAC = [[day, nua, 21], [day - 21, nua - 11, 18], [day - 39, nua - 22, 15]]; // prettier-ignore
  for (const [y1, n, cao] of BAC) {
    const yT = y1 - cao;
    hop(t, cx - n, yT, cx + n - 1, y1, (x, y) => {
      const j = y - yT;
      if (j < 3) return S[j === 0 ? 4 : j === 1 ? 3 : 0];
      if (j > cao - 2) return S[0];
      const hang = floor((j - 3) / 6);
      const o = floor(x + 200 + hang * 7) % 14;
      if ((j - 3) % 6 === 5 || o === 0) return S[0];
      return chon(S, 2.5 - (x - cx) / nua * 0.7 + ((j - 3) % 6 === 0 ? 0.8 : 0) + (bam(floor((x + 200 + hang * 7) / 14), hang + y1, hat) - 0.5) * 1.3); // prettier-ignore
    });
    // dải vằn rắn ở mép bậc, rêu rủ
    hop(t, cx - n - 2, yT - 2, cx + n + 1, yT + 1, (x, y) => (y === yT - 2 ? S[4] : y === yT + 1 ? S[0] : (x + y + 200) % 8 < 3 ? L[3] : S[2])); // prettier-ignore
    for (let i = 0; i < n / 3; i++) {
      const x = round(cx - n + bam(i, y1, hat) * 2 * n);
      const dai = 2 + bam(i, y1, 9) * 8;
      for (let k = 0; k < dai; k++)
        for (let p = 0; p < 4; p++) if (abs(p - 1.5) < 2.2 - k / dai && abs(x + p + 0.5 - cx) < n) t.px(x + p, yT + k, L[k < 2 ? 4 : k < dai / 2 ? 3 : 2]); // prettier-ignore
    }
  }
  // hốc đèn hai bên ở hai bậc dưới
  for (const h of [-1, 1])
    for (const [y, k] of [
      [day - 5, 0.72],
      [day - 25, 0.62],
    ]) {
      // prettier-ignore
      const x = round(cx + h * nua * k);
      hop(t, x - 4, y - 9, x + 3, y, (p, q) => (abs(p + 0.5 - x) > 3 || q === y - 9 ? S[0] : DEN[q > y - 3 ? 3 : q > y - 6 ? 2 : 1])); // prettier-ignore
    }
  // đền đỉnh: miệng rắn há làm cửa
  const yD = day - 54;
  hop(t, c - 19, yD - 23, c + 18, yD, (x, y) => (abs(x + 0.5 - c) > 15 ? S[x < c ? 4 : 1] : y < yD - 17 ? S[1] : S[2])); // prettier-ignore
  t.da([[c - 10, yD + 1], [c - 11, yD - 12], [c - 6, yD - 18], [c + 6, yD - 18], [c + 11, yD - 12], [c + 10, yD + 1]], (_x, y) => (y > yD - 5 ? DEN[2] : y > yD - 11 ? DEN[1] : 0x3c1820)); // prettier-ignore
  t.khoi([[c - 17, yD - 25, 5, c - 8, yD - 31, 7], [c - 8, yD - 31, 7, c + 8, yD - 31, 7], [c + 8, yD - 31, 7, c + 17, yD - 25, 5]], (x, y, s) => ((x + y * 2 + 300) % 5 === 0 ? L[1] : chon(L, s * 4.2)), { day: 6 }); // prettier-ignore
  for (const h of [-1, 1]) {
    t.da([[c + h * 9, yD - 20], [c + h * 5, yD - 20], [c + h * 6.5, yD - 8]], 0xfffaea); // prettier-ignore
    t.khoi([[c + h * 11, yD - 31, 3.6]], (x, _y, _s, f) => (f < 0.9 ? L[0] : abs(x + 0.5 - c - h * 11) < 0.9 ? MUC : 0xffd24a), { day: 1 }); // prettier-ignore
    t.px(c + h * 2.5 - 0.5, yD - 26, L[0]);
  }
  // ngọc lục trên đỉnh, hai đuôi rắn ôm
  for (const h of [-1, 1]) t.khoi([[c + h * 9, yD - 36, 2.6, c + h * 10, yD - 44, 2.2], [c + h * 10, yD - 44, 2.2, c + h * 5, yD - 50, 1]], (_x, _y, s) => chon(L, s * 4), { day: 2 }); // prettier-ignore
  t.khoi([[c, yD - 44, 6]], (_x, _y, s) => [0x1c7c5c, 0x3cc88c, 0xa0f8c8, 0xffffff][max(0, min(3, floor(s * 4.2)))], { day: 6 }); // prettier-ignore
  // cầu thang và hai thân rắn làm lan can
  hop(
    t,
    c - 11,
    yD,
    c + 10,
    day,
    (_x, y) => S[(y - yD) % 4 === 0 ? 4 : (y - yD) % 4 === 3 ? 0 : 3],
  );
  for (const h of [-1, 1]) {
    const ong = [];
    for (let k = 0; k < 9; k++) {
      const f = (j) => [
        c + h * (13 + j * 0.5 + sin(j * 1.5) * 1.6),
        yD + 2 + j * 5.2,
        2.2 + j * 0.24,
      ];
      ong.push([...f(k), ...f(k + 1)]);
    }
    const x = c + h * 18.5;
    t.khoi(ong, (p, y, s) => ((p + y * 2 + 300) % 6 === 0 ? 0xd8c078 : chon(L, s * 4.2)), { day: 4 }); // prettier-ignore
    t.khoi([[x, day - 7, 6, x + h * 2, day - 4, 4.6]], (p, y, s) => (y > day - 3 ? 0xf4e6b0 : chon(L, 0.4 + s * 4)), { day: 5 }); // prettier-ignore
    for (const g of [-1, 1]) t.khoi([[x + g * 3.4, day - 8, 1.7]], (p) => (abs(p + 0.5 - x - g * 3.4) < 0.6 ? MUC : 0xffd24a), { day: 1 }); // prettier-ignore
    hop(t, round(x) - 1, day - 2, round(x), day, 0xd8343c);
  }
  return vien(t, 0x14201c);
}

/** Đại sảnh trong gò (Hùng tộc): gò cỏ khổng lồ ôm mặt gỗ thân cây nguyên khúc, cửa vòm lớn, dấu bàn chân gấu, tổ ong mật và hai cột gấu khắc. */
export function sanhGau({ rong = 7, hat = 1 } = {}) {
  const C = [0x26382e, 0x3c5644, 0x587560, 0x7b957c, 0xa3b79c]; // cỏ xứ lạnh, ngả xám
  const TUYET = [0x93a9bd, 0xc3d4e0, 0xe6eff5, 0xffffff];
  const L = [0x2c2018, 0x4a3524, 0x6a4e34, 0x8c6c48, 0xb4926a];
  const w = rong * O;
  const t = to(w + 16, 114);
  const cx = t.w / 2;
  const c = round(cx);
  const day = t.h - 2;
  const nua = w / 2;
  const cao = 88;
  // gò: vỏ cỏ ngoài, khuôn vòm gỗ, mặt thân cây trong
  const vom = (n, h, x, y) =>
    1 - (abs(x + 0.5 - cx) / n) ** 2.5 - (max(0, day - 14 - y) / h) ** 2.1;
  const g = VACH.dung(L);
  const dinh = {}; // đỉnh gò theo cột, để phủ tuyết dày ở chóp, mỏng dần xuống sườn
  for (let y = day - cao - 18; y <= day; y++)
    for (let x = floor(cx - nua - 2); x <= cx + nua + 2; x++) {
      const nhu = sin(x * 0.5) * 0.012 + bam(x, y >> 1, hat) * 0.02;
      const f0 = vom(nua, cao - 14, x, y) + nhu;
      if (f0 < 0) continue;
      const sauDinh = y - (dinh[x] ??= y);
      const f1 = vom(nua - 14, cao - 32, x, y);
      const f2 = vom(nua - 18, cao - 37, x, y);
      if (f1 + nhu * 3 < 0) {
        const s = 2.4 - (x - cx) / nua * 1.1 + (day - y) / cao * 1.1 - (f1 > -0.2 ? 1.3 : 0); // prettier-ignore
        const co2 = bam(x, y, 7) + bam(x >> 1, y >> 1, 8);
        const day2 =
          15 * (1 - ((x - cx) / nua) ** 2) + 3 * sin(x * 0.42 + hat) + bam(x >> 1, 5, hat) * 4;
        if (sauDinh < day2)
          t.px(x, y, TUYET[sauDinh > day2 - 2 ? 0 : sauDinh > day2 - 4 ? 1 : x > cx + nua * 0.45 || co2 > 1.6 ? 2 : 3]); // prettier-ignore
        else t.px(x, y, co2 > 1.8 ? 0xe6eff5 : chon(C, s + (co2 - 1) * 1.2)); // vài đốm tuyết bám cỏ
      } else if (f2 < 0) t.px(x, y, L[x + y < c + day - 60 ? 4 : 2]);
      else t.px(x, y, f2 < 0.13 ? tron(g(x, y), MUC, 0.6) : g(x, y));
    }
  // xà khúc gỗ tròn ngang mặt
  const yX = day - 38;
  const nx = round((nua - 18) * (1 - (24 / (cao - 37)) ** 2.1) ** 0.4) - 1;
  hop(t, c - nx, yX, c + nx - 1, yX + 5, (x, y) => L[y === yX ? 4 : y > yX + 4 ? 0 : (x + y * 5 + 200) % 17 === 0 ? 1 : 3]); // prettier-ignore
  // dấu bàn chân gấu sáng trên trán
  const yb = yX - 11;
  t.khoi([[c - 3, yb + 3, 4.6, c + 3, yb + 3, 4.6]], (_x, _y, s) => (s > 0.5 ? 0xffe098 : 0xd89c48), { day: 3 }); // prettier-ignore
  for (const [x, y] of [[-9, -2], [-3.4, -6], [3.4, -6], [9, -2]]) t.khoi([[c + x, yb + y, 2.5]], (_x, _y, s) => (s > 0.5 ? 0xffe098 : 0xd89c48), { day: 2 }); // prettier-ignore
  // cửa vòm hai cánh
  const yc = day - 18;
  for (let y = yc - 17; y < day; y++)
    for (let x = c - 17; x < c + 17; x++) {
      const d = y > yc ? abs(x + 0.5 - c) : hypot(x + 0.5 - c, y - yc);
      if (d < 16.5) t.px(x, y, d > 13 ? L[x + y < c + yc ? 4 : 1] : d > 11.6 ? MUC : y > day - 8 ? DEN[3] : y > yc - 2 ? DEN[2] : DEN[1]); // prettier-ignore
    }
  for (const h of [-1, 1]) hop(t, h < 0 ? c - 12 : c + 7, yc - 7, h < 0 ? c - 8 : c + 11, day - 1, (x, y) => ((day - y) % 9 < 2 ? 0x3c4048 : L[x % 3 === 0 ? 1 : 3])); // prettier-ignore
  // hai cột gấu khắc
  for (const h of [-1, 1]) {
    const x = c + h * 25;
    const V = [0x4a2c20, 0x7c4c30, 0xa86c42, 0xd09a64];
    const to4 = (_x, _y, s) => V[max(0, min(3, floor(s * 4)))];
    t.khoi([[x, day - 3, 5, x, day - 13, 5.6]], to4, { day: 5 });
    t.khoi(
      [
        [x - 5, day - 28, 2.6],
        [x + 5, day - 28, 2.6],
      ],
      to4,
      { day: 2 },
    );
    t.khoi([[x, day - 22, 7]], to4, { day: 5 });
    t.khoi([[x, day - 19, 3]], (_x, y) => (y < day - 20 ? MUC : 0xf0d0a0), { day: 2 });
    for (const m of [-1, 1]) {
      hop(t, x + (m < 0 ? -4 : 3), day - 24, x + (m < 0 ? -4 : 3), day - 23, MUC);
      t.khoi([[x + m * 5, day - 13, 1.8, x + m * 1.5, day - 9, 1.8]], to4, { day: 2 });
    }
    t.khoi([[x, day - 7, 3.4]], (_x, y) => (y < day - 8 ? 0xffd060 : 0xd08c30), { day: 2 }); // hũ mật ôm trước bụng
    // tổ ong treo xà, mật nhỏ giọt
    const o = c + h * 35;
    if (vom(nua - 18, cao - 37, o, yX + 8) < 0) continue;
    hop(t, o, yX + 5, o, yX + 8, L[4]);
    t.khoi([[o + 0.5, yX + 11, 3.4, o + 0.5, yX + 16, 5], [o + 0.5, yX + 16, 5, o + 0.5, yX + 21, 2.6]], (_x, y, s) => ((y - yX) % 4 === 0 ? 0x94601c : [0xc08428, 0xf0b840, 0xffe488][max(0, min(2, floor(s * 3)))]), { day: 4 }); // prettier-ignore
    hop(t, o, yX + 16, o + 1, yX + 18, MUC);
    hop(t, o, yX + 24, o, yX + 27, 0xffd060);
  }
  // cây con, ống khói đất trên đỉnh gò
  t.khoi([[c + 20, day - cao - 2, 4.4, c + 20, day - cao + 10, 5.4]], (_x, y, s) => (y < day - cao - 3 ? MUC : chon(DA, s * 4)), { day: 4 }); // prettier-ignore
  hop(t, c - 25, day - cao - 5, c - 24, day - cao + 8, (x) => L[x < c - 24 ? 3 : 1]);
  t.khoi([[c - 24, day - cao - 11, 6.6], [c - 30, day - cao - 7, 4.4], [c - 18, day - cao - 6, 4.8]], (x, y, s) => (bam(x, y, 4) > 0.9 ? 0xf08878 : chon(C, s * 4.2)), { day: 5 }); // prettier-ignore
  return vien(t, 0x1c2018);
}

/** Lầu Trống Trận (Hổ tộc): cả toà nhà là một CÁI TRỐNG khổng lồ sơn son đinh đồng, da hổ căng miệng trống, bốn móng hổ đỡ đáy, trên mặt trống là vọng đình mái vàng. */
export function lauTrong({ rong = 6, hat = 1 } = {}) {
  const S = [0x4a1218, 0x7a1e24, 0xae3030, 0xd8503c, 0xf48c60];
  const w = rong * O;
  const t = to(w + 20, 140);
  const cx = t.w / 2;
  const c = round(cx);
  const day = t.h - 2;
  const nua = w / 2 - 1;
  const [yD, yT] = [day - 9, day - 69];
  const van3 = (x, y) => (x + floor(sin(y * 0.6 + x * 0.05) * 1.6) + 300) % 9 < 3;
  // tang trống: phình giữa, ván dọc đánh khối tròn
  const r = (y) => nua - 3 + 5 * sin(((y - yT) / (yD - yT)) * PI);
  for (let y = yT; y <= yD; y++)
    for (let x = floor(cx - r(y)); x < cx + r(y); x++) {
      const u = (x + 0.5 - cx) / r(y);
      if (abs(u) >= 1) continue;
      const a = asin(u);
      const o = ((((a + 2) * 9) % 1) + 1) % 1;
      const j = y - yT;
      const s = 2.7 - u * 1.2 - u * u * 1.3 - (o < 0.1 ? 1.5 : o > 0.88 ? -0.5 : 0);
      // hai đai da hổ căng ở miệng và đáy
      const da = j < 13 + sin(a * 16) * 2 || yD - y < 9 + sin(a * 16 + 2) * 1.5;
      if (da)
        t.px(x, y, j === 0 ? VANG_HO[4] : van3(round(a * 36), y) ? DEN_HO : chon(VANG_HO, 3.1 - u - u * u * 1.4)); // prettier-ignore
      else t.px(x, y, chon(S, s));
    }
  // đinh đồng hai hàng
  for (let i = -8; i <= 8; i++)
    for (const y of [yT + 18, yD - 14]) {
      const x = cx + sin(i * 0.175) * r(y) * 0.985;
      t.khoi([[x, y, abs(i) > 6 ? 1.4 : 2]], (_x, _y, s) => DONG[s > 0.6 ? 4 : s > 0.3 ? 3 : 1], { day: 2 }); // prettier-ignore
    }
  // bốn móng hổ đỡ đáy trên bệ đá
  hop(t, cx - nua, day - 4, cx + nua - 1, day, (x, y) => (y === day - 4 ? DA[4] : (x + 90) % 13 === 0 ? DA[0] : DA[2])); // prettier-ignore
  for (const k of [-0.83, -0.42, 0.42, 0.83]) {
    const x = cx + k * nua;
    t.khoi([[x, day - 12, 5.6, x, day - 5, 6.6]], (p, y, s) => (y < day - 8 && (y + 200) % 4 < 2 && abs(p + 0.5 - x) > 2 ? DEN_HO : chon(VANG_HO, 0.6 + s * 3.4)), { day: 5 }); // prettier-ignore
    for (const g of [-4, 0, 4]) t.da([[x + g - 1.4, day - 4], [x + g + 1.6, day - 4], [x + g, day + 1]], 0xfffaea); // prettier-ignore
  }
  // cửa vòm viền đồng, cửa sổ tròn mặt hổ phù
  const yc = day - 24;
  for (let y = yc - 14; y <= day - 2; y++)
    for (let x = c - 14; x < c + 14; x++) {
      const d = y > yc ? abs(x + 0.5 - c) : hypot(x + 0.5 - c, y - yc);
      if (d < 13) t.px(x, y, d > 10.6 ? DONG[x + y < c + yc ? 4 : 2] : d > 9.4 ? MUC : y > day - 9 ? DEN[3] : y > yc ? DEN[2] : DEN[1]); // prettier-ignore
    }
  them(t, c, day - 3, 12, 2);
  for (const h of [-1, 1]) {
    const [x, y] = [cx + h * nua * 0.58, day - 39];
    t.khoi(
      [
        [x - 5, y - 5, 2.4],
        [x + 5, y - 5, 2.4],
      ],
      () => DONG[2],
      { day: 2 },
    );
    t.khoi([[x, y, 7]], (_x, _y, s) => DONG[max(1, min(4, floor(s * 5)))], { day: 5 });
    for (const g of [-1, 1]) hop(t, round(x + g * 3) - 1, round(y - 2), round(x + g * 3), round(y - 1), MUC); // prettier-ignore
    hop(t, round(x) - 2, round(y) + 2, round(x) + 1, round(y) + 3, MUC);
    for (let k = 0; k < 24; k++) t.px(x - 0.5 + cos(k * PI / 12) * 4.4, y + 7.5 + sin(k * PI / 12) * 4.4, DONG[k > 11 ? 4 : 3]); // prettier-ignore
  }
  // mặt trống (nhìn chếch), lan can, vọng đình
  const rT = r(yT);
  for (let y = yT - 7; y <= yT + 4; y++)
    for (let x = floor(cx - rT); x < cx + rT; x++) {
      const e = ((x + 0.5 - cx) / rT) ** 2 + ((y + 0.5 - yT) / 7) ** 2;
      if (e < 1) t.px(x, y, e > 0.86 ? DONG[y < yT ? 3 : 4] : van3(x, y * 2) && e > 0.35 ? 0x8c6040 : 0xf0d8a8); // prettier-ignore
    }
  hop(t, c - 21, yT - 27, c + 20, yT - 1, (x, y) => (abs(x + 0.5 - c) < 7 && y > yT - 20 ? DEN[y > yT - 7 ? 3 : 2] : y < yT - 20 ? 0x4a1c20 : (x + 90) % 6 === 0 ? S[0] : S[1])); // prettier-ignore
  for (const k of [-20, -8, 8, 20]) hop(t, c + k - 2, yT - 27, c + k + 1, yT, (x, y) => ((y + abs(x - c - k)) % 7 < 2 ? DEN_HO : VANG_HO[x < c + k - 1 ? 4 : x < c + k + 1 ? 3 : 1])); // prettier-ignore
  const yM = yT - 23;
  mai(t, { cx, nua: 35, noc: 13, yNoc: yM - 21, yMai: yM, mu: 1.9, venh: 7 }, (dx, v, con, mep, x, y) => (con < 0 ? null : con < 2.4 ? DEN_HO : van(VANG_HO, 6, 5)(dx, v, con, mep, x, y))); // prettier-ignore
  hop(t, c - 15, yM - 24, c + 14, yM - 21, (_x, y) => (y === yM - 24 ? DONG[4] : DEN_HO));
  // hai dùi trống bắt chéo trên nóc
  for (const h of [-1, 1]) {
    t.net([[cx - h * 8, yM - 23], [cx + h * 11, yM - 38]], GO[4]); // prettier-ignore
    t.net([[cx - h * 8, yM - 22], [cx + h * 11, yM - 37]], GO[2]); // prettier-ignore
    t.khoi([[cx + h * 11, yM - 38, 3.6]], (_x, _y, s) => S[max(1, min(4, floor(s * 5)))], { day: 3 }); // prettier-ignore
  }
  bangNhu(t, cx, 0, day, hat);
  return vien(t, MUC);
}

/** Quán Hầu Nhi Tửu (vượn): một QUẢ HỒ LÔ khổng lồ hai bầu trên sàn tre, lưng thắt dây đỏ, cầu thang tre vòng, dây leo, lá và đào. */
export function hoLo({ rong = 6, hat = 1 } = {}) {
  const H = [0x6c3c18, 0xa0641c, 0xd0923c, 0xecbc64, 0xffe4a4];
  const T = [0x3c4c20, 0x6c7c30, 0xa0ac48, 0xccd070, 0xf0f0a8];
  const LA = [0x1c3a28, 0x2c5c34, 0x4a8440, 0x78b050, 0xb0d878];
  const w = rong * O;
  const t = to(w + 20, 150);
  const cx = t.w / 2;
  const c = round(cx);
  const day = t.h - 2;
  const nua = w / 2 - 1;
  const san = day - 14;
  // sàn tre: ống dọc, mặt sàn
  hop(t, cx - nua, san, cx + nua - 1, day, (x, y) => {
    const p = floor(x + 200) % 5;
    if (y < san + 4) return T[y === san ? 4 : y === san + 3 ? 0 : (x + 200) % 16 === 0 ? 1 : 3];
    return p === 4 ? T[0] : (y + floor((x + 200) / 5) * 3) % 8 === 0 ? T[1] : T[p === 0 ? 4 : p < 3 ? 2 : 1]; // prettier-ignore
  });
  hop(t, cx - nua, day - 5, cx + nua - 1, day - 4, (x, y) => (x % 5 < 2 ? 0xa88c58 : y === day - 5 ? 0xe0c890 : 0x8c7040)); // prettier-ignore
  // thân hồ lô
  const [y1, r1, y2, r2] = [san - 34, 38, san - 86, 21];
  t.khoi(
    [[cx - 5, y1, r1, cx + 5, y1, r1], [cx, y1 - 26, 17, cx, y2 + 6, 15], [cx, y2, r2]], // prettier-ignore
    (x, y) => {
      if (y >= san) return null;
      // tô khối theo hai quả cầu hoà vào nhau ở eo, để không có gờ dọc giữa thân
      const k = max(0, min(1, (y - y2 - 14) / 26));
      const cau = (yc, r) => {
        const [u, q] = [(x + 0.5 - cx) / r, (y - yc) / r];
        return 0.86 - u * 0.36 - q * 0.26 - (u * u + q * q) * 0.34;
      };
      const s = cau(y2, r2 + 3) * (1 - k) + cau(y1 - 4, r1 + 6) * k;
      const v = bam(floor(x / 3), floor(y / 2), hat);
      return chon(H, s * 4.5 - 0.1 + (v > 0.93 ? -0.8 : v < 0.05 ? 0.5 : 0));
    },
    { day: 26, dinh: 2.5 },
  );
  // cuống cong
  t.khoi([[cx, y2 - 19, 4, cx + 2, y2 - 28, 2.8], [cx + 2, y2 - 28, 2.8, cx + 9, y2 - 32, 2]], (_x, _y, s) => chon(LA, s * 4), { day: 3 }); // prettier-ignore
  // dây đỏ thắt eo, nơ và tua
  const ye = y2 + 26;
  for (let x = c - 22; x < c + 22; x++) {
    const v = round(3 * (1 - ((x + 0.5 - cx) / 22) ** 2));
    for (let j = 0; j < 6; j++) if (t.dac(x, ye + v + j)) t.px(x, ye + v + j, DO[j === 0 ? 3 : j === 5 ? 0 : (x + j * 2 + 90) % 5 === 0 ? 1 : 2]); // prettier-ignore
  }
  for (const h of [-1, 1]) {
    t.khoi([[cx + h * 2, ye + 6, 2, cx + h * 9, ye + 3, 4]], (_x, _y, s) => DO[max(0, min(3, floor(s * 4)))], { day: 3 }); // prettier-ignore
    t.net([[cx + h * 1, ye + 8], [cx + h * 5, ye + 20]], DO[2]); // prettier-ignore
    t.khoi([[cx + h * 5, ye + 21, 1.6, cx + h * 6, ye + 26, 2.2]], (x) => DO[x % 2 ? 1 : 3], { day: 2 }); // prettier-ignore
  }
  t.khoi([[cx, ye + 6, 3.2]], (_x, _y, s) => DO[s > 0.5 ? 3 : 1], { day: 2 });
  // cửa sổ tròn trên bầu nhỏ và hai bên bầu lớn, cửa chính
  const so = (x, y, r) => {
    for (let q = floor(y - r - 2); q <= y + r + 2; q++)
      for (let p = floor(x - r - 2); p <= x + r + 2; p++) {
        const d = hypot(p + 0.5 - x, q + 0.5 - y);
        if (d < r + 1.8) t.px(p, q, d > r ? H[p + q < x + y ? 0 : 4] : abs(p + 0.5 - x) < 0.9 || abs(q + 0.5 - y) < 0.6 ? H[0] : DEN[q < y - 1 ? 1 : 2]); // prettier-ignore
      }
  };
  so(cx, y2 - 1, 6);
  for (const h of [-1, 1]) so(cx + h * 25, y1 + 2, 5);
  cuaTron(t, cx, san - 12, 11, GO, san - 1);
  // vò rượu hai bên cửa
  for (const h of [-1, 1])
    for (const [d, z] of [
      [24, 6],
      [36, 5],
    ]) {
      // prettier-ignore
      const x = cx + h * d;
      t.khoi([[x, san - z, z]], (_x, _y, s) => [0x3c2428, 0x6c3c34, 0x9c5c44, 0xcc8c60][max(0, min(3, floor(s * 4.2)))], { day: 5 }); // prettier-ignore
      hop(t, x - 3, san - z * 2 - 1, x + 2, san - z * 2 + 1, (_x, y) => DO[y === san - z * 2 - 1 ? 3 : 1]); // prettier-ignore
      hop(t, x - 2, san - z - 1, x + 1, san - z + 1, 0xf4e8c0);
    }
  // dây leo quấn, lá và đào
  const la = (x, y, r) => t.khoi([[x - r, y, r * 0.8], [x + r, y + 1, r * 0.8], [x, y - r * 0.7, r * 0.9]], (_x, _y, s) => chon(LA, s * 4.4), { day: 3 }); // prettier-ignore
  const day2 = [[cx + 2, y2 - 22], [cx - 14, y2 - 15], [cx - 20, y2 + 4], [cx - 15, y2 + 22], [cx - 28, ye + 16], [cx - 39, y1 - 2]]; // prettier-ignore
  t.net(day2, (_i, k) => LA[k < 0.5 ? 3 : 2]);
  t.net([[cx + 4, y2 - 22], [cx + 17, y2 - 12], [cx + 20, y2 + 6]], LA[2]); // prettier-ignore
  for (const [x, y, r] of [[-14, y2 - 15, 5], [-20, y2 + 6, 4], [-29, ye + 16, 5], [-39, y1 - 1, 4], [17, y2 - 12, 5], [21, y2 + 7, 3.6], [-4, y2 - 21, 5]]) la(cx + x, y, r); // prettier-ignore
  for (const [x, y] of [[-19, y2 - 9], [-24, y2 + 11], [-35, ye + 21], [22, y2 - 5], [25, y2 + 12]]) t.khoi([[cx + x, y, 3]], (_x, _y, s) => (s > 0.66 ? 0xffd0b8 : s > 0.36 ? 0xf08878 : 0xc04c58), { day: 2 }); // prettier-ignore
  hop(
    t,
    c - 9,
    san,
    c + 8,
    day,
    (_x, y) => T[(y - san) % 4 === 0 ? 4 : (y - san) % 4 === 3 ? 0 : 2],
  );
  return vien(t, 0x2a1c18);
}
