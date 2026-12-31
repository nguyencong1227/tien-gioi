// Linh thú (QUYET_DINH_M3 mục 121 B4, duyệt ở mục 126; `docs/THIET_KE_DOT_5.md`): ấp trứng theo giờ thật, cho ăn để lớn, mỗi lúc một con đi theo.
// Đợt đầu KHÔNG đánh quái (người dùng chốt): chỉ nhặt giúp đồ hoặc một buff nhỏ, không tính trong thách đấu / chặn đường / PK.
// Module này chỉ giữ hợp đồng và luật (hàm thuần). Bảng linh thú là DỮ LIỆU riêng; máy chủ bật bằng cờ `LINH_THU` (mặc định tắt).
// Người khác chỉ cần biết loài của con đang đi theo; client tự cho nó đi theo chủ, máy chủ không gửi vị trí.
import { dayKey } from "./quests";

export const LINH_THU_LEVEL_MAX = 3;
/** Số lần cho ăn tích lại để đạt cấp 1, 2, 3. */
export const LINH_THU_LEVEL_EXP = [0, 6, 18] as const;
/** Trần lần cho ăn mỗi ngày (mọi con cộng lại): lên cấp 3 mất ít nhất 9 ngày. */
export const LINH_THU_FEED_DAY_CAP = 2;
/** Trần buff phần trăm ở cấp tối đa. */
export const LINH_THU_PCT_MAX = 3;
/** Tầm nhặt giúp (px) mỗi cấp. */
export const LINH_THU_PICKUP_PX = 40;
export const LINH_THU_HATCH_HOURS_MIN = 1;
export const LINH_THU_HATCH_HOURS_MAX = 48;

/** Nhặt giúp đồ, hoặc một trong ba buff nhỏ. */
export type LinhThuPerk = "nhat_do" | "hoi_phuc" | "tu_vi" | "roi_do";
const PERKS: readonly LinhThuPerk[] = ["nhat_do", "hoi_phuc", "tu_vi", "roi_do"];

export interface LinhThuDef {
  id: string;
  name: string;
  desc: string;
  /** Vật phẩm trứng, mất khi bắt đầu ấp. */
  eggItemId: string;
  hatchHours: number;
  /** Vật phẩm thức ăn, mất một món mỗi lần cho ăn. */
  feedItemId: string;
  perk: LinhThuPerk;
}

/** Bảng loài. Rỗng cho tới khi có dữ liệu (vật phẩm trứng / thức ăn) đã mô phỏng. */
export const LINH_THU: readonly LinhThuDef[] = [];

/** Hồ sơ linh thú; chưa có gì thì là hồ sơ rỗng. */
export interface LinhThuRecord {
  /** Mỗi loài tối đa một con. */
  pets: { id: string; exp: number }[];
  /** Loài đang đi theo. */
  active: string | null;
  /** Trứng đang ấp (mỗi lúc một quả). */
  egg: { id: string; startedAt: number } | null;
  day: string;
  fed: number;
}

export function newLinhThu(): LinhThuRecord {
  return { pets: [], active: null, egg: null, day: "", fed: 0 };
}

const find = (table: readonly LinhThuDef[], id: unknown) => table.find((d) => d.id === id);

export function linhThuLevel(exp: number): number {
  return LINH_THU_LEVEL_EXP.filter((need) => exp >= need).length;
}

