// Phản hồi ngay khi chạm nút trên màn chơi (mục 151.3, #3884): nút sáng và lún từ lúc đặt ngón, máy rung nhẹ nếu được; nút chưa dùng được thì lắc.
import { isReducedMotion } from "./a11y";

/** Nút của màn chơi; nút trong các bảng có kiểu riêng. */
const PLAY_BUTTONS = ".sk, .qslot, .hud-btn, #btn-pickup, #btn-talk, #btn-portal";
const PRESS_CLASS = "dang-an";
/** Chạm thật nhanh vẫn thấy nút đổi ít nhất chừng này (ms). */
export const PRESS_MIN_MS = 90;
const TAP_BUZZ = 10;
const BLOCKED_BUZZ = [14, 40, 14];

/** Rung nếu máy có; tắt cùng với "giảm chuyển động". */
function buzz(pattern: number | number[]): void {
  if (isReducedMotion() || typeof navigator.vibrate !== "function") return;
  navigator.vibrate(pattern);
}

/** Nút bấm mà chưa dùng được (đang hồi, thiếu linh lực, ô trống...): lắc ngang và rung hai nhịp. */
export function refuseButton(el: HTMLElement | null, touch: boolean): void {
  if (!el || isReducedMotion()) return;
  if (touch) buzz(BLOCKED_BUZZ);
  if (typeof el.animate !== "function") return;
  el.animate(
    [0, -3, 3, 0].map((x) => ({ transform: `translateX(${x}px)` })),
    { duration: 160, iterations: 1 },
  );
}

/** Gắn một lần cho cả trang. Nghe ở pha bắt: bộ nghe của nút có thể chặn sự kiện. */
export function setupPressFeedback(doc: Document): void {
  const held = new Map<number, { el: Element; at: number }>();
  doc.addEventListener(
    "pointerdown",
    (e) => {
      const el = (e.target as Element | null)?.closest?.(PLAY_BUTTONS);
      if (!el) return;
      held.set(e.pointerId, { el, at: performance.now() });
      el.classList.add(PRESS_CLASS);
      if (e.pointerType === "touch") buzz(TAP_BUZZ);
    },
    true,
  );
  const release = (e: PointerEvent) => {
    const h = held.get(e.pointerId);
    if (!h) return;
    held.delete(e.pointerId);
    window.setTimeout(
      () => {
        // ngón khác còn giữ đúng nút này thì để sáng
        for (const other of held.values()) if (other.el === h.el) return;
        h.el.classList.remove(PRESS_CLASS);
      },
      Math.max(0, PRESS_MIN_MS - (performance.now() - h.at)),
    );
  };
  doc.addEventListener("pointerup", release, true);
  doc.addEventListener("pointercancel", release, true);
}
