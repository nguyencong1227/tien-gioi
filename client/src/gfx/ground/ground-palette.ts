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
  // Chân cổng trời: tuyết ánh ngà, đá xanh xám, hồ băng
  thien_mon_ha: {
    ground: "tuyet",
    ice: true,
    grass: {
      base: 0xebe8e0,
      dark: 0xc9cbd2,
      light: 0xfbf9f4,
      alt: 0xe6dcc6,
      blade: 0xaab0ba,
      tip: 0xfdfbf6,
      density: 0.04,
      lean: 0.15,
      specks: [],
    },
    dirt: { base: 0x818b98, dark: 0x626c79, light: 0xa5aeba },
    sand: { base: 0xe6d7ae, dark: 0xc9b88c, light: 0xf5eac8 },
    stone: { base: 0x98a2b1, dark: 0x5f6a7a, light: 0xccd4df },
    water: { base: 0x9bcfe3, shallow: 0xc9e8f0, deep: 0x6fadc8, foam: 0xfafdfe },
    pebble: { base: 0x8f98a4, dark: 0x626b77, light: 0xc8cfd8 },
  },
  // Biển rừng: cỏ xanh sẫm, lá mục, suối trong
  ho_lam_hai: {
    grass: {
      base: 0x68904f,
      dark: 0x4e743b,
      light: 0x86ab69,
      alt: 0x8a9150,
      blade: 0x426430,
      tip: 0xa3c07e,
      density: 0.5,
      lean: 0.08,
      specks: [0xd9c25a, 0xc07a3c, 0xe8e4cc],
    },
    dirt: { base: 0x8c7756, dark: 0x685639, light: 0xab946e },
    sand: { base: 0xb3a47d, dark: 0x92845f, light: 0xcbbd97 },
    stone: { base: 0x7b7a67, dark: 0x45452f, light: 0xa1a088 },
    water: { base: 0x518c84, shallow: 0x83aea0, deep: 0x376b69, foam: 0xd0e4da },
    pebble: { base: 0x86836f, dark: 0x5a5846, light: 0xb0ad98 },
  },
  // Đồng cỏ vàng úa, đất bùn, nước rêu
  ma_xa_hoang: {
    grass: {
      base: 0x9b9d5a,
      dark: 0x7b7f43,
      light: 0xb9ba7c,
      alt: 0xae9a5c,
      blade: 0x696d39,
      tip: 0xcfcd92,
      density: 0.5,
      lean: 0.3,
      specks: [0xd8b24a, 0xb7693f],
    },
    dirt: { base: 0x8f7a53, dark: 0x6c5a3a, light: 0xad9870 },
    sand: { base: 0xbfb283, dark: 0x9f9267, light: 0xd6cba2 },
    stone: { base: 0x7f7d65, dark: 0x4b4a37, light: 0xa5a389 },
    water: { base: 0x4f8372, shallow: 0x85a98c, deep: 0x356053, foam: 0xd2e4d6 },
    pebble: { base: 0x8b8770, dark: 0x5d5a47, light: 0xb5b19a },
  },
  // Lĩnh lạnh: cỏ úa lấm tuyết, đất sỏi, hồ băng
  u_hung_linh: {
    ice: true,
    grass: {
      base: 0x92a192,
      dark: 0x73857a,
      light: 0xc2cbc4,
      alt: 0xdfe5e4,
      blade: 0x63756a,
      tip: 0xd9dfda,
      density: 0.4,
      lean: 0.12,
      specks: [0xf4f7f8, 0xf4f7f8],
    },
    dirt: { base: 0x82776a, dark: 0x61584d, light: 0xa1978a },
    sand: { base: 0xc9cdca, dark: 0xa7adab, light: 0xe2e5e3 },
    stone: { base: 0x838b94, dark: 0x4f5761, light: 0xaeb6bf },
    water: { base: 0x8fbdd2, shallow: 0xbddbe4, deep: 0x669ab3, foam: 0xf2f8fa },
    pebble: { base: 0x868b8c, dark: 0x5a6062, light: 0xbcc1c2 },
  },
  // Lãnh địa Giao tộc: đá phiến xanh xám lấm sương, hồ sâu gần đen phủ băng mỏng
  han_giao_linh: {
    ice: true,
    grass: {
      base: 0x8b9da3,
      dark: 0x6b7f88,
      light: 0xb4c3c8,
      alt: 0xa2aeb8,
      blade: 0x5d7480,
      tip: 0xcfdde1,
      density: 0.25,
      lean: 0.12,
      specks: [0xf4f7f8, 0xf4f7f8],
    },
    dirt: { base: 0x767a80, dark: 0x565b63, light: 0x969ba1 },
    sand: { base: 0xc3d0d6, dark: 0xa0b0b9, light: 0xe0e9ec },
    stone: { base: 0x68747f, dark: 0x3c4752, light: 0x93a0aa },
    water: { base: 0x4d8199, shallow: 0x8fbccb, deep: 0x264f69, foam: 0xe6f3f7 },
    pebble: { base: 0x868b8c, dark: 0x5a6062, light: 0xbcc1c2 },
  },
  // Quê nhà Hạt tộc: cát son ngả cam, đường buôn sẫm, sàn đá đỏ, nước ốc đảo lục lam
  me_hat_hoang: {
    ground: "cat",
    grass: {
      base: 0xd8a468,
      dark: 0xbc8450,
      light: 0xecc088,
      alt: 0xcc8c58,
      blade: 0x8c8458,
      tip: 0xc8c890,
      density: 0.025,
      lean: 0.35,
      specks: [],
    },
    dirt: { base: 0xb47c4c, dark: 0x8c5838, light: 0xcc9860 },
    sand: { base: 0xecc894, dark: 0xd0a46c, light: 0xf8e0b4 },
    stone: { base: 0xb4684a, dark: 0x703828, light: 0xd88c64 },
    water: { base: 0x3c8c90, shallow: 0x7cc0b0, deep: 0x205c6c, foam: 0xe0f4e4 },
    pebble: { base: 0xa8644a, dark: 0x6c3c30, light: 0xd89870 },
  },
  // Hoang mạc cỏ cháy: cỏ vàng hung, đất nẻ, vũng nước xanh nhạt
  liet_ho_hoang: {
    grass: {
      base: 0xb08c49,
      dark: 0x8d6c33,
      light: 0xcfb27a,
      alt: 0x9a8a4a,
      blade: 0x7a5c2b,
      tip: 0xe0c98f,
      density: 0.5,
      lean: 0.45,
      specks: [0xd9713a, 0xe6d9a8],
    },
    dirt: { base: 0x7f5e3b, dark: 0x5e4427, light: 0xa07f58 },
    sand: { base: 0xcdb582, dark: 0xad955f, light: 0xe2cfa3 },
    stone: { base: 0x857558, dark: 0x4b3e28, light: 0xad9b7a },
    water: { base: 0x6f9f90, shallow: 0xa5c4ad, deep: 0x4a7a70, foam: 0xe2eee4 },
    pebble: { base: 0x8f7f63, dark: 0x62553f, light: 0xbba987 },
  },
  // Núi linh vượn: cỏ ngọc bích, đá rêu, suối ngọc
  linh_vien_son: {
    grass: {
      base: 0x66a282,
      dark: 0x4a8468,
      light: 0x8dbd9d,
      alt: 0x8fae72,
      blade: 0x3f7559,
      tip: 0xabd2b1,
      density: 0.46,
      lean: 0.06,
      specks: [0xf2d6de, 0xf4efcf],
    },
    dirt: { base: 0x857760, dark: 0x635743, light: 0xa3957d },
    sand: { base: 0xc2c8b2, dark: 0x9fa68e, light: 0xdbe0cd },
    stone: { base: 0x7c8a80, dark: 0x46544c, light: 0xa6b4a9 },
    water: { base: 0x5fafae, shallow: 0x9dd3c5, deep: 0x3d8791, foam: 0xe6f6f0 },
    pebble: { base: 0x87908a, dark: 0x59625c, light: 0xb7bfb8 },
  },
  // Bí cảnh lam ngọc: rêu ngọc phát sáng nhạt, đá xanh thẫm, hồ linh khí trong và sâu (#2885)
  bi_canh_linh_hu: {
    grass: {
      base: 0x5b9a90,
      dark: 0x427b78,
      light: 0x82bdac,
      alt: 0x7d9bb0,
      blade: 0x356a68,
      tip: 0xa6dccb,
      density: 0.44,
      lean: 0.03,
      specks: [0x9ff2ee, 0xc8b6ff],
    },
    dirt: { base: 0x66787c, dark: 0x4a5b61, light: 0x879a9b },
    sand: { base: 0xb4cbc6, dark: 0x90aba9, light: 0xd6e6df },
    stone: { base: 0x6f8f96, dark: 0x3b565f, light: 0xa3c3c4 },
    water: { base: 0x3f93a8, shallow: 0x86d3cd, deep: 0x23627f, foam: 0xd9fbf4 },
    pebble: { base: 0x7d979b, dark: 0x506a70, light: 0xb3cbca },
  },
};
