import {
  KY_NGO_COIN_DAY_CAP,
  KY_NGO_EVENTS,
  KY_NGO_WEAKEN_MS_MAX,
  MONSTER_BY_ID,
  DOAT_XA_EVENTS,
  MONSTER_REALM,
  SKILL_BY_ID,
  type SkillDef,
  type SuKienKyNgo,
} from "@tien-gioi/shared";
import { afterEach, describe, expect, it } from "vitest";
import { fireBolt, tickBolts } from "./bolt";
import { cast, chainTargets } from "./cast";
import { chargerStep } from "./charge";
import { dealMonsterDamage, hurtPlayer } from "./combat";
import { tickMonsters } from "./monsters";
import { placeMonster } from "./monster-place";
import { fireBolts, tickPBolts } from "./pbolt";
import { applyRebirth, beginLimbo } from "./reincarnation";
import { slamStep } from "./slam";
import {
  KY_NGO_FIGHT_LEASH,
  KY_NGO_FIGHT_MS,
  KY_NGO_GAP_MS,
  KY_NGO_OFFER_MS,
  KY_NGO_RETRY_MS,
  KY_NGO_WEAKEN_DMG_PCT,
  kyNgoLeave,
  onKyNgoChoose,
  sanitizeKyNgo,
  supported,
  tickKyNgo,
} from "./ky-ngo";
import { kyNgoOn } from "./ky-ngo-config";
import { doatXaOn } from "./doat-xa-config";
import { gainThucHai, sanitizeThanThuc, sendThanThuc, thanThucOf } from "./than-thuc";
import { tickWorld } from "./tick";
import { addMonster, addPlayer, makeWorld } from "./test-helpers";

const event = (over: Partial<SuKienKyNgo> = {}): SuKienKyNgo => ({
  id: "thu",
  title: "Thử",
  noi: "duong",
  minRealm: 0,
  maxRealm: 9,
  weight: 1,
  cooldownPlayMs: 3 * KY_NGO_GAP_MS,
  text: "Có người gọi.",
  choices: [
    { id: "nhan", label: "Nhận", ok: { log: "Nhận.", coin: 20, tuViPct: 2, setFlag: "a" } },
    { id: "can", label: "Cần thức hải", requires: { stat: "thanThuc", min: 1 }, ok: { log: "x" } },
  ],
  ...over,
});

const DUP = { log: "Thắng.", coin: 5 };
const DDOWN = { log: "Thua." };
const fightEvent = (monsterId = "lang", over: Partial<SuKienKyNgo> = {}) =>
  event({
    choices: [{ id: "d", label: "Đánh", fight: { monsterId }, ok: DUP, fail: DDOWN }],
    ...over,
  });

function setup(events: SuKienKyNgo[] = [event()]) {
  const t = makeWorld();
  const w = t.w;
  w.kyNgo = { events, random: () => 0 };
  const { p, c } = addPlayer(w, "s");
  // ra ngoài hoang: xa trấn
  // ra ngoài hoang: góc bản đồ, xa trấn và cổng
  p.x = 64;
  p.y = 64;
  expect(w.map.inSafe(p.x, p.y)).toBe(false);
  c.lastHitAt = -1e9;
  const tick = () => tickKyNgo(w, "s", p, c);
  /** Tới hạn kỳ ngộ kế (đồng hồ là thời gian chơi). */
  const due = () => {
    tick();
    c.life.playMs = c.kyNgo!.mem.nextAt;
    tick();
  };
  const offers = () => t.kyNgoOffers.map((o) => o.msg);
  return { ...t, w, p, c, tick, due, offers };
}

