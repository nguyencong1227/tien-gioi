// Bản đồ VẼ RIÊNG (QUYET_DINH_M3 mục 96 điểm 5): nhiều dáng mỗi màu (`shapes`), cảnh không chặn được vẽ (`free`), khóm cỏ cao (`tall`), xê dịch cây (`jitter`).
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { getMap } from "@tien-gioi/shared";
import { sanitizeScenery } from "./scenery-data";
import { sampleRaw } from "./scenery-fixture";
import { sceneryFromPackJson } from "./scenery-pack";
import { npcSpotsOf, placeScenery } from "./scenery-place";
import { treeJitter } from "./scenery-sprite";
import { planTallTiles, type TileGrid } from "./scenery-tile";
import {
  DEFAULT_SCENERY_LIMITS,
  type PlacedScenery,
  type SceneryFrame,
  type ScenerySet,
} from "./scenery-types";

const ID = "ho_lam_hai";
const raw = JSON.parse(
  fs.readFileSync(
    fileURLToPath(new URL(`../../../public/packs/map-${ID}/scenery.json`, import.meta.url)),
    "utf8",
  ),
);
const set = (r: unknown): ScenerySet => {
  const d = sceneryFromPackJson(r, ID)!;
  return placeScenery(getMap(ID)!, d.catalog, "high", npcSpotsOf(ID));
};
/** Tỉ lệ cặp cây 1x1 kề nhau (phải / dưới) cùng hệt một hình (loài, khung, lật). */
function trungKe(s: ScenerySet): number {
  const o = new Map<string, string>();
  for (const p of s.objects)
    if (p.kind.group === "cay" && p.kind.w === 1)
      o.set(`${p.x},${p.y}`, `${p.kind.id}#${p.variant}${p.flip}`);
  let cap = 0;
  let trung = 0;
  for (const [k, v] of o) {
    const [x, y] = k.split(",").map(Number) as [number, number];
    for (const b of [o.get(`${x + 1},${y}`), o.get(`${x},${y + 1}`)]) {
      if (b === undefined) continue;
      cap++;
      if (b === v) trung++;
    }
  }
  return trung / cap;
}

describe("rải nhiều dáng (Hồ Lâm Hải thật)", () => {
  const s = set(raw);

  it("cây kề nhau hiếm khi cùng hình: dưới 5 %", () => {
    expect(trungKe(s)).toBeLessThan(0.05);
  });

  it("loài cây đông (từ 60 cây) dùng đủ MỌI dáng và màu của nó", () => {
    const dem = new Map<string, { n: number; v: Set<number>; so: number }>();
    for (const p of s.objects) {
      if (p.kind.group !== "cay") continue;
      const d = dem.get(p.kind.id) ?? { n: 0, v: new Set<number>(), so: p.kind.frames.length };
      d.n++;
      d.v.add(p.variant);
      dem.set(p.kind.id, d);
    }
    const dong = [...dem].filter(([, d]) => d.n >= 60);
    expect(dong.length).toBeGreaterThanOrEqual(5);
    for (const [id, d] of dong) expect(d.v.size, id).toBe(d.so);
  });

  it("cảnh không chặn có `free` được giữ lại; bỏ khoá thì không vẽ (bản đồ chưa vẽ riêng giữ như cũ)", () => {
    const n = s.floor.filter((p) => p.kind.free).length;
    expect(n).toBeGreaterThan(20);
    const cu = JSON.parse(JSON.stringify(raw));
    for (const k of cu.kinds) delete k.free;
    expect(set(cu).floor.filter((p) => p.kind.group === "canh" && !p.kind.blocks)).toHaveLength(0);
  });
});

