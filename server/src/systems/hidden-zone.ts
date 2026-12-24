// Vùng ẩn (#2663, docs/THIET_KE_VUNG_AN.md): chọn chỗ đang mở và làm sạch chỗ quay về. Không `Math.random`, không ghi state.
import { createHmac } from "node:crypto";
import { MAPS, getMap, PLAYER_RADIUS } from "@tien-gioi/shared";
import type { Player } from "../schema";
import type { HiddenZoneDef } from "../hidden/zones";
import type { PlayerCtrl, World } from "../world";

/** Nhịp kiểm vị trí (tick): nửa giây, không cần mỗi tick. */
export const HIDDEN_CHECK_EVERY_TICKS = 10;
/** Vừa bị đánh trong khoảng này (ms) thì không chuyển (không lấy lối vào / ra làm chỗ trốn). */
export const HIDDEN_HURT_BLOCK_MS = 5000;
/** `mapId` gửi cho người khác thay cho vùng ẩn: không tra được bản đồ nên client hiện nhãn "không rõ". */
export const HIDDEN_PLACE_ID = "?";
export const HIDDEN_WARNING = "Sát khí nặng nề phía trước: gục ở nơi này cũng MẤT KIẾP.";

export type HiddenMove = { kind: "enter"; zone: HiddenZoneDef } | { kind: "exit" };

/** Khoá ngắn hơn chừng này coi như chưa đặt (dễ dò). */
export const HIDDEN_SECRET_MIN = 16;

/** Khoá từ `HIDDEN_ZONE_SECRET`; thiếu / quá ngắn thì `undefined` = tính năng TẮT (không ai vào được). KHÔNG ghi khoá vào log. */
export function hiddenSecret(
  env: Record<string, string | undefined> = process.env,
): string | undefined {
  const s = env.HIDDEN_ZONE_SECRET?.trim();
  return s && s.length >= HIDDEN_SECRET_MIN ? s : undefined;
}

/** Chỗ đang mở của `zone` ở thời điểm `now` (ms, giờ thật): `HMAC(khoá, id + kỳ)` chọn một ứng viên. */
export function openSpot(
  zone: HiddenZoneDef,
  secret: string | undefined,
  now: number,
): { x: number; y: number } | undefined {
  if (!secret || zone.candidates.length === 0 || !(zone.periodMs > 0)) return undefined;
  const period = Math.floor(now / zone.periodMs);
  const n = createHmac("sha256", secret).update(`${zone.id}:${period}`).digest().readUInt32BE(0);
  return zone.candidates[n % zone.candidates.length];
}

/** Chỗ quay về khi ra khỏi vùng ẩn (lưu trong hồ sơ nhân vật). */
export interface HiddenReturn {
  mapId: string;
  x: number;
  y: number;
}

/** Làm sạch `hiddenReturn` từ file lưu: chỉ bản đồ THƯỜNG, toạ độ hữu hạn, đứng được. Sai thì `undefined` (người gọi đưa về trấn Lạc Hà). */
export function sanitizeHiddenReturn(raw: unknown): HiddenReturn | undefined {
  if (typeof raw !== "object" || raw === null) return undefined;
  const { mapId, x, y } = raw as Record<string, unknown>;
  if (typeof mapId !== "string" || !MAPS.some((m) => m.id === mapId)) return undefined;
  if (typeof x !== "number" || typeof y !== "number" || !Number.isFinite(x) || !Number.isFinite(y))
    return undefined;
  const map = getMap(mapId)!;
  // ngoài bản đồ cũng tính là ô chặn (`tileAt` trả đá)
  if (map.circleBlocked(x, y, PLAYER_RADIUS)) return undefined;
  return { mapId, x, y };
}

/** Người này đang ở trạng thái được chuyển đi (sống, không thách đấu, không vừa bị đánh, không đang chuyển). */
function canMove(w: World, sid: string, p: Player, c: PlayerCtrl): boolean {
  return !(
    p.dead ||
    c.limbo ||
    c.travelling ||
    w.ghosts.has(sid) ||
    w.duels.has(sid) ||
    w.now - c.lastHitAt < HIDDEN_HURT_BLOCK_MS
  );
}

/**
 * Lối vào (bản đồ nguồn) và lối ra (vùng ẩn). Một điểm chỉ kích hoạt khi người đó đã ở NGOÀI bán kính trước đó (`hiddenArmed`): ra khỏi vùng ẩn thì đứng đúng chỗ lối vào,
 * không bị chuyển vào lại ngay. Không ghi state (patch 0 byte), không `Math.random`. Không đủ điều kiện thì IM LẶNG. Phòng không có vùng thì thoát ngay.
 */
export function tickHiddenZones(w: World) {
  if (w.hiddenZones.length === 0 || !w.onHiddenMove || w.tick % HIDDEN_CHECK_EVERY_TICKS !== 0)
    return;
  const mapId = w.map.def.id;
  w.state.players.forEach((p, sid) => {
    const c = w.ctrl.get(sid);
    if (!c) return;
    let move: HiddenMove | undefined;
    let inside = false;
    for (const zone of w.hiddenZones) {
      if (zone.mapId === mapId) {
        if (!c.hiddenWarned && !p.dead && !w.map.inTown(p.x, p.y)) {
          c.hiddenWarned = true;
          w.events.toast(sid, { text: HIDDEN_WARNING, tone: "bad" });
        }
        if (Math.hypot(p.x - zone.exit.x, p.y - zone.exit.y) <= zone.exit.r) {
          inside = true;
          move = { kind: "exit" };
        }
      } else if (zone.sourceMapId === mapId) {
        const spot = openSpot(zone, w.hiddenSecret, w.now);
        if (spot && Math.hypot(p.x - spot.x, p.y - spot.y) <= zone.radius) {
          inside = true;
          if (p.realm >= zone.reqRealm) move = { kind: "enter", zone };
        }
      }
      if (move) break;
    }
    if (!inside) c.hiddenArmed = true;
    else if (move && c.hiddenArmed && canMove(w, sid, p, c)) {
      c.hiddenArmed = false;
      w.onHiddenMove!(sid, move);
    }
  });
}
