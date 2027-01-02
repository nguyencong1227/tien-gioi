// Ngự kiếm phía máy chủ (mục 138.2, 140; `docs/THIET_KE_NGU_KIEM.md`): cất, đáp, chặn hành động khi đang bay. Di chuyển ở `movement.ts`, luật chung ở `shared/flight.ts`.
import {
  DUEL_MSG,
  FLY_COMBAT_LOCK_MS,
  FLY_LAND_MS,
  FLY_MIN_REALM,
  FLY_TAKEOFF_MS,
  PLAYER_RADIUS,
  SKILL_MSG,
  WAYPOINT_MSG,
  DUNGEON_MSG,
  TOWER_MSG,
  canLandAt,
  canTakeOffAt,
  isFlyAsk,
  parseFlyRequest,
} from "@tien-gioi/shared";
import type { Player } from "../schema";
import type { PlayerCtrl, World } from "../world";
import { flagMode } from "./flag-mode";
import { isGmAccount } from "./gm-guard";
import { gmEnter } from "./gm-prepare";
import { syncPublicPos } from "./movement";

export interface FlightRuntime {
  /** `NGU_KIEM=gm` (mục 145): chỉ tài khoản GM cất cánh được. */
  gmOnly?: boolean;
}

/** Cờ `NGU_KIEM` (`on` | `gm`), mặc định TẮT. Bật cho mọi người ở bản thật cần người dùng đồng ý riêng. */
export function flightRuntimeOf(env: NodeJS.ProcessEnv): FlightRuntime | undefined {
  const mode = flagMode(env.NGU_KIEM);
  if (mode === "off") return undefined;
  return mode === "gm" ? { gmOnly: true } : {};
}

/** Tin nhắn là một đòn đánh: đang ở đất thì ghi mốc để khoá cất cánh. */
const ATTACKS: ReadonlySet<string> = new Set(["attack", "skill", SKILL_MSG.cast]);
/** Tin bị bỏ khi đang vận cất cánh, đang bay hoặc đang khựng sau khi đáp. */
const GROUNDED_ONLY: ReadonlySet<string> = new Set([
  ...ATTACKS,
  "meditate",
  "breakthrough",
  "pickup",
  "talk",
  "questAccept",
  "questTurnIn",
  "trade",
  "craft",
  "buy",
  "sell",
  "travel",
  WAYPOINT_MSG.go,
  DUNGEON_MSG.open,
  DUNGEON_MSG.enter,
  TOWER_MSG.enter,
  DUEL_MSG.challenge,
  DUEL_MSG.accept,
]);

const airborne = (p: Player, c: PlayerCtrl) =>
  p.fly || c.flyAt !== undefined || c.flyLandUntil !== undefined;

/** Gọi trước mọi tin của người chơi. `true` = bỏ qua tin này. Tính năng tắt thì không làm gì. */
export function flightGate(w: World, sid: string, type: string): boolean {
  if (w.flight === undefined || !GROUNDED_ONLY.has(type)) return false;
  const p = w.state.players.get(sid);
  const c = w.ctrl.get(sid);
  if (!p || !c) return false;
  if (airborne(p, c)) {
    // bảng mở sẵn lúc cất cánh (cửa hàng, chế tạo, nhiệm vụ...) vẫn gửi được: báo lý do, không im lặng
    if (w.now >= (c.flyWarnAt ?? 0)) {
      c.flyWarnAt = w.now + 1500;
      say(w, sid, "Đang ngự kiếm, đáp xuống đã.");
    }
    return true;
  }
  if (ATTACKS.has(type)) c.flyActAt = w.now;
  return false;
}

const say = (w: World, sid: string, text: string) => w.events.toast(sid, { text, tone: "bad" });

