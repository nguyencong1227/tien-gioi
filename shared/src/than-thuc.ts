// Đoạt xá — hai chỉ số Thần thức & Đạo tâm (QUYET_DINH_M3 mục 119, `docs/THIET_KE_THO_NGUYEN.md` mục 6):
// nền theo cảnh giới + phần cộng luyện tập, giữ một phần qua kiếp, chỉ dùng trong thức hải (đấu đoạt xá), KHÔNG đụng máu / công / tốc độ
// và KHÔNG có tác dụng trong thách đấu / chặn đường / PK (mục 6.1 ràng buộc 1). Module này CHỈ giữ hằng, kiểu, hàm thuần và tin nhắn RIÊNG cho chủ
// — một nguồn cho client và server. Cờ máy chủ mặc định `off` (mục 6.2); X3 (máy chủ) mới bật sự kiện, lưu phần cộng, gửi tin, audit.
//
// KHÔNG import `realms` / `game`: nhận `realm` là số (chỉ số `REALMS`, 0..9) để tránh vòng import (như `tower.ts`); trần đột phá 0,95 (mục 4.2) ghi lại tại chỗ.

// ===== Thang & nền (mục 6.1) =====

/** Trần Thần thức — thang 0 tới 100 (mục 6.1). */
export const THAN_THUC_MAX = 100;
/** Trần Đạo tâm — thang 0 tới 100 (mục 6.1). */
export const DAO_TAM_MAX = 100;

/** Nền Thần thức theo cảnh giới (mục 6.1): `min(60, 10 + 5 × bậc cảnh giới)`. "Bậc cảnh giới" = chỉ số `REALMS` (0 Phàm Nhân .. 9 Độ Kiếp); nền "theo cảnh giới". Trần 60 phòng khi thêm cảnh giới. */
export const THAN_THUC_BASE_MIN = 10;
export const THAN_THUC_BASE_PER_REALM = 5;
export const THAN_THUC_BASE_CAP = 60;

/** Nền Đạo tâm — hằng (mục 6.1). Nhân vật cũ (không phần cộng) nhận đúng nền này. */
export const DAO_TAM_BASE = 20;

// ===== Trần ngày (mục 6.1 ràng buộc 2: "mỗi nguồn +2, mỗi chỉ số tổng +5") =====

/** Trần ngày của MỘT nguồn cộng vào một chỉ số (mục 6.1: "mỗi nguồn +2"). */
export const DOAT_XA_GAIN_PER_SOURCE = 2;
/** Trần ngày TỔNG của một chỉ số (mục 6.1: "mỗi chỉ số tổng +5"). */
export const DOAT_XA_GAIN_PER_STAT = 5;

// ===== Giữ lại qua kiếp (mục 6.1: "Sang kiếp mới") =====

/** Thần thức giữ lại bao nhiêu phần cộng khi sang kiếp: 0 = MẤT hết (mục 6.1: "thần thức mất phần cộng"). */
export const THAN_THUC_REBIRTH_KEEP = 0;
/** Đạo tâm giữ lại bao nhiêu PHẦN TRĂM phần cộng khi sang kiếp: 20% (mục 6.1: "đạo tâm giữ 20% phần cộng"). */
export const DAO_TAM_REBIRTH_KEEP_RATE = 0.2;
/** Trần phần cộng Đạo tâm giữ được qua kiếp (mục 6.1: "tối đa 10"). */
export const DAO_TAM_REBIRTH_KEEP_MAX = 10;

// ===== Bế tử quan (mục 6.1: "thêm chút cơ hội bế tử quan"; ràng buộc 4) =====

/** Hệ số Đạo tâm cộng cơ hội bế tử quan (mục 6.1: "cộng 0,05 × đạo tâm / 100"). */
export const BETU_QUAN_DAO_TAM_WEIGHT = 0.05;
/** Trần phần cộng bế tử quan (ràng buộc 4: "tối đa 0,05"). */
export const BETU_QUAN_MAX = 0.05;
/** Trần đột phá (mục 4.2, `realms.ts` `BREAK_CHANCE_CAP`): phần cộng bế tử quan phải dưới đây — luôn đúng vì `BETU_QUAN_MAX` = 0,05 << 0,95. */
export const BETU_QUAN_CHANCE_CAP = 0.95;

// ===== Kiểu dữ liệu & cờ =====

/**
 * PHẦN CỘNG thêm của hai chỉ số (KHÔNG lưu nền — nền tính từ cảnh giới). Nhân vật cũ không có trường thì phần cộng = 0 và tự nhận nền (mục 6.1).
 * Ghi vào tệp lưu nhân vật (X3); KHÔNG đưa vào state chung (chỉ gửi cho chủ, `THAN_THUC_MSG`).
 */
export interface ThanThucData {
  /** Phần cộng Thần thức (>= 0). */
  thanThuc: number;
  /** Phần cộng Đạo tâm (>= 0). */
  daoTam: number;
}

