// Cân bằng Vô Nhai Uyên: mô phỏng đúng cơ chế (tất định, dùng mã thật), cổng của thiết kế mục 6 và công thức giá trị tầng.
import { describe, expect, it } from "vitest";
import {
  MONSTERS,
  TOWER_FLOORS,
  TOWER_REWARD,
  monsterRealmOf,
  sellPrice,
  towerFloorOf,
} from "@tien-gioi/shared";
import { expectedBookValue, monsterEconomy } from "./simulate";
import {
  ASSUME_THAP,
  THAP_SAMPLE_FLOORS,
  fightFloor,
  floorValue,
  huntCoinPerMin,
  renderThapBalance,
  summarizeFloor,
  type FloorSummary,
} from "./thap";

describe("fightFloor / summarizeFloor (mô phỏng bằng mã server thật)", () => {
  it("tất định: cùng tầng, đội, bậc, hạt giống cho cùng kết quả", () => {
    const level = ASSUME_THAP.levels.thap;
    expect(fightFloor(4, 3, level, 7)).toEqual(fightFloor(4, 3, level, 7));
    const a = summarizeFloor(25, 2);
    const b = summarizeFloor(25, 2);
    expect(a).toEqual(b);
  });

  it("đội thắng tầng thì có thời gian dương và không quá hạn tầng; tầng dựng đúng loại / mục tiêu", () => {
    for (const n of THAP_SAMPLE_FLOORS) {
      const s = summarizeFloor(n, 4, 1);
      const f = towerFloorOf(n)!;
      expect(s.floor.n).toBe(n);
      expect(s.winRate, `tầng ${n}`).toBe(1);
      expect(s.simSeconds).toBeGreaterThan(0);
      expect(s.simSeconds!).toBeLessThan(f.timeMs / 1000);
      expect(s.realMinutes).toBeGreaterThan(0);
    }
  });

  it("đội QUÁ YẾU (Luyện Khí) ở tầng dải cao thua nhanh: quái đánh thật (có người chết), kết thúc sớm trước hạn tầng, không coi là thắng", () => {
    const f = towerFloorOf(25)!;
    const r = fightFloor(25, 1, { realm: 1, tier: 0 }, 1);
    expect(r.cleared).toBe(false);
    expect(r.deaths).toBe(1);
    expect(r.seconds).toBeLessThan(f.timeMs / 1000); // thua vì hết người, không chạy tới giới hạn 1800 giây của vòng mô phỏng
  });

  it("một người ở dải cao yếu hơn đội đông: không thắng nhanh hơn đội 4 người", () => {
    const solo = summarizeFloor(22, 1, 1);
    const four = summarizeFloor(22, 4, 1);
    expect(four.winRate).toBeGreaterThanOrEqual(solo.winRate);
    if (solo.simSeconds !== null) expect(four.simSeconds!).toBeLessThanOrEqual(solo.simSeconds);
  });
});

describe("cổng cân bằng của bảng tháp (mục tiêu của thiết kế mục 6)", () => {
  const four: FloorSummary[] = Array.from({ length: TOWER_FLOORS }, (_, i) =>
    summarizeFloor(i + 1, 4, 1),
  );

  it("đội 4 người ở đúng bậc thắng MỌI tầng và không ai chết (tháp phải làm được)", () => {
    const bad = four.filter((s) => s.winRate < 1 || s.deathsPerRun > 0).map((s) => s.floor.n);
    expect(bad).toEqual([]);
  });

  it("thu nhập / phút của mọi tầng KHÔNG vượt săn quái tốt nhất cùng bậc quá maxRatio (đội 4 người: ca nhanh nhất)", () => {
    for (const s of four) {
      const v = floorValue(s)!;
      expect(v, `tầng ${s.floor.n}`).not.toBeNull();
      expect(v.ratio, `tầng ${s.floor.n}`).toBeLessThanOrEqual(ASSUME_THAP.maxRatio);
    }
  });
});

