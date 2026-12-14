// Kiểm tra tích hợp Colyseus THẬT cho Gặp Chặn Đường trên hai bản đồ Hóa Thần mới (Lang Hoang & Uy Vân Kinh, Issue #1603, Refs #1466, #1601):
// - Đăng ký đầy đủ phòng bản đồ thường và đấu trường (arena_lang_hoang, arena_uy_van)
// - Dùng DỮ LIỆU THẬT từ AMBUSH_SCENES và AMBUSH_FOES của shared (6 cảnh, 8 bầy Hóa Thần bậc 19-21)
// - Kiểm tra luồng bỏ chạy bằng tiền ở Lang Hoang (flee_coin, trừ đúng giá Hóa Thần, ghi đĩa map lang_hoang)
// - Kiểm tra luồng Chiến vào đấu trường Uy Vân Kinh (arena_uy_van, state quái Hóa Thần, hạ gục quái thắng trận -> travelTo về uy_van chỗ cũ)
// - Kiểm tra luồng bỏ chạy giữa trận bằng tu vi ở Uy Vân Kinh (flee_exp)
// - Kiểm tra bảo vệ cảnh giới: nhân vật cảnh giới thấp (Luyện Khí step 1) ở Lang Hoang không gặp bầy Hóa Thần.
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { Server, matchMaker } from "colyseus";
import { WebSocketTransport } from "@colyseus/ws-transport";
import { Client, type Room } from "colyseus.js";
import {
  AMBUSH_ARM_MS,
  AMBUSH_EXIT_MS,
  AMBUSH_FOES,
  AMBUSH_MSG,
  LANG_HOANG_ID,
  PROTOCOL_VERSION,
  UY_VAN_ID,
  arenaMapIdOf,
  getMap,
  roomNameOf,
  stepOf,
  type AmbushEndMsg,
  type AmbushOfferMsg,
  type AmbushStateMsg,
} from "@tien-gioi/shared";
import type { WorldRoom } from "./WorldRoom";
import type { WorldState } from "../schema";
import { listenWithRetry } from "../test-port";
import { ambushOf, rollAmbush } from "../systems/ambush";
import { killMonster } from "../systems/combat";
import { hashSecret, savePlayer, loadPlayer } from "../store";

const dataDir = mkdtempSync(path.join(tmpdir(), "tien-gioi-ambush-hoa-than-"));

let PORT = 0;
let server: Server;
const rooms: Room[] = [];

beforeAll(async () => {
  process.env.DATA_DIR = dataDir;
  process.env.AMBUSH = "on"; // bật chặn đường trên máy chủ thật
  const mod = await import("./WorldRoom");
  server = new Server({ transport: new WebSocketTransport(), gracefullyShutdown: false });
  mod.defineRooms(server);
  PORT = await listenWithRetry(server);
});

afterEach(async () => {
  await Promise.all(rooms.splice(0).map((r) => r.connection.isOpen && r.leave(true)));
  await sleep(150);
});

afterAll(async () => {
  delete process.env.AMBUSH;
  await server.gracefullyShutdown(false);
  rmSync(dataDir, { recursive: true, force: true });
});

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const WAIT_FLOOR_MS = 12_000;

async function waitFor<T>(
  fn: () => T | undefined | false,
  ms = 6000,
  what = "điều kiện",
): Promise<T> {
  const end = Date.now() + Math.max(ms, WAIT_FLOOR_MS);
  for (;;) {
    const v = fn();
    if (v) return v;
    if (Date.now() > end) throw new Error(`Hết thời gian chờ: ${what}`);
    await sleep(20);
  }
}

let seq = 0;
const secretOf = (name: string) => `secret-${name.replace(/\s/g, "")}-0123456789abcdef`;
const serverRoom = (room: Room) => matchMaker.getLocalRoomById(room.roomId) as WorldRoom;
const serverState = (room: Room) => serverRoom(room).state as WorldState;
const worldOf = (room: Room) => (serverRoom(room) as any).world;

interface Hero {
  name: string;
  room: Room;
  offers: AmbushOfferMsg[];
  ends: AmbushEndMsg[];
  states: AmbushStateMsg[];
  travel: { mapId: string; roomId?: string }[];
}

