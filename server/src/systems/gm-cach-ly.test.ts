// An toàn GM (QUYET_DINH_M3 mục 141 điểm 3, 145; issue #3708): đồ, Linh thạch, tu vi, trạng thái có lợi của GM không tới người khác.
// Bổ sung `gm-guard.test.ts` (vứt đồ, mời đội, một con quái): ở đây là các đường GIÁN TIẾP (đội lập từ trước, lời mời treo, chiêu đồng đội,
// sát thương đến muộn, nhặt đồ) và một lượt fuzz có hạt giống. Phần tông môn do Dev F viết riêng.
import {
  DEFAULT_MAP_ID,
  LEARNABLE_SKILLS,
  MONSTER_BY_ID,
  getMap,
  newSocial,
  newSoul,
  skillEffect,
  type Soul,
} from "@tien-gioi/shared";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LeaderboardService } from "../leaderboard";
import { profileRowOf } from "../store";
import { soulIdOf } from "../soul";
import { cast } from "./cast";
import { dealMonsterDamage } from "./combat";
import { duelAnswer, duelChallenge } from "./duel";
import { gmHandle } from "./gm";
import { dropItem, pickup, tickLoot } from "./loot";
import { placeMonster } from "./monster-place";
import { tickMonsters } from "./monsters";
import { partyAnswer, partyInvite } from "./party";
import { applyMonsterStatus, tickStatuses } from "./status";
import { addPlayer, makeWorld } from "./test-helpers";

/** Ngoài khu an toàn của bản đồ mặc định, chỗ thoáng. */
const FIELD = { x: 2100, y: 1300 };

/** GM (chưa dùng lệnh nào nên chưa có dấu) và hai người thường đứng cạnh nhau ngoài hoang. */
function setup() {
  const ev = makeWorld(getMap(DEFAULT_MAP_ID)!);
  const { w } = ev;
  w.now = 1_000_000;
  const join = (sid: string, realm: number, dx: number) => {
    const r = addPlayer(w, sid, realm, 0);
    r.p.x = FIELD.x + dx;
    r.p.y = FIELD.y;
    return r;
  };
  const gm = join("gm", 4, 0);
  const ng = join("ng", 1, 20);
  const ban = join("ban", 1, -20);
  expect(w.map.inSafe(FIELD.x, FIELD.y, 20)).toBe(false);
  gm.c.identity = { ...gm.c.identity, accountId: "id-gia" };
  w.gm = {
    accounts: new Set(["id-gia"]),
    send: () => {},
    snapshot: async () => {
      gm.c.save = { ...gm.c.save, gmSnapshot: {} as NonNullable<typeof gm.c.save.gmSnapshot> };
      return true;
    },
    restore: async () => true,
    grantCosmetic: async () => "added",
    travel: async () => true,
  };
  const team = (a: string, b: string) => {
    partyInvite(w, a, b);
    partyAnswer(w, b, a, true);
    expect(w.parties.sameParty(a, b), `đội ${a} + ${b}`).toBe(true);
    w.now += 10_000; // hết hồi chiêu mời
  };
  const monster = (id = "lang", dx = 40) => {
    const mid = placeMonster(w, MONSTER_BY_ID[id]!, FIELD.x + dx, FIELD.y);
    return { mid, mon: w.state.monsters.get(mid)!, mc: w.mctrl.get(mid)! };
  };
  const inParty = (sid: string) => w.parties.partyIdOf(sid) !== undefined;
  /** Của cải và tiến độ của một người: thứ GM không được làm tăng. */
  const wealth = (sid: string) => {
    const p = w.state.players.get(sid)!;
    const c = w.ctrl.get(sid)!;
    return structuredClone({
      realm: p.realm,
      tier: p.tier,
      exp: p.exp,
      coin: c.coin,
      inv: c.inv,
      quests: c.quests,
      learned: c.skills.learned,
      kills: c.life.kills,
      bossKills: c.life.bossKills,
    });
  };
  return { ...ev, gm, ng, ban, team, monster, inParty, wealth };
}

