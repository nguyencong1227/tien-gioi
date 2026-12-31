import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  MAX_REPEAT,
  parseRepeat,
  sceneryPairScenarios,
  sliceSceneryPairsByShard,
} from "./scenery-perf.mjs";

type MatrixTarget = { tier: string; shard: number; total: number };

/** Rút danh sách các nhánh mảng JSON cố định trong biểu thức `matrix.target: ${{ fromJSON(...) }}`. */
function parseTargetMatrix(yml: string): {
  expr: string;
  allTargets: MatrixTarget[];
  highTargets: MatrixTarget[];
} {
  const dyn = /^\s*target:\s*\$\{\{\s*fromJSON\((.+)\)\s*\}\}\s*$/m.exec(yml);
  expect(dyn, "phải khai báo strategy.matrix.target bằng fromJSON(...)").not.toBeNull();
  const expr = dyn![1];
  const literals = [...expr.matchAll(/'(\[[^\]]+\])'/g)].map((m) => m[1]);
  const fullLiteral = literals.find((s) => !s.includes("{0}") && s.includes('"low"'));
  expect(fullLiteral, "biểu thức fromJSON phải chứa mảng JSON đầy đủ các bậc").toBeDefined();
  const highLiteral = literals.find(
    (s) => !s.includes("{0}") && s.includes('"high"') && !s.includes('"low"'),
  );
  expect(
    highLiteral,
    "biểu thức fromJSON phải chứa nhánh chia shard riêng cho inputs.tier == 'high'",
  ).toBeDefined();
  return {
    expr,
    allTargets: JSON.parse(fullLiteral!) as MatrixTarget[],
    highTargets: JSON.parse(highLiteral!) as MatrixTarget[],
  };
}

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

  it("ma trận target CHỈ gồm low / mid / high (KHÔNG ultra) và chia bậc high thành >= 2 shard đồng nhất ở cả nhánh all lẫn high (#3374)", () => {
    const yml = workflowCode();
    const { expr, allTargets, highTargets } = parseTargetMatrix(yml);
    expect(expr).toContain("inputs.tier");
    expect(expr).not.toContain("ultra");

    const tiers = [...new Set(allTargets.map((t) => t.tier))];
    expect(tiers, "ma trận target chỉ được gồm low / mid / high").toEqual(["low", "mid", "high"]);
    expect(tiers).not.toContain("ultra");

    // Kiểm tra từng bậc có đánh số shard 1..total liên tục và đầy đủ
    for (const tier of ["low", "mid", "high"]) {
      const entries = allTargets.filter((t) => t.tier === tier);
      expect(entries.length, `bậc ${tier} phải có ít nhất 1 mục`).toBeGreaterThanOrEqual(1);
      const total = entries[0].total;
      expect(entries.every((e) => e.total === total)).toBe(true);
      expect(entries.map((e) => e.shard)).toEqual(Array.from({ length: total }, (_, i) => i + 1));
    }

    // Nhánh `inputs.tier == 'high'` phải khớp ĐÚNG các shard high trong nhánh `all` và có >= 2 shard
    const allHigh = allTargets.filter((t) => t.tier === "high");
    expect(
      allHigh.length,
      "bậc high phải chia >= 2 shard để tránh sát trần 60 phút (#3374)",
    ).toBeGreaterThanOrEqual(2);
    expect(highTargets).toEqual(allHigh);
    // Nhánh fallback cho low / mid đơn lẻ
    expect(expr).toContain('format(\'[{"tier":"{0}","shard":1,"total":1}]\', inputs.tier)');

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

  it("ngân sách timeout-minutes và chia shard bậc high dư >= 15 phút dưới trần 60 phút (#3374: từng chạy 59m12s khi gộp 1 job)", () => {
    const yml = workflowCode();
    const { allTargets } = parseTargetMatrix(yml);
    const timeoutMin = Number(/timeout-minutes:\s*(\d+)/.exec(yml)?.[1]);
    expect(timeoutMin).toBeGreaterThanOrEqual(50);
    const all = sceneryPairScenarios();
    for (const tier of ["low", "mid", "high"]) {
      const perTier = all.filter((s) => s.tier === tier);
      expect(perTier.length, `bậc ${tier} phải có kịch bản`).toBeGreaterThanOrEqual(4);
      const entries = allTargets.filter((t) => t.tier === tier);
      const maxShardScenarios = Math.max(
        ...entries.map(
          (e) => sliceSceneryPairsByShard(perTier, { index: e.shard, total: e.total }).length,
        ),
      );
      if (tier === "high") {
        // Thực đo CI lượt 52182780647: 96 lần Chrome + dựng tốn 59m12s (~35 s/lần); chia shard phải dư >= 15 phút dưới timeout-minutes
        const estHighSec = maxShardScenarios * 3 * 35 + 240;
        expect(
          estHighSec,
          `ước tính mỗi shard high (${maxShardScenarios} kịch bản x 3 lượt) = ${estHighSec} s không dư >= 15 phút dưới ${timeoutMin * 60} s`,
        ).toBeLessThanOrEqual((timeoutMin - 15) * 60);
      } else {
        const estSec = maxShardScenarios * 3 * 30 + 240;
        expect(
          estSec,
          `ước tính bậc ${tier} (${maxShardScenarios} kịch bản x 3 lượt) = ${estSec} s vượt ${timeoutMin * 60} s`,
        ).toBeLessThanOrEqual(timeoutMin * 60);
      }
    }
  });

  it("job scenery-perf-merge gộp shard bậc high thành một artifact đủ toàn bộ cặp + chạy perf-gate mà không cần npm ci (#3374)", () => {
    const yml = workflowCode();
    const mergeIdx = yml.indexOf("  scenery-perf-merge:");
    expect(mergeIdx, "phải khai báo job scenery-perf-merge").toBeGreaterThan(-1);
    const mergeBlock = yml.slice(mergeIdx);
    expect(mergeBlock).toContain("needs: scenery-perf");
    expect(mergeBlock).toContain("!cancelled()");
    expect(mergeBlock).not.toContain("npm ci");
    expect(mergeBlock).toContain("actions/download-artifact@v4");
    expect(mergeBlock).toContain("perf-scenery-high-s*-${{ github.run_id }}-${{ github.sha }}");
    expect(mergeBlock).toContain("node client/scripts/merge-scenery-shards.mjs");
    expect(mergeBlock).toContain(
      "node client/scripts/perf-gate.mjs docs/perf-scenery-results.json",
    );
    expect(mergeBlock).toContain("perf-scenery-high-${{ github.run_id }}-${{ github.sha }}");
  });
});
