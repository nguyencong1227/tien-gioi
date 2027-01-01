// Phần chung của đồ cảnh các giới nổi (`dao-ngoc.mjs`, `tinh-ha.mjs`): bóng trên đất và đưa hình của bản phác vào khung bội 16.
import { Tranh } from "../net.mjs";

const { floor } = Math;
/** Bóng tiếp đất màu `mau`: đốm đặc so le ở mép, chỉ vào chỗ trống. Vật lơ lửng cũng có bóng, tách hẳn khỏi thân. */
export const taoBong = (mau) =>
  function bong(v, cx, cy, rx, ry) {
    for (let y = floor(cy - ry); y <= cy + ry; y++)
      for (let x = floor(cx - rx); x <= cx + rx; x++) {
        const d = ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2;
        if (d >= 1 || !v.s.inside(x, y) || v.s.alpha(x, y)) continue;
        if (d < 0.5 || (x + y) % 2 === 0) v.px(x, y, mau);
      }
  };
/** Dán hình `s` vào khung `w` x `h`, chân đặt ở hàng `chan`, kèm bóng `bong`; `lech` = dời ngang cho chân vào giữa khung. */
export function khung(s, w, h, chan, bong, rx, ry = 2.2, lech = 0) {
  const v = new Tranh(w, h);
  let day = 0;
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (s.alpha(x, y)) day = y;
  v.s.blit(s, ((w - s.w) >> 1) + lech, chan - day);
  bong(v, w / 2, chan - 0.5, rx, ry);
  return v;
}
