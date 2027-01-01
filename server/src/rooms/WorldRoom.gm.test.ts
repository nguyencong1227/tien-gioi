// Cổng lệnh GM trên máy chủ thật (QUYET_DINH_M3 mục 141): khoá quyền theo ID tài khoản, /gm không lọt ra chat, chụp / trả.
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { Server, matchMaker } from "colyseus";
import { WebSocketTransport } from "@colyseus/ws-transport";
import { Client, type Room } from "colyseus.js";
import {
  DEFAULT_MAP_ID,
  GM_MSG,
  MAPS,
  roomNameOf,
  type GmResultMsg,
  type GmStateMsg,
} from "@tien-gioi/shared";
import type { WorldRoom } from "./WorldRoom";
import type { AuthService } from "../auth-service";
import type { CharacterService } from "../character-service";

const dataDir = mkdtempSync(path.join(tmpdir(), "tien-gioi-gm-room-"));
import { listenWithRetry } from "../test-port";

// cổng do hệ điều hành cấp ở beforeAll (`listenWithRetry`): tự động thử lại nếu gặp EADDRINUSE giữa các tệp chạy song song
let PORT = 0;
let server: Server;
let WorldRoomClass: typeof WorldRoom;
let auth: AuthService;
let characters: CharacterService;
let souls: ReturnType<typeof import("../soul").defaultSoulStore>;
let accountStore: import("../account-store").AccountStore;
const rooms: Room[] = [];

beforeAll(async () => {
  process.env.DATA_DIR = dataDir; // store.ts đọc biến này lúc nạp module
  const { WorldRoom, defineRooms } = await import("./WorldRoom");
  const { AuthService } = await import("../auth-service");
  const { CharacterService } = await import("../character-service");
  const { FileAccountStore, FileSessionStore } = await import("../account-store");
  const { hashSecretScrypt, verifyScrypt, needsRehash } = await import("../auth");
  const soul = await import("../soul");
  const { defaultPlayerStore } = await import("../player-store");
  souls = soul.defaultSoulStore();
  WorldRoomClass = WorldRoom;
  accountStore = new FileAccountStore(path.join(dataDir, "accounts"));
  const cheap = { N: 1 << 10, r: 8, p: 1 };
  const dummy = hashSecretScrypt("x", cheap);
  auth = new AuthService({
    accounts: accountStore,
    sessions: new FileSessionStore(path.join(dataDir, "sessions")),
    kdf: {
      hash: (s) => hashSecretScrypt(s, cheap),
      verify: verifyScrypt,
      dummy: () => dummy,
      needsRehash: (h) => needsRehash(h, cheap),
    },
  });
  characters = new CharacterService({
    auth,
    accounts: accountStore,
    players: defaultPlayerStore(),
    souls,
  });
  WorldRoom.auth = auth;
  server = new Server({ transport: new WebSocketTransport(), gracefullyShutdown: false });
  defineRooms(server);
  PORT = await listenWithRetry(server);
});

afterEach(async () => {
  await Promise.all(rooms.splice(0).map((r) => r.connection.isOpen && r.leave(true)));
  // Chờ đồng hồ: dọn dẹp kết nối socket harness giữa các ca kiểm
  await sleep(100);
});

afterAll(async () => {
  WorldRoomClass.auth = null;
  WorldRoomClass.gmAccounts = new Set();
  await server.gracefullyShutdown(false);
  rmSync(dataDir, { recursive: true, force: true });
});

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function waitFor<T>(
  fn: () => T | Promise<T | undefined | false> | undefined | false,
  ms = 3000,
  what = "điều kiện",
): Promise<T> {
  const end = Date.now() + ms;
  for (;;) {
    const v = await fn();
    if (v) return v;
    if (Date.now() > end) throw new Error(`Hết thời gian chờ: ${what}`);
    await sleep(20);
  }
}

let seq = 0;
const PW = "mat-khau-dai-du";
/** Đăng ký một tài khoản thật qua AuthService; `name` có thì chọn luôn đạo hiệu. */
async function account(name?: string) {
  const username = `nguoi_${++seq}_${Date.now() % 100000}`;
  const r = await auth.register(`10.0.${seq >> 8}.${seq & 255}`, { username, password: PW });
  if (!r.ok) throw new Error(`đăng ký lỗi ${r.error}`);
  const me = (await accountStore.byUsername(username))!;
  if (name) {
    const c = await characters.create(r.value.token, { name });
    if (!c.ok) throw new Error(`chọn đạo hiệu lỗi ${c.error}`);
  }
  return { token: r.value.token, id: me.id, username };
}

