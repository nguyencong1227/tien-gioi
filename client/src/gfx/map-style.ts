/**
 * Kiểu thị giác theo bản đồ (M5.3, #332, `docs/THIET_KE_GIAO_DIEN_DO_HOA.md` mục 9).
 *
 * DỮ LIỆU THUẦN, khoá theo `MapDef.id`: bảng màu, mật độ trang trí, màu môi trường / vignette / sương, thời tiết, nước.
 * Không đụng Phaser, không đọc hồ sơ chất lượng: lớp vẽ (`WorldScene`) lấy kiểu ở đây rồi tự hạ theo `getQuality()`
 * (`ambient` / `vignette` / `fogPatches` / `weather`). Thêm bản đồ mới = thêm một mục vào `MAP_STYLES` (test bắt thiếu).
 *
 * Trang trí là THUẦN THỊ GIÁC: sinh từ `seed` + `mapId` của `shared/` nên mọi người thấy giống nhau mà không đồng bộ gì
 * (xem `map-decor.ts`); không đổi `shared/src/map.ts`, không đổi giao thức.
 */

import { hiddenMapArt } from "./hidden-map-art";

/** Loại trang trí (mục 9: cỏ cao, hoa, đá, nấm, bụi cây). Thứ tự này cũng là thứ tự khung trong tileset trang trí. */
export const DECOR_KINDS = ["tuft", "flower", "pebble", "mushroom", "bush"] as const;
export type DecorKind = (typeof DECOR_KINDS)[number];

/** Mỗi loại có 2 biến thể (khung = chỉ số loại * 2 + biến thể): tổng số khung của tileset trang trí. */
export const DECOR_VARIANTS = 2;
export const DECOR_FRAMES = DECOR_KINDS.length * DECOR_VARIANTS;

/** Thời tiết bằng hạt (chỉ khi hồ sơ chất lượng `weather != "off"`). */
export type WeatherKind =
  | "none"
  | "petals"
  | "ash"
  | "spirit"
  | "wisp"
  | "snow"
  | "dust"
  | "ember"
  | "mist"
  | "sand"
  | "ashrain"
  | "glow"
  | "firefly"
  | "miasma"
  | "blizzard"
  | "razor"
  | "incense"
  | "rime"
  | "redsand";

export interface MapStyle {
  /** Nhãn cho log / doc. */
  readonly label: string;
  /** Màu môi trường phủ lên cảnh (một sprite gradient, chỉ khi `ambient`); `alpha` 0..1. */
  readonly ambient: { readonly color: number; readonly alpha: number };
  /**
   * Màu phủ lên NỀN ô (một hình chữ nhật phủ cả bản đồ, trên lớp ô + dưới trang trí / nước / thực thể; không thêm ảnh, không thêm loại ô): làm nền sáng / lạnh theo
   * vùng (tuyết phủ ở Hàn Vân Lĩnh) khi bộ ô dùng chung chỉ có cỏ xanh. Không nhân màu (nhuộm kiểu nhân chỉ làm tối): phủ thường nên kéo màu cỏ về phía `color`.
   * Vắng = không phủ (chi phí 0). `alpha` 0..`MAX_TILE_TINT_ALPHA`.
   */
  readonly tileTint?: { readonly color: number; readonly alpha: number };
  /** Vignette (tối dần ra mép màn hình, chỉ khi `vignette`); `strength` 0..1. */
  readonly vignette: { readonly color: number; readonly strength: number };
  /** Sương (số mảng lấy từ hồ sơ `fogPatches`); `speed` px/giây trôi ngang. */
  readonly fog: { readonly color: number; readonly alpha: number; readonly speed: number };
  /** Hạt thời tiết; `rate` hạt/giây ở bậc `full`, bậc `light` một nửa. */
  readonly weather: { readonly kind: WeatherKind; readonly rate: number };
  /** Lấp lánh mặt nước (một TileSprite cuộn). */
  readonly water: {
    readonly shimmer: number;
    readonly alpha: number;
    /** px/giây cuộn. */
    readonly speed: number;
  };
  readonly decor: {
    /** Xác suất mỗi ô phù hợp có loại này (0..1); tổng các loại <= `MAX_DECOR_DENSITY`. Loại vắng = 0. */
    readonly density: Readonly<Partial<Record<DecorKind, number>>>;
    /** Hai màu chính (biến thể 0 và 1) của mỗi loại, để vẽ tileset trang trí bằng mã. */
    readonly palette: Readonly<Record<DecorKind, readonly [number, number]>>;
  };
}

/** Trần tổng mật độ trang trí mỗi ô: quá dày thì thành nhiễu, và `buildDecorGrid` cần tổng * 2 (hệ số đám hoa lớn nhất) <= 1. */
export const MAX_DECOR_DENSITY = 0.5;
/** Trần độ đậm của màu phủ nền: quá đậm thì xoá mất kiểu ô (đường, cát, nước phải còn phân biệt được). */
export const MAX_TILE_TINT_ALPHA = 0.45;
/** Trần hạt thời tiết mỗi giây: dưới trần hạt sống của bậc Cao (520) nhân tuổi thọ ngắn của hạt. */
export const MAX_WEATHER_RATE = 40;

