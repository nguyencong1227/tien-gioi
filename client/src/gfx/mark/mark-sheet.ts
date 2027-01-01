/** Nạp tờ dấu nhiệm vụ và quầng đồ rơi (#2941). Phần thuần ở `mark-art.ts`. */
import type Phaser from "phaser";
import { loadStrip } from "../strip-sheet";
import { MARK_FRAMES, marksToLoad, type MarkArt } from "./mark-art";

const PREFIX = "dau:";
const keyOf = (a: MarkArt, nua: boolean) => `${PREFIX}${a.id}${nua ? ":thap" : ""}`;

/** Khoá texture (cũng là khoá hoạt ảnh) đang có của `a`; `null` khi chưa nạp xong. Đổi bậc giữa chừng thì tờ của bậc trước vẫn dùng được. */
export function markKey(scene: Phaser.Scene, a: MarkArt): string | null {
  for (const nua of [false, true]) {
    const key = keyOf(a, nua);
    if (scene.textures.exists(key)) return key;
  }
  return null;
}

/** Nạp các tờ còn thiếu cho bậc hiện tại; tờ nào lỗi thì bỏ qua, các tờ khác vẫn dùng được. Gọi lại nhiều lần không sao. */
export async function loadMarkSheets(
  scene: Phaser.Scene,
  low: boolean,
  alive: () => boolean,
  nua = low,
): Promise<void> {
  const { arts, step } = marksToLoad(low, nua);
  await Promise.all(
    arts
      .filter((a) => !markKey(scene, a))
      .map((a) =>
        loadStrip(
          scene,
          {
            key: keyOf(a, nua),
            url: `/assets/dau/${a.id}.png`,
            w: a.w,
            h: a.h,
            top: a.top,
            rows: a.rows,
            count: MARK_FRAMES,
            step,
            ms: a.ms,
          },
          alive,
        ).catch(() => false),
      ),
  );
}

/** Đặt tờ `a` vào sprite `spr` (neo, khung đầu) và phát, trừ khi `still`. */
export function wearMark(
  spr: Phaser.GameObjects.Sprite,
  a: MarkArt,
  key: string,
  still: boolean,
): void {
  spr.setTexture(key, 0).setOrigin(a.ax / a.w, (a.ay - a.top) / a.rows);
  if (still) spr.stop();
  else spr.play(key);
}
