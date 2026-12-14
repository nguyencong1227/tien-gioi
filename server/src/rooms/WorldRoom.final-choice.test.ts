// Ba lựa chọn cuối của truyện qua phòng thật (#1703 lát 10-E bước 2): tin `finalChoice` -> kiểm luật phía máy chủ -> MỘT lần ghi chân linh nguyên tử (lựa chọn + bộ đếm + thành tựu / danh hiệu) -> báo chủ + nhật ký kiểm toán.
// Luật thuần và dòng NPC ở `systems/final-choice.test.ts`; ở đây kiểm cả dây: từ chối khi chưa được chọn / đã chọn / ở Hoàng Tuyền, tin rác bị bỏ im lặng, hai tin cùng lúc chỉ một tin thắng, đổi ý ở kiếp sau, trạng thái lúc vào phòng.
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { Server, matchMaker } from "colyseus";
import { WebSocketTransport } from "@colyseus/ws-transport";
import { Client, type Room } from "colyseus.js";
import {
  DEFAULT_MAP_ID,
  FINAL_CHOICE_DEFS,
  FINAL_CHOICE_MSG,
  FINAL_CHOICE_QUEST_ID,
  PROTOCOL_VERSION,
  SOCIAL_MSG,
  roomNameOf,
  socialCounterOf,
  type FinalChoiceStateMsg,
} from "@tien-gioi/shared";
import { setAuditSink } from "../audit";
import { listenWithRetry } from "../test-port";
import { soulIdOf } from "../soul";
import { unlockedTitles } from "../systems/achievements";