const DEFAULT_STYLE: MapStyle = {
  label: "mặc định",
  ambient: { color: 0xfff3d6, alpha: 0.06 },
  vignette: { color: 0x1d1a16, strength: 0.35 },
  fog: { color: 0xeef0e6, alpha: 0.16, speed: 6 },
  weather: { kind: "none", rate: 0 },
  water: { shimmer: 0xe6f3f0, alpha: 0.28, speed: 10 },
  decor: {
    density: { tuft: 0.05, flower: 0.03, pebble: 0.02, mushroom: 0.01, bush: 0.015 },
    palette: {
      tuft: [0x7c9156, 0x6b7f49],
      flower: [0xf0e2a0, 0xe8b6c8],
      pebble: [0xa8a49c, 0x8a867e],
      mushroom: [0xd7b38a, 0xc47a5a],
      bush: [0x5f7a45, 0x4f6838],
    },
  },
};

/**
 * Kiểu của từng bản đồ. Hoàng Tuyền (luân hồi) chưa là bản đồ nên chưa có mục: khi có `MapDef` thì thêm kiểu tím đen
 * (mục 9) và test `mọi bản đồ có kiểu riêng` sẽ nhắc.
 */
export const MAP_STYLES: Readonly<Record<string, MapStyle>> = {
  // Lạc Hà Trấn: ấm, hoa đào rụng
  lac_ha: {
    label: "Lạc Hà (ấm, hoa đào)",
    ambient: { color: 0xffe2b0, alpha: 0.1 },
    vignette: { color: 0x2a1c14, strength: 0.32 },
    fog: { color: 0xfff1e0, alpha: 0.14, speed: 5 },
    weather: { kind: "petals", rate: 7 },
    water: { shimmer: 0xfff4de, alpha: 0.3, speed: 9 },
    decor: {
      density: { tuft: 0.06, flower: 0.055, pebble: 0.015, mushroom: 0.015, bush: 0.02 },
      palette: {
        tuft: [0x86a05a, 0x72894a],
        flower: [0xf6c5d4, 0xfff0d8], // hoa đào hồng + hoa trắng ngà
        pebble: [0xb3aca0, 0x96907f],
        mushroom: [0xe2c299, 0xcf8a66],
        bush: [0x628048, 0x516c3a],
      },
    },
  },
  // Hắc Phong Cốc: tối, gió, tro
  hac_phong: {
    label: "Hắc Phong (tối, tro)",
    ambient: { color: 0x8c93a6, alpha: 0.18 },
    vignette: { color: 0x0b0c10, strength: 0.55 },
    fog: { color: 0xb9bcc6, alpha: 0.22, speed: 14 },
    weather: { kind: "ash", rate: 12 },
    water: { shimmer: 0xcfd6e4, alpha: 0.22, speed: 16 },
    decor: {
      density: { tuft: 0.03, flower: 0.006, pebble: 0.05, mushroom: 0.012, bush: 0.035 },
      palette: {
        tuft: [0x5b6a45, 0x4a5638],
        flower: [0xc9c3d6, 0x8f7f9c], // hoa tro nhạt
        pebble: [0x7c7a78, 0x5f5d5c],
        mushroom: [0xa05a4a, 0x6e3a34],
        bush: [0x3f5238, 0x323f2c], // bụi gai sẫm
      },
    },
  },
  // Linh Hư Bí Cảnh: lam ngọc huyền ảo
  bi_canh_linh_hu: {
    label: "Linh Hư Bí Cảnh (lam ngọc)",
    ambient: { color: 0x7fe3d4, alpha: 0.16 },
    vignette: { color: 0x061a22, strength: 0.5 },
    fog: { color: 0xa8f0e6, alpha: 0.2, speed: 8 },
    weather: { kind: "spirit", rate: 9 },
    water: { shimmer: 0xbffcf2, alpha: 0.34, speed: 12 },
    decor: {
      density: { tuft: 0.025, flower: 0.045, pebble: 0.02, mushroom: 0.05, bush: 0.02 },
      palette: {
        tuft: [0x4f9c8a, 0x3e8676],
        flower: [0x8ff0ff, 0xc8b6ff], // sen ngọc + hoa tím nhạt
        pebble: [0x8fb4b8, 0x6f9498],
        mushroom: [0x7fe3c6, 0x62c4e8], // nấm phát sáng
        bush: [0x3d8f7a, 0x2f7565],
      },
    },
  },
  // Âm Sương Trạch (M6, #408): đầm lầy sương, lục xám ẩm, sương DÀY nhất ba bản đồ, ma trơi vàng lục lơ lửng.
  // Khác Lạc Hà (ấm, hoa đào), Hắc Phong (tối xám xanh, tro) và bí cảnh (lam ngọc, linh khí): bù lại bằng sương dày (không
  // vượt trần 0.4), nước đục (alpha cao, cuộn chậm) và nấm / sen đầm thay cho hoa cỏ.
  am_suong: {
    label: "Âm Sương Trạch (đầm lầy sương)",
    ambient: { color: 0x7c9a76, alpha: 0.2 },
    vignette: { color: 0x0a150e, strength: 0.52 },
    fog: { color: 0xb4c9b6, alpha: 0.34, speed: 9 },
    weather: { kind: "wisp", rate: 8 },
    water: { shimmer: 0xa9c58f, alpha: 0.36, speed: 6 },
    decor: {
      density: { tuft: 0.05, flower: 0.01, pebble: 0.02, mushroom: 0.06, bush: 0.045 },
      palette: {
        tuft: [0x4d6b3c, 0x3f5a32], // cói đầm lục sẫm
        flower: [0xe6d6f0, 0xb4e0c6], // sen đầm tím nhạt + bạc hà
        pebble: [0x6f7a72, 0x56615a], // đá phủ rêu
        mushroom: [0xc9d36a, 0x8fa84a], // nấm vàng lục ẩm
        bush: [0x35502f, 0x2a4126], // bụi lau sậy sẫm
      },
    },
  },
  // Hàn Vân Lĩnh (M7.8, #509; bản đồ thứ tư, `docs/PHAN_CONG_M7.md` mục 8): băng nguyên. Lạnh trắng xanh, sương dày vừa (dưới trần 0,4) trôi chậm, tuyết rơi nhẹ chéo,
  // băng phản chiếu chậm, trang trí thưa (tuyết phủ): cỏ khô, hoa tuyết, đá, nhũ băng thay nấm, tùng sẫm. Khác ba bản đồ ngoài bằng màu (xanh băng, không ấm / xám tro /
  // lục đầm) và bằng loại thời tiết riêng (`snow`).
  han_van: {
    label: "Hàn Vân Lĩnh (băng nguyên)",
    ambient: { color: 0xbcd6f2, alpha: 0.17 },
    vignette: { color: 0x0a1220, strength: 0.48 },
    fog: { color: 0xe4f0fb, alpha: 0.3, speed: 7 },
    weather: { kind: "snow", rate: 11 },
    water: { shimmer: 0xe8f6ff, alpha: 0.4, speed: 4 },
    // Tuyết phủ nền: kéo cỏ xanh của bộ ô dùng chung về trắng xanh (bộ ô không đổi, không thêm ảnh)
    tileTint: { color: 0xe6f0fa, alpha: 0.36 },
    decor: {
      density: { tuft: 0.03, flower: 0.02, pebble: 0.045, mushroom: 0.008, bush: 0.04 },
      palette: {
        tuft: [0xa7b6a0, 0x8b9b87], // cỏ khô phủ sương giá
        flower: [0xf4faff, 0xcfe2f1], // hoa tuyết trắng + lam nhạt
        pebble: [0xb2bac4, 0x8c95a1], // đá xám lạnh
        mushroom: [0xa8c8e6, 0x7ea3c9], // nhũ băng / nấm băng lam
        bush: [0x39574f, 0x2b4640], // tùng sẫm
      },
    },
  },
  // Lang Hoang (mục 75, #1467 / A2; bản đồ thứ năm): thảo nguyên khô sau cửa ải Tuyết Đao Quan. KIỂU TẠM do A đặt để bản đồ có kiểu RIÊNG (test bắt thiếu): ánh sáng vàng rơm nhạt, sương mỏng
  // gió thổi nhanh, hạt bụi / hạt cỏ khô bay ngang (`dust`, công thức riêng của bản đồ; tuyết thưa là việc của bảng màu ô riêng của B, `tileset_world.png`), cỏ khô thay hoa, đá + bụi lang khô. B chỉnh lại khi có ảnh thật.
  lang_hoang: {
    label: "Lang Hoang (thảo nguyên khô)",
    ambient: { color: 0xd8c9a0, alpha: 0.13 },
    vignette: { color: 0x15110a, strength: 0.46 },
    fog: { color: 0xe6e0d0, alpha: 0.16, speed: 13 },
    weather: { kind: "dust", rate: 9 },
    water: { shimmer: 0xdde6ea, alpha: 0.3, speed: 9 },
    decor: {
      density: { tuft: 0.06, flower: 0.008, pebble: 0.04, mushroom: 0.006, bush: 0.03 },
      palette: {
        tuft: [0xb8a368, 0x9c8a55], // cỏ khô vàng rơm
        flower: [0xe9e4d8, 0xc9b99a], // hoa khô trắng ngà + be
        pebble: [0x9a958a, 0x7a766d], // đá xám đất
        mushroom: [0xb98f6c, 0x8c6a4e], // nấm nâu đất
        bush: [0x6e6a3c, 0x575432], // bụi lang khô
      },
    },
  },
  // Uy Vân Kinh (mục 75, #1467 / A2 lát 2; bản đồ thứ sáu): kinh đô bị huyết trận bao quanh, ngả "ban đêm" (việc của lớp ánh sáng này, KHÔNG của bộ ô). B chỉnh theo ẢNH THẬT (26/11, `snap-ban-do-cay.mjs`): ánh đỏ gạch nhạt của bản A phủ lên bảng màu đã đỏ nâu làm cả cảnh hồng nhạt, mất cảm giác "đêm", nên
  // ánh môi trường đổi sang đỏ tím SẪM (alpha 0,34, trần 0,4) + vignette 0,66 (trần 0,8): tối hơn mà cây / đá vẫn tách nền; sương hồng xám dưới trần 0,4, đốm lửa đỏ bay lên (`ember`), nước đục nâu xám, hoa huyết / nấm đỏ sẫm thay hoa cỏ, bụi cháy sẫm.
  uy_van: {
    label: "Uy Vân Kinh (huyết trận)",
    ambient: { color: 0x4a1830, alpha: 0.34 },
    vignette: { color: 0x0c0508, strength: 0.66 },
    fog: { color: 0xb98a86, alpha: 0.24, speed: 8 },
    weather: { kind: "ember", rate: 8 },
    water: { shimmer: 0xb89a96, alpha: 0.3, speed: 5 },
    decor: {
      density: { tuft: 0.035, flower: 0.02, pebble: 0.05, mushroom: 0.015, bush: 0.03 },
      palette: {
        tuft: [0x8a7a66, 0x6f6050], // cỏ úa thấm bụi
        flower: [0xc9585a, 0x8c3a40], // hoa huyết
        pebble: [0x8f6f68, 0x6e524d], // đá đỏ xám
        mushroom: [0xb04a44, 0x7e302e], // nấm đỏ sẫm
        bush: [0x4a3a30, 0x382b24], // bụi cháy sẫm
      },
    },
  },
  // Triều Khư (mục 75 đợt 2, #1663 lát 7-D; bản đồ thứ bảy): đáy Vĩnh Triều Hải lộ ra khi triều rút, "bãi ngập, đá rêu, sương mặn". KIỂU TẠM do A đặt để bản đồ có kiểu RIÊNG (test bắt thiếu), B chỉnh theo ảnh thật:
  // ánh lục xám lạnh, vignette vừa, sương muối dày nhưng dưới trần 0,4, hạt sương mặn trôi chậm lên (`mist`, công thức riêng), nước lục xám mặn, rêu / tảo / vỏ sò thay hoa cỏ.
  trieu_khu: {
    label: "Triều Khư (bãi ngập)",
    ambient: { color: 0x3f6a6e, alpha: 0.2 },
    vignette: { color: 0x07100f, strength: 0.52 },
    fog: { color: 0xc3d6d1, alpha: 0.3, speed: 6 },
    weather: { kind: "mist", rate: 7 },
    water: { shimmer: 0xbfd9d9, alpha: 0.32, speed: 4 },
    decor: {
      density: { tuft: 0.05, flower: 0.006, pebble: 0.05, mushroom: 0.012, bush: 0.03 },
      palette: {
        tuft: [0x6f8f7e, 0x51705f], // rêu biển xám lục
        flower: [0xd9e6e2, 0xaec7c0], // vỏ sò trắng + muối
        pebble: [0x7f9080, 0x5c6c5f], // đá phủ rêu
        mushroom: [0x86b5a0, 0x5f917f], // tảo xanh nhạt
        bush: [0x364b45, 0x27382f], // bụi úng nước
      },
    },
  },
  // U Hồn Điện (mục 75 đợt 2, #1663 lát 7-D; bản đồ thứ tám): sa mạc tàn tích điện của Hạt tộc, đêm sao. KIỂU TẠM do A đặt, B chỉnh theo ảnh thật: ánh xanh đêm tím nhạt, vignette đậm, cát mịn bay NGANG nhanh
  // (`sand`, công thức riêng), sương cát vàng mỏng, ốc đảo lục sẫm, bụi gai khô + đá sa thạch thay hoa cỏ.
  u_hon_dien: {
    label: "U Hồn Điện (sa mạc đêm)",
    ambient: { color: 0x232a55, alpha: 0.28 },
    vignette: { color: 0x07080f, strength: 0.6 },
    fog: { color: 0xd9c9a0, alpha: 0.13, speed: 18 },
    weather: { kind: "sand", rate: 10 },
    water: { shimmer: 0x6aa58a, alpha: 0.34, speed: 6 },
    decor: {
      density: { tuft: 0.04, flower: 0.004, pebble: 0.05, mushroom: 0.004, bush: 0.035 },
      palette: {
        tuft: [0xb9975a, 0x977a40], // bụi gai khô vàng đồng
        flower: [0xe9dcb0, 0xc9b078], // hoa sa mạc nhạt
        pebble: [0xb89a6a, 0x8c7448], // sa thạch vàng nâu
        mushroom: [0xa37a4a, 0x7a5a36], // nấm cát nâu
        bush: [0x6a5a30, 0x504422], // bụi sa mạc sẫm
      },
    },
  },
  // Kiếm Trạch (mục 75 đợt 3, #1703; bản đồ thứ chín): chiến trường Đoạn Thiên, "đất xám, kiếm cắm thành rừng, mưa tro". KIỂU TẠM do A đặt, B chỉnh theo ảnh thật: ánh xám thép lạnh, vignette vừa,
  // sương tro mỏng, hạt mưa tro rơi xiên nhanh (`ashrain`, công thức riêng, khác tro bay chậm của Hắc Phong), nước đầm xám đục, cỏ / hoa / đá phủ tro thép.
  kiem_trach: {
    label: "Kiếm Trạch (đất xám, mưa tro)",
    ambient: { color: 0x3a4452, alpha: 0.16 },
    vignette: { color: 0x07090d, strength: 0.45 },
    fog: { color: 0xb7bfc8, alpha: 0.2, speed: 10 },
    weather: { kind: "ashrain", rate: 12 },
    water: { shimmer: 0x9aa4ad, alpha: 0.28, speed: 4 },
    decor: {
      density: { tuft: 0.03, flower: 0.003, pebble: 0.06, mushroom: 0.004, bush: 0.02 },
      palette: {
        tuft: [0x7d8791, 0x5d6670], // cỏ khô phủ tro thép
        flower: [0xc9d1d8, 0xa0aab3], // mảnh tro trắng
        pebble: [0x8a929a, 0x646c74], // đá xám thép
        mushroom: [0x6e7a84, 0x4f5a63], // nấm tro
        bush: [0x3b434b, 0x2a3036], // bụi cháy sẫm
      },
    },
  },
  // Thiên Môn Hạ (mục 75 đợt 3, #1703; bản đồ thứ mười): dưới chân cửa trời, "băng trắng, hào quang, dây xích của phong ấn". KIỂU TẠM do A đặt, B chỉnh theo ảnh thật: ánh trắng ngà sáng,
  // vignette nhẹ, sương băng, hạt hào quang vàng nhạt rơi chậm (`glow`, công thức riêng, cộng sáng), băng phát sáng, cỏ / hoa băng + hào quang thay hoa cỏ.
  thien_mon_ha: {
    label: "Thiên Môn Hạ (băng trắng, hào quang)",
    ambient: { color: 0xa9b8dc, alpha: 0.18 },
    vignette: { color: 0x0a0f1a, strength: 0.5 },
    fog: { color: 0xe4eaf6, alpha: 0.1, speed: 8 },
    weather: { kind: "glow", rate: 9 },
    water: { shimmer: 0xe8f0ff, alpha: 0.4, speed: 5 },
    decor: {
      density: { tuft: 0.03, flower: 0.006, pebble: 0.04, mushroom: 0.004, bush: 0.015 },
      palette: {
        tuft: [0xdfe6f0, 0xb8c4d8], // cỏ băng
        flower: [0xf4e9b8, 0xe0cf8a], // đốm hào quang vàng nhạt
        pebble: [0xa9b3c4, 0x7f8aa0], // đá sắt lạnh
        mushroom: [0xd8d0e8, 0xb0a6cc], // nấm băng tím nhạt
        bush: [0x7d8aa6, 0x5b6784], // bụi phủ sương
      },
    },
  },
  // Hồ Lâm Hải (mục 83 đợt 4, A5; bản đồ yêu tộc đầu tiên, nhánh phụ của Hắc Phong Cốc): rừng của Hồ tộc, xanh rêu thẫm, sương mỏng, đom đóm hổ phách bay lên chậm (`firefly`, công thức riêng, cộng sáng).
  // KIỂU TẠM do A đặt, B chỉnh theo ảnh thật: nền ấm hơn Hắc Phong, nấm và hoa cam đỏ (màu lông cáo) thay hoa tro.
  ho_lam_hai: {
    label: "Hồ Lâm Hải (rừng rêu, đom đóm hổ phách)",
    ambient: { color: 0xa8c98a, alpha: 0.14 },
    vignette: { color: 0x07140c, strength: 0.5 },
    fog: { color: 0xc4dcc0, alpha: 0.16, speed: 6 },
    weather: { kind: "firefly", rate: 8 },
    water: { shimmer: 0xcdeed6, alpha: 0.3, speed: 6 },
    decor: {
      density: { tuft: 0.05, flower: 0.012, pebble: 0.03, mushroom: 0.02, bush: 0.04 },
      palette: {
        tuft: [0x4f7a3c, 0x3b5f2e], // cỏ rêu sẫm
        flower: [0xe8873a, 0xf3c27a], // hoa cam đỏ như lông cáo + đốm hổ phách
        pebble: [0x8f8a78, 0x6b6858], // đá phủ rêu
        mushroom: [0xd9703a, 0xa84e2a], // nấm cam
        bush: [0x2f4f2a, 0x223b1f], // bụi rừng thẫm
      },
    },
  },
  // Ma Xà Hoang (mục 83 đợt 4, A5-2; bản đồ yêu tộc thứ hai, nhánh phụ của Âm Sương Trạch): bãi hoang của Xà tộc, vàng úa pha lục độc, chướng khí vàng lục trôi ngang chậm (`miasma`, công thức riêng). KIỂU TẠM do A đặt,
  // B chỉnh theo ảnh thật: nền khô hơn Âm Sương, nấm / hoa tím độc và cỏ vàng xỉn.
  ma_xa_hoang: {
    label: "Ma Xà Hoang (bãi hoang, chướng khí vàng lục)",
    ambient: { color: 0xc2c07a, alpha: 0.15 },
    vignette: { color: 0x14140a, strength: 0.52 },
    fog: { color: 0xcfd09a, alpha: 0.18, speed: 9 },
    weather: { kind: "miasma", rate: 9 },
    water: { shimmer: 0xcfe0a0, alpha: 0.26, speed: 5 },
    decor: {
      density: { tuft: 0.045, flower: 0.008, pebble: 0.05, mushroom: 0.018, bush: 0.03 },
      palette: {
        tuft: [0x9a9a4e, 0x7c7c3c], // cỏ khô vàng xỉn
        flower: [0x8a5fa8, 0xb98ad0], // hoa tím độc
        pebble: [0x8d8a72, 0x6a6753], // đá xám vàng
        mushroom: [0xa8c060, 0x6f8a3c], // nấm lục độc
        bush: [0x555a2c, 0x3f4320], // bụi gai úa
      },
    },
  },
  // U Hùng Lĩnh (mục 83 đợt 4, A5-3; bản đồ yêu tộc thứ ba, nhánh phụ của Hàn Vân Lĩnh): sơn mạch tuyết của Hùng tộc, nền đá xám lạnh xen cỏ phủ giá, gió tuyết xéo (`blizzard`, công thức riêng: hạt nhỏ, nhanh, chếch về phía đông). KIỂU TẠM do A đặt,
  // B chỉnh theo ảnh thật: khác Hàn Vân (tuyết rơi chậm, trắng xanh sáng) bằng nền tối hơn, xám xanh, nhiều đá và tùng.
  u_hung_linh: {
    label: "U Hùng Lĩnh (sơn mạch tuyết, gió tuyết)",
    ambient: { color: 0xbccbd6, alpha: 0.16 },
    vignette: { color: 0x0c1118, strength: 0.5 },
    fog: { color: 0xd8e2ea, alpha: 0.2, speed: 11 },
    weather: { kind: "blizzard", rate: 22 },
    water: { shimmer: 0xdcecf6, alpha: 0.34, speed: 4 },
    decor: {
      density: { tuft: 0.03, flower: 0.006, pebble: 0.06, mushroom: 0.01, bush: 0.045 },
      palette: {
        tuft: [0x9aa89a, 0x7e8e82], // cỏ phủ giá xám xanh
        flower: [0xe8f0f6, 0xb9cddb], // hoa tuyết nhạt
        pebble: [0x8c949c, 0x6b727a], // đá xám lạnh
        mushroom: [0xa9b9a0, 0x7f9078], // nấm xám xanh
        bush: [0x2f4a44, 0x233a35], // tùng sẫm
      },
    },
  },
  // Hàn Giao Lĩnh (#3426): lãnh địa Giao tộc quanh hồ băng, nền đá phiến xanh xám theo bản phác đã duyệt. Tối và ẩm hơn U Hùng Lĩnh: sương hồ dày, sương muối lơ lửng, gần như không rơi (`rime`, công thức riêng).
  han_giao_linh: {
    label: "Hàn Giao Lĩnh (hồ băng, sương lạnh)",
    ambient: { color: 0xb4cad8, alpha: 0.16 },
    vignette: { color: 0x0f1620, strength: 0.52 },
    fog: { color: 0xd8e6ee, alpha: 0.22, speed: 6 },
    weather: { kind: "rime", rate: 12 },
    water: { shimmer: 0x4d8199, alpha: 0.34, speed: 4 },
    decor: {
      density: { tuft: 0.03, flower: 0.006, pebble: 0.06, mushroom: 0.006, bush: 0.03 },
      palette: {
        tuft: [0x8b9da3, 0x6b7f88], // cỏ bạc
        flower: [0xbda2a8, 0xa2d2de], // san hô hồng, vụn băng
        pebble: [0x6b7f92, 0x5e8ea6], // đá phiến
        mushroom: [0x9ea8bf, 0xd9d0b8], // san hô xám, xương ngà
        bush: [0x285664, 0x5c9084], // tùng vảy, tảo lạnh
      },
    },
  },
  // Mê Hạt Hoang (#3746): hoang mạc quê nhà Hạt tộc giữa ban ngày, nắng gắt nên viền nhẹ và sương mỏng, trái hẳn đêm tím chàm của U Hồn Điện. Cát son bay thưa từng cơn (`redsand`, công thức riêng).
  me_hat_hoang: {
    label: "Mê Hạt Hoang (hoang mạc cát son)",
    ambient: { color: 0xf2c68e, alpha: 0.1 },
    vignette: { color: 0x2a1618, strength: 0.34 },
    fog: { color: 0xecc894, alpha: 0.1, speed: 16 },
    weather: { kind: "redsand", rate: 7 },
    water: { shimmer: 0x3c8c90, alpha: 0.34, speed: 6 },
    decor: {
      density: { tuft: 0.03, flower: 0.005, pebble: 0.05, mushroom: 0.004, bush: 0.03 },
      palette: {
        tuft: [0xc4a458, 0xb47c4c], // cỏ kim khô
        flower: [0xd07c90, 0xd8a468], // liễu hồng, cát son
        pebble: [0xc26a48, 0xeccca4], // đá son, đá vằn nhạt
        mushroom: [0xac64cc, 0xe8dab8], // địa y tím, xương ngà
        bush: [0x4a7c58, 0xa8bc98], // xương rồng, ngải bạc
      },
    },
  },
  // Liệt Hổ Hoang (mục 83 đợt 4, A5-4; bản đồ yêu tộc thứ tư, nhánh phụ của Lang Hoang): rừng cỏ sắc của Hổ tộc, nền vàng cam khô, lá cỏ sắc như lưỡi dao bay ngang nhanh (`razor`, công thức riêng). KIỂU TẠM do A đặt,
  // B chỉnh theo ảnh thật: ấm và khô hơn Ma Xà Hoang (vàng lục độc), không sương dày, nhiều bụi gai và cỏ cao.
  liet_ho_hoang: {
    label: "Liệt Hổ Hoang (rừng cỏ sắc, gió lưỡi dao)",
    ambient: { color: 0xe2c27c, alpha: 0.15 },
    vignette: { color: 0x1a1008, strength: 0.5 },
    fog: { color: 0xeed9a8, alpha: 0.14, speed: 12 },
    weather: { kind: "razor", rate: 14 },
    water: { shimmer: 0xf0dca0, alpha: 0.26, speed: 5 },
    decor: {
      density: { tuft: 0.06, flower: 0.006, pebble: 0.035, mushroom: 0.006, bush: 0.05 },
      palette: {
        tuft: [0xb8934a, 0x93732f], // cỏ khô vàng cam
        flower: [0xd9642b, 0xf0a04a], // hoa cam như vằn cọp
        pebble: [0x8f7e62, 0x6c5d47], // đá nâu vàng
        mushroom: [0xb5763a, 0x7f4f26], // nấm nâu cam
        bush: [0x4a4a22, 0x363618], // bụi gai úa
      },
    },
  },
  // Linh Viên Sơn (mục 83 đợt 4, A5-5; bản đồ yêu tộc thứ năm, nhánh phụ của Uy Vân Kinh): sơn mạch chùa của Viên tộc, xanh ngọc rêu, khói hương mảnh bay lên chậm (`incense`, công thức riêng). KIỂU TẠM do A đặt,
  // B chỉnh theo ảnh thật: mát và sáng hơn Uy Vân Kinh (đỏ sẫm), sương nhạt, hoa hồng nhạt và nấm lục như rêu đá chùa.
  linh_vien_son: {
    label: "Linh Viên Sơn (sơn mạch chùa, khói hương)",
    ambient: { color: 0xb8d8c4, alpha: 0.15 },
    vignette: { color: 0x0c1810, strength: 0.48 },
    fog: { color: 0xdcecdf, alpha: 0.2, speed: 8 },
    weather: { kind: "incense", rate: 10 },
    water: { shimmer: 0xd4f0e0, alpha: 0.3, speed: 4 },
    decor: {
      density: { tuft: 0.04, flower: 0.012, pebble: 0.045, mushroom: 0.02, bush: 0.04 },
      palette: {
        tuft: [0x7fb59a, 0x5e9a7e], // cỏ ngọc rêu
        flower: [0xf0b7c4, 0xe58aa0], // hoa hồng nhạt trước chùa
        pebble: [0x8fa59b, 0x6b8077], // đá phủ rêu
        mushroom: [0xb8d49a, 0x85a86a], // nấm lục rêu
        bush: [0x2f5a45, 0x234535], // bụi trà sẫm
      },
    },
  },
};

