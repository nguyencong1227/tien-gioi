import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

let reduced = false;
vi.mock("./a11y", () => ({ isReducedMotion: () => reduced }));
import { PRESS_MIN_MS, refuseButton, setupPressFeedback } from "./cham-nut";

const vibrate = vi.fn();
const makeButton = () => {
  const cls = new Set<string>();
  const el = {
    classList: { add: (c: string) => cls.add(c), remove: (c: string) => cls.delete(c) },
    closest: () => el as unknown,
    animate: vi.fn(),
  };
  return { el, lit: () => cls.has("dang-an") };
};

describe("phản hồi khi chạm nút", () => {
  let doc: EventTarget;
  const fire = (type: string, target: unknown, pointerId = 1, pointerType = "touch") => {
    const e = Object.assign(new Event(type), { pointerId, pointerType });
    Object.defineProperty(e, "target", { value: target });
    doc.dispatchEvent(e);
  };
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal("window", globalThis);
    vi.stubGlobal("navigator", { vibrate });
    vibrate.mockClear();
    reduced = false;
    doc = new EventTarget();
    setupPressFeedback(doc as unknown as Document);
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("sáng ngay khi đặt ngón, chạm rất nhanh vẫn sáng đủ lâu rồi tắt", () => {
    const b = makeButton();
    fire("pointerdown", b.el);
    expect(b.lit()).toBe(true);
    expect(vibrate).toHaveBeenCalledTimes(1);
    fire("pointerup", b.el);
    vi.advanceTimersByTime(PRESS_MIN_MS - 10);
    expect(b.lit()).toBe(true);
    vi.advanceTimersByTime(20);
    expect(b.lit()).toBe(false);
  });
  it("cú chạm bị huỷ cũng tắt; hai ngón cùng nút thì chờ ngón cuối", () => {
    const b = makeButton();
    fire("pointerdown", b.el, 1);
    fire("pointerdown", b.el, 2);
    fire("pointerup", b.el, 1);
    vi.advanceTimersByTime(500);
    expect(b.lit()).toBe(true);
    fire("pointercancel", b.el, 2);
    vi.advanceTimersByTime(500);
    expect(b.lit()).toBe(false);
  });
  it("chuột thì sáng mà không rung; giảm chuyển động thì không rung", () => {
    fire("pointerdown", makeButton().el, 1, "mouse");
    expect(vibrate).not.toHaveBeenCalled();
    reduced = true;
    const b = makeButton();
    fire("pointerdown", b.el, 2);
    expect(b.lit()).toBe(true);
    expect(vibrate).not.toHaveBeenCalled();
  });
  it("nút chưa dùng được: lắc và rung ở cảm ứng, chỉ lắc ở phím / chuột, giảm chuyển động thì thôi", () => {
    const b = makeButton();
    const el = b.el as unknown as HTMLElement;
    refuseButton(el, true);
    refuseButton(el, false);
    expect(b.el.animate).toHaveBeenCalledTimes(2);
    expect(vibrate).toHaveBeenCalledTimes(1);
    reduced = true;
    refuseButton(el, true);
    refuseButton(null, true);
    expect(b.el.animate).toHaveBeenCalledTimes(2);
  });
  it("máy không có rung: không lỗi", () => {
    vi.stubGlobal("navigator", {});
    expect(() => fire("pointerdown", makeButton().el)).not.toThrow();
  });
});
