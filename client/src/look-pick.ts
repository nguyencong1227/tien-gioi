// Chọn ngoại hình lúc TẠO nhân vật (#2000 L2', phần 1; `docs/THIET_KE_NGOAI_HINH.md` mục 8): phần THUẦN (không DOM, không Phaser) của màn tạo nhân vật có xem trước.
//
// Luồng giống `gender-pick.ts`: lựa chọn KHÔNG đi qua `/api/character` mà theo LẦN VÀO PHÒNG ĐẦU TIÊN: giữ ở `localStorage` (`tg.pendingLook`) tới khi vào phòng thành công rồi xoá, và gửi ở
// `JoinOptions.look` mỗi lần vào cho tới lúc đó. Máy chủ chỉ dùng giá trị này khi TẠO hồ sơ mới và chạy `sanitizeLook(..., "create")` (chỉ mục khởi đầu hợp giới); client cũng làm sạch bằng CHÍNH
// hàm đó của `shared/` nên thứ người dùng thấy ở bản xem trước = thứ máy chủ nhận (không đoán luật riêng). Bộ nhớ có thể bị sửa tay: KHÔNG tin, rác thì coi như chưa chọn.
import {
  COSMETICS,
  COSMETIC_SLOT_NAMES,
  LOOK_KEYS,
  LOOK_PALETTE_MAX,
  LOOK_STR_MAX,
  cosmeticFitsGender,
  decodeLook,
  defaultLook,
  encodeLook,
  sanitizeLook,
  type CosmeticDef,
  type CosmeticSlot,
  type Gender,
  type Look,
  type LookKey,
  type PaletteLookKey,
} from "@tien-gioi/shared";

/** Khoá `localStorage` giữ ngoại hình khởi tạo cho tới lần vào phòng đầu thành công. */
export const PENDING_LOOK_KEY = "tg.pendingLook";

/** Bộ nhớ tối thiểu (khớp `Storage` / `GenderStorage`). */
export interface LookStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

const hasOwn = (o: object, k: string): boolean => Object.prototype.hasOwnProperty.call(o, k);

/** Chữ của một giá trị bảng màu: nhuộm "Màu gốc" (0) / "Màu n"; da, màu mắt, màu tóc "Tông n" (n từ 1). Một nguồn chung cho màn tạo nhân vật và tủ đồ. */
export function paletteLabel(key: LookKey, value: number): string {
  return key === "dyeA" || key === "dyeB"
    ? value === 0
      ? "Màu gốc"
      : `Màu ${value}`
    : `Tông ${value + 1}`;
}

/** Ô nhận chỉ số bảng màu (không qua `COSMETICS`). */
const isPaletteKey = (k: LookKey): k is PaletteLookKey => hasOwn(LOOK_PALETTE_MAX, k);

/** `face` / `hair` là ô GỐC: không có "trống" (ai cũng có mặt và tóc). */
const REQUIRED_KEYS: ReadonlySet<LookKey> = new Set<LookKey>(["face", "hair"]);

/** Chữ tên ô cho giao diện: ô mã dùng `COSMETIC_SLOT_NAMES`, ô bảng màu có tên riêng. */
export const LOOK_KEY_LABELS: Readonly<Record<LookKey, string>> = {
  skin: "Tông da",
  face: COSMETIC_SLOT_NAMES.face,
  eyeColor: "Màu mắt",
  hair: COSMETIC_SLOT_NAMES.hair,
  hairColor: "Màu tóc",
  outfit: COSMETIC_SLOT_NAMES.outfit,
  legs: COSMETIC_SLOT_NAMES.legs,
  boots: COSMETIC_SLOT_NAMES.boots,
  hat: COSMETIC_SLOT_NAMES.hat,
  cloak: COSMETIC_SLOT_NAMES.cloak,
  accessory: COSMETIC_SLOT_NAMES.accessory,
  weaponSkin: COSMETIC_SLOT_NAMES.weaponSkin,
  dyeA: "Màu nhuộm thứ nhất",
  dyeB: "Màu nhuộm thứ hai",
  mount: COSMETIC_SLOT_NAMES.mount,
};