describe("kỳ ngộ: chọn và hỏi", () => {
  it("đủ 30 phút chơi mới hỏi; lựa chọn cần chỉ số thì ẩn", () => {
    const s = setup();
    s.tick();
    s.c.life.playMs = KY_NGO_GAP_MS - 1;
    s.tick();
    expect(s.offers()).toEqual([]);
    s.c.life.playMs = KY_NGO_GAP_MS;
    s.tick();
    expect(s.offers()[0]?.choices).toEqual([{ id: "nhan", label: "Nhận" }]);
  });

  it("đang giao chiến thì hoãn, không mất lượt", () => {
    const s = setup();
    s.c.lastHitAt = s.w.now;
    s.due();
    expect(s.offers()).toEqual([]);
    expect(s.c.kyNgo!.mem.nextAt).toBe(s.c.life.playMs + KY_NGO_RETRY_MS);
    expect(s.c.kyNgo!.mem.ready).toEqual({});
  });

  it("trong trấn chỉ gặp sự kiện noi=tran", () => {
    const s = setup([event(), event({ id: "trong", noi: "tran" })]);
    s.p.x = s.w.map.townPx.x;
    s.p.y = s.w.map.townPx.y;
    s.due();
    expect(s.offers()[0]?.eventId).toBe("trong");
  });

  it("hết giờ hoặc bị đánh thì đóng, không thưởng; hồi vẫn tính", () => {
    for (const end of ["timeout", "hit"] as const) {
      const s = setup();
      s.due();
      if (end === "timeout") s.w.now += KY_NGO_OFFER_MS;
      else s.c.lastHitAt = ++s.w.now;
      s.tick();
      expect(s.offers().at(-1)).toBeNull();
      onKyNgoChoose(s.w, "s", { eventId: "thu", choiceId: "nhan" });
      expect(s.c.coin).toBe(0);
      expect(s.c.kyNgo!.mem.ready.thu).toBeGreaterThan(s.c.life.playMs);
    }
  });

  it("sự kiện lát này chưa giải quyết được thì không hỏi", () => {
    const fail = { log: "thua" };
    const unsupported = [
      // trùm có chiêu / quái con riêng: không hợp làm tàn hồn một đấu một
      event({
        choices: [{ id: "d", label: "Đánh", fight: { monsterId: "thanh_xa" }, ok: fail, fail }],
      }),
      event({ choices: [{ id: "t", label: "T", ok: { log: "x", stat: { daoTam: 1 } } }] }),
    ];
    for (const e of unsupported) expect(supported(e)).toBe(false);
    const s = setup(unsupported);
    s.due();
    expect(s.offers()).toEqual([]);
  });
});

describe("kỳ ngộ: hộp bị ngắt giữa chừng", () => {
  const cases: [string, (s: ReturnType<typeof setup>) => void][] = [
    ["Hoàng Tuyền", (s) => (s.c.limbo = {} as never)],
    ["kiếp mới", (s) => (s.c.lifeId = "kiep-khac")],
    ["qua cổng", (s) => (s.c.travelling = true)],
    ["thách đấu", (s) => (s.w.duels.has = () => true)],
    ["chặn đường", (s) => (s.c.ambush = { offer: {} } as never)],
    ["bị đánh cùng nhịp", (s) => (s.c.lastHitAt = s.w.now)],
  ];
  it.each(cases)("%s: chọn không được thưởng, hộp đóng", (_, cut) => {
    const s = setup();
    s.due();
    cut(s);
    onKyNgoChoose(s.w, "s", { eventId: "thu", choiceId: "nhan" });
    expect(s.c.coin).toBe(0);
    expect(s.offers().at(-1)).toBeNull();
  });

  it("vào Hoàng Tuyền: nhịp tick của phòng đóng hộp", () => {
    const s = setup();
    s.due();
    s.c.limbo = {} as never;
    tickWorld(s.w, 50);
    expect(s.offers().at(-1)).toBeNull();
  });

  it("đổi kiếp: tick gửi đóng hộp", () => {
    const s = setup();
    s.due();
    s.c.lifeId = "kiep-khac";
    s.tick();
    expect(s.offers().at(-1)).toBeNull();
  });
});

describe("kỳ ngộ: giải quyết", () => {
  it("trao đúng một lần, ghi cờ; mã lạ / lựa chọn bị ẩn bị bỏ qua", () => {
    const s = setup();
    s.due();
    const exp = s.p.exp;
    onKyNgoChoose(s.w, "s", null);
    onKyNgoChoose(s.w, "s", { eventId: "khac", choiceId: "nhan" });
    onKyNgoChoose(s.w, "s", { eventId: "thu", choiceId: "can" });
    expect(s.c.coin).toBe(0);
    onKyNgoChoose(s.w, "s", { eventId: "thu", choiceId: "nhan" });
    onKyNgoChoose(s.w, "s", { eventId: "thu", choiceId: "nhan" });
    expect(s.c.coin).toBe(20);
    expect(s.p.exp).toBeGreaterThan(exp);
    expect(s.c.save.kyNgo?.flags).toEqual(["a"]);
  });

  it("trần Linh thạch theo ngày giữ qua kiếp mới", () => {
    const s = setup();
    s.due();
    s.c.kyNgo!.mem.day = "";
    s.c.kyNgo!.mem.coin = 0;
    for (let i = 0; i < 8; i++) {
      s.c.lifeId = `kiep-moi-${i}`;
      s.c.life.playMs = 0;
      s.due();
      onKyNgoChoose(s.w, "s", { eventId: "thu", choiceId: "nhan" });
    }
    expect(s.c.coin).toBe(KY_NGO_COIN_DAY_CAP);
  });

  it("oncePerLife và requiresFlag", () => {
    const s = setup([
      event({ oncePerLife: true, cooldownPlayMs: 1 }),
      event({ id: "sau", requiresFlag: "a", cooldownPlayMs: 1 }),
    ]);
    s.due();
    expect(s.offers().at(-1)?.eventId).toBe("thu");
    onKyNgoChoose(s.w, "s", { eventId: "thu", choiceId: "nhan" });
    s.due();
    expect(s.offers().at(-1)?.eventId).toBe("sau");
  });
});

