/**
 * Chân dung NPC ở khung hội thoại (ảnh AI lô 3, gói tải theo nhu cầu `art:npc`; docs/art/PHONG_CACH_MINH_HOA.md mục 4b / 5c; M7.12 / #513).
 * Ảnh dự phòng là CHỮ: thiếu chân dung / gói chưa tải xong / lỗi thì hộp thoại giữ nguyên như cũ (tên + huy hiệu), không chỗ trống, không ảnh
 * vỡ (`art-image.ts` `showArtImage`). Mặt người vẽ tự nhiên (luật cũ "mặt khuất bóng" bỏ ở QUYET_DINH_M3 mục 109).
 *
 * `NPC_PORTRAITS` là DANH SÁCH CHÂN DUNG ĐÃ VÀO GAME: id NPC (`NPCS` của `shared/`) -> tên tệp trong `client/public/packs/art-npc/`.
 * Thêm một chân dung = một dòng ở đây CÙNG PR với ảnh, tệp nguồn `docs/art/nguon/<tên>.json`, mục ở `CREDITS.md`
 * và `npm run build:packs` (`npc-portrait.test.ts` bắt dòng trỏ tới tệp không có / NPC không có / tên lệch khỏi `NPC_PORTRAIT_BATCH`).
 */
import { showArtImage } from "./art-image";
import { artPackId, atlasPackId, type PackController } from "./gfx/packs";
import { applyMapCard, type CardImg } from "./map-card";

/** Thư mục của gói `art:npc` trong `/packs/` (khớp `NPC_PORTRAIT_BATCH.dir` ở `client/scripts/art/prompt-rules.mjs`, test kiểm). */
export const NPC_PORTRAIT_DIR = "art-npc";

/** id NPC -> tên tệp chân dung (không kèm thư mục): 27 người vẽ bằng FLUX.3 Klein (QUYET_DINH_M3 mục 109, 113). */
export const NPC_PORTRAITS: Readonly<Record<string, string>> = {
  truong_tran: "npc_truong_tran.webp", // CD-01 Lâm Thanh Tùng
  duoc_su: "npc_duoc_su.webp", // CD-02 Hà lão
  tho_ren: "npc_tho_ren.webp", // CD-03 Thiết Ngưu
  lai_buon: "npc_lai_buon.webp", // CD-04 Mạc Thông
  tran_uy: "npc_tran_uy.webp", // CD-05 Lôi Báo
  tram_truong: "npc_tram_truong.webp", // CD-06 Tống Vân Hạc
  lai_buon_suong: "npc_lai_buon_suong.webp", // CD-07 Phó Quang
  tho_ren_suong: "npc_tho_ren_suong.webp", // CD-08 Hồ Thiết
  tram_truong_han: "npc_tram_truong_han.webp", // CD-09 Thôi Tuyết Phong
  lai_buon_han: "npc_lai_buon_han.webp", // CD-10 Kỳ Thiên Lộc
  tho_ren_han: "npc_tho_ren_han.webp", // CD-11 Lô Băng Thiết
  thu_mon: "npc_thu_mon.webp", // CD-12 Huyền Cơ
  lao_dan: "npc_lao_dan.webp", // CD-13 Mộc Diên
  lao_phu: "npc_lao_phu.webp", // CD-14 Tô Linh Ấn
  tho_ren_tuyet_dao: "npc_tho_ren_tuyet_dao.webp", // CD-15 Đồng Lão Thiết
  quan_uy_tuyet_dao: "npc_quan_uy_tuyet_dao.webp", // CD-16 Ngô Cự
  lai_buon_tuyet_dao: "npc_lai_buon_tuyet_dao.webp", // CD-17 Chu Bách Lượng
  do_thap_tam_nuong: "npc_do_thap_tam_nuong.webp", // CD-18 Đỗ Thập Tam Nương
  doan_moc_thu: "npc_doan_moc_thu.webp", // CD-19 Đoan Mộc Thu
  lac_thanh_son: "npc_lac_thanh_son.webp", // CD-20 Lạc Thanh Sơn
  do_uy_uy_van: "npc_do_uy_uy_van.webp", // CD-21 Lỗ Trọng
  dam_ba: "npc_dam_ba.webp", // CD-22 Đàm bà
  co_tan: "npc_co_tan.webp", // CD-23 Cố Tẫn
  dao_co_do_tin: "npc_dao_co_do_tin.webp", // CD-24 Thanh Tố
  phong_chu: "npc_phong_chu.webp", // CD-25 Tạ Hoài Chu
  tho_ren_uy_van: "npc_tho_ren_uy_van.webp", // CD-26 Mặc Lão Thiết
  tho_ren_ben_vong_xuyen: "npc_tho_ren_ben_vong_xuyen.webp", // CD-27 Hải Lão Thiết
};

