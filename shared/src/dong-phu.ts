// Động phủ (QUYET_DINH_M3 mục 121 B3, duyệt ở mục 126; `docs/THIET_KE_DOT_5.md`): phòng riêng, 4 luống linh dược chín theo giờ thật.
// Module này chỉ giữ hợp đồng và luật trồng / thu (hàm thuần). Bảng linh dược là DỮ LIỆU riêng; máy chủ bật bằng cờ `DONG_PHU`.
// Bế quan KHÔNG cho tu vi khi đã thoát game (người dùng chốt), nên ở đây không có gì tích theo thời gian ngoài cây trong luống.
import { dayKey } from "./quests";

/** Chỉ số cảnh giới tối thiểu (Trúc Cơ). */
export const DONG_PHU_MIN_REALM = 2;
/** Linh thạch trả MỘT lần khi mở động phủ. */
export const DONG_PHU_PRICE = 5000;
export const DONG_PHU_PLOTS = 4;
/** Trần số lần thu mỗi ngày (mọi luống cộng lại). */
export const DONG_PHU_HARVEST_DAY_CAP = 8;
export const LINH_DUOC_HOURS_MIN = 1;
export const LINH_DUOC_HOURS_MAX = 48;
export const LINH_DUOC_QTY_MAX = 5;

export interface LinhDuocDef {
  id: string;
  /** Vật phẩm nhận khi thu. */
  itemId: string;
  /** Linh thạch mua hạt mỗi lần gieo. */
  seedCost: number;
  growHours: number;
  qty: number;
}

export interface DongPhuPlot {
  herbId: string;
  /** Mốc gieo (ms, giờ máy chủ). */
  plantedAt: number;
}

/** Hồ sơ động phủ; không có bản ghi nghĩa là chưa mở. */
export interface DongPhuRecord {
  /** Đúng `DONG_PHU_PLOTS` phần tử; `null` = luống trống. */
  plots: (DongPhuPlot | null)[];
  /** `dayKey` của lần thu gần nhất và số lần thu trong ngày đó. */
  day: string;
  harvested: number;
}

export function newDongPhu(): DongPhuRecord {
  return { plots: Array.from({ length: DONG_PHU_PLOTS }, () => null), day: "", harvested: 0 };
}

const find = (table: readonly LinhDuocDef[], id: unknown) => table.find((h) => h.id === id);
const plotOk = (i: number) => Number.isInteger(i) && i >= 0 && i < DONG_PHU_PLOTS;

/**
 * Làm sạch hồ sơ từ tệp lưu. Không phải object thì coi như chưa mở. Cây lạ bị bỏ; mốc gieo ở tương lai bị kẹp về `now`.
 */
export function sanitizeDongPhu(
  raw: unknown,
  table: readonly LinhDuocDef[],
  now: number,
): DongPhuRecord | undefined {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const r = raw as Partial<Record<keyof DongPhuRecord, unknown>>;
  const out = newDongPhu();
  const plots: unknown[] = Array.isArray(r.plots) ? r.plots : [];
  for (let i = 0; i < DONG_PHU_PLOTS; i++) {
    const p = plots[i] as Partial<DongPhuPlot> | null | undefined;
    const herb = p ? find(table, p.herbId) : undefined;
    if (!herb || typeof p!.plantedAt !== "number" || !Number.isFinite(p!.plantedAt)) continue;
    out.plots[i] = { herbId: herb.id, plantedAt: Math.min(Math.max(0, p!.plantedAt), now) };
  }
  if (typeof r.day === "string") out.day = r.day.slice(0, 10);
  if (typeof r.harvested === "number" && Number.isFinite(r.harvested))
    out.harvested = Math.min(Math.max(0, Math.floor(r.harvested)), DONG_PHU_HARVEST_DAY_CAP);
  return out;
}

/** Mốc (ms) cây chín; `null` nếu luống trống hoặc cây không còn trong bảng. */
export function dongPhuRipeAt(
  plot: DongPhuPlot | null | undefined,
  table: readonly LinhDuocDef[],
): number | null {
  const herb = plot ? find(table, plot.herbId) : undefined;
  return herb ? plot!.plantedAt + herb.growHours * 3_600_000 : null;
}

/** Gieo vào luống TRỐNG. Trả hồ sơ mới và tiền hạt cần trừ, `null` nếu không gieo được. Không sửa `rec`. */
export function dongPhuPlant(
  rec: DongPhuRecord,
  index: number,
  herbId: string,
  table: readonly LinhDuocDef[],
  now: number,
): { rec: DongPhuRecord; cost: number } | null {
  const herb = find(table, herbId);
  if (!herb || !plotOk(index) || rec.plots[index]) return null;
  const plots = rec.plots.slice();
  plots[index] = { herbId: herb.id, plantedAt: now };
  return { rec: { ...rec, plots }, cost: herb.seedCost };
}