describe("kỳ ngộ: đánh tàn hồn (fight)", () => {
  it("fight với quái thường thì hỗ trợ được; với trùm thì không", () => {
    expect(supported(fightEvent("lang"))).toBe(true);
    expect(supported(fightEvent("thanh_xa"))).toBe(false);
    expect(supported(fightEvent("loai_la"))).toBe(false);
  });

  it("chọn 'Đánh' sinh một quái riêng, chỉ chủ nhắm được; người khác đánh không trúng", () => {
    const s = setup([fightEvent()]);
    s.due();
    onKyNgoChoose(s.w, "s", { eventId: "thu", choiceId: "d" });
    const id = s.c.kyNgo!.fight!.monsterId;
    const mc = s.w.mctrl.get(id)!;
    expect(mc.target).toBe("s");
    expect(mc.kyNgo).toBe("s");
    const hpBefore = s.w.state.monsters.get(id)!.hp;
    // người khác không gây được sát thương lên quái riêng của s
    addPlayer(s.w, "o");
    dealMonsterDamage(s.w, id, s.w.state.monsters.get(id)!, "o", 9999, false);
    expect(s.w.state.monsters.get(id)!.hp).toBe(hpBefore);
  });

  it("vòng gây hấn không gán quái kỳ ngộ sang người khác dù đứng sát và chủ đã mất mục tiêu", () => {
    const s = setup([fightEvent()]);
    s.due();
    onKyNgoChoose(s.w, "s", { eventId: "thu", choiceId: "d" });
    const id = s.c.kyNgo!.fight!.monsterId;
    const mc = s.w.mctrl.get(id)!;
    mc.target = null; // giả mục tiêu vừa bị gỡ (ví dụ hộ thể sau nối lại)
    const { p: op } = addPlayer(s.w, "o");
    const m = s.w.state.monsters.get(id)!;
    op.x = m.x;
    op.y = m.y; // đứng ngay sát, chắc chắn trong tầm gây hấn
    tickMonsters(s.w, 0.05);
    expect(mc.target).not.toBe("o");
  });

  it("thắng (chủ hạ quái): trao thưởng 'ok', dọn quái, không tính kiếp / thưởng quái thường", () => {
    const s = setup([fightEvent()]);
    s.due();
    onKyNgoChoose(s.w, "s", { eventId: "thu", choiceId: "d" });
    const id = s.c.kyNgo!.fight!.monsterId;
    const expBefore = s.p.exp;
    dealMonsterDamage(s.w, id, s.w.state.monsters.get(id)!, "s", 999_999, false);
    expect(s.w.state.monsters.has(id)).toBe(false);
    expect(s.c.coin).toBe(5);
    expect(s.c.kyNgo!.fight).toBeUndefined();
    expect(s.p.exp).toBe(expBefore); // 'ok' ở đây không có tuViPct
  });

  it("thua (khí huyết về 0): trao 'fail', KHÔNG mất kiếp, đứng dậy ĐÚNG 30% máu, hộ thể ngắn", () => {
    const s = setup([fightEvent()]);
    s.due();
    onKyNgoChoose(s.w, "s", { eventId: "thu", choiceId: "d" });
    const id = s.c.kyNgo!.fight!.monsterId;
    const maxHp = s.p.maxHp;
    s.p.hp = 1;
    hurtPlayer(s.w, "s", s.p, 999_999, { kind: "lang" });
    expect(s.p.dead).toBe(false);
    expect(s.p.hp).toBe(Math.max(1, Math.round(maxHp * 0.3)));
    expect(s.c.shieldUntil).toBeGreaterThan(s.w.now);
    expect(s.c.kyNgo!.fight).toBeUndefined();
    expect(s.w.state.monsters.has(id)).toBe(false);
    expect(s.c.coin).toBe(0); // 'fail' ở đây không có coin
  });

  it("chết KHÔNG trong trận kỳ ngộ: kyNgoFall không can thiệp, vẫn gục / nằm chờ hồi sinh như cũ", () => {
    const s = setup(); // world test mặc định w.reincarnate = false: gục đi nhánh hồi sinh tại trấn, không beginLimbo
    s.p.hp = 1;
    hurtPlayer(s.w, "s", s.p, 999_999, { kind: "lang" });
    expect(s.p.dead).toBe(true);
    expect(s.c.kyNgo?.fight).toBeUndefined();
  });

  it("đi xa hơn tầm, hoặc hết giờ: dọn quái, trao 'fail', không mất kiếp", () => {
    const far: (s: ReturnType<typeof setup>) => void = (s) => {
      s.p.x += KY_NGO_FIGHT_LEASH + 1;
    };
    const timeout: (s: ReturnType<typeof setup>) => void = (s) => {
      s.w.now += KY_NGO_FIGHT_MS;
    };
    for (const cut of [far, timeout]) {
      const s = setup([fightEvent()]);
      s.due();
      onKyNgoChoose(s.w, "s", { eventId: "thu", choiceId: "d" });
      const id = s.c.kyNgo!.fight!.monsterId;
      cut(s);
      s.tick();
      expect(s.w.state.monsters.has(id)).toBe(false);
      expect(s.c.kyNgo!.fight).toBeUndefined();
    }
  });

  it("bước vào khu an toàn giữa trận (không đi xa, không hết giờ): dọn quái, không đứng im ăn đòn miễn phí", () => {
    const s = setup([fightEvent()]);
    const { x: cx, y: cy, r } = s.w.map.townPx;
    s.p.x = cx;
    s.p.y = cy - (r + 30); // ngoài khu an toàn (lề 20), nên gặp kỳ ngộ được
    s.due();
    onKyNgoChoose(s.w, "s", { eventId: "thu", choiceId: "d" });
    const id = s.c.kyNgo!.fight!.monsterId;
    s.p.y = cy - (r - 40); // bước vào trong trấn: cách chỗ bắt đầu chỉ 70px, trong tầm KY_NGO_FIGHT_LEASH
    s.tick();
    expect(s.w.state.monsters.has(id)).toBe(false);
    expect(s.c.kyNgo!.fight).toBeUndefined();
  });

  it("kyNgoLeave (rời phòng giữa trận): chỉ gỡ quái, KHÔNG trao kết cục nào (hồi đã tính lúc hỏi)", () => {
    const s = setup([fightEvent()]);
    s.due();
    onKyNgoChoose(s.w, "s", { eventId: "thu", choiceId: "d" });
    const id = s.c.kyNgo!.fight!.monsterId;
    kyNgoLeave(s.w, "s");
    expect(s.w.state.monsters.has(id)).toBe(false);
    expect(s.c.kyNgo!.fight).toBeUndefined();
    expect(s.c.coin).toBe(0);
  });
});

