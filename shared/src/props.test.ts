import { describe, expect, it } from "vitest";
import { PLAYER_RADIUS } from "./game";
import { ARENA_MAPS, DUNGEON_MAPS, GameMap, MAPS, PROCEDURAL_MAPS, type MapDef } from "./map";
import { PROP_KINDS, type PropDef } from "./props";

const R = PLAYER_RADIUS;
/** Bản đồ trống toàn cỏ 40x40 ô: mọi ô chặn đo được đều do vật. */
const def = (props?: readonly PropDef[]): MapDef => ({
  id: "gia",
  name: "Giả",
  seed: 1,
  w: 40,
  h: 40,
  town: { cx: 20, cy: 32, r: 3 },
  tiles: new Uint8Array(1600),
  props,
});
const at = (kind: PropDef["kind"], x = 640, y = 400): PropDef => ({ id: kind, kind, x, y });

describe("vật đặt tay (#2663)", () => {
  it("kích thước theo mẫu #2742, vùng chặn gọn trong hình", () => {
    expect([PROP_KINDS.lu_tranh.w, PROP_KINDS.lu_tranh.h]).toEqual([128, 120]);
    expect([PROP_KINDS.cua_that.w, PROP_KINDS.cua_that.h]).toEqual([128, 112]);
    expect([PROP_KINDS.tran_do.w, PROP_KINDS.tran_do.h]).toEqual([192, 144]);
    expect([PROP_KINDS.da_khe.w, PROP_KINDS.da_khe.h]).toEqual([96, 88]);
    for (const k of Object.values(PROP_KINDS))
      for (const b of k.blocks) {
        expect(b.x).toBeGreaterThanOrEqual(-k.w / 2);
        expect(b.x + b.w).toBeLessThanOrEqual(k.w / 2);
        expect(b.y).toBeGreaterThanOrEqual(-k.h);
        expect(b.y + b.h).toBeLessThanOrEqual(0);
      }
  });

  it("lư chặn tường, mái thì đi ra sau được; biên trùng đúng cạnh", () => {
    const m = new GameMap(def([at("lu_tranh")]));
    // chặn x 582..698, y 344..400 (biên trái / trên tính là chặn, biên phải / đáy thì không)
    expect(m.isBlockedPx(640, 390)).toBe(true);
    expect(m.isBlockedPx(582, 344)).toBe(true);
    expect(m.isBlockedPx(581, 390)).toBe(false);
    expect(m.isBlockedPx(697, 390)).toBe(true);
    expect(m.isBlockedPx(698, 390)).toBe(false);
    expect(m.circleBlocked(698 + R, 390, R)).toBe(false);
    expect(m.circleBlocked(698 + R - 0.5, 390, R)).toBe(true);
    expect(m.isBlockedPx(640, 400)).toBe(false);
    expect(m.isBlockedPx(640, 343)).toBe(false);
    expect(m.circleBlocked(582 - R, 390, R)).toBe(true);
    expect(m.circleBlocked(582 - R - 0.5, 390, R)).toBe(false);
    expect(m.circleBlocked(640, 400 + R, R)).toBe(false);
  });

  it("đi vào lư bị dừng và trượt dọc tường", () => {
    const m = new GameMap(def([at("lu_tranh")]));
    const p = m.moveWithCollision(640, 415, 5, -10, R);
    expect(p).toEqual({ x: 645, y: 415 });
  });

  it("cửa thất: đi lọt lối giữa, đụng hai trụ", () => {
    const m = new GameMap(def([at("cua_that")]));
    let p = { x: 640, y: 440 };
    for (let i = 0; i < 10; i++) p = m.moveWithCollision(p.x, p.y, 0, -8, R);
    expect(p.y).toBe(360);
    // lệch khỏi giữa cửa 20 px mỗi bên vẫn lọt (bàn phím không canh được từng px)
    for (const x of [620, 660])
      expect(m.moveWithCollision(x, 385, 0, -8, R)).toEqual({ x, y: 377 });
    // đứng chạm mép trụ, và thân to trùm góc trụ mà 5 điểm mẫu đều ở ngoài: vẫn phải bị chặn
    expect(m.circleBlocked(640 - 22, 388, R)).toBe(true);
    expect(m.circleBlocked(640 + 22, 388, R)).toBe(true);
    expect(m.circleBlocked(640, 420, 40)).toBe(true);
  });

  it("trận đồ đi qua được và vật không đổi ô nào", () => {
    const m = new GameMap(def([at("tran_do")]));
    for (let y = 328; y <= 400; y += 4)
      for (let x = 592; x <= 688; x += 4) expect(m.circleBlocked(x, y, R)).toBe(false);
    const co = new GameMap(def([at("lu_tranh")]));
    expect(co.tiles).toEqual(new GameMap(def()).tiles);
    expect(co.props).toHaveLength(1);
  });

  it("bản đồ thường chỉ có vật đi qua được (không đổi va chạm)", () => {
    for (const d of [...MAPS, ...PROCEDURAL_MAPS, ...DUNGEON_MAPS, ...ARENA_MAPS])
      for (const p of d.props ?? [])
        expect(PROP_KINDS[p.kind].blocks, `${d.id}/${p.id}`).toEqual([]);
  });

  it.each([
    ["loại lạ", [{ id: "a", kind: "constructor" as never, x: 640, y: 400 }], /loại lạ/],
    ["id trùng", [at("tran_do"), at("tran_do", 200, 200)], /trùng/],
    ["ra ngoài", [at("lu_tranh", 40, 400)], /nằm gọn/],
    ["toạ độ NaN", [at("lu_tranh", NaN, 400)], /hữu hạn/],
    ["chặn trấn", [at("lu_tranh", 640, 1040)], /tâm trấn/],
  ])("từ chối %s", (_, props, re) => {
    expect(() => new GameMap(def(props))).toThrow(re);
  });

  it("từ chối vật chặn cổng", () => {
    const portals = [
      {
        id: "p",
        name: "P",
        x: 640,
        y: 390,
        r: 32,
        safeR: 96,
        spawn: { x: 640, y: 440 },
        toMap: "x",
        toPortal: "y",
      },
    ];
    expect(() => new GameMap({ ...def([at("lu_tranh")]), portals })).toThrow(/cổng p/);
  });
});
