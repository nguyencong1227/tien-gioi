import { describe, expect, it } from "vitest";
import { MAPS } from "@tien-gioi/shared";
import {
  DEFAULT_MULTI_TOTAL_PLAYERS,
  MULTI_TICK_BUDGET_MS,
  formatMultiSummary,
  planMultiMapCounts,
  runMultiMapBench,
  type MultiMapBenchResult,
} from "./bench";

describe("bench --multi: kế hoạch phân bổ người theo --total-players / --per-map (#2302)", () => {
  it("mặc định (không truyền --per-map hay --total-players) chia đều 450 người cho mọi bản đồ MAPS", () => {
    const mapIds = MAPS.map((m) => m.id);
    const plan = planMultiMapCounts(["node", "bench.ts", "--multi"], mapIds);
    expect(plan.mode).toBe("total-players");
    expect(plan.totalPlayers).toBe(DEFAULT_MULTI_TOTAL_PLAYERS);
    expect(plan.totalPlayers).toBe(450);
    expect(plan.perMapCounts).toHaveLength(mapIds.length);
    expect(plan.perMapCounts.reduce((s, n) => s + n, 0)).toBe(450);
    // Chênh lệch giữa các phòng không quá 1 người
    const min = Math.min(...plan.perMapCounts);
    const max = Math.max(...plan.perMapCounts);
    expect(max - min).toBeLessThanOrEqual(1);
    if (mapIds.length === 15) {
      expect(plan.perMapCounts.every((n) => n === 30)).toBe(true);
    }
  });

  it("chia đều phần dư cho các bản đồ đầu khi tổng người không chia hết cho số bản đồ", () => {
    const eightMaps = ["m1", "m2", "m3", "m4", "m5", "m6", "m7", "m8"];
    const plan = planMultiMapCounts(["--multi"], eightMaps);
    expect(plan.perMapCounts).toEqual([57, 57, 56, 56, 56, 56, 56, 56]);
    expect(plan.perMapCounts.reduce((s, n) => s + n, 0)).toBe(450);

    const smallTotal = planMultiMapCounts(["--multi", "--total-players=5"], eightMaps);
    expect(smallTotal.perMapCounts).toEqual([1, 1, 1, 1, 1, 0, 0, 0]);
    expect(smallTotal.totalPlayers).toBe(5);
  });

  it("nhận --total-players ở cả dạng cách khoảng và dấu bằng", () => {
    const ids = ["a", "b", "c"];
    expect(planMultiMapCounts(["--multi", "--total-players", "300"], ids).perMapCounts).toEqual([
      100, 100, 100,
    ]);
    expect(planMultiMapCounts(["--multi", "--total-players=180"], ids).perMapCounts).toEqual([
      60, 60, 60,
    ]);
  });

  it("truyền --per-map giữ nguyên N người mỗi bản đồ và luôn thắng --total-players", () => {
    const ids = ["a", "b", "c", "d"];
    const onlyPerMap = planMultiMapCounts(["--multi", "--per-map", "50"], ids);
    expect(onlyPerMap.mode).toBe("per-map");
    expect(onlyPerMap.perMapCounts).toEqual([50, 50, 50, 50]);
    expect(onlyPerMap.totalPlayers).toBe(200);

    const both = planMultiMapCounts(["--multi", "--total-players", "450", "--per-map=20"], ids);
    expect(both.mode).toBe("per-map");
    expect(both.perMapCounts).toEqual([20, 20, 20, 20]);
    expect(both.totalPlayers).toBe(80);
  });

  it("từ chối giá trị âm hoặc không nguyên của --per-map / --total-players", () => {
    const ids = ["a", "b"];
    expect(() => planMultiMapCounts(["--multi", "--per-map=-1"], ids)).toThrow();
    expect(() => planMultiMapCounts(["--multi", "--total-players", "abc"], ids)).toThrow();
    expect(() => planMultiMapCounts(["--multi", "--total-players=12.5"], ids)).toThrow();
  });
});

describe("bench --multi: báo cáo có ms/người và giữ nguyên trần < 10 ms", () => {
  function fakeRes(overrides: Partial<MultiMapBenchResult>): MultiMapBenchResult {
    const totalPlayers = overrides.totalPlayers ?? 450;
    const avgTotalMs = overrides.avgTotalMs ?? 4.5;
    const p95TotalMs = overrides.p95TotalMs ?? 7.2;
    return {
      seconds: 20,
      ticks: 400,
      totalPlayers,
      totalMonsters: 600,
      totalElites: 18,
      avgTotalMs,
      p95TotalMs,
      maxTotalMs: 15,
      avgMsPerPlayer: totalPlayers > 0 ? avgTotalMs / totalPlayers : 0,
      p95MsPerPlayer: totalPlayers > 0 ? p95TotalMs / totalPlayers : 0,
      tickMs: [],
      rooms: [],
      ...overrides,
    };
  }

  it("in đúng ms/người cho cả TB và p95, xử lý totalPlayers = 0 không sinh NaN", () => {
    const out = formatMultiSummary(
      fakeRes({ totalPlayers: 450, avgTotalMs: 4.5, p95TotalMs: 7.2 }),
    );
    expect(out).toContain("4.500 ms (0.0100 ms/người)");
    expect(out).toContain("7.200 ms (0.0160 ms/người)");
    expect(out).toContain(`(< ${MULTI_TICK_BUDGET_MS} ms): ✅ ĐẠT`);

    const zeroOut = formatMultiSummary(
      fakeRes({ totalPlayers: 0, avgTotalMs: 0.2, p95TotalMs: 0.4 }),
    );
    expect(zeroOut).not.toContain("NaN");
    expect(zeroOut).not.toContain("Infinity");
    expect(zeroOut).toContain("0.0000 ms/người");
  });

  it("giữ chặt trần ngân sách < 10 ms (không nới: 9.999 đạt, 10.000 vượt)", () => {
    expect(MULTI_TICK_BUDGET_MS).toBe(10);
    expect(formatMultiSummary(fakeRes({ avgTotalMs: 5, p95TotalMs: 9.999 }))).toContain("✅ ĐẠT");
    expect(formatMultiSummary(fakeRes({ avgTotalMs: 5, p95TotalMs: 10.0 }))).toContain(
      "❌ VƯỢT NGÂN SÁCH",
    );
    expect(formatMultiSummary(fakeRes({ avgTotalMs: 10.0, p95TotalMs: 9.0 }))).toContain(
      "❌ VƯỢT NGÂN SÁCH",
    );
  });

  it("runMultiMapBench tính đúng avgMsPerPlayer và p95MsPerPlayer trên dữ liệu chạy thật", () => {
    const res = runMultiMapBench(
      [
        { mapId: "lac_ha", players: 10 },
        { mapId: "hac_phong", players: 10 },
      ],
      1,
      1,
    );
    expect(res.totalPlayers).toBe(20);
    expect(res.avgMsPerPlayer).toBeCloseTo(res.avgTotalMs / 20, 9);
    expect(res.p95MsPerPlayer).toBeCloseTo(res.p95TotalMs / 20, 9);
    const summary = formatMultiSummary(res);
    expect(summary).toContain("ms/người");
  });
});
