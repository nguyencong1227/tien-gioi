// Vô Nhai Uyên, phần máy chủ (T2.2): điều kiện mở, mở run, dựng tầng, thắng / lên tầng / thua, nhịp tick, gục. World giả (như `dungeon.test.ts`), hai phòng chung Hub.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  DEFAULT_MAP,
  DEFAULT_MAP_ID,
  DUNGEON_INVITE_MS,
  DUNGEON_OPEN_COOLDOWN_MS,
  dayKey,
  LINH_HU_MAP_ID,
  MAX_DUNGEON_RUNS,
  NPC_BY_ID,
  TOWER_DAILY_FLOORS,
  TOWER_FLOORS,
  TOWER_FLOORS_PER_RUN,
  TOWER_LOOT_MS,
  TOWER_NPCS,
  TOWER_RETRY_MS,
  TOWER_REWARD,
  TOWER_RUN_ID,
  getMap,
  INVENTORY_SLOTS,
  QUESTS,
  towerFloorOf,
  type TowerRole,
} from "@tien-gioi/shared";
import { Hub } from "../hub";
import { killMonster } from "./combat";
import { tickWorld } from "./tick";
import {
  dungeonFall,
  memberJoined,
  openDungeon,
  tickDungeonRun,
  type Run,
  type TowerRunState,
} from "./dungeon";
import { partyAnswer, partyInvite } from "./party";
import {
  TOWER_EXIT_DELAY_MS,
  checkTowerOpen,
  finishTower,
  openTower,
  payTowerFloorReward,
  startFloor,
  tickTowerRun,
  towerKilled,
  towerLeaderKey,
  towerMemberJoined,
  towerNext,
  towerNoReward,
  towerNotOpen,
  towerOpenFailMessage,
  towerSpots,
  type TowerMemberCheck,
  type TowerOpenFail,
} from "./tower";
import { addPlayer, makeWorld } from "./test-helpers";
import type { World } from "../world";

const NPC_ID = "truong_tran";
const npc = NPC_BY_ID[NPC_ID]!;
const LINH_HU = getMap(LINH_HU_MAP_ID)!;
const LEADER = "Alpha";
const MEMBER = "Bravo";
const key = (n: string) => n.toLowerCase();
const NGUYEN_ANH = 4;

/** Các ca cần NPC đứng gần thì thêm tạm `truong_tran` (bảng thật có `vo_nhai`, E thêm ở T4 #2055) rồi gỡ sau mỗi ca. */
beforeEach(() => {
  (TOWER_NPCS as string[]).push(NPC_ID);
});
afterEach(() => {
  (TOWER_NPCS as string[]).length = 0;
});

const okMember = (over: Partial<TowerMemberCheck> = {}): TowerMemberCheck => ({
  name: "A",
  online: true,
  alive: true,
  step: 40,
  inRun: false,
  reconnecting: false,
  canEnterFloor: true,
  retryLeftMs: 0,
  ...over,
});
const okInput = (members: TowerMemberCheck[] = [okMember()]) => ({
  isLeader: true,
  members,
  runsOpen: 0,
  cooldownLeftMs: 0,
});

describe("checkTowerOpen (thuần)", () => {
  it("đủ điều kiện thì ok", () => {
    expect(checkTowerOpen(okInput())).toEqual({ ok: true });
    expect(checkTowerOpen(okInput([okMember(), okMember({ name: "B" })]))).toEqual({ ok: true });
    const four = Array.from({ length: 4 }, (_, i) => okMember({ name: `M${i}` }));
    expect(checkTowerOpen(okInput(four))).toEqual({ ok: true }); // đúng trần cỡ đội
  });

  it("từng lý do, đúng thứ tự kiểm (lỗi đầu tiên được báo) và có tên người vướng", () => {
    const fail = (i: ReturnType<typeof okInput>) => checkTowerOpen(i);
    expect(fail({ ...okInput(), isLeader: false })).toEqual({ ok: false, reason: "not_leader" });
    expect(fail(okInput([]))).toEqual({ ok: false, reason: "party_size" });
    const big = Array.from({ length: 5 }, (_, i) => okMember({ name: `M${i}` }));
    expect(fail(okInput(big))).toEqual({ ok: false, reason: "party_size" });
    expect(fail(okInput([okMember({ online: false, name: "X" })]))).toEqual({
      ok: false,
      reason: "offline",
      who: "X",
    });
    expect(fail(okInput([okMember({ alive: false, name: "X" })]))).toMatchObject({
      reason: "dead",
    });
    expect(fail(okInput([okMember({ inRun: true, name: "X" })]))).toMatchObject({ reason: "busy" });
    expect(fail(okInput([okMember({ reconnecting: true })]))).toMatchObject({
      reason: "reconnecting",
    });
    expect(fail(okInput([okMember({ step: 0 })]))).toMatchObject({ reason: "low_realm" });
    expect(fail(okInput([okMember({ canEnterFloor: false })]))).toMatchObject({
      reason: "floor_locked",
    });
    expect(fail(okInput([okMember({ retryLeftMs: 1 })]))).toMatchObject({ reason: "retry_wait" });
    expect(fail({ ...okInput(), runsOpen: MAX_DUNGEON_RUNS })).toEqual({
      ok: false,
      reason: "runs_full",
    });
    expect(fail({ ...okInput(), cooldownLeftMs: 1 })).toEqual({ ok: false, reason: "cooldown" });
    // thứ tự: không phải đội trưởng được báo trước cỡ đội; người vướng đầu tiên được báo trước run đầy
    expect(fail({ isLeader: false, members: [], runsOpen: 99, cooldownLeftMs: 9 }).ok).toBe(false);
    expect(
      fail({
        isLeader: true,
        members: [okMember({ name: "P", alive: false }), okMember({ name: "Q", step: 0 })],
        runsOpen: MAX_DUNGEON_RUNS,
        cooldownLeftMs: 5,
      }),
    ).toEqual({ ok: false, reason: "dead", who: "P" });
  });

  it("mọi lý do có câu báo người chơi, có tên khi biết", () => {
    const reasons: TowerOpenFail[] = [
      "not_leader",
      "party_size",
      "offline",
      "dead",
      "low_realm",
      "busy",
      "reconnecting",
      "floor_locked",
      "retry_wait",
      "runs_full",
      "cooldown",
    ];
    for (const r of reasons) {
      expect(towerOpenFailMessage(r).length, r).toBeGreaterThan(5);
      expect(towerOpenFailMessage(r, "Bravo"), r).toBeTypeOf("string");
    }
    expect(towerOpenFailMessage("dead", "Bravo")).toContain("Bravo");
    expect(towerOpenFailMessage("dead")).toContain("đồng đội");
  });
});

