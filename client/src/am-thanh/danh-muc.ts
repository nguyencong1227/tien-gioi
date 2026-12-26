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
  | "limbo"
  | "tribulation"
  | "town_hac_phong"
  | "town_am_suong"
  | "town_han_van"
  | "town_lang_hoang"
  | "town_uy_van"
  | "town_trieu_khu"
  | "town_u_hon_dien"
  | "town_kiem_trach"
  | "town_thien_mon_ha"
  | "town_ho_lam_hai"
  | "town_ma_xa_hoang"
  | "town_u_hung_linh"
  | "town_liet_ho_hoang"
  | "town_linh_vien_son";
export type SampleId = Exclude<FileId, MusicId>;

export interface AudioFile {
  id: FileId;
  /** Mã trong `docs/audio/DANH_MUC.md` */
  code: string;
  /** Hệ số âm lượng riêng (0..1) */
  gain: number;
  url: string;
  dur: number;
}

const f = (id: FileId, code: string, gain: number): AudioFile => ({
  id,
  code,
  gain,
  url: `/packs/${tep[id].path}?v=${tep[id].v}`,
  dur: tep[id].dur,
});

export const MUSIC: Readonly<Record<MusicId, AudioFile>> = {
  town: f("town", "NH-01", 0.8),
  wild: f("wild", "NH-02", 0.8),
  // Nhạc AI (`docs/audio/nguon/`); `town_` / `map_` + id bản đồ: `chon-nhac.ts` tự tìm
  title: f("title", "NH-10", 0.8),
  town_lac_ha: f("town_lac_ha", "NH-11", 0.8),
  map_lac_ha: f("map_lac_ha", "NH-12", 0.8),
  map_hac_phong: f("map_hac_phong", "NH-13", 0.8),
  map_am_suong: f("map_am_suong", "NH-14", 0.8),
  map_han_van: f("map_han_van", "NH-15", 0.8),
  map_lang_hoang: f("map_lang_hoang", "NH-16", 0.8),
  map_uy_van: f("map_uy_van", "NH-17", 0.8),
  map_trieu_khu: f("map_trieu_khu", "NH-18", 0.8),
  map_u_hon_dien: f("map_u_hon_dien", "NH-19", 0.8),
  map_kiem_trach: f("map_kiem_trach", "NH-20", 0.8),
  map_thien_mon_ha: f("map_thien_mon_ha", "NH-21", 0.8),
  map_ho_lam_hai: f("map_ho_lam_hai", "NH-22", 0.8),
  map_ma_xa_hoang: f("map_ma_xa_hoang", "NH-23", 0.8),
  map_u_hung_linh: f("map_u_hung_linh", "NH-24", 0.8),
  map_liet_ho_hoang: f("map_liet_ho_hoang", "NH-25", 0.8),
  map_linh_vien_son: f("map_linh_vien_son", "NH-26", 0.8),
  sect: f("sect", "NH-27", 0.8),
  tower: f("tower", "NH-28", 0.85),
  dungeon: f("dungeon", "NH-29", 0.8),
  duel: f("duel", "NH-30", 0.85),
  boss: f("boss", "NH-31", 0.85),
  boss_late: f("boss_late", "NH-32", 0.85),
  limbo: f("limbo", "NH-33", 0.85),
  tribulation: f("tribulation", "NH-34", 0.85),
  town_hac_phong: f("town_hac_phong", "NH-35", 0.8),
  town_am_suong: f("town_am_suong", "NH-36", 0.8),
  town_han_van: f("town_han_van", "NH-37", 0.8),
  town_lang_hoang: f("town_lang_hoang", "NH-38", 0.8),
  town_uy_van: f("town_uy_van", "NH-39", 0.8),
  town_trieu_khu: f("town_trieu_khu", "NH-40", 0.8),
  town_u_hon_dien: f("town_u_hon_dien", "NH-41", 0.8),
  town_kiem_trach: f("town_kiem_trach", "NH-42", 0.8),
  town_thien_mon_ha: f("town_thien_mon_ha", "NH-43", 0.8),
  town_ho_lam_hai: f("town_ho_lam_hai", "NH-44", 0.8),
  town_ma_xa_hoang: f("town_ma_xa_hoang", "NH-45", 0.8),
  town_u_hung_linh: f("town_u_hung_linh", "NH-46", 0.8),
  town_liet_ho_hoang: f("town_liet_ho_hoang", "NH-47", 0.8),
  town_linh_vien_son: f("town_linh_vien_son", "NH-48", 0.8),
};

export const SAMPLES: Readonly<Record<SampleId, AudioFile>> = {
  breakthrough: f("breakthrough", "AT-01", 0.9),
  teleport: f("teleport", "AT-02", 0.55),
  win: f("win", "AT-03", 0.6),
  lose: f("lose", "AT-04", 0.8),
  shield: f("shield", "AT-05", 0.8),
  control: f("control", "AT-06", 0.7),
  heal: f("heal", "AT-07", 0.45),
  kill: f("kill", "AT-08", 0.9),
  equip: f("equip", "AT-09", 0.6),
  click: f("click", "AT-10", 0.35),
};
