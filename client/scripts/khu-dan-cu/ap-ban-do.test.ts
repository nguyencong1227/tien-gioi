import { beforeAll, describe, expect, it } from "vitest";
import { getMap, MAPS, NPCS } from "@tien-gioi/shared";
import { KHU_DAN_CU_NPC } from "../../../shared/src/khu-dan-cu";
import { adoptTiledMapFiles } from "../../../shared/src/map-files";
import { bangNpc, khuCua } from "./ap-ban-do";
import { BO_CUC } from "./bo-cuc";

describe("đưa bố cục khu dân cư vào bản đồ (#3175)", () => {
  beforeAll(() => {
    adoptTiledMapFiles();
  });

  it("áp MỘT nơi thì chỗ đứng NPC của nơi khác còn nguyên", () => {
    const [mot, hai] = BO_CUC;
    const giu = { [hai!.map]: { ai_do: { x: 1, y: 2 } } };
    expect(bangNpc([mot!.map], giu)).toEqual({
      [mot!.map]: khuCua(mot!).npcs,
      [hai!.map]: giu[hai!.map],
    });
    // Áp lại chính nơi đó thì lấy số mới; thứ tự khoá không phụ thuộc thứ tự áp.
    expect(bangNpc([hai!.map], giu)).toEqual({ [hai!.map]: khuCua(hai!).npcs });
    expect(Object.keys(bangNpc([mot!.map], giu))).toEqual([mot!.map, hai!.map]);
    expect(() => bangNpc([], { la_hoac: {} })).toThrow("la_hoac");
  });

  it("áp lẻ từng nơi đang có ra đúng bảng đã commit", () => {
    for (const id of Object.keys(KHU_DAN_CU_NPC)) expect(bangNpc([id])).toEqual(KHU_DAN_CU_NPC);
  });

  it("mọi bản đồ có `walls` đều có mục NPC, đủ mọi NPC của bản đồ đó, và ngược lại", () => {
    const coTuong = MAPS.map((m) => getMap(m.id)!.def)
      .filter((d) => d.walls?.length)
      .map((d) => d.id);
    expect(coTuong.length).toBeGreaterThan(0);
    expect(Object.keys(KHU_DAN_CU_NPC).sort()).toEqual(coTuong.sort());
    for (const id of coTuong)
      expect(Object.keys(KHU_DAN_CU_NPC[id]!).sort(), id).toEqual(
        NPCS.filter((n) => (n.mapId ?? "lac_ha") === id)
          .map((n) => n.id)
          .sort(),
      );
  });
});
