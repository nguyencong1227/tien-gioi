// Hình của một cây cảnh quan (L4 của #2141, lát 2): khung THẬT của tờ cảnh quan vs hình TẠM (`scenery-sprite.ts`), cộng hộp che người theo điểm neo.
import { describe, expect, it } from "vitest";
import {
  TreeSpriteCache,
  blockingScenes,
  frameInsideImage,
  isBlockingScene,
  occluderOfImage,
  sceneryFrameKey,
  spriteOriginX,
  treeSpriteOf,
} from "./scenery-sprite";
import { TEMP_FRAME_ID, type TempLook } from "./scenery-temp";
import type { PlacedScenery, SceneryFrame, SceneryKind, ScenerySet } from "./scenery-types";

const kind = (id: string, frames: string[]): SceneryKind => ({
  id,
  group: "cay",
  blocks: true,
  w: 1,
  d: 1,
  height: 2,
  frames,
  density: "vua",
  grows: ["moi_noi"],
  priority: 1,
});
const FRAMES = new Map<string, SceneryFrame>([
  ["lac_ha_cay_dao_0", { x: 36, y: 572, w: 32, h: 32, ax: 16, ay: 32 }],
  ["lac_ha_cay_dao_1", { x: 70, y: 572, w: 32, h: 48, ax: 10, ay: 40 }],
  ["lac_ha_cay_tran_0", { x: 2, y: 506, w: 64, h: 64 }], // không có ax / ay: mặc định giữa đáy
  [TEMP_FRAME_ID, { x: 217, y: 1, w: 32, h: 32, ax: 16, ay: 32 }],
]);
const LOOK: TempLook = { scale: 1.5, tints: [0xffffff, 0xd0e8c0] };

describe("treeSpriteOf: khung THẬT", () => {
  const k = kind("lac_ha.cay.dao", ["lac_ha_cay_dao_0", "lac_ha_cay_dao_1"]);

  it("khung thật theo ĐÚNG biến thể: khoá `sc:<tên>`, toạ độ trong tờ, không phóng thêm, không nhuộm (kể cả khi còn look)", () => {
    const a = treeSpriteOf(k, 0, FRAMES, LOOK);
    expect(a.real).toEqual({
      key: "sc:lac_ha_cay_dao_0",
      rect: { x: 36, y: 572, w: 32, h: 32, ax: 16, ay: 32 },
    });
    expect(a.scale).toBe(1);
    expect(a.tint).toBeUndefined();
    expect(treeSpriteOf(k, 1, FRAMES, LOOK).real!.key).toBe("sc:lac_ha_cay_dao_1");
    expect(sceneryFrameKey("x")).toBe("sc:x");
  });

  it("điểm neo theo `ax` / `ay` của khung (gốc thân), không cố định giữa đáy; thiếu thì giữa đáy", () => {
    const b = treeSpriteOf(k, 1, FRAMES, undefined); // 32 x 48, neo (10, 40)
    expect(b.originX).toBeCloseTo(10 / 32);
    expect(b.originY).toBeCloseTo(40 / 48);
    const c = treeSpriteOf(kind("lac_ha.cay.tran", ["lac_ha_cay_tran_0"]), 0, FRAMES, undefined);
    expect([c.originX, c.originY]).toEqual([0.5, 1]);
  });

  it("biến thể ngoài dải rơi về khung đầu (không ném lỗi)", () => {
    expect(treeSpriteOf(k, 9, FRAMES, undefined).real!.key).toBe("sc:lac_ha_cay_dao_0");
  });
});

