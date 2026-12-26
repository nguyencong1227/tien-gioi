/**
 * Danh mục âm thanh DẠNG TỆP (QUYET_DINH_M3 mục 111): mỗi bản / tiếng có MÃ (NH-xx nhạc, MT-xx môi trường, AT-xx tiếng) để người dùng nghe ở `?nghe=1` rồi báo sửa.
 * `tep.json` do `client/scripts/am-thanh/nen.mjs` sinh (đường dẫn dưới `/packs/`, băm, dung lượng, độ dài). Bảng cho người đọc: `docs/audio/DANH_MUC.md` (test canh khớp mã).
 */
import tep from "./tep.json";

export type FileId = keyof typeof tep;
export type MusicId =
  | "town"
  | "wild"
  | "title"
  | "town_lac_ha"
  | "map_lac_ha"
  | "map_hac_phong"
  | "map_am_suong"
  | "map_han_van"
  | "map_lang_hoang"
  | "map_uy_van"
  | "map_trieu_khu"
  | "map_u_hon_dien"
  | "map_kiem_trach"
  | "map_thien_mon_ha"
  | "map_ho_lam_hai"
  | "map_ma_xa_hoang"
  | "map_u_hung_linh"
  | "map_liet_ho_hoang"
  | "map_linh_vien_son"
  | "sect"
  | "tower"
  | "dungeon"
  | "duel"
  | "boss"
  | "boss_late"
  | "limbo";
export type AmbId = "night";
export type SampleId = Exclude<FileId, MusicId | AmbId>;

export interface AudioFile {
  id: FileId;
  /** Mã trong `docs/audio/DANH_MUC.md` */
  code: string;
  label: string;
  /** Hệ số âm lượng riêng (0..1) */
  gain: number;
  url: string;
  dur: number;
}

const f = (id: FileId, code: string, label: string, gain: number): AudioFile => ({
  id,
  code,
  label,
  gain,
  url: `/packs/${tep[id].path}?v=${tep[id].v}`,
  dur: tep[id].dur,
});

export const MUSIC: Readonly<Record<MusicId, AudioFile>> = {
  town: f("town", "NH-01", "Thành trấn", 0.8),
  wild: f("wild", "NH-02", "Hoang dã", 0.8),
  // Nhạc AI (`docs/audio/nguon/`); `town_` / `map_` + id bản đồ: `chon-nhac.ts` tự tìm
  title: f("title", "NH-10", "Màn đăng nhập", 0.8),
  town_lac_ha: f("town_lac_ha", "NH-11", "Lạc Hà Trấn", 0.8),
  map_lac_ha: f("map_lac_ha", "NH-12", "Lạc Hà, ngoài trấn", 0.8),
  map_hac_phong: f("map_hac_phong", "NH-13", "Hắc Phong Cốc", 0.8),
  map_am_suong: f("map_am_suong", "NH-14", "Âm Sương Trạch", 0.8),
  map_han_van: f("map_han_van", "NH-15", "Hàn Vân Lĩnh", 0.8),
  map_lang_hoang: f("map_lang_hoang", "NH-16", "Lang Hoang", 0.8),
  map_uy_van: f("map_uy_van", "NH-17", "Huyết Trận Uy Vân", 0.8),
  map_trieu_khu: f("map_trieu_khu", "NH-18", "Triều Khư", 0.8),
  map_u_hon_dien: f("map_u_hon_dien", "NH-19", "U Hồn Điện", 0.8),
  map_kiem_trach: f("map_kiem_trach", "NH-20", "Kiếm Trạch", 0.8),
  map_thien_mon_ha: f("map_thien_mon_ha", "NH-21", "Thiên Môn Hạ", 0.8),
  map_ho_lam_hai: f("map_ho_lam_hai", "NH-22", "Hồ Lâm Hải", 0.8),
  map_ma_xa_hoang: f("map_ma_xa_hoang", "NH-23", "Ma Xà Hoang", 0.8),
  map_u_hung_linh: f("map_u_hung_linh", "NH-24", "U Hùng Lĩnh", 0.8),
  map_liet_ho_hoang: f("map_liet_ho_hoang", "NH-25", "Liệt Hổ Hoang", 0.8),
  map_linh_vien_son: f("map_linh_vien_son", "NH-26", "Linh Viên Sơn", 0.8),
  sect: f("sect", "NH-27", "Tông môn", 0.8),
  tower: f("tower", "NH-28", "Vô Nhai Uyên", 0.85),
  dungeon: f("dungeon", "NH-29", "Bí cảnh", 0.8),
  duel: f("duel", "NH-30", "Quyết đấu", 0.85),
  boss: f("boss", "NH-31", "Trùm", 0.85),
  boss_late: f("boss_late", "NH-32", "Trùm, giai đoạn cuối", 0.85),
  limbo: f("limbo", "NH-33", "Hoàng Tuyền", 0.85),
};

export const AMBIENCE: Readonly<Record<AmbId, AudioFile>> = {
  night: f("night", "MT-01", "Đêm, côn trùng", 0.45),
};

export const SAMPLES: Readonly<Record<SampleId, AudioFile>> = {
  breakthrough: f("breakthrough", "AT-01", "Đột phá đại cảnh giới", 0.9),
  teleport: f("teleport", "AT-02", "Dịch chuyển qua cổng", 0.55),
  win: f("win", "AT-03", "Thắng quyết đấu", 0.6),
  lose: f("lose", "AT-04", "Thua quyết đấu", 0.8),
  shield: f("shield", "AT-05", "Khiên hộ thể", 0.8),
  control: f("control", "AT-06", "Bị choáng", 0.7),
  heal: f("heal", "AT-07", "Hồi phục", 0.45),
  kill: f("kill", "AT-08", "Trùm gục", 0.9),
  equip: f("equip", "AT-09", "Mặc / tháo trang bị", 0.6),
  click: f("click", "AT-10", "Bấm nút", 0.35),
};
