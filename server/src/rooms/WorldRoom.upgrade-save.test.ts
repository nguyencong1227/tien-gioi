// Tích hợp: hồ sơ lưu kiểu v0.7.5 (KHÔNG có 5 trường tính năng Đợt 5 mới) nạp đúng trên máy chủ v0.7.6.
// #3701 — v0.7.6 thêm các trường tuỳ chọn `kyNgo`/`thanThuc`/`dongPhu`/`linhThu`/`waypoints` vào `SavedPlayer`.
// Cần đảm bảo hồ sơ CŨ (thiếu các trường này) vẫn vào được, giữ nguyên tu vi / túi / Linh thạch / nhiệm vụ; và
// hồ sơ có TRƯỜNG MỚI HỎNG (sai kiểu) thì được làm sạch, KHÔNG văng lỗi. KHÔNG sửa mã trò chơi.
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import path from "node:path";
import { Server, matchMaker } from "colyseus";
import { WebSocketTransport } from "@colyseus/ws-transport";
import { Client, type Room } from "colyseus.js";
import { ROOM_NAME } from "@tien-gioi/shared";
import { hashSecret } from "../store";
import { listenWithRetry } from "../test-port";

const dataDir = mkdtempSync(path.join(tmpdir(), "tien-gioi-upgrade-save-"));

// Sáu cờ Đợt 5 (mỗi cờ `X=on` để bật, mặc định TẮT). Runtime đọc env trong onCreate của phòng MỚI.
const DOT5_FLAGS = ["KY_NGO", "DOAT_XA", "THE_CUC", "DONG_PHU", "LINH_THU", "TRAN_PHAP"] as const;

let PORT = 0;
let server: Server;
const rooms: Room[] = [];
let errSpy: ReturnType<typeof vi.spyOn>;

