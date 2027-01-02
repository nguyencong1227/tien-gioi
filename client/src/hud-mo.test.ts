import { describe, expect, it } from "vitest";
import { coversAny, dimPanelsOver } from "./hud-mo";

const box = (left: number, top: number, w: number, h: number) => ({
  left,
  top,
  right: left + w,
  bottom: top + h,
  width: w,
  height: h,
});

function fakeDoc(rects: Record<string, ReturnType<typeof box>>) {
  let reads = 0;
  const els = new Map(
    Object.entries(rects).map(([id, r]) => {
      const cls = new Set<string>();
      return [
        id,
        {
          cls,
          getBoundingClientRect: () => (reads++, r),
          classList: {
            contains: (c: string) => cls.has(c),
            toggle: (c: string, on: boolean) => (on ? cls.add(c) : cls.delete(c)),
          },
        },
      ];
    }),
  );
  return {
    doc: { getElementById: (id: string) => els.get(id) ?? null } as unknown as Document,
    dim: (id: string) => els.get(id)!.cls.has("mo-vi-che"),
    reads: () => reads,
  };
}

describe("bảng HUD mờ khi che mục tiêu (mục 149.4)", () => {
  it("chỉ bảng nằm trên vật mới mờ, vật đi chỗ khác thì rõ lại", () => {
    const f = fakeDoc({ hud: box(10, 10, 150, 90), chat: box(10, 500, 200, 60) });
    dimPanelsOver(f.doc, [box(100, 60, 40, 40)]);
    expect([f.dim("hud"), f.dim("chat")]).toEqual([true, false]);
    dimPanelsOver(f.doc, [box(300, 300, 40, 40)]);
    expect(f.dim("hud")).toBe(false);
  });

  it("hết mục tiêu thì rõ lại mà không đo DOM", () => {
    const f = fakeDoc({ hud: box(10, 10, 150, 90) });
    dimPanelsOver(f.doc, [box(100, 60, 40, 40)]);
    const before = f.reads();
    dimPanelsOver(f.doc, []);
    expect(f.dim("hud")).toBe(false);
    expect(f.reads()).toBe(before);
  });

  it("bảng đang ẩn (hộp rỗng) không mờ", () => {
    const f = fakeDoc({ hud: box(0, 0, 0, 0) });
    dimPanelsOver(f.doc, [box(-20, -20, 60, 60)]);
    expect(f.dim("hud")).toBe(false);
  });

  it("đứng ngay mép: trạng thái giữ nguyên, không nhấp nháy", () => {
    const panel = box(10, 10, 100, 100);
    const edge = [box(112, 50, 30, 30)];
    expect(coversAny(panel, edge, false)).toBe(false);
    expect(coversAny(panel, edge, true)).toBe(true);
    expect(coversAny(panel, [box(125, 50, 30, 30)], true)).toBe(false);
  });
});
