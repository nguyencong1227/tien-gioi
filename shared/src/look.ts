// Ngoại hình nhân vật theo LỚP (mục 81, `docs/THIET_KE_NGOAI_HINH.md` mục 2, 3, 5.1): `Look` = một số cho mỗi ô lớp, chuỗi công khai
// `Player.look`, và `sanitizeLook` (nơi DUY NHẤT quyết một giá trị ngoại hình có hợp lệ hay không; máy chủ không tin gì từ client / tệp lưu).
//
// Hợp đồng:
//  - Chuỗi công khai: các số hệ 36 theo `LOOK_KEYS`, nối bằng ".". Thêm ô mới CHỈ Ở CUỐI `LOOK_KEYS` (client cũ bỏ phần thừa, bản mới thiếu phần
//    cuối thì dùng giá trị mặc định của ô). Chuỗi dài tối đa `LOOK_STR_MAX`.
//  - `decodeLook` / `displayLook` KHÔNG BAO GIỜ ném lỗi; rác thì về `defaultLook`. `sanitizeLook` cũng không ném: ô nào sai thì GIỮ giá trị hiện có.
//  - Ngoại hình chỉ là hình thức: không có chỉ số nào ở đây.
import { DEFAULT_GENDER, type Gender } from "./appearance";
import {
  COSMETICS,
  cosmeticAt,
  cosmeticAvailable,
  cosmeticFitsGender,
  type CosmeticDef,
  type CosmeticSlot,
} from "./cosmetics";

/** THỨ TỰ = thứ tự trong chuỗi công khai: chỉ được THÊM Ở CUỐI, không đổi chỗ, không xoá. */
export const LOOK_KEYS = [
  "skin",
  "face",
  "eyeColor",
  "hair",
  "hairColor",
  "outfit",
  "legs",
  "boots",
  "hat",
  "cloak",
  "accessory",
  "weaponSkin",
  "dyeA",
  "dyeB",
  "mount",
] as const;

export type LookKey = (typeof LOOK_KEYS)[number];

/** Mỗi giá trị là số nguyên >= 0. Với ô mã (`CODE_LOOK_KEYS`): 0 = trống / theo trang bị (riêng `face`, `hair` không có 0). Với ô bảng màu: chỉ số màu. */
export type Look = Record<LookKey, number>;

/** Ô nhận chỉ số BẢNG MÀU (không qua `COSMETICS`): tông da, màu mắt, màu tóc, hai màu nhuộm (0 = màu gốc của lớp). */
export const PALETTE_LOOK_KEYS = ["skin", "eyeColor", "hairColor", "dyeA", "dyeB"] as const;
export type PaletteLookKey = (typeof PALETTE_LOOK_KEYS)[number];

/** Ô nhận MÃ từ `COSMETICS` (tên ô = tên `CosmeticSlot`). */
export const CODE_LOOK_KEYS = [
  "face",
  "hair",
  "outfit",
  "legs",
  "boots",
  "hat",
  "cloak",
  "accessory",
  "weaponSkin",
  "mount",
] as const satisfies readonly CosmeticSlot[];

/** Số tông da / màu mắt / màu tóc / màu nhuộm hiện có (bảng màu RGB nằm ở client, `gfx/avatar`; đây chỉ là số lượng hợp lệ). Thêm màu thì chỉ thêm ở CUỐI bảng: chỉ số cũ nằm trong tệp lưu. */
export const SKIN_TONE_COUNT = 12;
export const EYE_COLOR_COUNT = 8;
export const HAIR_COLOR_COUNT = 12;
export const DYE_COLOR_COUNT = 16;

/** Giá trị lớn nhất hợp lệ của mỗi ô bảng màu (`dyeA` / `dyeB`: 0 = không nhuộm, 1..16 = màu). */
export const LOOK_PALETTE_MAX: Record<PaletteLookKey, number> = {
  skin: SKIN_TONE_COUNT - 1,
  eyeColor: EYE_COLOR_COUNT - 1,
  hairColor: HAIR_COLOR_COUNT - 1,
  dyeA: DYE_COLOR_COUNT,
  dyeB: DYE_COLOR_COUNT,
};

/** Ô GỐC không có "trống": ai cũng có mặt và tóc. */
const REQUIRED_CODE_KEYS: ReadonlySet<LookKey> = new Set<LookKey>(["face", "hair"]);

