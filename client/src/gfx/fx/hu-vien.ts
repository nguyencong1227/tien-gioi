/**
 * Lót viền tối cho chiêu TRẮNG / NHẠT trên bản đồ nền trắng (#3919): hai bản sao tô một màu lệch một điểm về trước và sau theo hướng đánh, nằm dưới hình chiêu.
 * Chỉ các chiêu chụp thấy mất hút, và chỉ ở nền trắng: nơi khác hình giữ đúng bản đã duyệt.
 */
export const HU_CHIM_TUYET: ReadonlyMap<string, number> = new Map([
  ["lac_tuyet_phan_phi", 0x14325a], // HU-39
  ["thu_thuy_kiem_anh", 0x14325a], // HU-05
  ["man_da_hoa_kinh", 0x4a1f5c], // HU-16: cánh hoa nửa trong suốt để lộ màu lót, nên lót tím cùng sắc
]);
/** Bản đồ nền tuyết / đá trắng. */
export const NEN_TRANG: ReadonlySet<string> = new Set(["han_van", "han_mai_lu", "thien_mon_ha"]);

export const HU_VIEN_ALPHA = 0.8;
/** Độ lệch theo hướng đánh (px của tờ hình) của từng bản sao: vòng cung có mép dài vuông góc hướng đánh nên đánh lên hay xuống vẫn đủ viền. */
export const HU_VIEN_LECH: readonly number[] = [-1, 1];

/** Màu viền cần lót cho chiêu này trên bản đồ này; `undefined` = không lót. */
export const mauVienChieu = (skill: string, mapId: string): number | undefined =>
  NEN_TRANG.has(mapId) ? HU_CHIM_TUYET.get(skill) : undefined;