function listen(room: Room, h: Hero) {
  room.onMessage(AMBUSH_MSG.offer, (m: AmbushOfferMsg) => h.offers.push(m));
  room.onMessage(AMBUSH_MSG.end, (m: AmbushEndMsg) => h.ends.push(m));
  room.onMessage(AMBUSH_MSG.state, (m: AmbushStateMsg) => h.states.push(m));
  room.onMessage("travelTo", (m: { mapId: string; roomId?: string }) => h.travel.push(m));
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
    "soul",
  ])
    room.onMessage(t, () => {});
}

async function join(h: Hero, roomIdOrName: string, byId: boolean) {
  const client = new Client(`ws://localhost:${PORT}`);
  const opts = { v: PROTOCOL_VERSION, name: h.name, secret: secretOf(h.name) };
  const room = byId
    ? await client.joinById(roomIdOrName, opts)
    : await client.joinOrCreate(roomIdOrName, opts);
  h.room = room;
  listen(room, h);
  rooms.push(room);
  await waitFor(
    () => (room.state as any)?.players?.get(room.sessionId),
    4000,
    "player state đồng bộ",
  );
}

async function spawnOnMap(
  prefix: string,
  mapId: string,
  opts: { realm?: number; tier?: number; coin?: number; exp?: number } = {},
): Promise<{ h: Hero; w: any; sid: string; p: any; c: any }> {
  const name = `${prefix}${++seq}`; // <= 16 ký tự
  const secret = secretOf(name);
  const map = getMap(mapId)!;
  const startX = map.townPx.x + map.townPx.r + 600;
  const startY = map.townPx.y;

  // Khởi tạo hồ sơ sẵn ở đúng bản đồ mapId để onAuth không từ chối JOIN_WRONG_MAP
  const now = new Date().toISOString();
  await savePlayer({
    name,
    secretHash: hashSecret(secret),
    realm: opts.realm ?? 5,
    tier: opts.tier ?? 0,
    exp: opts.exp ?? 100_000,
    coin: opts.coin ?? 100_000,
    mapId,
    x: startX,
    y: startY,
    createdAt: now,
    updatedAt: now,
  });

  const h: Hero = { name, room: undefined as never, offers: [], ends: [], states: [], travel: [] };
  await join(h, roomNameOf(mapId), false);

  const w = worldOf(h.room);
  // Đảm bảo xúc xắc luôn trúng
  w.ambush.random = () => 0;

  const sid = h.room.sessionId;
  const p = serverState(h.room).players.get(sid)!;
  const c = w.ctrl.get(sid);

  p.exp = opts.exp ?? 100_000;
  p.expMax = 200_000;
  c.coin = opts.coin ?? 100_000;
  p.hp = p.maxHp;

  ambushOf(w, c).cooldownUntil = 0;
  c.lastHitAt = 0;

  // Dọn quái hoang dã phòng để tránh bị tấn công khi đang thử
  for (const id of [...w.mctrl.keys()]) {
    w.state.monsters.delete(id);
    w.mctrl.delete(id);
  }

  return { h, w, sid, p, c };
}

