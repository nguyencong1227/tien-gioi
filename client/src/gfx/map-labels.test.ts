// Nhãn chữ theo loại bản đồ (#1136): đấu trường không có khu an toàn và không phải hang trùm bí cảnh.
// Dòng nối vào `WorldScene.buildMapVisuals` giữ bằng `client/scripts/check-ambush.mjs` (Chrome thật); ở đây giữ phần thuần.
import { describe, expect, it } from "vitest";
import { ARENA_MAPS, DUNGEON_MAPS, MAPS } from "@tien-gioi/shared";
import {
  ARENA_LAIR_LABEL,
  DUNGEON_LAIR_LABEL,
  SAFE_ZONE_SUFFIX,
  lairLabel,
  townSubLabel,
} from "./map-labels";

describe("nhãn đấu trường chặn đường (#1136)", () => {
  it("mọi đấu trường: dòng phụ chỉ là tên chỗ đứng, KHÔNG ghi 'Khu an toàn'; hang địch KHÔNG mang tên hang trùm bí cảnh", () => {
    expect(ARENA_MAPS.length).toBeGreaterThan(0);
    for (const a of ARENA_MAPS) {
      expect(townSubLabel(a, a.townName ?? ""), a.id).toBe(a.townName);
      expect(townSubLabel(a, a.townName ?? ""), a.id).not.toMatch(/an toàn/i);
      expect(lairLabel(a), a.id).toBe(ARENA_LAIR_LABEL);
      expect(lairLabel(a), a.id).not.toBe(DUNGEON_LAIR_LABEL);
    }
  });

  it("bản đồ thường vẫn ghi 'Khu an toàn' dưới tên trấn; bí cảnh vẫn là 'Hang Yêu Vương'", () => {
    for (const m of MAPS)
      expect(townSubLabel(m, m.townName ?? "Trấn"), m.id).toBe(
        `${m.townName ?? "Trấn"}${SAFE_ZONE_SUFFIX}`,
      );
    for (const d of DUNGEON_MAPS) {
      expect(townSubLabel(d, "Cổng Vào")).toBe(`Cổng Vào${SAFE_ZONE_SUFFIX}`);
      expect(lairLabel(d), d.id).toBe("Hang Yêu Vương");
    }
    expect(lairLabel({})).toBe("Hang Yêu Vương");
    expect(townSubLabel({}, "X")).toBe("X · Khu an toàn");
  });

  it("khớp luật của shared: đấu trường KHÔNG có khu an toàn (inTown / inSafe luôn false) nên không được ghi có", async () => {
    const { getMap } = await import("@tien-gioi/shared");
    for (const a of ARENA_MAPS) {
      const gm = getMap(a.id)!;
      expect(gm.inTown(gm.townPx.x, gm.townPx.y), a.id).toBe(false);
    }
  });
});
