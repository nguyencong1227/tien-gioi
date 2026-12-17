// Luật Vô Nhai Uyên cần bảng ngoài: bộ kiểm cấu trúc, trần thưởng ngày, ghi tầng thắng.
import { describe, expect, it } from "vitest";
import {
  TOWER_DAILY_FLOORS,
  TOWER_FLOORS,
  TOWER_FLOOR_NAMES,
  TOWER_MAX_MONSTERS,
  TOWER_MILESTONES,
  TOWER_NAME_MAX,
  TOWER_NPCS,
  TOWER_PLAN,
  TOWER_POOLS,
  TOWER_POOL_MIN,
  ITEMS,
  TOWER_MIN_REALM,
  TOWER_REWARD,
  TOWER_REWARD_COIN_MAX,
  dayKey,
  towerMilestoneProblems,
  towerNameProblems,
  towerNpcProblems,
  towerPlanProblems,
  towerRecordWin,
  towerRewardsLeft,
  towerViolations,
  SUMMON_ONLY_KINDS,
  type SoulTower,
  type TowerData,
  type TowerPlanEntry,
  type TowerPools,
} from "./index";

type Mut = Record<string, Record<string, Record<string, string[]>>>;
const clonePools = (): Mut => JSON.parse(JSON.stringify(TOWER_POOLS));
const cloneRewards = (): Record<string, Record<string, Record<string, unknown>>> =>
  JSON.parse(JSON.stringify(TOWER_REWARD));
const run = (p: Mut) => towerViolations({ pools: p as unknown as TowerPools });
const hasMsg = (bad: string[], needle: string) => bad.some((m) => m.includes(needle));

describe("towerViolations: bảng thật", () => {
  it("bảng quái + thưởng thật của T3 sạch", () => {
    expect(towerViolations()).toEqual([]);
  });

  it("TOWER_POOL_MIN = 3 (nâng từ 1 ở lát T3; áp cho ô không-trùm)", () => {
    expect(TOWER_POOL_MIN).toBe(3);
  });

  it("ô trum MIỄN mức tối thiểu: lau_la < 3 bị bắt, trum < 3 không bị bắt (đúng 1 boss vẫn sạch)", () => {
    // lau_la có 1 quái (< 3): bị bắt (mức áp cho vai không-trùm).
    const p = clonePools();
    p.cao.hoa.lau_la = ["huyet_anh"];
    expect(hasMsg(run(p), "pools.cao.hoa.lau_la: có 1 quái, cần >= 3")).toBe(true);
    // trum có 1 quái (< 3): KHÔNG bị bắt (miễn); bảng vẫn sạch vì thien_han_vuong là boss thật bậc 4.
    const q = clonePools();
    q.thap.kim.trum = ["thien_han_vuong"];
    expect(hasMsg(run(q), "có 1 quái, cần >= 3")).toBe(false);
    expect(towerViolations({ pools: q as unknown as TowerPools })).toEqual([]);
  });
});

