// TỆP SINH bởi `client/scripts/khu-dan-cu/ap-ban-do.ts` từ bố cục `bo-cuc.ts` (QUYET_DINH_M3 mục 114): đừng sửa tay.
import type { TownRect } from "./map";

export interface KhuDanCu {
  /** Vùng an toàn (ô), vào `MapDef.town.zone` */
  readonly zone: readonly TownRect[];
  /** Nhà, tường, gốc cây (ô), vào `MapDef.walls` */
  readonly walls: readonly TownRect[];
  /** Chỗ đứng của NPC (px thế giới) */
  readonly npcs: Readonly<Record<string, { readonly x: number; readonly y: number }>>;
}

export const KHU_DAN_CU: Readonly<Record<string, KhuDanCu>> = {
  lac_ha: {
    zone: [
      { x: 40, y: 31, w: 27, h: 29 },
      { x: 28, y: 46, w: 12, h: 14 },
    ],
    walls: [
      { x: 45, y: 31, w: 1, h: 1 },
      { x: 50, y: 31, w: 1, h: 1 },
      { x: 40, y: 31, w: 5, h: 1 },
      { x: 51, y: 31, w: 6, h: 1 },
      { x: 60, y: 31, w: 6, h: 1 },
      { x: 39, y: 31, w: 1, h: 7 },
      { x: 66, y: 31, w: 1, h: 15 },
      { x: 45, y: 59, w: 1, h: 1 },
      { x: 50, y: 59, w: 1, h: 1 },
      { x: 28, y: 59, w: 17, h: 1 },
      { x: 51, y: 59, w: 3, h: 1 },
      { x: 27, y: 50, w: 1, h: 3 },
      { x: 27, y: 45, w: 1, h: 1 },
      { x: 27, y: 50, w: 1, h: 1 },
      { x: 66, y: 45, w: 1, h: 1 },
      { x: 66, y: 50, w: 1, h: 1 },
      { x: 66, y: 51, w: 1, h: 2 },
      { x: 40, y: 33, w: 5, h: 3 },
      { x: 52, y: 33, w: 4, h: 3 },
      { x: 61, y: 33, w: 4, h: 3 },
      { x: 40, y: 40, w: 5, h: 3 },
      { x: 50, y: 40, w: 4, h: 3 },
      { x: 50, y: 50, w: 3, h: 2 },
      { x: 54, y: 44, w: 2, h: 1 },
      { x: 63, y: 39, w: 3, h: 3 },
      { x: 63, y: 43, w: 3, h: 2 },
      { x: 29, y: 51, w: 5, h: 3 },
      { x: 35, y: 51, w: 4, h: 3 },
      { x: 40, y: 51, w: 4, h: 3 },
      { x: 53, y: 54, w: 1, h: 1 },
      { x: 56, y: 54, w: 1, h: 1 },
      { x: 44, y: 40, w: 1, h: 1 },
      { x: 56, y: 42, w: 1, h: 1 },
      { x: 56, y: 34, w: 1, h: 1 },
      { x: 60, y: 35, w: 1, h: 1 },
      { x: 60, y: 51, w: 1, h: 1 },
      { x: 64, y: 38, w: 1, h: 1 },
      { x: 30, y: 51, w: 1, h: 1 },
      { x: 39, y: 53, w: 1, h: 1 },
      { x: 34, y: 52, w: 1, h: 1 },
      { x: 55, y: 51, w: 1, h: 1 },
      { x: 64, y: 33, w: 1, h: 1 },
      { x: 51, y: 38, w: 1, h: 1 },
      { x: 29, y: 58, w: 1, h: 1 },
    ],
    npcs: {
      truong_tran: { x: 1376, y: 1190 },
      an_gia_van_mong: { x: 1744, y: 1203 },
      thu_mon: { x: 1590, y: 1053 },
      vo_nhai: { x: 1482, y: 1053 },
      lao_dan: { x: 1376, y: 1427 },
      lao_phu: { x: 1664, y: 1421 },
      cao_thi: { x: 1632, y: 1491 },
      duoc_su: { x: 1984, y: 1389 },
      tho_ren: { x: 1344, y: 1754 },
      tong_cam_nhi: { x: 1222, y: 1754 },
      cam_tu_guong: { x: 1120, y: 1754 },
      an_gia_ho_dan: { x: 1670, y: 1843 },
    },
  },
};
