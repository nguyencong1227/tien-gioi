// Thành tựu + danh hiệu qua phòng thật (M9.5 #1024): bộ đếm -> cấp thành tựu + Duyên NGUYÊN TỬ với lần ghi, báo chủ, danh hiệu (`titleSet`, `Player.title`), mặc định TẮT, cấp bù khi bật.
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { Server, matchMaker } from "colyseus";
import { WebSocketTransport } from "@colyseus/ws-transport";
import { Client, type Room } from "colyseus.js";
import {
  DEFAULT_MAP_ID,
  LOOK_MSG,
  PROTOCOL_VERSION,
  SOCIAL_MSG,
  roomNameOf,
  type AchievementsMsg,
  type CosmeticDef,
  type WardrobeMsg,
} from "@tien-gioi/shared";
import { listenWithRetry } from "../test-port";
import { trackSocial } from "../systems/social";
import { soulIdOf } from "../soul";

const dataDir = mkdtempSync(path.join(tmpdir(), "tien-gioi-ach-"));
let PORT = 0;
let server: Server;
let WorldRoomCls: typeof import("./WorldRoom").WorldRoom;
const rooms: Room[] = [];

beforeAll(async () => {
  process.env.DATA_DIR = dataDir;
  const mod = await import("./WorldRoom");
  WorldRoomCls = mod.WorldRoom;
  server = new Server({ transport: new WebSocketTransport(), gracefullyShutdown: false });
  mod.defineRooms(server);
  PORT = await listenWithRetry(server);
});
afterEach(async () => {
  WorldRoomCls.achievements = false;
  await Promise.all(rooms.splice(0).map((r) => r.connection.isOpen && r.leave(true)));
  await sleep(100);
});
afterAll(async () => {
  await server.gracefullyShutdown(false);
  rmSync(dataDir, { recursive: true, force: true });
});

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function waitFor<T>(
  fn: () => T | undefined | false,
  ms = 4000,
  what = "điều kiện",
): Promise<T> {
  const end = Date.now() + ms;
  for (;;) {
    const v = fn();
    if (v) return v;
    if (Date.now() > end) throw new Error(`Hết thời gian chờ ${what}`);
    await sleep(20);
  }
}
const serverRoom = (room: Room) =>
  matchMaker.getLocalRoomById(room.roomId) as unknown as {
    world: import("../world").World;
    souls: import("../soul").SoulStore;
    state: import("../schema").WorldState;
  };

interface Hero {
  name: string;
  room: Room;
  ach: AchievementsMsg[];
  news: string[];
  toasts: string[];
}
let seq = 0;
async function spawn(name = `Thanh Tuu ${++seq}`): Promise<Hero> {
  const room = await new Client(`ws://localhost:${PORT}`).joinOrCreate(roomNameOf(DEFAULT_MAP_ID), {
    v: PROTOCOL_VERSION,
    name,
    secret: `secret-${name.replace(/\s/g, "")}-0123456789abcdef`,
  });
  rooms.push(room);
  const h: Hero = { name, room, ach: [], news: [], toasts: [] };
  room.onMessage(SOCIAL_MSG.achievements, (m: AchievementsMsg) => h.ach.push(m));
  room.onMessage(SOCIAL_MSG.achievementNew, (m: { id: string }) => h.news.push(m.id));
  room.onMessage("toast", (m: { text: string }) => h.toasts.push(m.text));
  for (const t of ["inv", "wallet", "quests", "dialog", "chat", "fx", "dmg", "soul", "party"])
    room.onMessage(t, () => {});
  await waitFor(() => (room.state as any)?.players?.get(room.sessionId), 4000, "vào phòng");
  return h;
}
const key = (h: Hero) => soulIdOf(h.name);
const me = (h: Hero) => serverRoom(h.room).state.players.get(h.room.sessionId)!;
const soulOf = (h: Hero) => serverRoom(h.room).souls.get(key(h));
async function until<T>(
  fn: () => Promise<T | undefined | false>,
  ms = 4000,
  what = "điều kiện",
): Promise<T> {
  const end = Date.now() + ms;
  for (;;) {
    const v = await fn();
    if (v) return v;
    if (Date.now() > end) throw new Error(`Hết thời gian chờ ${what}`);
    await sleep(40);
  }
}

