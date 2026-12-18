import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { DEFAULT_MAP_ID, getMap, isDungeonMap } from "@tien-gioi/shared";
import { mockStartMapId } from "./mock-map";

/**
 * Mọi bản đồ có `scenery.json` THẬT trong gói phải VÀO ĐƯỢC bằng `?map=<id>` ở chế độ mock (#2162).
 *
 * Vì sao: `e2e:canh-quan` và `perf:mobile --scenery-pairs` vào bản đồ bằng `?map=<id>`; `mockStartMapId` âm thầm lùi về
 * `lac_ha` với id bí cảnh (bí cảnh có mock riêng `?dungeon=fallen`) hoặc id lạ, nên một gói của bản đồ bí cảnh sẽ được
 * "đo" bằng số của `lac_ha` và báo XANH GIẢ. Test này đỏ NGAY khi ai đó thêm gói cảnh quan cho bản đồ không vào được
 * bằng `?map=`, trước cả khi chạy Chrome; `e2e-canh-quan.ts` còn kiểm `scene.map.def.id === mapId` lúc chạy thật.
 */
const manifest = JSON.parse(
  readFileSync(new URL("../public/packs/manifest.json", import.meta.url), "utf8"),
) as { packs: { mapId?: string; files: { path: string }[] }[] };

const sceneryMaps = manifest.packs
  .filter(
    (p) => typeof p.mapId === "string" && p.files.some((f) => f.path.endsWith("/scenery.json")),
  )
  .map((p) => p.mapId as string);

describe("bản đồ có gói cảnh quan thật phải vào được bằng ?map= (chống xanh giả)", () => {
  it("manifest có gói cảnh quan (không rỗng) và mọi id là bản đồ có thật", () => {
    expect(sceneryMaps.length).toBeGreaterThanOrEqual(12);
    for (const id of sceneryMaps)
      expect(getMap(id), `bản đồ ${id} không có trong MAPS`).toBeDefined();
  });

  it("mockStartMapId(?map=<id>) trả đúng id, không lùi về bản đồ mặc định", () => {
    for (const id of sceneryMaps) {
      expect(
        mockStartMapId(`?debug=1&map=${id}`, false),
        `?map=${id} bị lùi về ${DEFAULT_MAP_ID}: bản đồ này KHÔNG đo / kiểm được bằng ?map= (bí cảnh vào bằng ?dungeon=fallen)`,
      ).toBe(id);
    }
  });

  it("không có gói cảnh quan nào thuộc bản đồ bí cảnh (chưa có đường nối cảnh cho bí cảnh: A chọn (a) ngày 18/12)", () => {
    expect(sceneryMaps.filter((id) => isDungeonMap(id))).toEqual([]);
  });
});