const serverRoom = (room: Room) => matchMaker.getLocalRoomById(room.roomId) as WorldRoom;
/** `World` của phòng (thuộc tính private của WorldRoom): test đọc để kiểm danh tính / chân linh. */
const worldOf = (room: Room) => (serverRoom(room) as any).world as import("../world").World;

async function joinWith(token: string) {
  const client = new Client(`ws://localhost:${PORT}`);
  const room = await client.joinOrCreate(roomNameOf(DEFAULT_MAP_ID), { token });
  const got = {
    results: [] as GmResultMsg[],
    states: [] as GmStateMsg[],
    chats: [] as { from: string; text: string }[],
    travel: 0,
  };
  room.onMessage("*", () => {});
  room.onMessage(GM_MSG.result, (m: GmResultMsg) => got.results.push(m));
  room.onMessage(GM_MSG.state, (m: GmStateMsg) => got.states.push(m));
  room.onMessage("chat", (m: { from: string; text: string; sys?: boolean }) => {
    if (!m.sys) got.chats.push(m);
  });
  room.onMessage("travelTo", () => got.travel++);
  rooms.push(room);
  await waitFor(() => (room.state as any)?.players?.get(room.sessionId));
  return { room, got };
}
const record = (name: string) =>
  readdirSync(dataDir)
    .filter((f) => f.endsWith(".json"))
    .map((f) => JSON.parse(readFileSync(path.join(dataDir, f), "utf8")))
    .find((p) => p.name === name);

