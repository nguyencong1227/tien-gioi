// Hiệu ứng CHIÊU TRÙM lô 13 (#2894, mục 100.4): bốn chiêu của Hổ Hoàng Tàn Hồn (vằn hổ trắng đen, hồn hoả cam, minh hoả xanh). Không vẽ thân trùm.
import { Man, bam, cong, cung, doi, mang, net, nhieu } from "./but.mjs";
import { DO, bui, manh, the, xenNon, xenTron } from "./ct-but.mjs";
import { HO_UY_139 } from "./ct-chuan-139-lo2.mjs";
import { MINH_HOA_139 } from "./ct-chuan-139-lo3.mjs";

const { PI, abs, cos, hypot, max, min, sin } = Math;
const TAU = PI * 2;
const T = { trang: 0xfffaf0, sang: 0xf0e0c8, vua: 0xc0a488, muc: 0x1c1420 };
const L = { trang: 0xfff4c8, sang: 0xffc060, vua: 0xf07820, toi: 0x8c2c10 };
const M = { trang: 0xe8fff4, sang: 0x90f0d0, vua: 0x2ca898, toi: 0x0c4850 };

/** Đốm hồn có đuôi: đầu tròn hai hốc mắt ở (x, y), đuôi kéo ngược hướng bay `g`, dài `dai`. */
export function hon(m, x, y, g, dai, r, C, mo = 1) {
  const D = Array.from({ length: 13 }, (_, i) => {
    const t = i / 12;
    return doi(...doi(x, y, g + PI, t * dai), g + PI / 2, sin(t * 5) * r * 0.6 * t);
  });
  net(m, D, (t) => r * (1 - t) + 0.3, [[0.45, C.sang, 235], [0, C.vua, 190]], mo); // prettier-ignore
  m.to((u, v) => {
    const d = hypot(u - x, v - y);
    if (d > r + 0.6) return null;
    if (d > r - 0.5) return [C.vua, 240 * mo];
    return [C.trang, 250 * mo];
  });
  for (const s of [-1, 1]) {
    const [a, b] = doi(...doi(x, y, g, r * 0.2), g + PI / 2, s * r * 0.42);
    m.to((u, v) => (hypot(u - a, v - b) < max(0.75, r * 0.24) ? [C.toi, 255 * mo] : null));
  }
}

/** CT-85 Bạch Hổ Liệt Sát: vằn hổ trắng viền đen xé ra thành từng CẶP đối xứng hai bên trục, cặp sau xa hơn cặp trước. */
function vanHo(k) {
  const m = new Man(154, 262);
  const [nx, ny] = [3, 131];
  const mo = [1, 1, 1, 1, 0.8, 0.3][k];
  for (let i = 0; i < 5; i++) {
    const q = k - i * 0.7; // khung đã qua từ lúc cặp thứ i xé ra
    if (q < 0) continue;
    const r = 40 + i * 25;
    const nay = q < 1;
    const day = (3.2 + i * 1.15) * (nay ? 1.25 : max(0.5, 1 - q * 0.13));
    for (const s of [-1, 1])
      for (const [g0, g1, lui] of i < 2
        ? [[7, 54, 12]]
        : [
            [4, 27, 11],
            [33, 57, 7],
          ]) {
        // prettier-ignore
        // vằn: mũi nhọn chĩa về trục, càng ra ngoài càng dày rồi cụt vát như vằn trên lưng hổ
        const V = Array.from({ length: 25 }, (_, j) => {
          const t = j / 24;
          return doi(nx, ny, s * (g0 + (g1 - g0) * t) * DO, r + 6 - lui * 1.5 * t ** 1.6);
        });
        const be = (t) => day * min(t * 1.25, (1 - t) * 5.5) ** 0.85;
        net(m, V, (t) => be(t) + 1.5, [[0, nay ? L.vua : T.trang, nay ? 250 : 225]], mo);
        net(m, V, be, nay ? [[0.5, T.trang, 255], [0, L.sang, 255]] : [[0, T.muc, 240]], mo); // prettier-ignore
      }
    // tàn lửa hồn bật ra lúc xé
    if (q < 2)
      for (let j = 0; j < 8; j++)
        m.sao(...doi(nx, ny, (bam(i, j) - 0.5) * 1.9, r + 8 + q * 5 + bam(j, i) * 9), j % 3 ? 1 : 2, L.vua, L.trang, 250 * mo); // prettier-ignore
  }
  return xenNon(m, [nx, ny], 148.5, PI / 3);
}

