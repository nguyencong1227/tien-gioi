/**
 * BẢN PHÁC Ma Xà Hoang cỡ 192 x 168 ô (mục 131, 144, 146: gửi người dùng xem trước khi dựng hình), game chưa đọc. Phần 128 x 112 đang chạy giữ nguyên toạ độ;
 * cổng nam và Hương Hỏa Trạm đứng yên. Đất mới theo `docs/SO_LORE_YEU_TOC.md` mục 2: đầm Xà Quật, làng thờ rắn làm thần sông, chín miếu bị phái trừ tà đốt, miếu cổ nơi Xà Vương cuộn, Chu tộc theo Xà.
 * Chạy: `npx tsx client/scripts/khu-dan-cu/phac-ma-xa-hoang-rong.ts <tệp ra .json>`.
 */
import { T } from "@tien-gioi/shared";
import { bam } from "../canh-quan/net.mjs";
import { bau, hop, nhieu, xa, type Diem } from "./phac-han-giao";
import { chayPhac, toiDuong, type BanPhac } from "./phac-rong";

const W = 192;
const H = 168;

/** Đường đất mới: nối đầu đường đông (hàng 101) và chân cổng nam của phần cũ. */
const DUONG: readonly (readonly Diem[])[] = [
  [[124, 101.8], [134, 101], [143, 96], [150, 87], [157, 83], [166, 82]],
  [[150, 87], [147, 74], [150, 61], [146, 50], [149, 41]],
  [[143, 96], [147, 107], [153, 117], [158, 125]],
  [[153, 117], [141, 121], [126, 119], [112, 123], [99, 122], [82, 124], [66, 121], [52, 125], [43, 131], [36, 139]],
  [[158, 125], [157, 134], [159, 144], [160, 154]],
  [[159, 144], [171, 143.5]],
  [[62.5, 109], [63, 115], [66, 121]],
  [[99, 122], [100, 130]],
]; // prettier-ignore

/** Đầm Xà Quật: lạch nước uốn từng nếp như rắn bò, mỗi dải đất chỉ sang dải kế ở một đầu. */
const DAM: readonly [Diem, number, number] = [[164, 28], 24, 20];
/** Sông thần làng chảy qua phía đông làng rồi đổ xuống nam. */
const SONG: readonly Diem[] = [[190, 50], [184, 58], [187, 69], [182, 80], [185, 92], [181, 103], [186, 113], [190, 120]]; // prettier-ignore
/** Nước khác: nối các đầm cũ bị cắt ở rìa, ao rải rác. */
const VUNG: readonly (readonly [Diem, number, number])[] = [
  [[99, 110], 6, 4],
  [[111.5, 111], 5, 3.4],
  [[126, 2], 5.5, 3.6],
  [[134, 66], 4.6, 3.4],
  [[69, 152], 5.5, 3.8],
  [[127, 144], 6, 4.4],
  [[10, 119], 5, 3],
];
/** Làng Thờ Xà: sân đất, miếu ở đầu bắc, ruộng bậc ở phía nam. */
const LANG: readonly [Diem, number, number] = [[166, 80], 12.5, 9];
const RUONG = { x: 157, y: 91, w: 22, h: 13 };
/** Nền nhà và nền miếu làng (ô): x, y, rộng, cao. */
const NEN: readonly (readonly [number, number, number, number])[] = [
  [162, 71, 8, 5],
  [155, 74, 5, 3],
  [172, 75, 5, 3],
  [155, 85, 5, 3],
  [171, 84, 5, 3],
];
/** Chín Miếu Tro: ba hàng so le, mỗi nền miếu còn vách sau và hai góc tường. */
const MIEU: readonly Diem[] = [-1, 0, 1].flatMap((j) =>
  [-1, 0, 1].map((i): Diem => [164 + i * 12 + j * 2, 138 + j * 10 + Math.abs(i) * 2]),
);
/** Bàn Xà Cổ Miếu: thân rắn đá cuộn hai vòng rưỡi, đầu ngóc ở miệng lối vào phía bắc. */
const CUON = { tam: [97, 145] as Diem, trong: 5.2, buoc: 6.4, vong: 2.08, dau: -2.35 };
/** Rừng Tơ của Chu tộc: lối đi toả ra và vòng lại như mạng nhện. */
const TO: readonly [Diem, number, number] = [[32, 142], 22, 17];

