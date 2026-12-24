// Mô hình THUẦN (không DOM, không Phaser) của hộp thoại Thợ Tóc / gương đồng (#2000 L5, phần 3, lát 1; `docs/THIET_KE_NGOAI_HINH.md` mục 8): đổi ô GỐC (mặt, màu mắt, tóc, màu tóc) bằng `lookSalon`.
//
// Luật là của MÁY CHỦ (`server/src/systems/look.ts`, `shared/src/look.ts`): client chỉ dựng lựa chọn, báo giá và đóng gói tin theo CHÍNH các hàm của `shared/` để thứ người chơi thấy = thứ máy chủ nhận,
// không đoán luật riêng. Máy chủ vẫn kiểm lại tất cả (ô sai thì giữ giá trị cũ, không đủ Linh thạch thì không trừ gì), nên mọi chỗ ở đây chỉ để VẼ / ẨN NÚT cho đúng.
//  - Ô đổi được: `LOOK_MODE_KEYS.salon` (da, mặt, màu mắt, tóc, màu tóc; da từ #2658). KHÔNG đổi giới tính sau khi tạo.
//  - Lựa chọn của ô mã (mặt, tóc): mục khởi đầu HOẶC đã sở hữu (`cosmeticAvailable`), hợp giới, chưa gỡ; ô màu: cả bảng màu.
//  - Phí: lần đầu của mỗi nhân vật miễn phí (`WardrobeMsg.salonFree`), các lần sau `salonFee`; KHÔNG đổi được gì (trùng hiện có) thì KHÔNG thu và KHÔNG tiêu lần miễn phí.
import {
  COSMETICS,
  LOOK_MODE_KEYS,
  LOOK_NPC_ID_RE,
  LOOK_SALON_FEE,
  cosmeticAvailable,
  encodeLook,
  sanitizeLook,
  type CosmeticDef,
  type CosmeticSlot,
  type Gender,
  type Look,
  type LookKey,
} from "@tien-gioi/shared";
import { lookOptions, type LookOption } from "./look-pick";

/** Các ô đổi được ở Thợ Tóc, theo thứ tự hiện lên (lấy từ `shared/`, không chép lại). */
export const SALON_KEYS: readonly LookKey[] = LOOK_MODE_KEYS.salon;

const isSalonKey = (k: LookKey): boolean => SALON_KEYS.includes(k);

/**
 * Các lựa chọn của ô `key` ở Thợ Tóc cho người giới `gender` đang sở hữu `owned`, xếp theo mã. Ô bảng màu dùng chung nhãn với màn tạo nhân vật (`lookOptions`); ô mã (mặt, tóc) gồm mục khởi đầu
 * và mục đã sở hữu. Ô không đổi được ở Thợ Tóc (y phục, nhuộm...) hoặc khoá lạ -> rỗng.
 */
export function salonOptions(
  key: LookKey,
  gender: Gender,
  owned: ReadonlySet<string>,
  table: readonly CosmeticDef[] = COSMETICS,
): LookOption[] {
  if (!isSalonKey(key)) return [];
  // Ô bảng màu: `lookOptions` đã trả đủ bảng, không phụ thuộc kho
  if (key === "skin" || key === "eyeColor" || key === "hairColor")
    return lookOptions(key, gender, table);
  return (
    table
      // `key` đã qua `isSalonKey` và nhánh bảng màu ở trên nên chỉ có thể là `face` / `hair` (cả hai là `CosmeticSlot`): ép kiểu an toàn
      .filter((d) => d.slot === (key as CosmeticSlot) && cosmeticAvailable(d, gender, owned))
      .sort((a, b) => a.code - b.code)
      .map((d) => ({ value: d.code, label: d.name }))
  );
}

/** Các ô có TỪ 2 lựa chọn trở lên (ô chỉ một lựa chọn thì không có gì để chọn, không hiện), theo thứ tự `SALON_KEYS`. */
export function salonPickableKeys(
  gender: Gender,
  owned: ReadonlySet<string>,
  table: readonly CosmeticDef[] = COSMETICS,
): LookKey[] {
  return SALON_KEYS.filter((k) => salonOptions(k, gender, owned, table).length >= 2);
}

/**
 * Bước tới / lui một lựa chọn của ô `key` (vòng tròn). Giá trị hiện tại không có trong danh sách (mục đã gỡ mà người này đang đeo, đổi giới...) thì nhảy về đầu (tiến) hoặc cuối (lui). Ô chỉ có một
 * lựa chọn, hướng 0, ô ngoài Thợ Tóc hoặc khoá lạ: không đổi. Trả `Look` MỚI, không sửa đầu vào.
 */
export function salonStep(
  look: Look,
  key: LookKey,
  dir: number,
  gender: Gender,
  owned: ReadonlySet<string>,
  table: readonly CosmeticDef[] = COSMETICS,
): Look {
  const opts = salonOptions(key, gender, owned, table);
  const step = dir > 0 ? 1 : dir < 0 ? -1 : 0;
  if (opts.length < 2 || step === 0) return { ...look };
  const at = opts.findIndex((o) => o.value === look[key]);
  const next = at < 0 ? (step > 0 ? 0 : opts.length - 1) : (at + step + opts.length) % opts.length;
  return { ...look, [key]: opts[next].value };
}

