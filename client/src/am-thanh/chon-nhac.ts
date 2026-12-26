/** Chọn nhạc nền + lớp môi trường theo bản đồ và tình huống (QUYET_DINH_M3 mục 111.3). Lớp THUẦN. */
import type { AmbId, MusicId } from "./danh-muc";

export interface AudioScene {
  mapId: string;
  /** `MapDef.kind` (bản đồ thường: vắng) */
  kind?: string;
  inTown: boolean;
  /** Có trùm trong tầm thanh trùm */
  boss: boolean;
  duel: boolean;
  /** Đang ở Vô Nhai Uyên */
  tower: boolean;
  /** Màn Hoàng Tuyền */
  limbo: boolean;
  /** Bảng tông môn đang mở */
  sect: boolean;
}

/** Hết trùm / hết trận thì giữ nhạc giao chiến thêm chừng này (ms): chạy ra vào tầm trùm không làm nhạc nhảy qua lại. */
export const COMBAT_HOLD_MS = 6000;

/** Bản đồ mà NGOÀI TRẤN có lớp tiếng đêm: vùng tối, rừng rậm, đầm lầy. */
const NIGHT_MAPS: ReadonlySet<string> = new Set([
  "am_suong",
  "u_hon_dien",
  "ho_lam_hai",
  "ma_xa_hoang",
  "u_hung_linh",
]);

export const isCombat = (s: AudioScene): boolean =>
  !s.limbo && (s.duel || s.boss || s.kind === "arena");

export function pickMusic(s: AudioScene, combatHeld = false): MusicId {
  if (s.limbo) return "abyss";
  if (isCombat(s) || combatHeld) return "combat";
  if (s.tower || s.kind === "dungeon") return "abyss";
  if (s.sect || s.kind === "hidden") return "sect";
  return s.inTown ? "town" : "wild";
}

export function pickAmbience(s: AudioScene): AmbId | null {
  return !s.limbo && !s.inTown && NIGHT_MAPS.has(s.mapId) ? "night" : null;
}
