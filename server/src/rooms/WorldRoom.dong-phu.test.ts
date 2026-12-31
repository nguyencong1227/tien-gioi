// Động phủ ở phòng thật (mục 121 B3, #3560): cờ bật thì phòng nối bảng linh dược và trả lời tin nhắn.
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { Server } from "colyseus";
import { WebSocketTransport } from "@colyseus/ws-transport";
import { Client, type Room } from "colyseus.js";
import { DONG_PHU_MSG, LINH_DUOC, ROOM_NAME, type DongPhuView } from "@tien-gioi/shared";
import { matchMaker } from "colyseus";
import type { WorldRoom as WorldRoomT } from "./WorldRoom";
import { listenWithRetry } from "../test-port";

const dataDir = mkdtempSync(path.join(tmpdir(), "tien-gioi-dong-phu-room-"));

let PORT = 0;
let server: Server;
let WorldRoom: typeof WorldRoomT;
const rooms: Room[] = [];

beforeAll(async () => {
  process.env.DATA_DIR = dataDir;
  const mod = await import("./WorldRoom");
  WorldRoom = mod.WorldRoom;
  server = new Server({ transport: new WebSocketTransport(), gracefullyShutdown: false });
  mod.defineRooms(server);
  PORT = await listenWithRetry(server);
});
afterEach(async () => {
  await Promise.all(rooms.splice(0).map((r) => r.connection.isOpen && r.leave(true)));
  await sleep(150);
});
afterAll(async () => {
  delete process.env.DONG_PHU;
  await server.gracefullyShutdown(false);
  rmSync(dataDir, { recursive: true, force: true });
});

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function waitFor<T>(fn: () => T | undefined | false, ms = 4000): Promise<T> {
  const end = Date.now() + ms;
  for (;;) {
    const v = fn();
    if (v) return v;
    if (Date.now() > end) throw new Error("Hết thời gian chờ điều kiện");
    await sleep(20);
  }
}
const secretOf = (name: string) => `secret-${name.replace(/\s/g, "")}-0123456789abcdef`;
async function join(name: string) {
  const room = await new Client(`ws://localhost:${PORT}`).joinOrCreate(ROOM_NAME, {
    name,
    secret: secretOf(name),
  });
  rooms.push(room);
  await waitFor(() => (room.state as any)?.players?.get(room.sessionId));
  return room;
}

describe("động phủ nối ở phòng thật", () => {
  it("cờ DONG_PHU=on: phòng dùng bảng `LINH_DUOC`, tin `dongPhu` có trả lời", async () => {
    process.env.DONG_PHU = "on";
    const room = await join("Dong Phu");
    const views: DongPhuView[] = [];
    room.onMessage(DONG_PHU_MSG, (m: DongPhuView) => views.push(m));
    const w = (matchMaker.getLocalRoomById(room.roomId) as any).world;
    expect(w.dongPhu?.herbs).toBe(LINH_DUOC);
    room.send(DONG_PHU_MSG, { op: "state" });
    const view = await waitFor(() => views[0]);
    expect(view.owned).toBe(false);
  });
});
