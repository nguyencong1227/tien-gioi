/** Dải khung ngang (một tệp PNG) thành texture có hoạt ảnh; dùng chung cho cổng (`portal/`) và dấu nhiệm vụ / quầng đồ rơi (`mark/`). */
import type Phaser from "phaser";
import type { Tier } from "./quality";

/** Bậc Thấp và Vừa (bộ nhớ hình sát trần) giữ nửa số khung của cổng, dấu nhiệm vụ và quầng đồ rơi. */
export const nuaKhung = (tier: Tier): boolean => tier === "low" || tier === "mid";

export interface StripSpec {
  /** Khoá texture, cũng là khoá hoạt ảnh. */
  key: string;
  url: string;
  w: number;
  h: number;
  /** Chỉ giữ `rows` hàng kể từ hàng `top` của mỗi khung (bỏ hàng trống, tiết kiệm bộ nhớ hình). Bỏ trống = giữ cả khung. */
  top?: number;
  rows?: number;
  /** Số khung trong TỆP. */
  count: number;
  /** Giữ một khung trong mỗi `step` khung (tiết kiệm bộ nhớ hình); mỗi khung giữ lâu gấp `step` lần nên tốc độ không đổi. */
  step?: number;
  /** Hoặc chỉ giữ đúng các khung này. */
  pick?: readonly number[];
  /** Thời gian một khung của tệp (ms); bỏ trống thì không dựng hoạt ảnh (chỗ gọi tự chọn khung). */
  ms?: number;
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
  const step = s.step ?? 1;
  const pick = s.pick ?? Array.from({ length: Math.floor(s.count / step) }, (_, i) => i * step);
  const n = pick.length;
  const { top = 0, rows = s.h } = s;
  const tex = scene.textures.createCanvas(s.key, s.w * n, rows);
  if (!tex) return false;
  for (let i = 0; i < n; i++) {
    tex.context.drawImage(img, pick[i]! * s.w, top, s.w, rows, i * s.w, 0, s.w, rows);
    tex.add(i, 0, i * s.w, 0, s.w, rows);
  }
  tex.refresh();
  if (s.ms === undefined) return true;
  scene.anims.create({
    key: s.key,
    frames: Array.from({ length: n }, (_, frame) => ({ key: s.key, frame })),
    frameRate: 1000 / (s.ms * step),
    repeat: -1,
  });
  return true;
}