/** CT-86 Minh Hỏa Phần Hồn: đất cháy đen nứt than hồng, SÁU ngọn minh hoả xanh dựng đứng, trong mỗi ngọn một hồn hai hốc mắt. */
function minhHoa(k) {
  const m = new Man(142, 142);
  const n = 71;
  const mo = [0.7, 1, 1, 1, 1, 1, 0.6, 0.25][k];
  const R = [40, 60, 69, 69, 69, 69, 69, 69][k];
  const p = ((k - 2) / 4) * TAU;
  m.to((x, y) => {
    const d = hypot(x - n, y - n) + 4 * (nhieu(x * 0.12, y * 0.12, 3) - 0.5);
    if (d > R) return null;
    if (d > R - 2) return [M.sang, 150 * mo];
    const v = abs(nhieu(x * 0.09, y * 0.09, 8) - 0.5);
    if (v < 0.022) return [L.vua, (120 + 25 * cos(p)) * mo];
    return [0x182028, 96 * mo];
  });
  for (let i = 0; i < 6; i++) {
    const g = (i / 6) * TAU + PI / 6;
    const [x, y] = [n + cos(g) * 46, n + 12 + sin(g) * 42];
    const h = (31 + 5 * sin(p + i * 2.1)) * [0.4, 0.8, 1, 1, 1, 1, 0.7, 0.45][k];
    const ng = 3.2 * sin(p + i * 1.3);
    // ngọn lửa: thân bầu, đầu nhọn lả theo gió
    mang(m, [[x + ng, y - h, 1], [x + 6.5, y - h * 0.45], [x + 9.5, y - 5], [x, y + 3], [x - 9.5, y - 5], [x - 6, y - h * 0.5]], (u, v) => (v < y - h * 0.62 ? M.sang : u < x ? M.vua : M.toi), M.toi, 235 * mo, 1); // prettier-ignore
    m.to((u, v) => {
      const e = hypot(u - x, (v - y + 6) * 0.86);
      return e < 6 ? [M.trang, 245 * mo] : null;
    });
    for (const s of [-1, 1])
      m.to((u, v) =>
        abs(u - x - s * 2.4) < 1.2 && abs(v - y + 6.8) < 1.8 ? [M.toi, 255 * mo] : null,
      );
  }
  for (let i = 0; i < 10; i++) {
    const t = (((k - 2) / 4 + bam(i, 2)) % 1 + 1) % 1; // prettier-ignore
    m.sao(n + (bam(i, 5) - 0.5) * 84, n + 38 - t * 60, i % 3 ? 1 : 2, M.sang, M.trang, 240 * mo * sin(PI * t)); // prettier-ignore
  }
  return xenTron(m, [n, n], 69.5);
}

/** CT-87 Hổ Uy Áp: HAI mắt hổ hổ phách mở bừng hai bên trùm, ria và vân mày toả ra, uy áp nứt đất thành vành. */
function matHo(k) {
  const m = new Man(202, 202);
  const n = 101;
  const mo = [0.8, 1, 1, 0.9, 0.55, 0.22][k];
  const mo_ = [0.12, 0.65, 1, 1, 0.5, 0.15][k]; // độ hé mi
  const R = [36, 62, 88, 99, 99, 99][k];
  m.to((x, y) => {
    const d = hypot(x - n, y - n);
    if (d > R) return null;
    if (d > R - 2.4) return [L.sang, 235 * mo];
    return [d > R - 13 ? L.vua : L.toi, (d > R - 13 ? 110 : 62) * mo];
  });
  // đất nứt toả từ ngoài mắt
  for (let i = 0; i < 14; i++) {
    const g = (i / 14) * TAU + 0.22;
    if (abs(sin(g)) < 0.3) continue;
    net(m, [doi(n, n, g, 44), doi(n, n, g + 0.07 * (i % 2 ? 1 : -1), 44 + (R - 48) * 0.5), doi(n, n, g, max(46, R - 4))], (t) => 2 * (1 - t) + 0.4, [[0, T.muc, 190]], mo); // prettier-ignore
  }
  for (const s of [-1, 1]) {
    const [x, y] = [n + s * 52, n - 6];
    // mắt hạnh xếch: khoé trong thấp, khoé ngoài cao
    const h = 13 * mo_ + 1;
    mang(m, [[x - s * 24, y + 9, 1], [x - s * 4, y - h], [x + s * 25, y - 9, 1], [x + s * 5, y + h * 0.9]], (u, v) => (hypot(u - x, (v - y) * 1.1) < 5 ? L.trang : (u - x) * s < -12 ? L.vua : L.sang), T.muc, 255 * mo, 2.2); // prettier-ignore
    if (k >= 1)
      m.to((u, v) => {
        const [a, b] = [abs(u - x), abs(v - y)];
        return a < 2.6 * (1 - (b / (h * 0.86)) ** 2) ? [T.muc, 255 * mo] : null;
      });
    // vân mày và vân má
    for (const [i, dy] of [-21, -29, 21, 29].entries()) {
      const u = dy < 0 ? -1 : 1;
      const V = cong([x - s * (18 - (i % 2) * 6), y + dy + 5], [x, y + dy + u * 5], [x + s * 21, y + dy - 7], undefined, 24); // prettier-ignore
      if (k >= 1) net(m, V, (t) => 3.4 * sin(PI * min(1, t * 0.9 + 0.08)) + 0.3, [[0.55, T.trang, 235], [0, T.muc, 245]], mo); // prettier-ignore
    }
  }
  return xenTron(m, [n, n], 99.5);
}