afterEach(() => void vi.restoreAllMocks());

describe("đội (mục 141 điểm 3)", () => {
  it("đang chung đội mà dùng lệnh GM đầu tiên: rời đội ngay, từ đó hạ quái không chia gì cho đội cũ", async () => {
    const { w, team, inParty, monster, wealth, gm } = setup();
    team("ng", "ban");
    team("ng", "gm");
    // Đối chứng: lúc còn chung đội thì CÓ chia (nếu không, phần dưới xanh rỗng)
    const first = monster();
    const start = wealth("ng");
    dealMonsterDamage(w, first.mid, first.mon, "gm", first.mon.hp, false);
    expect(wealth("ng").exp).toBeGreaterThan(start.exp);

    await gmHandle(w, "gm", { op: "heal" });
    expect(gm.c.save.gmUsed).toBe(true);
    expect([inParty("gm"), inParty("ng"), inParty("ban")]).toEqual([false, true, true]);
    const before = [wealth("ng"), wealth("ban")];
    for (let i = 0; i < 20; i++) {
      const { mid, mon } = monster();
      dealMonsterDamage(w, mid, mon, "gm", mon.hp, false);
    }
    expect([wealth("ng"), wealth("ban")]).toEqual(before);
  });

  it("lời mời còn treo từ trước khi có dấu GM: nhận ở chiều nào cũng không vào chung đội", async () => {
    for (const [from, to] of [
      ["gm", "ng"],
      ["ng", "gm"],
    ] as const) {
      const { w, inParty, invited } = setup();
      partyInvite(w, from, to);
      expect(invited).toHaveLength(1);
      await gmHandle(w, "gm", { op: "heal" });
      partyAnswer(w, to, from, true);
      expect([inParty("gm"), inParty("ng")], `${from} mời ${to}`).toEqual([false, false]);
    }
  });

  it("chiêu có lợi cho đồng đội: GM dùng thì chỉ GM được", async () => {
    const def = LEARNABLE_SKILLS.find((s) => s.ally && s.effects.length > 0)!;
    const { w, team, gm, statusMsgs } = setup();
    team("gm", "ng");
    const castIt = () => {
      [gm.p.realm, gm.p.tier] = [def.reqRealm, def.reqTier];
      gm.c.skills = { ...gm.c.skills, learned: { [def.id]: 1 }, slots: [def.id, "", "", ""] };
      gm.c.skillCd.fill(0);
      gm.p.mp = gm.p.maxMp = 100_000;
      statusMsgs.length = 0;
      cast(w, "gm", { slot: 2, angle: 0 });
      return new Set(statusMsgs.map((m) => m.sid));
    };
    expect([...castIt()].sort()).toEqual(["gm", "ng"]); // đối chứng: cùng đội thì chia
    await gmHandle(w, "gm", { op: "heal" });
    w.now += 600_000;
    expect([...castIt()]).toEqual(["gm"]);
  });
});

