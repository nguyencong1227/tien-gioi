// Lệnh GM đổi nhân vật (mục 141): mỗi lệnh chỉ tác động lên chính GM, người thường bị bỏ im.
import {
  CLOSED_MAPS,
  DEFAULT_MAP_ID,
  DUNGEONS,
  TOWER_NPCS,
  GM_MSG,
  LEARNABLE_SKILLS,
  MAPS,
  MONSTERS,
  PLAYER_RADIUS,
  QUEST_BY_ID,
  KY_NGO_EVENTS,
  npcsOfMap,
  MONSTER_BY_ID,
  REALMS,
  bossDefOf,
  expToNext,
  getMap,
} from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";
import { bossCanTarget } from "./boss";
import { dealMonsterDamage, hurtPlayer, hurtPlayerDot } from "./combat";
import { GM_SPAWN_LIVE_MAX, GM_SPAWN_TTL_MS, gmHandle } from "./gm";
import { tickMonsters } from "./monsters";
import { supported } from "./ky-ngo";
import { placeMonster } from "./monster-place";
import { addPlayer, makeWorld } from "./test-helpers";

function setup() {
  const { w, flies } = makeWorld(getMap(DEFAULT_MAP_ID)!);
  const p = addPlayer(w, "gm", 1, 0).p;
  const c = w.ctrl.get("gm")!;
  c.identity = { ...c.identity, accountId: "id-gm" };
  const sent: Array<{ sid: string; type: string; msg: any }> = [];
  w.gm = {
    accounts: new Set(["id-gm"]),
    send: (sid, type, msg) => sent.push({ sid, type, msg }),
    snapshot: async () => {
      c.save = { ...c.save, gmSnapshot: {} as NonNullable<typeof c.save.gmSnapshot> };
      return true;
    },
    restore: async () => true,
    grantCosmetic: async () => "added",
    travel: async (_sid, to) => {
      travels.push(to);
      return true;
    },
  };
  const travels: Array<{ mapId: string; x: number; y: number }> = [];
  const last = () => sent.filter((m) => m.type === GM_MSG.result).at(-1)?.msg;
  const run = (cmd: object) => gmHandle(w, "gm", cmd);
  return { w, p, c, sent, last, run, travels, flies };
}

