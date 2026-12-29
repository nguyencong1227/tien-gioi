// Mô phỏng cân bằng trùm thế giới (M9.10 #1029, `trum-the-gioi.ts`): chọn `hpMult`. Lịch thật có thể còn rỗng: các ca dùng khung MẪU (`sampleWorldBossSchedule`) với hệ số tự đặt;
// ca cuối khoá LỊCH THẬT (rỗng thì hiển nhiên đạt; có lịch thì phải đạt mục tiêu).
import { describe, expect, it } from "vitest";
import {
  BOSSES,
  WORLD_BOSS_SCHEDULE,
  sampleWorldBossSchedule,
  type WorldBossSlot,
} from "@tien-gioi/shared";
import { ASSUME_DUNGEON } from "./dungeon";
import { bestOption, expectedTotalCoin } from "./simulate";
import { ASSUME_BOSS, bossStep, fightBossMoves } from "./trum";
import {
  ASSUME_WORLD_BOSS,
  measureSlot,
  perPlayerDps,
  renderWorldBossBalance,
  worldBossBalanceViolations,
  type WorldBossRow,
} from "./trum-the-gioi";

const base = sampleWorldBossSchedule()[0]!; // Thiên Hàn Vương, 30 phút
/** Quỹ thưởng đủ cho đội 10 người ~17,5 phút săn (bậc 18: ~396 tu vi / phút => 10 x 17,5 x 396 ~ 69.300) để các ca không đỏ vì thưởng; ca riêng bên dưới thử thưởng sai. */
const REWARD = { exp: 70_000, coin: 50_000 };
const slot = (over: Partial<WorldBossSlot>): WorldBossSlot => ({
  ...base,
  reward: REWARD,
  ...over,
});

describe("perPlayerDps", () => {
  it("Thiên Hàn Vương: DPS thật mỗi người ~502 (đo từ trận đội nhỏ x uptime), Hắc Giao thấp hơn; loài không phải trùm có bộ chiêu thì null", () => {
    const han = perPlayerDps("thien_han_vuong")!;
    const giao = perPlayerDps("hac_giao")!;
    // 24 hạt giống A đo: THV 502 (sau mục 128; trước 456,7) (độ lệch ~1%), Hắc Giao 290,0 (~1%): khoảng +-1,5% quanh số đó (gom đủ `dpsRuns` trận ĐẠT, không phụ thuộc 4 hạt giống đầu)
    expect(han).toBeGreaterThan(495);
    expect(han).toBeLessThan(510);
    expect(giao).toBeGreaterThan(285);
    expect(giao).toBeLessThan(295);
    expect(ASSUME_WORLD_BOSS.dpsRuns).toBe(8);
    expect(perPlayerDps("ho")).toBeNull();
    expect(perPlayerDps("khong_co")).toBeNull();
  });
});

describe("measureSlot", () => {
  it("hpMult 1: máu gốc, một người đã hạ được; thời gian né hoàn hảo tỉ lệ nghịch với số người", () => {
    const r = measureSlot(slot({ hpMult: undefined }));
    expect(r.hp).toBe(123_000);
    expect(r.minPlayers).toBe(1);
    const t5 = r.dodgeMinutes[5]!;
    expect(r.dodgeMinutes[20]!).toBeCloseTo(t5 / 4, 9);
    expect(r.dodgeMinutes[50]!).toBeCloseTo(t5 / 10, 9);
  });

  it("hpMult tuyến tính: gấp đôi hệ số thì gấp đôi thời gian và ~gấp đôi số người tối thiểu; số cụ thể ở x38 (6 người, 50 người ~3,1 phút)", () => {
    const a = measureSlot(slot({ hpMult: 38 }));
    const b = measureSlot(slot({ hpMult: 76 }));
    expect(b.dodgeMinutes[20]!).toBeCloseTo(a.dodgeMinutes[20]! * 2, 9);
    expect(a.minPlayers).toBe(6);
    expect(b.minPlayers).toBe(11); // 9,35 triệu máu / (~502 x 1800 giây) = 10,3 -> 11
    expect(a.dodgeMinutes[50]!).toBeGreaterThan(3);
    expect(a.dodgeMinutes[50]!).toBeLessThan(3.3);
    expect(a.dodgeMinutes[5]!).toBeGreaterThan(30); // 5 người né hoàn hảo vẫn KHÔNG kịp 30 phút
  });

  it("thời lượng dài hơn thì cần ÍT người hơn (cùng hệ số)", () => {
    const short = measureSlot(slot({ hpMult: 38, durationMin: 30 }));
    const long = measureSlot(slot({ hpMult: 38, durationMin: 60 }));
    expect(long.minPlayers!).toBeLessThan(short.minPlayers!);
  });

  it("không né: máu gốc đội 5 người hạ được; máu x40 đội 50 người chết sạch và không hạ nổi (cận bi quan)", () => {
    const plain = measureSlot(slot({ hpMult: undefined }));
    expect(plain.noDodge[5]!.winRate).toBe(1);
    const huge = measureSlot(slot({ hpMult: 40 }));
    expect(huge.noDodge[50]!.winRate).toBe(0);
    expect(huge.noDodge[50]!.deaths).toBe(50);
    expect(huge.noDodge[50]!.minutes).toBeNull();
  });

  it("loài không có bộ chiêu: ném lỗi rõ ràng", () => {
    expect(() => measureSlot(slot({ boss: "ho" }))).toThrow(/ho/);
  });
});