/** Làm sạch hồ sơ từ tệp lưu: bỏ loài lạ / trùng, kẹp số. Không phải object thì `undefined`. */
export function sanitizeLinhThu(
  raw: unknown,
  table: readonly LinhThuDef[],
  now: number,
): LinhThuRecord | undefined {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const r = raw as Partial<Record<keyof LinhThuRecord, unknown>>;
  const out = newLinhThu();
  const max = LINH_THU_LEVEL_EXP[LINH_THU_LEVEL_MAX - 1]!;
  for (const p of Array.isArray(r.pets) ? r.pets : []) {
    const def = p ? find(table, p.id) : undefined;
    if (!def || out.pets.some((q) => q.id === def.id)) continue;
    const exp = Number.isFinite(p.exp) ? Math.floor(p.exp) : 0;
    out.pets.push({ id: def.id, exp: Math.min(Math.max(0, exp), max) });
  }
  if (out.pets.some((p) => p.id === r.active)) out.active = r.active as string;
  const egg = r.egg as LinhThuRecord["egg"] | undefined;
  const kind = egg ? find(table, egg.id) : undefined;
  if (kind && Number.isFinite(egg!.startedAt) && !out.pets.some((p) => p.id === kind.id))
    out.egg = { id: kind.id, startedAt: Math.min(Math.max(0, egg!.startedAt), now) };
  if (typeof r.day === "string") out.day = r.day.slice(0, 10);
  if (typeof r.fed === "number" && Number.isFinite(r.fed))
    out.fed = Math.min(Math.max(0, Math.floor(r.fed)), LINH_THU_FEED_DAY_CAP);
  return out;
}

/** Bắt đầu ấp. `null` nếu đang ấp quả khác, đã có loài này hoặc loài lạ. Người gọi trừ trứng TRƯỚC khi ghi hồ sơ mới. */
export function linhThuHatch(
  rec: LinhThuRecord,
  id: string,
  table: readonly LinhThuDef[],
  now: number,
): { rec: LinhThuRecord; itemId: string } | null {
  const def = find(table, id);
  if (!def || rec.egg || rec.pets.some((p) => p.id === def.id)) return null;
  return { rec: { ...rec, egg: { id: def.id, startedAt: now } }, itemId: def.eggItemId };
}

/** Mốc (ms) trứng nở; `null` nếu không có trứng. */
export function linhThuHatchAt(rec: LinhThuRecord, table: readonly LinhThuDef[]): number | null {
  const def = rec.egg ? find(table, rec.egg.id) : undefined;
  return def ? rec.egg!.startedAt + def.hatchHours * 3_600_000 : null;
}

/** Đón con đã nở. Con đầu tiên tự đi theo. */
export function linhThuClaim(
  rec: LinhThuRecord,
  table: readonly LinhThuDef[],
  now: number,
): LinhThuRecord | null {
  const at = linhThuHatchAt(rec, table);
  if (at === null || now < at) return null;
  const id = rec.egg!.id;
  return { ...rec, pets: [...rec.pets, { id, exp: 0 }], egg: null, active: rec.active ?? id };
}

/** Số lần còn được cho ăn trong ngày của `now`. */
export function linhThuFeedLeft(rec: LinhThuRecord, now: number): number {
  return LINH_THU_FEED_DAY_CAP - (rec.day === dayKey(now) ? rec.fed : 0);
}

/** Cho ăn một con chưa đạt cấp tối đa. Người gọi trừ thức ăn TRƯỚC khi ghi hồ sơ mới. */
export function linhThuFeed(
  rec: LinhThuRecord,
  id: string,
  table: readonly LinhThuDef[],
  now: number,
): { rec: LinhThuRecord; itemId: string } | null {
  const def = find(table, id);
  const pet = rec.pets.find((p) => p.id === id);
  if (!def || !pet || linhThuLevel(pet.exp) >= LINH_THU_LEVEL_MAX) return null;
  if (linhThuFeedLeft(rec, now) <= 0) return null;
  const day = dayKey(now);
  const pets = rec.pets.map((p) => (p === pet ? { id, exp: p.exp + 1 } : p));
  return {
    rec: { ...rec, pets, day, fed: (rec.day === day ? rec.fed : 0) + 1 },
    itemId: def.feedItemId,
  };
}

/** Đổi con đi theo; `null` = cất hết. */
export function linhThuFollow(rec: LinhThuRecord, id: string | null): LinhThuRecord | null {
  if (id !== null && !rec.pets.some((p) => p.id === id)) return null;
  return { ...rec, active: id };
}