const dataDir = mkdtempSync(path.join(tmpdir(), "tien-gioi-fc-"));
let PORT = 0;
let server: Server;
let WorldRoomCls: typeof import("./WorldRoom").WorldRoom;
const rooms: Room[] = [];
const audits: string[] = [];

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
  setAuditSink(null);
  audits.length = 0;
  await Promise.all(rooms.splice(0).map((r) => r.connection.isOpen && r.leave(true)));
  await sleep(100);
});
afterAll(async () => {
  await server.gracefullyShutdown(false);
  rmSync(dataDir, { recursive: true, force: true });
});

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function until<T>(
  fn: () => T | undefined | false | Promise<T | undefined | false>,
  ms = 4000,
  what = "điều kiện",
): Promise<T> {
  const end = Date.now() + ms;
  for (;;) {
    const v = await fn();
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
  secret: string;
  room: Room;
  states: FinalChoiceStateMsg[];
  toasts: { text: string; tone: string }[];
  news: string[];
}
let seq = 0;
async function spawn(name = `Chon Cuoi ${++seq}`): Promise<Hero> {
  const secret = `secret-${name.replace(/\s/g, "")}-0123456789abcdef`;
  const room = await new Client(`ws://localhost:${PORT}`).joinOrCreate(roomNameOf(DEFAULT_MAP_ID), {
    v: PROTOCOL_VERSION,
    name,
    secret,
  });
  rooms.push(room);
  const h: Hero = { name, secret, room, states: [], toasts: [], news: [] };
  room.onMessage(FINAL_CHOICE_MSG.state, (m: FinalChoiceStateMsg) => h.states.push(m));
  room.onMessage("toast", (m: { text: string; tone: string }) => h.toasts.push(m));
  room.onMessage(SOCIAL_MSG.achievementNew, (m: { id: string }) => h.news.push(m.id));
  for (const t of [
    "inv",
    "wallet",
    "quests",
    "dialog",
    "chat",
    "fx",
    "dmg",
    "soul",
    "party",
    SOCIAL_MSG.achievements,
  ])
    room.onMessage(t, () => {});
  await until(() => (room.state as any)?.players?.get(room.sessionId), 4000, "vào phòng");
  return h;
}
const key = (h: Hero) => soulIdOf(h.name);
const ctrlOf = (h: Hero) => serverRoom(h.room).world.ctrl.get(h.room.sessionId)!;
const soulOf = async (h: Hero) => (await serverRoom(h.room).souls.get(key(h))) ?? undefined;
/** Cho nhân vật ở kiếp `kiep` và đã trả nhiệm vụ cuối ở kiếp này (ghi cả vào kho lẫn bản đang giữ). */
async function ready(h: Hero, kiep = 3) {
  const s = await serverRoom(h.room).souls.update(key(h), (x) => ({ ...x, kiep }));
  ctrlOf(h).soul = s;
  const done = ctrlOf(h).quests.done;
  if (!done.includes(FINAL_CHOICE_QUEST_ID)) done.push(FINAL_CHOICE_QUEST_ID);
}
const choose = (h: Hero, choice: unknown) => h.room.send(FINAL_CHOICE_MSG.choose, { choice });
const bad = (h: Hero) => h.toasts.filter((t) => t.tone === "bad").map((t) => t.text);

describe("lựa chọn cuối qua phòng thật", () => {
  it("chưa trả nhiệm vụ cuối: bị từ chối (toast + trạng thái canChoose false), chân linh KHÔNG đổi, không bộ đếm", async () => {
    const h = await spawn();
    choose(h, "mo_ra");
    await until(() => h.states.length > 0, 4000, "trạng thái sau khi bị từ chối");
    expect(h.states.at(-1)).toEqual({ choice: null, canChoose: false });
    expect(bad(h).some((t) => t.includes("chưa đi hết"))).toBe(true);
    await sleep(150);
    expect((await soulOf(h))?.finalChoice).toBeUndefined();
    expect(socialCounterOf((await soulOf(h))?.social, "choice:mo_ra")).toBe(0);
  });

  it("đã trả nhiệm vụ: chọn được; MỘT lần ghi lưu lựa chọn + kiếp + bộ đếm, báo chủ (toast + trạng thái), nhật ký kiểm toán", async () => {
    setAuditSink((l) => audits.push(l));
    const h = await spawn();
    await ready(h, 3);
    choose(h, "mo_ra");
    await until(() => h.states.some((s) => s.choice === "mo_ra"), 4000, "trạng thái sau khi chọn");
    expect(h.states.at(-1)).toEqual({ choice: "mo_ra", canChoose: false });
    const s = (await soulOf(h))!;
    expect(s.finalChoice?.choice).toBe("mo_ra");
    expect(s.finalChoice?.kiep).toBe(3);
    expect(typeof s.finalChoice?.at).toBe("string");
    expect(socialCounterOf(s.social, FINAL_CHOICE_DEFS.mo_ra.counter)).toBe(1);
    expect(ctrlOf(h).soul.finalChoice?.choice).toBe("mo_ra"); // bản đang giữ cũng mới
    expect(h.toasts.some((t) => t.tone === "info" && t.text.includes("ghi lại"))).toBe(true);
    const ev = audits
      .map((l) => JSON.parse(l) as Record<string, unknown>)
      .find((e) => e.ev === "story.final_choice");
    expect(ev).toMatchObject({ soul: key(h), choice: "mo_ra", kiep: 3 });
    expect(JSON.stringify(ev)).not.toContain(h.secret); // không lộ mã bí mật
  });

  it("thành tựu BẬT: cùng lần ghi cấp thành tựu + mở danh hiệu của lựa chọn (không mở của lựa chọn khác), báo `achievementNew`", async () => {
    WorldRoomCls.achievements = true;
    const h = await spawn();
    await ready(h, 2);
    choose(h, "phong_tiep");
    await until(
      () => h.news.includes(FINAL_CHOICE_DEFS.phong_tiep.achievementId),
      4000,
      "thành tựu của lựa chọn",
    );
    const ach = (await soulOf(h))!.social!.ach;
    expect(Object.keys(ach)).toContain(FINAL_CHOICE_DEFS.phong_tiep.achievementId);
    expect(Object.keys(ach)).not.toContain(FINAL_CHOICE_DEFS.mo_ra.achievementId);
    expect(Object.keys(ach)).not.toContain(FINAL_CHOICE_DEFS.dung_nhin.achievementId);
    // danh hiệu mở theo thành tựu (`unlockedTitles`): chỉ danh hiệu của lựa chọn đã chọn
    const titles = unlockedTitles((await soulOf(h))!.social);
    expect(titles.has(FINAL_CHOICE_DEFS.phong_tiep.titleId)).toBe(true);
    expect(titles.has(FINAL_CHOICE_DEFS.mo_ra.titleId)).toBe(false);
  });

  it("kiếp này đã chọn rồi: lần hai bị từ chối ('hẹn kiếp sau'), lựa chọn cũ GIỮ NGUYÊN, bộ đếm của lựa chọn kia không lên", async () => {
    const h = await spawn();
    await ready(h, 3);
    choose(h, "dung_nhin");
    await until(() => h.states.some((s) => s.choice === "dung_nhin"), 4000, "lần chọn đầu");
    choose(h, "mo_ra");
    await until(() => bad(h).some((t) => t.includes("kiếp sau")), 4000, "lời từ chối lần hai");
    expect((await soulOf(h))!.finalChoice?.choice).toBe("dung_nhin");
    expect(socialCounterOf((await soulOf(h))!.social, "choice:mo_ra")).toBe(0);
    expect(h.states.at(-1)).toEqual({ choice: "dung_nhin", canChoose: false });
  });

  it("kho chân linh quyết định: bản đang giữ CŨ hơn kho (kho đã ghi lựa chọn kiếp này) thì lần ghi kiểm lại trên bản mới nhất và từ chối, kho giữ nguyên", async () => {
    const h = await spawn();
    await ready(h, 3);
    // kho đã có lựa chọn của kiếp 3 (vd. ghi từ phòng khác / lần trước), nhưng bản `PlayerCtrl.soul` chưa biết
    const stale = ctrlOf(h).soul;
    await serverRoom(h.room).souls.update(key(h), (x) => ({
      ...x,
      finalChoice: { choice: "dung_nhin", kiep: 3, at: "t" },
    }));
    ctrlOf(h).soul = stale;
    expect(ctrlOf(h).soul.finalChoice).toBeUndefined();
    choose(h, "mo_ra");
    await until(() => bad(h).some((t) => t.includes("kiếp sau")), 4000, "lời từ chối từ kho");
    const s = (await soulOf(h))!;
    expect(s.finalChoice?.choice).toBe("dung_nhin");
    expect(socialCounterOf(s.social, "choice:mo_ra")).toBe(0);
  });

  it("hai tin cùng lúc (hai lựa chọn khác nhau): đúng MỘT lựa chọn được ghi, kho chân linh nhất quán", async () => {
    const h = await spawn();
    await ready(h, 3);
    choose(h, "phong_tiep");
    choose(h, "mo_ra");
    choose(h, "dung_nhin");
    await until(async () => (await soulOf(h))?.finalChoice, 4000, "một lựa chọn được ghi");
    await sleep(300); // chờ mọi tin còn lại xử lý xong
    const s = (await soulOf(h))!;
    const dem = (["phong_tiep", "mo_ra", "dung_nhin"] as const).filter(
      (id) => socialCounterOf(s.social, FINAL_CHOICE_DEFS[id].counter) > 0,
    );
    expect(dem).toEqual([s.finalChoice!.choice]); // đúng một bộ đếm, khớp lựa chọn đã lưu
  });

  it("tin rác (không phải object, choice lạ / sai kiểu / ăn nhầm thuộc tính Object) bị BỎ im lặng: không toast, không trạng thái, không ghi", async () => {
    const h = await spawn();
    await ready(h, 3);
    const before = JSON.stringify(await soulOf(h));
    const toasts = h.toasts.length;
    const states = h.states.length;
    for (const m of [
      null,
      "mo_ra",
      42,
      {},
      { choice: "" },
      { choice: 7 },
      { choice: "constructor" },
      { choice: "__proto__" },
      { choice: ["mo_ra"] },
    ])
      h.room.send(FINAL_CHOICE_MSG.choose, m);
    await sleep(400);
    expect(h.toasts.length).toBe(toasts);
    expect(h.states.length).toBe(states);
    expect(JSON.stringify(await soulOf(h))).toBe(before);
    expect(h.room.connection.isOpen).toBe(true); // tin sai kiểu là lỗi hợp lệ trong giới hạn, không bị ngắt
  });

  it("ở Hoàng Tuyền: bị từ chối dù đã trả nhiệm vụ, không ghi gì", async () => {
    const h = await spawn();
    await ready(h, 3);
    ctrlOf(h).limbo = { credited: true } as unknown as ReturnType<typeof ctrlOf>["limbo"];
    choose(h, "mo_ra");
    await until(() => bad(h).some((t) => t.includes("Hoàng Tuyền")), 4000, "lời từ chối");
    expect((await soulOf(h))?.finalChoice).toBeUndefined();
    ctrlOf(h).limbo = undefined; // trả lại để dọn phòng bình thường
  });

  it("đổi ý ở kiếp sau: chọn lại được sau khi sang kiếp mới và trả lại nhiệm vụ; ghi đè lựa chọn hiện tại, giữ bộ đếm cũ", async () => {
    const h = await spawn();
    await ready(h, 3);
    choose(h, "phong_tiep");
    await until(() => h.states.some((s) => s.choice === "phong_tiep"), 4000, "kiếp 3");
    // sang kiếp 4: chân linh kiep 4, sổ nhiệm vụ dựng lại rỗng, rồi trả lại nhiệm vụ cuối
    ctrlOf(h).quests.done = [];
    await ready(h, 4);
    choose(h, "mo_ra");
    await until(async () => (await soulOf(h))?.finalChoice?.choice === "mo_ra", 4000, "kiếp 4");
    const s = (await soulOf(h))!;
    expect(s.finalChoice?.kiep).toBe(4);
    expect(socialCounterOf(s.social, "choice:phong_tiep")).toBe(1); // dấu vết kiếp trước giữ mãi
    expect(socialCounterOf(s.social, "choice:mo_ra")).toBe(1);
  });

  const countOf = (h: Hero, id: string) =>
    ctrlOf(h).inv.reduce((n, sl) => n + (sl?.itemId === id ? sl.qty : 0), 0);

  it("lần đầu chọn: trao ĐÚNG món kỷ niệm của lựa chọn đó (một cái), báo toast, lưu ngay, nhật ký kiểm toán có `keepsake`", async () => {
    setAuditSink((l) => audits.push(l));
    const h = await spawn();
    await ready(h, 3);
    choose(h, "mo_ra");
    await until(() => countOf(h, "an_mo_ra") === 1, 4000, "món kỷ niệm vào túi");
    expect(countOf(h, "an_phong_tiep") + countOf(h, "an_dung_nhin")).toBe(0);
    // món vào túi (đọc bên máy chủ) xảy ra TRƯỚC khi toast tới client qua mạng: chờ toast theo điều kiện, không khẳng định ngay (chập chờn ở CI chậm, 06/12)
    await until(
      () => h.toasts.some((t) => t.tone === "good" && t.text.includes("Ấn Mở Ra")),
      4000,
      "toast nhận món kỷ niệm",
    );
    const ev = audits
      .map((l) => JSON.parse(l) as Record<string, unknown>)
      .find((e) => e.ev === "story.final_choice");
    expect(ev).toMatchObject({ choice: "mo_ra", keepsake: "an_mo_ra" });
  });

  it("kiếp sau chọn LẠI đúng lựa chọn cũ: KHÔNG trao lần hai (sổ là bộ đếm choice:<id>), dù túi đã trống; đổi sang lựa chọn khác thì trao món MỚI", async () => {
    const h = await spawn();
    await ready(h, 3);
    choose(h, "mo_ra");
    await until(() => countOf(h, "an_mo_ra") === 1, 4000, "món kiếp 3");
    // kiếp 4: túi trống (mất theo kiếp), sổ nhiệm vụ dựng lại rồi trả lại nhiệm vụ cuối
    ctrlOf(h).inv = ctrlOf(h).inv.map(() => null);
    ctrlOf(h).quests.done = [];
    await ready(h, 4);
    choose(h, "mo_ra");
    await until(async () => (await soulOf(h))?.finalChoice?.kiep === 4, 4000, "chọn lại kiếp 4");
    await sleep(300);
    expect(countOf(h, "an_mo_ra")).toBe(0); // không trao lại
    // kiếp 5: đổi ý sang lựa chọn khác
    ctrlOf(h).quests.done = [];
    await ready(h, 5);
    choose(h, "phong_tiep");
    await until(() => countOf(h, "an_phong_tiep") === 1, 4000, "món của lựa chọn mới");
    expect(countOf(h, "an_mo_ra")).toBe(0);
  });

  it("túi đầy: món kỷ niệm RƠI dưới chân (chủ là người chọn), sổ vẫn ghi; không mất, không nhân đôi", async () => {
    const h = await spawn();
    await ready(h, 3);
    const full = { itemId: "hoi_huyet_dan", qty: 99 };
    ctrlOf(h).inv = ctrlOf(h).inv.map(() => ({ ...full }));
    choose(h, "dung_nhin");
    const state = serverRoom(h.room).state;
    const loot = await until(
      () => [...state.loot.values()].find((l) => l.itemId === "an_dung_nhin"),
      4000,
      "món rơi dưới chân",
    );
    expect(loot.owner).toBe(h.room.sessionId);
    expect(loot.qty).toBe(1);
    expect(countOf(h, "an_dung_nhin")).toBe(0);
    expect(socialCounterOf((await soulOf(h))!.social, "choice:dung_nhin")).toBe(1);
  });

  it("sổ KHÔNG ghi được (đầy 256 khoá bộ đếm): lựa chọn vẫn lưu nhưng KHÔNG trao món (ưu tiên mất hơn nhân đôi)", async () => {
    const h = await spawn();
    await ready(h, 3);
    const counters: Record<string, number> = {};
    for (let i = 0; i < 256; i++) counters[`boss:b${i}`] = 1; // khoá HỢP LỆ (họ `boss`), kho làm sạch (`sanitizeSocial`) không lọc mất
    const s = await serverRoom(h.room).souls.update(key(h), (x) => ({
      ...x,
      social: { v: 1, pk: { won: 0, lost: 0 }, counters, ach: {}, title: null },
    }));
    expect(Object.keys(s.social!.counters)).toHaveLength(256); // kho giữ đủ 256 khoá
    ctrlOf(h).soul = s;
    choose(h, "mo_ra");
    await until(async () => (await soulOf(h))?.finalChoice?.choice === "mo_ra", 4000, "đã lưu");
    await sleep(300);
    expect(socialCounterOf((await soulOf(h))!.social, "choice:mo_ra")).toBe(0); // sổ không ghi được
    expect(countOf(h, "an_mo_ra")).toBe(0);
    const state = serverRoom(h.room).state;
    expect([...state.loot.values()].some((l) => l.itemId === "an_mo_ra")).toBe(false);
  });

  it("vào phòng: người chơi chưa tới chương 10 KHÔNG nhận `finalChoiceState`; người đã chọn thì nhận đúng lựa chọn của mình (canChoose false). Tin lúc vào phòng tới client trước khi test kịp `onMessage`, nên bắt ở phía máy chủ (`sendTo`)", async () => {
    const sent: { type: string; msg: unknown }[] = [];
    const proto = WorldRoomCls.prototype as unknown as { sendTo: (...a: unknown[]) => void };
    const orig = proto.sendTo;
    const wrap = vi.spyOn(proto, "sendTo").mockImplementation(function (this: unknown, ...a) {
      if (a[1] === FINAL_CHOICE_MSG.state) sent.push({ type: a[1], msg: a[2] });
      return orig.apply(this, a);
    });
    try {
      const a = await spawn("Chon Cuoi Moi");
      await sleep(300);
      expect(sent).toHaveLength(0); // chưa chọn, chưa được chọn: không tốn tin
      expect(a.states).toHaveLength(0);
      const b = await spawn();
      await ready(b, 3);
      choose(b, "dung_nhin");
      await until(async () => (await soulOf(b))?.finalChoice, 4000, "đã chọn");
      await until(() => b.states.length > 0, 4000, "tin sau khi chọn");
      sent.length = 0;
      await b.room.leave(true);
      await sleep(200);
      // vào lại cùng đạo hiệu + mã: chân linh còn lựa chọn
      const room = await new Client(`ws://localhost:${PORT}`).joinOrCreate(
        roomNameOf(DEFAULT_MAP_ID),
        { v: PROTOCOL_VERSION, name: b.name, secret: b.secret },
      );
      rooms.push(room);
      await until(() => sent.length > 0, 4000, "trạng thái lúc vào lại");
      expect(sent[0].msg).toEqual({ choice: "dung_nhin", canChoose: false });
    } finally {
      wrap.mockRestore();
    }
  });
});
