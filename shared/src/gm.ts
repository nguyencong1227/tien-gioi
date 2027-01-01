// Quyền GM để thử game (QUYET_DINH_M3 mục 141): hợp đồng tin nhắn. Mọi lệnh CHỈ tác động lên chính nhân vật GM.
// Quyền do máy chủ quyết theo ID tài khoản (`GM_ACCOUNTS`) và kiểm ở TỪNG lệnh; client không gửi cờ quyền nào.
// Client biết mình là GM khi nhận `gmState` (chỉ gửi cho GM). Gõ `/gm ...` trong chat đi qua cùng bộ phân tích (`parseGmChat`).
// Bộ phân tích ở đây chỉ kiểm HÌNH DẠNG; id có thật, khoảng cách, điều kiện do máy chủ kiểm.
import { REALMS } from "./realms";
import { TOWER_FLOORS } from "./tower";

export const GM_MSG = {
  /** client -> máy chủ: `GmCommand` */
  cmd: "gm",
  /** máy chủ -> riêng GM: `GmStateMsg` (lúc vào phòng và sau mỗi lệnh đổi trạng thái) */
  state: "gmState",
  /** máy chủ -> riêng GM: `GmResultMsg` */
  result: "gmResult",
} as const;

export const GM_COIN_MAX = 1_000_000_000;
export const GM_QTY_MAX = 999;
export const GM_SPAWN_MAX = 5;

export interface GmStateMsg {
  /** Bất tử đang bật (mặc định tắt) */
  god: boolean;
  /** Có bản chụp nhân vật để trả về */
  snapshot: boolean;
}

export interface GmResultMsg {
  ok: boolean;
  text: string;
}

/** Điểm đến trong một bản đồ; bỏ trống = chỗ vào mặc định (trấn). */
export type GmPlace =
  { kind: "point"; x: number; y: number } | { kind: "npc" | "boss" | "portal"; id: string };

export type GmCommand =
  | { op: "realm"; realm: number; tier: number; exp?: number }
  | { op: "coin"; amount: number }
  | { op: "give"; itemId: string; qty: number }
  | { op: "cosmetic"; id: string }
  | { op: "skills" }
  | { op: "goto"; mapId: string; at?: GmPlace }
  | { op: "dungeon"; id: string }
  | { op: "tower"; npcId: string; floor: number }
  | { op: "god"; on: boolean }
  | { op: "heal" }
  | { op: "spawn"; monsterId: string; count: number }
  | { op: "kyngo"; eventId?: string }
  | { op: "ambush" }
  | { op: "questStep" }
  | { op: "questJump"; questId: string }
  | { op: "snapshot" }
  | { op: "restore" };

export type GmOp = GmCommand["op"];

const ID_RE = /^[a-z0-9_]{1,64}$/;
const isId = (v: unknown): v is string => typeof v === "string" && ID_RE.test(v);
const isInt = (v: unknown, min: number, max: number): v is number =>
  typeof v === "number" && Number.isInteger(v) && v >= min && v <= max;

function parsePlace(raw: unknown): GmPlace | null {
  if (typeof raw !== "object" || raw === null) return null;
  const r = raw as Record<string, unknown>;
  if (r.kind === "point")
    return isInt(r.x, 0, 1_000_000) && isInt(r.y, 0, 1_000_000)
      ? { kind: "point", x: r.x, y: r.y }
      : null;
  if (r.kind !== "npc" && r.kind !== "boss" && r.kind !== "portal") return null;
  return isId(r.id) ? { kind: r.kind, id: r.id } : null;
}

