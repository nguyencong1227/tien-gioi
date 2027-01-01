// HỢP ĐỒNG bảng nút GM (client, #3717) với MÁY CHỦ GM THẬT (K, #3721 / #3723): dùng đúng bộ dựng lệnh `gmCmd` và bộ làm sạch `parseGmState` / `parseGmResult` của client trên tin máy chủ thật.
// Dựng máy chủ + tài khoản thật như `WorldRoom.gm.test.ts` của K (nhánh k/141-gm-*).
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { Server, matchMaker } from "colyseus";
import { WebSocketTransport } from "@colyseus/ws-transport";
import { Client, type Room } from "colyseus.js";
import {
  DEFAULT_MAP_ID,
  GM_MSG,
  roomNameOf,
  type GmResultMsg,
  type GmStateMsg,
} from "@tien-gioi/shared";
import { ITEMS, COSMETICS, NPCS, getMap } from "@tien-gioi/shared";
import {
  GmConfirm,
  gmChipText,
  gmCmd,
  gmDungeonOptions,
  gmKyNgoOptions,
  gmMapOptions,
  gmMonsterOptions,
  gmQuestOptions,
  gmTowerOptions,
  parseGmResult,
  parseGmState,
} from "../../../client/src/gm-model";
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
describe("bảng nút GM (client) với máy chủ GM thật", () => {
  it("vào phòng: gmState thật qua được parseGmState; lệnh dựng bằng gmCmd được máy chủ chấp nhận và gmResult thật qua được parseGmResult", async () => {
    const gm = await account("Gm Bang Mot");
    WorldRoomClass.gmAccounts = new Set([gm.id]);
    const u = await joinWith(gm.token);
    await waitFor(() => u.got.states.length > 0, 3000, "gmState lúc vào phòng");
    const first = parseGmState(u.got.states[0]);
    expect(first).toEqual({ god: false, snapshot: false });
    expect(gmChipText(first!)).toBe("GM · Bất tử TẮT");

    const world = worldOf(u.room);
    const c = world.ctrl.get(u.room.sessionId)!;
    const p = world.state.players.get(u.room.sessionId)!;
    const send = (cmd: ReturnType<typeof gmCmd.coin>) => {
      expect(cmd).not.toBeNull();
      u.room.send(GM_MSG.cmd, cmd);
    };
    const nextResult = async (n: number) => {
      await waitFor(() => u.got.results.length >= n, 3000, `gmResult thứ ${n}`);
      const r = parseGmResult(u.got.results[n - 1]);
      expect(r, `gmResult ${n} phải qua parseGmResult`).not.toBeNull();
      return r!;
    };

    // Hồi đầy
    send(gmCmd.simple("heal"));
    expect((await nextResult(1)).ok).toBe(true);

    // Bất tử: kết quả + gmState mới (god thật)
    const statesBefore = u.got.states.length;
    send(gmCmd.god(true));
    expect((await nextResult(2)).ok).toBe(true);
    await waitFor(() => u.got.states.length > statesBefore, 3000, "gmState sau bất tử");
    expect(parseGmState(u.got.states.at(-1))).toEqual({ god: true, snapshot: true }); // lệnh đầu đã tự chụp
    expect(c.gmGod).toBe(true);
    send(gmCmd.god(false));
    expect((await nextResult(3)).ok).toBe(true);
    await waitFor(
      () => parseGmState(u.got.states.at(-1))?.god === false,
      3000,
      "gmState tắt bất tử",
    );

    // Linh thạch, cảnh giới, vật phẩm (mã về chữ thường), chiêu, ngoại trang
    const coin0 = c.coin;
    send(gmCmd.coin("1000"));
    expect((await nextResult(4)).ok).toBe(true);
    expect(c.coin).toBe(coin0 + 1000);

    send(gmCmd.realm("3", "1", "50"));
    expect((await nextResult(5)).ok).toBe(true);
    expect([p.realm, p.tier]).toEqual([3, 1]);

    const item = ITEMS[0]!;
    send(gmCmd.give(item.id.toUpperCase(), "2"));
    const give = await nextResult(6);
    expect(give.ok).toBe(true);

    send(gmCmd.simple("skills"));
    expect((await nextResult(7)).ok).toBe(true);

    send(gmCmd.cosmetic(COSMETICS[0]!.id.toUpperCase()));
    const cos = await nextResult(8);
    expect(typeof cos.text).toBe("string"); // đã nhận hoặc đã có: cả hai đều là kết quả hợp lệ

    // Chụp rồi trả về đòi bản chụp: chụp lần hai bị từ chối nhưng vẫn là gmResult hợp lệ
    send(gmCmd.simple("snapshot"));
    const snap = await nextResult(9);
    expect(snap.ok).toBe(false);
    expect(snap.text.length).toBeGreaterThan(0);
  });

  it("lệnh máy chủ CHƯA làm hoặc sai đầu vào vẫn trả gmResult hợp lệ (client hiện chữ đỏ, không vỡ)", async () => {
    const gm = await account("Gm Bang Hai");
    WorldRoomClass.gmAccounts = new Set([gm.id]);
    const u = await joinWith(gm.token);
    await waitFor(() => u.got.states.length > 0, 3000, "gmState");
    const bad = [
      gmCmd.give("khong_co_vat_pham_nay", "1"),
      gmCmd.tower("vo_nhai", "3"),
      gmCmd.kyngo(""),
    ];
    bad.forEach((c) => {
      expect(c).not.toBeNull();
      u.room.send(GM_MSG.cmd, c);
    });
    await waitFor(() => u.got.results.length >= bad.length, 3000, "đủ gmResult");
    for (const raw of u.got.results) {
      const r = parseGmResult(raw);
      expect(r).not.toBeNull();
      expect(r!.text.length).toBeGreaterThan(0);
    }
  });

  it("khoá xác nhận hai lần bấm là việc của client: máy chủ KHÔNG đòi, nhưng lệnh restore thật đúng dạng", async () => {
    const gm = await account("Gm Bang Ba");
    WorldRoomClass.gmAccounts = new Set([gm.id]);
    const u = await joinWith(gm.token);
    await waitFor(() => u.got.states.length > 0, 3000, "gmState");
    const confirm = new GmConfirm();
    const cmd = gmCmd.simple("restore");
    expect(cmd).toEqual({ op: "restore" });
    expect(confirm.press("restore", 0)).toBe(false);
    expect(confirm.press("restore", 100)).toBe(true);
    u.room.send(GM_MSG.cmd, cmd);
    await waitFor(() => u.got.results.length > 0 || u.got.travel > 0, 3000, "phản hồi restore");
    if (u.got.results.length > 0) expect(parseGmResult(u.got.results[0])).not.toBeNull(); // chưa có bản chụp: từ chối hợp lệ
  });

  it("mọi loại lệnh còn lại của bảng (dựng từ danh sách lựa chọn THẬT của bảng) đều được máy chủ hiểu; chuyển chỗ cùng bản đồ đổi vị trí thật", async () => {
    const gm = await account("Gm Bang Bon");
    WorldRoomClass.gmAccounts = new Set([gm.id]);
    const u = await joinWith(gm.token);
    await waitFor(() => u.got.states.length > 0, 3000, "gmState");
    const world = worldOf(u.room);
    const p = world.state.players.get(u.room.sessionId)!;
    /** Gửi MỘT lệnh rồi chờ gmResult của nó (máy chủ chỉ chạy một lệnh GM mỗi lúc: `gmBusy`). */
    const say = async (cmd: ReturnType<typeof gmCmd.coin>) => {
      expect(cmd, "bộ dựng lệnh của bảng không được trả null với lựa chọn hợp lệ").not.toBeNull();
      const n = u.got.results.length;
      u.room.send(GM_MSG.cmd, cmd);
      await waitFor(() => u.got.results.length > n, 5000, `gmResult của ${JSON.stringify(cmd)}`);
      const r = parseGmResult(u.got.results[n]);
      expect(r, `gmResult của ${JSON.stringify(cmd)} phải qua parseGmResult`).not.toBeNull();
      // máy chủ hiểu lệnh: KHÔNG được là "Sai cú pháp" (tức lệnh của bảng bị `parseGmCommand` phía máy chủ loại)
      expect(r!.text.startsWith("Sai cú pháp"), `${JSON.stringify(cmd)} -> ${r!.text}`).toBe(false);
      return r!;
    };

    // Chuyển chỗ TRONG CÙNG bản đồ (lạc hà): trấn, NPC, cổng: có kết quả ok và vị trí đổi thật
    const here = DEFAULT_MAP_ID;
    const npc = NPCS.find((n) => (n.mapId ?? DEFAULT_MAP_ID) === here)!;
    const dist = (x: number, y: number) => Math.hypot(p.x - x, p.y - y);
    const d0 = dist(npc.x, npc.y); // lúc mới vào phòng: đứng ở chỗ vào mặc định, không ở cạnh NPC
    expect((await say(gmCmd.goto(here, "npc", npc.id, ""))).ok).toBe(true);
    expect(dist(npc.x, npc.y)).toBeLessThan(64); // tới sát NPC (chỗ đứng an toàn có thể lệch vài px)
    expect(dist(npc.x, npc.y)).toBeLessThan(d0);
    const portal = getMap(here)!.portals[0];
    if (portal) {
      expect((await say(gmCmd.goto(here, "portal", portal.id, ""))).ok).toBe(true);
      expect(dist(portal.spawn.x, portal.spawn.y)).toBeLessThan(64);
    }
    expect((await say(gmCmd.goto(here, "point", "900", "900"))).ok).toBe(true);
    expect(dist(900, 900)).toBeLessThan(128); // điểm giữa đất: chỗ đứng an toàn gần nhất có thể lệch
    expect((await say(gmCmd.goto(here, "town", "", ""))).ok).toBe(true);
    const town = getMap(here)!.townPx;
    expect(dist(town.x, town.y)).toBeLessThan(64);
    // Trùm chưa xuất hiện: từ chối hợp lệ, không vỡ
    await say(gmCmd.goto(here, "boss", "khong_co_trum", ""));

    // Mọi bản đồ của danh sách chọn đều là id máy chủ nhận (kiểm bằng dữ liệu, không đi thật: đi là bị ngắt kết nối)
    for (const o of gmMapOptions()) expect(getMap(o.value), `bản đồ ${o.value}`).toBeDefined();

    // Nhiệm vụ: nhảy tới nhiệm vụ đầu danh sách rồi xong bước
    const quest = gmQuestOptions()[0]!;
    expect((await say(gmCmd.questJump(quest.value))).ok).toBe(true);
    expect((await say(gmCmd.simple("questStep"))).ok).toBe(true);

    // Kỳ ngộ / phục kích / bí cảnh / tháp: máy chủ hiểu lệnh (kết quả có thể ok hoặc từ chối vì điều kiện, đều hợp lệ)
    await say(gmCmd.kyngo(gmKyNgoOptions()[0]!.value));
    await say(gmCmd.kyngo(""));
    await say(gmCmd.simple("ambush"));
    await say(gmCmd.dungeon(gmDungeonOptions()[0]!.value));
    await say(gmCmd.tower(gmTowerOptions()[0]!.value, "1"));
    // Lệnh `spawn`: ca riêng ngay dưới (quỹ tin của một loại là 16, ca này đã dùng gần hết)
  });

  it("gọi quái (spawn): mã quái từ danh sách THẬT của bảng; khu an toàn và mã lạ bị từ chối, ngoài đất trống sinh đúng số con của riêng mình, có trần số con sống", async () => {
    const gm = await account("Gm Bang Nam");
    WorldRoomClass.gmAccounts = new Set([gm.id]);
    const u = await joinWith(gm.token);
    await waitFor(() => u.got.states.length > 0, 3000, "gmState");
    const world = worldOf(u.room);
    const sid = u.room.sessionId;
    const p = world.state.players.get(sid)!;
    const say = async (cmd: ReturnType<typeof gmCmd.coin>) => {
      expect(cmd, "bộ dựng lệnh của bảng không được trả null với lựa chọn hợp lệ").not.toBeNull();
      const n = u.got.results.length;
      u.room.send(GM_MSG.cmd, cmd);
      await waitFor(() => u.got.results.length > n, 5000, `gmResult của ${JSON.stringify(cmd)}`);
      const r = parseGmResult(u.got.results[n]);
      expect(r, `gmResult của ${JSON.stringify(cmd)} phải qua parseGmResult`).not.toBeNull();
      expect(r!.text.startsWith("Sai cú pháp"), `${JSON.stringify(cmd)} -> ${r!.text}`).toBe(false);
      return r!;
    };
    /** Số quái do chính GM này gọi (đánh dấu `gmUntil` + `only` = phiên của mình), đếm từ sổ máy chủ chứ không tin chữ trả lời. */
    const mine = () => {
      let n = 0;
      for (const m of world.mctrl.values()) if (m.gmUntil !== undefined && m.only === sid) n++;
      return n;
    };
    const monsterId = gmMonsterOptions()[0]!.value;

    // Mã lạ: từ chối hợp lệ, không sinh gì
    expect((await say(gmCmd.spawn("khong_co_quai_nay", "1"))).ok).toBe(false);
    expect(mine()).toBe(0);
    // Mới vào phòng đứng ở trấn (khu an toàn): từ chối, không sinh con nào
    expect(world.map.inSafe(p.x, p.y, 20)).toBe(true);
    const inTown = await say(gmCmd.spawn(monsterId, "2"));
    expect(inTown.ok, inTown.text).toBe(false);
    expect(inTown.text, "phải từ chối vì KHU AN TOÀN (không phải vì hết chỗ đặt quái)").toContain(
      "an toàn",
    );
    expect(mine()).toBe(0);

    // Ra chỗ đất trống ngoài khu an toàn (tìm trong dữ liệu bản đồ thật) rồi gọi 2 con
    const m = getMap(DEFAULT_MAP_ID)!;
    let out: { x: number; y: number } | undefined;
    for (let y = 400; y < m.worldH - 400 && !out; y += 160)
      for (let x = 400; x < m.worldW - 400 && !out; x += 160)
        if (
          !m.inSafe(x, y, 96) &&
          !m.isBlockedPx(x, y) &&
          Math.hypot(x - m.townPx.x, y - m.townPx.y) > 600
        )
          out = { x, y };
    expect(out, "bản đồ phải có chỗ đất trống ngoài khu an toàn").toBeDefined();
    const go = await say(gmCmd.goto(DEFAULT_MAP_ID, "point", String(out!.x), String(out!.y)));
    expect(go.ok, go.text).toBe(true);
    await waitFor(() => !world.map.inSafe(p.x, p.y, 20), 3000, "đứng ngoài khu an toàn");
    const spawned = await say(gmCmd.spawn(monsterId, "2"));
    expect(spawned.ok, spawned.text).toBe(true);
    expect(mine()).toBe(2);

    // Trần số con sống (15): 2 + 5 + 5 = 12 được, thêm 5 nữa (17) bị từ chối và số con giữ nguyên
    expect((await say(gmCmd.spawn(monsterId, "5"))).ok).toBe(true);
    expect((await say(gmCmd.spawn(monsterId, "5"))).ok).toBe(true);
    expect(mine()).toBe(12);
    const over = await say(gmCmd.spawn(monsterId, "5"));
    expect(over.ok, over.text).toBe(false);
    expect(mine()).toBe(12);
  });
});