describe("treeSpriteOf: hình TẠM", () => {
  it("khung tạm `tg_tree`: giữ đúng như L2 (nhuộm theo biến thể, phóng theo chân, neo giữa đáy, không khung thật)", () => {
    const k = kind("lac_ha.cay.tung", [TEMP_FRAME_ID, TEMP_FRAME_ID]);
    expect(treeSpriteOf(k, 1, FRAMES, LOOK)).toEqual({
      real: null,
      originX: 0.5,
      originY: 1,
      baseInset: 3,
      scale: 1.5,
      tint: 0xd0e8c0,
    });
    // trắng = không nhuộm; không có look = phóng 1, không nhuộm
    expect(treeSpriteOf(k, 0, FRAMES, LOOK).tint).toBeUndefined();
    expect(treeSpriteOf(k, 0, FRAMES, undefined)).toEqual({
      real: null,
      originX: 0.5,
      originY: 1,
      baseInset: 3,
      scale: 1,
    });
  });

  it("tên khung KHÔNG có trong catalog rơi về hình tạm (tệp thiếu khung không làm mất cây)", () => {
    const k = kind("lac_ha.cay.la", ["khong_co_khung"]);
    expect(treeSpriteOf(k, 0, FRAMES, LOOK).real).toBeNull();
  });
});

describe("frameInsideImage", () => {
  const f = (x: number, y: number, w: number, h: number): SceneryFrame => ({ x, y, w, h });
  it("trọn trong ảnh thì đúng; chạm mép đúng; tràn bất kỳ cạnh nào, âm, rỗng, không hữu hạn thì sai", () => {
    expect(frameInsideImage(f(0, 0, 396, 658), 396, 658)).toBe(true);
    expect(frameInsideImage(f(36, 572, 32, 32), 396, 658)).toBe(true);
    expect(frameInsideImage(f(380, 0, 32, 32), 396, 658)).toBe(false);
    expect(frameInsideImage(f(0, 640, 32, 32), 396, 504)).toBe(false); // tileset cũ chưa nối tờ
    expect(frameInsideImage(f(-1, 0, 8, 8), 396, 658)).toBe(false);
    expect(frameInsideImage(f(0, 0, 0, 8), 396, 658)).toBe(false);
    expect(frameInsideImage(f(Number.NaN, 0, 8, 8), 396, 658)).toBe(false);
  });
});

describe("occluderOfImage: hộp che người theo điểm neo", () => {
  it("neo mặc định (0.5, 1) cho đúng hộp cũ: x, y của sprite + cỡ hiển thị", () => {
    expect(
      occluderOfImage({
        x: 100,
        y: 200,
        originX: 0.5,
        originY: 1,
        displayWidth: 64,
        displayHeight: 96,
      }),
    ).toEqual({ x: 100, baseY: 200, w: 64, h: 96 });
  });
  it("neo lệch giữa: `x` là GIỮA hình; phần dưới điểm neo không tính vào chiều cao che", () => {
    // neo ở 1/4 chiều rộng (hình lệch sang phải điểm neo 16 px) và ở 5/6 chiều cao (16 px nằm dưới neo)
    const o = occluderOfImage({
      x: 100,
      y: 200,
      originX: 0.25,
      originY: 5 / 6,
      displayWidth: 64,
      displayHeight: 96,
    });
    expect(o.x).toBe(116);
    expect(o.baseY).toBe(200);
    expect(o.w).toBe(64);
    expect(o.h).toBeCloseTo(80);
  });
});

describe("TreeSpriteCache", () => {
  const k = kind("lac_ha.cay.dao", ["lac_ha_cay_dao_0", "lac_ha_cay_dao_1"]);
  const placed = (variant: number, flip = false): PlacedScenery => ({
    kind: k,
    x: 1,
    y: 1,
    variant,
    flip,
  });
  it("cùng (loại, biến thể) dùng chung MỘT hình (không dựng lại mỗi sprite); khác biến thể là hình khác", () => {
    const c = new TreeSpriteCache(FRAMES, new Map());
    expect(c.get(placed(0))).toBe(c.get(placed(0, true)));
    expect(c.get(placed(1))).not.toBe(c.get(placed(0)));
    expect(c.get(placed(1)).real!.key).toBe("sc:lac_ha_cay_dao_1");
  });
  it("look theo id loại được đưa vào hình tạm", () => {
    const t = kind("lac_ha.cay.tung", [TEMP_FRAME_ID]);
    const c = new TreeSpriteCache(FRAMES, new Map([["lac_ha.cay.tung", LOOK]]));
    expect(c.get({ kind: t, x: 0, y: 0, variant: 0, flip: false }).scale).toBe(1.5);
  });
});

