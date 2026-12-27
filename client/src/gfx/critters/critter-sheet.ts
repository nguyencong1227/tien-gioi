// TỆP SINH TỰ ĐỘNG: node client/scripts/sinh-vat/gen-sinh-vat.mjs --game (đừng sửa tay; `critters.test.ts` canh khớp nguồn).
// prettier-ignore
export const CRITTER_ROWS = [
  { code: "SV-01", maps: ["lac_ha", "ho_lam_hai"], idleMs: 260, goMs: 90 },
  { code: "SV-02", maps: ["lac_ha", "lang_hoang", "linh_vien_son"], idleMs: 320, goMs: 80 },
  { code: "SV-03", maps: ["hac_phong", "kiem_trach", "uy_van"], idleMs: 340, goMs: 100 },
  { code: "SV-04", maps: ["han_van", "u_hung_linh", "thien_mon_ha"], idleMs: 360, goMs: 90 },
  { code: "SV-05", maps: ["trieu_khu", "am_suong"], idleMs: 300, goMs: 90 },
  { code: "SV-06", maps: ["u_hon_dien", "ma_xa_hoang", "liet_ho_hoang"], idleMs: 320, goMs: 70 },
  { code: "SV-07", maps: ["trieu_khu", "kiem_trach", "ho_lam_hai"], idleMs: 300, goMs: 60 },
  { code: "SV-08", maps: ["lac_ha", "trieu_khu", "kiem_trach"], idleMs: 240, goMs: 120 },
  { code: "SV-09", maps: ["linh_vien_son", "ho_lam_hai", "uy_van"], idleMs: 420, goMs: 130 },
  { code: "SV-10", maps: ["linh_vien_son", "lang_hoang", "ho_lam_hai"], idleMs: 300, goMs: 80 },
] as const;

export const CRITTER_SHEET = { w: 28, h: 24, cols: 9, shadow: 8, ax: 14, ay: 21 } as const;
