// Hợp đồng chiêu HỒI MÁU của trùm (#1606, mức "cắt được"): hằng số, hình `heal`, luật của `bossViolations` (mỗi luật có ca đỏ và ca đúng ở ranh giới).
// Dữ liệu thật dùng `heal` ở hai trùm Hóa Thần (bước 4 của #1606): bảng phải sạch và nằm trong khung.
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

describe("bảng trùm thật dùng hồi máu đúng ở mười trùm (một Hóa Thần Liệt Hổ Hoang lát Hổ-A2, hai Hóa Thần #1606 bước 4, một Viên #2443, một Luyện Hư #1663 lát 7-A2, ba Độ Kiếp #1703 lát 10-A2, một Kim Đan Hồ Lâm Hải #2038 lát Hồ-A2, một Nguyên Anh U Hùng Lĩnh lát Hùng-A2 #2290)", () => {
  it("chỉ Thiên Lang Vương (Yêu huyết tái sinh), Huyết Hải Lão Ma (Huyết tế), Long Huyết Giao Vương (Yêu huyết tái sinh) ba trùm Thiên Môn Hạ (Tàn Bằng Lão Tổ, Hổ Hoàng Tàn Hồn, Tàn hồn Yêu Hoàng) Vạn Tướng Hồ Vương và Thính Pháp Viên Vương (Yêu huyết tái sinh) có chiêu heal, thêm Bạch Sát Hổ Vương và U Hùng Vương (Yêu huyết tái sinh); mỗi trùm một chiêu, qua bossViolations, nằm trong khung hằng số", () => {
    const found: string[] = [];
    for (const d of BOSSES)
      for (const a of d.abilities)
        if (a.shape.t === "heal") {
          found.push(`${d.kind}.${a.id}`);
          expect(a.shape.pct, a.id).toBeLessThanOrEqual(BOSS_HEAL_MAX_PCT);
          expect(a.shape.interruptPct, a.id).toBeGreaterThanOrEqual(BOSS_HEAL_INTERRUPT_MIN_PCT);
          expect(a.shape.interruptPct, a.id).toBeLessThanOrEqual(a.shape.pct);
          expect(a.telegraphMs, a.id).toBeGreaterThanOrEqual(BOSS_HEAL_MIN_CHANNEL_MS);
          expect(a.cooldownMs, a.id).toBeGreaterThanOrEqual(BOSS_HEAL_MIN_COOLDOWN_MS);
          expect(a.dmgMult, a.id).toBe(0);
        }
    expect(found.sort()).toEqual([
      "bach_sat_ho_vuong.yeu_huyet_tai_sinh",
      "ho_hoang_tan_hon.thon_hon_bo_than",
      "huyet_hai_lao_ma.huyet_te_hoi",
      "long_huyet_giao_vuong.yeu_huyet_tai_sinh",
      "tan_bang_lao_to.yeu_huyet_tai_sinh",
      "tan_hon_yeu_hoang.yeu_hoang_tu_hon",
      "thien_lang_vuong.yeu_huyet_tai_sinh",
      "thinh_phap_vien_vuong.tai_sinh",
      "u_hung_vuong.yeu_huyet_tai_sinh",
      "van_tuong_ho_vuong.yeu_huyet",
    ]);
    expect(bossViolations()).toEqual([]);
  });

  it("Thiên Lang Vương chỉ hồi từ giai đoạn 2 (khí huyết < 60 %), không hồi ở giai đoạn đầu; Huyết Hải Lão Ma (một giai đoạn) dùng được suốt trận", () => {
    const tlv = BOSSES.find((d) => d.kind === "thien_lang_vuong")!;
    expect(tlv.phases[0]!.abilities).not.toContain("yeu_huyet_tai_sinh");
    expect(tlv.phases[1]!.abilities).toContain("yeu_huyet_tai_sinh");
    expect(tlv.phases[2]!.abilities).toContain("yeu_huyet_tai_sinh");
    const lm = BOSSES.find((d) => d.kind === "huyet_hai_lao_ma")!;
    expect(lm.phases).toHaveLength(1);
    expect(lm.phases[0]!.abilities).toContain("huyet_te_hoi");
    // Long Huyết Giao Vương (Triều Khư, #1663 lát 7-A2): một giai đoạn, hồi suốt trận như Huyết Hải Lão Ma
    const lh = BOSSES.find((d) => d.kind === "long_huyet_giao_vuong")!;
    expect(lh.phases).toHaveLength(1);
    expect(lh.phases[0]!.abilities).toContain("yeu_huyet_tai_sinh");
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