/** CT-88 Thôn Hồn Bổ Thân: sáu hồn hoả bị hút xoáy vào thân, đuôi kéo dài phía sau, vào tới nơi thì ổ lửa dưới ngực bừng lên. */
function thonHon(k) {
  const m = new Man(120, 120);
  const [nx, ny] = [60, 60];
  const mo = [0.6, 1, 1, 1, 1, 1, 0.6, 0.25][k];
  const t0 = (k - 2) / 4;
  const p = t0 * TAU;
  // mỗi hồn đi hết đường xoáy đúng một vòng lặp; hồn chẵn lẻ lệch nhau nửa đường
  for (let i = 0; i < 6; i++) {
    const t = k >= 6 ? 0.8 : ((t0 + (i % 2) / 2 + 0.06) % 1 + 1) % 1; // prettier-ignore
    const g = (i / 6) * TAU + t * 1.5;
    const r = 47 - t * 25;
    const huong = g + PI / 2 + 0.95;
    if (k < 6) hon(m, ...doi(nx, ny, g, r), huong, 20 - t * 6, 5.6 - t * 2, L, mo * min(1, t * 5 + 0.25) * min(1, (1 - t) * 5 + 0.2)); // prettier-ignore
    else for (let j = 0; j < 3; j++) manh(m, ...doi(nx, ny, g + j * 0.3, 20 + (k - 6) * 16 + j * 7), 3, i + j, [L.trang, L.vua, L.toi], 250 * mo); // prettier-ignore
  }
  // vành hàm răng: tám nanh chĩa vào trong, khẽ khép theo nhịp
  const e = 21 + 1.6 * cos(p);
  for (let i = 0; i < 8; i++) {
    const g = ((i + 0.5) / 8) * TAU;
    const q = (u, v) => doi(...doi(nx, ny, g, u), g + PI / 2, v);
    if (k >= 1 && k <= 6)
      mang(m, [[...q(e - 7, 0), 1], q(e + 1, 3), [...q(e + 5, 3.4), 1], [...q(e + 5, -3.4), 1], q(e + 1, -3)], (_x, y) => (y < ny ? T.trang : T.vua), T.muc, 245 * mo, 1); // prettier-ignore
  }
  net(m, cung(nx, ny, e + 6, e + 6, 0, TAU), () => 1.4, [[0, L.vua, 215]], mo);
  if (k === 0) bui(m, nx, ny, 14, 90, L.sang);
  return m;
}

const HH = "ho_hoang_tan_hon";
const TEN = "Hổ Hoàng Tàn Hồn";
export const CT_HO_HOANG = {
  "CT-85": the(HH, "bach_ho_liet_sat", 154, 262, 6, [3, 131], vanHo, `${TEN}: Bạch Hổ Liệt Sát (cone)`, "vằn hổ trắng viền đen xé ra từng cặp đối xứng hai bên trục, lan từ gần tới xa, tàn lửa hồn bật theo"), // prettier-ignore
  "CT-86": the(HH, "minh_hoa_phan_hon", 142, 142, 8, [71, 71], minhHoa, `${TEN}: Minh Hỏa Phần Hồn (pool)`, "đất cháy đen nứt than hồng, sáu ngọn minh hoả xanh, trong mỗi ngọn một hồn hai hốc mắt", { pha: { lap: [2, 5] }, u: MINH_HOA_139 }), // prettier-ignore
  "CT-87": the(HH, "ho_uy_ap", 202, 202, 6, [101, 101], matHo, `${TEN}: Hổ Uy Áp (circleAt)`, "hai mắt hổ phách mở bừng hai bên trùm, vân mày vân má hiện ra, vành uy áp lan tới mép", { u: HO_UY_139 }), // prettier-ignore
  "CT-88": the(HH, "thon_hon_bo_than", 120, 120, 8, [60, 60], thonHon, `${TEN}: Thôn Hồn Bổ Thân (heal)`, "sáu hồn hoả bị hút xoáy vào thân qua vành tám nanh, đuôi lửa kéo sau", { pha: { lap: [2, 5] } }), // prettier-ignore
};