/**
 * Chân dung NPC của **Xianxia Pixel Pack (willYEE, CC0)**, người dùng duyệt phương án A cho NPC-01 / 02 / 03 / 05 / 06 / 07 / 08 ngày 1/12/2026 ("A cho chân dung"): id NPC -> tên tệp trong gói
 * `atlas:chan_dung_xianxia` (`client/public/packs/atlas-chan_dung_xianxia/`, dựng bằng `client/scripts/art/dung-chan-dung-xianxia.py`, CREDITS 2c). Loại gói `atlas` chứ không phải `art`: gói `art-*` là ảnh AI
 * của nhóm (`check-credits` đòi JSON nguồn). Hai người lái buôn (Mạc Thông, Phó Quang) dùng chung ảnh "peddler" theo bảng duyệt. ƯU TIÊN THẤP hơn `NPC_PORTRAITS` (ảnh AI): có ảnh AI cho NPC đó thì dùng ảnh AI. Từ mục 109 cả bảy người ĐÃ có ảnh AI nên bảng này chỉ còn là dự phòng.
 */
export const XIANXIA_PORTRAIT_DIR = "atlas-chan_dung_xianxia";
export const XIANXIA_PORTRAIT_PACK = "chan_dung_xianxia";
export const NPC_PORTRAITS_XIANXIA: Readonly<Record<string, string>> = {
  truong_tran: "elder.png", // NPC-01 Lâm Thanh Tùng
  duoc_su: "herbalist.png", // NPC-02 Hà lão
  tho_ren: "blacksmith.png", // NPC-03 Thiết Ngưu
  lai_buon: "peddler.png", // NPC-05 Mạc Thông
  tran_uy: "constable.png", // NPC-06 Lôi Báo
  tram_truong: "general.png", // NPC-07 Tống Vân Hạc
  lai_buon_suong: "peddler.png", // NPC-08 Phó Quang
};

/** Ghi đè khi thử trong trình duyệt thật (`?debug` / DEV, `check-npc-portrait.mjs`); bản chạy thật không bao giờ có mục. */
const overrides = new Map<string, string>();

/** Đặt (hoặc xoá nếu `file` là `null`) tên tệp chân dung của một NPC, chỉ để thử. */
export function setNpcPortraitOverride(npcId: string, file: string | null): void {
  if (file === null) overrides.delete(npcId);
  else overrides.set(npcId, file);
}

export interface NpcPortraitTarget {
  packId: string;
  /** Đường dẫn tương đối trong `/packs/`, vd `art-npc/npc_duoc_su.webp`. */
  file: string;
}

/**
 * Gói + tệp chân dung của một NPC, hoặc `null` nếu chưa có. `npcId` đến từ tin hội thoại của máy chủ nên tra bằng `hasOwnProperty`
 * (`NPC_PORTRAITS["constructor"]` không phải `undefined`) và chỉ nhận tên tệp là chuỗi không rỗng, không có dấu `/`.
 */
export function npcPortraitTarget(
  npcId: unknown,
  portraits: Readonly<Record<string, string>> = NPC_PORTRAITS,
  xianxia: Readonly<Record<string, string>> = NPC_PORTRAITS_XIANXIA,
): NpcPortraitTarget | null {
  if (typeof npcId !== "string") return null;
  const valid = (f: unknown): f is string =>
    typeof f === "string" && f.length > 0 && !f.includes("/");
  const has = (m: Readonly<Record<string, string>>) =>
    Object.prototype.hasOwnProperty.call(m, npcId);
  const over = overrides.get(npcId);
  if (over !== undefined) {
    return valid(over) ? { packId: artPackId("npc"), file: `${NPC_PORTRAIT_DIR}/${over}` } : null;
  }
  // ảnh AI của nhóm (lô 3) trước, rồi tới chân dung Xianxia CC0
  if (has(portraits)) {
    const f = portraits[npcId];
    return valid(f) ? { packId: artPackId("npc"), file: `${NPC_PORTRAIT_DIR}/${f}` } : null;
  }
  if (has(xianxia)) {
    const f = xianxia[npcId];
    return valid(f)
      ? { packId: atlasPackId(XIANXIA_PORTRAIT_PACK), file: `${XIANXIA_PORTRAIT_DIR}/${f}` }
      : null;
  }
  return null;
}

/**
 * Ô chân dung của khung hội thoại. `show(npcId)` được gọi MỖI LẦN hộp thoại vẽ lại (đổi lời, đổi lựa chọn) nên cùng một NPC thì GIỮ NGUYÊN ảnh
 * (không ẩn rồi hiện lại: chớp); đổi NPC thì dọn yêu cầu cũ và ẩn ngay nếu NPC mới không có chân dung. `clear()` lúc đóng hộp thoại.
 */
export class NpcPortraitSlot {
  private shown: string | null = null;
  private cancel: (() => void) | null = null;

  constructor(
    private readonly img: CardImg,
    private readonly ctl?: PackController,
  ) {}

  show(npcId: string): void {
    if (this.shown === npcId) return;
    this.clear();
    this.shown = npcId;
    const target = npcPortraitTarget(npcId);
    if (target) this.cancel = showArtImage(this.img, { ...target, ctl: this.ctl });
  }

  clear(): void {
    this.cancel?.();
    this.cancel = null;
    this.shown = null;
    applyMapCard(this.img, null);
  }
}
