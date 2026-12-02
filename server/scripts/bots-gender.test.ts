// Bot gửi `gender` (#1785 mục 5, NV-02): hàm thuần + tệp lưu của bot + máy chủ Colyseus THẬT (đường hồ sơ có sẵn, đường hồ sơ mới, bot kỳ vọng sai bị phát hiện).
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import path from "node:path";
import { Server } from "colyseus";
import { WebSocketTransport } from "@colyseus/ws-transport";
import { Client, type Room } from "colyseus.js";
import { PROTOCOL_VERSION, ROOM_NAME } from "@tien-gioi/shared";
import { listenWithRetry } from "../src/test-port";
import { seedBotSaveFile } from "./bots";
import {
  BOT_GENDER_MODES,
  GENDER_WAIT_BASE_MS,
  GENDER_WAIT_MAX_MS,
  genderWaitMs,
  botGenderFor,
  botJoinOptions,
  genderSyncedOk,
  parseBotGender,
  waitGenderSynced,
} from "./bots-gender";

const dataDir = mkdtempSync(path.join(tmpdir(), "tien-gioi-bot-gender-"));
const botsSrc = readFileSync(new URL("./bots.ts", import.meta.url), "utf8");

describe("parseBotGender / botGenderFor", () => {
  it("chỉ nhận nam | nu | mix (so khớp chính xác); giá trị lạ = undefined", () => {
    for (const m of BOT_GENDER_MODES) expect(parseBotGender(m)).toBe(m);
    for (const bad of [undefined, null, "", "NU", "nữ", "constructor", "__proto__", 1, ["nu"]])
      expect(parseBotGender(bad), String(bad)).toBeUndefined();
  });

  it("không khai => không gửi gì (undefined): lệnh bot cũ không đổi", () => {
    for (const i of [1, 2, 50]) expect(botGenderFor(i, undefined)).toBeUndefined();
  });

  it("nam / nu: mọi bot cùng một giới tính", () => {
    for (let i = 1; i <= 6; i++) {
      expect(botGenderFor(i, "nam")).toBe("nam");
      expect(botGenderFor(i, "nu")).toBe("nu");
    }
  });

  it("mix: xen kẽ tất định, bot 1 là nữ (một bot cũng thử đường nữ); nửa nữ nửa nam", () => {
    const seq = Array.from({ length: 6 }, (_, k) => botGenderFor(k + 1, "mix"));
    expect(seq).toEqual(["nu", "nam", "nu", "nam", "nu", "nam"]);
    expect(botGenderFor(1, "mix")).toBe("nu");
    // tất định: gọi lại cùng kết quả (không dùng Math.random nên không đổi quỹ đạo bench)
    expect(Array.from({ length: 6 }, (_, k) => botGenderFor(k + 1, "mix"))).toEqual(seq);
  });
});

describe("genderWaitMs: hạn chờ co giãn theo số bot (nit A ở #1801)", () => {
  it("ít bot = 3 s; mỗi bot thêm 40 ms; trần 20 s", () => {
    expect(genderWaitMs(1)).toBe(3040);
    expect(genderWaitMs(50)).toBe(5000);
    expect(genderWaitMs(100)).toBe(7000);
    expect(genderWaitMs(425)).toBe(20_000); // vừa chạm trần
    expect(genderWaitMs(100_000)).toBe(GENDER_WAIT_MAX_MS);
  });
  it("tăng đơn điệu và không bao giờ vượt trần", () => {
    let prev = 0;
    for (const n of [1, 2, 10, 50, 100, 200, 425, 500, 5000]) {
      const w = genderWaitMs(n);
      expect(w, String(n)).toBeGreaterThanOrEqual(prev);
      expect(w, String(n)).toBeLessThanOrEqual(GENDER_WAIT_MAX_MS);
      prev = w;
    }
  });
  it.each([0, -5, NaN, Infinity, -Infinity])("số bot lạ (%s) = hạn nền 3 s", (n) => {
    expect(genderWaitMs(n)).toBe(GENDER_WAIT_BASE_MS);
  });
  it("số bot lẻ làm tròn xuống (không ra hạn lẻ)", () => {
    expect(genderWaitMs(10.9)).toBe(3400);
  });
});

