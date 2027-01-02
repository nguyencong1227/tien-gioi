// Bộ rải cảnh quan tất định + bộ kiểm `sceneryViolations` (docs/THIET_KE_CANH_DA_DANG.md mục 3-4). Chạy trên 12 bản đồ thường + bí cảnh THẬT (ô Tiled đã nhận) ở cả bốn bậc,
// kèm bản đồ tổng hợp nhỏ để ép từng luật (khuôn nhiều ô, giãn cách, chống lặp, vùng trống, hành lang đường chính, mọc ở, làm thưa theo bậc).
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  DEFAULT_MAP,
  DUNGEON_MAPS,
  MAPS,
  T,
  TILE,
  getMap,
  type PortalDef,
} from "@tien-gioi/shared";
import { adoptTiledMapFiles } from "@tien-gioi/shared/src/map-files";
import type { Tier } from "../quality";
import { blockerFootprints, sceneryViolations } from "./scenery-check";
import { sampleCatalog, sampleRaw } from "./scenery-fixture";
import {
  ZONE_CLEAR,
  ZONE_ROAD,
  ZONE_TOWN,
  buildZones,
  growsOk,
  type SceneryMap,
} from "./scenery-grid";
import { sanitizeScenery } from "./scenery-data";
import { BIG_SPACING, fnv1a, npcSpotsOf, placeScenery } from "./scenery-place";
import {
  DEFAULT_SCENERY_LIMITS,
  TIER_MAX_PRIORITY,
  type Grow,
  type PlacedScenery,
  type SceneryCatalog,
  type ScenerySet,
} from "./scenery-types";

const TIERS: Tier[] = ["low", "mid", "high", "ultra"];
adoptTiledMapFiles(); // ô Tiled THẬT (người chơi thấy đúng các ô này), một lần cho cả tệp

const tilesHash = (m: SceneryMap): string => fnv1a(Array.from(m.tiles).join(","));
const rectsOf = (set: ScenerySet): { x0: number; y0: number; x1: number; y1: number }[] =>
  [...set.objects, ...set.floor]
    .filter((p) => p.kind.blocks && p.kind.w * p.kind.d >= 4 && p.kind.density === "hiem")
    .map((p) => ({ x0: p.x, y0: p.y, x1: p.x + p.kind.w, y1: p.y + p.kind.d }));

describe("16 bản đồ THẬT x 4 bậc: sceneryViolations rỗng", () => {
  const ids = [...MAPS.map((m) => m.id), ...DUNGEON_MAPS.map((m) => m.id)];
  it("có đủ 15 bản đồ thường + bí cảnh", () => {
    expect(ids).toHaveLength(16);
  });
  it.each(ids)("%s", (id) => {
    const map = getMap(id)!;
    const cat = sampleCatalog(id);
    const npcs = npcSpotsOf(id);
    const before = tilesHash(map);
    const sets = TIERS.map((tier) => placeScenery(map, cat, tier, npcs));
    for (const [i, tier] of TIERS.entries()) {
      const v = sceneryViolations(map, sets[i]!, cat, tier, npcs);
      expect(v, `${id}/${tier}`).toEqual([]);
    }
    // V8: vị trí khuôn chặn KHÔNG đổi theo bậc
    const base = blockerFootprints(sets[0]!);
    for (const [i, tier] of TIERS.entries())
      expect(blockerFootprints(sets[i]!), `${id}/${tier}`).toEqual(base);
    // V9: tất định (gọi lại cho cùng băm) và bản đồ KHÔNG đổi (đồ hoạ không đổi va chạm)
    for (const [i, tier] of TIERS.entries())
      expect(placeScenery(map, cat, tier, npcs).fingerprint, `${id}/${tier}`).toBe(
        sets[i]!.fingerprint,
      );
    expect(tilesHash(map)).toBe(before);
    // mọi ô T.Tree / T.Rock đều có khuôn (không "tường tàng hình"): tổng ô phủ bằng số ô chặn
    let blocking = 0;
    for (const t of map.tiles) if (t === T.Tree || t === T.Rock) blocking++;
    const covered = [...sets[3]!.objects, ...sets[3]!.floor]
      .filter((p) => p.kind.blocks)
      .reduce((n, p) => n + p.kind.w * p.kind.d, 0);
    expect(covered).toBe(blocking);
    // số sprite trong trần của bậc
    expect(sets[0]!.objects.length).toBeLessThanOrEqual(2600);
  });

  it("vật KHÔNG chặn không nằm trong đĩa cổng / hang / quanh NPC (tính LẠI độc lập với `buildZones`)", () => {
    for (const id of ids) {
      const map = getMap(id)!;
      const set = placeScenery(map, sampleCatalog(id), "ultra", npcSpotsOf(id));
      for (const p of [...set.objects, ...set.floor]) {
        if (p.kind.blocks) continue;
        for (let j = 0; j < p.kind.d; j++)
          for (let i = 0; i < p.kind.w; i++) {
            const cx = (p.x + i + 0.5) * TILE;
            const cy = (p.y + j + 0.5) * TILE;
            for (const pt of map.portals)
              expect((cx - pt.x) ** 2 + (cy - pt.y) ** 2, `${id} ${p.kind.id}`).toBeGreaterThan(
                (pt.r + TILE) ** 2,
              );
            for (const n of npcSpotsOf(id))
              expect((cx - n.x) ** 2 + (cy - n.y) ** 2).toBeGreaterThan((TILE * 1.5) ** 2);
          }
      }
    }
  });

  it("khoá kết quả (đổi quy tắc / bản đồ là đổi băm CÓ CHỦ Ý, không trôi im lặng; D3 của A, #2155)", () => {
    const fp = (id: string, tier: Tier) =>
      placeScenery(getMap(id)!, sampleCatalog(id), tier, npcSpotsOf(id)).fingerprint;
    expect(fp("lac_ha", "high")).toBe("279d2494"); // đổi CÓ CHỦ Ý: Lạc Hà mở rộng 160 x 160 (mục 132)
    expect(fp("kiem_trach", "high")).toBe("65df3a98"); // đổi CÓ CHỦ Ý: Tiểu Phong Quan thành khu dân cư (mục 114)
    expect(fp("bi_canh_linh_hu", "low")).toBe("3c1a183f");
  });

  it("hai bậc khác nhau cho băm khác nhau (bậc thấp có vật không chặn thưa hơn), nhưng cùng số vật chặn", () => {
    const id = "kiem_trach";
    const a = placeScenery(getMap(id)!, sampleCatalog(id), "low", npcSpotsOf(id));
    const b = placeScenery(getMap(id)!, sampleCatalog(id), "ultra", npcSpotsOf(id));
    expect(a.fingerprint).not.toBe(b.fingerprint);
    expect(a.floor.length).toBeLessThan(b.floor.length);
    expect(a.objects.length).toBe(b.objects.length);
  });
});

