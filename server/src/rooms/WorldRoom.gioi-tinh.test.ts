// Giới tính nhân vật (NV-02, docs/THIET_KE_GIOI_TINH_NHAN_VAT.md): server Colyseus thật + colyseus.js.
// Chọn MỘT LẦN lúc tạo hồ sơ (JoinOptions.gender), lưu vào hồ sơ, đồng bộ `Player.gender` (công khai); lần vào sau và giá trị rác KHÔNG đổi dáng.
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { Server, matchMaker } from "colyseus";
import { WebSocketTransport } from "@colyseus/ws-transport";
import { Client, type Room } from "colyseus.js";
import { ROOM_NAME, genderCode, type Gender } from "@tien-gioi/shared";
import type { WorldRoom as WorldRoomT } from "./WorldRoom";
import type { WorldState } from "../schema";
import { loadPlayer, savePlayer } from "../store";
import { listenWithRetry } from "../test-port";

const dataDir = mkdtempSync(path.join(tmpdir(), "tien-gioi-gioi-tinh-"));

let PORT = 0;
let server: Server;
const rooms: Room[] = [];

beforeAll(async () => {
  process.env.DATA_DIR = dataDir;
  const mod = await import("./WorldRoom");
  server = new Server({ transport: new WebSocketTransport(), gracefullyShutdown: false });
  mod.defineRooms(server);
  PORT = await listenWithRetry(server);
});
afterEach(async () => {
  await Promise.all(rooms.splice(0).map((r) => r.connection.isOpen && r.leave(true)));
  await sleep(100);
});
afterAll(async () => {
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
let seq = 0;
const newName = () => `Gioi Tinh ${++seq}`;
const secretOf = (name: string) => `secret-${name.replace(/\s/g, "")}-0123456789abcdef`;
const serverRoom = (room: Room) => matchMaker.getLocalRoomById(room.roomId) as WorldRoomT;
const serverPlayer = (room: Room) =>
  (serverRoom(room).state as WorldState).players.get(room.sessionId)!;

/** Vào phòng (chế độ cũ: đạo hiệu + mã bí mật), `gender` là giá trị THÔ gửi lên (cố ý không ép kiểu: thử cả rác). */
async function join(name: string, gender?: unknown) {
  const options: Record<string, unknown> = { name, secret: secretOf(name) };
  if (gender !== undefined) options.gender = gender;
  const room = await new Client(`ws://localhost:${PORT}`).joinOrCreate(ROOM_NAME, options);
  room.onMessage("*", () => {}); // tin riêng (inv, quests, skills...) không liên quan: bỏ để khỏi cảnh báo
  rooms.push(room);
  await waitFor(() => (room.state as any)?.players?.get(room.sessionId));
  return room;
}

/** Rời chủ động và chờ máy chủ lưu + gỡ xong (onLeave: lưu rồi mới `dropPlayer`). */
async function leave(room: Room) {
  const rid = room.roomId;
  const sid = room.sessionId;
  await room.leave(true);
  rooms.splice(rooms.indexOf(room), 1);
  await waitFor(() => !matchMaker.getLocalRoomById(rid)?.state.players.has(sid));
}

describe("giới tính nhân vật ở phòng thật", () => {
  it("lần vào đầu gửi gender: 'nu' => hồ sơ lưu 'nu', state công khai = 1, client thấy đúng", async () => {
    const name = newName();
    const room = await join(name, "nu");
    expect(serverPlayer(room).gender).toBe(genderCode("nu"));
    expect((room.state as any).players.get(room.sessionId).gender).toBe(1);
    expect((await loadPlayer(name))?.gender).toBe("nu");
  });

  it("không gửi gender (client cũ) => nam: hồ sơ ghi 'nam', state = 0", async () => {
    const name = newName();
    const room = await join(name);
    expect(serverPlayer(room).gender).toBe(0);
    expect((await loadPlayer(name))?.gender).toBe("nam");
  });

  it("CHỈ lần tạo hồ sơ được chọn: vào lại gửi gender khác thì BỎ QUA (cả hai chiều)", async () => {
    const a = newName();
    const ra = await join(a, "nu");
    await leave(ra);
    const ra2 = await join(a, "nam"); // đổi ý bằng cách gửi lại: không được
    expect(serverPlayer(ra2).gender).toBe(1);
    expect((await loadPlayer(a))?.gender).toBe("nu");

    const b = newName();
    const rb = await join(b, "nam");
    await leave(rb);
    const rb2 = await join(b, "nu");
    expect(serverPlayer(rb2).gender).toBe(0);
    expect((await loadPlayer(b))?.gender).toBe("nam");
  });

  it("giá trị rác không lỗi, không từ chối vào phòng, về nam", async () => {
    for (const bad of [
      "constructor",
      "__proto__",
      "NU",
      "nữ",
      1,
      7,
      -1,
      true,
      null,
      {},
      ["nu"],
      "length",
      "",
    ]) {
      const room = await join(newName(), bad);
      expect(serverPlayer(room).gender, JSON.stringify(bad)).toBe(0);
      await leave(room);
    }
  });

  it("hồ sơ cũ không có trường gender => nam; không ghi đè trường lúc vào lại", async () => {
    const name = newName();
    const room = await join(name, "nu");
    await leave(room);
    const rec = (await loadPlayer(name))!;
    delete rec.gender; // giả lập hồ sơ lưu từ trước khi có tính năng
    await savePlayer(rec);
    const again = await join(name, "nu"); // lần vào lại KHÔNG phải lần tạo: vẫn nam
    expect(serverPlayer(again).gender).toBe(0);
  });

  it("không tin tệp lưu: gender rác trong hồ sơ => nam, không ném lỗi", async () => {
    const name = newName();
    const room = await join(name, "nu");
    await leave(room);
    const rec = (await loadPlayer(name))!;
    (rec as any).gender = "constructor";
    await savePlayer(rec);
    const again = await join(name);
    expect(serverPlayer(again).gender).toBe(0);
  });

  it("lưu định kỳ / lúc thoát KHÔNG làm mất gender (persist giữ trường lạ qua ...c.save)", async () => {
    const name = newName();
    const room = await join(name, "nu");
    await leave(room); // onLeave -> persist
    expect((await loadPlayer(name))?.gender).toBe("nu");
    const again = await join(name);
    await leave(again); // một vòng lưu nữa
    expect((await loadPlayer(name))?.gender).toBe("nu");
  });

  it("mọi giá trị hợp lệ vào được và khớp mã số", async () => {
    for (const g of ["nam", "nu"] as Gender[]) {
      const room = await join(newName(), g);
      expect(serverPlayer(room).gender).toBe(genderCode(g));
      await leave(room);
    }
  });
});
