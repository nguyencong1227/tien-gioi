// Đá 1x1 vẽ bằng Ô lớp `decor` (lát 3b của L4, #2141): `gridGidOfFrame` / `planRocks` (`scenery-tile.ts`) + đối chiếu với gói THẬT và bảng khung của Dev I.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  NUDGE_GAP,
  NUDGE_MAX,
  gridGidOfFrame,
  nudgeTiles,
  planFloorTiles,
  planRocks,
  spriteObjects,
  tileGridOf,
  type GridTile,
  type TileGrid,
} from "./scenery-tile";
import { sceneryFromPackJson } from "./scenery-pack";
import { blockingScenes } from "./scenery-sprite";
import type { PlacedScenery, SceneryFrame, SceneryKind, ScenerySet } from "./scenery-types";
import { getMap, T } from "@tien-gioi/shared";
import { adoptTiledMapFiles } from "@tien-gioi/shared/src/map-files";
import { hash01 } from "../map-decor";
import { npcSpotsOf, placeScenery } from "./scenery-place";

/** Tileset thật của gói: firstgid 10, 22 cột, lề 1, khe 2, ảnh đã nối 396 x 676. */
const GRID: TileGrid = {
  firstgid: 10,
  columns: 22,
  baseRows: 28, // 616 ô gốc / 22 cột
  margin: 1,
  spacing: 2,
  imageW: 396,
  imageH: 676,
};
const cell = (col: number, row: number, extra: Partial<SceneryFrame> = {}): SceneryFrame => ({
  x: 1 + 18 * col,
  y: 1 + 18 * row,
  w: 16,
  h: 16,
  ax: 8,
  ay: 16,
  ...extra,
});

describe("gridGidOfFrame: gid của ô lưới mà khung trùng khít", () => {
  it("công thức gid = firstgid + hàng * cột + col (hàng của ẢNH ĐÃ NỐI: 28 + row của tờ)", () => {
    expect(gridGidOfFrame(cell(0, 28), GRID)).toBe(10 + 28 * 22);
    expect(gridGidOfFrame(cell(1, 29), GRID)).toBe(10 + 29 * 22 + 1);
    expect(gridGidOfFrame(cell(21, 28), GRID)).toBe(10 + 28 * 22 + 21);
    // hàng của tileset GỐC (0..27, vd ô đá mặc định GID_ROCK = 622 ở hàng 27 cột 18) KHÔNG phải của tờ cảnh quan: không bao giờ là khung của tờ
    expect(gridGidOfFrame(cell(18, 27), GRID)).toBeNull();
    expect(gridGidOfFrame(cell(0, 0), GRID)).toBeNull();
    expect(gridGidOfFrame(cell(0, 27), GRID)).toBeNull();
  });

  it("neo mặc định (không `ax` / `ay`) tính là giữa đáy; khung không neo vẫn là ô", () => {
    const { ax: _ax, ay: _ay, ...bare } = cell(2, 28);
    expect(gridGidOfFrame(bare as SceneryFrame, GRID)).toBe(10 + 28 * 22 + 2);
  });

  it("lệch lưới 1 px (x hoặc y) -> null", () => {
    expect(gridGidOfFrame(cell(1, 28, { x: 1 + 18 + 1 }), GRID)).toBeNull();
    expect(gridGidOfFrame(cell(1, 28, { x: 1 + 18 - 1 }), GRID)).toBeNull();
    expect(gridGidOfFrame(cell(1, 28, { y: 1 + 18 * 28 + 1 }), GRID)).toBeNull();
    expect(gridGidOfFrame(cell(1, 28, { y: 1 + 18 * 28 - 1 }), GRID)).toBeNull();
    expect(gridGidOfFrame(cell(1, 28, { x: 0 }), GRID)).toBeNull(); // ngoài lề
    expect(gridGidOfFrame(cell(1, 28, { x: 1.5 }), GRID)).toBeNull();
    expect(gridGidOfFrame(cell(1, 28, { y: Number.NaN }), GRID)).toBeNull();
    expect(gridGidOfFrame(cell(1, 28, { x: -17 }), GRID)).toBeNull();
  });

  it("khung khác 16 x 16 -> null (khung 32 x 32 của đá tảng, khung 16 x 32)", () => {
    expect(gridGidOfFrame(cell(1, 28, { w: 32, h: 32 }), GRID)).toBeNull();
    expect(gridGidOfFrame(cell(1, 28, { w: 16, h: 32 }), GRID)).toBeNull();
    expect(gridGidOfFrame(cell(1, 28, { w: 32, h: 16 }), GRID)).toBeNull();
  });

  it("neo không phải giữa đáy -> null (ô tilemap không đứng lệch được)", () => {
    expect(gridGidOfFrame(cell(1, 28, { ax: 4 }), GRID)).toBeNull();
    expect(gridGidOfFrame(cell(1, 28, { ay: 8 }), GRID)).toBeNull();
    expect(gridGidOfFrame(cell(1, 28, { ax: 8, ay: 15 }), GRID)).toBeNull();
  });

  it("ngoài dải cột / ngoài ảnh / ngoài số hàng Phaser tính từ cỡ ảnh -> null", () => {
    const wide: TileGrid = { ...GRID, imageW: 1000 };
    expect(gridGidOfFrame(cell(22, 28), wide)).toBeNull(); // cột 22 (chỉ có 0..21)
    expect(gridGidOfFrame(cell(21, 28), wide)).not.toBeNull();
    expect(gridGidOfFrame(cell(21, 28), { ...GRID, imageW: 396 })).not.toBeNull();
    expect(gridGidOfFrame(cell(21, 28), { ...GRID, imageW: 394 })).toBeNull(); // cột 21 kết thúc ở 395 > 394: tràn phải
    expect(gridGidOfFrame(cell(0, 29), { ...GRID, imageH: 534 })).toBeNull(); // hàng 29 kết thúc ở 539 > 534
    expect(gridGidOfFrame(cell(0, 28), { ...GRID, imageH: 520 })).toBeNull(); // hàng 28 kết thúc ở 521 > 520: tràn dưới
    expect(gridGidOfFrame(cell(0, 28), { ...GRID, imageH: 521 })).toBeNull(); // vừa trong ảnh nhưng Phaser chỉ tính floor(521 / 18) = 28 hàng (0..27)
    expect(gridGidOfFrame(cell(0, 28), { ...GRID, imageH: 522 })).toBe(10 + 28 * 22);
    // ảnh cao 665 = 18 x 36 + 17: hàng 36 nằm trọn trong ảnh (649..665) nhưng Phaser chỉ tính floor(665 / 18) = 36 hàng (0..35)
    expect(gridGidOfFrame(cell(0, 36), { ...GRID, imageH: 665 })).toBeNull();
    expect(gridGidOfFrame(cell(0, 35), { ...GRID, imageH: 665 })).toBe(10 + 35 * 22);
    // ảnh thật 676: hàng 36 (cuối) còn trong 37 hàng
    expect(gridGidOfFrame(cell(0, 36), GRID)).toBe(10 + 36 * 22);
    expect(gridGidOfFrame(cell(0, 37), GRID)).toBeNull();
  });
});

