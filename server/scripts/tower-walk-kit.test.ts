// Vô Nhai Uyên — kịch bản bot đi tháp THẬT (lát T6, #2057 phần 2): bot solo vào tháp qua NPC Thủ Môn, hạ mục tiêu (giết server-side),
// thắng tầng, nhận thưởng ĐÚNG MỘT LẦN qua vòng ghi-đọc chân linh thật (`Soul.tower` trong `<DATA_DIR>/souls/`).
//
// Mẫu: `dungeon-stress.test.ts` (máy chủ Colyseus thật + `listenWithRetry` + `followTravel` joinById + truy cập `world` server-side
// + `waitFor` theo điều kiện — KHÔNG `sleep` cố định). Tháp tái dụng vòng đời phòng tạm của bí cảnh: `towerEnter` mở run → `dungeonInvite`
// → `dungeonEnter` → `travelTo` → joinById vào phòng tháp (bản đồ Linh Hư) → `towerMemberJoined` sinh tầng đầu. Thưởng đi đường riêng
// (`onTowerWin` → `towerWin`: ghi sổ chân linh TRƯỚC, trao SAU), nên test kiểm `daily.floors` tăng ĐÚNG 1 (không nhân đôi).
const dataDir = mkdtempSync(path.join(tmpdir(), "tien-gioi-tower-walk-"));
process.env.DATA_DIR = dataDir;

