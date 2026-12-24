// Vùng ẩn mẫu 1 (#2663, docs/VUNG_AN.md).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PLAYER_RADIUS } from "./game";
import { HAN_MAI_LU_ID, HAN_VAN_DA_KHE } from "./han-mai-lu";
import {
  GameMap,
  HAN_VAN_ID,
  HIDDEN_MAPS,
  MAPS,
  MAP_BY_ID,
  adoptTiledMaps,
  getMap,
  isHiddenMap,
} from "./map";

const R = PLAYER_RADIUS;
const map = getMap(HAN_MAI_LU_ID)!;

/** Đi bộ được (lưới 8 px) từ tâm trạm tới (x, y)? */
function reaches(m: GameMap, x: number, y: number): boolean {
  const S = 8;
  const cols = m.worldW / S;
  const start = [m.townPx.x / S, m.townPx.y / S];
  const seen = new Set([start[1]! * cols + start[0]!]);
  const stack = [start];
  while (stack.length) {
    const [i, j] = stack.pop()!;
    if (i === x / S && j === y / S) return true;
    for (const [a, b] of [
      [i! + 1, j!],
      [i! - 1, j!],
      [i!, j! + 1],
      [i!, j! - 1],
    ]) {
      const k = b! * cols + a!;
      if (!seen.has(k) && !m.circleBlocked(a! * S, b! * S, R)) {
        seen.add(k);
        stack.push([a!, b!]);
      }
    }
  }
  return false;
}

describe("Hàn Mai Lư", () => {
  it("là vùng ẩn, không lẫn vào danh sách bản đồ", () => {
    expect(isHiddenMap(HAN_MAI_LU_ID)).toBe(true);
    expect(HIDDEN_MAPS.map((m) => m.id)).toContain(HAN_MAI_LU_ID);
    expect(MAPS.map((m) => m.id)).not.toContain(HAN_MAI_LU_ID);
  });

  it("từ trạm đi tới được lối ra và truyền thừa; bít cửa thất thì truyền thừa không tới được", () => {
    expect(reaches(map, 768, 1664)).toBe(true);
    expect(reaches(map, 768, 384)).toBe(true);
    const bit = new GameMap({
      ...map.def,
      props: [...map.def.props!, { id: "bit", kind: "lu_tranh", x: 768, y: 768 }],
    });
    expect(reaches(bit, 768, 384)).toBe(false);
    expect(reaches(bit, 768, 1664)).toBe(true);
  });

  it("người vào đứng được ở tâm trạm; lối ra nằm trong trạm, truyền thừa ở ngoài", () => {
    expect(map.circleBlocked(map.townPx.x, map.townPx.y, R)).toBe(false);
    expect(map.inSafe(768, 1664)).toBe(true);
    expect(map.inSafe(768, 384)).toBe(false);
  });

  it("Hàn Vân Lĩnh có năm khe đá, giữ nguyên sau khi nhận tệp Tiled, không chặn", () => {
    const check = () => {
      const m = getMap(HAN_VAN_ID)!;
      expect(m.props).toEqual(HAN_VAN_DA_KHE);
      expect(m.props).toHaveLength(5);
      for (const p of m.props) {
        expect(p.kind).toBe("da_khe");
        // chỗ ứng viên (một ô về phía nam) đứng được, ngoài trạm và ngoài khu an toàn của cổng
        expect(m.circleBlocked(p.x, p.y + 32, R), p.id).toBe(false);
        // hình của J: khe đá 96x88 trên điểm neo, nền cánh mai / tuyết tan / dấu chân 128x96 ngay phía nam: không cây, đá, nước dưới cả hai
        for (let dx = -60; dx < 64; dx += 8)
          for (let dy = -84; dy < 96; dy += 8)
            if (dy > 0 || Math.abs(dx) < 48)
              expect(m.isBlockedPx(p.x + dx, p.y + dy), `${p.id} ${dx},${dy}`).toBe(false);
        expect(m.inSafe(p.x, p.y + 32, 160), p.id).toBe(false);
      }
    };
    check();
    const file = new URL("../maps/han_van.logic.json", import.meta.url);
    adoptTiledMaps({ [HAN_VAN_ID]: JSON.parse(readFileSync(file, "utf8")) });
    expect(MAP_BY_ID[HAN_VAN_ID]!.tiles).toBeDefined();
    check();
  });
});