describe("towerViolations: bắt từng kiểu sai của bảng quái", () => {
  it("ô rỗng", () => {
    const p = clonePools();
    p.thap.kim.lau_la = [];
    const bad = run(p);
    expect(hasMsg(bad, "pools.thap.kim.lau_la: có 0 quái")).toBe(true);
    expect(hasMsg(bad, "tầng 1: không dựng được")).toBe(true);
  });

  it("quái không có thật (kể cả khoá tụt prototype)", () => {
    for (const id of ["khong_co_quai_nay", "constructor", "__proto__", "toString"]) {
      const p = clonePools();
      p.thap.moc.lau_la = [id];
      expect(hasMsg(run(p), "không có thật"), id).toBe(true);
    }
  });

  it("quái sai bậc của dải", () => {
    const p = clonePools();
    p.thap.kim.lau_la = ["hac_phong_lang"]; // Hóa Thần trong dải Nguyên Anh
    expect(hasMsg(run(p), 'dải "thap" cần bậc 4')).toBe(true);
    const q = clonePools();
    q.cao.kim.lau_la = ["phong_nha"]; // Nguyên Anh trong dải Hóa Thần
    expect(hasMsg(run(q), 'dải "cao" cần bậc 5')).toBe(true);
    const r = clonePools();
    r.thap.kim.lau_la = ["tho"]; // Luyện Khí
    expect(hasMsg(run(r), "bậc 1")).toBe(true);
  });

  it("quái chỉ-triệu-hồi", () => {
    const p = clonePools();
    p.thap.kim.lau_la = [SUMMON_ONLY_KINDS[0]];
    expect(hasMsg(run(p), "chỉ-triệu-hồi")).toBe(true);
  });

  it("vai trum phải là trùm, vai khác không được là trùm", () => {
    const p = clonePools();
    p.thap.kim.trum = ["cot_tuong"];
    expect(hasMsg(run(p), "không phải trùm")).toBe(true);
    const q = clonePools();
    q.thap.kim.tinh_anh = ["thien_han_vuong"];
    expect(hasMsg(run(q), "chỉ dành cho vai trum")).toBe(true);
    const r = clonePools();
    r.cao.hoa.lau_la = ["lang_vuong"];
    expect(hasMsg(run(r), "chỉ dành cho vai trum")).toBe(true);
  });

  it("quái lặp trong một ô", () => {
    const p = clonePools();
    p.thap.kim.lau_la = ["phong_nha", "phong_nha"];
    expect(hasMsg(run(p), 'quái "phong_nha" lặp')).toBe(true);
  });

  it("thiếu dải / hệ / vai, hoặc khoá lạ", () => {
    const a = clonePools();
    delete a.cao;
    expect(hasMsg(run(a), 'thiếu dải "cao"')).toBe(true);
    const b = clonePools();
    delete b.thap.tho;
    expect(hasMsg(run(b), 'thiếu hệ "tho"')).toBe(true);
    const c = clonePools();
    delete (c.thap.kim as Record<string, unknown>).trum;
    expect(hasMsg(run(c), "pools.thap.kim.trum: thiếu ô")).toBe(true);
    const d = clonePools();
    (d as Record<string, unknown>).trung = {};
    expect(hasMsg(run(d), 'dải lạ "trung"')).toBe(true);
    const e = clonePools();
    (e.thap as Record<string, unknown>).bang = {};
    expect(hasMsg(run(e), 'hệ lạ "bang"')).toBe(true);
    const f = clonePools();
    (f.thap.kim as Record<string, unknown>).thu_linh = ["phong_nha"];
    expect(hasMsg(run(f), 'vai lạ "thu_linh"')).toBe(true);
  });

  it("ô là kiểu sai (chuỗi, null, object) coi như thiếu, không ném", () => {
    for (const cell of ["phong_nha", null, {}, 5]) {
      const p = clonePools() as unknown as Record<string, Record<string, Record<string, unknown>>>;
      p.thap.kim.lau_la = cell;
      expect(() => towerViolations({ pools: p as unknown as TowerPools })).not.toThrow();
      expect(
        hasMsg(
          towerViolations({ pools: p as unknown as TowerPools }),
          "pools.thap.kim.lau_la: thiếu ô",
        ),
      ).toBe(true);
    }
  });
});

