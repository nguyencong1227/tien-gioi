// Phòng tạm của Vô Nhai Uyên (T2.1): server Colyseus thật. Run tháp dùng chung vòng đời phòng của bí cảnh (mời -> vào -> về chỗ vào) nhưng:
// phòng KHÔNG sinh quái ban đầu của bản đồ Linh Hư, chỗ vào / chỗ lưu là `Run.entryMapId` (bản đồ của NPC Thủ Môn), không gửi HUD bí cảnh.
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { Server, matchMaker } from "colyseus";
import { WebSocketTransport } from "@colyseus/ws-transport";
import { Client, type Room } from "colyseus.js";
import {
  DEFAULT_MAP_ID,
  DUNGEON_MSG,
  HAC_PHONG_ID,
  JOIN_NOT_IN_RUN,
  LINH_HU_MAP_ID,
  NPC_BY_ID,
  TOWER_MSG,
  TOWER_DAILY_FLOORS,
  TOWER_NPCS,
  TOWER_REWARD,
  TOWER_RUN_DEF,
  TOWER_RUN_ID,
  dayKey,
  getMap,
  roomNameOf,
  towerFloorOf,
  type DungeonInviteMsg,
  type DungeonStateMsg,
  type PartyInvitedMsg,
  type PartyMsg,
  type SoulView,
  type TowerStateMsg,
  type TravelToMsg,
} from "@tien-gioi/shared";
import type { WorldRoom } from "./WorldRoom";
import type { WorldState } from "../schema";
import type { Run } from "../systems/dungeon";
import { listenWithRetry } from "../test-port";

const dataDir = mkdtempSync(path.join(tmpdir(), "tien-gioi-thap-"));
let PORT = 0;
let server: Server;
let WorldRoomClass: typeof WorldRoom;
// Nạp SAU khi đặt DATA_DIR (combat kéo theo store.ts đọc DATA_DIR lúc nạp module)
let killMonster: typeof import("../systems/combat").killMonster;
const rooms: Room[] = [];

beforeAll(async () => {
  process.env.DATA_DIR = dataDir; // store.ts đọc biến này lúc nạp module
  ({ killMonster } = await import("../systems/combat"));
  const { WorldRoom, defineRooms } = await import("./WorldRoom");
  WorldRoomClass = WorldRoom;
  server = new Server({ transport: new WebSocketTransport(), gracefullyShutdown: false });
  defineRooms(server);
  PORT = await listenWithRetry(server);
});

afterEach(async () => {
  await Promise.all(rooms.splice(0).map((r) => r.connection.isOpen && r.leave(true)));
  await sleep(150);
  WorldRoomClass.hub.runs.clear();
  await waitFor(
    async () => (await matchMaker.query({ name: roomNameOf(LINH_HU_MAP_ID) })).length === 0,
    5000,
    "phòng tạm sót đóng hết",
  );
});

afterAll(async () => {
  await server.gracefullyShutdown(false);
  rmSync(dataDir, { recursive: true, force: true });
});

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function waitFor<T>(
  fn: () => T | undefined | false | Promise<T | undefined | false>,
  ms = 4000,
  what = "điều kiện",
): Promise<T> {
  const end = Date.now() + ms;
  for (;;) {
    const v = await fn();
    if (v) return v;
    if (Date.now() > end) throw new Error(`Hết thời gian chờ ${what}`);
    await sleep(20);
  }
}

let seq = 0;
const serverRoom = (room: Room) => matchMaker.getLocalRoomById(room.roomId) as WorldRoom;
const serverState = (room: Room) => serverRoom(room).state as WorldState;
const saveOf = (name: string) => {
  const f = readdirSync(dataDir)
    .filter((x) => x.endsWith(".json"))
    .find((x) => JSON.parse(readFileSync(path.join(dataDir, x), "utf8")).name === name);
  return f ? JSON.parse(readFileSync(path.join(dataDir, f), "utf8")) : undefined;
};

