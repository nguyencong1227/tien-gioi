// Mục 145 (B kiểm CLIENT): cờ tính năng nhận giá trị `gm` (K: #3761 DONG_PHU / DOAT_XA, các PR sau: LINH_THU / TRAN_PHAP / THO_NGUYEN). Máy chủ + tài khoản THẬT, dùng đúng cách client làm lúc vào phòng
// (`WorldScene` gửi `{op: "state"}` rồi chỉ gắn nút khi nhận được view qua bộ làm sạch của bảng): GM nhận view hợp lệ (nút hiện), người thường KHÔNG nhận gì (nút không bao giờ hiện).
// Mốc chặn "không nhận gì" là `ping` / `pong` gửi SAU yêu cầu (cùng một kết nối, máy chủ xử lý tuần tự): pong về rồi mà vẫn chưa có view nào thì máy chủ đã bỏ qua yêu cầu, không phải `sleep` cố định.
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { Server } from "colyseus";
import { WebSocketTransport } from "@colyseus/ws-transport";
import { Client, type Room } from "colyseus.js";
import { DEFAULT_MAP_ID, DONG_PHU_MSG, HEARTBEAT_MSG, roomNameOf } from "@tien-gioi/shared";
import { parseDongPhuView } from "../../../client/src/dong-phu-ui";
import type { WorldRoom } from "./WorldRoom";
import type { AuthService } from "../auth-service";
import type { CharacterService } from "../character-service";
import { listenWithRetry } from "../test-port";

const dataDir = mkdtempSync(path.join(tmpdir(), "tien-gioi-co-gm-client-"));

let PORT = 0;
let server: Server;
let WorldRoomClass: typeof WorldRoom;
let auth: AuthService;
let characters: CharacterService;
let accountStore: import("../account-store").AccountStore;
const rooms: Room[] = [];
/** Cờ đặt cho CẢ tệp này (máy chủ dựng phòng một lần, cờ đọc lúc dựng `World`); trả lại như cũ ở `afterAll`. */
const FLAGS = { DONG_PHU: "gm" } as const;
const savedEnv: Record<string, string | undefined> = {};

beforeAll(async () => {
  process.env.DATA_DIR = dataDir; // store.ts đọc biến này lúc nạp module
  for (const [k, v] of Object.entries(FLAGS)) {
    savedEnv[k] = process.env[k];
    process.env[k] = v;
  }
  const { WorldRoom, defineRooms } = await import("./WorldRoom");
  const { AuthService } = await import("../auth-service");
  const { CharacterService } = await import("../character-service");
  const { FileAccountStore, FileSessionStore } = await import("../account-store");
  const { hashSecretScrypt, verifyScrypt, needsRehash } = await import("../auth");
  const soul = await import("../soul");
  const { defaultPlayerStore } = await import("../player-store");
  WorldRoomClass = WorldRoom;
  accountStore = new FileAccountStore(path.join(dataDir, "accounts"));
  const cheap = { N: 1 << 10, r: 8, p: 1 };
  const dummy = hashSecretScrypt("x", cheap);
  auth = new AuthService({
    accounts: accountStore,
    sessions: new FileSessionStore(path.join(dataDir, "sessions")),
    kdf: {
      hash: (s) => hashSecretScrypt(s, cheap),
      verify: verifyScrypt,
      dummy: () => dummy,
      needsRehash: (h) => needsRehash(h, cheap),
    },
  });
  characters = new CharacterService({
    auth,
    accounts: accountStore,
    players: defaultPlayerStore(),
    souls: soul.defaultSoulStore(),
  });
  WorldRoom.auth = auth;
  server = new Server({ transport: new WebSocketTransport(), gracefullyShutdown: false });
  defineRooms(server);
  PORT = await listenWithRetry(server);
});

afterEach(async () => {
  await Promise.all(rooms.splice(0).map((r) => r.connection.isOpen && r.leave(true)));
  await sleep(100); // dọn kết nối socket giữa các ca kiểm
});