describe("openTower", () => {
  function setup() {
    const hub = new Hub();
    const lh = makeWorld(DEFAULT_MAP, hub);
    const a = addPlayer(lh.w, LEADER, NGUYEN_ANH, 0);
    a.p.x = npc.x;
    a.p.y = npc.y;
    return { hub, lh, a };
  }
  const lastToast = (t: { lh: ReturnType<typeof makeWorld> }) => t.lh.toasts.at(-1)?.msg.text;

  it("đội trưởng đủ điều kiện: lập run tháp (gathering, có Run.tower, chỗ vào = bản đồ của NPC) và mời", () => {
    const t = setup();
    const run = openTower(t.lh.w, LEADER, { npcId: NPC_ID, floor: 1 })!;
    expect(run).not.toBeNull();
    expect(run.dungeonId).toBe(TOWER_RUN_ID);
    expect(run.phase).toBe("gathering");
    expect(run.entryMapId).toBe(DEFAULT_MAP_ID);
    expect(run.leader).toBe(key(LEADER));
    expect(run.inviteUntil).toBe(t.lh.w.now + DUNGEON_INVITE_MS);
    expect(run.tower).toMatchObject({
      startFloor: 1,
      floor: 1,
      runFloors: 0,
      phase: "waiting",
      goalLeft: 0,
    });
    expect(t.hub.runs.size).toBe(1);
    expect(t.lh.dungeonInvites).toHaveLength(1);
    expect(t.lh.dungeonInvites[0].msg).toMatchObject({ runId: run.id, dungeonId: TOWER_RUN_ID });
  });

  it("có hook phòng: gọi hook, chưa mời cho tới khi phòng sẵn sàng", () => {
    const t = setup();
    const hook = vi.fn();
    t.lh.w.onDungeonOpen = hook;
    const run = openTower(t.lh.w, LEADER, { npcId: NPC_ID, floor: 1 })!;
    expect(hook).toHaveBeenCalledWith(run);
    expect(t.lh.dungeonInvites).toHaveLength(0);
  });

  it("tin rác thì bỏ im lặng, không lập run", () => {
    const t = setup();
    for (const raw of [
      undefined,
      null,
      5,
      "x",
      [],
      {},
      { npcId: NPC_ID },
      { npcId: NPC_ID, floor: "1" },
      { npcId: NPC_ID, floor: 0 },
      { npcId: NPC_ID, floor: 41 },
      { npcId: 5, floor: 1 },
    ]) {
      expect(openTower(t.lh.w, LEADER, raw)).toBeNull();
    }
    expect(t.hub.runs.size).toBe(0);
    expect(t.lh.toasts).toHaveLength(0);
  });

  it("NPC không có trong TOWER_NPCS (bảng rỗng = tháp chưa mở cho ai): từ chối", () => {
    const t = setup();
    (TOWER_NPCS as string[]).length = 0;
    expect(openTower(t.lh.w, LEADER, { npcId: NPC_ID, floor: 1 })).toBeNull();
    expect(lastToast(t)).toMatch(/Thủ Môn Vô Nhai/);
    expect(t.hub.runs.size).toBe(0);
  });

  it("đứng xa NPC: từ chối; người không có trong phòng: từ chối", () => {
    const t = setup();
    t.a.p.x = npc.x + 500;
    expect(openTower(t.lh.w, LEADER, { npcId: NPC_ID, floor: 1 })).toBeNull();
    expect(openTower(t.lh.w, "KhongCo", { npcId: NPC_ID, floor: 1 })).toBeNull();
    expect(t.hub.runs.size).toBe(0);
  });

  it("chưa đủ cảnh giới: từ chối với tên", () => {
    const hub = new Hub();
    const lh = makeWorld(DEFAULT_MAP, hub);
    const a = addPlayer(lh.w, LEADER, 1, 8);
    a.p.x = npc.x;
    a.p.y = npc.y;
    expect(openTower(lh.w, LEADER, { npcId: NPC_ID, floor: 1 })).toBeNull();
    expect(lh.toasts.at(-1)?.msg.text).toMatch(/cảnh giới/);
  });

  it("tầng chưa mở theo chân linh (chỉ vào tới best + 1): từ chối; có best thì vào được", () => {
    const t = setup();
    expect(openTower(t.lh.w, LEADER, { npcId: NPC_ID, floor: 2 })).toBeNull();
    expect(lastToast(t)).toMatch(/chưa mở tới tầng này/);
    t.a.c.soul.tower = { best: 5 };
    expect(openTower(t.lh.w, LEADER, { npcId: NPC_ID, floor: 6 })).not.toBeNull();
    t.hub.runs.clear();
    t.lh.w.now += 10_000;
    expect(openTower(t.lh.w, LEADER, { npcId: NPC_ID, floor: 7 })).toBeNull();
    expect(openTower(t.lh.w, LEADER, { npcId: NPC_ID, floor: 3 })).not.toBeNull(); // chơi lại tầng thấp
  });

  it("vừa thua: chưa mở lại được trong TOWER_RETRY_MS, hết hồi thì mở được", () => {
    const t = setup();
    t.hub.runs.setTowerRetry(key(LEADER), t.lh.w.now);
    expect(openTower(t.lh.w, LEADER, { npcId: NPC_ID, floor: 1 })).toBeNull();
    expect(lastToast(t)).toMatch(/vừa thua/);
    t.lh.w.now += TOWER_RETRY_MS;
    expect(openTower(t.lh.w, LEADER, { npcId: NPC_ID, floor: 1 })).not.toBeNull();
  });

  it("đang ở trong một run khác: từ chối", () => {
    const t = setup();
    expect(openTower(t.lh.w, LEADER, { npcId: NPC_ID, floor: 1 })).not.toBeNull();
    t.lh.w.now += 10_000; // qua hồi chiêu mở
    expect(openTower(t.lh.w, LEADER, { npcId: NPC_ID, floor: 1 })).toBeNull();
    expect(lastToast(t)).toMatch(/đang ở trong một bí cảnh hoặc tháp khác/);
  });

  it("trần số run đang mở (MAX_DUNGEON_RUNS): từ chối", () => {
    const t = setup();
    for (let i = 0; i < MAX_DUNGEON_RUNS; i++)
      t.hub.runs._add({ ...fakeRun(`z${i}`), id: i.toString(16).padStart(32, "0") }, 0);
    expect(openTower(t.lh.w, LEADER, { npcId: NPC_ID, floor: 1 })).toBeNull();
    expect(lastToast(t)).toMatch(/đều đang đầy/);
  });

  it("hồi chiêu mở của đội trưởng: vừa mở xong (run đã xoá) mà mở lại ngay thì từ chối, hết hồi thì được", () => {
    const t = setup();
    const run = openTower(t.lh.w, LEADER, { npcId: NPC_ID, floor: 1 })!;
    t.hub.runs._remove(run);
    expect(openTower(t.lh.w, LEADER, { npcId: NPC_ID, floor: 1 })).toBeNull();
    expect(lastToast(t)).toMatch(/Đợi một lát/);
    t.lh.w.now += DUNGEON_OPEN_COOLDOWN_MS;
    expect(openTower(t.lh.w, LEADER, { npcId: NPC_ID, floor: 1 })).not.toBeNull();
  });

  it("đội: thành viên (không phải đội trưởng) đứng cạnh NPC cũng không mở được", () => {
    const t = setup();
    const b = addPlayer(t.lh.w, MEMBER, NGUYEN_ANH, 0);
    b.p.x = npc.x;
    b.p.y = npc.y;
    partyInvite(t.lh.w, LEADER, MEMBER);
    partyAnswer(t.lh.w, MEMBER, LEADER, true);
    t.lh.w.now += 10_000;
    t.lh.toasts.length = 0;
    expect(openTower(t.lh.w, MEMBER, { npcId: NPC_ID, floor: 1 })).toBeNull();
    expect(lastToast(t)).toMatch(/Chỉ đội trưởng/);
    expect(t.hub.runs.size).toBe(0);
  });

  it("đội: mọi thành viên phải vào được tầng (theo chân linh của TỪNG người), kể cả người ở phòng khác; mời cả hai", () => {
    const hub = new Hub();
    const lh = makeWorld(DEFAULT_MAP, hub);
    const hp = makeWorld(getMap("hac_phong")!, hub);
    const a = addPlayer(lh.w, LEADER, NGUYEN_ANH, 0);
    const b = addPlayer(hp.w, MEMBER, NGUYEN_ANH, 0);
    hp.w.now = lh.w.now;
    a.p.x = npc.x;
    a.p.y = npc.y;
    partyInvite(lh.w, LEADER, MEMBER);
    partyAnswer(hp.w, MEMBER, LEADER, true);
    lh.w.now += 10_000;
    hp.w.now = lh.w.now;
    lh.toasts.length = 0;
    // đội trưởng mở tới tầng 10 nhưng thành viên chưa mở tới tầng 2: cả đội không vào được tầng 2
    a.c.soul.tower = { best: 9 };
    expect(openTower(lh.w, LEADER, { npcId: NPC_ID, floor: 2 })).toBeNull();
    expect(lh.toasts.at(-1)?.msg.text).toContain(MEMBER);
    b.c.soul.tower = { best: 9 };
    const run = openTower(lh.w, LEADER, { npcId: NPC_ID, floor: 2 })!;
    expect(run).not.toBeNull();
    expect([...run.members.keys()]).toEqual([key(LEADER), key(MEMBER)]);
    expect(lh.dungeonInvites).toHaveLength(1);
    expect(hp.dungeonInvites).toHaveLength(1);
  });

  it("`dungeonOpen { dungeonId: tháp }` vẫn không mở được tháp (đường bí cảnh không thấy tháp)", () => {
    const t = setup();
    expect(openDungeon(t.lh.w, LEADER, { dungeonId: TOWER_RUN_ID })).toBeNull();
    expect(t.hub.runs.size).toBe(0);
  });
});

