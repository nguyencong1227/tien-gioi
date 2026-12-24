// Vùng ẩn (#2663): chọn chỗ bằng HMAC và làm sạch chỗ quay về.
import { describe, expect, it } from "vitest";
import { DUNGEON_MAPS, MAPS, getMap } from "@tien-gioi/shared";
import type { HiddenZoneDef } from "../hidden/zones";
import { HIDDEN_SECRET_MIN, hiddenSecret, openSpot, sanitizeHiddenReturn } from "./hidden-zone";

const zone: HiddenZoneDef = {
  id: "thu",
  mapId: "an_thu",
  sourceMapId: MAPS[0]!.id,
  candidates: Array.from({ length: 8 }, (_, i) => ({ x: i, y: i })),
  radius: 30,
  periodMs: 1000,
  reqRealm: 0,
  exit: { x: 0, y: 0, r: 30 },
};
const KEY = "k".repeat(HIDDEN_SECRET_MIN);

describe("khoá", () => {
  it("thiếu / ngắn thì tắt", () => {
    expect(hiddenSecret({})).toBeUndefined();
    expect(hiddenSecret({ HIDDEN_ZONE_SECRET: "k".repeat(HIDDEN_SECRET_MIN - 1) })).toBeUndefined();
    expect(hiddenSecret({ HIDDEN_ZONE_SECRET: `  ${KEY}  ` })).toBe(KEY);
  });
});

describe("openSpot", () => {
  const seq = (key: string, id = "thu") =>
    Array.from({ length: 40 }, (_, i) => openSpot({ ...zone, id }, key, i * 1000)!.x);

  it("cố định trong một kỳ, đổi theo kỳ, khoá và vùng", () => {
    expect(openSpot(zone, KEY, 0)).toEqual(openSpot(zone, KEY, 999));
    expect(seq(KEY)).toEqual(seq(KEY));
    expect(new Set(seq(KEY)).size).toBeGreaterThan(3);
    expect(seq("z".repeat(20))).not.toEqual(seq(KEY));
    expect(seq(KEY, "khac")).not.toEqual(seq(KEY));
  });

  it("không khoá / không ứng viên / kỳ hỏng thì không mở", () => {
    expect(openSpot(zone, undefined, 0)).toBeUndefined();
    expect(openSpot({ ...zone, candidates: [] }, KEY, 0)).toBeUndefined();
    expect(openSpot({ ...zone, periodMs: 0 }, KEY, 0)).toBeUndefined();
  });
});

describe("sanitizeHiddenReturn", () => {
  const id = MAPS[0]!.id;
  const town = getMap(id)!.townPx;
  const ok = { mapId: id, x: town.x, y: town.y };

  it("nhận chỗ đứng được ở bản đồ thường, bỏ trường lạ", () => {
    expect(sanitizeHiddenReturn({ ...ok, extra: 1 })).toEqual(ok);
  });

  it("từ chối bản đồ lạ / bí cảnh, toạ độ sai, ngoài bản đồ, ô chặn", () => {
    for (const bad of [
      null,
      "x",
      { ...ok, mapId: "khong_co" },
      // chỗ đứng được trên bí cảnh: chỉ bị loại vì KHÔNG phải bản đồ thường
      { mapId: DUNGEON_MAPS[0]!.id, ...getMap(DUNGEON_MAPS[0]!.id)!.townPx },
      { ...ok, x: NaN },
      { ...ok, y: "5" },
      { ...ok, x: -1 },
      { ...ok, y: 1e9 },
      { ...ok, x: 1, y: 1 },
    ])
      expect(sanitizeHiddenReturn(bad)).toBeUndefined();
  });
});
