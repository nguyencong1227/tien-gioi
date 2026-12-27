/**
 * Bố cục kỳ cảnh Uy Vân Kinh (#2964): hai khối đá kẹp đường chính (cột 47-60 và 78-92, hàng 28-46) mang hai tháp trấn; trận đồ trải trên đất giữa hai tháp, tâm nằm trên đường (đi qua được).
 * Trận đồ sát đất, dưới mọi cảnh báo đòn, màu vàng kim và tím để không lẫn với cảnh báo đòn đỏ.
 */
import type { Dao, Vat } from "./bo-cuc";

export const DAO: readonly Dao[] = [];
export const CANH = {} as const;

/** Tâm trận (ô). Bán trục của trận: 9,3 x 6,2 ô. */
const TX = 70.6;
const TY = 40;
const TAU = Math.PI * 2;

export const VAT_DAT: readonly Vat[] = [
  { v: "tran_do", x: TX, y: TY, dat: true },
  { v: "tam_tran", x: TX, y: TY, cap: 2, dat: true },
  // tám phù văn trên vòng giữa, sáng lần lượt
  ...Array.from({ length: 8 }, (_, i): Vat => {
    const g = ((i + 0.5) / 8) * TAU;
    return {
      v: "phu_van",
      x: TX + Math.cos(g) * 5.6,
      y: TY + Math.sin(g) * 3.73,
      cap: 3,
      pha: 1 - i / 8,
      dat: true,
    };
  }),
  { v: "thap_nguyen", x: 55.9, y: 44.2, cap: 1 },
  { v: "thap_gay", x: 82.7, y: 43.6, cap: 1 },
  { v: "dinh_gay", x: 84.3, y: 38, nhun: [4, 8, 0], cap: 1, z: 195 },
];