describe("towerViolations: bảng thưởng", () => {
  const run2 = (r: unknown) => towerViolations({ rewards: r as TowerData["rewards"] });

  it("Linh thạch âm / không nguyên / quá trần / sai kiểu", () => {
    for (const coin of [-1, 1.5, TOWER_REWARD_COIN_MAX + 1, NaN, "100"]) {
      const r = cloneRewards();
      r.thap.lau_la.coin = coin;
      expect(hasMsg(run2(r), "thưởng thap.lau_la: Linh thạch"), String(coin)).toBe(true);
    }
  });

  it("vật phẩm lạ, qty và chance sai", () => {
    const r = cloneRewards();
    r.cao.trum.items = [
      { itemId: "khong_co", qty: 1, chance: 1 },
      { itemId: "tu_khi_dan", qty: 0, chance: 1 },
      { itemId: "tu_khi_dan", qty: 1, chance: 0 },
      { itemId: "tu_khi_dan", qty: 1, chance: 1.5 },
      { itemId: "constructor", qty: 1, chance: 1 },
    ];
    const bad = run2(r);
    expect(hasMsg(bad, 'vật phẩm "khong_co" không có thật')).toBe(true);
    expect(hasMsg(bad, 'vật phẩm "constructor" không có thật')).toBe(true);
    expect(hasMsg(bad, "qty phải nguyên >= 1")).toBe(true);
    expect(bad.filter((m) => m.includes("chance phải trong (0, 1]"))).toHaveLength(2);
  });

  it("vật phẩm hợp lệ được nhận", () => {
    const r = cloneRewards();
    r.cao.trum.items = [{ itemId: "tu_khi_dan", qty: 2, chance: 0.5 }];
    expect(run2(r)).toEqual([]);
  });

  it("đồ thưởng phải DÙNG ĐƯỢC ở bậc người vào tháp: đan hộ đạo của bậc thấp hơn TOWER_MIN_REALM bị báo (người ở tháp luôn từ Nguyên Anh)", () => {
    const r = cloneRewards();
    // Đột Phá Đan: `forRealm` 1 (đỉnh Luyện Khí), không bán được => rác với người Nguyên Anh+
    r.thap.tinh_anh.items = [{ itemId: "dot_pha_dan", qty: 1, chance: 0.15 }];
    const bad = run2(r);
    expect(hasMsg(bad, 'thưởng thap.tinh_anh: "dot_pha_dan" là đan hộ đạo bậc 1')).toBe(true);
    // đồ KHÔNG phải đan hộ đạo (status không `forRealm`, đan hồi, đan tu vi) thì qua
    const buff = ITEMS.find((i) => i.effect?.kind === "status" && i.effect.forRealm === undefined);
    r.thap.tinh_anh.items = [
      ...(buff ? [{ itemId: buff.id, qty: 1, chance: 0.1 }] : []),
      { itemId: "dai_hoi_huyet_dan", qty: 1, chance: 0.5 },
    ];
    expect(run2(r)).toEqual([]);
  });

  it("bảng thưởng THẬT: không đan hộ đạo bậc thấp (mọi đan hộ đạo hiện có đều forRealm < TOWER_MIN_REALM nên không đưa đan hộ đạo nào vào tháp)", () => {
    const guards = ITEMS.filter(
      (i) => i.effect?.kind === "status" && i.effect.forRealm !== undefined,
    );
    expect(guards.length).toBeGreaterThan(0);
    for (const g of guards)
      if (g.effect?.kind === "status" && (g.effect.forRealm ?? 0) < TOWER_MIN_REALM)
        for (const band of Object.values(TOWER_REWARD))
          for (const reward of Object.values(band))
            expect(
              reward.items.some((it) => it.itemId === g.id),
              g.id,
            ).toBe(false);
  });

  it("thiếu ô thưởng và dải lạ", () => {
    const r = cloneRewards();
    delete r.thap.trum;
    (r as Record<string, unknown>).trung = {};
    const bad = run2(r);
    expect(hasMsg(bad, "thưởng thap.trum: thiếu")).toBe(true);
    expect(hasMsg(bad, 'thưởng: dải lạ "trung"')).toBe(true);
    expect(() => run2({})).not.toThrow();
  });
});

