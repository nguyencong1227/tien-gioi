/**
 * Thẻ minh hoạ của từng TRÙM (ảnh AI lô 2, gói tải theo nhu cầu `art:trum`; docs/art/PHONG_CACH_MINH_HOA.md mục 4b / 5b; M7.12 / #513):
 * hiện làm ảnh đại diện nhỏ ở đầu thanh máu trùm (`boss-bar-ui.ts`). Ảnh dự phòng là CHỮ: thiếu thẻ / gói chưa tải xong / lỗi thì thanh
 * máu giữ nguyên như cũ (chỉ tên), không chỗ trống, không ảnh vỡ (`art-image.ts` `showArtImage`).
 *
 * `BOSS_CARDS` là DANH SÁCH THẺ ĐÃ VÀO GAME: `kind` trùm (id trong `MONSTERS` của `shared/`) -> tên tệp trong `client/public/packs/art-trum/`.
 * Đủ mọi trùm từ 27/12/2026 (lô 2 và lô 4), thêm năm trùm Hàn Giao Lĩnh 01/01/2027. Thêm một thẻ = một dòng ở đây CÙNG PR với ảnh, tệp nguồn `docs/art/nguon/<tên>.json`, mục ở `CREDITS.md`
 * và `npm run build:packs` (`boss-card.test.ts` bắt dòng trỏ tới tệp không có / trùm không có / tên lệch khỏi `BOSS_CARD_BATCH` / `BOSS_CARD_FLUX_BATCH`).
 */
import { artPackId } from "./gfx/packs";

/** Thư mục của gói `art:trum` trong `/packs/` (khớp `BOSS_CARD_BATCH.dir` ở `client/scripts/art/prompt-rules.mjs`, test kiểm). */
export const BOSS_CARD_DIR = "art-trum";

/** `kind` của trùm -> tên tệp thẻ (không kèm thư mục). Bốn thẻ đầu 384x384 (lô 2), còn lại 192x192 (từ lô 4, #3222). */
export const BOSS_CARDS: Readonly<Record<string, string>> = {
  mang: "the_xich_mang.webp",
  hac_giao: "the_hac_giao.webp",
  thien_han_vuong: "the_thien_han_vuong.webp",
  yeu_vuong: "the_yeu_vuong.webp",
  bach_mieu_xa_vuong: "the_bach_mieu_xa_vuong.webp",
  bach_sat_ho_vuong: "the_bach_sat_ho_vuong.webp",
  co_chien_khoi_tuong: "the_co_chien_khoi_tuong.webp",
  doan_thien_chien_hon: "the_doan_thien_chien_hon.webp",
  giao_hoang: "the_giao_hoang.webp",
  hat_hoang_thu_lang: "the_hat_hoang_thu_lang.webp",
  ho_hoang_tan_hon: "the_ho_hoang_tan_hon.webp",
  huyen_lan_xa_quan: "the_huyen_lan_xa_quan.webp",
  huyet_hai_lao_ma: "the_huyet_hai_lao_ma.webp",
  huyet_ma_ho_phap: "the_huyet_ma_ho_phap.webp",
  lang_vuong: "the_lang_vuong.webp",
  long_huyet_giao_vuong: "the_long_huyet_giao_vuong.webp",
  ngoc_dien_ho_co: "the_ngoc_dien_ho_co.webp",
  ngu_to_tan_tran: "the_ngu_to_tan_tran.webp",
  tan_bang_lao_to: "the_tan_bang_lao_to.webp",
  tan_hon_yeu_hoang: "the_tan_hon_yeu_hoang.webp",
  thanh_xa: "the_thanh_xa.webp",
  thien_lang_vuong: "the_thien_lang_vuong.webp",
  thinh_phap_vien_vuong: "the_thinh_phap_vien_vuong.webp",
  tram_uyen_lao_giao: "the_tram_uyen_lao_giao.webp",
  tu_sa_hat_vuong: "the_tu_sa_hat_vuong.webp",
  u_hung_vuong: "the_u_hung_vuong.webp",
  van_kiem_oan_hon: "the_van_kiem_oan_hon.webp",
  van_tuong_ho_vuong: "the_van_tuong_ho_vuong.webp",
  vien_lao_to: "the_vien_lao_to.webp",
  ngu_nhan_thong_linh: "the_ngu_nhan_thong_linh.webp",
  tran_uyen_giao: "the_tran_uyen_giao.webp",
  hai_ca_ngu_co: "the_hai_ca_ngu_co.webp",
  phuc_hai_giao: "the_phuc_hai_giao.webp",
  giao_thu_mo: "the_giao_thu_mo.webp",
};

/** Ghi đè khi thử trong trình duyệt thật (`?debug` / DEV, `check-boss-card.mjs`); bản chạy thật không bao giờ có mục. */
const overrides = new Map<string, string>();

/** Đặt (hoặc xoá nếu `file` là `null`) tên tệp thẻ của một loại trùm, chỉ để thử. */
export function setBossCardOverride(kind: string, file: string | null): void {
  if (file === null) overrides.delete(kind);
  else overrides.set(kind, file);
}

export interface BossCardTarget {
  packId: string;
  /** Đường dẫn tương đối trong `/packs/`, vd `art-trum/the_xich_mang.webp`. */
  file: string;
}

/**
 * Gói + tệp của thẻ một loại trùm, hoặc `null` nếu chưa có thẻ. `kind` đến từ state công khai của máy chủ nên tra bằng `hasOwnProperty`
 * (`BOSS_CARDS["constructor"]` không phải `undefined`) và chỉ nhận tên tệp là chuỗi không rỗng, không có dấu `/`.
 */
export function bossCardTarget(
  kind: unknown,
  cards: Readonly<Record<string, string>> = BOSS_CARDS,
): BossCardTarget | null {
  if (typeof kind !== "string") return null;
  let file: unknown = overrides.get(kind);
  if (file === undefined) {
    if (!Object.prototype.hasOwnProperty.call(cards, kind)) return null;
    file = cards[kind];
  }
  if (typeof file !== "string" || file.length === 0 || file.includes("/")) return null;
  return { packId: artPackId("trum"), file: `${BOSS_CARD_DIR}/${file}` };
}
