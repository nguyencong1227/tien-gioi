import { expect, it } from "vitest";
import { DEFAULT_MAP_ID, getMap } from "@tien-gioi/shared";
import { adoptTiledMapFiles } from "@tien-gioi/shared/src/map-files";
import { choHoang } from "./test-wild";

adoptTiledMapFiles();

it("bãi hoang tìm được trống trọn bán kính, ngoài vùng an toàn; đòi quá rộng thì ném lỗi", () => {
  const map = getMap(DEFAULT_MAP_ID)!;
  const { x, y } = choHoang(map, 100);
  for (let a = 0; a < 32; a++)
    for (const r of [0, 40, 90]) {
      const [px, py] = [x + Math.cos(a) * r, y + Math.sin(a) * r];
      expect(map.circleBlocked(px, py, 14)).toBe(false);
      expect(map.inSafe(px, py)).toBe(false);
    }
  expect(() => choHoang(map, 1200)).toThrow("bãi hoang");
});
