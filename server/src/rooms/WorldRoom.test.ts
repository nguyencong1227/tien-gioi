// Test tích hợp: chạy server Colyseus thật trong tiến trình, kết nối bằng colyseus.js như client thật.
// Dùng để đảm bảo hành vi không đổi khi tách / sửa logic server.
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";
import { Server, matchMaker } from "colyseus";
import { WebSocketTransport } from "@colyseus/ws-transport";
import { Client, getStateCallbacks, type Room } from "colyseus.js";
import {
  ROOM_NAME,
  NET_BEAT_MS,
  NET_RECONNECT_GRACE_S,
  NET_SHIELD_MS,
  NET_SPARE_HP_PCT,
  COIN_CAP,
  COIN_DROPS,
  MONSTER_CAP,
  TOWN_PX,
  PLAYER_RADIUS,
  T,
  TILE,
  SKILLS,
  expToNext,
  statsFor,
  ITEM_BY_ID,
  type ItemDef,
  type ChatOut,
  type ToastMsg,
  type InvMsg,
  type WalletMsg,
  type QuestsMsg,
  type DialogMsg,
  type PartyMsg,
  type PartyInvitedMsg,
  type LimboMsg,
  type SoulMsg,
  type RebornMsg,
  type LifeInfo,
  type SkillsMsg,
  type StatusMsg,
  moveSpeedMul,
  sanitizeStatusList,
  PARTY_INVITE_TTL_MS,
  PARTY_SNAPSHOT_MS,
  NPC_BY_ID,
  QUEST_BY_ID,
  buyPrice,
  sellPrice,
  DEFAULT_MAP_ID,
  REALMS,
  arenaMapIdOf,
  HAC_PHONG_ID,
  AM_SUONG_ID,
  HAN_VAN_ID,
  HO_LAM_HAI_ID,
  MA_XA_HOANG_ID,
  U_HUNG_LINH_ID,
  LIET_HO_HOANG_ID,
  LINH_VIEN_SON_ID,
  LANG_HOANG_ID,
  UY_VAN_ID,
  JOIN_WRONG_MAP,
  MAPS,
  getMap,
  keepSlotsOf,
  engraveSlotsOf,
  parseWrongMap,
  roomNameOf,
  TRAVEL_COOLDOWN_MS,
  THO_NO_MAX_REALM,
  type TravelToMsg,
} from "@tien-gioi/shared";
import { setAuditSink } from "../audit";
import { changeCoin } from "../systems/wallet";
import { applyPlayerStatus } from "../systems/status";
import { addMonster } from "../systems/test-helpers";
import type { WorldRoom } from "./WorldRoom";
import type { WorldState } from "../schema";

const dataDir = mkdtempSync(path.join(tmpdir(), "tien-gioi-test-"));
import { listenWithRetry } from "../test-port";
import { choHoang } from "../test-wild";

// cổng do hệ điều hành cấp ở beforeAll (`listenWithRetry`): tự động thử lại nếu gặp EADDRINUSE giữa các tệp chạy song song
let PORT = 0;
let server: Server;
let WorldRoomClass: typeof WorldRoom;
let defaultGraceS = 20;
const rooms: Room[] = [];

beforeAll(async () => {
  process.env.DATA_DIR = dataDir; // store.ts đọc biến này lúc nạp module
  const { WorldRoom, defineRooms } = await import("./WorldRoom");
  WorldRoomClass = WorldRoom;
  defaultGraceS = WorldRoom.reconnectGraceS;
  server = new Server({ transport: new WebSocketTransport(), gracefullyShutdown: false });
  defineRooms(server);
  PORT = await listenWithRetry(server);
});

afterEach(async () => {
  vi.restoreAllMocks();
  // cờ tĩnh của phòng KHÔNG được rò sang test kế: một lỗi giữa chừng ở test bật `achievements` từng kéo đỏ thêm 3 test luân hồi (CI main 47843009813, 07/12)
  WorldRoomClass.achievements = false;
  await Promise.all(rooms.splice(0).map((r) => r.connection.isOpen && r.leave(true)));
  await sleep(100);
});

afterAll(async () => {
  await server.gracefullyShutdown(false);
  rmSync(dataDir, { recursive: true, force: true });
});

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** Đủ lâu để thấy nhân vật KHÔNG hồi sinh theo đồng hồ (RESPAWN_MS cũ là 5 giây): kiểm ngắn, đồng hồ giả ở test đơn vị lo phần còn lại */
const RESPAWN_MS_TEST = 1200;

async function waitFor<T>(
  fn: () => T | undefined | false | Promise<T | undefined | false>,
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

let nameSeq = 0;
const secretOf = (name: string) => `secret-${name}-0123456789abcdef`;

async function join(
  name = `Thu ${++nameSeq}`,
  secret = secretOf(name),
  mapId = DEFAULT_MAP_ID,
  extra: Record<string, unknown> = {},
) {
  const client = new Client(`ws://localhost:${PORT}`);
  const room = await client.joinOrCreate(roomNameOf(mapId), { name, secret, ...extra });
  const chat: ChatOut[] = [];
  const toasts: ToastMsg[] = [];
  const invs: InvMsg[] = [];
  room.onMessage("inv", (m: InvMsg) => invs.push(m));
  const wallets: WalletMsg[] = [];
  room.onMessage("wallet", (m: WalletMsg) => wallets.push(m));
  const quests: QuestsMsg[] = [];
  const dialogs: DialogMsg[] = [];
  const limbos: LimboMsg[] = [];
  const souls: SoulMsg[] = [];
  const reborns: RebornMsg[] = [];
  room.onMessage("limbo", (m: LimboMsg) => limbos.push(m));
  room.onMessage("soul", (m: SoulMsg) => souls.push(m));
  room.onMessage("reborn", (m: RebornMsg) => reborns.push(m));
  const lifes: LifeInfo[] = [];
  room.onMessage("life", (m: LifeInfo) => lifes.push(m)); // thọ nguyên: tin riêng cho chủ (gửi mỗi lần vào phòng)
  room.onMessage("quests", (m: QuestsMsg) => quests.push(m));
  room.onMessage("dialog", (m: DialogMsg) => dialogs.push(m));
  room.onMessage("chat", (m: ChatOut) => chat.push(m));
  room.onMessage("toast", (m: ToastMsg) => toasts.push(m));
  room.onMessage("fx", () => {});
  room.onMessage("dmg", () => {});
  const shields: { ms: number; reason: string }[] = [];
  room.onMessage("netShield", (m: { ms: number; reason: string }) => shields.push(m));
  rooms.push(room);
  await waitFor(() => (room.state as any)?.players?.get(room.sessionId));
  return {
    room,
    shields,
    name,
    chat,
    toasts,
    invs,
    wallets,
    quests,
    dialogs,
    limbos,
    souls,
    reborns,
    lifes,
    me: () => (room.state as any).players.get(room.sessionId),
  };
}

/** Phòng thật phía server, để dựng tình huống (đặt quái cạnh người chơi…). */
function serverRoom(room: Room) {
  return matchMaker.getLocalRoomById(room.roomId) as WorldRoom;
}
function serverState(room: Room) {
  return serverRoom(room).state as WorldState;
}

/** Cho người chơi rời phòng chủ động và chờ người chơi dọn sạch khỏi phòng Colyseus thật. */
async function leaveRoom(a: { room: Room } | Room) {
  const room = "room" in a ? a.room : a;
  const rId = room.roomId;
  const sid = room.sessionId;
  await room.leave(true);
  const idx = rooms.indexOf(room);
  if (idx >= 0) rooms.splice(idx, 1);
  // Chờ dương / điều kiện tiên quyết: người chơi đã dọn sạch khỏi state của phòng
  await waitFor(
    () => !matchMaker.getLocalRoomById(rId)?.state.players.has(sid),
    3000,
    "người chơi đã dọn khỏi phòng",
  );
}

describe("vào game", () => {
  it("từ chối tên không hợp lệ", async () => {
    const client = new Client(`ws://localhost:${PORT}`);
    await expect(
      client.joinOrCreate(ROOM_NAME, { name: "a", secret: secretOf("a") }),
    ).rejects.toThrow(/2–16 ký tự/);
    await expect(
      client.joinOrCreate(ROOM_NAME, { name: "<script>", secret: secretOf("x") }),
    ).rejects.toThrow();
  });

  it("từ chối khi thiếu mã nhân vật", async () => {
    const client = new Client(`ws://localhost:${PORT}`);
    await expect(
      client.joinOrCreate(ROOM_NAME, { name: "Khong Ma", secret: "ngan" }),
    ).rejects.toThrow(/mã nhân vật/);
  });

  it("nhân vật mới bắt đầu ở Phàm Nhân, trong trấn, đủ quái trên bản đồ", async () => {
    const { room, me } = await join();
    const p = me();
    expect(p.realm).toBe(0);
    expect(p.tier).toBe(0);
    expect(p.hp).toBe(statsFor(0, 0).maxHp);
    expect(p.expMax).toBe(expToNext(0, 0));
    expect(Math.hypot(p.x - TOWN_PX.x, p.y - TOWN_PX.y)).toBeLessThan(TOWN_PX.r);
    // Quái trên bản đồ nằm ở server; client chỉ thấy phần ở gần (xem "vùng nhìn")
    const total = Object.values(MONSTER_CAP).reduce((a, b) => a + b, 0);
    const monsters = serverState(room).monsters.size;
    expect(monsters).toBeLessThanOrEqual(total);
    expect(monsters).toBeGreaterThan(total * 0.8);
    await waitFor(() => (room.state as any).monsters.size > 0);
    expect((room.state as any).monsters.size).toBeLessThanOrEqual(monsters);
  });

  it("không cho cùng một nhân vật vào hai lần cùng lúc", async () => {
    const a = await join("Song Sinh");
    const client = new Client(`ws://localhost:${PORT}`);
    await expect(
      client.joinOrCreate(ROOM_NAME, { name: "song sinh", secret: secretOf("Song Sinh") }),
    ).rejects.toThrow(/đang ở trong game/);
    expect(a.me()).toBeTruthy();
  });

  it("tên đã có chủ thì mã khác không vào được", async () => {
    const a = await join("Chu Nhan");
    await leaveRoom(a);
    const client = new Client(`ws://localhost:${PORT}`);
    await expect(
      client.joinOrCreate(ROOM_NAME, { name: "Chu Nhan", secret: secretOf("ke gian") }),
    ).rejects.toThrow(/đã có người dùng/);
  });
});

/** Món thử cho ô riêng (M7.4): chưa có món thật, chèn vào bảng chung rồi dọn (cùng tiến trình với máy chủ test). */
const OWNER_TEST_ITEMS: Record<
  string,
  { slot: "boots" | "jade" | "treasure"; hp: number; reqRealm: number }
> = {
  t_o_boots: { slot: "boots", hp: 37, reqRealm: 0 },
  t_o_treasure: { slot: "treasure", hp: 50, reqRealm: 0 },
};
function injectOwnerItems() {
  for (const [id, d] of Object.entries(OWNER_TEST_ITEMS))
    ITEM_BY_ID[id] = {
      id,
      name: id,
      type: "equip",
      stack: 1,
      rarity: 2,
      desc: "thử",
      equip: { slot: d.slot, stats: { hp: d.hp }, reqRealm: d.reqRealm, reqTier: 0 },
      color: 0,
    } as unknown as ItemDef;
}
function removeOwnerItems() {
  for (const id of Object.keys(OWNER_TEST_ITEMS)) delete ITEM_BY_ID[id];
}

describe("rớt mạng và nối lại (#116)", () => {
  /** Rớt mạng: đóng WebSocket mà không "thoát chủ động" (server thấy mã khác 4000). */
  const dropConnection = (room: Room) => (room.connection.transport as any).ws.close();

  /** Nối lại bằng token của phòng cũ, như client thật; trả về Room mới cùng các hộp thư. */
  async function reconnectTo(old: Room) {
    const client = new Client(`ws://localhost:${PORT}`);
    const room = await client.reconnect(old.reconnectionToken);
    const invs: InvMsg[] = [];
    const wallets: WalletMsg[] = [];
    const quests: QuestsMsg[] = [];
    const skills: SkillsMsg[] = [];
    const statuses: StatusMsg[] = [];
    const lifes: LifeInfo[] = [];
    room.onMessage("inv", (m: InvMsg) => invs.push(m));
    room.onMessage("wallet", (m: WalletMsg) => wallets.push(m));
    room.onMessage("quests", (m: QuestsMsg) => quests.push(m));
    room.onMessage("skills", (m: SkillsMsg) => skills.push(m));
    room.onMessage("status", (m: StatusMsg) => statuses.push(m));
    room.onMessage("life", (m: LifeInfo) => lifes.push(m)); // thọ nguyên: nối lại = client mới, phải gửi lại tuổi/thọ/tóc
    for (const t of ["chat", "toast", "fx", "dmg", "party", "partyInvited", "dialog"])
      room.onMessage(t, () => {});
    rooms.push(room);
    await waitFor(() => (room.state as any)?.players?.get(room.sessionId));
    return {
      room,
      invs,
      wallets,
      quests,
      skills,
      statuses,
      lifes,
      me: () => (room.state as any).players.get(room.sessionId),
    };
  }

  const gone = (a: { room: Room }) => !serverState(a.room).players.get(a.room.sessionId);

  /**
   * Chờ đến khi SERVER thật sự giữ chỗ nối lại (hồn lìa xác: `onLeave` đã gọi `allowReconnection`). Token nối lại chỉ hợp lệ từ lúc đó,
   * mà client thấy WebSocket đóng TRƯỚC khi server chạy `onLeave`: một `sleep` cố định (150-300 ms) là cuộc đua với máy tải cao
   * (nối lại sớm bị "reconnection token invalid or expired", ghost còn sót lại làm đỏ dây chuyền các ca sau trong cùng phòng).
   * Luôn gọi sau `dropConnection` và TRƯỚC `reconnectTo` / các khẳng định về trạng thái "đang chờ".
   */
  const waitGhost = (a: { room: Room }, sid = a.room.sessionId) =>
    waitFor(() => (serverRoom(a.room) as any).ghosts.has(sid), 5000);

  /**
   * Làm `persist` của phòng CHẬM `ms`: `onLeave` còn kẹt ở `await this.persist(...)` (ghi tệp, trên runner CI đĩa tải có thể mất vài trăm ms) TRƯỚC khi tới
   * `reconnected(...)`, trong khi client đã nhận Room mới. Khẳng định ngay sau `reconnectTo` về điều `reconnected` làm (gỡ hồn lìa xác, cấp hộ thể) là
   * cuộc đua; ca nào khẳng định như vậy phải CHỜ THEO ĐIỀU KIỆN và dùng hàm này để bắt buộc cuộc đua xảy ra mọi lần (CI main d93ba929 đỏ ca #1292).
   * Trả hàm khôi phục (xoá thuộc tính ghi đè trên thể hiện: phòng dùng chung giữa các ca nên KHÔNG để rò sang ca sau).
   */
  const slowPersist = (sr: any, ms: number) => {
    const orig = sr.persist;
    sr.persist = async function (this: unknown, ...args: unknown[]) {
      await sleep(ms);
      return orig.apply(this, args);
    };
    return () => {
      delete sr.persist;
    };
  };

  it("nối lại trong thời gian chờ: cùng sessionId, nhân vật còn nguyên, nhận lại túi / ví, vùng nhìn đúng, điều khiển được", async () => {
    const a = await join("Noi Lai");
    const b = await join("Hang Xom");
    a.room.send("chat", { text: "/give nanh_soi 4" });
    await waitFor(() => a.invs.find((m) => m.gained));
    const sid = a.room.sessionId;
    const p = serverState(a.room).players.get(sid)!;
    const { x, y } = p;
    const before = serverState(a.room).players.size;

    dropConnection(a.room);
    await waitFor(() => !a.room.connection.isOpen);
    await waitGhost(a);
    await sleep(300); // và giữ chỗ chờ một lúc: trạng thái "đang chờ" ổn định, không tự dọn
    // Đang chờ: nhân vật vẫn ở trong thế giới, người khác vẫn thấy, số người không đổi
    expect(serverState(a.room).players.get(sid)).toBeTruthy();
    expect((b.room.state as any).players.get(sid)).toBeTruthy();
    expect(serverState(a.room).players.size).toBe(before);
    // Gửi tin riêng cho người đang chờ không gây lỗi
    expect(() =>
      (serverRoom(a.room) as any).sendTo(sid, "toast", { text: "x", tone: "info" }),
    ).not.toThrow();

    const r2 = await reconnectTo(a.room);
    expect(r2.room.sessionId).toBe(sid);
    const inv = await waitFor(() => r2.invs[0]);
    expect(inv.slots[0]).toEqual({ itemId: "nanh_soi", qty: 4 });
    expect((await waitFor(() => r2.wallets[0])).coin).toBe(0);
    await waitFor(() => r2.quests[0]);
    // Vùng nhìn còn đúng: thấy người ở gần; x, y riêng (TAG_OWNER) còn đủ và không đổi
    await waitFor(() => (r2.room.state as any).players.get(b.room.sessionId));
    expect(r2.me().x).toBeCloseTo(x, 3);
    expect(r2.me().y).toBeCloseTo(y, 3);
    // Điều khiển được tiếp
    for (let seq = 1; seq <= 5; seq++) r2.room.send("input", { seq, dx: 1, dy: 0 });
    await waitFor(() => r2.me().lastSeq === 5);
    expect(r2.me().x).toBeGreaterThan(x);
    // Người khác vẫn thấy một nhân vật duy nhất
    expect(serverState(a.room).players.size).toBe(before);
    expect((serverRoom(a.room) as any).ghosts.size).toBe(0);
  });

  it("nối lại: ô trang bị riêng (hài) vẫn là của chủ sau khi nối lại (StateView gửi lại trường có thẻ), chỉ số còn (M7.4, nit của B ở #580)", async () => {
    injectOwnerItems();
    try {
      const a = await join("Noi Lai O Rieng");
      const sid = a.room.sessionId;
      const sp = serverState(a.room).players.get(sid)! as any;
      sp.boots = "t_o_boots";
      await waitFor(() => a.me().boots === "t_o_boots");
      dropConnection(a.room);
      await waitFor(() => !a.room.connection.isOpen);
      await waitGhost(a);
      const r2 = await reconnectTo(a.room);
      expect(r2.room.sessionId).toBe(sid);
      await waitFor(() => r2.me().boots === "t_o_boots");
      // Vẫn đúng sau khi đổi tiếp ở máy chủ
      sp.jade = "t_o_boots_khac";
      await waitFor(() => r2.me().jade === "t_o_boots_khac");
    } finally {
      removeOwnerItems();
    }
  });

  it("nối lại: nhận lại sổ chiêu và danh sách trạng thái (kèm cường độ tăng tốc) để client dự đoán đúng, không bị kéo giật (M7.2b)", async () => {
    const a = await join("Noi Trang Thai");
    const sid = a.room.sessionId;
    const world = (serverRoom(a.room) as any).world;
    expect(
      applyPlayerStatus(world, sid, { status: "haste", ms: 8000, ratio: 0.35, chance: 1 }, 0, sid),
    ).toBe("added");
    dropConnection(a.room);
    await waitFor(() => !a.room.connection.isOpen);
    await waitGhost(a);
    const r2 = await reconnectTo(a.room);
    const sk = await waitFor(() => r2.skills[0]);
    expect(sk.slots).toEqual(["", "", "", ""]);
    const st = await waitFor(() => r2.statuses[0]);
    const haste = st.list.find((e) => e[0] === "haste");
    expect(haste).toBeTruthy();
    expect(haste![2]).toBeCloseTo(0.35, 9);
    expect(haste![1]).toBeGreaterThan(0);
    // hệ số client suy ra từ tin khớp hệ số server đang dùng
    expect(moveSpeedMul(sanitizeStatusList(st.list))).toBeCloseTo(world.ctrl.get(sid).moveMul, 9);
  });

  it("hết thời gian chờ thì dọn như rời phòng, đã lưu, token cũ vô hiệu", async () => {
    WorldRoomClass.reconnectGraceS = 0.4;
    try {
      const a = await join("Het Han");
      a.room.send("chat", { text: "/give nanh_soi 2" });
      await waitFor(() => a.invs.find((m) => m.gained));
      const token = a.room.reconnectionToken;
      const room = serverRoom(a.room);
      dropConnection(a.room);
      await waitFor(() => gone(a), 3000);
      expect((room as any).ghosts.size).toBe(0);
      expect((room as any).world.ctrl.has(a.room.sessionId)).toBe(false);
      expect((room as any).limiters.has(a.room.sessionId)).toBe(false);
      const late = new Client(`ws://localhost:${PORT}`);
      await expect(late.reconnect(token)).rejects.toThrow();
      // Đã lưu: vào lại bình thường vẫn còn đồ
      const again = await join("Het Han");
      expect((await waitFor(() => again.invs[0])).slots[0]).toEqual({ itemId: "nanh_soi", qty: 2 });
    } finally {
      WorldRoomClass.reconnectGraceS = defaultGraceS;
    }
  });

  it("rớt mạng không bị giết: quái đang đánh dừng lại, hết khí huyết cũng không chết, nối lại thì quái đánh tiếp", async () => {
    const a = await join("Bat Tu");
    const sid = a.room.sessionId;
    const sr = serverRoom(a.room) as any;
    const map = sr.world.map;
    const p = serverState(a.room).players.get(sid)!;
    // Ra khỏi trấn tới chỗ đi được, đặt Hắc Hổ sát bên (đánh ~42 mỗi 1.3 s, người chơi mới 100 khí huyết)
    Object.assign(p, choHoang(map, 48));
    const hoId = [...serverState(a.room).monsters].find(([, m]) => m.kind === "ho")![0];
    const ho = serverState(a.room).monsters.get(hoId)!;
    ho.x = p.x + 30;
    ho.y = p.y;
    const mc = sr.world.mctrl.get(hoId);
    mc.homeX = ho.x;
    mc.homeY = ho.y;
    // Đang đánh nhau thật: quái đã nhắm người này và gây sát thương
    await waitFor(() => mc.target === sid && p.hp < p.maxHp, 3000);
    p.hp = 1; // chỉ một cú nữa là chết

    dropConnection(a.room);
    await waitFor(() => !a.room.connection.isOpen);
    await waitFor(() => sr.world.ghosts.has(sid), 1000);
    expect(mc.target).toBeNull(); // quái bỏ mục tiêu ngay
    await sleep(2500); // đủ để Hắc Hổ đánh ít nhất hai lần nếu còn nhắm
    expect(p.dead).toBe(false);
    expect(p.hp).toBe(1);
    expect(mc.target).toBeNull();

    // Nối lại: hết bất tử, quái nhắm và đánh bình thường (ở đây là giết: chứng tỏ cờ đã gỡ)
    const r2 = await reconnectTo(a.room);
    expect(sr.world.ghosts.has(sid)).toBe(false);
    // Chết xảy ra khi HỘ THỂ hết hạn (NET_SHIELD_MS, đồng hồ tường) + một tick quái tái nhắm và giết.
    // Ngân sách = độ dài hộ thể + dư địa độ trễ tick: dưới tải full-suite CI (nhiều worker, lõi ít) một tick sau khi hộ thể hết
    // hạn có thể trễ >1 giây, nên để rộng (NET_SHIELD_MS + 3000) thay vì 4000 cố định — ca này từng đỏ chập chờn trên main (#2031).
    await waitFor(() => p.dead === true, NET_SHIELD_MS + 3000);
    void r2;
  });

  it("hết hạn chờ nối lại thì gỡ khỏi tập hồn lìa xác (không rò), kể cả khi bị đăng nhập lại huỷ chờ", async () => {
    WorldRoomClass.reconnectGraceS = 0.4;
    try {
      const a = await join("Het Han Ma");
      const sr = serverRoom(a.room) as any;
      dropConnection(a.room);
      await waitFor(() => sr.world.ghosts.has(a.room.sessionId), 1000);
      await waitFor(() => gone(a), 3000);
      expect(sr.world.ghosts.size).toBe(0);

      WorldRoomClass.reconnectGraceS = 30;
      const b = await join("Huy Cho Ma");
      const sb = serverRoom(b.room) as any;
      dropConnection(b.room);
      await waitFor(() => sb.world.ghosts.has(b.room.sessionId), 1000);
      const again = await join("Huy Cho Ma"); // chính chủ vào lại: huỷ chờ
      expect(again.me()).toBeDefined();
      expect(sb.world.ghosts.size).toBe(0);
    } finally {
      WorldRoomClass.reconnectGraceS = defaultGraceS;
    }
  });

  it("nối lại rồi thoát chủ động khi còn hộ thể thì World.shielded không rò (#1292)", async () => {
    const a = await join("Ho The Ro");
    const sr = serverRoom(a.room) as any;
    const sid = a.room.sessionId;
    const restorePersist = slowPersist(sr, 400);
    let r2: Awaited<ReturnType<typeof reconnectTo>>;
    try {
      dropConnection(a.room);
      await waitGhost(a);
      r2 = await reconnectTo(a.room);
    } finally {
      // Nối lại ném lỗi thì vẫn phải gỡ persist chậm: phòng dùng chung giữa các ca, để rò sẽ làm ca sau đỏ khó hiểu (nit của B ở #1449)
      restorePersist();
    }
    // Nối lại thì được hộ thể (`reconnected` -> `grantShield`). Kéo hạn dài để `tickNetGuard` KHÔNG kịp gỡ trước khi rời: ca này chỉ đo việc dọn khi rời phòng, không phụ thuộc tải máy
    // `reconnected` chạy SAU `await this.persist(...)` của `onLeave` nên có thể trễ hơn lúc client nhận Room mới (`slowPersist` bắt buộc cuộc đua): chờ theo điều kiện, không khẳng định ngay
    await waitFor(() => sr.world.shielded.has(sid), 2000);
    sr.world.ctrl.get(sid).shieldUntil = sr.world.now + 600_000;
    await r2.room.leave(true);
    await waitFor(() => !sr.state.players.has(sid), 3000);
    // `tickNetGuard` chỉ chạy cho người CÒN trong state.players: rời rồi thì không ai gỡ, nên `dropPlayer` phải gỡ (nếu không, rò mãi: phòng thường không tự đóng)
    expect(sr.world.shielded.has(sid)).toBe(false);
    expect(sr.world.shielded.size).toBe(0);
  });

  it("thoát chủ động và bị ngắt vì spam thì không giữ chỗ chờ", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const a = await join();
    await a.room.leave(true);
    await waitFor(() => gone(a), 1000);
    const b = await join();
    let code = 0;
    b.room.onLeave((c) => (code = c));
    for (let i = 0; i < 400; i++) b.room.send("talk", { npcId: "truong_tran" });
    await waitFor(() => code);
    expect(code).toBe(4429);
    await waitFor(() => gone(b), 1000);
    expect((serverRoom(b.room) as any).ghosts.size).toBe(0);
  });

  it("đăng nhập lại (đúng mã) khi đang chờ: huỷ chờ rồi vào, không nhân đôi, còn đồ; sai mã vẫn bị từ chối", async () => {
    const name = "Tai Lai";
    const a = await join(name);
    a.room.send("chat", { text: "/give nanh_soi 3" });
    await waitFor(() => a.invs.find((m) => m.gained));
    const oldSid = a.room.sessionId;
    const token = a.room.reconnectionToken;
    dropConnection(a.room);
    await waitFor(() => !a.room.connection.isOpen);
    await waitGhost(a, oldSid);
    // Người lạ biết tên nhưng sai mã: vẫn bị từ chối, nhân vật vẫn chờ
    const other = new Client(`ws://localhost:${PORT}`);
    await expect(
      other.joinOrCreate(ROOM_NAME, { name, secret: secretOf("ke gian") }),
    ).rejects.toThrow(/đang ở trong game/);
    expect(serverState(a.room).players.get(oldSid)).toBeTruthy();
    // Chính chủ tải lại trang: vào được ngay
    const again = await join(name);
    expect((await waitFor(() => again.invs[0])).slots[0]).toEqual({ itemId: "nanh_soi", qty: 3 });
    expect(again.room.sessionId).not.toBe(oldSid);
    const names: string[] = [];
    serverState(again.room).players.forEach((p) => names.push(p.name));
    expect(names.filter((n) => n === name)).toHaveLength(1);
    expect(serverState(again.room).players.get(oldSid)).toBeUndefined();
    expect((serverRoom(again.room) as any).ghosts.size).toBe(0);
    // Token cũ không dùng được nữa
    await expect(new Client(`ws://localhost:${PORT}`).reconnect(token)).rejects.toThrow();
  });

  it("rớt mạng rồi nối lại nhiều lần liên tiếp không rò (kết nối, dữ liệu riêng, giới hạn tần suất, người chờ)", async () => {
    const a = await join("Hay Rot");
    const room = serverRoom(a.room);
    const sid = a.room.sessionId;
    const count = () => ({
      clients: room.clients.length,
      ctrl: (room as any).world.ctrl.size,
      limiters: (room as any).limiters.size,
      ghosts: (room as any).ghosts.size,
      players: serverState(a.room).players.size,
    });
    const base = count();
    let cur: Room = a.room;
    for (let i = 0; i < 3; i++) {
      dropConnection(cur);
      await waitFor(() => !cur.connection.isOpen);
      await waitGhost({ room: cur }, sid);
      const r = await reconnectTo(cur);
      expect(r.room.sessionId).toBe(sid);
      await waitFor(() => r.invs[0]);
      cur = r.room;
      await waitFor(() => (room as any).ghosts.size === 0);
    }
    expect(count()).toEqual(base);
  }, 15_000);

  it("nối lại: client MỚI nhận tin `life` dù số server KHÔNG đổi (sendLifeNow ở khối nối lại, #3349)", async () => {
    const a = await join("Noi Lai Song");
    const sr = serverRoom(a.room) as any;
    // `w.thoNguyen` đặt trong onCreate (chạy MỘT lần khi phòng "world" dùng chung được tạo với env off); bật TRỰC TIẾP để kiểm đường nối lại.
    sr.world.thoNguyen = "show";
    try {
      const sid = a.room.sessionId;
      a.lifes.length = 0; // bỏ tin (nếu có) từ tick gửi cho client CŨ trước khi ngắt
      // Hủy kết nối: hồn lìa xác (không già) → nối lại tuổi server KHÔNG đổi; sendLifeIfChanged sẽ bị dedup (lifeSent vẫn còn)
      dropConnection(a.room);
      await waitFor(() => !a.room.connection.isOpen);
      await waitGhost(a);
      await sleep(300);
      const r2 = await reconnectTo(a.room);
      expect(r2.room.sessionId).toBe(sid);
      // Chỉ `sendLifeNow` trong khối nối lại mới gửi được (sendLifeIfChanged dedup): client mới có giá trị tuổi/thọ/tóc ngay
      const r2life = await waitFor(() => r2.lifes[0], 3000, "tin life sau nối lại");
      expect(typeof r2life.age).toBe("number");
      expect(typeof r2life.max).toBe("number");
      expect(typeof r2life.stage).toBe("number");
    } finally {
      // reconnect giữ nguyên roomId → `serverRoom(a.room)` vẫn chỉ phòng đó; trả về off để cờ show KHÔNG rò sang ca khác
      sr.world.thoNguyen = "off";
      delete process.env.THO_NGUYEN;
    }
  });
});

