// Bộ chuyển đổi MỎNG `scenery.json` -> catalog (src/gfx/scenery/scenery-pack.ts, L1b; test nằm ở scripts/ vì dùng bộ dựng .mjs, ngoài phạm vi tsc của src/): client không chứa `sanitizeScenery`, nên ở đây (a) ĐỐI CHIẾU từng trường với
// `sanitizeScenery` trên đầu ra THẬT của bộ dựng (hai đường phải ra cùng một catalog), (b) tệp hỏng không bao giờ làm ném lỗi.
import { describe, expect, it } from "vitest";
import { T, getMap } from "@tien-gioi/shared";
import { adoptTiledMapFiles } from "@tien-gioi/shared/src/map-files";
import { visualPackPaths } from "../src/gfx/map-visual";
import { sceneryViolations } from "../src/gfx/scenery/scenery-check";
import { npcSpotsOf, placeScenery } from "../src/gfx/scenery/scenery-place";
import { fixtureMd } from "./canh-quan-fixture";
import { buildSceneryJson, parseCanhQuanMd } from "./canh-quan-md.mjs";
import { sanitizeScenery } from "../src/gfx/scenery/scenery-data";
import {
  DRAWABLE_GROUPS,
  sceneryFromPackJson,
  sceneryPackPath,
} from "../src/gfx/scenery/scenery-pack";
import { DEFAULT_SCENERY_LIMITS, type SceneryCatalog } from "../src/gfx/scenery/scenery-types";
import { blockingScenes, frameInsideImage, treeSpriteOf } from "../src/gfx/scenery/scenery-sprite";

adoptTiledMapFiles();
const ALL_GROUPS = ["cay", "tham", "canh"] as const;
const json = (id: string, edit?: (s: string) => string) =>
  JSON.parse(JSON.stringify(buildSceneryJson(id, parseCanhQuanMd(fixtureMd(id, edit)))));

/** Hình thức so sánh được (Map -> mảng) của catalog. */
const plain = (c: SceneryCatalog) => ({
  mapId: c.mapId,
  frames: [...c.frames.entries()],
  kinds: c.kinds,
  clusters: c.clusters,
  far: c.far,
  fx: c.fx,
});

describe("đối chiếu với sanitizeScenery trên đầu ra thật của bộ dựng", () => {
  const variants: [string, (s: string) => string][] = [
    ["md mẫu", (s) => s],
    [
      "3 biến thể + Mọc ở nhiều giá trị",
      (s) => s.replace("| 2: xanh, sẫm |", "| 3: xanh, sẫm, vàng |"),
    ],
    // Ưu tiên 1 (cột cuối trước Ghi chú): khuôn chặn 2x2 mà không có dòng Ưu tiên 1 bị bộ dựng từ chối (catalog đóng)
    [
      "đá chặn 2x2",
      (s) =>
        s.replace(
          "| bia | 1x1 | 2 | khong | hiem | trong_tran | 2 |",
          "| bia | 2x2 | 3 | co | hiem | trong_tran | 1 |",
        ),
    ],
  ];
  for (const [name, edit] of variants)
    it(`${name}: cùng catalog với sanitizeScenery (từng trường, kể cả thứ tự)`, () => {
      const raw = json("lac_ha", edit);
      const want = sanitizeScenery(raw, "lac_ha", DEFAULT_SCENERY_LIMITS);
      expect(want.ok).toBe(true);
      const got = sceneryFromPackJson(raw, "lac_ha", ALL_GROUPS);
      expect(got).not.toBeNull();
      expect(plain(got!.catalog)).toEqual(plain((want as { catalog: SceneryCatalog }).catalog));
    });

  it("`looks` đi theo id loại cây (màu + phóng); thảm / cảnh không có", () => {
    const got = sceneryFromPackJson(json("lac_ha"), "lac_ha")!;
    expect([...got.looks.keys()].sort()).toEqual(
      ["dai_thu", "dao", "co_thu", "kho", "tung"].map((s) => `lac_ha.cay.${s}`).sort(),
    );
    expect(got.looks.get("lac_ha.cay.co_thu")).toEqual({ scale: 1.5, tints: [0xffffff, 0xd0e8c0] });
    expect(got.looks.get("lac_ha.cay.dai_thu")!.scale).toBe(2);
  });

  it("khoá lạ KHÔNG lọt vào catalog (loại, khung, cụm); `group` lấy từ id", () => {
    const raw = json("lac_ha");
    raw.kinds[0].evil = 1;
    raw.frames.tg_tree.evil = 1;
    raw.clusters[0].evil = 1;
    const got = sceneryFromPackJson(raw, "lac_ha", ALL_GROUPS)!;
    expect(Object.keys(got.catalog.kinds[0]!).sort()).toEqual(
      [
        "blocks",
        "d",
        "density",
        "frames",
        "grows",
        "group",
        "height",
        "id",
        "priority",
        "w",
      ].sort(),
    );
    expect(Object.keys(got.catalog.frames.get("tg_tree")!).sort()).toEqual([
      "ax",
      "ay",
      "h",
      "w",
      "x",
      "y",
    ]);
    expect(Object.keys(got.catalog.clusters[0]!)).not.toContain("evil");
    expect(got.catalog.kinds.map((k) => k.group)).toEqual(
      raw.kinds.map((k: { id: string }) => k.id.split(".")[1]),
    );
  });

  it("tên khung `__proto__` / `constructor` là khoá thường của Map, không đụng nguyên mẫu", () => {
    const raw = json("lac_ha");
    Object.defineProperty(raw.frames, "__proto__", {
      value: { x: 0, y: 0, w: 1, h: 1 },
      enumerable: true,
      configurable: true,
      writable: true,
    });
    const got = sceneryFromPackJson(raw, "lac_ha");
    expect(got === null || got.catalog.frames instanceof Map).toBe(true);
    expect(({} as Record<string, unknown>).x).toBeUndefined();
  });
});

