// Hai phép tính khớp dùng chung cho các bộ động tác (`dong-tac.mjs`, `ngu-kiem.mjs`): tách riêng để hai tệp đó không nạp vòng vào nhau.
import { TOC_LECH } from "./toc.mjs";

const DO = 180 / Math.PI;
/** Nấc tóc gần nhất với độ lệch đuôi `px`. */
export function nacToc(px) {
  const k = Math.round(px);
  if (k === 0) return 0;
  const lech = TOC_LECH.slice(2);
  const gan = lech.reduce((a, b) => (Math.abs(b - k) < Math.abs(a - k) ? b : a));
  return TOC_LECH.indexOf(gan);
}

/**
 * Động học ngược hai khúc: cổ chân cách hông `z` về trước và `y` xuống dưới (đơn vị = chiều dài đùi, ống chân dài bằng đùi), gối luôn gập ra trước.
 * Trả góc `{a, k}` cho `leg` của tư thế.
 */
export function chanToi(z, y) {
  const d = Math.min(1.998, Math.hypot(z, y));
  const g = Math.acos(d / 2);
  return { a: (Math.atan2(z, y) + g) * DO, k: 2 * g * DO };
}
