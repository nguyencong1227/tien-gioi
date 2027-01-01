// Tích hợp: dựng WorldRoom THẬT với TẤT CẢ cờ Đợt 5 bật ĐỒNG THỜI (KY_NGO, DOAT_XA, THE_CUC, DONG_PHU, LINH_THU, TRAN_PHAP).
// #3658 — trước khi người dùng bật các cờ này ở bản thật, cần đảm bảo chúng KHÔNG xung đột khi chạy cùng lúc.
// Mỗi cờ đọc từ `process.env` trong `onCreate` (WorldRoom.ts ~499-506); phòng thật đọc env lúc tạo, nên đặt env TRƯỚC khi join.
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { Server, matchMaker } from "colyseus";
import { WebSocketTransport } from "@colyseus/ws-transport";
import { Client, type Room } from "colyseus.js";
import { ROOM_NAME } from "@tien-gioi/shared";
import { listenWithRetry } from "../test-port";

const dataDir = mkdtempSync(path.join(tmpdir(), "tien-gioi-dot5-cot-"));

// Sáu cờ Đợt 5 (mỗi cờ `X=on` để bật, mặc định TẮT — xem `systems/*-config.ts`).
const DOT5_FLAGS = ["KY_NGO", "DOAT_XA", "THE_CUC", "DONG_PHU", "LINH_THU", "TRAN_PHAP"] as const;

let PORT = 0;
let server: Server;
const rooms: Room[] = [];
let errSpy: ReturnType<typeof vi.spyOn>;

beforeAll(async () => {
  process.env.DATA_DIR = dataDir; // store.ts đọc biến này lúc nạp module
  const mod = await import("./WorldRoom");
  server = new Server({ transport: new WebSocketTransport(), gracefullyShutdown: false });
  mod.defineRooms(server);
  PORT = await listenWithRetry(server);
});

afterEach(async () => {
  vi.restoreAllMocks();
  await Promise.all(rooms.splice(0).map((r) => r.connection.isOpen && r.leave(true)));
  await sleep(150);
});

afterAll(async () => {
  // Cờ Đợt 5 KHÔNG được rò sang test khác (mỗi tệp một worker, nhưng dọn để an toàn)
  for (const f of DOT5_FLAGS) delete process.env[f];
  await server.gracefullyShutdown(false);
  rmSync(dataDir, { recursive: true, force: true });
});

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function waitFor<T>(fn: () => T | undefined | false, ms = 5000): Promise<T> {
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
function serverWorld(room: Room) {
  // `world` là private trên WorldRoom: cast qua `any` trước (như WorldRoom.dong-phu.test.ts)
  return (matchMaker.getLocalRoomById(room.roomId) as any).world;
}
/** Bật TẤT CẢ cờ Đợt 5 trên process.env (đọc trong onCreate của phòng mới). Trả hàm khôi phục. */
function batTatCaCot() {
  for (const f of DOT5_FLAGS) process.env[f] = "on";
  return () => {
    for (const f of DOT5_FLAGS) delete process.env[f];
  };
}

describe("mọi cờ Đợt 5 bật đồng thời trên WorldRoom thật (#3658)", () => {
  it("case 1: vào phòng, chạy vài giây tick, không lỗi — mọi runtime Đợt 5 đều được gắn", async () => {
    errSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const restore = batTatCaCot();
    try {
      const room = await join("Dot5 Cot");
      const sid = room.sessionId;
      // Chờ phòng dựng xong World + gắn các runtime (đọc env trong onCreate)
      const w = await waitFor(() => {
        const ww = serverWorld(room);
        return ww.kyNgo && ww.dongPhu && ww.linhThu && ww.tranPhap && ww.theCuc ? ww : undefined;
      });
      // Cả 6 cờ → 5 runtime field (KY_NGO + DOAT_XA chung khung kyNgo) đều có mặt
      expect(w.kyNgo.events.length).toBeGreaterThan(0); // KY_NGO nối bảng dọc đường
      expect(w.kyNgo.stats).toBe(true); // DOAT_XA nối chỉ số thức hải
      expect(w.dongPhu.herbs.length).toBeGreaterThan(0);
      expect(w.linhThu.kinds.length).toBeGreaterThan(0);
      expect(w.tranPhap.table.length).toBeGreaterThan(0);
      expect(w.theCuc.events.length).toBeGreaterThan(0);
      // Chạy vài giây tick: người chơi vẫn ở trong phòng, KHÔNG có lỗi ghi log (ngoại lệ tick)
      await sleep(2500);
      expect(serverWorld(room).state.players.get(sid)).toBeTruthy();
      expect(errSpy).not.toHaveBeenCalled();
    } finally {
      restore();
    }
  });
});