describe("chỉ nạp loại ĐÃ CÓ HÌNH (mặc định: cây)", () => {
  it("đường dẫn cùng thư mục gói với visual.json; nhóm vẽ được mặc định là cây", () => {
    expect(sceneryPackPath("lac_ha")).toBe("map-lac_ha/scenery.json");
    expect(
      visualPackPaths("lac_ha", "tileset_world.png")!.json.replace("visual.json", "scenery.json"),
    ).toBe(sceneryPackPath("lac_ha"));
    expect([...DRAWABLE_GROUPS]).toEqual(["cay", "canh", "tham"]);
  });

  it("mặc định chỉ còn loại cây (thảm / cảnh bỏ), looks chỉ của loại còn lại, khung giữ nguyên", () => {
    const raw = json("lac_ha");
    expect(raw.kinds.some((k: { id: string }) => k.id.includes(".tham."))).toBe(true);
    expect(raw.kinds.some((k: { id: string }) => k.id.includes(".canh."))).toBe(true);
    const got = sceneryFromPackJson(raw, "lac_ha")!;
    expect(got.catalog.kinds).toHaveLength(5);
    expect(got.catalog.kinds.every((k) => k.group === "cay")).toBe(true);
    expect(got.catalog.kinds.every((k) => k.blocks)).toBe(true);
    expect([...got.looks.keys()].every((id) => id.includes(".cay."))).toBe(true);
    expect([...got.catalog.frames.keys()]).toEqual(["tg_tree"]);
  });

  it("truyền đủ nhóm thì giữ cả thảm / cảnh (mở rộng khi có hình)", () => {
    const got = sceneryFromPackJson(json("lac_ha"), "lac_ha", ALL_GROUPS)!;
    expect(got.catalog.kinds).toHaveLength(11);
  });

  it("cụm: bỏ thành viên không còn, cụm hết thành viên thì bỏ cả cụm", () => {
    const mixed = json("lac_ha", (s) =>
      s.replace("lac_ha.cay.tung; lac_ha.cay.dao", "lac_ha.cay.tung; lac_ha.tham.co"),
    );
    const g1 = sceneryFromPackJson(mixed, "lac_ha")!;
    expect(g1.catalog.clusters).toHaveLength(1);
    expect(g1.catalog.clusters[0]!.members).toEqual(["lac_ha.cay.tung"]);
    const onlyTham = json("lac_ha", (s) =>
      s.replace("lac_ha.cay.tung; lac_ha.cay.dao", "lac_ha.tham.co; lac_ha.tham.hoa"),
    );
    expect(sceneryFromPackJson(onlyTham, "lac_ha")!.catalog.clusters).toEqual([]);
    // đủ nhóm thì cụm giữ nguyên thành viên
    expect(
      sceneryFromPackJson(onlyTham, "lac_ha", ALL_GROUPS)!.catalog.clusters[0]!.members,
    ).toEqual(["lac_ha.tham.co", "lac_ha.tham.hoa"]);
  });

  for (const id of ["lac_ha", "kiem_trach"])
    it(`${id}: catalog MẶC ĐỊNH (cây) rải 4 bậc sạch V1-V9 với groups ["cay"] và phủ ĐÚNG số ô T.Tree`, () => {
      const cat = sceneryFromPackJson(json(id), id)!.catalog;
      const map = getMap(id)!;
      const npcs = npcSpotsOf(id);
      let treeCells = 0;
      for (const t of map.tiles) if (t === T.Tree) treeCells++;
      for (const tier of ["low", "mid", "high", "ultra"] as const) {
        const set = placeScenery(map, cat, tier, npcs);
        expect(
          sceneryViolations(map, set, cat, tier, npcs, { groups: ["cay"] }),
          `${id}/${tier}`,
        ).toEqual([]);
        // đúng điều kiện `applyScenery`: các khuôn cây phủ ĐÚNG số ô cây (không thừa, không thiếu)
        const covered = set.objects.reduce((n, p) => n + p.kind.w * p.kind.d, 0);
        expect(covered, `${id}/${tier}`).toBe(treeCells);
        expect(set.objects.every((p) => p.kind.group === "cay")).toBe(true);
      }
    });
});

