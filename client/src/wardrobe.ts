// Tủ đồ / ngoại trang (#2000 L5; `docs/THIET_KE_NGOAI_HINH.md` mục 8): phần THUẦN (không DOM) của thẻ "Ngoại trang" ở bảng nhân vật. Máy chủ gửi tin `wardrobe` (các `id` đang sở hữu) cho CHỦ;
// người chơi mặc / gỡ bằng `lookSet { look }`. Client dựng danh sách để vẽ và để KHÔNG gửi thứ chắc chắn bị từ chối, nhưng luật thật là `sanitizeLook(..., "wear")` ở máy chủ (cùng hàm của `shared/`):
// mục chưa sở hữu / sai giới thì ô giữ giá trị cũ. Không tin tin máy chủ: `readWardrobe` lọc id sai văn phạm, cắt `WARDROBE_MAX`, kẹp số.
import {
  ACHIEVEMENT_BY_ID,
  COSMETICS,
  COSMETIC_ID_RE,
  COSMETIC_SLOT_NAMES,
  DYE_COLOR_COUNT,
  MONSTER_BY_ID,
  QUEST_BY_ID,
  WARDROBE_MAX,
  cosmeticAvailable,
  cosmeticFitsGender,
  encodeLook,
  sanitizeLook,
  type CosmeticDef,
  type CosmeticSlot,
  type CosmeticSource,
  type Gender,
  type Look,
} from "@tien-gioi/shared";
import { AVATAR_ART_L0, type AvatarArtManifest } from "./gfx/avatar/look-assets";

/** Các ô ngoại trang người chơi đổi được ở tủ đồ (chế độ `wear` của `shared/`, không gồm hai ô nhuộm: nhuộm là ô bảng màu riêng). */
export const WARDROBE_SLOTS = [
  "outfit",
  "legs",
  "boots",
  "hat",
  "cloak",
  "accessory",
  "weaponSkin",
] as const satisfies readonly CosmeticSlot[];

/** Phí đổi ở Thợ Tóc tối đa chấp nhận từ máy chủ (kẹp: tin lạ không làm hiện số vô lý). */
export const WARDROBE_FEE_MAX = 1_000_000;

export interface WardrobeState {
  /** id ngoại trang đang sở hữu (mục `start` không nằm trong đây: ai cũng có) */
  owned: ReadonlySet<string>;
  /** Còn lần đổi miễn phí ở Thợ Tóc */
  salonFree: boolean;
  /** Phí các lần sau (Linh thạch) */
  salonFee: number;
}

const hasOwn = (o: object, k: string): boolean => Object.prototype.hasOwnProperty.call(o, k);

function field(raw: unknown, key: string): unknown {
  return raw !== null && typeof raw === "object" && !Array.isArray(raw) && hasOwn(raw, key)
    ? (raw as Record<string, unknown>)[key]
    : undefined;
}

/**
 * Đọc tin `wardrobe` (`WardrobeMsg`, KHÔNG TIN): `owned` phải là mảng (không phải thì bỏ cả tin), giữ id đúng văn phạm `COSMETIC_ID_RE`, bỏ trùng, cắt ở `WARDROBE_MAX`; `salonFree` chỉ đúng khi đúng
 * là `true`; `salonFee` số nguyên kẹp 0..`WARDROBE_FEE_MAX` (thiếu / rác = 0). Id không có trong bảng của client KHÔNG bị bỏ ở đây (máy chủ có thể mới hơn); chỉ lúc dựng danh sách mới bỏ qua.
 */
export function readWardrobe(raw: unknown): WardrobeState | undefined {
  const list = field(raw, "owned");
  if (!Array.isArray(list)) return undefined;
  const owned = new Set<string>();
  for (const id of list) {
    if (owned.size >= WARDROBE_MAX) break;
    if (typeof id === "string" && COSMETIC_ID_RE.test(id)) owned.add(id);
  }
  const fee = field(raw, "salonFee");
  return {
    owned,
    salonFree: field(raw, "salonFree") === true,
    salonFee:
      typeof fee === "number" && Number.isFinite(fee)
        ? Math.max(0, Math.min(WARDROBE_FEE_MAX, Math.floor(fee)))
        : 0,
  };
}

/** Cách có mục này, nói bằng lời (nguồn mở khoá của `shared/`). Tên thành tựu / nhiệm vụ / trùm tra bảng có thật; id lạ thì nói chung chung, không ném. */
export function sourceText(source: CosmeticSource): string {
  switch (source.kind) {
    case "start":
      return "Có sẵn cho mọi người.";
    case "shop":
      return `Mua ở người bán phục sức: ${source.price} Linh thạch.`;
    case "achievement": {
      const name = hasOwn(ACHIEVEMENT_BY_ID, source.id)
        ? ACHIEVEMENT_BY_ID[source.id]?.name
        : undefined;
      return name ? `Đạt thành tựu "${name}".` : "Đạt một thành tựu.";
    }
    case "quest": {
      const name = hasOwn(QUEST_BY_ID, source.id) ? QUEST_BY_ID[source.id]?.title : undefined;
      return name ? `Trả xong nhiệm vụ "${name}".` : "Trả xong một nhiệm vụ.";
    }
    case "duyen":
      return `Đổi bằng ${source.cost} Duyên ở Tam Sinh Thạch.`;
    case "boss": {
      const name = hasOwn(MONSTER_BY_ID, source.id) ? MONSTER_BY_ID[source.id]?.name : undefined;
      return name ? `Lần đầu hạ trùm ${name}.` : "Lần đầu hạ một trùm.";
    }
    case "sect_level":
      return `Tông môn của ngươi đạt cấp ${source.level}.`;
    case "event":
      return "Nhận trong sự kiện.";
  }
}

