// An toàn GM trên máy chủ Colyseus thật (QUYET_DINH_M3 mục 141, 145; issue #3708): MỌI lệnh GM từ người thường không đổi gì và không ra chat,
// dấu GM còn sau khi gỡ `GM_ACCOUNTS`, trả bản chụp đúng như trước. Bổ sung `WorldRoom.gm.test.ts` (một vài lệnh, từng trường).
// ID tài khoản do test tự sinh, không có ID thật nào.
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { Server, matchMaker } from "colyseus";
import { WebSocketTransport } from "@colyseus/ws-transport";
import { Client, type Room } from "colyseus.js";
import {
  DEFAULT_MAP_ID,
  DUEL_MSG,
  DUNGEONS,
  GM_MSG,
  KY_NGO_EVENTS,
  LEARNABLE_SKILLS,
  QUESTS,
  TOWER_NPCS,
  getMap,
  type GameMap,
  parseGmChat,
  parseGmCommand,
  roomNameOf,
  type GmOp,
  type GmResultMsg,
  type Soul,
  type ToastMsg,
} from "@tien-gioi/shared";
import type { WorldRoom } from "./WorldRoom";
import type { AuthService } from "../auth-service";
import type { CharacterService } from "../character-service";
import type { World } from "../world";
import { profileRowOf, type SavedPlayer } from "../store";
import { gmAccountsOf } from "../gm-accounts";
import { MESSAGE_LIMITS } from "../rate-limit";
import { equipmentOf } from "../systems/equipment";
import { supported } from "../systems/ky-ngo";
import { listenWithRetry } from "../test-port";

const dataDir = mkdtempSync(path.join(tmpdir(), "tien-gioi-gm-an-toan-"));

let PORT = 0;
let server: Server;
let WorldRoomClass: typeof WorldRoom;
let auth: AuthService;
let characters: CharacterService;
let souls: ReturnType<typeof import("../soul").defaultSoulStore>;
let accountStore: import("../account-store").AccountStore;
const rooms: Room[] = [];
const LIMITED = ["chat", "ping", GM_MSG.cmd];
const limits = LIMITED.map((k) => [k, MESSAGE_LIMITS[k]] as const);

beforeAll(async () => {
  process.env.DATA_DIR = dataDir; // store.ts đọc biến này lúc dùng kho
  // Gửi hết lệnh qua chat trong một lượt: nới hạn mức, nếu không tin bị bộ giới hạn bỏ trước khi tới cổng GM và ca kiểm xanh rỗng
  for (const k of LIMITED) MESSAGE_LIMITS[k] = { perSec: 1000, burst: 1000 };
  const { WorldRoom, defineRooms } = await import("./WorldRoom");
  const { AuthService } = await import("../auth-service");
  const { CharacterService } = await import("../character-service");
  const { FileAccountStore, FileSessionStore } = await import("../account-store");
  const { hashSecretScrypt, verifyScrypt, needsRehash } = await import("../auth");
  const { defaultSoulStore } = await import("../soul");
  const { defaultPlayerStore } = await import("../player-store");
  souls = defaultSoulStore();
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
  Object.assign(field, findField(getMap(MAP)!));
});

afterEach(async () => {
  const names = rooms.map((r) => r.sessionId);
  const open = rooms.splice(0).filter((r) => r.connection.isOpen);
  await Promise.all(open.map((r) => r.leave(true)));
  // Chờ máy chủ dọn xong phiên cũ (đã lưu): ca sau không lẫn người của ca trước
  for (const r of open) {
    const room = serverRoom(r);
    if (room) await waitFor(() => !names.some((n) => worldIn(room).ctrl.has(n)), 5000, "rời phòng");
  }
  WorldRoomClass.auth = auth;
  WorldRoomClass.gmAccounts = new Set();
});

afterAll(async () => {
  for (const [k, v] of limits) {
    if (v) MESSAGE_LIMITS[k] = v;
    else delete MESSAGE_LIMITS[k];
  }
  WorldRoomClass.auth = null;
  WorldRoomClass.gmAccounts = new Set();
  await server.gracefullyShutdown(false);
  rmSync(dataDir, { recursive: true, force: true });
});

async function waitFor<T>(
  fn: () => T | Promise<T | undefined | false> | undefined | false,
  ms = 5000,
  what = "điều kiện",
): Promise<T> {
  const end = Date.now() + ms;
  for (;;) {
    const v = await fn();
    if (v) return v;
    if (Date.now() > end) throw new Error(`Hết thời gian chờ: ${what}`);
    await new Promise((r) => setTimeout(r, 20));
  }
}