describe("gói CÓ khung thật của tờ cảnh quan (L4): bộ chuyển đổi -> bộ rải -> hình của từng cây", () => {
  /** Mô phỏng đầu ra của bộ dựng khi có bảng khung tờ: mỗi biến thể của mỗi cây một khung thật (y >= 504 = tờ nối dưới tileset gốc), bỏ `looks` của cây. */
  const withRealFrames = (id: string) => {
    const raw = json(id);
    let n = 0;
    for (const k of raw.kinds as { id: string; frames: string[] }[]) {
      if (!k.id.includes(".cay.")) continue;
      k.frames = k.frames.map((_, v) => {
        const name = `${k.id.replace(/\./g, "_")}_${v}`;
        raw.frames[name] = {
          x: 2 + (n % 11) * 34,
          y: 504 + 2 + Math.floor(n / 11) * 66,
          w: 32,
          h: 48,
          ax: 16,
          ay: 48,
        };
        n++;
        return name;
      });
      delete raw.looks[k.id];
    }
    return raw;
  };

  it("sanitizeScenery và bộ chuyển đổi mỏng ra CÙNG catalog; khung thật giữ nguyên toạ độ và neo; `looks` rỗng", () => {
    const raw = withRealFrames("lac_ha");
    const want = sanitizeScenery(raw, "lac_ha", DEFAULT_SCENERY_LIMITS);
    expect(want.ok, want.ok ? "" : want.error).toBe(true);
    const got = sceneryFromPackJson(raw, "lac_ha", ALL_GROUPS)!;
    expect(plain(got.catalog)).toEqual(plain((want as { catalog: SceneryCatalog }).catalog));
    expect(got.catalog.frames.get("lac_ha_cay_tung_1")).toEqual(raw.frames["lac_ha_cay_tung_1"]);
    expect(got.looks.size).toBe(0);
  });

  for (const id of ["lac_ha", "kiem_trach"])
    it(`${id}: rải 4 bậc, MỌI cây vẽ bằng khung thật (đúng khung của biến thể, trong ảnh tileset đã nối tờ), vẫn phủ đúng số ô T.Tree`, () => {
      const raw = withRealFrames(id);
      const cat = sceneryFromPackJson(raw, id)!.catalog;
      const map = getMap(id)!;
      const npcs = npcSpotsOf(id);
      let treeCells = 0;
      for (const t of map.tiles) if (t === T.Tree) treeCells++;
      for (const tier of ["low", "mid", "high", "ultra"] as const) {
        const set = placeScenery(map, cat, tier, npcs);
        expect(
          set.objects.reduce((n, p) => n + p.kind.w * p.kind.d, 0),
          `${id}/${tier}`,
        ).toBe(treeCells);
        for (const p of set.objects) {
          const sp = treeSpriteOf(p.kind, p.variant, cat.frames, undefined);
          const want = p.kind.frames[p.variant]!;
          expect(sp.real?.key, `${id}/${tier} ${p.kind.id}#${p.variant}`).toBe(`sc:${want}`);
          expect(sp.real!.rect).toEqual(cat.frames.get(want));
          // ảnh gộp: tileset gốc 396 x 504 + tờ; một ảnh còn là bản CŨ (chưa nối tờ) thì khung thật tràn ra ngoài và bị từ chối
          expect(frameInsideImage(sp.real!.rect, 396, 1008)).toBe(true);
          expect(frameInsideImage(sp.real!.rect, 396, 504)).toBe(false);
        }
      }
    });

  it("gói CHƯA có tờ (khung tạm + looks): mọi cây vẫn vẽ như L2 (không khung thật)", () => {
    const raw = json("lac_ha");
    const got = sceneryFromPackJson(raw, "lac_ha")!;
    const set = placeScenery(getMap("lac_ha")!, got.catalog, "mid", npcSpotsOf("lac_ha"));
    for (const p of set.objects) {
      const sp = treeSpriteOf(p.kind, p.variant, got.catalog.frames, got.looks.get(p.kind.id));
      expect(sp.real).toBeNull();
      expect([sp.originX, sp.originY]).toEqual([0.5, 1]);
    }
  });
});

