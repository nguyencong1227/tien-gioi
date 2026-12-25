/** Bảng màu nền tự nhiên theo vùng (mục 100): giữ sắc người chơi đã quen (`BANG_VUNG` của bộ ô T), thêm màu nước nông / sâu, ngọn cỏ, sỏi. */
export interface GroundPalette {
  grass: {
    base: number;
    dark: number;
    light: number;
    /** Mảng cỏ ngả màu khác (úa, rêu...) trộn theo vệt lớn. */
    alt: number;
    blade: number;
    tip: number;
    /** Xác suất có khóm cỏ ở mỗi ô lưới 9 px. */
    density: number;
    /** Ngả theo gió (px mỗi px cao). */
    lean: number;
    /** Màu hoa / lá rụng điểm thưa. */
    specks: readonly number[];
  };
  dirt: { base: number; dark: number; light: number };
  sand: { base: number; dark: number; light: number };
  stone: { base: number; dark: number; light: number };
  water: { base: number; shallow: number; deep: number; foam: number };
  pebble: { base: number; dark: number; light: number };
}

export const GROUND_PALETTES: Readonly<Record<string, GroundPalette>> = {
  // Bãi triều ẩm, rêu xanh xám, nước mặn lặng, phế tích đá rêu
  trieu_khu: {
    grass: {
      base: 0x7a9484,
      dark: 0x5f7b6e,
      light: 0x98ab97,
      alt: 0x8f9a78,
      blade: 0x55705f,
      tip: 0xa9bb9f,
      density: 0.4,
      lean: 0.12,
      specks: [0xd9dcc4, 0xb9a9c4],
    },
    dirt: { base: 0x8d8067, dark: 0x6d624e, light: 0xa89b80 },
    sand: { base: 0xc8bfa2, dark: 0xa99f84, light: 0xdcd5bd },
    stone: { base: 0x7b897c, dark: 0x46544a, light: 0xa3b0a0 },
    water: { base: 0x5c8d95, shallow: 0x86b0ae, deep: 0x3f6c78, foam: 0xdbe8e3 },
    pebble: { base: 0x8b8f86, dark: 0x5a6059, light: 0xb7bab0 },
  },
};