/** Bản đồ này có kiểu RIÊNG (không phải mặc định)? Dùng `Object.hasOwn` nên "constructor" / "__proto__" không lọt. */
export function hasOwnStyle(mapId: string): boolean {
  return Object.hasOwn(MAP_STYLES, mapId);
}

/** Kiểu theo `mapId`; id lạ (kể cả "constructor") trả kiểu mặc định chứ không ném lỗi. */
export function styleOf(mapId: string): MapStyle {
  return hasOwnStyle(mapId) ? MAP_STYLES[mapId] : DEFAULT_STYLE;
}

export const DEFAULT_MAP_STYLE: MapStyle = DEFAULT_STYLE;

/**
 * Khoá kiểu thị giác của bản đồ `def` (#1136): bình thường là `def.id`; riêng ĐẤU TRƯỜNG chặn đường (`arena_<id>`, `MapDef.arenaFor`) mượn kiểu của bản đồ gốc
 * (tint nền, ánh sáng, vignette, sương, thời tiết, mật độ trang trí) để vào đấu trường vẫn thấy cùng vùng (Hàn Vân trắng tuyết, Triều Khư sương xanh...) thay vì
 * rơi về kiểu mặc định như mọi vùng. Chỉ mượn khi bản đồ gốc CÓ kiểu riêng; `arenaFor` lạ (kể cả "constructor") thì giữ `def.id`. Thuần dữ liệu: 0 byte gói tải.
 */
