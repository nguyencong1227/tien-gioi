// Vùng ẩn (#2663) với server Colyseus thật: vào, ra, không bị chuyển lại ngay, chết = mất kiếp, che tên nơi.
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { Server, matchMaker } from "colyseus";
import { WebSocketTransport } from "@colyseus/ws-transport";
import { Client, type Room } from "colyseus.js";
import {
  DEFAULT_MAP_ID,
  ITEM_BY_ID,
  getMap,
  registerHiddenMap,
  roomNameOf,
  type MapDef,
  type TravelToMsg,
} from "@tien-gioi/shared";
import { listenWithRetry } from "../test-port";
import { hurtPlayer } from "../systems/combat";
import type { HiddenZoneDef } from "../hidden/zones";
import type { WorldRoom } from "./WorldRoom";

const dataDir = mkdtempSync(path.join(tmpdir(), "tien-gioi-an-"));
const fake: MapDef = {
  id: "an_room",
  kind: "hidden",
  name: "Vùng Thử Phòng",
  seed: 7,
  w: 32,
  h: 32,
  town: { cx: 16, cy: 16, r: 5 },
  monsterCap: {},
};
registerHiddenMap(fake);
const ITEM = Object.keys(ITEM_BY_ID)[0];
const home = getMap(DEFAULT_MAP_ID)!.townPx;
const SPOT = { x: home.x + 90, y: home.y };
const inside = getMap(fake.id)!.townPx;
const zone: HiddenZoneDef = {
  id: "thu",
  mapId: fake.id,
  sourceMapId: DEFAULT_MAP_ID,
  candidates: [SPOT],
  radius: 30,
  periodMs: 3_600_000,
  reqRealm: 0,
  exit: { x: inside.x + 90, y: inside.y, r: 30 },
  heritage: {
    x: inside.x - 90,
    y: inside.y,
    r: 30,
    exp: 7,
    coin: 123,
    items: [{ itemId: ITEM, count: 2 }],
  },
};
const legacy = zone.heritage!;

let PORT = 0;
let server: Server;
let Cls: typeof WorldRoom;
const rooms: Room[] = [];

beforeAll(async () => {
  process.env.DATA_DIR = dataDir;
  const m = await import("./WorldRoom");
  Cls = m.WorldRoom;
  Cls.hiddenZones = [zone];
  Cls.hiddenSecret = "k".repeat(20);
  server = new Server({ transport: new WebSocketTransport(), gracefullyShutdown: false });
  m.defineRooms(server);
  PORT = await listenWithRetry(server);
});
afterEach(async () => {
  Cls.hiddenSecret = "k".repeat(20);
  await Promise.all(rooms.splice(0).map((r) => r.connection.isOpen && r.leave(true)));
  await sleep(150);
});
afterAll(async () => {
  await server.gracefullyShutdown(false);
  rmSync(dataDir, { recursive: true, force: true });
});

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function waitFor<T>(fn: () => T | undefined | false, ms = 4000): Promise<T> {
  const end = Date.now() + ms;
  for (;;) {
    const v = fn();
    if (v) return v;
    if (Date.now() > end) throw new Error("Hết thời gian chờ");
    await sleep(20);
  }
}
const fileOf = (name: string) =>
  readdirSync(dataDir)
    .filter((f) => f.endsWith(".json"))
    .map((f) => JSON.parse(readFileSync(path.join(dataDir, f), "utf8")))
    .find((x) => x.name === name);

async function join(name: string, mapId = DEFAULT_MAP_ID) {
  const room = await new Client(`ws://localhost:${PORT}`).joinOrCreate(roomNameOf(mapId), {
    name,
    secret: `secret-${name}-0123456789abcdef`,
  });
  rooms.push(room);
  const travel: TravelToMsg[] = [];
  room.onMessage("travelTo", (m: TravelToMsg) => travel.push(m));
  room.onMessage("*", () => {});
  const sr = (await matchMaker.getLocalRoomById(room.roomId)) as unknown as {
    world: import("../world").World;
  };
  await waitFor(() => sr.world.state.players.get(room.sessionId));
  const at = (p: { x: number; y: number }) => {
    const sp = sr.world.state.players.get(room.sessionId)!;
    sp.x = p.x;
    sp.y = p.y;
  };
  return { room, sr, travel, at };
}
/** Đứng ngoài đủ một nhịp kiểm (lên cò) rồi bước vào điểm. */
async function walkIn(c: Awaited<ReturnType<typeof join>>, p: { x: number; y: number }) {
  c.at({ x: p.x - 90, y: p.y });
  await waitFor(() => c.sr.world.ctrl.get(c.room.sessionId)!.hiddenArmed);
  c.at(p);
}