describe("kỳ ngộ: cô lập quái của trận (review C #3443)", () => {
  it("supported(): sự kiện noi=tran không được có fight (trấn là khu an toàn, quái không nhắm được)", () => {
    expect(supported(fightEvent())).toBe(true); // noi mặc định "duong"
    expect(supported(fightEvent("lang", { noi: "tran" }))).toBe(false);
  });

  it("chainTargets: quái của trận kỳ ngộ người KHÁC không phải mục tiêu hợp khi có sid; bỏ sid thì vẫn chọn như cũ", () => {
    const t = setup([fightEvent()]);
    t.due();
    onKyNgoChoose(t.w, "s", { eventId: "thu", choiceId: "d" });
    const id = t.c.kyNgo!.fight!.monsterId;
    const m = t.w.state.monsters.get(id)!;
    expect(chainTargets(t.w, { range: 1000, bounces: 0 }, m.x, m.y, 0, "s").hits).toEqual([
      { id, n: 1, scale: 1 },
    ]);
    expect(chainTargets(t.w, { range: 1000, bounces: 0 }, m.x, m.y, 0, "khac").hits).toEqual([]);
    expect(chainTargets(t.w, { range: 1000, bounces: 0 }, m.x, m.y, 0).hits).toEqual([
      { id, n: 1, scale: 1 },
    ]); // không truyền sid: không lọc (giữ hành vi test cũ)
  });

  it("pbolt.ts (CT3), cô lập: fireBolts không chọn quái kỳ ngộ của người khác làm mục tiêu (mock strike, không qua cast.ts)", () => {
    const t = setup([fightEvent()]);
    t.due();
    onKyNgoChoose(t.w, "s", { eventId: "thu", choiceId: "d" });
    const id = t.c.kyNgo!.fight!.monsterId;
    const mon = t.w.state.monsters.get(id)!;
    addPlayer(t.w, "o");
    const struck: string[] = [];
    const def = {
      ...SKILL_BY_ID.bon_thach_quyen,
      shape: "bolt",
      mult: 1,
      range: 500,
      count: 1,
      speed: 500,
      pierce: 0,
      bounce: 0,
    } as SkillDef;
    fireBolts(t.w, "o", def, mon.x - 100, mon.y, 0, {
      strike: (mid) => struck.push(mid),
      hitOpponent: () => {},
    });
    t.w.now += 10_000;
    tickPBolts(t.w);
    expect(struck).toEqual([]);
  });

  it("charge.ts: quái kỳ ngộ lao trúng ĐÚNG chủ, không trúng người khác đứng trên đường lao", () => {
    const w = makeWorld().w;
    const { p: owner } = addPlayer(w, "s");
    const { p: other } = addPlayer(w, "o");
    owner.x = 150;
    owner.y = 64;
    other.x = 90;
    other.y = 64; // cùng đứng trên đường lao (angle 0, từ (64,64))
    const { id: mid, m, mc } = addMonster(w, "lang", 64, 64); // "lang": behavior charger
    mc.kyNgo = "s";
    mc.only = "s";
    mc.ai = { phase: "windup", until: w.now - 1, angle: 0 }; // bỏ qua chờ gồng thật: đáp đòn NGAY lượt này
    const ownerHp = owner.hp;
    const otherHp = other.hp;
    chargerStep(w, mid, m, mc, { x: owner.x, y: owner.y }, 86, false);
    expect(other.hp).toBe(otherHp); // không trúng người khác
    expect(owner.hp).toBeLessThan(ownerHp); // vẫn trúng đúng chủ
  });

  it("slam.ts: quái kỳ ngộ đập đất trúng ĐÚNG chủ, không trúng người khác trong vòng", () => {
    const w = makeWorld().w;
    const { p: owner } = addPlayer(w, "s");
    const { p: other } = addPlayer(w, "o");
    owner.x = 64;
    owner.y = 64;
    other.x = 64;
    other.y = 64; // cùng tâm vòng đập đất: ai không phải chủ cũng không được trúng
    const { id: mid, m, mc } = addMonster(w, "thuong_nguyet_lang", 64, 64); // loài có `slam`, không phải trùm
    mc.kyNgo = "s";
    mc.only = "s";
    mc.slam = { until: w.now - 1, x: m.x, y: m.y }; // bỏ qua chờ gồng thật
    const ownerHp = owner.hp;
    const otherHp = other.hp;
    slamStep(w, mid, m, mc, 0, false);
    expect(other.hp).toBe(otherHp);
    expect(owner.hp).toBeLessThan(ownerHp);
  });

  it("bolt.ts: đạn của quái kỳ ngộ chỉ trúng ĐÚNG chủ, không trúng người khác GẦN HƠN trên đường bay", () => {
    const w = makeWorld().w;
    const { p: owner } = addPlayer(w, "s");
    const { p: other } = addPlayer(w, "o");
    // "other" đứng ĐÚNG trên trục bay (dd = 0, gần quái hơn) nên không lọc thì luôn thắng "owner" ở khoảng cách dd = 15 (< reach ~19)
    other.x = 150;
    other.y = 64;
    owner.x = 200;
    owner.y = 64 + 15;
    const { m, mc } = addMonster(w, "suong_ho", 64, 64); // loài tầm xa, boltRange 300
    mc.kyNgo = "s";
    mc.only = "s";
    const ownerHp = owner.hp;
    const otherHp = other.hp;
    expect(fireBolt(w, m, mc.def, 0, mc)).toBe(true);
    tickBolts(w, 5); // đủ thời gian bay hết tầm trong một lượt
    expect(other.hp).toBe(otherHp);
    expect(owner.hp).toBeLessThan(ownerHp);
  });

  describe("cast() của người KHÁC không đụng được quái kỳ ngộ (sát thương / trạng thái / luyện chiêu)", () => {
    const SKILL_ID = "__ky_ngo_test_cone__";
    const BOLT_ID = "__ky_ngo_test_bolt__";
    afterEach(() => {
      delete (SKILL_BY_ID as Record<string, SkillDef>)[SKILL_ID];
      delete (SKILL_BY_ID as Record<string, SkillDef>)[BOLT_ID];
    });

    it("đứng trong tầm, dùng chiêu CÓ sát thương + trạng thái gây hại: quái không mất máu, không dính trạng thái", () => {
      const t = setup([fightEvent()]);
      t.due();
      onKyNgoChoose(t.w, "s", { eventId: "thu", choiceId: "d" });
      const id = t.c.kyNgo!.fight!.monsterId;
      const mon = t.w.state.monsters.get(id)!;
      const hpBefore = mon.hp;
      const { p: other, c: oc } = addPlayer(t.w, "o", 4, 0); // Hóa Thần: đủ ô chiêu
      other.mp = other.maxMp;
      other.x = mon.x - 30; // trong tầm cone (range 80)
      other.y = mon.y;
      other.angle = 0;
      const skillDef: SkillDef = {
        ...SKILL_BY_ID.bon_thach_quyen,
        id: SKILL_ID,
        effects: [{ status: "stun", chance: 1, ms: 1000, ratio: 0 }],
      } as SkillDef;
      (SKILL_BY_ID as Record<string, SkillDef>)[SKILL_ID] = skillDef;
      oc.skills.learned[SKILL_ID] = 1;
      oc.skills.slots[1] = SKILL_ID; // ô 3
      cast(t.w, "o", { slot: 3, angle: 0 });
      expect(t.w.state.monsters.get(id)!.hp).toBe(hpBefore);
      expect(t.w.mctrl.get(id)!.st?.list ?? []).toEqual([]);
    });

    it("pbolt.ts (CT3): đạn bay của người khác không chọn quái kỳ ngộ của chủ làm mục tiêu xuyên / nảy", () => {
      const t = setup([fightEvent()]);
      t.due();
      onKyNgoChoose(t.w, "s", { eventId: "thu", choiceId: "d" });
      const id = t.c.kyNgo!.fight!.monsterId;
      const mon = t.w.state.monsters.get(id)!;
      const { p: caster, c: cc } = addPlayer(t.w, "o", 4, 0);
      caster.mp = caster.maxMp;
      caster.x = mon.x - 100;
      caster.y = mon.y; // bắn thẳng về phía quái kỳ ngộ của "s"
      const boltDef: SkillDef = {
        ...SKILL_BY_ID.bon_thach_quyen,
        id: BOLT_ID,
        shape: "bolt",
        mult: 1,
        range: 500,
        arc: undefined,
        count: 1,
        speed: 500,
        pierce: 0,
        bounce: 0,
        effects: [{ status: "stun", chance: 1, ms: 1000, ratio: 0 }],
      } as unknown as SkillDef;
      (SKILL_BY_ID as Record<string, SkillDef>)[BOLT_ID] = boltDef;
      cc.skills.learned[BOLT_ID] = 1;
      cc.skills.slots[0] = BOLT_ID; // ô 2
      cast(t.w, "o", { slot: 2, angle: 0 });
      t.w.now += 10_000; // đủ thời gian đạn bay hết tầm
      tickPBolts(t.w);
      expect(t.dmgs.some((d) => d.target === id)).toBe(false);
      expect(t.w.mctrl.get(id)!.st?.list ?? []).toEqual([]);
    });
  });
});