describe("đánh chung một con quái", () => {
  it("cả một đội thường cùng đánh với GM: không ai trong đội được tu vi, Linh thạch, đồ, tiến độ nhiệm vụ", async () => {
    const { w, team, monster, wealth } = setup();
    team("ng", "ban");
    await gmHandle(w, "gm", { op: "heal" });
    const before = [wealth("ng"), wealth("ban")];
    for (let i = 0; i < 30; i++) {
      const { mid, mon } = monster(i % 2 ? "lang" : "thanh_xa");
      dealMonsterDamage(w, mid, mon, "gm", 1, false);
      dealMonsterDamage(w, mid, mon, "ban", Math.floor(mon.hp / 2), false);
      dealMonsterDamage(w, mid, mon, "ng", mon.hp, false);
      expect(w.state.monsters.has(mid)).toBe(false);
    }
    expect(w.state.loot.size).toBeGreaterThan(0);
    for (const id of [...w.state.loot.keys()]) {
      const l = w.state.loot.get(id)!;
      w.state.players.get("ng")!.x = l.x;
      w.state.players.get("ng")!.y = l.y;
      pickup(w, "ng", id);
    }
    expect([wealth("ng"), wealth("ban")]).toEqual(before);
  });

  it("sát thương theo giây của GM đến sau khi GM rời phòng vẫn tính là GM đã đánh", async () => {
    const { w, monster, wealth } = setup();
    await gmHandle(w, "gm", { op: "heal" });
    const { mid, mon, mc } = monster();
    mon.hp = mon.maxHp = 1_000_000;
    dealMonsterDamage(w, mid, mon, "gm", 1, false);
    applyMonsterStatus(w, mid, skillEffect("poison", 8, 0.5, 1), 50, "gm");
    w.state.players.delete("gm");
    w.ctrl.delete("gm");
    mc.damageBy.clear(); // quái vừa hồi phục: chỉ còn sát thương theo giây tới sau
    for (let i = 0; i < 60; i++) {
      w.now += 50;
      tickStatuses(w, 0.05);
    }
    expect([...mc.damageBy.keys()]).toEqual(["gm"]); // đối chứng: độc có chạy
    const before = wealth("ng");
    dealMonsterDamage(w, mid, mon, "ng", mon.hp, false);
    expect(wealth("ng")).toEqual(before);
    expect(w.state.loot.size).toBe(0);
  });
});

describe("PK và bảng xếp hạng", () => {
  it("lời thách đấu còn treo từ trước khi có dấu GM: nhận ở chiều nào cũng không thành trận", async () => {
    for (const [from, to] of [
      ["gm", "ng"],
      ["ng", "gm"],
    ] as const) {
      const control = setup();
      duelChallenge(control.w, from, { name: to });
      duelAnswer(control.w, to, { from }, true);
      expect(control.w.duels.has("ng"), "đối chứng: chưa có dấu thì đấu được").toBe(true);

      const { w, duelInvites } = setup();
      duelChallenge(w, from, { name: to });
      expect(duelInvites).toHaveLength(1);
      await gmHandle(w, "gm", { op: "heal" });
      duelAnswer(w, to, { from }, true);
      expect([w.duels.has("gm"), w.duels.has("ng")], `${from} thách ${to}`).toEqual([false, false]);
    }
  });

  it("GM không có tên ở bảng tu vi, linh hồn, PK; không chiếm hạng của người khác", async () => {
    const rich = (name: string): Soul => ({
      ...newSoul(soulIdOf(name), "t"),
      kiep: 9,
      best: { step: 30, realm: 4, tier: 0 },
      social: { ...newSocial(), pk: { won: 99, lost: 1 } },
    });
    const view = async (mark: object) => {
      const profiles = [
        profileRowOf({ name: "Gm Gia", realm: 5, tier: 0, exp: 9, ...mark })!,
        profileRowOf({ name: "Thuong", realm: 1, tier: 0, exp: 1 })!,
      ];
      const svc = new LeaderboardService({
        souls: { all: async () => [rich("Gm Gia"), { ...rich("Thuong"), kiep: 1 }] } as never,
        players: { listProfiles: async () => profiles } as never,
        sects: { all: async () => [] } as never,
        accounts: null,
        testExp: () => new Map(),
        now: () => 1_000_000,
      });
      await svc.refresh();
      return (["tuvi", "linhhon", "pk"] as const).map((b) => ({
        names: svc.view(b, null).rows.map((r) => r.name),
        mine: svc.view(b, "Gm Gia").mine.rank,
        ordinary: svc.view(b, "Thuong").mine.rank,
      }));
    };
    for (const r of await view({})) expect(r.names).toContain("Gm Gia"); // đối chứng
    for (const mark of [{ gmUsed: true }, { gmListed: true }])
      for (const r of await view(mark))
        expect(r).toEqual({ names: ["Thuong"], mine: null, ordinary: 1 });
  });
});

