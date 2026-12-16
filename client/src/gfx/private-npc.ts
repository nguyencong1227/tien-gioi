/**
 * Thân NPC từ GÓI TÀI NGUYÊN RIÊNG (Wuxia RTS Pixel Lite, `gfx/private-art.ts` `PRIVATE_NPC_*`; NPC-02 / 05 / 08, QUYET_DINH_M3 mục 63): khoá texture riêng, URL, bộ nạp. Phần THUẦN (khoá, URL) test được không cần
 * Phaser và KHÔNG cần tệp thật; `loadPrivateNpcTexture` chỉ dùng `scene.load` / `scene.textures`.
 *
 * **Từ mục 81 (issue #2016) KHÔNG NPC nào dùng bộ máy này** (`PRIVATE_NPC_IDS` rỗng): bản TỰ LÀM đã duyệt của cả 15 NPC thay thân Wuxia, nên ba NPC cũ luôn vẽ `npc-<id>` của atlas chính. Bộ máy giữ lại (đã test) cho gói riêng về sau.
 *
 * Luật như `private-tileset.ts`: gói chưa có / chưa tải xong / tệp lỗi / sai cỡ thì NPC giữ thân chibi `npc-<id>` ở atlas chính (CI, máy dev và bản chạy thật không có gói không đổi gì). Mỗi ảnh PHẢI đúng
 * `PRIVATE_NPC_FRAME` (36 x 42) để tên, danh hiệu và dấu nhiệm vụ không phải dời.
 */
import type { PackController } from "./packs";
import {
  PRIVATE_ART,
  PRIVATE_NPC_FRAME,
  PRIVATE_NPC_IDS,
  privateArtUrl,
  type PrivateArtEntry,
} from "./private-art";

/** Khoá texture Phaser của thân riêng (khác khoá chibi `npc-<id>` để giữ nguyên hình thay thế). */
export const privateNpcTextureKey = (npcId: string): string => `npc-private-${npcId}`;

/** NPC có thân trong gói riêng? So khớp CHÍNH XÁC (id lạ như "constructor" không lọt). `ids` chỉ để test thay danh sách (mặc định `PRIVATE_NPC_IDS`, RỖNG từ mục 81). */
export const hasPrivateNpcArt = (
  npcId: string,
  ids: readonly string[] = PRIVATE_NPC_IDS,
): boolean => ids.includes(npcId);

/** URL ảnh thân của NPC trong gói riêng, hoặc `null` (=> chibi) khi NPC không có, gói chưa `ready`, hoặc manifest không có tệp. */
export function privateNpcUrl(
  packs: Pick<PackController, "state" | "fileUrl">,
  npcId: string,
  table: Readonly<Record<string, PrivateArtEntry>> = PRIVATE_ART,
  ids: readonly string[] = PRIVATE_NPC_IDS,
): string | null {
  if (!hasPrivateNpcArt(npcId, ids)) return null;
  return privateArtUrl(packs, `npc-${npcId}`, table);
}

/** Khoá texture dùng để vẽ NPC: thân riêng nếu ĐÃ nạp xong, ngược lại chibi cũ. */
export function npcTextureKey(npcId: string, hasTexture: (key: string) => boolean): string {
  const priv = privateNpcTextureKey(npcId);
  return hasTexture(priv) ? priv : `npc-${npcId}`;
}

/** Phần của `Phaser.Scene` mà bộ nạp dùng (giao diện hẹp để test bằng bản giả). */
export interface NpcLoaderScene {
  textures: {
    exists(key: string): boolean;
    remove(key: string): unknown;
    get(key: string): { getSourceImage(): { width: number; height: number } };
  };
  load: {
    image(key: string, url: string): unknown;
    once(event: string, fn: (...args: unknown[]) => void): unknown;
    off(event: string, fn: (...args: unknown[]) => void): unknown;
    start(): unknown;
  };
}

/**
 * Nạp ảnh thân riêng của `npcId` thành texture `privateNpcTextureKey`; `done(true)` khi texture có và ĐÚNG `PRIVATE_NPC_FRAME`, ngược lại `done(false)` (đã xoá texture sai cỡ). Không bao giờ ném lỗi.
 * Đã có texture thì `done(true)` ngay, không tải lại.
 */
export function loadPrivateNpcTexture(
  scene: NpcLoaderScene,
  npcId: string,
  url: string,
  done: (ok: boolean) => void,
): void {
  const key = privateNpcTextureKey(npcId);
  if (scene.textures.exists(key)) {
    done(true);
    return;
  }
  let finished = false;
  const finish = (ok: boolean) => {
    if (finished) return;
    finished = true;
    scene.load.off("complete", onComplete);
    done(ok);
  };
  const onComplete = () => {
    if (!scene.textures.exists(key)) return finish(false);
    let img: { width: number; height: number } | null;
    try {
      img = scene.textures.get(key).getSourceImage();
    } catch {
      img = null;
    }
    if (!img || img.width !== PRIVATE_NPC_FRAME[0] || img.height !== PRIVATE_NPC_FRAME[1]) {
      scene.textures.remove(key);
      return finish(false);
    }
    finish(true);
  };
  try {
    scene.load.image(key, url);
    scene.load.once("complete", onComplete);
    scene.load.start();
  } catch {
    finish(false);
  }
}