/** Độ dài tối đa của chuỗi ngoại hình (15 ô x tối đa 3 chữ số + 14 dấu chấm = 59; chừa dư cho ô thêm sau này). */
export const LOOK_STR_MAX = 96;

/**
 * Ai được đổi ô nào, ở đâu:
 *  - `create`: lúc tạo nhân vật, MỌI ô, nhưng chỉ mục khởi đầu (`start`) (chưa có kho ngoại trang).
 *  - `salon`: Thợ Tóc / gương đồng: tông da, mặt, màu mắt, tóc, màu tóc (giới tính cố định sau khi tạo; QUYET_DINH_M3 mục 96.4, A chốt 24/12: da đổi lại được).
 *  - `wear`: tủ đồ: TẤT CẢ ô trừ giới tính, tức da, mặt, màu mắt, tóc, màu tóc (cùng năm ô với `salon`) + y phục, quần váy, hài, mũ, áo choàng, phụ kiện, ngoại hình vũ khí, hai màu nhuộm, vật ngự. Đổi ở tủ đồ
 *    KHÔNG thu phí (chỉ mục đã sở hữu / khởi đầu, như mọi ô ngoại trang); Thợ Tóc giữ luật "lần đầu miễn phí, sau đó thu Linh thạch" đã có. Mở rộng tương thích ngược: máy chủ cũ bỏ qua ô
 *    ngoài `mode` của nó, không đổi `PROTOCOL_VERSION`.
 */
export type LookMode = "create" | "salon" | "wear";

export const LOOK_MODE_KEYS: Readonly<Record<LookMode, readonly LookKey[]>> = {
  create: LOOK_KEYS,
  salon: ["skin", "face", "eyeColor", "hair", "hairColor"],
  wear: [
    "skin",
    "face",
    "eyeColor",
    "hair",
    "hairColor",
    "outfit",
    "legs",
    "boots",
    "hat",
    "cloak",
    "accessory",
    "weaponSkin",
    "dyeA",
    "dyeB",
    "mount",
  ],
};

const hasOwn = (o: object, k: string): boolean => Object.prototype.hasOwnProperty.call(o, k);

const isPaletteKey = (k: LookKey): k is PaletteLookKey => hasOwn(LOOK_PALETTE_MAX, k);

/** Mục khởi đầu (miễn phí) có mã nhỏ nhất của ô `slot` dùng được cho `gender`; không có thì 0. */
function firstStartCode(slot: CosmeticSlot, gender: Gender, table: readonly CosmeticDef[]): number {
  let best = 0;
  for (const d of table) {
    if (d.slot !== slot || d.retired === true || d.source.kind !== "start") continue;
    if (!cosmeticFitsGender(d, gender)) continue;
    if (best === 0 || d.code < best) best = d.code;
  }
  return best;
}

/**
 * Bộ ngoại hình khởi đầu của giới: da / mắt / tóc màu đầu bảng, mặt và tóc là mục khởi đầu có mã nhỏ nhất, ngoại trang trống (theo trang bị).
 * Hồ sơ cũ (không có `look`) và client cũ dùng bộ này: không ai bị đổi hình bất ngờ. Nhân vật TẠO MỚI dùng `newLook`.
 */
export function defaultLook(
  gender: Gender = DEFAULT_GENDER,
  table: readonly CosmeticDef[] = COSMETICS,
): Look {
  const l = {} as Look;
  for (const k of LOOK_KEYS) l[k] = 0;
  l.face = firstStartCode("face", gender, table);
  l.hair = firstStartCode("hair", gender, table);
  return l;
}

/** Mặt / tóc riêng của nhân vật tạo mới, đè lên `defaultLook` (hai giới ở `defaultLook` trùng mặt 1 + tóc 1 nên gần như một hình, #3985). */
const NEW_LOOK_CODES: Readonly<Record<Gender, Partial<Record<"face" | "hair", number>>>> = {
  nam: {},
  nu: { face: 4, hair: 11 },
};

/**
 * Bộ ngoại hình mặc định CHỈ cho nhân vật TẠO MỚI. Không dùng ở chỗ nạp hồ sơ, đọc chuỗi hay vẽ người khác: những chỗ đó giữ `defaultLook`, nếu không nhân vật cũ bị đổi hình.
 * Mã không còn là mục khởi đầu dùng được cho giới (gỡ khỏi bảng, đổi nguồn) thì ô đó về `defaultLook`.
 */
