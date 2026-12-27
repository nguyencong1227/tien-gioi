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
import { FRAME_GRID_LAYERS } from "./indexed";
import type { LayerPalettes } from "./compose";
import { rampOf, type Rgb } from "./dye";
import { greyHairRamp, greyStageOf } from "./grey-hair";
import { dyePaletteOf } from "./palettes";
import robeItems from "./robe-items.json";

/** Những gì gói hình CÓ (một bộ ảnh lớp ở một cỡ khung). Mỗi ô là danh sách mã có hình; mục ĐẦU là mặc định khi mã khác không có hình. */
export interface AvatarArtManifest {
  /** Thư mục cỡ khung (`40x52` = cỡ U người dùng chốt; `48x64` chỉ còn làm bản đối chiếu ở `docs/art`), khớp `docs/art/ngoai-hinh/l0/<cỡ>/`. */
  readonly size: string;
  readonly hair: readonly number[];
  readonly face: readonly number[];
  readonly boots: readonly number[];
  /** Mã kiếm: `1` = kiếm mẫu (mặc định, mục đầu) và mã ô ngoại trang `weaponSkin` CÓ hình (`weapon-<mã>.png`, vd `4` = `ws_giao_hon`). */
  readonly weapon: readonly number[];
  /**
   * id VŨ KHÍ đang trang bị CÓ hình (`weapon-<id>.png`, hình theo trang bị; id là món `slot: "weapon"` của `ITEM_BY_ID`). TÙY CHỌN: thiếu / rỗng = mọi người dùng kiếm mẫu. Vũ khí không có
   * hình (món mới chưa vẽ) cũng dùng kiếm mẫu. Ngoại trang `weaponSkin` có hình THẮNG vũ khí trang bị.
   */
  readonly weaponItems?: readonly string[];
  /**
   * id y phục THEO BẬC áo bào có hình (`outfit-<id>-<giới>.png`, id thuộc `OUTFIT_BAC`); mục đầu là mặc định. Người chơi mặc bậc nào dùng bộ của bậc đó; bậc đó thiếu hình thì lùi về
   * bậc thấp hơn gần nhất CÓ hình (rồi mới tới mục đầu).
   * Thứ tự KHÔNG phải thứ tự bậc: mục đầu là bộ MẪU (chưa biết bậc, vd bản xem trước), bậc suy từ id bằng `OUTFIT_BAC`.
   */
  readonly outfits: readonly string[];
  /**
   * Mã y phục NGOẠI TRANG (ô `outfit` của `look`, `shared/src/cosmetics.ts`) CÓ hình (`outfit-<mã>-<giới>.png`, cùng lưới khung). TÙY CHỌN: thiếu / rỗng = mọi người dùng bộ theo bậc áo bào.
   * Mã có hình thì thay bộ theo bậc VÀ thay màu gốc của y phục (`OUTFIT_COLORS`, màu pháp bào không còn tác dụng).
   */
  readonly outfitCodes?: readonly number[];
  /**
   * id PHÁP BÀO đang trang bị CÓ hình riêng theo tên món (`outfit-<id>-<giới>.png`, #2378): thay bộ theo bậc và màu gốc của y phục (`OUTFIT_ITEM_COLORS`). TÙY CHỌN: thiếu / rỗng = mọi người
   * dùng bộ theo bậc. Y phục ngoại trang (`outfitCodes`) vẫn THẮNG. Tờ tải lỗi thì kho lớp lùi về bộ theo bậc (`outfitFallbackOf`).
   */
  readonly outfitItems?: readonly string[];
  /** Mã áo choàng (ô ngoại trang `cloak`) CÓ hình (`cloak-<mã>-<giới>.png`, cùng lưới khung với y phục). TÙY CHỌN: thiếu / rỗng = không có áo choàng nào (người chơi không bị vẽ thêm lớp). */
  readonly cloak?: readonly number[];
  /**
   * Mã mũ (ô ngoại trang `hat`, #2581) CÓ hình (`hat-<mã>.png`, ô ĐẦU 1 cột x 3 hàng như tờ tóc, CHUNG hai giới). TÙY CHỌN: thiếu / rỗng = không ai bị vẽ mũ. Lớp chỉ hiện khi `anchors.json` có tên `hat`
   * trong `thu_tu_lop` của hướng đó (đã ghi ở cuối cả ba hướng) VÀ người chơi đội mũ có hình.
   */
  readonly hat?: readonly number[];
  /**
   * Mã phụ kiện (ô ngoại trang `accessory`, #2582) CÓ hình (`accessory-<mã>-<giới>.png`, cùng lưới khung với y phục, riêng nam / nữ). TÙY CHỌN: thiếu / rỗng = không ai bị vẽ phụ kiện. Lớp chỉ hiện khi
   * `anchors.json` có tên `accessory` trong `thu_tu_lop` của hướng đó (ngay dưới `hairFront`) VÀ người chơi đeo phụ kiện có hình.
   */
  readonly accessory?: readonly number[];
  /** Trạng thái hoạt ảnh CÓ hình (L0: `idle` / `walk` / `slash` + năm tư thế niệm chiêu `cast_*` từ #2430; `hurt` / `die` chưa vẽ): trạng thái ngoài danh sách thì cảnh giữ bản dựng sẵn / hàng cũ. */
  readonly states: readonly AvatarState[];
}

