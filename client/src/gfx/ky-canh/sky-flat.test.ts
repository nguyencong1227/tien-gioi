// Đảo bay (#2989): hình nền không bao giờ để ô đứng được vô hình, và thấy hồ dưới đảo khi ảnh đảo đã hiện.
import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { BLOCKING, getMap, SKY_ISLAND_BLOCKED, SKY_ISLAND_TILES, T } from "@tien-gioi/shared";
import { adoptTiledMapFiles } from "@tien-gioi/shared/src/map-files";
import { visualFromTiles } from "../arena-visual";
import { skyCells, skyPatches, skyTiles } from "./sky-flat";

adoptTiledMapFiles();
const map = getMap("thien_mon_ha")!;
const { w, h } = map.def;
const at = (t: ArrayLike<number>, c: { x: number; y: number }) => t[c.y * w + c.x];

describe("ô đảo để vẽ", () => {
  it("gồm đúng ô đứng được + ô bị vật chiếm", () => {
    const n = SKY_ISLAND_TILES.thien_mon_ha!.length + SKY_ISLAND_BLOCKED.thien_mon_ha!.length;
    expect(skyCells("thien_mon_ha")).toHaveLength(n);
    expect(skyCells("lac_ha")).toEqual([]);
    expect(skyCells("constructor")).toEqual([]);
  });

  it("chưa có ảnh: mọi ô đảo vẽ đất (kể cả ô bị vật chiếm), ô đứng được đúng loại", () => {
    const phang = skyTiles(map.tiles, "thien_mon_ha", w, false);
    for (const c of skyCells("thien_mon_ha")) expect(BLOCKING.has(at(phang, c) as T)).toBe(false);
    for (const s of SKY_ISLAND_TILES.thien_mon_ha!) expect(at(phang, s)).toBe(s.t);
    // dữ liệu va chạm không bị đụng
    for (const c of SKY_ISLAND_BLOCKED.thien_mon_ha!) expect(at(map.tiles, c)).toBe(T.Water);
  });

  it("ảnh đảo đã hiện: mọi ô đảo vẽ nước; ô ngoài đảo giữ nguyên", () => {
    const nuoc = skyTiles(map.tiles, "thien_mon_ha", w, true);
    for (const c of skyCells("thien_mon_ha")) expect(at(nuoc, c)).toBe(T.Water);
    const dao = new Set(skyCells("thien_mon_ha").map((c) => c.y * w + c.x));
    for (let i = 0; i < nuoc.length; i++) if (!dao.has(i)) expect(nuoc[i]).toBe(map.tiles[i]);
  });

  it("bản đồ không có đảo: trả chính lưới cũ, không ô vá", () => {
    const l = getMap("lac_ha")!;
    expect(skyTiles(l.tiles, "lac_ha", l.def.w, true)).toBe(l.tiles);
    expect(skyPatches(l.tiles, "lac_ha", l.def.w, l.def.h, true)).toEqual([]);
  });

  it("ô vá khớp luật map:build; ngoài vùng vá, hình đã nướng vẫn đúng cho cả hai trạng thái", () => {
    for (const art of [true, false]) {
      const patches = skyPatches(map.tiles, "thien_mon_ha", w, h, art);
      const full = visualFromTiles(skyTiles(map.tiles, "thien_mon_ha", w, art), w, h);
      const goc = visualFromTiles(map.tiles, w, h);
      const vung = new Set(patches.map((p) => p.y * w + p.x));
      for (const p of patches) expect(p.ground).toBe(full.ground[p.y * w + p.x]);
      // không ô nào ngoài vùng vá đổi hình khi đổi trạng thái
      for (let i = 0; i < full.ground.length; i++)
        if (!vung.has(i)) expect(full.ground[i]).toBe(goc.ground[i]);
    }
  });
});

describe("nối vào cảnh", () => {
  const src = fs.readFileSync("client/src/scenes/WorldScene.ts", "utf8");
  it("dựng lớp hình thì vẽ phẳng trước; ảnh đảo về mới vẽ nước; đường lớp ô cũ cũng dùng lưới phẳng", () => {
    expect(src).toContain("this.paintSkyIsland(false);");
    expect(src).toMatch(
      /this\.kyCanh = l \?\? undefined;\s+if \(!l\) return;[^}]*?this\.paintSkyIsland\(true\);/,
    );
    expect(src).toContain("skyTiles(this.map.tiles, this.map.def.id, mw, false)");
    expect(src).toContain("createGround(this, this.skyGroundMap(), groundId");
  });
});