describe("sanitizeScenery: khoá của bản đồ vẽ riêng", () => {
  const M = "kiem_trach";
  const loi = (sua: (r: Record<string, any>) => void): string => {
    const r = JSON.parse(JSON.stringify(sampleRaw(M)));
    sua(r);
    const k = sanitizeScenery(r, M, DEFAULT_SCENERY_LIMITS);
    return k.ok ? "" : k.error;
  };
  it("tệp thật qua được và giữ đủ khoá", () => {
    const r = sanitizeScenery(raw, ID, DEFAULT_SCENERY_LIMITS);
    expect(r.ok && r.catalog.jitter).toBe(true);
    expect(r.ok && r.catalog.tall).toHaveLength(6);
    expect(r.ok && r.catalog.kinds.some((k) => k.shapes === 4 && k.frames.length === 12)).toBe(
      true,
    );
  });
  it("dữ liệu sai bị từ chối", () => {
    expect(loi(() => {})).toBe("");
    expect(loi((r) => (r.kinds[0].shapes = 5))).toMatch(/shapes/);
    expect(loi((r) => (r.kinds[0].shapes = 3))).toMatch(/frames/); // hai khung không chia hết cho ba dáng
    expect(loi((r) => (r.kinds[0].free = true))).toMatch(/free/); // cây
    expect(loi((r) => (r.tall = ["khong_co"]))).toMatch(/tall/);
    expect(loi((r) => (r.jitter = 1))).toMatch(/jitter/);
  });
});

describe("planTallTiles", () => {
  const G: TileGrid = {
    firstgid: 10,
    columns: 22,
    baseRows: 28,
    margin: 1,
    spacing: 2,
    imageW: 396,
    imageH: 1008,
  };
  const F = new Map<string, SceneryFrame>(
    [0, 1, 2].map((i) => [`t${i}`, { x: 1 + 18 * i, y: 1 + 18 * 28, w: 16, h: 16 }]),
  );
  const ten = ["t0", "t1", "t2"];
  it("đúng các ô cỏ cao, không ô nào trùng khóm với ô bên trái hay bên trên", () => {
    // roll hằng = ca xấu nhất: mọi ô đều muốn cùng một khóm
    const t = planTallTiles(
      ten,
      F,
      G,
      6,
      5,
      (x, y) => !(x === 2 && y === 2),
      () => 0.5,
    );
    expect(t).toHaveLength(29);
    const o = new Map(t.map((q) => [`${q.x},${q.y}`, q.gid]));
    for (const q of t) {
      expect(o.get(`${q.x - 1},${q.y}`)).not.toBe(q.gid);
      expect(o.get(`${q.x},${q.y - 1}`)).not.toBe(q.gid);
    }
  });
  it("thiếu lưới, thiếu tên hoặc có khung ngoài lưới: rỗng (giữ bụi mặc định cả bản đồ)", () => {
    const moi = () => true;
    expect(planTallTiles(undefined, F, G, 2, 2, moi, () => 0)).toEqual([]);
    expect(planTallTiles(ten, F, null, 2, 2, moi, () => 0)).toEqual([]);
    const hong = new Map(F).set("t1", { x: 20, y: 505, w: 16, h: 16 });
    expect(planTallTiles(ten, hong, G, 2, 2, moi, () => 0)).toEqual([]);
  });
});

describe("treeJitter", () => {
  const cay = (x: number, y: number, w = 1, group = "cay") =>
    ({ kind: { group, w, d: w }, x, y, variant: 0, flip: false }) as unknown as PlacedScenery;
  it("số chẵn, trong khung -6..6 / -8..0, có đổi theo ô, tất định", () => {
    const thay = new Set<string>();
    for (let i = 0; i < 200; i++) {
      const [dx, dy] = treeJitter(cay(i, i * 3));
      expect(Math.abs(dx)).toBeLessThanOrEqual(6);
      expect(dy <= 0 && dy >= -8).toBe(true);
      expect(Math.abs(dx % 2) + Math.abs(dy % 2)).toBe(0);
      expect(treeJitter(cay(i, i * 3))).toEqual([dx, dy]);
      thay.add(`${dx},${dy}`);
    }
    expect(thay.size).toBeGreaterThan(15);
  });
  it("cây nhiều ô và đá đứng yên", () => {
    expect(treeJitter(cay(3, 4, 2))).toEqual([0, 0]);
    expect(treeJitter(cay(3, 4, 1, "canh"))).toEqual([0, 0]);
  });
});
