// Run của Vô Nhai Uyên dùng chung phần phòng tạm của bí cảnh (T2.1): `runDefOf` / `entryMapOf` / `isTowerRun`, tháp không mở được bằng đường bí cảnh,
// không gửi HUD bí cảnh. World giả (như `dungeon.test.ts`).
import { describe, expect, it } from "vitest";
import {
  DEFAULT_MAP,
  DEFAULT_MAP_ID,
  HAC_PHONG_ID,
  LINH_HU_ID,
  NPC_BY_ID,
  TOWER_RUN_DEF,
  TOWER_RUN_ID,
  getMap,
} from "@tien-gioi/shared";
import { Hub } from "../hub";
import {
  GATEKEEPER_ID,
  bossKilled,
  entryMapOf,
  isTowerRun,
  memberJoined,
  openDungeon,
  runReady,
  sendDungeonState,
  type Run,
} from "./dungeon";
import { addMonster, addPlayer, makeWorld } from "./test-helpers";

const gate = NPC_BY_ID[GATEKEEPER_ID];

function towerRun(over: Partial<Run> = {}): Run {
  return {
    id: "ab".repeat(16),
    dungeonId: TOWER_RUN_ID,
    roomId: null,
    leader: "alpha",
    members: new Map([["alpha", { key: "alpha", name: "Alpha", status: "invited" }]]),
    phase: "gathering",
    openedAt: 0,
    inviteUntil: 60_000,
    startedAt: null,
    deadline: 60_000,
    exitAt: null,
    endReason: null,
    ...over,
  };
}

describe("isTowerRun / entryMapOf", () => {
  it("chỉ run có dungeonId của tháp là run tháp", () => {
    expect(isTowerRun(towerRun())).toBe(true);
    expect(isTowerRun({ dungeonId: LINH_HU_ID })).toBe(false);
    expect(isTowerRun({ dungeonId: "constructor" })).toBe(false);
  });

  it("run có entryMapId thì lấy nó; không thì lấy của định nghĩa phòng; run lạ thì undefined", () => {
    expect(entryMapOf(towerRun({ entryMapId: HAC_PHONG_ID }))).toBe(HAC_PHONG_ID);
    expect(entryMapOf(towerRun())).toBe(TOWER_RUN_DEF.entryMapId);
    expect(entryMapOf({ dungeonId: LINH_HU_ID })).toBe(DEFAULT_MAP_ID);
    expect(entryMapOf({ dungeonId: "khong_co" })).toBeUndefined();
    expect(entryMapOf({ dungeonId: "khong_co", entryMapId: HAC_PHONG_ID })).toBe(HAC_PHONG_ID);
    expect(getMap(HAC_PHONG_ID)).toBeDefined();
  });
});

describe("tháp KHÔNG mở được bằng đường bí cảnh", () => {
  it("`dungeonOpen { dungeonId: tháp }` bị từ chối, không lập run", () => {
    const hub = new Hub();
    const lh = makeWorld(DEFAULT_MAP, hub);
    const a = addPlayer(lh.w, "Alpha", 5, 0);
    a.p.x = gate.x;
    a.p.y = gate.y;
    expect(openDungeon(lh.w, "Alpha", { dungeonId: TOWER_RUN_ID })).toBeNull();
    expect(hub.runs.size).toBe(0);
    expect(lh.dungeonInvites).toHaveLength(0);
  });
});

describe("run tháp trong phần phòng tạm của bí cảnh", () => {
  it("runReady mời thành viên (tra được định nghĩa phòng của tháp)", () => {
    const hub = new Hub();
    const lh = makeWorld(DEFAULT_MAP, hub);
    addPlayer(lh.w, "Alpha", 5, 0);
    const run = towerRun();
    hub.runs._add(run, lh.w.now);
    runReady(lh.w, run, "Room1");
    expect(run.roomId).toBe("Room1");
    expect(lh.dungeonInvites).toHaveLength(1);
    expect(lh.dungeonInvites[0].msg).toMatchObject({
      runId: run.id,
      dungeonId: TOWER_RUN_ID,
      from: "Alpha",
    });
  });

  it("memberJoined: người đầu tiên vào thì run chạy và đồng hồ khởi điểm theo định nghĩa của tháp", () => {
    const hub = new Hub();
    const lh = makeWorld(DEFAULT_MAP, hub);
    addPlayer(lh.w, "Alpha", 5, 0);
    const run = towerRun({ roomId: "Room1" });
    hub.runs._add(run, lh.w.now);
    memberJoined(lh.w, run, "alpha");
    expect(run.phase).toBe("running");
    expect(run.startedAt).toBe(lh.w.now);
    expect(run.deadline).toBe(lh.w.now + TOWER_RUN_DEF.timeLimitMs);
    expect(run.members.get("alpha")?.status).toBe("inside");
  });

  it("sendDungeonState KHÔNG gửi HUD bí cảnh cho run tháp (tháp có tin riêng)", () => {
    const hub = new Hub();
    const lh = makeWorld(DEFAULT_MAP, hub);
    addPlayer(lh.w, "Alpha", 5, 0);
    const run = towerRun({ roomId: "Room1" });
    hub.runs._add(run, lh.w.now);
    memberJoined(lh.w, run, "alpha");
    sendDungeonState(lh.w, run);
    expect(lh.dungeonStates).toHaveLength(0);
  });

  it("bossKilled không bao giờ thắng run tháp (kể cả khi một quái chết)", () => {
    const hub = new Hub();
    const lh = makeWorld(DEFAULT_MAP, hub);
    addPlayer(lh.w, "Alpha", 5, 0);
    const run = towerRun({ roomId: "Room1" });
    hub.runs._add(run, lh.w.now);
    lh.w.runId = run.id;
    memberJoined(lh.w, run, "alpha");
    const { mc } = addMonster(lh.w, "yeu_vuong", 100, 100);
    bossKilled(lh.w, mc);
    expect(run.phase).toBe("running");
    expect(run.exitAt).toBeNull();
    expect(lh.dungeonEnds).toHaveLength(0);
  });
});
