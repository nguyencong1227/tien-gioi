// Ngoại hình theo lớp ở phòng thật (mục 81, docs/THIET_KE_NGOAI_HINH.md mục 5.2): server Colyseus thật + colyseus.js.
// Chọn lúc tạo hồ sơ (`JoinOptions.look`, chỉ mục khởi đầu), đồng bộ `Player.look` (công khai), `lookSet` làm sạch ở máy chủ, kho `wardrobe` chỉ gửi cho chủ.
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { Server, matchMaker } from "colyseus";
import { WebSocketTransport } from "@colyseus/ws-transport";
import { Client, type Room } from "colyseus.js";
import {
  LOOK_MSG,
  LOOK_SALON_FEE,
  NPC_BY_ID,
  NPC_RANGE,
  ROOM_NAME,
  decodeLook,
  defaultLook,
  encodeLook,
  newLook,
  type CosmeticDef,
  type Look,
  type WardrobeMsg,
} from "@tien-gioi/shared";
import type { WorldRoom as WorldRoomT } from "./WorldRoom";
import type { WorldState } from "../schema";
import type { World } from "../world";
import { loadPlayer, savePlayer } from "../store";
import { listenWithRetry } from "../test-port";

const dataDir = mkdtempSync(path.join(tmpdir(), "tien-gioi-ngoai-hinh-"));

/** Bảng thử đặt vào `World` của phòng (bảng thật mới có mặt / tóc khởi đầu): áo khởi đầu, áo bán. */
const TABLE: readonly CosmeticDef[] = [
  {
    id: "face_a",
    slot: "face",
    code: 1,
    name: "Mặt A",
    desc: "Mặt khởi đầu A.",
    for: "chung",
    source: { kind: "start" },
  },
  {
    id: "face_b",
    slot: "face",
    code: 2,
    name: "Mặt B",
    desc: "Mặt khởi đầu B.",
    for: "chung",
    source: { kind: "start" },
  },
  {
    id: "hair_a",
    slot: "hair",
    code: 1,
    name: "Tóc A",
    desc: "Tóc khởi đầu A.",
    for: "chung",
    source: { kind: "start" },
  },
  {
    id: "outfit_a",
    slot: "outfit",
    code: 1,
    name: "Áo A",
    desc: "Áo khởi đầu A.",
    for: "chung",
    source: { kind: "start" },
  },
  {
    id: "outfit_shop",
    slot: "outfit",
    code: 2,
    name: "Áo bán",
    desc: "Áo bán ở tiệm.",
    for: "chung",
    source: { kind: "shop", price: 900 },
  },
];

let PORT = 0;
let server: Server;
const rooms: Room[] = [];
const wardrobes = new Map<string, WardrobeMsg[]>(); // theo sessionId của client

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
const newName = () => `Ngoai Hinh ${++seq}`;
const secretOf = (name: string) => `secret-${name.replace(/\s/g, "")}-0123456789abcdef`;
const serverRoom = (room: Room) => matchMaker.getLocalRoomById(room.roomId) as WorldRoomT;
const serverPlayer = (room: Room) =>
  (serverRoom(room).state as WorldState).players.get(room.sessionId)!;

/** Vào phòng (chế độ cũ), `look` là giá trị THÔ gửi lên. Đặt bảng thử vào `World` NGAY khi phòng có (trước khi nạp hồ sơ lần vào sau thì phải đặt từ trước: `useTable`). */
async function join(name: string, look?: unknown, gender?: unknown) {
  const options: Record<string, unknown> = { name, secret: secretOf(name) };
  if (look !== undefined) options.look = look;
  if (gender !== undefined) options.gender = gender;
  const client = new Client(`ws://localhost:${PORT}`);
  const room = await client.joinOrCreate(ROOM_NAME, options);
  const got: WardrobeMsg[] = [];
  wardrobes.set(room.sessionId, got);
  room.onMessage(LOOK_MSG.wardrobe, (m: WardrobeMsg) => got.push(m));
  room.onMessage("*", () => {});
  rooms.push(room);
  await waitFor(() => (room.state as any)?.players?.get(room.sessionId));
  return room;
}

