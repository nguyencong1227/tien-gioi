/**
 * Cổng của nền tự nhiên (mục 100): phần DUY NHẤT nằm trong gói cảnh. Bộ vẽ, bảng màu và lớp mảnh (`ground-pack.ts`) là chunk riêng, chỉ tải khi bản đồ thật sự vẽ nền này.
 */

import type { Tier } from "../quality";

/** Bản đồ người dùng ĐÃ DUYỆT nền tự nhiên: đường người chơi vẽ nền này. Duyệt bản đồ nào thì thêm id vào đây. */
export const GROUND_APPROVED_MAPS: readonly string[] = [];

/**
 * Bậc nào giữ mảnh nền ở nửa độ phân giải: Thấp và Vừa (6,5 MB thay vì 25 MB, để chỗ cho kho hình chiêu dưới trần 80 MB của bậc Vừa).
 */
export const groundHalf = (tier: Tier): boolean => tier === "low" || tier === "mid";

/** Có xin nền tự nhiên cho vùng này không: `?diahinh=1` xem mọi vùng đã làm, `?diahinh=0` tắt, còn lại chỉ vùng đã duyệt. */
export function groundWanted(search: string, artId: string): boolean {
  const v = new URLSearchParams(search).get("diahinh");
  return v === "1" || (v !== "0" && GROUND_APPROVED_MAPS.includes(artId));
}

/** Người dùng đã duyệt nước động (#2886) chưa: duyệt thì đổi thành `true`. */
export const GROUND_WAVES_APPROVED: boolean = false;

let wavesSearch: string | undefined;
let wavesOn = false;

/** Có vẽ nước động không: `?songbo=1` xem trước, `?songbo=0` tắt; bậc Thấp và tuỳ chọn giảm chuyển động thì không bao giờ. */
export function wavesWanted(search: string, q: { tier: Tier; reducedMotion: boolean }): boolean {
  if (q.tier === "low" || q.reducedMotion) return false;
  // gọi mỗi khung hình: chỉ phân tích địa chỉ khi nó đổi
  if (search !== wavesSearch) {
    wavesSearch = search;
    const v = new URLSearchParams(search).get("songbo");
    wavesOn = v === "1" || (v !== "0" && GROUND_WAVES_APPROVED);
  }
  return wavesOn;
}

/**
 * Bí cảnh (`kind: "dungeon"`) không có gói hình riêng (#2885): khi vẽ nền tự nhiên thì mượn cây / đá / ô nền của vùng này, bảng màu nền vẫn là của bí cảnh.
 * Chưa duyệt thì KHÔNG mượn gì: bí cảnh giữ nguyên lớp ô cũ.
 */
const DUNGEON_ART: Readonly<Record<string, string>> = { bi_canh_linh_hu: "trieu_khu" };

export const dungeonMapArt = (
  mapId: string,
  search: string = typeof location === "undefined" ? "" : location.search,
): string | undefined =>
  Object.hasOwn(DUNGEON_ART, mapId) && groundWanted(search, mapId) ? DUNGEON_ART[mapId] : undefined;

/** Khoá bảng màu nền của bản đồ `mapId` đang lấy hình của `artId`: bí cảnh có bảng riêng, đấu trường dùng bảng của vùng gốc. */
export const groundIdOf = (mapId: string, artId: string): string =>
  Object.hasOwn(DUNGEON_ART, mapId) ? mapId : artId;
