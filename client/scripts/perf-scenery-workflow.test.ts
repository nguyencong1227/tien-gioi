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
    const dyn = /^\s*tier:\s*\$\{\{\s*fromJSON\((.+)\)\s*\}\}\s*$/m.exec(yml);
    const stat = /^\s*tier:\s*\[([^\]]+)\]\s*$/m.exec(yml);
    let tiers: string[] = [];
    if (dyn) {
      const expr = dyn[1];
      const literals = [...expr.matchAll(/'(\[[^\]]+\])'/g)].map((m) => m[1]);
      const fullList = literals.find((s) => !s.includes("{0}"));
      expect(fullList, "biểu thức fromJSON phải chứa mảng JSON đầy đủ các bậc").toBeDefined();
      tiers = JSON.parse(fullList!) as string[];
      expect(expr).toContain("inputs.tier");
      expect(expr).not.toContain("ultra");
    } else if (stat) {
      tiers = stat[1].split(",").map((s) => s.trim());
    }
    expect(tiers, "phải khai báo strategy.matrix.tier chỉ gồm low / mid / high").toEqual([
      "low",
      "mid",
      "high",
    ]);
    expect(tiers).not.toContain("ultra");
    // Input choice `tier` cũng chỉ gồm all / low / mid / high (không cho chọn `ultra`)
    const optsBlock = /tier:[\s\S]*?options:\n((?:\s+-\s+\S+\n)+)/.exec(yml);
    expect(optsBlock, "input tier phải có danh sách options").not.toBeNull();
    const opts = optsBlock![1]
      .trim()
      .split("\n")
      .map((l) => l.replace(/^\s*-\s*/, "").trim());
    expect(opts).toEqual(["all", "low", "mid", "high"]);
  });

  it("KHÔNG dùng context matrix trong if: mức job (jobs.<id>.if chỉ có github/needs/vars/inputs)", () => {
    const lines = workflowCode().split("\n");
    const jobsIdx = lines.findIndex((l) => /^jobs:\s*$/.test(l));
    expect(jobsIdx, "workflow phải có mục jobs:").toBeGreaterThan(-1);
    const jobLevelIfs: string[] = [];
    for (let i = jobsIdx + 1; i < lines.length; i++) {
      const line = lines[i];
      // Thuộc tính trực tiếp của một job nằm ở thụt lề 4 dấu cách (job ở 2 dấu cách, step ở >= 6)
      if (/^ {4}if:\s*/.test(line)) {
        let block = line;
        while (
          i + 1 < lines.length &&
          (/^ {5,}/.test(lines[i + 1]) || lines[i + 1].trim() === "")
        ) {
          i++;
          block += "\n" + lines[i];
        }
        jobLevelIfs.push(block);
      }
    }
    for (const cond of jobLevelIfs) {
      expect(
        cond,
        `jobs.<id>.if KHÔNG được tham chiếu matrix (GitHub Actions báo Unrecognized named-value): ${cond}`,
      ).not.toMatch(/\bmatrix(?:\.|\[)/);
    }
  });

  it("strict_js mặc định false trên runner CI SwiftShader và nối --js-report-only / PERF_JS_REPORT_ONLY (cổng cứng CI là draw call + heap + ready; vẫn cho bật tay strict_js)", () => {
    const yml = workflowCode();
    // Khối input strict_js (đến input kế tiếp hoặc kết thúc inputs:)
    const strictBlock = /^ {6}strict_js:\n((?: {8,}.*\n)+)/m.exec(yml);
    expect(strictBlock, "workflow phải khai báo input strict_js").not.toBeNull();
    expect(strictBlock![1]).toMatch(/^\s+type:\s*boolean\s*$/m);
    expect(strictBlock![1]).toMatch(/^\s+default:\s*false\s*$/m);
    expect(strictBlock![1]).not.toMatch(/^\s+default:\s*true\s*$/m);
    // Khi strict_js=false phải truyền --js-report-only & PERF_JS_REPORT_ONLY (tránh đỏ oan khi loadAvg1 <= 4 trên runner 4 vCPU)
    expect(yml).toContain("--js-report-only");
    expect(yml).toContain("PERF_JS_REPORT_ONLY");
    // Vẫn giữ nhánh truyền --strict-js & PERF_STRICT_JS khi bật thủ công
    expect(yml).toContain("--strict-js");
    expect(yml).toContain("PERF_STRICT_JS");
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

  it("ngân sách timeout-minutes >= 40 cho job high trên CI SwiftShader (từng chạm 27m48s ở repeat=3)", () => {
    const yml = workflowCode();
    const timeoutMin = Number(/timeout-minutes:\s*(\d+)/.exec(yml)?.[1]);
    expect(timeoutMin).toBeGreaterThanOrEqual(40);
    const all = sceneryPairScenarios();
    for (const tier of ["low", "mid", "high"]) {
      const perTier = all.filter((s) => s.tier === tier);
      expect(perTier.length, `bậc ${tier} phải có kịch bản`).toBeGreaterThanOrEqual(4);
      // 3 lượt lặp x ~22 s tối đa (high trên VM chậm) + 240 s dựng vẫn nằm trong timeout-minutes
      const estSec = perTier.length * 3 * 22 + 240;
      expect(
        estSec,
        `ước tính bậc ${tier} (${perTier.length} kịch bản x 3 lượt) = ${estSec} s vượt ${timeoutMin * 60} s`,
      ).toBeLessThanOrEqual(timeoutMin * 60);
    }
  });
});