/** Run giả đủ trường (test sổ run). */
function fakeRun(leader: string): Run {
  return {
    id: leader.padStart(32, "0"),
    dungeonId: "linh_hu",
    roomId: `r-${leader}`,
    leader,
    members: new Map([[leader, { key: leader, name: leader, status: "invited" }]]),
    phase: "gathering",
    openedAt: 0,
    inviteUntil: Infinity,
    startedAt: null,
    deadline: Infinity,
    exitAt: null,
    endReason: null,
  };
}

// ---------------------------------------------------------------------------------------------
// Trong phòng tháp
// ---------------------------------------------------------------------------------------------

/** Phòng tháp (bản đồ Linh Hư) với run tháp đang `running`, hai người vừa vào; tầng đầu đã sinh. */
function room(startFloor = 1) {
  const hub = new Hub();
  const t = makeWorld(LINH_HU, hub);
  const a = addPlayer(t.w, LEADER, NGUYEN_ANH, 0);
  const b = addPlayer(t.w, MEMBER, NGUYEN_ANH, 0);
  const state: TowerRunState = {
    startFloor,
    floor: startFloor,
    runFloors: 0,
    phase: "waiting",
    goalRole: "lau_la",
    goalTotal: 0,
    goalLeft: 0,
    damage: new Map(),
    awarded: new Set(),
  };
  const run: Run = {
    id: "cd".repeat(16),
    dungeonId: TOWER_RUN_ID,
    roomId: "RoomT",
    entryMapId: DEFAULT_MAP_ID,
    leader: key(LEADER),
    members: new Map([
      [key(LEADER), { key: key(LEADER), name: LEADER, status: "invited" }],
      [key(MEMBER), { key: key(MEMBER), name: MEMBER, status: "invited" }],
    ]),
    phase: "gathering",
    openedAt: t.w.now,
    inviteUntil: t.w.now + DUNGEON_INVITE_MS,
    startedAt: null,
    deadline: t.w.now + DUNGEON_INVITE_MS,
    exitAt: null,
    endReason: null,
    tower: state,
  };
  hub.runs._add(run, t.w.now);
  t.w.runId = run.id;
  const exited: string[] = [];
  t.w.onDungeonExit = (sid) => exited.push(sid);
  memberJoined(t.w, run, key(LEADER));
  memberJoined(t.w, run, key(MEMBER));
  towerMemberJoined(t.w, run);
  return { hub, t, w: t.w, a, b, run, st: run.tower!, exited };
}
type Room = ReturnType<typeof room>;