// ------------------------------------------------------------------ bản đồ tổng hợp
const CH: Record<string, number> = {
  ".": T.Grass,
  ",": T.TallGrass,
  "=": T.Dirt,
  "~": T.Water,
  T: T.Tree,
  R: T.Rock,
  "#": T.Stone,
  s: T.Sand,
};
function mkMap(
  rows: string[],
  o: {
    seed?: number;
    portals?: { x: number; y: number; r: number }[];
    town?: { x: number; y: number; r: number };
    lair?: { x: number; y: number; r: number };
  } = {},
): SceneryMap {
  const h = rows.length;
  const w = rows[0]!.length;
  const tiles = new Uint8Array(w * h);
  rows.forEach((row, y) => {
    expect(row.length, `hàng ${y}`).toBe(w);
    for (let x = 0; x < w; x++) tiles[y * w + x] = CH[row[x]!]!;
  });
  return {
    tiles,
    def: {
      id: "synthetic",
      w,
      h,
      seed: o.seed ?? 7,
      town: { cx: 0, cy: 0, r: 0 }, // vẽ theo `townPx`; ở đây chỉ để biết trấn không có vùng riêng
    } as unknown as SceneryMap["def"],
    portals: (o.portals ?? []).map(
      (p, i) =>
        ({ id: `p${i}`, name: "c", ...p, toMap: "x", toX: 0, toY: 0 }) as unknown as PortalDef,
    ),
    lairPx: o.lair,
    townPx: o.town ?? { x: 0, y: 0, r: 0 },
  } as SceneryMap;
}
const fill = (w: number, h: number, ch: string): string[] =>
  Array.from({ length: h }, () => ch.repeat(w));
const syn = sampleCatalog("synthetic");
const place = (m: SceneryMap, tier: Tier = "ultra", cat: SceneryCatalog = syn) =>
  placeScenery(m, cat, tier, []);
const cellsOf = (p: PlacedScenery): [number, number][] => {
  const out: [number, number][] = [];
  for (let j = 0; j < p.kind.d; j++)
    for (let i = 0; i < p.kind.w; i++) out.push([p.x + i, p.y + j]);
  return out;
};

describe("khuôn nhiều ô: chỉ ở chỗ MỌI ô chân đều là ô chặn cùng loại", () => {
  it("rừng 24x24 đặc: có cổ thụ 2x2 / 3x3, mọi ô chân đều T.Tree, mỗi ô cây đúng một khuôn", () => {
    for (const seed of [1, 2, 3, 4, 5]) {
      const m = mkMap(fill(24, 24, "T"), { seed });
      const set = place(m);
      expect(sceneryViolations(m, set, syn, "ultra", [])).toEqual([]);
      const big = [...set.objects, ...set.floor].filter((p) => p.kind.w * p.kind.d > 1);
      expect(big.length, `seed ${seed}`).toBeGreaterThan(0);
      for (const p of big)
        for (const [x, y] of cellsOf(p)) expect(m.tiles[y * 24 + x]).toBe(T.Tree);
    }
  });

  it("hàng cây MỎNG (một ô bề ngang) không bao giờ có khuôn 2x2 / 3x3, đá và cây không lẫn khuôn", () => {
    const rows = Array.from({ length: 24 }, (_, y) =>
      y % 3 === 0 ? "T".repeat(24) : ".".repeat(24),
    );
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      const set = place(mkMap(rows, { seed }));
      expect(
        [...set.objects, ...set.floor].filter((p) => p.kind.blocks && p.kind.w * p.kind.d > 1),
      ).toHaveLength(0);
    }
    // cây cạnh đá: khuôn 2x2 của cây không phủ ô đá
    const mixed = Array.from({ length: 20 }, (_, y) =>
      y % 2 ? "TTTTRRRRTTTTRRRRTTTT" : "TTTTRRRRTTTTRRRRTTTT",
    );
    const m = mkMap(mixed, { seed: 3 });
    const set = place(m);
    expect(sceneryViolations(m, set, syn, "ultra", [])).toEqual([]);
    for (const p of [...set.objects, ...set.floor])
      if (p.kind.blocks)
        for (const [x, y] of cellsOf(p))
          expect(m.tiles[y * 20 + x]).toBe(p.kind.group === "cay" ? T.Tree : T.Rock);
  });

  it("giãn cách >= 3 ô (Chebyshev) giữa hai khuôn nổi bật (`hiem`, diện tích >= 4)", () => {
    for (const seed of [1, 2, 3]) {
      const rects = rectsOf(place(mkMap(fill(40, 40, "T"), { seed })));
      expect(rects.length).toBeGreaterThan(3);
      for (let i = 0; i < rects.length; i++)
        for (let j = i + 1; j < rects.length; j++) {
          const a = rects[i]!;
          const b = rects[j]!;
          const gapX = Math.max(a.x0 - b.x1, b.x0 - a.x1);
          const gapY = Math.max(a.y0 - b.y1, b.y0 - a.y1);
          expect(
            Math.max(gapX, gapY),
            `seed ${seed}: ${JSON.stringify(a)} ${JSON.stringify(b)}`,
          ).toBeGreaterThanOrEqual(BIG_SPACING);
        }
    }
  });
});

