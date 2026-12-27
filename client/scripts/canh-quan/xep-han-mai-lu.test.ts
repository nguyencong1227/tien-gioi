import { PLAYER_RADIUS, T, TILE, getMap, propBlocks } from "@tien-gioi/shared";
import { HAN_MAI_LU_ID } from "@tien-gioi/shared/src/han-mai-lu";
import { describe, expect, it } from "vitest";
// @ts-expect-error mô-đun .mjs của công cụ dựng hình, không có kiểu
import { HINH } from "./vung/han-mai-lu.mjs";
import {
  CHAN_VACH,
  DRESS_FRAMES,
  EDGE_JITTER,
  dressingOf,
  type DressPiece,
} from "./xep-han-mai-lu";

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
      if (!p.cells && !["cum_bang", "san_bang", "tuyet_don"].includes(p.slug))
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

  it("chân vách nào có chỗ đi được ngay dưới cũng có tuyết / băng dồn, thấp và không che người đứng sát vách", () => {
    const cho = ds
      .filter((p) => p.slug === "vach_bang")
      .filter((p) => {
        const [x, y, cw, cd] = p.cells!;
        return [x, x + cw - 1].every(
          (i) => ![T.Rock, T.Tree].includes(map.tiles[(y + cd) * w + i]!),
        );
      });
    const don = ds.filter((p) => p.slug === "tuyet_don");
    expect(cho.length).toBeGreaterThan(15);
    expect(don.map((p) => [p.x, p.y])).toEqual(cho.map((p) => [p.x, p.y + CHAN_VACH]));
    expect(CHAN_VACH).toBeLessThan(PLAYER_RADIUS);
    // hai màu: tuyết phía sân, sương băng trong phòng
    expect(new Set(don.map((p) => Math.floor(p.frame / 3)))).toEqual(new Set([0, 1]));
  });

  it("sàn băng: đúng một tấm, phủ vừa khít mọi ô sàn của thạch thất", () => {
    const san = ds.filter((p) => p.slug === "san_bang");
    expect(san).toHaveLength(1);
    const { w: rong, h: cao } = HINH.san_bang.ve();
    const [{ x, y }] = san as [DressPiece];
    const o2 = (px: number) => px / TILE;
    const trong = new Set<number>();
    for (let j = o2(y - cao * 2); j < o2(y); j++)
      for (let i = o2(x - rong); i < o2(x + rong); i++) trong.add(j * w + i);
    const cua = map.props.find((p) => p.kind === "cua_that")!;
    const phong = [...map.tiles.keys()].filter(
      (i) => map.tiles[i] === T.Stone && Math.floor(i / w) * TILE < cua.y,
    );
    expect([...trong].sort((a, b) => a - b)).toEqual(phong);
  });

  it("bản đồ khác không xếp cảnh kiểu này", () => {
    expect(dressingOf(getMap("han_van")!)).toEqual([]);
  });
});
