import { describe, expect, it } from "vitest";
import { MAPS } from "./map";
import { theCucViolations } from "./the-cuc";
import { THE_CUC_EVENTS } from "./the-cuc-data";

describe("bảng thế cục", () => {
  it("hợp lệ, đủ bốn loại", () => {
    expect(
      theCucViolations(
        THE_CUC_EVENTS,
        MAPS.map((m) => m.id),
      ),
    ).toEqual([]);
    expect(new Set(THE_CUC_EVENTS.map((e) => e.loai)).size).toBe(4);
  });
});
