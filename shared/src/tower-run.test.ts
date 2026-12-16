// Run của Vô Nhai Uyên nhìn như phòng bí cảnh: `runDefOf` tra được tháp, còn `dungeonOf` / `dungeonOfMap` / `DUNGEONS` KHÔNG thấy nó.
import { describe, expect, it } from "vitest";
import {
  DUNGEONS,
  LINH_HU_ID,
  LINH_HU_MAP_ID,
  TOWER_FLOOR_TIME_MS,
  TOWER_MIN_REALM,
  TOWER_PARTY_MAX,
  TOWER_PARTY_MIN,
  TOWER_RUN_DEF,
  TOWER_RUN_ID,
  dungeonOf,
  dungeonOfMap,
  getMap,
  isDungeonMap,
  runDefOf,
  stepOf,
} from "./index";

describe("runDefOf", () => {
  it("tháp trả TOWER_RUN_DEF; bí cảnh trả đúng định nghĩa như dungeonOf", () => {
    expect(runDefOf(TOWER_RUN_ID)).toBe(TOWER_RUN_DEF);
    expect(runDefOf(LINH_HU_ID)).toBe(dungeonOf(LINH_HU_ID));
    expect(runDefOf(LINH_HU_ID)?.id).toBe(LINH_HU_ID);
  });

  it("khoá lạ, khoá prototype, sai kiểu -> undefined", () => {
    for (const bad of [
      "constructor",
      "__proto__",
      "toString",
      "",
      "vo_nhai",
      5,
      null,
      undefined,
      {},
      [],
    ])
      expect(runDefOf(bad), String(bad)).toBeUndefined();
  });
});

describe("tháp KHÔNG lẫn vào bí cảnh thật", () => {
  it("dungeonOf không thấy tháp (nên `dungeonOpen { dungeonId }` không mở được tháp) và DUNGEONS không chứa nó", () => {
    expect(dungeonOf(TOWER_RUN_ID)).toBeUndefined();
    expect(DUNGEONS.some((d) => d.id === TOWER_RUN_ID)).toBe(false);
  });

  it("dungeonOfMap của bản đồ Linh Hư vẫn là bí cảnh Linh Hư (tháp dùng chung bản đồ nhưng không chiếm chỗ tra theo bản đồ)", () => {
    expect(dungeonOfMap(LINH_HU_MAP_ID)?.id).toBe(LINH_HU_ID);
  });
});

describe("TOWER_RUN_DEF", () => {
  it("dùng bản đồ bí cảnh có thật, cỡ đội và cảnh giới theo hằng của tháp", () => {
    expect(TOWER_RUN_DEF.id).toBe(TOWER_RUN_ID);
    expect(isDungeonMap(TOWER_RUN_DEF.mapId)).toBe(true);
    expect(getMap(TOWER_RUN_DEF.mapId)).toBeDefined();
    expect(getMap(TOWER_RUN_DEF.entryMapId)).toBeDefined();
    expect(TOWER_RUN_DEF.partyMin).toBe(TOWER_PARTY_MIN);
    expect(TOWER_RUN_DEF.partyMax).toBe(TOWER_PARTY_MAX);
    expect(TOWER_RUN_DEF.minStep).toBe(stepOf(TOWER_MIN_REALM, 0));
    expect(TOWER_RUN_DEF.timeLimitMs).toBe(TOWER_FLOOR_TIME_MS.lau_la);
  });

  it("không có trùm bí cảnh, không thưởng bí cảnh (thưởng đi theo TOWER_REWARD từng tầng)", () => {
    expect(TOWER_RUN_DEF.boss).toBe("");
    expect(TOWER_RUN_DEF.reward).toEqual({ coin: 0, items: [] });
  });
});