describe("towerRewardsLeft", () => {
  const NOW = Date.UTC(2026, 11, 16, 5, 0, 0); // 12:00 giờ Việt Nam
  const TODAY = dayKey(NOW);

  it("chưa chơi / chưa có bộ đếm: đủ trần ngày", () => {
    expect(towerRewardsLeft(undefined, NOW)).toBe(TOWER_DAILY_FLOORS);
    expect(towerRewardsLeft({ best: 3 }, NOW)).toBe(TOWER_DAILY_FLOORS);
  });

  it("cùng ngày: trừ số đã dùng; bộ đếm ngày khác coi như chưa dùng", () => {
    expect(towerRewardsLeft({ best: 3, daily: { day: TODAY, floors: 4 } }, NOW)).toBe(6);
    expect(towerRewardsLeft({ best: 3, daily: { day: TODAY, floors: 10 } }, NOW)).toBe(0);
    expect(towerRewardsLeft({ best: 3, daily: { day: "2020-01-01", floors: 10 } }, NOW)).toBe(10);
  });

  it("đổi ngày theo giờ Việt Nam (UTC+7), không theo UTC", () => {
    const t: SoulTower = { best: 3, daily: { day: "2026-12-16", floors: 10 } };
    expect(towerRewardsLeft(t, Date.UTC(2026, 11, 16, 16, 59, 59))).toBe(0); // 23:59:59 VN
    expect(towerRewardsLeft(t, Date.UTC(2026, 11, 16, 17, 0, 0))).toBe(10); // 00:00 ngày 17 VN
  });

  it("bộ đếm vượt trần / âm / thập phân không làm lượt còn lại âm hay lớn hơn trần", () => {
    expect(towerRewardsLeft({ best: 1, daily: { day: TODAY, floors: 99 } }, NOW)).toBe(0);
    expect(towerRewardsLeft({ best: 1, daily: { day: TODAY, floors: -5 } }, NOW)).toBe(10);
    expect(towerRewardsLeft({ best: 1, daily: { day: TODAY, floors: 2.9 } }, NOW)).toBe(8);
    expect(towerRewardsLeft({ best: 1, daily: { day: TODAY, floors: NaN } }, NOW)).toBe(10);
  });

  it("giờ không hữu hạn -> 0 (không thưởng), không ném", () => {
    for (const now of [
      NaN,
      Infinity,
      -Infinity,
      "1" as unknown as number,
      undefined as unknown as number,
    ])
      expect(towerRewardsLeft(undefined, now)).toBe(0);
  });
});