// Thọ nguyên lát 2 — tin `life` {age,max,stage} RIÊNG cho chủ qua KẾT NỐI THẬT (A, #3349): gửi HIỆN TẠI mỗi lần vào phòng
// (`sendLifeNow` trong onJoin, kể cả nối lại) khi `THO_NGUYEN=show|full`; cờ off (mặc định) thì KHÔNG gửi gì (byte/tick = 0).
describe("thọ nguyên: tin `life` qua kết nối thật (#3349)", () => {
  it("vào phòng (onJoin): client MỚI nhận tin `life` khi cờ bật (sendLifeNow trong onJoin, #3349)", async () => {
    const a = await join("Song Life");
    const sr = serverRoom(a.room) as any;
    // `w.thoNguyen` đặt trong onCreate (chạy MỘT lần, phòng "world" dùng chung tạo với env off); bật TRỰC TIẾP — onJoin của client MỚI sẽ gửi.
    sr.world.thoNguyen = "show";
    try {
      // Client MỚI vào CÙNG phòng → onJoin chạy lại với cờ show → gửi tin `life` HIỆN TẠI không điều kiện (unit test lo phần dedup/logic).
      const b = await join("Song Life 2");
      const life = await waitFor(() => b.lifes[0], 3000, "tin life khi vào phòng");
      expect(typeof life.age).toBe("number");
      expect(typeof life.max).toBe("number"); // realm 0 có thọ tối đa
      expect(typeof life.stage).toBe("number"); // mức tóc bạc
    } finally {
      // KHÔNG để cờ rò sang ca khác (mặc định off): cờ đặt trực tiếp trên phòng → trả về off; xóa env phòng ca khác bị bẩn.
      sr.world.thoNguyen = "off";
      delete process.env.THO_NGUYEN;
    }
  });
});

describe("di chuyển", () => {
  it("mỗi input là một bước, server cập nhật vị trí và lastSeq", async () => {
    const { room, me } = await join();
    const x0 = me().x;
    for (let seq = 1; seq <= 10; seq++) room.send("input", { seq, dx: 1, dy: 0 });
    await waitFor(() => me().lastSeq === 10);
    const step = statsFor(0, 0).speed * 0.05;
    // Có thể bị tường chặn, nhưng không bao giờ đi xa hơn 10 bước
    expect(me().x).toBeGreaterThan(x0);
    expect(me().x - x0).toBeLessThanOrEqual(step * 10 + 0.01);
  });

  it("bỏ qua input rác", async () => {
    const { room, me } = await join();
    const { x, y } = me();
    room.send("input", { seq: 1, dx: Number.NaN, dy: 0 });
    room.send("input", { seq: 2, dx: "abc", dy: 1 });
    room.send("input", null);
    await sleep(200);
    expect(me().x).toBe(x);
    expect(me().y).toBe(y);
  });

  it("gửi dồn dập nhiều input cũng không đi nhanh hơn tốc độ cho phép", async () => {
    const { room, me } = await join();
    const x0 = me().x;
    for (let seq = 1; seq <= 20; seq++) room.send("input", { seq, dx: 1, dy: 0 });
    await sleep(160); // ~3 tick
    const step = statsFor(0, 0).speed * 0.05;
    expect(me().x - x0).toBeLessThanOrEqual(step * 8 + 0.01); // ngân sách tối đa 4 + 1 mỗi tick
  });
});

describe("chat", () => {
  it("phát cho mọi người, cắt còn 120 ký tự, chặn spam", async () => {
    const a = await join("Nguoi Noi");
    const b = await join("Nguoi Nghe");
    a.room.send("chat", { text: "  Xin chào  " });
    a.room.send("chat", { text: "spam ngay sau đó" });
    a.room.send("chat", { text: "x".repeat(300) });
    await waitFor(() => b.chat.find((m) => m.from === "Nguoi Noi"));
    await sleep(150);
    const said = b.chat.filter((m) => m.from === "Nguoi Noi");
    expect(said).toEqual([{ from: "Nguoi Noi", text: "Xin chào" }]);
    await sleep(800);
    a.room.send("chat", { text: "y".repeat(300) });
    await waitFor(() => b.chat.filter((m) => m.from === "Nguoi Noi").length === 2);
    expect(b.chat.filter((m) => m.from === "Nguoi Noi")[1].text).toHaveLength(120);
  });
});

describe("chiến đấu và tu luyện", () => {
  /** Đặt một con quái loại `kind` ngay trước mặt người chơi. */
  function placeMonster(room: Room, kind: string, dx = 30) {
    const st = serverState(room);
    const p = st.players.get(room.sessionId)!;
    for (const [id, m] of st.monsters) {
      if (m.kind !== kind) continue;
      m.x = p.x + dx;
      m.y = p.y;
      return { id, m, p };
    }
    throw new Error(`Không có quái ${kind}`);
  }

  it("chém trúng quái làm giảm khí huyết; giết thì được tu vi", async () => {
    const { room, me } = await join();
    // Đưa người chơi ra khỏi trấn để quái không bị chặn ở rìa an toàn
    const { id, m } = placeMonster(room, "tho");
    const before = m.hp;
    room.send("attack", { angle: 0 });
    await waitFor(
      () => !serverState(room).monsters.has(id) || serverState(room).monsters.get(id)!.hp < before,
    );
    // Hạ máu còn 1 rồi đánh tiếp để chắc chắn giết được
    const mon = serverState(room).monsters.get(id);
    if (mon) {
      mon.hp = 1;
      const p = serverState(room).players.get(room.sessionId)!;
      mon.x = p.x + 30;
      mon.y = p.y;
      await sleep(SKILLS.slash.cooldown + 50);
      room.send("attack", { angle: 0 });
    }
    await waitFor(() => !serverState(room).monsters.has(id));
    await waitFor(() => me().exp > 0);
  });

  it("chém ngược hướng thì không trúng", async () => {
    const { room } = await join();
    const { id, m } = placeMonster(room, "tho", 50);
    const before = m.hp;
    room.send("attack", { angle: Math.PI });
    await sleep(150);
    expect(serverState(room).monsters.get(id)?.hp).toBe(before);
  });

  it("kiếm khí tốn linh lực và có hồi chiêu", async () => {
    const { room, me } = await join();
    const mp0 = me().mp;
    room.send("skill", { id: "sword", angle: 0 });
    room.send("skill", { id: "sword", angle: 0 }); // trong hồi chiêu: bỏ qua
    await waitFor(() => me().mp < mp0);
    await sleep(150);
    expect(mp0 - me().mp).toBeGreaterThanOrEqual(SKILLS.sword.mp - 1); // có hồi linh lực theo thời gian
    expect(mp0 - me().mp).toBeLessThan(SKILLS.sword.mp * 2);
  });

  it("đả tọa tăng tu vi; di chuyển thì dừng đả tọa", async () => {
    const { room, me } = await join();
    room.send("meditate", { on: true });
    await waitFor(() => me().meditating);
    await waitFor(() => me().exp > 0, 2000);
    room.send("input", { seq: 1, dx: 1, dy: 0 });
    await waitFor(() => !me().meditating);
  });

  it("bị quái đánh hết máu thì chết thật: vào Hoàng Tuyền, kiếp cũ mất hẳn (không còn mất 10% tu vi rồi hồi sinh)", async () => {
    const { room, me, toasts, limbos } = await join();
    const st = serverState(room);
    const p = st.players.get(room.sessionId)!;
    // Đưa người chơi ra ngoài trấn, đặt Hôi Lang sát bên
    Object.assign(p, choHoang((serverRoom(room) as any).world.map, 48));
    p.exp = 30;
    p.hp = 1;
    for (const m of st.monsters.values()) {
      if (m.kind !== "lang") continue;
      m.x = p.x + 20;
      m.y = p.y;
      break;
    }
    await waitFor(() => me().dead, 4000);
    await waitFor(() => limbos[0]);
    expect(me().exp).toBe(0); // kiếp cũ đã đặt lại (không phải 27)
    expect(toasts.some((t) => t.tone === "bad" && /Hoàng Tuyền/.test(t.text))).toBe(true);
    await sleep(RESPAWN_MS_TEST);
    expect(me().dead).toBe(true); // không hồi sinh theo đồng hồ
  });
});

describe("đột phá", () => {
  it("chưa đủ tu vi thì báo, không đổi cảnh giới", async () => {
    const { room, me, toasts } = await join();
    room.send("breakthrough");
    await waitFor(() => toasts.length > 0);
    expect(me().realm).toBe(0);
  });

  it("thành công: lên cảnh giới mới, hồi đầy, thông báo toàn server", async () => {
    const { room, me, chat } = await join("Dot Pha");
    serverState(room).players.get(room.sessionId)!.exp = expToNext(0, 0);
    vi.spyOn(Math, "random").mockReturnValue(0);
    room.send("breakthrough");
    await waitFor(() => me().realm === 1);
    expect(me().tier).toBe(0);
    expect(me().exp).toBe(0);
    expect(me().hp).toBe(statsFor(1, 0).maxHp);
    await waitFor(() => chat.find((c) => c.sys && c.text.includes("Luyện Khí")));
  });

  it("thất bại: giữ cảnh giới, mất 30% tu vi", async () => {
    const { room, me } = await join();
    const exp = expToNext(0, 0);
    serverState(room).players.get(room.sessionId)!.exp = exp;
    await waitFor(() => me().exp === exp); // chờ client nhận được tu vi đầy
    vi.spyOn(Math, "random").mockReturnValue(0.999);
    room.send("breakthrough");
    await waitFor(() => me().exp < exp);
    expect(me().realm).toBe(0);
    expect(me().exp).toBe(Math.floor(exp * 0.7));
  });
});

describe("lưu nhân vật", () => {
  it("thoát game thì lưu cảnh giới và tu vi", async () => {
    const { room } = await join("Luu Tru");
    const p = serverState(room).players.get(room.sessionId)!;
    p.realm = 1;
    p.tier = 3;
    p.exp = 12;
    await room.leave(true);
    rooms.length = 0;
    const saved = await waitFor(() => {
      for (const f of readdirSync(dataDir).filter((x) => x.endsWith(".json"))) {
        const j = JSON.parse(readFileSync(path.join(dataDir, f), "utf8"));
        if (j.name === "Luu Tru" && j.realm === 1) return j;
      }
    });
    expect(saved).toMatchObject({ realm: 1, tier: 3, exp: 12 });
    expect(saved.secretHash).not.toContain("secret"); // không lưu mã gốc
  });

  it("vị trí lưu là toạ độ nguyên KHÔNG đè vào tường dù làm tròn thường sẽ đẩy tâm vào tường (soak 30 phút --m7, #741)", async () => {
    const lacHa = getMap(DEFAULT_MAP_ID)!;
    // Vị trí thật hợp lệ (ngoài trấn) nhưng Math.round rơi vào ô chặn: quét một dải quanh tường, tất định
    let spot: { x: number; y: number } | null = null;
    for (let y = 1900.3; y < 2100 && !spot; y += 3.1) {
      for (let x = 1000.1; x < 1200 && !spot; x += 0.37) {
        if (
          !lacHa.circleBlocked(x, y, PLAYER_RADIUS) &&
          lacHa.circleBlocked(Math.round(x), Math.round(y), PLAYER_RADIUS) &&
          !lacHa.inTown(x, y)
        )
          spot = { x, y };
      }
    }
    expect(spot).not.toBeNull();
    const { room } = await join("Sat Tuong");
    const p = serverState(room).players.get(room.sessionId)!;
    p.x = spot!.x;
    p.y = spot!.y;
    await room.leave(true);
    rooms.length = 0;
    const saved = await waitFor(() => {
      for (const f of readdirSync(dataDir).filter((x) => x.endsWith(".json"))) {
        const j = JSON.parse(readFileSync(path.join(dataDir, f), "utf8"));
        if (j.name === "Sat Tuong" && typeof j.x === "number") return j;
      }
    });
    expect(Number.isInteger(saved.x) && Number.isInteger(saved.y)).toBe(true);
    expect(lacHa.circleBlocked(saved.x, saved.y, PLAYER_RADIUS)).toBe(false);
    expect(Math.hypot(saved.x - spot!.x, saved.y - spot!.y)).toBeLessThan(1.5);
  });
});

describe("nhịp tim ứng dụng ping / pong (M4.2b)", () => {
  /** Gom mọi tin `pong` của một người chơi */
  const collectPongs = (room: Room) => {
    const pongs: unknown[] = [];
    room.onMessage("pong", (m: unknown) => pongs.push(m));
    return pongs;
  };

  it("ping hợp lệ: nhận lại đúng pong {t}, không thêm trường nào, chỉ người gửi nhận", async () => {
    const a = await join("Nhip Tim A");
    const b = await join("Nhip Tim B");
    const pa = collectPongs(a.room);
    const pb = collectPongs(b.room);
    a.room.send("ping", { t: 1731000000123 });
    await waitFor(() => pa.length >= 1);
    expect(pa).toEqual([{ t: 1731000000123 }]);
    await sleep(150);
    expect(pb).toEqual([]); // người khác không nhận pong của ai
  });

  it("ping thừa trường: chỉ lặp lại t (không phản chiếu dữ liệu của client)", async () => {
    const a = await join("Nhip Tim Thua");
    const pongs = collectPongs(a.room);
    a.room.send("ping", { t: 5, bi_mat: "x".repeat(200), nested: { a: 1 } });
    await waitFor(() => pongs.length >= 1);
    expect(pongs[0]).toEqual({ t: 5 });
  });

  it("ping xấu (không có t, sai kiểu, âm, không phải object): không trả lời, vẫn còn kết nối", async () => {
    const a = await join("Nhip Tim Xau");
    const pongs = collectPongs(a.room);
    for (const bad of [
      undefined,
      null,
      7,
      "ping",
      [],
      {},
      { t: "1" },
      { t: -1 },
      { t: null },
      { t: {} },
      { t: [1] },
    ]) {
      a.room.send("ping", bad as never);
    }
    await sleep(300);
    expect(pongs).toEqual([]);
    expect(a.room.connection.isOpen).toBe(true);
    // Tin xấu cũng tiêu hao quỹ giới hạn (3 lượt, hồi 1 lượt / giây): chờ hồi rồi tin tốt vẫn được trả lời
    await sleep(1200);
    a.room.send("ping", { t: 9 });
    await waitFor(() => pongs.length >= 1);
    expect(pongs).toEqual([{ t: 9 }]);
  });

  it("giới hạn tần suất: gửi dồn 30 ping chỉ được trả lời tối đa burst (6, nhịp tim 1 giây của mục 33) + vài lượt hồi, và không bị ngắt", async () => {
    const a = await join("Nhip Tim Spam");
    const pongs = collectPongs(a.room);
    for (let i = 0; i < 30; i++) a.room.send("ping", { t: i });
    await sleep(400);
    expect(pongs.length).toBeGreaterThanOrEqual(6);
    expect(pongs.length).toBeLessThanOrEqual(8);
    expect(a.room.connection.isOpen).toBe(true); // 30 tin vẫn nằm xa ngưỡng ngắt vì spam
  });
});

describe("bảo vệ tính mạng khi mất kết nối (mục 33)", () => {
  const world = (room: Room) => (serverRoom(room) as any).world;
  const ctrl = (room: Room) => world(room).ctrl.get(room.sessionId);
  const BEAT = { beatMs: NET_BEAT_MS };
  /** Quái dữ đứng sát người chơi, đang nhắm người đó. */
  function monsterOnTop(room: Room) {
    const p = serverState(room).players.get(room.sessionId)!;
    const { id, m, mc } = addMonster(world(room), "lang", p.x + 10, p.y);
    m.hp = m.maxHp = 1e6;
    mc.target = room.sessionId;
    return id;
  }

  it("giữ chỗ chờ nối lại mặc định 90 giây (trước đây 20), khớp hằng của shared", () => {
    expect(defaultGraceS).toBe(NET_RECONNECT_GRACE_S);
    expect(NET_RECONNECT_GRACE_S).toBe(90);
  });

  it("socket ĐỨNG (không đóng, client ngừng gửi tin) giữa quái dữ: sau 3 giây thành hồn lìa xác, nhiều giây im lặng sau đó không mất máu, không chết; có tin lại thì ra + hộ thể + nhận netShield", async () => {
    const a = await join("Dung Im", secretOf("Dung Im"), DEFAULT_MAP_ID, BEAT);
    const sid = a.room.sessionId;
    const w = world(a.room);
    expect(ctrl(a.room).beatMs).toBe(NET_BEAT_MS);
    // vài nhịp đều đặn rồi IM LẶNG (socket vẫn mở)
    for (let i = 0; i < 3; i++) {
      a.room.send("ping", { t: i });
      await sleep(300);
    }
    const p = serverState(a.room).players.get(sid)!;
    const hp0 = p.hp;
    const mid = monsterOnTop(a.room);
    await sleep(1200); // còn trong 3 giây im lặng: quái có thể đánh (đối chứng: chưa ghost)
    expect(w.ghosts.has(sid)).toBe(false);
    await waitFor(() => w.ghosts.has(sid), 4000);
    expect(ctrl(a.room).silent).toBe(true);
    const hpAtGhost = p.hp;
    expect(hpAtGhost).toBeGreaterThan(0);
    expect(a.room.connection.isOpen).toBe(true); // socket vẫn mở: máy chủ tự phát hiện bằng im lặng
    await sleep(3000); // im lặng tiếp: quái đứng sát mà không mất máu
    expect(p.hp).toBe(hpAtGhost);
    expect(p.dead).toBe(false);
    expect(ctrl(a.room).limbo).toBeUndefined();
    expect(w.mctrl.get(mid).target).toBeNull();
    // có tin lại: ra khỏi hồn lìa xác, hộ thể, nhận netShield
    a.room.send("ping", { t: 99 });
    await waitFor(() => !w.ghosts.has(sid), 2000);
    await waitFor(() => a.shields[0], 2000);
    expect(a.shields[0]).toEqual({ ms: NET_SHIELD_MS, reason: "resume" });
    expect(w.shielded.has(sid)).toBe(true);
    expect(p.hp).toBeGreaterThanOrEqual(Math.min(hp0, hpAtGhost)); // không mất máu vì chuyện mạng
    w.state.monsters.delete(mid);
    w.mctrl.delete(mid);
  }, 20_000);

  it("chính chủ đăng nhập lại khi phiên cũ IM LẶNG (socket còn mở, #1907): chiếm ghế, phiên cũ bị đóng mã 4409, một nhân vật, đồ còn; phiên chưa im lặng và người sai mã vẫn 409", async () => {
    const name = "Chiem Ghe Im";
    const a = await join(name, secretOf(name), DEFAULT_MAP_ID, BEAT);
    a.room.send("chat", { text: "/give nanh_soi 3" });
    await waitFor(() => a.invs.find((m) => m.gained));
    const oldSid = a.room.sessionId;
    let oldCode = 0;
    a.room.onLeave((c) => (oldCode = c));
    // Còn vừa gửi tin (CHƯA im lặng): chính chủ vẫn bị 409 như trước
    expect(ctrl(a.room).silent).toBeFalsy();
    await expect(
      new Client(`ws://localhost:${PORT}`).joinOrCreate(ROOM_NAME, {
        name,
        secret: secretOf(name),
        ...BEAT,
      }),
    ).rejects.toThrow(/đang ở trong game/);
    expect(a.room.connection.isOpen).toBe(true);
    // Ngừng gửi tin, socket vẫn mở: sau 3 giây là hồn lìa xác
    await waitFor(() => ctrl(a.room).silent === true, 6000);
    expect(a.room.connection.isOpen).toBe(true);
    // Người lạ biết tên nhưng sai mã: vẫn bị từ chối, phiên cũ không bị đụng tới
    await expect(
      new Client(`ws://localhost:${PORT}`).joinOrCreate(ROOM_NAME, {
        name,
        secret: secretOf("ke gian"),
        ...BEAT,
      }),
    ).rejects.toThrow(/đang ở trong game/);
    expect(a.room.connection.isOpen).toBe(true);
    expect(serverState(a.room).players.get(oldSid)).toBeTruthy();
    // Chính chủ vào lại: được, dù phiên cũ im lặng
    const again = await join(name, secretOf(name), DEFAULT_MAP_ID, BEAT);
    expect((await waitFor(() => again.invs[0])).slots[0]).toEqual({ itemId: "nanh_soi", qty: 3 });
    expect(again.room.sessionId).not.toBe(oldSid);
    await waitFor(() => oldCode === 4409, 3000); // phiên cũ nhận đúng mã "bị thay": client hiện mất kết nối, KHÔNG tự nối lại
    const names: string[] = [];
    serverState(again.room).players.forEach((p) => names.push(p.name));
    expect(names.filter((n) => n === name)).toHaveLength(1);
    expect(serverState(again.room).players.get(oldSid)).toBeUndefined();
    const room = serverRoom(again.room) as any;
    expect(room.ghosts.size).toBe(0); // không để lại chỗ chờ nối lại cho phiên đã bị thay
    expect(room.limiters.has(oldSid)).toBe(false);
    expect(room.world.ctrl.has(oldSid)).toBe(false);
    expect(room.evicting.size).toBe(0);
    // Token nối lại của phiên cũ không dùng được (không có ghost)
    await expect(
      new Client(`ws://localhost:${PORT}`).reconnect(a.room.reconnectionToken),
    ).rejects.toThrow();
  }, 25_000);

  it("phiên cũ IM LẶNG mà socket không đáp khung đóng (nửa mở): sau 2 giây máy chủ ÉP ĐỨT, chính chủ vẫn vào được (#1907)", async () => {
    const name = "Chiem Ghe Nua";
    const a = await join(name, secretOf(name), DEFAULT_MAP_ID, BEAT);
    const oldSid = a.room.sessionId;
    await waitFor(() => ctrl(a.room).silent === true, 6000);
    // giả socket nửa mở: lệnh đóng lịch sự của máy chủ không làm gì (chỉ `terminate` mới đứt)
    const serverClient = (serverRoom(a.room) as any).clients.getById(oldSid);
    serverClient.ref.close = () => {};
    const t0 = Date.now();
    const again = await join(name, secretOf(name), DEFAULT_MAP_ID, BEAT);
    expect(Date.now() - t0).toBeGreaterThanOrEqual(1500); // phải chờ hết hạn đóng lịch sự rồi mới ép đứt
    expect(again.room.sessionId).not.toBe(oldSid);
    expect(serverState(again.room).players.get(oldSid)).toBeUndefined();
    expect((serverRoom(again.room) as any).evicting.size).toBe(0);
  }, 20_000);

  it("phiên cũ KHÔNG khai nhịp (bản cũ, không bao giờ im lặng) thì chính chủ đăng nhập lại vẫn 409 (giữ hành vi cũ)", async () => {
    const name = "Chiem Ghe Cu";
    const a = await join(name);
    expect(ctrl(a.room).beatMs).toBeUndefined();
    await sleep(3600);
    expect(ctrl(a.room).silent).toBeFalsy();
    await expect(
      new Client(`ws://localhost:${PORT}`).joinOrCreate(ROOM_NAME, {
        name,
        secret: secretOf(name),
        ...BEAT,
      }),
    ).rejects.toThrow(/đang ở trong game/);
    expect(a.room.connection.isOpen).toBe(true);
  }, 10_000);

  it("client KHÔNG khai nhịp (bản cũ) và im lặng: KHÔNG bị coi là hồn lìa xác (giữ hành vi cũ)", async () => {
    const a = await join("Ban Cu Im");
    const sid = a.room.sessionId;
    expect(ctrl(a.room).beatMs).toBeUndefined();
    await sleep(3600);
    expect(world(a.room).ghosts.has(sid)).toBe(false);
  }, 10_000);

  it("khai nhịp ngoài khoảng (quá thưa / không phải số): không áp luật im lặng", async () => {
    const a = await join("Nhip Xau", secretOf("Nhip Xau"), DEFAULT_MAP_ID, { beatMs: 5000 });
    expect(ctrl(a.room).beatMs).toBeUndefined();
    const b = await join("Nhip Xau 2", secretOf("Nhip Xau 2"), DEFAULT_MAP_ID, { beatMs: "1000" });
    expect(ctrl(b.room).beatMs).toBeUndefined();
  });

  it("bị hạ khi client đã im lặng >= 2 giây (socket mở): KHÔNG mất kiếp, KHÔNG Hoàng Tuyền; hồi ở điểm an toàn với ít máu, nhận netShield spared", async () => {
    const a = await join("Tha Chet Mang", secretOf("Tha Chet Mang"), DEFAULT_MAP_ID, BEAT);
    const sid = a.room.sessionId;
    const w = world(a.room);
    const p = serverState(a.room).players.get(sid)!;
    const lifeId = ctrl(a.room).lifeId;
    a.room.send("ping", { t: 1 });
    await sleep(2300); // im lặng 2,3 giây (chưa tới 3 giây nên chưa là hồn lìa xác)
    expect(w.ghosts.has(sid)).toBe(false);
    const mid = monsterOnTop(a.room);
    p.hp = 1;
    // đòn kết liễu: đi qua đúng đường của quái (hurtPlayer)
    const { hurtPlayer } = await import("../systems/combat");
    hurtPlayer(w, sid, p, 1e6, { kind: "lang" });
    expect(p.dead).toBe(false);
    expect(ctrl(a.room).limbo).toBeUndefined();
    expect(ctrl(a.room).lifeId).toBe(lifeId);
    expect(p.hp).toBe(Math.max(1, Math.round(p.maxHp * NET_SPARE_HP_PCT)));
    expect(w.map.inSafe(p.x, p.y)).toBe(true);
    await waitFor(() => a.shields.find((x) => x.reason === "spared"), 2000);
    w.state.monsters.delete(mid);
    w.mctrl.delete(mid);
  }, 15_000);

  it("rớt socket thật rồi nối lại: nhận netShield resume, hộ thể, đúng chỗ, máu giữ nguyên, beatMs còn nguyên (không cần khai lại)", async () => {
    const a = await join("Roi Noi Lai 33", secretOf("Roi Noi Lai 33"), DEFAULT_MAP_ID, BEAT);
    const sid = a.room.sessionId;
    const w = world(a.room);
    const p = serverState(a.room).players.get(sid)!;
    const { x, y } = p;
    // Máu để ở GIỮA (nửa maxHp) — bất biến "nối lại KHÔNG đổi máu" phải so với giá trị khác đầy
    // mới có răng (nối lại sai đặt máu về maxHp thì ca phải đỏ). tickRecovery (progression.ts)
    // hồi máu mỗi tick khi ngoài combat >5s (`w.now - lastHitAt > 5000`), nên đặt lastHitAt = w.now
    // để cho người chơi đang ở trạng thái COMBAT → ca chỉ ~1s, tickRecovery KHÔNG hồi; hồn lìa xác
    // thì tickWorld bỏ qua hồi phục. Vừa định tất vừa giữ khả năng bắt lỗi thật.
    p.hp = Math.max(1, Math.floor(p.maxHp / 2));
    const hp = p.hp;
    w.ctrl.get(sid)!.lastHitAt = w.now;
    (a.room.connection.transport as any).ws.close();
    await waitFor(() => !a.room.connection.isOpen);
    await waitFor(() => (serverRoom(a.room) as any).ghosts.has(sid), 3000);
    expect(w.ghosts.has(sid)).toBe(true);
    const client = new Client(`ws://localhost:${PORT}`);
    const r2 = await client.reconnect(a.room.reconnectionToken);
    const shields: { ms: number; reason: string }[] = [];
    r2.onMessage("netShield", (m: { ms: number; reason: string }) => shields.push(m));
    for (const t of [
      "chat",
      "toast",
      "fx",
      "dmg",
      "party",
      "partyInvited",
      "dialog",
      "inv",
      "wallet",
      "quests",
      "skills",
      "status",
      "sect",
      "sectVault",
      "sectPresence",
    ])
      r2.onMessage(t, () => {});
    rooms.push(r2);
    await waitFor(() => !w.ghosts.has(sid), 3000);
    await waitFor(() => shields[0], 3000);
    expect(shields[0]).toEqual({ ms: NET_SHIELD_MS, reason: "resume" });
    expect(w.shielded.has(sid)).toBe(true);
    expect(p.hp).toBe(hp);
    expect(p.x).toBeCloseTo(x, 3);
    expect(p.y).toBeCloseTo(y, 3);
    expect(ctrl(a.room).beatMs).toBe(NET_BEAT_MS);
  }, 15_000);
});

