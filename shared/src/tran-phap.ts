// Trận pháp, nghề thứ ba (QUYET_DINH_M3 mục 121 B5, duyệt ở mục 126; `docs/THIET_KE_DOT_5.md`): đặt trận bàn ngoài trấn, có hạn giờ, mỗi người một trận.
// Người được hưởng: chủ trận, đồng đội và đồng môn (người dùng chốt). Không đặt được trong thách đấu, chặn đường, quanh cổng.
// Module này chỉ giữ hợp đồng và luật (hàm thuần). Bảng trận là DỮ LIỆU riêng; máy chủ bật bằng cờ `TRAN_PHAP` (mặc định tắt).

/** Tụ linh (thêm tu vi), hộ trận (giảm sát thương từ quái), khốn trận (làm chậm quái, trùm không bị). */
export type TranPhapLoai = "tu_linh" | "ho_tran" | "khon_tran";

/** Trần tác dụng phần trăm từng loại. */
export const TRAN_PCT_MAX: Readonly<Record<TranPhapLoai, number>> = {
  tu_linh: 5,
  ho_tran: 10,
  khon_tran: 30,
};
/** Vùng tác dụng là hình TRÒN (px thế giới); hình vẽ phải khớp bán kính này. */
export const TRAN_RADIUS_PX = 88;
export const TRAN_DURATION_S_MIN = 60;
export const TRAN_DURATION_S_MAX = 600;
/** Cách cổng ít nhất chừng này mới đặt được. */
export const TRAN_PORTAL_PX = 200;

export interface TranPhapDef {
  id: string;
  name: string;
  desc: string;
  /** Trận bàn trong túi, mất một cái mỗi lần đặt. */
  itemId: string;
  loai: TranPhapLoai;
  durationS: number;
  pct: number;
}

/**
 * Bảng trận (mục 121 B5, #3611): ba trận, mỗi loại một. Trận bàn chế ở Bàn phù (`lao_phu`, `TRAN_BAN_RECIPES` trong
 * `recipes.ts`); KHÔNG rơi / KHÔNG bán — số liệu chốt sau mô phỏng. `pct` là trần tác dụng (khớp `TRAN_PCT_MAX`);
 * `durationS` là hạn giờ đặt (60-600 s). Client vẽ hình theo `TRAN_RADIUS_PX`, chưa có (server gửi ảnh chụp `TRAN_PHAP_ZONES_MSG`).
 */
export const TRAN_PHAP: readonly TranPhapDef[] = [
  {
    id: "tu_linh",
    name: "Tụ Linh Trận",
    desc: "Đặt ngoài trấn, tu vi nhận được tăng 5% cho chủ trận, đồng đội và đồng môn trong vùng tròn; hết hạn sau 10 phút.",
    itemId: "tran_ban_tu_linh",
    loai: "tu_linh",
    durationS: 600,
    pct: 5,
  },
  {
    id: "ho_tran",
    name: "Hộ Trận",
    desc: "Đặt ngoài trấn, giảm tối đa 10% sát thương từ quái cho những người trong vùng tròn; trùm KHÔNG bị; hết hạn sau 10 phút.",
    itemId: "tran_ban_ho_tran",
    loai: "ho_tran",
    durationS: 600,
    pct: 10,
  },
  {
    id: "khon_tran",
    name: "Khốn Trận",
    desc: "Đặt ngoài trấn, làm chậm quái trong vùng tròn tối đa 30% (trùm KHÔNG bị); không đặt khi thách đấu; hết hạn sau 10 phút.",
    itemId: "tran_ban_khon_tran",
    loai: "khon_tran",
    durationS: 600,
    pct: 30,
  },
];

/** Một trận đang đứng trong phòng (chỉ ở bộ nhớ: hết phòng hay khởi động lại thì mất). */
export interface TranPhapZone {
  defId: string;
  owner: string;
  x: number;
  y: number;
  /** Mốc hết hạn (`w.now`). */
  until: number;
}