describe("`cells` của khung cảnh chặn nhiều ô (lát 3b-3) đi từ gói vào catalog", () => {
  it("bộ chuyển đổi mỏng chép mảng `cells` (bản sao, không giữ tham chiếu); khung không có `cells` hoặc `cells` không phải mảng thì không có thuộc tính", () => {
    const raw = json("lac_ha");
    raw.frames["lac_ha_cay_dao_0"] = {
      x: 2,
      y: 600,
      w: 32,
      h: 32,
      ax: 16,
      ay: 32,
      cells: [641, 642, 643, 644],
    };
    raw.frames["lac_ha_cay_hong_0"] = { x: 2, y: 640, w: 32, h: 32, cells: "bậy" };
    raw.frames["lac_ha_cay_tran_0"] = { x: 2, y: 680, w: 32, h: 32 };
    const got = sceneryFromPackJson(raw, "lac_ha", ALL_GROUPS)!;
    expect(got.catalog.frames.get("lac_ha_cay_dao_0")!.cells).toEqual([641, 642, 643, 644]);
    raw.frames["lac_ha_cay_dao_0"].cells[0] = 0;
    expect(got.catalog.frames.get("lac_ha_cay_dao_0")!.cells).toEqual([641, 642, 643, 644]);
    expect(got.catalog.frames.get("lac_ha_cay_hong_0")).not.toHaveProperty("cells");
    expect(got.catalog.frames.get("lac_ha_cay_tran_0")).not.toHaveProperty("cells");
  });
});