describe("towerRecordWin", () => {
  const NOW = Date.UTC(2026, 11, 16, 5, 0, 0);
  const TODAY = dayKey(NOW);

  it("thắng tầng 1 lần đầu: best 1, first, tính thưởng, bộ đếm 1", () => {
    expect(towerRecordWin(undefined, 1, NOW)).toEqual({
      tower: { best: 1, daily: { day: TODAY, floors: 1 } },
      first: true,
      rewarded: true,
    });
  });

  it("thắng lại tầng đã qua: không phải lần đầu, best giữ, vẫn đếm thưởng ngày", () => {
    const t: SoulTower = { best: 5, daily: { day: TODAY, floors: 2 } };
    expect(towerRecordWin(t, 3, NOW)).toEqual({
      tower: { best: 5, daily: { day: TODAY, floors: 3 } },
      first: false,
      rewarded: true,
    });
    expect(towerRecordWin(t, 5, NOW)?.first).toBe(false);
  });

  it("tầng best + 1 là lần đầu và nâng best", () => {
    const w = towerRecordWin({ best: 5 }, 6, NOW);
    expect(w?.first).toBe(true);
    expect(w?.tower.best).toBe(6);
  });

  it("nhảy tầng (> best + 1) -> undefined, không ghi", () => {
    expect(towerRecordWin(undefined, 2, NOW)).toBeUndefined();
    expect(towerRecordWin({ best: 5 }, 7, NOW)).toBeUndefined();
    expect(towerRecordWin({ best: 40 }, 41, NOW)).toBeUndefined();
  });

  it("tầng 40 đã thắng rồi vẫn thắng lại được (best không vượt 40)", () => {
    const w = towerRecordWin({ best: TOWER_FLOORS }, TOWER_FLOORS, NOW);
    expect(w?.tower.best).toBe(TOWER_FLOORS);
    expect(w?.first).toBe(false);
  });

  it("hết lượt ngày: vẫn ghi tiến độ và first, nhưng rewarded false và bộ đếm không tăng", () => {
    const t: SoulTower = { best: 10, daily: { day: TODAY, floors: TOWER_DAILY_FLOORS } };
    const w = towerRecordWin(t, 11, NOW);
    expect(w).toEqual({
      tower: { best: 11, daily: { day: TODAY, floors: TOWER_DAILY_FLOORS } },
      first: true,
      rewarded: false,
    });
  });

  it("đúng 10 tầng được thưởng trong một ngày, tầng thứ 11 thì không", () => {
    let t: SoulTower | undefined;
    const rewarded: boolean[] = [];
    for (let i = 0; i < 12; i++) {
      const w = towerRecordWin(t, (t?.best ?? 0) + 1, NOW);
      expect(w).toBeDefined();
      rewarded.push(w!.rewarded);
      t = w!.tower;
    }
    expect(rewarded.filter(Boolean)).toHaveLength(TOWER_DAILY_FLOORS);
    expect(rewarded.slice(0, 10).every(Boolean)).toBe(true);
    expect(rewarded.slice(10)).toEqual([false, false]);
    expect(t?.best).toBe(12);
  });

  it("sang ngày mới: bộ đếm đặt lại", () => {
    const t: SoulTower = { best: 10, daily: { day: "2026-12-15", floors: TOWER_DAILY_FLOORS } };
    const w = towerRecordWin(t, 4, NOW);
    expect(w?.rewarded).toBe(true);
    expect(w?.tower.daily).toEqual({ day: TODAY, floors: 1 });
  });

  it("THUẦN: không sửa đầu vào", () => {
    const t: SoulTower = { best: 5, daily: { day: TODAY, floors: 2 } };
    const snap = JSON.stringify(t);
    Object.freeze(t);
    Object.freeze(t.daily);
    towerRecordWin(t, 6, NOW);
    expect(JSON.stringify(t)).toBe(snap);
  });

  it("đầu vào bậy -> undefined, không ném", () => {
    for (const floor of [0, 1.5, NaN, "1", null, undefined, {}, [], -1])
      expect(towerRecordWin(undefined, floor, NOW), String(floor)).toBeUndefined();
    for (const now of [NaN, Infinity, undefined as unknown as number])
      expect(towerRecordWin(undefined, 1, now)).toBeUndefined();
  });
});

describe("towerNameProblems", () => {
  it("tên thật sạch", () => {
    expect(towerNameProblems()).toEqual([]);
    expect(towerNameProblems(TOWER_FLOOR_NAMES, TOWER_FLOORS)).toEqual([]);
  });

  it("thiếu / thừa tên so với số tầng", () => {
    expect(hasMsg(towerNameProblems(TOWER_FLOOR_NAMES.slice(1)), "có 39, cần 40")).toBe(true);
    expect(hasMsg(towerNameProblems([...TOWER_FLOOR_NAMES, "Thêm"]), "có 41, cần 40")).toBe(true);
  });

  it("tên rỗng, toàn khoảng trắng, thừa khoảng trắng, sai kiểu", () => {
    for (const bad of ["", "   ", " Tầng", "Tầng ", 5, null, undefined, {}]) {
      const names = [...TOWER_FLOOR_NAMES];
      names[3] = bad as string;
      expect(hasMsg(towerNameProblems(names), "tên tầng 4: rỗng, sai kiểu"), String(bad)).toBe(
        true,
      );
    }
  });

  it("tên quá dài", () => {
    const names = [...TOWER_FLOOR_NAMES];
    names[0] = "A".repeat(TOWER_NAME_MAX + 1);
    expect(hasMsg(towerNameProblems(names), `dài quá ${TOWER_NAME_MAX}`)).toBe(true);
    names[0] = "A".repeat(TOWER_NAME_MAX); // đúng trần thì được
    expect(hasMsg(towerNameProblems(names), "dài quá")).toBe(false);
  });

  it("chữ Hán, Nhật, Hàn", () => {
    for (const bad of ["\u8352\u91CE", "\u3072\u3089\u304C\u306A", "\uD55C\uAD6D"]) {
      const names = [...TOWER_FLOOR_NAMES];
      names[7] = bad;
      expect(hasMsg(towerNameProblems(names), "tên tầng 8: có chữ Hán"), bad).toBe(true);
    }
  });

  it("tên trùng", () => {
    const names = [...TOWER_FLOOR_NAMES];
    names[9] = names[2];
    expect(hasMsg(towerNameProblems(names), "tên tầng 10: tên trùng")).toBe(true);
  });
});