const kind = (id: string, w: number, d: number, frames: string[]): SceneryKind => ({
  id,
  group: "canh",
  blocks: true,
  w,
  d,
  height: w === 1 ? 1 : 2,
  frames,
  density: "vua",
  grows: ["can_da"],
  priority: 1,
});
const place = (k: SceneryKind, x: number, y: number, variant = 0, flip = false): PlacedScenery => ({
  kind: k,
  x,
  y,
  variant,
  flip,
});

it("tileGridOf: số hàng gốc lấy từ `tilecount` của tileset, không suy từ cỡ ảnh đã nối", () => {
  const ts = { firstgid: 10, columns: 22, tilecount: 616, margin: 1, spacing: 2 };
  expect(tileGridOf(ts, 396, 676)).toEqual(GRID);
});

it("spriteObjects: cây + đá còn là Image + cảnh đặt tự do; đá vẽ bằng ô, thảm và cảnh sát đất khác không tính", () => {
  const k = (id: string, them: Partial<SceneryKind>) => ({ ...kind(id, 1, 1, [id]), ...them });
  const cay = place(k("cay", { group: "cay" }), 1, 1);
  const daO = place(k("da_o", {}), 2, 2);
  const daAnh = place(k("da_anh", {}), 3, 3);
  const tham = place(k("tham", { group: "tham", blocks: false }), 4, 4);
  const cau = place(k("cau", { blocks: false, free: true }), 5, 5);
  const set = { objects: [daO, cay, daAnh], floor: [tham, cau] } as unknown as ScenerySet;
  expect(spriteObjects(set, [daAnh])).toEqual([cay, daAnh, cau]);
});

