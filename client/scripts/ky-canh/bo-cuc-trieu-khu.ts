/**
 * Bố cục kỳ cảnh Triều Khư (#2964): vùng nước lớn kẹp hai bên đường lên phía bắc. Bên tây (cột 39-62, hàng 20-29): bộ xương rồng; bên đông (cột 66-80, hàng 19-31): phố cổ dưới triều;
 * đông bắc (cột 80-91, hàng 12-18): nước treo ngược. Mọi vật đứng ở trên nước, không ai tới được.
 */
import type { Dao, Vat } from "./bo-cuc";

export const DAO: readonly Dao[] = [];
export const CANH = {} as const;

const RONG_X = 49.2;
const RONG_Y = 28.6;
/** Vật nhô khỏi nước kèm gợn sóng ở mép nước. */
const nho = (v: string, x: number, y: number, them: Partial<Vat> = {}): Vat[] => [
  { v: "gon", x, y, cap: 2, dat: true },
  { v, x, y, ...them },
];

export const VAT_DAT: readonly Vat[] = [
  // xương rồng
  ...[-11.2, -7.2, -1.4, 5.6].map((d): Vat => ({
    v: "gon",
    x: RONG_X + d,
    y: RONG_Y,
    cap: 2,
    dat: true,
  })),
  { v: "xuong_rong", x: RONG_X, y: RONG_Y },
  { v: "mat_rong", x: RONG_X + 8, y: RONG_Y - 4.56, z: 160, cap: 3 },
  // phố cổ dưới triều
  { v: "pho_chim", x: 73.4, y: 24.8, cap: 1, dat: true },
  ...nho("nha_a", 69.6, 22.4, { cap: 1 }),
  ...nho("nha_b", 77.6, 21.6, { cap: 1 }),
  ...nho("cong", 73.4, 26),
  ...nho("nha_b", 73.3, 29.6, { cap: 1 }),
  ...nho("nha_b", 68.6, 27.4, { cap: 1 }),
  ...nho("thuyen", 67.4, 31.2),
  ...nho("den", 76.2, 25.6, { cap: 3 }),
  ...nho("den", 70.9, 27.9, { cap: 3 }),
  ...nho("den", 73.8, 21.6, { cap: 3 }),
  ...nho("den", 79.6, 24.4, { cap: 3 }),
  // nước treo ngược
  { v: "gon", x: 85, y: 18.2, cap: 2, dat: true },
  { v: "nuoc_nguoc", x: 85, y: 18.2, cap: 8 },
];