describe("towerPlanProblems", () => {
  const plan = (...rows: [string, number][][]) =>
    rows.map((r) =>
      r.map(([role, count]) => ({ role, count })),
    ) as unknown as (readonly TowerPlanEntry[])[];
  const good = () => TOWER_PLAN.map((p) => p.map((e) => ({ ...e })));

  it("kế hoạch thật sạch", () => {
    expect(towerPlanProblems()).toEqual([]);
  });

  it("sai số tầng của đoạn", () => {
    expect(hasMsg(towerPlanProblems(good().slice(1)), "có 4 tầng, cần 5")).toBe(true);
    expect(hasMsg(towerPlanProblems([...good(), good()[0]]), "có 6 tầng, cần 5")).toBe(true);
  });

  it("tầng rỗng, vai lạ, vai lặp, số con sai", () => {
    const rows = good();
    rows[0] = [];
    expect(hasMsg(towerPlanProblems(rows), "tầng 1: rỗng")).toBe(true);
    expect(
      hasMsg(
        towerPlanProblems(
          plan(
            [["thu_linh", 2]],
            [["lau_la", 1]],
            [["lau_la", 1]],
            [["lau_la", 1]],
            [["lau_la", 1]],
          ),
        ),
        'vai lạ "thu_linh"',
      ),
    ).toBe(true);
    expect(
      hasMsg(
        towerPlanProblems(
          plan(
            [
              ["lau_la", 2],
              ["lau_la", 3],
            ],
            [["lau_la", 1]],
            [["lau_la", 1]],
            [["lau_la", 1]],
            [["lau_la", 1]],
          ),
        ),
        'vai "lau_la" lặp',
      ),
    ).toBe(true);
    for (const count of [0, -1, 1.5, NaN]) {
      const r = good();
      r[1][0] = { role: "lau_la", count };
      expect(hasMsg(towerPlanProblems(r), "tầng 2: số con phải nguyên >= 1"), String(count)).toBe(
        true,
      );
    }
  });

  it("tổng quái một tầng vượt ngân sách tick", () => {
    const r = good();
    r[2] = [
      { role: "tinh_anh", count: TOWER_MAX_MONSTERS },
      { role: "lau_la", count: 1 },
    ];
    expect(hasMsg(towerPlanProblems(r), `tầng 3: ${TOWER_MAX_MONSTERS + 1} quái, vượt`)).toBe(true);
    r[2] = [{ role: "tinh_anh", count: TOWER_MAX_MONSTERS }]; // đúng trần thì được
    expect(hasMsg(towerPlanProblems(r), "vượt")).toBe(false);
  });
});

describe("towerMilestoneProblems", () => {
  it("mốc thật sạch", () => {
    expect(towerMilestoneProblems()).toEqual([]);
    expect(towerMilestoneProblems(TOWER_MILESTONES)).toEqual([]);
  });

  it("mốc không tăng dần, trùng, ngoài khoảng, sai kiểu", () => {
    for (const bad of [[10, 10], [20, 10], [0], [41], [1.5], ["10"], [10, NaN]])
      expect(towerMilestoneProblems(bad).length, JSON.stringify(bad)).toBeGreaterThan(0);
    expect(towerMilestoneProblems([1, 40])).toEqual([]);
    expect(towerMilestoneProblems([])).toEqual([]);
  });
});