let seq = 0;
/** Đăng ký một tài khoản thật rồi chọn đạo hiệu. */
async function account(name: string) {
  const username = `thu_${++seq}_${Date.now() % 100000}`;
  const r = await auth.register(`10.1.0.${seq}`, { username, password: "mat-khau-dai-du" });
  if (!r.ok) throw new Error(`đăng ký lỗi ${r.error}`);
  const c = await characters.create(r.value.token, { name });
  if (!c.ok) throw new Error(`chọn đạo hiệu lỗi ${c.error}`);
  return { token: r.value.token, id: (await accountStore.byUsername(username))!.id, name };
}

const serverRoom = (room: Room) => matchMaker.getLocalRoomById(room.roomId) as WorldRoom;
const worldIn = (room: WorldRoom) => (room as unknown as { world: World }).world;

async function join(options: object) {
  const client = new Client(`ws://localhost:${PORT}`);
  const room = await client.joinOrCreate(roomNameOf(DEFAULT_MAP_ID), options);
  const got = { results: [] as GmResultMsg[], gmState: 0, chats: [] as string[], travel: 0 };
  room.onMessage("*", () => {});
  room.onMessage(GM_MSG.result, (m: GmResultMsg) => got.results.push(m));
  room.onMessage(GM_MSG.state, () => got.gmState++);
  // Chỉ bỏ tin hệ thống nhập thế / rời đi; mọi tin khác đều tính
  room.onMessage("chat", (m: { text: string }) => {
    if (!/đã nhập thế|đã rời đi/.test(m.text)) got.chats.push(m.text);
  });
  room.onMessage("travelTo", () => got.travel++);
  rooms.push(room);
  const sid = room.sessionId;
  const w = worldIn(serverRoom(room));
  await waitFor(() => w.ctrl.get(sid) && (room.state as any)?.players?.get(sid), 5000, "vào phòng");
  return { room, got, sid, w, p: w.state.players.get(sid)!, c: w.ctrl.get(sid)! };
}
type Joined = Awaited<ReturnType<typeof join>>;

const onDisk = (name: string): SavedPlayer | undefined =>
  readdirSync(dataDir)
    .filter((f) => f.endsWith(".json"))
    .map((f) => JSON.parse(readFileSync(path.join(dataDir, f), "utf8")) as SavedPlayer)
    .find((p) => p.name === name);

const MAP = DEFAULT_MAP_ID;
/** Một chỗ thoáng NGOÀI khu an toàn của bản đồ thật: trong trấn thì gọi quái, kỳ ngộ, thách đấu bị từ chối vì lý do khác. Điền ở `beforeAll`. */
const field = { x: 0, y: 0 };
function findField(map: GameMap) {
  for (let y = 200; y < map.worldH - 200; y += 32)
    for (let x = 200; x < map.worldW - 200; x += 32)
      if (!map.inSafe(x, y, 260) && !map.circleBlocked(x, y, 120)) return { x, y };
  throw new Error("không có chỗ thoáng ngoài khu an toàn");
}
/** Mỗi lệnh GM một dòng chat hợp lệ. `Record<GmOp, ...>`: thêm lệnh mới mà quên ở đây thì typecheck đỏ. `restore` để cuối (đưa người ra khỏi phòng). */
const COMMANDS: Record<GmOp, string> = {
  snapshot: "/gm snapshot",
  realm: "/gm realm 4 1 5",
  coin: "/gm coin 777",
  give: "/gm give hoi_huyet_dan 5",
  cosmetic: "/gm cosmetic boots_xich_mang",
  skills: "/gm skills",
  goto: `/gm goto ${MAP} 400 400`,
  god: "/gm god on",
  heal: "/gm heal",
  kyngo: "/gm kyngo", // trước `spawn`: đang bị quái đánh thì kỳ ngộ không mở
  spawn: "/gm spawn lang 2",
  questJump: `/gm quest jump ${QUESTS[0]!.id}`,
  questStep: "/gm quest done",
  ambush: "/gm ambush",
  dungeon: `/gm dungeon ${DUNGEONS[0]!.id}`,
  tower: `/gm tower ${TOWER_NPCS[0]!} 3`,
  restore: "/gm restore",
};
const LINES = Object.values(COMMANDS);
/** Dọn quái hoang và vết giao chiến: đang bị quái nhắm thì kỳ ngộ không mở, kết quả sẽ tuỳ quái có kịp chạy tới không. */
const calm = ({ w, c }: Joined) => {
  for (const id of [...w.mctrl.keys()]) {
    w.state.monsters.delete(id);
    w.mctrl.delete(id);
  }
  c.lastHitAt = 0;
  c.lastDealtAt = undefined;
};
/** Đưa người ra chỗ thoáng, máu dày để quái quanh đó không làm gục giữa ca. */
const toField = (u: Joined) => {
  Object.assign(u.p, field);
  u.p.maxHp = u.p.hp = 1_000_000;
};

