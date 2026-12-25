/** Nạp tờ cổng của MỘT bản đồ thành texture (#2941). Phần thuần ở `portal-art.ts`. */
import type Phaser from "phaser";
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
 * `low`: chỉ giữ nửa số khung trong bộ nhớ hình.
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
  if (!scene.textures.exists(key)) {
    const img = new Image();
    img.src = `/assets/cong/${id}.png`;
    await img.decode();
    if (!alive()) return null;
    const { w, h, count } = PORTAL_FRAME;
    if (img.width !== w * count || img.height !== h) return null;
    dropPortalSheets(scene);
    const f = portalFrames(low);
    const tex = scene.textures.createCanvas(key, w * f.count, h);
    if (!tex) return null;
    for (let i = 0; i < f.count; i++) {
      tex.context.drawImage(img, i * f.step * w, 0, w, h, i * w, 0, w, h);
      tex.add(i, 0, i * w, 0, w, h);
    }
    tex.refresh();
    scene.anims.create({
      key,
      frames: Array.from({ length: f.count }, (_, frame) => ({ key, frame })),
      frameRate: 1000 / f.ms,
      repeat: -1,
    });
  }
  return key;
}