export function styleKeyOf(def: { readonly id: string; readonly arenaFor?: string }): string {
  const art = def.arenaFor ?? hiddenMapArt(def.id); // vùng ẩn cũng mượn kiểu (#2663)
  return art !== undefined && hasOwnStyle(art) ? art : def.id;
}

/**
 * Id kiểu để vẽ: bình thường là `mapId`; riêng ở chế độ gỡ lỗi (`?debug`) có thể xem trước kiểu của bản đồ KHÁC bằng `?style=<id>` (vd `han_van` khi bản đồ thứ tư
 * chưa có phòng). Id lạ (kể cả "constructor") hoặc thiếu `?debug` thì bỏ qua, giữ `mapId`: không ai đổi được diện mạo bản đồ thật của mình trên bản phát hành.
 */
export function styleIdFor(mapId: string, search: string): string {
  const q = new URLSearchParams(search);
  const want = q.get("style");
  return q.has("debug") && want !== null && hasOwnStyle(want) ? want : mapId;
}

const isColor = (c: number) => Number.isInteger(c) && c >= 0 && c <= 0xffffff;
const inRange = (v: number, lo: number, hi: number) => Number.isFinite(v) && v >= lo && v <= hi;

/** Lỗi của một kiểu (rỗng = hợp lệ). Test chạy cho mọi kiểu; lớp vẽ không phải tự kiểm lại. */
export function validateStyle(s: MapStyle): string[] {
  const errs: string[] = [];
  const colors: Array<[string, number]> = [
    ["ambient.color", s.ambient.color],
    ["vignette.color", s.vignette.color],
    ["fog.color", s.fog.color],
    ["water.shimmer", s.water.shimmer],
    ...(s.tileTint ? ([["tileTint.color", s.tileTint.color]] as Array<[string, number]>) : []),
  ];
  for (const [k, c] of colors) if (!isColor(c)) errs.push(`${k} không phải màu 0..0xffffff`);
  if (!inRange(s.ambient.alpha, 0, 0.4))
    errs.push("ambient.alpha ngoài 0..0.4 (phủ quá đậm che cảnh)");
  if (!inRange(s.vignette.strength, 0, 0.8)) errs.push("vignette.strength ngoài 0..0.8");
  if (!inRange(s.fog.alpha, 0, 0.4)) errs.push("fog.alpha ngoài 0..0.4");
  if (!inRange(s.fog.speed, 0, 40)) errs.push("fog.speed ngoài 0..40 px/s");
  if (!inRange(s.water.alpha, 0, 0.5)) errs.push("water.alpha ngoài 0..0.5");
  if (!inRange(s.water.speed, 0, 40)) errs.push("water.speed ngoài 0..40 px/s");
  if (s.tileTint && !inRange(s.tileTint.alpha, 0, MAX_TILE_TINT_ALPHA))
    errs.push(`tileTint.alpha ngoài 0..${MAX_TILE_TINT_ALPHA} (phủ nền quá đậm)`);
  if (!inRange(s.weather.rate, 0, MAX_WEATHER_RATE))
    errs.push(`weather.rate ngoài 0..${MAX_WEATHER_RATE}`);
  if (s.weather.kind === "none" && s.weather.rate !== 0) errs.push("weather none mà rate != 0");
  if (s.weather.kind !== "none" && s.weather.rate <= 0) errs.push("có thời tiết mà rate <= 0");
  let sum = 0;
  for (const [k, v] of Object.entries(s.decor.density)) {
    if (!(DECOR_KINDS as readonly string[]).includes(k))
      errs.push(`decor.density có loại lạ "${k}"`);
    if (!inRange(v as number, 0, 1)) errs.push(`decor.density.${k} ngoài 0..1`);
    else sum += v as number;
  }
  if (sum > MAX_DECOR_DENSITY)
    errs.push(`tổng mật độ trang trí ${sum.toFixed(3)} > ${MAX_DECOR_DENSITY}`);
  for (const k of DECOR_KINDS) {
    const p = s.decor.palette[k];
    if (!p || p.length !== DECOR_VARIANTS || !p.every(isColor))
      errs.push(`decor.palette.${k} phải đủ ${DECOR_VARIANTS} màu hợp lệ`);
  }
  return errs;
}

/** Màu phủ nền cần vẽ cho kiểu này, hoặc `null` (không khai báo / độ đậm 0: không tốn một hình chữ nhật phủ cả bản đồ). */
export function planTileTint(s: MapStyle): { color: number; alpha: number } | null {
  const t = s.tileTint;
  if (!t || !(t.alpha > 0)) return null;
  return { color: t.color, alpha: Math.min(MAX_TILE_TINT_ALPHA, t.alpha) };
}