describe("towerNpcProblems", () => {
  it("bảng thật sạch (E thêm NPC Thủ Môn `vo_nhai` ở lát T4, #2055)", () => {
    expect(TOWER_NPCS).toEqual(["vo_nhai"]);
    expect(towerNpcProblems()).toEqual([]);
    expect(towerNpcProblems([])).toEqual([]);
  });

  it("id có thật thì sạch; không có thật, khoá prototype, sai kiểu, trùng thì báo", () => {
    expect(towerNpcProblems(["truong_tran"])).toEqual([]);
    for (const id of ["khong_co_npc", "constructor", "__proto__", "toString", 5, null, undefined]) {
      const bad = towerNpcProblems([id]);
      expect(bad.length, String(id)).toBe(1);
      expect(bad[0]).toContain("không có trong NPCS");
    }
    expect(
      hasMsg(towerNpcProblems(["truong_tran", "truong_tran"]), 'NPC Thủ Môn "truong_tran": trùng'),
    ).toBe(true);
  });
});

describe("towerViolations: tổng gộp đủ sáu bộ con (tiêm sai vào từng bộ)", () => {
  it("không tham số = bảng thật, sạch", () => {
    expect(towerViolations()).toEqual([]);
    expect(towerViolations({})).toEqual([]);
  });

  it("mỗi trường của data được chuyển đúng tới bộ con của nó", () => {
    const names = [...TOWER_FLOOR_NAMES];
    names[0] = "";
    expect(hasMsg(towerViolations({ names }), "tên tầng 1:")).toBe(true);
    expect(hasMsg(towerViolations({ plans: [] }), "TOWER_PLAN: có 0 tầng")).toBe(true);
    expect(hasMsg(towerViolations({ milestones: [10, 5] }), "TOWER_MILESTONES")).toBe(true);
    expect(hasMsg(towerViolations({ npcs: ["khong_co_npc"] }), "NPC Thủ Môn")).toBe(true);
    expect(hasMsg(towerViolations({ pools: {} as TowerPools }), "pools: thiếu dải")).toBe(true);
    expect(hasMsg(towerViolations({ rewards: {} }), "thưởng thap.lau_la: thiếu")).toBe(true);
  });

  it("lỗi của các bộ con cộng dồn (không bộ nào che bộ nào)", () => {
    const names = [...TOWER_FLOOR_NAMES];
    names[0] = "";
    const bad = towerViolations({ names, plans: [], milestones: [0], npcs: ["x_x"], rewards: {} });
    for (const part of ["tên tầng 1", "TOWER_PLAN", "TOWER_MILESTONES", "NPC Thủ Môn", "thưởng"])
      expect(hasMsg(bad, part), part).toBe(true);
  });
});

