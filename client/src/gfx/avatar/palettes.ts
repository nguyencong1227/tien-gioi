// Bảng màu gốc của ngoại hình theo LỚP (mục 81, L2; `docs/THIET_KE_NGOAI_HINH.md` mục 4.4): tông da, màu mắt, màu tóc, màu nhuộm.
// `shared/src/look.ts` chỉ giữ SỐ LƯỢNG hợp lệ (`*_COUNT`); màu RGB nằm ở đây (client), và mỗi mục chỉ lưu MỘT màu gốc: cả dải bốn sắc sinh bằng
// `rampOf` (`dye.ts`). Thêm màu = thêm ở CUỐI bảng và tăng `*_COUNT` ở `shared/` (chỉ số nằm trong chuỗi ngoại hình công khai: không đổi chỗ).
import type { Look } from "@tien-gioi/shared";
import { type DyePalette, type Ramp, type Rgb, rampOf } from "./dye";

/** Tông da (`Look.skin`): 0 là tông khởi đầu, sau đó sáng dần rồi đậm dần, cuối bảng là tông thêm sau. Đủ sáng để dải sáng vẫn sáng hơn dải gốc (test canh). */
export const SKIN_TONES: readonly Rgb[] = [
  0xf0c39c, // 0 ngà ấm (khởi đầu)
  0xf6d2b4, // 1 hồng nhạt
  0xfbe3cf, // 2 sứ trắng
  0xe0a880, // 3 lúa chín
  0xc68a5e, // 4 đồng nhạt
  0xa06c48, // 5 đồng đậm
  0x7a4e34, // 6 nâu trầm
  0x5a3a28, // 7 mun
  // 8..11 CHỜ DUYỆT (thẻ MDA-01..04, #2830): ngoài `SKIN_TONE_COUNT` nên chưa ai chọn / thấy được; duyệt rồi thì tăng hằng đó ở `shared/`
  0xf4b5a2, // 8 hồng đào
  0xcfae78, // 9 ô liu
  0xcfdde8, // 10 hàn ngọc
  0xb49cc6, // 11 tử yên
];

/** Màu mắt (`Look.eyeColor` 0..7). */
export const EYE_COLORS: readonly Rgb[] = [
  0x3a6fb0, // 0 lam (khởi đầu)
  0x7a4a9a, // 1 tím
  0x4a3020, // 2 nâu đậm
  0x7a5a2a, // 3 hổ phách
  0x2f8f6a, // 4 lục
  0x5a6a7a, // 5 xám khói
  0xc04a3a, // 6 đỏ
  0xd8b030, // 7 vàng kim
];

/** Màu tóc (`Look.hairColor` 0..11). */
export const HAIR_COLORS: readonly Rgb[] = [
  0x34384e, // 0 đen xanh (khởi đầu)
  0x3a2a30, // 1 đen ngả nâu
  0x5a3a28, // 2 hạt dẻ
  0x8a5a38, // 3 nâu hổ phách
  0xc28a3c, // 4 vàng cát
  0xe0c070, // 5 vàng kim
  0xb8c0cc, // 6 bạc
  0xe8ecf0, // 7 bạch phát
  0xa8323c, // 8 đỏ lửa
  0x6a3fa0, // 9 tím
  0x3a78b8, // 10 lam
  0x2f9e7a, // 11 lục ngọc
];

/** Màu nhuộm (`Look.dyeA` / `dyeB` 1..16; 0 = không nhuộm, giữ màu gốc của lớp). Chỉ số bảng = mã - 1. */
export const DYE_PALETTE: readonly Rgb[] = [
  0xc23b32, // 1 đỏ son
  0xd9822b, // 2 cam hổ phách
  0xe0b43a, // 3 vàng nghệ
  0x7cb342, // 4 lục non
  0x2e9e6b, // 5 lục bích
  0x2fb5b0, // 6 thanh ngọc
  0x3a8fd8, // 7 lam thiên
  0x2f5fa8, // 8 lam chàm
  0x6a4fb3, // 9 tím huyền
  0x9b59b6, // 10 tím mộng
  0xe0709a, // 11 hồng đào
  0x8e2f45, // 12 đỏ rượu
  0x8a5a3c, // 13 nâu đất
  0xc9d6e6, // 14 bạc
  0x6b7280, // 15 xám khói
  0x2b2d38, // 16 mực
];

// Dải đã sinh sẵn (bảng nhỏ, dựng một lần): tra theo chỉ số không cấp phát thêm.
const rampsOf = (colors: readonly Rgb[]): readonly Ramp[] => colors.map(rampOf);
const SKIN_RAMPS = rampsOf(SKIN_TONES);
const EYE_RAMPS = rampsOf(EYE_COLORS);
const HAIR_RAMPS = rampsOf(HAIR_COLORS);
const DYE_RAMPS = rampsOf(DYE_PALETTE);

/** Chỉ số hợp lệ (số nguyên trong bảng) thì trả mục đó, còn lại (client mới / cũ hơn máy chủ, `NaN`, số lẻ, âm) trả `undefined` để nơi gọi dùng giá trị mặc định. */
function pick<T>(table: readonly T[], index: unknown): T | undefined {
  return typeof index === "number" && Number.isInteger(index) && index >= 0 && index < table.length
    ? table[index]
    : undefined;
}

/** Màu gốc mặc định của hai vùng nhuộm khi `dyeA` / `dyeB` = 0 (vd màu áo theo `ItemDef.color`, màu hài, màu viền). */
export interface DyeDefaults {
  main: Rgb;
  sub: Rgb;
}

/**
 * Bảng nhuộm đầy đủ của một `Look` (đã qua `displayLook`; vẫn chịu được số lạ): da / mắt / tóc theo ô tương ứng, `main` / `sub` theo `dyeA` / `dyeB`
 * (1..16 = `DYE_PALETTE`, 0 hoặc ngoài bảng = `defaults`). Bộ ghép chọn dải nào dùng cho lớp nào (thân: da; tóc + mặt: tóc, mắt; y phục / hài: main, sub).
 */
export function dyePaletteOf(
  look: Pick<Look, "skin" | "eyeColor" | "hairColor" | "dyeA" | "dyeB">,
  defaults: DyeDefaults,
): Required<DyePalette> {
  // `rampOf` (cấp phát một mảng bốn số) chỉ chạy khi KHÔNG có màu nhuộm hợp lệ, không chạy thừa mỗi lần
  const dyed = (code: number, base: Rgb): Ramp =>
    pick(DYE_RAMPS, typeof code === "number" ? code - 1 : NaN) ?? rampOf(base);
  return {
    skin: pick(SKIN_RAMPS, look.skin) ?? SKIN_RAMPS[0]!,
    eye: pick(EYE_RAMPS, look.eyeColor) ?? EYE_RAMPS[0]!,
    hair: pick(HAIR_RAMPS, look.hairColor) ?? HAIR_RAMPS[0]!,
    main: dyed(look.dyeA, defaults.main),
    sub: dyed(look.dyeB, defaults.sub),
  };
}