/** Dãy mã liền nhau từ `a` tới `b` (gồm cả hai đầu). */
const day = (a: number, b: number): number[] => Array.from({ length: b - a + 1 }, (_, i) => a + i);

/** Gói hình đang có trong game (thư mục `client/public/assets/avatar/40x52/`; `goi-avatar-game.test.ts` canh đủ tệp). Hình được đi TRƯỚC bảng `COSMETICS`: mã chưa có món thì `displayLook` bỏ, không ai mặc được. */
export const AVATAR_ART_L0: AvatarArtManifest = {
  size: "40x52",
  hair: day(1, 75),
  face: day(1, 70),
  boots: [1, ...day(3, 19)],
  weapon: [1, ...day(4, 55)],
  weaponItems: [
    "lang_nha_kiem",
    "hac_ho_kiem",
    "xich_mang_kiem",
    "huyen_quy_kiem",
    "suong_vu_kiem",
    "hac_giao_kiem",
    "han_vu_kiem",
    "kiem_nanh_nguyet",
    "kiem_giac_giao",
    "kiem_hat_vi",
    "kiem_tan_y",
    "kiem_pha_an",
  ],
  outfits: ["dao_bao", "vai_tho", "phap_y", "kim_van", "vu_y", "tien_bao"],
  outfitCodes: day(3, 55),
  outfitItems: robeItems, // tệp SINH theo tick của người dùng (`npm run ao-mon:dong-goi -w server`), đừng sửa tay; rỗng = chưa món nào được duyệt
  hat: [...day(1, 21), 23, 24, 25, 27, ...day(30, 34), 36],
  accessory: day(1, 60),
  cloak: day(2, 34),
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
  /** Bậc áo bào đang mặc (`robeBacOf`: `reqRealm` của pháp bào, 0 = không mặc / Phàm Nhân). THIẾU = chưa biết (bản xem trước): dùng bộ mẫu (mục đầu của `outfits`). */
  bac?: number;
  /** id pháp bào đang trang bị (`Player.robe`): chọn hình áo theo tên món (`outfitItems`). THIẾU / "" = chỉ theo bậc. */
  robe?: string;
  /** id vũ khí đang trang bị (`Player.weapon`, "" = tay không). THIẾU = chưa biết (bản xem trước cũ): kiếm mẫu. */
  weapon?: string;
  /** Mức tóc bạc theo tuổi 0..3 (mục 118). THIẾU / số lạ = 0, không bạc: tủ đồ, cửa hàng, thợ tóc luôn xem màu tóc gốc. */
  grey?: number;
}

const hasOwn = (o: object, k: string): boolean => Object.prototype.hasOwnProperty.call(o, k);

/** Mã có hình thì giữ, không thì mục đầu của danh sách (mã lạ / số rác / danh sách rỗng đều không ném). */
export function artCode(code: unknown, have: readonly number[]): number {
  return typeof code === "number" && have.includes(code) ? code : (have[0] ?? 1);
}

/** Y phục theo bậc áo bào, chỉ số = bậc (`reqRealm` của pháp bào: 0 Phàm Nhân ... 5 Hóa Thần); bậc cao hơn dùng bộ cuối. Khớp `OUTFIT_BAC` ở `client/scripts/avatar/compose.mjs` (test canh). */
export const OUTFIT_BAC: readonly string[] = [
  "vai_tho",
  "dao_bao",
  "phap_y",
  "kim_van",
  "vu_y",
  "tien_bao",
];

/** Bậc áo bào của id pháp bào: `reqRealm` của món ô `robe`; không mặc / id lạ / không phải áo bào -> 0 (Phàm Nhân). */
export function robeBacOf(robeId: unknown): number {
  if (typeof robeId !== "string" || robeId === "" || !hasOwn(ITEM_BY_ID, robeId)) return 0;
  const eq = ITEM_BY_ID[robeId]!.equip;
  return eq?.slot === "robe" && Number.isInteger(eq.reqRealm) && eq.reqRealm > 0 ? eq.reqRealm : 0;
}

/**
 * id y phục theo bậc: bộ của bậc đó nếu có hình, không thì bậc thấp hơn gần nhất có hình, không thì mục đầu (danh sách rỗng -> `dao_bao`). CHƯA BIẾT bậc (thiếu, âm, lẻ, NaN, không phải số:
 * bản xem trước không có pháp bào, số rác) thì dùng bộ mẫu = mục đầu; bậc 0 (Phàm Nhân) là bậc THẬT, ra `vai_tho`.
 */