describe("planRocks: chia cảnh chặn thành ô và Image", () => {
  const FR = new Map<string, SceneryFrame>([
    ["da_a_0", cell(0, 29)],
    ["da_a_1", cell(1, 29)],
    ["da_ngoai_luoi_0", { x: 2, y: 600, w: 16, h: 16, ax: 8, ay: 16 }],
    ["da_lech_neo_0", cell(2, 29, { ax: 3 })],
    ["da_tang_0", { x: 2, y: 104, w: 32, h: 32, ax: 16, ay: 32 }],
  ]);
  const a = kind("m.canh.da_a", 1, 1, ["da_a_0", "da_a_1"]);
  const ngoai = kind("m.canh.da_ngoai_luoi", 1, 1, ["da_ngoai_luoi_0"]);
  const lech = kind("m.canh.da_lech_neo", 1, 1, ["da_lech_neo_0"]);
  const tang = kind("m.canh.da_tang", 2, 2, ["da_tang_0"]);
  const thieu = kind("m.canh.da_thieu", 1, 1, ["khong_co_trong_bang"]);

  it("đá 1x1 trên lưới -> ô (gid, vị trí, lật); mọi thứ khác -> Image; thứ tự giữ nguyên", () => {
    const rocks = [
      place(a, 3, 4, 0, false),
      place(tang, 10, 10),
      place(ngoai, 5, 5),
      place(a, 6, 7, 1, true),
      place(lech, 8, 8),
      place(thieu, 9, 9),
    ];
    const plan = planRocks(rocks, FR, GRID);
    expect(plan.tiles).toEqual([
      { x: 3, y: 4, gid: 10 + 29 * 22, flip: false },
      { x: 6, y: 7, gid: 10 + 29 * 22 + 1, flip: true },
    ]);
    expect(plan.images).toEqual([rocks[1], rocks[2], rocks[4], rocks[5]]);
  });

  it("hợp hai nhóm đúng bằng đầu vào (không mất, không nhân đôi): phủ ô không đổi", () => {
    const rocks = [place(a, 1, 1), place(tang, 4, 4), place(ngoai, 2, 2), place(a, 3, 3, 1)];
    const plan = planRocks(rocks, FR, GRID);
    const area = (p: PlacedScenery) => p.kind.w * p.kind.d;
    expect(plan.tiles.length + plan.images.length).toBe(rocks.length);
    // mỗi ô đá phủ đúng 1 ô logic; Image phủ w x d
    expect(plan.tiles.length + plan.images.reduce((n, p) => n + area(p), 0)).toBe(
      rocks.reduce((n, p) => n + area(p), 0),
    );
  });

  it("biến thể quá dải rơi về khung 0 như `treeSpriteOf` (cùng quy tắc chọn khung)", () => {
    const plan = planRocks([place(a, 1, 1, 7)], FR, GRID);
    expect(plan.tiles).toEqual([{ x: 1, y: 1, gid: 10 + 29 * 22, flip: false }]);
  });

  it("không có lưới (thiếu bản đồ hình / texture) -> mọi đá là Image", () => {
    const rocks = [place(a, 1, 1), place(tang, 4, 4)];
    const plan = planRocks(rocks, FR, null);
    expect(plan.tiles).toEqual([]);
    expect(plan.images).toEqual(rocks);
  });

  it("đá nhiều ô KHÔNG thành ô dù khung 16 x 16 trùng lưới (cần `cells`, PR sau)", () => {
    const big = kind("m.canh.da_lon", 2, 1, ["da_a_0"]); // chân 2x1 nhưng khung chỉ 16 x 16
    const plan = planRocks([place(big, 1, 1)], FR, GRID);
    expect(plan.tiles).toEqual([]);
    expect(plan.images).toHaveLength(1);
  });
});