interface Hero {
  name: string;
  secret: string;
  room: Room;
  invites: DungeonInviteMsg[];
  states: DungeonStateMsg[];
  towers: TowerStateMsg[];
  /** Mọi tin `soul` đã nhận (giữ qua các lần qua cổng): HUD Kiếp N và, từ mục 83, tầng cao nhất của tháp */
  souls: SoulView[];
  travels: TowerTravel[];
  parties: PartyMsg[];
  partyInvited: PartyInvitedMsg[];
}
type TowerTravel = TravelToMsg;

function listen(room: Room, h: Hero) {
  room.onMessage(DUNGEON_MSG.invite, (m: DungeonInviteMsg) => h.invites.push(m));
  room.onMessage(DUNGEON_MSG.state, (m: DungeonStateMsg) => h.states.push(m));
  room.onMessage(TOWER_MSG.state, (m: TowerStateMsg) => h.towers.push(m));
  room.onMessage("soul", (m: SoulView) => h.souls.push(m));
  room.onMessage("travelTo", (m: TravelToMsg) => h.travels.push(m));
  room.onMessage("party", (m: PartyMsg) => h.parties.push(m));
  room.onMessage("partyInvited", (m: PartyInvitedMsg) => h.partyInvited.push(m));
  for (const t of ["inv", "wallet", "quests", "dialog", "chat", "fx", "dmg", "toast"])
    room.onMessage(t, () => {});
}

async function spawn(): Promise<Hero> {
  const name = `Thap Khach ${++seq}`;
  const secret = `secret-${name}-0123456789abcdef`;
  const room = await new Client(`ws://localhost:${PORT}`).joinOrCreate(roomNameOf(DEFAULT_MAP_ID), {
    name,
    secret,
  });
  const h: Hero = {
    name,
    secret,
    room,
    invites: [],
    states: [],
    towers: [],
    souls: [],
    travels: [],
    parties: [],
    partyInvited: [],
  };
  listen(room, h);
  rooms.push(room);
  await waitFor(() => (room.state as any)?.players?.get(room.sessionId));
  return h;
}

async function followTravel(h: Hero, t: TravelToMsg): Promise<Room> {
  const room = await new Client(`ws://localhost:${PORT}`).joinById(t.roomId!, {
    name: h.name,
    secret: h.secret,
  });
  h.room = room;
  h.travels = [];
  h.states = [];
  h.towers = [];
  listen(room, h);
  rooms.push(room);
  await waitFor(() => (room.state as any)?.players?.get(room.sessionId), 4000, "vào phòng tạm");
  return room;
}

/** Lập một run tháp cho `h` (bản đồ vào = `entryMapId`) và nhờ phòng của `h` tạo phòng tạm + mời. */
async function openTowerRun(h: Hero, entryMapId?: string): Promise<Run> {
  const w = (serverRoom(h.room) as any).world;
  const key = h.name.toLowerCase();
  const run: Run = {
    id: randomBytes(16).toString("hex"),
    dungeonId: TOWER_RUN_ID,
    roomId: null,
    ...(entryMapId ? { entryMapId } : {}),
    leader: key,
    members: new Map([[key, { key, name: h.name, status: "invited" }]]),
    phase: "gathering",
    openedAt: w.now,
    inviteUntil: w.now + 60_000,
    startedAt: null,
    deadline: w.now + 60_000,
    exitAt: null,
    endReason: null,
  };
  WorldRoomClass.hub.runs._add(run, w.now);
  w.onDungeonOpen(run);
  await waitFor(() => h.invites.length > 0, 5000, "lời mời tháp");
  return run;
}

