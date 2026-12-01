// Tuyến "đi qua cổng" tới sáu bản đồ chương 5-10 cho bộ chơi thử AI (#1469, QUYET_DINH_M3 mục 75): THUẦN (chỉ đọc `shared/`),
// test được không cần Chrome. Bộ chơi thử KHÔNG dịch chuyển tức thời giữa bản đồ: nhân vật được GIEO (hồ sơ lưu sẵn, như
// người chơi quay lại) ở cạnh cổng BẮC của bản đồ liền trước, rồi đi bộ bằng phím thật tới cổng, bấm F qua cổng và chơi
// tiếp ở bản đồ đích (cùng đường đi của người chơi thật: JOIN_WRONG_MAP -> vào đúng phòng, `travel`, `travelTo`).
import { getMap, MAPS, type PortalDef } from "@tien-gioi/shared";

/** Sáu bản đồ chương 5-10, theo thứ tự chương (khớp `docs/COT_TRUYEN.md`). */
export const CHAPTER_MAP_IDS = [
  "lang_hoang",
  "uy_van",
  "trieu_khu",
  "u_hon_dien",
  "kiem_trach",
  "thien_mon_ha",
] as const;
export type ChapterMapId = (typeof CHAPTER_MAP_IDS)[number];

export interface ChapterRoute {
  /** Bản đồ đích của chương. */
  mapId: string;
  /** Bản đồ liền trước (nơi gieo nhân vật). */
  fromMapId: string;
  /** Cổng ở bản đồ trước dẫn sang `mapId`. */
  fromPortal: PortalDef;
  /** Chỗ nhân vật được gieo: chỗ xuất hiện (`spawn`) của chính cổng đó, trong bản đồ trước. */
  seed: { x: number; y: number };
  /** Chỗ xuất hiện ở bản đồ đích sau khi qua cổng (`spawn` của cổng đối ứng). */
  arrive: { x: number; y: number };
  /** Tâm trạm an toàn của bản đồ đích (px). */
  town: { x: number; y: number };
}

/**
 * Tìm tuyến tới `mapId`: cổng ở một bản đồ KHÁC có `toMap === mapId` và cổng đối ứng (`toPortal`) có thật ở `mapId`.
 * `undefined` nếu `mapId` không phải bản đồ thường hoặc không có cổng nào dẫn tới (dữ liệu hỏng: test canh).
 */
export function chapterRoute(mapId: string): ChapterRoute | undefined {
  const dest = getMap(mapId);
  if (!dest) return undefined;
  for (const from of MAPS) {
    if (from.id === mapId) continue;
    for (const portal of from.portals ?? []) {
      if (portal.toMap !== mapId) continue;
      const back = dest.portal(portal.toPortal);
      if (!back) continue;
      return {
        mapId,
        fromMapId: from.id,
        fromPortal: portal,
        seed: { x: portal.spawn.x, y: portal.spawn.y },
        arrive: { x: back.spawn.x, y: back.spawn.y },
        town: { x: dest.townPx.x, y: dest.townPx.y },
      };
    }
  }
  return undefined;
}