export interface LookOption {
  /** Giá trị ghi vào `Look[key]` */
  value: number;
  /** Chữ cho giao diện (tên mục, hoặc "Tông n" / "Màu n" của bảng màu) */
  label: string;
}

/**
 * Các lựa chọn của ô `key` lúc TẠO nhân vật cho `gender`: ô bảng màu `0..LOOK_PALETTE_MAX` (nhuộm: 0 = "Màu gốc"); ô mã: chỉ mục KHỞI ĐẦU (`source.kind === "start"`), chưa gỡ, hợp giới,
 * xếp theo mã, thêm "Theo trang bị" (0) ở đầu cho ô ngoại trang (riêng `face` / `hair` không có 0). Khoá lạ -> rỗng.
 */
export function lookOptions(
  key: LookKey,
  gender: Gender,
  table: readonly CosmeticDef[] = COSMETICS,
): LookOption[] {
  if (!LOOK_KEYS.includes(key)) return [];
  if (isPaletteKey(key)) {
    const out: LookOption[] = [];
    for (let v = 0; v <= LOOK_PALETTE_MAX[key]; v++)
      out.push({ value: v, label: paletteLabel(key, v) });
    return out;
  }
  const defs = table
    .filter(
      (d) =>
        d.slot === (key as CosmeticSlot) &&
        d.retired !== true &&
        d.source.kind === "start" &&
        cosmeticFitsGender(d, gender),
    )
    .sort((a, b) => a.code - b.code);
  const out: LookOption[] = defs.map((d) => ({ value: d.code, label: d.name }));
  if (!REQUIRED_KEYS.has(key)) out.unshift({ value: 0, label: "Theo trang bị" });
  return out;
}

/** Các ô người chơi thật sự CHỌN được lúc tạo (từ 2 lựa chọn trở lên), theo thứ tự `LOOK_KEYS`: ô chỉ có một lựa chọn (vd chưa có y phục khởi đầu) không hiện. */
export function pickableLookKeys(
  gender: Gender,
  table: readonly CosmeticDef[] = COSMETICS,
): LookKey[] {
  return LOOK_KEYS.filter((k) => lookOptions(k, gender, table).length >= 2);
}

/** Làm sạch một ngoại hình theo luật TẠO nhân vật của `shared/` (cùng hàm máy chủ chạy): ô sai / không hợp giới thì giữ bộ khởi đầu của giới. */
export function normalizeCreateLook(
  raw: unknown,
  gender: Gender,
  table: readonly CosmeticDef[] = COSMETICS,
): Look {
  return sanitizeLook(raw, {
    gender,
    owned: new Set<string>(),
    prev: defaultLook(gender, table),
    mode: "create",
    table,
  });
}

/**
 * Đặt THẲNG lựa chọn của ô `key` về `value` (bấm một ô trong lưới chọn). Giá trị không nằm trong `lookOptions` (khoá lạ, số lẻ, mã không hợp giới / không phải mục khởi đầu) thì KHÔNG đổi:
 * lưới chỉ vẽ những giá trị hợp lệ, nhưng bộ nhớ / sự kiện giả không được phép đưa mã lạ vào ngoại hình. Trả `Look` MỚI, không sửa đầu vào.
 */
export function setLookChoice(
  look: Look,
  key: LookKey,
  value: number,
  gender: Gender,
  table: readonly CosmeticDef[] = COSMETICS,
): Look {
  if (!lookOptions(key, gender, table).some((o) => o.value === value)) return { ...look };
  return { ...look, [key]: value };
}

/** Một thẻ (tab) của bảng chọn: gom vài ô cùng chủ đề để người chơi không phải lướt qua cả chục ô một lúc. */
export interface LookTabDef {
  id: string;
  label: string;
  keys: readonly LookKey[];
}