/** Số lần còn được thu trong ngày của `now`. */
export function dongPhuHarvestLeft(rec: DongPhuRecord, now: number): number {
  return DONG_PHU_HARVEST_DAY_CAP - (rec.day === dayKey(now) ? rec.harvested : 0);
}

/** Thu một luống đã chín, còn trong trần ngày. Không sửa `rec`; người gọi kiểm chỗ trong túi TRƯỚC khi ghi hồ sơ mới. */
export function dongPhuHarvest(
  rec: DongPhuRecord,
  index: number,
  table: readonly LinhDuocDef[],
  now: number,
): { rec: DongPhuRecord; itemId: string; qty: number } | null {
  if (!plotOk(index)) return null;
  const plot = rec.plots[index];
  const ripe = dongPhuRipeAt(plot, table);
  if (ripe === null || now < ripe || dongPhuHarvestLeft(rec, now) <= 0) return null;
  const herb = find(table, plot!.herbId)!;
  const day = dayKey(now);
  const plots = rec.plots.slice();
  plots[index] = null;
  return {
    rec: { plots, day, harvested: (rec.day === day ? rec.harvested : 0) + 1 },
    itemId: herb.itemId,
    qty: herb.qty,
  };
}

/** Lỗi của bảng linh dược (rỗng = hợp lệ). `itemIds` là danh sách vật phẩm có thật. */
export function linhDuocViolations(
  table: readonly LinhDuocDef[],
  itemIds: readonly string[],
): string[] {
  const out: string[] = [];
  const ids = new Set<string>();
  const int = (v: number, lo: number, hi: number) => Number.isInteger(v) && v >= lo && v <= hi;
  for (const h of table) {
    const bad = (m: string) => out.push(`${h.id}: ${m}`);
    if (ids.has(h.id)) bad("trùng id");
    ids.add(h.id);
    if (!itemIds.includes(h.itemId)) bad("vật phẩm không tồn tại");
    if (!int(h.seedCost, 1, DONG_PHU_PRICE)) bad("giá hạt ngoài khung");
    if (!int(h.growHours, LINH_DUOC_HOURS_MIN, LINH_DUOC_HOURS_MAX)) bad("giờ chín ngoài khung");
    if (!int(h.qty, 1, LINH_DUOC_QTY_MAX)) bad("số thu ngoài khung");
  }
  return out;
}

/** Tên tin nhắn, hai chiều: client gửi `DongPhuRequest`, máy chủ trả `DongPhuView` cho riêng chủ. */
export const DONG_PHU_MSG = "dongPhu";

export type DongPhuRequest =
  | { op: "state" }
  | { op: "open" }
  | { op: "plant"; plot: number; herbId: string }
  | { op: "harvest"; plot: number };

/** Kiểm ý định của client; `null` = bỏ qua. `herbId` còn phải tra bảng ở `dongPhuPlant`. */
export function parseDongPhuRequest(raw: unknown): DongPhuRequest | null {
  if (!raw || typeof raw !== "object") return null;
  const { op, plot, herbId } = raw as Record<string, unknown>;
  if (op === "state" || op === "open") return { op };
  if (typeof plot !== "number" || !plotOk(plot)) return null;
  if (op === "harvest") return { op, plot };
  if (op === "plant" && typeof herbId === "string" && herbId.length <= 64)
    return { op, plot, herbId };
  return null;
}

export interface DongPhuView {
  owned: boolean;
  /** Đủ `DONG_PHU_PLOTS` phần tử khi đã mở, rỗng khi chưa. `ripeAt` là giờ máy chủ. */
  plots: ({ herbId: string; ripeAt: number } | null)[];
  harvestLeft: number;
  /** Giờ máy chủ lúc gửi: client đếm ngược `ripeAt - now`, không dùng đồng hồ máy người chơi. */
  now: number;
}

export function dongPhuView(
  rec: DongPhuRecord | undefined,
  table: readonly LinhDuocDef[],
  now: number,
): DongPhuView {
  if (!rec) return { owned: false, plots: [], harvestLeft: 0, now };
  return {
    owned: true,
    plots: rec.plots.map((p) => {
      const ripeAt = dongPhuRipeAt(p, table);
      return ripeAt === null ? null : { herbId: p!.herbId, ripeAt };
    }),
    harvestLeft: dongPhuHarvestLeft(rec, now),
    now,
  };
}