describe("thảm 1x1 có khung thật (lát 3b-2): nạp thành loại vẽ được, vẽ bằng Ô lớp decor", () => {
  type RawKind = { id: string; blocks: boolean; w: number; d: number; frames: string[] };
  /** Gói mô phỏng đầu ra bộ dựng có bảng khung CHO THẢM: mỗi biến thể một khung 16 x 16 trên lưới (neo (8, 16), hàng 28 của ảnh đã nối). `only` giới hạn ở vài loại. */
  const withRealTham = (id: string, only?: readonly string[]) => {
    const raw = json(id);
    let n = 0;
    for (const k of raw.kinds as RawKind[]) {
      if (!k.id.includes(".tham.") || (only && !only.includes(k.id))) continue;
      k.frames = k.frames.map((_, v) => {
        const name = `${k.id.replace(/\./g, "_")}_${v}`;
        raw.frames[name] = { x: 1 + 18 * n, y: 505, w: 16, h: 16, ax: 8, ay: 16 };
        n++;
        return name;
      });
    }
    return raw;
  };

  it("mặc định nạp thảm 1x1 có khung THẬT (cả hai loại thảm của md mẫu); gói chưa có khung thật thì thảm bị bỏ như trước", () => {
    const got = sceneryFromPackJson(withRealTham("lac_ha"), "lac_ha")!;
    expect(got.catalog.kinds.filter((k) => k.group === "tham").map((k) => k.id)).toEqual([
      "lac_ha.tham.co",
      "lac_ha.tham.hoa",
    ]);
    expect(got.catalog.kinds.every((k) => k.group !== "tham" || !k.blocks)).toBe(true);
    const none = sceneryFromPackJson(json("lac_ha"), "lac_ha")!;
    expect(none.catalog.kinds.some((k) => k.group === "tham")).toBe(false);
  });

  it("thảm có chân khác 1x1, hoặc một khung trỏ tới tên không có trong bảng, bị bỏ cả loại (không có đường Image cho thảm)", () => {
    const wide = withRealTham("lac_ha");
    (wide.kinds as RawKind[]).find((k) => k.id === "lac_ha.tham.hoa")!.w = 2;
    const got = sceneryFromPackJson(wide, "lac_ha")!;
    expect(got.catalog.kinds.filter((k) => k.group === "tham").map((k) => k.id)).toEqual([
      "lac_ha.tham.co",
    ]);
    // tệp hỏng đánh dấu thảm là vật CHẶN (dữ liệu hợp lệ thì thảm luôn không chặn): bỏ, không vẽ vật chặn bằng đường của thảm
    const blocking = withRealTham("lac_ha");
    (blocking.kinds as RawKind[]).find((k) => k.id === "lac_ha.tham.co")!.blocks = true;
    const got3 = sceneryFromPackJson(blocking, "lac_ha")!;
    expect(got3.catalog.kinds.filter((k) => k.group === "tham").map((k) => k.id)).toEqual([
      "lac_ha.tham.hoa",
    ]);
    const miss = withRealTham("lac_ha");
    delete miss.frames["lac_ha_tham_co_1"];
    const got2 = sceneryFromPackJson(miss, "lac_ha")!;
    expect(got2.catalog.kinds.filter((k) => k.group === "tham").map((k) => k.id)).toEqual([
      "lac_ha.tham.hoa",
    ]);
  });

  it("rải 4 bậc cùng thảm: V1-V9 sạch (cây + thảm), mọi thảm là vật KHÔNG chặn nằm ở `floor`, bố cục CÂY và ĐÁ không đổi khi nạp thêm thảm", () => {
    const id = "lac_ha";
    const map = getMap(id)!;
    const npcs = npcSpotsOf(id);
    const withTham = sceneryFromPackJson(withRealTham(id), id)!.catalog;
    const without = sceneryFromPackJson(json(id), id)!.catalog;
    for (const tier of ["low", "mid", "high", "ultra"] as const) {
      const a = placeScenery(map, withTham, tier, npcs);
      const b = placeScenery(map, without, tier, npcs);
      expect(
        sceneryViolations(map, a, withTham, tier, npcs, { groups: ["cay", "tham"] }),
        `${id}/${tier}`,
      ).toEqual([]);
      const key = (p: { kind: { id: string }; x: number; y: number; variant: number }) =>
        `${p.kind.id}@${p.x},${p.y}:${p.variant}`;
      expect(a.objects.map(key), `${id}/${tier}: cây (objects)`).toEqual(b.objects.map(key));
      expect(
        a.floor.filter((p) => p.kind.group !== "tham").map(key),
        `${id}/${tier}: vật chặn thấp`,
      ).toEqual(b.floor.map(key));
      const tham = a.floor.filter((p) => p.kind.group === "tham");
      expect(tham.length, `${id}/${tier}`).toBeGreaterThan(0);
      for (const p of tham) expect(p.kind.blocks).toBe(false);
    }
  });
});