describe("thành tựu qua phòng thật", () => {
  it("MẶC ĐỊNH TẮT: bộ đếm vẫn ghi vào chân linh nhưng không cấp thành tựu / Duyên / tin; BẬT thì thành tựu đến hạn được CẤP BÙ ở lần ghi kế", async () => {
    const h = await spawn();
    expect(WorldRoomCls.achievements).toBe(false);
    // Chờ âm: vào phòng khi TẮT achievements, khẳng định không ghi theo dõi nên chân linh không có phần xã hội
    await sleep(200);
    expect((await soulOf(h))?.social).toBeUndefined();
    trackSocial(serverRoom(h.room).world, h.room.sessionId, ["boss:mang", 1]);
    const s1 = await until(
      async () => {
        const s = await soulOf(h);
        return s?.social?.counters["boss:mang"] === 1 ? s : undefined;
      },
      4000,
      "bộ đếm được ghi",
    );
    expect(s1.social!.ach).toEqual({}); // không cấp
    // Chờ âm: khẳng định không có tin achievementNew nào được gửi tới client khi tắt tính năng
    await sleep(150);
    expect(h.news).toEqual([]);
    // bật: lần ghi kế cấp bù thành tựu đã đến hạn (trum_mang_1)
    WorldRoomCls.achievements = true;
    trackSocial(serverRoom(h.room).world, h.room.sessionId, ["pk_won", 1]);
    await waitFor(() => h.news.includes("trum_mang_1"), 4000, "cấp bù");
    const s2 = (await soulOf(h))!;
    expect(Object.keys(s2.social!.ach)).toContain("trum_mang_1");
  });

  it("bật: đạt thành tựu -> CẤP + cộng Duyên cùng một lần ghi, báo chủ (achievementNew, toast, achievements), chỉ chủ nhận", async () => {
    WorldRoomCls.achievements = true;
    const a = await spawn();
    const b = await spawn();
    const duyenBefore = (await soulOf(a))!.duyen;
    trackSocial(serverRoom(a.room).world, a.room.sessionId, ["kiep", 2]);
    await waitFor(() => a.news.includes("kiep_2"), 4000, "achievementNew");
    const msg = await waitFor(() => a.ach.find((m) => m.ach.kiep_2), 3000, "achievements");
    expect(msg.counters.kiep).toBe(2);
    expect(a.toasts.some((t) => t.includes("Đạt thành tựu"))).toBe(true);
    const s = (await soulOf(a))!;
    expect(s.social!.ach.kiep_2).toBeTruthy();
    expect(s.duyen).toBe(duyenBefore + 2); // thưởng Duyên của kiep_2
    expect(s.duyenTotal).toBeGreaterThanOrEqual(s.duyen);
    // Chờ âm: khẳng định người khác (B) không nhận thành tựu của A; B chỉ có thể nhận thành tựu CỦA CHÍNH MÌNH lúc vào Lạc Hà (`den_lac_ha`, M9.9)
    await sleep(150);
    expect(b.news.filter((id) => id !== "den_lac_ha")).toEqual([]);
    // idempotent: ghi lại cùng mốc không cấp / cộng Duyên lần nữa
    // (dùng `pk_lost`: `pk_won` 1 mở `pk_thang_1` có thưởng Duyên từ M9.9, sẽ làm lệch phép so Duyên của ca này)
    trackSocial(serverRoom(a.room).world, a.room.sessionId, ["kiep", 2], ["pk_lost", 1]);
    await until(
      async () => ((await soulOf(a))?.social?.counters.pk_lost === 1 ? true : undefined),
      4000,
      "ghi lần hai",
    );
    expect((await soulOf(a))!.duyen).toBe(duyenBefore + 2);
    expect(a.news.filter((x) => x === "kiep_2").length).toBe(1);
  });

  it("danh hiệu: đeo cái ĐÃ MỞ -> Player.title đổi, achievements có title; cái CHƯA mở bị từ chối (vẫn trả achievements); gỡ bằng null; vào lại nhận danh hiệu đang đeo", async () => {
    WorldRoomCls.achievements = true;
    const h = await spawn();
    trackSocial(serverRoom(h.room).world, h.room.sessionId, ["boss:mang", 1]);
    await waitFor(() => h.news.includes("trum_mang_1"), 4000, "mở tr1");
    expect(me(h).title).toBe("");
    const n0 = h.ach.length;
    h.room.send(SOCIAL_MSG.titleSet, { id: "lh2" }); // chưa mở
    await waitFor(() => h.ach.length > n0, 3000, "trả lời titleSet bị từ chối");
    expect(h.ach.at(-1)!.title).toBeNull();
    expect(me(h).title).toBe("");
    h.room.send(SOCIAL_MSG.titleSet, { id: "tr1" }); // đã mở
    await waitFor(() => me(h).title === "tr1", 3000, "Player.title");
    // `titleSet` đổi `Player.title` (state, đi theo bản vá của phòng) RỒI MỚI gửi tin `achievements`: hai thứ tới client ở hai lúc khác nhau. Đọc `h.ach.at(-1)` ngay lúc
    // `Player.title` đổi có thể còn là câu trả lời CŨ (của `lh2` bị từ chối, `title` null) -> "expected null to be 'tr1'" chập chờn ở CI (#1093). CHỜ tin đúng.
    await waitFor(() => h.ach.at(-1)?.title === "tr1", 3000, "tin achievements mang title tr1");
    expect(h.ach.at(-1)!.title).toBe("tr1");
    expect((await soulOf(h))!.social!.title).toBe("tr1");
    // tin rác: bỏ, không trả lời, không đổi
    const n1 = h.ach.length;
    for (const bad of [{ id: 5 }, { id: "TOO-LONG-ID" }, "tr1", null, {}])
      h.room.send(SOCIAL_MSG.titleSet, bad as never);
    // Chờ âm: khẳng định tin rác bị bỏ qua, không có phản hồi nào được gửi về
    await sleep(250);
    expect(h.ach.length).toBe(n1);
    expect(me(h).title).toBe("tr1");
    // vào lại: nhận danh hiệu đang đeo
    const name = h.name;
    const oldServer = serverRoom(h.room);
    const oldSid = h.room.sessionId;
    await h.room.leave(true);
    rooms.splice(rooms.indexOf(h.room), 1);
    // Chờ dương: người chơi cũ hoàn tất rời phòng trước khi tạo lại người chơi cùng tên
    await waitFor(() => !oldServer.state.players.has(oldSid), 3000, "người chơi cũ rời phòng");
    const again = await spawn(name);
    await waitFor(() => me(again).title === "tr1", 3000, "danh hiệu sau khi vào lại");
    again.room.send(SOCIAL_MSG.titleSet, { id: null });
    // Nới thời gian chờ gỡ danh hiệu (3s -> 8s): ca này vào lại rồi gửi titleSet null, máy chủ phải ghi tệp soul (bất đồng bộ) + tick + bản vá về client. Dưới tải full-suite (nhiều dev chạy vitest song song) chuỗi đó có thể vượt 3s -> flake "Hết thời gian chờ gỡ danh hiệu" (#3166). Logic gỡ ĐÃ XÁC MINH đúng (handler titleSet đặt title=null, wornTitle(null)=""; c/p đều tồn tại sau spawn) -> đây là nới thời gian chờ vì CI chậm, KHÔNG phải che lỗi thật. Ngưỡng 8s vẫn bắt một ca gỡ hỏng thật (không bao giờ về "" trong 8s).
    await waitFor(() => me(again).title === "", 8000, "gỡ danh hiệu");
    expect((await soulOf(again))!.social!.title).toBeNull();
  });

  it("chat chung mang danh hiệu đang đeo của người nói (ChatOut.titleId, máy chủ điền lúc gửi); không đeo thì tin không có trường", async () => {
    const a = await spawn();
    const b = await spawn();
    const heard: { from: string; text: string; titleId?: string }[] = [];
    b.room.onMessage("chat", (m: { from: string; text: string; titleId?: string }) =>
      heard.push(m),
    );
    me(a).title = "tr1";
    a.room.send("chat", { text: "co danh hieu" });
    await waitFor(() => heard.find((m) => m.text === "co danh hieu"), 3000, "nhận chat");
    expect(heard.find((m) => m.text === "co danh hieu")).toEqual({
      from: a.name,
      text: "co danh hieu",
      titleId: "tr1",
    });
    me(a).title = "";
    // Chờ đồng hồ: hồi chiêu chat máy chủ (800 ms) trôi qua trước khi gửi tin thứ hai
    await sleep(900);
    a.room.send("chat", { text: "het danh hieu" });
    await waitFor(() => heard.find((m) => m.text === "het danh hieu"), 3000, "nhận chat 2");
    expect(heard.find((m) => m.text === "het danh hieu")).toEqual({
      from: a.name,
      text: "het danh hieu",
    });
  });

  it("achievementsGet: trả sổ hiện tại cho chủ; chân linh cũ có kiếp >= 2 được cấp thành tựu ngay lần VÀO đầu tiên khi bật", async () => {
    WorldRoomCls.achievements = true;
    const name = `Kiep Cu ${++seq}`;
    const first = await spawn(name);
    await serverRoom(first.room).souls.update(soulIdOf(name), (s) => ({ ...s, kiep: 3 }));
    const firstServer = serverRoom(first.room);
    const firstSid = first.room.sessionId;
    await first.room.leave(true);
    rooms.splice(rooms.indexOf(first.room), 1);
    // Chờ dương: người chơi cũ hoàn tất rời phòng trước khi tạo lại người chơi cùng tên
    await waitFor(() => !firstServer.state.players.has(firstSid), 3000, "người chơi cũ rời phòng");
    const h = await spawn(name);
    await waitFor(() => h.news.includes("kiep_2"), 4000, "cấp bù khi vào");
    h.ach.length = 0; // bỏ các tin do cấp bù đã gửi: tin dưới đây PHẢI là trả lời của achievementsGet
    h.room.send(SOCIAL_MSG.achievementsGet, {});
    const m = await waitFor(() => h.ach.at(-1), 3000, "achievements");
    expect(m.ach.kiep_2).toBeTruthy();
    expect(m.counters.kiep).toBe(3);
  });

  it("riêng tư: sổ thành tựu CHỈ gửi cho chủ (cả khi cấp, achievementsGet, titleSet): người thứ hai trong phòng không nhận achievements", async () => {
    WorldRoomCls.achievements = true;
    const a = await spawn();
    const b = await spawn();
    // Chờ dương: cả 2 người chơi đã nhận tin achievements ban đầu lúc vào phòng
    await waitFor(
      () => a.ach.length >= 1 && b.ach.length >= 1,
      3000,
      "nhận tin achievements ban đầu của cả hai",
    );
    const baseline = b.ach.length;
    trackSocial(serverRoom(a.room).world, a.room.sessionId, ["boss:mang", 1]);
    await waitFor(() => a.news.includes("trum_mang_1"), 4000, "A mở tr1");
    a.room.send(SOCIAL_MSG.achievementsGet, {});
    a.room.send(SOCIAL_MSG.titleSet, { id: "tr1" });
    await waitFor(() => me(a).title === "tr1", 3000, "A đeo tr1");
    // Chờ dương: A nhận đủ các tin phản hồi từ achievementsGet và titleSet
    await waitFor(() => a.ach.length > 2, 3000, "A nhận đủ các tin achievements");
    // Chờ âm: khẳng định B không nhận thêm tin achievements nào từ thao tác của A
    await sleep(150);
    expect(a.ach.length).toBeGreaterThan(2); // A thật sự nhận các tin (ca dương: không phải thử nhầm một hướng không có tin nào)
    expect(b.ach.length).toBe(baseline); // B không nhận thêm tin achievements nào
    expect(b.news.filter((id) => id !== "den_lac_ha")).toEqual([]); // cũng không nhận achievementNew của A (chỉ `den_lac_ha` của chính B lúc nhập thế)
  });

  it("tần suất ghi: đeo lại cái đang đeo, gỡ khi chưa đeo, đeo cái CHƯA mở -> KHÔNG ghi chân linh (vẫn trả achievements); đổi thật thì ghi đúng một lần", async () => {
    WorldRoomCls.achievements = true;
    const h = await spawn();
    trackSocial(serverRoom(h.room).world, h.room.sessionId, ["boss:mang", 1]);
    await waitFor(() => h.news.includes("trum_mang_1"), 4000, "mở tr1");
    // Chờ dương: đợt ghi chân linh của trum_mang_1 hoàn tất hoàn toàn trước khi bắt đầu đếm writes
    await until(
      async () => ((await soulOf(h))?.social?.ach.trum_mang_1 ? true : undefined),
      3000,
      "chân linh đã ghi trum_mang_1",
    );
    const store = serverRoom(h.room).souls;
    const orig = store.update.bind(store);
    let writes = 0;
    store.update = (id, fn) => {
      writes++;
      return orig(id, fn);
    };
    try {
      const reply = async (send: () => void) => {
        const n = h.ach.length;
        send();
        await waitFor(() => h.ach.length > n, 3000, "trả lời titleSet");
      };
      await reply(() => h.room.send(SOCIAL_MSG.titleSet, { id: "tr1" })); // đổi thật: ghi
      expect(writes).toBe(1);
      await reply(() => h.room.send(SOCIAL_MSG.titleSet, { id: "tr1" })); // đã đeo đúng: không ghi
      await reply(() => h.room.send(SOCIAL_MSG.titleSet, { id: "lh2" })); // chưa mở: không ghi
      expect(writes).toBe(1);
      expect(h.ach.at(-1)!.title).toBe("tr1"); // vẫn trả sổ hiện tại
      await sleep(1100); // token hồi lại (giới hạn 1 tin / giây)
      await reply(() => h.room.send(SOCIAL_MSG.titleSet, { id: null })); // gỡ thật: ghi
      expect(writes).toBe(2);
      await sleep(1100);
      await reply(() => h.room.send(SOCIAL_MSG.titleSet, { id: null })); // gỡ khi chưa đeo: không ghi
      expect(writes).toBe(2);
      expect(me(h).title).toBe("");
    } finally {
      delete (store as { update?: unknown }).update; // trả về hàm gốc của lớp
    }
  });

  it("giới hạn tần suất: dồn 15 titleSet / achievementsGet trong một nhịp chỉ được trả lời chừng burst (3) + vài lượt hồi, không bị ngắt kết nối", async () => {
    WorldRoomCls.achievements = true;
    const h = await spawn();
    // Chờ dương: nhận tin achievements ban đầu lúc vào phòng trước khi lấy mốc n
    await waitFor(() => h.ach.length >= 1, 3000, "nhận tin achievements ban đầu");
    const n = h.ach.length;
    for (let i = 0; i < 15; i++) {
      h.room.send(SOCIAL_MSG.titleSet, { id: "tr1" });
      h.room.send(SOCIAL_MSG.achievementsGet, {});
    }
    // Chờ đồng hồ: đo số tin được xử lý trong cửa sổ 700 ms (burst 3 + hồi token), không vượt quá giới hạn
    await sleep(700);
    const got = h.ach.length - n;
    expect(got).toBeGreaterThanOrEqual(3);
    expect(got).toBeLessThanOrEqual(8); // mỗi loại tối đa burst 3 + ~1 hồi: dưới 8; không giới hạn riêng thì tới 30
    expect(h.room.connection.isOpen).toBe(true);
  });
});

