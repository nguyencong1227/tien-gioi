import { describe, expect, it } from "vitest";
import { RecoveryHint } from "./recovery-hint";

describe("dòng báo chưa hồi (mục 130)", () => {
  const make = () => {
    const el = { textContent: "x" as string | null, hidden: false };
    return { el, h: new RecoveryHint(el) };
  };

  it("đếm lùi theo giây rồi tự ẩn", () => {
    const { el, h } = make();
    expect(el.hidden).toBe(true);
    h.set({ waitMs: 8000 }, 1000);
    expect([el.hidden, el.textContent]).toEqual([false, "Còn giao chiến, 8 giây nữa mới hồi"]);
    h.render(3500);
    expect(el.textContent).toBe("Còn giao chiến, 6 giây nữa mới hồi");
    h.render(9000);
    expect(el.hidden).toBe(true);
  });

  it("tin 0 / hỏng thì ẩn; clear() ẩn ngay", () => {
    const { el, h } = make();
    for (const bad of [{ waitMs: 0 }, { waitMs: -5 }, { waitMs: 1e12 }, { waitMs: "3" }, null]) {
      h.set({ waitMs: 5000 }, 0);
      h.set(bad, 0);
      expect(el.hidden, JSON.stringify(bad)).toBe(true);
    }
    h.set({ waitMs: 5000 }, 0);
    h.clear();
    expect(el.hidden).toBe(true);
  });

  it("thiếu phần tử thì không ném", () => {
    expect(() => new RecoveryHint(null).set({ waitMs: 1000 }, 0)).not.toThrow();
  });
});
