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
    dirt: { base: 0x97836b, dark: 0x72614e, light: 0xb29f87 },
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
    water: { base: 0x52808f, shallow: 0x7ea2a3, deep: 0x3a6272, foam: 0xd0dfdd },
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
  // Hoang nguyên: cỏ úa ngả theo gió, bãi muối trắng
  lang_hoang: {
    grass: {
      base: 0xafa16c,
      dark: 0x8f8254,
      light: 0xc9bd8d,
      alt: 0x9c9a62,
      blade: 0x7d7046,
      tip: 0xd8cc9c,
      density: 0.55,
      lean: 0.55,
      specks: [0xe9e2c4, 0xc58f4e],
    },
    dirt: { base: 0x957c5c, dark: 0x75603f, light: 0xb59d7c },
    sand: { base: 0xd3d6d0, dark: 0xb4b8b3, light: 0xeceeea },
    stone: { base: 0x95918a, dark: 0x5f5b55, light: 0xb9b5ab },
    water: { base: 0x7598a9, shallow: 0xa5bcc0, deep: 0x51788c, foam: 0xe6eef0 },
    pebble: { base: 0x98938a, dark: 0x68645c, light: 0xc2bdb2 },
  },
  // Kinh thành cháy: đất khô nứt nẻ, đường đất đỏ, nước đỏ rượu
  uy_van: {
    ground: "nut",
    grass: {
      base: 0x8d7f68,
      dark: 0x6b5e4b,
      light: 0xaba08a,
      alt: 0x94755c,
      blade: 0x5f553f,
      tip: 0xb3a57f,
      density: 0.07,
      lean: 0.1,
      specks: [],
    },
    dirt: { base: 0x8c5546, dark: 0x693c31, light: 0xa87463 },
    sand: { base: 0xb39a85, dark: 0x927b68, light: 0xccb7a4 },
    stone: { base: 0x8a534a, dark: 0x43211f, light: 0xb0766a },
    water: { base: 0x542f3d, shallow: 0x7a4a52, deep: 0x351d29, foam: 0xcfb4ac },
    pebble: { base: 0x85736a, dark: 0x554740, light: 0xb09d92 },
  },
  // Điện giữa sa mạc: cồn cát vàng gợn sóng
  u_hon_dien: {
    ground: "cat",
    grass: {
      base: 0xd0b47a,
      dark: 0xb39559,
      light: 0xe5d0a0,
      alt: 0xc9a468,
      blade: 0x9d8450,
      tip: 0xe3d29a,
      density: 0.03,
      lean: 0.3,
      specks: [],
    },
    dirt: { base: 0x9d7848, dark: 0x7c5c33, light: 0xbd996a },
    sand: { base: 0xe6d6a6, dark: 0xcbb883, light: 0xf4e9c8 },
    stone: { base: 0xa18862, dark: 0x5c462d, light: 0xcbb083 },
    water: { base: 0x4a7d85, shallow: 0x7ba5a0, deep: 0x2f5b66, foam: 0xd8e8e0 },
    pebble: { base: 0xa88f68, dark: 0x75603f, light: 0xd3bd92 },
  },
  // Đầm kiếm gãy: tro xám lẫn vụn sắt, nước chì
  kiem_trach: {
    ground: "tro",
    grass: {
      base: 0x87888b,
      dark: 0x686a6f,
      light: 0xa6a7aa,
      alt: 0x7d776f,
      blade: 0x595b60,
      tip: 0xb4b5b6,
      density: 0.09,
      lean: 0.15,
      specks: [0xa65a3a, 0xc9ced6],
    },
    dirt: { base: 0x6b625b, dark: 0x4e4741, light: 0x8c827a },
    sand: { base: 0xbfbcb7, dark: 0x9d9a95, light: 0xd9d6d1 },
    stone: { base: 0x73767c, dark: 0x36383d, light: 0x9da0a7 },
    water: { base: 0x4b6272, shallow: 0x788b95, deep: 0x31434f, foam: 0xc6d0d5 },
    pebble: { base: 0x74757a, dark: 0x45464b, light: 0xa9abb1 },
  },
};