describe("kỳ ngộ: hồ sơ và cờ", () => {
  it("file rác được làm sạch; nextAt tương lai xa bị kẹp", () => {
    const bad = { life: "k", nextAt: 1e18, ready: { a: -5 }, flags: [1, "ok"], coin: 1e9 };
    expect(sanitizeKyNgo(bad, "k", 100)).toMatchObject({
      nextAt: 100 + KY_NGO_GAP_MS,
      ready: { a: 0 },
      flags: ["ok"],
      coin: KY_NGO_COIN_DAY_CAP,
    });
  });

  it("cờ mặc định tắt", () => {
    expect(kyNgoOn({})).toBe(false);
    expect(kyNgoOn({ KY_NGO: "bat" })).toBe(false);
    expect(kyNgoOn({ KY_NGO: "on" })).toBe(true);
  });
});

describe("kỳ ngộ: dữ liệu thật luôn giải quyết được (review C #3470)", () => {
  // `supported()` sai (trùm / stat / fight trong trấn) thì sự kiện bị bỏ yên — không bao giờ xuất hiện.
  // minRealm 0 cho phép gặp kỳ ngộ ngay Luyện Khí tầng 1; quái fight bậc CAO HƠN minRealm thì người đủ minRealm chưa đánh thắng.
  it("mọi sự kiện: supported(), minRealm>=1, quái fight KHÔNG trùm và bậc <= minRealm", () => {
    for (const e of KY_NGO_EVENTS) {
      expect(supported(e), `${e.id}: không supported (trùm / stat / fight trong trấn)`).toBe(true);
      expect(e.minRealm, `${e.id}: minRealm phải >= 1`).toBeGreaterThanOrEqual(1);
      for (const c of e.choices) {
        if (!c.fight) continue;
        const realm = MONSTER_REALM[c.fight.monsterId];
        expect(
          typeof realm === "number",
          `${e.id}: quái fight ${c.fight.monsterId} phải có bậc trong MONSTER_REALM`,
        ).toBe(true);
        if (typeof realm === "number") {
          expect(
            realm <= e.minRealm,
            `${e.id}: quái ${c.fight.monsterId} bậc ${realm} > minRealm ${e.minRealm}`,
          ).toBe(true);
        }
      }
    }
  });
});