async function leave(room: Room) {
  const rid = room.roomId;
  const sid = room.sessionId;
  await room.leave(true);
  rooms.splice(rooms.indexOf(room), 1);
  await waitFor(() => !matchMaker.getLocalRoomById(rid)?.state.players.has(sid));
}

const publicLook = (room: Room) => (room.state as any).players.get(room.sessionId).look as string;

describe("ngoại hình theo lớp ở phòng thật (bảng thật: mặt + tóc khởi đầu)", () => {
  it("không gửi look (client cũ): hồ sơ ghi bộ khởi đầu của giới, state công khai trùng, client thấy đúng", async () => {
    const name = newName();
    const room = await join(name);
    const want = encodeLook(defaultLook("nam"));
    expect(serverPlayer(room).look).toBe(want);
    expect(publicLook(room)).toBe(want);
    expect((await loadPlayer(name))?.look).toBe(want);
  });

  it("gửi look hợp lệ lúc TẠO: nhận (da, màu tóc, mặt khởi đầu thứ hai), lưu, đồng bộ", async () => {
    const name = newName();
    const l: Look = { ...defaultLook("nu"), skin: 5, hairColor: 7, eyeColor: 3, face: 2, dyeA: 9 };
    const room = await join(name, encodeLook(l), "nu");
    expect(decodeLook(publicLook(room), "nu")).toEqual(l);
    expect((await loadPlayer(name))?.look).toBe(encodeLook(l));
  });

  it("nữ tạo mới không gửi look: bộ của nhân vật tạo mới, lưu vào hồ sơ; vào lại giữ nguyên (#3985)", async () => {
    const name = newName();
    const room = await join(name, undefined, "nu");
    expect(publicLook(room)).toBe(encodeLook(newLook("nu")));
    expect((await loadPlayer(name))?.look).toBe(encodeLook(newLook("nu")));
    await leave(room);
    expect(publicLook(await join(name))).toBe(encodeLook(newLook("nu")));
  });

  it("nữ chủ động chọn tóc 1 + mặt 1 lúc tạo: được giữ (#3985)", async () => {
    const name = newName();
    const room = await join(name, encodeLook(defaultLook("nu")), "nu");
    expect(decodeLook(publicLook(room), "nu")).toMatchObject({ hair: 1, face: 1 });
    expect((await loadPlayer(name))?.look).toBe(encodeLook(defaultLook("nu")));
  });

  it("hồ sơ NỮ cũ không có look: vẫn tóc 1 + mặt 1, kể cả khi client gửi look (#3985)", async () => {
    const name = newName();
    await leave(await join(name, undefined, "nu"));
    const rec = (await loadPlayer(name))!;
    expect(rec.gender).toBe("nu");
    delete rec.look;
    await savePlayer(rec);
    const again = await join(name, encodeLook(newLook("nu")), "nu");
    expect(publicLook(again)).toBe(encodeLook(defaultLook("nu")));
  });

  it("CHỈ lần tạo hồ sơ được chọn: vào lại gửi look khác thì BỎ QUA", async () => {
    const name = newName();
    const first: Look = { ...defaultLook("nam"), skin: 3 };
    const r1 = await join(name, encodeLook(first));
    await leave(r1);
    const r2 = await join(name, encodeLook({ ...defaultLook("nam"), skin: 6, hairColor: 11 }));
    expect(decodeLook(publicLook(r2)).skin).toBe(3);
    expect((await loadPlayer(name))?.look).toBe(encodeLook(first));
  });

  it("look rác lúc tạo không lỗi, không từ chối vào phòng, về bộ khởi đầu", async () => {
    for (const bad of [
      "constructor",
      "__proto__",
      "",
      "x".repeat(2000),
      7,
      -1,
      true,
      null,
      {},
      ["1"],
      "....",
      "zzz.zzz",
      { skin: 99 },
    ]) {
      const room = await join(newName(), bad);
      expect(publicLook(room), JSON.stringify(bad)).toBe(encodeLook(defaultLook("nam")));
      await leave(room);
    }
  });

  it("mục phải mua / đạt thành tựu không chọn được lúc tạo (chưa có kho): chỉ mục khởi đầu", async () => {
    const room = await join(newName(), encodeLook({ ...defaultLook("nam"), outfit: 3, hat: 4 }));
    expect(decodeLook(publicLook(room))).toMatchObject({ outfit: 0, hat: 0 });
  });

  it("hồ sơ cũ không có look => bộ khởi đầu; không ghi đè trường lúc vào lại; lưu / thoát không làm mất look", async () => {
    const name = newName();
    const room = await join(name, encodeLook({ ...defaultLook("nam"), skin: 4 }));
    await leave(room);
    expect(decodeLook((await loadPlayer(name))?.look).skin).toBe(4); // onLeave -> persist giữ look
    const rec = (await loadPlayer(name))!;
    delete rec.look; // giả lập hồ sơ lưu từ trước khi có tính năng
    await savePlayer(rec);
    const again = await join(name, encodeLook({ ...defaultLook("nam"), skin: 6 }));
    expect(publicLook(again)).toBe(encodeLook(defaultLook("nam"))); // lần vào lại không phải lần tạo: không nhận look gửi lên
  });

  it("không tin tệp lưu: look rác / giá trị lạ trong hồ sơ => bộ khởi đầu, không ném lỗi", async () => {
    const name = newName();
    const room = await join(name);
    await leave(room);
    for (const bad of [
      "constructor",
      "x.y.z",
      5,
      {},
      "9".repeat(500),
      "zzz.zzz.zzz.zzz.zzz.zzz.zzz.zzz.zzz.zzz.zzz.zzz.zzz.zzz",
    ]) {
      const rec = (await loadPlayer(name))!;
      (rec as any).look = bad;
      await savePlayer(rec);
      const again = await join(name);
      const l = decodeLook(publicLook(again));
      expect(l.face, JSON.stringify(bad)).toBeGreaterThan(0);
      expect(l.hair).toBeGreaterThan(0);
      await leave(again);
    }
  });

  it("hồ sơ ghi mục chưa sở hữu (sửa tay tệp) bị gạt khi vào phòng", async () => {
    const name = newName();
    const room = await join(name);
    await leave(room);
    const rec = (await loadPlayer(name))!;
    rec.look = encodeLook({ ...defaultLook("nam"), outfit: 5, hat: 3, cloak: 2 }); // không có mục nào như vậy trong bảng thật
    await savePlayer(rec);
    const again = await join(name);
    expect(decodeLook(publicLook(again))).toMatchObject({ outfit: 0, hat: 0, cloak: 0 });
  });

  it("người khác thấy `look` của mình; vào phòng nhận `wardrobe` (kho rỗng, còn lần miễn phí)", async () => {
    const a = await join(newName(), encodeLook({ ...defaultLook("nam"), skin: 2 }));
    const b = await join(newName());
    const seen = await waitFor(
      () => (b.state as any).players?.get(a.sessionId)?.look as string | undefined,
    );
    expect(decodeLook(seen).skin).toBe(2);
    const gotA = await waitFor(() => wardrobes.get(a.sessionId)?.[0]);
    expect(gotA).toEqual({ owned: [], salonFree: true, salonFee: expect.any(Number) });
  });

  it("`wardrobe` chỉ tới CHỦ: người thứ hai không nhận tin của người thứ nhất", async () => {
    const a = await join(newName());
    const b = await join(newName());
    await waitFor(() => wardrobes.get(a.sessionId)?.length);
    expect(wardrobes.get(a.sessionId)!.length).toBe(1);
    expect(wardrobes.get(b.sessionId)!.length).toBe(1); // mỗi người đúng một tin của CHÍNH MÌNH
  });

  it("lookSet bằng tin nhắn: áo bán chưa sở hữu bị bác, trả lại `wardrobe`; tin sai kiểu bị bỏ không trả lời", async () => {
    const room = await join(newName());
    const before = publicLook(room);
    const n = wardrobes.get(room.sessionId)!.length;
    room.send(LOOK_MSG.set, { look: encodeLook({ ...defaultLook("nam"), outfit: 2 }) });
    await waitFor(() => wardrobes.get(room.sessionId)!.length > n);
    expect(publicLook(room)).toBe(before); // áo chưa mua bị bác
    const m = wardrobes.get(room.sessionId)!.length;
    room.send(LOOK_MSG.set, { look: 5 });
    room.send(LOOK_MSG.set, "constructor");
    room.send(LOOK_MSG.set, null);
    await sleep(150);
    expect(wardrobes.get(room.sessionId)!.length).toBe(m);
  });

  it("lookSet đổi da / màu mắt / màu tóc (#2658): nhận, người chơi khác thấy đúng, lưu hồ sơ; giá trị ngoài bảng bị bác", async () => {
    const name = newName();
    const room = await join(name);
    const b = await join(newName());
    const seenBy = () =>
      decodeLook((b.state as any).players?.get(room.sessionId)?.look as string | undefined);
    room.send(LOOK_MSG.set, {
      look: encodeLook({ ...defaultLook("nam"), skin: 7, eyeColor: 3, hairColor: 5 }),
    });
    await waitFor(() => decodeLook(publicLook(room)).skin === 7);
    await waitFor(() => seenBy().skin === 7);
    expect(seenBy()).toMatchObject({ skin: 7, eyeColor: 3, hairColor: 5 });
    await sleep(100);
    expect(decodeLook((await loadPlayer(name))?.look)).toMatchObject({
      skin: 7,
      eyeColor: 3,
      hairColor: 5,
    }); // lưu ngay
    // ngoài bảng màu (da chỉ 0..7): bác, giữ giá trị đang có
    const before = publicLook(room);
    room.send(LOOK_MSG.set, {
      look: encodeLook({ ...defaultLook("nam"), skin: 7, eyeColor: 3, hairColor: 99 }),
    });
    await sleep(150);
    expect(publicLook(room)).toBe(before);
  });

  it("lookSet với bảng thử: áo khởi đầu mặc được (đồng bộ cho người khác + lưu hồ sơ), áo bán chỉ khi có trong kho", async () => {
    const name = newName();
    const room = await join(name);
    const world = (serverRoom(room) as unknown as { world: World }).world; // `world` là riêng tư của phòng: chỉ test được thò vào
    world.cosmetics = TABLE;
    const b = await join(newName());
    room.send(LOOK_MSG.set, { look: encodeLook({ ...defaultLook("nam", TABLE), outfit: 1 }) });
    await waitFor(() => decodeLook(publicLook(room)).outfit === 1);
    const seen = await waitFor(
      () => (b.state as any).players?.get(room.sessionId)?.look as string | undefined,
    );
    await waitFor(() => decodeLook((b.state as any).players.get(room.sessionId).look).outfit === 1);
    expect(seen.length).toBeGreaterThan(0);
    await sleep(100);
    expect(decodeLook((await loadPlayer(name))?.look).outfit).toBe(1); // lưu ngay

    // áo bán chưa có trong kho: bị bác; thêm vào chân linh rồi mới mặc được
    room.send(LOOK_MSG.set, { look: encodeLook({ ...defaultLook("nam", TABLE), outfit: 2 }) });
    await sleep(150);
    expect(decodeLook(publicLook(room)).outfit).toBe(1);
    const c = world.ctrl.get(room.sessionId)!;
    c.soul = { ...c.soul, wardrobe: { owned: ["outfit_shop"] } };
    room.send(LOOK_MSG.set, { look: encodeLook({ ...defaultLook("nam", TABLE), outfit: 2 }) });
    await waitFor(() => decodeLook(publicLook(room)).outfit === 2);
  });
});