describe("lệnh GM đổi nhân vật", () => {
  it("realm: đặt cảnh giới, tầng, tu vi kẹp theo thanh, chỉ số tính lại và hồi đầy", async () => {
    const { p, c, run } = setup();
    const hp = p.maxHp;
    await run({ op: "realm", realm: 3, tier: 0, exp: 9_000_000_000 });
    expect([p.realm, p.tier]).toEqual([3, 0]);
    expect(p.exp).toBe(expToNext(3, 0));
    expect(p.maxHp).toBeGreaterThan(hp);
    expect(p.hp).toBe(p.maxHp);
    expect(c.save.gmUsed).toBe(true);
    const top = REALMS.length - 1;
    await run({ op: "realm", realm: top, tier: REALMS[top]!.tiers.length - 1, exp: 9_000_000_000 });
    expect(p.realm).toBe(top);
    expect(p.exp).toBeLessThanOrEqual(p.expMax);
  });

  it("coin, give: vào ví / túi của chính GM; mã lạ không đánh dấu nhân vật", async () => {
    const { c, last, run } = setup();
    await run({ op: "give", itemId: "khong_co_that", qty: 1 });
    expect(last().ok).toBe(false);
    expect(c.save.gmUsed).toBeUndefined();
    const coin = c.coin;
    await run({ op: "coin", amount: 500 });
    expect(c.coin).toBe(coin + 500);
    await run({ op: "give", itemId: "hoi_huyet_dan", qty: 3 });
    expect(c.inv.find((s) => s?.itemId === "hoi_huyet_dan")?.qty).toBe(3);
  });

  it("skills: học mọi chiêu, không hạ tầng chiêu đã có", async () => {
    const { c, run } = setup();
    const id = LEARNABLE_SKILLS[0]!.id;
    c.skills = { ...c.skills, learned: { [id]: 3 } };
    await run({ op: "skills" });
    expect(c.skills.learned[id]).toBe(3);
    expect(LEARNABLE_SKILLS.every((s) => (c.skills.learned[s.id] ?? 0) >= 1)).toBe(true);
  });

  it("god: mặc định tắt; bật thì không mất máu, tắt thì mất lại", async () => {
    const { w, p, sent, run } = setup();
    const from = { kind: MONSTER_BY_ID["lang"]!.id };
    await run({ op: "god", on: true });
    expect(sent.filter((m) => m.type === GM_MSG.state).at(-1)?.msg.god).toBe(true);
    expect(hurtPlayer(w, "gm", p, 10, from)).toBe(false);
    hurtPlayerDot(w, "gm", p, 10);
    expect(p.hp).toBe(p.maxHp);
    await run({ op: "god", on: false });
    hurtPlayerDot(w, "gm", p, 10);
    expect(p.hp).toBeLessThan(p.maxHp);
  });

  it("goto cùng bản đồ: tới chỗ đứng được, điểm ngoài bản đồ bị kẹp, NPC và cổng theo mã", async () => {
    const { w, p, last, run, travels } = setup();
    const map = w.map;
    await run({ op: "goto", mapId: map.def.id, at: { kind: "point", x: 999_999, y: 999_999 } });
    expect(last().ok).toBe(true);
    expect(p.x).toBeLessThanOrEqual(map.worldW);
    expect(p.y).toBeLessThanOrEqual(map.worldH);
    expect(map.circleBlocked(p.x, p.y, PLAYER_RADIUS)).toBe(false);
    const npc = npcsOfMap(map.def.id)[0]!;
    await run({ op: "goto", mapId: map.def.id, at: { kind: "npc", id: npc.id } });
    expect(Math.hypot(p.x - npc.x, p.y - npc.y)).toBeLessThan(96);
    const portal = map.def.portals![0]!;
    await run({ op: "goto", mapId: map.def.id, at: { kind: "portal", id: portal.id } });
    expect(Math.hypot(p.x - portal.spawn.x, p.y - portal.spawn.y)).toBeLessThan(96);
    expect(travels).toEqual([]);
  });

  it("goto khi đang ngự kiếm: tới nơi thì đứng đất (đích có thể là trấn, không đáp được)", async () => {
    const { w, p, c, run, flies } = setup();
    p.fly = true;
    c.flyAt = 1;
    const npc = npcsOfMap(w.map.def.id)[0]!;
    await run({ op: "goto", mapId: w.map.def.id, at: { kind: "npc", id: npc.id } });
    expect(p.fly).toBe(false);
    expect(c.flyAt).toBeUndefined();
    expect(flies.map((f) => f.msg)).toContainEqual({ kind: "cancel" });
  });

  it("goto bản đồ khác mà chuyển hỏng thì vẫn đang bay (không đứng bộ giữa nước)", async () => {
    const { w, p, run } = setup();
    p.fly = true;
    w.gm!.travel = async () => false;
    const other = MAPS.find((m) => m.id !== w.map.def.id)!;
    await run({ op: "goto", mapId: other.id });
    expect(p.fly).toBe(true);
  });

  it("goto bản đồ khác đi qua travel; bản đồ lạ, NPC bản đồ khác thì từ chối và không đánh dấu", async () => {
    const { w, c, last, run, travels } = setup();
    const other = MAPS.find((m) => m.id !== w.map.def.id)!;
    await run({ op: "goto", mapId: "khong_co" });
    await run({
      op: "goto",
      mapId: other.id,
      at: { kind: "npc", id: npcsOfMap(w.map.def.id)[0]!.id },
    });
    expect(last().ok).toBe(false);
    expect(c.save.gmUsed).toBeUndefined();
    await run({ op: "goto", mapId: other.id });
    expect(travels.map((t) => t.mapId)).toEqual([other.id]);
    expect(c.save.gmUsed).toBe(true);
  });

  // Mọi bản đồ đã mở cổng thì vòng lặp rỗng: lúc đó không còn gì để chặn
  it("goto bản đồ CHƯA mở cổng thì từ chối, không đi và không đánh dấu", async () => {
    const { c, last, run, travels } = setup();
    for (const map of CLOSED_MAPS) {
      await run({ op: "goto", mapId: map.id });
      expect(last().ok).toBe(false);
    }
    expect(travels).toEqual([]);
    expect(c.save.gmUsed).toBeUndefined();
  });

  it("goto trùm: đứng gần trùm đang sống, không đè lên nó", async () => {
    const { w, p, run, last } = setup();
    const boss = MONSTERS.find((d) => d.boss)!;
    placeMonster(w, boss, w.map.townPx.x, w.map.townPx.y);
    await run({ op: "goto", mapId: w.map.def.id, at: { kind: "boss", id: boss.id } });
    expect(last().ok).toBe(true);
    expect(Math.hypot(p.x - w.map.townPx.x, p.y - w.map.townPx.y)).toBeGreaterThan(64);
    expect(Math.hypot(p.x - w.map.townPx.x, p.y - w.map.townPx.y)).toBeLessThan(320);
  });

  it("quest: nhận từ đầu, xong từng bước, bước thu thập được cấp đồ", async () => {
    const { c, last, run } = setup();
    const def = Object.values(QUEST_BY_ID).find((q) => q.steps.some((s) => s.kind === "collect"))!;
    await run({ op: "questJump", questId: "khong_co" });
    expect(last().ok).toBe(false);
    c.quests.done = [def.id];
    await run({ op: "questJump", questId: def.id });
    expect(c.quests.active).toEqual([{ id: def.id, step: 0, count: 0 }]);
    expect(c.quests.done).not.toContain(def.id);
    for (let i = 0; i < def.steps.length; i++) await run({ op: "questStep" });
    expect(c.quests.active[0]!.step).toBe(def.steps.length);
    for (const s of def.steps)
      if (s.kind === "collect") {
        const have = c.inv.reduce((n, x) => n + (x?.itemId === s.itemId ? x.qty : 0), 0);
        expect(have).toBeGreaterThanOrEqual(s.count);
      }
  });

  it("kyngo, ambush: cờ tắt thì nói rõ; bật thì mở hộp cho chính GM", async () => {
    const { w, p, c, last, run } = setup();
    await run({ op: "kyngo" });
    expect(last()).toEqual({ ok: false, text: "Kỳ ngộ đang tắt." });
    await run({ op: "ambush" });
    expect(last()).toEqual({ ok: false, text: "Phục kích đang tắt." });
    const event = KY_NGO_EVENTS.find((e) => e.noi === "duong" && supported(e))!;
    w.kyNgo = { events: [event], random: () => 0 };
    p.x = w.map.townPx.x;
    p.y = w.map.townPx.y;
    await run({ op: "kyngo", eventId: event.id });
    expect(last()).toEqual({ ok: false, text: "Ra ngoài khu an toàn đã." });
    p.x = 64; // ngoài hoang, xa trấn và cổng
    p.y = 64;
    await run({ op: "kyngo", eventId: event.id });
    expect(last().ok).toBe(true);
    expect(c.kyNgo?.offer?.event.id).toBe(event.id);
    await run({ op: "kyngo" });
    expect(last().ok).toBe(false);
  });

  it("dungeon, tower: mở một mình từ bất cứ đâu, không mở chồng, mã lạ thì không", async () => {
    for (const cmd of [
      { op: "dungeon", id: DUNGEONS[0]!.id },
      { op: "tower", npcId: TOWER_NPCS[0]!, floor: 5 },
    ]) {
      const { w, p, last, run } = setup();
      p.x = 64;
      p.y = 64;
      await run({ op: "dungeon", id: "khong_co" });
      expect(last().ok).toBe(false);
      expect(w.hub.runs.size).toBe(0);
      await run(cmd);
      expect(last().ok).toBe(true);
      expect(w.hub.runs.size).toBe(1);
      await run(cmd);
      expect(last().ok).toBe(false);
      expect(w.hub.runs.size).toBe(1);
    }
  });

  it("trong bí cảnh: chỉ god và heal, và chỉ khi đã có bản chụp", async () => {
    const { w, c, last, run } = setup();
    w.runId = "run-thu";
    await run({ op: "god", on: true });
    expect([last().ok, c.gmGod]).toEqual([false, undefined]);
    w.runId = null;
    await run({ op: "heal" });
    w.runId = "run-thu";
    await run({ op: "god", on: true });
    expect([last().ok, c.gmGod]).toEqual([true, true]);
    await run({ op: "coin", amount: 5 });
    expect(last().ok).toBe(false);
  });

  it("người không phải GM: không đổi gì, không trả lời", async () => {
    const { w, p, c, sent, run } = setup();
    w.gm!.accounts = new Set();
    const coin = c.coin;
    for (const cmd of [
      { op: "coin", amount: 5 },
      { op: "realm", realm: 3, tier: 0 },
      { op: "god", on: true },
      { op: "skills" },
    ])
      await run(cmd);
    expect([c.coin, p.realm, c.gmGod]).toEqual([coin, 1, undefined]);
    expect(sent).toEqual([]);
  });
});