describe("giám sát vận hành (M4 3.3)", () => {
  it("phòng thật ghi thời gian tick, gắn roomId và xuất hiện trong ảnh chụp số đo", async () => {
    const { room } = await join("Giam Sat");
    const sr = serverRoom(room) as any;
    expect(sr.world.roomId).toBe(room.roomId);
    await waitFor(() => sr.world.tickStats.summary().total >= 5);
    const { collectMetrics } = await import("../metrics");
    const snap = collectMetrics(WorldRoomClass.hub, {
      now: Date.now(),
      uptimeS: 1,
      store: "file",
      rssBytes: 1,
      heapUsedBytes: 1,
      loopLagP99Ms: 0,
    });
    const mine = snap.rooms.find((r) => r.room === room.roomId)!;
    expect(mine).toBeTruthy();
    expect(mine.map).toBe(DEFAULT_MAP_ID);
    expect(mine.players).toBe(1);
    expect(mine.tick.total).toBeGreaterThanOrEqual(5);
    expect(mine.tick.p95).toBeGreaterThan(0);
    expect(mine.tick.p95).toBeLessThan(50); // một tick của phòng gần như trống không thể dài hơn một nhịp
  });

  it("mỗi lần lưu hồ sơ đi qua hàng đợi ghi: đếm đủ, không còn lần nào treo, không có lần lỗi", async () => {
    const hub = WorldRoomClass.hub;
    const before = hub.writes.summary();
    const { room } = await join("Hang Doi Ghi");
    await room.leave(true); // lưu khi rời phòng
    rooms.length = 0;
    await waitFor(() => hub.writes.summary().started > before.started);
    await waitFor(() => hub.writes.summary().inflight === 0);
    const after = hub.writes.summary();
    expect(after.started).toBeGreaterThan(before.started);
    expect(after.failed).toBe(before.failed);
  });

  it("kho lưu trữ ném lỗi lúc lưu: lần ghi tính vào failed và hàng đợi không bị kẹt", async () => {
    const hub = WorldRoomClass.hub;
    const real = WorldRoomClass.players;
    const { room } = await join("Kho Loi"); // vào bằng kho thật (tạo hồ sơ), rồi mới làm hỏng kho
    let calls = 0;
    WorldRoomClass.players = {
      load: async () => null,
      save: async () => {
        calls++;
        throw new Error("đĩa đầy (giả)");
      },
      delete: async () => false,
    };
    try {
      vi.spyOn(console, "error").mockImplementation(() => {});
      const before = hub.writes.summary();
      await room.leave(true);
      rooms.length = 0;
      await waitFor(() => calls > 0);
      await waitFor(() => hub.writes.summary().inflight === 0);
      expect(hub.writes.summary().failed).toBeGreaterThan(before.failed);
    } finally {
      WorldRoomClass.players = real;
    }
  });
});

describe("túi đồ và đồ rơi", () => {
  it("vào game nhận túi trống 24 ô; /give chỉ gửi túi cho chủ túi", async () => {
    const a = await join();
    const b = await join();
    await waitFor(() => a.invs.length && b.invs.length);
    expect(a.invs[0].slots).toHaveLength(24);
    expect(a.invs[0].slots.every((x) => x === null)).toBe(true);
    const bCount = b.invs.length;
    a.room.send("chat", { text: "/give hoi_huyet_dan 3" });
    const got = await waitFor(() => a.invs.find((m) => m.gained));
    expect(got.gained).toEqual([{ itemId: "hoi_huyet_dan", qty: 3 }]);
    await sleep(100);
    expect(b.invs.length).toBe(bCount);
    expect(b.chat.some((m) => m.text.includes("/give"))).toBe(false);
  });

  it("thoát ra vào lại vẫn còn đồ", async () => {
    const name = "Tui Do";
    const a = await join(name);
    a.room.send("chat", { text: "/give nanh_soi 7" });
    await waitFor(() => a.invs.find((m) => m.gained));
    await leaveRoom(a);
    const again = await join(name);
    const inv = await waitFor(() => again.invs[0]);
    expect(inv.slots[0]).toEqual({ itemId: "nanh_soi", qty: 7 });
  });

  it("Linh thạch: vào phòng nhận wallet (mới = 0); chỉ chủ nhận; thoát ra vào lại vẫn còn", async () => {
    const name = "Co Tien";
    const a = await join(name);
    const other = await join();
    const first = await waitFor(() => a.wallets[0]);
    expect(first).toEqual({ coin: 0 });
    await sleep(150);
    expect(other.wallets.every((m) => m.coin === 0)).toBe(true); // mỗi người chỉ nhận ví của mình
    // Server cộng tiền (như khi hạ quái): chủ nhận wallet kèm gained, người khác không nhận gì thêm
    const before = other.wallets.length;
    changeCoin((serverRoom(a.room) as any).world, a.room.sessionId, 123);
    expect(await waitFor(() => a.wallets.find((m) => m.gained))).toEqual({
      coin: 123,
      gained: 123,
    });
    await sleep(150);
    expect(other.wallets.length).toBe(before);
    await leaveRoom(a);
    const again = await join(name);
    const w = await waitFor(() => again.wallets[0]);
    expect(w).toEqual({ coin: 123 });
  });

  it("Linh thạch trong file lưu bị hỏng (âm, chuỗi, quá lớn) được nạp an toàn, không làm sập phòng", async () => {
    const cases: [unknown, number][] = [
      [-5, 0],
      ["abc", 0],
      [null, 0],
      [1e15, COIN_CAP],
      [12.9, 12],
    ];
    for (const [i, [bad, expected]] of cases.entries()) {
      const name = `Tien Hong ${i}`;
      const a = await join(name);
      await leaveRoom(a);
      const file = readdirSync(dataDir)
        .filter((x) => x.endsWith(".json"))
        .find((f) => JSON.parse(readFileSync(path.join(dataDir, f), "utf8")).name === name)!;
      const full = path.join(dataDir, file);
      const j = JSON.parse(readFileSync(full, "utf8"));
      j.coin = bad;
      writeFileSync(full, JSON.stringify(j));
      const again = await join(name);
      const w = await waitFor(() => again.wallets[0]);
      expect(w.coin, `coin=${JSON.stringify(bad)}`).toBe(expected);
      expect(again.me()).toBeDefined();
    }
  });

  it("cửa hàng: Lão dược sư có nút Cửa hàng; mua đan trừ tiền, bán đồ lấy tiền; tin rác không sập phòng; vào lại còn đồ và tiền", async () => {
    const name = "Mua Ban";
    const a = await join(name);
    const duoc = NPC_BY_ID.duoc_su!;
    const sp = serverState(a.room).players.get(a.room.sessionId)!;
    sp.x = duoc.x;
    sp.y = duoc.y + 20;
    const w = (serverRoom(a.room) as any).world;
    changeCoin(w, a.room.sessionId, 100);
    await waitFor(() => a.wallets.find((m) => m.coin === 100));

    a.room.send("talk", { npcId: "duoc_su" });
    const dlg = await waitFor(() => a.dialogs.find((d) => d.npcId === "duoc_su"));
    expect(dlg.options.some((o) => o.action.kind === "shop")).toBe(true);

    // Mua 2 hồi huyết đan
    const price = buyPrice("hoi_huyet_dan");
    a.room.send("buy", { npcId: "duoc_su", itemId: "hoi_huyet_dan", qty: 2 });
    const bought = await waitFor(() =>
      a.invs.find((m) => m.gained?.[0]?.itemId === "hoi_huyet_dan"),
    );
    expect(bought.gained).toEqual([{ itemId: "hoi_huyet_dan", qty: 2 }]);
    const afterBuy = await waitFor(() => a.wallets.find((m) => m.coin === 100 - 2 * price));
    expect(afterBuy.gained).toBe(-2 * price);

    // Tin rác: không làm sập phòng, không đổi gì
    const junk: unknown[] = [
      { npcId: "duoc_su", itemId: "tu_khi_dan", qty: 1 },
      { npcId: "duoc_su", itemId: "hoi_huyet_dan", qty: -5 },
      { npcId: "duoc_su", itemId: "hoi_huyet_dan", qty: "9" },
      { npcId: "constructor", itemId: "hoi_huyet_dan", qty: 1 },
      { npcId: 5, itemId: {}, qty: [] },
      "mua",
      null,
    ];
    for (const m of junk) a.room.send("buy", m);
    for (const m of junk) a.room.send("sell", m);
    await sleep(300);
    expect(a.me()).toBeDefined();
    expect((serverRoom(a.room) as any).world.ctrl.get(a.room.sessionId)!.coin).toBe(
      100 - 2 * price,
    );

    // Bán 1 hồi huyết đan (ô đầu tiên của túi)
    a.room.send("sell", { npcId: "duoc_su", slot: 0, qty: 1 });
    await waitFor(() => a.wallets.find((m) => m.gained === sellPrice("hoi_huyet_dan")));
    const expectedCoin = 100 - 2 * price + sellPrice("hoi_huyet_dan");
    expect((serverRoom(a.room) as any).world.ctrl.get(a.room.sessionId)!.coin).toBe(expectedCoin);

    // Thoát ra vào lại: còn 1 đan và đúng số tiền
    await leaveRoom(a);
    const again = await join(name);
    expect((await waitFor(() => again.wallets[0])).coin).toBe(expectedCoin);
    const inv = await waitFor(() => again.invs[0]);
    expect(inv.slots[0]).toEqual({ itemId: "hoi_huyet_dan", qty: 1 });
  });

  it("giết quái thì nhận Linh thạch qua tin wallet (chỉ người hạ quái), lưu được khi thoát", async () => {
    const name = "San Tien";
    const a = await join(name);
    const other = await join();
    await waitFor(() => a.wallets[0]);
    const st = serverState(a.room);
    const sr = serverRoom(a.room) as any;
    const p = st.players.get(a.room.sessionId)!;
    const [mid, mon] = [...st.monsters.entries()].find(([, m]) => m.kind === "tho")!;
    mon.x = p.x + 20;
    mon.y = p.y;
    mon.hp = 1;
    sr.world.mctrl.get(mid).homeX = mon.x;
    sr.world.mctrl.get(mid).homeY = mon.y;
    const before = other.wallets.length;
    vi.spyOn(Math, "random").mockReturnValue(0); // rơi chắc chắn, mức tối thiểu
    a.room.send("attack", { angle: 0 });
    const got = await waitFor(() => a.wallets.find((m) => m.gained));
    vi.restoreAllMocks();
    expect(got).toEqual({ coin: COIN_DROPS.tho!.min, gained: COIN_DROPS.tho!.min });
    await sleep(150);
    expect(other.wallets.length).toBe(before); // người không góp sát thương không nhận gì
    await leaveRoom(a);
    const again = await join(name);
    expect((await waitFor(() => again.wallets[0])).coin).toBe(COIN_DROPS.tho!.min);
  });

  it("giết quái thì đồ rơi hiện trong state; nhặt được, dùng được", async () => {
    const { room, me, invs } = await join();
    await waitFor(() => invs.length);
    const st = serverState(room);
    const sr = serverRoom(room) as any;
    const p = st.players.get(room.sessionId)!;
    // Dời ra khỏi trấn để quái không bị kẹt, đặt một con Linh Thố máu 1 ngay trước mặt
    const [mid, mon] = [...st.monsters.entries()].find(([, m]) => m.kind === "tho")!;
    mon.x = p.x + 20;
    mon.y = p.y;
    mon.hp = 1;
    sr.world.mctrl.get(mid).homeX = mon.x;
    sr.world.mctrl.get(mid).homeY = mon.y;
    // Phòng thế giới dùng chung giữa các test: bỏ qua đồ rơi còn sót từ test trước
    const old = new Set(st.loot.keys());
    vi.spyOn(Math, "random").mockReturnValue(0); // không bạo kích, rơi đủ đồ
    room.send("attack", { angle: 0 });
    const loot = await waitFor(() => {
      const fresh = ([...(room.state as any).loot.entries()] as [string, any][]).filter(
        ([id]) => !old.has(id),
      );
      return fresh.length >= 2 && fresh;
    });
    vi.restoreAllMocks();
    expect(loot.every(([, l]) => l.owner === room.sessionId)).toBe(true);
    for (const [id] of loot) room.send("pickup", { lootId: id });
    const inv = await waitFor(() => {
      const last = invs.at(-1)!;
      return last.slots.filter(Boolean).length >= 2 && last;
    });
    expect(inv.slots.map((s) => s?.itemId)).toContain("hoi_huyet_dan");
    await waitFor(() => loot.every(([id]) => !(room.state as any).loot.has(id)));
    const slot = inv.slots.findIndex((s) => s?.itemId === "hoi_huyet_dan");
    p.hp = 10;
    room.send("useItem", { slot });
    await waitFor(() => me().hp > 10);
    await waitFor(() => invs.at(-1)!.cd.hoi_huyet_dan > 0);
  });
});

describe("nhiệm vụ và NPC", () => {
  /** Dịch chuyển người chơi tới cạnh NPC (phía server) */
  function standAt(room: Room, npcId: string) {
    const p = serverState(room).players.get(room.sessionId)!;
    p.x = NPC_BY_ID[npcId].x + 10;
    p.y = NPC_BY_ID[npcId].y;
  }

  it("vào game nhận sổ nhiệm vụ; nói chuyện, nhận, làm và trả nhiệm vụ; trả hai lần chỉ thưởng một lần", async () => {
    const { room, quests, dialogs, invs, me } = await join();
    const rewards: any[] = []; // tin `questReward` (mục 66): bảng thưởng THẬT khi trả
    room.onMessage("questReward", (m) => rewards.push(m));
    await waitFor(() => quests.length);
    expect(quests[0]).toEqual({ active: [], done: [], dailyDone: [] });

    standAt(room, "truong_tran");
    room.send("talk", { npcId: "truong_tran" });
    const d = await waitFor(() => dialogs.at(-1));
    expect(d.options[0].action).toEqual({ kind: "accept", questId: "nhap_the" });

    room.send("questAccept", { questId: "nhap_the" });
    await waitFor(() => quests.at(-1)!.active.length === 1);

    standAt(room, "duoc_su");
    room.send("talk", { npcId: "duoc_su" });
    await waitFor(() => quests.at(-1)!.active[0]?.step === 1);

    standAt(room, "truong_tran");
    room.send("questTurnIn", { questId: "nhap_the" });
    room.send("questTurnIn", { questId: "nhap_the" });
    await waitFor(() => quests.at(-1)!.done.includes("nhap_the"));
    await sleep(150);
    expect(me().exp).toBe(QUEST_BY_ID.nhap_the.rewards.exp);
    const pills = invs.at(-1)!.slots.filter((s) => s?.itemId === "hoi_huyet_dan");
    expect(pills.reduce((n, s) => n + s!.qty, 0)).toBe(3);
    // Trả hai lần chỉ có MỘT tin thưởng, số khớp tu vi / túi đã thấy ở trên
    expect(rewards).toEqual([
      {
        questId: "nhap_the",
        exp: QUEST_BY_ID.nhap_the.rewards.exp,
        coin: 0,
        items: [{ itemId: "hoi_huyet_dan", qty: 3 }],
      },
    ]);
  });

  it("thoát ra vào lại vẫn giữ tiến độ nhiệm vụ", async () => {
    const name = "So Nhiem Vu";
    const a = await join(name);
    standAt(a.room, "truong_tran");
    a.room.send("questAccept", { questId: "nhap_the" });
    await waitFor(() => a.quests.at(-1)?.active.length === 1);
    await leaveRoom(a);
    const again = await join(name);
    const q = await waitFor(() => again.quests[0]);
    expect(q.active).toEqual([{ id: "nhap_the", step: 0, count: 0 }]);
  });

  it("đứng xa NPC thì không nhận hộp thoại", async () => {
    const { room, dialogs } = await join();
    const p = serverState(room).players.get(room.sessionId)!;
    p.x = NPC_BY_ID.tho_ren.x + 200;
    p.y = NPC_BY_ID.tho_ren.y;
    room.send("talk", { npcId: "tho_ren" });
    await sleep(200);
    expect(dialogs).toHaveLength(0);
  });
});

describe("bảo mật", () => {
  it("dữ liệu rác và loại tin nhắn lạ không làm sập phòng, không sinh đồ", async () => {
    const a = await join();
    const b = await join();
    const types = [
      "input",
      "attack",
      "skill",
      "meditate",
      "chat",
      "useItem",
      "pickup",
      "dropItem",
      "talk",
      "questAccept",
      "questTurnIn",
      "questAbandon",
      "trade",
      "khong_co",
      "__proto__",
      "constructor",
      "toString",
    ];
    const junk = [
      null,
      0,
      "x",
      [],
      { slot: -1 },
      { npcId: "constructor" },
      { questId: "__proto__" },
    ];
    for (const t of types) for (const j of junk) a.room.send(t, j);
    await sleep(300);
    expect(a.room.connection.isOpen).toBe(true);
    expect(a.invs.at(-1)!.slots.every((s) => s === null)).toBe(true);
    expect(a.dialogs).toHaveLength(0);
    // Phòng vẫn chạy: người khác vẫn chat được
    b.room.send("chat", { text: "còn sống" });
    await waitFor(() => a.chat.find((m) => m.text === "còn sống"));
  });

  it("tin rác bơm vào MỌI loại tin đã đăng ký (lấy từ phòng, không liệt kê tay): không sập, state hợp lệ, không sinh đồ / tiền", async () => {
    const a = await join();
    const b = await join();
    const sr = serverRoom(a.room) as any;
    // Danh sách loại tin lấy thẳng từ phòng: tin mới thêm sau này tự được kiểm, không phải nhớ sửa test
    const types = Object.keys(sr.onMessageHandlers).filter((t) => t !== "*" && !t.startsWith("__"));
    expect(types.length).toBeGreaterThanOrEqual(24); // phòng không đổi cách lưu handler khiến test chạy rỗng
    for (const t of [
      "input",
      "chat",
      "useItem",
      "equip",
      "craft",
      "buy",
      "sell",
      "partyInvite",
      "breakthrough",
    ]) {
      expect(types, t).toContain(t);
    }

    // Đứng cạnh Lão dược sư với ít tiền và đồ để tin rác chạm tới tận logic mua / bán / đổi, không chỉ bị chặn ở cổng
    const duoc = NPC_BY_ID.duoc_su!;
    const sp = serverState(a.room).players.get(a.room.sessionId)!;
    sp.x = duoc.x;
    sp.y = duoc.y + 20;
    const ctrl = sr.world.ctrl.get(a.room.sessionId);
    ctrl.coin = 1000;
    ctrl.inv[0] = { itemId: "long_tho", qty: 5 };
    const lootBefore = serverState(a.room).loot.size;

    // Một đối tượng có MỌI tên trường mà các tin dùng, cùng nhận một giá trị xấu: mỗi handler gặp giá trị xấu ở trường của nó.
    // (Không dùng 0 và 1: slot / qty hợp lệ sẽ làm dropItem vứt đồ thật.)
    const FIELDS = [
      "slot",
      "qty",
      "npcId",
      "itemId",
      "questId",
      "tradeId",
      "recipeId",
      "lootId",
      "name",
      "from",
      "text",
      "angle",
      "dx",
      "dy",
      "seq",
      "x",
      "y",
      "on",
    ];
    const BAD: unknown[] = [
      -1,
      1e308,
      NaN,
      Infinity,
      -Infinity,
      1.5,
      1e9,
      "",
      "x",
      "9",
      "__proto__",
      "constructor",
      "x".repeat(120),
      [],
      {},
      null,
      true,
      false,
    ];
    const uniform = BAD.map((v) => Object.fromEntries(FIELDS.map((f) => [f, v])));
    // Bộ thứ hai "gần hợp lệ": đúng NPC và vật phẩm của cửa hàng, mọi trường còn lại xấu, để mua / bán / nói chuyện
    // đi qua cổng kiểm NPC và hàng bán rồi mới gặp số lượng, ô túi xấu (chạm tới tận logic, không chỉ bị chặn ở cổng).
    const nearValid = uniform.map((u) => ({ ...u, npcId: "duoc_su", itemId: "hoi_huyet_dan" }));
    let deep: any = { slot: -1 };
    for (let i = 0; i < 30; i++) deep = { slot: -1, npcId: "duoc_su", next: deep };
    const proto = JSON.parse(
      '{"__proto__":{"polluted":1},"constructor":{"prototype":{"polluted":1}}}',
    );
    const junk: unknown[] = [
      null,
      "x",
      12,
      [],
      [1, 2, 3],
      {},
      deep,
      proto,
      ...uniform,
      ...nearValid,
    ];

    // Chia đợt <= 6 tin mỗi loại, nghỉ giữa các đợt cho giới hạn tần suất của từng loại tin hồi lại. Đợt 12 tin (bản cũ) làm mỗi đợt bị BỎ ~80-100 tin (loại có
    // burst nhỏ: ambush.* 4, titleSet / achievementsGet / worldBossGet 3, chat 5, boardsGet / ping 6...) trong khi quỹ "tha thứ" ABUSE chỉ 200 và hồi 30 / giây:
    // quỹ thấp nhất đo được chỉ 7,5 / 200 NGAY CẢ khi máy rảnh, nên chỉ cần vòng lặp sự kiện trễ (test và máy chủ chung một luồng) làm hai đợt tới CÙNG LÚC là
    // `RateLimiter` ngắt kết nối (chập chờn #1215, A tái hiện ở `isOpen`). Đợt 6 tin bỏ ~30 tin mỗi đợt, đủ hồi trong 1,5 giây, quỹ không cạn.
    const WAVE = 6;
    for (let i = 0; i < junk.length; i += WAVE) {
      const wave = junk.slice(i, i + WAVE);
      for (const t of types) for (const j of wave) a.room.send(t, j);
      // MỘT lần KHÔNG nghỉ (đợt 2 và 3 tới máy chủ gần như cùng lúc) = mô phỏng vòng lặp sự kiện trễ lúc máy tải: phải vẫn không bị ngắt kết nối
      if (i !== WAVE) await sleep(1500);
    }

    expect(a.room.connection.isOpen).toBe(true);
    // Không ai tự nhiên có thêm đồ hay tiền, không ai mất đồ / tiền vì tin rác
    expect(ctrl.coin).toBe(1000);
    expect(ctrl.inv[0]).toEqual({ itemId: "long_tho", qty: 5 });
    expect(ctrl.inv.slice(1).every((x: unknown) => x === null)).toBe(true);
    expect(serverState(a.room).loot.size).toBe(lootBefore);
    // Mọi giá trị trong state vẫn là số hữu hạn
    const st = serverState(a.room);
    st.players.forEach((p) => {
      for (const k of ["x", "y", "hp", "maxHp", "mp", "maxMp", "exp", "expMax"] as const) {
        expect(Number.isFinite((p as any)[k]), `${p.name}.${k}`).toBe(true);
      }
      expect(p.hp).toBeGreaterThanOrEqual(0);
      expect(p.hp).toBeLessThanOrEqual(p.maxHp);
    });
    st.monsters.forEach((m) => {
      expect(Number.isFinite(m.x) && Number.isFinite(m.y) && Number.isFinite(m.hp)).toBe(true);
    });
    // Không bị "ô nhiễm prototype"
    expect(({} as any).polluted).toBeUndefined();
    expect(Object.keys(Object.prototype)).toEqual([]);
    // Phòng vẫn phục vụ người khác
    b.room.send("chat", { text: "còn sống sau tin rác" });
    await waitFor(() => a.chat.find((m) => m.text === "còn sống sau tin rác"));
  }, 40_000); // 8 đợt x 1,5 giây nghỉ ~12 giây khi máy rảnh; hạn 20 giây cũ chỉ dư 8 giây khi máy tải

  it("spam tin nhắn liên tục thì bị ngắt kết nối", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const a = await join();
    let code = 0;
    a.room.onLeave((c) => (code = c));
    for (let i = 0; i < 400; i++) a.room.send("talk", { npcId: "truong_tran" });
    await waitFor(() => code);
    expect(code).toBe(4429);
    expect(warn).toHaveBeenCalled();
  });

  it("lỗi trong một tin nhắn được ghi log, phòng vẫn chạy", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const a = await join();
    const b = await join();
    // Làm hỏng dữ liệu riêng của a để useItem ném lỗi
    (serverRoom(a.room) as any).world.ctrl.get(a.room.sessionId).inv = null;
    a.room.send("useItem", { slot: 0 });
    await waitFor(() => error.mock.calls.length > 0);
    b.room.send("chat", { text: "vẫn chạy" });
    await waitFor(() => b.chat.find((m) => m.text === "vẫn chạy"));
    expect(String(error.mock.calls[0][0])).toContain("onMessage");
  });

  it("không gửi túi đồ / nhiệm vụ / hộp thoại của người này cho người khác", async () => {
    const a = await join();
    const b = await join();
    const before = { invs: b.invs.length, quests: b.quests.length, dialogs: b.dialogs.length };
    a.room.send("chat", { text: "/give nanh_soi 3" });
    const p = serverState(a.room).players.get(a.room.sessionId)!;
    p.x = NPC_BY_ID.truong_tran.x + 10;
    p.y = NPC_BY_ID.truong_tran.y;
    a.room.send("talk", { npcId: "truong_tran" });
    await waitFor(() => a.dialogs.length > 0);
    await sleep(100);
    expect({ invs: b.invs.length, quests: b.quests.length, dialogs: b.dialogs.length }).toEqual(
      before,
    );
    // State chung không có trường riêng tư
    const pub = Object.keys(serverState(a.room).players.get(a.room.sessionId)!.toJSON());
    for (const k of ["inv", "inventory", "quests", "secret", "secretHash"])
      expect(pub).not.toContain(k);
  });
});