describe("Thợ Tóc và người bán phục sức ở phòng thật (bảng thử + NPC có vai)", () => {
  it("lookSalon: lần đầu miễn phí (người khác thấy, lưu hồ sơ), lần sau thu phí; lookBuy: trừ ví, lưu, cấp vào chân linh (tệp) và mặc được", async () => {
    const name = newName();
    const room = await join(name);
    const world = (serverRoom(room) as unknown as { world: World }).world;
    world.cosmetics = TABLE;
    world.cosmeticNpcs = [
      { npcId: "duoc_su", role: "salon" },
      { npcId: "duoc_su", role: "shop" },
    ];
    const other = await join(newName());
    const p = serverPlayer(room);
    p.x = NPC_BY_ID["duoc_su"]!.x + 10;
    p.y = NPC_BY_ID["duoc_su"]!.y;
    const c = world.ctrl.get(room.sessionId)!;
    c.coin = 2000;

    // Thợ Tóc: lần đầu miễn phí
    room.send(LOOK_MSG.salon, {
      npcId: "duoc_su",
      look: encodeLook({ ...defaultLook("nam", TABLE), hairColor: 6 }),
    });
    await waitFor(() => decodeLook(publicLook(room)).hairColor === 6);
    await waitFor(
      () =>
        decodeLook((other.state as any).players.get(room.sessionId)?.look ?? "").hairColor === 6,
    );
    expect(c.coin).toBe(2000);
    await sleep(100);
    const saved = (await loadPlayer(name))!;
    expect(decodeLook(saved.look).hairColor).toBe(6);
    expect(saved.lookFreeUsed).toBe(true);

    // lần sau thu phí
    room.send(LOOK_MSG.salon, {
      npcId: "duoc_su",
      look: encodeLook({ ...defaultLook("nam", TABLE), hairColor: 8 }),
    });
    await waitFor(() => decodeLook(publicLook(room)).hairColor === 8);
    expect(c.coin).toBe(2000 - LOOK_SALON_FEE);

    // mua áo bán: trừ ví, cấp vào chân linh, báo kho
    const n = wardrobes.get(room.sessionId)!.length;
    room.send(LOOK_MSG.buy, { npcId: "duoc_su", id: "outfit_shop" });
    await waitFor(() =>
      wardrobes
        .get(room.sessionId)!
        .slice(n)
        .some((m) => m.owned.includes("outfit_shop")),
    );
    expect(c.coin).toBe(2000 - LOOK_SALON_FEE - 900);
    expect(c.soul.wardrobe?.owned).toContain("outfit_shop");
    room.send(LOOK_MSG.set, {
      look: encodeLook({ ...defaultLook("nam", TABLE), hairColor: 8, outfit: 2 }),
    });
    await waitFor(() => decodeLook(publicLook(room)).outfit === 2);
    await sleep(100);
    expect((await loadPlayer(name))?.coin).toBe(2000 - LOOK_SALON_FEE - 900); // ví đã xuống file TRƯỚC khi cấp
  });

  it("xa NPC hoặc NPC không có vai: tin bị bỏ, không mất tiền", async () => {
    const room = await join(newName());
    const world = (serverRoom(room) as unknown as { world: World }).world;
    world.cosmetics = TABLE;
    const npc = NPC_BY_ID["duoc_su"]!;
    const p = serverPlayer(room);
    const c = world.ctrl.get(room.sessionId)!;
    c.coin = 2000;
    const before = publicLook(room);
    const hair4 = encodeLook({ ...defaultLook("nam", TABLE), hairColor: 4 });
    const settle = async () => {
      await sleep(200);
      expect(publicLook(room)).toBe(before);
      expect(c.coin).toBe(2000);
    };

    // (a) NPC có đủ hai vai nhưng người chơi đứng XA: PHẢI đặt vị trí rõ ràng (người mới sinh ngẫu nhiên quanh trấn, có khi ngay cạnh Hà lão: ca này từng đỏ ngẫu nhiên ở CI)
    world.cosmeticNpcs = [
      { npcId: "duoc_su", role: "salon" },
      { npcId: "duoc_su", role: "shop" },
    ];
    p.x = npc.x + NPC_RANGE * 4;
    p.y = npc.y;
    room.send(LOOK_MSG.salon, { npcId: "duoc_su", look: hair4 });
    room.send(LOOK_MSG.buy, { npcId: "duoc_su", id: "outfit_shop" });
    await settle();

    // (b) đứng sát NPC nhưng NPC KHÔNG có vai nào
    p.x = npc.x + 10;
    p.y = npc.y;
    world.cosmeticNpcs = [];
    room.send(LOOK_MSG.salon, { npcId: "duoc_su", look: hair4 });
    room.send(LOOK_MSG.buy, { npcId: "duoc_su", id: "outfit_shop" });
    await settle();

    // (c) đứng sát NPC chỉ có vai Thợ Tóc: mua phục sức (vai shop) bị bỏ
    world.cosmeticNpcs = [{ npcId: "duoc_su", role: "salon" }];
    room.send(LOOK_MSG.buy, { npcId: "duoc_su", id: "outfit_shop" });
    await settle();

    // đối chứng: cùng chỗ đứng, có vai Thợ Tóc thì đổi được (lần đầu miễn phí): các ca trên bỏ tin vì xa / thiếu vai, không phải vì lý do khác
    room.send(LOOK_MSG.salon, { npcId: "duoc_su", look: hair4 });
    await waitFor(() => decodeLook(publicLook(room)).hairColor === 4);
  });

  it("nguồn NHIỆM VỤ nối thật vào phòng: `World.onCosmeticDue` do WorldRoom đặt, gọi vào thì mục có nguồn nhiệm vụ đó vào chân linh (tệp) và báo kho cho chủ", async () => {
    const room = await join(newName());
    const world = (serverRoom(room) as unknown as { world: World }).world;
    expect(world.onCosmeticDue).not.toBeNull(); // nếu WorldRoom quên nối thì trả nhiệm vụ không bao giờ cấp ngoại trang
    world.cosmetics = [
      ...TABLE,
      {
        id: "hat_nhap_the",
        slot: "hat",
        code: 1,
        name: "Mũ nhập thế",
        desc: "Mũ thưởng nhiệm vụ nhập thế.",
        for: "chung",
        source: { kind: "quest", id: "nhap_the" },
      },
    ];
    const n = wardrobes.get(room.sessionId)!.length;
    world.onCosmeticDue?.(room.sessionId, "quest", "nhap_the");
    world.onCosmeticDue?.(room.sessionId, "quest", "nhiem_vu_khac"); // nguồn khác: không cấp
    await waitFor(() =>
      wardrobes
        .get(room.sessionId)!
        .slice(n)
        .some((m) => m.owned.includes("hat_nhap_the")),
    );
    const c = world.ctrl.get(room.sessionId)!;
    expect(c.soul.wardrobe?.owned).toEqual(["hat_nhap_the"]);
  });

  it("vật ngự từ thành tựu: cờ NGU_KIEM tắt thì không cấp; bật rồi thì cấp BÙ dù thống kê không đổi (mục 147)", async () => {
    const room = await join(newName());
    const sr = serverRoom(room);
    const world = (sr as unknown as { world: World }).world;
    const ctrl = world.ctrl.get(room.sessionId)!;
    const key = ctrl.identity.soulKey;
    const social = (
      sr as unknown as { socialUpdate(k: string, fn: (s: unknown) => unknown): Promise<void> }
    ).socialUpdate.bind(sr);
    const Room = sr.constructor as typeof WorldRoomT;
    const saved = { on: Room.achievements, table: world.cosmetics, flight: world.flight };
    Room.achievements = true;
    world.cosmetics = [
      ...saved.table,
      {
        id: "ngu_ho_lo",
        slot: "mount",
        code: 1,
        name: "Hồ lô",
        desc: "Hồ lô để đứng mà bay.",
        for: "chung",
        source: { kind: "achievement", id: "kiep_2" },
        ride: { pose: "dung" },
      },
    ];
    const owned = () => world.ctrl.get(room.sessionId)!.soul.wardrobe?.owned ?? [];
    try {
      world.flight = undefined;
      await social(key, (s) => ({
        ...(s as object),
        v: 1,
        pk: { won: 0, lost: 0 },
        counters: {},
        ach: { kiep_2: "x" },
        title: null,
      }));
      expect(ctrl.soul.social?.ach.kiep_2).toBe("x");
      expect(owned()).not.toContain("ngu_ho_lo");
      world.flight = {};
      await social(key, (s) => s);
      expect(owned()).toContain("ngu_ho_lo");
    } finally {
      Room.achievements = saved.on;
      world.cosmetics = saved.table;
      world.flight = saved.flight;
    }
  });
});