describe("vùng ẩn", () => {
  it("vào, ra đúng chỗ cũ, không bị chuyển lại ngay; bước ra rồi vào lại mới được", async () => {
    const name = "Vao Ra";
    const a = await join(name);
    await walkIn(a, SPOT);
    await waitFor(() => a.travel.length === 1);
    expect(a.travel[0]).toEqual({ mapId: fake.id });
    expect(fileOf(name).mapId).toBe(fake.id);
    expect(fileOf(name).hiddenReturn).toEqual({
      mapId: DEFAULT_MAP_ID,
      x: Math.round(SPOT.x),
      y: Math.round(SPOT.y),
    });

    const b = await join(name, fake.id);
    const me = b.sr.world.state.players.get(b.room.sessionId)!;
    expect(Math.hypot(me.x - inside.x, me.y - inside.y)).toBeLessThan(2);
    await walkIn(b, zone.exit);
    await waitFor(() => b.travel.length === 1);
    expect(b.travel[0]).toEqual({ mapId: DEFAULT_MAP_ID });
    expect(fileOf(name).hiddenReturn).toBeUndefined();

    const c = await join(name);
    const back = c.sr.world.state.players.get(c.room.sessionId)!;
    expect(Math.hypot(back.x - SPOT.x, back.y - SPOT.y)).toBeLessThan(2);
    await sleep(1200); // hai nhịp kiểm: đang đứng đúng chỗ lối vào mà không bị hút lại
    expect(c.travel).toHaveLength(0);
    await walkIn(c, SPOT);
    await waitFor(() => c.travel.length === 1);
  });

  it("gục trong vùng ẩn = mất kiếp (Hoàng Tuyền)", async () => {
    const a = await join("Chet An", fake.id).catch(() => null);
    expect(a).toBeNull(); // nhân vật mới ở bản đồ mặc định: không vào thẳng phòng ẩn được
    const d = await join("Chet An");
    await walkIn(d, SPOT);
    await waitFor(() => d.travel.length === 1);
    const b = await join("Chet An", fake.id);
    const w = b.sr.world;
    const p = w.state.players.get(b.room.sessionId)!;
    hurtPlayer(w, b.room.sessionId, p, p.maxHp * 10, { kind: "lang" });
    expect(p.dead).toBe(true);
    expect(w.ctrl.get(b.room.sessionId)!.limbo).toBeDefined();
  });

  it("thiếu khoá: không ai vào được, người đang ở trong vẫn ra được", async () => {
    const name = "Khong Khoa";
    const a = await join(name);
    await walkIn(a, SPOT);
    await waitFor(() => a.travel.length === 1);
    const b = await join(name, fake.id);
    b.sr.world.hiddenSecret = undefined;
    await walkIn(b, zone.exit);
    await waitFor(() => b.travel.length === 1);
    const c = await join(name);
    c.sr.world.hiddenSecret = undefined;
    await walkIn(c, SPOT);
    await sleep(1200);
    expect(c.travel).toHaveLength(0);
    c.sr.world.hiddenSecret = "k".repeat(20);
  });

  it("rớt mạng trong vùng ẩn: nối lại được, đúng phòng và chỗ đứng, không mất kiếp", async () => {
    const name = "Rot Mang";
    const a = await join(name);
    await walkIn(a, SPOT);
    await waitFor(() => a.travel.length === 1);
    const b = await join(name, fake.id);
    const sid = b.room.sessionId;
    const spot = { x: inside.x + 40, y: inside.y + 40 };
    b.at(spot);
    const token = b.room.reconnectionToken;
    (b.room.connection.transport as any).ws.close(); // rớt mạng, không thoát chủ động
    await waitFor(() => (b.sr.world.ghosts as Set<string>).has(sid));
    const again = await new Client(`ws://localhost:${PORT}`).reconnect(token);
    rooms.push(again);
    again.onMessage("*", () => {});
    expect(again.roomId).toBe(b.room.roomId);
    await waitFor(() => !b.sr.world.ghosts.has(sid));
    const p = b.sr.world.state.players.get(sid)!;
    expect(p.dead).toBe(false);
    expect([p.x, p.y]).toEqual([spot.x, spot.y]);
    expect(fileOf(name).hiddenReturn?.mapId).toBe(DEFAULT_MAP_ID);
  });

  it("truyền thừa: ghi sổ rồi trao đúng một lần, kể cả đứng lâu và vào lại", async () => {
    const name = "Truyen Thua";
    const a = await join(name);
    await walkIn(a, SPOT);
    await waitFor(() => a.travel.length === 1);
    const b = await join(name, fake.id);
    const ctrl = () => b.sr.world.ctrl.get(b.room.sessionId)!;
    const count = () =>
      ctrl()
        .inv.filter((s) => s?.itemId === ITEM)
        .reduce((n, s) => n + s!.qty, 0);
    const [coin, items] = [ctrl().coin, count()];
    b.at(legacy);
    await waitFor(() => ctrl().coin === coin + legacy.coin);
    expect(count()).toBe(items + 2);
    expect(ctrl().soul.heritage).toEqual([zone.id]);
    await waitFor(() => fileOf(name).coin === coin + legacy.coin); // lưu ngay
    await sleep(1200); // qua hơn một nhịp kiểm: đứng nguyên không được trao nữa
    expect(ctrl().coin).toBe(coin + legacy.coin);
    // sổ nhớ trong phòng bị mất (vd nhân vật khác cùng linh hồn): kho linh hồn vẫn chặn
    ctrl().soul = { ...ctrl().soul, heritage: undefined };
    await waitFor(() => ctrl().soul.heritage?.length === 1);
    await sleep(100);
    expect(ctrl().coin).toBe(coin + legacy.coin);
    expect(count()).toBe(items + 2);
  });

  it("truyền thừa: gục trong lúc ghi sổ thì không trao", async () => {
    const name = "Guc Giua Chung";
    const a = await join(name);
    await walkIn(a, SPOT);
    await waitFor(() => a.travel.length === 1);
    const b = await join(name, fake.id);
    const world = b.sr.world;
    const sid = b.room.sessionId;
    const coin = world.ctrl.get(sid)!.coin;
    const claim = world.onHeritage!;
    let fired = false;
    world.onHeritage = (id, z) => {
      claim(id, z); // bắt đầu ghi sổ (bất đồng bộ)
      world.state.players.get(id)!.dead = true;
      fired = true;
    };
    b.at(legacy);
    await waitFor(() => fired);
    await waitFor(() => !world.ctrl.get(sid)!.heritageBusy);
    expect(world.ctrl.get(sid)!.coin).toBe(coin);
    expect(world.ctrl.get(sid)!.soul.heritage).toEqual([zone.id]);
  });
});