/** Ngẫu nhiên có hạt giống (mulberry32): lượt đỏ chạy lại được. */
function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe("fuzz: GM làm đủ thứ cạnh người thường", () => {
  // Người thường chỉ đánh quái GM đã chạm / GM gọi, và nhặt mọi thứ trên đất: của cải phải Y NGUYÊN, không chỉ "không tăng nhiều"
  it.each([1, 2, 3, 4, 5, 6])("hạt giống %i", async (seed) => {
    const r = rng(seed);
    vi.spyOn(Math, "random").mockImplementation(r);
    const pick = <T>(xs: readonly T[]) => xs[Math.floor(r() * xs.length)]!;
    const { w, gm, ng, team, wealth, monster, inParty } = setup();
    team("ng", "ban");
    await gmHandle(w, "gm", { op: "snapshot" });
    await gmHandle(w, "gm", { op: "heal" });
    const before = [wealth("ng"), wealth("ban")];
    const kinds = ["lang", "thanh_xa", "thach_quy"];
    const used = new Map<string, number>();
    const acts: Record<string, () => unknown> = {
      coin: () => gmHandle(w, "gm", { op: "coin", amount: 1 + Math.floor(r() * 9999) }),
      give: () =>
        gmHandle(w, "gm", { op: "give", itemId: pick(["hoi_huyet_dan", "tu_khi_dan"]), qty: 5 }),
      realm: () => gmHandle(w, "gm", { op: "realm", realm: 1 + Math.floor(r() * 5), tier: 0 }),
      spawn: () => gmHandle(w, "gm", { op: "spawn", monsterId: pick(kinds), count: 2 }),
      god: () => gmHandle(w, "gm", { op: "god", on: r() < 0.5 }),
      drop: () => dropItem(w, "gm", Math.floor(r() * 5), 1),
      partyOut: () => partyInvite(w, "gm", pick(["ng", "ban"])),
      partyIn: () => partyInvite(w, pick(["ng", "ban"]), "gm"),
      answer: () => {
        partyAnswer(w, "gm", pick(["ng", "ban"]), true);
        partyAnswer(w, "ng", "gm", true);
      },
      duel: () => {
        duelChallenge(w, "gm", { name: "ng" });
        duelAnswer(w, "ng", { from: "gm" }, true);
      },
      shared: () => {
        const { mid, mon } = monster(pick(kinds));
        dealMonsterDamage(w, mid, mon, "gm", 1 + Math.floor(r() * mon.hp), false);
        if (w.state.monsters.has(mid)) dealMonsterDamage(w, mid, mon, "ng", mon.hp, false);
      },
      summoned: () => {
        const own = [...w.mctrl].find(([, m]) => m.gmUntil !== undefined);
        if (!own) return;
        const mon = w.state.monsters.get(own[0])!;
        dealMonsterDamage(w, own[0], mon, "ng", mon.hp, false);
        expect(w.state.monsters.has(own[0]), "người thường không đánh được quái GM gọi").toBe(true);
        dealMonsterDamage(w, own[0], mon, "gm", mon.hp, false);
      },
      loot: () => {
        for (const id of [...w.state.loot.keys()]) {
          const l = w.state.loot.get(id)!;
          [ng.p.x, ng.p.y] = [l.x, l.y];
          pickup(w, "ng", id);
        }
        [ng.p.x, ng.p.y] = [FIELD.x + 20, FIELD.y];
      },
      time: () => {
        w.now += Math.floor(r() * 90_000);
        tickLoot(w);
      },
    };
    for (let i = 0; i < 400; i++) {
      const name = pick(Object.keys(acts));
      used.set(name, (used.get(name) ?? 0) + 1);
      await acts[name]!();
      gm.p.hp = gm.p.maxHp;
      expect([wealth("ng"), wealth("ban")], `bước ${i}: ${name}`).toEqual(before);
      expect(inParty("gm"), `bước ${i}: ${name}`).toBe(false);
      expect(w.duels.has("ng"), `bước ${i}: ${name}`).toBe(false);
    }
    expect([...used.keys()].sort()).toEqual(Object.keys(acts).sort());
    expect(gm.c.coin).toBeGreaterThan(0); // đối chứng: lệnh GM có chạy thật
    tickMonsters(w, 0.05);
  });
});