export function outfitByBac(m: AvatarArtManifest, bac: unknown): string {
  const have = m.outfits;
  if (typeof bac !== "number" || !Number.isInteger(bac) || bac < 0) return have[0] ?? "dao_bao";
  for (let i = Math.min(bac, OUTFIT_BAC.length - 1); i >= 0; i--)
    if (have.includes(OUTFIT_BAC[i]!)) return OUTFIT_BAC[i]!;
  return have[0] ?? "dao_bao";
}

/** Mã y phục ngoại trang CÓ hình mà người này đang mặc; 0 = không (mặc bộ theo bậc áo bào). */
export function outfitCodeOf(spec: AvatarLookSpec, m: AvatarArtManifest): number {
  const c = spec.look.outfit;
  return typeof c === "number" && c > 0 && (m.outfitCodes ?? []).includes(c) ? c : 0;
}

/**
 * Màu gốc (chính, phụ) của y phục NGOẠI TRANG khi người chơi chưa nhuộm (`Y_PHUC_MAU`, `SHOP_MAU`, `OUTFITS_KD_MAU` của I ở `client/scripts/avatar/`): thay màu pháp bào, vì áo ngoại trang
 * là áo khác hẳn chứ không phải áo bào đổi màu.
 */
export const OUTFIT_COLORS: Readonly<Record<number, readonly [Rgb, Rgb]>> = {
  3: [0x94a0b4, 0x2a2d3c],
  4: [0xa3c0cc, 0x4a7084],
  5: [0xcfe0f2, 0x4f86c8],
  6: [0x9aa58c, 0x5b4a3a],
  7: [0x4b4a60, 0xa08a62],
  8: [0xf3f7fc, 0x62b0dc],
  9: [0xb8663c, 0x3c4258],
  10: [0x8fb8a4, 0x2f5d56],
  11: [0xf0a8b4, 0x7a4a8c],
  12: [0xe8e6de, 0x3a3f56],
  13: [0x4c6a8c, 0x5a3a28],
  14: [0x2f5488, 0x1d2440],
  15: [0xeab4da, 0x7f58c4],
  16: [0xd2452f, 0x7c1f3c],
  17: [0xf0eee4, 0x3e4a4c],
  18: [0x2c2f62, 0x7a62c4],
  19: [0xd9b36a, 0xa8302c],
  20: [0xb98a52, 0x4e3524],
  21: [0xdff0e4, 0xe58aa8],
  22: [0x2f8f8a, 0xa83a5c],
  23: [0xe6ecf2, 0x2f6ea6],
  24: [0xc3d0dc, 0xb82f3e],
  25: [0x7c8798, 0x9a2f34],
  26: [0x7fae8e, 0x3d6b4a],
  27: [0xd8486a, 0x4f9a94],
  28: [0x3c3560, 0x6f78c0],
  29: [0xf0a8b8, 0x9a7ad0],
  30: [0x4a5666, 0x2c3440],
  31: [0x4a4356, 0x6e2f42],
  32: [0xc42a34, 0x7c1622],
  33: [0xbfe2f2, 0x5b9ad6],
  34: [0xc2a35e, 0x7a6236],
  35: [0xefe0bc, 0xcc5a2a],
  36: [0x34406e, 0xc43a54],
  37: [0xa9743f, 0x3f5a62],
  38: [0xeef2f6, 0x2f5fc0],
  39: [0x343848, 0xb42c3c],
  40: [0xd9c4f0, 0x7a3fa8],
  41: [0xf0e6cc, 0x2c3468],
  42: [0x9a8468, 0x5a7488],
  43: [0x4a4046, 0xe8602c],
  44: [0xf2eef8, 0x8f5cc8],
  45: [0x2e3142, 0x4a7ab8],
  46: [0x9ad8b4, 0x4f927c],
  47: [0xb8322c, 0xe88a34],
  48: [0xf4c4d0, 0x7c8cd8],
  49: [0xf0eee8, 0x2e3038],
  50: [0x4a4668, 0xc83a30],
  51: [0x7a3028, 0xc8382e],
  52: [0x38407c, 0xe0503c],
  53: [0x2f7f8c, 0xd8443a],
  54: [0x3a3148, 0xd02c3c],
  55: [0x7c4418, 0xe07818],
};

/**
 * Màu gốc (chính, phụ) của áo vẽ theo TÊN MÓN khi chưa nhuộm (`AO_TB_MAU` / `AO_TB2_MAU` của I ở `client/scripts/avatar/ao-trang-bi*.mjs`, test canh): đúng màu người dùng thấy trên trang
 * duyệt, không phải `ItemDef.color` + màu độ hiếm.
 */
export const OUTFIT_ITEM_COLORS: Readonly<Record<string, readonly [Rgb, Rgb]>> = {
  tho_nhung_bao: [0xe9dcc2, 0x4ba368],
  hac_ho_bao: [0x3b3430, 0xe8a838],
  xich_lan_bao: [0xb8302a, 0x5c1420],
  suong_ho_bao: [0xd9e7ec, 0x6f86b4],
  quy_giap_bao: [0x6c7d5c, 0x3f5a4a],
  giao_lan_bao: [0x23507c, 0x46c4c0],
  han_lang_bao: [0x7fa6cc, 0x3c5478],
  bao_huyet_nguyet: [0x54303a, 0xd23434],
  bao_lan_giao: [0x2f5f95, 0x8ccfe4],
  bao_sa_giap: [0xb08a54, 0x8a4cb4],
  bao_khoi_giap: [0x8a919c, 0x8a5a34],
  bao_hao_quang: [0x7f8a9c, 0xe6d9ae],
};

