import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { sceneryPairScenarios } from "./scenery-perf.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, "../..");
const WORKFLOW_PATH = path.join(REPO, ".github/workflows/perf-scenery.yml");

/** Đọc YAML bỏ dòng chú thích (khớp khuôn `e2eYmlCode` ở `server/scripts/e2e-all.test.ts`). */
function workflowCode(): string {
  return readFileSync(WORKFLOW_PATH, "utf8")
    .split("\n")
    .filter((l) => !/^\s*#/.test(l))
    .join("\n");
}

describe(".github/workflows/perf-scenery.yml (#2156: workflow_dispatch đo cặp cảnh quan trên CI SwiftShader)", () => {
  it("CHỈ kích hoạt bằng workflow_dispatch, KHÔNG có schedule (VAN_HANH 10.3 quy tắc 6: chờ >= 5 lượt CI no_retry xanh)", () => {
    const yml = workflowCode();
    expect(yml).toMatch(/^\s*workflow_dispatch:\s*$/m);
    expect(yml).not.toMatch(/^\s*schedule:\s*$/m);
    expect(yml).not.toMatch(/^\s*-\s*cron:/m);
  });

  it("ma trận bậc CHỈ gồm low / mid / high — KHÔNG chạy ultra trên runner CI không có GPU rời", () => {
    const yml = workflowCode();
    const m = /tier:\s*\[([^\]]+)\]/.exec(yml);
    expect(m, "phải khai báo strategy.matrix.tier").not.toBeNull();
    const tiers = m![1].split(",").map((s) => s.trim());
    expect(tiers).toEqual(["low", "mid", "high"]);
    expect(tiers).not.toContain("ultra");
    // Input choice `tier` cũng không cho chọn `ultra`
    expect(yml).not.toMatch(/^\s*-\s*ultra\s*$/m);
  });

  it("xoá docs/perf-scenery-results.json trước khi đo và chạy perf-gate trên kết quả mới (không trộn mốc GPU cũ)", () => {
    const yml = workflowCode();
    const rmIdx = yml.indexOf("rm -f docs/perf-scenery-results.json");
    const measIdx = yml.indexOf("node client/scripts/measure-mobile-perf.mjs");
    const gateIdx = yml.indexOf("node client/scripts/perf-gate.mjs docs/perf-scenery-results.json");
    expect(rmIdx, "phải xoá tệp mốc GPU trước khi đo").toBeGreaterThan(-1);
    expect(measIdx, "phải gọi measure-mobile-perf.mjs").toBeGreaterThan(rmIdx);
    expect(gateIdx, "phải gọi perf-gate.mjs sau bước đo").toBeGreaterThan(measIdx);
    expect(yml).toContain("--scenery-pairs");
    expect(yml).toContain("--strict-js");
    expect(yml).toContain("PERF_STRICT_JS");
  });

  it("kiểm tra đầu vào chống chèn lệnh shell và chặn id bậc ultra / sai định dạng trong only", () => {
    const yml = workflowCode();
    expect(yml).toContain("^[1-9][0-9]*$");
    expect(yml).toContain("^[a-z0-9,_-]*$");
    expect(yml).toContain('"-low-"');
    expect(yml).toContain('"-mid-"');
    expect(yml).toContain('"-high-"');
  });

  it("số lượt kịch bản mỗi bậc với repeat=3 vừa trong ngân sách timeout-minutes: 30 trên CI", () => {
    const yml = workflowCode();
    const timeoutMin = Number(/timeout-minutes:\s*(\d+)/.exec(yml)?.[1]);
    expect(timeoutMin).toBeGreaterThanOrEqual(25);
    const all = sceneryPairScenarios();
    for (const tier of ["low", "mid", "high"]) {
      const perTier = all.filter((s) => s.tier === tier);
      expect(perTier.length, `bậc ${tier} phải có kịch bản`).toBeGreaterThanOrEqual(4);
      // 3 lượt lặp x ~15 s tối đa + 240 s dựng vẫn nằm trong timeout-minutes
      const estSec = perTier.length * 3 * 15 + 240;
      expect(
        estSec,
        `ước tính bậc ${tier} (${perTier.length} kịch bản x 3 lượt) = ${estSec} s vượt ${timeoutMin * 60} s`,
      ).toBeLessThanOrEqual(timeoutMin * 60);
    }
  });
});