describe("cổng lệnh GM", () => {
  it("người thường: tin gm và /gm đều bị bỏ im, không phát ra chat, không đụng hồ sơ", async () => {
    const gm = await account("Gm Thu Mot");
    const a = await account("Nguoi Thuong");
    WorldRoomClass.gmAccounts = new Set([gm.id]);
    const u = await joinWith(a.token);
    u.room.send(GM_MSG.cmd, { op: "heal" });
    u.room.send("chat", { text: "  /gm heal" });
    await sleep(700); // chờ hết hồi chiêu chat
    u.room.send("chat", { text: "/GM coin 5" });
    await sleep(700);
    u.room.send("chat", { text: "xin chao" });
    await waitFor(() => u.got.chats.length > 0, 3000, "chat thường");
    expect(u.got.chats.map((c) => c.text)).toEqual(["xin chao"]);
    expect(u.got.results).toEqual([]);
    expect(u.got.states).toEqual([]);
    const c = worldOf(u.room).ctrl.get(u.room.sessionId)!;
    expect(c.save.gmUsed).toBeUndefined();
    expect(c.save.gmListed).toBeUndefined();
    expect(c.save.gmSnapshot).toBeUndefined();
  });

  it("GM: lệnh đầu tiên tự chụp rồi đánh dấu; /gm restore trả hồ sơ và chân linh về như trước, gỡ dấu đã dùng", async () => {
    const gm = await account("Gm Thu Hai");
    WorldRoomClass.gmAccounts = new Set([gm.id]);
    const u = await joinWith(gm.token);
    const world = worldOf(u.room);
    const c = world.ctrl.get(u.room.sessionId)!;
    expect(c.save.gmListed).toBe(true);
    const duyen = (await souls.get(gm.id))!.duyen;

    u.room.send("chat", { text: "/gm heal" });
    await waitFor(() => u.got.results.some((r) => r.ok), 3000, "heal");
    expect(u.got.chats).toEqual([]);
    expect(c.save.gmUsed).toBe(true);
    expect(c.save.gmSnapshot?.record.gmUsed).toBeUndefined();
    expect(c.save.gmSnapshot?.record.gmSnapshot).toBeUndefined();

    // Đổi nhân vật và chân linh như một lệnh GM sẽ làm, rồi lệnh sau KHÔNG được chụp đè
    c.coin = 999;
    await souls.update(gm.id, (s) => ({ ...s, duyen: duyen + 50 }));
    u.room.send(GM_MSG.cmd, { op: "snapshot" });
    await waitFor(() => u.got.results.some((r) => !r.ok), 3000, "từ chối chụp đè");

    u.room.send(GM_MSG.cmd, { op: "restore" });
    await waitFor(() => u.got.travel > 0, 3000, "travelTo");
    await waitFor(() => record("Gm Thu Hai")?.gmSnapshot === undefined, 3000, "ghi bản khôi phục");
    const saved = record("Gm Thu Hai");
    expect(saved.coin).toBe(0);
    expect(saved.gmUsed).toBeUndefined();
    expect((await souls.get(gm.id))!.duyen).toBe(duyen);

    const again = await joinWith(gm.token);
    const c2 = worldOf(again.room).ctrl.get(again.room.sessionId)!;
    expect(c2.coin).toBe(0);
    expect(c2.save.gmUsed).toBeUndefined();
  });

  it("gỡ khỏi GM_ACCOUNTS: hết quyền, nhưng dấu đã dùng GM vẫn còn", async () => {
    const gm = await account("Gm Thu Ba");
    WorldRoomClass.gmAccounts = new Set([gm.id]);
    const u = await joinWith(gm.token);
    u.room.send(GM_MSG.cmd, { op: "heal" });
    await waitFor(() => u.got.results.some((r) => r.ok), 3000, "heal");
    await u.room.leave(true);
    await waitFor(() => record("Gm Thu Ba")?.gmUsed === true, 3000, "lưu dấu");
    WorldRoomClass.gmAccounts = new Set();
    await sleep(200);
    const v = await joinWith(gm.token);
    v.room.send(GM_MSG.cmd, { op: "restore" });
    await sleep(300);
    expect(v.got.results).toEqual([]);
    expect(v.got.travel).toBe(0);
    expect(worldOf(v.room).ctrl.get(v.room.sessionId)!.save.gmUsed).toBe(true);
  });

  it("thắng tháp: người thường vào sổ thành tựu, GM thì không", async () => {
    const gm = await account("Gm Thu Bon");
    const ng = await account("Thuong Thu");
    WorldRoomClass.gmAccounts = new Set([gm.id]);
    const social = async (id: string) => JSON.stringify((await souls.get(id))?.social ?? null);
    const a = await joinWith(gm.token);
    const b = await joinWith(ng.token);
    const [gmBefore, ngBefore] = [await social(gm.id), await social(ng.id)];
    await (serverRoom(a.room) as any).towerWin(a.room.sessionId, 1);
    await (serverRoom(b.room) as any).towerWin(b.room.sessionId, 1);
    for (let i = 0; i < 100 && (await social(ng.id)) === ngBefore; i++) await sleep(20);
    expect(await social(ng.id)).not.toBe(ngBefore);
    expect(await social(gm.id)).toBe(gmBefore);
  });

  it("goto sang bản đồ khác: lưu bản đồ đích rồi gửi travelTo", async () => {
    const gm = await account("Gm Thu Nam");
    WorldRoomClass.gmAccounts = new Set([gm.id]);
    const u = await joinWith(gm.token);
    const other = MAPS.find((m) => m.id !== DEFAULT_MAP_ID)!;
    u.room.send(GM_MSG.cmd, { op: "goto", mapId: other.id });
    await waitFor(() => u.got.travel === 1, 3000, "travelTo");
    expect(record("Gm Thu Nam")?.mapId).toBe(other.id);
    expect(record("Gm Thu Nam")?.gmUsed).toBe(true);
  });

  it("cosmetic: cấp vào tủ của chân linh GM qua cổng cấp thật; restore thì mất lại", async () => {
    const gm = await account("Gm Thu Sau");
    WorldRoomClass.gmAccounts = new Set([gm.id]);
    const u = await joinWith(gm.token);
    const wardrobe = async () => (await souls.get(gm.id))!.wardrobe;
    const before = await wardrobe();
    u.room.send(GM_MSG.cmd, { op: "cosmetic", id: "boots_xich_mang" });
    await waitFor(() => u.got.results.length === 1, 3000, "cosmetic");
    expect(u.got.results[0]).toMatchObject({ ok: true });
    expect(JSON.stringify(await wardrobe())).toContain("boots_xich_mang");

    u.room.send(GM_MSG.cmd, { op: "restore" });
    await waitFor(() => u.got.travel > 0, 3000, "travelTo");
    await waitFor(() => record("Gm Thu Sau")?.gmSnapshot === undefined, 3000, "ghi khôi phục");
    expect(await wardrobe()).toEqual(before);
  });
});