/**
 * Cờ đoạt xá của máy chủ (mục 6.2): `off` = KHÔNG sự kiện / KHÔNG cộng / KHÔNG gửi / KHÔNG hiện (dữ liệu đã có trong tệp giữ nguyên); `on` = bật.
 * Mặc định `off`, ĐỘC LẬP với cờ thọ nguyên (`LifeFlag`). Bật ở bản thật cần người dùng đồng ý riêng.
 */
export type DoatXaFlag = "off" | "on";

// ===== Hàm nền & tổng =====

/** Nền Thần thức của cảnh giới `realm` (0..9); `realm` không hữu hạn / âm coi là 0 (Phàm Nhân). Trần `THAN_THUC_BASE_CAP`. */
export function thanThucBase(realm: number): number {
  const r = Number.isFinite(realm) && realm > 0 ? realm : 0;
  return Math.min(THAN_THUC_BASE_CAP, THAN_THUC_BASE_MIN + THAN_THUC_BASE_PER_REALM * r);
}

/** Nền Đạo tâm (hằng, không phụ cảnh giới). */
export function daoTamBase(): number {
  return DAO_TAM_BASE;
}

/** Kẹp một giá trị vào [0, max]; không hữu hạn coi là 0. */
function clampStat(v: number, max: number): number {
  return Number.isFinite(v) ? Math.max(0, Math.min(max, v)) : 0;
}

/**
 * Tổng Thần thức = nền cảnh giới + phần cộng, kẹp [0, `THAN_THUC_MAX`] (mục 6.1). `added` là PHẦN CỘNG `>= 0`: âm / không hữu hạn coi là 0 để KHÔNG bao giờ
 * kéo tổng tụt dưới nền cảnh giới (khác cách cũ: `added` NaN / âm trả 0, MẤT nền).
 */
export function totalThanThuc(realm: number, added: number): number {
  const a = Number.isFinite(added) && added > 0 ? added : 0;
  return clampStat(thanThucBase(realm) + a, THAN_THUC_MAX);
}

/**
 * Tổng Đạo tâm = nền + phần cộng, kẹp [0, `DAO_TAM_MAX`] (mục 6.1). `added` âm / không hữu hạn coi là 0 để giữ nền `DAO_TAM_BASE` (không tụt về 0).
 */
export function totalDaoTam(added: number): number {
  const a = Number.isFinite(added) && added > 0 ? added : 0;
  return clampStat(daoTamBase() + a, DAO_TAM_MAX);
}

// ===== Làm sạch từ tệp lưu / client (KHÔNG TIN) =====

/**
 * Số hữu hạn trong khoảng [0, max], sai kiểu = 0; dùng cho phần cộng đến từ tệp lưu / tin nhắn. **Làm tròn XUỐNG về SỐ NGUYÊN** (A chốt PR #3420: "mọi phần cộng là số nguyên, sanitize cũng floor") để tệp lưu luôn gọn, KHÔNG dính thập phân.
 */
function clampAdded(v: unknown, max: number): number {
  return typeof v === "number" && Number.isFinite(v)
    ? Math.max(0, Math.min(max, Math.floor(v)))
    : 0;
}

/** Giống `own()` ở các tệp tin nhắn `shared/` (#3410): đọc thuộc tính chính chủ, KHÔNG dính thuộc tính thừa kế (vd `constructor`). */
const hasOwn = (o: object, k: string): boolean => Object.prototype.hasOwnProperty.call(o, k);

/**
 * Đọc phần cộng hai chỉ số từ tệp lưu (KHÔNG TIN file, mục 6.1: "đọc từ tệp lưu qua hàm làm sạch"). Luôn trả đối số hợp lệ:
 * `thanThuc` / `daoTam` kẹp [0, trần], thiếu / sai kiểu / không phải thuộc tính chính chủ = 0 (nhân vật cũ -> 0, tự nhận nền). Server có thể KHÔNG ghi khi cả hai = 0 để tệp gọn.
 */
export function sanitizeThanThucData(raw: unknown): ThanThucData {
  const r =
    raw !== null && typeof raw === "object" && !Array.isArray(raw)
      ? (raw as Record<string, unknown>)
      : {};
  return {
    thanThuc: hasOwn(r, "thanThuc") ? clampAdded(r.thanThuc, THAN_THUC_MAX) : 0,
    daoTam: hasOwn(r, "daoTam") ? clampAdded(r.daoTam, DAO_TAM_MAX) : 0,
  };
}

// ===== Trần ngày =====

/**
 * Áp trần ngày (mục 6.1 ràng buộc 2: "mỗi nguồn +2, mỗi chỉ số tổng +5") cho MỘT lần cộng `amount`: kết quả = `min(amount, 2 - sourceToday, 5 - statToday)`, không
 * âm. `sourceToday` (đã cộng từ **NGUỒN NÀY** hôm nay) chặn trần nguồn `DOAT_XA_GAIN_PER_SOURCE`; `statToday` (đã cộng TỔNG cho chỉ số hôm nay) chặn trần tổng
 * `DOAT_XA_GAIN_PER_STAT`. Trả về phần THỰC cộng vào (>= 0); server cộng dồn vào `sourceToday` / `statToday` sau khi áp. **Fail-closed:** đầu vào rác (không hữu
 * hạn) trả `0` — KHÔNG mở lại cả phòng trần ngày (khác cách cũ: `gainedToday` rác cho thêm đầy trần).
 */