/** Tác dụng của con đang đi theo: `pct` cho ba buff, `pickupPx` cho nhặt giúp. */
export function linhThuEffect(
  rec: LinhThuRecord | undefined,
  table: readonly LinhThuDef[],
): { perk: LinhThuPerk; pct: number; pickupPx: number } | null {
  const pet = rec?.pets.find((p) => p.id === rec.active);
  const def = pet ? find(table, pet.id) : undefined;
  if (!def) return null;
  const level = linhThuLevel(pet!.exp);
  return def.perk === "nhat_do"
    ? { perk: def.perk, pct: 0, pickupPx: LINH_THU_PICKUP_PX * level }
    : { perk: def.perk, pct: (LINH_THU_PCT_MAX * level) / LINH_THU_LEVEL_MAX, pickupPx: 0 };
}

/** Lỗi của bảng linh thú (rỗng = hợp lệ). `itemIds` là danh sách vật phẩm có thật. */
export function linhThuViolations(
  table: readonly LinhThuDef[],
  itemIds: readonly string[],
): string[] {
  const out: string[] = [];
  const ids = new Set<string>();
  const eggs = new Set<string>();
  for (const d of table) {
    const bad = (m: string) => out.push(`${d.id}: ${m}`);
    if (ids.has(d.id)) bad("trùng id");
    ids.add(d.id);
    if (!d.name.trim() || !d.desc.trim()) bad("thiếu tên / mô tả");
    if (!itemIds.includes(d.eggItemId)) bad("trứng không tồn tại");
    if (eggs.has(d.eggItemId)) bad("trùng trứng");
    eggs.add(d.eggItemId);
    if (!itemIds.includes(d.feedItemId)) bad("thức ăn không tồn tại");
    if (d.feedItemId === d.eggItemId) bad("thức ăn trùng trứng");
    if (
      !Number.isInteger(d.hatchHours) ||
      d.hatchHours < LINH_THU_HATCH_HOURS_MIN ||
      d.hatchHours > LINH_THU_HATCH_HOURS_MAX
    )
      bad("giờ ấp ngoài khung");
    if (!PERKS.includes(d.perk)) bad("tác dụng lạ");
  }
  return out;
}

/** Tên tin nhắn, hai chiều: client gửi `LinhThuRequest`, máy chủ trả `LinhThuView` cho riêng chủ. */
export const LINH_THU_MSG = "linhThu";

export type LinhThuRequest =
  | { op: "state" }
  | { op: "claim" }
  | { op: "hatch"; id: string }
  | { op: "feed"; id: string }
  | { op: "follow"; id: string | null };

/** Kiểm ý định của client; `null` = bỏ qua. `id` còn phải tra bảng ở các hàm trên. */
export function parseLinhThuRequest(raw: unknown): LinhThuRequest | null {
  if (!raw || typeof raw !== "object") return null;
  const { op, id } = raw as Record<string, unknown>;
  if (op === "state" || op === "claim") return { op };
  if (op === "follow" && id === null) return { op, id };
  if (typeof id !== "string" || id.length > 64) return null;
  if (op === "hatch" || op === "feed" || op === "follow") return { op, id };
  return null;
}

export interface LinhThuView {
  pets: { id: string; level: number; exp: number }[];
  active: string | null;
  /** `hatchAt` là giờ máy chủ. */
  egg: { id: string; hatchAt: number } | null;
  feedLeft: number;
  /** Giờ máy chủ lúc gửi: client đếm ngược theo đó. */
  now: number;
}

export function linhThuView(
  rec: LinhThuRecord,
  table: readonly LinhThuDef[],
  now: number,
): LinhThuView {
  const hatchAt = linhThuHatchAt(rec, table);
  return {
    pets: rec.pets.map((p) => ({ id: p.id, level: linhThuLevel(p.exp), exp: p.exp })),
    active: rec.active,
    egg: hatchAt === null ? null : { id: rec.egg!.id, hatchAt },
    feedLeft: linhThuFeedLeft(rec, now),
    now,
  };
}
