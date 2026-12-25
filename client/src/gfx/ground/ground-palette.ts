/** Bảng màu nền tự nhiên theo vùng (mục 100): giữ sắc người chơi đã quen (`BANG_VUNG` của bộ ô T), thêm màu nước nông / sâu, ngọn cỏ, sỏi. */
export interface GroundPalette {
  /**
   * Kiểu mặt nền chính (chỗ ô cỏ): `co` cỏ (mặc định); `tuyet` tuyết lượn gờ gió, hầu như không có cỏ; `cat` cồn cát gợn sóng; `nut` đất khô nứt chân chim; `tro` tro xám lẫn vụn sắt.
   */
  ground?: "co" | "tuyet" | "cat" | "nut" | "tro";
  /** Mặt nước đóng băng: vết nứt trắng, tuyết đọng, không gợn sóng. */
  ice?: boolean;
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
  // Trấn đầu: đồng cỏ xanh ấm, đường đất vàng, hồ trong
  lac_ha: {
    grass: {
      base: 0x93b174,
      dark: 0x779759,
      light: 0xaec78b,
      alt: 0xb3b777,
      blade: 0x688a4c,
      tip: 0xc3d79a,
      density: 0.42,
      lean: 0.1,
      specks: [0xf3efd6, 0xe7b9c6, 0xe9d27c],
    },
    dirt: { base: 0xb99b74, dark: 0x977c5a, light: 0xd0b88f },
    sand: { base: 0xdacda4, dark: 0xbdae85, light: 0xebe1c0 },
    stone: { base: 0xb3a68b, dark: 0x7f7258, light: 0xd2c7ab },
    water: { base: 0x7fb4c6, shallow: 0xa9d0d2, deep: 0x5a94ad, foam: 0xeef6f4 },
    pebble: { base: 0xa39a87, dark: 0x716a5b, light: 0xc9c1ae },
  },
  // Cốc rừng già tối, lá rụng nâu trên cỏ
  hac_phong: {
    grass: {
      base: 0x76895d,
      dark: 0x5b6f47,
      light: 0x93a077,
      alt: 0x8f8258,
      blade: 0x4d6040,
      tip: 0xa3ae80,
      density: 0.36,
      lean: 0.08,
      specks: [0xa8703f, 0xb98a4a, 0x8a5a38],
    },
    dirt: { base: 0x85796c, dark: 0x665c51, light: 0xa1958a },
    sand: { base: 0xb0a387, dark: 0x918569, light: 0xc7bba2 },
    stone: { base: 0x7b756d, dark: 0x47433e, light: 0xa09a91 },
    water: { base: 0x5a828f, shallow: 0x7f9f9f, deep: 0x3f6372, foam: 0xcadada },
    pebble: { base: 0x827d75, dark: 0x55514b, light: 0xaca69c },
  },
  // Đầm sương ẩm: rêu xanh lạnh, bùn, nước lặng
  am_suong: {
    grass: {
      base: 0x7a9684,
      dark: 0x5f7d6d,
      light: 0x97ac9b,
      alt: 0x7f9273,
      blade: 0x52705f,
      tip: 0xa8bca6,
      density: 0.44,
      lean: 0.05,
      specks: [0xcfd8c0, 0xa9b8cf],
    },
    dirt: { base: 0x786c56, dark: 0x5a5040, light: 0x918571 },
    sand: { base: 0xa6a288, dark: 0x88856c, light: 0xbdb9a0 },
    stone: { base: 0x72827a, dark: 0x414e47, light: 0x98a89f },
    water: { base: 0x638b93, shallow: 0x86a7a4, deep: 0x476d77, foam: 0xd0dfdd },
    pebble: { base: 0x7f867d, dark: 0x535a52, light: 0xa8aea4 },
  },
  // Lĩnh tuyết: tuyết phủ, đất lạnh, hồ băng
  han_van: {
    ground: "tuyet",
    ice: true,
    grass: {
      base: 0xdfe8ee,
      dark: 0xbccbd8,
      light: 0xf4f8fa,
      alt: 0xcfdbe6,
      blade: 0x9fb0bd,
      tip: 0xf6fafc,
      density: 0.05,
      lean: 0.2,
      specks: [],
    },
    dirt: { base: 0x8d97a1, dark: 0x6d7883, light: 0xb0b9c1 },
    sand: { base: 0xcbd3d9, dark: 0xaab5bf, light: 0xe4eaee },
    stone: { base: 0x96a2ae, dark: 0x5f6c79, light: 0xbfcad4 },
    water: { base: 0x97c8dc, shallow: 0xc3e2ec, deep: 0x6ea7c1, foam: 0xf6fbfd },
    pebble: { base: 0x8b959e, dark: 0x5f6972, light: 0xc2cad1 },
  },
};
