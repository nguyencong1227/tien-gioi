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
import { LINH_THU_MSG, ROOM_NAME } from "@tien-gioi/shared";
import { changeCoin } from "../systems/wallet";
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
async function waitFor<T>(
  fn: () => T | undefined | false,
  ms = 5000,
  what = "điều kiện",
): Promise<T> {
  const end = Date.now() + ms;
  for (;;) {
    const v = fn();
    if (v) return v;
    if (Date.now() > end) throw new Error(`Hết thời gian chờ: ${what}`);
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
/** Dữ liệu riêng của người chơi (server-side, đáng tin hơn tin nhắn client): túi / ví / hồ sơ linh thú. */
function ctrlOf(room: Room, sid: string) {
  return serverWorld(room).ctrl.get(sid) as any;
}
function invQty(room: Room, sid: string, itemId: string) {
  // `c.inv` là mảng cố định INVENTORY_SLOTS ô, ô trống = null (xem inventory.ts)
  return ctrlOf(room, sid)
    .inv.filter((i: any) => i && i.itemId === itemId)
    .reduce((a: number, i: any) => a + i.qty, 0);
}
/** Bật TẤT CẢ cờ Đợt 5 trên process.env (đọc trong onCreate của phòng mới). Trả hàm khôi phục. */
function batTatCaCot() {
  for (const f of DOT5_FLAGS) process.env[f] = "on";
  return () => {
    for (const f of DOT5_FLAGS) delete process.env[f];
  };
}
/**
 * Rời phòng FULL (leave(true)) + chờ người chơi bị drop khỏi state. Phòng thế giới thường KHÔNG tự huỷ
 * (`autoDispose` chỉ bật với phòng dungeon — WorldRoom.ts ~1086), nhưng rejoin vào phòng còn sống VẪN nạp lại
 * nhân vật từ đĩa (vì player đã khỏi state, onJoin đọc store) — như test "đã lưu" trong WorldRoom.test.ts.
 */
async function leaveAndDrop(room: Room) {
  const rId = room.roomId;
  const sid = room.sessionId;
  const idx = rooms.indexOf(room);
  if (idx >= 0) rooms.splice(idx, 1);
  await room.leave(true);
  // `handleLeave` (leave(true)) lưu lên đĩa TRƯỚC khi xoá player khỏi state → chờ player khỏi state = save đã ghi đĩa
  await waitFor(
    () => !matchMaker.getLocalRoomById(rId)?.state.players.has(sid),
    5000,
    "player rời khỏi phòng",
  );
}
/** Dựng một máy chủ Colyseus riêng (phòng thế giới mới sẽ đọc env cờ Đợt 5 lúc tạo — dùng cho case 3 bật/TẮT cờ). */
async function startServer(): Promise<{ server: Server; port: number }> {
  const s = new Server({ transport: new WebSocketTransport(), gracefullyShutdown: false });
  const mod = await import("./WorldRoom");
  mod.defineRooms(s);
  const port = await listenWithRetry(s);
  return { server: s, port };
}
/** Vào phòng thế giới của một máy chủ riêng (cổng cho trước); KHÔNG ghi vào `rooms[]` (self-cleanup trong finally). */
async function joinTo(port: number, name: string): Promise<Room> {
  const room = await new Client(`ws://localhost:${port}`).joinOrCreate(ROOM_NAME, {
    name,
    secret: secretOf(name),
  });
  await waitFor(() => (room.state as any)?.players?.get(room.sessionId));
  return room;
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

  it("case 2: nở thú (viết save) rồi rời+vào lại: trứng đã trừ, đồ/ví KHÔNG mất/đôi, trạng thái còn", async () => {
    errSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const restore = batTatCaCot();
    try {
      const a = await join("Dot5 Cot 2");
      const sid = a.sessionId;
      // Cho trứng + thức ăn + món vô thưởng vô phạt + vài Linh thạch (trừ khi có lỗi mới đổi)
      a.send("chat", { text: "/give trung_bach_linh_ho 1" });
      a.send("chat", { text: "/give sam 5" });
      a.send("chat", { text: "/give nanh_soi 3" });
      changeCoin(serverWorld(a), sid, 777);
      await waitFor(
        () => invQty(a, sid, "trung_bach_linh_ho") === 1 && invQty(a, sid, "sam") === 5,
      );
      expect(invQty(a, sid, "nanh_soi")).toBe(3);
      expect(ctrlOf(a, sid).coin).toBe(777);
      // Nở thú bằng tin client thật (viết `save.linhThu`): tiêu 1 trứng
      a.send(LINH_THU_MSG, { op: "hatch", id: "bach_linh_ho" });
      await waitFor(() => invQty(a, sid, "trung_bach_linh_ho") === 0, 3000, "trứng đã được trừ");
      // Sau khi nở: thức ăn / món khác / ví KHÔNG đổi (không mất, không đôi)
      expect(invQty(a, sid, "sam")).toBe(5);
      expect(invQty(a, sid, "nanh_soi")).toBe(3);
      expect(ctrlOf(a, sid).coin).toBe(777);
      expect(ctrlOf(a, sid).save.linhThu?.egg?.id).toBe("bach_linh_ho"); // hồ sơ trứng đã ghi
      // Rời FULL + chờ player drop khỏi state → rejoin vào phòng còn sống nạp lại từ đĩa
      await leaveAndDrop(a);
      const b = await join("Dot5 Cot 2");
      const bsid = b.sessionId;
      expect(bsid).not.toBe(sid);
      // Round-trip đĩa: trứng vẫn hết, đồ/ví nguyên vẹn, hồ sơ nở còn — KHÔNG mất / KHÔNG đôi
      expect(invQty(b, bsid, "trung_bach_linh_ho")).toBe(0);
      expect(invQty(b, bsid, "sam")).toBe(5);
      expect(invQty(b, bsid, "nanh_soi")).toBe(3);
      expect(ctrlOf(b, bsid).coin).toBe(777);
      expect(ctrlOf(b, bsid).save.linhThu?.egg?.id).toBe("bach_linh_ho");
      expect(errSpy).not.toHaveBeenCalled();
    } finally {
      restore();
    }
  });

  it("case 3: bật rồi TẮT cờ trên cùng file lưu: vào được, dữ liệu tính năng tắt KHÔNG mất khi lưu", async () => {
    // PHASE A — cờ BẬT: server riêng, phòng mới đọc env = bật → gắn runtime linh thú; nở thú ghi `save.linhThu`
    const sOn = await startServer();
    try {
      batTatCaCot(); // đặt env TRƯỚC khi phòng đầu tiên được tạo (onCreate đọc một lần)
      const a = await joinTo(sOn.port, "Dot5 Cot 3");
      const sid = a.sessionId;
      a.send("chat", { text: "/give trung_bach_linh_ho 1" });
      await waitFor(() => invQty(a, sid, "trung_bach_linh_ho") === 1);
      a.send(LINH_THU_MSG, { op: "hatch", id: "bach_linh_ho" });
      await waitFor(() => invQty(a, sid, "trung_bach_linh_ho") === 0, 3000);
      expect(ctrlOf(a, sid).save.linhThu?.egg?.id).toBe("bach_linh_ho");
      await leaveAndDrop(a); // lưu lên đĩa + drop khỏi state (server này sẽ tắt)
    } finally {
      for (const f of DOT5_FLAGS) delete process.env[f]; // TẮT cờ TRƯỚC khi tạo phòng mới (phase B)
      await sOn.server.gracefullyShutdown(false);
    }
    // PHASE B — cờ TẮT: server MỚI (phòng mới đọc env = tắt, KHÔNG gắn runtime); cùng DATA_DIR → cùng file lưu
    const sOff = await startServer();
    try {
      const b = await joinTo(sOff.port, "Dot5 Cot 3");
      const bsid = b.sessionId;
      expect(serverWorld(b).linhThu).toBeUndefined(); // cờ tắt → KHÔNG runtime linh thú
      expect(serverWorld(b).state.players.get(bsid)).toBeTruthy(); // nhân vật VẪN vào được
      // Dữ liệu của tính năng tắt KHÔNG mất: hồ sơ linh thú vẫn còn trong file lưu
      expect(ctrlOf(b, bsid).save.linhThu?.egg?.id).toBe("bach_linh_ho");
      expect(invQty(b, bsid, "trung_bach_linh_ho")).toBe(0); // trứng đã trừ vẫn giữ
      // Gửi tin linh thú khi cờ tắt: bị bỏ qua lặng lẽ, KHÔNG lỗi
      errSpy = vi.spyOn(console, "error").mockImplementation(() => {});
      b.send(LINH_THU_MSG, { op: "hatch", id: "bach_linh_ho" });
      await sleep(200);
      expect(errSpy).not.toHaveBeenCalled();
    } finally {
      await sOff.server.gracefullyShutdown(false);
    }
  });
});
