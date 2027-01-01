// Bảng nút GM (QUYET_DINH_M3 mục 141, hợp đồng `shared/src/gm.ts`): lớp THUẦN (không DOM) dựng lệnh từ giá trị các ô nhập, xác nhận hai lần bấm cho lệnh mạnh,
// làm sạch tin của máy chủ. Quyền do MÁY CHỦ quyết ở từng lệnh: client chỉ hiện bảng khi nhận `gmState` và KHÔNG tự suy ra quyền; bộ dựng ở đây chỉ lo HÌNH DẠNG
// (cuối cùng luôn qua `parseGmCommand` của shared nên lệnh gửi đi là lệnh máy chủ chấp nhận về dạng). Không ghi ID / tên đăng nhập thật vào mã (repo PUBLIC).
import {
  COSMETICS,
  DUNGEONS,
  KY_NGO_EVENTS,
  MAPS,
  MONSTERS,
  NPC_BY_ID,
  QUESTS,
  REALMS,
  TOWER_NPCS,
  parseGmCommand,
  type GmCommand,
  type GmOp,
  type GmResultMsg,
  type GmStateMsg,
} from "@tien-gioi/shared";

export interface GmOption {
  value: string;
  label: string;
}

/** Chữ kết quả dài nhất giữ lại (máy chủ gửi chữ ngắn; kẹp để tin lạ không phình giao diện). */
export const GM_RESULT_TEXT_MAX = 200;

/** Làm sạch tin `gmState`: chỉ nhận đúng hai cờ boolean; sai dạng -> `null` (bảng KHÔNG hiện). */
export function parseGmState(raw: unknown): GmStateMsg | null {
  if (raw === null || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.god !== "boolean" || typeof r.snapshot !== "boolean") return null;
  return { god: r.god, snapshot: r.snapshot };
}

/** Làm sạch tin `gmResult`: `ok` boolean + chữ (kẹp độ dài); sai dạng -> `null`. */
export function parseGmResult(raw: unknown): GmResultMsg | null {
  if (raw === null || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.ok !== "boolean" || typeof r.text !== "string") return null;
  return { ok: r.ok, text: r.text.slice(0, GM_RESULT_TEXT_MAX) };
}

/** Chữ trên nút chip: trạng thái bất tử LUÔN thấy được (mặc định TẮT để còn thử luật chết = mất kiếp). */
export function gmChipText(state: GmStateMsg): string {
  return `GM · Bất tử ${state.god ? "BẬT" : "TẮT"}`;
}

/** Lệnh đổi mạnh phải bấm hai lần (đặt cảnh giới có thể hạ tiến độ, trả về bản chụp ghi đè nhân vật hiện tại). */
export const GM_CONFIRM_OPS: ReadonlySet<GmOp> = new Set<GmOp>(["realm", "restore"]);

/** Sau lần bấm đầu, lần bấm thứ hai phải tới trong chừng này ms mới tính là xác nhận. */
export const GM_CONFIRM_MS = 4000;

/** Xác nhận hai lần bấm: lần đầu "lên cò", lần hai (cùng khoá, trong hạn) mới gửi; bấm nút khác / hết hạn thì bắt đầu lại. */
export class GmConfirm {
  private key = "";
  private at = 0;

  /** `true` = đây là lần xác nhận (gửi đi); `false` = vừa lên cò (hiện "Bấm lại để xác nhận"). */
  press(key: string, now: number): boolean {
    if (this.armed(key, now)) {
      this.reset();
      return true;
    }
    this.key = key;
    this.at = now;
    return false;
  }

  /** Nút `key` đang chờ xác nhận tại `now`? (đồng hồ lùi / hỏng coi là hết hạn: an toàn, không gửi nhầm) */
  armed(key: string, now: number): boolean {
    const dt = now - this.at;
    return this.key === key && Number.isFinite(dt) && dt >= 0 && dt < GM_CONFIRM_MS;
  }

  reset(): void {
    this.key = "";
    this.at = 0;
  }
}

/* ---------- danh sách cho ô chọn (lấy từ bảng dữ liệu của shared, không chép tay) ---------- */

const opt = (value: string, label: string): GmOption => ({ value, label });

export const gmRealmOptions = (): GmOption[] => REALMS.map((r, i) => opt(String(i), r.name));

/** Bậc nhỏ của một cảnh giới (Phàm Nhân chỉ có một bậc không tên: nhãn "—"). */
export function gmTierOptions(realm: number): GmOption[] {
  const tiers = REALMS[realm]?.tiers ?? [];
  return tiers.map((t, i) => opt(String(i), t || "—"));
}

