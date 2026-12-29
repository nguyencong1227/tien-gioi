/** Dữ liệu vùng ẩn Hàn Giao Lĩnh dựng từ bản phác (#3426) chạy trên ĐÚNG `GameMap` của game. */
import { GameMap, PLAYER_RADIUS, TILE } from "@tien-gioi/shared";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import * as P from "./phac-vung-an-giao";
import { banDoAn, CHO, maNguon } from "./tep-vung-an-giao";

const map = new GameMap(banDoAn());
const giua = (o: number) => (o + 0.5) * TILE;

describe("dữ liệu vùng ẩn Hàn Giao Lĩnh", () => {
  it("game chặn đúng những ô bản phác chặn, không hơn không kém", () => {
    const g = P.luoi();
    const lech: string[] = [];
    for (let y = 0; y < P.H; y++)
      for (let x = 0; x < P.W; x++)
        if (map.isBlockedPx(giua(x), giua(y)) !== P.chanO(g, x, y)) lech.push(`${x},${y}`);
    expect(lech).toEqual([]);
  });

  it("thân người thật đi được từ trạm tới lối ra và chỗ truyền thừa, mỗi bước nửa ô", () => {
    const B = TILE / 2;
    const { x: x0, y: y0 } = map.townPx;
    const da = new Set<string>();
    const cho: [number, number][] = [[0, 0]];
    da.add("0,0");
    for (let i = 0; i < cho.length; i++) {
      const [a, b] = cho[i]!;
      for (const [p, q] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
        const k = `${a + p},${b + q}`;
        if (da.has(k) || map.circleBlocked(x0 + (a + p) * B, y0 + (b + q) * B, PLAYER_RADIUS)) continue;
        da.add(k);
        cho.push([a + p, b + q]);
      }
    } // prettier-ignore
    for (const [ten, d] of [["lối ra", CHO.ra], ["truyền thừa", CHO.thua]] as const) {
      const gan = cho.some(([a, b]) => Math.hypot(x0 + a * B - d.x, y0 + b * B - d.y) < 16);
      expect(gan, ten).toBe(true);
    } // prettier-ignore
  });

  it("vào là đứng trong khu an toàn, lối ra cũng ở trong đó nhưng không ngay chỗ đứng; truyền thừa ở ngoài", () => {
    const { x, y } = map.townPx;
    expect(map.circleBlocked(x, y, PLAYER_RADIUS)).toBe(false);
    expect(map.inTown(x, y)).toBe(true);
    expect(map.inTown(CHO.ra.x, CHO.ra.y)).toBe(true);
    expect(Math.hypot(CHO.ra.x - x, CHO.ra.y - y)).toBeGreaterThan(3 * TILE);
    expect(map.inTown(CHO.thua.x, CHO.thua.y)).toBe(false);
  });

  it("mã nguồn sinh ra chạy được và cho đúng bản đồ này", () => {
    const js = ts.transpileModule(maNguon(), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText; // prettier-ignore
    const m: { banDoAn?: () => unknown; CHO?: unknown } = {};
    new Function("exports", js)(m);
    expect(m.banDoAn!()).toEqual(banDoAn());
    expect(m.CHO).toEqual(CHO);
  });
});
