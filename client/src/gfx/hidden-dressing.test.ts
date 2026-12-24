import { T, TILE, getMap, propBlocks } from "@tien-gioi/shared";
import { HAN_MAI_LU_ID } from "@tien-gioi/shared/src/han-mai-lu";
import { describe, expect, it } from "vitest";
import {
  DRESS_FRAMES,
  EDGE_JITTER,
  dressingOf,
  hasDressing,
  type DressPiece,
} from "./hidden-dressing";

const map = getMap(HAN_MAI_LU_ID)!;
const { w, h, town } = map.def;
const ds = dressingOf(map);
const o = (p: DressPiece) => {
  const [x, y, cw, cd] = p.cells!;
  return Array.from({ length: cw * cd }, (_, i) => (y + Math.floor(i / cw)) * w + x + (i % cw));
};

describe("Xếp cảnh Hàn Mai Lư (#2663)", () => {
  it("mỗi ô đá / cây chặn có đúng một hình phủ, không hình chặn nào nằm trên ô đi được", () => {
    const dem = new Map<number, number>();
    for (const c of ds.filter((p) => p.cells).flatMap(o)) dem.set(c, (dem.get(c) ?? 0) + 1);
    const vat = map.props.flatMap(propBlocks);
    const cho: number[] = [];
    for (let i = 0; i < w * h; i++) {
      if (map.tiles[i] !== T.Rock && map.tiles[i] !== T.Tree) continue;
      const [x, y] = [((i % w) + 0.5) * TILE, (Math.floor(i / w) + 0.5) * TILE];
      // hai ô dưới trụ cửa thất: hình của cửa đã phủ
      if (!vat.some((b) => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h)) cho.push(i);
    }
    expect([...dem.keys()].sort((a, b) => a - b)).toEqual(cho);
    expect(Math.max(...dem.values())).toBe(1);
  });

  it("tất định; số khung hợp lệ; neo giữa cạnh đáy các ô che", () => {
    expect(dressingOf(map)).toEqual(ds);
    for (const p of ds) {
      expect(p.frame).toBeLessThan(DRESS_FRAMES[p.slug as keyof typeof DRESS_FRAMES]);
      if (!p.cells) continue;
      const [x, y, cw, cd] = p.cells;
      const lech = p.slug === "tung_ganh_tuyet" ? EDGE_JITTER : 0;
      expect(Math.abs(p.x - (x + cw / 2) * TILE)).toBeLessThanOrEqual(lech);
      expect((y + cd) * TILE - p.y).toBeGreaterThanOrEqual(0);
      expect((y + cd) * TILE - p.y).toBeLessThanOrEqual(lech);
    }
    expect(new Set(ds.map((p) => p.slug))).toEqual(new Set(Object.keys(DRESS_FRAMES)));
  });

  it("vách băng chỉ ở phía thạch thất, cây và đá tuyết chỉ ở phía lư; đường giữa trống", () => {
    const cua = map.props.find((p) => p.kind === "cua_that")!;
    for (const p of ds) {
      if (p.slug === "vach_bang") expect(p.y).toBeLessThanOrEqual(cua.y);
      if (["mai_co", "tung_ganh_tuyet", "da_doi_tuyet"].includes(p.slug))
        expect(p.y).toBeGreaterThan(cua.y);
      if (!p.cells && p.slug !== "cum_bang")
        expect(Math.abs(p.x - town.cx * TILE)).toBeGreaterThan(TILE);
    }
  });

  it("hình sát chỗ đi được giữ nguyên màu, lõi khối núi tối hơn", () => {
    const vach = ds.filter((p) => p.slug === "vach_bang");
    const sat = vach.filter((p) => {
      const [x, y, cw, cd] = p.cells!;
      return map.tiles[(y + cd) * w + x] === T.Stone && cw === 2;
    });
    expect(sat.length).toBeGreaterThan(5);
    for (const p of sat) expect(p.tint).toBeUndefined();
    expect(vach.find((p) => p.cells![0] === 0 && p.cells![1] === 0)!.tint).toBeLessThan(0x808080);
  });

  it("bản đồ khác không xếp cảnh kiểu này", () => {
    expect(hasDressing("han_van")).toBe(false);
    expect(dressingOf(getMap("han_van")!)).toEqual([]);
  });
});