/** Chữ của lựa chọn hiện tại của ô `key` ở Thợ Tóc (rỗng nếu giá trị không có trong danh sách). */
export function salonChoiceLabel(
  look: Look,
  key: LookKey,
  gender: Gender,
  owned: ReadonlySet<string>,
  table: readonly CosmeticDef[] = COSMETICS,
): string {
  return salonOptions(key, gender, owned, table).find((o) => o.value === look[key])?.label ?? "";
}

/**
 * Làm sạch bản nháp `draft` theo luật Thợ Tóc của `shared/` (CHÍNH hàm máy chủ chạy): ô không thuộc Thợ Tóc, ô sai / chưa sở hữu giữ giá trị của `current`. Không sửa đầu vào.
 */
export function normalizeSalonLook(
  draft: unknown,
  current: Look,
  gender: Gender,
  owned: ReadonlySet<string>,
  table: readonly CosmeticDef[] = COSMETICS,
): Look {
  return sanitizeLook(draft, { gender, owned, prev: current, mode: "salon", table });
}

/** Ô (trong số ô Thợ Tóc) mà bản nháp ĐÃ làm sạch khác ngoại hình hiện có. */
export function salonChangedKeys(
  current: Look,
  draft: unknown,
  gender: Gender,
  owned: ReadonlySet<string>,
  table: readonly CosmeticDef[] = COSMETICS,
): LookKey[] {
  const clean = normalizeSalonLook(draft, current, gender, owned, table);
  return SALON_KEYS.filter((k) => clean[k] !== current[k]);
}

/** Bảng giá của Thợ Tóc, từ tin `wardrobe` (`WardrobeState.salonFree / salonFee`). */
export interface SalonOffer {
  /** Còn lần đổi miễn phí */
  free: boolean;
  /** Phí các lần sau (Linh thạch) */
  fee: number;
}

/** Lý do chưa bấm "Đổi" được: `unchanged` = bản nháp trùng hiện có; `coin` = không đủ Linh thạch; rỗng = bấm được. */
export type SalonBlock = "" | "unchanged" | "coin";

export interface SalonQuote {
  /** Các ô khác hiện có (sau khi làm sạch) */
  changedKeys: LookKey[];
  /** Linh thạch phải trả (0 nếu miễn phí hoặc không đổi gì) */
  cost: number;
  /** Lần này miễn phí (có đổi và còn lần miễn phí) */
  free: boolean;
  /** Bấm được không */
  canApply: boolean;
  block: SalonBlock;
}

/**
 * Báo giá một lần đổi: KHÔNG đổi được gì thì không thu gì và không tiêu lần miễn phí (đúng luật `lookSalon`); có đổi thì miễn phí nếu còn lần đầu, không thì `fee` và cần đủ Linh thạch `coin`.
 * `coin` không phải số nguyên >= 0 coi là 0; `fee` không hợp lệ coi là `LOOK_SALON_FEE` (không tin dữ liệu lạ, không bao giờ báo rẻ hơn thật: bảng chỉ chặn nút, máy chủ vẫn kiểm).
 */
export function salonQuote(
  current: Look,
  draft: unknown,
  offer: SalonOffer,
  coin: number,
  gender: Gender,
  owned: ReadonlySet<string>,
  table: readonly CosmeticDef[] = COSMETICS,
): SalonQuote {
  const changedKeys = salonChangedKeys(current, draft, gender, owned, table);
  const valid = (n: number): boolean => Number.isInteger(n) && n >= 0;
  if (changedKeys.length === 0)
    return { changedKeys, cost: 0, free: false, canApply: false, block: "unchanged" };
  if (offer.free) return { changedKeys, cost: 0, free: true, canApply: true, block: "" };
  const cost = valid(offer.fee) ? offer.fee : LOOK_SALON_FEE; // phí lạ: tính như bảng giá mặc định (không bao giờ báo rẻ hơn thật)
  const enough = (valid(coin) ? coin : 0) >= cost;
  return { changedKeys, cost, free: false, canApply: enough, block: enough ? "" : "coin" };
}

/**
 * Nội dung tin `lookSalon { npcId, look }`: bản nháp đã làm sạch rồi mã hoá chuỗi công khai. `npcId` không đúng dạng (`LOOK_NPC_ID_RE`) -> `undefined` (máy chủ sẽ bỏ im lặng tin sai, nên không gửi).
 */
export function salonPayload(
  npcId: string,
  current: Look,
  draft: unknown,
  gender: Gender,
  owned: ReadonlySet<string>,
  table: readonly CosmeticDef[] = COSMETICS,
): { npcId: string; look: string } | undefined {
  if (typeof npcId !== "string" || !LOOK_NPC_ID_RE.test(npcId)) return undefined;
  return { npcId, look: encodeLook(normalizeSalonLook(draft, current, gender, owned, table)) };
}
