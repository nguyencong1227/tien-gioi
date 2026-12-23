// Từ ngoại hình công khai của một người (`Look` đã qua `displayLook`) tới: TỆP lớp cần nạp, khoá nhận dạng chung hàng (`lookKey`), bảng nhuộm từng lớp (mục 81, L2 / #1999).
// Thuần (không DOM): test bằng mẫu L0. Mã ngoại trang CHƯA có hình (D / E thêm tóc, mặt mới khi Dev I đã tắt, mục 82) VẼ NHƯ BỘ KHỞI ĐẦU CỦA Ô ĐÓ (mục đầu của danh sách có hình):
// người vẫn hiện, không trống; hai người khác mã nhưng cùng hình dùng CHUNG hàng (khoá quy về mã CÓ HÌNH).
import {
  CAST_POSES,
  ITEM_BY_ID,
  RARITY_COLORS,
  castStateOf,
  type AvatarState,
  type Gender,
  type Look,
} from "@tien-gioi/shared";
import type { LayerName } from "./anchors";
import type { LayerPalettes } from "./compose";
import { rampOf, type Rgb } from "./dye";
import { dyePaletteOf } from "./palettes";

/** Những gì gói hình CÓ (một bộ ảnh lớp ở một cỡ khung). Mỗi ô là danh sách mã có hình; mục ĐẦU là mặc định khi mã khác không có hình. */
export interface AvatarArtManifest {
  /** Thư mục cỡ khung (`40x52` = cỡ U người dùng chốt; `48x64` chỉ còn làm bản đối chiếu ở `docs/art`), khớp `docs/art/ngoai-hinh/l0/<cỡ>/`. */
  readonly size: string;
  readonly hair: readonly number[];
  readonly face: readonly number[];
  readonly boots: readonly number[];
  readonly weapon: readonly number[];
  /** id y phục có hình (`outfit-<id>-<giới>.png`); mục đầu là mặc định. */
  readonly outfits: readonly string[];
  /** Mã áo choàng (ô ngoại trang `cloak`) CÓ hình (`cloak-<mã>-<giới>.png`, cùng lưới khung với y phục). TÙY CHỌN: thiếu / rỗng = không có áo choàng nào (người chơi không bị vẽ thêm lớp). */
  readonly cloak?: readonly number[];
  /** Trạng thái hoạt ảnh CÓ hình (L0: `idle` / `walk` / `slash` + năm tư thế niệm chiêu `cast_*` từ #2430; `hurt` / `die` chưa vẽ): trạng thái ngoài danh sách thì cảnh giữ bản dựng sẵn / hàng cũ. */
  readonly states: readonly AvatarState[];
}

/** Mẫu L0 của Dev I (#1996/#2009): một kiểu tóc, một mặt, một hài, một kiếm, một y phục. Thay bằng bảng của gói thật khi có (cỡ khung đã chốt 40x52, #2365). */
export const AVATAR_ART_L0: AvatarArtManifest = {
  size: "40x52",
  hair: [1, 2, 3, 4, 5, 6, 7, 8],
  face: [1, 2, 3, 4, 5, 6],
  boots: [1, 3],
  weapon: [1],
  outfits: ["dao_bao"],
  states: [
    "idle",
    "walk",
    "run",
    "slash",
    ...CAST_POSES.map(castStateOf),
    "hurt",
    "die",
    "meditate",
  ],
};

/** Mọi thứ cần để dựng ngoại hình của MỘT người. */
export interface AvatarLookSpec {
  gender: Gender;
  look: Look;
  /** Màu gốc của vùng chính / phụ của y phục khi `dyeA` / `dyeB` = 0 (vd màu pháp bào đang mặc, màu độ hiếm). */
  defaults: { main: Rgb; sub: Rgb };
}

const hasOwn = (o: object, k: string): boolean => Object.prototype.hasOwnProperty.call(o, k);

/** Mã có hình thì giữ, không thì mục đầu của danh sách (mã lạ / số rác / danh sách rỗng đều không ném). */
export function artCode(code: unknown, have: readonly number[]): number {
  return typeof code === "number" && have.includes(code) ? code : (have[0] ?? 1);
}

function outfitArt(manifest: AvatarArtManifest): string {
  return manifest.outfits[0] ?? "dao_bao";
}

/** Màu hài (không có ô nhuộm riêng): sẫm trung tính + viền xám nhạt, như bản tham chiếu của I. */
export const BOOTS_MAIN: Rgb = 0x3a3f52;
export const BOOTS_SUB: Rgb = 0xd8dce6;
/**
 * Màu hài (chính, phụ) theo MÃ ngoại trang `boots` CÓ hình: mã 1 là hài mẫu (`BOOTS_MAIN` / `BOOTS_SUB`); mã 3 là hài Xích Mãng (`HAI_MAU` của I ở `client/scripts/avatar/hai.mjs`: da hài đỏ,
 * viền cổ + mũi bọc vàng). Hài không đi theo màu áo (`dyeA` / `dyeB`) mà theo mã.
 */
