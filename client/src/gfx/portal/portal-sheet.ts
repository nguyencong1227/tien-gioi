/** Nạp tờ cổng của MỘT bản đồ thành texture (#2941). Phần thuần ở `portal-art.ts`. */
import type Phaser from "phaser";
import { loadStrip } from "../strip-sheet";
import { PORTAL_ART, PORTAL_FRAME, portalFrames } from "./portal-art";

const PREFIX = "cong:";

/** Gỡ mọi tờ cổng (và hoạt ảnh của nó) trừ `keep`. Gọi SAU khi sprite dùng chúng đã huỷ. */
export function dropPortalSheets(scene: Phaser.Scene, keep = ""): void {
  for (const key of scene.textures.getTextureKeys()) {
    if (!key.startsWith(PREFIX) || key === keep) continue;
    scene.anims.remove(key);
    scene.textures.remove(key);
  }
}

/**
 * Trả khoá texture (cũng là khoá hoạt ảnh) hoặc `null` khi bản đồ không có hình, nạp lỗi, hay `alive()` sai (đã đổi bản đồ).
 * `low` (bậc Thấp, Vừa): chỉ giữ nửa số khung trong bộ nhớ hình.
 */
export async function loadPortalSheet(
  scene: Phaser.Scene,
  mapId: string,
  low: boolean,
  alive: () => boolean,
): Promise<string | null> {
  const id = Object.hasOwn(PORTAL_ART, mapId) ? PORTAL_ART[mapId] : undefined;
  if (!id) return null;
  const key = `${PREFIX}${id}${low ? ":thap" : ""}`;
  const { w, h, count, ms } = PORTAL_FRAME;
  const url = `/assets/cong/${id}.png`;
  const { step } = portalFrames(low);
  const ok = await loadStrip(scene, { key, url, w, h, count, step, ms }, alive, () =>
    dropPortalSheets(scene),
  );
  return ok ? key : null;
}
