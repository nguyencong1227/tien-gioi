// Hợp đồng chiêu HỒI MÁU của trùm (#1606, mức "cắt được"): hằng số, hình `heal`, luật của `bossViolations` (mỗi luật có ca đỏ và ca đúng ở ranh giới).
// CHƯA có dữ liệu thật nào dùng `heal`: bảng trùm thật phải vẫn sạch và không đổi (ca cuối).
import { describe, expect, it } from "vitest";
import {
  BOSSES,
  BOSS_HEAL_INTERRUPT_MIN_PCT,
  BOSS_HEAL_MAX_PCT,
  BOSS_HEAL_MIN_CHANNEL_MS,
  BOSS_HEAL_MIN_COOLDOWN_MS,
  BOSS_HEAL_TOTAL_CAP_PCT,
  BOSS_MIN_TELEGRAPH_MS,
  bossEscapePx,
  bossShapeDamages,
  bossViolations,
  type BossAbility,
  type BossDef,
  type BossShape,
  type FxMsg,
} from "./index";

const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x));
const base = (): BossDef => clone(BOSSES[0]!);

/** Chiêu hồi máu hợp lệ đúng ranh giới thấp nhất của mọi luật. */
const heal = (over: Partial<BossAbility> = {}, shape?: Partial<BossShape>): BossAbility =>
  ({
    id: "hoi_huyet",
    name: "Hồi huyết",
    shape: { t: "heal", pct: 0.06, interruptPct: 0.03, ...(shape as object) },
    telegraphMs: BOSS_HEAL_MIN_CHANNEL_MS,
    recoverMs: 800,
    cooldownMs: BOSS_HEAL_MIN_COOLDOWN_MS,
    weight: 1,
    dmgMult: 0,
    ...over,
  }) as BossAbility;

/** Trùm mẫu + một chiêu hồi máu, đưa vào MỌI giai đoạn (để giai đoạn nào cũng còn chiêu sát thương của trùm mẫu). */
const withHeal = (a: BossAbility = heal(), mutate?: (d: BossDef) => void): string => {
  const d = base();
  d.abilities.push(a);
  for (const ph of d.phases) ph.abilities.push(a.id);
  mutate?.(d);
  return bossViolations([d]).join(" | ");
};

describe("hằng số chiêu hồi máu của trùm (#1606)", () => {
  it("mức nghiêng về người chơi: một lần hồi <= 10 %, tổng một trận <= 30 %, vận công >= 3 giây (dài hơn báo trước sát thương), nghỉ >= 20 giây", () => {
    expect(BOSS_HEAL_MAX_PCT).toBe(0.1);
    expect(BOSS_HEAL_TOTAL_CAP_PCT).toBe(0.3);
    expect(BOSS_HEAL_TOTAL_CAP_PCT).toBeGreaterThan(BOSS_HEAL_MAX_PCT); // trần trận cho phép hơn một lần hồi
    expect(BOSS_HEAL_MIN_CHANNEL_MS).toBe(3000);
    expect(BOSS_HEAL_MIN_CHANNEL_MS).toBeGreaterThan(BOSS_MIN_TELEGRAPH_MS);
    expect(BOSS_HEAL_MIN_COOLDOWN_MS).toBe(20_000);
    expect(BOSS_HEAL_MIN_COOLDOWN_MS).toBeGreaterThan(BOSS_HEAL_MIN_CHANNEL_MS);
    expect(BOSS_HEAL_INTERRUPT_MIN_PCT).toBe(0.01);
    expect(BOSS_HEAL_INTERRUPT_MIN_PCT).toBeLessThan(BOSS_HEAL_MAX_PCT);
  });
});

describe("hình `heal`: không sát thương, không có vùng để né", () => {
  const h: BossShape = { t: "heal", pct: 0.06, interruptPct: 0.03 };
  it("bossShapeDamages = false; bossEscapePx = null (không NaN)", () => {
    expect(bossShapeDamages(h)).toBe(false);
    expect(bossEscapePx(h)).toBeNull();
  });
});