export function newLook(
  gender: Gender = DEFAULT_GENDER,
  table: readonly CosmeticDef[] = COSMETICS,
): Look {
  const l = defaultLook(gender, table);
  for (const k of ["face", "hair"] as const) {
    const code = NEW_LOOK_CODES[gender][k];
    const def = code === undefined ? undefined : cosmeticAt(k, code, table);
    if (
      def &&
      def.retired !== true &&
      def.source.kind === "start" &&
      cosmeticFitsGender(def, gender)
    )
      l[k] = def.code;
  }
  return l;
}

const toBase36 = (n: number): string =>
  Number.isInteger(n) && n > 0 ? Math.min(n, 46655).toString(36) : "0";

/** Chuỗi công khai của `l` (số hệ 36 theo `LOOK_KEYS`, nối bằng "."). Giá trị không phải số nguyên >= 0 coi là 0. */
export function encodeLook(l: Look): string {
  return LOOK_KEYS.map((k) => toBase36(l[k])).join(".");
}

/** Đọc một ô từ chuỗi: 1-3 ký tự `0-9a-z` (chữ HOA / dấu / rỗng là rác). */
const PART_RE = /^[0-9a-z]{1,3}$/;

/** Đọc chuỗi theo `fallback` từng ô: thiếu hoặc hỏng ô nào thì lấy ô đó của `fallback`. KHÔNG kiểm khoảng / sở hữu. */
function parseLook(s: unknown, fallback: Look): Look {
  if (typeof s !== "string" || s.length === 0 || s.length > LOOK_STR_MAX) return { ...fallback };
  const parts = s.split(".");
  const out = {} as Look;
  LOOK_KEYS.forEach((k, i) => {
    const p = parts[i];
    out[k] = p !== undefined && PART_RE.test(p) ? parseInt(p, 36) : fallback[k];
  });
  return out;
}

/** Đọc một đối tượng thường (chỉ thuộc tính RIÊNG, số nguyên >= 0) theo `fallback` từng ô. */
function pickLook(o: unknown, fallback: Look): Look {
  const out = {} as Look;
  for (const k of LOOK_KEYS) {
    const v =
      o !== null && typeof o === "object" && !Array.isArray(o) && hasOwn(o, k)
        ? (o as Record<string, unknown>)[k]
        : undefined;
    out[k] = typeof v === "number" && Number.isInteger(v) && v >= 0 ? v : fallback[k];
  }
  return out;
}

/** Chuỗi công khai -> `Look`; rác / thiếu ô thì lấy bộ khởi đầu của `gender`. Không kiểm khoảng (xem `displayLook` / `sanitizeLook`). Không ném lỗi. */
export function decodeLook(
  s: unknown,
  gender: Gender = DEFAULT_GENDER,
  table: readonly CosmeticDef[] = COSMETICS,
): Look {
  return parseLook(s, defaultLook(gender, table));
}

/**
 * Cho CLIENT vẽ người BẤT KỲ (state công khai, máy chủ có thể mới hơn / cũ hơn client): `decodeLook` rồi đưa mọi ô về giá trị VẼ ĐƯỢC:
 * màu ngoài bảng -> 0; mã lạ (không có trong bảng của client) -> 0, riêng `face` / `hair` -> bộ khởi đầu của giới. KHÔNG kiểm sở hữu / hợp giới
 * (đó là việc của máy chủ lúc nhận `lookSet`, người khác đã đeo hợp lệ rồi).
 */
export function displayLook(
  s: unknown,
  gender: Gender = DEFAULT_GENDER,
  table: readonly CosmeticDef[] = COSMETICS,
): Look {
  const def = defaultLook(gender, table);
  const l = decodeLook(s, gender, table);
  for (const k of LOOK_KEYS) {
    if (isPaletteKey(k)) {
      if (l[k] > LOOK_PALETTE_MAX[k]) l[k] = 0;
    } else if (l[k] !== 0 && !cosmeticAt(k as CosmeticSlot, l[k], table)) {
      l[k] = REQUIRED_CODE_KEYS.has(k) ? def[k] : 0;
    } else if (l[k] === 0 && REQUIRED_CODE_KEYS.has(k)) {
      l[k] = def[k];
    }
  }
  return l;
}

