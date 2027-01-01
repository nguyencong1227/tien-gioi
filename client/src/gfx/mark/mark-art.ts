/**
 * Dấu nhiệm vụ trên đầu NPC (VT-08, VT-09) và quầng dưới đồ rơi theo độ hiếm (VT-10..14) (#2941; người dùng duyệt 25/12, mục 106). Phần THUẦN: dấu / bậc nào dùng tờ nào, neo ở đâu.
 * Tờ ở `assets/dau/` là bản sao byte-giống `docs/art/tu-lam/VT-xx/T.png` (`npm run cong -w client`; test canh). Tờ chưa về hay nạp lỗi: giữ chữ trên vòng tròn và vòng màu cũ.
 */
import type { NpcMarkerKind } from "../../npc-marker";
import { clampRarity } from "../fx/world-fx";

export interface MarkArt {
  id: string;
  w: number;
  h: number;
  /** Phần khung giữ trong bộ nhớ: `rows` hàng kể từ hàng `top` (quầng thấp bỏ hàng trống phía trên; tệp vẫn nguyên). */
  top: number;
  rows: number;
  /** Điểm neo trong khung: chân dấu, hoặc tâm vành quầng. */
  ax: number;
  ay: number;
  ms: number;
}

export const MARK_FRAMES = 8;

export const QUEST_ART: Readonly<Record<NpcMarkerKind, MarkArt>> = {
  "!": { id: "vt-08", w: 28, h: 38, top: 0, rows: 38, ax: 14, ay: 34, ms: 110 },
  "?": { id: "vt-09", w: 40, h: 44, top: 0, rows: 44, ax: 20, ay: 40, ms: 110 },
};

/** Quầng theo độ hiếm 0..4. */
export const HALO_ART: readonly MarkArt[] = (
  [
    [10, 47, 14],
    [11, 45, 18],
    [12, 25, 38],
    [13, 15, 49],
    [14, 3, 61],
  ] as const
).map(([n, top, rows]) => ({
  id: `vt-${n}`,
  w: 48,
  h: 68,
  top,
  rows,
  ax: 24,
  ay: 54,
  ms: 120,
}));

/** Chân dấu so với gốc NPC: ngay trên dòng tên (chữ 12 px ở -42). */
export const QUEST_MARK_Y = -49;
/** Tâm vành quầng so với gốc món đồ. */
export const HALO_Y = 4;

/** Bậc Thấp không vẽ quầng (vòng màu cũ cũng tắt ở bậc này). `nua` (bậc Thấp, Vừa): giữ nửa số khung, mỗi khung lâu gấp đôi nên tốc độ không đổi. */
export function marksToLoad(low: boolean, nua = low): { arts: readonly MarkArt[]; step: number } {
  const quest = Object.values(QUEST_ART);
  return { arts: low ? quest : [...quest, ...HALO_ART], step: nua ? 2 : 1 };
}

export function haloArt(rarity: number | undefined): MarkArt {
  return HALO_ART[clampRarity(rarity)]!;
}
