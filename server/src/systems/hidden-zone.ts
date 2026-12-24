// Vùng ẩn (#2663, docs/THIET_KE_VUNG_AN.md): chọn chỗ đang mở và làm sạch chỗ quay về. Không `Math.random`, không ghi state.
import { createHmac } from "node:crypto";
import { MAPS, getMap, PLAYER_RADIUS } from "@tien-gioi/shared";
import type { HiddenZoneDef } from "../hidden/zones";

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
  if (x < 0 || y < 0 || x >= map.worldW || y >= map.worldH) return undefined;
  if (map.circleBlocked(x, y, PLAYER_RADIUS)) return undefined;
  return { mapId, x, y };
}
