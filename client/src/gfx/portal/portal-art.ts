/**
 * Cổng dịch chuyển có hình riêng theo vùng (VT-01..06, #2941; người dùng duyệt 25/12, mục 106). Phần THUẦN: bản đồ nào dùng tờ nào, đặt ở đâu, bậc nào nạp mấy khung.
 * Tờ ở `assets/cong/` là bản sao byte-giống `docs/art/tu-lam/VT-0x/T.png` (`npm run cong -w client`; test canh). Bản đồ không có trong bảng hay tờ nạp lỗi: giữ hình tròn `portal` cũ.
 */
export type PortalArtId = "vt-01" | "vt-02" | "vt-03" | "vt-04" | "vt-05" | "vt-06";

export const PORTAL_ART: Readonly<Record<string, PortalArtId>> = {
  lac_ha: "vt-01",
  trieu_khu: "vt-01",
  ho_lam_hai: "vt-01",
  linh_vien_son: "vt-01",
  hac_phong: "vt-02",
  am_suong: "vt-02",
  ma_xa_hoang: "vt-02",
  han_van: "vt-03",
  thien_mon_ha: "vt-03",
  u_hung_linh: "vt-03",
  lang_hoang: "vt-04",
  uy_van: "vt-04",
  liet_ho_hoang: "vt-04",
  u_hon_dien: "vt-05",
  kiem_trach: "vt-06",
};

export const PORTAL_FRAME = { w: 104, h: 112, count: 8, ms: 110 } as const;
/** Chân cổng trong khung hình. */
export const PORTAL_ANCHOR = { x: 52, y: 100 } as const;
/** Chân cổng nằm dưới tâm vùng kích hoạt chừng này: cổng phía bắc sát mép bản đồ (y = 112) vẫn trọn đỉnh. */
const FOOT = 8;

/** Bậc Thấp và Vừa nạp nửa số khung (bộ nhớ hình hai bậc này sát trần), mỗi khung giữ lâu gấp đôi nên xoáy vẫn quay cùng tốc độ. */
export function portalFrames(low: boolean): { step: number; count: number; ms: number } {
  const step = low ? 2 : 1;
  return { step, count: PORTAL_FRAME.count / step, ms: PORTAL_FRAME.ms * step };
}

/**
 * Chỗ đặt cổng quanh tâm vùng kích hoạt `(x, y)` bán kính `r`. `depth`: ai đứng trong vùng kích hoạt đều vẽ TRƯỚC cổng, không bị khung cổng cao che mất.
 * Tên cổng nằm dưới chân: đặt trên đỉnh thì cổng phía bắc bị cắt chữ ở mép bản đồ.
 */
export function portalPlace(p: { x: number; y: number; r: number }) {
  const foot = p.y + FOOT;
  return { x: p.x, y: foot, depth: p.y - p.r, labelY: foot + 14 };
}
