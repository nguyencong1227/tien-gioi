// Cân bằng trùm trên DỮ LIỆU THẬT (T5 #874): bất biến + hàm đo của `trum.ts`. Dữ liệu thật phải sạch; mỗi luật có một trùm GIẢ chứng minh nó đỏ khi bị phá.
import { describe, expect, it } from "vitest";
import {
  BOSSES,
  MONSTER_BY_ID,
  MONSTER_REALM,
  bossViolations,
  type BossDef,
} from "@tien-gioi/shared";
import {
  ASSUME_BOSS,
  BOSS_PLAYER_STEP,
  bossBalanceViolations,
  bossStep,
  dodgeSummary,
  fightBossMoves,
  hitFractions,
  renderBossBalanceSteps,
  summarizeBossFights,
} from "./trum";

const MANG = BOSSES.find((b) => b.kind === "mang")!;

/** Trùm giả: một chiêu `circleAt` (vòng tròn rơi vào người), số liệu chỉnh được. */
function fakeBoss(over: {
  dmgMult?: number;
  r?: number;
  telegraphMs?: number;
  atkMult?: number;
}): BossDef {
  return {
    kind: "mang",
    maxAdds: 0,
    abilities: [
      {
        id: "vong",
        name: "Vòng thử",
        shape: { t: "circleAt", at: "target", r: over.r ?? 60 },
        telegraphMs: over.telegraphMs ?? 1000,
        recoverMs: 600,
        cooldownMs: 2500,
        weight: 1,
        dmgMult: over.dmgMult ?? 1,
      },
    ],
    phases: [
      {
        id: "p0",
        fromHp: 1,
        speedMult: 1,
        atkMult: over.atkMult ?? 1,
        cdMult: 1,
        castGapMs: 800,
        abilities: ["vong"],
      },
    ],
  };
}

/**
 * Hạn tường minh cho bốn ca chạy mô phỏng trên dữ liệu THẬT (#1215). Đo 22/11 trên máy dev: 0,65 / 0,76 / 1,6 giây (hạn mặc định 15 giây của `vitest.config.ts`, nên dư ~9 lần); số ca
 * và số bầy tăng theo dữ liệu D / E / G, còn CI chậm 2-3 lần và cả bộ chạy song song nên ca nặng nhất có thể phình lên vài lần. Hạn dài chỉ làm test CHẬM-NHƯNG-ĐÚNG khỏi đỏ,
 * không che lỗi: kết quả sai vẫn đỏ ngay (khẳng định, không phải thời gian).
 *
 * Bump 60s -> 120s (lượt F, #2031): `renderBossBalance()` — ca "báo cáo sinh từ dữ liệu thật: ...không NaN / VI PHẠM" — ĐỎ TIMEOUT trên CI song song của H (do-test-chap-chon
 * --mode=parallel, 20/12: durationMs 63-83 s > hạn 60 s; tmp/flaky-h-parallel.json). Mô phỏng `fightBossMoves` TẤT ĐỊNH theo hạt giống -> giá trị KHÔNG đổi theo tải, chỉ TỐC ĐỘ
 * wall-clock phình dưới contention (nhiều dev chạy vitest song song); nên đây là flake THỜI GIAN, KHÔNG phải lỗi cân bằng (KHÔNG mở issue dev-a). 120s dư ~45% trên max đo được (83s),
 * vẫn thấp đủ để bẫy real hang (vòng lặp vô hạn vẫn đỏ ở 120s). Dữ liệu D / E / G tiếp tục thêm trùm -> ca này còn phình, hạn dài là chỗ đệm an toàn.
 */
const DATA_TEST_TIMEOUT_MS = 120_000;

/** Báo cáo trùm: sinh MỘT lần cho mọi ca, nhường vòng sự kiện sau mỗi trùm (#3104, hai nhịp như `vitest.yield.ts`). */
let report: Promise<string> | undefined;
const bossReport = () =>
  (report ??= (async () => {
    const steps = renderBossBalanceSteps();
    for (;;) {
      const r = steps.next();
      if (r.done) return r.value;
      await new Promise<void>((done) => setImmediate(() => setImmediate(done)));
    }
  })());