/** Bỏ những thứ tự trôi theo thời gian chơi, không do lệnh nào đổi. */
const still = (s: SavedPlayer) => {
  const { updatedAt: _u, life, ...rest } = structuredClone(s);
  const { playMs: _p, ageMy: _a, ...counters } = life ?? {};
  return JSON.parse(JSON.stringify({ ...rest, life: counters }));
};
const stillSoul = (s: Soul | null | undefined) => {
  const { updatedAt: _u, ...rest } = structuredClone(s ?? {}) as Soul & { updatedAt?: string };
  return JSON.parse(JSON.stringify(rest));
};

/** Mọi thứ một lệnh GM có thể đụng tới ở người `u`, đọc thẳng từ máy chủ. */
async function everything(u: Joined) {
  const { w, p, c, sid } = u;
  return JSON.parse(
    JSON.stringify({
      state: [p.realm, p.tier, p.exp, p.hp, p.maxHp, p.mp, p.maxMp, p.x, p.y, p.look, p.dead],
      equipment: equipmentOf(p),
      save: still(c.save),
      bag: [c.coin, c.inv, c.quests, c.skills, c.skillCd, [...c.itemCd], c.gmGod ?? null],
      offer: [c.kyNgo?.offer ?? null, c.travelling ?? null],
      soul: stillSoul(await souls.get(c.identity.soulKey)),
      runs: w.hub.runs.size,
      summoned: [...w.mctrl.values()].filter((m) => m.gmUntil !== undefined && m.only === sid)
        .length,
    }),
  );
}