// ---------------------------------------------------------------------------------------------------------------
// Ngoại trang có nguồn THÀNH TỰU (mục 81): cấp TRONG CÙNG lần ghi chân linh với thành tựu, kể cả cấp bù
// ---------------------------------------------------------------------------------------------------------------

const MU_KIEP_2: CosmeticDef = {
  id: "hat_kiep_2",
  slot: "hat",
  code: 1,
  name: "Mũ tái sinh",
  desc: "Mũ của thành tựu kiếp hai.",
  for: "chung",
  source: { kind: "achievement", id: "kiep_2" },
};
const AO_KIEP_3: CosmeticDef = {
  id: "cloak_kiep_3",
  slot: "cloak",
  code: 1,
  name: "Áo choàng ba kiếp",
  desc: "Áo choàng của thành tựu kiếp ba.",
  for: "chung",
  source: { kind: "achievement", id: "kiep_3" },
};

describe("ngoại trang nguồn thành tựu qua phòng thật", () => {
  it("đạt thành tựu -> mục tương ứng vào kho CÙNG lần ghi (đọc chân linh thấy cả hai), toast + wardrobe tới chủ, người khác không nhận, mục của thành tựu chưa đạt thì không, ghi lại không cấp hai lần", async () => {
    WorldRoomCls.achievements = true;
    const a = await spawn();
    const b = await spawn();
    const world = serverRoom(a.room).world;
    world.cosmetics = [MU_KIEP_2, AO_KIEP_3];
    const gotA: WardrobeMsg[] = [];
    const gotB: WardrobeMsg[] = [];
    a.room.onMessage(LOOK_MSG.wardrobe, (m: WardrobeMsg) => gotA.push(m));
    b.room.onMessage(LOOK_MSG.wardrobe, (m: WardrobeMsg) => gotB.push(m));
    trackSocial(world, a.room.sessionId, ["kiep", 2]);
    // NGUYÊN TỬ: ngay khi chân linh có thành tựu thì ĐÃ có ngoại trang (không có khoảnh khắc "có thành tựu mà chưa có mũ")
    const s = await until(
      async () => {
        const x = await soulOf(a);
        return x?.social?.ach.kiep_2 ? x : undefined;
      },
      4000,
      "thành tựu",
    );
    expect(s.wardrobe?.owned).toEqual(["hat_kiep_2"]);
    await waitFor(() => gotA.some((m) => m.owned.includes("hat_kiep_2")), 4000, "wardrobe tới chủ");
    expect(a.toasts.some((t) => t.includes("Nhận ngoại trang: Mũ tái sinh"))).toBe(true);
    expect(s.wardrobe?.owned).not.toContain("cloak_kiep_3"); // thành tựu kiep_3 chưa đạt
    // idempotent: ghi lại cùng mốc không cấp / toast lần nữa
    trackSocial(world, a.room.sessionId, ["kiep", 2], ["pk_lost", 1]);
    await until(
      async () => ((await soulOf(a))?.social?.counters.pk_lost === 1 ? true : undefined),
      4000,
      "ghi lần hai",
    );
    expect((await soulOf(a))!.wardrobe?.owned).toEqual(["hat_kiep_2"]);
    expect(a.toasts.filter((t) => t.includes("Nhận ngoại trang")).length).toBe(1);
    await sleep(150);
    expect(gotB.some((m) => m.owned.includes("hat_kiep_2"))).toBe(false); // người khác không nhận kho của A
    expect(gotB.every((m) => m.owned.length === 0)).toBe(true);
  });

  it("CẤP BÙ: thành tựu đã đạt TRƯỚC khi mục ngoại trang ra đời vẫn được cấp ở lần ghi kế tiếp, kể cả khi lần ghi đó không đổi gì khác", async () => {
    WorldRoomCls.achievements = true;
    const h = await spawn();
    const world = serverRoom(h.room).world;
    world.cosmetics = []; // phòng dùng chung giữa các ca: về bảng chưa có mục nguồn thành tựu (như bản chạy thật hôm nay)
    trackSocial(world, h.room.sessionId, ["kiep", 2]);
    await waitFor(() => h.news.includes("kiep_2"), 4000, "kiep_2");
    expect((await soulOf(h))!.wardrobe).toBeUndefined(); // chưa có mục nào nguồn thành tựu
    world.cosmetics = [MU_KIEP_2]; // "bản mới" có mục thưởng kiep_2
    // Bộ đếm `kiep` (max) KHÔNG tăng nên `social` không đổi: vẫn phải cấp bù (điều kiện bỏ qua ghi của `socialUpdate` phải tính cả ngoại trang đến hạn)
    trackSocial(world, h.room.sessionId, ["kiep", 2]);
    await until(
      async () => ((await soulOf(h))?.wardrobe?.owned.includes("hat_kiep_2") ? true : undefined),
      4000,
      "cấp bù",
    );
    expect(h.toasts.some((t) => t.includes("Nhận ngoại trang: Mũ tái sinh"))).toBe(true);
  });

  it("tắt tính năng thành tựu (mặc định) thì không cấp ngoại trang dù đã có thành tựu trong sổ", async () => {
    const h = await spawn();
    const world = serverRoom(h.room).world;
    world.cosmetics = [MU_KIEP_2];
    trackSocial(world, h.room.sessionId, ["kiep", 2]);
    await until(
      async () => ((await soulOf(h))?.social?.counters.kiep === 2 ? true : undefined),
      4000,
      "bộ đếm",
    );
    await sleep(150);
    expect((await soulOf(h))!.wardrobe).toBeUndefined();
  });
});
