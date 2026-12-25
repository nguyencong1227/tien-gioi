// Vùng ẩn truyền thừa (docs/THIET_KE_VUNG_AN.md mục 2): chỗ ỨNG VIÊN của lối vào chỉ ở máy chủ (không vào bundle client). Chỗ đang mở chọn bằng khoá bí mật
// (`systems/hidden-zone.ts`). Nội dung từng vùng: `docs/VUNG_AN.md`.
import { HAN_MAI_LU_ID, HAN_VAN_DA_KHE, HAN_VAN_ID, TILE, bookIdOf } from "@tien-gioi/shared";

export interface HiddenZoneDef {
  /** Id vùng (khoá của sổ truyền thừa) */
  id: string;
  /** Bản đồ `hidden` (đăng ký bằng `registerHiddenMap`) */
  mapId: string;
  /** Bản đồ thường chứa các chỗ ứng viên */
  sourceMapId: string;
  /** Chỗ ứng viên (px trên `sourceMapId`) */
  candidates: readonly Readonly<{ x: number; y: number }>[];
  /** Đứng trong bán kính này (px) quanh chỗ đang mở thì vào */
  radius: number;
  /** Độ dài một kỳ (ms): hết kỳ thì chỗ mở được chọn lại */
  periodMs: number;
  /** Cảnh giới tối thiểu */
  reqRealm: number;
  /** Lối ra (px trên `mapId`): bước vào thì về chỗ cũ; máy chủ tự phát hiện, không có tin nhắn */
  exit: Readonly<{ x: number; y: number; r: number }>;
  /** Truyền thừa: điểm (px trên `mapId`) bước vào thì nhận thưởng, MỖI LINH HỒN MỘT LẦN mỗi vùng (sổ `Soul.heritage`). Bỏ trống = vùng không có thưởng. */
  heritage?: Readonly<{
    x: number;
    y: number;
    r: number;
    exp: number;
    coin: number;
    items: readonly Readonly<{ itemId: string; count: number }>[];
  }>;
}

export const HIDDEN_ZONES: readonly HiddenZoneDef[] = [
  {
    id: "han_mai_lu",
    mapId: HAN_MAI_LU_ID,
    sourceMapId: HAN_VAN_ID,
    // mỗi chỗ cách một khe đá một ô về phía nam
    candidates: HAN_VAN_DA_KHE.map((k) => ({ x: k.x, y: k.y + TILE })),
    radius: 40,
    periodMs: 6 * 3600_000,
    reqRealm: 4,
    exit: { x: 768, y: 1664, r: 32 },
    heritage: {
      x: 768,
      y: 384,
      r: 32,
      exp: 0, // không đụng trần tu vi
      coin: 1000,
      items: [
        { itemId: bookIdOf("bang_hoa_loan"), count: 1 },
        { itemId: "thien_han_chau", count: 2 },
      ],
    },
  },
];
