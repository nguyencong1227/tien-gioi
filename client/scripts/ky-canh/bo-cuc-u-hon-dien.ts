/**
 * Bố cục kỳ cảnh U Hồn Điện (#2964): hai hồ kẹp đường ngay phía bắc trấn. Hồ tây (cột 51-62, hàng 77-88): tháp hồn vỡ thành từng tầng lơ lửng; hồ đông (cột 79-86, hàng 80-87): chính điện đổ nát.
 * Sông hồn chảy sát đất nối hai hồ (đi qua được). Trên khối đá giữa bản đồ (cột 68-90, hàng 38-43): cột và mảnh điện trôi.
 */
import type { Dao, Vat } from "./bo-cuc";

export const DAO: readonly Dao[] = [];
export const CANH = {} as const;

/** Mảnh lơ lửng kèm bóng bên dưới: `cao` = cách mặt đất bao nhiêu ô. */
const manh = (
  v: string,
  x: number,
  y: number,
  bong: string,
  cao: number,
  nhun: readonly [number, number, number],
  them: Partial<Vat> = {},
): Vat[] => [
  { v: bong, x, y: y + cao, dat: true },
  { v, x, y, nhun, ...them },
];
const den = (x: number, y: number, pha: number): Vat => ({
  v: "den_hon",
  x,
  y,
  cap: 4,
  nhun: [5, 5 + pha * 2, pha],
  troi: [9, 11 + pha * 5, pha],
});

export const VAT_DAT: readonly Vat[] = [
  // sông hồn: các khúc 4 ô nối nhau
  ...[53.8, 57.8, 61.8, 65.8, 69.8, 73.8, 77.8].map((x): Vat => ({
    v: "song",
    x,
    y: 84.4,
    cap: 7,
    dat: true,
  })),
  // tháp hồn: ba tầng nhún lệch pha, cột sáng xuyên giữa
  { v: "bong_vua", x: 59.4, y: 87.3, dat: true },
  { v: "cot_hon", x: 59.4, y: 87.4, cap: 6, z: -60 },
  { v: "tang_1", x: 59.4, y: 86.4, nhun: [2, 7, 0], cap: 2 },
  { v: "tang_2", x: 59.4, y: 82.95, nhun: [4, 7, 0.18], cap: 2, z: 104 },
  { v: "tang_4", x: 59.4, y: 80.1, nhun: [6, 7, 0.36], cap: 2, z: 188 },
  // mảnh vỡ trôi trên hồ tây
  ...manh("manh_cot", 52.6, 85.2, "bong_nho", 1, [5, 6, 0.3]),
  ...manh("manh_mai", 54.7, 84.4, "bong_vua", 1.4, [6, 8, 0.7]),
  ...manh("manh_them", 55.4, 87, "bong_vua", 0.9, [3, 6.5, 0.5]),
  // chính điện trên hồ đông
  { v: "bong_lon", x: 83, y: 86.4, dat: true },
  { v: "dien", x: 83, y: 85, nhun: [3, 8, 0.4], cap: 4 },
  // khối đá giữa bản đồ
  ...manh("manh_cot", 72.4, 41.9, "bong_nho", 0.8, [5, 7, 0]),
  ...manh("manh_cot", 75.4, 42.1, "bong_nho", 0.8, [6, 8, 0.4]),
  ...manh("tang_3", 79.4, 41.4, "bong_vua", 1.2, [5, 9, 0.7], { cap: 2 }),
  ...manh("manh_mai", 83.4, 41, "bong_vua", 1.3, [6, 7.5, 0.2]),
  ...manh("manh_cot", 86.6, 42, "bong_nho", 0.8, [5, 6.5, 0.6]),
  // đèn hồn trôi dọc sông và trên hồ
  den(53, 82.6, 0.1),
  den(56.6, 85.2, 0.6),
  den(61.6, 83.4, 0.35),
  den(67.4, 83.2, 0.8),
  den(70.6, 85.6, 0.2),
  den(74.2, 83.4, 0.55),
  den(77.6, 85.4, 0.95),
  den(86.2, 86.6, 0.45),
  den(77.2, 39.6, 0.15),
  den(84.8, 42.4, 0.75),
  { v: "suong", x: 57, y: 88, mo: 0.8, troi: [12, 25, 0], mat: 5 },
  { v: "suong", x: 83, y: 87.6, mo: 0.8, troi: [10, 29, 0.5], mat: 5 },
  { v: "suong", x: 80, y: 43, mo: 0.6, troi: [14, 31, 0.3], mat: 5 },
];