const monstersOf = (w: World, role?: TowerRole) =>
  [...w.mctrl.entries()].filter(([, mc]) => mc.tower !== undefined && (!role || mc.tower === role));

/** Hạ hết quái vai `role` (hoặc mọi vai), mỗi con ghi sát thương cho `by`. */
function killAll(r: Room, role?: TowerRole, by: string = LEADER) {
  for (const [id, mc] of monstersOf(r.w, role)) {
    mc.damageBy.set(by, (mc.damageBy.get(by) ?? 0) + 10);
    killMonster(r.w, id, mc);
  }
}

describe("towerSpots", () => {
  it("tất định, đúng số lượng, không vướng địa hình, không trong khu an toàn, không chồng lên nhau", () => {
    const { w } = room();
    const a = towerSpots(w, 30, 30);
    const b = towerSpots(w, 30, 30);
    expect(a).toEqual(b);
    expect(a).toHaveLength(30);
    for (const s of a) {
      expect(w.map.circleBlocked(s.x, s.y, 30)).toBe(false);
      expect(w.map.inSafe(s.x, s.y, 160)).toBe(false);
    }
    const dmin = Math.min(
      ...a.flatMap((p, i) => a.slice(i + 1).map((q) => Math.hypot(p.x - q.x, p.y - q.y))),
    );
    expect(dmin).toBeGreaterThanOrEqual(2 * 30 + 14); // khoảng cách tối thiểu = 2 x bán kính + lề 14 px
  });

  it("không đủ chỗ thì trả ít hơn (không ném)", () => {
    const { w } = room();
    expect(towerSpots(w, 30, 3000).length).toBeLessThan(30);
    expect(towerSpots(w, 0, 30)).toEqual([]);
  });
});

describe("startFloor (dựng tầng)", () => {
  it("người đầu tiên vào: tầng đầu sinh, run chạy, hạn theo loại tầng, mục tiêu đúng, người trong phòng được báo", () => {
    const r = room();
    const f = towerFloorOf(1)!;
    expect(r.st.phase).toBe("fighting");
    expect(r.st.floor).toBe(1);
    expect(r.st.runFloors).toBe(1);
    expect(r.st.goalRole).toBe("lau_la");
    expect(r.st.goalTotal).toBe(f.goalCount);
    expect(r.st.goalLeft).toBe(f.goalCount);
    expect(r.run.phase).toBe("running");
    expect(r.run.deadline).toBe(r.w.now + f.timeMs);
    expect(monstersOf(r.w)).toHaveLength(f.total);
    expect(r.t.toasts.some((x) => x.msg.text.includes("Tầng 1"))).toBe(true);
    // HUD: cả hai người nhận trạng thái
    const sids = new Set(r.t.towerStates.map((x) => x.sid));
    expect(sids).toEqual(new Set([LEADER, MEMBER]));
  });

  it("cả 40 tầng: đúng số quái từng vai và đúng loài theo towerFloorOf, quái nằm ở chỗ hợp lệ, mục tiêu đúng", () => {
    const r = room();
    for (let n = 1; n <= TOWER_FLOORS; n++) {
      expect(startFloor(r.w, r.run, n), `tầng ${n}`).toBe(true);
      const f = towerFloorOf(n)!;
      expect(r.st.floor).toBe(n);
      expect(r.st.goalRole).toBe(f.kind);
      expect(r.st.goalTotal).toBe(f.goalCount);
      const all = monstersOf(r.w);
      expect(all, `tầng ${n}`).toHaveLength(f.total);
      for (const s of f.spawns) {
        const mine = all.filter(
          ([id, mc]) => mc.tower === s.role && r.w.state.monsters.get(id)?.kind === s.id,
        );
        expect(mine, `tầng ${n} ${s.role}`).toHaveLength(s.count);
      }
      for (const [id, mc] of all) {
        const m = r.w.state.monsters.get(id)!;
        expect(r.w.map.circleBlocked(m.x, m.y, mc.def.radius), `tầng ${n} ${id}`).toBe(false);
      }
      expect(all.length).toBeLessThanOrEqual(30);
    }
  });

  it("sang tầng mới xoá sạch quái tầng cũ (kể cả quái ngoài mục tiêu còn sót) và đặt lại sổ sát thương / thưởng", () => {
    const r = room(3);
    expect(r.st.goalRole).toBe("tinh_anh");
    r.st.damage.set(LEADER, 99);
    r.st.awarded.add(LEADER);
    const before = new Set(monstersOf(r.w).map(([id]) => id));
    startFloor(r.w, r.run, 4);
    const after = monstersOf(r.w).map(([id]) => id);
    for (const id of after) expect(before.has(id)).toBe(false);
    expect(r.w.state.monsters.size).toBe(after.length);
    expect(r.st.damage.size).toBe(0);
    expect(r.st.awarded.size).toBe(0);
    expect(r.st.runFloors).toBe(2);
  });

  it("quái tháp gắn vai và KHÔNG sinh quái ngoài tầng (phòng không có quái ban đầu)", () => {
    const r = room();
    for (const [, mc] of r.w.mctrl) expect(mc.tower).toBeDefined();
  });
});

