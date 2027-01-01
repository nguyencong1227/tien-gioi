import { describe, expect, it } from "vitest";
import {
  canLandAt,
  canTakeOffAt,
  FLY_LAND_MS,
  FLY_SPEED_CAP,
  FLY_TAKEOFF_MS,
  flyMove,
  flySpeed,
  isFlyAsk,
  parseFlyNotice,
  parseFlyRequest,
} from "./flight";
import { GameMap, T, TILE, type MapDef } from "./map";
import { PLAYER_RADIUS } from "./game";

const W = 40;
const H = 30;
const R = PLAYER_RADIUS;
/** Tâm ô -> px */
const at = (t: number) => t * TILE + TILE / 2;

/** Cỏ trơn; một dải nước dọc cột 20-22 chia đôi bản đồ; trấn ở góc trái trên. */
function make(extra: Partial<MapDef> = {}): GameMap {
  const tiles = new Uint8Array(W * H).fill(T.Grass);
  for (let y = 0; y < H; y++) for (let x = 20; x <= 22; x++) tiles[y * W + x] = T.Water;
  return new GameMap({
    id: "thu_bay",
    name: "Thử bay",
    seed: 1,
    w: W,
    h: H,
    town: { cx: 5, cy: 5, r: 3 },
    tiles,
    ...extra,
  });
}

describe("ngự kiếm (mục 138.2)", () => {
  it("tốc độ bay gấp đôi tốc độ đi, không quá trần", () => {
    expect(flySpeed(182)).toBe(364);
    expect(flySpeed(100)).toBe(200);
    expect(flySpeed(300)).toBe(FLY_SPEED_CAP);
  });

  it("tin fly chỉ nhận { on: boolean }", () => {
    expect(parseFlyRequest({ on: true })).toEqual({ on: true });
    expect(parseFlyRequest({ on: false, x: 1 })).toEqual({ on: false });
    for (const bad of [null, undefined, 1, "on", {}, { on: 1 }, { on: "true" }])
      expect(parseFlyRequest(bad)).toBeUndefined();
  });

  it("bay qua được nước, đi bộ thì không", () => {
    const m = make();
    const y = at(20);
    expect(m.moveWithCollision(at(19), y, TILE, 0, R).x).toBe(at(19));
    expect(flyMove(m, at(19), y, TILE, 0, R)).toEqual({ x: at(20), y });
  });

  it("chặn ở bốn mép bản đồ", () => {
    const m = make();
    expect(flyMove(m, at(38), at(28), 500, 500, R)).toEqual({ x: m.worldW - R, y: m.worldH - R });
    expect(flyMove(m, at(30), at(1), -9999, -500, R)).toMatchObject({ y: R });
    expect(flyMove(m, at(1), at(20), -500, 0, R)).toEqual({ x: R, y: at(20) });
  });

  it("không bay vào khu an toàn, vẫn trượt dọc ranh; ở sẵn trong thì bay ra được", () => {
    const m = make();
    const { x: cx, y: cy, r } = m.townPx;
    const outside = cx + r + R + 5;
    expect(m.inSafe(outside, cy, R)).toBe(false);
    expect(flyMove(m, outside, cy, -20, 0, R)).toEqual({ x: outside, y: cy });
    expect(flyMove(m, outside, cy, -20, 20, R)).toEqual({ x: outside, y: cy + 20 });
    expect(flyMove(m, cx, cy, 20, 0, R)).toEqual({ x: cx + 20, y: cy });
  });

  it("cất cánh: ngoài khu an toàn, chỉ ở bản đồ thế giới", () => {
    expect(canTakeOffAt(make(), at(10), at(20), R)).toBe(true);
    expect(canTakeOffAt(make(), at(5), at(5), R)).toBe(false);
    for (const kind of ["dungeon", "arena", "hidden"] as const)
      expect(canTakeOffAt(make({ kind }), at(10), at(20), R), kind).toBe(false);
  });

  it("đáp: trên đất nối về trấn thì được; giữa nước, trong trấn, bờ bên kia thì không", () => {
    const m = make();
    expect(canLandAt(m, at(10), at(20), R)).toBe(true);
    expect(canLandAt(m, at(21), at(20), R)).toBe(false);
    expect(canLandAt(m, at(5), at(5), R)).toBe(false);
    expect(canLandAt(m, at(30), at(20), R)).toBe(false);
    // thân lấn xuống nước
    expect(canLandAt(m, 20 * TILE - 2, at(20), R)).toBe(false);
  });

  it("đảo bay khai trên bản đồ thì đáp được, ngoài đảo vẫn không", () => {
    const m = make({ flyIslands: [{ x: 28, y: 18, w: 5, h: 5 }] });
    expect(canLandAt(m, at(30), at(20), R)).toBe(true);
    expect(canLandAt(m, at(35), at(20), R)).toBe(false);
    expect(canLandAt(m, at(30), at(10), R)).toBe(false);
  });
});

describe("tin ngự kiếm máy chủ báo chủ", () => {
  it("chỉ `ask: true` là câu hỏi, không lẫn với ý định cất / đáp", () => {
    expect(isFlyAsk({ ask: true })).toBe(true);
    expect(isFlyAsk({ ask: 1 })).toBe(false);
    expect(isFlyAsk(null)).toBe(false);
    expect(parseFlyRequest({ ask: true })).toBeUndefined();
  });

  it("nhận đúng bốn loại; thời gian đứng yên không được quá luật", () => {
    expect(parseFlyNotice({ kind: "ready" })).toEqual({ kind: "ready" });
    expect(parseFlyNotice({ kind: "cancel", ms: 5 })).toEqual({ kind: "cancel" });
    expect(parseFlyNotice({ kind: "takeoff", ms: FLY_TAKEOFF_MS })).toEqual({
      kind: "takeoff",
      ms: FLY_TAKEOFF_MS,
    });
    expect(parseFlyNotice({ kind: "land", ms: FLY_LAND_MS })).toBeDefined();
    for (const ms of [0, -1, NaN, FLY_LAND_MS + 1, "400"])
      expect(parseFlyNotice({ kind: "land", ms })).toBeUndefined();
    expect(parseFlyNotice({ kind: "bay" })).toBeUndefined();
    expect(parseFlyNotice(undefined)).toBeUndefined();
  });
});