describe("cảnh chặn (lát 3a): neo đáy ô, không lùi 3 px như cây", () => {
  const rock = (id: string, frames: string[], w = 1, d = 1, height = 1): SceneryKind => ({
    ...kind(id, frames),
    group: "canh",
    w,
    d,
    height,
  });
  it("cây lùi gốc 3 px (`VISUAL_TREE_BASE_INSET`), cảnh 0 (khung vẽ 16 px mỗi ô chân, đáy khớp đáy ô); khung thật và hình tạm cùng luật theo nhóm", () => {
    const fr = new Map<string, SceneryFrame>([
      ["lac_ha_canh_da_0", { x: 160, y: 606, w: 16, h: 16, ax: 8, ay: 16 }],
    ]);
    const r = treeSpriteOf(rock("lac_ha.canh.da", ["lac_ha_canh_da_0"]), 0, fr, undefined);
    expect(r.real!.key).toBe("sc:lac_ha_canh_da_0");
    expect(r.baseInset).toBe(0);
    expect([r.originX, r.originY]).toEqual([0.5, 1]); // (8, 16) trên 16 x 16
    expect(
      treeSpriteOf(kind("lac_ha.cay.dao", ["lac_ha_cay_dao_0"]), 0, FRAMES, undefined).baseInset,
    ).toBe(3);
  });

  it("`isBlockingScene` / `blockingScenes`: chỉ cảnh CHẶN (cả `objects` lẫn `floor`), cây và cảnh không chặn thì không; objects trước, floor sau", () => {
    const mk = (kd: SceneryKind, x: number): PlacedScenery => ({
      kind: kd,
      x,
      y: 0,
      variant: 0,
      flip: false,
    });
    const big = mk(rock("m.canh.da_lon", ["a"], 2, 2, 2), 1);
    const small = mk(rock("m.canh.da", ["a"]), 5);
    const bia = mk({ ...rock("m.canh.bia", ["a"], 1, 1, 2), blocks: false }, 7);
    const tree = mk(kind("m.cay.t", ["a"]), 9);
    const set = {
      mapId: "m",
      tier: "mid",
      objects: [tree, big],
      floor: [bia, small],
      far: [],
      fx: [],
      fingerprint: "x",
    } as ScenerySet;
    expect([big, small, bia, tree].map(isBlockingScene)).toEqual([true, true, false, false]);
    expect(blockingScenes(set)).toEqual([big, small]);
  });
});

describe("spriteOriginX: bù điểm neo khi lật ngang (nit của A ở #2245)", () => {
  it("không lật giữ nguyên; lật thì 1 - originX (neo giữa 0.5 không đổi, neo lệch phải nhảy sang bên kia)", () => {
    expect(spriteOriginX(0.25, false)).toBe(0.25);
    expect(spriteOriginX(0.25, true)).toBe(0.75);
    expect(spriteOriginX(0.5, true)).toBe(0.5);
  });
  it("gốc thân sau khi lật vẫn đứng đúng ô chân: vị trí pixel của điểm neo trong hộp lật = (1 - originX') x rộng = originX x rộng", () => {
    // sprite rộng 64, neo ở 16 px kể từ mép trái; lật ngang thì điểm neo trong hộp nằm ở 64 - 16 = 48 px; origin bù = 1 - 0.25 = 0.75 => 0.75 x 64 = 48: trùng điểm neo đã lật
    const w = 64;
    const ox = 16 / w;
    const flippedAnchorInBox = w - ox * w;
    expect(spriteOriginX(ox, true) * w).toBe(flippedAnchorInBox);
  });
});