export const gmMapOptions = (): GmOption[] => MAPS.map((m) => opt(m.id, m.name));
export const gmDungeonOptions = (): GmOption[] => DUNGEONS.map((d) => opt(d.id, d.name));
export const gmTowerOptions = (): GmOption[] =>
  TOWER_NPCS.map((id) => opt(id, NPC_BY_ID[id]?.name ?? id));
export const gmMonsterOptions = (): GmOption[] => MONSTERS.map((m) => opt(m.id, m.name));
export const gmQuestOptions = (): GmOption[] => QUESTS.map((q) => opt(q.id, q.title));
export const gmKyNgoOptions = (): GmOption[] => KY_NGO_EVENTS.map((e) => opt(e.id, e.title));
export const gmCosmeticOptions = (): GmOption[] => COSMETICS.map((c) => opt(c.id, c.name));

/** Các số Linh thạch cấp nhanh (mọi số đều <= `GM_COIN_MAX`). */
export const GM_COIN_PRESETS: readonly number[] = [1_000, 100_000, 10_000_000, 1_000_000_000];

/* ---------- dựng lệnh từ giá trị ô nhập (chuỗi) ---------- */

/** Số nguyên không dấu <= 16 chữ số (như `parseGmChat`); rỗng hoặc sai -> NaN (bị `parseGmCommand` từ chối). */
const num = (s: string): number => (/^\d{1,16}$/.test(s.trim()) ? Number(s.trim()) : Number.NaN);
/** Mã: cắt khoảng trắng, về chữ thường (người gõ hay viết hoa). */
const id = (s: string): string => s.trim().toLowerCase();

export type GmPlaceKind = "town" | "point" | "npc" | "boss" | "portal";

export const gmCmd = {
  /** `exp` để trống = giữ tu vi mặc định của máy chủ. */
  realm: (realm: string, tier: string, exp: string): GmCommand | null =>
    parseGmCommand({
      op: "realm",
      realm: num(realm),
      tier: num(tier),
      ...(exp.trim() === "" ? {} : { exp: num(exp) }),
    }),
  coin: (amount: string): GmCommand | null => parseGmCommand({ op: "coin", amount: num(amount) }),
  give: (itemId: string, qty: string): GmCommand | null =>
    parseGmCommand({ op: "give", itemId: id(itemId), qty: qty.trim() === "" ? 1 : num(qty) }),
  cosmetic: (cosmeticId: string): GmCommand | null =>
    parseGmCommand({ op: "cosmetic", id: id(cosmeticId) }),
  /** `town` = chỗ vào mặc định (không gửi `at`); `point` dùng `a` = x, `b` = y; còn lại `a` = mã NPC / trùm / cổng. */
  goto: (mapId: string, kind: GmPlaceKind, a: string, b: string): GmCommand | null => {
    const at =
      kind === "town"
        ? undefined
        : kind === "point"
          ? { kind, x: num(a), y: num(b) }
          : { kind, id: id(a) };
    return parseGmCommand({ op: "goto", mapId: id(mapId), ...(at ? { at } : {}) });
  },
  dungeon: (dungeonId: string): GmCommand | null =>
    parseGmCommand({ op: "dungeon", id: id(dungeonId) }),
  tower: (npcId: string, floor: string): GmCommand | null =>
    parseGmCommand({ op: "tower", npcId: id(npcId), floor: num(floor) }),
  god: (on: boolean): GmCommand | null => parseGmCommand({ op: "god", on }),
  spawn: (monsterId: string, count: string): GmCommand | null =>
    parseGmCommand({
      op: "spawn",
      monsterId: id(monsterId),
      count: count.trim() === "" ? 1 : num(count),
    }),
  /** Mã sự kiện để trống = để máy chủ chọn. */
  kyngo: (eventId: string): GmCommand | null =>
    parseGmCommand(eventId.trim() === "" ? { op: "kyngo" } : { op: "kyngo", eventId: id(eventId) }),
  questJump: (questId: string): GmCommand | null =>
    parseGmCommand({ op: "questJump", questId: id(questId) }),
  /** Lệnh không tham số: `skills`, `heal`, `ambush`, `questStep`, `snapshot`, `restore`. */
  simple: (
    op: "skills" | "heal" | "ambush" | "questStep" | "snapshot" | "restore",
  ): GmCommand | null => parseGmCommand({ op }),
};