describe("chống lặp: không quá 2 vật giống hệt nhau liền nhau theo mỗi trục", () => {
  it("rừng 60x60 đặc, nhiều bậc: V6 sạch; và có nhiều hơn một loài / biến thể (không đơn điệu)", () => {
    for (const tier of TIERS) {
      const m = mkMap(fill(60, 60, "T"), { seed: 11 });
      const set = place(m, tier);
      expect(
        sceneryViolations(m, set, syn, tier, []).filter((s) => s.startsWith("V6")),
        tier,
      ).toEqual([]);
      const sigs = new Set(
        set.objects.filter((p) => p.kind.w === 1).map((p) => `${p.kind.id}#${p.variant}`),
      );
      expect(sigs.size, tier).toBeGreaterThanOrEqual(3);
    }
  });
});

describe("vùng trống, trấn, hành lang đường chính", () => {
  // dải 5 hàng: hàng 2 là cỏ, mọi hàng khác là nước => đường đi DUY NHẤT từ trấn (trái) tới cổng (phải)
  const strip = (): SceneryMap => {
    const w = 60;
    const rows = Array.from({ length: 5 }, (_, y) => (y === 2 ? ".".repeat(w) : "~".repeat(w)));
    return mkMap(rows, {
      town: { x: 3.5 * TILE, y: 2.5 * TILE, r: 2 * TILE },
      portals: [{ x: 56.5 * TILE, y: 2.5 * TILE, r: 20 }],
    });
  };

  it("`buildZones`: hành lang = đường duy nhất + một ô hai bên; trấn và cổng đánh dấu đúng", () => {
    const m = strip();
    const z = buildZones(m, []);
    const w = 60;
    for (let x = 4; x <= 56; x++) expect(z[2 * w + x]! & ZONE_ROAD, `đường x=${x}`).toBeTruthy();
    for (let x = 4; x <= 56; x++)
      for (const y of [1, 3])
        expect(z[y * w + x]! & ZONE_ROAD, `bên đường (${x},${y})`).toBeTruthy();
    for (let x = 4; x <= 56; x++)
      for (const y of [0, 4]) expect(z[y * w + x]! & ZONE_ROAD, `xa đường (${x},${y})`).toBeFalsy();
    expect(z[2 * w + 3]! & ZONE_TOWN).toBeTruthy();
    expect(z[2 * w + 20]! & ZONE_TOWN).toBeFalsy();
    expect(z[2 * w + 56]! & ZONE_CLEAR).toBeTruthy();
    expect(z[2 * w + 40]! & ZONE_CLEAR).toBeFalsy();
  });

  it("khu dân cư (mục 114): không rải gì trong vùng trấn và trên ô tường; cùng chỗ đó, trấn tròn thì có", () => {
    const m = DEFAULT_MAP; // Lạc Hà sinh theo seed: trấn tròn, không tường
    // danh mục THẬT: có bia đá, đèn đá mọc trong trấn (danh mục mẫu không có loài nào như vậy)
    const tep = new URL("../../../public/packs/map-lac_ha/scenery.json", import.meta.url);
    const raw = JSON.parse(fs.readFileSync(fileURLToPath(tep), "utf8"));
    const doc = sanitizeScenery(raw, "lac_ha", DEFAULT_SCENERY_LIMITS);
    if (!doc.ok) throw new Error(doc.error);
    const cat = doc.catalog;
    const { cx, cy } = m.def.town;
    const vung = { x: cx - 4, y: cy - 4, w: 8, h: 8 }; // trọn trong trấn tròn
    const tuong = { x: cx - 30, y: cy + 8, w: 60, h: 2 };
    const khu = Object.create(m, {
      def: { value: { ...m.def, town: { ...m.def.town, zone: [vung] }, walls: [tuong] } },
    }) as SceneryMap;
    const trong = (map: SceneryMap, q: typeof vung) => {
      const set = placeScenery(map, cat, "ultra", []);
      return [...set.objects, ...set.floor]
        .filter((p) => !p.kind.blocks)
        .flatMap(cellsOf)
        .filter(([x, y]) => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h).length;
    };
    expect(trong(m, vung)).toBeGreaterThan(0); // đối chứng: ca không vô nghĩa
    expect(trong(m, tuong)).toBeGreaterThan(0);
    expect(trong(khu, vung)).toBe(0);
    expect(trong(khu, tuong)).toBe(0);
  });

  it("không vật không chặn cao >= 2 trên hành lang (bia cao 2 chỉ ở chỗ KHÔNG phải đường)", () => {
    // bản đồ cỏ rộng 80x24 với đường nối trấn - cổng: bia (cao 2) không được rơi vào hành lang
    const rows = Array.from({ length: 24 }, () => ".".repeat(80));
    const m = mkMap(rows, {
      town: { x: 4 * TILE, y: 12 * TILE, r: 3 * TILE },
      portals: [{ x: 76 * TILE, y: 12 * TILE, r: 20 }],
      seed: 5,
    });
    const z = buildZones(m, []);
    const set = place(m);
    expect(sceneryViolations(m, set, syn, "ultra", [])).toEqual([]);
    const tall = [...set.objects, ...set.floor].filter((p) => !p.kind.blocks && p.kind.height >= 2);
    expect(tall.length).toBeGreaterThan(0); // có bia ở chỗ khác: ca không vô nghĩa
    for (const p of tall)
      for (const [x, y] of cellsOf(p)) expect(z[y * 80 + x]! & ZONE_ROAD).toBeFalsy();
  });

  it("dải hành lang đặc: KHÔNG có vật không chặn cao >= 2 nào (mọi ô cỏ đều là đường)", () => {
    const rows = Array.from({ length: 3 }, () => ".".repeat(300));
    const m = mkMap(rows, {
      town: { x: 2 * TILE, y: 1.5 * TILE, r: TILE },
      portals: [{ x: 298 * TILE, y: 1.5 * TILE, r: 10 }],
      seed: 9,
    });
    const set = place(m);
    expect(
      [...set.objects, ...set.floor].filter((p) => !p.kind.blocks && p.kind.height >= 2),
    ).toHaveLength(0);
    expect(set.floor.length).toBeGreaterThan(0); // thảm thấp vẫn được phép trên đường
  });

  it("vật cao 2 KHÔNG có hàng ô phía trên (chân 1x2) cũng không được trên hành lang; ngoài đường thì có (đối chứng)", () => {
    // thêm MỘT loại chân 1x2 cao 2 (chỉ chân quyết định, không có hàng phía trên để kiểm gián tiếp): đột biến bỏ kiểm ZONE_ROAD ở chân phải đỏ ở đây
    const raw = sampleRaw("synthetic") as { kinds: Record<string, unknown>[] };
    raw.kinds.push({
      id: "synthetic.canh.tru",
      blocks: false,
      w: 1,
      d: 2,
      height: 2,
      frames: ["f16"],
      density: "day",
      grows: ["co"],
      priority: 1,
    });
    const r = sanitizeScenery(raw, "synthetic", DEFAULT_SCENERY_LIMITS);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const tru = (set: ScenerySet) =>
      [...set.objects, ...set.floor].filter((p) => p.kind.id === "synthetic.canh.tru");
    // dải 3 hàng toàn cỏ, đường chính ở hàng giữa => cả ba hàng đều là hành lang
    const strip = mkMap(
      Array.from({ length: 3 }, () => ".".repeat(300)),
      {
        town: { x: 2 * TILE, y: 1.5 * TILE, r: TILE },
        portals: [{ x: 298 * TILE, y: 1.5 * TILE, r: 10 }],
        seed: 9,
      },
    );
    expect(tru(place(strip, "ultra", r.catalog))).toHaveLength(0);
    // đối chứng: cánh đồng cỏ không có trấn / cổng => không có hành lang, `tru` xuất hiện
    const field = mkMap(
      fill(300, 3, ".").length ? Array.from({ length: 3 }, () => ".".repeat(300)) : [],
      { seed: 9 },
    );
    expect(tru(place(field, "ultra", r.catalog)).length).toBeGreaterThan(5);
  });

  it("quanh NPC / cổng / hang: không vật không chặn nào; thảm không nằm trong lòng trấn", () => {
    const rows = Array.from({ length: 40 }, () => ".".repeat(60));
    const m = mkMap(rows, {
      seed: 3,
      town: { x: 10 * TILE, y: 10 * TILE, r: 6 * TILE },
      lair: { x: 45 * TILE, y: 30 * TILE, r: 4 * TILE },
      portals: [{ x: 30 * TILE, y: 5 * TILE, r: 20 }],
    });
    const npc = { x: 20 * TILE, y: 20 * TILE };
    const set = placeScenery(m, syn, "ultra", [npc]);
    expect(sceneryViolations(m, set, syn, "ultra", [npc])).toEqual([]);
    const near = (p: PlacedScenery, c: { x: number; y: number }, r: number) =>
      cellsOf(p).some(
        ([x, y]) => ((x + 0.5) * TILE - c.x) ** 2 + ((y + 0.5) * TILE - c.y) ** 2 <= r * r,
      );
    for (const p of [...set.objects, ...set.floor]) {
      expect(near(p, npc, TILE * 1.5), "NPC").toBe(false);
      expect(near(p, { x: 45 * TILE, y: 30 * TILE }, 4 * TILE + TILE), "hang").toBe(false);
      expect(near(p, { x: 30 * TILE, y: 5 * TILE }, 20 + TILE), "cổng").toBe(false);
      expect(near(p, { x: 10 * TILE, y: 10 * TILE }, 6 * TILE), "trấn").toBe(false);
    }
    expect(set.floor.length).toBeGreaterThan(50);
  });
});

