// Mê Hạt Hoang (#3746): năm quái thường sinh đúng số trên bản đồ CHƯA mở cổng; chỗ sinh đứng được, ngoài trấn.
import { describe, expect, it } from "vitest";
import { adoptTiledMaps, getMap, ME_HAT_HOANG_ID, MONSTER_BY_ID } from "@tien-gioi/shared";
import { CLOSED_TILED_MAP_FILES } from "@tien-gioi/shared/src/map-files-closed";
import { spawnInitial } from "./monsters";
import { makeWorld } from "./test-helpers";

adoptTiledMaps(CLOSED_TILED_MAP_FILES);

describe("Mê Hạt Hoang: quái sinh ban đầu", () => {
  it("đủ 52 con theo năm loài, không con nào kẹt trong vật cản hay nằm trong trấn", () => {
    const map = getMap(ME_HAT_HOANG_ID)!;
    const { w } = makeWorld(map);
    spawnInitial(w);

    const count: Record<string, number> = {};
    w.state.monsters.forEach((m) => {
      count[m.kind] = (count[m.kind] ?? 0) + 1;
      expect(map.inTown(m.x, m.y), m.kind).toBe(false);
      expect(map.circleBlocked(m.x, m.y, MONSTER_BY_ID[m.kind]!.radius), m.kind).toBe(false);
    });
    expect(count).toEqual({
      doc_giac_trung: 16,
      sa_giac_xa: 12,
      xuong_rong_tinh: 10,
      quy_dien_chu: 8,
      hu_cot_thuu: 6,
    });
  });
});