import { mkdtempSync, readFileSync, existsSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";

import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { Server, matchMaker } from "colyseus";
import { WebSocketTransport } from "@colyseus/ws-transport";
import { Client, type Room } from "colyseus.js";
import {
  DEFAULT_MAP_ID,
  DUNGEON_MSG,
  NPC_BY_ID,
  TOWER_DAILY_FLOORS,
  TOWER_MIN_REALM,
  TOWER_MSG,
  TOWER_REWARD,
  roomNameOf,
  towerFloorOf,
  type SoulTower,
  type ToastMsg,
  type TravelToMsg,
} from "@tien-gioi/shared";
import type { WorldRoom } from "../src/rooms/WorldRoom";
import type { WorldState } from "../src/schema";
import { listenWithRetry } from "../src/test-port";
import { assertNotProd } from "./assert-not-prod";

let PORT = 0;
let server: Server;
let killMonster: typeof import("../src/systems/combat").killMonster;
const rooms: Room[] = [];
const VO_NHAI = NPC_BY_ID.vo_nhai!;
let seq = 0;

beforeAll(async () => {
  ({ killMonster } = await import("../src/systems/combat"));
  const { defineRooms } = await import("../src/rooms/WorldRoom");
  server = new Server({ transport: new WebSocketTransport(), gracefullyShutdown: false });
  defineRooms(server);
  // Cổng do hệ điều hành cấp (tự thử lại nếu EADDRINUSE giữa các tệp song song, #376/#570); luật cổng 2567 kiểm TRƯỚC mỗi lần nghe
  PORT = await listenWithRetry({
    listen: (p) => {
      assertNotProd(p, "tower-walk-kit-test");
      return server.listen(p);
    },
  });
});

afterEach(async () => {
  await Promise.all(rooms.splice(0).map((r) => r.connection.isOpen && r.leave(true)));
  await sleep(150);
});

afterAll(async () => {
  await server.gracefullyShutdown(false);
  rmSync(dataDir, { recursive: true, force: true });
});

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function waitFor<T>(
  fn: () => T | undefined | false | Promise<T | undefined | false>,
  ms = 5000,
  what = "điều kiện",
): Promise<T> {
  const end = Date.now() + ms;
  for (;;) {
    const v = await fn();
    if (v) return v;
    if (Date.now() > end) throw new Error(`Hết thời gian chờ ${what}`);
    await sleep(25);
  }
}

const secretOf = (name: string) => `sec-${name}-0123456789abcdef`;
const serverRoom = (room: Room) => matchMaker.getLocalRoomById(room.roomId) as WorldRoom;
const serverState = (room: Room) => serverRoom(room).state as WorldState;
const worldOf = (room: Room): any => (serverRoom(room) as any).world;

interface BotPlayer {
  name: string;
  secret: string;
  room: Room;
  invites: { runId: string }[];
  travelTos: TravelToMsg[];
  toasts: ToastMsg[];
  towerStates: import("@tien-gioi/shared").TowerStateMsg[];
}

function listen(room: Room, hero: BotPlayer) {
  room.onMessage(DUNGEON_MSG.invite, (m: { runId: string }) => hero.invites.push(m));
  room.onMessage("travelTo", (m: TravelToMsg) => hero.travelTos.push(m));
  room.onMessage("toast", (m: ToastMsg) => hero.toasts.push(m));
  room.onMessage(TOWER_MSG.state, (m: import("@tien-gioi/shared").TowerStateMsg) =>
    hero.towerStates.push(m),
  );
  for (const t of ["inv", "wallet", "quests", "dialog", "chat", "fx", "dmg", "soul", "party"]) {
    room.onMessage(t, () => {});
  }
}

/** Bot mới vào Lạc Hà, nạp cảnh giới Nguyên Anh (đủ vào tháp), đứng cạnh Thủ Môn Vô Nhai. */
async function spawnBot(name: string): Promise<BotPlayer> {
  const secret = secretOf(name);
  const client = new Client(`ws://localhost:${PORT}`);
  const room = await client.joinOrCreate(roomNameOf(DEFAULT_MAP_ID), { name, secret });
  rooms.push(room);
  const hero: BotPlayer = {
    name,
    secret,
    room,
    invites: [],
    travelTos: [],
    toasts: [],
    towerStates: [],
  };
  listen(room, hero);
  await waitFor(() => (room.state as any)?.players?.get(room.sessionId), 4000, "bot vào phòng");
  const p = serverState(room).players.get(room.sessionId)!;
  p.realm = TOWER_MIN_REALM; // Nguyên Anh: đủ cảnh giới vào tháp
  p.tier = 0;
  p.x = VO_NHAI.x; // đứng cạnh Thủ Môn Vô Nhai (trong NPC_RANGE)
  p.y = VO_NHAI.y;
  return hero;
}

/** Vào phòng tháp bằng joinById (sau khi nhận `travelTo`), đặt lại bộ đệm tin của phòng mới. */
async function followTravel(hero: BotPlayer, travel: TravelToMsg): Promise<Room> {
  const client = new Client(`ws://localhost:${PORT}`);
  const room = await client.joinById(travel.roomId!, { name: hero.name, secret: hero.secret });
  hero.room = room;
  hero.invites = [];
  hero.travelTos = [];
  hero.toasts = [];
  hero.towerStates = [];
  listen(room, hero);
  rooms.push(room);
  await waitFor(() => (room.state as any)?.players?.get(room.sessionId), 4000, "vào phòng tháp");
  return room;
}

/** Mở tháp tầng `floor` (đội trưởng solo): gửi `towerEnter`, nhận mời, `dungeonEnter`, vào phòng tháp, trả phòng tháp. */
async function enterTower(hero: BotPlayer, floor: number): Promise<Room> {
  hero.room.send(TOWER_MSG.enter, { npcId: "vo_nhai", floor });
  const invite = await waitFor(() => hero.invites[0], 4000, "nhận lời mời tháp");
  hero.room.send(DUNGEON_MSG.enter, { runId: invite.runId });
  const travel = await waitFor(
    () => hero.travelTos.find((t) => t.roomId),
    4000,
    "travelTo vào phòng tháp",
  );
  return followTravel(hero, travel);
}

/** Hạ HẾT quái của tầng (server-side): mỗi con gắn sát thương cho bot (đủ điều kiện thưởng) rồi giết. Hạ đủ mục tiêu = thắng tầng. */
function killAllTowerMonsters(room: Room, sid: string) {
  const w = worldOf(room);
  for (const [id, mc] of [...w.mctrl]) {
    if (mc.tower === undefined) continue; // chỉ quái của tầng Vô Nhai Uyên
    mc.damageBy.set(sid, 5000); // bot đã ra đòn → đủ điều kiện nhận thưởng tầng
    killMonster(w, id, mc);
  }
}

/** Đọc `Soul.tower` của bot từ file lưu chân linh `<DATA_DIR>/souls/<sha1(soulKey)>.json` (soulKey = tên chuẩn hoá thường). */
function readSoulTower(name: string): SoulTower | undefined {
  const key = createHash("sha1").update(name.normalize("NFC").toLowerCase()).digest("hex");
  const file = path.join(dataDir, "souls", `${key}.json`);
  if (!existsSync(file)) return undefined;
  return JSON.parse(readFileSync(file, "utf8")).tower;
}

describe("Vô Nhai Uyên — bot solo đi tháp (máy chủ thật, #2057 T6 phần 2)", () => {
  it("vào tháp tầng 1, hạ mục tiêu, thắng tầng: thưởng được GHI ĐÚNG MỘT LẦN vào chân linh (daily.floors = 1)", async () => {
    const bot = await spawnBot(`ThapBot ${++seq}`);
    await enterTower(bot, 1);

    // Chờ tầng 1 sinh quái (người đầu vào phòng thì `towerMemberJoined` dựng tầng).
    await waitFor(
      () => (worldOf(bot.room) as any).state.monsters.size > 0,
      5000,
      "tầng 1 sinh quái",
    );
    const sid = bot.room.sessionId;
    // Linh thạch là dữ liệu riêng (KHÔNG sync trong state chung, AGENTS.md): đọc qua PlayerCtrl, như dungeon-stress.
    const coinBefore = worldOf(bot.room).ctrl.get(sid)!.coin as number;

    // Hạ hết mục tiêu (server-side): kích hoạt `towerKilled` → hết mục tiêu → `clearFloor` → `onTowerWin` → `towerWin`.
    killAllTowerMonsters(bot.room, sid);

    // Thưởng đi đường riêng: ghi sổ chân linh TRƯỚC (`towerRecordWin` đếm daily.floors += 1), rồi trao Linh thạch.
    const saved = await waitFor(
      () => {
        const t = readSoulTower(bot.name);
        return t && t.best === 1 && t.daily?.floors === 1 ? t : undefined;
      },
      5000,
      "thắng tầng 1 ghi chân linh (best=1, daily.floors=1)",
    );
    expect(saved.best, "best lên tầng 1").toBe(1);
    expect(saved.daily!.floors, "daily.floors tăng đúng 1 — thưởng KHÔNG nhân đôi").toBe(1);

    // Linh thạch đã trao ĐÚNG MỘT lần = đúng phần thưởng của tầng 1 (so bằng tuyệt đối, KHÔNG chỉ `> coinBefore`:
    // bắt được cả "trao thừa" — trao hai / ba lần vẫn `> coinBefore`). Quái tháp KHÔNG rơi Linh thạch nên so bằng an toàn.
    // Chờ THEO ĐIỀU KIỆN số dư đã credit (KHÔNG đọc `ctrl.coin` đồng bộ ngay sau waitFor souls-file): `towerWin` ghi sổ
    // chân linh TRƯỚC (`souls.update` ghi file — điều kiện waitFor trên trả về ngay ở đây), trao Linh thạch SAU
    // (`payTowerFloorReward`). Dưới tải full-suite khe này rộng ra -> đọc đồng bộ bắt số dư TRƯỚC khi credit -> delta 0
    // flake (A nit #2031, họ hàng #2210). Chờ `=== phần thưởng` nên răng KHÔNG đổi: credit sai số (thừa/thiếu) thì KHÔNG
    // bao giờ khớp -> hết giờ ĐỎ.
    const f1 = towerFloorOf(1)!;
    const reward1 = TOWER_REWARD[f1.band][f1.kind].coin;
    await waitFor(
      () => (worldOf(bot.room).ctrl.get(sid)!.coin as number) - coinBefore === reward1,
      5000,
      "Linh thạch thưởng tầng 1 đã credit",
    );
    const coinAfter = worldOf(bot.room).ctrl.get(sid)!.coin as number;
    expect(coinAfter - coinBefore, "Linh thạch thưởng tầng 1 đúng MỘT lần").toBe(reward1);

    // HUD `towerState` báo tầng đã thắng, đã nhận thưởng. Chờ THEO ĐIỀU KIỆN (KHÔNG đọc `at(-1)` đồng bộ —
    // ca 2 đã làm đúng cách này). Thưởng ghi sổ qua `towerWin` BẤT ĐỒNG BỘ: `souls.update` ghi file chân linh
    // best=1 (điều kiện `waitFor` trên trả về ngay ở đây) TRƯỚC khi tin `towerState` best=1 được gửi tới client
    // (`towerWin`: souls.update → publishSoul cập nhật in-memory → payTowerFloorReward → sendTowerState). Dưới
    // tải full-suite khe này rộng ra → `at(-1)` bắt tin "fighting" cũ best=0 (flake A+B báo "HUD best = 1").
    // Chờ ĐÚNG trạng thái cần kiểm nên răng KHÔNG đổi: game KHÔNG gửi towerState best=1 thì `waitFor` hết giờ ĐỎ.
    const last = await waitFor(
      () =>
        bot.towerStates.find(
          (s) => s.floor === 1 && s.best === 1 && TOWER_DAILY_FLOORS - (s.rewardsLeft ?? 0) === 1,
        ),
      5000,
      "HUD towerState tầng 1 (best=1, thưởng 1 tầng)",
    );
    expect(last.floor, "towerState tầng 1").toBe(1);
    expect(last.best, "HUD best = 1").toBe(1);
    expect(TOWER_DAILY_FLOORS - (last.rewardsLeft ?? 0), "đã tính thưởng 1 tầng hôm nay").toBe(1);
  }, 30_000);

  it("thăng HAI tầng liên tiếp (towerNext qua giao thức client thật): best=2, daily.floors=2, Linh thạch cộng dồn đúng hai phần thưởng", async () => {
    const bot = await spawnBot(`ThapBot ${++seq}`);
    await enterTower(bot, 1);

    // Tầng 1: sinh quái, hạ hết, thắng — thưởng GHI đúng một lần (đã canh ở ca trên).
    await waitFor(
      () => (worldOf(bot.room) as any).state.monsters.size > 0,
      5000,
      "tầng 1 sinh quái",
    );
    const sid = bot.room.sessionId;
    const coin0 = worldOf(bot.room).ctrl.get(sid)!.coin as number;
    killAllTowerMonsters(bot.room, sid);
    const f1 = towerFloorOf(1)!;
    const saved1 = await waitFor(
      () => {
        const t = readSoulTower(bot.name);
        return t && t.best === 1 && t.daily?.floors === 1 ? t : undefined;
      },
      5000,
      "thắng tầng 1 (best=1, daily.floors=1)",
    );
    expect(saved1.best, "best tầng 1").toBe(1);
    expect(saved1.daily!.floors, "daily.floors tầng 1").toBe(1);
    // Chờ số dư credit tầng 1 (KHÔNG đọc `ctrl.coin` đồng bộ sau waitFor souls-file — flake delta 0 dưới tải, A nit #2031).
    const reward1 = TOWER_REWARD[f1.band][f1.kind].coin;
    await waitFor(
      () => (worldOf(bot.room).ctrl.get(sid)!.coin as number) - coin0 === reward1,
      5000,
      "Linh thạch thưởng tầng 1 đã credit",
    );
    const coin1 = worldOf(bot.room).ctrl.get(sid)!.coin as number;
    expect(coin1 - coin0, "thưởng tầng 1 đúng MỘT lần").toBe(reward1);

    // Đội trưởng chọn LÊN TẦNG KẾ qua tin `towerNext` thật (client -> máy chủ); máy chủ `towerNext` -> `startFloor(2)`.
    bot.room.send(TOWER_MSG.next, {});
    await waitFor(
      () => (worldOf(bot.room) as any).state.monsters.size > 0,
      5000,
      "tầng 2 sinh quái sau towerNext",
    );

    // Tầng 2: hạ hết, thắng — best lên 2, daily.floors CỘNG DỒN đúng 2 (KHÔNG vượt trần, KHÔNG thiếu), thưởng cộng dồn.
    const f2 = towerFloorOf(2)!;
    killAllTowerMonsters(bot.room, sid);
    const saved2 = await waitFor(
      () => {
        const t = readSoulTower(bot.name);
        return t && t.best === 2 && t.daily?.floors === 2 ? t : undefined;
      },
      5000,
      "thắng tầng 2 (best=2, daily.floors=2)",
    );
    expect(saved2.best, "best lên tầng 2").toBe(2);
    expect(saved2.daily!.floors, "daily.floors cộng dồn đúng 2").toBe(2);
    // Chờ số dư credit tầng 2 (KHÔNG đọc `ctrl.coin` đồng bộ sau waitFor souls-file — flake delta 0 dưới tải, A nit #2031).
    const reward2 = TOWER_REWARD[f2.band][f2.kind].coin;
    await waitFor(
      () => (worldOf(bot.room).ctrl.get(sid)!.coin as number) - coin1 === reward2,
      5000,
      "Linh thạch thưởng tầng 2 đã credit",
    );
    const coin2 = worldOf(bot.room).ctrl.get(sid)!.coin as number;
    expect(coin2 - coin1, "thưởng tầng 2 đúng MỘT lần").toBe(reward2);
    expect(coin2 - coin0, "Linh thạch hai tầng cộng dồn").toBe(reward1 + reward2);

    // HUD cuối cùng của bot báo tầng 2, best 2, đã tính thưởng 2 tầng hôm nay (rewardsLeft = 10 - 2).
    await waitFor(
      () =>
        bot.towerStates.some(
          (s) => s.floor === 2 && s.best === 2 && TOWER_DAILY_FLOORS - (s.rewardsLeft ?? 0) === 2,
        ),
      5000,
      "HUD tầng 2 đã tính thưởng 2 tầng",
    );
    const last = [...bot.towerStates].reverse().find((s) => s.floor === 2 && s.best === 2)!;
    expect(last?.best, "HUD best = 2").toBe(2);
    expect(TOWER_DAILY_FLOORS - (last?.rewardsLeft ?? 0), "đã tính thưởng 2 tầng hôm nay").toBe(2);
  }, 30_000);
});