/** id pháp bào có hình theo TÊN MÓN mà người này đang mặc; "" = không (mặc y phục ngoại trang, món chưa có hình, id lạ, món không phải áo bào). */
export function outfitItemOf(spec: AvatarLookSpec, m: AvatarArtManifest): string {
  const id = spec.robe;
  return typeof id === "string" &&
    outfitCodeOf(spec, m) === 0 &&
    (m.outfitItems ?? []).includes(id) &&
    hasOwn(OUTFIT_ITEM_COLORS, id) &&
    hasOwn(ITEM_BY_ID, id) &&
    ITEM_BY_ID[id]!.equip?.slot === "robe"
    ? id
    : "";
}

/** Ngoại hình dùng thay khi tờ áo theo tên món tải LỖI: đúng hình cũ (bộ theo bậc + màu pháp bào). `null` = người này không mặc áo theo tên món. */
export function outfitFallbackOf(
  spec: AvatarLookSpec,
  m: AvatarArtManifest,
): AvatarLookSpec | null {
  return outfitItemOf(spec, m) ? { ...spec, robe: "" } : null;
}

/** Màu gốc y phục THẬT SỰ dùng: của áo ngoại trang nếu mặc áo ngoại trang có hình (và có bảng màu), rồi của áo vẽ theo tên món, không thì của pháp bào (`spec.defaults`). */
export function outfitDefaultsOf(
  spec: AvatarLookSpec,
  m: AvatarArtManifest,
): { main: Rgb; sub: Rgb } {
  const c = OUTFIT_COLORS[outfitCodeOf(spec, m)] ?? OUTFIT_ITEM_COLORS[outfitItemOf(spec, m)];
  return c ? { main: c[0], sub: c[1] } : spec.defaults;
}

/** Mã áo choàng ngoại trang CÓ hình mà người này đang mặc (ô `cloak` của `look`, `AvatarArtManifest.cloak`); 0 = không mặc / mã chưa có hình. */
export function cloakCodeOf(spec: AvatarLookSpec, m: AvatarArtManifest): number {
  const c = spec.look.cloak;
  return typeof c === "number" && (m.cloak ?? []).includes(c) ? c : 0;
}

/**
 * Màu (chính, phụ) của áo choàng theo MÃ (`CHOANG_MAU` của I ở `client/scripts/avatar/ao-choang.mjs`, test canh): bảng nhuộm RIÊNG, không theo màu pháp bào và không theo
 * hai ô nhuộm `dyeA` / `dyeB` (áo choàng là món ngoại trang có màu cố định, như hài). Mã thiếu trong bảng thì dùng chung bảng nhuộm của y phục.
 */
export const CLOAK_COLORS: Readonly<Record<number, readonly [Rgb, Rgb]>> = {
  2: [0x2f3f70, 0xa9c4e6],
  3: [0x33262f, 0xa81f30],
  4: [0xf1f5fb, 0x9cc3ea],
  5: [0xf2f3f0, 0x2c303c],
  6: [0x35262c, 0xe2562c],
  7: [0x2f7466, 0xe0c070],
  8: [0xe9ece6, 0x4f7484],
  9: [0x1f7a78, 0x3458b0],
  10: [0xd4dae2, 0x343a4c],
  11: [0x3a3052, 0x9a4a78],
  12: [0x9c2434, 0xe8743a],
  13: [0x4f9a4a, 0xc8e08a],
  14: [0xe0943a, 0x3a2420],
  15: [0x28305c, 0x7c62d0],
  16: [0x2f86a4, 0xee5a30],
  17: [0xf4ecf0, 0xe87c9c],
  18: [0x8c2f38, 0x3aa09a],
  19: [0x3c2c48, 0xd8402e],
  20: [0x28305c, 0x4cd0a0],
  21: [0x2c3c64, 0x58b0e0],
  22: [0x2f6cc0, 0xd8405c],
  23: [0x7c2430, 0xf08038],
  24: [0x2c7480, 0xf08cb0],
  25: [0x24485c, 0x6c8c94],
  26: [0x5894c8, 0xf0686c],
  27: [0x7c5c90, 0xe8542c],
  28: [0xb8a8e0, 0x4c84b8],
  29: [0x343048, 0xd83c34],
  30: [0x4c8c8c, 0xf090a8],
  31: [0x302c3c, 0xc83848],
  32: [0x4858a8, 0xb8b0f0],
  33: [0x2c78a8, 0xe85030],
  34: [0x6888a8, 0xe85030],
};