export function dailyGainAllowed(statToday: number, sourceToday: number, amount: number): number {
  if (!Number.isFinite(statToday) || !Number.isFinite(sourceToday) || !Number.isFinite(amount)) {
    return 0;
  }
  const sourceRoom = Math.max(0, DOAT_XA_GAIN_PER_SOURCE - sourceToday);
  const statRoom = Math.max(0, DOAT_XA_GAIN_PER_STAT - statToday);
  return Math.max(0, Math.min(amount, sourceRoom, statRoom));
}

// ===== Giữ lại qua kiếp =====

/** Thần thức khi sang kiếp: MẤT hết phần cộng (về 0, mục 6.1). */
export function rebirthThanThuc(): number {
  return THAN_THUC_REBIRTH_KEEP;
}

/**
 * Đạo tâm khi sang kiếp: GIỮ `DAO_TAM_REBIRTH_KEEP_RATE` (20%) phần cộng, tối đa `DAO_TAM_REBIRTH_KEEP_MAX` (10), mục 6.1.
 * Phần cộng <= 0 / không hữu hạn -> 0. **Làm tròn XUỐNG về SỐ NGUYÊN** (A chốt trên PR #3420): mọi phần cộng đều là số nguyên, nên kết quả giữ nguyên để tệp lưu X3 / hiển thị X6 KHÔNG dính đuôi nhiễu IEEE-754 (vd 7 × 0,2 = 1,4000000000000001 -> floor = 1).
 */
export function rebirthDaoTam(added: number): number {
  if (!Number.isFinite(added) || added <= 0) return 0;
  return Math.floor(Math.min(DAO_TAM_REBIRTH_KEEP_MAX, added * DAO_TAM_REBIRTH_KEEP_RATE));
}

// ===== Bế tử quan =====

/**
 * Phần cộng cơ hội bế tử quan từ TỔNG Đạo tâm (mục 6.1: "cộng 0,05 × đạo tâm / 100"), kẹp trần `BETU_QUAN_MAX` (0,05) — luôn dưới trần đột phá
 * `BETU_QUAN_CHANCE_CAP` (0,95, mục 4.2). `daoTamTotal` = TỔNG Đạo tâm (nền + phần cộng); không hữu hạn / âm -> 0.
 */
export function betuQuanBonus(daoTamTotal: number): number {
  if (!Number.isFinite(daoTamTotal) || daoTamTotal <= 0) return 0;
  return Math.min(BETU_QUAN_MAX, (BETU_QUAN_DAO_TAM_WEIGHT * daoTamTotal) / DAO_TAM_MAX);
}

// ===== Tin nhắn RIÊNG cho chủ =====

/**
 * Tên tin nhắn RIÊNG cho chủ nhân vật (mục 6.1: "Dữ liệu chỉ gửi cho chủ nhân vật, không vào state chung"): server `room.send(THAN_THUC_MSG, {thanThuc,daoTam})`,
 * client `this.on(THAN_THUC_MSG, ...)` — một nguồn cho cả hai bên, tránh lệch tên. Gửi phần CỘNG hiện tại; client cộng vào nền (từ cảnh giới) để hiện tổng.
 */
export const THAN_THUC_MSG = "thanThuc";

/** Phần cộng hai chỉ số hiện tại, gửi cho CHỦ (KHÔNG vào state chung). */
export interface ThanThucSyncMsg {
  thanThuc: number;
  daoTam: number;
}

function numField(raw: Record<string, unknown>, key: string): number | undefined {
  if (!hasOwn(raw, key)) return undefined;
  const v = raw[key];
  return typeof v === "number" && Number.isFinite(v) ? v : undefined;
}

/**
 * Client đọc `THAN_THUC_MSG` từ máy chủ (KHÔNG TIN — có thể mới hơn / lạ): cả hai số phải hữu hạn, kẹp [0, trần]; thiếu / sai kiểu -> `undefined` (client giữ nguyên giá trị cũ).
 */
export function parseThanThucSyncMsg(raw: unknown): ThanThucSyncMsg | undefined {
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const thanThuc = numField(raw as Record<string, unknown>, "thanThuc");
  const daoTam = numField(raw as Record<string, unknown>, "daoTam");
  if (thanThuc === undefined || daoTam === undefined) return undefined;
  return {
    thanThuc: Math.max(0, Math.min(THAN_THUC_MAX, thanThuc)),
    daoTam: Math.max(0, Math.min(DAO_TAM_MAX, daoTam)),
  };
}