export const BOOTS_COLORS: Readonly<Record<number, readonly [Rgb, Rgb]>> = {
  1: [BOOTS_MAIN, BOOTS_SUB],
  3: [0xa83a30, 0xe6bc62],
};

/** Màu mặc định khi không có pháp bào (áo khởi đầu của mẫu L0). */
export const DEFAULT_MAIN: Rgb = 0xc9d6e6;
export const DEFAULT_SUB: Rgb = 0x2f5fa8;

/** Màu gốc mặc định của y phục theo pháp bào đang mặc: chính = `ItemDef.color`, phụ = màu độ hiếm (`RARITY_COLORS`). Không mặc / id lạ -> màu mặc định. */
export function robeDefaults(robeId: unknown): { main: Rgb; sub: Rgb } {
  if (typeof robeId !== "string" || robeId === "" || !hasOwn(ITEM_BY_ID, robeId))
    return { main: DEFAULT_MAIN, sub: DEFAULT_SUB };
  const def = ITEM_BY_ID[robeId]!;
  const sub = RARITY_COLORS[def.rarity];
  return {
    main: Number.isInteger(def.color) ? def.color : DEFAULT_MAIN,
    sub: typeof sub === "number" ? sub : DEFAULT_SUB,
  };
}

/** Tên tệp theo lớp: mọi lớp BẮT BUỘC có tệp, riêng `cloak` chỉ có khi người chơi mặc áo choàng CÓ hình. */
export type LayerFiles = Record<Exclude<LayerName, "cloak">, string> & { cloak?: string };

/** Tên tệp PNG của từng lớp trong gói của `manifest.size` (đường dẫn tương đối trong thư mục cỡ). `weapon` / `hairBack` / `hairFront` / `face` dùng chung hai giới. */
export function layerFilesOf(spec: AvatarLookSpec, m: AvatarArtManifest): LayerFiles {
  const g = spec.gender;
  const hair = artCode(spec.look.hair, m.hair);
  const face = artCode(spec.look.face, m.face);
  const boots = artCode(spec.look.boots, m.boots); // ô `boots` của Look = ngoại trang hài; mã chưa có hình về mục đầu
  const weapon = artCode(0, m.weapon);
  const cloakCode = spec.look.cloak;
  const cloak =
    typeof cloakCode === "number" && (m.cloak ?? []).includes(cloakCode) ? cloakCode : 0;
  return {
    ...(cloak > 0 ? { cloak: `cloak-${cloak}-${g}.png` } : {}),
    body: `body-${g}.png`,
    boots: `boots-${boots}-${g}.png`,
    outfit: `outfit-${outfitArt(m)}-${g}.png`,
    hairBack: `hair-${hair}-back.png`,
    hairFront: `hair-${hair}-front.png`,
    face: `face-${face}.png`,
    weapon: `weapon-${weapon}.png`,
  };
}

/**
 * Khoá nhận dạng: người có cùng khoá dùng CHUNG hàng ghép. Gồm cỡ khung, giới, MÃ CÓ HÌNH của từng ô (mã chưa có hình đã quy về mặc định, nên hai người khác mã
 * nhưng cùng hình trùng khoá) và mọi thứ ảnh hưởng MÀU (da, mắt, màu tóc, hai màu nhuộm, màu mặc định của y phục).
 */
export function avatarLookKey(spec: AvatarLookSpec, m: AvatarArtManifest): string {
  const f = layerFilesOf(spec, m);
  const l = spec.look;
  const col = [l.skin, l.eyeColor, l.hairColor, l.dyeA, l.dyeB].join(".");
  return `${m.size}|${spec.gender}|${f.hairBack}|${f.face}|${f.outfit}|${f.cloak ?? ""}|${f.boots}|${f.weapon}|${col}|${spec.defaults.main.toString(16)}.${spec.defaults.sub.toString(16)}`;
}

/**
 * Bảng nhuộm từng lớp: MỘT đối tượng bảng dùng chung cho mọi lớp (bộ ghép nhớ bảng tra màu theo định danh đối tượng, nên một bảng = một lần dựng), riêng `boots` có bảng
 * riêng (màu hài cố định, không đi theo `dyeA`). Mỗi lớp chỉ chứa dải màu quy ước của nó nên đưa đủ bảng cho mọi lớp là vô hại.
 */
export function layerPalettesOf(
  spec: AvatarLookSpec,
  m: AvatarArtManifest = AVATAR_ART_L0,
): LayerPalettes {
  const pal = dyePaletteOf(spec.look, spec.defaults);
  const [bootsMain, bootsSub] = BOOTS_COLORS[artCode(spec.look.boots, m.boots)] ?? [
    BOOTS_MAIN,
    BOOTS_SUB,
  ];
  const boots = { ...pal, main: rampOf(bootsMain), sub: rampOf(bootsSub) };
  return {
    body: pal,
    outfit: pal,
    cloak: pal,
    hairBack: pal,
    hairFront: pal,
    face: pal,
    weapon: pal,
    boots,
  };
}
