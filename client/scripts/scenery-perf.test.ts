import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
// @ts-expect-error module .mjs thuần, không kèm .d.ts
import {
  SCENERY_DELTA_CAPS,
  evaluateSceneryDelta,
  formatSceneryDeltaSummary,
  groupSceneryPairs,
  median,
} from "./scenery-perf.mjs";

const repo = path.resolve(__dirname, "../..");
const gateScript = path.join(repo, "client/scripts/perf-gate.mjs");

type Tier = "low" | "mid" | "high" | "ultra";
type Row = Record<string, unknown>;

/** Một lượt đo của MỘT nửa cặp (đúng hình dạng measure-mobile-perf.mjs, đủ cho cả `evaluatePerfResults` lẫn cổng chênh lệch). */
const half = (
  pair: string,
  role: "base" | "cand",
  tier: Tier,
  over: Row = {},
  id = `${pair}-${role}-${tier}-4x`,
): Row => ({
  id,
  scenario: id,
  pair,
  role,
  tier,
  cpu: "4x",
  fpsAvg: 58,
  updateP95Ms: 1,
  particles: 0,
  emitters: 0,
  drawCallsAvg: 6,
  drawCallsP95: 6,
  drawCallFrames: 120,
  heapMb: 60,
  heapGcMb: 35,
  ...over,
});

/** Cặp nền + ứng viên: ứng viên = nền cộng `plus` (JS ms, draw call, heap MB). */
const pairOf = (
  tier: Tier,
  plus: { js?: number; draw?: number; heap?: number } = {},
  pair = "kiem_trach-rung-day",
): Row[] => [
  half(pair, "base", tier),
  half(pair, "cand", tier, {
    updateP95Ms: 1 + (plus.js ?? 0),
    drawCallsP95: 6 + (plus.draw ?? 0),
    heapGcMb: 35 + (plus.heap ?? 0),
  }),
];

