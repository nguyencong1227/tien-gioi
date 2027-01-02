// Ngự kiếm (mục 138.2, 140; `docs/THIET_KE_NGU_KIEM.md` mục 2-4): luật bay dùng CHUNG client và máy chủ để đoán trước khớp. Máy chủ quyết định mọi thứ; client chỉ gửi `fly {on}`.
import { TILE, type GameMap } from "./map";

/** Bay được từ Nguyên Anh (chỉ số trong `REALMS`). */
export const FLY_MIN_REALM = 4;
export const FLY_SPEED_MULT = 2;
/** px/giây */
export const FLY_SPEED_CAP = 440;
/** Vận cất cánh: đứng yên. */
export const FLY_TAKEOFF_MS = 1000;
/** Khựng sau khi đáp: đứng yên. */
export const FLY_LAND_MS = 400;
/** Lời nhắc khi làm việc dưới đất lúc còn vướng ngự kiếm (đang vận, đang bay, đang khựng sau khi đáp): client và máy chủ nói cùng một câu. */
export const FLY_BUSY_TEXT = "Chưa làm được khi đang ngự kiếm hoặc vừa đáp.";
/** Bị đánh hoặc vừa ra đòn trong quãng này thì không cất cánh được. */
export const FLY_COMBAT_LOCK_MS = 5000;
/** Số bước input dồn tối đa được chạy khi đang bay (đi bộ: nhiều hơn), để gửi dồn không nhảy qua vùng cấm. */
export const FLY_QUEUE_MAX = 5;

/** Tốc độ bay từ tốc độ đi HIỆN TẠI (đã gồm đồ, làm chậm, tăng tốc). */
export function flySpeed(walkSpeed: number): number {
  return Math.min(walkSpeed * FLY_SPEED_MULT, FLY_SPEED_CAP);
}

/** Ý định cất cánh (`on`) / đáp xuống. */
export const FLY_MSG = "fly";
export interface FlyRequest {
  on: boolean;
}

/** Client hỏi (lúc vào phòng) mình có được ngự kiếm không; máy chủ chỉ trả `ready` khi được, còn lại im lặng. */
export interface FlyAsk {
  ask: true;
}

export function isFlyAsk(raw: unknown): raw is FlyAsk {
  return (raw as { ask?: unknown } | null | undefined)?.ask === true;
}

/**
 * Máy chủ báo cho CHỦ (cùng tên tin `FLY_MSG`). `takeoff` / `land`: đứng yên trong `ms` (client đoán trước cũng phải đứng);
 * `cancel`: thôi vận cất cánh. Đang bay hay không đọc ở `Player.fly`.
 */
export type FlyNotice =
  | { kind: "ready" }
  | { kind: "takeoff"; ms: number }
  | { kind: "land"; ms: number }
  | { kind: "cancel" };

export function parseFlyNotice(raw: unknown): FlyNotice | undefined {
  const m = raw as { kind?: unknown; ms?: unknown } | null | undefined;
  if (m?.kind === "ready" || m?.kind === "cancel") return { kind: m.kind };
  if (m?.kind !== "takeoff" && m?.kind !== "land") return undefined;
  const max = m.kind === "takeoff" ? FLY_TAKEOFF_MS : FLY_LAND_MS;
  return typeof m.ms === "number" && m.ms > 0 && m.ms <= max
    ? { kind: m.kind, ms: m.ms }
    : undefined;
}

export function parseFlyRequest(raw: unknown): FlyRequest | undefined {
  const on = (raw as { on?: unknown } | null | undefined)?.on;
  return typeof on === "boolean" ? { on } : undefined;
}

/** Bản đồ có cho bay không: bí cảnh, tháp, đấu trường, vùng ẩn thì cấm. */
export function flyAllowedOn(map: GameMap): boolean {
  return (map.def.kind ?? "world") === "world";
}

/** Thân bán kính `r` tại (x, y) có cất cánh được không (chỉ xét bản đồ và chỗ đứng; cảnh giới, giao chiến do máy chủ xét). */
export function canTakeOffAt(map: GameMap, x: number, y: number, r: number): boolean {
  return flyAllowedOn(map) && !map.inSafe(x, y, r);
}

/**
 * Di chuyển khi bay: bỏ qua nước, cây, đá, nhà, vật đặt tay; chỉ chặn ở mép bản đồ và ranh khu an toàn (tách trục X/Y như `moveWithCollision`).
 * Đang ở sẵn trong khu an toàn thì vẫn bay RA được, không kẹt.
 */
export function flyMove(
  map: GameMap,
  x: number,
  y: number,
  dx: number,
  dy: number,
  r: number,
): { x: number; y: number } {
  const inside = map.inSafe(x, y, r);
  const blocked = (px: number, py: number) => !inside && map.inSafe(px, py, r);
  const clamp = (v: number, max: number) => Math.min(Math.max(v, r), max - r);
  let nx = clamp(x + dx, map.worldW);
  if (blocked(nx, y)) nx = x;
  let ny = clamp(y + dy, map.worldH);
  if (blocked(nx, ny)) ny = y;
  return { x: nx, y: ny };
}

const reachCache = new WeakMap<GameMap, Uint8Array>();

/** Ô đi bộ tới được từ trấn (loang 4 hướng), tính một lần mỗi bản đồ. */
function reachable(map: GameMap): Uint8Array {
  let seen = reachCache.get(map);
  if (seen) return seen;
  const { w, h, town } = map.def;
  seen = new Uint8Array(w * h);
  const queue: number[] = [];
  const visit = (tx: number, ty: number) => {
    if (tx < 0 || ty < 0 || tx >= w || ty >= h) return;
    const i = ty * w + tx;
    if (seen![i] || map.tileBlocked(tx, ty)) return;
    seen![i] = 1;
    queue.push(i);
  };
  visit(town.cx, town.cy);
  for (let k = 0; k < queue.length; k++) {
    const tx = queue[k]! % w;
    const ty = (queue[k]! - tx) / w;
    visit(tx + 1, ty);
    visit(tx - 1, ty);
    visit(tx, ty + 1);
    visit(tx, ty - 1);
  }
  reachCache.set(map, seen);
  return seen;
}

/**
 * Đáp được ở (x, y) không: thân không chạm ô / vật chặn, không trong khu an toàn, và chỗ đó đi bộ nối được về trấn
 * hoặc nằm trên một đảo bay khai ở `MapDef.flyIslands`. Đáp xuống ao kín giữa núi thì không đi về được nên cấm.
 */
export function canLandAt(map: GameMap, x: number, y: number, r: number): boolean {
  if (!flyAllowedOn(map) || map.inSafe(x, y, r) || map.circleBlocked(x, y, r)) return false;
  const tx = Math.floor(x / TILE);
  const ty = Math.floor(y / TILE);
  return (
    reachable(map)[ty * map.def.w + tx] === 1 ||
    (map.def.flyIslands?.some((q) => tx >= q.x && tx < q.x + q.w && ty >= q.y && ty < q.y + q.h) ??
      false)
  );
}
