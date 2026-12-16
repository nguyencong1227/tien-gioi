// Cân bằng Vô Nhai Uyên: mô phỏng đúng cơ chế (tất định, dùng mã thật), cổng của thiết kế mục 6 và công thức giá trị tầng.
import { describe, expect, it } from "vitest";
import { TOWER_FLOORS, TOWER_REWARD, towerFloorOf } from "@tien-gioi/shared";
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

  it("Linh thạch ròng = thưởng tầng - đan đã uống; tỉ số = (ròng / phút) / (săn / phút)", () => {
    const f = towerFloorOf(2)!;
    const reward = TOWER_REWARD[f.band][f.kind];
    const v0 = floorValue(fake(2, 2, 0))!;
    expect(v0.coinNet).toBe(reward.coin); // bảng mẫu chưa có đồ thưởng
    expect(v0.coinPerMin).toBeCloseTo(reward.coin / 2, 6);
    expect(v0.ratio).toBeCloseTo(v0.coinPerMin / v0.huntPerMin, 9);
    const v1 = floorValue(fake(2, 2, 4))!;
    expect(v1.coinNet).toBeLessThan(v0.coinNet); // uống đan thì ròng thấp hơn
    // cùng thưởng, thời gian dài gấp đôi thì thu nhập / phút giảm một nửa
    expect(floorValue(fake(2, 4, 0))!.coinPerMin).toBeCloseTo(v0.coinPerMin / 2, 6);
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