describe("#2156: cổng chênh lệch cảnh quan (scenery-perf.mjs)", () => {
  describe("hằng số", () => {
    it("trần chênh lệch khớp NGUYÊN VĂN bảng 'cổng' ở docs/THIET_KE_CANH_DA_DANG.md mục 6.2", () => {
      const doc = fs.readFileSync(path.join(repo, "docs/THIET_KE_CANH_DA_DANG.md"), "utf8");
      const row = (label: string) => {
        const line = doc.split("\n").find((l) => l.startsWith(`| **${label}`));
        expect(line, `thiếu dòng '${label}' ở bảng 6.2`).toBeTruthy();
        return line!
          .split("|")
          .map((c) => c.replace(/\*/g, "").trim())
          .slice(2, 6);
      };
      // Bảng 6.2 viết số ms với MỘT chữ số thập phân ("+1,0 ms")
      const vi = (n: number) => n.toFixed(1).replace(".", ",");
      const tiers: Tier[] = ["low", "mid", "high", "ultra"];
      expect(row("JS p95 thêm so với hiện tại (cổng)")).toEqual(
        tiers.map((t) => `<= +${vi(SCENERY_DELTA_CAPS[t].jsP95Ms)} ms`),
      );
      expect(row("Draw call thêm (cổng)")).toEqual(
        tiers.map((t) => `<= +${SCENERY_DELTA_CAPS[t].drawCalls}`),
      );
      expect(row("Heap giữ thêm (cổng)")).toEqual(
        tiers.map((t) => `<= +${SCENERY_DELTA_CAPS[t].heapGcMb} MB`),
      );
    });

    it("trần không giảm khi lên bậc (bậc cao có sprite / lớp vẽ nhiều hơn)", () => {
      const t = SCENERY_DELTA_CAPS;
      for (const k of ["jsP95Ms", "heapGcMb"] as const) {
        expect(t.low[k]).toBeLessThanOrEqual(t.mid[k]);
        expect(t.mid[k]).toBeLessThanOrEqual(t.high[k]);
        expect(t.high[k]).toBeLessThanOrEqual(t.ultra[k]);
      }
    });
  });

  describe("median", () => {
    it("lẻ / chẵn / bỏ giá trị không hữu hạn / rỗng", () => {
      expect(median([3, 1, 2])).toBe(2);
      expect(median([4, 1, 3, 2])).toBe(2.5);
      expect(median([1, Number.NaN, 5, undefined as unknown as number, Infinity, 3])).toBe(3);
      expect(median([])).toBeNull();
      expect(median([Number.NaN])).toBeNull();
    });
  });

  describe("evaluateSceneryDelta", () => {
    it("trong trần ở mọi bậc -> ok, kèm hiệu từng chỉ số", () => {
      const results = (["low", "mid", "high", "ultra"] as Tier[]).flatMap((t) =>
        pairOf(t, { js: 0.1, draw: 1, heap: 2.5 }),
      );
      const ev = evaluateSceneryDelta(results);
      expect(ev.violations).toEqual([]);
      expect(ev.ok).toBe(true);
      expect(ev.rows).toHaveLength(4);
      expect(ev.rows[0].deltas).toEqual({ updateP95Ms: 0.1, drawCallsP95: 1, heapGcMb: 2.5 });
    });

    it("vượt trần của TỪNG chỉ số -> vi phạm đúng chỉ số đó (và chỉ chỉ số đó)", () => {
      const cases: [string, { js?: number; draw?: number; heap?: number }, string][] = [
        ["JS p95", { js: 0.6 }, "JS update p95 thêm so với nền"],
        ["draw call", { draw: 2 }, "Draw call p95 thêm so với nền"],
        ["heap", { heap: 3.5 }, "Heap giữ sau GC thêm so với nền"],
      ];
      for (const [name, plus, metric] of cases) {
        const ev = evaluateSceneryDelta(pairOf("low", plus));
        expect(ev.ok, name).toBe(false);
        expect(
          ev.violations.map((v: { metric: string }) => v.metric),
          name,
        ).toEqual([metric]);
      }
    });

    it("đúng bằng trần thì ĐẠT; hơn một chút thì ĐỎ (số thực không làm lệch biên)", () => {
      expect(evaluateSceneryDelta(pairOf("low", { js: 0.5, draw: 1, heap: 3 })).ok).toBe(true);
      expect(evaluateSceneryDelta(pairOf("low", { js: 0.51 })).ok).toBe(false);
      expect(evaluateSceneryDelta(pairOf("low", { heap: 3.1 })).ok).toBe(false);
      // 1,3 - 0,8 = 0,5000000000000001 ở dấu phẩy động: vẫn phải ĐẠT
      const noisy = [
        half("p", "base", "low", { updateP95Ms: 0.8 }),
        half("p", "cand", "low", { updateP95Ms: 1.3 }),
      ];
      expect(evaluateSceneryDelta(noisy).ok).toBe(true);
    });

    it("trần theo bậc: +0,6 ms ĐẠT ở Vừa nhưng ĐỎ ở Thấp", () => {
      expect(evaluateSceneryDelta(pairOf("mid", { js: 0.6 })).ok).toBe(true);
      expect(evaluateSceneryDelta(pairOf("low", { js: 0.6 })).ok).toBe(false);
    });

    it("ứng viên NHẸ hơn nền (hiệu âm) vẫn xanh", () => {
      const ev = evaluateSceneryDelta(pairOf("low", { js: -0.3, draw: -1, heap: -2 }));
      expect(ev.ok).toBe(true);
      expect(ev.rows[0].deltas.drawCallsP95).toBe(-1);
    });

    it("TRUNG VỊ nhiều lượt: một lượt ngoại lai của ứng viên không làm đỏ", () => {
      const results = [
        half("p", "base", "low", { updateP95Ms: 1 }, "b1"),
        half("p", "cand", "low", { updateP95Ms: 1.2 }, "c1"),
        half("p", "cand", "low", { updateP95Ms: 1.2 }, "c2"),
        half("p", "cand", "low", { updateP95Ms: 9 }, "c3"), // GC / máy chung giật một lượt
      ];
      const ev = evaluateSceneryDelta(results);
      expect(ev.ok).toBe(true);
      expect(ev.rows[0].runs).toEqual({ base: 1, cand: 3 });
    });

    it("TRUNG VỊ nhiều lượt: một lượt may mắn không che được hồi quy thật", () => {
      const results = [
        half("p", "base", "low", { updateP95Ms: 1 }, "b1"),
        half("p", "cand", "low", { updateP95Ms: 2 }, "c1"),
        half("p", "cand", "low", { updateP95Ms: 2 }, "c2"),
        half("p", "cand", "low", { updateP95Ms: 0.9 }, "c3"),
      ];
      const ev = evaluateSceneryDelta(results);
      expect(ev.ok).toBe(false);
      expect(ev.violations[0].actual).toBe(1);
    });

    it("lượt đo hỏng bị bỏ khi còn lượt tốt; hết lượt tốt thì ĐỎ", () => {
      const withBad = [
        half("p", "base", "low", {}, "b1"),
        half("p", "base", "low", { heapGcMb: 0 }, "b2"), // collectGarbage lỗi một lượt
        half("p", "cand", "low", { heapGcMb: 36 }, "c1"),
      ];
      expect(evaluateSceneryDelta(withBad).ok).toBe(true);
      const allBad = [half("p", "base", "low", { heapGcMb: 0 }), half("p", "cand", "low")];
      const ev = evaluateSceneryDelta(allBad);
      expect(ev.ok).toBe(false);
      expect(ev.violations[0].metric).toContain("Heap giữ sau GC (thiếu số đo nền)");
    });

    it("thiếu số đo (undefined / NaN / chuỗi) ở MỘT nửa -> ĐỎ, không xanh giả", () => {
      for (const bad of [undefined, Number.NaN, "1.2", null, Infinity]) {
        const results = [half("p", "base", "low"), half("p", "cand", "low", { updateP95Ms: bad })];
        const ev = evaluateSceneryDelta(results);
        expect(ev.ok, String(bad)).toBe(false);
        expect(ev.violations[0].metric, String(bad)).toContain(
          "JS update p95 (thiếu số đo ứng viên)",
        );
        expect(ev.rows[0].deltas.updateP95Ms).toBeNull();
      }
    });

    it("thiếu nửa cặp -> ĐỎ (nền vắng và ứng viên vắng)", () => {
      for (const role of ["base", "cand"] as const) {
        const ev = evaluateSceneryDelta([half("p", role, "low")]);
        expect(ev.ok, role).toBe(false);
        expect(ev.violations[0]).toMatchObject({ metric: "nửa cặp" });
        expect(ev.violations[0].actual).toContain(role === "base" ? "ứng viên" : "nền");
      }
    });

    it("không trộn bậc / CPU: nền ở Thấp + ứng viên ở Vừa là hai nửa cặp lẻ, không phải một cặp", () => {
      const ev = evaluateSceneryDelta([half("p", "base", "low"), half("p", "cand", "mid")]);
      expect(ev.ok).toBe(false);
      expect(ev.rows).toHaveLength(2);
      const cpu6 = evaluateSceneryDelta([
        half("p", "base", "low"),
        half("p", "cand", "low", { cpu: "6x" }),
      ]);
      expect(cpu6.ok).toBe(false);
    });

    it("hai cặp khác khoá không lẫn số của nhau", () => {
      const results = [
        ...pairOf("low", { js: 0 }, "a"),
        ...pairOf("low", { heap: 9 }, "b"), // chỉ cặp b hỏng
      ];
      const ev = evaluateSceneryDelta(results);
      expect(ev.ok).toBe(false);
      expect(ev.violations).toHaveLength(1);
      expect(ev.violations[0].id).toContain("b (low, 4x)");
    });

    it("không có cặp nào: ĐỎ khi requirePairs (mặc định), xanh khi tắt; kịch bản thường (không `pair`) bị bỏ qua", () => {
      const plain = [{ id: "x", tier: "low", cpu: "4x", updateP95Ms: 1 }];
      const ev = evaluateSceneryDelta(plain);
      expect(ev.ok).toBe(false);
      expect(ev.violations[0].actual).toBe("không có cặp nào");
      expect(evaluateSceneryDelta(plain, { requirePairs: false }).ok).toBe(true);
      expect(evaluateSceneryDelta([], { requirePairs: false }).ok).toBe(true);
      expect(evaluateSceneryDelta("rác" as unknown as Row[]).ok).toBe(false);
    });

    it("vai trò / khoá cặp sai -> ĐỎ (không âm thầm bỏ nửa cặp)", () => {
      const badRole = evaluateSceneryDelta([
        ...pairOf("low"),
        half("p", "base", "low", { role: "nen" }, "bad-role"),
      ]);
      expect(badRole.ok).toBe(false);
      expect(badRole.violations[0].id).toBe("bad-role");
      const emptyPair = evaluateSceneryDelta([half("", "base", "low", {}, "bad-key")]);
      expect(emptyPair.ok).toBe(false);
      expect(groupSceneryPairs([half("", "base", "low")]).malformed).toHaveLength(1);
    });

    it("bậc lạ / trần thiếu khoá -> ĐỎ (so với `undefined` luôn false là xanh giả)", () => {
      const unknown = evaluateSceneryDelta(pairOf("low").map((r) => ({ ...r, tier: "tiny" })));
      expect(unknown.ok).toBe(false);
      expect(unknown.violations[0].metric).toBe("bậc đồ hoạ");
      const caps = { low: { jsP95Ms: 0.5, drawCalls: 1 } }; // thiếu heapGcMb
      const ev = evaluateSceneryDelta(pairOf("low", { heap: 100 }), { caps });
      expect(ev.ok).toBe(false);
      expect(ev.violations[0].metric).toBe("trần của Heap giữ sau GC");
    });
  });

  describe("formatSceneryDeltaSummary", () => {
    it("bảng nêu cặp, hiệu / trần và liệt kê vi phạm", () => {
      const md = formatSceneryDeltaSummary(evaluateSceneryDelta(pairOf("low", { heap: 4 })));
      expect(md).toContain("`kiem_trach-rung-day`");
      expect(md).toContain("+4 / +3");
      expect(md).toContain("❌");
      expect(md).toContain("Heap giữ sau GC thêm so với nền = 4");
      const okMd = formatSceneryDeltaSummary(evaluateSceneryDelta(pairOf("low")));
      expect(okMd).toContain("✅ Mọi cặp nằm trong trần");
    });
  });

  describe("CLI perf-gate.mjs", () => {
    const run = (results: unknown) => {
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-scenery-gate-"));
      try {
        const file = path.join(dir, "r.json");
        fs.writeFileSync(file, JSON.stringify(results));
        const env = { ...process.env };
        delete env.GITHUB_STEP_SUMMARY;
        delete env.PERF_TIME_SLACK;
        return spawnSync(process.execPath, [gateScript, file], { encoding: "utf8", env });
      } finally {
        fs.rmSync(dir, { recursive: true, force: true });
      }
    };

    it("kết quả cũ (không `pair`) -> cổng chênh lệch KHÔNG chạy, mã thoát không đổi", () => {
      const r = run([half("legacy", "base", "low", { pair: undefined, role: undefined })]);
      expect(r.status).toBe(0);
      expect(r.stdout).not.toContain("Cảnh quan: chênh lệch");
    });

    it("cặp trong trần -> exit 0 và in bảng chênh lệch", () => {
      const r = run(pairOf("low", { js: 0.2, draw: 1, heap: 2 }));
      expect(r.status).toBe(0);
      expect(r.stdout).toContain("Cảnh quan: chênh lệch");
    });

    it("cặp vượt trần -> exit 1 và in dòng ✗ nêu chỉ số", () => {
      const r = run(pairOf("low", { draw: 3 }));
      expect(r.status).toBe(1);
      expect(r.stderr).toContain(
        "✗ kiem_trach-rung-day (low, 4x): Draw call p95 thêm so với nền = 3",
      );
    });

    it("thiếu một nửa cặp -> exit 1 (cổng bật mà thiếu số đo không được xanh)", () => {
      const r = run([half("p", "cand", "low")]);
      expect(r.status).toBe(1);
      expect(r.stderr).toContain("nửa cặp");
    });
  });
});
