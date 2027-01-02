// Tủ đồ / ngoại trang (#2000 L5; `docs/THIET_KE_NGOAI_HINH.md` mục 8): phần THUẦN (không DOM) của thẻ "Ngoại trang" ở bảng nhân vật. Máy chủ gửi tin `wardrobe` (các `id` đang sở hữu) cho CHỦ;
// người chơi mặc / gỡ bằng `lookSet { look }`. Client dựng danh sách để vẽ và để KHÔNG gửi thứ chắc chắn bị từ chối, nhưng luật thật là `sanitizeLook(..., "wear")` ở máy chủ (cùng hàm của `shared/`):
// mục chưa sở hữu / sai giới thì ô giữ giá trị cũ. Không tin tin máy chủ: `readWardrobe` lọc id sai văn phạm, cắt `WARDROBE_MAX`, kẹp số.
import {
  ACHIEVEMENT_BY_ID,
  COSMETICS,
  COSMETIC_SLOT_NAMES,
  LOOK_PALETTE_MAX,
  MONSTER_BY_ID,
  QUEST_BY_ID,
  cosmeticAvailable,
  cosmeticFitsGender,
  encodeLook,
  parseWardrobeMsg,
  sanitizeLook,
  type CosmeticDef,
  type CosmeticSlot,
  type CosmeticSource,
  type Gender,
  type Look,
  type PaletteLookKey,
} from "@tien-gioi/shared";
import { AVATAR_ART_L0, type AvatarArtManifest } from "./gfx/avatar/look-assets";

/**
 * Các ô MÃ người chơi đổi được ở tủ đồ (chế độ `wear` của `shared/`): bảy ô ngoại trang + hai ô gốc `hair` / `face` (#2658 phần c; mặt và tóc không có "không đeo", xem `REQUIRED_SLOTS`).
 * Ô bảng màu (da, màu mắt, màu tóc, hai màu nhuộm) KHÔNG nằm ở đây mà ở `ROOT_PALETTE_KEYS` / hai ô nhuộm. Test canh: ba nhóm hợp lại đúng `LOOK_MODE_KEYS.wear`.
 * Thứ tự: ô ngoại trang trước (giữ ô mặc định cũ khi bảng có mục), ô gốc sau.
 */
export const WARDROBE_SLOTS = [
  "outfit",
  "legs",
  "boots",
  "hat",
  "cloak",
  "accessory",
  "weaponSkin",
  "hair",
  "face",
] as const satisfies readonly CosmeticSlot[];

/** Ô của chế độ `wear` CHƯA hiện ở tủ đồ: vật ngự (mục 147) chờ lát client, và chỉ hiện khi cờ `NGU_KIEM` cho phép. Đổi sang ô khác thì giữ nguyên giá trị. */
export const HIDDEN_WEAR_SLOTS = ["mount"] as const satisfies readonly CosmeticSlot[];

/** Ô GỐC không có "không đeo" (ai cũng có mặt và tóc): bấm mục đang dùng không gỡ được, không có dòng "Không đeo". */
export const REQUIRED_SLOTS: readonly CosmeticSlot[] = ["face", "hair"];

/** Ô bảng màu của diện mạo đổi được ở tủ đồ (chọn từng nấc như nhuộm); khác hai ô nhuộm vì có màu thật để hiện (`lookSwatchColor`). */
export const ROOT_PALETTE_KEYS = ["skin", "eyeColor", "hairColor"] as const;
export type RootPaletteKey = (typeof ROOT_PALETTE_KEYS)[number];
/** Mọi ô bảng màu đổi được ở tủ đồ: ba ô diện mạo + hai ô nhuộm. */
export const WARDROBE_PALETTE_KEYS: readonly PaletteLookKey[] = [
  ...ROOT_PALETTE_KEYS,
  "dyeA",
  "dyeB",
];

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

/**
 * Đọc tin `wardrobe` (`WardrobeMsg`, KHÔNG TIN) bằng CHÍNH bộ đọc của `shared/` (`parseWardrobeMsg`: `owned` phải là mảng, id đúng `COSMETIC_ID_RE`, bỏ trùng, cắt `WARDROBE_MAX`, `salonFree` chỉ đúng khi
 * `true`, `salonFee` thiếu / rác = `LOOK_SALON_FEE`) rồi bọc `owned` thành `Set` và kẹp phí tối đa `WARDROBE_FEE_MAX`. Id không có trong bảng của client KHÔNG bị bỏ ở đây (máy chủ có thể mới hơn).
 */