describe("thắng tầng", () => {
  it("hạ hết MỤC TIÊU (đúng vai) thì thắng: giai đoạn cleared, hạn nhặt đồ, onTowerWin cho người đủ điều kiện", () => {
    const r = room(3); // tinh anh + lâu la: mục tiêu là tinh anh
    const win = vi.fn();
    r.w.onTowerWin = win;
    killAll(r, "lau_la"); // hạ lâu la không phải mục tiêu: chưa thắng
    expect(r.st.phase).toBe("fighting");
    expect(r.st.goalLeft).toBe(r.st.goalTotal);
    const goal = monstersOf(r.w, "tinh_anh");
    expect(goal.length).toBe(r.st.goalTotal);
    for (let i = 0; i < goal.length - 1; i++) {
      const [id, mc] = goal[i];
      mc.damageBy.set(LEADER, 50);
      killMonster(r.w, id, mc);
    }
    expect(r.st.phase).toBe("fighting");
    expect(r.st.goalLeft).toBe(1);
    const [id, mc] = goal[goal.length - 1];
    mc.damageBy.set(LEADER, 50);
    r.w.now += 1234;
    killMonster(r.w, id, mc);
    expect(r.st.phase).toBe("cleared");
    expect(r.st.goalLeft).toBe(0);
    expect(r.run.deadline).toBe(r.w.now + TOWER_LOOT_MS);
    // chỉ LEADER ra đòn: BRAVO (còn sống, ở trong phòng nhưng chưa ra đòn) không được tính
    expect(win.mock.calls).toEqual([[LEADER, 3]]);
  });

  it("người gục, người chưa ra đòn, người không có trong phòng KHÔNG được onTowerWin; thắng chỉ một lần", () => {
    const r = room();
    const win = vi.fn();
    r.w.onTowerWin = win;
    r.b.p.dead = true; // Bravo gục
    for (const [id, mc] of monstersOf(r.w)) {
      mc.damageBy.set(LEADER, 5);
      mc.damageBy.set(MEMBER, 5); // Bravo có đánh nhưng đang gục
      mc.damageBy.set("NguoiLa", 5); // không có trong phòng
      killMonster(r.w, id, mc);
    }
    expect(r.st.phase).toBe("cleared");
    expect(win.mock.calls.map((c) => c[0])).toEqual([LEADER]);
    // giết thêm một quái ma sau khi đã thắng: không thắng lần hai
    towerKilled(r.w, {
      ...[...r.w.mctrl.values()][0],
      tower: "lau_la",
      damageBy: new Map(),
    } as never);
    expect(win).toHaveBeenCalledTimes(1);
  });

  it("quái tháp chết KHÔNG cho tu vi / Linh thạch / đồ rơi / tiến độ nhiệm vụ", () => {
    const r = room();
    const exp0 = r.a.p.exp;
    const coin0 = r.a.c.coin;
    const loot0 = r.w.state.loot.size;
    killAll(r);
    expect(r.a.p.exp).toBe(exp0);
    expect(r.a.c.coin).toBe(coin0);
    expect(r.w.state.loot.size).toBe(loot0);
  });

  it("quái chết SAU khi đã thắng tầng không đổi sổ sát thương (người ra đòn muộn không được tính thưởng tầng đã chốt)", () => {
    const r = room();
    killAll(r, "lau_la");
    expect(r.st.phase).toBe("cleared");
    const snapshot = new Map(r.st.damage);
    towerKilled(r.w, {
      tower: "lau_la",
      damageBy: new Map([[MEMBER, 999]]),
    } as never);
    expect(r.st.damage).toEqual(snapshot);
    expect(r.st.damage.has(MEMBER)).toBe(false);
  });

  it("run đã kết thúc hoặc quái không phải của tháp: bỏ qua, không ném", () => {
    const r = room();
    finishTower(r.w, r.run, "lost", "timeout");
    const win = vi.fn();
    r.w.onTowerWin = win;
    const [, mc] = monstersOf(r.w)[0];
    mc.damageBy.set(LEADER, 1);
    towerKilled(r.w, mc);
    expect(r.st.goalLeft).toBe(r.st.goalTotal);
    expect(win).not.toHaveBeenCalled();
    // quái thường (không có cờ tower) không đếm
    towerKilled(r.w, { ...mc, tower: undefined } as never);
    expect(r.st.goalLeft).toBe(r.st.goalTotal);
  });
});

describe("towerNext (lên tầng kế)", () => {
  function cleared(floor = 1) {
    const r = room(floor);
    killAll(r, r.st.goalRole);
    expect(r.st.phase).toBe("cleared");
    return r;
  }

  it("chỉ ĐỘI TRƯỞNG, chỉ sau khi thắng và trong giờ nhặt đồ", () => {
    const r = room();
    towerNext(r.w, LEADER); // chưa thắng
    expect(r.st.floor).toBe(1);
    expect(r.st.runFloors).toBe(1);
    killAll(r, "lau_la");
    const c = r;
    towerNext(c.w, MEMBER); // không phải đội trưởng
    expect(c.st.floor).toBe(1);
    expect(c.t.toasts.at(-1)?.msg.text).toMatch(/Chỉ đội trưởng/);
    c.w.now = c.run.deadline; // hết giờ nhặt đồ
    towerNext(c.w, LEADER);
    expect(c.st.floor).toBe(1);
  });

  it("lên tầng kế: tầng + 1, đếm số tầng đã đi, quái cũ biến mất, quái mới đúng, hạn mới", () => {
    const r = cleared(2);
    r.w.now += 5000;
    towerNext(r.w, LEADER);
    const f = towerFloorOf(3)!;
    expect(r.st.floor).toBe(3);
    expect(r.st.runFloors).toBe(2);
    expect(r.st.phase).toBe("fighting");
    expect(monstersOf(r.w)).toHaveLength(f.total);
    expect(r.run.deadline).toBe(r.w.now + f.timeMs);
  });

  it("đủ TOWER_FLOORS_PER_RUN tầng trong một lần mở thì không đi tiếp", () => {
    const r = cleared(1);
    r.st.runFloors = TOWER_FLOORS_PER_RUN;
    towerNext(r.w, LEADER);
    expect(r.st.floor).toBe(1);
    expect(r.st.phase).toBe("cleared");
    expect(r.t.toasts.at(-1)?.msg.text).toContain(String(TOWER_FLOORS_PER_RUN));
  });

  it("đã ở tầng cuối thì không có tầng kế", () => {
    const r = room(TOWER_FLOORS);
    killAll(r, r.st.goalRole);
    expect(r.st.phase).toBe("cleared");
    towerNext(r.w, LEADER);
    expect(r.st.floor).toBe(TOWER_FLOORS);
    expect(r.t.toasts.at(-1)?.msg.text).toMatch(/tầng cuối/);
  });

  it("người không có trong phòng hoặc không phải run tháp: bỏ qua", () => {
    const r = cleared();
    towerNext(r.w, "NguoiLa");
    expect(r.st.floor).toBe(1);
    const plain = makeWorld(DEFAULT_MAP, new Hub());
    addPlayer(plain.w, LEADER, NGUYEN_ANH, 0);
    expect(() => towerNext(plain.w, LEADER)).not.toThrow();
  });
});