/**
 * Màu (chính, phụ) của kiếm NGOẠI TRANG `weaponSkin` theo mã (`KIEM_MAU` của I ở `client/scripts/avatar/kiem.mjs`, test canh): không có vật phẩm để lấy màu nên ghi ở bảng này.
 * Kiếm theo trang bị lấy màu từ chính món đó (`ItemDef.color` + màu độ hiếm, như thanh kiếm đeo sau lưng của bản dựng sẵn).
 */
export const WEAPON_SKIN_COLORS: Readonly<Record<number, readonly [Rgb, Rgb]>> = {
  4: [0x2a3550, 0x8a6ae0],
  5: [0x7cc0d2, 0x2f6f9c],
  6: [0xe2562c, 0xffc84e],
  7: [0x9adcf6, 0x3f80d4],
  8: [0x7fb85a, 0x3f7a3c],
  9: [0xece4cc, 0xd0402e],
  10: [0xf1ead6, 0x3c5a96],
  11: [0xf29ab4, 0xb84a6c],
  12: [0xffd24a, 0x5a4ac8],
  13: [0x66c9a4, 0x1f6650],
  14: [0x9c2f2f, 0x2a2a38],
  15: [0xf0c65a, 0x4a6ac0],
  16: [0xd2566e, 0x6a2440],
  17: [0x58b06a, 0x2a5a3c],
  18: [0x6c7486, 0x9a3030],
  19: [0x8fa3c8, 0x3a2c4a],
  20: [0x9fb4c6, 0x2f7a68],
  21: [0x6fc0d8, 0x2c4f7a],
  22: [0x5fae94, 0xc6d4e6],
  23: [0x7a8290, 0x8a2a2a],
  24: [0xd99a5c, 0x6a3426],
  25: [0xf0d27a, 0x58b8f0],
  26: [0x8f9bb0, 0x4a5268],
  27: [0xe6dcc4, 0x7a4a34],
  28: [0xd86a34, 0x5a2c24],
  29: [0x4a5a80, 0x9a2f3a],
  30: [0x6aa84f, 0x7a3f8c],
  31: [0x2c3458, 0x8fb4e0],
  32: [0xf2b8cc, 0xb8486e],
  33: [0x5c6480, 0x2e3140],
  34: [0xe86a34, 0x2f7fc0],
  35: [0x6fb0a4, 0xb03a3a],
  36: [0xe8f0f4, 0xb83a34],
  37: [0x3c3048, 0xd0342c],
  38: [0x6cc49a, 0xd84a5a],
  39: [0xf0ece0, 0x343848],
  40: [0x6c7078, 0xd8a040],
  41: [0x8a5a3c, 0xd0342c],
  42: [0xf4ece0, 0xe86a34],
  43: [0xb8c8d8, 0x3c78b8],
  44: [0xd82c30, 0xe8c890],
  45: [0x4ca048, 0xa8d860],
  46: [0xb83c34, 0xf8e898],
  47: [0x8c5c34, 0x4c9858],
  48: [0x9c6c3c, 0xc83c34],
  49: [0xe84c50, 0x48a8d8],
  50: [0xa87848, 0x2c8c84],
  51: [0xf0bc48, 0x40b8a0],
  52: [0xe85828, 0xf8c040],
  53: [0xb8c8d8, 0x7c4c34],
  54: [0xc83430, 0xf0c050],
  55: [0xf8d458, 0xe870a8],
};

/** Hình kiếm của một người: `key` = phần giữa của tên tệp (`weapon-<key>.png`), `colors` = bảng nhuộm riêng (kiếm mẫu `1` không có: chỉ dùng dải thép / vàng / chuôi cố định). */
export interface WeaponArt {
  key: string;
  colors?: readonly [Rgb, Rgb];
}

/**
 * Kiếm CÓ hình mà người này cầm: ngoại trang `weaponSkin` có hình (mã trong `weapon`, kèm bảng màu) thắng; không thì vũ khí đang trang bị có hình (`weaponItems`, màu theo món);
 * không thì kiếm mẫu. Id lạ / khoá prototype / món không phải vũ khí -> kiếm mẫu.
 */
export function weaponArtOf(spec: AvatarLookSpec, m: AvatarArtManifest): WeaponArt {
  const skin = spec.look.weaponSkin;
  const skinColors = typeof skin === "number" ? WEAPON_SKIN_COLORS[skin] : undefined;
  if (typeof skin === "number" && skin > 0 && skinColors && m.weapon.includes(skin))
    return { key: String(skin), colors: skinColors };
  const id = spec.weapon;
  if (
    typeof id === "string" &&
    (m.weaponItems ?? []).includes(id) &&
    hasOwn(ITEM_BY_ID, id) &&
    ITEM_BY_ID[id]!.equip?.slot === "weapon"
  ) {
    const def = ITEM_BY_ID[id]!;
    const sub = RARITY_COLORS[def.rarity];
    return {
      key: id,
      colors: [
        Number.isInteger(def.color) ? def.color : DEFAULT_MAIN,
        typeof sub === "number" ? sub : DEFAULT_SUB,
      ],
    };
  }
  return { key: String(artCode(0, m.weapon)) };
}

