/**
 * Chân dung NPC ở khung hội thoại (ảnh AI lô 3, gói tải theo nhu cầu `art:npc`; docs/art/PHONG_CACH_MINH_HOA.md mục 4b / 5c; M7.12 / #513).
 * Ảnh dự phòng là CHỮ: thiếu chân dung / gói chưa tải xong / lỗi thì hộp thoại giữ nguyên như cũ (tên + huy hiệu), không chỗ trống, không ảnh
 * vỡ (`art-image.ts` `showArtImage`). Chân dung vẽ NGƯỜI nên mặt khuất bóng theo luật prompt lô 3 (`NPC_FACE_CLAUSE`).
 *
 * `NPC_PORTRAITS` là DANH SÁCH CHÂN DUNG ĐÃ VÀO GAME: id NPC (`NPCS` của `shared/`) -> tên tệp trong `client/public/packs/art-npc/`. RỖNG
 * cho tới khi lô 3 có ảnh. Thêm một chân dung = một dòng ở đây CÙNG PR với ảnh, tệp nguồn `docs/art/nguon/<tên>.json`, mục ở `CREDITS.md`
 * và `npm run build:packs` (`npc-portrait.test.ts` bắt dòng trỏ tới tệp không có / NPC không có / tên lệch khỏi `NPC_PORTRAIT_BATCH`).
 */
import { showArtImage } from "./art-image";
import { artPackId, atlasPackId, type PackController } from "./gfx/packs";
import { applyMapCard, type CardImg } from "./map-card";

/** Thư mục của gói `art:npc` trong `/packs/` (khớp `NPC_PORTRAIT_BATCH.dir` ở `client/scripts/art/prompt-rules.mjs`, test kiểm). */
export const NPC_PORTRAIT_DIR = "art-npc";

/** id NPC -> tên tệp chân dung (không kèm thư mục). Rỗng cho tới khi lô 3 vào game. */
export const NPC_PORTRAITS: Readonly<Record<string, string>> = {};

/**
 * Chân dung NPC của **Xianxia Pixel Pack (willYEE, CC0)**, người dùng duyệt phương án A cho NPC-01 / 02 / 03 / 05 / 06 / 07 / 08 ngày 1/12/2026 ("A cho chân dung"): id NPC -> tên tệp trong gói
 * `atlas:chan_dung_xianxia` (`client/public/packs/atlas-chan_dung_xianxia/`, dựng bằng `client/scripts/art/dung-chan-dung-xianxia.py`, CREDITS 2c). Loại gói `atlas` chứ không phải `art`: gói `art-*` là ảnh AI
 * của nhóm (`check-credits` đòi JSON nguồn). Hai người lái buôn (Mạc Thông, Phó Quang) dùng chung ảnh "peddler" theo bảng duyệt. ƯU TIÊN THẤP hơn `NPC_PORTRAITS` (ảnh AI): có ảnh AI cho NPC đó thì dùng ảnh AI.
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
