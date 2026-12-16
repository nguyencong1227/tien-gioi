// Phòng tạm của Vô Nhai Uyên (T2.1): server Colyseus thật. Run tháp dùng chung vòng đời phòng của bí cảnh (mời -> vào -> về chỗ vào) nhưng:
// phòng KHÔNG sinh quái ban đầu của bản đồ Linh Hư, chỗ vào / chỗ lưu là `Run.entryMapId` (bản đồ của NPC Thủ Môn), không gửi HUD bí cảnh.
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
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
  TOWER_RUN_DEF,
  TOWER_RUN_ID,
  getMap,
  roomNameOf,
  type DungeonInviteMsg,
  type DungeonStateMsg,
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
const rooms: Room[] = [];

beforeAll(async () => {
  process.env.DATA_DIR = dataDir; // store.ts đọc biến này lúc nạp module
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
  travels: TravelToMsg[];
}

function listen(room: Room, h: Hero) {
  room.onMessage(DUNGEON_MSG.invite, (m: DungeonInviteMsg) => h.invites.push(m));
  room.onMessage(DUNGEON_MSG.state, (m: DungeonStateMsg) => h.states.push(m));
  room.onMessage("travelTo", (m: TravelToMsg) => h.travels.push(m));
  for (const t of ["inv", "wallet", "quests", "dialog", "chat", "fx", "dmg", "soul", "toast"])
    room.onMessage(t, () => {});
}

async function spawn(): Promise<Hero> {
  const name = `Thap Khach ${++seq}`;
  const secret = `secret-${name}-0123456789abcdef`;
  const room = await new Client(`ws://localhost:${PORT}`).joinOrCreate(roomNameOf(DEFAULT_MAP_ID), {
    name,
    secret,
  });
  const h: Hero = { name, secret, room, invites: [], states: [], travels: [] };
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