describe("botJoinOptions", () => {
  it("không khai gender => y hệt tuỳ chọn cũ (KHÔNG có khoá gender, kể cả undefined)", () => {
    const legacy = botJoinOptions({ name: "B1", secret: "s".repeat(16), v: PROTOCOL_VERSION });
    expect(legacy).toEqual({ name: "B1", secret: "s".repeat(16), v: PROTOCOL_VERSION });
    expect("gender" in legacy).toBe(false);
    const acct = botJoinOptions({ token: "t", v: PROTOCOL_VERSION });
    expect(acct).toEqual({ token: "t", v: PROTOCOL_VERSION });
    expect("gender" in acct).toBe(false);
  });

  it("khai gender => thêm đúng một khoá; đường tài khoản dùng token, đường cũ dùng name + secret", () => {
    expect(botJoinOptions({ name: "B1", secret: "x".repeat(16), v: 3, gender: "nu" })).toEqual({
      name: "B1",
      secret: "x".repeat(16),
      v: 3,
      gender: "nu",
    });
    expect(botJoinOptions({ token: "t", v: 3, gender: "nam" })).toEqual({
      token: "t",
      v: 3,
      gender: "nam",
    });
  });
});

describe("genderSyncedOk: kiểm Player.gender công khai (không ném lỗi)", () => {
  const state = (g: unknown) => ({
    players: { get: (sid: string) => (sid === "a" ? { gender: g } : undefined) },
  });
  it("khớp mã số: nam 0, nữ 1", () => {
    expect(genderSyncedOk(state(1), "a", "nu")).toBe(true);
    expect(genderSyncedOk(state(0), "a", "nam")).toBe(true);
  });
  it.each([
    ["lệch", state(0), "a", "nu"],
    ["lệch ngược", state(1), "a", "nam"],
    ["thiếu trường (máy chủ cũ)", state(undefined), "a", "nu"],
    ["mã là chuỗi", state("1"), "a", "nu"],
    ["không thấy người chơi", state(1), "zzz", "nu"],
    ["không có state", undefined, "a", "nu"],
    ["state không có players", {}, "a", "nu"],
  ] as const)("%s => false", (_n, st, sid, g) => {
    expect(genderSyncedOk(st as any, sid, g)).toBe(false);
  });
  it("state ném lỗi khi đọc => false, không ném ra ngoài", () => {
    const boom = {
      players: {
        get() {
          throw new Error("hỏng");
        },
      },
    };
    expect(genderSyncedOk(boom, "a", "nu")).toBe(false);
  });
});

describe("seedBotSaveFile: ghi gender vào tệp lưu của bot chế độ cũ", () => {
  const fileOf = (name: string) =>
    path.join(
      dataDir,
      `${createHash("sha1").update(name.normalize("NFC").toLowerCase()).digest("hex")}.json`,
    );
  const read = (name: string) => JSON.parse(readFileSync(fileOf(name), "utf8"));

  it("có khai => tệp có gender; không khai => tệp KHÔNG có khoá gender (giữ y nguyên như trước)", () => {
    seedBotSaveFile(
      "Seed Nu",
      "s".repeat(16),
      100,
      100,
      1,
      0,
      undefined,
      undefined,
      undefined,
      dataDir,
      undefined,
      "nu",
    );
    expect(read("Seed Nu").gender).toBe("nu");
    seedBotSaveFile(
      "Seed Cu",
      "s".repeat(16),
      100,
      100,
      1,
      0,
      undefined,
      undefined,
      undefined,
      dataDir,
    );
    expect("gender" in read("Seed Cu")).toBe(false);
  });
});