afterAll(async () => {
  WorldRoomClass.auth = null;
  WorldRoomClass.gmAccounts = new Set();
  await server.gracefullyShutdown(false);
  for (const [k, v] of Object.entries(savedEnv)) {
    if (v === undefined) delete process.env[k];
    else process.env[k] = v;
  }
  rmSync(dataDir, { recursive: true, force: true });
});

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function waitFor<T>(
  fn: () => T | Promise<T | undefined | false> | undefined | false,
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

let seq = 0;
const PW = "mat-khau-dai-du";
async function account(name: string) {
  const username = `nguoi_${++seq}_${Date.now() % 100000}`;
  const r = await auth.register(`10.1.${seq >> 8}.${seq & 255}`, { username, password: PW });
  if (!r.ok) throw new Error(`đăng ký lỗi ${r.error}`);
  const me = (await accountStore.byUsername(username))!;
  const c = await characters.create(r.value.token, { name });
  if (!c.ok) throw new Error(`chọn đạo hiệu lỗi ${c.error}`);
  return { token: r.value.token, id: me.id };
}

/** Vào phòng như client thật; gom MỌI tin `dongPhu` nhận được và các `pong`. */
async function joinWith(token: string) {
  const client = new Client(`ws://localhost:${PORT}`);
  const room = await client.joinOrCreate(roomNameOf(DEFAULT_MAP_ID), { token });
  const got = { dongPhu: [] as unknown[], pongs: 0 };
  room.onMessage("*", () => {});
  room.onMessage(DONG_PHU_MSG, (m: unknown) => got.dongPhu.push(m));
  room.onMessage(HEARTBEAT_MSG.pong, () => got.pongs++);
  rooms.push(room);
  await waitFor(() => (room.state as any)?.players?.get(room.sessionId));
  return { room, got };
}

/** Gửi `msg` rồi một `ping`; chờ `pong` của nó: mọi câu trả lời cho `msg` (nếu có) đã về trước mốc này. */
async function sendAndSettle(u: Awaited<ReturnType<typeof joinWith>>, type: string, msg: unknown) {
  const before = u.got.pongs;
  u.room.send(type, msg);
  u.room.send(HEARTBEAT_MSG.ping, { t: Date.now() });
  await waitFor(() => u.got.pongs > before, 3000, "pong sau yêu cầu");
}

describe("cờ tính năng = gm (mục 145): client chỉ thấy tính năng khi là GM", () => {
  it("DONG_PHU=gm: GM nhận view động phủ hợp lệ (nút hiện); người thường gửi cùng yêu cầu thì KHÔNG nhận gì (nút không hiện)", async () => {
    const gm = await account("Gm Co Mot");
    const normal = await account("Thuong Co Mot");
    WorldRoomClass.gmAccounts = new Set([gm.id]);
    const g = await joinWith(gm.token);
    const n = await joinWith(normal.token);

    // Đúng như `WorldScene` lúc vào phòng: gửi `{op: "state"}`, chỉ gắn nút khi nhận view qua bộ làm sạch của bảng
    await sendAndSettle(g, DONG_PHU_MSG, { op: "state" });
    expect(g.got.dongPhu).toHaveLength(1);
    const view = parseDongPhuView(g.got.dongPhu[0]);
    expect(view, "view thật của máy chủ phải qua parseDongPhuView").not.toBeNull();
    expect(view!.owned).toBe(false);

    await sendAndSettle(n, DONG_PHU_MSG, { op: "state" });
    expect(n.got.dongPhu, "người thường không được nhận view (cờ gm = y như tắt)").toHaveLength(0);
    // Yêu cầu khác (mở động phủ) của người thường cũng bị bỏ qua: không có câu trả lời nào
    await sendAndSettle(n, DONG_PHU_MSG, { op: "open" });
    expect(n.got.dongPhu).toHaveLength(0);
  });
});