describe("cảnh CHẶN có khung thật (lát 3a): đá nền + đá tảng thay đúng số ô T.Rock", () => {
  type RawKind = { id: string; blocks: boolean; frames: string[] };
  /** Gói mô phỏng đầu ra bộ dựng có bảng khung CHO CẢNH CHẶN (cây vẫn hình tạm): mỗi cảnh chặn một khung 16 x 16 (neo (8, 16)) nằm trong tờ nối dưới tileset. `only` giới hạn ở vài loại. */
  const withRealRocks = (id: string, only?: readonly string[]) => {
    const raw = json(id);
    let n = 0;
    for (const k of raw.kinds as RawKind[]) {
      if (!k.id.includes(".canh.") || !k.blocks || (only && !only.includes(k.id))) continue;
      k.frames = k.frames.map((_, v) => {
        const name = `${k.id.replace(/\./g, "_")}_${v}`;
        raw.frames[name] = { x: 2 + 18 * n, y: 600, w: 16, h: 16, ax: 8, ay: 16 };
        n++;
        return name;
      });
    }
    return raw;
  };
  const rockCellsOf = (id: string): number => {
    let n = 0;
    for (const t of getMap(id)!.tiles) if (t === T.Rock) n++;
    return n;
  };

  it("mặc định chỉ nạp cảnh CHẶN có khung THẬT: cây + ba đá (da_a / da_b / da_c); bia (không chặn) và cảnh còn khung tạm bị bỏ", () => {
    const got = sceneryFromPackJson(withRealRocks("lac_ha"), "lac_ha")!;
    expect(got.catalog.kinds.map((k) => k.id).sort()).toEqual(
      [
        "lac_ha.cay.dai_thu",
        "lac_ha.cay.co_thu",
        "lac_ha.cay.dao",
        "lac_ha.cay.kho",
        "lac_ha.cay.tung",
        "lac_ha.canh.da_a",
        "lac_ha.canh.da_b",
        "lac_ha.canh.da_c",
      ].sort(),
    );
    expect(got.catalog.kinds.some((k) => k.id === "lac_ha.canh.bia")).toBe(false);
    expect(got.looks.size).toBe(5); // `looks` vẫn chỉ của cây (hình tạm)
  });

  it("gói CHƯA có khung thật cho cảnh (khung tạm `tg_tree`): cảnh chặn bị bỏ (đá giữ ô mặc định, không bao giờ vẽ cái cây thay tảng đá)", () => {
    const got = sceneryFromPackJson(json("lac_ha"), "lac_ha")!;
    expect(got.catalog.kinds.every((k) => k.group === "cay")).toBe(true);
  });

  it("chỉ MỘT phần cảnh chặn có khung thật: chỉ phần đó được nạp; tên khung không có trong `frames` thì bỏ cả loại", () => {
    const part = sceneryFromPackJson(withRealRocks("lac_ha", ["lac_ha.canh.da_a"]), "lac_ha")!;
    expect(part.catalog.kinds.filter((k) => k.group === "canh").map((k) => k.id)).toEqual([
      "lac_ha.canh.da_a",
    ]);
    const raw = withRealRocks("lac_ha");
    delete raw.frames["lac_ha_canh_da_b_0"]; // loại da_b trỏ tới khung không có
    const miss = sceneryFromPackJson(raw, "lac_ha")!;
    expect(miss.catalog.kinds.some((k) => k.id === "lac_ha.canh.da_b")).toBe(false);
    expect(miss.catalog.kinds.some((k) => k.id === "lac_ha.canh.da_a")).toBe(true);
  });

  for (const id of ["lac_ha", "kiem_trach"])
    it(`${id}: rải 4 bậc, các khuôn cảnh chặn phủ ĐÚNG số ô T.Rock, V1-V9 sạch (cây + đá), mọi đá ra khung thật neo đáy ô (không lùi 3 px)`, () => {
      const cat = sceneryFromPackJson(withRealRocks(id), id)!.catalog;
      const map = getMap(id)!;
      const npcs = npcSpotsOf(id);
      const rockCells = rockCellsOf(id);
      expect(rockCells).toBeGreaterThan(0);
      for (const tier of ["low", "mid", "high", "ultra"] as const) {
        const set = placeScenery(map, cat, tier, npcs);
        expect(
          sceneryViolations(map, set, cat, tier, npcs, { groups: ["cay", "canh"] }),
          `${id}/${tier}`,
        ).toEqual([]);
        const rocks = blockingScenes(set);
        expect(
          rocks.reduce((n, p) => n + p.kind.w * p.kind.d, 0),
          `${id}/${tier}`,
        ).toBe(rockCells);
        // không vật nào ngoài cây + cảnh chặn lọt vào kết quả rải (thảm / cảnh không chặn bị bỏ từ bộ chuyển đổi)
        for (const p of [...set.objects, ...set.floor])
          expect(p.kind.group === "cay" || (p.kind.group === "canh" && p.kind.blocks)).toBe(true);
        for (const p of rocks) {
          const sp = treeSpriteOf(p.kind, p.variant, cat.frames, undefined);
          expect(sp.real?.key, `${id}/${tier} ${p.kind.id}`).toBe(`sc:${p.kind.frames[p.variant]}`);
          expect(sp.baseInset).toBe(0);
          expect(frameInsideImage(sp.real!.rect, 396, 1008)).toBe(true);
          expect(frameInsideImage(sp.real!.rect, 396, 504)).toBe(false);
        }
      }
    });

  it("cây vẫn phủ đúng số ô T.Tree khi cảnh chặn cùng có mặt (bố cục cây không phụ thuộc cảnh chặn nạp thêm)", () => {
    const id = "lac_ha";
    const map = getMap(id)!;
    const npcs = npcSpotsOf(id);
    const only = sceneryFromPackJson(json(id), id)!.catalog;
    const both = sceneryFromPackJson(withRealRocks(id), id)!.catalog;
    const trees = (cat: SceneryCatalog) =>
      placeScenery(map, cat, "high", npcs)
        .objects.filter((p) => p.kind.group === "cay")
        .map((p) => `${p.kind.id}@${p.x},${p.y}:${p.variant}`)
        .join("|");
    expect(trees(both)).toBe(trees(only));
  });
});