describe("bossViolations: chiêu hồi máu", () => {
  it("chiêu đúng ranh giới thấp nhất của mọi luật thì SẠCH", () => {
    expect(withHeal()).toBe("");
    // pct đúng trần, interruptPct đúng sàn và đúng bằng pct
    expect(withHeal(heal({}, { pct: BOSS_HEAL_MAX_PCT, interruptPct: BOSS_HEAL_MAX_PCT }))).toBe(
      "",
    );
    expect(
      withHeal(
        heal({}, { pct: BOSS_HEAL_INTERRUPT_MIN_PCT, interruptPct: BOSS_HEAL_INTERRUPT_MIN_PCT }),
      ),
    ).toBe("");
  });

  it("pct <= 0, > trần, NaN, chuỗi bị bắt (đúng ranh giới: trần qua, trần + chút trượt)", () => {
    for (const pct of [
      0,
      -0.05,
      BOSS_HEAL_MAX_PCT + 0.001,
      Number.NaN,
      Number.POSITIVE_INFINITY,
      "0.05" as never,
    ])
      expect(withHeal(heal({}, { pct, interruptPct: 0.01 })), String(pct)).toMatch(/hồi máu pct/);
  });

  it("interruptPct dưới sàn, trên pct, <= 0, NaN bị bắt (cắt phải rẻ hơn lượng sắp hồi, nhưng không rẻ đến vô nghĩa)", () => {
    for (const interruptPct of [
      0,
      BOSS_HEAL_INTERRUPT_MIN_PCT - 0.001,
      0.06 + 0.001, // > pct
      Number.NaN,
      -1,
    ])
      expect(withHeal(heal({}, { pct: 0.06, interruptPct })), String(interruptPct)).toMatch(
        /interruptPct/,
      );
  });

  it("vận công < 3 giây bị bắt (đội phải kịp cắt); đúng 3 giây qua", () => {
    expect(withHeal(heal({ telegraphMs: BOSS_HEAL_MIN_CHANNEL_MS - 1 }))).toMatch(/vận công/);
    expect(withHeal(heal({ telegraphMs: BOSS_HEAL_MIN_CHANNEL_MS }))).toBe("");
    expect(withHeal(heal({ telegraphMs: Number.NaN }))).toMatch(/telegraphMs|vận công/);
  });

  it("nghỉ < 20 giây bị bắt; đúng 20 giây qua", () => {
    expect(withHeal(heal({ cooldownMs: BOSS_HEAL_MIN_COOLDOWN_MS - 1 }))).toMatch(/hồi máu nghỉ/);
    expect(withHeal(heal({ cooldownMs: BOSS_HEAL_MIN_COOLDOWN_MS }))).toBe("");
  });

  it("hồi máu không sát thương và không gắn trạng thái: dmgMult != 0 hoặc có effect bị bắt", () => {
    expect(withHeal(heal({ dmgMult: 1 }))).toMatch(/dmgMult phải = 0/);
    expect(
      withHeal(heal({ effect: { status: "poison", ms: 4000, ratio: 0.08, chance: 1 } })),
    ).toMatch(/không gắn trạng thái/);
  });

  it("tối đa MỘT chiêu hồi máu mỗi trùm", () => {
    const second = heal({ id: "hoi_huyet_hai", name: "Hồi huyết hai" });
    expect(
      withHeal(heal(), (d) => {
        d.abilities.push(second);
        for (const ph of d.phases) ph.abilities.push(second.id);
      }),
    ).toMatch(/tối đa MỘT chiêu hồi máu/);
  });

  it("giai đoạn có chiêu hồi máu mà không còn chiêu sát thương nào bị bắt (trùm không được chỉ đứng hồi)", () => {
    const d = base();
    const a = heal();
    d.abilities.push(a);
    d.phases[0]!.abilities = [a.id]; // giai đoạn đầu chỉ còn chiêu hồi máu
    expect(bossViolations([d]).join(" | ")).toMatch(
      /có chiêu hồi máu mà không có chiêu sát thương nào/,
    );
    // chiêu sát thương nào cũng đủ để hợp lệ
    d.phases[0]!.abilities = [a.id, d.abilities[0]!.id];
    expect(bossViolations([d]).join(" | ")).toBe("");
  });

  it("onEnter chỉ cho triệu hồi / giáp: hồi máu ở onEnter bị bắt (hành động chạy MỘT lần khi vào giai đoạn, không có vận công để cắt)", () => {
    const out = withHeal(heal(), (d) => {
      d.phases[1]!.onEnter = [
        { t: "heal", pct: 0.05, interruptPct: 0.02 } as unknown as NonNullable<
          BossDef["phases"][number]["onEnter"]
        >[number],
      ];
    });
    expect(out).toMatch(/onEnter: chỉ triệu hồi \/ giáp, không phải heal/);
  });
});

describe("bảng trùm thật chưa dùng hồi máu (hợp đồng đứng trước dữ liệu)", () => {
  it("không chiêu nào của trùm thật là `heal`; bảng vẫn sạch", () => {
    for (const d of BOSSES)
      for (const a of d.abilities) expect(a.shape.t, `${d.kind}.${a.id}`).not.toBe("heal");
    expect(bossViolations()).toEqual([]);
  });
});

describe("fx `bossHeal` (kết quả hồi máu: đã hồi / bị cắt)", () => {
  it("mang (x, y) như mọi fx boss để sendNear chỉ gửi cho người ở gần; state done / cut; đi qua JSON không đổi", () => {
    const fx: FxMsg[] = [
      { kind: "bossHeal", by: "m1", x: 10, y: 20, state: "done", amount: 3200 },
      { kind: "bossHeal", by: "m1", x: 10, y: 20, state: "cut", amount: 0 },
    ];
    for (const m of fx) {
      expect(typeof m.x).toBe("number");
      expect(typeof m.y).toBe("number");
      expect(JSON.parse(JSON.stringify(m))).toEqual(m);
    }
  });
});