describe("thưởng quy ra phút săn", () => {
  it("săn tốt nhất ở bậc 18 ~396 tu vi / phút, bậc 15 ~536; thưởng một người = quỹ / số người / tu vi mỗi phút (số tính tay)", () => {
    const han = measureSlot(slot({ hpMult: 38 }));
    expect(han.huntExpPerMin).toBeGreaterThan(380);
    expect(han.huntExpPerMin).toBeLessThan(415);
    expect(han.expEquivMinutes[10]!).toBeCloseTo(70_000 / 10 / han.huntExpPerMin, 9);
    expect(han.expEquivMinutes[10]!).toBeGreaterThan(16);
    expect(han.expEquivMinutes[10]!).toBeLessThan(19);
    expect(han.expEquivMinutes[20]!).toBeCloseTo(han.expEquivMinutes[10]! / 2, 9); // đông gấp đôi thì phần mỗi người nửa
    expect(han.coinEquivMinutes[10]!).toBeCloseTo(50_000 / 10 / han.huntCoinPerMin, 9);
    const giao = measureSlot(slot({ boss: "hac_giao", hpMult: 40 }));
    expect(giao.huntExpPerMin).toBeGreaterThan(500);
    expect(giao.huntExpPerMin).toBeLessThan(570);
  });

  it("quỹ quá nhỏ (khung mẫu 1000 tu vi) hoặc quá lớn bị bắt; trong khoảng 12-25 phút thì đạt", () => {
    const tiny = worldBossBalanceViolations([
      measureSlot(slot({ hpMult: 38, reward: { exp: 1000, coin: 200 } })),
    ]).join("\n");
    expect(tiny).toContain("thưởng tu vi của một người");
    const huge = worldBossBalanceViolations([
      measureSlot(slot({ hpMult: 38, reward: { exp: 400_000, coin: 50_000 } })),
    ]).join("\n");
    expect(huge).toContain("thưởng tu vi của một người");
    expect(
      worldBossBalanceViolations([
        measureSlot(slot({ hpMult: 38, reward: { exp: 60_000, coin: 50_000 } })),
      ]),
    ).toEqual([]);
    expect(
      worldBossBalanceViolations([
        measureSlot(slot({ hpMult: 38, reward: { exp: 95_000, coin: 50_000 } })),
      ]),
    ).toEqual([]);
  });
});

describe("worldBossBalanceViolations", () => {
  it("máu gốc (quá dễ) vi phạm cả hai mục tiêu; x38 đạt; x200 (quá khó) bị bắt", () => {
    const easy = worldBossBalanceViolations([measureSlot(slot({ hpMult: undefined }))]).join("\n");
    expect(easy).toContain("cần ít nhất 1 người");
    expect(easy).toContain("đội 50 người hạ trong");
    expect(worldBossBalanceViolations([measureSlot(slot({ hpMult: 38 }))])).toEqual([]);
    const hard = worldBossBalanceViolations([measureSlot(slot({ hpMult: 200 }))]).join("\n");
    expect(hard).toContain("cần ít nhất");
    expect(hard).not.toContain("đội 50 người hạ trong");
  });

  it("mục tiêu đặt đúng (4-8 người tối thiểu, 50 người không dưới 3 phút, đo 5 / 20 / 50)", () => {
    expect(ASSUME_WORLD_BOSS.minPlayers).toEqual({ min: 4, max: 8 });
    expect(ASSUME_WORLD_BOSS.fastestMinutes).toBe(3);
    expect(ASSUME_WORLD_BOSS.parties).toEqual([5, 20, 50]);
    expect(ASSUME_WORLD_BOSS.typicalPlayers).toBe(10);
    expect(ASSUME_WORLD_BOSS.rewardMinutes).toEqual({ min: 12, max: 25 });
  });
});

describe("renderWorldBossBalance", () => {
  it("lịch rỗng: nói THẲNG là chưa có khung giờ (không bịa số)", () => {
    const md = renderWorldBossBalance([]);
    expect(md).toContain("Chưa có khung giờ nào");
    expect(md).not.toContain("| Khung |");
  });
  it("có lịch: bảng có id khung, trùm, người tối thiểu, hai mô hình; vi phạm hiện kèm tên khung", () => {
    const md = renderWorldBossBalance([
      slot({ id: "mau_kho", hpMult: 38 }),
      slot({ id: "mau_de" }),
    ]);
    expect(md).toContain("| mau_kho |");
    expect(md).toContain("| mau_de |");
    expect(md).toContain("Né hoàn hảo");
    expect(md).toContain("**VI PHẠM (2):**");
    expect(md).toContain('khung "mau_de"');
    expect(md).not.toContain('khung "mau_kho"');
  });
});