beforeAll(async () => {
  process.env.DATA_DIR = dataDir; // store.ts đọc biến này khi tính đường dẫn tệp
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
  // `world` là private trên WorldRoom: cast qua `any` trước (như WorldRoom.dot5-cot.test.ts)
  return (matchMaker.getLocalRoomById(room.roomId) as any).world;
}
/** Dữ liệu riêng của người chơi (server-side, đáng tin hơn tin nhắn client). */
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
 * Rời phòng FULL (leave(true)) + chờ người chơi bị drop khỏi state. Phòng thế giới thường KHÔNG tự huỷ,
 * nhưng rejoin vào phòng còn sống VẪN nạp lại nhân vật từ đĩa (player đã khỏi state, onJoin đọc store).
 * `handleLeave` (leave(true)) lưu lên đĩa TRƯỚC khi xoá player khỏi state → chờ player khỏi state = save đã ghi đĩa.
 */
async function leaveAndDrop(room: Room) {
  const rId = room.roomId;
  const sid = room.sessionId;
  const idx = rooms.indexOf(room);
  if (idx >= 0) rooms.splice(idx, 1);
  await room.leave(true);
  await waitFor(
    () => !matchMaker.getLocalRoomById(rId)?.state.players.has(sid),
    5000,
    "player rời khỏi phòng",
  );
}
/** Dựng một máy chủ Colyseus riêng (phòng thế giới mới sẽ đọc env cờ Đợt 5 lúc tạo — cho ca cờ BẬT). */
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

/** Đường dẫn tệp lưu của một đạo hiệu: `DATA_DIR/<sha1(NFC, thường)>` (đúng `fileFor` ở store.ts). */
function savePath(name: string) {
  const key = createHash("sha1").update(name.normalize("NFC").toLowerCase()).digest("hex");
  return path.join(dataDir, `${key}.json`);
}
function writeSave(name: string, obj: unknown) {
  writeFileSync(savePath(name), JSON.stringify(obj));
}
/**
 * Hồ sơ HÌNH DẠNG v0.7.5: có đủ trường lõi (tu vi / túi / nhiệm vụ / Linh thạch) nhưng **KHÔNG có** 5 trường
 * tính năng Đợt 5 mới (`kyNgo`/`thanThuc`/`dongPhu`/`linhThu`/`waypoints`) — đúng như mã thẻ v0.7.5 ghi ra.
 * `secretHash` khớp mã bí mật test để onAuth (legacy) chấp nhận. `patch` để chèn trường mới / làm hỏng kiểu.
 */
function v075Save(name: string, patch: Record<string, unknown> = {}) {
  return {
    name,
    secretHash: hashSecret(secretOf(name)),
    realm: 2, // Trúc Cơ
    tier: 0,
    exp: 500,
    gender: "nam",
    inventory: [
      { itemId: "sam", qty: 5 },
      { itemId: "nanh_soi", qty: 3 },
    ],
    quests: { active: [], done: ["nhap_the"], daily: {} },
    coin: 777,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    ...patch,
  };
}
/** Kiểm cả bốn thứ hồ sơ cũ phải giữ nguyên sau khi nạp. */
function expectCorePreserved(room: Room, sid: string) {
  // Trạng thái player trên máy chủ (authoritative): realm/tier/exp là kết quả đã làm sạch từ hồ sơ
  const p = serverWorld(room).state.players.get(sid) as any;
  expect(p.realm, "tu vi (realm)").toBe(2);
  expect(p.tier, "tầng").toBe(0);
  expect(p.exp, "kinh nghiệm").toBe(500);
  expect(invQty(room, sid, "sam"), "túi: sâm").toBe(5);
  expect(invQty(room, sid, "nanh_soi"), "túi: nanh sói").toBe(3);
  expect(ctrlOf(room, sid).coin, "Linh thạch").toBe(777);
  expect(ctrlOf(room, sid).quests.done, "nhiệm vụ đã xong").toContain("nhap_the");
}

describe("khoá món được lưu theo nhân vật (#3880)", () => {
  it("tin invLock: lưu xuống đĩa, vào lại vẫn khoá", async () => {
    const name = "Khoa Mon";
    let room = await join(name);
    room.send("invLock", { itemId: "hoi_huyet_dan", locked: true });
    await waitFor(
      () => ctrlOf(room, room.sessionId).locked.length === 1,
      5000,
      "máy chủ nhận khoá",
    );
    await leaveAndDrop(room);
    room = await join(name);
    expect(ctrlOf(room, room.sessionId).locked).toEqual(["hoi_huyet_dan"]);
  });
});

describe("hồ sơ kiểu v0.7.5 nạp trên máy chủ v0.7.6 (#3701)", () => {
  it("case 1: hồ sơ v0.7.5 (KHÔNG có trường mới) — vào được, giữ nguyên tu vi / túi / Linh thạch / nhiệm vụ (cờ TẮT)", async () => {
    errSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    writeSave("Lao Coi", v075Save("Lao Coi")); // KHÔNG có 5 trường Đợt 5 mới
    const room = await join("Lao Coi");
    const sid = room.sessionId;
    expectCorePreserved(room, sid);
    // Cờ TẮT → KHÔNG runtime tính năng Đợt 5; nhưng hồ sơ cũ VẪN vào được, KHÔNG lỗi tick
    expect(serverWorld(room).linhThu).toBeUndefined();
    expect(serverWorld(room).dongPhu).toBeUndefined();
    await sleep(400);
    expect(serverWorld(room).state.players.get(sid)).toBeTruthy();
    expect(errSpy).not.toHaveBeenCalled();
  });

  it("case 2: lưu lại rồi nạp lần hai vẫn y (round-trip đĩa)", async () => {
    errSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    writeSave("Lao Hai", v075Save("Lao Hai"));
    const a = await join("Lao Hai");
    const asid = a.sessionId;
    expectCorePreserved(a, asid);
    // Rời FULL (leave(true) lưu lên đĩa) + rejoin: nạp lại từ đĩa, chứng tỏ nâng phiên bản KHÔNG mất dữ liệu
    await leaveAndDrop(a);
    const b = await join("Lao Hai");
    const bsid = b.sessionId;
    expect(bsid).not.toBe(asid);
    // Round-trip: tu vi / túi / Linh thạch / nhiệm vụ VẪN y (hồ sơ v0.7.5 không bị mất khi nâng phiên bản)
    expectCorePreserved(b, bsid);
    expect(errSpy).not.toHaveBeenCalled();
  });

  it("case 3: mọi cờ Đợt 5 BẬT — hồ sơ v0.7.5 vẫn nạp đúng, không lỗi (server riêng)", async () => {
    const s = await startServer();
    try {
      batTatCaCot(); // đặt env TRƯỚC khi phòng đầu tiên được tạo (onCreate đọc một lần)
      errSpy = vi.spyOn(console, "error").mockImplementation(() => {});
      writeSave("Lao Ba", v075Save("Lao Ba"));
      const room = await joinTo(s.port, "Lao Ba");
      const sid = room.sessionId;
      // Cờ bật → runtime Đợt 5 được gắn; hồ sơ CŨ thiếu trường mới vẫn nạp đúng core
      expect(serverWorld(room).linhThu).toBeTruthy();
      expect(serverWorld(room).dongPhu).toBeTruthy();
      expectCorePreserved(room, sid);
      // Chạy vài tick: player còn trong phòng, KHÔNG có lỗi ghi log (runtime tick đọc hồ sơ cũ KHÔNG văng)
      await sleep(600);
      expect(serverWorld(room).state.players.get(sid)).toBeTruthy();
      expect(errSpy).not.toHaveBeenCalled();
    } finally {
      for (const f of DOT5_FLAGS) delete process.env[f];
      await s.server.gracefullyShutdown(false);
    }
  });

  it("case 4: hồ sơ có TRƯỜNG MỚI HỎNG (sai kiểu) + cờ BẬT — được làm sạch, không văng lỗi", async () => {
    const s = await startServer();
    try {
      batTatCaCot(); // runtime tick phải gọi sanitize trên trường mới hỏng → mới kiểm được "làm sạch, không văng"
      errSpy = vi.spyOn(console, "error").mockImplementation(() => {});
      // `linhThu` / `kyNgo` sai kiểu (string / number thay object) — hồ sơ sửa tay / hỏng
      writeSave("Lao Bon", v075Save("Lao Bon", { linhThu: "hoi-nhay", kyNgo: 12345 }));
      const room = await joinTo(s.port, "Lao Bon");
      const sid = room.sessionId;
      expect(serverWorld(room).state.players.get(sid)).toBeTruthy(); // vào được
      // Vài tick để runtime Đợt 5 chạy sanitize trên trường hỏng: KHÔNG được ném / ghi lỗi
      await sleep(600);
      expect(serverWorld(room).state.players.get(sid)).toBeTruthy();
      expect(errSpy).not.toHaveBeenCalled();
      // Core vẫn giữ nguyên (sanitize chỉ làm sạch trường mới hỏng, KHÔNG đụng tu vi / túi / ví)
      expectCorePreserved(room, sid);
    } finally {
      for (const f of DOT5_FLAGS) delete process.env[f];
      await s.server.gracefullyShutdown(false);
    }
  });
});