describe("cân bằng trùm trên dữ liệu THẬT (BOSSES, T5 #874)", () => {
  it(
    "dữ liệu qua `bossViolations` (tiền đề) và qua `bossBalanceViolations` (mọi đòn <= 55% khí huyết, bot né hoàn hảo không bị trúng)",
    () => {
      expect(bossViolations()).toEqual([]);
      expect(bossBalanceViolations()).toEqual([]);
    },
    DATA_TEST_TIMEOUT_MS,
  );

  it(
    "mỗi trùm: có bậc đúng bậc, có chiêu sát thương, bot đứng yên bị trúng (đối chứng) còn bot né thì không",
    () => {
      for (const def of BOSSES) {
        const st = bossStep(def);
        expect(st.step, def.kind).toBe(
          BOSS_PLAYER_STEP[def.kind] ?? MONSTER_BY_ID[def.kind]!.level,
        );
        expect(hitFractions(def).length, def.kind).toBeGreaterThan(0);
        const d = dodgeSummary(def);
        expect(d.casts, def.kind).toBeGreaterThan(0);
        expect(d.dodgeHits, def.kind).toBe(0);
        expect(d.standHits, def.kind).toBeGreaterThan(0);
      }
    },
    DATA_TEST_TIMEOUT_MS,
  );

  it(
    "báo cáo sinh từ dữ liệu thật: nêu từng trùm, đủ cỡ đội, không NaN / Infinity / undefined, không dòng VI PHẠM",
    async () => {
      const md = await bossReport();
      for (const def of BOSSES) expect(md).toContain(MONSTER_BY_ID[def.kind]!.name);
      for (const n of ASSUME_BOSS.parties) expect(md).toContain(n === 1 ? "1 người" : `${n} người`);
      expect(md).not.toMatch(/NaN|Infinity|undefined/);
      expect(md).not.toContain("VI PHẠM");
      expect(md).toContain("**Không vi phạm bất biến nào**");
    },
    DATA_TEST_TIMEOUT_MS,
  );
});

// #2555: thiếu mục thì `bossStep` rơi về `level`, mà `level` từ Nguyên Anh trở lên cao hơn bậc người đi đánh (U Hùng Vương từng bị đo ở bước 22 thay vì 18).
describe("bậc đo của trùm Nguyên Anh trở lên (#2555)", () => {
  it("mọi trùm có MONSTER_REALM (thiếu thì ca dưới bỏ lọt trùm đó)", () => {
    for (const d of BOSSES) expect(MONSTER_REALM[d.kind], d.kind).toBeDefined();
  });

  it("trùm bậc 4 trở lên khai BOSS_PLAYER_STEP, đúng cảnh giới của trùm", () => {
    for (const d of BOSSES) {
      const realm = MONSTER_REALM[d.kind]!;
      if (realm < 4) continue;
      expect(BOSS_PLAYER_STEP[d.kind], d.kind).toBeDefined();
      expect(bossStep(d).realm, d.kind).toBe(realm);
    }
  });
});

