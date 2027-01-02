import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  FLY_LAND_MS,
  FLY_MIN_REALM,
  FLY_TAKEOFF_MS,
  GameMap,
  PLAYER_RADIUS,
  T,
  TILE,
  flySpeed,
} from "@tien-gioi/shared";
import { FlightClient, predictStep } from "./flight-client";
import { FLY_BUSY_TEXT } from "@tien-gioi/shared";

const W = 40;
const H = 30;
/** Cỏ trơn, một dải nước dọc cột 20-22. */
function make(): GameMap {
  const tiles = new Uint8Array(W * H).fill(T.Grass);
  for (let y = 0; y < H; y++) for (let x = 20; x <= 22; x++) tiles[y * W + x] = T.Water;
  return new GameMap({
    id: "thu_bay",
    name: "Thử bay",
    w: W,
    h: H,
    town: { cx: 4, cy: 4, r: 2 },
    tiles,
  } as unknown as ConstructorParameters<typeof GameMap>[0]);
}

describe("FlightClient", () => {
  it("nút chỉ hiện khi máy chủ báo `ready` VÀ đủ cảnh giới; `reset` thì quên", () => {
    const f = new FlightClient();
    expect(f.offered(FLY_MIN_REALM)).toBe(false);
    f.onNotice({ kind: "ready" }, 0);
    expect(f.offered(FLY_MIN_REALM)).toBe(true);
    expect(f.offered(FLY_MIN_REALM - 1)).toBe(false);
    f.reset();
    expect(f.offered(FLY_MIN_REALM)).toBe(false);
  });

  it("đứng yên đúng quãng máy chủ báo; `cancel` thả ngay; tin hỏng bỏ qua", () => {
    const f = new FlightClient();
    f.onNotice({ kind: "takeoff", ms: FLY_TAKEOFF_MS }, 1000);
    expect(f.holding(1000 + FLY_TAKEOFF_MS - 1)).toBe(true);
    expect(f.holding(1000 + FLY_TAKEOFF_MS)).toBe(false);
    f.onNotice({ kind: "land", ms: FLY_LAND_MS }, 5000);
    expect(f.holding(5001)).toBe(true);
    f.onNotice({ kind: "cancel" }, 5002);
    expect(f.holding(5003)).toBe(false);
    f.onNotice({ kind: "takeoff", ms: 1e9 }, 6000);
    expect(f.holding(6001)).toBe(false);
  });
});

describe("predictStep", () => {
  it("đi bộ bị nước chặn; bay thì qua, nhanh theo `flySpeed`", () => {
    const map = make();
    const x = 20 * TILE - PLAYER_RADIUS - 1;
    const y = 15 * TILE;
    const step = (flying: boolean) =>
      predictStep(map, flying, x, y, 1, 0, 180, 0.05, PLAYER_RADIUS);
    expect(step(false).x).toBeLessThan(x + 180 * 0.05);
    expect(step(true).x).toBeCloseTo(x + flySpeed(180) * 0.05);
  });
});

describe("chặn hành động khi ngự kiếm", () => {
  it("dưới đất thì làm được; đang bay thì chặn, lời nhắc không dồn", () => {
    const f = new FlightClient();
    expect(f.refusal(false, 10_000)).toBeNull();
    expect(f.refusal(true, 10_000)).toBe(FLY_BUSY_TEXT);
    expect(f.refusal(true, 10_100)).toBe("");
    expect(f.refusal(true, 11_500)).toBe(FLY_BUSY_TEXT);
  });

  it("đang vận cất cánh / khựng đáp cũng chặn", () => {
    const f = new FlightClient();
    f.onNotice({ kind: "takeoff", ms: FLY_TAKEOFF_MS }, 1000);
    expect(f.refusal(false, 1001)).toBe(FLY_BUSY_TEXT);
    expect(f.refusal(false, 1000 + FLY_TAKEOFF_MS)).toBeNull();
  });

  it("cảnh gọi chốt chặn ở MỌI hành động dưới đất có nút / phím", () => {
    const scene = readFileSync(new URL("./scenes/WorldScene.ts", import.meta.url), "utf8");
    for (const name of [
      "slash",
      "sword",
      "castSlot",
      "toggleMeditate",
      "pickupNearest",
      "talkClosestNpc",
      "requestBreakthrough",
    ]) {
      const start = scene.indexOf(`  private ${name}(`);
      const body = scene.slice(start, scene.indexOf("\n  }\n", start));
      expect(body, name).toContain("this.airBlocked()");
    }
  });
});