describe("đoạt xá: thần thức / đạo tâm (#3408)", () => {
  const dx = () =>
    event({
      hint: { minThanThuc: 12, text: "Lạnh gáy." },
      choices: [
        { id: "nhan", label: "Nhận", ok: { log: "Nhận.", stat: { thanThuc: 5, daoTam: 1 } } },
        { id: "can", label: "Cần", requires: { stat: "thanThuc", min: 12 }, ok: { log: "x" } },
      ],
    });
  const setupDx = () => {
    const s = setup([dx()]);
    s.w.kyNgo!.stats = true;
    return s;
  };

  it("cờ mặc định tắt: sự kiện cộng chỉ số bị bỏ qua, không ghi, không gửi", () => {
    expect(doatXaOn({})).toBe(false);
    expect(doatXaOn({ DOAT_XA: "on" })).toBe(true);
    expect(supported(dx())).toBe(false);
    const s = setup([dx()]);
    s.due();
    expect(s.offers()).toEqual([]);
    gainThucHai(s.w, "s", s.p, s.c, { thanThuc: 2 }, "kyNgo");
    sendThanThuc(s.w, "s");
    expect(s.c.save.thanThuc).toBeUndefined();
    expect(s.thanThucs).toEqual([]);
  });

  it("chọn thì cộng qua trần nguồn +2, gửi riêng cho chủ; chỉ số đủ thì thấy gợi ý và lựa chọn ẩn", () => {
    const s = setupDx();
    s.due();
    expect(s.offers()[0]!.choices.map((c) => c.id)).toEqual(["nhan"]); // nền Phàm Nhân 10 < 12
    onKyNgoChoose(s.w, "s", { eventId: "thu", choiceId: "nhan" });
    expect(s.thanThucs).toEqual([{ sid: "s", msg: { thanThuc: 2, daoTam: 1 } }]);
    s.c.life.playMs = s.c.kyNgo!.mem.ready.thu!;
    s.tick();
    const offer = s.offers().at(-1)!;
    expect(offer.lines).toContain("Lạnh gáy.");
    expect(offer.choices.map((c) => c.id)).toEqual(["nhan", "can"]);
  });

  it("trần ngày: mỗi nguồn +2, mỗi chỉ số +5; sang ngày mới thì cộng tiếp; không quá tổng 100", () => {
    const s = setupDx();
    for (const source of ["a", "a"]) gainThucHai(s.w, "s", s.p, s.c, { thanThuc: 5 }, source);
    expect(thanThucOf(s.c).thanThuc).toBe(2);
    for (const source of ["b", "c", "d"]) gainThucHai(s.w, "s", s.p, s.c, { thanThuc: 5 }, source);
    expect(thanThucOf(s.c).thanThuc).toBe(5);
    s.w.now += 24 * 3_600_000;
    gainThucHai(s.w, "s", s.p, s.c, { thanThuc: 5 }, "a");
    expect(thanThucOf(s.c).thanThuc).toBe(7);
    thanThucOf(s.c).thanThuc = 89; // nền 10
    s.w.now += 24 * 3_600_000;
    gainThucHai(s.w, "s", s.p, s.c, { thanThuc: 5 }, "a");
    expect(thanThucOf(s.c).thanThuc).toBe(90);
  });

  it("sang kiếp: thần thức mất phần cộng, đạo tâm giữ 20% (một lần), sổ ngày giữ nguyên", () => {
    const s = setupDx();
    gainThucHai(s.w, "s", s.p, s.c, { thanThuc: 2 }, "a");
    thanThucOf(s.c).daoTam = 40;
    s.c.lifeId = "kiep-2";
    expect(thanThucOf(s.c)).toMatchObject({ thanThuc: 0, daoTam: 8, today: { thanThuc: 2 } });
    expect(thanThucOf(s.c).daoTam).toBe(8);
    expect(s.c.save.thanThuc).toMatchObject({ life: "kiep-2", daoTam: 8 });
  });

  it("đầu thai tại chỗ: gửi phần giữ lại cho chủ và ghi vào hồ sơ theo kiếp mới", () => {
    const s = setupDx();
    thanThucOf(s.c).thanThuc = 7;
    thanThucOf(s.c).daoTam = 40;
    beginLimbo(s.w, "s", s.p, s.c);
    applyRebirth(s.w, "s", s.p, s.c, { origin: s.c.origin, keep: [] });
    expect(s.thanThucs.at(-1)).toEqual({ sid: "s", msg: { thanThuc: 0, daoTam: 8 } });
    expect(s.c.save.thanThuc).toMatchObject({ life: s.c.lifeId, thanThuc: 0, daoTam: 8 });
  });

  it("hồ sơ hỏng: số âm trong sổ ngày không nới trần", () => {
    const got = sanitizeThanThuc(
      { life: "k", thanThuc: -5, daoTam: 1e9, today: { thanThuc: -100, "thanThuc:a": "x" } },
      "k",
    );
    expect(got).toMatchObject({ thanThuc: 0, daoTam: 100 });
    expect(got.today).toEqual({});
  });
});

