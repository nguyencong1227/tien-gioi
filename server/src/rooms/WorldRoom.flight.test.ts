// Ngự kiếm trên máy chủ thật: tin `fly` tới system, tick vận cất cánh, đòn bị chặn khi bay, lưu điểm đáp cuối (mục 138.2).
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";
import { Server, matchMaker } from "colyseus";
import { WebSocketTransport } from "@colyseus/ws-transport";
import { Client } from "colyseus.js";
import { DEFAULT_MAP_ID, FLY_MSG, FLY_TAKEOFF_MS, roomNameOf } from "@tien-gioi/shared";
import { listenWithRetry } from "../test-port";
import type { WorldRoom } from "./WorldRoom";

const dataDir = mkdtempSync(path.join(tmpdir(), "tien-gioi-flight-"));
let PORT = 0;
let server: Server;
let saved: string | undefined;

beforeAll(async () => {
  process.env.DATA_DIR = dataDir; // store.ts đọc biến này lúc nạp module
  saved = process.env.NGU_KIEM;
  process.env.NGU_KIEM = "on";
  const { defineRooms } = await import("./WorldRoom");
  server = new Server({ transport: new WebSocketTransport(), gracefullyShutdown: false });
  defineRooms(server);
  PORT = await listenWithRetry(server);
});

afterAll(async () => {
  await server.gracefullyShutdown(false);
  if (saved === undefined) delete process.env.NGU_KIEM;
  else process.env.NGU_KIEM = saved;
  rmSync(dataDir, { recursive: true, force: true });
});

async function waitFor(fn: () => boolean, what: string, ms = 4000) {
  const end = Date.now() + ms;
  while (!fn()) {
    if (Date.now() > end) throw new Error(`Hết thời gian chờ: ${what}`);
    await new Promise((r) => setTimeout(r, 20));
  }
}

describe("ngự kiếm trên máy chủ thật", () => {
  it("cất cánh, bị chặn đòn khi bay, thoát giữa không trung thì lưu chỗ đáp được cuối", async () => {
    const name = "Kiem Khach";
    const client = new Client(`ws://localhost:${PORT}`);
    const room = await client.joinOrCreate(roomNameOf(DEFAULT_MAP_ID), {
      name,
      secret: createHash("sha256").update(name).digest("hex"),
    });
    room.onMessage("*", () => {});
    const sr = matchMaker.getLocalRoomById(room.roomId) as WorldRoom;
    const w = (sr as unknown as { world: import("../world").World }).world;
    await waitFor(() => w.state.players.has(room.sessionId), "vào phòng");
    const p = w.state.players.get(room.sessionId)!;
    const c = w.ctrl.get(room.sessionId)!;
    // Nguyên Anh, đứng ngoài trấn trên ô đáp được; dọn quái để không ai đánh cắt ngang
    p.realm = 4;
    p.x = w.map.townPx.x + w.map.townPx.r + 400;
    p.y = w.map.townPx.y;
    w.state.monsters.clear();
    w.mctrl.clear();

    const notices: unknown[] = [];
    room.onMessage(FLY_MSG, (m: unknown) => notices.push(m));
    room.send(FLY_MSG, { on: true });
    await waitFor(() => p.fly, "bay");
    await waitFor(() => notices.length > 0, "tin cất cánh tới client"); // dây `events.fly` của phòng thật
    expect(notices[0]).toEqual({ kind: "takeoff", ms: FLY_TAKEOFF_MS });
    const mp = p.mp;
    const angle = p.angle;
    room.send("attack", { angle: 2 });
    room.send("meditate", { on: true });
    room.send("ping", { t: 1 });
    await new Promise<void>((r) => room.onMessage("pong", () => r()));
    expect(c.nextSlash).toBe(0);
    expect(p.meditating).toBe(false);
    expect(p.mp).toBe(mp);
    expect(p.angle).toBe(angle);

    const last = { ...c.flyLast! };
    p.x += 200; // đã bay xa khỏi điểm đáp cuối
    await room.leave(true);
    await waitFor(() => !w.state.players.has(room.sessionId), "rời phòng");
    await waitFor(() => c.save.x === Math.round(last.x), "lưu điểm đáp cuối");
    expect(c.save.y).toBe(Math.round(last.y));
  });
});
