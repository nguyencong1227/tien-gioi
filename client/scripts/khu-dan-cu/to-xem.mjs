// Dựng tờ xem đồ cảnh (thẻ KC-58, KC-59): mỗi hàng một khu, có bóng chân và người đứng cạnh để so cỡ.
import { composeFrame, LOOKS } from "../avatar/compose.mjs";
import { SIZES } from "../avatar/rig.mjs";
import { Surface } from "../avatar/surface.mjs";
import { tron } from "../canh-quan/net.mjs";

const { round, hypot } = Math;
/**
 * `hang` = [[cao, tên nền, [[hình, x giữa chân, y chân tính từ đáy hàng]...], [[x, y] của người...]]...]; `nen[tên](x, y, cao)` trả màu một điểm.
 * Trả PNG phóng 2 lần.
 */
export function veToXem(hang, nen, W = 560) {
  const o = new Surface(W, hang.reduce((n, [h]) => n + h, 0)); // prettier-ignore
  const nguoi = [];
  let y0 = 0;
  for (const [h, loai, do_, ng] of hang) {
    for (let y = 0; y < h; y++) for (let x = 0; x < W; x++) o.set(x, y0 + y, nen[loai](x, y, h));
    for (const [t, x, y] of [...do_].sort((a, b) => b[2] - a[2])) {
      for (let b = -3; b <= 3; b++)
        for (let a = -t.w / 2; a <= t.w / 2; a++) {
          const [p, q] = [round(x + a + 2), y0 + h - y - 2 + b];
          if (o.inside(p, q) && hypot(a / (t.w / 2), b / 3.4) < 1) o.set(p, q, tron(o.rgb(p, q), 0x1c241c, 0.35)); // prettier-ignore
        }
      o.blit(t.s, round(x - t.w / 2), y0 + h - y - t.h);
    }
    for (const [x, y] of ng) nguoi.push([x, y0 + h - y]);
    y0 += h;
    for (let x = 0; x < W; x++) o.set(x, y0 - 1, 0x1a1a24);
  }
  const to = o.scale(2);
  const hinh = ["nam", "nu"].map((k) => composeFrame(SIZES.S, LOOKS[k] ?? LOOKS.nam, "down", "idle", 0)); // prettier-ignore
  for (const [i, [x, y]] of nguoi.entries()) to.blit(hinh[i % 2], x * 2 - 20, y * 2 - 46);
  return to.toPNGBang();
}
