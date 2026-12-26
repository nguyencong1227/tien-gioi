// TỆP SINH bởi `client/scripts/khu-dan-cu/ap-ban-do.ts` từ bố cục `bo-cuc.ts` (QUYET_DINH_M3 mục 114): đừng sửa tay.

/** Bản đồ đã áp khu dân cư -> id NPC -> chỗ đứng (px thế giới). Vùng trấn và tường nằm trong `shared/maps/<id>.json`. */
export const KHU_DAN_CU_NPC: Readonly<
  Record<string, Readonly<Record<string, { readonly x: number; readonly y: number }>>>
> = {
  lac_ha: {
    truong_tran: { x: 1376, y: 1190 },
    an_gia_van_mong: { x: 1744, y: 1203 },
    thu_mon: { x: 1101, y: 1539 },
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
  uy_van: {
    do_uy_uy_van: { x: 1933, y: 3411 },
    dam_ba: { x: 1696, y: 3264 },
    co_tan: { x: 1875, y: 3053 },
    dao_co_do_tin: { x: 1744, y: 2720 },
    phong_chu: { x: 2432, y: 3264 },
    tho_ren_uy_van: { x: 1536, y: 3040 },
  },
};