export function onFly(w: World, sid: string, raw: unknown): void {
  if (!w.flight) return;
  if (isFlyAsk(raw)) {
    // trả lời cả khi đang trọng thương / mở hộp thoại: client chỉ hỏi lúc vào phòng.
    // `ready` chỉ xét cờ và quyền GM (`gm`), KHÔNG xét cảnh giới: client tự so `Player.realm`. Hỏi không tính là dùng tính năng
    const c = w.ctrl.get(sid);
    if (c && (!w.flight.gmOnly || isGmAccount(w, c))) w.events.fly(sid, { kind: "ready" });
    return;
  }
  const req = parseFlyRequest(raw);
  const r = w.ready(sid);
  if (!req || !r) return;
  const { p, c } = r;
  if (!req.on) return land(w, sid, p, c);
  if (!w.flight.gmOnly) return takeOff(w, sid, p, c);
  if (!isGmAccount(w, c)) return; // người thường: y như cờ tắt
  gmEnter(w, sid, c, () => takeOff(w, sid, p, c));
}

function takeOff(w: World, sid: string, p: Player, c: PlayerCtrl): void {
  if (airborne(p, c) || p.dead) return;
  if (p.realm < FLY_MIN_REALM) return say(w, sid, "Từ Nguyên Anh mới ngự kiếm được.");
  if (c.stunned || w.duels.has(sid) || c.ambush?.offer !== undefined)
    return say(w, sid, "Lúc này không ngự kiếm được.");
  const fought = Math.max(c.lastHitAt, c.flyActAt ?? 0);
  if (fought > 0 && w.now - fought < FLY_COMBAT_LOCK_MS)
    return say(w, sid, "Đang giao chiến, chưa ngự kiếm được.");
  if (!canTakeOffAt(w.map, p.x, p.y, PLAYER_RADIUS)) return say(w, sid, "Chỗ này cấm ngự kiếm.");
  c.flyAt = w.now + FLY_TAKEOFF_MS;
  p.meditating = false;
  w.events.fly(sid, { kind: "takeoff", ms: FLY_TAKEOFF_MS });
}

function land(w: World, sid: string, p: Player, c: PlayerCtrl): void {
  if (c.flyAt !== undefined) {
    c.flyAt = undefined; // huỷ khi đang vận
    w.events.fly(sid, { kind: "cancel" });
    return;
  }
  if (!p.fly) return;
  if (!canLandAt(w.map, p.x, p.y, PLAYER_RADIUS)) return say(w, sid, "Chỗ này không đáp được.");
  settle(w, sid, p, c);
}

function settle(w: World, sid: string, p: Player, c: PlayerCtrl): void {
  p.fly = false;
  c.flyLast = undefined;
  c.flyLandUntil = w.now + FLY_LAND_MS;
  w.events.fly(sid, { kind: "land", ms: FLY_LAND_MS });
}

/** Đòn vùng của trùm đánh rớt: đáp tại chỗ; chỗ đó không đáp được thì về điểm đáp cuối (không nhích tới trước). */
export function knockDown(w: World, sid: string, p: Player): void {
  const c = w.ctrl.get(sid);
  if (!c || !p.fly || c.gmGod) return; // bất tử thì đòn trượt, không rớt
  if (!canLandAt(w.map, p.x, p.y, PLAYER_RADIUS) && c.flyLast) {
    p.x = c.flyLast.x;
    p.y = c.flyLast.y;
    syncPublicPos(p);
  }
  settle(w, sid, p, c);
}

/** Mỗi tick, TRƯỚC khi áp input: kết thúc vận cất cánh / khựng đáp. Bị đánh hoặc choáng lúc đang vận thì huỷ. */
export function tickFlight(w: World, sid: string, p: Player, c: PlayerCtrl): void {
  if (c.flyLandUntil !== undefined && w.now >= c.flyLandUntil) c.flyLandUntil = undefined;
  if (c.flyAt === undefined) return;
  if (c.stunned || c.lastHitAt >= c.flyAt - FLY_TAKEOFF_MS) {
    c.flyAt = undefined;
    w.events.fly(sid, { kind: "cancel" });
    return say(w, sid, "Vận kiếm bị cắt ngang.");
  }
  if (w.now < c.flyAt) return;
  c.flyAt = undefined;
  p.fly = true;
  c.flyLast = { x: p.x, y: p.y };
}