describe("/gm spawn", () => {
  function field() {
    const s = setup();
    const map = s.w.map;
    // chỗ thoáng ngoài khu an toàn
    s.p.x = 2100;
    s.p.y = 1300;
    expect(map.inSafe(s.p.x, s.p.y, 20)).toBe(false);
    const other = addPlayer(s.w, "ng", 1, 0).p;
    other.x = s.p.x + 20;
    other.y = s.p.y;
    const mine = () => [...s.w.mctrl.entries()].filter(([, m]) => m.gmUntil !== undefined);
    return { ...s, other, mine };
  }

  it("gọi quái cạnh GM: chỉ nhắm GM, người khác đánh không được, không chiếm chỗ quái thường", async () => {
    const { w, p, other, run, mine } = field();
    await run({ op: "spawn", monsterId: "lang", count: 3 });
    expect(mine()).toHaveLength(3);
    const [id, mc] = mine()[0]!;
    const m = w.state.monsters.get(id)!;
    expect(mc.only).toBe("gm");
    // người thường đứng sát hơn GM vẫn không bị nhắm
    other.x = m.x;
    other.y = m.y;
    tickMonsters(w, 0.05);
    expect(mc.target).toBe("gm");
    const hp = m.hp;
    dealMonsterDamage(w, id, m, "ng", 10, false);
    expect(m.hp).toBe(hp);
    dealMonsterDamage(w, id, m, "gm", 10, false);
    expect(m.hp).toBeLessThan(hp);
    expect(p.hp).toBeGreaterThan(0);
  });

  it("tự tan khi hết hạn và khi GM rời phòng", async () => {
    const { w, run, mine } = field();
    await run({ op: "spawn", monsterId: "lang", count: 2 });
    w.now += GM_SPAWN_TTL_MS;
    tickMonsters(w, 0.05);
    expect(mine()).toHaveLength(0);
    await run({ op: "spawn", monsterId: "lang", count: 2 });
    w.state.players.delete("gm");
    tickMonsters(w, 0.05);
    expect(mine()).toHaveLength(0);
    expect(w.state.monsters.size).toBe(0);
  });

  it("trần số con còn sống; mã lạ và khu an toàn bị từ chối, không đánh dấu nhân vật", async () => {
    const { w, p, c, run, last, mine } = field();
    await run({ op: "spawn", monsterId: "khong_co", count: 1 });
    expect(last().ok).toBe(false);
    p.x = w.map.townPx.x;
    p.y = w.map.townPx.y;
    await run({ op: "spawn", monsterId: "lang", count: 1 });
    expect(last().ok).toBe(false);
    expect(mine()).toHaveLength(0);
    expect(c.save.gmUsed).toBeUndefined();
    p.x = 2100;
    p.y = 1300;
    for (let i = 0; i < 5; i++) await run({ op: "spawn", monsterId: "lang", count: 5 });
    expect(mine()).toHaveLength(GM_SPAWN_LIVE_MAX);
    expect(last().ok).toBe(false);
  });

  it("trùm GM gọi: đòn vùng không trúng người khác", async () => {
    const { w, p, other, run, mine } = field();
    const boss = MONSTERS.find((d) => d.boss && bossDefOf(d.id))!;
    w.bossMoves = true;
    await run({ op: "spawn", monsterId: boss.id, count: 1 });
    const [id, mc] = mine()[0]!;
    const m = w.state.monsters.get(id)!;
    expect(mc.boss).toBeDefined();
    p.x = other.x = m.x + 60;
    p.y = other.y = m.y;
    expect(bossCanTarget(w, "ng", other, mc.only)).toBe(false);
    p.maxHp = p.hp = other.maxHp = other.hp = 1_000_000;
    for (let i = 0; i < 600; i++) {
      w.now += 50;
      p.x = other.x = m.x + 60;
      p.y = other.y = m.y;
      tickMonsters(w, 0.05);
    }
    expect(p.hp).toBeLessThan(1_000_000);
    expect(other.hp).toBe(1_000_000);
  });

  it("quái con do trùm GM gọi cũng chỉ thuộc GM đó và tự tan", async () => {
    const { w, p, run, mine } = field();
    w.bossMoves = true;
    const caller = MONSTERS.find((d) =>
      bossDefOf(d.id)?.phases.some((f) => f.onEnter?.some((a) => a.t === "summon")),
    )!;
    await run({ op: "spawn", monsterId: caller.id, count: 1 });
    const [id, mc] = mine()[0]!;
    const m = w.state.monsters.get(id)!;
    p.maxHp = p.hp = 1_000_000;
    m.hp = Math.ceil(m.maxHp * 0.3); // qua mốc máu có gọi con
    for (let i = 0; i < 600 && mc.boss!.adds.size === 0; i++) {
      w.now += 50;
      p.x = m.x + 60;
      p.y = m.y;
      tickMonsters(w, 0.05);
    }
    expect(mc.boss!.adds.size).toBeGreaterThan(0);
    for (const add of mc.boss!.adds) {
      expect(w.mctrl.get(add)!.only).toBe("gm");
      expect(w.mctrl.get(add)!.gmUntil).toBe(mc.gmUntil);
    }
    w.state.players.delete("gm");
    tickMonsters(w, 0.05);
    expect(w.state.monsters.size).toBe(0);
  });
});