/** Các thẻ theo thứ tự hiện; mỗi `LookKey` thuộc đúng MỘT thẻ (test canh: thêm ô mới ở `shared/` mà quên xếp vào đây thì test đỏ). */
export const LOOK_TAB_DEFS: readonly LookTabDef[] = [
  { id: "than", label: "Thân hình", keys: ["skin", "face", "eyeColor"] },
  { id: "toc", label: "Tóc", keys: ["hair", "hairColor"] },
  { id: "y-phuc", label: "Y phục", keys: ["outfit", "legs", "boots", "cloak"] },
  { id: "phu-kien", label: "Phụ kiện", keys: ["hat", "accessory", "weaponSkin", "mount"] },
  { id: "nhuom", label: "Nhuộm màu", keys: ["dyeA", "dyeB"] },
];

/** Thẻ NGƯỜI CHƠI thấy lúc tạo cho `gender`: mỗi thẻ chỉ giữ các ô chọn được (>= 2 lựa chọn), thẻ rỗng bỏ. Rỗng cả khi chưa có ô nào chọn được. */
export function lookTabs(
  gender: Gender,
  table: readonly CosmeticDef[] = COSMETICS,
): { id: string; label: string; keys: LookKey[] }[] {
  const pickable = new Set(pickableLookKeys(gender, table));
  return LOOK_TAB_DEFS.map((t) => ({
    id: t.id,
    label: t.label,
    keys: t.keys.filter((k) => pickable.has(k)),
  })).filter((t) => t.keys.length > 0);
}

/** Chữ của lựa chọn hiện tại của ô `key` (rỗng nếu giá trị không có trong danh sách). */
export function lookChoiceLabel(
  look: Look,
  key: LookKey,
  gender: Gender,
  table: readonly CosmeticDef[] = COSMETICS,
): string {
  return lookOptions(key, gender, table).find((o) => o.value === look[key])?.label ?? "";
}

/** Chuỗi ngoại hình có dạng hợp lệ (chưa kiểm nội dung): 1-3 ký tự `0-9a-z` mỗi ô, nối bằng ".", dài <= `LOOK_STR_MAX`. */
const LOOK_STR_RE = /^[0-9a-z]{1,3}(\.[0-9a-z]{1,3})*$/;

/**
 * Ngoại hình khởi tạo đang chờ gửi (chuỗi đã làm sạch theo luật TẠO của `gender`), hoặc `undefined` nếu chưa chọn / bộ nhớ chứa rác / bộ nhớ bị chặn. `undefined` nghĩa là KHÔNG gửi `look`
 * (máy chủ dùng bộ khởi đầu của giới), khác với "đã chọn bộ khởi đầu" thì gửi chuỗi đó.
 */
export function readPendingLook(
  storage: LookStorage,
  gender: Gender,
  table: readonly CosmeticDef[] = COSMETICS,
): string | undefined {
  let raw: string | null;
  try {
    raw = storage.getItem(PENDING_LOOK_KEY);
  } catch {
    return undefined; // trình duyệt chặn bộ nhớ (chế độ riêng tư): coi như chưa chọn
  }
  if (typeof raw !== "string" || raw.length > LOOK_STR_MAX || !LOOK_STR_RE.test(raw))
    return undefined;
  return encodeLook(normalizeCreateLook(decodeLook(raw, gender, table), gender, table));
}

/** Ghi ngoại hình đang chọn (đã làm sạch theo luật tạo của `gender`; ghi đè lần trước). Bộ nhớ bị chặn thì nuốt lỗi: vẫn vào game được. Trả chuỗi đã ghi. */
export function writePendingLook(
  storage: LookStorage,
  look: unknown,
  gender: Gender,
  table: readonly CosmeticDef[] = COSMETICS,
): string {
  const s = encodeLook(normalizeCreateLook(look, gender, table));
  try {
    storage.setItem(PENDING_LOOK_KEY, s);
  } catch {
    /* không lưu được thì lần vào này vẫn gửi bằng tham số, chỉ mất khả năng gửi lại khi tải lại trang */
  }
  return s;
}

/** Xoá sau lần vào phòng đầu thành công (từ đó ngoại hình do hồ sơ trên máy chủ quyết định). */
export function clearPendingLook(storage: LookStorage): void {
  try {
    storage.removeItem(PENDING_LOOK_KEY);
  } catch {
    /* như trên */
  }
}