describe("trang bị và rèn đồ", () => {
  it("rèn ở Thợ rèn, mặc vào: người khác thấy trong state; thoát ra vào lại vẫn mặc", async () => {
    const name = "Tho Ren Thu";
    const a = await join(name);
    const b = await join();
    const p = serverState(a.room).players.get(a.room.sessionId)!;
    p.realm = 1;
    p.x = NPC_BY_ID.tho_ren.x + 10;
    p.y = NPC_BY_ID.tho_ren.y;
    a.room.send("chat", { text: "/give nanh_soi 8" });
    a.room.send("chat", { text: "/give long_tho 4" });
    await waitFor(() => a.invs.at(-1)?.slots.some((s) => s?.itemId === "long_tho"));
    a.room.send("craft", { recipeId: "ren_lang_nha_kiem" });
    const inv = await waitFor(() =>
      a.invs.find((m) => m.gained?.some((g) => g.itemId === "lang_nha_kiem")),
    );
    const slot = inv.slots.findIndex((s) => s?.itemId === "lang_nha_kiem");
    a.room.send("equip", { slot });
    // b nhìn thấy a đang cầm kiếm
    await waitFor(
      () => (b.room.state as any).players.get(a.room.sessionId)?.weapon === "lang_nha_kiem",
    );
    await leaveRoom(a);
    const again = await join(name);
    expect(again.me().weapon).toBe("lang_nha_kiem");
  });

  it("ô riêng (M7.4): mặc hài thật qua server, chỉ CHỦ thấy, chỉ số cộng; pháp bảo bị từ chối trước Kim Đan; thoát ra vào lại vẫn mặc (nạp từ file lưu)", async () => {
    injectOwnerItems();
    try {
      const name = "O Rieng Thu";
      const a = await join(name);
      const b = await join();
      await waitFor(() => (b.room.state as any).players.has(a.room.sessionId));
      const hp0 = a.me().maxHp;
      a.room.send("chat", { text: "/give t_o_boots 1" });
      a.room.send("chat", { text: "/give t_o_treasure 1" });
      await waitFor(() => a.invs.at(-1)?.slots.some((s) => s?.itemId === "t_o_treasure"));
      const inv = a.invs.at(-1)!;
      // Pháp bảo trước Kim Đan: từ chối, món vẫn trong túi
      const tSlot = inv.slots.findIndex((s) => s?.itemId === "t_o_treasure");
      a.room.send("equip", { slot: tSlot });
      await waitFor(() =>
        a.toasts.some((t) => t.text.includes("Pháp bảo") && t.text.includes("Kim Đan")),
      );
      expect(a.me().treasure ?? "").toBe("");
      // Hài: mặc được
      const bSlot = inv.slots.findIndex((s) => s?.itemId === "t_o_boots");
      a.room.send("equip", { slot: bSlot });
      await waitFor(() => a.me().boots === "t_o_boots");
      await waitFor(() => a.me().maxHp === hp0 + 37);
      // Người khác KHÔNG nhận ô riêng của chủ (kể cả sau khi đổi)
      await sleep(150);
      expect((b.room.state as any).players.get(a.room.sessionId).boots).toBeUndefined();
      // Ép pháp bảo vào ô CHƯA MỞ (như file sửa tay / lỗi): lưu xong nạp lại thì bị bỏ, hài vẫn còn
      (serverState(a.room).players.get(a.room.sessionId) as any).treasure = "t_o_treasure";
      // Thoát ra vào lại: nạp từ file lưu, vẫn mặc và chỉ số còn
      await leaveRoom(a);
      const again = await join(name);
      expect(again.me().boots).toBe("t_o_boots");
      expect(again.me().maxHp).toBe(hp0 + 37);
      expect(again.me().treasure ?? "").toBe(""); // ô chưa mở ở cảnh giới này: không nạp, không cộng chỉ số
    } finally {
      removeOwnerItems();
    }
  });
});

describe("vùng nhìn (StateView)", () => {
  /** Đặt người chơi ở vị trí mới ngay trên server (bỏ qua di chuyển) */
  function teleport(room: Room, x: number, y: number) {
    const p = serverState(room).players.get(room.sessionId)!;
    p.x = x;
    p.y = y;
  }
  const FAR = { x: 220, y: 220 }; // cách trấn ~1900 px, xa hơn VIEW_EXIT
  const players = (room: Room) => (room.state as any).players as Map<string, any>;

  it("chỉ thấy người ở gần; ra xa thì mất, lại gần thì thấy lại; online luôn là tổng số", async () => {
    const a = await join();
    const b = await join();
    // Cùng ở trong trấn: thấy nhau
    await waitFor(() => players(a.room).has(b.room.sessionId));
    await waitFor(() => players(b.room).has(a.room.sessionId));

    // b đi ra xa: a không còn thấy b, nhưng vẫn thấy mình; online vẫn là 2
    const removed: string[] = [];
    getStateCallbacks(a.room)(a.room.state as any).players.onRemove((_: unknown, id: string) =>
      removed.push(id),
    );
    teleport(b.room, FAR.x, FAR.y);
    await waitFor(() => !players(a.room).has(b.room.sessionId));
    expect(removed).toContain(b.room.sessionId);
    expect(players(a.room).has(a.room.sessionId)).toBe(true);
    expect(players(b.room).has(a.room.sessionId)).toBe(false);
    await waitFor(() => (a.room.state as any).online === 2 && (b.room.state as any).online === 2);

    // b quay lại gần: thấy nhau trở lại, đủ dữ liệu
    teleport(b.room, TOWN_PX.x + 100, TOWN_PX.y);
    const seen = await waitFor(() => players(a.room).get(b.room.sessionId));
    expect(seen.name).toBe(b.name);
    // px, py được ghi theo nhịp (≤ POS_SYNC_EVERY_TICKS tick): chờ hội tụ về vị trí mới
    await waitFor(() => seen.px === Math.round(TOWN_PX.x + 100));
    expect(seen.py).toBe(Math.round(TOWN_PX.y));

    // b thoát: online giảm, a không còn thấy b
    await b.room.leave(true);
    rooms.splice(rooms.indexOf(b.room), 1);
    await waitFor(() => (a.room.state as any).online === 1);
    expect(players(a.room).has(b.room.sessionId)).toBe(false);
  });

  it("quái và đồ rơi cũng theo vùng nhìn; quái chết thì biến khỏi màn hình người đang thấy", async () => {
    const a = await join();
    const sr = serverRoom(a.room);
    // Một con quái ở xa, một con ngay cạnh
    const mons = [...sr.state.monsters.entries()];
    const [farId, farM] = mons.reduce((best, cur) =>
      Math.hypot(cur[1].x - TOWN_PX.x, cur[1].y - TOWN_PX.y) >
      Math.hypot(best[1].x - TOWN_PX.x, best[1].y - TOWN_PX.y)
        ? cur
        : best,
    );
    expect(Math.hypot(farM.x - TOWN_PX.x, farM.y - TOWN_PX.y)).toBeGreaterThan(1400);
    const near = mons.find(([, m]) => Math.hypot(m.x - TOWN_PX.x, m.y - TOWN_PX.y) < 900);
    expect(near).toBeTruthy();
    const monsters = (a.room.state as any).monsters as Map<string, any>;
    await waitFor(() => monsters.has(near![0]));
    expect(monsters.has(farId)).toBe(false);
    expect(monsters.size).toBeLessThan(sr.state.monsters.size);

    // Quái gần bị xoá khỏi state (như lúc chết): client nhận onRemove
    sr.state.monsters.delete(near![0]);
    await waitFor(() => !monsters.has(near![0]));
  });

  it("lastSeq chỉ gửi cho chủ nhân vật, người khác không nhận", async () => {
    const a = await join();
    const b = await join();
    await waitFor(() => players(b.room).has(a.room.sessionId));
    a.room.send("input", { seq: 7, dx: 1, dy: 0 });
    await waitFor(() => a.me().lastSeq === 7);
    await sleep(150);
    expect(players(b.room).get(a.room.sessionId).lastSeq).toBeUndefined(); // trường không hề đến client b
    expect(players(b.room).get(a.room.sessionId).px).toBeGreaterThan(0); // vẫn thấy vị trí (px, py công khai)
  });

  it("fx chỉ gửi cho người ở gần: người ở xa không nhận, người đứng cạnh và chính mình thì có", async () => {
    const a = await join();
    const near = await join();
    const far = await join();
    teleport(far.room, FAR.x, FAR.y);
    const got = (room: Room) => {
      const kinds: { kind: string; by: string }[] = [];
      room.onMessage("fx", (m: { kind: string; by: string }) => kinds.push(m));
      return kinds;
    };
    const aGot = got(a.room);
    const nearGot = got(near.room);
    const farGot = got(far.room);
    // chờ server xử lý vị trí mới của "far" (đã ra ngoài vùng nhìn) rồi mới chém
    await waitFor(() => !players(near.room).has(far.room.sessionId));
    a.room.send("attack", { angle: 0 });
    // Hai gói đi hai socket khác nhau nên có thể về lệch thứ tự: chờ cả hai thay vì kiểm ngay
    const slashOfA = (m: { kind: string; by: string }) =>
      m.kind === "slash" && m.by === a.room.sessionId;
    await waitFor(() => nearGot.some(slashOfA));
    await waitFor(() => aGot.some(slashOfA)); // chính mình vẫn nhận
    await sleep(200);
    // Các test dùng chung một phòng thế giới: quái có thể đánh người đứng ở góc bản đồ và gửi fx của chính nó,
    // nên chỉ kiểm tin do `a` gây ra (không dùng toEqual([]) trên mọi tin)
    expect(farGot.filter((m) => m.by === a.room.sessionId)).toEqual([]);
  });

  it("người khác nhận px, py làm tròn; x, y thật chỉ đến chủ và không bị gửi tiếp khi đổi (#80)", async () => {
    const a = await join();
    const b = await join();
    await waitFor(() => players(b.room).has(a.room.sessionId));
    // Lần vào tầm đầu: người khác không có x, y thật
    expect(players(b.room).get(a.room.sessionId).x).toBeUndefined();
    expect(players(b.room).get(a.room.sessionId).y).toBeUndefined();
    // Đặt vị trí thật có phần lẻ: chủ thấy đúng số thực, người khác thấy số nguyên làm tròn
    const sp = serverState(a.room).players.get(a.room.sessionId)!;
    sp.x = TOWN_PX.x + 60.6;
    sp.y = TOWN_PX.y + 20.4;
    // Chờ CẢ px lẫn py: chỗ vào ngẫu nhiên trong trấn có xác suất nhỏ (~0.5%) trùng đúng px đích, nếu chỉ chờ px
    // thì điều kiện đúng ngay từ đầu và py vẫn là số cũ (flake đã gặp ở CI)
    await waitFor(() => {
      const o = players(b.room).get(a.room.sessionId);
      return o.px === Math.round(TOWN_PX.x + 60.6) && o.py === Math.round(TOWN_PX.y + 20.4);
    });
    expect(a.me().x).toBeCloseTo(TOWN_PX.x + 60.6, 1);
    expect(a.me().y).toBeCloseTo(TOWN_PX.y + 20.4, 1);
    // Đi xa rồi lại gần: schema gửi kèm trường có thẻ MỘT lần khi thêm lại vào view, nhưng các lần đổi sau vẫn bị lọc.
    // Điều ta cần giữ: x, y của người khác không chạy theo (chỉ px, py chạy theo).
    teleport(a.room, FAR.x, FAR.y);
    await waitFor(() => !players(b.room).has(a.room.sessionId));
    teleport(a.room, TOWN_PX.x + 100, TOWN_PX.y);
    const again = await waitFor(() => players(b.room).get(a.room.sessionId));
    sp.x = TOWN_PX.x + 150;
    await waitFor(() => again.px === Math.round(TOWN_PX.x + 150));
    await sleep(120);
    if (again.x !== undefined) expect(again.x).not.toBeCloseTo(TOWN_PX.x + 150, 0);
  });

  it("ba ô trang bị riêng (hài, ngọc bội, pháp bảo, M7.4): chủ nhận, người khác KHÔNG nhận trường nào, kể cả khi đổi sau đó", async () => {
    const a = await join();
    const b = await join();
    await waitFor(() => players(b.room).has(a.room.sessionId));
    // Người khác không có ba trường ngay từ lần vào tầm đầu
    for (const k of ["boots", "jade", "treasure"]) {
      expect(players(b.room).get(a.room.sessionId)[k]).toBeUndefined();
      expect(a.me()[k] === "" || a.me()[k] === undefined).toBe(true);
    }
    const sp = serverState(a.room).players.get(a.room.sessionId)! as any;
    sp.boots = "giay_thu";
    sp.jade = "ngoc_thu";
    sp.treasure = "phap_bao_thu";
    // Chủ nhận cả ba
    await waitFor(
      () =>
        a.me().boots === "giay_thu" &&
        a.me().jade === "ngoc_thu" &&
        a.me().treasure === "phap_bao_thu",
    );
    // Chờ một thay đổi công khai tới b (px đổi) để chắc patch đã qua người khác, rồi khẳng định vẫn không có ba trường
    sp.x = TOWN_PX.x + 77.4;
    sp.y = TOWN_PX.y + 12.6;
    await waitFor(() => players(b.room).get(a.room.sessionId).px === Math.round(TOWN_PX.x + 77.4));
    await sleep(120);
    for (const k of ["boots", "jade", "treasure"]) {
      expect(players(b.room).get(a.room.sessionId)[k]).toBeUndefined();
    }
  });
});

describe("tổ đội", () => {
  /** Thu thập tin `party` / `partyInvited` mà một client nhận được */
  function listen(room: Room) {
    const parties: PartyMsg[] = [];
    const invited: PartyInvitedMsg[] = [];
    room.onMessage("party", (m: PartyMsg) => parties.push(m));
    room.onMessage("partyInvited", (m: PartyInvitedMsg) => invited.push(m));
    return { parties, invited };
  }

  it("mời, nhận, nhận đội hình mỗi giây; /p chỉ tới đội; người ngoài không nhận gì; rời phòng thì rời đội", async () => {
    const a = await join();
    const b = await join();
    const outsider = await join();
    const la = listen(a.room);
    const lb = listen(b.room);
    const lo = listen(outsider.room);

    a.room.send("partyInvite", { name: b.name });
    const inv = await waitFor(() => lb.invited[0]);
    expect(inv).toEqual({ from: a.name, ttlMs: PARTY_INVITE_TTL_MS });
    b.room.send("partyAccept", { from: a.name });
    const first = await waitFor(() => la.parties.find((m) => m.members.length === 2));
    expect(first.leader).toBe(a.name);
    expect(first.members.map((m) => m.name)).toEqual([a.name, b.name]);
    await waitFor(() => lb.parties.some((m) => m.members.length === 2));

    // Đội hình được gửi lại định kỳ (máu, vị trí thay đổi)
    const n = la.parties.length;
    await waitFor(() => la.parties.length > n, PARTY_SNAPSHOT_MS * 3);

    // Chat đội: chỉ a và b nhận, có channel; người ngoài không nhận
    b.room.send("chat", { text: "/p đi săn Hôi Lang" });
    await waitFor(() => a.chat.some((m) => m.channel === "party"));
    await waitFor(() => b.chat.some((m) => m.channel === "party"));
    expect(a.chat.find((m) => m.channel === "party")).toMatchObject({
      from: b.name,
      text: "đi săn Hôi Lang",
    });
    await sleep(150);
    expect(outsider.chat.some((m) => m.text.includes("Hôi Lang"))).toBe(false);
    expect(lo.parties).toEqual([]);
    expect(lo.invited).toEqual([]);

    // b thoát phòng: a không còn đội (còn một mình thì giải tán)
    await b.room.leave(true);
    rooms.splice(rooms.indexOf(b.room), 1);
    await waitFor(() => la.parties.at(-1)?.members.length === 0);
    expect(la.parties.at(-1)).toEqual({ leader: "", members: [] });
  });

  it("tin tổ đội rác (kiểu sai, tên quá dài, spam lời mời) không làm sập phòng, không lập đội", async () => {
    const a = await join();
    const b = await join();
    const lb = listen(b.room);
    const junk: unknown[] = [
      null,
      42,
      "x",
      [],
      { name: 42 },
      { name: "x".repeat(1000) },
      { from: {} },
    ];
    for (const m of junk) {
      a.room.send("partyInvite", m);
      a.room.send("partyAccept", m);
      a.room.send("partyDecline", m);
      a.room.send("partyKick", m);
    }
    a.room.send("partyLeave");
    // spam lời mời hợp lệ: hồi chiêu giữ lại đúng một lời mời
    for (let i = 0; i < 5; i++) a.room.send("partyInvite", { name: b.name });
    await waitFor(() => lb.invited.length >= 1);
    await sleep(250);
    expect(lb.invited).toHaveLength(1);
    expect(serverRoom(a.room).state.players.size).toBeGreaterThanOrEqual(2);
    // phòng vẫn chạy: b vẫn nhận / đi lại được
    b.room.send("input", { seq: 1, dx: 1, dy: 0 });
    await waitFor(() => b.me().lastSeq === 1);
  });
});

describe("nhiều bản đồ: mỗi bản đồ một phòng (M3 bước 1)", () => {
  /** Lỗi vào phòng của colyseus.js: mã + thông điệp như client thật nhận được */
  async function joinError(name: string, secret: string, roomName: string, extra = {}) {
    const client = new Client(`ws://localhost:${PORT}`);
    try {
      await client.joinOrCreate(roomName, { name, secret, ...extra });
    } catch (e: any) {
      return { code: e.code as number, message: String(e.message) };
    }
    throw new Error("Đáng ra phải bị từ chối");
  }
  const saveFileOf = (name: string) => {
    const f = readdirSync(dataDir)
      .filter((x) => x.endsWith(".json"))
      .find((x) => JSON.parse(readFileSync(path.join(dataDir, x), "utf8")).name === name);
    return f ? path.join(dataDir, f) : undefined;
  };
  /** Tạo nhân vật rồi sửa file lưu như thể đã đi qua cổng / file hỏng */
  async function seedSave(name: string, patch: Record<string, unknown>) {
    const a = await join(name);
    await a.room.leave(true);
    rooms.splice(rooms.indexOf(a.room), 1);
    await sleep(200);
    const full = saveFileOf(name)!;
    writeFileSync(full, JSON.stringify({ ...JSON.parse(readFileSync(full, "utf8")), ...patch }));
    return full;
  }
  const cap = (id: string) => Object.values(getMap(id)!.monsterCap).reduce((a, b) => a + b, 0);
  /** Số phòng thế giới đang có, mọi bản đồ */
  const rooms_ = async () =>
    (await Promise.all(MAPS.map((m) => matchMaker.query({ name: roomNameOf(m.id) })))).flat()
      .length;

  it("nhân vật mới vào phòng của bản đồ khác bị đưa về bản đồ mặc định, không tạo file lưu", async () => {
    const name = "Lac Duong";
    const e = await joinError(name, secretOf(name), roomNameOf(HAC_PHONG_ID));
    expect(e.code).toBe(JOIN_WRONG_MAP);
    expect(parseWrongMap(e.code, e.message)).toBe(DEFAULT_MAP_ID);
    expect(saveFileOf(name)).toBeUndefined();
  });

  it("hồ sơ hỏng (realm / tier / exp âm, thiếu, rác): vẫn vào được phòng với giá trị hợp lệ, không ném TypeError ở onAuth / onJoin", async () => {
    // Trước đây `Math.min(save.realm, ...)` không chặn dưới / NaN nên `REALMS[realm].tiers` ném TypeError: người chơi kẹt không vào được
    const cases: Array<[string, Record<string, unknown>]> = [
      ["Hong Am", { realm: -3, tier: -1, exp: -50 }],
      ["Hong Rac", { realm: "abc", tier: null, exp: "x" }],
      ["Hong Qua", { realm: 999, tier: 999 }],
    ];
    // chân linh mới được tạo ở `onAuth` (`soulOf`) từ cảnh giới đã làm sạch: xoá chân linh để buộc tạo lại, rồi kiểm `best`
    const soulPath = (n: string) =>
      path.join(
        dataDir,
        "souls",
        `${createHash("sha1").update(n.normalize("NFC").toLowerCase()).digest("hex")}.json`,
      );
    for (const [name, patch] of cases) {
      await seedSave(name, patch);
      rmSync(soulPath(name), { force: true });
      const b = await join(name);
      const me = b.me();
      const want =
        name === "Hong Qua"
          ? [REALMS.length - 1, REALMS[REALMS.length - 1].tiers.length - 1]
          : [0, 0];
      expect([me.realm, me.tier], name).toEqual(want);
      expect(me.exp, name).toBeGreaterThanOrEqual(0);
      const soul = JSON.parse(readFileSync(soulPath(name), "utf8"));
      expect([soul.best.realm, soul.best.tier], `${name}: chân linh`).toEqual(want);
      expect(Number.isInteger(soul.best.step) && soul.best.step >= 0, `${name}: step`).toBe(true);
      await b.room.leave(true);
      rooms.splice(rooms.indexOf(b.room), 1);
    }
    // hồ sơ thiếu hẳn trường cảnh giới (xoá khỏi tệp): cũng vào được
    const name = "Hong Thieu";
    const full = await seedSave(name, {});
    const j = JSON.parse(readFileSync(full, "utf8"));
    delete j.realm;
    delete j.tier;
    writeFileSync(full, JSON.stringify(j));
    const c = await join(name);
    expect([c.me().realm, c.me().tier]).toEqual([0, 0]);
  });

  it("hồ sơ mang id đấu trường chặn đường (sửa tay / hỏng): vào phòng Lạc Hà như bí cảnh, không bị đẩy tới phòng chỉ mở cho đúng một vé (kẹt)", async () => {
    const name = "Ket Dau Truong";
    await seedSave(name, { mapId: arenaMapIdOf(DEFAULT_MAP_ID) });
    const b = await join(name); // JOIN_WRONG_MAP (wrong_map:arena_lac_ha) nếu mapIdOf không loại đấu trường
    expect(serverRoom(b.room).mapId).toBe(DEFAULT_MAP_ID);
  });

  it("vị trí lưu rơi vào ô chặn: vào phòng ở chỗ thoáng GẦN nhất (không bị kéo về trấn) và ghi nhật ký kiểm toán map.relocate", async () => {
    const name = "Ro Tuong";
    const m = getMap(DEFAULT_MAP_ID)!;
    // một ô cây ở xa trấn (bản đồ đổi: chỗ đứng cũ nay là vật cản)
    let wall: { x: number; y: number } | null = null;
    for (let ty = 20; ty < 40 && !wall; ty++)
      for (let tx = 60; tx < 90 && !wall; tx++)
        if (
          m.tileAt(tx, ty) === T.Tree &&
          m.circleBlocked(tx * TILE + 16, ty * TILE + 16, PLAYER_RADIUS)
        )
          wall = { x: tx * TILE + 16, y: ty * TILE + 16 };
    expect(wall).not.toBeNull();
    await seedSave(name, { x: wall!.x, y: wall!.y });
    const lines: string[] = [];
    setAuditSink((l) => lines.push(l));
    try {
      const a = await join(name, secretOf(name));
      const me = a.me();
      expect(m.circleBlocked(me.x, me.y, PLAYER_RADIUS)).toBe(false);
      expect(Math.hypot(me.x - wall!.x, me.y - wall!.y)).toBeLessThanOrEqual(3 * TILE);
      expect(m.inTown(me.x, me.y)).toBe(false); // bản cũ kéo về trấn
      const ev = lines.map((l) => JSON.parse(l)).find((l) => l.ev === "map.relocate");
      expect(ev).toMatchObject({ map: DEFAULT_MAP_ID, to: "near" });
      expect(ev.dist).toBeGreaterThan(0);
      expect(ev.dist).toBeLessThanOrEqual(3 * TILE);
      expect(JSON.stringify(ev)).not.toContain(name); // không dữ liệu cá nhân
    } finally {
      setAuditSink(null);
    }
  });

  it("tên phòng của bản đồ không có thì Colyseus từ chối, không tạo phòng; tuỳ chọn mapId của client không đổi được bản đồ của phòng", async () => {
    await join(); // bảo đảm phòng mặc định đã có
    const before = await rooms_();
    for (const bad of ["world_khong_co", "world_", "world_constructor", "world__proto__", "khac"]) {
      const e = await joinError("Rac Ban Do", secretOf("Rac Ban Do"), bad);
      expect(e.code, bad).toBeGreaterThanOrEqual(4000);
    }
    expect(await rooms_()).toBe(before);
    expect(saveFileOf("Rac Ban Do")).toBeUndefined();
    // Client gửi mapId trong tuỳ chọn (kể cả rác) vào phòng mặc định: bị bỏ qua, bản đồ vẫn là của phòng
    for (const [i, forged] of [HAC_PHONG_ID, "khong_co", 5, { a: 1 }].entries()) {
      const name = `Gia Mao ${i}`;
      const client = new Client(`ws://localhost:${PORT}`);
      const room = await client.joinOrCreate(ROOM_NAME, {
        name,
        secret: secretOf(name),
        mapId: forged,
      });
      rooms.push(room);
      expect(serverRoom(room).mapId).toBe(DEFAULT_MAP_ID);
      await room.leave(true);
      rooms.splice(rooms.indexOf(room), 1);
    }
    expect(await rooms_()).toBe(before);
  });

  it("nhân vật đang ở bản đồ khác: phòng sai báo đúng bản đồ, sai mã thì 403 (không lộ bản đồ), phòng đúng cho vào, lưu giữ mapId", async () => {
    const name = "Hac Phong Khach";
    const hp = getMap(HAC_PHONG_ID)!;
    const full = await seedSave(name, {
      mapId: HAC_PHONG_ID,
      x: Math.round(hp.townPx.x),
      y: Math.round(hp.townPx.y),
    });

    const wrong = await joinError(name, secretOf(name), roomNameOf(DEFAULT_MAP_ID));
    expect(wrong.code).toBe(JOIN_WRONG_MAP);
    expect(parseWrongMap(wrong.code, wrong.message)).toBe(HAC_PHONG_ID);
    // Sai mã: không được biết nhân vật ở đâu
    const thief = await joinError(name, "sai-ma-0123456789abcdef-zzz", roomNameOf(DEFAULT_MAP_ID));
    expect(thief.code).toBe(403);
    expect(parseWrongMap(thief.code, thief.message)).toBeUndefined();

    const a = await join(name, secretOf(name), HAC_PHONG_ID);
    const sr = serverRoom(a.room);
    expect(sr.mapId).toBe(HAC_PHONG_ID);
    // đúng bản đồ: vị trí đã lưu nằm trong trạm an toàn của Hắc Phong Cốc, không bị đưa về Lạc Hà
    expect(Math.hypot(a.me().x - hp.townPx.x, a.me().y - hp.townPx.y)).toBeLessThan(2);
    // quái theo bản đồ: không có Linh Thố, tổng số theo monsterCap của Hắc Phong Cốc (và khác Lạc Hà)
    const kinds = new Map<string, number>();
    serverState(a.room).monsters.forEach((m) => kinds.set(m.kind, (kinds.get(m.kind) ?? 0) + 1));
    expect(kinds.has("tho")).toBe(false);
    expect(serverState(a.room).monsters.size).toBeGreaterThan(cap(HAC_PHONG_ID) * 0.9);
    expect(serverState(a.room).monsters.size).toBeLessThan(cap(DEFAULT_MAP_ID));
    // người ở phòng đó không nói chuyện được với NPC của Lạc Hà dù đứng đúng toạ độ của NPC
    const npc = NPC_BY_ID.truong_tran!;
    const sp = serverState(a.room).players.get(a.room.sessionId)!;
    sp.x = npc.x;
    sp.y = npc.y + 20;
    a.room.send("talk", { npcId: npc.id });
    await sleep(300);
    expect(a.dialogs).toHaveLength(0);

    await a.room.leave(true);
    rooms.splice(rooms.indexOf(a.room), 1);
    await sleep(200);
    expect(JSON.parse(readFileSync(full, "utf8")).mapId).toBe(HAC_PHONG_ID);
  });

  it("client cũ chỉ biết ROOM_NAME vẫn hội tụ: nhân vật ở bản đồ khác được báo bản đồ đúng, nhân vật mặc định vào bình thường", async () => {
    const name = "Khach Cu";
    const hp = getMap(HAC_PHONG_ID)!;
    await seedSave(name, {
      mapId: HAC_PHONG_ID,
      x: Math.round(hp.townPx.x),
      y: Math.round(hp.townPx.y),
    });
    const e = await joinError(name, secretOf(name), ROOM_NAME);
    expect(parseWrongMap(e.code, e.message)).toBe(HAC_PHONG_ID);
    // rồi vào đúng phòng bằng tên phòng của bản đồ đó
    const a = await join(name, secretOf(name), HAC_PHONG_ID);
    expect(serverRoom(a.room).mapId).toBe(HAC_PHONG_ID);
    // Mọi phòng của một bản đồ là MỘT phòng: không có phòng "không nhãn" thứ hai
    expect((await matchMaker.query({ name: ROOM_NAME })).length).toBe(1);
  });

  it("file lưu có mapId lạ hoặc sai kiểu coi như bản đồ mặc định, lưu lại thành mapId hợp lệ", async () => {
    for (const [i, bad] of ["rac", 7, null, {}].entries()) {
      const name = `Map Rac ${i}`;
      const full = await seedSave(name, { mapId: bad });
      const a = await join(name);
      expect(serverRoom(a.room).mapId).toBe(DEFAULT_MAP_ID);
      await a.room.leave(true);
      rooms.splice(rooms.indexOf(a.room), 1);
      await sleep(200);
      expect(JSON.parse(readFileSync(full, "utf8")).mapId).toBe(DEFAULT_MAP_ID);
    }
  });

  it("Lạc Hà không đổi: nhân vật mặc định vào phòng mặc định với đủ quái và lưu mapId mặc định", async () => {
    const name = "Lac Ha Thuong";
    const a = await join(name);
    expect(serverRoom(a.room).mapId).toBe(DEFAULT_MAP_ID);
    expect(serverState(a.room).monsters.size).toBeGreaterThan(cap(DEFAULT_MAP_ID) * 0.9);
    await a.room.leave(true);
    rooms.splice(rooms.indexOf(a.room), 1);
    await sleep(200);
    expect(JSON.parse(readFileSync(saveFileOf(name)!, "utf8")).mapId).toBe(DEFAULT_MAP_ID);
  });
});

