// Bảng chọn đích dịch chuyển trong bản đồ (mục 131, shared/src/waypoint.ts). Máy chủ kiểm lại mọi thứ; đây chỉ hiện nút và gửi ý định.
import { WAYPOINT_USE_PX, type WaypointDef } from "@tien-gioi/shared";

export interface WaypointChoice {
  id: string;
  name: string;
  open: boolean;
}

/** Điểm ĐÃ MỞ mà (x, y) đang đứng cạnh (chỗ được đi từ đó); không có thì `undefined`. */
export function waypointHere(
  waypoints: readonly WaypointDef[],
  openIds: readonly string[],
  x: number,
  y: number,
): WaypointDef | undefined {
  return waypoints.find(
    (p) => openIds.includes(p.id) && Math.hypot(x - p.x, y - p.y) <= WAYPOINT_USE_PX,
  );
}

/** Mọi đích trừ điểm đang đứng. */
export function waypointChoices(
  waypoints: readonly WaypointDef[],
  openIds: readonly string[],
  hereId: string,
): WaypointChoice[] {
  return waypoints
    .filter((p) => p.id !== hereId)
    .map((p) => ({ id: p.id, name: p.name, open: openIds.includes(p.id) }));
}

/** Vẽ các đích vào `list`; điểm chưa mở hiện mờ, không bấm được. */
export function renderWaypointList(
  list: HTMLElement,
  choices: readonly WaypointChoice[],
  onPick: (id: string) => void,
): void {
  list.replaceChildren(
    ...choices.map((c) => {
      const b = list.ownerDocument.createElement("button");
      b.type = "button";
      b.className = "tvl-btn " + (c.open ? "go" : "stay");
      b.textContent = c.open ? c.name : `${c.name} (chưa mở)`;
      b.disabled = !c.open;
      if (c.open) b.addEventListener("click", () => onPick(c.id));
      return b;
    }),
  );
}