describe("`growsOk`: ánh xạ cột `Mọc ở` sang ô logic", () => {
  // 0 cỏ | 1 cỏ cao | 2 đất | 3 nước | 4 cát | 5 đá lát (trong trấn) | 6 cỏ ven nước | 7 cây | 8 đá
  const m = mkMap([".,=~s#.TR", "........."], {
    town: { x: 5.5 * TILE, y: 0.5 * TILE, r: 0.6 * TILE },
  });
  const z = buildZones(m, []);
  const ok = (x: number, grows: Grow[], y = 0) => growsOk(m, z, x, y, grows);
  it("nhóm loại ô: HOẶC trong nhóm; không nêu loại ô thì chỉ cỏ / cỏ cao / cát", () => {
    expect(ok(0, ["co"])).toBe(true);
    expect(ok(1, ["co"])).toBe(false);
    expect(ok(1, ["co", "co_cao"])).toBe(true);
    expect(ok(2, ["dat"])).toBe(true);
    expect(ok(4, ["cat"])).toBe(true);
    expect(ok(3, ["nuoc"])).toBe(true);
    expect(ok(3, ["co"])).toBe(false);
    expect(ok(0, ["ngoai_tran"])).toBe(true); // không nêu loại ô: nền mặc định
    expect(ok(2, ["ngoai_tran"])).toBe(false); // đất KHÔNG thuộc nền mặc định
    expect(ok(4, ["ngoai_tran"])).toBe(true);
  });
  it("ô chặn không bao giờ nhận; nước chỉ khi có `nuoc`; `moi_noi` nhận mọi ô đi được trừ nước", () => {
    for (const g of [["moi_noi"], ["co", "moi_noi"], ["nuoc"]] as Grow[][]) {
      expect(ok(7, g)).toBe(false);
      expect(ok(8, g)).toBe(false);
    }
    expect(ok(3, ["moi_noi"])).toBe(false);
    expect(ok(2, ["moi_noi"])).toBe(true);
  });
  it("nhóm kề ô (8 hướng) và nhóm vị trí; lòng trấn chỉ loại có `trong_tran`", () => {
    expect(ok(2, ["co", "dat", "ven_nuoc"])).toBe(true); // đất (2) kề nước (3)
    expect(ok(0, ["co", "ven_nuoc"])).toBe(false); // cỏ (0) không kề nước
    expect(ok(6, ["co", "can_da"])).toBe(false);
    expect(ok(6, ["co", "bo_duong"])).toBe(false);
    expect(ok(1, ["co_cao", "bo_duong"])).toBe(true); // cỏ cao (1) kề đất (2)
    // `trong_tran` đứng MỘT MÌNH: nền mặc định là đá lát (mọi ô trong trấn là T.Stone; chốt của A ở #2158)
    expect(ok(5, ["trong_tran"])).toBe(true); // ô 5 là đá lát trong trấn
    expect(ok(0, ["trong_tran"])).toBe(false); // ngoài trấn
    expect(ok(2, ["trong_tran"])).toBe(false);
    expect(growsOk(m, z, 5, 0, ["moi_noi", "trong_tran"])).toBe(true);
    expect(growsOk(m, z, 5, 0, ["co", "trong_tran"])).toBe(false); // nêu loại ô thì loại ô thắng: đá lát không phải cỏ
    expect(ok(5, ["moi_noi"])).toBe(false); // trong trấn mà không có `trong_tran`
  });
  it("`xa_nuoc` VÀ với mọi nhóm (không phải HOẶC): kề nước thì loại, xa nước vẫn phải hợp loại ô", () => {
    expect(ok(4, ["cat"])).toBe(true); // cát (4) kề nước (3)
    expect(ok(4, ["cat", "xa_nuoc"])).toBe(false);
    expect(ok(4, ["moi_noi", "xa_nuoc"])).toBe(false);
    expect(ok(2, ["dat", "bo_duong", "xa_nuoc"])).toBe(false);
    expect(ok(0, ["co", "xa_nuoc"])).toBe(true);
    expect(ok(0, ["cat", "xa_nuoc"])).toBe(false); // xa nước không thay được loại ô
    expect(ok(1, ["co_cao", "bo_duong", "xa_nuoc"])).toBe(true); // kề đường, cách nước hai ô
  });
  it("chế độ vật CHẶN (`blocker`): nhóm loại ô bị bỏ qua (ô đã là cây / đá), nhóm kề ô và vị trí áp như thường", () => {
    // hàng 1: ".T~..R.." ; cây ở cột 1 kề nước (cột 2); đá ở cột 5 xa nước
    const mm = mkMap([".T~..R..", "........"]);
    const zz = buildZones(mm, []);
    const b = (x: number, grows: Grow[]) => growsOk(mm, zz, x, 0, grows, true);
    expect(growsOk(mm, zz, 1, 0, ["moi_noi"])).toBe(false); // không phải chế độ chặn: ô cây không nhận
    expect(b(1, ["co", "ven_nuoc"])).toBe(true); // loại ô `co` bị bỏ qua; kề nước hợp
    expect(b(5, ["co", "ven_nuoc"])).toBe(false); // không kề nước
    expect(b(5, ["moi_noi"])).toBe(true);
    expect(b(5, ["can_da"])).toBe(false); // đá (5) không kề đá khác
    expect(b(5, ["ngoai_tran"])).toBe(true);
    expect(b(1, ["trong_tran"])).toBe(false); // không trong trấn
  });
});

