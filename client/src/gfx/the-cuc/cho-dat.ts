/**
 * Chỗ đặt bóng trăng máu, đồ lễ hội và dấu báo thú triều (#3495; hình duyệt KC-38, KC-40, KC-41). Đơn vị là Ô bản đồ, điểm chân của hình. Đặt tay theo từng trấn; chỉ là hình, không chặn đường.
 * Sự kiện mới ở bản đồ khác phải thêm một mục ở đây (test đỏ nếu thiếu).
 */
import type { TheCucMsg } from "@tien-gioi/shared";
import type { TenTo } from "./to-hinh";

export interface VatDat {
  to: TenTo;
  x: number;
  y: number;
  /** `dat` sát đất, `nuoc` trên mặt nước, `cao` bay trên đầu; bỏ trống = đứng, che nhau theo chân. */
  lop?: "dat" | "nuoc" | "cao";
}
/** Quầng đèn: tâm (ô) và bán kính (px). */
export type Quang = readonly [x: number, y: number, r: number];
export interface BoDat {
  vat: readonly VatDat[];
  quang: readonly Quang[];
}

type XY = readonly [number, number];
const v = (to: TenTo, ds: readonly XY[], lop?: VatDat["lop"]): VatDat[] =>
  ds.map(([x, y]) => ({ to, x, y, ...(lop && { lop }) }));
const HOA = ["hoa-dang", "hoa-dang-vang", "hoa-dang-lam"] as const;

function leHoi(o: { day: readonly XY[]; thap: readonly XY[]; trong: readonly XY[]; co: readonly XY[]; hoa: readonly XY[]; den: readonly XY[] }): BoDat {
  return {
    vat: [
      ...v("day-den", o.day),
      ...v("thap-den", o.thap),
      ...v("trong-hoi", o.trong),
      ...v("co-hoi", o.co),
      ...o.hoa.flatMap((p, i) => v(HOA[i % HOA.length]!, [p], "nuoc")),
      ...v("thien-dang", o.den, "cao"),
    ],
    quang: [
      ...o.day.map(([x, y]): Quang => [x, y - 3, 110]),
      ...o.thap.map(([x, y]): Quang => [x, y - 3, 190]),
      ...o.hoa.map(([x, y]): Quang => [x, y - 0.4, 34]),
      ...o.den.map(([x, y]): Quang => [x, y - 0.8, 46]),
    ],
  };
} // prettier-ignore

export const CHO_DAT: Readonly<Record<string, BoDat>> = {
  "le_hoi:lac_ha": leHoi({
    day: [[48, 42.2], [48, 53.6]],
    thap: [[47.9, 50.6]],
    trong: [[43.8, 50]],
    co: [[45.1, 45.1], [50.2, 44.8], [45.3, 50.8], [51.6, 52.6]],
    hoa: [[58, 53.4], [59.6, 54.6], [57.3, 56.2], [61.2, 56], [59.2, 57.6], [62.8, 54.6], [58.2, 45.4], [58.6, 43.6]],
    den: [[41, 43.6], [53.6, 42.4], [56.2, 47.4], [61.6, 45], [63.4, 49.6], [44, 47.2]],
  }),
  "le_hoi:uy_van": leHoi({
    day: [[64, 87.9]],
    thap: [[70, 98.8]],
    trong: [[58.4, 98.6]],
    co: [[60.6, 95], [67.4, 95], [60.6, 100.4], [67.4, 100.4]],
    hoa: [[39.4, 81.6], [41.6, 83.2], [38.6, 84.2], [42.4, 80.4], [81.4, 82.4], [82.2, 78.2]],
    den: [[55.4, 89], [60.4, 84.6], [68, 91.6], [73, 96.4], [54, 97], [64, 103]],
  }),
  // Bóng trăng máu: mỗi hồ một bóng, xa nhau để không bao giờ thấy hai mặt trăng cùng lúc
  "huyet_nguyet:hac_phong": {
    vat: v("trang-nuoc", [[85, 68.1], [29, 17.1]], "nuoc"),
    quang: [],
  },
  "thu_trieu:lac_ha": {
    vat: [
      ...v("phong-hoa-dai", [[43, 62.6]]),
      ...v("co-bao", [[46.2, 62.4], [52.4, 62.4], [23.6, 50.6], [22.9, 54.1], [68.4, 46], [68.4, 50.6]]),
      ...v("cu-ma", [[41.6, 65], [46, 65], [21.4, 50.8], [21.4, 55.6], [70.6, 46], [70.6, 51]]),
      ...v("dau-chan", [[50.2, 67.6], [43.6, 68.4], [18.6, 53.6], [73.4, 48.8]], "dat"),
    ],
    quang: [],
  },
}; // prettier-ignore

/** Đồ cần bày ở bản đồ `mapId`. Đài lửa và cờ dựng từ lúc BÁO TRƯỚC thú triều; đồ lễ chỉ khi lễ đang mở. */
export function boDatCan(msg: TheCucMsg, mapId: string): string | null {
  if (!msg || msg.mapId !== mapId) return null;
  if (msg.phase !== "dang_dien" && msg.loai !== "thu_trieu") return null;
  const khoa = `${msg.loai}:${mapId}`;
  return Object.hasOwn(CHO_DAT, khoa) ? khoa : null;
}
