// Lệnh GM đổi nhân vật (mục 141): mỗi lệnh chỉ tác động lên chính GM, người thường bị bỏ im.
import {
  DEFAULT_MAP_ID,
  GM_MSG,
  LEARNABLE_SKILLS,
  MONSTER_BY_ID,
  REALMS,
  expToNext,
  getMap,
} from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";
import { hurtPlayer, hurtPlayerDot } from "./combat";
import { gmHandle } from "./gm";
import { addPlayer, makeWorld } from "./test-helpers";

function setup() {
  const { w } = makeWorld(getMap(DEFAULT_MAP_ID)!);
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
  };
  const last = () => sent.filter((m) => m.type === GM_MSG.result).at(-1)?.msg;
  const run = (cmd: object) => gmHandle(w, "gm", cmd);
  return { w, p, c, sent, last, run };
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
