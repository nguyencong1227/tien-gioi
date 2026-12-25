/** Dải khung ngang (một tệp PNG) thành texture có hoạt ảnh; dùng chung cho cổng (`portal/`) và dấu nhiệm vụ / quầng đồ rơi (`mark/`). */
import type Phaser from "phaser";

export interface StripSpec {
  /** Khoá texture, cũng là khoá hoạt ảnh. */
  key: string;
  url: string;
  w: number;
  h: number;
  /** Số khung trong TỆP. */
  count: number;
  /** Giữ một khung trong mỗi `step` khung (tiết kiệm bộ nhớ hình); mỗi khung giữ lâu gấp `step` lần nên tốc độ không đổi. */
  step: number;
  /** Thời gian một khung của tệp (ms). */
  ms: number;
}

/**
 * Nạp dải `s` nếu chưa có. `false` khi tệp sai cỡ hoặc `alive()` sai lúc hình về tới; lỗi mạng thì ném.
 * `before`: chạy ngay trước khi dựng texture (gỡ tờ cũ).
 */
export async function loadStrip(
  scene: Phaser.Scene,
  s: StripSpec,
  alive: () => boolean,
  before?: () => void,
): Promise<boolean> {
  if (scene.textures.exists(s.key)) return true;
  const img = new Image();
  img.src = s.url;
  await img.decode();
  if (!alive() || img.width !== s.w * s.count || img.height !== s.h) return false;
  if (scene.textures.exists(s.key)) return true; // lượt gọi khác vừa dựng xong trong lúc chờ
  before?.();
  const n = Math.floor(s.count / s.step);
  const tex = scene.textures.createCanvas(s.key, s.w * n, s.h);
  if (!tex) return false;
  for (let i = 0; i < n; i++) {
    tex.context.drawImage(img, i * s.step * s.w, 0, s.w, s.h, i * s.w, 0, s.w, s.h);
    tex.add(i, 0, i * s.w, 0, s.w, s.h);
  }
  tex.refresh();
  scene.anims.create({
    key: s.key,
    frames: Array.from({ length: n }, (_, frame) => ({ key: s.key, frame })),
    frameRate: 1000 / (s.ms * s.step),
    repeat: -1,
  });
  return true;
}