export function tranContains(zone: { x: number; y: number }, x: number, y: number): boolean {
  return Math.hypot(x - zone.x, y - zone.y) <= TRAN_RADIUS_PX;
}

export interface TranPlaceCtx {
  x: number;
  y: number;
  inTown: boolean;
  /** Bản đồ thường (không phải bí cảnh, tháp, đấu trường). */
  openWorld: boolean;
  duel: boolean;
  portals: readonly { x: number; y: number }[];
}

/** Câu báo vì sao không đặt được; `null` = đặt được. */
export function tranPlaceDenied(c: TranPlaceCtx): string | null {
  if (!c.openWorld || c.duel) return "Nơi này không đặt được trận.";
  if (c.inTown) return "Trong trấn không đặt được trận.";
  if (c.portals.some((p) => Math.hypot(c.x - p.x, c.y - p.y) < TRAN_PORTAL_PX))
    return "Quá gần cổng dịch chuyển.";
  return null;
}

/**
 * Tác dụng loại `loai` tại (x, y) cho người được hưởng: lấy trận MẠNH NHẤT, không cộng dồn.
 * `allied(owner)` do máy chủ quyết (chính mình, đồng đội, đồng môn). Trả phần trăm, 0 = không có.
 */
export function tranBonus(
  zones: Iterable<TranPhapZone>,
  table: readonly TranPhapDef[],
  loai: TranPhapLoai,
  x: number,
  y: number,
  now: number,
  allied: (owner: string) => boolean,
): number {
  let best = 0;
  for (const z of zones) {
    if (now >= z.until || !tranContains(z, x, y)) continue;
    const def = table.find((d) => d.id === z.defId);
    if (def?.loai !== loai || def.pct <= best || !allied(z.owner)) continue;
    best = Math.min(def.pct, TRAN_PCT_MAX[loai]);
  }
  return best;
}

/** Lỗi của bảng trận (rỗng = hợp lệ). `itemIds` là danh sách vật phẩm có thật. */
export function tranPhapViolations(
  table: readonly TranPhapDef[],
  itemIds: readonly string[],
): string[] {
  const out: string[] = [];
  const ids = new Set<string>();
  const items = new Set<string>();
  for (const d of table) {
    const bad = (m: string) => out.push(`${d.id}: ${m}`);
    if (ids.has(d.id)) bad("trùng id");
    ids.add(d.id);
    if (!d.name.trim() || !d.desc.trim()) bad("thiếu tên / mô tả");
    if (!itemIds.includes(d.itemId)) bad("trận bàn không tồn tại");
    if (items.has(d.itemId)) bad("trùng trận bàn");
    items.add(d.itemId);
    const max = Object.prototype.hasOwnProperty.call(TRAN_PCT_MAX, d.loai)
      ? TRAN_PCT_MAX[d.loai]
      : 0;
    if (!max) bad("loại lạ");
    else if (!(d.pct > 0 && d.pct <= max)) bad("tác dụng ngoài khung");
    if (
      !Number.isInteger(d.durationS) ||
      d.durationS < TRAN_DURATION_S_MIN ||
      d.durationS > TRAN_DURATION_S_MAX
    )
      bad("thời hạn ngoài khung");
  }
  return out;
}

/** Client -> máy chủ: đặt trận bằng trận bàn `itemId`, hoặc thu trận của mình. */
export const TRAN_PHAP_MSG = "tranPhap";

export type TranPhapRequest = { op: "place"; itemId: string } | { op: "remove" };

export function parseTranPhapRequest(raw: unknown): TranPhapRequest | null {
  if (!raw || typeof raw !== "object") return null;
  const { op, itemId } = raw as Record<string, unknown>;
  if (op === "remove") return { op };
  if (op === "place" && typeof itemId === "string" && itemId.length <= 64) return { op, itemId };
  return null;
}

