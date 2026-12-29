import { KY_NGO_COIN_DAY_CAP, type SuKienKyNgo } from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";
import { dealMonsterDamage, hurtPlayer } from "./combat";
import { tickMonsters } from "./monsters";
import {
  KY_NGO_FIGHT_LEASH,
  KY_NGO_FIGHT_MS,
  KY_NGO_GAP_MS,
  KY_NGO_OFFER_MS,
  KY_NGO_RETRY_MS,
  kyNgoLeave,
  onKyNgoChoose,
  sanitizeKyNgo,
  supported,
  tickKyNgo,
} from "./ky-ngo";
import { kyNgoOn } from "./ky-ngo-config";
import { tickWorld } from "./tick";
import { addPlayer, makeWorld } from "./test-helpers";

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
      event({ choices: [{ id: "w", label: "W", ok: { log: "x", weakenMs: 1 } }] }),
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
  const dUp = { log: "Thắng.", coin: 5 };
  const dDown = { log: "Thua." };
  const fightEvent = (monsterId = "lang") =>
    event({
      choices: [{ id: "d", label: "Đánh", fight: { monsterId }, ok: dUp, fail: dDown }],
    });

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