describe("phòng tạm của run tháp", () => {
  it("mời -> vào: phòng dùng bản đồ Linh Hư, đủ chỗ cho đội tháp, KHÔNG có quái ban đầu, người chơi xuất hiện ở cổng vào, đồng hồ chạy, không HUD bí cảnh", async () => {
    const h = await spawn();
    const run = await openTowerRun(h);
    expect(h.invites[0]).toMatchObject({ runId: run.id, dungeonId: TOWER_RUN_ID, from: h.name });
    h.room.send(DUNGEON_MSG.enter, { runId: run.id });
    const t = await waitFor(() => h.travels[0], 5000, "travelTo");
    expect(t).toEqual({ mapId: LINH_HU_MAP_ID, roomId: run.roomId });
    const ra = await followTravel(h, t);
    const sr = serverRoom(ra);
    expect(sr.mapId).toBe(LINH_HU_MAP_ID);
    expect(sr.maxClients).toBe(TOWER_RUN_DEF.partyMax);
    expect(run.phase).toBe("running");
    expect(run.deadline - run.startedAt!).toBe(TOWER_RUN_DEF.timeLimitMs);
    // bản đồ Linh Hư có `monsterCap` nhưng phòng tháp KHÔNG sinh quái ban đầu (mỗi tầng do `systems/tower.ts` đặt)
    expect(serverState(ra).monsters.size).toBe(0);
    const me = serverState(ra).players.get(ra.sessionId)!;
    const gate = getMap(LINH_HU_MAP_ID)!;
    expect(Math.hypot(me.x - gate.townPx.x, me.y - gate.townPx.y)).toBeLessThanOrEqual(
      gate.townPx.r,
    );
    // không có HUD bí cảnh (tháp có tin riêng)
    await sleep(1300);
    expect(h.states).toHaveLength(0);
  });

  it("`Run.entryMapId` là chỗ vào VÀ chỗ về: hồ sơ ghi bản đồ đó (không bao giờ ghi bản đồ tháp), thoát phòng đưa về đúng nó", async () => {
    const h = await spawn();
    const run = await openTowerRun(h, HAC_PHONG_ID);
    h.room.send(DUNGEON_MSG.enter, { runId: run.id });
    const t = await waitFor(() => h.travels[0], 5000, "travelTo vào");
    expect(saveOf(h.name)).toMatchObject({ mapId: HAC_PHONG_ID }); // lưu xong mới gửi, ở chỗ vào của run
    const ra = await followTravel(h, t);
    const sid = ra.sessionId;
    (serverRoom(ra) as any).world.onDungeonExit(sid);
    const back = await waitFor(() => h.travels[0], 5000, "travelTo về");
    expect(back.mapId).toBe(HAC_PHONG_ID);
    expect(saveOf(h.name)).toMatchObject({ mapId: HAC_PHONG_ID });
  });

  it("run đã KẾT THÚC và bị xoá khỏi sổ rồi: người đứng dậy muộn / lưu lúc rớt mạng vẫn về đúng `entryMapId` (không rơi về Lạc Hà; góp ý của B ở #2063)", async () => {
    const h = await spawn();
    const run = await openTowerRun(h, HAC_PHONG_ID);
    h.room.send(DUNGEON_MSG.enter, { runId: run.id });
    const t = await waitFor(() => h.travels[0], 5000, "travelTo vào");
    const ra = await followTravel(h, t);
    WorldRoomClass.hub.runs._remove(run); // đồng đội thắng / hết giờ: `exitRun` đã xoá run khỏi sổ
    expect(WorldRoomClass.hub.runs.get(run.id)).toBeUndefined();
    (serverRoom(ra) as any).world.onDungeonExit(ra.sessionId);
    const back = await waitFor(() => h.travels[0], 5000, "travelTo về");
    expect(back.mapId).toBe(HAC_PHONG_ID);
    expect(saveOf(h.name)).toMatchObject({ mapId: HAC_PHONG_ID });
  });

  it("run có dungeonId lạ không tạo được phòng (không có định nghĩa phòng): run bị huỷ, không mời ai", async () => {
    const h = await spawn();
    const w = (serverRoom(h.room) as any).world;
    const key = h.name.toLowerCase();
    const run: Run = {
      id: randomBytes(16).toString("hex"),
      dungeonId: "khong_co",
      roomId: null,
      leader: key,
      members: new Map([[key, { key, name: h.name, status: "invited" }]]),
      phase: "gathering",
      openedAt: w.now,
      inviteUntil: w.now + 60_000,
      startedAt: null,
      deadline: w.now + 60_000,
      exitAt: null,
      endReason: null,
    };
    WorldRoomClass.hub.runs._add(run, w.now);
    w.onDungeonOpen(run);
    await waitFor(() => WorldRoomClass.hub.runs.get(run.id) === undefined, 3000, "run bị huỷ");
    expect(h.invites).toHaveLength(0);
  });

  it("người KHÔNG có tên trong run tháp không vào được phòng tạm (JOIN_NOT_IN_RUN)", async () => {
    const h = await spawn();
    const other = await spawn();
    const run = await openTowerRun(h);
    await expect(
      new Client(`ws://localhost:${PORT}`).joinById(run.roomId!, {
        name: other.name,
        secret: other.secret,
      }),
    ).rejects.toMatchObject({ code: JOIN_NOT_IN_RUN });
  });
});

