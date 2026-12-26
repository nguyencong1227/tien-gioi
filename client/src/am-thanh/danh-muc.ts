/**
 * Danh mục âm thanh DẠNG TỆP (QUYET_DINH_M3 mục 111): mỗi bản / tiếng có MÃ (NH-xx nhạc, MT-xx môi trường, AT-xx tiếng) để người dùng nghe ở `?nghe=1` rồi báo sửa.
 * `tep.json` do `client/scripts/am-thanh/nen.mjs` sinh (đường dẫn dưới `/packs/`, băm, dung lượng, độ dài). Bảng cho người đọc: `docs/audio/DANH_MUC.md` (test canh khớp mã).
 */
import tep from "./tep.json";

export type FileId = keyof typeof tep;
export type MusicId = "town" | "wild" | "sect" | "combat" | "abyss";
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
  sect: f("sect", "NH-03", "Tông môn", 0.8),
  combat: f("combat", "NH-04", "Giao chiến", 0.85),
  abyss: f("abyss", "NH-05", "Vực sâu", 0.85),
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