describe("lượt vật chặn tôn trọng `Mọc ở` (nhóm kề ô / vị trí), chốt của A ở #2158", () => {
  const withKinds = (
    mapId: string,
    edit: (kinds: Record<string, unknown>[]) => Record<string, unknown>[],
  ): SceneryCatalog => {
    const raw = sampleRaw(mapId) as { kinds: Record<string, unknown>[]; clusters: unknown[] };
    raw.kinds = edit(raw.kinds);
    raw.clusters = []; // cụm tham chiếu loại đã bỏ
    const r = sanitizeScenery(raw, mapId, DEFAULT_SCENERY_LIMITS);
    if (!r.ok) throw new Error(r.error);
    return r.catalog;
  };
  // rừng 36x36 đặc, ao nước 6x6 ở giữa => cây kề nước tạo vành quanh ao
  const forest = (): SceneryMap => {
    const rows = Array.from({ length: 36 }, (_, y) =>
      Array.from({ length: 36 }, (_, x) =>
        x >= 15 && x < 21 && y >= 15 && y < 21 ? "~" : "T",
      ).join(""),
    );
    return mkMap(rows, { seed: 4 });
  };
  const nearWater = (m: SceneryMap, x: number, y: number): boolean => {
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++)
        if ((dx || dy) && m.tiles[(y + dy) * 36 + x + dx] === T.Water) return true;
    return false;
  };

  it("loài `ven_nuoc` CHỈ xuất hiện ở ô cây kề nước (có loài khác để chọn), và có xuất hiện", () => {
    for (const seed of [1, 2, 3, 4]) {
      const m = forest();
      const m2 = { ...m, def: { ...m.def, seed } } as SceneryMap;
      const set = place(m2);
      const willows = [...set.objects, ...set.floor].filter(
        (p) => p.kind.id === "synthetic.cay.lieu_nuoc",
      );
      expect(willows.length, `seed ${seed}`).toBeGreaterThan(0);
      for (const p of willows)
        expect(nearWater(m2, p.x, p.y), `seed ${seed}: liễu ở (${p.x},${p.y}) không kề nước`).toBe(
          true,
        );
      expect(sceneryViolations(m2, set, syn, "ultra", [])).toEqual([]);
    }
  });

  it("KHÔNG loài nào hợp ô thì dùng cả tập: rừng xa nước chỉ có loài `ven_nuoc` vẫn mọi ô cây đều có hình", () => {
    const only = withKinds("synthetic", (ks) =>
      ks.filter(
        (k) =>
          !String(k.id).includes(".cay.") ||
          String(k.id).endsWith("lieu_nuoc") ||
          (k.w as number) > 1,
      ),
    );
    const m = mkMap(
      Array.from({ length: 20 }, () => "T".repeat(20)),
      { seed: 6 },
    );
    const set = place(m, "ultra", only);
    expect(sceneryViolations(m, set, only, "ultra", [])).toEqual([]); // V2: không "tường tàng hình"
    const smalls = [...set.objects, ...set.floor].filter((p) => p.kind.blocks && p.kind.w === 1);
    expect(smalls.length).toBeGreaterThan(50);
    expect(smalls.every((p) => p.kind.id === "synthetic.cay.lieu_nuoc")).toBe(true);
  });

  it("khuôn nhiều ô cũng theo `Mọc ở`: cổ thụ `ven_nuoc` chỉ đặt khi một ô chân kề nước", () => {
    const cat = withKinds("synthetic", (ks) => [
      ...ks.filter((k) => !String(k.id).includes("co_thu") && !String(k.id).includes("dai_thu")),
      {
        id: "synthetic.cay.co_thu_nuoc",
        blocks: true,
        w: 2,
        d: 2,
        height: 5,
        frames: ["f9"],
        density: "vua",
        grows: ["ven_nuoc"],
        priority: 1,
      },
    ]);
    for (const seed of [1, 2, 3, 4, 5]) {
      const m = forest();
      const m2 = { ...m, def: { ...m.def, seed } } as SceneryMap;
      const set = place(m2, "ultra", cat);
      const bigs = [...set.objects, ...set.floor].filter(
        (p) => p.kind.w === 2 && p.kind.id.endsWith("co_thu_nuoc"),
      );
      for (const p of bigs)
        expect(
          cellsOf(p).some(([x, y]) => nearWater(m2, x, y)),
          `seed ${seed}: cổ thụ ở (${p.x},${p.y}) không kề nước`,
        ).toBe(true);
      expect(sceneryViolations(m2, set, cat, "ultra", [])).toEqual([]);
    }
    // đối chứng: có ít nhất một cổ thụ kề ao ở một hạt giống nào đó
    const any = [1, 2, 3, 4, 5, 6, 7, 8].some((seed) => {
      const m = forest();
      return [...place({ ...m, def: { ...m.def, seed } } as SceneryMap, "ultra", cat).objects].some(
        (p) => p.kind.id.endsWith("co_thu_nuoc"),
      );
    });
    expect(any).toBe(true);
  });

  it("`xa_nuoc` là điều kiện cấm: mọi ô chân cách nước, kể cả khuôn 2x2 và khi có thêm giá trị kề ô khác", () => {
    const dry = withKinds("synthetic", (ks) => [
      ...ks.map((k) =>
        String(k.id).includes(".cay.") && !String(k.id).endsWith("lieu_nuoc")
          ? { ...k, grows: [...(k.grows as string[]), "xa_nuoc"] }
          : k,
      ),
    ]);
    let big = 0;
    for (const seed of [1, 2, 3, 4, 5]) {
      const m = forest();
      const m2 = { ...m, def: { ...m.def, seed } } as SceneryMap;
      const set = place(m2, "ultra", dry);
      for (const p of [...set.objects, ...set.floor]) {
        if (!p.kind.grows.includes("xa_nuoc")) continue;
        if (p.kind.w > 1) big++;
        for (const [x, y] of cellsOf(p))
          expect(nearWater(m2, x, y), `seed ${seed}: ${p.kind.id} ô (${x},${y})`).toBe(false);
      }
      expect(sceneryViolations(m2, set, dry, "ultra", [])).toEqual([]);
    }
    expect(big).toBeGreaterThan(0);
  });

  it("lọc theo `Mọc ở` không đổi vị trí khuôn chặn giữa các bậc (V8)", () => {
    const m = forest();
    const base = blockerFootprints(place(m, "low"));
    for (const tier of TIERS) expect(blockerFootprints(place(m, tier)), tier).toEqual(base);
  });
});

