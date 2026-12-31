import {
  GameMap,
  T,
  TILE,
  WAYPOINT_CALM_MS,
  WAYPOINT_USE_PX,
  type MapDef,
} from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";
import { addPlayer, makeWorld } from "./test-helpers";
import { tickWorld } from "./tick";
import { sendWaypoints, useWaypoint } from "./waypoint";

const W = 64;
const TRAN = { id: "tran", name: "Trấn", x: 20 * TILE, y: 20 * TILE };
const XA = { id: "xa", name: "Đồi", x: 50 * TILE, y: 50 * TILE };
const DEF: MapDef = {
  id: "mau_dich_chuyen",
  name: "Mẫu",
  seed: 1,
  w: W,
  h: W,
  town: { cx: 20, cy: 20, r: 4 },
  tiles: Uint8Array.from({ length: W * W }, (_, i) =>
    i % W === 0 || i % W === W - 1 || i < W || i >= W * (W - 1) ? T.Rock : T.Grass,
  ),
  monsterCap: {},
  waypoints: [TRAN, XA],
};

function setup() {
  const h = makeWorld(new GameMap(DEF));
  const { p, c } = addPlayer(h.w, "a");
  const at = (x: number, y: number) => Object.assign(p, { x, y });
  at(TRAN.x, TRAN.y);
  c.lastHitAt = -1e9;
  return { ...h, p, c, at };
}

describe("dịch chuyển trong bản đồ (mục 131)", () => {
  it("điểm ở trấn mở sẵn; điểm xa phải đi tới mới mở, ghi vào hồ sơ và báo chủ", () => {
    const t = setup();
    sendWaypoints(t.w, "a");
    expect(t.waypointMsgs.at(-1)!.msg.ids).toEqual(["tran"]);
    expect(useWaypoint(t.w, "a", "xa")).toBe(false);
    t.at(XA.x + WAYPOINT_USE_PX, XA.y);
    tickWorld(t.w, 50);
    expect(t.c.save.waypoints).toEqual(["xa"]);
    expect(t.waypointMsgs.at(-1)!.msg.ids).toEqual(["tran", "xa"]);
    const n = t.waypointMsgs.length;
    tickWorld(t.w, 50); // đã mở thì không báo lại
    expect(t.waypointMsgs.length).toBe(n);
  });

  it("đứng ở điểm đã mở thì tới được điểm đã mở khác", () => {
    const t = setup();
    t.c.save.waypoints = ["xa"];
    t.p.meditating = true;
    t.c.inputs.push({ seq: 1, dx: 1, dy: 0 });
    expect(useWaypoint(t.w, "a", "xa")).toBe(true);
    // tới nơi đứng phía nam tâm điểm 24 px để trụ không che người
    expect([t.p.x, t.p.y, t.p.px, t.p.py]).toEqual([XA.x, XA.y + 24, XA.x, XA.y + 24]);
    expect(t.p.meditating).toBe(false);
    expect(t.c.inputs).toHaveLength(0);
    expect(useWaypoint(t.w, "a", "tran")).toBe(true);
  });

  it("phía nam bị chắn thì tới đúng tâm điểm", () => {
    const tiles = DEF.tiles!.slice();
    tiles[51 * W + 50] = T.Rock; // ô ngay dưới điểm Đồi
    const h = makeWorld(new GameMap({ ...DEF, tiles }));
    const { p, c } = addPlayer(h.w, "a");
    Object.assign(p, { x: TRAN.x, y: TRAN.y });
    c.lastHitAt = -1e9;
    c.save.waypoints = ["xa"];
    expect(useWaypoint(h.w, "a", "xa")).toBe(true);
    expect([p.x, p.y]).toEqual([XA.x, XA.y]);
  });

  it("giữa đồng thì không đi được, id lạ và hồ sơ rác bị bỏ qua", () => {
    const t = setup();
    t.c.save.waypoints = ["xa"];
    t.at(35 * TILE, 35 * TILE);
    expect(useWaypoint(t.w, "a", "xa")).toBe(false);
    t.c.save.waypoints = [];
    t.at(XA.x, XA.y); // đứng cạnh điểm CHƯA mở cũng không đi được từ đó
    expect(useWaypoint(t.w, "a", "tran")).toBe(false);
    t.c.save.waypoints = ["xa"];
    t.at(TRAN.x, TRAN.y);
    for (const id of ["constructor", 3, undefined]) expect(useWaypoint(t.w, "a", id)).toBe(false);
    t.c.save.waypoints = "xa" as unknown as string[];
    expect(useWaypoint(t.w, "a", "xa")).toBe(false);
    expect(t.p.x).toBe(TRAN.x);
  });

  it("vừa bị đánh hoặc vừa đánh trong 10 giây thì chưa đi được", () => {
    for (const field of ["lastHitAt", "lastDealtAt"] as const) {
      const t = setup();
      t.c.save.waypoints = ["xa"];
      t.c[field] = t.w.now - (WAYPOINT_CALM_MS - 500);
      expect(useWaypoint(t.w, "a", "xa"), field).toBe(false);
      expect(t.toasts.at(-1)!.msg.text).toContain("1 giây");
      t.c[field] = t.w.now - WAYPOINT_CALM_MS;
      expect(useWaypoint(t.w, "a", "xa"), field).toBe(true);
    }
  });
});