describe("bộ kiểm trả lỗi chứ KHÔNG ném khi dữ liệu hỏng cấu trúc (nit của B ở #2052)", () => {
  // KHÔNG có `undefined`: tham số `undefined` nghĩa là "dùng bảng thật" (giá trị mặc định)
  const JUNK: unknown[] = [null, 5, "x", true, [], [null], [5], () => 1];

  it("pools: gốc / dải / hệ không phải đối tượng", () => {
    for (const j of JUNK) {
      expect(() => towerViolations({ pools: j as TowerPools }), `gốc ${String(j)}`).not.toThrow();
      expect(
        towerViolations({ pools: j as TowerPools }).length,
        `gốc ${String(j)}`,
      ).toBeGreaterThan(0);
      const band = { thap: j, cao: j } as unknown as TowerPools;
      expect(() => towerViolations({ pools: band }), `dải ${String(j)}`).not.toThrow();
      expect(towerViolations({ pools: band }).length).toBeGreaterThan(0);
      const el = { thap: { kim: j }, cao: { kim: j } } as unknown as TowerPools;
      expect(() => towerViolations({ pools: el }), `hệ ${String(j)}`).not.toThrow();
      expect(
        hasMsg(towerViolations({ pools: el }), "pools.thap.kim: phải là đối tượng") ||
          Array.isArray(j),
      ).toBe(true);
    }
    expect(
      hasMsg(towerViolations({ pools: null as unknown as TowerPools }), "pools: phải là đối tượng"),
    ).toBe(true);
    expect(
      hasMsg(
        towerViolations({ pools: { thap: null, cao: {} } as unknown as TowerPools }),
        "pools.thap: phải là đối tượng",
      ),
    ).toBe(true);
    expect(
      hasMsg(
        towerViolations({ pools: { thap: { kim: null } } as unknown as TowerPools }),
        "pools.thap.kim: phải là đối tượng",
      ),
    ).toBe(true);
  });

  it("rewards: gốc / dải / ô / items / mục thưởng hỏng", () => {
    for (const j of JUNK) {
      expect(
        () => towerViolations({ rewards: j as TowerData["rewards"] }),
        String(j),
      ).not.toThrow();
      expect(towerViolations({ rewards: j as TowerData["rewards"] }).length).toBeGreaterThan(0);
      const band = { thap: j, cao: j } as unknown as TowerData["rewards"];
      expect(() => towerViolations({ rewards: band }), String(j)).not.toThrow();
      const cell = { thap: { lau_la: j }, cao: { lau_la: j } } as unknown as TowerData["rewards"];
      expect(() => towerViolations({ rewards: cell }), String(j)).not.toThrow();
      const items = { thap: { lau_la: { coin: 1, items: j } } } as unknown as TowerData["rewards"];
      expect(() => towerViolations({ rewards: items }), String(j)).not.toThrow();
      const one = { thap: { lau_la: { coin: 1, items: [j] } } } as unknown as TowerData["rewards"];
      expect(() => towerViolations({ rewards: one }), String(j)).not.toThrow();
    }
    expect(
      hasMsg(
        towerViolations({ rewards: null as unknown as TowerData["rewards"] }),
        "thưởng: phải là đối tượng",
      ),
    ).toBe(true);
    const noItems = { thap: { lau_la: { coin: 1 } } } as unknown as TowerData["rewards"];
    expect(
      hasMsg(towerViolations({ rewards: noItems }), "thưởng thap.lau_la: items phải là danh sách"),
    ).toBe(true);
    const badItem = {
      thap: { lau_la: { coin: 1, items: [null] } },
    } as unknown as TowerData["rewards"];
    expect(hasMsg(towerViolations({ rewards: badItem }), "mục thưởng phải là đối tượng")).toBe(
      true,
    );
  });

  it("plans: tầng không phải danh sách, mục không phải đối tượng", () => {
    for (const j of JUNK) {
      expect(() => towerViolations({ plans: [j, j, j, j, j] as never }), String(j)).not.toThrow();
      expect(() => towerViolations({ plans: [[j]] as never }), String(j)).not.toThrow();
    }
    expect(
      hasMsg(
        towerViolations({ plans: [null, [], [], [], []] as never }),
        "TOWER_PLAN tầng 1: phải là danh sách",
      ),
    ).toBe(true);
    expect(
      hasMsg(
        towerViolations({ plans: [[null], [], [], [], []] as never }),
        "TOWER_PLAN tầng 1: mục phải là đối tượng",
      ),
    ).toBe(true);
  });

  it("names / milestones / npcs: không ném với phần tử rác", () => {
    expect(() => towerViolations({ names: JUNK, milestones: JUNK, npcs: JUNK })).not.toThrow();
    expect(towerViolations({ names: JUNK, milestones: JUNK, npcs: JUNK }).length).toBeGreaterThan(
      0,
    );
  });
});