/** Mã mũ ngoại trang CÓ hình mà người này đang đội (ô `hat` của `look`, `AvatarArtManifest.hat`); 0 = không đội / mã chưa có hình. */
export function hatCodeOf(spec: AvatarLookSpec, m: AvatarArtManifest): number {
  const c = spec.look.hat;
  return typeof c === "number" && (m.hat ?? []).includes(c) ? c : 0;
}

/**
 * Màu (chính, phụ) của mũ theo MÃ (`MU_MAU` của I ở `client/scripts/avatar/mu.mjs`, test canh): bảng nhuộm RIÊNG, không theo màu pháp bào và không theo `dyeA` / `dyeB` (mũ là món ngoại trang có
 * màu cố định, như áo choàng và hài). Mã thiếu trong bảng thì dùng chung bảng nhuộm của y phục.
 */
export const HAT_COLORS: Readonly<Record<number, readonly [Rgb, Rgb]>> = {
  1: [0x37436e, 0x9fb4d8],
  2: [0xd2a95e, 0x8c4a2c],
  3: [0x2a2f52, 0x58c79a],
  4: [0xdfe8f4, 0xb83244],
  5: [0xc9b07a, 0x7fb4cc],
  6: [0xb8303c, 0x3fae9c],
  7: [0xe9edf5, 0x3f8fd0],
  8: [0x343a4e, 0x8c2f3c],
  9: [0x23263a, 0x7fc8b4],
  10: [0xe08a4c, 0xf2b4b8],
  11: [0x5f9a58, 0xe0607c],
  12: [0x8d97a8, 0xc2303a],
  13: [0x3f5a86, 0x24324e],
  14: [0x8a5a38, 0x5a3826],
  15: [0xc4cedc, 0x4a9ac0],
  16: [0x5a4038, 0xc8323c],
  17: [0x4f9a58, 0x8cc46a],
  18: [0xe39a3c, 0x4a2c22],
  19: [0xe2b652, 0xb8343e],
  20: [0xe0567a, 0x5ac0b4],
  21: [0x2c3044, 0xc9a24a],
  23: [0xf2c04a, 0xe8783a],
  24: [0xf4f0f4, 0xf08aa4],
  25: [0xa4dcf6, 0x5a9ae0],
  27: [0xb8382e, 0x7a4a30],
  30: [0xe8502c, 0xf8a83c],
  31: [0xe8cf96, 0x8c3a30],
  32: [0xf2f0ea, 0x4a86d0],
  33: [0xb08a52, 0xf8d040],
  34: [0xd83428, 0xf08c2c],
  36: [0xe04030, 0xf8b848],
};

/** Mã phụ kiện ngoại trang CÓ hình mà người này đang đeo (ô `accessory` của `look`, `AvatarArtManifest.accessory`); 0 = không đeo / mã chưa có hình. */
export function accessoryCodeOf(spec: AvatarLookSpec, m: AvatarArtManifest): number {
  const c = spec.look.accessory;
  return typeof c === "number" && (m.accessory ?? []).includes(c) ? c : 0;
}

/**
 * Màu (chính, phụ) của phụ kiện theo MÃ (`PHU_KIEN_MAU` của I ở `client/scripts/avatar/phu-kien.mjs`, test canh): bảng nhuộm RIÊNG như áo choàng và mũ (không theo màu pháp bào, không theo `dyeA` /
 * `dyeB`). Mã thiếu trong bảng thì dùng chung bảng nhuộm của y phục.
 */