describe("nhịp tick (tickTowerRun)", () => {
  it("hết hạn tầng khi đang đánh: thua (timeout), mọi thành viên vào hồi TOWER_RETRY_MS, hẹn đưa ra", () => {
    const r = room();
    r.w.now = r.run.deadline;
    tickTowerRun(r.w);
    expect(r.run.phase).toBe("lost");
    expect(r.run.endReason).toBe("timeout");
    expect(r.st.phase).toBe("failed");
    expect(r.run.exitAt).toBe(r.w.now + TOWER_EXIT_DELAY_MS);
    expect(r.hub.runs.towerRetryLeft(key(LEADER), r.w.now)).toBe(TOWER_RETRY_MS);
    expect(r.hub.runs.towerRetryLeft(key(MEMBER), r.w.now)).toBe(TOWER_RETRY_MS);
    const last = r.t.towerStates.filter((x) => x.sid === LEADER).at(-1)!.msg;
    expect(last.phase).toBe("failed");
  });

  it("mọi người gục / rời: thua (all_dead hoặc all_left)", () => {
    const r = room();
    r.a.p.dead = true;
    r.b.p.dead = true;
    tickTowerRun(r.w);
    expect(r.run.phase).toBe("lost");
    expect(r.run.endReason).toBe("all_dead");

    const q = room();
    for (const m of q.run.members.values()) m.status = "left";
    q.w.state.players.delete(LEADER);
    q.w.state.players.delete(MEMBER);
    tickTowerRun(q.w);
    expect(q.run.phase).toBe("lost");
    expect(q.run.endReason).toBe("all_left");
  });

  it("còn người đứng thì chưa thua; run đã kết thúc thì không kết thúc lại", () => {
    const r = room();
    r.a.p.dead = true; // Bravo còn đứng
    tickTowerRun(r.w);
    expect(r.run.phase).toBe("running");
    r.w.now = r.run.deadline;
    tickTowerRun(r.w);
    const at = r.run.exitAt;
    r.w.now += 100;
    tickTowerRun(r.w);
    expect(r.run.exitAt).toBe(at);
  });

  it("thắng tầng rồi hết giờ nhặt đồ: kết thúc êm (won), KHÔNG vào hồi sau thua", () => {
    const r = room();
    killAll(r, "lau_la");
    expect(r.st.phase).toBe("cleared");
    r.w.now = r.run.deadline;
    tickTowerRun(r.w);
    expect(r.run.phase).toBe("won");
    expect(r.run.endReason).toBeNull();
    expect(r.hub.runs.towerRetryLeft(key(LEADER), r.w.now)).toBe(0);
    expect(r.run.exitAt).toBe(r.w.now + TOWER_EXIT_DELAY_MS);
  });

  it("người đã GỤC (status left) cũng vào hồi sau thua, không chỉ người còn trong phòng", () => {
    const r = room();
    dungeonFall(r.w, MEMBER, r.b.p, r.b.c);
    expect(r.run.members.get(key(MEMBER))!.status).toBe("left");
    r.w.now = r.run.deadline;
    tickTowerRun(r.w);
    expect(r.run.phase).toBe("lost");
    expect(r.hub.runs.towerRetryLeft(key(MEMBER), r.w.now)).toBe(TOWER_RETRY_MS);
    expect(r.hub.runs.towerRetryLeft(key(LEADER), r.w.now)).toBe(TOWER_RETRY_MS);
  });

  it("đã thắng tầng mà không còn ai trong phòng (mọi người rời): kết thúc êm NGAY, không chờ hết giờ nhặt đồ", () => {
    const r = room();
    killAll(r, "lau_la");
    expect(r.st.phase).toBe("cleared");
    for (const m of r.run.members.values()) m.status = "left";
    r.w.state.players.delete(LEADER);
    r.w.state.players.delete(MEMBER);
    expect(r.w.now).toBeLessThan(r.run.deadline);
    tickTowerRun(r.w);
    expect(r.run.phase).toBe("won");
    expect(r.run.exitAt).not.toBeNull();
  });

  it("tới exitAt: đưa mọi người còn sống về chỗ vào và xoá run khỏi sổ", () => {
    const r = room();
    finishTower(r.w, r.run, "lost", "timeout");
    r.w.now = r.run.exitAt!;
    tickTowerRun(r.w);
    expect(r.exited.sort()).toEqual([LEADER, MEMBER]);
    expect(r.hub.runs.get(r.run.id)).toBeUndefined();
  });

  it("gửi towerState mỗi TOWER_STATE_MS (không mỗi tick) với phần riêng từng người", () => {
    const r = room();
    r.a.c.soul.tower = { best: 7 };
    r.st.awarded.add(MEMBER);
    r.t.towerStates.length = 0;
    r.w.tick = 1;
    tickTowerRun(r.w);
    expect(r.t.towerStates).toHaveLength(0);
    r.w.tick = 20;
    tickTowerRun(r.w);
    const byName = Object.fromEntries(r.t.towerStates.map((x) => [x.sid, x.msg]));
    expect(byName[LEADER]).toMatchObject({
      floor: 1,
      phase: "fighting",
      goalRole: "lau_la",
      best: 7,
      rewarded: false,
      canNext: false,
    });
    expect(byName[MEMBER]).toMatchObject({ best: 0, rewarded: true });
    expect(byName[LEADER].members).toEqual([
      { name: LEADER, alive: true },
      { name: MEMBER, alive: true },
    ]);
  });

  it("towerState báo số tầng còn tính thưởng hôm nay của CHÍNH người nhận (trần ngày TOWER_DAILY_FLOORS)", () => {
    const r = room();
    r.b.c.soul.tower = { best: 4, daily: { day: dayKey(r.w.now), floors: 7 } };
    r.t.towerStates.length = 0;
    r.w.tick = 20;
    tickTowerRun(r.w);
    const by = Object.fromEntries(r.t.towerStates.map((x) => [x.sid, x.msg]));
    expect(by[LEADER].rewardsLeft).toBe(TOWER_DAILY_FLOORS);
    expect(by[MEMBER].rewardsLeft).toBe(TOWER_DAILY_FLOORS - 7);
    // ngày khác thì bộ đếm cũ không tính
    r.b.c.soul.tower = { best: 4, daily: { day: "2020-01-01", floors: 10 } };
    r.t.towerStates.length = 0;
    tickTowerRun(r.w);
    expect(r.t.towerStates.find((x) => x.sid === MEMBER)!.msg.rewardsLeft).toBe(TOWER_DAILY_FLOORS);
  });

  it("canNext chỉ bật cho đội trưởng khi đã thắng và còn tầng / lượt", () => {
    const r = room();
    killAll(r, "lau_la");
    r.t.towerStates.length = 0;
    r.w.tick = 20;
    tickTowerRun(r.w);
    const by = Object.fromEntries(r.t.towerStates.map((x) => [x.sid, x.msg]));
    expect(by[LEADER].phase).toBe("cleared");
    expect(by[LEADER].canNext).toBe(true);
    expect(by[MEMBER].canNext).toBe(false);
    r.st.runFloors = TOWER_FLOORS_PER_RUN;
    r.t.towerStates.length = 0;
    tickTowerRun(r.w);
    expect(r.t.towerStates.find((x) => x.sid === LEADER)!.msg.canNext).toBe(false);
  });

  it("phòng thường và run bí cảnh: không làm gì", () => {
    const plain = makeWorld(DEFAULT_MAP, new Hub());
    addPlayer(plain.w, LEADER, NGUYEN_ANH, 0);
    expect(() => tickTowerRun(plain.w)).not.toThrow();
    expect(plain.towerStates).toHaveLength(0);
  });
});