/**
 * Máy chủ -> client: ẢNH CHỤP các trận đang đứng trong phòng (mảng rỗng = không còn trận), tối đa `TRAN_ZONES_MAX`. Gửi khi có người
 * vào / nối lại phòng; thay đổi sau đó đi bằng `TRAN_PHAP_DELTA_MSG`. Không dùng `fx` (người tới sau không thấy) hay state (đổi rất ít).
 */
export const TRAN_PHAP_ZONES_MSG = "tranPhapZones";
/** Trần số trận trong một tin. */
export const TRAN_ZONES_MAX = 64;

export interface TranZoneView {
  loai: TranPhapLoai;
  /** Đạo hiệu chủ trận viết thường. */
  owner: string;
  x: number;
  y: number;
  /** Còn lại bao nhiêu ms lúc gửi (client tự đếm, không cần đồng hồ máy chủ). */
  ms: number;
}

export interface TranZonesMsg {
  zones: TranZoneView[];
}

function parseZoneList(list: unknown[]): TranZoneView[] {
  const zones: TranZoneView[] = [];
  for (const z of list) {
    if (zones.length >= TRAN_ZONES_MAX) break;
    const { loai, owner, x, y, ms } = (z ?? {}) as Record<string, unknown>;
    if (typeof loai !== "string" || !Object.prototype.hasOwnProperty.call(TRAN_PCT_MAX, loai))
      continue;
    if (typeof owner !== "string" || !Number.isFinite(x) || !Number.isFinite(y)) continue;
    if (!Number.isFinite(ms) || (ms as number) <= 0) continue;
    zones.push({
      loai: loai as TranPhapLoai,
      owner,
      x: x as number,
      y: y as number,
      ms: Math.min(ms as number, TRAN_DURATION_S_MAX * 1000),
    });
  }
  return zones;
}

/** Client làm sạch tin trước khi vẽ: bỏ mục hỏng, kẹp thời gian còn lại và số trận. Tin không đúng dạng thì `null`. */
export function parseTranZonesMsg(raw: unknown): TranZonesMsg | null {
  const list = (raw as { zones?: unknown } | null)?.zones;
  return Array.isArray(list) ? { zones: parseZoneList(list) } : null;
}

/** Máy chủ -> client: trận vừa đặt (`add`, thay trận cũ cùng chủ) hoặc vừa mất (`remove`, theo chủ). Bỏ trước, thêm sau. */
export const TRAN_PHAP_DELTA_MSG = "tranPhapDelta";

export interface TranDeltaMsg {
  add: TranZoneView[];
  /** Đạo hiệu chủ trận viết thường. */
  remove: string[];
}

/** Như `parseTranZonesMsg`; thiếu một trong hai mảng coi là rỗng, thiếu cả hai thì `null`. */
export function parseTranDeltaMsg(raw: unknown): TranDeltaMsg | null {
  const { add, remove } = (raw ?? {}) as { add?: unknown; remove?: unknown };
  if (!Array.isArray(add) && !Array.isArray(remove)) return null;
  return {
    add: Array.isArray(add) ? parseZoneList(add) : [],
    remove: Array.isArray(remove)
      ? remove.filter((o): o is string => typeof o === "string").slice(0, TRAN_ZONES_MAX)
      : [],
  };
}

/**
 * Áp một tin thay đổi lên danh sách client đang giữ (không sửa mảng cũ). Quá `TRAN_ZONES_MAX` thì bỏ trận cũ nhất:
 * trận vừa đặt luôn được thấy.
 */
export function applyTranDelta(
  zones: readonly TranZoneView[],
  delta: TranDeltaMsg,
): TranZoneView[] {
  const gone = new Set([...delta.remove, ...delta.add.map((z) => z.owner)]);
  return [...zones.filter((z) => !gone.has(z.owner)), ...delta.add].slice(-TRAN_ZONES_MAX);
}
