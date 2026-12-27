/**
 * Bố cục kỳ cảnh Linh Hư Bí Cảnh (#2964). Hồ lớn phía tây đường (cột 12-29, hàng 20-33): núi bạch ngọc treo sát đường, đài sen ở giữa hồ; hồ đông nam (cột 44-61, hàng 48-61): vòng Kính Trăng đứng sau cầu đá.
 * Hang trùm (32, 9) và sân Cổng Vào để trống: không vật nào gần chỗ đánh trùm.
 */
import type { Dao, Vat } from "./bo-cuc";

export const DAO: readonly Dao[] = [];
export const CANH = {} as const;

const NHUN = [4, 9, 0] as const;
const ca = (x: number, y: number, rx: number, ry: number, giay: number, pha: number): Vat => ({
  v: "ca_linh",
  x,
  y,
  vong: [rx, ry, giay, pha],
});

export const VAT_DAT: readonly Vat[] = [
  // núi treo: chân ảnh ở hàng 30,5, đỉnh ở hàng 20
  { v: "bong_nui", x: 25.4, y: 31.4, dat: true },
  { v: "bot", x: 24.65, y: 31.3, cap: 8, dat: true },
  { v: "nui", x: 25.5, y: 30.5, nhun: NHUN },
  { v: "thac", x: 24.65, y: 27.1, cap: 10, nhun: NHUN, z: 112 },
  // đài sen nâng linh châu, đôi cá linh bơi quanh
  { v: "bong_sen", x: 17, y: 30.1, dat: true },
  { v: "sen", x: 17, y: 30.2 },
  { v: "chau", x: 17, y: 28.2, cap: 3, nhun: [5, 6, 0.2], z: 66 },
  ca(17, 30.2, 4.5, 1.4, 17, 0),
  ca(17, 30.2, 4.5, 1.4, 17, 0.5),
  // vòng Kính Trăng: mặt gương đứng yên, không giống cổng dịch chuyển
  { v: "guong", x: 53, y: 55.8, cap: 1, z: -2 },
  { v: "vong", x: 53, y: 55.8 },
  { v: "manh_1", x: 55.7, y: 50.4, nhun: [4, 5, 0.1], z: 175 },
  { v: "manh_2", x: 56.6, y: 49.8, nhun: [5, 6, 0.6], z: 190 },
  ca(53, 60, 4, 0.8, 18, 0.3),
  { v: "suong", x: 21, y: 32.6, mo: 0.7, troi: [12, 25, 0], mat: 5 },
  { v: "suong", x: 57, y: 60.8, mo: 0.6, troi: [14, 31, 0.4], mat: 5 },
];