const NUI: readonly (readonly [Diem, Diem, number])[] = [
  [[131, 10], [135, 24], 3],
  [[133, 42], [137, 52], 2.8],
  [[172, 56], [178, 62], 2.8],
  [[132, 84], [138, 88], 3],
  [[165, 110], [174, 113], 2.8],
  [[134, 132], [137, 155], 2.8],
  [[63, 133], [68, 143], 2.6],
  [[83, 111], [86, 115], 2.6],
  [[30, 116], [38, 119], 2.6],
]; // prettier-ignore

/** Thân rắn cuộn: trả ô của khu, `null` nếu ngoài vòng. */
function cuon(a: number, b: number, n: number): T | null {
  const [dx, dy] = [a - CUON.tam[0], (b - CUON.tam[1]) * 1.1];
  const r = Math.hypot(dx, dy);
  const q = Math.atan2(dy, dx) - CUON.dau;
  const goc = (q / (2 * Math.PI) + 2) % 1;
  const t = (r - CUON.trong) / CUON.buoc;
  // vòng gần nhất có cùng góc; cuối thân là chỗ `vong`
  const k = Math.round(t - goc) + goc;
  const day = 1.25 - 0.5 * Math.max(0, 0.5 - k); // đuôi ở trong thon lại
  const cuoi = CUON.dau + CUON.vong * 2 * Math.PI;
  const ban = CUON.trong + CUON.buoc * CUON.vong + 1.6; // đầu ngóc ra ngoài, lối vào luồn dưới cằm
  const xaDau = Math.hypot(dx - Math.cos(cuoi) * ban, (dy - Math.sin(cuoi) * ban) * 1.25);
  if (xaDau < 3.3) return T.Rock;
  if (k >= 0.3 && k <= CUON.vong && Math.abs(t - k) * CUON.buoc < day) return T.Rock;
  if (r < 3.4) return T.Stone; // nền miếu cổ
  if (t > Math.floor(CUON.vong - goc) + goc) return null; // ngoài vòng cuối
  return n > 0.45 ? T.Stone : n < -0.75 ? T.TallGrass : T.Grass;
}

/** Nền miếu cháy: vách sau và mẩu tường hai góc trước. */
function mieuTro(x: number, y: number): T | null {
  for (const [mx, my] of MIEU) {
    const [i, j] = [x - mx, y - my];
    if (Math.abs(i) > 3 || Math.abs(j) > 2) continue;
    if (j === -2) return bam(x, y, 311) < 0.16 ? T.Stone : T.Rock;
    if (Math.abs(i) === 3) return j < 1 && bam(x, y, 312) < 0.72 ? T.Rock : T.Stone;
    return T.Stone;
  }
  return null;
}