describe("bot với máy chủ Colyseus thật", () => {
  let PORT = 0;
  let server: Server;
  const rooms: Room[] = [];

  beforeAll(async () => {
    process.env.DATA_DIR = dataDir;
    const mod = await import("../src/rooms/WorldRoom");
    server = new Server({ transport: new WebSocketTransport(), gracefullyShutdown: false });
    mod.defineRooms(server);
    PORT = await listenWithRetry(server);
  });
  afterEach(async () => {
    await Promise.all(rooms.splice(0).map((r) => r.connection.isOpen && r.leave(true)));
  });
  afterAll(async () => {
    await server.gracefullyShutdown(false);
    rmSync(dataDir, { recursive: true, force: true });
  });

  async function join(opts: object) {
    const room = await new Client(`ws://localhost:${PORT}`).joinOrCreate(ROOM_NAME, opts);
    room.onMessage("*", () => {});
    rooms.push(room);
    return room;
  }
  const secretOf = (n: string) => `secret-${n.replace(/\s/g, "")}-0123456789abcdef`;

  it("hồ sơ GHI SẴN kèm gender (đường bot chế độ cũ): bot nữ thấy Player.gender = 1, bot nam thấy 0", async () => {
    for (const g of ["nu", "nam"] as const) {
      const name = `Bot Seed ${g}`;
      seedBotSaveFile(
        name,
        secretOf(name),
        200,
        200,
        1,
        0,
        undefined,
        undefined,
        undefined,
        dataDir,
        undefined,
        g,
      );
      const room = await join(
        botJoinOptions({ name, secret: secretOf(name), v: PROTOCOL_VERSION, gender: g }),
      );
      expect(await waitGenderSynced(room as any, g), g).toBe(true);
    }
  });

  it("hồ sơ MỚI (chưa có tệp): máy chủ tạo hồ sơ theo gender bot gửi (đường createFresh)", async () => {
    const name = "Bot Fresh Nu";
    const room = await join(
      botJoinOptions({ name, secret: secretOf(name), v: PROTOCOL_VERSION, gender: "nu" }),
    );
    expect(await waitGenderSynced(room as any, "nu")).toBe(true);
    expect(
      JSON.parse(
        readFileSync(
          path.join(dataDir, `${createHash("sha1").update(name.toLowerCase()).digest("hex")}.json`),
          "utf8",
        ),
      ).gender,
    ).toBe("nu");
  });

  it("KHÔNG khai gender => nam (như client cũ); bot kỳ vọng nữ mà hồ sơ là nam bị PHÁT HIỆN (false), không treo", async () => {
    const name = "Bot Cu Nam";
    seedBotSaveFile(name, secretOf(name), 200, 200, 1, 0, undefined, undefined, undefined, dataDir); // không khai
    const room = await join(botJoinOptions({ name, secret: secretOf(name), v: PROTOCOL_VERSION }));
    expect(await waitGenderSynced(room as any, "nam")).toBe(true);
    const t0 = Date.now();
    expect(await waitGenderSynced(room as any, "nu", 400, 20)).toBe(false); // lệch thật
    expect(Date.now() - t0).toBeGreaterThanOrEqual(380); // đã chờ hết hạn rồi mới kết luận
  });
});

describe("nối dây trong bots.ts (canh mã nguồn; hành vi thật ở các ca trên)", () => {
  it("--gender= được phân tích, từ chối giá trị lạ (thoát 2), chuyển tới runLoadTest", () => {
    expect(botsSrc).toContain('arg.startsWith("--gender=")');
    expect(botsSrc).toContain("parseBotGender(arg.slice(9))");
    expect(botsSrc).toMatch(/--gender chỉ nhận nam \| nu \| mix[\s\S]{0,80}process\.exit\(2\)/);
    expect(botsSrc).toMatch(/args\.worldBoss,\s*args\.gender,\s*\)/);
  });

  it("mỗi bot lấy giới tính theo số thứ tự, gửi trong JoinOptions (cả hai đường) và ghi vào tệp lưu", () => {
    expect(botsSrc).toContain("const botGender = botGenderFor(i, genderMode)");
    expect(botsSrc).toMatch(
      /botJoinOptions\(\{\s*name,\s*secret,\s*v: PROTOCOL_VERSION,\s*gender: botGender,?\s*\}\)/,
    );
    expect(botsSrc).toContain(
      "botJoinOptions({ token: botToken, v: PROTOCOL_VERSION, gender: botGender })",
    );
    expect(botsSrc).toMatch(/skillsSeed,\s*botGender,\s*\);/);
  });

  it("kiểm sau khi vào phòng + báo cáo + mã thoát 1 khi lệch", () => {
    expect(botsSrc).toContain("waitGenderSynced(room as any, botGender, genderWaitMs(botCount))");
    expect(botsSrc).toContain("totalGenderMismatch++");
    expect(botsSrc).toContain("genderMismatchTotal: genderMode ? totalGenderMismatch : undefined");
    expect(botsSrc).toMatch(/genderMismatchTotal \?\? 0\) > 0\)\) process\.exitCode = 1/);
  });
});