describe("người thường gửi lệnh GM", () => {
  it("bảng lệnh của test là lệnh thật và đủ mọi loại", () => {
    for (const [op, line] of Object.entries(COMMANDS)) {
      const cmd = parseGmChat(line);
      expect(cmd?.op, line).toBe(op);
      expect(parseGmCommand(cmd), line).toEqual(cmd);
    }
  });

  it("đủ mọi lệnh, qua tin `gm` và qua chat: không đổi gì, không trả lời, không ai thấy trong chat", async () => {
    const [gm, a, b] = [
      await account("Gm Mot"),
      await account("Thuong Mot"),
      await account("Nguoi Xem"),
    ];
    WorldRoomClass.gmAccounts = new Set([gm.id]);
    const u = await join({
      token: a.token,
      gm: true,
      gmListed: true,
      gmUsed: true,
      accountId: gm.id,
    });
    const seen = await join({ token: b.token });
    const boss = await join({ token: gm.token });
    // Bật kỳ ngộ của phòng để lệnh `kyngo` có thứ để mở (nếu cổng quyền hở thì thấy ngay)
    const event = KY_NGO_EVENTS.find((e) => e.noi === "duong" && supported(e))!;
    u.w.kyNgo = { events: [event], random: () => 0 };
    try {
      u.c.gmGod = undefined;
      toField(u);
      const freeze = () => {
        [u.p.hp, u.p.mp, u.p.exp, u.p.x, u.p.y] = [500_000, 1, 3, field.x, field.y];
        u.c.skillCd.fill(9e15); // `heal` sẽ xoá
        return everything(u);
      };
      await waitFor(() => u.c.save.kyNgo, 5000, "sổ kỳ ngộ mở ở nhịp đầu"); // nhịp thường tự mở sổ: để nó xong rồi mới chụp mốc
      const before = await freeze();
      let pongs = 0;
      u.room.onMessage("pong", () => pongs++);
      for (const line of LINES) {
        for (const [type, msg] of [
          [GM_MSG.cmd, { ...parseGmChat(line)!, gm: true, as: gm.id }],
          ["chat", { text: line }],
          ["chat", { text: `  ${line.replace("/gm", "/GM")} ` }],
        ] as const) {
          u.room.send(type, msg);
          // Tin sau cùng của chính người đó tới nơi nghĩa là máy chủ đã xử lý xong lệnh trước (một kết nối, giữ thứ tự)
          const n = pongs;
          u.room.send("ping", { t: 1 });
          await waitFor(() => pongs > n, 5000, "pong");
          const after = await everything(u);
          after.state[3] = before.state[3]; // máu, linh lực hồi chậm mỗi tick
          after.state[5] = before.state[5];
          expect(after, `${type}: ${line}`).toEqual(before);
          await freeze();
        }
      }
      // Chat thường của cả hai tới nơi: kênh vẫn thông, và là những dòng DUY NHẤT ai cũng thấy
      u.c.nextChat = 0;
      u.room.send("chat", { text: "xong roi" });
      for (const x of [u, seen, boss])
        await waitFor(() => x.got.chats.includes("xong roi"), 5000, "chat thường");
      for (const x of [u, seen, boss]) expect(x.got.chats).toEqual(["xong roi"]);
      expect([u.got.results, u.got.gmState, u.got.travel]).toEqual([[], 0, 0]);

      // Đối chứng: đúng những dòng đó, GM gõ thì lệnh nào cũng được trả lời (cú pháp, hạn mức tin không phải lý do im lặng ở trên)
      toField(boss);
      for (const line of LINES.filter((l) => l !== COMMANDS.restore)) {
        calm(boss);
        const n = boss.got.results.length;
        boss.room.send("chat", { text: line });
        await waitFor(() => boss.got.results.length > n, 5000, `GM: ${line}`);
        // `ambush` cần cờ riêng, bí cảnh đang mở thì tháp không mở chồng: còn lại phải chạy được thật
        if (!["ambush", "tower"].includes(parseGmChat(line)!.op))
          expect(boss.got.results.at(-1), line).toMatchObject({ ok: true });
        toField(boss);
      }
      boss.room.send("chat", { text: COMMANDS.restore });
      await waitFor(() => boss.got.travel > 0, 5000, "GM: restore");
      expect(seen.got.chats).toEqual(["xong roi"]);
    } finally {
      u.w.kyNgo = null;
    }
  }, 30_000);

  it("GM_ACCOUNTS rỗng, hoặc AUTH_MODE=legacy với đạo hiệu nằm trong danh sách: không ai là GM", async () => {
    const a = await account("Khong Ai");
    WorldRoomClass.gmAccounts = gmAccountsOf({ GM_ACCOUNTS: "", AUTH_MODE: "account" }).ids;
    const u = await join({ token: a.token });
    WorldRoomClass.auth = null; // chế độ cũ: vào bằng đạo hiệu + mã, không có ID tài khoản
    const legacy = { name: "Cu Ky", secret: "ma-bi-mat-gia-dai-du-16" };
    const v = await join(legacy);
    WorldRoomClass.gmAccounts = new Set(["Cu Ky", "cu ky", v.c.identity.soulKey]);
    for (const x of [u, v]) {
      x.room.send(GM_MSG.cmd, { op: "coin", amount: 5 });
      x.room.send("chat", { text: "/gm coin 5" });
      x.room.send("chat", { text: `het ${x.sid}` });
      await waitFor(() => x.got.chats.includes(`het ${x.sid}`), 5000, "chat thường");
      expect(x.got.results).toEqual([]);
      expect([x.c.coin, x.c.save.gmUsed]).toEqual([0, undefined]);
    }
  });
});

