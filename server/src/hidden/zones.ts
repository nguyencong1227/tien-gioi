// Vùng ẩn truyền thừa (docs/THIET_KE_VUNG_AN.md mục 2): chỗ ỨNG VIÊN của lối vào chỉ ở máy chủ (không vào bundle client). Chỗ đang mở chọn bằng khoá bí mật
// (`systems/hidden-zone.ts`). CHƯA có vùng nào: vùng mẫu thêm sau khi chốt khảo sát (#2655).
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

export const HIDDEN_ZONES: readonly HiddenZoneDef[] = [];
