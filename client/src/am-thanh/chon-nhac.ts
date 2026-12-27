/** Chọn nhạc nền theo bản đồ và tình huống (QUYET_DINH_M3 mục 111.3). Lớp THUẦN. */
import { TILE, type GameMap } from "@tien-gioi/shared";
import type { MusicId } from "./danh-muc";

export interface AudioScene {
  mapId: string;
  /** `MapDef.kind` (bản đồ thường: vắng) */
  kind?: string;
  inTown: boolean;
  /** Có trùm trong tầm thanh trùm */
  boss: boolean;
  /** Trùm đó đã sang giai đoạn cuối */
  bossLate?: boolean;
  duel: boolean;
  /** Đang ở Vô Nhai Uyên */
  tower: boolean;
  /** Màn Hoàng Tuyền */
  limbo: boolean;
  /** Bảng tông môn đang mở */
  sect: boolean;
  /** Đang hỏi đột phá, chờ kết quả, hoặc vừa đột phá xong */
  tribulation?: boolean;
}

/** Hết trùm / hết trận thì giữ nhạc giao chiến thêm chừng này (ms): chạy ra vào tầm trùm không làm nhạc nhảy qua lại. */
export const COMBAT_HOLD_MS = 6000;

/** Đột phá thành công thì giữ nhạc chừng này (ms). */
export const TRIBULATION_HOLD_MS = 45_000;

/** Ra khỏi mép trấn chừng này (px) mới coi là rời trấn. */
export const TOWN_LEAVE_PX = 5 * TILE;

/**
 * Trấn mà TAI đang nghe (id bản đồ, "" là ngoài trấn). Mép trấn gấp khúc theo tường và nhà: vào thì đổi ngay, ra phải cách mép
 * `TOWN_LEAVE_PX`, để đi dọc mép không làm nhạc và tiếng môi trường đổi qua đổi lại. `was`: kết quả lần trước.
 */
export const heardTown = (map: GameMap, x: number, y: number, was: string): string =>
  map.inTown(x, y, was === map.def.id ? TOWN_LEAVE_PX : 0) ? map.def.id : "";

export const isCombat = (s: AudioScene): boolean =>
  !s.limbo && (s.duel || s.boss || s.kind === "arena");

/** Danh mục có bản nhạc này không */
type Has = (id: string) => boolean;

/** Bản riêng của bản đồ nếu đã có, không thì bản chung. */
const ofMap = (has: Has, kind: "town" | "map", mapId: string, common: MusicId): MusicId => {
  const id = `${kind}_${mapId}`;
  return has(id) ? (id as MusicId) : common;
};

/** `held`: nhạc giao chiến vừa phát, còn trong thời gian giữ sau trận. */
export function pickMusic(s: AudioScene, has: Has, held: MusicId | null = null): MusicId {
  if (s.limbo) return "limbo";
  if (s.duel || s.kind === "arena") return "duel";
  if (s.boss) return s.bossLate ? "boss_late" : "boss";
  if (s.tribulation) return "tribulation";
  if (held) return held;
  if (s.tower) return "tower";
  if (s.kind === "dungeon") return "dungeon";
  if (s.sect || s.kind === "hidden") return "sect";
  return s.inTown ? ofMap(has, "town", s.mapId, "town") : ofMap(has, "map", s.mapId, "wild");
}