describe("làm thưa và thay khung theo bậc", () => {
  const m = mkMap(
    fill(70, 70, "T").map((r, y) => (y % 9 < 6 ? r : ".".repeat(70))),
    { seed: 21 },
  );
  const sets = Object.fromEntries(TIERS.map((t) => [t, place(m, t)])) as Record<Tier, ScenerySet>;
  const keyOf = (p: PlacedScenery) => `${p.kind.id}@${p.x},${p.y}`;

  it("vật KHÔNG chặn ở bậc thấp là TẬP CON (cùng loại, cùng ô) của bậc cao hơn: làm thưa, không gieo lại", () => {
    const sub = (a: Tier, b: Tier) => {
      const big = new Set(sets[b].floor.filter((p) => !p.kind.blocks).map(keyOf));
      for (const p of sets[a].floor.filter((q) => !q.kind.blocks))
        expect(big.has(keyOf(p)), `${a} ⊄ ${b}: ${keyOf(p)}`).toBe(true);
    };
    sub("low", "mid");
    sub("mid", "high");
    sub("high", "ultra");
    expect(sets.low.floor.length).toBeLessThan(sets.ultra.floor.length);
  });

  it("không loại nào vượt ưu tiên của bậc (vật không chặn bị bỏ, vật chặn thay khung ưu tiên 1 cùng khuôn)", () => {
    for (const tier of TIERS)
      for (const p of [...sets[tier].objects, ...sets[tier].floor])
        expect(p.kind.priority, `${tier} ${p.kind.id}`).toBeLessThanOrEqual(
          TIER_MAX_PRIORITY[tier],
        );
    for (const p of sets.low.objects) expect(p.kind.priority).toBe(1);
  });

  it("lớp xa và hiệu ứng theo bậc: Thấp 1 ảnh xa / 0 hiệu ứng, Vừa+ có hiệu ứng ưu tiên 2", () => {
    expect([sets.low.far.length, sets.low.fx.length]).toEqual([1, 0]);
    expect([sets.mid.far.length, sets.mid.fx.length]).toEqual([2, 1]);
    expect(sets.ultra.far.map((f) => f.id)).toEqual(["synthetic.xa.nui", "synthetic.xa.may"]);
  });
});