describe("hàm đo", () => {
  it("bậc đúng bậc: Xích Mãng = Trúc Cơ cuối (12), Hắc Giao = Kim Đan cuối (15), Thiên Hàn Vương = Nguyên Anh cuối (18), Yêu Vương = ngưỡng vào bí cảnh; loài ngoài bảng lấy `level`", () => {
    expect(bossStep(MANG).step).toBe(12);
    expect(BOSS_PLAYER_STEP.hac_giao).toBe(15);
    expect(BOSS_PLAYER_STEP.thien_han_vuong).toBe(18);
    expect(BOSS_PLAYER_STEP.yeu_vuong).toBe(9);
    const other = { ...MANG, kind: "doc_thiem" } as BossDef; // ngoài bảng: lấy level của loài
    expect(bossStep(other).step).toBe(MONSTER_BY_ID.doc_thiem!.level);
  });

  it("hitFractions: đúng công thức `round(atk x hệ số giai đoạn x dmgMult)` / khí huyết tối đa; lấy hệ số công LỚN NHẤT (kể cả cuồng nộ)", () => {
    const atk = MONSTER_BY_ID.mang!.atk;
    const plain = hitFractions(fakeBoss({ dmgMult: 1, atkMult: 1 }))[0]!;
    expect(plain.dmg).toBe(Math.round(atk));
    const x2 = hitFractions(fakeBoss({ dmgMult: 1, atkMult: 2 }))[0]!;
    expect(x2.dmg).toBe(Math.round(atk * 2));
    expect(x2.fraction).toBeCloseTo(2 * plain.fraction, 5);
    const enr = fakeBoss({ dmgMult: 1, atkMult: 1 });
    enr.enrage = { afterMs: 60_000, atkMult: 1.5, speedMult: 1, cdMult: 1 };
    expect(hitFractions(enr)[0]!.dmg).toBe(Math.round(atk * 1.5));
  });

  it("chiêu không sát thương (dmgMult 0: triệu hồi / giáp) không tính vào tỉ lệ mỗi đòn", () => {
    const d = fakeBoss({ dmgMult: 0 });
    expect(hitFractions(d)).toEqual([]);
  });

  it("fightBossMoves: tất định theo hạt giống; đông người không hạ chậm hơn; có đếm chiêu trùm đã vận", () => {
    const a = fightBossMoves(MANG, 4, 3);
    const b = fightBossMoves(MANG, 4, 3);
    expect(b).toEqual(a);
    expect(a.killed).toBe(true);
    expect(a.casts).toBeGreaterThanOrEqual(0);
    const two = summarizeBossFights(MANG, 2, 4);
    const four = summarizeBossFights(MANG, 4, 4);
    expect(two.simSeconds).not.toBeNull();
    expect(four.simSeconds!).toBeLessThanOrEqual(two.simSeconds!);
    expect(two.realMinutes!).toBeGreaterThan(two.simSeconds! / 60); // quy ra thời gian thật chia cho uptime < 1
  });
});

describe("đo hồi máu cắt được (#1606)", () => {
  const TLV = BOSSES.find((b) => b.kind === "thien_lang_vuong")!;
  const LM = BOSSES.find((b) => b.kind === "huyet_hai_lao_ma")!;

  it("fightBossMoves đếm fx bossHeal: trùm không có chiêu hồi thì 0 / 0; trận tất định theo hạt giống", () => {
    const a = fightBossMoves(MANG, 2, 1);
    expect([a.healsDone, a.healsCut]).toEqual([0, 0]);
    const x = fightBossMoves(LM, 1, 1);
    const y = fightBossMoves(LM, 1, 1);
    expect([x.healsDone, x.healsCut]).toEqual([y.healsDone, y.healsCut]);
  });

  it("Huyết Hải Lão Ma đánh đơn: đội CẮT được hồi máu bằng đánh thường (>= 1 lần cắt mỗi trận trung bình), trùm không hồi được; Thiên Lang Vương đánh đôi (hai người): không hạ nổi và trùm HỒI được (cắt hiếm hơn hồi)", () => {
    const lm = summarizeBossFights(LM, 1);
    expect(lm.healsCutPerRun).toBeGreaterThanOrEqual(1);
    expect(lm.healsDonePerRun).toBe(0);
    // Thiên Lang Vương đo ở Hóa Thần Hậu kỳ (bước 21, `BOSS_PLAYER_STEP`; #1663 lát 7-B1): một người chết trước khi trùm vào giai đoạn hồi (dưới 60 %), nên lấy ĐÔI hai người
    const tlv = summarizeBossFights(TLV, 2);
    expect(tlv.healsDonePerRun).toBeGreaterThan(0);
    expect(tlv.healsCutPerRun).toBeLessThan(tlv.healsDonePerRun);
  });

  it("summarizeBossFights: số hồi / cắt MỖI TRẬN = trung bình đúng của fightBossMoves trên các hạt giống 1..runs (không lệch mẫu số)", () => {
    const runs = 3;
    let done = 0;
    let cut = 0;
    for (let i = 1; i <= runs; i++) {
      const f = fightBossMoves(LM, 1, i);
      done += f.healsDone;
      cut += f.healsCut;
    }
    const s = summarizeBossFights(LM, 1, runs);
    expect(s.healsDonePerRun).toBeCloseTo(done / runs, 10);
    expect(s.healsCutPerRun).toBeCloseTo(cut / runs, 10);
    expect(cut).toBeGreaterThan(0); // ca có nghĩa: mẫu số sai sẽ lệch
  });

  // Chạy RIÊNG ca này thì `bossReport()` phải mô phỏng cả bảng trùm (như hai ca dùng `DATA_TEST_TIMEOUT_MS` ở trên): ~4,6 s một mình nhưng ~16 s trên ca CI tải nặng (run 46386142974 ở main, đỏ vì hạn
  // mặc định 15 s), nên cùng hạn dữ liệu 60 s.
  it(
    "trùm không có chiêu hồi: số đo hồi máu 0; báo cáo có mục 4 liệt kê ĐÚNG ba trùm có chiêu hồi",
    async () => {
      const s = summarizeBossFights(MANG, 3, 2);
      expect([s.healsDonePerRun, s.healsCutPerRun]).toEqual([0, 0]);
      const doc = await bossReport();
      expect(doc).toContain('### 4. Hồi máu "cắt được"');
      const section = doc.slice(doc.indexOf('### 4. Hồi máu "cắt được"'));
      expect(section).toContain("| Thiên Lang Vương |");
      expect(section).toContain("| Huyết Hải Lão Ma |");
      expect(section).toContain("| Long Huyết Giao Vương |");
      expect(section).not.toContain("| Xích Mãng |");
      expect(section).not.toContain("| Giao Hoàng |"); // Giao Hoàng có giáp, không hồi máu
    },
    DATA_TEST_TIMEOUT_MS,
  );
});

