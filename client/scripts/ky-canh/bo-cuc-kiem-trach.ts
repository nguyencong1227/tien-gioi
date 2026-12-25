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
    bong: 76,
    nhun: [2, 7, 0],
    hat: 91,
  },
];

export const CANH = {} as const;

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
  { v: "gay_b", x: 95.4, y: 43.6 },
  { v: "gay_c", x: 89.6, y: 45.2 },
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
