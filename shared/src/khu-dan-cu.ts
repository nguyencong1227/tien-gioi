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
  lang_hoang: {
    quan_uy_tuyet_dao: { x: 2416, y: 3014 },
    do_thap_tam_nuong: { x: 1744, y: 3034 },
    lai_buon_tuyet_dao: { x: 1914, y: 3213 },
    tho_ren_tuyet_dao: { x: 2387, y: 3219 },
    doan_moc_thu: { x: 2221, y: 3082 },
    lac_thanh_son: { x: 2227, y: 3181 },
    an_gia_suong_canh: { x: 1904, y: 2739 },
  },
  trieu_khu: {
    lao_do: { x: 1722, y: 3251 },
    ong_chai_trieu_khu: { x: 1581, y: 3104 },
    minh_do: { x: 1984, y: 2963 },
    nguoi_giu_den_ben: { x: 1978, y: 3053 },
    quy_tram: { x: 2170, y: 3130 },
    tho_ren_ben_vong_xuyen: { x: 2355, y: 3034 },
    an_gia_binh_tro: { x: 2419, y: 3245 },
  },
  u_hon_dien: {
    quan_uy_vong_quan: { x: 2138, y: 2938 },
    tho_ren_vong_quan: { x: 2285, y: 3024 },
    thu_bia_hat: { x: 2022, y: 3078 },
    lai_buon_vong_quan: { x: 2451, y: 3098 },
    bang_that: { x: 1696, y: 3104 },
    tho_mo_ho_tam_chi: { x: 1747, y: 3155 },
    an_gia_thanh_xa: { x: 2506, y: 3158 },
    an_gia_tam_thuy: { x: 2157, y: 3117 },
  },
  kiem_trach: {
    quan_thu_tieu_phong: { x: 1744, y: 2963 },
    kiem_nhan_gia: { x: 1850, y: 3142 },
    sa_di_giu_bia: { x: 2150, y: 3021 },
    doi_truong_tuan_tieu_phong: { x: 1952, y: 3053 },
    tho_ren_tieu_phong_quan: { x: 2419, y: 3078 },
  },
  thien_mon_ha: {
    phong_chu_tam_thien: { x: 1744, y: 2963 },
    ninh_tam_sinh: { x: 1920, y: 3040 },
    lao_do_ben_cuoi: { x: 2240, y: 2976 },
    tho_ren_ben_cuoi: { x: 1754, y: 3232 },
    nguoi_dem_nam: { x: 2195, y: 3213 },
  },
  han_van: {
    tram_truong_han: { x: 1872, y: 3450 },
    uy_tri_han: { x: 1965, y: 3558 },
    to_kiem_thanh: { x: 2125, y: 3565 },
    yen_bac_quy: { x: 2253, y: 3405 },
    lai_buon_han: { x: 1830, y: 3757 },
    tho_ren_han: { x: 2419, y: 3744 },
  },
  am_suong: {
    tram_truong: { x: 1808, y: 2982 },
    lai_buon_suong: { x: 2163, y: 3053 },
    tho_ren_suong: { x: 2445, y: 3053 },
  },
  hac_phong: { tran_uy: { x: 1792, y: 2589 }, lai_buon: { x: 1971, y: 2726 } },
  ho_lam_hai: {
    tram_truong_mi_anh: { x: 2253, y: 3059 },
    ba_tra_mi_anh: { x: 1792, y: 3021 },
    an_gia_tich_yen: { x: 2323, y: 3178 },
  },
  ma_xa_hoang: {
    huong_hoa_tram_truong: { x: 1824, y: 3021 },
    huong_hoa_mi_dien: { x: 1971, y: 3110 },
    hue_nghiem: { x: 2189, y: 3194 },
  },
  u_hung_linh: { the_an_tram_truong: { x: 1824, y: 3059 }, the_an_giu_so: { x: 1971, y: 3091 } },
  liet_ho_hoang: {
    tram_truong_tranh_cuong: { x: 1792, y: 2989 },
    tho_san_tranh_cuong: { x: 2317, y: 3130 },
  },
  linh_vien_son: {
    thinh_kinh_tram_truong: { x: 1888, y: 3053 },
    thinh_kinh_chep_kinh: { x: 1990, y: 3066 },
  },
};