describe("planRocks: đá NHIỀU ô qua `cells` (lát 3b-3)", () => {
  /** Đá tảng 2x2: khung liền 32x32 ở phần tự do + `cells` 4 ô liên tiếp hàng 29 (cột 3..6). */
  const cellsOf = (...c: number[]) => c;
  const base = 29 * 22 + 3;
  const FR = new Map<string, SceneryFrame>([
    [
      "tang_0",
      {
        x: 2,
        y: 104,
        w: 32,
        h: 32,
        ax: 16,
        ay: 32,
        cells: cellsOf(base, base + 1, base + 22, base + 23),
      },
    ],
    ["tang_hep_0", { x: 2, y: 140, w: 32, h: 32, ax: 16, ay: 32 }], // chưa có cells
    [
      "tang_cao_0",
      {
        x: 2,
        y: 180,
        w: 32,
        h: 48,
        ax: 16,
        ay: 48,
        cells: cellsOf(...Array.from({ length: 6 }, (_, i) => base + i)),
      },
    ],
    [
      "tang_neo_0",
      {
        x: 2,
        y: 104,
        w: 32,
        h: 32,
        ax: 8,
        ay: 32,
        cells: cellsOf(base, base + 1, base + 22, base + 23),
      },
    ],
  ]);
  const mk = (id: string, w: number, d: number, f: string): SceneryKind => ({
    id,
    group: "canh",
    blocks: true,
    w,
    d,
    height: 2,
    frames: [f],
    density: "vua",
    grows: ["can_da"],
    priority: 1,
  });
  const tang = mk("m.canh.tang", 2, 2, "tang_0");
  const allBlocked = () => true;

  it("đủ điều kiện: 4 ô theo hàng trước, gid = firstgid + cells[i], đúng vị trí; vật đếm là 1 (4 ô)", () => {
    const plan = planRocks([place(tang, 5, 7)], FR, GRID, allBlocked);
    expect(plan.images).toEqual([]);
    expect(plan.tiledRocks).toBe(1);
    expect(plan.tiles).toEqual([
      { x: 5, y: 7, gid: 10 + base, flip: false },
      { x: 6, y: 7, gid: 10 + base + 1, flip: false },
      { x: 5, y: 8, gid: 10 + base + 22, flip: false },
      { x: 6, y: 8, gid: 10 + base + 23, flip: false },
    ]);
  });

  it("lật ngang: đảo thứ tự CỘT trong khuôn và lật từng ô", () => {
    const plan = planRocks([place(tang, 5, 7, 0, true)], FR, GRID, allBlocked);
    expect(plan.tiles).toEqual([
      { x: 6, y: 7, gid: 10 + base, flip: true },
      { x: 5, y: 7, gid: 10 + base + 1, flip: true },
      { x: 6, y: 8, gid: 10 + base + 22, flip: true },
      { x: 5, y: 8, gid: 10 + base + 23, flip: true },
    ]);
  });

  it("MỌI ô khuôn chân phải chặn: một ô không chặn là cả vật giữ Image (không tách nửa ô nửa sprite); `isBlocked` nhận đúng (x, y) từng ô khuôn", () => {
    const seen: string[] = [];
    const plan = planRocks([place(tang, 5, 7)], FR, GRID, (x, y) => {
      seen.push(`${x},${y}`);
      return !(x === 6 && y === 8);
    });
    expect(plan.tiles).toEqual([]);
    expect(plan.tiledRocks).toBe(0);
    expect(plan.images).toHaveLength(1);
    expect(seen).toEqual(["5,7", "6,7", "5,8", "6,8"]);
    // không có `isBlocked`: luôn Image
    expect(planRocks([place(tang, 5, 7)], FR, GRID).images).toHaveLength(1);
  });

  it("giữ Image: thiếu cells / khung không phủ đúng khuôn chân (cao hơn, ô trên ngoài khuôn) / neo lạ / chân 2x2 mà khung 32x16 / không có lưới", () => {
    const thieu = mk("m.canh.thieu", 2, 2, "tang_hep_0");
    const cao = mk("m.canh.cao", 2, 2, "tang_cao_0"); // khung 2x3 ô nhưng chân 2x2
    const neo = mk("m.canh.neo", 2, 2, "tang_neo_0");
    for (const k of [thieu, cao, neo]) {
      const plan = planRocks([place(k, 1, 1)], FR, GRID, allBlocked);
      expect(plan.tiles, k.id).toEqual([]);
      expect(plan.images, k.id).toHaveLength(1);
    }
    expect(planRocks([place(tang, 1, 1)], FR, null, allBlocked).images).toHaveLength(1);
    const dai = mk("m.canh.dai", 2, 1, "tang_0"); // chân 2x1 nhưng khung 2x2
    expect(planRocks([place(dai, 1, 1)], FR, GRID, allBlocked).images).toHaveLength(1);
  });

  it("`cells` hỏng (sai độ dài, không phải số nguyên, âm, hàng của tileset gốc, ngoài ảnh) -> giữ Image, không ném lỗi", () => {
    const bad = (cells: unknown[]) =>
      new Map<string, SceneryFrame>([
        ["x_0", { x: 2, y: 104, w: 32, h: 32, ax: 16, ay: 32, cells: cells as number[] }],
      ]);
    const k = mk("m.canh.x", 2, 2, "x_0");
    const run = (cells: unknown[]) => planRocks([place(k, 1, 1)], bad(cells), GRID, allBlocked);
    for (const cells of [
      [base, base + 1, base + 22], // thiếu một ô
      [base, base + 1, base + 22, base + 23, base + 24], // thừa một ô
      [base, base + 1, base + 22, 2.5],
      [base, base + 1, base + 22, -1],
      [base, base + 1, base + 22, Number.NaN],
      [base, base + 1, base + 22, "a"],
      [27 * 22 + 18, base + 1, base + 22, base + 23], // GID 622 (hàng 27, tileset gốc)
      [base, base + 1, base + 22, 40 * 22], // hàng 40: ngoài ảnh
    ]) {
      const plan = run(cells);
      expect(plan.tiles, JSON.stringify(cells)).toEqual([]);
      expect(plan.images, JSON.stringify(cells)).toHaveLength(1);
    }
    expect(run([base, base + 1, base + 22, base + 23]).tiles).toHaveLength(4);
  });

  it("trộn đá 1x1 và đá tảng: hợp (ô + Image) = đúng số đá, `tiledRocks` đếm VẬT", () => {
    const small = {
      ...tang,
      id: "m.canh.nho",
      w: 1,
      d: 1,
      frames: ["nho_0"],
    } as SceneryKind;
    const fr = new Map(FR);
    fr.set("nho_0", cell(0, 29));
    const rocks = [
      place(tang, 1, 1),
      place(small, 5, 5),
      place(tang, 9, 9, 0, true),
      place(mk("m.canh.thieu", 2, 2, "tang_hep_0"), 12, 12),
    ];
    const plan = planRocks(rocks, fr, GRID, allBlocked);
    expect(plan.tiledRocks).toBe(3);
    expect(plan.tiles).toHaveLength(4 + 1 + 4);
    expect(plan.images).toEqual([rocks[3]]);
    expect(plan.tiledRocks + plan.images.length).toBe(rocks.length);
  });
});