export const ACCESSORY_COLORS: Readonly<Record<number, readonly [Rgb, Rgb]>> = {
  1: [0x5cc79c, 0xb8454f],
  2: [0xb9a7e6, 0x6fc3dc],
  3: [0xaab4cc, 0x5a4590],
  4: [0xb02c38, 0xf0d080],
  5: [0x2f8f8a, 0x3a4a9c],
  6: [0xe0303c, 0xff9a8a],
  7: [0xf0a050, 0xfff0dc],
  8: [0xdce8ff, 0x7fa8f0],
  9: [0xc23a3a, 0xf0d9a0],
  10: [0xd9963c, 0xc03a34],
  11: [0xcfe4f6, 0x4f8fd8],
  12: [0xffd873, 0xf08a3c],
  13: [0x3fa58c, 0xf2c45a],
  14: [0x8a4a2c, 0xe0b050],
  15: [0xe86a5c, 0xf6d9a0],
  16: [0x7fd6f2, 0xf2a6dc],
  17: [0x5a2f2a, 0xc23a3a],
  18: [0x4f9fd8, 0xf0c04c],
  19: [0xf4d6e4, 0x8fb8f0],
  20: [0xe0463c, 0xf0b040],
  21: [0x5f8a4c, 0xb8924e],
  22: [0xb98d52, 0x4f9a4c],
  23: [0x5fb8e8, 0x3a3f8c],
  24: [0x5fb878, 0xe8dc9a],
  25: [0xc8343a, 0xf0c050],
  26: [0xf0a860, 0xb86a34],
  27: [0xe0503c, 0x3f6fc8],
  28: [0xf2dc8c, 0xc8302c],
  29: [0x3c4458, 0xd83a34],
  30: [0xf4e6a8, 0xc89a3c],
  31: [0x58c8e8, 0xf0c850],
  32: [0x5c8c5a, 0xb8c878],
  33: [0xb0403a, 0x3a62b0],
  34: [0x86c8ec, 0x4a86d8],
  35: [0xf4f0ec, 0xf0a0a8],
  36: [0xf0ece0, 0x343848],
  37: [0xe87890, 0xf4d078],
  38: [0x6a8c78, 0xe86030],
  39: [0xf8dce4, 0xe87898],
  40: [0x2c9c84, 0x2848a8],
  41: [0xf4f0e8, 0x6cb04c],
  42: [0xb8a4f0, 0xf4a8dc],
  43: [0xc83c30, 0x3c6cd0],
  44: [0xf07030, 0x70c0e8],
  45: [0xf4e8c8, 0xa84838],
  46: [0xf0c458, 0xd05040],
  47: [0xf0bc48, 0xb87828],
  48: [0xf4ece4, 0xe87848],
  49: [0xf49cb8, 0xf8c8d8],
  50: [0xc87838, 0xc83c34],
  51: [0xf4c84c, 0xb87c28],
  52: [0xe0984c, 0xd03c40],
  53: [0x3c4c80, 0xe8504c],
  54: [0xb4c4dc, 0x58a8e8],
  55: [0xf8b4c0, 0xe87890],
  56: [0xb8d4e8, 0x4858a0],
  57: [0x5890d0, 0x90dcf0],
  58: [0xe8607c, 0xb03058],
  59: [0x68c878, 0xf0a048],
  60: [0xf07030, 0xf8b840],
};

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
  // hài shop, khởi đầu, trang phục đợt 2-6 (`SHOP_MAU.boots`, `HAI_KD_MAU`, `HAI_TP*_MAU` của I)
  4: [0x74563e, 0xa88a62],
  5: [0x44587a, 0xaeb4bc],
  6: [0x5c6c84, 0xa8b2c0],
  7: [0x44566e, 0xb8ae98],
  8: [0x94804e, 0x6c5634],
  9: [0x4a382e, 0x94744a],
  10: [0x96505e, 0xb8a27c],
  11: [0x466080, 0xb09a5e],
  12: [0x80603e, 0x8e4440],
  13: [0x6a7384, 0xa08550],
  14: [0x8c4a5c, 0xb8949c],
  15: [0x40363c, 0xb0502e],
  16: [0xa8788a, 0x8a4c66],
  17: [0x6c5038, 0x40302a],
  18: [0x7a3034, 0xc06a38],
  19: [0xa88a54, 0x6e4c30],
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
export type LayerFiles = Record<Exclude<LayerName, "cloak" | "hat" | "accessory">, string> & {
  cloak?: string;
  hat?: string;
  accessory?: string;
};

/** Tên tệp PNG của từng lớp trong gói của `manifest.size` (đường dẫn tương đối trong thư mục cỡ). `weapon` / `hairBack` / `hairFront` / `face` dùng chung hai giới. */
/** Nhóm tờ GỐC (`co_ban`, anchors v2): tờ lưới khung của nhóm này giữ tên `<tờ>.png`; nhóm khác thêm đuôi `-<nhóm>` (`<tờ>-chieu.png`, `<tờ>-chieu_cao.png`). */
export const BASE_SHEET_GROUP = "co_ban";

/** Đuôi tên tệp của tờ lưới khung thuộc nhóm `group`: rỗng cho nhóm gốc / không nhóm (gói bản 1). */
export function groupFileSuffix(group: string | null | undefined): string {
  return group && group !== BASE_SHEET_GROUP ? `-${group}` : "";
}

/**
 * Tên tệp PNG của từng lớp. `group` (anchors v2, `nhom`): CHỈ tờ lưới khung (thân, hài, y phục, áo choàng, phụ kiện) tách theo nhóm động tác (`<tờ>-<nhóm>.png`); tờ ô đầu và tờ kiếm không tách.
 * Thiếu `group` / nhóm gốc thì ra đúng tên cũ.
 */
export function layerFilesOf(
  spec: AvatarLookSpec,
  m: AvatarArtManifest,
  group?: string | null,
): LayerFiles {
  const files = layerBaseFilesOf(spec, m);
  const sfx = groupFileSuffix(group);
  if (!sfx) return files;
  const out: Record<string, string> = { ...files };
  for (const layer of Object.keys(out))
    if (FRAME_GRID_LAYERS.has(layer as LayerName))
      out[layer] = out[layer]!.replace(/\.png$/, `${sfx}.png`);
  return out as LayerFiles;
}