describe("mỗi luật ĐỎ khi dữ liệu bị phá (trùm giả)", () => {
  it("một đòn quá nặng (> 55% khí huyết tối đa) bị bắt", () => {
    const v = bossBalanceViolations([fakeBoss({ dmgMult: 20 })]);
    expect(v.some((x) => x.includes("vong") && x.includes("khí huyết tối đa"))).toBe(true);
  });

  it("đòn vừa phải thì sạch", () => {
    expect(bossBalanceViolations([fakeBoss({ dmgMult: 0.5 })])).toEqual([]);
  });

  it("ranh giới 55%: ~49% sạch, ~56% vi phạm (khí huyết đúng bậc của Xích Mãng 1.147, công 140)", () => {
    // 140 x 4,0 = 560 = 48,8%; 140 x 4,6 = 644 = 56,1%
    expect(
      bossBalanceViolations([fakeBoss({ dmgMult: 4.0 })]).some((x) => x.includes("vong")),
    ).toBe(false);
    expect(
      bossBalanceViolations([fakeBoss({ dmgMult: 4.6 })]).some((x) => x.includes("vong")),
    ).toBe(true);
  });

  it("hệ số công LỚN NHẤT của các giai đoạn dùng chiêu được tính (giai đoạn sau nặng hơn thì chiêu bị bắt)", () => {
    const d = fakeBoss({ dmgMult: 3.5, atkMult: 1 }); // giai đoạn đầu 140 x 3,5 = 490 (43%): sạch
    d.phases.push({
      id: "p1",
      fromHp: 0.5,
      speedMult: 1,
      atkMult: 1.4, // giai đoạn sau 140 x 1,4 x 3,5 = 686 (60%): vi phạm
      cdMult: 1,
      castGapMs: 800,
      abilities: ["vong"],
    });
    const h = hitFractions(d)[0]!;
    expect(h.phase).toBe("p1");
    expect(h.dmg).toBe(Math.round(140 * 1.4 * 3.5));
    expect(bossBalanceViolations([d]).some((x) => x.includes("giai đoạn p1"))).toBe(true);
  });

  it("vùng quá rộng so với báo trước (bot né hoàn hảo KHÔNG thoát kịp) bị bắt, dù đòn nhẹ", () => {
    // r 400 px / 150 px/giây = 2,7 s > báo trước 0,9 s - phản xạ 0,4 s: né hoàn hảo cũng trúng
    const v = bossBalanceViolations([fakeBoss({ r: 400, telegraphMs: 900, dmgMult: 0.3 })]);
    expect(v.some((x) => x.includes("bot né hoàn hảo bị trúng"))).toBe(true);
  });
});
