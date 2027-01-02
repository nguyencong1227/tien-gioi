// Cây, đá không đè lên cổng (#3910): đo trên cảnh THẬT của mọi bản đồ có cổng, và dòng nối trong `WorldScene`.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { MAPS, TILE, getMap } from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";
import { VISUAL_TILE } from "../map-visual";
import { sceneryFromPackJson } from "../scenery/scenery-pack";
import { npcSpotsOf, placeScenery } from "../scenery/scenery-place";
import {
  TreeSpriteCache,
  blockingScenes,
  spriteOriginX,
  treeJitter,
} from "../scenery/scenery-sprite";
import { depthByPortal, portalPlace } from "./portal-art";

const url = (p: string) => fileURLToPath(new URL(p, import.meta.url));
const P = { x: 1000, y: 1000, r: 64 };
const AT = portalPlace(P);
const box = (y: number, x = P.x) => ({ left: x - 30, right: x + 30, top: y - 90, y });

describe("depthByPortal", () => {
  it("cây trùm lên cổng vẽ sau cổng, giữ thứ tự với nhau", () => {
    const ds = [AT.depth, AT.depth + 20, AT.y, AT.y + 32].map((y) => depthByPortal(box(y), [P]));
    for (const d of ds) expect(d).toBeLessThan(AT.depth);
    expect([...ds].sort((a, b) => a - b)).toEqual(ds);
    expect(new Set(ds).size).toBe(ds.length);
  });

  it("cây ở sau, ở trước hẳn hoặc ở bên cạnh giữ nguyên độ sâu", () => {
    for (const o of [box(AT.depth - 1), box(AT.y + 33), box(AT.y, P.x + 71), box(AT.y, P.x - 71)])
      expect(depthByPortal(o, [P])).toBe(o.y);
    expect(depthByPortal(box(AT.y), [])).toBe(AT.y);
  });
});

describe("cảnh thật", () => {
  let truoc = 0;
  for (const { id } of MAPS) {
    const f = url(`../../../public/packs/map-${id}/scenery.json`);
    const map = getMap(id)!;
    if (!map.portals.length || !fs.existsSync(f)) continue;
    it(`${id}: không cây, đá nào quanh cổng đè lên cổng; độ sâu vẫn dương`, () => {
      const d = sceneryFromPackJson(JSON.parse(fs.readFileSync(f, "utf8")), id)!;
      const set = placeScenery(map, d.catalog, "high", npcSpotsOf(id));
      const specs = new TreeSpriteCache(d.catalog.frames, new Map());
      const k = TILE / VISUAL_TILE;
      for (const p of new Set([...set.objects, ...blockingScenes(set)])) {
        const sp = specs.get(p);
        const w = (sp.real?.rect.w ?? VISUAL_TILE) * k;
        const h = (sp.real?.rect.h ?? VISUAL_TILE * 2) * k;
        const [dx, dy] = treeJitter(p);
        const x = (p.x + p.kind.w / 2) * TILE + dx;
        const y = (p.y + p.kind.d) * TILE - sp.baseInset + dy;
        const left = x - w * spriteOriginX(sp.originX, p.flip);
        const o = { left, right: left + w, top: y - h * sp.originY, y };
        const z = depthByPortal(o, map.portals);
        expect(z).toBeGreaterThan(0);
        for (const q of map.portals) {
          const at = portalPlace(q);
          if (o.y > at.y + 32 || o.top >= at.y || o.right <= at.x - 40 || o.left >= at.x + 40)
            continue;
          if (o.y > at.depth) truoc++;
          expect(z, `${p.kind.id} ở ô ${p.x},${p.y}`).toBeLessThanOrEqual(at.depth);
        }
      }
    });
  }
  it("phép đo có bắt được cây từng đè lên cổng", () => expect(truoc).toBeGreaterThan(4));
});

it("WorldScene đặt độ sâu cây qua depthByPortal với cổng của bản đồ", () => {
  const src = fs.readFileSync(url("../../scenes/WorldScene.ts"), "utf8");
  const i = src.indexOf("private createSceneryTrees(");
  const fn = src.slice(i, src.indexOf("private buildOccluders()", i));
  expect(fn).toMatch(/im\.setDepth\([^;]*depthByPortal\([^;]*this\.map\.portals/);
});