/**
 * Mục có hình lớp RIÊNG trong gói hình hiện có không: mặt / tóc / hài / ngoại hình vũ khí tra danh sách mã có hình của `manifest`; các ô còn lại (y phục, mũ, áo choàng, quần váy, phụ kiện)
 * chưa có hình riêng (bộ ghép vẽ như ô mặc định). Mục không có hình thì ĐEO ĐƯỢC nhưng người chơi KHÔNG thấy gì đổi: giao diện phải nói rõ để không ai mua / mặc nhầm tưởng đã đổi hình.
 */
export function hasLayerArt(
  slot: CosmeticSlot,
  code: number,
  manifest: AvatarArtManifest = AVATAR_ART_L0,
): boolean {
  switch (slot) {
    case "face":
      return manifest.face.includes(code);
    case "hair":
      return manifest.hair.includes(code);
    case "boots":
      return manifest.boots.includes(code);
    case "weaponSkin":
      return manifest.weapon.includes(code);
    default:
      return false;
  }
}

export type WardrobeItemStatus = "worn" | "owned" | "locked";

export interface WardrobeItem {
  id: string;
  name: string;
  desc: string;
  code: number;
  status: WardrobeItemStatus;
  /** Cách có được (chữ) */
  how: string;
  /** Có hình lớp riêng (xem `hasLayerArt`) */
  art: boolean;
}

export interface WardrobeSlotView {
  slot: CosmeticSlot;
  /** "Y phục", "Mũ phát quan"... */
  label: string;
  /** Mã đang đeo (0 = không đeo / theo trang bị) */
  worn: number;
  /** Các mục của ô theo mã tăng dần: hợp giới, chưa gỡ (mục đã gỡ mà ĐANG đeo vẫn hiện) */
  items: WardrobeItem[];
}

/**
 * Danh sách theo ô cho `look` hiện tại: mỗi mục `worn` (đang đeo) / `owned` (mặc được: mục `start` hoặc có trong kho) / `locked` (chưa có, kèm cách mở). Ô không có mục nào hợp giới vẫn có mặt
 * (danh sách rỗng) để giao diện nói "chưa có". Thuần, không sửa đầu vào.
 */
export function wardrobeView(
  look: Look,
  gender: Gender,
  owned: ReadonlySet<string>,
  table: readonly CosmeticDef[] = COSMETICS,
  manifest: AvatarArtManifest = AVATAR_ART_L0,
): WardrobeSlotView[] {
  return WARDROBE_SLOTS.map((slot) => {
    const worn = look[slot];
    const items = table
      .filter(
        (d) =>
          d.slot === slot &&
          cosmeticFitsGender(d, gender) &&
          (d.retired !== true || d.code === worn),
      )
      .sort((a, b) => a.code - b.code)
      .map((d): WardrobeItem => {
        const status: WardrobeItemStatus =
          d.code === worn
            ? "worn"
            : d.retired !== true && cosmeticAvailable(d, gender, owned)
              ? "owned"
              : "locked";
        return {
          id: d.id,
          name: d.name,
          desc: d.desc,
          code: d.code,
          status,
          how: sourceText(d.source),
          art: hasLayerArt(slot, d.code, manifest),
        };
      });
    return { slot, label: COSMETIC_SLOT_NAMES[slot], worn, items };
  });
}

/**
 * Đổi ô `slot` sang `code` (0 = gỡ) theo CHÍNH luật `wear` của máy chủ (`sanitizeLook`): trả ngoại hình MỚI, hoặc `undefined` nếu không có gì đổi (đã đeo đúng mã đó, ô lạ, mục chưa
 * sở hữu / sai giới / đã gỡ, mã không có trong bảng). Không sửa đầu vào.
 */
export function wearChange(
  look: Look,
  gender: Gender,
  owned: ReadonlySet<string>,
  slot: CosmeticSlot,
  code: number,
  table: readonly CosmeticDef[] = COSMETICS,
): Look | undefined {
  if (!(WARDROBE_SLOTS as readonly string[]).includes(slot)) return undefined;
  const next = sanitizeLook(
    { ...look, [slot]: code },
    { gender, owned, prev: look, mode: "wear", table },
  );
  return next[slot] !== look[slot] ? next : undefined; // `sanitizeLook` chỉ trả đúng `code` hoặc giữ giá trị cũ
}

/** Đổi màu nhuộm `key` (`dyeA` / `dyeB`) một nấc, vòng tròn 0..`DYE_COLOR_COUNT` (0 = màu gốc); qua `sanitizeLook` như mọi thay đổi. Hướng 0 / lạ: không đổi. */
export function dyeChange(
  look: Look,
  gender: Gender,
  key: "dyeA" | "dyeB",
  dir: number,
  table: readonly CosmeticDef[] = COSMETICS,
): Look | undefined {
  const step = dir > 0 ? 1 : dir < 0 ? -1 : 0;
  if (key !== "dyeA" && key !== "dyeB") return undefined; // hướng 0 / NaN: `to` = giá trị cũ nên bên dưới trả `undefined`
  const n = DYE_COLOR_COUNT + 1;
  const to = (((look[key] + step) % n) + n) % n;
  const next = sanitizeLook(
    { ...look, [key]: to },
    { gender, owned: new Set<string>(), prev: look, mode: "wear", table },
  );
  return next[key] !== look[key] ? next : undefined; // `sanitizeLook` chỉ trả đúng `to` hoặc giữ giá trị cũ
}

/** Nội dung tin `lookSet` cho một ngoại hình (chuỗi công khai; máy chủ làm sạch lại). */
export function lookSetPayload(look: Look): { look: string } {
  return { look: encodeLook(look) };
}