describe("Chặn đường bản đồ Hóa Thần (Lang Hoang & Uy Vân Kinh) qua Colyseus thật", () => {
  it("Lang Hoang: nhân vật Hóa Thần (step 19) gặp bầy Hóa Thần thật, chọn flee_coin trừ đúng tiền Hóa Thần và lưu đĩa map lang_hoang", async () => {
    const { h, w, sid, p, c } = await spawnOnMap("LHHero", LANG_HOANG_ID, {
      realm: 5,
      tier: 0,
      coin: 150_000,
    });
    expect(stepOf(p.realm, p.tier)).toBe(19);

    // Kích hoạt chặn đường
    expect(rollAmbush(w, sid, p, c)).toBe(true);

    const offer = await waitFor(() => h.offers[0], 4000, "nhận ambushOffer Lang Hoang");
    expect(offer.id).toMatch(/^[a-f0-9]{16}$/);

    // Bầy thuộc 1 trong các bầy Lang Hoang Hóa Thần thật từ AMBUSH_FOES
    const validLangHoangFoes = AMBUSH_FOES.filter((g) => g.mapId === LANG_HOANG_ID).map(
      (g) => g.name,
    );
    expect(validLangHoangFoes.length).toBeGreaterThan(0);
    expect(validLangHoangFoes).toContain(offer.foe.name);
    expect(offer.price.coin.enough).toBe(true);
    expect(offer.price.coin.price).toBeGreaterThan(0);
    expect(offer.price.exp).toBeGreaterThan(0);

    // Gửi seen -> chờ arm time -> chọn flee_coin
    h.room.send(AMBUSH_MSG.seen, { id: offer.id });
    await sleep(AMBUSH_ARM_MS + 80);
    h.room.send(AMBUSH_MSG.choose, { id: offer.id, choice: "flee_coin" });

    const end = await waitFor(() => h.ends[0], 4000, "nhận ambushEnd fled");
    expect(end).toEqual({ result: "fled", paid: { coin: offer.price.coin.price } });
    expect(c.coin).toBe(150_000 - offer.price.coin.price);

    // Hồ sơ lưu trên đĩa: đúng map lang_hoang, tiền đã trừ, có cooldown
    const saved = await loadPlayer(h.name);
    expect(saved?.mapId).toBe(LANG_HOANG_ID);
    expect(saved?.coin).toBe(150_000 - offer.price.coin.price);
    expect(saved?.ambushUntil).toBeGreaterThan(Date.now());
    expect(saved?.ambushDaily?.n).toBe(1);
  }, 20_000);

  it("Uy Vân Kinh: nhân vật Hóa Thần (step 20) chọn fight -> vào đấu trường arena_uy_van -> diệt quái -> thắng trận và tự về uy_van chỗ cũ", async () => {
    const { h, w, sid, p, c } = await spawnOnMap("UVHero", UY_VAN_ID, {
      realm: 5,
      tier: 1, // step 20 (Trung kỳ)
      coin: 100_000,
      exp: 50_000,
    });
    expect(stepOf(p.realm, p.tier)).toBe(20);

    const origin = { x: p.x, y: p.y };

    expect(rollAmbush(w, sid, p, c)).toBe(true);
    const offer = await waitFor(() => h.offers[0], 4000, "nhận ambushOffer Uy Vân");

    const validUyVanFoes = AMBUSH_FOES.filter((g) => g.mapId === UY_VAN_ID).map((g) => g.name);
    expect(validUyVanFoes.length).toBeGreaterThan(0);
    expect(validUyVanFoes).toContain(offer.foe.name);

    // Xác nhận thấy và chọn Chiến
    h.room.send(AMBUSH_MSG.seen, { id: offer.id });
    await sleep(AMBUSH_ARM_MS + 80);
    h.room.send(AMBUSH_MSG.choose, { id: offer.id, choice: "fight" });

    // Nhận travelTo vào đấu trường Uy Vân
    const go = await waitFor(() => h.travel[0], 6000, "nhận travelTo vào đấu trường Uy Vân");
    expect(go.mapId).toBe(arenaMapIdOf(UY_VAN_ID));
    expect(typeof go.roomId).toBe("string");

    h.travel.length = 0;
    // Client join vào phòng đấu trường solo
    await join(h, go.roomId!, true);

    const arenaRoom = serverRoom(h.room);
    const wArena = (arenaRoom as any).world;
    expect(wArena.arena).not.toBeNull();
    expect(wArena.map.def.id).toBe(arenaMapIdOf(UY_VAN_ID));

    // Nhận ambushState
    const state = await waitFor(() => h.states[0], 4000, "nhận ambushState trong arena_uy_van");
    expect(state.msLeft).toBeGreaterThan(0);
    expect(serverState(h.room).monsters.size).toBeGreaterThan(0);

    // Mọi quái trong đấu trường đều có cờ arena
    for (const mc of wArena.mctrl.values()) {
      expect(mc.arena).toBe(true);
    }

    // Hồ sơ đĩa giữa trận: vẫn lưu ở Uy Vân Kinh tại toạ độ gốc
    const midSaved = await loadPlayer(h.name);
    expect(midSaved?.mapId).toBe(UY_VAN_ID);
    expect(Math.abs((midSaved?.x ?? 0) - origin.x)).toBeLessThan(5);
    expect(Math.abs((midSaved?.y ?? 0) - origin.y)).toBeLessThan(5);

    // Người chơi hành động di chuyển để arena ghi nhận acted = true
    const pArena = serverState(h.room).players.get(h.room.sessionId)!;
    pArena.x += 100;
    await waitFor(() => wArena.arena.acted, 3000, "người chơi ghi nhận acted");

    // Giết toàn bộ quái trong đấu trường để giành chiến thắng
    const arenaSid = h.room.sessionId;
    for (const mid of [...wArena.mctrl.keys()]) {
      const mc = wArena.mctrl.get(mid);
      mc.damageBy.set(arenaSid, 50);
      killMonster(wArena, mid, mc);
    }

    // Đấu trường kết thúc -> nhận ambushEnd kết quả won
    const end = await waitFor(() => h.ends[0], 4000, "nhận ambushEnd won");
    expect(end.result).toBe("won");
    expect(end.rewards?.exp).toBeGreaterThan(0);

    // Sau AMBUSH_EXIT_MS tự gửi travelTo về lại bản đồ Uy Vân gốc
    const back = await waitFor(
      () => h.travel.find((t) => t.mapId === UY_VAN_ID),
      AMBUSH_EXIT_MS + 4000,
      "travelTo về lại uy_van",
    );
    expect(back?.mapId).toBe(UY_VAN_ID);
  }, 25_000);

  it("Uy Vân Kinh: nhân vật Hóa Thần chọn flee_exp giữa trận trong arena_uy_van -> trừ tu vi và về lại uy_van", async () => {
    const { h, w, sid, p, c } = await spawnOnMap("UVFlee", UY_VAN_ID, {
      realm: 5,
      tier: 2, // step 21 (Hậu kỳ)
      exp: 80_000,
    });
    const exp0 = p.exp;
    const origin = { x: p.x, y: p.y };

    expect(rollAmbush(w, sid, p, c)).toBe(true);
    const offer = await waitFor(() => h.offers[0], 4000, "nhận ambushOffer");

    h.room.send(AMBUSH_MSG.seen, { id: offer.id });
    await sleep(AMBUSH_ARM_MS + 80);
    h.room.send(AMBUSH_MSG.choose, { id: offer.id, choice: "fight" });

    const go = await waitFor(() => h.travel[0], 6000, "nhận travelTo");
    h.travel.length = 0;
    await join(h, go.roomId!, true);

    await waitFor(() => h.states.at(-1), 4000, "nhận ambushState");

    // Chọn bỏ chạy giữa trận bằng tu vi
    h.room.send(AMBUSH_MSG.flee, { choice: "flee_exp" });

    const end = await waitFor(() => h.ends[0], 4000, "nhận ambushEnd fled");
    expect(end.result).toBe("fled");
    expect(end.paid?.exp).toBeGreaterThan(0);

    // Hồ sơ đã ghi nhận mức trừ tu vi và mapId là uy_van
    const saved = await loadPlayer(h.name);
    expect(saved?.mapId).toBe(UY_VAN_ID);
    expect(saved?.exp).toBe(exp0 - end.paid!.exp!);
    expect(Math.abs((saved?.x ?? 0) - origin.x)).toBeLessThan(5);

    // Nhận travelTo về lại bản đồ Uy Vân
    const back = await waitFor(
      () => h.travel.find((t) => t.mapId === UY_VAN_ID),
      AMBUSH_EXIT_MS + 4000,
      "travelTo về uy_van sau khi bỏ chạy",
    );
    expect(back?.mapId).toBe(UY_VAN_ID);
  }, 25_000);

  it("Bảo vệ cảnh giới: nhân vật Luyện Khí (step 1) ở Lang Hoang không thể gặp bầy Hóa Thần", async () => {
    const { h, w, sid, p, c } = await spawnOnMap("LKHero", LANG_HOANG_ID, {
      realm: 1, // Luyện Khí
      tier: 0, // step 1
    });
    expect(stepOf(p.realm, p.tier)).toBe(1);

    // Ở Lang Hoang, toàn bộ 4 bầy Hóa Thần yêu cầu minStep: 19, maxStep: 21
    // Người chơi step 1 không thoả mãn điều kiện chọn bầy
    expect(rollAmbush(w, sid, p, c)).toBe(false);

    // Chờ một chút khẳng định không nhận bất kỳ ambushOffer nào
    await sleep(300);
    expect(h.offers).toHaveLength(0);
  }, 10_000);
});