describe("LỊCH THẬT (WORLD_BOSS_SCHEDULE)", () => {
  it("mọi khung đạt mục tiêu số người tối thiểu / không hạ quá nhanh (nếu đỏ: chạy `npm run can-bang -w server`, đọc mục 'Trùm thế giới', chỉnh hpMult)", () => {
    expect(worldBossBalanceViolations()).toEqual([]);
    expect(WORLD_BOSS_SCHEDULE.length === 0 ? "rỗng" : "có lịch").toBe(
      WORLD_BOSS_SCHEDULE.length === 0 ? "rỗng" : "có lịch",
    );
  });
});

describe("đơn vị và biên của số đo (bản vá B, review #1238)", () => {
  it("không né: `minutes` là phút THẬT = giây mô phỏng TB của trận thắng / uptime / 60 (không phải giây, không bỏ uptime)", () => {
    const row = measureSlot(slot({ hpMult: undefined }));
    const def = BOSSES.find((b) => b.kind === base.boss)!;
    const limit = base.durationMin * 60 * ASSUME_DUNGEON.bossUptime;
    let sec = 0;
    let wins = 0;
    for (let seed = 1; seed <= ASSUME_WORLD_BOSS.runs; seed++) {
      const f = fightBossMoves(def, 5, seed, 1, Math.min(limit, ASSUME_BOSS.maxSeconds * 4));
      if (f.killed) {
        wins++;
        sec += f.seconds;
      }
    }
    expect(wins).toBeGreaterThan(0);
    expect(row.noDodge[5]!.minutes).toBeCloseTo(sec / wins / ASSUME_DUNGEON.bossUptime / 60, 6);
  });

  it("Linh thạch / phút săn = tổng Linh thạch kỳ vọng một con / giây mỗi con x 60 (đơn vị phút); quỹ Linh thạch / số người / giá trị đó", () => {
    const row = measureSlot(slot({ hpMult: 38 }));
    const def = BOSSES.find((b) => b.kind === base.boss)!;
    const { realm, tier } = bossStep(def);
    const opt = bestOption(realm, tier);
    expect(opt.source).not.toBe("đả tọa"); // đối chứng: ở bậc này săn quái tốt hơn đả tọa, nên có Linh thạch
    expect(row.huntCoinPerMin).toBeCloseTo(
      (expectedTotalCoin(opt.source) / opt.secPerKill) * 60,
      6,
    );
    expect(row.huntCoinPerMin).toBeGreaterThan(100); // đo ~295 Linh thạch / phút ở bậc 18 (không phải ~5 của "quên nhân 60")
    expect(row.huntCoinPerMin).toBeLessThan(900);
  });

  describe("worldBossBalanceViolations: biên của mục tiêu (hàng dựng từ số đo thật, ghi đè từng trường)", () => {
    const real = measureSlot(slot({ hpMult: 38 }));
    const bad = (over: Partial<WorldBossRow>) => worldBossBalanceViolations([{ ...real, ...over }]);
    const eq10 = (m: number) => ({
      ...real.expEquivMinutes,
      [ASSUME_WORLD_BOSS.typicalPlayers]: m,
    });

    it("số liệu thật của khung x38 đạt (nền đối chứng cho các ca dưới)", () => {
      expect(bad({})).toEqual([]);
    });

    it("số người tối thiểu: đúng 4 và đúng 8 ĐẠT; 3 và 9 vi phạm", () => {
      expect(bad({ minPlayers: 4 })).toEqual([]);
      expect(bad({ minPlayers: 8 })).toEqual([]);
      expect(bad({ minPlayers: 3 })).toHaveLength(1);
      expect(bad({ minPlayers: 9 })).toHaveLength(1);
    });

    it("hạ quá nhanh: chỉ xét đội ĐÔNG NHẤT: đúng 3 phút đạt, 2,99 vi phạm; đội nhỏ hạ nhanh thì không sao", () => {
      expect(bad({ dodgeMinutes: { 5: 0.5, 20: 0.5, 50: 3 } })).toEqual([]);
      expect(bad({ dodgeMinutes: { 5: 40, 20: 10, 50: 2.99 } })).toHaveLength(1);
    });

    it("thưởng tu vi của MỘT người trong đội điển hình: đúng 12 và đúng 25 phút săn ĐẠT; 11,99 và 25,01 vi phạm; chỉ xét đội điển hình", () => {
      expect(bad({ expEquivMinutes: eq10(12) })).toEqual([]);
      expect(bad({ expEquivMinutes: eq10(25) })).toEqual([]);
      expect(bad({ expEquivMinutes: eq10(11.99) })).toHaveLength(1);
      expect(bad({ expEquivMinutes: eq10(25.01) })).toHaveLength(1);
      expect(bad({ expEquivMinutes: { ...eq10(17), 5: 1, 20: 99, 50: 99 } })).toEqual([]);
    });

    it("không đo được DPS: vi phạm (không có cơ sở chọn hệ số)", () => {
      expect(bad({ dpsPerPlayer: null, minPlayers: null })).toHaveLength(1);
    });
  });
});
