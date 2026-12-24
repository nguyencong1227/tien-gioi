import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { MAX_REPEAT, parseRepeat, sceneryPairScenarios } from "./scenery-perf.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, "../..");
const WORKFLOW_PATH = path.join(REPO, ".github/workflows/perf-scenery.yml");

/** Đọc YAML bỏ dòng chú thích (khớp khuôn `e2eYmlCode` ở `server/scripts/e2e-all.test.ts`). */
function workflowCode(file = WORKFLOW_PATH): string {
  return readFileSync(file, "utf8")
    .split("\n")
    .filter((l) => !/^\s*#/.test(l))
    .join("\n");
}

/** Rút danh sách biểu thức cron từ một tệp workflow đã bỏ chú thích. */
function cronExpressions(yml: string): string[] {
  return [...yml.matchAll(/^\s*-\s*cron:\s*["']([^"']+)["']\s*$/gm)].map((m) => m[1].trim());
}

describe(".github/workflows/perf-scenery.yml (#2156: chạy hằng đêm + workflow_dispatch đo cặp cảnh quan trên CI SwiftShader)", () => {
  it("chạy hằng đêm bằng schedule (không đụng giờ e2e.yml / bench.yml) VÀ giữ workflow_dispatch", () => {
    const yml = workflowCode();
    expect(yml).toMatch(/^\s*workflow_dispatch:\s*$/m);
    expect(yml).toMatch(/^\s*schedule:\s*$/m);
    const crons = cronExpressions(yml);
    expect(crons.length, "schedule phải khai báo đúng 1 cron hằng đêm").toBe(1);
    const [cron] = crons;
    // Khung 5 trường hằng đêm: phút giờ * * *
    expect(cron).toMatch(/^\d+\s+\d+\s+\*\s+\*\s+\*$/);
    // Không trùng lịch với e2e.yml (20:00 UTC) và bench.yml (21:00 UTC) để tránh chen runner
    for (const other of ["e2e.yml", "bench.yml"]) {
      const otherCrons = cronExpressions(workflowCode(path.join(REPO, ".github/workflows", other)));
      expect(
        otherCrons,
        `cron "${cron}" của perf-scenery.yml không được trùng ${other} (${otherCrons.join(", ")})`,
      ).not.toContain(cron);
    }
  });

  it("an toàn khi chạy theo schedule (inputs rỗng vẫn rơi về mặc định low/mid/high, repeat=3, time_slack=1.5, --js-report-only)", () => {
    const yml = workflowCode();
    expect(yml).toContain("!inputs.tier || inputs.tier == 'all'");
    expect(yml).toContain("inputs.repeat || '3'");
    expect(yml).toContain("inputs.time_slack || '1.5'");
    expect(yml).toContain("inputs.strict_js == true && '1' || '0'");
    expect(yml).toContain("inputs.strict_js == true && '0' || '1'");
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

  it("trần input repeat của workflow khớp ĐÚNG MAX_REPEAT của scenery-perf.mjs (tránh nhập 10 qua bash rồi bị measure-mobile-perf từ chối)", () => {
    const yml = workflowCode();
    const gtMatch = /\[\s*"\$IN_REPEAT"\s*-gt\s*(\d+)\s*\]/.exec(yml);
    expect(gtMatch, "workflow phải kiểm cận trên của IN_REPEAT bằng -gt <số>").not.toBeNull();
    const ymlMax = Number(gtMatch![1]);
    expect(ymlMax).toBe(MAX_REPEAT);
    expect(yml).toContain(`1..${MAX_REPEAT}`);
    expect(parseRepeat(String(ymlMax))).toEqual({ ok: true, value: ymlMax });
    expect(parseRepeat(String(ymlMax + 1)).ok).toBe(false);
  });

  it("kiểm tra đầu vào chống chèn lệnh shell và chặn id bậc ultra / sai định dạng trong only", () => {
    const yml = workflowCode();
    expect(yml).toContain("^[1-9][0-9]*$");
    expect(yml).toContain("^[a-z0-9,_-]*$");
    expect(yml).toContain('"-low-"');
    expect(yml).toContain('"-mid-"');
    expect(yml).toContain('"-high-"');
  });

  it("ngân sách timeout-minutes >= 50 cho job high trên CI SwiftShader (đã chạm 30m11s ở 50448175338 sau thảm #2264 và nới pairReady 60 s)", () => {
    const yml = workflowCode();
    const timeoutMin = Number(/timeout-minutes:\s*(\d+)/.exec(yml)?.[1]);
    expect(timeoutMin).toBeGreaterThanOrEqual(50);
    const all = sceneryPairScenarios();
    for (const tier of ["low", "mid", "high"]) {
      const perTier = all.filter((s) => s.tier === tier);
      expect(perTier.length, `bậc ${tier} phải có kịch bản`).toBeGreaterThanOrEqual(4);
      // 3 lượt lặp x ~30 s trung bình khi bản đồ có thảm rải lâu ở high SwiftShader 4,3 FPS + 240 s dựng vẫn nằm trong timeout-minutes
      const estSec = perTier.length * 3 * 30 + 240;
      expect(
        estSec,
        `ước tính bậc ${tier} (${perTier.length} kịch bản x 3 lượt) = ${estSec} s vượt ${timeoutMin * 60} s`,
      ).toBeLessThanOrEqual(timeoutMin * 60);
    }
  });
});
