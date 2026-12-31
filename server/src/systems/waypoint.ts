// Dịch chuyển trong bản đồ (mục 131, shared/src/waypoint.ts): mở điểm khi đi tới gần, kiểm và thực hiện dịch chuyển.
import {
  PLAYER_RADIUS,
  WAYPOINT_CALM_MS,
  WAYPOINT_USE_PX,
  type WaypointDef,
} from "@tien-gioi/shared";
import type { Player } from "../schema";
import type { PlayerCtrl, World } from "../world";
import { forgetTarget } from "./monsters";
import { syncPublicPos } from "./movement";
import { isStunned } from "./status-rules";

/** Trụ của điểm đứng đúng tâm và che người: cho tới nơi lệch về phía nam (vẫn trên mặt bệ, trong tầm dùng). */
const ARRIVE_DY = 24;

/** Id đã lưu (hồ sơ cũ / sửa tay có thể chứa rác). */
function saved(c: PlayerCtrl): readonly string[] {
  const list: unknown = c.save.waypoints;
  return Array.isArray(list) ? list.filter((x): x is string => typeof x === "string") : [];
}

function isOpen(w: World, ids: readonly string[], p: WaypointDef): boolean {
  return w.map.inTown(p.x, p.y) || ids.includes(p.id);
}

const near = (p: Player, at: WaypointDef) => Math.hypot(p.x - at.x, p.y - at.y) <= WAYPOINT_USE_PX;

/** Gửi cho chủ danh sách điểm đã mở ở bản đồ này (bản đồ không có điểm nào thì không gửi). */
export function sendWaypoints(w: World, sid: string): void {
  const c = w.ctrl.get(sid);
  if (!c || w.map.waypoints.length === 0) return;
  const ids = saved(c);
  w.events.waypoints(sid, {
    ids: w.map.waypoints.filter((p) => isOpen(w, ids, p)).map((p) => p.id),
  });
}

/** Mỗi tick cho người còn sống: tới gần điểm chưa mở thì mở và báo. */
export function discoverWaypoints(w: World, sid: string, p: Player, c: PlayerCtrl): void {
  for (const at of w.map.waypoints) {
    if (!near(p, at) || isOpen(w, saved(c), at)) continue;
    c.save.waypoints = [...saved(c), at.id];
    w.events.toast(sid, { text: `Đã mở điểm dịch chuyển: ${at.name}.`, tone: "good" });
    sendWaypoints(w, sid);
  }
}

/** Đi tới điểm `id` (id đến từ client). Trả `true` nếu đã dịch chuyển; tin rác bị bỏ qua im lặng. */
export function useWaypoint(w: World, sid: string, id: unknown): boolean {
  const r = w.ready(sid);
  const to = w.map.waypoint(id);
  if (!r || !to || r.c.travelling) return false;
  const { p, c } = r;
  const deny = (text: string) => {
    w.events.toast(sid, { text, tone: "bad" });
    return false;
  };
  if (w.duels.has(sid)) return deny("Đang thách đấu, chưa dịch chuyển được.");
  if (c.windup !== undefined || (c.st !== undefined && isStunned(c.st, w.now)))
    return deny("Lúc này chưa dịch chuyển được.");
  const ids = saved(c);
  if (!w.map.waypoints.some((at) => near(p, at) && isOpen(w, ids, at)))
    return deny("Phải đứng ở một điểm dịch chuyển đã mở.");
  if (!isOpen(w, ids, to)) return deny("Chưa mở điểm này, hãy đi bộ tới đó một lần.");
  if (near(p, to)) return false;
  const wait = Math.max(c.lastHitAt, c.lastDealtAt ?? -Infinity) + WAYPOINT_CALM_MS - w.now;
  if (wait > 0) return deny(`Còn giao chiến, ${Math.ceil(wait / 1000)} giây nữa mới dịch chuyển.`);
  p.x = to.x;
  const south = to.y + ARRIVE_DY;
  p.y = w.map.circleBlocked(to.x, south, PLAYER_RADIUS) ? to.y : south;
  syncPublicPos(p); // dịch chuyển tức thời: người khác thấy ngay
  p.meditating = false;
  c.inputs.length = 0;
  forgetTarget(w, sid);
  return true;
}
