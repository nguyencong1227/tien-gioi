/**
 * Lót viền xanh thẫm cho chiêu TRẮNG / NHẠT trên bản đồ nền trắng (#3919): hai bản sao tô một màu lệch trái và phải một điểm, nằm dưới hình chiêu.
 * Chỉ các chiêu chụp thấy mất hút, và chỉ ở nền trắng: nơi khác hình giữ đúng bản đã duyệt.
 */
export const HU_CHIM_TUYET: ReadonlySet<string> = new Set([
  "lac_tuyet_phan_phi", // HU-39
  "thu_thuy_kiem_anh", // HU-05
  "man_da_hoa_kinh", // HU-16
]);
/** Bản đồ nền tuyết / đá trắng. */
export const NEN_TRANG: ReadonlySet<string> = new Set(["han_van", "han_mai_lu", "thien_mon_ha"]);

export const HU_VIEN_MAU = 0x14325a;
export const HU_VIEN_ALPHA = 0.8;
/** Độ lệch ngang (px của tờ hình) của từng bản sao. */
export const HU_VIEN_LECH: readonly number[] = [-1, 1];

export const canVienChieu = (skill: string, mapId: string): boolean =>
  HU_CHIM_TUYET.has(skill) && NEN_TRANG.has(mapId);
