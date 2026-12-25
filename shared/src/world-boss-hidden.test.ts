import { describe, expect, it } from "vitest";
import { registerHiddenMap } from "./map";
import { worldBossViolations } from "./social-world-boss";

describe("trùm thế giới không được ở vùng ẩn (#2663)", () => {
  it("lịch trỏ vào vùng ẩn bị từ chối (thông báo sẽ lộ tên vùng)", () => {
    const off = registerHiddenMap({
      id: "an_trum",
      kind: "hidden",
      name: "Vùng Thử",
      seed: 7,
      w: 32,
      h: 32,
      town: { cx: 16, cy: 16, r: 4 },
      monsterCap: {},
    });
    try {
      const slot = { id: "thu", mapId: "an_trum" } as never;
      const loi = worldBossViolations([slot]).filter((e) => e.includes("an_trum"));
      expect(loi).toEqual([expect.stringContaining("là vùng ẩn")]);
    } finally {
      off();
    }
  });
});
