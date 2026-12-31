// Thọ nguyên lát 2 — răng cho tin `life` {age,max,stage} (A, #3349): tách riêng khỏi WorldRoom.test.ts vì ở đó cờ đặt TRỰC TIẾP
// trên phòng (`sr.world.thoNguyen="show"`) nên bỏ qua dòng onCreate đọc env, và tick vẫn chạy nên `sendLifeIfChanged` có thể gửi thay
// `sendLifeNow` — cả hai làm ba đột biến vẫn XANH. Ở đây: (1) đặt `THO_NGUYEN=show` TRƯỚC khi phòng được tạo → onCreate mới đọc được;
// (2) dừng tick (`setSimulationInterval()` không callback) ngay khi vừa vào → chỉ `sendLifeNow` (onJoin / nối lại) có thể gửi tin.
// Ba đột biến phải ĐỎ: (a) bỏ `sendLifeNow` onJoin; (b) bỏ `sendLifeNow` khối nối lại; (c) bỏ dòng `w.thoNguyen = lifeFlagFromEnv`.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { matchMaker, Server } from "colyseus";
import { WebSocketTransport } from "@colyseus/ws-transport";
import { Client, type Room } from "colyseus.js";
import { DEFAULT_MAP_ID, LifeInfo, roomNameOf } from "@tien-gioi/shared";
import { hashSecret, savePlayer, type SavedPlayer } from "../store";
import { listenWithRetry } from "../test-port";

const dataDir = mkdtempSync(path.join(tmpdir(), "tien-gioi-life-test-"));
let PORT = 0;
let server: Server;

beforeAll(async () => {
  process.env.DATA_DIR = dataDir; // store.ts đọc biến này lúc nạp module
  process.env.THO_NGUYEN = "show"; // ĐẶT TRƯỚC khi phòng "world" được tạo (onCreate chạy MỘT lần, đọc env lúc đó)
  const { defineRooms } = await import("./WorldRoom");
  server = new Server({ transport: new WebSocketTransport(), gracefullyShutdown: false });
  defineRooms(server);
  PORT = await listenWithRetry(server);
});

afterAll(async () => {
  await server.gracefullyShutdown(false);
  rmSync(dataDir, { recursive: true, force: true });
  delete process.env.THO_NGUYEN;
});

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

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

function serverRoom(room: Room) {
  return matchMaker.getLocalRoomById(room.roomId) as any;
}

let nameSeq = 0;
const secretOf = (name: string) => `secret-${name}-0123456789abcdef`;

const rooms: Room[] = [];

/** Vào phòng thật; chỉ lo hộp thư `life` (tin riêng cho chủ). */
async function join(name = `Life ${++nameSeq}`) {
  const client = new Client(`ws://localhost:${PORT}`);
  const room = await client.joinOrCreate(roomNameOf(DEFAULT_MAP_ID), {
    name,
    secret: secretOf(name),
  });
  const lifes: LifeInfo[] = [];
  room.onMessage("life", (m: LifeInfo) => lifes.push(m));
  for (const t of [
    "inv",
    "wallet",
    "quests",
    "skills",
    "status",
    "chat",
    "toast",
    "fx",
    "dmg",
    "soul",
  ])
    room.onMessage(t, () => {}); // làm dịu các tin khác: chỉ cần `life`
  rooms.push(room);
  await waitFor(() => (room.state as any)?.players?.get(room.sessionId));
  return { room, lifes, me: () => (room.state as any).players.get(room.sessionId) };
}

describe("thọ nguyên: răng cho tin `life` (#3349)", () => {
  it("vào phòng: chỉ `sendLifeNow` trong onJoin gửi được (tick đã dừng)", async () => {
    const a = await join(); // setup: tạo phòng, onJoin gửi cho a (tick còn chạy)
    // Dừng tick NGAY: mọi `sendLifeIfChanged` trong tickWorld bị loại → chỉ onJoin / nối lại còn gửi tin `life`.
    serverRoom(a.room).setSimulationInterval();
    // Client MỚI vào CÙNG phòng: onJoin chạy với cờ show (onCreate đã đọc env) → sendLifeNow gửi HIỆN TẠI không điều kiện.
    const b = await join();
    const life = await waitFor(() => b.lifes[0], 3000, "tin life khi vào phòng");
    expect(typeof life.age).toBe("number");
    expect(typeof life.max).toBe("number"); // realm 0 có thọ tối đa
    expect(typeof life.stage).toBe("number"); // mức tóc bạc
  });

  it("nối lại: chỉ `sendLifeNow` trong khối nối lại gửi được (tick đã dừng, số server KHÔNG đổi)", async () => {
    const a = await join();
    serverRoom(a.room).setSimulationInterval(); // dừng tick: sendLifeIfChanged KHÔNG chạy → nối lại chỉ có sendLifeNow gửi
    const sid = a.room.sessionId;
    // Hủy kết nối: hồn lìa xác (không già) → nối lại tuổi server KHÔNG đổi; lifeSent vẫn còn nên sendLifeIfChanged sẽ bị dedup (nếu chạy).
    (a.room.connection.transport as any).ws.close();
    await waitFor(() => !a.room.connection.isOpen);
    await waitFor(() => serverRoom(a.room).ghosts.has(sid), 5000);
    await sleep(200);
    const client = new Client(`ws://localhost:${PORT}`);
    const room = await client.reconnect(a.room.reconnectionToken);
    const lifes: LifeInfo[] = [];
    room.onMessage("life", (m: LifeInfo) => lifes.push(m));
    for (const t of ["inv", "wallet", "quests", "skills", "status", "chat", "toast", "fx", "dmg"])
      room.onMessage(t, () => {});
    rooms.push(room);
    await waitFor(() => (room.state as any)?.players?.get(room.sessionId));
    expect(room.sessionId).toBe(sid);
    // Chỉ `sendLifeNow` trong khối nối lại mới gửi được: client mới có giá trị tuổi/thọ/tóc ngay dù số server KHÔNG đổi.
    const life = await waitFor(() => lifes[0], 3000, "tin life sau nối lại");
    expect(typeof life.age).toBe("number");
    expect(typeof life.max).toBe("number");
    expect(typeof life.stage).toBe("number");
  });

  it("vào phòng: mức tóc bạc `grey` đã đúng từ onJoin (trước tick đầu, M #3349)", async () => {
    // Setup: tạo phòng, rồi dừng tick → `Player.grey` chỉ có thể đúng nếu onJoin gán (tickWorld KHÔNG chạy).
    const setup = await join();
    serverRoom(setup.room).setSimulationInterval();
    // Dựng hồ sơ tuổi 55 (realm 0, thọ 70 → tỉ số 0,79 → mức tóc bạc 2) TRƯỚC khi vào.
    const name = "Toc Bac Hai";
    const save: SavedPlayer = {
      name,
      secretHash: hashSecret(secretOf(name)),
      realm: 0,
      tier: 0,
      exp: 0,
      life: { playMs: 0, kills: 0, bossKills: 0, ageMy: 39_000 }, // ageFromMy(39000) = 16 + 39 = 55
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await savePlayer(save);
    const b = await join(name);
    // grey phải là 2 NGAY khi vào (onJoin gán từ hồ sơ), KHÔNG chờ tick: đột biến bỏ dòng gán onJoin → vẫn 0 → ĐỎ.
    expect(b.me().grey).toBe(2);
  });
});