/** Làm sạch tin `gm` từ client; sai hình dạng trả `null`. Trường thừa bị bỏ. */
export function parseGmCommand(raw: unknown): GmCommand | null {
  if (typeof raw !== "object" || raw === null) return null;
  const r = raw as Record<string, unknown>;
  switch (r.op) {
    case "realm": {
      if (!isInt(r.realm, 0, REALMS.length - 1)) return null;
      if (!isInt(r.tier, 0, REALMS[r.realm]!.tiers.length - 1)) return null;
      if (r.exp === undefined) return { op: "realm", realm: r.realm, tier: r.tier };
      if (!isInt(r.exp, 0, Number.MAX_SAFE_INTEGER)) return null;
      return { op: "realm", realm: r.realm, tier: r.tier, exp: r.exp };
    }
    case "coin":
      return isInt(r.amount, 1, GM_COIN_MAX) ? { op: "coin", amount: r.amount } : null;
    case "give":
      return isId(r.itemId) && isInt(r.qty, 1, GM_QTY_MAX)
        ? { op: "give", itemId: r.itemId, qty: r.qty }
        : null;
    case "cosmetic":
      return isId(r.id) ? { op: "cosmetic", id: r.id } : null;
    case "goto": {
      if (!isId(r.mapId)) return null;
      if (r.at === undefined) return { op: "goto", mapId: r.mapId };
      const at = parsePlace(r.at);
      return at ? { op: "goto", mapId: r.mapId, at } : null;
    }
    case "dungeon":
      return isId(r.id) ? { op: "dungeon", id: r.id } : null;
    case "tower":
      return isId(r.npcId) && isInt(r.floor, 1, TOWER_FLOORS)
        ? { op: "tower", npcId: r.npcId, floor: r.floor }
        : null;
    case "god":
      return typeof r.on === "boolean" ? { op: "god", on: r.on } : null;
    case "spawn":
      return isId(r.monsterId) && isInt(r.count, 1, GM_SPAWN_MAX)
        ? { op: "spawn", monsterId: r.monsterId, count: r.count }
        : null;
    case "kyngo":
      if (r.eventId === undefined) return { op: "kyngo" };
      return isId(r.eventId) ? { op: "kyngo", eventId: r.eventId } : null;
    case "questJump":
      return isId(r.questId) ? { op: "questJump", questId: r.questId } : null;
    case "skills":
    case "heal":
    case "ambush":
    case "questStep":
    case "snapshot":
    case "restore":
      return { op: r.op };
    default:
      return null;
  }
}

/** Cú pháp gõ, một dòng mỗi lệnh (hiện khi gõ `/gm` trống hoặc sai). */
export const GM_HELP: readonly string[] = [
  "/gm realm <cảnh giới> [tầng] [tu vi]",
  "/gm coin <số>",
  "/gm give <mã vật phẩm> [số lượng]",
  "/gm cosmetic <mã ngoại trang>",
  "/gm skills",
  "/gm goto <mã bản đồ> [<x> <y> | npc|boss|portal <mã>]",
  "/gm dungeon <mã bí cảnh>",
  "/gm tower <mã thủ môn> <tầng>",
  "/gm god on|off",
  "/gm heal",
  "/gm spawn <mã quái> [số con]",
  "/gm kyngo [mã sự kiện]",
  "/gm ambush",
  "/gm quest done | jump <mã nhiệm vụ>",
  "/gm snapshot | restore",
];

/** Dòng chat có phải lệnh GM không (`/gm` đứng riêng hoặc theo sau bằng khoảng trắng). */
export function isGmChat(text: string): boolean {
  return /^\/gm(\s|$)/.test(text);
}

/** Phân tích dòng `/gm ...`; không phải lệnh GM hoặc sai cú pháp trả `null`. */
export function parseGmChat(text: string): GmCommand | null {
  if (!isGmChat(text)) return null;
  const [, verb, ...args] = text.trim().split(/\s+/);
  const num = (s: string | undefined, fallback?: number) =>
    s === undefined ? fallback : /^\d{1,16}$/.test(s) ? Number(s) : NaN;
  const max = (n: number) => args.length <= n;
  const build = (): unknown => {
    switch (verb) {
      case "realm":
        return (
          max(3) && { op: verb, realm: num(args[0]), tier: num(args[1], 0), exp: num(args[2]) }
        );
      case "coin":
        return max(1) && { op: verb, amount: num(args[0]) };
      case "give":
        return max(2) && { op: verb, itemId: args[0], qty: num(args[1], 1) };
      case "cosmetic":
      case "dungeon":
        return max(1) && { op: verb, id: args[0] };
      case "goto": {
        const [mapId, a, b] = args;
        if (a === undefined) return { op: verb, mapId };
        if (!max(3)) return null;
        const at =
          a === "npc" || a === "boss" || a === "portal"
            ? { kind: a, id: b }
            : { kind: "point", x: num(a), y: num(b) };
        return { op: verb, mapId, at };
      }
      case "tower":
        return max(2) && { op: verb, npcId: args[0], floor: num(args[1]) };
      case "god":
        return (
          max(1) && (args[0] === "on" || args[0] === "off") && { op: verb, on: args[0] === "on" }
        );
      case "spawn":
        return max(2) && { op: verb, monsterId: args[0], count: num(args[1], 1) };
      case "kyngo":
        return max(1) && { op: verb, eventId: args[0] };
      case "quest":
        if (args[0] === "done") return max(1) && { op: "questStep" };
        return args[0] === "jump" && max(2) && { op: "questJump", questId: args[1] };
      case "skills":
      case "heal":
      case "ambush":
      case "snapshot":
      case "restore":
        return max(0) && { op: verb };
      default:
        return null;
    }
  };
  return parseGmCommand(build());
}