describe("chat toàn server giữa các bản đồ (M3 bước 1)", () => {
  const hp = getMap(HAC_PHONG_ID)!;
  /** Nhân vật đang ở Hắc Phong Cốc (tạo rồi sửa file lưu như đã đi qua cổng) */
  async function joinHacPhong(name: string) {
    const a = await join(name);
    await a.room.leave(true);
    rooms.splice(rooms.indexOf(a.room), 1);
    await sleep(200);
    const f = readdirSync(dataDir)
      .filter((x) => x.endsWith(".json"))
      .find((x) => JSON.parse(readFileSync(path.join(dataDir, x), "utf8")).name === name)!;
    const full = path.join(dataDir, f);
    writeFileSync(
      full,
      JSON.stringify({
        ...JSON.parse(readFileSync(full, "utf8")),
        mapId: HAC_PHONG_ID,
        x: Math.round(hp.townPx.x),
        y: Math.round(hp.townPx.y),
      }),
    );
    return join(name, secretOf(name), HAC_PHONG_ID);
  }

  it("chat chung của người ở bản đồ này tới người ở bản đồ kia (hai chiều), kèm đúng tên người gửi", async () => {
    const a = await join("Chat Lac Ha");
    const b = await joinHacPhong("Chat Hac Phong");
    expect(serverRoom(a.room).mapId).toBe(DEFAULT_MAP_ID);
    expect(serverRoom(b.room).mapId).toBe(HAC_PHONG_ID);
    a.room.send("chat", { text: "xin chào từ Lạc Hà" });
    await waitFor(() => b.chat.find((m) => m.text === "xin chào từ Lạc Hà"));
    expect(b.chat.find((m) => m.text === "xin chào từ Lạc Hà")!.from).toBe("Chat Lac Ha");
    await sleep(900); // hồi chiêu chat
    b.room.send("chat", { text: "đáp lại từ Hắc Phong" });
    await waitFor(() => a.chat.find((m) => m.text === "đáp lại từ Hắc Phong"));
    // Người gửi nhận đúng một lần (không nhân đôi khi phòng của mình cũng là người nghe)
    expect(a.chat.filter((m) => m.text === "xin chào từ Lạc Hà")).toHaveLength(1);
    expect(b.chat.filter((m) => m.text === "đáp lại từ Hắc Phong")).toHaveLength(1);
  });

  it("chat đội và thông báo hệ thống vẫn chỉ trong phạm vi của mình (không rò ra bản đồ khác)", async () => {
    const a = await join("Doi Lac Ha");
    const c = await join("Hang Xom Lac");
    const b = await joinHacPhong("Doi Hac Phong");
    // Người mới nhập thế ở Lạc Hà: thông báo hệ thống chỉ ở phòng đó
    await waitFor(() => a.chat.find((m) => m.sys && m.text.includes("Hang Xom Lac")));
    expect(b.chat.some((m) => m.sys && m.text.includes("Hang Xom Lac"))).toBe(false);
    // Chat đội: người ngoài đội ở bản đồ khác không nhận
    a.room.send("chat", { text: "/p bí mật của đội" });
    await sleep(400);
    expect(b.chat.some((m) => m.text.includes("bí mật của đội"))).toBe(false);
    expect(c.chat.some((m) => m.text.includes("bí mật của đội"))).toBe(false);
  });

  it("phòng đóng thì ngừng nghe: không còn chỗ đăng ký của phòng đã đóng và chat vẫn tới các phòng còn lại", async () => {
    const a = await join("Chat Con Lai");
    const b = await joinHacPhong("Chat Phong Dong");
    const hub = WorldRoomClass.hub;
    const before = hub.chatSinkCount;
    const worldsBefore = hub.worlds.size;
    await serverRoom(b.room).disconnect();
    await waitFor(() => hub.chatSinkCount === before - 1, 3000);
    expect(hub.worlds.size).toBe(worldsBefore - 1); // thế giới của phòng đã đóng cũng rời Hub
    await sleep(900);
    a.room.send("chat", { text: "vẫn nói được" });
    await waitFor(() => a.chat.find((m) => m.text === "vẫn nói được"));
  });
});