function o(x: number, y: number): T {
  if (x < 1 || y < 1 || x >= W - 1 || y >= H - 1) return T.Rock;
  const n = nhieu(x, y, 7, 301) + nhieu(x, y, 3, 302) * 0.5;
  const l = nhieu(x, y, 9, 303) * 1.6;
  const [a, b] = [x + 0.5, y + 0.5];
  const duong = toiDuong(a, b, DUONG);
  const nen = NEN.some(([p, q, w, h]) => x >= p && x < p + w && y >= q && y < q + h);
  const tro = mieuTro(x, y);
  if (nen) return T.Stone;
  if (tro !== null) return tro;
  if (duong < 1.35) return T.Dirt;
  const [ux, uy] = [x - RUONG.x, y - RUONG.y];
  if (ux >= 0 && uy >= 0 && ux < RUONG.w && uy < RUONG.h && !(ux > 17 && uy > 7))
    return ux % 7 === 0 || uy % 4 === 0 ? T.Dirt : (Math.floor(ux / 7) + Math.floor(uy / 4)) % 3 ? T.TallGrass : T.Water; // prettier-ignore
  const dam = bau(a, b, ...DAM) + n * 0.06;
  if (dam < 1) {
    const s = b + Math.sin(a * 0.3) * 2.4 + 40;
    const nep = ((s % 8) + 8) % 8;
    const qua = Math.floor(s / 8) % 2 ? a > 173 && a < 177 : a > 151 && a < 155;
    if (nep < 4.2 && !qua) return T.Water;
    return n > 0.5 ? T.TallGrass : nep < 5 || nep > 7.2 ? T.Sand : T.Grass;
  }
  const song = toiDuong(a, b, [SONG]) / 2.6;
  const ho = Math.min(hop(a, b, VUNG), song) + nhieu(x, y, 5, 304) * 0.12;
  if (ho < 1) return T.Water;
  if (ho < 1.25) return T.Sand;
  const than = cuon(a, b, n);
  if (than !== null) return than;
  const lang = bau(a, b, ...LANG) + n * 0.08;
  if (lang < 1) return n > 0.62 ? T.Grass : T.Dirt;
  if (lang < 1.35 || duong < 2.3) return T.Grass;
  // đất cháy quanh chín miếu
  const gan = Math.min(...MIEU.map(([p, q]) => Math.hypot(a - p - 0.5, (b - q - 0.5) * 1.2)));
  if (gan < 5.2 + n * 1.2) return T.Dirt;
  if (gan < 9) return n > 0.5 ? T.TallGrass : bam(x, y, 305) < 0.03 ? T.Tree : T.Grass;
  if (Math.min(...NUI.map(([p, q, d]) => xa(x + l, y - l, p, q) / d)) + n * 0.6 < 1) return T.Rock;
  // Rừng Tơ: tám lối toả, ba vòng; cây lấp các ô lưới
  const to = bau(a, b, ...TO);
  if (to < 1.02) {
    const [dx, dy] = [a - TO[0][0], ((b - TO[0][1]) * TO[1]) / TO[2]];
    const r = Math.hypot(dx, dy);
    const g = (Math.atan2(dy, dx) / (Math.PI / 4) + 8.25) % 1;
    const toa = r * Math.sin(Math.min(g, 1 - g) * (Math.PI / 4));
    const vong = Math.abs(((r + Math.cos(g * 2 * Math.PI) * 0.9) % 6.6) - 3.3);
    if (r < 5) return T.Grass;
    if (toa < 1.25 || vong > 2.3) return T.Grass;
    return bam(x, y, 306) < 0.74 ? T.Tree : T.TallGrass;
  }
  const f = nhieu(x, y, 11, 307) + nhieu(x, y, 5, 308) * 0.5;
  if (f > 0.34 && bam(x, y, 309) < 0.22) return T.Tree;
  if (n > 0.55) return T.TallGrass;
  return bam(x, y, 310) < 0.016 ? T.Tree : T.Grass;
}

export const MA_XA_HOANG_RONG: BanPhac = {
  id: "ma_xa_hoang",
  cu: [128, 112],
  moi: [W, H],
  tram: [64, 98],
  khu: [
    ["Đầm Xà Quật", [164.5, 31.5], 25, 24, "như phần cũ"],
    ["Làng Thờ Xà", [166.5, 82.5], 20, 22, "như phần cũ"],
    ["Chín Miếu Tro", [164.5, 140.5], 22, 18, "cao hơn một chút"],
    ["Bàn Xà Cổ Miếu", [97.5, 145.5], 21, 18, "cao nhất"],
    ["Rừng Tơ Chu Tộc", [32.5, 142.5], 23, 18, "cao hơn một chút"],
  ],
  dichChuyen: [
    ["Hương Hỏa Trạm", [63.5, 95.5], "ma_xa_hoang_tram"],
    ["Đầu Đầm Xà Quật", [147.5, 47.5], "ma_xa_hoang_xa_quat"],
    ["Làng Thờ Xà", [155.5, 82.5], "ma_xa_hoang_lang"],
    ["Chín Miếu Tro", [156.5, 122.5], "ma_xa_hoang_mieu_tro"],
    ["Miệng Cổ Miếu", [99.5, 125.5], "ma_xa_hoang_co_mieu"],
    ["Rừng Tơ", [44.5, 129.5], "ma_xa_hoang_rung_to"],
  ],
  o,
};
chayPhac(MA_XA_HOANG_RONG, "phac-ma-xa-hoang-rong.ts");