describe("dấu GM và bản chụp", () => {
  it("gỡ GM_ACCOUNTS rồi vào phòng mới: đồ GM vẫn không ra ngoài, không vào đội, không PK, không lên bảng", async () => {
    const [gm, b] = [await account("Gm Hai"), await account("Thuong Hai")];
    WorldRoomClass.gmAccounts = new Set([gm.id]);
    const first = await join({ token: gm.token });
    first.room.send(GM_MSG.cmd, { op: "give", itemId: "hoi_huyet_dan", qty: 5 });
    await waitFor(() => first.got.results.length > 0, 5000, "give");
    // Khởi động lại: đóng phòng (lưu hết) rồi mở phòng mới, cấu hình không còn GM nào
    const oldRoom = first.room.roomId;
    await serverRoom(first.room).disconnect();
    await waitFor(() => !matchMaker.getLocalRoomById(oldRoom), 5000, "đóng phòng");
    WorldRoomClass.gmAccounts = gmAccountsOf({}).ids;

    const u = await join({ token: gm.token });
    const n = await join({ token: b.token });
    expect(u.room.roomId).not.toBe(oldRoom);
    expect([u.c.save.gmUsed, u.c.save.gmListed]).toEqual([true, undefined]);
    for (const x of [u, n]) toField(x);
    const slot = u.c.inv.findIndex((s) => s?.itemId === "hoi_huyet_dan");
    expect(slot).toBeGreaterThanOrEqual(0);
    const invites: string[] = [];
    for (const x of [u, n])
      for (const t of ["partyInvited", DUEL_MSG.invited])
        x.room.onMessage(t, () => invites.push(t));
    const toasts: string[] = [];
    for (const [who, x] of [
      ["gm", u],
      ["thuong", n],
    ] as const)
      x.room.onMessage("toast", (m: ToastMsg) => toasts.push(`${who}: ${m.text}`));
    u.room.send("dropItem", { slot });
    u.room.send("partyInvite", { name: "Thuong Hai" });
    u.room.send(DUEL_MSG.challenge, { name: "Thuong Hai" });
    n.room.send("partyInvite", { name: "Gm Hai" });
    n.room.send(DUEL_MSG.challenge, { name: "Gm Hai" });
    // Đúng CÂU từ chối vì là GM (không phải vì xa, đang trong trấn hay chưa sẵn sàng)
    await waitFor(() => toasts.length >= 5, 5000, "năm lời từ chối");
    expect(toasts.sort()).toEqual([
      "gm: Không thể thách đấu người này.",
      "gm: Nhân vật GM không dùng được việc này.",
      "gm: Nhân vật GM không dùng được việc này.",
      "thuong: Không thể thách đấu người này.",
      "thuong: Đạo hữu này không nhận lời mời.",
    ]);
    expect(invites).toEqual([]);
    expect(u.c.inv[slot]?.qty).toBe(5);
    expect([...u.w.state.loot.values()].filter((l) => l.itemId === "hoi_huyet_dan")).toEqual([]);

    await u.room.leave(true);
    await waitFor(() => onDisk("Gm Hai")?.gmListed === undefined, 5000, "lưu");
    expect(profileRowOf(onDisk("Gm Hai")!)?.gm).toBe(true);
  });

  it("dùng đủ lệnh rồi /gm restore: hồ sơ và chân linh đúng y như trước, vào lại chơi tiếp vẫn vậy", async () => {
    const gm = await account("Gm Ba");
    // Một nhân vật có đủ thứ, chơi lúc CHƯA là GM
    const old = await join({ token: gm.token });
    const q = QUESTS.find((x) => x.steps.length > 0)!;
    [old.p.realm, old.p.tier, old.p.exp] = [2, 1, 123];
    old.c.coin = 4321;
    old.c.inv[0] = { itemId: "hoi_huyet_dan", qty: 7 };
    old.c.inv[3] = { itemId: "tu_khi_dan", qty: 2 };
    old.c.quests.active = [{ id: q.id, step: 0, count: 0 }];
    old.c.skills = { ...old.c.skills, learned: { [LEARNABLE_SKILLS[0]!.id]: 2 } };
    toField(old);
    await old.room.leave(true);
    await waitFor(() => onDisk("Gm Ba")?.coin === 4321, 5000, "lưu lần đầu");
    const base = { save: still(onDisk("Gm Ba")!), soul: stillSoul(await souls.get(gm.id)) };
    expect([base.save.realm, base.save.x]).toEqual([2, field.x]);

    WorldRoomClass.gmAccounts = new Set([gm.id]);
    const u = await join({ token: gm.token });
    toField(u);
    for (const line of LINES.filter((l) => l !== COMMANDS.restore)) {
      const n = u.got.results.length;
      u.room.send("chat", { text: line });
      await waitFor(() => u.got.results.length > n, 5000, line);
    }
    // Đối chứng: các lệnh đã đổi nhân vật và chân linh thật
    expect(u.c.coin).toBeGreaterThan(4321);
    expect([u.p.realm, u.c.gmGod, u.c.save.gmUsed]).toEqual([4, true, true]);
    expect(stillSoul(await souls.get(gm.id))).not.toEqual(base.soul);

    u.room.send("chat", { text: COMMANDS.restore });
    await waitFor(() => u.got.travel > 0, 5000, "travelTo");
    await waitFor(() => !u.w.ctrl.has(u.sid), 5000, "rời phòng");
    const { gmListed: listed, ...restored } = still(onDisk("Gm Ba")!);
    expect(listed).toBe(true); // tài khoản vẫn là GM: chỉ khác đúng dấu này
    expect(restored).toEqual(base.save);
    expect(stillSoul(await souls.get(gm.id))).toEqual(base.soul);

    WorldRoomClass.gmAccounts = new Set();
    const again = await join({ token: gm.token });
    expect([again.c.coin, again.p.realm, again.c.gmGod]).toEqual([4321, 2, undefined]);
    await again.room.leave(true);
    await waitFor(() => onDisk("Gm Ba")?.gmListed === undefined, 5000, "lưu lại");
    expect(still(onDisk("Gm Ba")!)).toEqual(base.save);
  }, 30_000);
});
