// Canh hai script nightly của bộ chơi thử AI (#1780, A đề xuất ở review #1783): thêm bước mới mà quên nối vào nightly, hay chạy hai lần, đều làm test đỏ.
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { NIGHTLY_SCENARIOS } from "./nightly-groups";
import { STEPS } from "./play";
import { SCRIPT_TIMEOUT_SEC } from "../e2e-all";
import { SCRIPT_COST_SEC } from "../shard-costs";

const here = path.dirname(fileURLToPath(import.meta.url));
const pkg = JSON.parse(readFileSync(path.resolve(here, "../../package.json"), "utf8")) as {
  scripts: Record<string, string>;
};

describe("nightly-groups: hai script e2e:ai-playtest-* phủ ĐÚNG MỘT LẦN mọi bước", () => {
  const scripts = Object.keys(NIGHTLY_SCENARIOS);

  it("mỗi nhóm `scenario` của STEPS thuộc đúng MỘT script (không bỏ quên, không trùng)", () => {
    for (const step of STEPS) {
      const owners = scripts.filter((s) => NIGHTLY_SCENARIOS[s].includes(step.scenario));
      expect(owners, `bước ${step.id} (nhóm ${step.scenario})`).toHaveLength(1);
    }
  });

  it("không nhóm nào khai ở hai script, và mọi nhóm khai đều có bước thật (không khai thừa)", () => {
    const all = scripts.flatMap((s) => [...NIGHTLY_SCENARIOS[s]]);
    expect(new Set(all).size).toBe(all.length);
    const real = new Set(STEPS.map((s) => s.scenario));
    for (const sc of all) expect(real.has(sc), `nhóm ${sc} không có bước nào`).toBe(true);
  });

  it("server/package.json: mỗi script chạy ĐÚNG `--scenario` của bảng (cùng thứ tự)", () => {
    for (const s of scripts) {
      expect(pkg.scripts[s], `thiếu script ${s}`).toBeDefined();
      expect(pkg.scripts[s]).toContain(`--scenario ${NIGHTLY_SCENARIOS[s].join(",")}`);
    }
  });

  it("mỗi script có chi phí shard (đo CI) và sàn hạn chờ >= chi phí", () => {
    for (const s of scripts) {
      expect(SCRIPT_COST_SEC[s], `thiếu chi phí ${s}`).toBeGreaterThan(0);
      expect(SCRIPT_TIMEOUT_SEC[s], `thiếu sàn hạn chờ ${s}`).toBeGreaterThanOrEqual(
        SCRIPT_COST_SEC[s] * 2,
      );
    }
  });
});