function layerBaseFilesOf(spec: AvatarLookSpec, m: AvatarArtManifest): LayerFiles {
  const g = spec.gender;
  const hair = artCode(spec.look.hair, m.hair);
  const face = artCode(spec.look.face, m.face);
  const boots = artCode(spec.look.boots, m.boots); // ô `boots` của Look = ngoại trang hài; mã chưa có hình về mục đầu
  const weapon = weaponArtOf(spec, m).key;
  const outfitCode = outfitCodeOf(spec, m);
  const cloak = cloakCodeOf(spec, m);
  const hat = hatCodeOf(spec, m);
  const accessory = accessoryCodeOf(spec, m);
  return {
    ...(cloak > 0 ? { cloak: `cloak-${cloak}-${g}.png` } : {}),
    ...(accessory > 0 ? { accessory: `accessory-${accessory}-${g}.png` } : {}),
    ...(hat > 0 ? { hat: `hat-${hat}.png` } : {}),
    body: `body-${g}.png`,
    boots: `boots-${boots}-${g}.png`,
    outfit: `outfit-${outfitCode > 0 ? outfitCode : outfitItemOf(spec, m) || outfitByBac(m, spec.bac)}-${g}.png`,
    hairBack: `hair-${hair}-back.png`,
    hairFront: `hair-${hair}-front.png`,
    face: `face-${face}.png`,
    weapon: `weapon-${weapon}.png`,
  };
}

/**
 * Khoá nhận dạng: người có cùng khoá dùng CHUNG hàng ghép. Gồm cỡ khung, giới, MÃ CÓ HÌNH của từng ô (mã chưa có hình đã quy về mặc định, nên hai người khác mã
 * nhưng cùng hình trùng khoá) và mọi thứ ảnh hưởng MÀU (da, mắt, màu tóc, hai màu nhuộm, màu mặc định của y phục, mức tóc bạc; mức 0 không thêm gì vào khoá).
 */
export function avatarLookKey(spec: AvatarLookSpec, m: AvatarArtManifest): string {
  const f = layerFilesOf(spec, m);
  const l = spec.look;
  const col = [l.skin, l.eyeColor, l.hairColor, l.dyeA, l.dyeB].join(".");
  const d = outfitDefaultsOf(spec, m);
  const grey = greyStageOf(spec.grey);
  return `${m.size}|${spec.gender}|${f.hairBack}|${f.face}|${f.outfit}|${f.cloak ?? ""}|${f.accessory ?? ""}|${f.hat ?? ""}|${f.boots}|${f.weapon}|${col}|${d.main.toString(16)}.${d.sub.toString(16)}${grey > 0 ? `|bac${grey}` : ""}`;
}

/**
 * Bảng nhuộm từng lớp: MỘT đối tượng bảng dùng chung cho mọi lớp (bộ ghép nhớ bảng tra màu theo định danh đối tượng, nên một bảng = một lần dựng), riêng `boots` có bảng
 * riêng (màu hài cố định, không đi theo `dyeA`). Mỗi lớp chỉ chứa dải màu quy ước của nó nên đưa đủ bảng cho mọi lớp là vô hại.
 */
export function layerPalettesOf(
  spec: AvatarLookSpec,
  m: AvatarArtManifest = AVATAR_ART_L0,
): LayerPalettes {
  const base = dyePaletteOf(spec.look, outfitDefaultsOf(spec, m));
  const pal = { ...base, hair: greyHairRamp(base.hair, greyStageOf(spec.grey)) }; // râu, mày ở lớp mặt dùng chung dải tóc nên bạc theo
  const [bootsMain, bootsSub] = BOOTS_COLORS[artCode(spec.look.boots, m.boots)] ?? [
    BOOTS_MAIN,
    BOOTS_SUB,
  ];
  const boots = { ...pal, main: rampOf(bootsMain), sub: rampOf(bootsSub) };
  const cc = CLOAK_COLORS[cloakCodeOf(spec, m)]; // chỉ có khi mặc áo choàng CÓ hình: không mặc thì lớp này không vẽ, bảng nào cũng vô hại
  const cloak = cc ? { ...pal, main: rampOf(cc[0]), sub: rampOf(cc[1]) } : pal;
  const ac = ACCESSORY_COLORS[accessoryCodeOf(spec, m)]; // như áo choàng: chỉ có khi đeo phụ kiện CÓ hình
  const accessory = ac ? { ...pal, main: rampOf(ac[0]), sub: rampOf(ac[1]) } : pal;
  const hc = HAT_COLORS[hatCodeOf(spec, m)]; // như áo choàng: chỉ có khi đội mũ CÓ hình
  const hat = hc ? { ...pal, main: rampOf(hc[0]), sub: rampOf(hc[1]) } : pal;
  const wc = weaponArtOf(spec, m).colors;
  const weapon = wc ? { ...pal, main: rampOf(wc[0]), sub: rampOf(wc[1]) } : pal; // kiếm khác mẫu: bảng riêng như hài (không theo màu áo / nhuộm)
  return {
    body: pal,
    outfit: pal,
    cloak,
    accessory,
    hairBack: pal,
    hairFront: pal,
    hat,
    face: pal,
    weapon,
    boots,
  };
}