describe("floorValue / huntCoinPerMin (công thức)", () => {
  const fake = (n: number, realMinutes: number, potionsPerRun: number): FloorSummary => ({
    floor: towerFloorOf(n)!,
    party: 3,
    runs: 1,
    winRate: 1,
    simSeconds: 60,
    realMinutes,
    deathsPerRun: 0,
    potionsPerRun,
  });

  it("không thắng được thì không có giá trị", () => {
    expect(floorValue({ ...fake(2, 1, 0), simSeconds: null, realMinutes: null })).toBeNull();
  });

  it("Linh thạch ròng = thưởng + giá bán đồ thưởng kỳ vọng − đan đã uống; tỉ số = (ròng / phút) / (săn / phút)", () => {
    const f = towerFloorOf(2)!;
    const reward = TOWER_REWARD[f.band][f.kind];
    // Bảng thật (T3) có đồ thưởng; giá trị tiền của chúng = tổng (chance × qty × giá bán) — xem `floorValue`.
    const itemsEv = reward.items.reduce((a, i) => a + i.chance * i.qty * sellPrice(i.itemId), 0);
    const v0 = floorValue(fake(2, 2, 0))!;
    expect(v0.coinNet).toBe(reward.coin + itemsEv);
    expect(v0.coinPerMin).toBeCloseTo((reward.coin + itemsEv) / 2, 6);
    expect(v0.ratio).toBeCloseTo(v0.coinPerMin / v0.huntPerMin, 9);
    const v1 = floorValue(fake(2, 2, 4))!;
    expect(v1.coinNet).toBeLessThan(v0.coinNet); // uống đan thì ròng thấp hơn
    // cùng thưởng, thời gian dài gấp đôi thì thu nhập / phút giảm một nửa
    expect(floorValue(fake(2, 4, 0))!.coinPerMin).toBeCloseTo(v0.coinPerMin / 2, 6);
  });

  it("săn tốt nhất = quái THƯỜNG đúng bậc, trừ sách chiêu (kiểm độc lập bằng cách tính lại từ đầu)", () => {
    for (const [realm, tier] of [
      [4, 4],
      [5, 4],
    ] as const) {
      let best = 0;
      let bestWithBooks = 0;
      let anyBook = false;
      for (const m of MONSTERS) {
        if (m.boss || monsterRealmOf(m.id) !== realm) continue;
        const e = monsterEconomy(m, realm, tier);
        if (!e) continue;
        const books = e.killsPerHour * expectedBookValue(m.id);
        if (books > 0) anyBook = true;
        best = Math.max(best, (e.totalCoinPerHour - books) / 60);
        bestWithBooks = Math.max(bestWithBooks, e.totalCoinPerHour / 60);
      }
      expect(huntCoinPerMin(realm, tier)).toBeCloseTo(best, 9);
      if (anyBook) expect(huntCoinPerMin(realm, tier)).toBeLessThan(bestWithBooks);
    }
  });

  it("săn tốt nhất ở dải cao nhiều hơn dải thấp (Hóa Thần > Nguyên Anh)", () => {
    const lo = huntCoinPerMin(ASSUME_THAP.levels.thap.realm, ASSUME_THAP.levels.thap.tier);
    const hi = huntCoinPerMin(ASSUME_THAP.levels.cao.realm, ASSUME_THAP.levels.cao.tier);
    expect(lo).toBeGreaterThan(0);
    expect(hi).toBeGreaterThan(lo);
  });
});

describe("renderThapBalance", () => {
  it("sinh đoạn Markdown đủ 40 hàng tầng và các phần chính", () => {
    const md = renderThapBalance();
    expect(md).toContain("## Vô Nhai Uyên");
    expect(md).toContain("### 1. Bốn mươi tầng");
    expect(md).toContain("### 2. Cỡ đội");
    expect(md).toContain("### 3. Đội 4 người");
    const rows = md.split("\n").filter((l) => /^\| \d+ \| /.test(l));
    // 40 hàng của bảng 1 + 6 hàng tầng đại diện của bảng 2 (định dạng "| n (loại, hệ) |" không khớp mẫu trên)
    expect(rows).toHaveLength(40);
  });
});