describe("đi qua cổng giữa hai bản đồ (M3 bước 1)", () => {
  const lacHa = getMap(DEFAULT_MAP_ID)!;
  const hacPhong = getMap(HAC_PHONG_ID)!;
  const BAC = lacHa.portals[0];
  const NAM = hacPhong.portals[0];
  const fileOf = (name: string) => {
    const f = readdirSync(dataDir)
      .filter((x) => x.endsWith(".json"))
      .find((x) => JSON.parse(readFileSync(path.join(dataDir, x), "utf8")).name === name);
    return JSON.parse(readFileSync(path.join(dataDir, f!), "utf8"));
  };
  /** Nghe tin `travelTo` của một phòng */
  const listenTravel = (room: Room) => {
    const got: TravelToMsg[] = [];
    room.onMessage("travelTo", (m: TravelToMsg) => got.push(m));
    return got;
  };
  /** Đặt người chơi (phía server) đứng ngay tâm cổng */
  const standAt = (room: Room, portal: { x: number; y: number }) => {
    const sp = serverState(room).players.get(room.sessionId)!;
    sp.x = portal.x;
    sp.y = portal.y;
    return sp;
  };

  it("đi qua cổng bắc rồi quay về: không mất dữ liệu, đúng chỗ xuất hiện, đúng phòng, không còn ở phòng cũ", async () => {
    const name = "Qua Cong";
    const a = await join(name);
    const watcher = await join("Nguoi Xem Cong"); // người ở lại phòng cũ
    a.room.send("chat", { text: "/give nanh_soi 3" });
    await waitFor(() => a.invs.find((m) => m.gained));
    const sa = standAt(a.room, BAC);
    sa.exp = 17;
    const got = listenTravel(a.room);

    a.room.send("travel", { portalId: BAC.id });
    await waitFor(() => got.length === 1);
    expect(got[0]).toEqual({ mapId: HAC_PHONG_ID });
    await waitFor(() => !a.room.connection.isOpen); // server đóng kết nối sau travelTo
    // Đã rời phòng cũ ngay (không chờ nối lại) và bản ghi đã nói bản đồ đích + chỗ xuất hiện
    expect(serverState(a.room).players.get(a.room.sessionId)).toBeUndefined();
    await sleep(200);
    // đi qua cổng không phải "rời đi": người ở lại không nhận thông báo rời đi
    expect(watcher.chat.some((m) => m.text.includes(`${name} đã rời đi`))).toBe(false);
    const saved = fileOf(name);
    expect([saved.mapId, saved.x, saved.y]).toEqual([HAC_PHONG_ID, NAM.spawn.x, NAM.spawn.y]);
    expect(saved.travelAt).toBeGreaterThan(Date.now() - 5000);
    // Vào phòng cũ nữa thì được chỉ sang phòng đúng
    const e = await (async () => {
      try {
        await new Client(`ws://localhost:${PORT}`).joinOrCreate(ROOM_NAME, {
          name,
          secret: secretOf(name),
        });
      } catch (err: any) {
        return { code: err.code as number, message: String(err.message) };
      }
      throw new Error("đáng ra phải bị chuyển hướng");
    })();
    expect(parseWrongMap(e.code, e.message)).toBe(HAC_PHONG_ID);

    const b = await join(name, secretOf(name), HAC_PHONG_ID);
    expect(serverRoom(b.room).mapId).toBe(HAC_PHONG_ID);
    expect(Math.hypot(b.me().x - NAM.spawn.x, b.me().y - NAM.spawn.y)).toBeLessThan(2);
    expect(b.me().exp).toBe(17);
    expect((await waitFor(() => b.invs[0])).slots.find((s) => s?.itemId === "nanh_soi")?.qty).toBe(
      3,
    );
    // chỗ xuất hiện nằm trong khu an toàn của cổng: quái không nhắm
    expect(hacPhong.inSafe(b.me().x, b.me().y)).toBe(true);

    // Quay về ngay: hồi chiêu (lưu trong file) chặn; chờ hết hồi chiêu thì qua được
    const gotB = listenTravel(b.room);
    standAt(b.room, NAM);
    const toastsBefore = b.toasts.length;
    b.room.send("travel", { portalId: NAM.id });
    await waitFor(() => b.toasts.length > toastsBefore);
    expect(b.toasts.at(-1)!.text).toMatch(/chờ/);
    expect(gotB).toHaveLength(0);
    await sleep(TRAVEL_COOLDOWN_MS + 200);
    b.room.send("travel", { portalId: NAM.id });
    await waitFor(() => gotB.length === 1);
    expect(gotB[0]).toEqual({ mapId: DEFAULT_MAP_ID });
    await waitFor(() => !b.room.connection.isOpen);

    const c = await join(name);
    expect(serverRoom(c.room).mapId).toBe(DEFAULT_MAP_ID);
    expect(Math.hypot(c.me().x - BAC.spawn.x, c.me().y - BAC.spawn.y)).toBeLessThan(2);
    expect(c.me().exp).toBe(17);
    expect(fileOf(name).mapId).toBe(DEFAULT_MAP_ID);
  });

  it("từ chối: xa cổng, cổng của bản đồ khác, id rác, vừa bị đánh: chỉ có toast, vẫn ở phòng, không đổi file", async () => {
    const name = "Khong Qua";
    const a = await join(name);
    const got = listenTravel(a.room);
    const sa = standAt(a.room, { x: BAC.x + BAC.r + 200, y: BAC.y + 100 });
    const before = a.toasts.length;
    a.room.send("travel", { portalId: BAC.id }); // xa cổng
    a.room.send("travel", { portalId: NAM.id }); // cổng của bản đồ kia
    for (const junk of [null, 5, {}, "constructor", "__proto__"])
      a.room.send("travel", { portalId: junk });
    a.room.send("travel", "rác");
    await waitFor(() => a.toasts.length >= before + 2);
    sa.x = BAC.x;
    sa.y = BAC.y;
    (serverRoom(a.room) as any).world.ctrl.get(a.room.sessionId).lastHitAt = Date.now();
    const t2 = a.toasts.length;
    a.room.send("travel", { portalId: BAC.id }); // vừa bị đánh
    await waitFor(() => a.toasts.length > t2);
    expect(a.toasts.at(-1)!.text).toMatch(/giao chiến/);
    await sleep(300);
    expect(got).toHaveLength(0);
    expect(a.room.connection.isOpen).toBe(true);
    expect(serverState(a.room).players.get(a.room.sessionId)).toBeDefined();
    expect(fileOf(name).mapId ?? DEFAULT_MAP_ID).toBe(DEFAULT_MAP_ID);
    expect(fileOf(name).travelAt).toBeUndefined();
  });

  it("chết trong lúc đang lưu thì huỷ: không travelTo, ở lại phòng cũ và file được ghi lại bản đồ cũ (tự chữa)", async () => {
    const name = "Chet Cong";
    const a = await join(name);
    const got = listenTravel(a.room);
    const sr = serverRoom(a.room) as any;
    const sa = standAt(a.room, BAC);
    // Làm việc lưu chậm lại để có khoảng hở giữa "đã lưu bản đồ đích" và "gỡ khỏi phòng"
    const real = sr.persist.bind(sr);
    let slowed = false;
    vi.spyOn(sr, "persist").mockImplementation(async (...args: any[]) => {
      await real(...args);
      if (!slowed && args[2]) {
        slowed = true;
        sa.dead = true; // chết đúng lúc đó (deadAt mới: không hồi sinh ngay trong 100 ms)
        sr.world.ctrl.get(a.room.sessionId).deadAt = Date.now();
        await sleep(100);
      }
    });
    a.room.send("travel", { portalId: BAC.id });
    await waitFor(() => slowed, 3000);
    await sleep(400);
    expect(got).toHaveLength(0);
    expect(a.room.connection.isOpen).toBe(true);
    expect(serverState(a.room).players.get(a.room.sessionId)).toBeDefined();
    expect(sr.world.ctrl.get(a.room.sessionId).travelling).toBe(false);
    await waitFor(() => (fileOf(name).mapId ?? DEFAULT_MAP_ID) === DEFAULT_MAP_ID, 3000);
  });

  it("đang qua cổng thì lưu định kỳ không ghi đè bản đồ đích bằng bản đồ cũ", async () => {
    const name = "Luu De";
    const a = await join(name);
    const sr = serverRoom(a.room) as any;
    standAt(a.room, BAC);
    const c = sr.world.ctrl.get(a.room.sessionId);
    c.travelling = true; // như đang giữa lúc qua cổng
    const p = serverState(a.room).players.get(a.room.sessionId)!;
    const before = JSON.stringify(fileOf(name));
    await sr.persist(p, c); // lưu định kỳ / lúc rớt mạng
    expect(JSON.stringify(fileOf(name))).toBe(before);
    c.travelling = false;
    await sr.persist(p, c);
    expect(fileOf(name).mapId).toBe(DEFAULT_MAP_ID);
  });

  it("M7.5d: đi qua cổng xuyên suốt BỐN phòng Colyseus thật (Lạc Hà -> Hắc Phong -> Âm Sương -> Hàn Vân) và quay về", async () => {
    const name = "Bon Phong";
    const amSuong = getMap(AM_SUONG_ID)!;
    const hanVan = getMap(HAN_VAN_ID)!;

    const portalLacHaBac = lacHa.portals[0]; // lac_ha_bac -> hac_phong_nam
    const portalHacPhongBac = hacPhong.portals.find((p) => p.id === "hac_phong_bac")!; // hac_phong_bac -> am_suong_nam
    const portalAmSuongBac = amSuong.portals.find((p) => p.id === "am_suong_bac")!; // am_suong_bac -> han_van_nam
    const portalHanVanNam = hanVan.portals.find((p) => p.id === "han_van_nam")!; // han_van_nam -> am_suong_bac

    // 1. Vào phòng Lạc Hà Trấn (DEFAULT_MAP_ID)
    const a = await join(name);
    expect(serverRoom(a.room).mapId).toBe(DEFAULT_MAP_ID);
    a.room.send("chat", { text: "/give han_lang_mao 5" });
    await waitFor(() => a.invs.find((m) => m.gained));
    const sa = standAt(a.room, portalLacHaBac);
    sa.exp = 250;
    const gotA = listenTravel(a.room);

    // Bước 1: Lạc Hà -> Hắc Phong
    a.room.send("travel", { portalId: portalLacHaBac.id });
    await waitFor(() => gotA.length === 1);
    expect(gotA[0]).toEqual({ mapId: HAC_PHONG_ID });
    await waitFor(() => !a.room.connection.isOpen);

    // 2. Vào phòng Hắc Phong Cốc
    const b = await join(name, secretOf(name), HAC_PHONG_ID);
    expect(serverRoom(b.room).mapId).toBe(HAC_PHONG_ID);
    expect(b.me().exp).toBe(250);
    const gotB = listenTravel(b.room);

    // Bước 2: Hắc Phong -> Âm Sương (chờ hết hồi chiêu cổng)
    await sleep(TRAVEL_COOLDOWN_MS + 200);
    standAt(b.room, portalHacPhongBac);
    b.room.send("travel", { portalId: portalHacPhongBac.id });
    await waitFor(() => gotB.length === 1);
    expect(gotB[0]).toEqual({ mapId: AM_SUONG_ID });
    await waitFor(() => !b.room.connection.isOpen);

    // 3. Vào phòng Âm Sương Trạch
    const c = await join(name, secretOf(name), AM_SUONG_ID);
    expect(serverRoom(c.room).mapId).toBe(AM_SUONG_ID);
    expect(c.me().exp).toBe(250);
    const gotC = listenTravel(c.room);

    // Bước 3: Âm Sương -> Hàn Vân Lĩnh (chờ hết hồi chiêu cổng)
    await sleep(TRAVEL_COOLDOWN_MS + 200);
    standAt(c.room, portalAmSuongBac);
    c.room.send("travel", { portalId: portalAmSuongBac.id });
    await waitFor(() => gotC.length === 1);
    expect(gotC[0]).toEqual({ mapId: HAN_VAN_ID });
    await waitFor(() => !c.room.connection.isOpen);

    // 4. Vào phòng Hàn Vân Lĩnh (HAN_VAN_ID)
    const d = await join(name, secretOf(name), HAN_VAN_ID);
    expect(serverRoom(d.room).mapId).toBe(HAN_VAN_ID);
    expect(
      Math.hypot(d.me().x - portalHanVanNam.spawn.x, d.me().y - portalHanVanNam.spawn.y),
    ).toBeLessThan(2);
    expect(d.me().exp).toBe(250);
    expect(
      (await waitFor(() => d.invs[0])).slots.find((s) => s?.itemId === "han_lang_mao")?.qty,
    ).toBe(5);
    expect(hanVan.inSafe(d.me().x, d.me().y)).toBe(true);

    const savedD = fileOf(name);
    expect(savedD.mapId).toBe(HAN_VAN_ID);

    // Vào nhầm phòng Lạc Hà từ Hàn Vân: bị từ chối và chỉ sang HAN_VAN_ID
    const wrong = await (async () => {
      try {
        await new Client(`ws://localhost:${PORT}`).joinOrCreate(ROOM_NAME, {
          name,
          secret: secretOf(name),
        });
      } catch (err: any) {
        return { code: err.code as number, message: String(err.message) };
      }
      throw new Error("đáng ra phải bị chuyển hướng");
    })();
    expect(parseWrongMap(wrong.code, wrong.message)).toBe(HAN_VAN_ID);

    // Bước 4: Quay về từ Hàn Vân Lĩnh -> Âm Sương Trạch
    const gotD = listenTravel(d.room);
    await sleep(TRAVEL_COOLDOWN_MS + 200);
    standAt(d.room, portalHanVanNam);
    d.room.send("travel", { portalId: portalHanVanNam.id });
    await waitFor(() => gotD.length === 1);
    expect(gotD[0]).toEqual({ mapId: AM_SUONG_ID });
    await waitFor(() => !d.room.connection.isOpen);

    const e = await join(name, secretOf(name), AM_SUONG_ID);
    expect(serverRoom(e.room).mapId).toBe(AM_SUONG_ID);
    expect(
      Math.hypot(e.me().x - portalAmSuongBac.spawn.x, e.me().y - portalAmSuongBac.spawn.y),
    ).toBeLessThan(2);
    expect(fileOf(name).mapId).toBe(AM_SUONG_ID);
  }, 35000);

  it("mục 75 A2: đi qua cổng xuyên BA phòng Colyseus thật mới (Hàn Vân -> Lang Hoang -> Uy Vân Kinh) và quay về; giữ tu vi / đồ, đúng chỗ xuất hiện, vào nhầm phòng bị chuyển hướng", async () => {
    const name = "Lang Uy Van";
    const hanVan = getMap(HAN_VAN_ID)!;
    const langHoang = getMap(LANG_HOANG_ID)!;
    const uyVan = getMap(UY_VAN_ID)!;
    const hvBac = hanVan.portal("han_van_bac")!; // -> lang_hoang_nam
    const lhNam = langHoang.portal("lang_hoang_nam")!; // -> han_van_bac
    const lhBac = langHoang.portal("lang_hoang_bac")!; // -> uy_van_nam
    const uvNam = uyVan.portal("uy_van_nam")!; // -> lang_hoang_bac

    // Nhân vật mới chỉ tạo ở Lạc Hà (cổng bản đồ khác không cho tạo): tạo xong đặt thẳng vào Hàn Vân, cạnh cổng bắc (cổng đi giữa các bản đồ không đòi cảnh giới)
    const a0 = await join(name);
    await a0.room.leave(true);
    rooms.splice(rooms.indexOf(a0.room), 1);
    await sleep(200);
    const saved = readdirSync(dataDir)
      .filter((x) => x.endsWith(".json"))
      .map((x) => path.join(dataDir, x))
      .find((x) => JSON.parse(readFileSync(x, "utf8")).name === name)!;
    writeFileSync(
      saved,
      JSON.stringify({
        ...JSON.parse(readFileSync(saved, "utf8")),
        mapId: HAN_VAN_ID,
        x: hvBac.spawn.x,
        y: hvBac.spawn.y,
        exp: 250,
      }),
    );
    const a = await join(name, secretOf(name), HAN_VAN_ID);
    expect(serverRoom(a.room).mapId).toBe(HAN_VAN_ID);
    a.room.send("chat", { text: "/give han_lang_mao 5" });
    await waitFor(() => a.invs.find((m) => m.gained));
    const gotA = listenTravel(a.room);

    // Bước 1: Hàn Vân -> Lang Hoang (cổng bắc mới)
    standAt(a.room, hvBac);
    a.room.send("travel", { portalId: hvBac.id });
    await waitFor(() => gotA.length === 1);
    expect(gotA[0]).toEqual({ mapId: LANG_HOANG_ID });
    await waitFor(() => !a.room.connection.isOpen);

    // 2. Vào phòng Lang Hoang: đúng chỗ xuất hiện của cổng nam, trong khu an toàn, giữ tu vi và đồ
    const b = await join(name, secretOf(name), LANG_HOANG_ID);
    expect(serverRoom(b.room).mapId).toBe(LANG_HOANG_ID);
    expect(Math.hypot(b.me().x - lhNam.spawn.x, b.me().y - lhNam.spawn.y)).toBeLessThan(2);
    expect(langHoang.inSafe(b.me().x, b.me().y)).toBe(true);
    expect(b.me().exp).toBe(250);
    expect(
      (await waitFor(() => b.invs[0])).slots.find((s) => s?.itemId === "han_lang_mao")?.qty,
    ).toBe(5);
    expect(fileOf(name).mapId).toBe(LANG_HOANG_ID);
    // phòng mới chỉ sinh quái theo `monsterCap` của Lang Hoang (sáu loài sói Hóa Thần 62 con + hai trùm; D1 #1466 lát A3 / B), không rơi về quái Lạc Hà
    expect(serverState(b.room).monsters.size).toBe(64);
    const gotB = listenTravel(b.room);

    // Bước 2: Lang Hoang -> Uy Vân Kinh (cổng bắc)
    await sleep(TRAVEL_COOLDOWN_MS + 200);
    standAt(b.room, lhBac);
    b.room.send("travel", { portalId: lhBac.id });
    await waitFor(() => gotB.length === 1);
    expect(gotB[0]).toEqual({ mapId: UY_VAN_ID });
    await waitFor(() => !b.room.connection.isOpen);

    // 3. Vào phòng Uy Vân Kinh
    const c = await join(name, secretOf(name), UY_VAN_ID);
    expect(serverRoom(c.room).mapId).toBe(UY_VAN_ID);
    expect(Math.hypot(c.me().x - uvNam.spawn.x, c.me().y - uvNam.spawn.y)).toBeLessThan(2);
    expect(uyVan.inSafe(c.me().x, c.me().y)).toBe(true);
    expect(c.me().exp).toBe(250);
    expect(serverState(c.room).monsters.size).toBe(64); // `monsterCap` Uy Vân Kinh: 62 quái + hai trùm (D1 #1466 lát A3 / E chương 6)
    expect(fileOf(name).mapId).toBe(UY_VAN_ID);

    // Vào nhầm phòng Lang Hoang từ Uy Vân Kinh: bị từ chối và chỉ sang UY_VAN_ID
    const wrong = await (async () => {
      try {
        await new Client(`ws://localhost:${PORT}`).joinOrCreate(roomNameOf(LANG_HOANG_ID), {
          name,
          secret: secretOf(name),
        });
      } catch (err: any) {
        return { code: err.code as number, message: String(err.message) };
      }
      throw new Error("đáng ra phải bị chuyển hướng");
    })();
    expect(parseWrongMap(wrong.code, wrong.message)).toBe(UY_VAN_ID);

    // Quay về: Uy Vân Kinh -> Lang Hoang -> Hàn Vân
    const gotC = listenTravel(c.room);
    await sleep(TRAVEL_COOLDOWN_MS + 200);
    standAt(c.room, uvNam);
    c.room.send("travel", { portalId: uvNam.id });
    await waitFor(() => gotC.length === 1);
    expect(gotC[0]).toEqual({ mapId: LANG_HOANG_ID });
    await waitFor(() => !c.room.connection.isOpen);

    const d = await join(name, secretOf(name), LANG_HOANG_ID);
    expect(Math.hypot(d.me().x - lhBac.spawn.x, d.me().y - lhBac.spawn.y)).toBeLessThan(2);
    const gotD = listenTravel(d.room);
    await sleep(TRAVEL_COOLDOWN_MS + 200);
    standAt(d.room, lhNam);
    d.room.send("travel", { portalId: lhNam.id });
    await waitFor(() => gotD.length === 1);
    expect(gotD[0]).toEqual({ mapId: HAN_VAN_ID });
    await waitFor(() => !d.room.connection.isOpen);

    const e = await join(name, secretOf(name), HAN_VAN_ID);
    expect(Math.hypot(e.me().x - hvBac.spawn.x, e.me().y - hvBac.spawn.y)).toBeLessThan(2);
    expect(hanVan.inSafe(e.me().x, e.me().y)).toBe(true);
    expect(fileOf(name).mapId).toBe(HAN_VAN_ID);
    expect(e.me().exp).toBe(250);
  }, 60000);

  it("mục 83 A5 / #2038 Hồ-B: cổng phụ Hắc Phong -> Hồ Lâm Hải (bản đồ yêu tộc, Hồ tộc sinh quái): đúng chỗ xuất hiện, phòng sinh ĐÚNG số quái của `monsterCap`, giữ tu vi / đồ, quay về đúng cổng phụ", async () => {
    const name = "Ho Lam Hai Khach";
    const hacPhong = getMap(HAC_PHONG_ID)!;
    const hoLamHai = getMap(HO_LAM_HAI_ID)!;
    const hpDong = hacPhong.portal("hac_phong_dong")!; // -> ho_lam_hai_nam
    const hlhNam = hoLamHai.portal("ho_lam_hai_nam")!; // -> hac_phong_dong

    // nhân vật mới chỉ tạo ở Lạc Hà: tạo xong đặt thẳng vào Hắc Phong, cạnh cổng phụ
    const a0 = await join(name);
    await a0.room.leave(true);
    rooms.splice(rooms.indexOf(a0.room), 1);
    await sleep(200);
    const saved = readdirSync(dataDir)
      .filter((x) => x.endsWith(".json"))
      .map((x) => path.join(dataDir, x))
      .find((x) => JSON.parse(readFileSync(x, "utf8")).name === name)!;
    writeFileSync(
      saved,
      JSON.stringify({
        ...JSON.parse(readFileSync(saved, "utf8")),
        mapId: HAC_PHONG_ID,
        x: hpDong.spawn.x,
        y: hpDong.spawn.y,
        exp: 120,
      }),
    );
    const a = await join(name, secretOf(name), HAC_PHONG_ID);
    expect(serverRoom(a.room).mapId).toBe(HAC_PHONG_ID);
    a.room.send("chat", { text: "/give han_lang_mao 3" });
    await waitFor(() => a.invs.find((m) => m.gained));
    const gotA = listenTravel(a.room);

    // Hắc Phong -> Hồ Lâm Hải (cổng phụ phía đông)
    standAt(a.room, hpDong);
    a.room.send("travel", { portalId: hpDong.id });
    await waitFor(() => gotA.length === 1);
    expect(gotA[0]).toEqual({ mapId: HO_LAM_HAI_ID });
    await waitFor(() => !a.room.connection.isOpen);

    const b = await join(name, secretOf(name), HO_LAM_HAI_ID);
    expect(serverRoom(b.room).mapId).toBe(HO_LAM_HAI_ID);
    expect(Math.hypot(b.me().x - hlhNam.spawn.x, b.me().y - hlhNam.spawn.y)).toBeLessThan(2);
    expect(hoLamHai.inSafe(b.me().x, b.me().y)).toBe(true);
    expect(b.me().exp).toBe(120);
    expect(
      (await waitFor(() => b.invs[0])).slots.find((s) => s?.itemId === "han_lang_mao")?.qty,
    ).toBe(3);
    expect(fileOf(name).mapId).toBe(HO_LAM_HAI_ID);
    // Hồ tộc (#2038 lát Hồ-B): sinh đúng tổng `monsterCap` của bản đồ (64), KHÔNG rơi về quái mặc định của Lạc Hà (mọi loài ngoài Hồ tộc = 0)
    const capSum = Object.values(hoLamHai.def.monsterCap ?? {}).reduce((a, n) => a + n, 0);
    expect(capSum).toBe(64);
    expect(serverState(b.room).monsters.size).toBe(capSum);
    const loai = new Set<string>();
    serverState(b.room).monsters.forEach((m) => loai.add(m.kind));
    expect([...loai].sort()).toEqual(Object.keys(hoLamHai.def.monsterCap ?? {}).sort());

    // quay về: Hồ Lâm Hải -> Hắc Phong, đúng chỗ xuất hiện của cổng phụ
    const gotB = listenTravel(b.room);
    await sleep(TRAVEL_COOLDOWN_MS + 200);
    standAt(b.room, hlhNam);
    b.room.send("travel", { portalId: hlhNam.id });
    await waitFor(() => gotB.length === 1);
    expect(gotB[0]).toEqual({ mapId: HAC_PHONG_ID });
    await waitFor(() => !b.room.connection.isOpen);
    const c = await join(name, secretOf(name), HAC_PHONG_ID);
    expect(Math.hypot(c.me().x - hpDong.spawn.x, c.me().y - hpDong.spawn.y)).toBeLessThan(2);
    expect(hacPhong.inSafe(c.me().x, c.me().y)).toBe(true);
    expect(fileOf(name).mapId).toBe(HAC_PHONG_ID);
    expect(c.me().exp).toBe(120);
  }, 60000);

  it("mục 83 A5-2 / #2104 Xà-B: cổng phụ Âm Sương -> Ma Xà Hoang (bản đồ yêu tộc, Xà tộc sinh quái): đúng chỗ xuất hiện, phòng sinh ĐÚNG số quái của `monsterCap`, giữ tu vi / đồ, quay về đúng cổng phụ", async () => {
    const name = "Ma Xa Khach";
    const amSuong = getMap(AM_SUONG_ID)!;
    const maXaHoang = getMap(MA_XA_HOANG_ID)!;
    const asTay = amSuong.portal("am_suong_tay")!; // -> ma_xa_hoang_nam
    const mxhNam = maXaHoang.portal("ma_xa_hoang_nam")!; // -> am_suong_tay

    // nhân vật mới chỉ tạo ở Lạc Hà: tạo xong đặt thẳng vào Âm Sương, cạnh cổng phụ
    const a0 = await join(name);
    await a0.room.leave(true);
    rooms.splice(rooms.indexOf(a0.room), 1);
    await sleep(200);
    const saved = readdirSync(dataDir)
      .filter((x) => x.endsWith(".json"))
      .map((x) => path.join(dataDir, x))
      .find((x) => JSON.parse(readFileSync(x, "utf8")).name === name)!;
    writeFileSync(
      saved,
      JSON.stringify({
        ...JSON.parse(readFileSync(saved, "utf8")),
        mapId: AM_SUONG_ID,
        x: asTay.spawn.x,
        y: asTay.spawn.y,
        exp: 120,
      }),
    );
    const a = await join(name, secretOf(name), AM_SUONG_ID);
    expect(serverRoom(a.room).mapId).toBe(AM_SUONG_ID);
    a.room.send("chat", { text: "/give han_lang_mao 3" });
    await waitFor(() => a.invs.find((m) => m.gained));
    const gotA = listenTravel(a.room);

    // Âm Sương -> Ma Xà Hoang (cổng phụ phía tây)
    standAt(a.room, asTay);
    a.room.send("travel", { portalId: asTay.id });
    await waitFor(() => gotA.length === 1);
    expect(gotA[0]).toEqual({ mapId: MA_XA_HOANG_ID });
    await waitFor(() => !a.room.connection.isOpen);

    const b = await join(name, secretOf(name), MA_XA_HOANG_ID);
    expect(serverRoom(b.room).mapId).toBe(MA_XA_HOANG_ID);
    expect(Math.hypot(b.me().x - mxhNam.spawn.x, b.me().y - mxhNam.spawn.y)).toBeLessThan(2);
    expect(maXaHoang.inSafe(b.me().x, b.me().y)).toBe(true);
    expect(b.me().exp).toBe(120);
    expect(
      (await waitFor(() => b.invs[0])).slots.find((s) => s?.itemId === "han_lang_mao")?.qty,
    ).toBe(3);
    expect(fileOf(name).mapId).toBe(MA_XA_HOANG_ID);
    // Xà tộc (#2104 lát Xà-B): sinh đúng tổng `monsterCap` của bản đồ (64), KHÔNG rơi về quái mặc định của Lạc Hà (mọi loài ngoài Xà tộc = 0)
    const capSum = Object.values(maXaHoang.def.monsterCap ?? {}).reduce((a, n) => a + n, 0);
    expect(capSum).toBe(64);
    expect(serverState(b.room).monsters.size).toBe(capSum);
    const loai = new Set<string>();
    serverState(b.room).monsters.forEach((m) => loai.add(m.kind));
    expect([...loai].sort()).toEqual(Object.keys(maXaHoang.def.monsterCap ?? {}).sort());

    // quay về: Ma Xà Hoang -> Âm Sương, đúng chỗ xuất hiện của cổng phụ
    const gotB = listenTravel(b.room);
    await sleep(TRAVEL_COOLDOWN_MS + 200);
    standAt(b.room, mxhNam);
    b.room.send("travel", { portalId: mxhNam.id });
    await waitFor(() => gotB.length === 1);
    expect(gotB[0]).toEqual({ mapId: AM_SUONG_ID });
    await waitFor(() => !b.room.connection.isOpen);
    const c = await join(name, secretOf(name), AM_SUONG_ID);
    expect(Math.hypot(c.me().x - asTay.spawn.x, c.me().y - asTay.spawn.y)).toBeLessThan(2);
    expect(amSuong.inSafe(c.me().x, c.me().y)).toBe(true);
    expect(fileOf(name).mapId).toBe(AM_SUONG_ID);
    expect(c.me().exp).toBe(120);
  }, 60000);

  it("mục 83 A5-3: cổng phụ Hàn Vân -> U Hùng Lĩnh (bản đồ yêu tộc MỞ NHƯNG TRỐNG): đúng chỗ xuất hiện, phòng KHÔNG sinh quái nào, giữ tu vi / đồ, quay về đúng cổng phụ", async () => {
    const name = "Hung Linh Khach";
    const hanVan = getMap(HAN_VAN_ID)!;
    const uHungLinh = getMap(U_HUNG_LINH_ID)!;
    const hvTay = hanVan.portal("han_van_tay")!; // -> u_hung_linh_nam
    const hlNam = uHungLinh.portal("u_hung_linh_nam")!; // -> han_van_tay

    // nhân vật mới chỉ tạo ở Lạc Hà: tạo xong đặt thẳng vào Hàn Vân, cạnh cổng phụ
    const a0 = await join(name);
    await a0.room.leave(true);
    rooms.splice(rooms.indexOf(a0.room), 1);
    await sleep(200);
    const saved = readdirSync(dataDir)
      .filter((x) => x.endsWith(".json"))
      .map((x) => path.join(dataDir, x))
      .find((x) => JSON.parse(readFileSync(x, "utf8")).name === name)!;
    writeFileSync(
      saved,
      JSON.stringify({
        ...JSON.parse(readFileSync(saved, "utf8")),
        mapId: HAN_VAN_ID,
        x: hvTay.spawn.x,
        y: hvTay.spawn.y,
        exp: 120,
      }),
    );
    const a = await join(name, secretOf(name), HAN_VAN_ID);
    expect(serverRoom(a.room).mapId).toBe(HAN_VAN_ID);
    a.room.send("chat", { text: "/give han_lang_mao 3" });
    await waitFor(() => a.invs.find((m) => m.gained));
    const gotA = listenTravel(a.room);

    // Hàn Vân -> U Hùng Lĩnh (cổng phụ phía tây)
    standAt(a.room, hvTay);
    a.room.send("travel", { portalId: hvTay.id });
    await waitFor(() => gotA.length === 1);
    expect(gotA[0]).toEqual({ mapId: U_HUNG_LINH_ID });
    await waitFor(() => !a.room.connection.isOpen);

    const b = await join(name, secretOf(name), U_HUNG_LINH_ID);
    expect(serverRoom(b.room).mapId).toBe(U_HUNG_LINH_ID);
    expect(Math.hypot(b.me().x - hlNam.spawn.x, b.me().y - hlNam.spawn.y)).toBeLessThan(2);
    expect(uHungLinh.inSafe(b.me().x, b.me().y)).toBe(true);
    expect(b.me().exp).toBe(120);
    expect(
      (await waitFor(() => b.invs[0])).slots.find((s) => s?.itemId === "han_lang_mao")?.qty,
    ).toBe(3);
    expect(fileOf(name).mapId).toBe(U_HUNG_LINH_ID);
    // #2508: chỉ sinh Hùng tộc theo `monsterCap` của bản đồ (không rơi về quái mặc định của Lạc Hà)
    const hungCap = uHungLinh.def.monsterCap!;
    const capSum = Object.values(hungCap).reduce((t, n) => t + (n ?? 0), 0);
    expect(capSum).toBe(65);
    await waitFor(() => serverState(b.room).monsters.size === capSum);
    expect(new Set([...serverState(b.room).monsters.values()].map((m) => m.kind))).toEqual(
      new Set(Object.keys(hungCap)),
    );

    // quay về: U Hùng Lĩnh -> Hàn Vân, đúng chỗ xuất hiện của cổng phụ
    const gotB = listenTravel(b.room);
    await sleep(TRAVEL_COOLDOWN_MS + 200);
    standAt(b.room, hlNam);
    b.room.send("travel", { portalId: hlNam.id });
    await waitFor(() => gotB.length === 1);
    expect(gotB[0]).toEqual({ mapId: HAN_VAN_ID });
    await waitFor(() => !b.room.connection.isOpen);
    const c = await join(name, secretOf(name), HAN_VAN_ID);
    expect(Math.hypot(c.me().x - hvTay.spawn.x, c.me().y - hvTay.spawn.y)).toBeLessThan(2);
    expect(hanVan.inSafe(c.me().x, c.me().y)).toBe(true);
    expect(fileOf(name).mapId).toBe(HAN_VAN_ID);
    expect(c.me().exp).toBe(120);
  }, 60000);

  it("mục 83 A5-4: cổng phụ Lang Hoang -> Liệt Hổ Hoang / #2431 Hổ-B (bản đồ yêu tộc, Hổ tộc sinh quái): đúng chỗ xuất hiện, phòng sinh ĐÚNG số quái của `monsterCap`, giữ tu vi / đồ, quay về đúng cổng phụ", async () => {
    const name = "Ho Hoang Khach";
    const langHoang = getMap(LANG_HOANG_ID)!;
    const lietHo = getMap(LIET_HO_HOANG_ID)!;
    const lhDong = langHoang.portal("lang_hoang_dong")!; // -> liet_ho_hoang_nam
    const lhNam = lietHo.portal("liet_ho_hoang_nam")!; // -> lang_hoang_dong

    // nhân vật mới chỉ tạo ở Lạc Hà: tạo xong đặt thẳng vào Lang Hoang, cạnh cổng phụ
    const a0 = await join(name);
    await a0.room.leave(true);
    rooms.splice(rooms.indexOf(a0.room), 1);
    await sleep(200);
    const saved = readdirSync(dataDir)
      .filter((x) => x.endsWith(".json"))
      .map((x) => path.join(dataDir, x))
      .find((x) => JSON.parse(readFileSync(x, "utf8")).name === name)!;
    writeFileSync(
      saved,
      JSON.stringify({
        ...JSON.parse(readFileSync(saved, "utf8")),
        mapId: LANG_HOANG_ID,
        x: lhDong.spawn.x,
        y: lhDong.spawn.y,
        exp: 120,
      }),
    );
    const a = await join(name, secretOf(name), LANG_HOANG_ID);
    expect(serverRoom(a.room).mapId).toBe(LANG_HOANG_ID);
    a.room.send("chat", { text: "/give han_lang_mao 3" });
    await waitFor(() => a.invs.find((m) => m.gained));
    const gotA = listenTravel(a.room);

    // Lang Hoang -> Liệt Hổ Hoang (cổng phụ phía đông)
    standAt(a.room, lhDong);
    a.room.send("travel", { portalId: lhDong.id });
    await waitFor(() => gotA.length === 1);
    expect(gotA[0]).toEqual({ mapId: LIET_HO_HOANG_ID });
    await waitFor(() => !a.room.connection.isOpen);

    const b = await join(name, secretOf(name), LIET_HO_HOANG_ID);
    expect(serverRoom(b.room).mapId).toBe(LIET_HO_HOANG_ID);
    expect(Math.hypot(b.me().x - lhNam.spawn.x, b.me().y - lhNam.spawn.y)).toBeLessThan(2);
    expect(lietHo.inSafe(b.me().x, b.me().y)).toBe(true);
    expect(b.me().exp).toBe(120);
    expect(
      (await waitFor(() => b.invs[0])).slots.find((s) => s?.itemId === "han_lang_mao")?.qty,
    ).toBe(3);
    expect(fileOf(name).mapId).toBe(LIET_HO_HOANG_ID);
    // Hổ tộc (#2431 lát Hổ-B, #2480 Hổ-C): sinh đúng tổng `monsterCap` (64 quái + 1 trùm), KHÔNG rơi về quái mặc định của Lạc Hà
    const capSum = Object.values(lietHo.def.monsterCap ?? {}).reduce((x, n) => x + n, 0);
    expect(capSum).toBe(65);
    expect(serverState(b.room).monsters.size).toBe(capSum);
    const loai = new Set<string>();
    serverState(b.room).monsters.forEach((m) => loai.add(m.kind));
    expect([...loai].sort()).toEqual(Object.keys(lietHo.def.monsterCap ?? {}).sort());

    // quay về: Liệt Hổ Hoang -> Lang Hoang, đúng chỗ xuất hiện của cổng phụ
    const gotB = listenTravel(b.room);
    await sleep(TRAVEL_COOLDOWN_MS + 200);
    standAt(b.room, lhNam);
    b.room.send("travel", { portalId: lhNam.id });
    await waitFor(() => gotB.length === 1);
    expect(gotB[0]).toEqual({ mapId: LANG_HOANG_ID });
    await waitFor(() => !b.room.connection.isOpen);
    const c = await join(name, secretOf(name), LANG_HOANG_ID);
    expect(Math.hypot(c.me().x - lhDong.spawn.x, c.me().y - lhDong.spawn.y)).toBeLessThan(2);
    expect(langHoang.inSafe(c.me().x, c.me().y)).toBe(true);
    expect(fileOf(name).mapId).toBe(LANG_HOANG_ID);
    expect(c.me().exp).toBe(120);
  }, 60000);

  it("mục 83 A5-5: cổng phụ Uy Vân Kinh -> Linh Viên Sơn / #2465 Viên-B (bản đồ yêu tộc, Viên tộc sinh quái): đúng chỗ xuất hiện, phòng sinh ĐÚNG số quái của `monsterCap`, giữ tu vi / đồ, quay về đúng cổng phụ", async () => {
    const name = "Vien Son Khach";
    const uyVan = getMap(UY_VAN_ID)!;
    const linhVien = getMap(LINH_VIEN_SON_ID)!;
    const uvDong = uyVan.portal("uy_van_dong")!; // -> linh_vien_son_nam
    const lvNam = linhVien.portal("linh_vien_son_nam")!; // -> uy_van_dong

    // nhân vật mới chỉ tạo ở Lạc Hà: tạo xong đặt thẳng vào Uy Vân Kinh, cạnh cổng phụ
    const a0 = await join(name);
    await a0.room.leave(true);
    rooms.splice(rooms.indexOf(a0.room), 1);
    await sleep(200);
    const saved = readdirSync(dataDir)
      .filter((x) => x.endsWith(".json"))
      .map((x) => path.join(dataDir, x))
      .find((x) => JSON.parse(readFileSync(x, "utf8")).name === name)!;
    writeFileSync(
      saved,
      JSON.stringify({
        ...JSON.parse(readFileSync(saved, "utf8")),
        mapId: UY_VAN_ID,
        x: uvDong.spawn.x,
        y: uvDong.spawn.y,
        exp: 120,
      }),
    );
    const a = await join(name, secretOf(name), UY_VAN_ID);
    expect(serverRoom(a.room).mapId).toBe(UY_VAN_ID);
    a.room.send("chat", { text: "/give han_lang_mao 3" });
    await waitFor(() => a.invs.find((m) => m.gained));
    const gotA = listenTravel(a.room);

    // Uy Vân Kinh -> Linh Viên Sơn (cổng phụ phía đông)
    standAt(a.room, uvDong);
    a.room.send("travel", { portalId: uvDong.id });
    await waitFor(() => gotA.length === 1);
    expect(gotA[0]).toEqual({ mapId: LINH_VIEN_SON_ID });
    await waitFor(() => !a.room.connection.isOpen);

    const b = await join(name, secretOf(name), LINH_VIEN_SON_ID);
    expect(serverRoom(b.room).mapId).toBe(LINH_VIEN_SON_ID);
    expect(Math.hypot(b.me().x - lvNam.spawn.x, b.me().y - lvNam.spawn.y)).toBeLessThan(2);
    expect(linhVien.inSafe(b.me().x, b.me().y)).toBe(true);
    expect(b.me().exp).toBe(120);
    expect(
      (await waitFor(() => b.invs[0])).slots.find((s) => s?.itemId === "han_lang_mao")?.qty,
    ).toBe(3);
    expect(fileOf(name).mapId).toBe(LINH_VIEN_SON_ID);
    // Viên tộc (#2465 lát Viên-B, hai trùm #2486): sinh đúng tổng `monsterCap` (66), KHÔNG rơi về quái mặc định của Lạc Hà
    const capSum = Object.values(linhVien.def.monsterCap ?? {}).reduce((x, n) => x + n, 0);
    expect(capSum).toBe(66);
    expect(serverState(b.room).monsters.size).toBe(capSum);
    const loai = new Set<string>();
    serverState(b.room).monsters.forEach((m) => loai.add(m.kind));
    expect([...loai].sort()).toEqual(Object.keys(linhVien.def.monsterCap ?? {}).sort());

    // quay về: Linh Viên Sơn -> Uy Vân Kinh, đúng chỗ xuất hiện của cổng phụ
    const gotB = listenTravel(b.room);
    await sleep(TRAVEL_COOLDOWN_MS + 200);
    standAt(b.room, lvNam);
    b.room.send("travel", { portalId: lvNam.id });
    await waitFor(() => gotB.length === 1);
    expect(gotB[0]).toEqual({ mapId: UY_VAN_ID });
    await waitFor(() => !b.room.connection.isOpen);
    const c = await join(name, secretOf(name), UY_VAN_ID);
    expect(Math.hypot(c.me().x - uvDong.spawn.x, c.me().y - uvDong.spawn.y)).toBeLessThan(2);
    expect(uyVan.inSafe(c.me().x, c.me().y)).toBe(true);
    expect(fileOf(name).mapId).toBe(UY_VAN_ID);
    expect(c.me().exp).toBe(120);
  }, 60000);
});

describe("nghề nhỏ: hiệu lực chế phẩm mất khi qua cổng hoặc thoát phòng (#514, THIET_KE_NGHE_NHO 8.6)", () => {
  // Hộp xác nhận của client ("qua cổng sẽ mất hiệu lực đan / phù") chỉ đúng nếu máy chủ THẬT SỰ xoá: trạng thái nằm trong `PlayerCtrl.st` của
  // phòng, không lưu hồ sơ, nên vào phòng mới (cổng) hay vào lại sau khi thoát là hộp trống. Test dùng tin `useItem` thật với đan thử.
  const PILL = "t_dan_ho_dao_cong";
  const lacHa = getMap(DEFAULT_MAP_ID)!;
  const BAC = lacHa.portals[0];
  const fileJson = (name: string) => {
    const f = readdirSync(dataDir)
      .filter((x) => x.endsWith(".json"))
      .find((x) => JSON.parse(readFileSync(path.join(dataDir, x), "utf8")).name === name);
    return readFileSync(path.join(dataDir, f!), "utf8");
  };
  const installPill = () => {
    ITEM_BY_ID[PILL] = {
      id: PILL,
      name: "Đan thử qua cổng",
      type: "consumable",
      stack: 9,
      rarity: 3,
      desc: "đan thử",
      color: 0xffffff,
      effect: { kind: "status", id: "dao_ho", ratio: 0.15, ms: 900_000 },
    } as unknown as ItemDef;
  };
  afterEach(() => {
    delete ITEM_BY_ID[PILL];
  });
  const idsOf = (room: Room) =>
    ((serverRoom(room) as any).world.ctrl.get(room.sessionId)?.st?.list ?? []).map(
      (s: { id: string }) => s.id,
    );
  /** Cho người chơi một đan thử, dùng bằng tin `useItem` thật, thêm một buff chiêu (haste) từ phía máy chủ; trả hộp thư `status`. */
  async function dungDanVaBuff(a: Awaited<ReturnType<typeof join>>) {
    const statuses: StatusMsg[] = [];
    a.room.onMessage("status", (m: StatusMsg) => statuses.push(m));
    a.room.send("chat", { text: `/give ${PILL} 1` });
    const inv = await waitFor(() => a.invs.find((m) => m.slots.some((x) => x?.itemId === PILL)));
    const slot = inv.slots.findIndex((x) => x?.itemId === PILL);
    a.room.send("useItem", { slot });
    await waitFor(() => statuses.find((m) => m.list.some((e) => e[0] === "dao_ho")));
    const w = (serverRoom(a.room) as any).world;
    // buff chiêu (haste) và phù lát 2 (amp_hoa, cdr_phu): đủ bốn ô, đều phải mất khi qua cổng / thoát phòng
    for (const [id, ms, ratio] of [
      ["haste", 8000, 0.2],
      ["amp_hoa", 60_000, 0.2],
      ["cdr_phu", 60_000, 0.15],
    ] as const)
      applyPlayerStatus(w, a.room.sessionId, { status: id, ms, ratio, chance: 1 }, 0, "t");
    await waitFor(() => statuses.find((m) => m.list.some((e) => e[0] === "cdr_phu")));
    expect(idsOf(a.room).sort()).toEqual(["amp_hoa", "cdr_phu", "dao_ho", "haste"]);
    return statuses;
  }

  it("QUA CỔNG: phòng đích không mang dao_ho / phù / buff chiêu; hồ sơ không lưu trạng thái; đan đã bị trừ", async () => {
    installPill();
    const name = "Cong Xoa Dan";
    const a = await join(name);
    await dungDanVaBuff(a);
    const sp = serverState(a.room).players.get(a.room.sessionId)!;
    sp.x = BAC.x;
    sp.y = BAC.y;
    const got: TravelToMsg[] = [];
    a.room.onMessage("travelTo", (m: TravelToMsg) => got.push(m));
    a.room.send("travel", { portalId: BAC.id });
    await waitFor(() => got.length === 1);
    await waitFor(() => !a.room.connection.isOpen);
    // hồ sơ đã lưu KHÔNG chứa trạng thái (không "dao_ho", không "haste"), và đan đã dùng hết
    const saved = fileJson(name);
    expect(saved).not.toContain("dao_ho");
    expect(saved).not.toContain("haste");
    expect(saved).not.toContain("amp_hoa");
    expect(saved).not.toContain("cdr_phu");
    expect(saved).not.toContain(PILL);
    // vào phòng đích: hộp trạng thái trống (cả phía máy chủ lẫn tin `status` nhận được)
    const b = await join(name, secretOf(name), got[0].mapId);
    const statuses: StatusMsg[] = [];
    b.room.onMessage("status", (m: StatusMsg) => statuses.push(m));
    await sleep(300);
    expect(idsOf(b.room)).toEqual([]);
    expect(statuses.flatMap((m) => m.list.map((e) => e[0]))).toEqual([]);
  });

  it("THOÁT PHÒNG rồi vào lại: không còn dao_ho / phù / buff chiêu", async () => {
    installPill();
    const name = "Thoat Xoa Dan";
    const a = await join(name);
    await dungDanVaBuff(a);
    await leaveRoom(a);
    const b = await join(name);
    expect(idsOf(b.room)).toEqual([]);
  });
});