describe("`sceneryViolations`: bắt đúng từng loại lỗi (ca âm dựng tay)", () => {
  const m = mkMap(["TT..~~..", "TT..~~..", "........", "...RR...", "...RR...", "........"]);
  const kind = (slug: string) => syn.kinds.find((k) => k.id === `synthetic.${slug}`)!;
  const mk = (slug: string, x: number, y: number, variant = 0): PlacedScenery => ({
    kind: kind(slug),
    x,
    y,
    variant,
    flip: false,
  });
  const set = (objects: PlacedScenery[], floor: PlacedScenery[] = []): ScenerySet => ({
    mapId: "synthetic",
    tier: "ultra",
    objects,
    floor,
    far: [],
    fx: [],
    fingerprint: "",
  });
  const v = (s: ScenerySet, cat = syn, tier: Tier = "ultra") =>
    sceneryViolations(m, s, cat, tier, []);
  const full = (): PlacedScenery[] => [mk("cay.co_thu", 0, 0), mk("canh.da_lon", 3, 3)];

  it("bố cục đúng (cổ thụ phủ 4 ô cây, đá lớn phủ 4 ô đá) không vi phạm", () => {
    expect(v(set([mk("cay.co_thu", 0, 0)], [mk("canh.da_lon", 3, 3)]))).toEqual([]);
  });
  it("V1: vật chặn không nằm trên đúng loại ô chặn", () => {
    expect(v(set([mk("cay.tung", 2, 2), ...full()])).join("\n")).toMatch(
      /V1.*không phải ô chặn T\.Tree/,
    );
    expect(v(set([mk("cay.co_thu", 0, 0)], [mk("canh.da_lon", 0, 0)])).join("\n")).toMatch(
      /V1.*T\.Rock/,
    );
    expect(v(set([mk("cay.co_thu", 7, 5)], [mk("canh.da_lon", 3, 3)])).join("\n")).toMatch(
      /V1.*ngoài bản đồ/,
    );
  });
  it("V2: ô chặn không có khuôn (tường tàng hình) hoặc bị hai khuôn phủ (cây ma)", () => {
    expect(v(set([], [mk("canh.da_lon", 3, 3)])).join("\n")).toMatch(
      /V2 ô chặn \(0,0\) không có khuôn nào phủ/,
    );
    expect(
      v(set([mk("cay.co_thu", 0, 0), mk("cay.tung", 0, 0)], [mk("canh.da_lon", 3, 3)])).join("\n"),
    ).toMatch(/V2.*2 khuôn chặn phủ/);
  });
  it("V3: vật không chặn trên ô chặn / trên nước (không `nuoc`) / sai Mọc ở", () => {
    expect(v(set(full(), [mk("tham.co_xanh", 0, 0)])).join("\n")).toMatch(/V3.*nằm trên ô chặn/);
    expect(v(set(full(), [mk("tham.co_xanh", 4, 0)])).join("\n")).toMatch(/V3.*trên nước/);
    expect(v(set(full(), [mk("tham.sen", 4, 0)])).join("\n")).not.toMatch(/V3.*trên nước/); // sen có `nuoc`
    expect(v(set(full(), [mk("tham.hoa", 3, 5)])).join("\n")).toBe(""); // hợp lệ
    expect(v(set(full(), [mk("tham.sen", 3, 5)])).join("\n")).toMatch(/V3.*Mọc ở/);
  });
  it("V3: vật không chặn cao >= 3 bị cấm (catalog hỏng đưa vào kiểm)", () => {
    const tall = { ...kind("canh.bia"), height: 3 };
    const s = set(full(), [{ kind: tall, x: 1, y: 5, variant: 0, flip: false }]);
    expect(v(s).join("\n")).toMatch(/V3.*cao 3/);
  });
  it("V4: hai khuôn chồng nhau", () => {
    expect(v(set(full(), [mk("tham.co_xanh", 2, 5), mk("tham.hoa", 2, 5)])).join("\n")).toMatch(
      /V4.*2 khuôn chồng/,
    );
  });
  it("V5: biến thể ngoài khoảng; catalog thiếu khuôn ưu tiên 1 / thiếu cây 1x1 mặc định", () => {
    expect(v(set(full(), [mk("tham.hoa", 2, 5, 7)])).join("\n")).toMatch(/V5.*biến thể 7/);
    const noP1: SceneryCatalog = {
      ...syn,
      kinds: syn.kinds.map((k) =>
        k.id === "synthetic.cay.co_thu" ? { ...k, priority: 2 as const } : k,
      ),
    };
    expect(v(set(full()), noP1).join("\n")).toMatch(
      /V5 catalog: khuôn cay\|1\|2x2 không có loại ưu tiên 1/,
    );
    const noDefault: SceneryCatalog = {
      ...syn,
      kinds: syn.kinds.filter((k) => !(k.group === "cay" && k.w === 1 && k.blocks)),
    };
    expect(v(set(full()), noDefault).join("\n")).toMatch(/V5 catalog: thiếu cây 1x1 ưu tiên 1/);
  });
  it("V6: ba vật chặn 1x1 giống hệt liền nhau (bản đồ hàng cây)", () => {
    const row = mkMap(["TTTTT"]);
    const t = (x: number, vv: number) => ({
      kind: kind("cay.tung"),
      x,
      y: 0,
      variant: vv,
      flip: false,
    });
    const l = { kind: kind("cay.lieu"), x: 4, y: 0, variant: 1, flip: false };
    const bad = sceneryViolations(
      row,
      set([t(0, 0), t(1, 0), t(2, 0), t(3, 1), l]),
      syn,
      "ultra",
      [],
    );
    expect(bad.join("\n")).toMatch(/V6 hàng 0: 3 vật giống hệt/);
    const good = sceneryViolations(
      row,
      set([t(0, 0), t(1, 0), t(2, 1), t(3, 0), l]),
      syn,
      "ultra",
      [],
    );
    expect(good.filter((s) => s.startsWith("V6"))).toEqual([]);
  });
  it("V7: quá trần số sprite của bậc; vật không chặn ưu tiên 3 ở bậc Thấp", () => {
    const many = Array.from({ length: 2601 }, (_, i) => mk("cay.tung", 0, 0, i % 2));
    expect(v(set(many), syn, "low").join("\n")).toMatch(/V7 2601 sprite ở bậc low > trần 2600/);
    expect(v(set(full(), [mk("tham.duong_xi", 3, 5)]), syn, "low").join("\n")).toMatch(
      /V7.*ưu tiên 3 không được có ở bậc low/,
    );
  });
  it("tối đa 40 thông báo (lỗi lặp không làm tràn)", () => {
    const many = Array.from({ length: 500 }, () => mk("cay.tung", 2, 2));
    expect(v(set(many)).length).toBeLessThanOrEqual(40);
  });
});