describe("gục trong tháp", () => {
  it("không mất kiếp, KHÔNG trừ lượt thưởng bí cảnh, báo đúng lời; thành viên thành left + fell", () => {
    const r = room();
    const before = r.a.c.save.dungeonDaily;
    expect(dungeonFall(r.w, LEADER, r.a.p, r.a.c)).toBe(true);
    expect(r.a.c.save.dungeonDaily).toBe(before);
    expect(r.run.members.get(key(LEADER))).toMatchObject({ status: "left", fell: true });
    expect(r.t.toasts.at(-1)?.msg.text).toMatch(/Vô Nhai Uyên/);
    expect(r.t.dungeonFallens.at(-1)?.msg.rewardsLeft).toBe(TOWER_DAILY_FLOORS);
    expect(r.t.limbos).toHaveLength(0);
    // không gửi HUD bí cảnh
    expect(r.t.dungeonStates).toHaveLength(0);
  });
});

describe("finishTower", () => {
  it("idempotent: gọi hai lần chỉ kết thúc một lần", () => {
    const r = room();
    finishTower(r.w, r.run, "lost", "timeout");
    const at = r.run.exitAt;
    r.w.now += 500;
    finishTower(r.w, r.run, "won", "cleared");
    expect(r.run.phase).toBe("lost");
    expect(r.run.exitAt).toBe(at);
  });

  it("run không còn trong sổ: không làm gì", () => {
    const r = room();
    r.hub.runs._remove(r.run);
    finishTower(r.w, r.run, "lost", "timeout");
    expect(r.run.exitAt).toBeNull();
  });
});

describe("tầng không dựng được", () => {
  it("startFloor với số tầng sai: run thua, không ném", () => {
    const r = room();
    expect(startFloor(r.w, r.run, 0)).toBe(false);
    expect(r.run.phase).toBe("lost");
    expect(monstersOf(r.w)).toHaveLength(0);
  });

  it("không đặt nổi quái mục tiêu nào (mọi chỗ đều vướng): run thua, không để người chơi kẹt trong phòng trống", () => {
    const r = room();
    const spy = vi.spyOn(r.w.map, "circleBlocked").mockReturnValue(true);
    try {
      expect(startFloor(r.w, r.run, 2)).toBe(false);
    } finally {
      spy.mockRestore();
    }
    expect(r.run.phase).toBe("lost");
    expect(r.st.phase).toBe("failed");
    expect(monstersOf(r.w)).toHaveLength(0);
  });

  it("run không phải tháp: startFloor / towerMemberJoined không làm gì", () => {
    const r = room();
    const plain: Run = { ...r.run, tower: undefined };
    expect(startFloor(r.w, plain, 1)).toBe(false);
    expect(() => towerMemberJoined(r.w, plain)).not.toThrow();
  });
});

describe("nối vào vòng tick và vòng bí cảnh", () => {
  it("tickDungeonRun (vòng của bí cảnh) KHÔNG đụng run tháp: hết hạn cũng không bị finishRun của bí cảnh", () => {
    const r = room();
    r.w.now = r.run.deadline + 1;
    tickDungeonRun(r.w);
    expect(r.run.phase).toBe("running");
    expect(r.run.exitAt).toBeNull();
    expect(r.t.dungeonEnds).toHaveLength(0);
  });

  it("tickWorld gọi tickTowerRun: hết hạn tầng thì run tháp thua ngay trong tick thật", () => {
    const r = room();
    r.w.now = r.run.deadline;
    tickWorld(r.w, 50);
    expect(r.run.phase).toBe("lost");
    expect(r.run.endReason).toBe("timeout");
    expect(r.t.dungeonEnds).toHaveLength(0); // không gửi kết quả bí cảnh
  });
});

describe("quyền lên tầng khi đội trưởng gục / rời (góp ý của B ở #2070)", () => {
  it("đội trưởng còn trong phòng và còn sống thì vẫn là người có quyền", () => {
    const r = room();
    expect(towerLeaderKey(r.w, r.run)).toBe(key(LEADER));
  });

  it("đội trưởng gục: quyền chuyển cho thành viên còn đứng; không còn ai đứng thì không ai", () => {
    const r = room();
    r.a.p.dead = true;
    expect(towerLeaderKey(r.w, r.run)).toBe(key(MEMBER));
    r.b.p.dead = true;
    expect(towerLeaderKey(r.w, r.run)).toBeUndefined();
  });

  it("đội trưởng đã rời (status left) hoặc không còn trong phòng: quyền chuyển đi", () => {
    const r = room();
    r.run.members.get(key(LEADER))!.status = "left";
    expect(towerLeaderKey(r.w, r.run)).toBe(key(MEMBER));
    const q = room();
    q.w.state.players.delete(LEADER);
    expect(towerLeaderKey(q.w, q.run)).toBe(key(MEMBER));
  });

  it("towerNext: người thay thế lên tầng được, người không có quyền thì không; canNext của HUD theo cùng quy tắc", () => {
    const r = room();
    killAll(r, "lau_la", MEMBER);
    expect(r.st.phase).toBe("cleared");
    dungeonFall(r.w, LEADER, r.a.p, r.a.c); // đội trưởng gục, bị đẩy ra
    r.t.towerStates.length = 0;
    r.w.tick = 20;
    tickTowerRun(r.w);
    const by = Object.fromEntries(r.t.towerStates.map((x) => [x.sid, x.msg]));
    expect(by[MEMBER].canNext).toBe(true);
    towerNext(r.w, MEMBER);
    expect(r.st.floor).toBe(2);
    expect(r.st.phase).toBe("fighting");
    // đội trưởng gục không còn quyền
    const q = room();
    killAll(q, "lau_la");
    q.a.p.dead = true;
    towerNext(q.w, LEADER);
    expect(q.st.floor).toBe(1);
  });
});