describe("đội dùng chung giữa các bản đồ (M3 bước 1)", () => {
  const hp = getMap(HAC_PHONG_ID)!;
  const BAC = getMap(DEFAULT_MAP_ID)!.portals[0];
  function listenParty(room: Room) {
    const parties: PartyMsg[] = [];
    const invited: PartyInvitedMsg[] = [];
    room.onMessage("party", (m: PartyMsg) => parties.push(m));
    room.onMessage("partyInvited", (m: PartyInvitedMsg) => invited.push(m));
    return { parties, invited };
  }
  async function joinHacPhong(name: string) {
    const a = await join(name);
    await a.room.leave(true);
    rooms.splice(rooms.indexOf(a.room), 1);
    await sleep(200);
    const f = readdirSync(dataDir).find(
      (x) => JSON.parse(readFileSync(path.join(dataDir, x), "utf8")).name === name,
    )!;
    const full = path.join(dataDir, f);
    writeFileSync(
      full,
      JSON.stringify({
        ...JSON.parse(readFileSync(full, "utf8")),
        mapId: HAC_PHONG_ID,
        x: Math.round(hp.townPx.x),
        y: Math.round(hp.townPx.y),
      }),
    );
    return join(name, secretOf(name), HAC_PHONG_ID);
  }

  it("lập đội giữa hai bản đồ, chat đội chéo, đi qua cổng vẫn ở trong đội (nhận đội hình ngay ở phòng mới), thoát hẳn thì rời đội", async () => {
    const a = await join("Doi Chu Lac");
    const b = await joinHacPhong("Doi Chu Hac");
    const la = listenParty(a.room);
    const lb = listenParty(b.room);

    a.room.send("partyInvite", { name: b.name });
    await waitFor(() => lb.invited[0]);
    b.room.send("partyAccept", { from: a.name });
    const first = await waitFor(() => la.parties.find((m) => m.members.length === 2));
    expect(first.members.map((m) => [m.name, m.mapId])).toEqual([
      [a.name, DEFAULT_MAP_ID],
      [b.name, HAC_PHONG_ID],
    ]);
    await waitFor(() => lb.parties.some((m) => m.members.length === 2));

    // Chat đội đi chéo hai bản đồ
    b.room.send("chat", { text: "/p đội ơi, mình ở Hắc Phong" });
    await waitFor(() => a.chat.some((m) => m.channel === "party" && m.text.includes("Hắc Phong")));

    // A đi qua cổng sang Hắc Phong Cốc: vẫn ở trong đội
    const sp = serverState(a.room).players.get(a.room.sessionId)!;
    sp.x = BAC.x;
    sp.y = BAC.y;
    const got: { mapId: string }[] = [];
    a.room.onMessage("travelTo", (m: { mapId: string }) => got.push(m));
    a.room.send("travel", { portalId: BAC.id });
    await waitFor(() => got.length === 1);
    await waitFor(() => !a.room.connection.isOpen);
    const a2 = await join(a.name, secretOf(a.name), HAC_PHONG_ID);
    const la2 = listenParty(a2.room);
    // B (ở phòng cũ của A) thấy A đã đổi mapId trong đội hình
    await waitFor(
      () => lb.parties.at(-1)?.members.some((m) => m.name === a.name && m.mapId === HAC_PHONG_ID),
      PARTY_SNAPSHOT_MS * 4,
    );
    // A nhận đội hình ở phòng mới (ngay khi vào hoặc theo nhịp kế tiếp), vẫn đủ hai người
    const resync = await waitFor(
      () => la2.parties.find((m) => m.members.length === 2),
      PARTY_SNAPSHOT_MS * 3,
    );
    expect(resync.leader).toBe(a.name);
    expect((serverRoom(a2.room) as any).world.parties.size).toBe(1);

    // B thoát hẳn: đội giải tán, A nhận NO_PARTY
    await b.room.leave(true);
    rooms.splice(rooms.indexOf(b.room), 1);
    await waitFor(() => la2.parties.at(-1)?.members.length === 0, 3000);
    expect((serverRoom(a2.room) as any).world.parties.size).toBe(0);
  });
});

describe("chân linh và bộ đếm kiếp (M3 bước 2)", () => {
  const soulsPath = () => path.join(dataDir, "souls");
  const soulFile = (name: string) =>
    path.join(
      soulsPath(),
      `${createHash("sha1").update(name.normalize("NFC").toLowerCase()).digest("hex")}.json`,
    );
  const playerFile = (name: string) => {
    const f = readdirSync(dataDir)
      .filter((x) => x.endsWith(".json"))
      .find(
        (x) =>
          x.endsWith(".json") &&
          JSON.parse(readFileSync(path.join(dataDir, x), "utf8")).name === name,
      )!;
    return path.join(dataDir, f);
  };
  const leave = leaveRoom;

  it("vào game lần đầu: tạo chân linh (kiếp 1, 0 Duyên) trong DATA_DIR/souls; lifeId sinh một lần và giữ nguyên qua các lần vào", async () => {
    const name = "Chan Linh Moi";
    const a = await join(name);
    const soul = JSON.parse(readFileSync(soulFile(name), "utf8"));
    expect([soul.kiep, soul.duyen, soul.best.step, soul.id]).toEqual([1, 0, 0, name.toLowerCase()]);
    await leave(a);
    const life1 = JSON.parse(readFileSync(playerFile(name), "utf8"));
    expect(typeof life1.lifeId).toBe("string");
    expect(life1.lifeId.length).toBeGreaterThan(10);
    const b = await join(name);
    await leave(b);
    expect(JSON.parse(readFileSync(playerFile(name), "utf8")).lifeId).toBe(life1.lifeId);
    // hồ sơ nhân vật không lẫn với chân linh: thư mục souls/ không làm hỏng việc đọc file nhân vật
    expect(readdirSync(dataDir).filter((f) => f.endsWith(".json")).length).toBeGreaterThan(0);
  });

  it("người chơi có từ trước khi có luân hồi: chân linh được tạo lặng lẽ, thành tựu cao nhất = bậc hiện tại, hồ sơ nguyên vẹn", async () => {
    const name = "Nguoi Cu";
    const a = await join(name);
    await leave(a);
    const pf = playerFile(name);
    const old = JSON.parse(readFileSync(pf, "utf8"));
    delete old.lifeId;
    delete old.life;
    writeFileSync(pf, JSON.stringify({ ...old, realm: 2, tier: 1, exp: 123 }));
    rmSync(soulFile(name)); // như chưa từng có chân linh
    const b = await join(name);
    expect(b.me().realm).toBe(2);
    expect(Math.floor(b.me().exp)).toBe(123);
    const soul = JSON.parse(readFileSync(soulFile(name), "utf8"));
    expect([soul.kiep, soul.best.realm, soul.best.tier, soul.best.step]).toEqual([1, 2, 1, 11]);
    await leave(b);
    const after = JSON.parse(readFileSync(pf, "utf8"));
    expect(after.lifeId).toBeTruthy();
    // hồ sơ cũ KHÔNG có life → sanitizeLife dựng life mới: tuổi về START_AGE (ageMy 0), outMs mảng 0 (mục 2.1 [CHỐT])
    expect(after.life).toEqual({
      playMs: expect.any(Number),
      kills: 0,
      bossKills: 0,
      ageMy: 0,
      outMs: Array.from({ length: THO_NO_MAX_REALM }, () => 0),
    });
  });

  it("bộ đếm được lưu: thời gian chơi cộng dồn qua các lần vào, quái và trùm đã hạ được tính", async () => {
    const name = "Dem Kiep";
    const a = await join(name);
    const sr = serverRoom(a.room) as any;
    const ctrl = () => sr.world.ctrl.get(a.room.sessionId);
    await sleep(700);
    expect(ctrl().life.playMs).toBeGreaterThan(400);
    // hạ một con quái bằng đòn đánh thật (còn 1 máu), và một trùm (gọi thẳng killMonster: trùm sẽ giết người chơi mới trước khi kịp đánh)
    const p = serverState(a.room).players.get(a.room.sessionId)!;
    p.x = sr.world.map.townPx.x + sr.world.map.townPx.r + 300;
    p.y = sr.world.map.townPx.y;
    const [tid, tm] = [...serverState(a.room).monsters].find(([, mm]) => mm.kind === "tho")!;
    tm.x = p.x + 20;
    tm.y = p.y;
    tm.hp = 1;
    sr.world.mctrl.get(tid).homeX = tm.x;
    sr.world.mctrl.get(tid).homeY = tm.y;
    // Con `tho` hiền (`aggro: 0`, không đuổi) nhưng vẫn LANG THANG quanh home (~25 px/s, bước mỗi WANDER_STRIDE
    // tick); dưới tải, nó có thể đi khỏi quạt chém (tầm 64 px) trong lúc chờ hồi chiêu, hoặc tin `attack` bị hàng
    // đợi làm trễ — cả hai khiến đòn đánh thật bỏ lỡ con quái còn 1 máu → `waitFor` hết hạn đỏ oan (issue #923 ca 2).
    // GHIM quái ngay trước khi đánh VÀ tiếp tục ghim mỗi vòng chờ cho tới khi đòn đáp: dù tin attack tới lúc nào,
    // quái luôn nằm trong quạt chém (angle 0, cách 20 px). Chờ theo điều kiện, không `sleep` dài cố định.
    const pinThreat = () => {
      const mon = serverState(a.room).monsters.get(tid);
      if (mon) {
        mon.x = p.x + 20;
        mon.y = p.y;
      }
    };
    pinThreat();
    await sleep(SKILLS.slash.cooldown + 50);
    pinThreat();
    a.room.send("attack", { angle: 0 });
    await waitFor(() => {
      pinThreat();
      return !serverState(a.room).monsters.has(tid);
    }, 8000);
    const [bid] = [...serverState(a.room).monsters].find(([, mm]) => mm.kind === "mang")!;
    const bmc = sr.world.mctrl.get(bid);
    bmc.damageBy.set(a.room.sessionId, 4000);
    // nạp động: nạp tĩnh ở đầu tệp sẽ kéo store.ts vào trước khi beforeAll đặt DATA_DIR
    const { killMonster } = await import("../systems/combat");
    killMonster(sr.world, bid, bmc);
    expect([ctrl().life.kills, ctrl().life.bossKills]).toEqual([2, 1]);
    const first = ctrl().life.playMs;
    // Về trấn TRƯỚC khi thoát (#1862): vị trí lưu ở ngoài thành thì lúc vào lại người chơi đứng giữa quái; dưới tải CI quái hạ
    // người đó trong lúc chờ -> `beginLimbo` đặt bộ đếm kiếp về 0 -> "expected 0 to be greater than N" (không phải mất `playMs` thật).
    p.x = sr.world.map.townPx.x;
    p.y = sr.world.map.townPx.y;
    await leave(a);
    const saved1 = await waitFor(() => {
      try {
        const l = JSON.parse(readFileSync(playerFile(name), "utf8")).life;
        return l && l.kills === 2 && l.bossKills === 1 ? l : undefined;
      } catch {
        return undefined;
      }
    }, 4000);
    expect([saved1.kills, saved1.bossKills]).toEqual([2, 1]);
    expect(saved1.playMs).toBeGreaterThanOrEqual(Math.floor(first));
    // vào lại: bộ đếm nạp từ file rồi cộng tiếp
    const b = await join(name);
    const sr2 = serverRoom(b.room) as any;
    const c2 = () => sr2.world.ctrl.get(b.room.sessionId);
    expect(c2().life.kills).toBe(2);
    // thời gian chơi cũng nạp từ file ngay lúc vào (trước khi tick nào cộng thêm): đây là chỗ bắt lỗi "quên playMs"
    expect(c2().life.playMs).toBeGreaterThanOrEqual(saved1.playMs);
    const loaded = c2().life.playMs;
    // vào lại ở khu an toàn: quái không đụng tới nên bộ đếm không bị đặt lại giữa chừng (#1862)
    const p2 = serverState(b.room).players.get(b.room.sessionId)!;
    expect(sr2.world.map.inSafe(p2.x, p2.y)).toBe(true);
    // chờ theo điều kiện (không `sleep` cố định): playMs chỉ tăng khi tick chạy cho người này
    // (ra khỏi vòng chờ cả khi người này gục: để dòng `limbo` bên dưới báo đúng nguyên nhân thay vì chỉ "hết giờ")
    await waitFor(
      () => c2().limbo || c2().life.playMs > loaded,
      4000,
      "playMs cộng tiếp sau khi vào lại",
    );
    expect(
      c2().limbo,
      "người vào lại gục (Hoàng Tuyền đặt bộ đếm về 0), không phải mất playMs",
    ).toBeFalsy();
    expect(c2().life.kills).toBe(2);
  });

  it("bộ đếm hỏng trong file (âm, chữ, vô cùng) được làm sạch khi vào game, không làm hỏng phòng", async () => {
    const name = "Dem Hong";
    const a = await join(name);
    await leave(a);
    const pf = playerFile(name);
    writeFileSync(
      pf,
      JSON.stringify({
        ...JSON.parse(readFileSync(pf, "utf8")),
        life: { playMs: "x", kills: -5, bossKills: 1e300 },
        lifeId: 12345,
      }),
    );
    const b = await join(name);
    const c = (serverRoom(b.room) as any).world.ctrl.get(b.room.sessionId);
    expect(c.life).toMatchObject({ kills: 0, bossKills: 0 });
    expect(c.life.playMs).toBeLessThan(5000); // "x" thành 0, rồi mới cộng thời gian chơi thật
    expect(typeof c.lifeId).toBe("string");
    expect(c.lifeId.length).toBeGreaterThan(10);
  });
});

describe("kho nhân vật thay được (M3 bước 3b): WorldRoom chỉ biết giao diện PlayerStore", () => {
  it("nhân vật tạo, nạp và lưu đều đi qua kho được tiêm vào; không có tệp nhân vật nào bị ghi vào DATA_DIR", async () => {
    const memory = new Map<string, any>();
    const calls: string[] = [];
    const filesBefore = readdirSync(dataDir).filter((x) => x.endsWith(".json")).length;
    const key = (n: string) => n.normalize("NFC").toLowerCase();
    WorldRoomClass.players = {
      load: async (name) => {
        calls.push(`load:${key(name)}`);
        return memory.get(key(name)) ?? null;
      },
      save: async (p) => {
        calls.push(`save:${key(p.name)}`);
        memory.set(key(p.name), JSON.parse(JSON.stringify(p)));
      },
      delete: async (name) => {
        calls.push(`delete:${key(name)}`);
        return memory.delete(key(name));
      },
    };
    try {
      const name = "Kho Bo Nho";
      const a = await join(name);
      expect(memory.get(key(name))).toMatchObject({ name, realm: 0 }); // tạo mới -> ghi vào kho giả
      const savesBeforeA = calls.filter((c) => c === `save:${key(name)}`).length;
      await a.room.leave(true); // lưu lúc rời phòng
      rooms.splice(rooms.indexOf(a.room), 1);
      // Chờ dương: lần lưu lúc rời phòng được ghi vào kho giả
      await waitFor(
        () => calls.filter((c) => c === `save:${key(name)}`).length > savesBeforeA,
        3000,
        "lưu lúc rời phòng vào kho giả",
      );
      expect(calls.filter((c) => c === `save:${key(name)}`).length).toBeGreaterThan(savesBeforeA);
      // vào lại: nạp từ kho giả (đúng mã), không tạo nhân vật mới
      const b = await join(name);
      expect(calls).toContain(`load:${key(name)}`);
      expect(b.me().name).toBe(name);
      const savesBeforeB = calls.filter((c) => c === `save:${key(name)}`).length;
      await b.room.leave(true);
      rooms.splice(rooms.indexOf(b.room), 1);
      // Chờ dương: lần lưu lúc b rời phòng được ghi vào kho giả và dọn khỏi phòng
      await waitFor(
        () => calls.filter((c) => c === `save:${key(name)}`).length > savesBeforeB,
        3000,
        "lưu lúc b rời phòng vào kho giả",
      );
      // sai mã bí mật bị từ chối dựa trên dữ liệu của kho giả
      const client = new Client(`ws://localhost:${PORT}`);
      await expect(
        client.joinOrCreate(roomNameOf(DEFAULT_MAP_ID), { name, secret: "mot-ma-khac-0123456789" }),
      ).rejects.toMatchObject({ code: 403 });
      expect(readdirSync(dataDir).filter((x) => x.endsWith(".json")).length).toBe(filesBefore);
    } finally {
      WorldRoomClass.players = null;
    }
  });
});