export function readWardrobe(raw: unknown): WardrobeState | undefined {
  const msg = parseWardrobeMsg(raw);
  if (!msg) return undefined;
  return {
    owned: new Set(msg.owned),
    salonFree: msg.salonFree,
    salonFee: Math.min(msg.salonFee, WARDROBE_FEE_MAX),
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
 * Mục có hình lớp RIÊNG trong gói hình hiện có không: mỗi ô tra danh sách mã có hình của `manifest`; quần váy chưa có lớp nào
 * (bộ ghép vẽ như ô mặc định). Mục không có hình thì ĐEO ĐƯỢC nhưng người chơi KHÔNG thấy gì đổi: giao diện phải nói rõ để không ai mua / mặc nhầm tưởng đã đổi hình.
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
    case "outfit":
      return manifest.outfitCodes?.includes(code) ?? false;
    case "cloak":
      return manifest.cloak?.includes(code) ?? false;
    case "hat":
      return manifest.hat?.includes(code) ?? false;
    case "accessory":
      return manifest.accessory?.includes(code) ?? false;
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
  /** Ô gốc (mặt, tóc): luôn có một mục, không gỡ được */
  required: boolean;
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
    return {
      slot,
      label: COSMETIC_SLOT_NAMES[slot],
      worn,
      required: REQUIRED_SLOTS.includes(slot),
      items,
    };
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

/** Đổi một ô bảng màu một nấc, vòng tròn 0..`LOOK_PALETTE_MAX[key]`, qua `sanitizeLook` chế độ `wear` như mọi thay đổi; hướng 0 / NaN / ô không đổi được ở tủ đồ: `undefined`. */
export function paletteChange(
  look: Look,
  gender: Gender,
  key: PaletteLookKey,
  dir: number,
  table: readonly CosmeticDef[] = COSMETICS,
): Look | undefined {
  const step = dir > 0 ? 1 : dir < 0 ? -1 : 0;
  if (!(WARDROBE_PALETTE_KEYS as readonly string[]).includes(key)) return undefined;
  const n = LOOK_PALETTE_MAX[key] + 1;
  const to = (((look[key] + step) % n) + n) % n; // hướng 0 / NaN: `to` = giá trị cũ nên bên dưới trả `undefined`
  const next = sanitizeLook(
    { ...look, [key]: to },
    { gender, owned: new Set<string>(), prev: look, mode: "wear", table },
  );
  return next[key] !== look[key] ? next : undefined; // `sanitizeLook` chỉ trả đúng `to` hoặc giữ giá trị cũ
}

/** Đổi màu nhuộm `key` (`dyeA` / `dyeB`) một nấc, vòng tròn 0..`DYE_COLOR_COUNT` (0 = màu gốc): `paletteChange` cho hai ô nhuộm. */
export function dyeChange(
  look: Look,
  gender: Gender,
  key: "dyeA" | "dyeB",
  dir: number,
  table: readonly CosmeticDef[] = COSMETICS,
): Look | undefined {
  if (key !== "dyeA" && key !== "dyeB") return undefined;
  return paletteChange(look, gender, key, dir, table);
}

/** Nội dung tin `lookSet` cho một ngoại hình (chuỗi công khai; máy chủ làm sạch lại). */
export function lookSetPayload(look: Look): { look: string } {
  return { look: encodeLook(look) };
}

// ---------------------------------------------------------------- phần chữ / chọn cho giao diện (bảng Ngoại trang, lát 3b)

/** Lời nhắc cho mục đeo được nhưng chưa có hình lớp riêng (xem `hasLayerArt`): nói thẳng để không ai tưởng đã đổi hình. */
export const NO_ART_NOTE = "Chưa có hình riêng: đeo vào vẫn vẽ như mặc định.";

/** Nhãn trạng thái của một mục ở danh sách. */
export function itemBadge(status: WardrobeItemStatus): string {
  return status === "worn" ? "Đang đeo" : status === "owned" ? "Đeo" : "Chưa có";
}

/** Dòng chú thích dưới tên mục: mục khoá thì nói cách có được; mục đeo được mà chưa có hình riêng thì nhắc `NO_ART_NOTE`; còn lại rỗng. */
export function itemHint(item: WardrobeItem): string {
  if (item.status === "locked") return item.how;
  return item.art ? "" : NO_ART_NOTE;
}

/**
 * Mã gửi đi khi bấm mục `code` của ô: bấm mục ĐANG đeo thì gỡ (0), bấm mục khác thì đeo mục đó. Mục khoá / mã lạ: `undefined` (không gửi gì).
 * (`wearChange` vẫn kiểm lại bằng luật `wear` của máy chủ; hàm này chỉ chọn ý định.)
 */
export function clickedCode(sv: WardrobeSlotView, code: number): number | undefined {
  if (code === 0) return sv.required || sv.worn === 0 ? undefined : 0; // ô gốc không có "không đeo"
  const it = sv.items.find((i) => i.code === code);
  if (!it || it.status === "locked") return undefined;
  if (it.status === "worn") return sv.required ? undefined : 0; // bấm mục đang dùng: gỡ, trừ mặt / tóc
  return it.code;
}

/** Ô được chọn sẵn: ô `want` nếu còn trong danh sách, không thì ô đầu tiên có mục nào đó, không thì ô đầu. */
export function pickSlot(views: readonly WardrobeSlotView[], want?: string): CosmeticSlot {
  const hit = views.find((v) => v.slot === want);
  if (hit) return hit.slot;
  return (views.find((v) => v.items.length > 0) ?? views[0]).slot;
}

/** Lệnh `lookSet` vừa gửi đi mà chưa thấy máy chủ trả lời: ngoại hình cũ / mới (chuỗi chuẩn hoá `encodeLook`) và giờ gửi. */
export interface SentLook {
  prev: string;
  next: string;
  at: number;
}

/** Chờ tối đa bấy lâu cho `Player.look` của máy chủ đuổi kịp lệnh vừa gửi (tin `wardrobe` có thể tới trước bản vá state); quá hạn thì tin máy chủ (kể cả khi nó TỪ CHỐI). */
export const SENT_LOOK_HOLD_MS = 1500;

/**
 * Ngoại hình bảng nên hiện: ngay sau khi gửi `lookSet`, giữ bản vừa chọn trong lúc state máy chủ còn là bản CŨ (không nhấp nháy về cũ rồi mới nhảy sang mới); state đã khớp bản mới thì xong;
 * state khác cả hai, hoặc quá `SENT_LOOK_HOLD_MS`, thì lấy theo máy chủ (máy chủ từ chối là hiện lại bản cũ). Thuần: `server` là chuỗi đã chuẩn hoá.
 */
export function reconcileLook(
  server: string,
  sent: SentLook | null,
  now: number,
): { look: string; sent: SentLook | null } {
  if (!sent || server === sent.next) return { look: server, sent: null };
  if (server === sent.prev && now - sent.at < SENT_LOOK_HOLD_MS) return { look: sent.next, sent };
  return { look: server, sent: null };
}