describe("planFloorTiles: chọn thảm vẽ bằng Ô (lát 3b-2)", () => {
  const tham = (id: string, w: number, d: number, frames: string[]): SceneryKind => ({
    id,
    group: "tham",
    blocks: false,
    w,
    d,
    height: 1,
    frames,
    density: "day",
    grows: ["co"],
    priority: 1,
  });
  const FR = new Map<string, SceneryFrame>([
    ["co_0", cell(3, 28)],
    ["co_1", cell(4, 28)],
    ["ngoai_0", { x: 2, y: 600, w: 16, h: 16, ax: 8, ay: 16 }],
    ["to_0", { x: 2, y: 104, w: 32, h: 32, ax: 16, ay: 32 }],
  ]);
  const co = tham("m.tham.co", 1, 1, ["co_0", "co_1"]);
  const ngoai = tham("m.tham.ngoai", 1, 1, ["ngoai_0"]);
  const to = tham("m.tham.to", 1, 1, ["to_0"]);
  const rong = tham("m.tham.rong", 2, 1, ["co_0"]);
  const empty = () => true;

  it("thảm 1x1 trên lưới vào ô nguồn trống -> ô (gid theo biến thể, lật giữ nguyên, thứ tự giữ nguyên)", () => {
    const items = [place(co, 1, 2, 0, false), place(co, 5, 6, 1, true), place(co, 7, 8, 9)];
    const plan = planFloorTiles(items, FR, GRID, empty);
    expect(plan.tiles).toEqual([
      { x: 1, y: 2, gid: 10 + 28 * 22 + 3, flip: false },
      { x: 5, y: 6, gid: 10 + 28 * 22 + 4, flip: true },
      { x: 7, y: 8, gid: 10 + 28 * 22 + 3, flip: false }, // biến thể quá dải rơi về khung 0
    ]);
    expect(plan.occupied).toBe(0);
    expect(plan.undrawable).toBe(0);
  });

  it("`isEmpty` nhận đúng (x, y) của thảm (không đảo trục); ô nguồn đã có gì thì thảm bị BỎ, không đè (đếm `occupied`)", () => {
    const seen: string[] = [];
    const plan = planFloorTiles([place(co, 3, 4), place(co, 9, 2)], FR, GRID, (x, y) => {
      seen.push(`${x},${y}`);
      return !(x === 3 && y === 4);
    });
    expect(seen).toEqual(["3,4", "9,2"]);
    expect(plan.tiles.map((t) => `${t.x},${t.y}`)).toEqual(["9,2"]);
    expect(plan.occupied).toBe(1);
  });

  it("hai thảm cùng một ô: chỉ thảm đầu được vẽ, thảm sau tính `occupied` (một ô decor một gid)", () => {
    const plan = planFloorTiles([place(co, 3, 4, 0), place(co, 3, 4, 1)], FR, GRID, empty);
    expect(plan.tiles).toEqual([{ x: 3, y: 4, gid: 10 + 28 * 22 + 3, flip: false }]);
    expect(plan.occupied).toBe(1);
    // khác ô theo cả hai trục không bị coi là trùng (khoá ô không nhầm (x, y) với (y, x))
    const two = planFloorTiles([place(co, 3, 4), place(co, 4, 3)], FR, GRID, empty);
    expect(two.tiles).toHaveLength(2);
  });

  it("khung ngoài lưới / khung to / chân khác 1x1 / thiếu khung / không có lưới -> `undrawable` (thảm không có đường Image), không bao giờ ném lỗi", () => {
    const items = [
      place(ngoai, 1, 1),
      place(to, 2, 2),
      place(rong, 3, 3),
      place(tham("m.tham.thieu", 1, 1, ["khong_co"]), 4, 4),
      place(co, 5, 5),
    ];
    const plan = planFloorTiles(items, FR, GRID, empty);
    expect(plan.tiles).toHaveLength(1);
    expect(plan.undrawable).toBe(4);
    const none = planFloorTiles(items, FR, null, empty);
    expect(none.tiles).toEqual([]);
    expect(none.undrawable).toBe(items.length);
  });

  it("tiles + occupied + undrawable = đúng số thảm đầu vào (không mất, không nhân đôi)", () => {
    const items = [
      place(co, 1, 1),
      place(co, 1, 1),
      place(ngoai, 2, 2),
      place(co, 3, 3),
      place(rong, 4, 4),
      place(co, 5, 5, 1, true),
    ];
    const plan = planFloorTiles(items, FR, GRID, (x) => x !== 3);
    expect(plan.tiles.length + plan.occupied + plan.undrawable).toBe(items.length);
    expect(plan.occupied).toBe(2); // trùng ô (1,1) + ô nguồn (3,3) đã có gì
    expect(plan.undrawable).toBe(2);
  });
});

