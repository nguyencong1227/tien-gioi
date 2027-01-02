// Bảng HUD mờ đi khi mục tiêu / trùm / vật phẩm đang nhắm nằm dưới nó (mục 149.4, #3868). Chỉ mờ BẢNG, không mờ nút rời; bảng vẫn bấm được.
import type { HudBox } from "./gfx/scale";

const PANEL_IDS = [
  "hud",
  "party-panel",
  "quest-tracker",
  "minimap-wrap",
  "chat",
  "dungeon-hud",
  "duel-hud",
] as const;
const DIM_CLASS = "mo-vi-che";
/** Bảng đang mờ chỉ rõ lại khi vật đã cách mép từng này px: vật đứng ngay mép không làm bảng nhấp nháy. */
const RELEASE_GAP = 10;
/** Chạm mép chưa quá số px này thì chưa tính là bị che. */
const SLACK = 4;

export function coversAny(panel: HudBox, things: readonly HudBox[], dimmed: boolean): boolean {
  const grow = dimmed ? RELEASE_GAP : -SLACK;
  return things.some(
    (t) =>
      t.left < panel.right + grow &&
      t.right > panel.left - grow &&
      t.top < panel.bottom + grow &&
      t.bottom > panel.top - grow,
  );
}

/** Đặt / gỡ lớp mờ theo hộp (CSS px) của những vật đang nhắm. Không có vật nào thì không đo DOM. */
export function dimPanelsOver(doc: Document, things: readonly HudBox[]): void {
  for (const id of PANEL_IDS) {
    const el = doc.getElementById(id);
    if (!el) continue;
    const dimmed = el.classList.contains(DIM_CLASS);
    let on = false;
    if (things.length) {
      const r = el.getBoundingClientRect();
      on = r.width > 0 && r.height > 0 && coversAny(r, things, dimmed);
    }
    if (on !== dimmed) el.classList.toggle(DIM_CLASS, on);
  }
}