describe("thắng tầng dọn quái còn sót (thắng = yên)", () => {
  it("hạ đủ tinh anh mục tiêu: lâu la ngoài mục tiêu biến mất ngay, không đánh người nhặt đồ", () => {
    const r = room(3);
    expect(monstersOf(r.w, "lau_la").length).toBeGreaterThan(0);
    killAll(r, "tinh_anh");
    expect(r.st.phase).toBe("cleared");
    expect(monstersOf(r.w)).toHaveLength(0);
    expect(r.w.state.monsters.size).toBe(0);
  });
});

describe("thưởng tầng (payTowerFloorReward)", () => {
  const reward = TOWER_REWARD.thap.lau_la as { coin: number; items: unknown[] };
  const origItems = reward.items;
  afterEach(() => {
    reward.items = origItems;
  });

  it("Linh thạch cố định theo dải x loại tầng, đánh dấu đã thưởng, báo toast, HUD cập nhật cờ rewarded", () => {
    const r = room();
    const coin0 = r.a.c.coin;
    reward.items = []; // cô lập phần Linh thạch cố định; đồ rơi theo xác suất kiểm ở test riêng dưới
    r.t.towerStates.length = 0;
    const out = payTowerFloorReward(r.w, LEADER, 1)!;
    expect(out).toEqual({ coin: reward.coin, items: [] });
    expect(r.a.c.coin).toBe(coin0 + reward.coin);
    expect(r.st.awarded.has(LEADER)).toBe(true);
    expect(r.st.awarded.has(MEMBER)).toBe(false);
    expect(r.t.toasts.at(-1)?.msg.text).toMatch(/Thưởng tầng 1/);
    const hud = r.t.towerStates.find((x) => x.sid === LEADER)!.msg;
    expect(hud.rewarded).toBe(true);
    expect(r.t.towerStates.find((x) => x.sid === MEMBER)!.msg.rewarded).toBe(false);
  });

  it("đúng khung theo tầng: dải cao và trùm thưởng nhiều hơn dải thấp lâu la", () => {
    const r = room();
    const c0 = r.a.c.coin;
    payTowerFloorReward(r.w, LEADER, 25); // dải cao, trùm đoạn
    expect(r.a.c.coin - c0).toBe(TOWER_REWARD.cao.trum.coin);
    expect(TOWER_REWARD.cao.trum.coin).toBeGreaterThan(TOWER_REWARD.thap.lau_la.coin);
  });

  it("vật phẩm theo xác suất: chance 1 luôn có, chance rất nhỏ gần như không; túi đầy thì rơi dưới chân, chủ là người đó", () => {
    const r = room();
    reward.items = [
      { itemId: "tu_khi_dan", qty: 2, chance: 1 },
      { itemId: "vay_mang", qty: 1, chance: 1e-12 },
    ];
    const out = payTowerFloorReward(r.w, LEADER, 1)!;
    expect(out.items).toEqual([{ itemId: "tu_khi_dan", qty: 2 }]);
    expect(r.a.c.inv.some((s) => s?.itemId === "tu_khi_dan" && s.qty === 2)).toBe(true);

    const q = room();
    for (let i = 0; i < INVENTORY_SLOTS; i++) q.a.c.inv[i] = { itemId: "da_ho", qty: 1 };
    reward.items = [{ itemId: "tu_khi_dan", qty: 2, chance: 1 }];
    const loot0 = q.w.state.loot.size;
    payTowerFloorReward(q.w, LEADER, 1);
    expect(q.w.state.loot.size).toBe(loot0 + 1);
    expect([...q.w.state.loot.values()].some((l) => l.owner === LEADER)).toBe(true);
  });

  it("vật phẩm thưởng vào túi thì làm mới tiến độ nhiệm vụ thu thập (bước phụ thuộc túi đồ)", () => {
    const q = QUESTS.find((x) => x.steps[0]?.kind === "collect")!;
    const step = q.steps[0] as { kind: "collect"; itemId: string; count: number };
    const r = room();
    r.a.c.quests.active = [{ id: q.id, step: 0, count: 0 }];
    reward.items = [{ itemId: step.itemId, qty: step.count, chance: 1 }];
    const before = r.t.quests.length;
    payTowerFloorReward(r.w, LEADER, 1);
    expect(r.a.c.quests.active[0].step).toBe(1); // thu thập đủ -> sang bước kế
    expect(r.t.quests.length).toBeGreaterThan(before);
  });

  it("người không còn trong phòng hoặc tầng lạ: không trao, không ném", () => {
    const r = room();
    expect(payTowerFloorReward(r.w, "NguoiLa", 1)).toBeUndefined();
    expect(payTowerFloorReward(r.w, LEADER, 0)).toBeUndefined();
    expect(payTowerFloorReward(r.w, LEADER, 41)).toBeUndefined();
    expect(r.a.c.coin).toBe(0);
  });

  it("tầng chưa mở cho người này (nhảy tầng): toast nói rõ tầng, không thưởng", () => {
    const r = room();
    towerNotOpen(r.w, LEADER, 7);
    expect(r.t.toasts.at(-1)?.msg.text).toContain("Tầng 7");
    expect(r.t.toasts.at(-1)?.msg.text).toContain("chưa mở");
    expect(r.st.awarded.size).toBe(0);
    expect(r.a.c.coin).toBe(0);
  });

  it("hết lượt ngày: lời báo nói rõ trần và KHÔNG đánh dấu đã thưởng", () => {
    const r = room();
    towerNoReward(r.w, LEADER, 11);
    expect(r.t.toasts.at(-1)?.msg.text).toContain(String(TOWER_DAILY_FLOORS));
    expect(r.st.awarded.size).toBe(0);
    expect(r.a.c.coin).toBe(0);
  });
});