// ---- đối chiếu với gói THẬT (visual.json + scenery.json + ảnh đã nối) và bảng khung của Dev I -----------------
const repo = (rel: string) => fileURLToPath(new URL(`../../../../${rel}`, import.meta.url));
const readJson = (rel: string) => JSON.parse(fs.readFileSync(repo(rel), "utf-8"));
const pngSize = (rel: string): { w: number; h: number } => {
  const b = fs.readFileSync(repo(rel));
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
};

const REAL_MAPS = ["lac_ha", "hac_phong", "am_suong"];
describe.each(REAL_MAPS)("gói thật `%s`", (mapId) => {
  const pack = `client/public/packs/map-${mapId}`;
  const visual = readJson(`${pack}/visual.json`);
  const ts = visual.tilesets[0];
  const png = pngSize(`${pack}/tileset_world.png`);
  const grid: TileGrid = {
    firstgid: ts.firstgid,
    columns: ts.columns,
    baseRows: Math.ceil(ts.tilecount / ts.columns),
    margin: ts.margin,
    spacing: ts.spacing,
    imageW: png.w,
    imageH: png.h,
  };
  const raw = readJson(`${pack}/scenery.json`);
  const sheet = readJson(`docs/art/tu-lam/canh-quan/to-${mapId}.json`) as {
    frames: Record<string, { col?: number; row?: number; w: number; h: number }>;
  };
  // tên khung của bảng (`<map>.<nhóm>.<slug>#<n>`) -> tên trong scenery.json (`<map>_<nhóm>_<slug>_<n>`)
  const gridCells = Object.entries(sheet.frames).filter(([, f]) => f.col !== undefined);

  it("gid theo ô lưới khớp công thức của tờ: firstgid + row * columns + col, cho MỌI khung 16 x 16 của bảng", () => {
    expect(gridCells.length).toBeGreaterThan(20);
    for (const [name, f] of gridCells) {
      const key = name.replace(/[.#]/g, "_");
      const rect = raw.frames[key] as SceneryFrame | undefined;
      expect(rect, `${key} thiếu trong scenery.json`).toBeDefined();
      expect(gridGidOfFrame(rect!, grid), key).toBe(grid.firstgid + f.row! * grid.columns + f.col!);
    }
  });

  it("mọi khung 16 x 16 của scenery.json là ô lưới (không khung 16 x 16 nào bị bỏ lại thành Image vì lệch)", () => {
    for (const [key, rect] of Object.entries(raw.frames as Record<string, SceneryFrame>))
      if (rect.w === 16 && rect.h === 16) expect(gridGidOfFrame(rect, grid), key).not.toBeNull();
  });

  it("gid nằm trong tileset Phaser dựng từ ảnh: cao hơn gid đá cũ (622), thấp hơn firstgid + tổng ô", () => {
    const rows = Math.floor((png.h - 2 * ts.margin + ts.spacing) / (16 + ts.spacing));
    const total = rows * ts.columns;
    for (const [name] of gridCells) {
      const rect = raw.frames[name.replace(/[.#]/g, "_")] as SceneryFrame;
      const gid = gridGidOfFrame(rect, grid)!;
      expect(grid.baseRows).toBe(28); // 616 / 22: tileset gốc 28 hàng
      expect(gid).toBeGreaterThanOrEqual(grid.firstgid + grid.baseRows * ts.columns); // hàng của tờ cảnh quan (nối dưới 28 hàng gốc)
      expect(gid).toBeLessThan(grid.firstgid + total);
    }
  });

  it("đá nền 1x1 của gói thành Ô; đá tảng nhiều ô thành 4 Ô khi mọi ô che là ô chặn, KHÔNG thì giữ Image (lát 3b-3)", () => {
    const data = sceneryFromPackJson(raw, mapId)!;
    const rocksKinds = data.catalog.kinds.filter((k) => k.group === "canh" && k.blocks);
    expect(rocksKinds.length).toBeGreaterThanOrEqual(4);
    const placed = rocksKinds.flatMap((k) => k.frames.map((_, v) => place(k, 1, 1, v)));
    const small = placed.filter((p) => p.kind.w === 1 && p.kind.d === 1);
    const big = placed.filter((p) => p.kind.w > 1 || p.kind.d > 1);
    expect(small.length).toBeGreaterThanOrEqual(3);
    expect(big.length).toBeGreaterThanOrEqual(1);
    // không biết ô nào chặn (không truyền `isBlocked`): đá tảng luôn là Image như 3a / 3b-1
    const noBlock = planRocks(placed, data.catalog.frames, grid);
    expect(noBlock.tiles).toHaveLength(small.length);
    expect(noBlock.tiledRocks).toBe(small.length);
    expect(noBlock.images).toEqual(big);
    // mọi ô chặn: đá tảng thành `w x d` ô, gid = firstgid + `cells` của khung (khung liền chỉ ở phần tự do: không dùng)
    const all = planRocks(placed, data.catalog.frames, grid, () => true);
    expect(all.images).toEqual([]);
    expect(all.tiledRocks).toBe(placed.length);
    expect(all.tiles).toHaveLength(small.length + big.reduce((n, p) => n + p.kind.w * p.kind.d, 0));
    for (const p of big) {
      const cells = data.catalog.frames.get(p.kind.frames[0]!)!.cells!;
      expect(cells, `${p.kind.id} có cells trong gói`).toHaveLength(p.kind.w * p.kind.d);
      for (const c of cells) expect(c).toBeGreaterThanOrEqual(grid.baseRows * grid.columns);
    }
    // một ô che không chặn: CHỈ đá tảng che ô đó giữ Image, mọi đá khác (kể cả đá 2x1 / 1x2 không chạm tới ô đó) vẫn là ô
    const first = big.find((p) => p.kind.w === 2 && p.kind.d === 2)!;
    const cham = big.filter((p) => p.kind.w === 2 && p.kind.d === 2);
    const some = planRocks(
      placed,
      data.catalog.frames,
      grid,
      (x, y) => !(x === first.x + 1 && y === first.y + 1),
    );
    expect(some.images).toEqual(cham);
    expect(some.tiledRocks).toBe(placed.length - cham.length);
    // `blockingScenes` nhận cả hai dạng; kiểm một lần tên hàm còn đúng nghĩa
    expect(blockingScenes({ objects: big, floor: small } as never)).toHaveLength(placed.length);
  });

  it("thảm thật (rải 3 bậc): mọi thảm là 1x1 khung trên lưới (không `undrawable`), chỉ vào ô nguồn TRỐNG, không trùng ô, không nằm trên ô chặn, bỏ vì cỏ cao <= 10 %", () => {
    adoptTiledMapFiles();
    const decor = (visual.layers as { name: string; data: number[] }[]).find(
      (l) => l.name === "decor",
    )!.data;
    const W = visual.width as number;
    const map = getMap(mapId)!;
    const cat = sceneryFromPackJson(raw, mapId, ["cay", "tham", "canh"])!.catalog;
    for (const tier of ["low", "mid", "high"] as const) {
      const set = placeScenery(map, cat, tier, npcSpotsOf(mapId));
      const items = set.floor.filter((p) => p.kind.group === "tham");
      expect(items.length, `${mapId}/${tier}`).toBeGreaterThan(300);
      const plan = planFloorTiles(items, cat.frames, grid, (x, y) => decor[y * W + x] === 0);
      expect(plan.undrawable, `${mapId}/${tier}`).toBe(0);
      expect(plan.tiles.length + plan.occupied, `${mapId}/${tier}`).toBe(items.length);
      expect(
        plan.occupied / items.length,
        `${mapId}/${tier} bỏ vì ô nguồn không trống`,
      ).toBeLessThan(0.1);
      const seen = new Set<number>();
      for (const t of plan.tiles) {
        expect(decor[t.y * W + t.x], `${mapId}/${tier} (${t.x},${t.y})`).toBe(0);
        const tt = map.tiles[t.y * map.def.w + t.x];
        expect(tt !== T.Tree && tt !== T.Rock, `${mapId}/${tier} (${t.x},${t.y}) ô chặn`).toBe(
          true,
        );
        expect(seen.has(t.y * 65536 + t.x)).toBe(false);
        seen.add(t.y * 65536 + t.x);
        expect(t.gid).toBeGreaterThanOrEqual(grid.firstgid + grid.baseRows * grid.columns);
      }
    }
  });
});

describe("nudgeTiles: thảm / khóm cỏ không mọc thẳng hàng theo ô (mục 104 điểm 2)", () => {
  const roll = (x: number, y: number, k: number) => hash01(7, x, y, 0x74 + k);
  const field: GridTile[] = [];
  for (let y = 0; y < 30; y++)
    for (let x = 0; x < 30; x++) field.push({ x, y, gid: 700 + (x % 3), flip: x % 2 === 0 });

  /** Độ thẳng hàng: 1 = mọi khóm cùng một chỗ trong ô (thẳng tắp), 0 = trải đều khắp ô (không còn nhịp lưới). Dịch -5..5 như trước #3106 là ~0,39. */
  const gridBeat = (v: readonly number[]) => {
    const a = v.map((d) => (d / 16) * Math.PI * 2);
    const sum = (f: (r: number) => number) => a.reduce((n, r) => n + f(r), 0) / a.length;
    return Math.hypot(sum(Math.cos), sum(Math.sin));
  };

  it("giữa bãi cùng loại đất: lệch đủ kiểu, trong giới hạn, trung bình quanh 0; ô, gid, lật giữ nguyên", () => {
    const out = nudgeTiles(field, () => true, roll);
    expect(out.map(({ x, y, gid, flip }) => ({ x, y, gid, flip }))).toEqual(field);
    for (const axis of ["dx", "dy"] as const) {
      const v = out.map((t) => t[axis]!);
      expect(new Set(v).size).toBe(NUDGE_MAX * 2); // -8..7
      expect(Math.max(...v.map(Math.abs))).toBe(NUDGE_MAX);
      expect(Math.abs(v.reduce((a, b) => a + b, 0) / v.length)).toBeLessThan(0.8);
      expect(gridBeat(v), axis).toBeLessThan(0.12);
    }
    // dưới một ô (16 px): bộ vẽ lớp ô chỉ loại ô cách màn hình quá một ô, lệch xa hơn là hình biến mất ở mép
    expect(NUDGE_MAX).toBeLessThan(16);
    // không còn hàng nào thẳng: trong mỗi hàng 30 khóm có ít nhất năm độ cao khác nhau
    for (let y = 0; y < 30; y++)
      expect(new Set(out.filter((t) => t.y === y).map((t) => t.dy)).size).toBeGreaterThanOrEqual(5);
  });

  it("không dịch về phía khác loại đất, kể cả chéo góc", () => {
    // vũng nước một ô rải đều: nhiều ca chỉ chạm nước ở góc chéo
    const water = (x: number, y: number) => x % 4 === 1 && y % 4 === 1;
    const land = field.filter((t) => !water(t.x, t.y));
    const same = (x: number, y: number, nx: number, ny: number) => water(x, y) === water(nx, ny);
    let corner = 0;
    for (const t of nudgeTiles(land, same, roll)) {
      const sx = Math.sign(t.dx!);
      const sy = Math.sign(t.dy!);
      for (const [i, j] of [
        [sx, 0],
        [0, sy],
        [sx, sy],
      ] as const)
        expect(water(t.x + i, t.y + j), `${t.x},${t.y}`).toBe(false);
      if (t.dx !== 0 && t.dy !== 0 && [-1, 1].some((j) => water(t.x - sx, t.y + j))) corner++;
    }
    expect(corner).toBeGreaterThan(20); // ô sát góc vũng vẫn lệch cả hai trục ở phía an toàn
  });

  it("khóm liền kề không dính thành cục: cả bãi kín đặc lẫn bãi thưa đều dưới 1% khóm", () => {
    const sat = (tiles: readonly GridTile[]) => {
      const out = nudgeTiles(tiles, () => true, roll);
      let n = 0;
      for (let i = 0; i < out.length; i++)
        for (let j = 0; j < i; j++) {
          const [a, b] = [out[i]!, out[j]!];
          const x = (a.x - b.x) * 16 + a.dx! - b.dx!;
          const y = (a.y - b.y) * 16 + a.dy! - b.dy!;
          if (Math.hypot(x, y) < NUDGE_GAP) n++;
        }
      return n / out.length;
    };
    const kin = sat(field);
    const thua = sat(field.filter((t) => hash01(3, t.x, t.y, 9) < 0.45));
    expect([kin < 0.01, thua < 0.01], `kín ${kin}, thưa ${thua}`).toEqual([true, true]);
  });

  it("bãi hẹp, một phía là đường: lật sang phía còn lại chứ không đứng thẳng cột", () => {
    // cột 0 giáp đường ở bên trái, dải cỏ rộng hai ô
    const strip = field.filter((t) => t.x < 2);
    const inside = (x: number) => x >= 0 && x < 2;
    const out = nudgeTiles(strip, (x, _y, nx) => inside(x) === inside(nx), roll);
    const left = out.filter((t) => t.x === 0).map((t) => t.dx!);
    expect(Math.min(...left)).toBeGreaterThanOrEqual(0);
    expect(left.filter((d) => d === 0).length).toBeLessThan(6);
    expect(new Set(left).size).toBeGreaterThanOrEqual(6);
  });

  it("tất định; Phaser đang ghim vẫn lấy chỗ vẽ của ô từ `pixelX` / `pixelY`", () => {
    const always = () => true;
    expect(nudgeTiles(field, always, roll)).toEqual(nudgeTiles(field, always, roll));
    const src = fs.readFileSync(
      new URL(
        "../../../../node_modules/phaser/src/tilemaps/TilemapLayerWebGLRenderer.js",
        import.meta.url,
      ),
      "utf8",
    );
    expect(src).toMatch(/x \+ tile\.pixelX \* sx/);
    expect(src).toMatch(/y \+ tile\.pixelY \* sy/);
  });
});