describe("Vô Nhai Uyên qua tin nhắn thật (T2.2)", () => {
  const gate = NPC_BY_ID["truong_tran"]!;
  beforeEach(() => {
    (TOWER_NPCS as string[]).push("truong_tran");
  });
  afterEach(() => {
    (TOWER_NPCS as string[]).length = 0;
  });

  /** Người chơi ở Lạc Hà, đủ Nguyên Anh, đứng cạnh Thủ Môn Vô Nhai. */
  async function atGate(): Promise<Hero> {
    const h = await spawn();
    const p = serverState(h.room).players.get(h.room.sessionId)!;
    p.realm = 4;
    p.tier = 0;
    p.x = gate.x;
    p.y = gate.y;
    return h;
  }

  /** `towerEnter` -> mời -> `dungeonEnter` -> `travelTo` -> vào phòng tháp; trả phòng tháp. */
  async function intoTower(h: Hero, floor = 1) {
    h.room.send(TOWER_MSG.enter, { npcId: "truong_tran", floor });
    await waitFor(() => h.invites.length > 0, 5000, "lời mời tháp");
    const run = [...WorldRoomClass.hub.runs.all()][0];
    h.room.send(DUNGEON_MSG.enter, { runId: run.id });
    const t = await waitFor(() => h.travels[0], 5000, "travelTo vào tháp");
    const ra = await followTravel(h, t);
    return { run, ra };
  }

  it("luồng đầy đủ: towerEnter -> mời -> vào -> tầng 1 sinh quái + towerState -> hạ mục tiêu -> cleared (canNext) -> towerNext sang tầng 2 -> towerLeave về chỗ vào", async () => {
    const h = await atGate();
    const { run, ra } = await intoTower(h);
    expect(run.dungeonId).toBe(TOWER_RUN_ID);
    expect(run.entryMapId).toBe(DEFAULT_MAP_ID);
    const f1 = towerFloorOf(1)!;
    // tầng 1 sinh khi người đầu tiên vào; HUD nhận trạng thái
    const st1 = await waitFor(() => h.towers.at(-1), 4000, "towerState tầng 1");
    expect(st1).toMatchObject({
      floor: 1,
      phase: "fighting",
      kind: "lau_la",
      goalRole: "lau_la",
      goalTotal: f1.goalCount,
      goalLeft: f1.goalCount,
      runFloors: 1,
      best: 0,
      rewarded: false,
      canNext: false,
    });
    expect(st1.name).toBe(f1.name);
    expect(st1.members).toEqual([{ name: h.name, alive: true }]);
    expect(serverState(ra).monsters.size).toBe(f1.total);
    expect(h.states).toHaveLength(0); // không HUD bí cảnh

    // hạ hết quái tầng (ghi sát thương cho người chơi): thắng, mở giờ nhặt đồ, đội trưởng được lên tầng kế
    const w = (serverRoom(ra) as any).world;
    const sid = ra.sessionId;
    for (const [id, mc] of [...w.mctrl]) {
      mc.damageBy.set(sid, 20);
      killMonster(w, id, mc);
    }
    const cleared = await waitFor(
      () => [...h.towers].reverse().find((m) => m.phase === "cleared"),
      4000,
      "towerState cleared",
    );
    expect(cleared.canNext).toBe(true);
    expect(cleared.goalLeft).toBe(0);
    expect(serverState(ra).monsters.size).toBe(0);

    ra.send(TOWER_MSG.next, {});
    const st2 = await waitFor(
      () => [...h.towers].reverse().find((m) => m.floor === 2 && m.phase === "fighting"),
      4000,
      "towerState tầng 2",
    );
    expect(st2.runFloors).toBe(2);
    expect(serverState(ra).monsters.size).toBe(towerFloorOf(2)!.total);

    // rời: về chỗ vào (bản đồ của NPC), run không còn là chỗ ghi hồ sơ
    h.travels = [];
    ra.send(TOWER_MSG.leave, {});
    const back = await waitFor(() => h.travels[0], 5000, "travelTo về");
    expect(back.mapId).toBe(DEFAULT_MAP_ID);
  });

  it("thắng tầng: GHI SỔ chân linh (tệp) rồi trao Linh thạch, cờ rewarded cho HUD, bộ đếm xã hội tower; hết lượt ngày thì vẫn ghi tiến độ nhưng KHÔNG thưởng", async () => {
    const h = await atGate();
    const { ra } = await intoTower(h);
    const w = (serverRoom(ra) as any).world;
    const sid = ra.sessionId;
    const c = w.ctrl.get(sid);
    const souls = (serverRoom(ra) as any).souls;
    const soulKey: string = c.identity.soulKey;
    const killAllFloor = () => {
      for (const [id, mc] of [...w.mctrl]) {
        mc.damageBy.set(sid, 20);
        killMonster(w, id, mc);
      }
    };
    const coin0 = c.coin;
    // trước khi thắng gì: tin `soul` lúc vào phòng KHÔNG có khoá `tower` (chưa chơi tháp, byte như cũ)
    await waitFor(() => h.souls.length > 0, 4000, "tin soul lúc vào phòng tháp");
    expect(h.souls.every((m) => !("tower" in m))).toBe(true);
    killAllFloor();
    // sổ ghi TRƯỚC, thưởng SAU (đợi cả hai)
    await waitFor(() => c.soul.tower?.best === 1, 5000, "Soul.tower.best = 1");
    // tầng cao nhất tăng: máy chủ gửi lại `soul` cho chủ để hộp thoại Thủ Môn mở thêm tầng (đúng MỘT tin cho tầng này)
    await waitFor(() => h.souls.at(-1)?.tower === 1, 5000, "tin soul mang tower = 1");
    expect(h.souls.filter((m) => m.tower === 1)).toHaveLength(1);
    expect(h.souls.at(-1)).toMatchObject({ kiep: 1, tower: 1 });
    await waitFor(
      () => c.coin === coin0 + TOWER_REWARD.thap.lau_la.coin,
      5000,
      "Linh thạch thưởng",
    );
    const filed = await souls.get(soulKey);
    expect(filed.tower).toMatchObject({ best: 1, daily: { day: dayKey(w.now), floors: 1 } });
    const hud = await waitFor(
      () => [...h.towers].reverse().find((m) => m.phase === "cleared" && m.rewarded),
      4000,
      "towerState rewarded",
    );
    expect(hud.best).toBe(1);
    await waitFor(() => c.soul.social?.counters?.tower === 1, 5000, "bộ đếm xã hội tower");

    // hết lượt ngày: đặt bộ đếm ngày đầy rồi thắng tầng 2
    await souls.update(soulKey, (s: any) => ({
      ...s,
      tower: { best: 1, daily: { day: dayKey(w.now), floors: TOWER_DAILY_FLOORS } },
    }));
    c.soul = await souls.get(soulKey);
    ra.send(TOWER_MSG.next, {});
    await waitFor(() => w.mctrl.size > 0 && [...w.mctrl.values()][0].tower, 4000, "tầng 2 sinh");
    const coin1 = c.coin;
    killAllFloor();
    await waitFor(() => c.soul.tower?.best === 2, 5000, "Soul.tower.best = 2 dù hết lượt thưởng");
    await waitFor(
      () => h.souls.at(-1)?.tower === 2,
      5000,
      "tin soul mang tower = 2 dù hết lượt thưởng",
    );
    await sleep(300);
    expect(c.coin).toBe(coin1); // không thưởng
    // thắng lại một tầng đã qua (best không tăng): vẫn ghi sổ nhưng KHÔNG gửi lại `soul`
    const soulsBefore = h.souls.length;
    await (serverRoom(ra) as any).towerWin(sid, 1);
    await sleep(200);
    expect(h.souls).toHaveLength(soulsBefore);
    expect((await souls.get(soulKey)).tower).toMatchObject({
      best: 2,
      daily: { floors: TOWER_DAILY_FLOORS },
    });
    await waitFor(() => c.soul.social?.counters?.tower === 2, 5000, "bộ đếm xã hội tower = 2");
  });

  it("nhảy tầng (tầng chưa mở cho người này): KHÔNG ghi sổ, KHÔNG thưởng, nhưng có toast nói rõ lý do (góp ý của B ở #2075)", async () => {
    const h = await atGate();
    const { ra } = await intoTower(h);
    const w = (serverRoom(ra) as any).world;
    const sid = ra.sessionId;
    const c = w.ctrl.get(sid);
    const souls = (serverRoom(ra) as any).souls;
    const coin0 = c.coin;
    const toasts: string[] = [];
    ra.onMessage("toast", (m: { text: string }) => toasts.push(m.text));
    w.onTowerWin(sid, 5); // chưa từng thắng tầng nào mà báo thắng tầng 5
    await waitFor(
      () => toasts.some((t) => t.includes("Tầng 5") && t.includes("chưa mở")),
      5000,
      "toast tầng chưa mở",
    );
    await sleep(200);
    expect(c.coin).toBe(coin0);
    expect((await souls.get(c.identity.soulKey)).tower).toBeUndefined();
    expect(c.soul.social?.counters?.tower).toBeUndefined();
  });

  it("người rời phòng LÚC CHỜ GHI: thưởng mất (sổ đã ghi) nhưng bộ đếm xã hội `tower` vẫn được tính theo linh hồn (góp ý của B ở #2075)", async () => {
    const h = await atGate();
    const { ra } = await intoTower(h);
    const w = (serverRoom(ra) as any).world;
    const sid = ra.sessionId;
    const c = w.ctrl.get(sid);
    const souls = (serverRoom(ra) as any).souls;
    const soulKey: string = c.identity.soulKey;
    const coin0 = c.coin;
    w.onTowerWin(sid, 1);
    w.ctrl.delete(sid); // rời phòng ngay sau khi gửi, trước khi lần ghi chân linh xong
    await waitFor(
      async () => (await souls.get(soulKey)).social?.counters?.tower === 1,
      5000,
      "bộ đếm xã hội tower = 1 dù người đã rời",
    );
    expect((await souls.get(soulKey)).tower).toMatchObject({ best: 1 });
    expect(c.coin).toBe(coin0); // thưởng mất
    w.ctrl.set(sid, c); // trả lại để phòng dọn bình thường
  });

  it("tin rác và sai quyền: không lập run, không mất kết nối", async () => {
    const h = await atGate();
    for (const raw of [
      undefined,
      null,
      5,
      "x",
      [],
      {},
      { npcId: "truong_tran" },
      { npcId: "truong_tran", floor: "1" },
      { npcId: "truong_tran", floor: 99 },
      { npcId: "../x", floor: 1 },
      { npcId: "duoc_su", floor: 1 },
    ])
      h.room.send(TOWER_MSG.enter, raw as never);
    h.room.send(TOWER_MSG.next, {});
    h.room.send(TOWER_MSG.leave, {});
    await sleep(400);
    expect(WorldRoomClass.hub.runs.size).toBe(0);
    expect(h.invites).toHaveLength(0);
    expect(h.room.connection.isOpen).toBe(true);
  });

  it("chưa đủ Nguyên Anh hoặc chưa mở tầng 2: không lập run", async () => {
    const low = await spawn();
    const lp = serverState(low.room).players.get(low.room.sessionId)!;
    lp.x = gate.x;
    lp.y = gate.y; // Luyện Khí
    low.room.send(TOWER_MSG.enter, { npcId: "truong_tran", floor: 1 });
    const h = await atGate();
    h.room.send(TOWER_MSG.enter, { npcId: "truong_tran", floor: 2 });
    await sleep(400);
    expect(WorldRoomClass.hub.runs.size).toBe(0);
  });
});

