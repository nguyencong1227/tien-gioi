// Thế cục (QUYET_DINH_M3 mục 121 B2; `docs/THIET_KE_DOT_5.md`): sự kiện thế giới theo lịch, mỗi lúc MỘT cái cho cả máy chủ, báo trước 10 phút.
// Lịch là hàm thuần của giờ thật: mọi phòng / tiến trình ra cùng kết quả, khởi động lại không đổi lượt, không `Math.random`, không lưu gì.
// Module này chỉ giữ hợp đồng; dữ liệu do bảng riêng, máy chủ bật bằng cờ `THE_CUC` (mặc định tắt).

/** Bốn loại đợt đầu. Thú triều chỉ tới RÌA trấn: trấn luôn an toàn (người dùng chốt). */
export type LoaiTheCuc = "thu_trieu" | "huyet_nguyet" | "bao_vat" | "le_hoi";

export interface TheCucDef {
  id: string;
  loai: LoaiTheCuc;
  title: string;
  /** Câu báo trước, hiện cho mọi người. */
  bao: string;
  /** Bản đồ diễn ra. */
  mapId: string;
  durationMin: number;
  weight: number;
}

/** Một lượt mỗi chừng này ("cách nhau vài giờ"). */
export const THE_CUC_SLOT_MS = 3 * 3_600_000;
export const THE_CUC_NOTICE_MS = 10 * 60_000;
export const THE_CUC_DURATION_MIN = 20;
export const THE_CUC_DURATION_MAX = 30;
export const THE_CUC_TEXT_MAX = 200;

export type PhaTheCuc = "bao_truoc" | "dang_dien";

export interface TheCucNow {
  /** Số thứ tự lượt: khoá sổ đã nhận thưởng. */
  slot: number;
  event: TheCucDef;
  phase: PhaTheCuc;
  /** Mốc (ms) kết thúc pha hiện tại. */
  until: number;
}

/** Trộn số lượt thành [0, 1): chọn sự kiện đều mà không cần trạng thái. */
function mix(n: number): number {
  let x = Math.imul((n >>> 0) ^ 0x9e3779b9, 0x85ebca6b);
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
  return ((x ^ (x >>> 16)) >>> 0) / 0x1_0000_0000;
}

/** Sự kiện của lượt `slot` theo trọng số; `null` nếu bảng rỗng. */
export function theCucOfSlot(slot: number, list: readonly TheCucDef[]): TheCucDef | null {
  let roll = mix(slot) * list.reduce((s, e) => s + e.weight, 0);
  for (const e of list) {
    roll -= e.weight;
    if (roll < 0) return e;
  }
  return list.at(-1) ?? null;
}

/** Đang báo trước / đang diễn ra cái gì lúc `now`; `null` = không có gì. */
export function theCucAt(now: number, list: readonly TheCucDef[]): TheCucNow | null {
  if (!Number.isFinite(now) || now < 0) return null;
  const slot = Math.floor(now / THE_CUC_SLOT_MS);
  const event = theCucOfSlot(slot, list);
  if (!event) return null;
  const start = slot * THE_CUC_SLOT_MS;
  const opens = start + THE_CUC_NOTICE_MS;
  const ends = opens + event.durationMin * 60_000;
  if (now < opens) return { slot, event, phase: "bao_truoc", until: opens };
  if (now < ends) return { slot, event, phase: "dang_dien", until: ends };
  return null;
}

const CJK = /[\u3400-\u9FFF\uF900-\uFAFF]/;

/** Lỗi của bảng thế cục (rỗng = hợp lệ). `mapIds` là danh sách bản đồ có thật. */
export function theCucViolations(list: readonly TheCucDef[], mapIds: readonly string[]): string[] {
  const out: string[] = [];
  const ids = new Set<string>();
  for (const e of list) {
    const bad = (m: string) => out.push(`${e.id}: ${m}`);
    if (ids.has(e.id)) bad("trùng id");
    ids.add(e.id);
    for (const t of [e.title, e.bao])
      if (!t.trim() || t.length > THE_CUC_TEXT_MAX || CJK.test(t)) bad("chữ không hợp lệ");
    if (!mapIds.includes(e.mapId)) bad(`bản đồ lạ ${e.mapId}`);
    if (!(e.durationMin >= THE_CUC_DURATION_MIN && e.durationMin <= THE_CUC_DURATION_MAX))
      bad("durationMin");
    if (!(Number.isFinite(e.weight) && e.weight > 0)) bad("weight");
  }
  return out;
}

export const THE_CUC_MSG = "theCuc";

/** Server -> mọi người (tin chung như chat hệ thống); `null` = đã hết. Gửi thời gian CÒN LẠI để client lệch đồng hồ vẫn đếm đúng. */
export type TheCucMsg = {
  id: string;
  loai: LoaiTheCuc;
  title: string;
  bao: string;
  mapId: string;
  phase: PhaTheCuc;
  leftMs: number;
  /** Phòng này đang mở quầy lễ (`le-hoi.ts`); thiếu = không (phòng dựng giữa lượt, bí cảnh, máy chủ cũ). */
  quay?: boolean;
} | null;