/**
 * Vật ngự cần VẼ cho một người (mục 147): mục ô `mount` mà `look.mount` trỏ tới, hoặc `null` = PHI KIẾM (mặc định) khi mã 0, mã lạ (không còn
 * trong bảng của bên vẽ) hoặc `realm` chưa đủ `ride.minRealm`. Mục `retired` vẫn vẽ (người đang dùng giữ nguyên). Chỉ ảnh hưởng hình.
 */
export function mountOf(
  look: Pick<Look, "mount">,
  realm: number,
  table: readonly CosmeticDef[] = COSMETICS,
): CosmeticDef | null {
  const def = cosmeticAt("mount", look.mount, table);
  if (!def) return null;
  const min = def.ride?.minRealm;
  return min === undefined || realm >= min ? def : null;
}

export interface SanitizeLookCtx {
  /** Giới của nhân vật (từ hồ sơ, KHÔNG từ tin nhắn). */
  gender: Gender;
  /** id ngoại trang đang sở hữu (`Soul.wardrobe.owned`, lấy từ máy chủ, KHÔNG từ tin nhắn). */
  owned: ReadonlySet<string>;
  /** Ngoại hình hiện có: ô nào không đổi được / sai thì giữ nguyên giá trị này. */
  prev: Look;
  mode: LookMode;
  /** Chỉ để test thay bảng. */
  table?: readonly CosmeticDef[];
}

/**
 * Làm sạch một yêu cầu đổi ngoại hình. `raw` là chuỗi công khai hoặc một đối tượng `{ <ô>: số }` (bất kỳ thứ gì khác = không đổi gì).
 * Với từng ô THUỘC `mode` (`LOOK_MODE_KEYS`): giá trị hợp lệ thì nhận, KHÔNG hợp lệ thì GIỮ giá trị hiện có của ô đó (không ném lỗi, không từ chối cả yêu cầu);
 * ô ngoài `mode` luôn giữ nguyên. Vì vậy một mục đã gỡ / mất quyền mà người này ĐANG đeo vẫn còn nguyên (gửi lại đúng mã đó không đổi gì), nhưng gỡ ra rồi thì không mặc lại được. Hợp lệ nghĩa là:
 *  - ô bảng màu: số nguyên trong `0..LOOK_PALETTE_MAX`;
 *  - ô mã: bằng giá trị hiện có (không đổi), hoặc `0` (chỉ ô ngoại trang; `face` / `hair` không có 0), hoặc mục có thật, hợp giới, chưa gỡ, và
 *    (`create`: là mục `start`; còn lại: `start` hoặc có trong `owned`).
 * Không sửa `prev`.
 */
export function sanitizeLook(raw: unknown, ctx: SanitizeLookCtx): Look {
  const table = ctx.table ?? COSMETICS;
  const base = pickLook(ctx.prev, defaultLook(ctx.gender, table)); // chính `prev` cũng được làm sạch kiểu số (file lưu hỏng)
  if (!hasOwn(LOOK_MODE_KEYS, ctx.mode)) return base;
  const cand =
    typeof raw === "string"
      ? parseLook(raw, base)
      : raw !== null && typeof raw === "object" && !Array.isArray(raw)
        ? pickLook(raw, base)
        : base;
  const out: Look = { ...base };
  for (const k of LOOK_MODE_KEYS[ctx.mode]) {
    const v = cand[k];
    if (isPaletteKey(k)) {
      if (v >= 0 && v <= LOOK_PALETTE_MAX[k]) out[k] = v;
      continue;
    }
    if (v === 0) {
      if (!REQUIRED_CODE_KEYS.has(k)) out[k] = 0;
      continue;
    }
    const def = cosmeticAt(k as CosmeticSlot, v, table);
    if (!def) continue;
    const ok =
      ctx.mode === "create"
        ? def.retired !== true && cosmeticFitsGender(def, ctx.gender) && def.source.kind === "start"
        : cosmeticAvailable(def, ctx.gender, ctx.owned);
    if (ok) out[k] = v;
  }
  // Hai ô gốc luôn có giá trị dùng được (hồ sơ hỏng có sẵn 0 cũng được kéo về khởi đầu): trạng thái công khai `Player.look` luôn "sạch".
  const def = defaultLook(ctx.gender, table);
  for (const k of REQUIRED_CODE_KEYS) if (out[k] === 0) out[k] = def[k];
  return out;
}