describe("đoạt xá: dữ liệu thật luôn giải quyết được (#3518, review A)", () => {
  // Cờ DOAT_XA bật thì chỉ số thức hải mới có, nên kiểm `supported(e, true)` (stats=true).
  // `supported()` sai (trùm / stat khi tắt cờ / fight trong trấn) thì sự kiện KHÔNG bao giờ xuất hiện.
  it("mọi sự kiện DX: supported(e, true), minRealm>=1, quái fight KHÔNG trùm và bậc <= minRealm", () => {
    for (const e of DOAT_XA_EVENTS) {
      expect(
        supported(e, true),
        `${e.id}: không supported(e, true) (trùm / weakenMs / fight trong trấn)`,
      ).toBe(true);
      expect(e.minRealm, `${e.id}: minRealm phải >= 1`).toBeGreaterThanOrEqual(1);
      for (const c of e.choices) {
        if (!c.fight) continue;
        const realm = MONSTER_REALM[c.fight.monsterId];
        expect(
          typeof realm === "number",
          `${e.id}: quái fight ${c.fight.monsterId} phải có bậc trong MONSTER_REALM`,
        ).toBe(true);
        if (typeof realm === "number") {
          expect(
            realm <= e.minRealm,
            `${e.id}: quái ${c.fight.monsterId} bậc ${realm} > minRealm ${e.minRealm}`,
          ).toBe(true);
        }
      }
    }
  });
});