describe("luân hồi: chết thật, Hoàng Tuyền, đầu thai (M3 bước 2)", () => {
  const sha = (name: string) =>
    createHash("sha1").update(name.normalize("NFC").toLowerCase()).digest("hex");
  const soulOf = (name: string) =>
    JSON.parse(readFileSync(path.join(dataDir, "souls", `${sha(name)}.json`), "utf8"));
  const playerOf = (name: string) => {
    const f = readdirSync(dataDir)
      .filter((x) => x.endsWith(".json"))
      .find((x) => JSON.parse(readFileSync(path.join(dataDir, x), "utf8")).name === name)!;
    return JSON.parse(readFileSync(path.join(dataDir, f), "utf8"));
  };
  const writePlayer = (name: string, patch: Record<string, unknown>) => {
    const f = readdirSync(dataDir)
      .filter((x) => x.endsWith(".json"))
      .find((x) => JSON.parse(readFileSync(path.join(dataDir, x), "utf8")).name === name)!;
    const full = path.join(dataDir, f);
    writeFileSync(full, JSON.stringify({ ...JSON.parse(readFileSync(full, "utf8")), ...patch }));
  };
  const leave = leaveRoom;

  /** Dựng người đã chơi tới Luyện Khí tầng 9 sau 48 phút, mang đồ, rồi cho quái đánh chết */
  async function playAndDie(a: Awaited<ReturnType<typeof join>>) {
    const sr = serverRoom(a.room) as any;
    const sid = a.room.sessionId;
    const p = serverState(a.room).players.get(sid)!;
    const c = sr.world.ctrl.get(sid);
    p.realm = 1;
    p.tier = 8;
    c.life = { playMs: 48 * 60_000, kills: 30, bossKills: 0 };
    c.coin = 250;
    c.inv[0] = { itemId: "hac_ho_kiem", qty: 1 };
    p.x = sr.world.map.townPx.x + sr.world.map.townPx.r + 300;
    p.y = sr.world.map.townPx.y;
    const [, m] = [...serverState(a.room).monsters].find(([, mm]) => mm.kind === "lang")!;
    const { hurtPlayer } = await import("../systems/combat");
    hurtPlayer(sr.world, sid, p, 1e9, m);
    return { sr, sid, p, c };
  }

  it("chết thật -> hồ sơ đặt lại ở Hoàng Tuyền, Duyên được cộng, nhận LimboMsg; khoá gameplay; mua mở khóa; đầu thai thành kiếp mới", async () => {
    const name = "Luan Hoi Mot";
    const a = await join(name);
    const { c } = await playAndDie(a);
    const limbo = await waitFor(() => a.limbos[0]);
    expect(limbo.summary).toMatchObject({
      kiep: 1,
      realm: 1,
      tier: 8,
      minutes: 48,
      kills: 30,
      bossKills: 0,
    });
    const gain = limbo.summary.gain;
    expect(gain).toBeGreaterThan(15);
    expect(limbo.soul).toMatchObject({ kiep: 2, duyen: gain });
    expect(limbo.keepable).toEqual(["hac_ho_kiem"]);
    // hồ sơ: đã đặt lại, ở Hoàng Tuyền, đã cộng Duyên; chân linh trong file
    const saved = playerOf(name);
    expect([saved.realm, saved.tier, saved.exp, saved.coin]).toEqual([0, 0, 0, 0]);
    expect(saved.inventory.every((s: unknown) => s === null)).toBe(true);
    expect(saved.limbo).toMatchObject({
      credited: true,
      coinAtDeath: 250,
      counts: true,
      keepable: ["hac_ho_kiem"],
    });
    expect(soulOf(name)).toMatchObject({ kiep: 2, duyen: gain, duyenTotal: gain });
    expect(soulOf(name).history).toHaveLength(1);
    expect(soulOf(name).lastCreditedLife).toBe(saved.limbo.endedLifeId);
    // khoá gameplay: không đi được, không đánh, không hồi sinh theo đồng hồ
    const sp = serverState(a.room).players.get(a.room.sessionId)!;
    const pos = [sp.x, sp.y];
    a.room.send("input", { seq: 1, dx: 1, dy: 0 });
    a.room.send("attack", { angle: 0 });
    await sleep(400);
    expect([sp.x, sp.y]).toEqual(pos);
    expect(sp.dead).toBe(true);

    // mua mở khóa: đủ Duyên thì được (trừ + tăng nấc), không đủ / id rác thì toast và không đổi
    expect(a.souls[0]).toMatchObject({ kiep: 1, duyen: 0, unlocks: {}, origins: [] }); // tin lúc vào phòng
    a.room.send("soulBuy", { id: "du_am" });
    const bought = await waitFor(() => a.souls[1]);
    expect(bought).toMatchObject({ duyen: gain - 12, unlocks: { du_am: 1 } });
    const t0 = a.toasts.length;
    a.room.send("soulBuy", { id: "ky_vat" }); // 25 Duyên: chưa đủ
    for (const junk of ["constructor", "__proto__", 5, null, {}, ["du_am"]])
      a.room.send("soulBuy", { id: junk });
    a.room.send("soulBuy", "rác");
    await waitFor(() => a.toasts.length >= t0 + 2);
    expect(soulOf(name)).toMatchObject({ duyen: gain - 12, unlocks: { du_am: 1 } });
    expect(a.souls).toHaveLength(2); // vào phòng + một lần mua

    // đầu thai KHOAN DUNG (mục 58): đòi giữ đồ khi chưa mở Ký vật KHÔNG làm kẹt ở Hoàng Tuyền: vẫn đầu thai, đồ bị bỏ, toast báo phần đã bỏ.
    // Gửi hai tin cùng lúc: chỉ một lần đầu thai.
    a.room.send("rebirth", { keep: ["hac_ho_kiem"] });
    a.room.send("rebirth", { keep: ["hac_ho_kiem"] });
    const reborn = await waitFor(() => a.reborns[0]);
    expect(reborn.kiep).toBe(2);
    await sleep(300);
    expect(a.reborns).toHaveLength(1);
    expect(sp.dead).toBe(false);
    expect([sp.realm, sp.tier]).toEqual([0, 0]);
    const sr = serverRoom(a.room) as any;
    expect(sr.world.map.inTown(sp.x, sp.y)).toBe(true);
    expect(c).toBeDefined();
    // hồ sơ ghi SAU tin `reborn` (`await this.persist` ở `WorldRoom.rebirth`): chờ theo điều kiện thay vì đọc tệp sau `sleep(300)` cố định (runner chậm ghi muộn hơn 300 ms)
    await waitFor(
      () => playerOf(name).limbo === undefined,
      4000,
      "hồ sơ đã ghi sau đầu thai (limbo bị xoá)",
    );
    const after = playerOf(name);
    expect(after.limbo).toBeUndefined();
    expect(a.toasts.some((t) => /Đầu thai:.*bỏ 1 món/.test(t.text))).toBe(true);
    expect(after.inventory.every((x: unknown) => x === null)).toBe(true); // đồ đòi giữ vượt ô đã bị bỏ
    // Hoàng Tuyền đóng: đi lại được, Duyên và mở khóa vẫn còn
    a.room.send("input", { seq: 99, dx: 1, dy: 0 });
    await waitFor(() => a.me().lastSeq === 99);
    expect(soulOf(name)).toMatchObject({ kiep: 2, duyen: gain - 12, unlocks: { du_am: 1 } });
  });

  // Lỗi gấp bản thật v0.5.1 (QUYET_DINH_M3 mục 58): nhân vật MỚI (kiếp 1, Phàm Nhân, chưa chơi phút nào) chết rồi KHÔNG đầu thai được
  it("nhân vật mới tinh chết ngay (kiếp không tính, chân linh trắng): gửi đúng tin client thật vẫn đầu thai được", async () => {
    const name = "Moi Tinh Chet";
    WorldRoomClass.achievements = true; // bản thật v0.5.1 chạy `ACHIEVEMENTS=on`
    const a = await join(name);
    const sr = serverRoom(a.room) as any;
    const sid = a.room.sessionId;
    const p = serverState(a.room).players.get(sid)!;
    p.x = sr.world.map.townPx.x + sr.world.map.townPx.r + 300;
    p.y = sr.world.map.townPx.y;
    const [, m] = [...serverState(a.room).monsters].find(([, mm]) => mm.kind === "lang")!;
    const { hurtPlayer } = await import("../systems/combat");
    hurtPlayer(sr.world, sid, p, 1e9, m);
    const limbo = await waitFor(() => a.limbos[0]);
    expect(limbo.summary).toMatchObject({ kiep: 1, realm: 0, tier: 0, gain: 0 });
    expect(playerOf(name).limbo).toMatchObject({ credited: true, counts: false });
    // người chơi thoát rồi đăng nhập lại (như `hanh` ở bản thật): Hoàng Tuyền hiện lại từ hồ sơ
    await leave(a);
    const b = await join(name);
    await waitFor(() => b.limbos[0]);
    const pb = serverState(b.room).players.get(b.room.sessionId)!;
    // đúng như client (`ui.ts`, nút Đầu thai): xuất thân mặc định, không giữ gì, KHÔNG có `engrave`
    b.room.send("rebirth", { origin: "pham_gia", keep: [] });
    const reborn = await waitFor(() => b.reborns[0], 4000).catch(() => undefined);
    expect(
      reborn,
      `không đầu thai được; toast: ${JSON.stringify(b.toasts.map((t) => t.text))}`,
    ).toBeDefined();
    expect(pb.dead).toBe(false);
    // `applyRebirth` đồng bộ (tin `reborn` đi trước) nhưng hồ sơ ghi SAU (`await this.persist` ở `WorldRoom.rebirth`): đọc tệp ngay là đua với ổ đĩa
    // (CI main 47843009813, 07/12: đỏ ở dòng này), nên chờ theo điều kiện thay vì đọc một lần
    await waitFor(
      () => playerOf(name).limbo === undefined,
      4000,
      "hồ sơ đã ghi sau đầu thai (limbo bị xoá)",
    );
    WorldRoomClass.achievements = false;
  });

  it("khắc chân linh (M7.2c): LimboMsg có `engravable`; đầu thai kèm `engrave` ghi vào chân linh, kiếp mới có chiêu tầng 1 ô trống; hai tin cùng lúc chỉ một lần đầu thai", async () => {
    const name = "Khac Chan Linh";
    const a = await join(name);
    const sr0 = serverRoom(a.room) as any;
    const sid0 = a.room.sessionId;
    const c0 = sr0.world.ctrl.get(sid0);
    // đã học ba chiêu (hai ô đầu gắn); chân linh mở nấc khắc 2 trước khi chết (qua kho chân linh thật)
    c0.skills = {
      learned: { hoa_van_kiem: 2, me_tung_bo: 1, ung_trao: 1 },
      slots: ["hoa_van_kiem", "me_tung_bo", "", ""],
    };
    c0.soul = await sr0.souls.update(c0.identity.soulKey, (x: any) => ({
      ...x,
      duyen: 500,
      duyenTotal: 500,
      unlocks: { khac: 2 },
    }));
    await playAndDie(a);
    const limbo = await waitFor(() => a.limbos[0]);
    expect(limbo.engravable).toEqual(["hoa_van_kiem", "me_tung_bo", "ung_trao"]);
    expect(limbo.soul.engraved ?? []).toEqual([]);
    expect(playerOf(name).limbo.engravable).toEqual(["hoa_van_kiem", "me_tung_bo", "ung_trao"]); // lưu cùng hồ sơ

    // (lựa chọn xấu KHÔNG còn bị từ chối: xem test 'đầu thai khoan dung' bên dưới và `rebirth-choice.test.ts`)
    // hợp lệ, gửi hai tin cùng lúc: chỉ MỘT lần đầu thai, chân linh khắc đúng hai chiêu
    const skills: SkillsMsg[] = [];
    a.room.onMessage("skills", (m: SkillsMsg) => skills.push(m));
    a.room.send("rebirth", { keep: [], engrave: ["me_tung_bo", "hoa_van_kiem"] });
    a.room.send("rebirth", { keep: [], engrave: ["ung_trao"] }); // tin thứ hai KHÁC: không được ghi đè chân linh sau khi đã đầu thai
    const reborn = await waitFor(() => a.reborns[0]);
    expect(reborn.kiep).toBe(2);
    await sleep(300);
    expect(a.reborns).toHaveLength(1);
    expect(soulOf(name).engraved).toEqual(["me_tung_bo", "hoa_van_kiem"]);
    const book = sr0.world.ctrl.get(sid0).skills;
    expect(book.learned).toEqual({ me_tung_bo: 1, hoa_van_kiem: 1 }); // tầng 1, ung_trao không khắc nên mất
    expect(book.slots).toEqual(["", "", "", ""]);
    const sk = await waitFor(() => skills.find((m) => m.learned.me_tung_bo === 1));
    expect(sk.slots).toEqual(["", "", "", ""]);
    // hồ sơ ghi SAU tin `reborn`: chờ limbo bị xoá (cùng một lần ghi với sách chiêu) rồi mới đọc, không dựa vào `sleep(300)` ở trên
    await waitFor(
      () => playerOf(name).limbo === undefined,
      4000,
      "hồ sơ đã ghi sau đầu thai (limbo bị xoá)",
    );
    expect(playerOf(name).skills.learned).toEqual({ me_tung_bo: 1, hoa_van_kiem: 1 });
  });

  it("REGEN mục 58 (hanh/hanh1): chân linh MỚI TINH 0 ô giữ / 0 ô khắc + client gửi keep/engrave vượt ô KHÔNG làm kẹt ở Hoàng Tuyền — đầu thai vẫn xong (mã sai: validateRebirth trả null, tin bị từ chối)", async () => {
    // Tái hiện chính xác `hanh`/`hanh1` (QUYET_DINH_M3 mục 58): kiếp 1, chân linh mới tinh
    // (unlocks rỗng => keepSlotsOf = engraveSlotsOf = 0), Duyên đã cộng, màn Hoàng Tuyền đã hiện,
    // nhưng client gửi keep/engrave KHÔNG rỗng (vượt 0 ô) => validateRebirth trả null => "Lựa chọn đầu thai không hợp lệ" + dừng => kẹt.
    const name = "Luan Hoi Hanh";
    const a = await join(name);
    await playAndDie(a);
    const limbo = await waitFor(() => a.limbos[0]);
    const sr = serverRoom(a.room) as any;
    const sid = a.room.sessionId;
    const c = sr.world.ctrl.get(sid);
    // chân linh mới tinh: KHÔNG mở ô Ký vật, KHÔNG mở ô khắc => 0 / 0 ô (đúng như `hanh`)
    expect(keepSlotsOf(c.soul.unlocks)).toBe(0);
    expect(engraveSlotsOf(c.soul.unlocks)).toBe(0);
    // dù có trang bị chụp được (keepable KHÔNG rỗng) thì 0 ô giữ vẫn khiến giữ lại bị vượt ô
    expect(limbo.keepable).toContain("hac_ho_kiem");
    // client (màn Hoàng Tuyền / Tam Sinh Thạch) gửi keep/engrave vượt ô => CŨNG là ca thường sau mục 51
    a.room.send("rebirth", { keep: ["hac_ho_kiem"], engrave: ["me_tung_bo"] });
    const reborn = await waitFor(() => a.reborns[0]);
    expect(reborn.kiep).toBe(2); // KHÔNG kẹt: đầu thai xong, kiếp 2
    expect(sr.world.ctrl.get(sid).limbo).toBeUndefined();
    expect(soulOf(name).engraved).toEqual([]); // 0 ô khắc => không khắc gì (không xoá, cũng không thêm)
    expect(soulOf(name).kiep).toBe(2);
    // báo người chơi phần đã bỏ bằng toast info ("Đầu thai: ..."), KHÔNG phải toast từ chối khiến màn Hoàng Tuyền đóng sai
    expect(a.toasts.some((t) => /Đầu thai:/.test(t.text) && t.tone === "info")).toBe(true);
  });

  it("đầu thai khoan dung (mục 58): tin xấu (chiêu lạ, quá ô, xuất thân chưa mở) KHÔNG làm kẹt ở Hoàng Tuyền: phần sai bị bỏ, chân linh đã khắc giữ nguyên, có toast báo", async () => {
    const name = "Khoan Dung Xau";
    const a = await join(name);
    const sr = serverRoom(a.room) as any;
    const sid = a.room.sessionId;
    const c = sr.world.ctrl.get(sid);
    c.soul = await sr.souls.update(c.identity.soulKey, (x: any) => ({
      ...x,
      unlocks: { khac: 2 },
      engraved: ["me_tung_bo"],
    }));
    await playAndDie(a);
    await waitFor(() => a.limbos[0]);
    // MỘT chiêu lạ + quá ô + xuất thân chưa mở + giữ đồ khi chưa mở Ký vật: vẫn đầu thai
    a.room.send("rebirth", {
      origin: "the_tu",
      keep: ["hac_ho_kiem"],
      engrave: ["huyen_bang_chi", "me_tung_bo", "hoa_van_kiem"],
    });
    const reborn = await waitFor(() => a.reborns[0]);
    expect(reborn.kiep).toBe(2);
    expect(soulOf(name).engraved).toEqual(["me_tung_bo"]); // chiêu lạ => bỏ CẢ phần khắc, KHÔNG xoá chiêu đã khắc
    expect(sr.world.ctrl.get(sid).origin).toBe("pham_gia");
    expect(sr.world.ctrl.get(sid).limbo).toBeUndefined();
    expect(a.toasts.some((t) => /Đầu thai:.*xuất thân.*khắc chiêu/.test(t.text))).toBe(true);
  });

  it("đầu thai KHÔNG gửi `engrave`: giữ nguyên chiêu đã khắc từ trước (client cũ / không đổi ý)", async () => {
    const name = "Khac Giu Nguyen";
    const a = await join(name);
    const sr = serverRoom(a.room) as any;
    const sid = a.room.sessionId;
    const c = sr.world.ctrl.get(sid);
    c.soul = await sr.souls.update(c.identity.soulKey, (x: any) => ({
      ...x,
      unlocks: { khac: 1 },
      engraved: ["me_tung_bo"],
    }));
    await playAndDie(a);
    const limbo = await waitFor(() => a.limbos[0]);
    expect(limbo.engravable).toEqual(["me_tung_bo"]); // chiêu đang khắc luôn nằm trong danh sách để đổi ý
    a.room.send("rebirth", { keep: [] });
    await waitFor(() => a.reborns[0]);
    expect(soulOf(name).engraved).toEqual(["me_tung_bo"]);
    expect(sr.world.ctrl.get(sid).skills.learned).toEqual({ me_tung_bo: 1 });
    // gửi `engrave: []` ở lần sau thì xoá hết khắc (kiểm ở test đơn vị của validateRebirth)
  });

  it("khắc chân linh: người chơi RỜI PHÒNG trong lúc chờ ghi chân linh thì KHÔNG đầu thai ma (hồ sơ vẫn ở Hoàng Tuyền, vào lại chọn tiếp được)", async () => {
    const name = "Khac Roi Phong";
    const { FileSoulStore, soulsDir } = await import("../soul");
    const real = new FileSoulStore(soulsDir());
    // cổng Promise: lần `update` được "treo" cho tới khi test cho chạy (mô phỏng đĩa chậm); lúc chưa treo thì chạy thẳng
    let gate: { entered: boolean; release: () => void } | null = null;
    WorldRoomClass.souls = {
      get: (id) => real.get(id),
      create: (id, init) => real.create(id, init),
      update: (id, fn) => {
        const g = gate;
        if (!g) return real.update(id, fn);
        gate = null;
        return new Promise((resolve, reject) => {
          g.entered = true;
          g.release = () => real.update(id, fn).then(resolve, reject);
        });
      },
      delete: (id) => real.delete(id),
    };
    try {
      const a = await join(name);
      const sr = serverRoom(a.room) as any;
      const sid = a.room.sessionId;
      const c = sr.world.ctrl.get(sid);
      c.skills = {
        learned: { hoa_van_kiem: 2, me_tung_bo: 1 },
        slots: ["hoa_van_kiem", "me_tung_bo", "", ""],
      };
      c.soul = await sr.souls.update(c.identity.soulKey, (x: any) => ({
        ...x,
        duyen: 500,
        duyenTotal: 500,
        unlocks: { khac: 2 },
      }));
      await playAndDie(a);
      await waitFor(() => a.limbos[0]);
      const kiepBefore = soulOf(name).kiep;
      // tin `rebirth` có khắc: lần ghi chân linh bị treo
      const held = { entered: false, release: () => {} };
      gate = held;
      a.room.send("rebirth", { keep: [], engrave: ["hoa_van_kiem"] });
      await waitFor(() => held.entered);
      // người chơi thoát hẳn trong lúc chờ: nhân vật bị gỡ khỏi phòng, hồ sơ lưu lại vẫn ở Hoàng Tuyền
      await leave(a);
      expect(sr.world.ctrl.get(sid)).toBeUndefined();
      expect(playerOf(name).limbo).toBeDefined();
      // đĩa xong: chân linh ĐÃ ghi (ghi trước là chủ ý) nhưng KHÔNG dựng kiếp mới cho người đã đi (không `applyRebirth`, không lưu đè hồ sơ)
      held.release();
      // chờ THEO ĐIỀU KIỆN (chân linh đã ghi xuống đĩa) thay vì ngủ cố định 500 ms: CI chậm thì `sleep(500)` kết thúc trước lúc ghi xong (đỏ ngẫu nhiên ở #652)
      await waitFor(() => soulOf(name).engraved.length > 0, 8000);
      await sleep(100); // và chừa một nhịp để chắc KHÔNG có `applyRebirth` chạy muộn sau lần ghi
      expect(soulOf(name).engraved).toEqual(["hoa_van_kiem"]);
      expect(soulOf(name).kiep).toBe(kiepBefore);
      expect(playerOf(name).limbo).toBeDefined();
      // vào lại: vẫn ở Hoàng Tuyền với chiêu khắc đã chọn, đầu thai bình thường
      const b = await join(name);
      const limbo = await waitFor(() => b.limbos[0]);
      expect(limbo.soul.engraved).toEqual(["hoa_van_kiem"]);
      b.room.send("rebirth", { keep: [] });
      await waitFor(() => b.reborns[0]);
      expect(soulOf(name).kiep).toBe(kiepBefore);
    } finally {
      WorldRoomClass.souls = null;
    }
  });

  it("thoát giữa lúc ở Hoàng Tuyền rồi vào lại: nhận lại màn hình Hoàng Tuyền, Duyên KHÔNG bị cộng hai lần", async () => {
    const name = "Luan Hoi Hai";
    const a = await join(name);
    await playAndDie(a);
    const first = await waitFor(() => a.limbos[0]);
    await leave(a);
    const b = await join(name);
    const again = await waitFor(() => b.limbos[0]);
    expect(again.summary).toEqual(first.summary);
    expect(again.soul).toEqual(first.soul);
    expect(b.me().dead).toBe(true);
    expect(b.me().realm).toBe(0);
    expect(soulOf(name).duyen).toBe(first.summary.gain);
    expect(soulOf(name).kiep).toBe(2);
  });

  it("sập giữa lúc ghi hồ sơ và cộng Duyên: vào lại thì cộng đúng một lần rồi hiện màn hình; cộng lại không đổi", async () => {
    const name = "Luan Hoi Ba";
    const { FileSoulStore, soulsDir } = await import("../soul");
    const real = new FileSoulStore(soulsDir());
    let failNext = true;
    WorldRoomClass.souls = {
      get: (id) => real.get(id),
      create: (id, init) => real.create(id, init),
      update: (id, fn) => {
        if (failNext) {
          failNext = false;
          return Promise.reject(new Error("đĩa lỗi giữa chừng"));
        }
        return real.update(id, fn);
      },
      delete: (id) => real.delete(id),
    };
    vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      const a = await join(name);
      await playAndDie(a);
      await waitFor(() => failNext === false); // lần cộng đầu bị lỗi
      await sleep(300);
      // đã ghi Hoàng Tuyền (đặt lại) nhưng CHƯA cộng Duyên, chưa có màn hình
      expect(playerOf(name).limbo).toMatchObject({ credited: false });
      expect(soulOf(name)).toMatchObject({ kiep: 1, duyen: 0 });
      expect(a.limbos).toHaveLength(0);
      // người chơi bấm đầu thai khi chưa ghi sổ: bị chặn
      a.room.send("rebirth", { keep: [] });
      await sleep(200);
      expect(a.reborns).toHaveLength(0);
      await leave(a);
      // vào lại: cộng bù, hiện màn hình
      const b = await join(name);
      const limbo = await waitFor(() => b.limbos[0]);
      expect(limbo.soul).toMatchObject({ kiep: 2, duyen: limbo.summary.gain });
      expect(soulOf(name)).toMatchObject({ kiep: 2, duyen: limbo.summary.gain });
      expect(playerOf(name).limbo.credited).toBe(true);
      // gọi cộng lần nữa cho cùng kiếp (như chạy lại sau sập): không đổi gì
      const sr = serverRoom(b.room) as any;
      await sr.creditLimbo(b.room.sessionId);
      expect(soulOf(name)).toMatchObject({ kiep: 2, duyen: limbo.summary.gain });
    } finally {
      WorldRoomClass.souls = null;
      vi.restoreAllMocks();
    }
  });

  it("chết ở bản đồ khác: đầu thai xong được đưa về Lạc Hà (travelTo), hồ sơ ghi bản đồ mặc định", async () => {
    const name = "Luan Hoi Bon";
    const hp = getMap(HAC_PHONG_ID)!;
    const first = await join(name);
    await leave(first);
    writePlayer(name, {
      mapId: HAC_PHONG_ID,
      x: Math.round(hp.townPx.x),
      y: Math.round(hp.townPx.y),
    });
    const a = await join(name, secretOf(name), HAC_PHONG_ID);
    const sr = serverRoom(a.room) as any;
    const sid = a.room.sessionId;
    const p = serverState(a.room).players.get(sid)!;
    sr.world.ctrl.get(sid).life = { playMs: 10 * 60_000, kills: 3, bossKills: 0 };
    p.realm = 1;
    p.tier = 2;
    p.x = hp.townPx.x + hp.townPx.r + 600;
    p.y = hp.townPx.y - 300;
    const [, m] = [...serverState(a.room).monsters].find(([, mm]) => mm.kind === "ho")!;
    const { hurtPlayer } = await import("../systems/combat");
    hurtPlayer(sr.world, sid, p, 1e9, m);
    await waitFor(() => a.limbos[0]);
    expect(playerOf(name).mapId).toBe(HAC_PHONG_ID); // chết ở Hắc Phong Cốc: hồ sơ ở lại bản đồ đó cho tới khi đầu thai
    const travel: { mapId: string }[] = [];
    a.room.onMessage("travelTo", (mm: { mapId: string }) => travel.push(mm));
    a.room.send("rebirth", { keep: [] });
    await waitFor(() => travel.length === 1);
    expect(travel[0].mapId).toBe(DEFAULT_MAP_ID);
    await waitFor(() => !a.room.connection.isOpen);
    const saved = playerOf(name);
    expect([saved.mapId, saved.limbo, saved.realm]).toEqual([DEFAULT_MAP_ID, undefined, 0]);
    const b = await join(name); // vào phòng Lạc Hà, còn sống ở trấn
    expect(b.me().dead).toBe(false);
    expect(serverRoom(b.room).mapId).toBe(DEFAULT_MAP_ID);
    expect(soulOf(name).kiep).toBe(2);
  });

  it("vào phòng nhận ngay tin `soul` của chân linh (HUD ghi kiếp N): kiếp, Duyên, mở khóa đúng như trong file", async () => {
    const name = "Luan Hoi Soul";
    const a = await join(name);
    expect(await waitFor(() => a.souls[0])).toMatchObject({ kiep: 1, duyen: 0 });
    await leave(a);
    writeFileSync(
      path.join(dataDir, "souls", `${sha(name)}.json`),
      JSON.stringify({ ...soulOf(name), kiep: 4, duyen: 7, unlocks: { du_am: 2 } }),
    );
    const b = await join(name);
    const soul = await waitFor(() => b.souls[0]);
    expect(soul).toMatchObject({ kiep: 4, duyen: 7, unlocks: { du_am: 2 }, origins: [] });
    expect(b.souls).toHaveLength(1); // chỉ một tin lúc vào, không lặp
    expect(Object.keys(soul).sort()).toEqual(["duyen", "engraved", "kiep", "origins", "unlocks"]); // SoulView, không lộ lịch sử / mã kiếp
  });

  it("hồ sơ Hoàng Tuyền hỏng trong file (kiểu sai, id vật phẩm lạ) được làm sạch khi vào game", async () => {
    const name = "Luan Hoi Nam";
    const a = await join(name);
    await leave(a);
    writePlayer(name, {
      limbo: {
        endedLifeId: "life-x-0123456789",
        summary: {
          kiep: -4,
          realm: "a",
          tier: 1e30,
          minutes: -1,
          kills: "x",
          bossKills: null,
          gain: Infinity,
        },
        keepable: ["hoi_huyet_dan", "khong_co", 5, "hac_ho_kiem"],
        coinAtDeath: -9,
        counts: "yes",
        credited: true,
      },
    });
    const b = await join(name);
    const limbo = await waitFor(() => b.limbos[0]);
    expect(limbo.keepable).toEqual(["hac_ho_kiem"]); // chỉ trang bị có thật
    expect(limbo.summary.kiep).toBe(1);
    for (const v of [
      limbo.summary.minutes,
      limbo.summary.kills,
      limbo.summary.bossKills,
      limbo.summary.gain,
    ])
      expect(Number.isInteger(v) && v >= 0).toBe(true);
    // hồ sơ hỏng hẳn (không có endedLifeId): coi như không ở Hoàng Tuyền
    await leave(b);
    writePlayer(name, { limbo: { summary: {} } });
    const c = await join(name);
    await sleep(300);
    expect(c.limbos).toHaveLength(0);
    expect(c.me().dead).toBe(false);
  });
});

describe("sổ chiêu: lưu, nạp lại, gắn ô qua tin nhắn (M7.2a)", () => {
  const playerOf = (name: string) => {
    const f = readdirSync(dataDir)
      .filter((x) => x.endsWith(".json"))
      .find((x) => JSON.parse(readFileSync(path.join(dataDir, x), "utf8")).name === name)!;
    return JSON.parse(readFileSync(path.join(dataDir, f), "utf8"));
  };
  const writePlayer = (name: string, patch: Record<string, unknown>) => {
    const f = readdirSync(dataDir)
      .filter((x) => x.endsWith(".json"))
      .find((x) => JSON.parse(readFileSync(path.join(dataDir, x), "utf8")).name === name)!;
    const full = path.join(dataDir, f);
    writeFileSync(full, JSON.stringify({ ...JSON.parse(readFileSync(full, "utf8")), ...patch }));
  };
  const leave = leaveRoom;
  /** Nghe tin `skills` TRƯỚC khi gửi `skillSlot` (tin gửi lúc vào phòng tới trước khi client đăng ký được). */
  const listen = (a: { room: Room }) => {
    const msgs: SkillsMsg[] = [];
    a.room.onMessage("skills", (m: SkillsMsg) => msgs.push(m));
    return msgs;
  };

  it("hồ sơ có sổ chiêu: nạp đúng, gắn ô qua tin `skillSlot` được lưu lại; ô chưa mở / chiêu chưa học bị từ chối", async () => {
    const name = "Hoc Chieu Mot";
    const a0 = await join(name);
    await leave(a0);
    // Trúc Cơ sơ kỳ: ô 2 và 3 đã mở (L, U); đã học hai chiêu, mới gắn một
    writePlayer(name, {
      realm: 2,
      tier: 0,
      skills: {
        learned: { hoa_van_kiem: 2, bon_thach_quyen: 1 },
        slots: ["hoa_van_kiem", "", "", ""],
      },
    });
    const a = await join(name);
    const msgs = listen(a);
    // gắn chiêu thứ hai vào ô 3
    a.room.send("skillSlot", { slot: 3, skillId: "bon_thach_quyen" });
    const m = await waitFor(() => msgs.find((x) => x.slots[1] === "bon_thach_quyen"));
    expect(m.slots).toEqual(["hoa_van_kiem", "bon_thach_quyen", "", ""]);
    expect(m.learned).toEqual({ hoa_van_kiem: 2, bon_thach_quyen: 1 });
    expect(m.cd).toEqual([0, 0, 0, 0]);
    // tổng hồi chiêu: chiêu ở ô 2 (tầng 2) và ô 3 (tầng 1); ô trống = 0
    expect(m.cdMax[0]).toBeGreaterThan(0);
    expect(m.cdMax[1]).toBeGreaterThan(0);
    expect(m.cdMax[2]).toBe(0);
    expect(m.cdMax[3]).toBe(0);
    // ô 4 (I) mở từ Kim Đan; chiêu chưa học; id độc; tin sai kiểu: không đổi gì
    const n = msgs.length;
    for (const bad of [
      { slot: 4, skillId: "hoa_van_kiem" },
      { slot: 2, skillId: "me_tung_bo" },
      { slot: 2, skillId: "__proto__" },
      { slot: 99, skillId: "hoa_van_kiem" },
      "rác",
      null,
    ])
      a.room.send("skillSlot", bad);
    // Chờ âm: tin rác bị từ chối, không thay đổi sổ chiêu
    await sleep(300);
    expect(a.toasts.filter((t) => t.tone === "bad").length).toBeGreaterThanOrEqual(3);
    expect(msgs.slice(n).every((x) => x.slots.join() === "hoa_van_kiem,bon_thach_quyen,,")).toBe(
      true,
    );
    // rời phòng: sổ được LƯU
    await leave(a);
    const saved = await waitFor(
      () => {
        try {
          const raw = playerOf(name);
          if (raw.skills?.slots?.[1] === "bon_thach_quyen") return raw;
        } catch {
          return undefined;
        }
      },
      3000,
      "sổ chiêu được lưu xuống đĩa",
    );
    expect(saved.skills).toEqual({
      learned: { hoa_van_kiem: 2, bon_thach_quyen: 1 },
      slots: ["hoa_van_kiem", "bon_thach_quyen", "", ""],
    });
    // vào lại: nạp đúng (gỡ một ô để nhận tin và thấy sổ cũ còn nguyên)
    const b = await join(name);
    const msgs2 = listen(b);
    b.room.send("skillSlot", { slot: 2, skillId: "" });
    const m2 = await waitFor(() => msgs2[0]);
    expect(m2.slots).toEqual(["", "bon_thach_quyen", "", ""]);
    expect(m2.learned).toEqual({ hoa_van_kiem: 2, bon_thach_quyen: 1 });
  });

  it("hồ sơ độc / hỏng không làm hỏng vào phòng: chiêu lạ bị bỏ, tầng bị kẹp, ô chưa mở bị gỡ", async () => {
    const name = "Hoc Chieu Hai";
    const a0 = await join(name);
    await leave(a0);
    writePlayer(name, {
      realm: 1, // Luyện Khí: chỉ ô 2 mở
      skills: JSON.parse(
        '{"learned":{"__proto__":3,"constructor":9,"khong_co":2,"ung_trao":99,"me_tung_bo":-5},' +
          '"slots":["constructor","ung_trao","me_tung_bo",7]}',
      ),
    });
    const a = await join(name);
    const msgs = listen(a);
    a.room.send("skillSlot", { slot: 2, skillId: "ung_trao" });
    const m = await waitFor(() => msgs[0]);
    expect(Object.keys(m.learned).sort()).toEqual(["me_tung_bo", "ung_trao"]);
    expect(m.learned.ung_trao).toBe(3);
    expect(m.learned.me_tung_bo).toBe(1);
    expect(m.slots).toEqual(["ung_trao", "", "", ""]);
    // hồ sơ hoàn toàn sai kiểu: coi như chưa học gì
    await leave(a);
    writePlayer(name, { skills: "rác" });
    const b = await join(name);
    const msgs2 = listen(b);
    b.room.send("skillSlot", { slot: 2, skillId: "" });
    const m2 = await waitFor(() => msgs2[0]);
    expect(m2.learned).toEqual({});
  });
});

describe("dùng chiêu thức qua server thật (M7.2b)", () => {
  it("tin `cast`: tốn linh lực, đặt hồi chiêu, chủ nhận `skills` (cd), người ở gần nhận `fx cast`; tin rác không làm gì", async () => {
    const a = await join("Dung Chieu");
    const b = await join("Nguoi Gan Chieu");
    const sid = a.room.sessionId;
    const world = (serverRoom(a.room) as any).world;
    const p = world.state.players.get(sid);
    const c = world.ctrl.get(sid);
    p.realm = 4; // đủ cảnh giới để cả bốn ô chiêu đã mở
    p.mp = p.maxMp;
    c.skills.learned.bon_thach_quyen = 1;
    c.skills.slots[0] = "bon_thach_quyen";
    const skills: SkillsMsg[] = [];
    a.room.onMessage("skills", (m: SkillsMsg) => skills.push(m));
    const fxA: any[] = [];
    const fxB: any[] = [];
    a.room.onMessage("fx", (m: any) => fxA.push(m));
    b.room.onMessage("fx", (m: any) => fxB.push(m));

    // tin rác: không tốn gì
    for (const bad of [
      "x",
      null,
      { slot: 99, angle: 0 },
      { slot: 2, angle: "0" },
      { slot: 3, angle: 0 },
    ])
      a.room.send("cast", bad);
    await sleep(250);
    expect(p.mp).toBe(p.maxMp);
    expect(c.skillCd).toEqual([0, 0, 0, 0]);

    a.room.send("cast", { slot: 2, angle: 0 });
    const sk = await waitFor(() => skills.find((m) => m.cd[0] > 0));
    expect(sk.cdMax[0]).toBeGreaterThan(0);
    expect(p.mp).toBeLessThan(p.maxMp);
    expect(c.skillCd[0]).toBeGreaterThan(0);
    const cast = await waitFor(() => fxB.find((m) => m.kind === "cast"));
    expect(cast).toMatchObject({ kind: "cast", by: sid, skill: "bon_thach_quyen" });
    expect(fxA.some((m) => m.kind === "cast")).toBe(true);

    // đang hồi chiêu: gửi lại ngay không tốn thêm
    const mp = p.mp;
    a.room.send("cast", { slot: 2, angle: 0 });
    await sleep(250);
    expect(p.mp).toBeGreaterThanOrEqual(mp);
  });
});