describe("D2 của A (#2155): mã rải chỉ dùng số nguyên và + - * /", () => {
  const dir = fileURLToPath(new URL(".", import.meta.url));
  const files = fs
    .readdirSync(dir)
    .filter(
      (f) => /^scenery-[a-z-]+\.ts$/.test(f) && !f.includes("test") && !f.includes("fixture"),
    );
  it("có tệp nguồn để quét", () => expect(files.length).toBeGreaterThanOrEqual(4));
  it.each(files)(
    "%s không dùng Math.random / lượng giác / hypot / sqrt / pow / exp / log / Date",
    (f) => {
      const src = fs
        .readFileSync(`${dir}${f}`, "utf-8")
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .replace(/\/\/.*$/gm, "");
      expect(src).not.toMatch(
        /Math\.(random|sin|cos|tan|atan2?|asin|acos|hypot|sqrt|cbrt|pow|exp|log\d*)\b/,
      );
      expect(src).not.toMatch(/\b(Date\.now|performance\.now|new Date)\b/);
    },
  );
  it("không import hằng / hàm bản đồ toàn cục (chỉ nhận bản đồ qua tham số)", () => {
    for (const f of files) {
      const src = fs.readFileSync(`${dir}${f}`, "utf-8");
      expect(src, f).not.toMatch(
        /\b(DEFAULT_MAP|TOWN_PX|WORLD_W|MAP_TILES|tileAt|moveWithCollision|inTown|dangerAt)\b(?!_ID)/,
      );
      expect(src, f).not.toMatch(/\bgetMap\(/);
    }
  });
});

describe("hợp đồng với catalog thật: tệp qua sanitizeScenery rồi rải được", () => {
  it("catalog mẫu của một bản đồ KHÁC id vẫn rải được (id lấy từ catalog, không từ hằng)", () => {
    const raw = sampleRaw("lac_ha");
    const r = sanitizeScenery(raw, "lac_ha", DEFAULT_SCENERY_LIMITS);
    expect(r.ok).toBe(true);
    if (r.ok) {
      const map = getMap("lac_ha")!;
      expect(
        placeScenery(map, r.catalog, "mid", npcSpotsOf("lac_ha")).objects.length,
      ).toBeGreaterThan(500);
    }
  });
});
