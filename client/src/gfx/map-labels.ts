/**
 * Nhãn chữ vẽ trên nền bản đồ theo LOẠI bản đồ (#1136): hàm THUẦN, không đụng Phaser (`WorldScene.buildMapVisuals` chỉ gọi).
 *
 * Đấu trường chặn đường (`kind: "arena"`) KHÔNG có khu an toàn (`GameMap.inTown` / `inSafe` luôn `false`: đứng ở "Chỗ Đứng" vẫn bị đánh) và không phải hang trùm của bí cảnh,
 * nên không được ghi "Khu an toàn" hay "Hang Yêu Vương" như bản đồ thường / bí cảnh.
 */
import type { MapDef } from "@tien-gioi/shared";

/** Hậu tố "khu an toàn" của dòng phụ dưới tên trấn / trạm. */
export const SAFE_ZONE_SUFFIX = " · Khu an toàn";
/** Tên hang trùm ở bí cảnh. */
export const DUNGEON_LAIR_LABEL = "Hang Yêu Vương";
/** Nhãn vòng chỗ kẻ chặn đường đứng lúc đầu ở đấu trường. */
export const ARENA_LAIR_LABEL = "Chỗ kẻ chặn đường";

type KindOnly = Pick<MapDef, "kind">;

/** Dòng phụ dưới tên trấn: "<tên> · Khu an toàn", riêng đấu trường (không có khu an toàn) chỉ ghi tên chỗ đứng. */
export function townSubLabel(def: KindOnly, townName: string): string {
  return def.kind === "arena" ? townName : `${townName}${SAFE_ZONE_SUFFIX}`;
}

/** Nhãn vòng hang / chỗ địch đứng: bí cảnh "Hang Yêu Vương", đấu trường "Chỗ kẻ chặn đường". */
export function lairLabel(def: KindOnly): string {
  return def.kind === "arena" ? ARENA_LAIR_LABEL : DUNGEON_LAIR_LABEL;
}