describe("Vô Nhai Uyên: đội hai người (T2.4)", () => {
  const gate = NPC_BY_ID["truong_tran"]!;
  let dungeonFall: typeof import("../systems/dungeon").dungeonFall;
  beforeAll(async () => {
    ({ dungeonFall } = await import("../systems/dungeon"));
  });
  beforeEach(() => {
    (TOWER_NPCS as string[]).push("truong_tran");
  });
  afterEach(() => {
    (TOWER_NPCS as string[]).length = 0;
  });

  async function atGate(): Promise<Hero> {
    const h = await spawn();
    const p = serverState(h.room).players.get(h.room.sessionId)!;
    p.realm = 4;
    p.tier = 0;
    p.x = gate.x;
    p.y = gate.y;
    return h;
  }

  /** Hai người đủ điều kiện, đứng cạnh Thủ Môn, thành đội (a là đội trưởng). */
  async function team() {
    const a = await atGate();
    const b = await atGate();
    a.room.send("partyInvite", { name: b.name });
    await waitFor(() => b.partyInvited.length > 0, 4000, "lời mời đội");
    b.room.send("partyAccept", { from: a.name });
    await waitFor(() => a.parties.at(-1)?.members.length === 2, 4000, "đội thành lập");
    return { a, b };
  }

  /** a mở tháp, cả hai vào phòng tháp; trả hai phòng + run. */
  async function bothInside(a: Hero, b: Hero) {
    a.room.send(TOWER_MSG.enter, { npcId: "truong_tran", floor: 1 });
    await waitFor(() => a.invites.length > 0 && b.invites.length > 0, 5000, "lời mời tháp cả đội");
    const run = [...WorldRoomClass.hub.runs.all()][0];
    a.room.send(DUNGEON_MSG.enter, { runId: run.id });
    b.room.send(DUNGEON_MSG.enter, { runId: run.id });
    const ta = await waitFor(() => a.travels[0], 5000, "travelTo của a");
    const tb = await waitFor(() => b.travels[0], 5000, "travelTo của b");
    const ra = await followTravel(a, ta);
    const rb = await followTravel(b, tb);
    return { run, ra, rb };
  }

  const worldOf = (r: Room) => (serverRoom(r) as any).world;

  it("cả đội vào cùng phòng: tầng 1 sinh MỘT lần (không nhân đôi), HUD của cả hai thấy đủ hai thành viên", async () => {
    const { a, b } = await team();
    const { ra, rb } = await bothInside(a, b);
    const f1 = towerFloorOf(1)!;
    expect(rb.roomId).toBe(ra.roomId);
    expect(serverState(ra).monsters.size).toBe(f1.total);
    for (const h of [a, b]) {
      const st = await waitFor(
        () => [...h.towers].reverse().find((m) => m.members.length === 2),
        4000,
        `towerState đủ hai người của ${h.name}`,
      );
      expect(st).toMatchObject({
        floor: 1,
        phase: "fighting",
        goalTotal: f1.goalCount,
        runFloors: 1, // người vào sau KHÔNG sinh lại tầng
      });
    }
  });

  it("đội trưởng gục giữa tầng: đồng đội thắng tầng và là người được lên tầng kế; người gục không được thưởng hay ghi tiến độ", async () => {
    const { a, b } = await team();
    const { ra, rb } = await bothInside(a, b);
    const w = worldOf(rb);
    const sidA = ra.sessionId;
    const sidB = rb.sessionId;
    const ca = w.ctrl.get(sidA);
    const cb = w.ctrl.get(sidB);
    const keyA: string = ca.identity.soulKey;
    const coinA0 = ca.coin;
    const coinB0 = cb.coin;
    dungeonFall(w, sidA, w.state.players.get(sidA), ca); // đội trưởng gục: không mất kiếp, bị đẩy ra
    for (const [id, mc] of [...w.mctrl]) {
      mc.damageBy.set(sidA, 5); // người gục có ra đòn trước đó nhưng đang gục
      mc.damageBy.set(sidB, 20);
      (await import("../systems/combat")).killMonster(w, id, mc);
    }
    const cleared = await waitFor(
      () => [...b.towers].reverse().find((m) => m.phase === "cleared"),
      4000,
      "tầng thắng ở HUD của đồng đội",
    );
    expect(cleared.canNext).toBe(true); // quyền đội trưởng đã chuyển sang người còn đứng
    await waitFor(() => cb.soul.tower?.best === 1, 5000, "tiến độ của đồng đội");
    await waitFor(
      () => cb.coin === coinB0 + TOWER_REWARD.thap.lau_la.coin,
      5000,
      "thưởng của đồng đội",
    );
    rb.send(TOWER_MSG.next, {});
    await waitFor(
      () => [...b.towers].reverse().find((m) => m.floor === 2 && m.phase === "fighting"),
      4000,
      "đồng đội lên tầng 2",
    );
    // người gục: không thưởng, không ghi tiến độ
    await sleep(300);
    expect(ca.coin).toBe(coinA0);
    expect((await (serverRoom(ra) as any).souls.get(keyA)).tower).toBeUndefined();
  });

  it("một thành viên rớt kết nối giữa tầng: đội vẫn thắng, người còn lại nhận thưởng ĐÚNG MỘT lần", async () => {
    const { a, b } = await team();
    const { ra, rb } = await bothInside(a, b);
    const w = worldOf(ra);
    const sidA = ra.sessionId;
    const ca = w.ctrl.get(sidA);
    const coinA0 = ca.coin;
    const sidB = rb.sessionId;
    await rb.leave(true); // b thoát giữa tầng
    await waitFor(() => !w.state.players.has(sidB), 4000, "b rời phòng");
    for (const [id, mc] of [...w.mctrl]) {
      mc.damageBy.set(sidA, 20);
      mc.damageBy.set(sidB, 20); // b đã ra đòn nhưng không còn trong phòng
      (await import("../systems/combat")).killMonster(w, id, mc);
    }
    await waitFor(() => ca.soul.tower?.best === 1, 5000, "tiến độ của a");
    await waitFor(() => ca.coin === coinA0 + TOWER_REWARD.thap.lau_la.coin, 5000, "thưởng của a");
    await sleep(500); // chờ thêm: không có lần trao thứ hai
    expect(ca.coin).toBe(coinA0 + TOWER_REWARD.thap.lau_la.coin);
    expect(ca.soul.tower?.daily?.floors).toBe(1);
  });
});
