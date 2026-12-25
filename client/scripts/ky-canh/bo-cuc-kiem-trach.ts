/**
 * Bố cục kỳ cảnh Kiếm Trạch (#2964): kiếm khổng lồ cắm giữa khối đá phía đông (cột 83-97, hàng 31-46), kiếm gãy trên các bãi đá, Kiếm Đài lơ lửng trên hồ đông bắc.
 * Mọi vật đứng nằm trên ô không ai tới được; chỉ vết chém (`dat`) nằm trên đất đi được.
 */
import type { Dao, Vat } from "./bo-cuc";

export const DAO: readonly Dao[] = [
  {
    ten: "KD",
    x: 107.3,
    y: 26,
    luoi: [" oooo ", "oooooo", "oooooo", " .oo. "],
    len: [{ x: 0, y: 1, dx: -1, dy: 0, cach: "ngu_kiem" }],
    vach: 58,
    bong: 104,
    nhun: [2, 7, 0],
    hat: 91,
  },
];

/** Đá cảnh quan đã duyệt của vùng (tên khung ở `scenery.json`), đặt thay cây ở `TIA_CAY`. */
export const CANH = {
  da_tang: "kiem_trach_canh_da_tang_chem_doi_1",
  da_dai: "kiem_trach_canh_da_dai_vet_chem_0",
  da_dai_2: "kiem_trach_canh_da_dai_vet_chem_1",
  da_dung: "kiem_trach_canh_da_dung_vat_cheo_0",
  da_le: "kiem_trach_canh_da_nut_vet_kiem_1",
} as const;

/** Vùng ô [x0, y0, x1, y1) trước chân kiếm khổng lồ: cây cảnh quan ở đây ẩn đi khi kỳ cảnh hiện (người dùng, mục 108.1), chỗ đó đặt đá thấp vì ô vẫn chặn đường. */
export const TIA_CAY = [88, 44, 95, 47] as const;
/** Đá đặt thay: [tên, ô trái, ô trên, rộng, sâu]; phủ kín mọi ô cây trong `TIA_CAY` (test canh khớp bản đồ). */
export const DA_THAY: readonly (readonly [keyof typeof CANH, number, number, number, number])[] = [
  ["da_dai", 88, 44, 2, 1],
  ["da_dai_2", 90, 44, 2, 1],
  ["da_tang", 89, 45, 2, 2],
  ["da_dung", 92, 45, 1, 2],
  ["da_le", 91, 46, 1, 1],
  ["da_dai", 93, 46, 2, 1],
];

const vong = (rx: number, ry: number, giay: number, n: number, y: number): Vat[] =>
  Array.from({ length: n }, (_, i) => ({
    v: "kiem_bay",
    x: 87.5,
    y,
    z: (44.4 - y) * 32,
    vong: [rx, ry, giay, i / n] as const,
  }));

export const VAT_DAT: readonly Vat[] = [
  // Kiếm Trủng: kiếm khổng lồ, kiếm gãy quanh chân, hai vòng kiếm bay ngược chiều
  { v: "kiem_lon", x: 87.5, y: 44.4, cap: 1.5 },
  { v: "kiem_a", x: 85.6, y: 45.9 },
  { v: "kiem_c", x: 95.4, y: 45.9 },
  { v: "gay_c", x: 92.6, y: 42.8 },
  { v: "gay_a", x: 93.4, y: 45.1 },
  { v: "gay_b", x: 85.6, y: 43 },
  { v: "gay_c", x: 91.4, y: 43.9 },
  { v: "gay_b", x: 95.7, y: 44.9, lat: true },
  ...DA_THAY.map(([v, x, y, w, d], i): Vat => ({ v, x: x + w / 2, y: y + d, lat: i % 2 === 1 })),
  ...vong(5.6, 1.6, 16, 7, 35.8),
  ...vong(-3.6, 1, 11, 4, 39.2),
  { v: "suong", x: 86.4, y: 45, mo: 0.9, troi: [12, 24, 0], z: 40 },
  { v: "suong", x: 92.6, y: 44.6, mo: 0.8, troi: [10, 29, 0.5], z: 40 },
  // vết chém xé đất
  { v: "chem_lon", x: 77.4, y: 48.4, cap: 1, dat: true },
  { v: "chem_nho", x: 66.4, y: 41.4, cap: 1, dat: true },
  { v: "chem_nho", x: 101.6, y: 37.6, cap: 1, lat: true, dat: true },
  // bãi đá khắp vùng
  { v: "gay_a", x: 70.3, y: 46.9 },
  { v: "kiem_c", x: 80.9, y: 56 },
  { v: "gay_c", x: 55.2, y: 15.9 },
  { v: "kiem_b", x: 29.8, y: 60.4 },
  { v: "gay_b", x: 29.4, y: 65.6 },
  { v: "kiem_a", x: 25, y: 74.4 },
  { v: "gay_a", x: 22.8, y: 72.6 },
  { v: "kiem_c", x: 29.2, y: 73.2 },
  { v: "kiem_a", x: 112.4, y: 59.4 },
  { v: "gay_c", x: 113.6, y: 57.4 },
  // hồ: kiếm rơi, Kiếm Đài
  { v: "gon", x: 97, y: 30, cap: 2, dat: true },
  { v: "kiem_b", x: 97, y: 30 },
  { v: "gon", x: 100.4, y: 27.8, cap: 2, dat: true },
  { v: "gay_a", x: 100.4, y: 27.8 },
  { v: "tran", x: 110.3, y: 27.9, dao: "KD", cap: 3, z: -48 },
  { v: "kiem_bay", x: 105.6, y: 27.6, troi: [2, 5, 0] },
  { v: "suong", x: 110, y: 32, mo: 0.8, troi: [10, 26, 0.3] },
];