describe("tệp hỏng: trả null hoặc dữ liệu, KHÔNG BAO GIỜ ném lỗi", () => {
  const bad: [string, unknown][] = [
    ["null", null],
    ["số", 5],
    ["chuỗi", "x"],
    ["mảng", []],
    ["rỗng", {}],
    ["version sai", { ...json("lac_ha"), version: 2 }],
    ["mapId khác bản đồ", { ...json("lac_ha"), mapId: "han_van" }],
    ["frames không phải đối tượng", { ...json("lac_ha"), frames: [] }],
    ["kinds không phải mảng", { ...json("lac_ha"), kinds: {} }],
    ["một loại là null", { ...json("lac_ha"), kinds: [null] }],
    ["loại thiếu id", { ...json("lac_ha"), kinds: [{}] }],
    ["một khung là số", { ...json("lac_ha"), frames: { a: 3 } }],
    [
      "loại có frames là số (trải mảng sẽ ném lỗi)",
      { ...json("lac_ha"), kinds: [{ id: "lac_ha.cay.a", frames: 7, grows: [] }] },
    ],
    [
      "loại có grows là null",
      { ...json("lac_ha"), kinds: [{ id: "lac_ha.cay.a", frames: [], grows: null }] },
    ],
    ["cụm là null", { ...json("lac_ha"), clusters: [null] }],
    ["cụm có members là số", { ...json("lac_ha"), clusters: [{ id: "lac_ha.cum.a", members: 3 }] }],
    ["lớp xa là null", { ...json("lac_ha"), far: [null] }],
    ["hiệu ứng là null", { ...json("lac_ha"), fx: [null] }],
    [
      "looks của loại cây có tints là số",
      { ...json("lac_ha"), looks: { "lac_ha.cay.tung": { scale: 1, tints: 5 } } },
    ],
  ];
  it.each(bad)("%s -> null", (_n, raw) => {
    expect(sceneryFromPackJson(raw, "lac_ha")).toBeNull();
  });

  it("làm hỏng NGẪU NHIÊN (tất định) 400 lần: không ném lỗi, kết quả là null hoặc đối tượng", () => {
    // mulberry32: bit thấp cũng ngẫu nhiên (LCG `seed % n` với n nhỏ lặp chu kỳ ngắn: bản đầu không bao giờ chạm ca ném lỗi)
    let a = 0x9e3779b9;
    const rnd = (n: number) => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return (((t ^ (t >>> 14)) >>> 0) % n) | 0;
    };
    const base = json("lac_ha");
    const junk: unknown[] = [null, 7, "x", [], {}, true, -1, 1e9];
    for (let i = 0; i < 400; i++) {
      const raw = JSON.parse(JSON.stringify(base));
      // đi xuống ngẫu nhiên 1..3 bậc rồi thay một giá trị bằng rác hoặc xoá khoá
      let node: Record<string, unknown> | unknown[] = raw;
      const depth = 1 + rnd(3);
      for (let d = 0; d < depth; d++) {
        const keys = Object.keys(node);
        const key = keys[rnd(keys.length)]!;
        const next = (node as Record<string, unknown>)[key];
        if (d === depth - 1 || typeof next !== "object" || next === null) {
          if (rnd(2) === 0) delete (node as Record<string, unknown>)[key];
          else (node as Record<string, unknown>)[key] = junk[rnd(junk.length)];
          break;
        }
        node = next as Record<string, unknown>;
      }
      expect(() => sceneryFromPackJson(raw, "lac_ha"), `lượt ${i}`).not.toThrow();
    }
  });
});