describe("kỳ ngộ: suy yếu (weakenMs)", () => {
  const weak = (ms: number) =>
    event({ choices: [{ id: "w", label: "W", ok: { log: "x", weakenMs: ms } }] });
  /** Sát thương thật quái nhận từ một đòn 100 của `sid`. */
  function hit(s: ReturnType<typeof setup>, sid = "s"): number {
    const id = placeMonster(s.w, MONSTER_BY_ID.lang!, s.p.x + 40, s.p.y);
    const mon = s.w.state.monsters.get(id)!;
    mon.hp = 1000;
    dealMonsterDamage(s.w, id, mon, sid, 100, false);
    s.w.state.monsters.delete(id);
    s.w.mctrl.delete(id);
    return 1000 - mon.hp;
  }
  function wounded(ms = 5 * 60_000) {
    const s = setup([weak(ms)]);
    s.due();
    onKyNgoChoose(s.w, "s", { eventId: "thu", choiceId: "w" });
    return s;
  }

  it("giảm sát thương lên quái của đúng người đó, hết hạn theo thời gian chơi thì thôi", () => {
    const s = wounded();
    addPlayer(s.w, "o");
    expect(hit(s)).toBe(100 - KY_NGO_WEAKEN_DMG_PCT);
    expect(hit(s, "o")).toBe(100);
    s.w.now += 60 * 60_000; // giờ thật trôi không tính
    expect(hit(s)).toBe(100 - KY_NGO_WEAKEN_DMG_PCT);
    s.c.life.playMs += 5 * 60_000;
    expect(hit(s)).toBe(100);
    s.tick();
    expect(s.c.save.kyNgo?.weakUntil).toBeUndefined();
  });

  it("đăng nhập lại vẫn còn; kiếp mới thì hết", () => {
    const s = wounded();
    s.c.kyNgo = undefined;
    s.tick();
    expect(hit(s)).toBe(100 - KY_NGO_WEAKEN_DMG_PCT);
    s.c.lifeId = "kiep-khac";
    expect(hit(s)).toBe(100);
    s.tick();
    expect(s.c.save.kyNgo?.weakUntil).toBeUndefined();
  });

  it("dữ liệu vượt trần và mốc rác trong hồ sơ đều bị kẹp", () => {
    const s = wounded(24 * 60 * 60_000);
    expect(s.c.save.kyNgo!.weakUntil).toBe(s.c.life.playMs + KY_NGO_WEAKEN_MS_MAX);
    expect(sanitizeKyNgo({ life: "a", weakUntil: 1e15 }, "a", 1000).weakUntil).toBe(
      1000 + KY_NGO_WEAKEN_MS_MAX,
    );
    for (const bad of [-5, NaN, "9", 1000])
      expect(sanitizeKyNgo({ life: "a", weakUntil: bad }, "a", 1000).weakUntil).toBeUndefined();
  });
});
