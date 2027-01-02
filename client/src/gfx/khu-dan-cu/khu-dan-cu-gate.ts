/** Cổng của khu dân cư (mục 114, #3175): phần DUY NHẤT nằm trong gói cảnh; lớp vẽ là chunk nạp lười. */

/** Bản đồ đã có tờ hình khu dân cư. */
export const KHU_DAN_CU_MAPS: readonly string[] = [
  "lac_ha",
  "uy_van",
  "lang_hoang",
  "trieu_khu",
  "u_hon_dien",
  "kiem_trach",
  "thien_mon_ha",
  "han_van",
  "am_suong",
  "hac_phong",
  "ho_lam_hai",
  "ma_xa_hoang",
  "u_hung_linh",
  "liet_ho_hoang",
  "linh_vien_son",
  "han_giao_linh",
  "me_hat_hoang",
];
/** Bản đồ người dùng ĐÃ DUYỆT: vẽ cho mọi người chơi. Chỉ thêm cùng lúc với va chạm và ô nền mới của nó. */
export const KHU_DAN_CU_APPROVED: readonly string[] = [
  "lac_ha",
  "uy_van",
  "lang_hoang",
  "trieu_khu",
  "u_hon_dien",
  "kiem_trach",
  "thien_mon_ha",
  "han_van",
  "am_suong",
  "hac_phong",
  "ho_lam_hai",
  "ma_xa_hoang",
  "u_hung_linh",
  "liet_ho_hoang",
  "linh_vien_son",
  "han_giao_linh",
  "me_hat_hoang",
];

/** Có vẽ khu dân cư không: `?khudancu=1` xem trước, `?khudancu=0` tắt. KHÔNG xét bậc đồ hoạ: nhà chặn đường nên bậc Thấp cũng phải thấy. */
export function khuDanCuWanted(search: string, mapId: string): boolean {
  if (!KHU_DAN_CU_MAPS.includes(mapId)) return false;
  const v = new URLSearchParams(search).get("khudancu");
  return v === "1" || (v !== "0" && KHU_DAN_CU_APPROVED.includes(mapId));
}

/** Tờ kỳ cảnh / đồ trấn cũ mà khu dân cư của bản đồ đã gồm: hiện khu thì không vẽ tờ này nữa. */
const TO_CU: Readonly<Record<string, string>> = {
  lac_ha: "lac_ha",
  "uy_van-tran": "uy_van",
  "lang_hoang-tran": "lang_hoang",
  "trieu_khu-tran": "trieu_khu",
  "u_hon_dien-tran": "u_hon_dien",
  "kiem_trach-tran": "kiem_trach",
  "thien_mon_ha-tran": "thien_mon_ha",
  han_van: "han_van",
  am_suong: "am_suong",
  hac_phong: "hac_phong",
  ho_lam_hai: "ho_lam_hai",
  ma_xa_hoang: "ma_xa_hoang",
  u_hung_linh: "u_hung_linh",
  liet_ho_hoang: "liet_ho_hoang",
  linh_vien_son: "linh_vien_son",
};

/** Tờ kỳ cảnh `to` có bị khu dân cư đang hiện thay chỗ không. */
export function khuDanCuThayTo(search: string, to: string): boolean {
  const map = Object.hasOwn(TO_CU, to) ? TO_CU[to] : undefined;
  return map !== undefined && khuDanCuWanted(search, map);
}

/** Chờ bao lâu (ms) trước mỗi lần tải lại: mạng chập chờn thì vài giây là có, mất hẳn thì thôi sau hơn một phút. */
export const KHU_DAN_CU_CHO: readonly number[] = [2000, 4000, 8000, 16000, 30000];

/** Tải khu dân cư, hỏng (ném lỗi hoặc `null`) thì thử lại theo `KHU_DAN_CU_CHO`. `hong` gọi một lần, ở lần hỏng đầu. Hết `con()` (đã rời bản đồ) thì dừng ngay, không báo hỏng. */
export async function taiLai<T>(
  tai: () => Promise<T | null>,
  con: () => boolean,
  hong: () => void,
): Promise<T | null> {
  // lần đầu không hỏi `con()`: cảnh gọi hàm này lúc còn đang dựng, `sys.isActive()` chưa đúng
  for (let i = 0; ; i++) {
    const l = await tai().catch(() => null);
    if (l) return l;
    if (!con()) break;
    if (i === 0) hong();
    const cho = KHU_DAN_CU_CHO[i];
    if (cho === undefined) break;
    await new Promise((r) => setTimeout(r, cho));
    if (!con()) break;
  }
  return null;
}
