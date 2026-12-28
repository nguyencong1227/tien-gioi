import { describe, it, expect } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { MAPS, getMap, isDungeonMap } from "@tien-gioi/shared";
import { mockStartMapId } from "../src/mock-map";
import {
  OWN_OVERSHOOT,
  evaluatePerfResults,
  formatSummary,
  parseOverlayCounts,
} from "./perf-gate.mjs";
import { MIN_CASTS_EMITTED, MIN_CAST_CALLS, MIN_CAST_PLAYED, MIN_FX_PLAYED } from "./fx-driver.mjs";
import { formatPerfLines } from "../src/gfx/perf-overlay";
import { OWN_OVERSHOOT as REAL_OWN_OVERSHOOT } from "../src/gfx/fx/budget";

const repo = path.resolve(__dirname, "../..");
const budget = JSON.parse(fs.readFileSync(path.join(repo, "client/perf-budget.json"), "utf8"));
const gateScript = path.join(repo, "client/scripts/perf-gate.mjs");

// Một kết quả hợp lệ (đúng hình dạng measure-mobile-perf.mjs) nằm gọn trong ngân sách bậc `tier`
const ok = (id: string, tier: "low" | "mid" | "high", over: Record<string, unknown> = {}) => ({
  id,
  scenario: id,
  tier,
  cpu: "4x",
  fpsAvg: 58,
  updateP95Ms: 2,
  particles: 0,
  emitters: 0,
  drawCallsAvg: 3,
  drawCallsP95: 4,
  drawCallFrames: 120,
  ...over,
});

describe("M5.1 #330: perf-gate (cổng ngân sách cho perf:mobile)", () => {
  it("mọi kịch bản trong ngân sách -> ok, không vi phạm", () => {
    const ev = evaluatePerfResults(
      [ok("a", "low"), ok("b", "mid"), ok("c", "high", { updateP95Ms: 13 })],
      budget,
    );
    expect(ev.ok).toBe(true);
    expect(ev.violations).toEqual([]);
    expect(ev.rows).toHaveLength(3);
  });

  it("đột biến: JS p95 vượt ngân sách bậc (low 9 ms) -> đỏ đúng kịch bản và chỉ số", () => {
    const ev = evaluatePerfResults([ok("a", "low", { updateP95Ms: 9.5 }), ok("b", "mid")], budget);
    expect(ev.ok).toBe(false);
    expect(ev.violations).toEqual([
      {
        id: "a",
        metric: "JS update p95 (ms)",
        actual: 9.5,
        limit: budget.runtime.tiers.low.jsFrameP95Ms,
      },
    ]);
  });

  it("đột biến: hạt sống / emitter vượt trần bậc -> đỏ; đúng bằng trần thì còn xanh", () => {
    const t = budget.runtime.tiers.low;
    expect(
      evaluatePerfResults(
        [ok("a", "low", { particles: t.peakParticles, emitters: t.emitterBudget })],
        budget,
      ).ok,
    ).toBe(true);
    const ev = evaluatePerfResults(
      [ok("a", "low", { particles: t.peakParticles + 1, emitters: t.emitterBudget + 1 })],
      budget,
    );
    expect(ev.violations.map((v) => v.metric)).toEqual(["số hạt sống", "số emitter"]);
  });

  it("đột biến: thiếu / sai kiểu số đo (undefined, NaN, âm, chuỗi) -> đỏ, không bao giờ xanh giả", () => {
    for (const bad of [undefined, NaN, -1, "2", null, Infinity]) {
      const ev = evaluatePerfResults([ok("a", "mid", { updateP95Ms: bad })], budget);
      expect(ev.ok, `updateP95Ms=${String(bad)}`).toBe(false);
      expect(ev.violations[0].metric).toBe("JS update p95 (ms)");
    }
    const ev = evaluatePerfResults([ok("a", "mid", { particles: undefined })], budget);
    expect(ev.violations.map((v) => v.metric)).toEqual(["số hạt sống"]);
  });

  it("kết quả rỗng / không phải mảng / bậc lạ -> đỏ", () => {
    expect(evaluatePerfResults([], budget).ok).toBe(false);
    expect(evaluatePerfResults(null as unknown as unknown[], budget).ok).toBe(false);
    const ev = evaluatePerfResults([ok("a", "extreme" as "low")], budget);
    expect(ev.ok).toBe(false);
    expect(ev.violations[0].metric).toBe("bậc đồ hoạ");
  });

  it("time-slack chỉ nới ngân sách THỜI GIAN, không nới số hạt / emitter; slack < 1 bị từ chối", () => {
    const slow = ok("a", "low", { updateP95Ms: 12 });
    expect(evaluatePerfResults([slow], budget).ok).toBe(false);
    expect(evaluatePerfResults([slow], budget, { timeSlack: 1.5 }).ok).toBe(true);
    const t = budget.runtime.tiers.low;
    const manyParticles = ok("a", "low", { particles: t.peakParticles + 1 });
    expect(evaluatePerfResults([manyParticles], budget, { timeSlack: 3 }).ok).toBe(false);
    expect(() => evaluatePerfResults([slow], budget, { timeSlack: 0.5 })).toThrow(/time-slack/);
  });

  describe("draw call (#397): số ĐO THẬT bằng bộ đếm tiêm vào WebGL, cổng bật", () => {
    it("draw call p95 vượt trần bậc -> đỏ đúng chỉ số; đúng bằng trần thì còn xanh; mỗi bậc một trần", () => {
      for (const tier of ["low", "mid", "high"] as const) {
        const cap = budget.runtime.tiers[tier].drawCalls as number;
        expect(evaluatePerfResults([ok("a", tier, { drawCallsP95: cap })], budget).ok).toBe(true);
        const ev = evaluatePerfResults([ok("a", tier, { drawCallsP95: cap + 1 })], budget);
        expect(ev.ok, tier).toBe(false);
        expect(ev.violations).toEqual([
          { id: "a", metric: "draw call p95 mỗi khung", actual: cap + 1, limit: cap },
        ]);
      }
    });

    it("thiếu / sai kiểu số đo draw call (null = bộ đếm không bắt được, undefined, NaN, âm, chuỗi) -> ĐỎ, không bao giờ xanh giả", () => {
      for (const bad of [null, undefined, NaN, -1, "4", Infinity]) {
        const ev = evaluatePerfResults([ok("a", "mid", { drawCallsP95: bad })], budget);
        expect(ev.ok, `drawCallsP95=${String(bad)}`).toBe(false);
        expect(ev.violations.map((v) => v.metric)).toEqual(["draw call p95 mỗi khung"]);
      }
      // kết quả CŨ (trước #397) chỉ có `drawCalls` gán cứng: không đủ, phải đỏ
      const old = ok("a", "low", { drawCallsP95: undefined, drawCalls: 3 });
      expect(evaluatePerfResults([old], budget).ok).toBe(false);
    });

    it("ngân sách thiếu khoá `drawCalls` / sai kiểu -> đỏ (không so với undefined)", () => {
      const b = JSON.parse(JSON.stringify(budget));
      delete b.runtime.tiers.mid.drawCalls;
      b.runtime.tiers.high.drawCalls = "160";
      const ev = evaluatePerfResults([ok("m", "mid"), ok("h", "high")], b);
      expect(ev.violations.map((v) => `${v.id}: ${v.metric}`)).toEqual([
        "m: ngân sách của draw call p95 mỗi khung",
        "h: ngân sách của draw call p95 mỗi khung",
      ]);
    });

    it("mẫu quá ít (số khung có vẽ < 10, hoặc thiếu) -> đỏ dù p95 nằm trong trần", () => {
      for (const frames of [0, 9, undefined, null, NaN]) {
        const ev = evaluatePerfResults([ok("a", "low", { drawCallFrames: frames })], budget);
        expect(ev.ok, `drawCallFrames=${String(frames)}`).toBe(false);
        expect(ev.violations.map((v) => v.metric)).toEqual(["số khung có vẽ trong cửa sổ lấy mẫu"]);
      }
      expect(evaluatePerfResults([ok("a", "low", { drawCallFrames: 10 })], budget).ok).toBe(true);
    });

    it("time-slack KHÔNG nới draw call (số đếm tất định)", () => {
      const cap = budget.runtime.tiers.low.drawCalls as number;
      const over = ok("a", "low", { drawCallsP95: cap + 1 });
      expect(evaluatePerfResults([over], budget, { timeSlack: 3 }).ok).toBe(false);
    });
  });

  describe("hiệu ứng bắn THẬT (#400): cổng chặn trên ĐỈNH trong cả cửa sổ lấy mẫu", () => {
    // kịch bản có bắn hiệu ứng thật (đúng hình dạng measure-mobile-perf.mjs): hạt / emitter / chữ bay là ĐỈNH
    const okFx = (id: string, tier: "low" | "mid" | "high", over: Record<string, unknown> = {}) =>
      ok(id, tier, {
        fxPlan: "combat",
        fxPlayed: 60,
        fxDropped: 8,
        particlesPeak: 40,
        emittersPeak: 3,
        floatsPeak: 5,
        ...over,
      });

    it("hằng OWN_OVERSHOOT của cổng TRÙNG hằng thật trong budget.ts (ưu tiên 2 vượt trần tới gấp đôi); MIN_FX_PLAYED hợp lý", () => {
      expect(OWN_OVERSHOOT).toBe(REAL_OWN_OVERSHOOT);
      expect(MIN_FX_PLAYED).toBeGreaterThanOrEqual(5);
    });

    it("đỉnh vượt trần DANH NGHĨA nhưng trong trần CỨNG (trần x OWN_OVERSHOOT) -> XANH (thiết kế: ưu tiên 2); vượt trần cứng -> ĐỎ", () => {
      const t = budget.runtime.tiers.low;
      // số thật đo được ở bậc Thấp: hạt 68-80 / 60, emitter 8 / 4 (docs 7.1: ưu tiên 2 tới gấp đôi)
      const real = okFx("a", "low", { particlesPeak: 80, emittersPeak: 8, floatsPeak: 8 });
      expect(evaluatePerfResults([real], budget).ok).toBe(true);
      const hard = okFx("a", "low", {
        particlesPeak: t.peakParticles * OWN_OVERSHOOT,
        emittersPeak: t.emitterBudget * OWN_OVERSHOOT,
        floatsPeak: t.damageNumbers,
      });
      expect(evaluatePerfResults([hard], budget).ok).toBe(true);
      const over = okFx("a", "low", {
        particlesPeak: t.peakParticles * OWN_OVERSHOOT + 1,
        emittersPeak: t.emitterBudget * OWN_OVERSHOOT + 1,
        floatsPeak: t.damageNumbers + 1,
      });
      const ev = evaluatePerfResults([over], budget);
      expect(ev.ok).toBe(false);
      expect(ev.violations.map((v) => v.metric)).toEqual([
        "đỉnh hạt (fx)",
        "đỉnh emitter (fx)",
        "đỉnh chữ bay (fx)",
      ]);
    });

    it("kịch bản bắn hiệu ứng KHÔNG bị chặn bởi số hạt SỐNG lúc lớp phủ vẽ cuối (có thể > trần danh nghĩa); kịch bản không bắn thì vẫn chặn như cũ", () => {
      const t = budget.runtime.tiers.low;
      expect(
        evaluatePerfResults(
          [okFx("a", "low", { particles: t.peakParticles + 30, emitters: t.emitterBudget + 3 })],
          budget,
        ).ok,
      ).toBe(true);
      const plain = ok("b", "low", { particles: t.peakParticles + 1 });
      expect(evaluatePerfResults([plain], budget).ok).toBe(false);
    });

    it("đột biến: không bắn được (fxPlayed null / thiếu / < MIN_FX_PLAYED) -> ĐỎ, không xanh giả", () => {
      for (const played of [null, undefined, NaN, -1, 0, MIN_FX_PLAYED - 1, "60"]) {
        const ev = evaluatePerfResults([okFx("a", "mid", { fxPlayed: played })], budget);
        expect(ev.ok, `fxPlayed=${String(played)}`).toBe(false);
        expect(ev.violations.map((v) => v.metric)).toEqual(["số hiệu ứng bắn thật phát được"]);
      }
      expect(evaluatePerfResults([okFx("a", "mid", { fxPlayed: MIN_FX_PLAYED })], budget).ok).toBe(
        true,
      );
    });

    it("đột biến: tắt việc bắn (mọi số đỉnh null do báo cáo không đọc được) -> ĐỎ 'thiếu số đo' cho cả hạt / emitter / chữ bay", () => {
      const off = okFx("a", "high", {
        fxPlayed: null,
        particlesPeak: null,
        emittersPeak: null,
        floatsPeak: null,
      });
      const ev = evaluatePerfResults([off], budget);
      expect(ev.ok).toBe(false);
      expect(ev.violations.map((v) => v.metric)).toEqual(
        expect.arrayContaining([
          "đỉnh hạt (fx)",
          "đỉnh emitter (fx)",
          "đỉnh chữ bay (fx)",
          "số hiệu ứng bắn thật phát được",
        ]),
      );
    });

    it("đã phát đủ hiệu ứng mà đỉnh = 0 (bộ đọc đỉnh hỏng) -> ĐỎ riêng từng chỉ số", () => {
      const ev = evaluatePerfResults(
        [okFx("a", "mid", { particlesPeak: 0, emittersPeak: 0, floatsPeak: 0 })],
        budget,
      );
      expect(ev.violations.map((v) => v.metric)).toEqual([
        "đỉnh hạt (fx)",
        "đỉnh emitter (fx)",
        "đỉnh chữ bay (fx)",
      ]);
      expect(ev.violations.every((v) => v.actual === 0)).toBe(true);
    });

    it("ngân sách thiếu khoá `damageNumbers` / `peakParticles` -> ĐỎ (không so với undefined)", () => {
      const b = JSON.parse(JSON.stringify(budget));
      delete b.runtime.tiers.mid.damageNumbers;
      delete b.runtime.tiers.high.peakParticles;
      const ev = evaluatePerfResults([okFx("m", "mid"), okFx("h", "high")], b);
      expect(ev.violations.map((v) => `${v.id}: ${v.metric}`)).toEqual([
        "m: ngân sách của đỉnh chữ bay (fx)",
        "h: ngân sách của đỉnh hạt (fx)",
      ]);
    });

    describe("kế hoạch `*-cast` (#515): phải có bằng chứng chiêu thật chạy tới hạt", () => {
      const okCast = (id: string, over: Record<string, unknown> = {}) =>
        okFx(id, "low", {
          fxPlan: "boss-cast",
          fxPlayed: 120,
          particlesPeak: 104,
          emittersPeak: 8,
          floatsPeak: 8,
          castsEmitted: 17,
          castPlayed: 26,
          castRejected: 9,
          ...over,
        });

      it("đủ tin cast đã gửi và đủ lần game phát cast-* -> xanh (ca xấu nhất bậc Thấp 104 / 120 hạt, 8 / 8 emitter đạt, trần KHÔNG nới)", () => {
        expect(evaluatePerfResults([okCast("boss-cast-low-4x")], budget).ok).toBe(true);
        // đúng trần cứng thì còn xanh, vượt thì đỏ (cùng trần với kịch bản thường)
        expect(
          evaluatePerfResults([okCast("c", { particlesPeak: 120, emittersPeak: 8 })], budget).ok,
        ).toBe(true);
        const ev = evaluatePerfResults([okCast("c", { particlesPeak: 121 })], budget);
        expect(ev.violations.map((v) => v.metric)).toEqual(["đỉnh hạt (fx)"]);
        expect(
          evaluatePerfResults([okCast("c", { emittersPeak: 9 })], budget).violations.map(
            (v) => v.metric,
          ),
        ).toEqual(["đỉnh emitter (fx)"]);
      });

      it("ĐỘT BIẾN: đường onFx hỏng (không gọi play cho cast-*), ngân sách nhận 0 chiêu, hoặc không gửi được tin -> ĐỎ, không xanh giả dù đỉnh do Kiếm khí vẫn trong trần", () => {
        for (const over of [
          { castPlayed: 0, castRejected: 0 }, // đường onFx hỏng: không có lần play nào
          { castPlayed: 0, castRejected: 17 }, // ngân sách bỏ hết
          { castPlayed: MIN_CAST_PLAYED - 1, castRejected: 20 },
          { castPlayed: MIN_CAST_PLAYED, castRejected: MIN_CAST_CALLS - MIN_CAST_PLAYED - 1 }, // gọi play quá ít (< MIN_CAST_CALLS)
          { castPlayed: null },
          { castRejected: null },
          { castsEmitted: 0 },
          { castsEmitted: MIN_CASTS_EMITTED - 1 },
          { castsEmitted: null },
        ]) {
          const ev = evaluatePerfResults([okCast("c", over)], budget);
          expect(ev.ok, JSON.stringify(over)).toBe(false);
          expect(ev.violations[0].metric).toMatch(/cast/);
        }
        // đúng ngưỡng thì xanh (bậc Thấp thật nhận 6-9 trong 17 lần gọi, runner chậm nightly 30/11 chỉ 7: dưới ngưỡng `MIN_CAST_CALLS` là đỏ, đúng ngưỡng là xanh)
        expect(
          evaluatePerfResults(
            [
              okCast("c", {
                castsEmitted: MIN_CASTS_EMITTED,
                castPlayed: MIN_CAST_PLAYED,
                castRejected: MIN_CAST_CALLS - MIN_CAST_PLAYED,
              }),
            ],
            budget,
          ).ok,
        ).toBe(true);
        // runner nightly chậm 30/11 (FPS bậc Thấp 41-43, p95 JS gấp đôi): ĐÚNG 7 cast trong 5 s ở `boss-cast-high-4x`, cả lần chạy lại: phải XANH (trước đây ngưỡng 10 làm bench đỏ oan)
        expect(
          evaluatePerfResults(
            [okCast("c", { castsEmitted: 7, castPlayed: 5, castRejected: 2 })],
            budget,
          ).ok,
        ).toBe(true);
        // số đo thật của ba lần chạy lúc máy tải (bậc Thấp): 7 / 10, 9 / 8, 6 / 11 (phát / bỏ) đều phải XANH
        for (const [played, rejected] of [
          [7, 10],
          [9, 8],
          [6, 11],
        ])
          expect(
            evaluatePerfResults(
              [okCast("c", { castPlayed: played, castRejected: rejected })],
              budget,
            ).ok,
          ).toBe(true);
      });

      it("kế hoạch KHÔNG cast không bị đòi số cast (đo cũ giữ nguyên); bản tóm tắt ghi số cast gửi / phát / bỏ của kế hoạch cast", () => {
        expect(
          evaluatePerfResults(
            [okFx("burst", "low", { fxPlan: "burst", castsEmitted: null, castPlayed: null })],
            budget,
          ).ok,
        ).toBe(true);
        const md = formatSummary(
          evaluatePerfResults(
            [okCast("boss-cast-low-4x", { particleLimit: 60, emitterLimit: 4 })],
            budget,
          ),
        );
        expect(md).toContain(
          "boss-cast: 120 / 8; 104/120 · 8/8 · 8/8; cast 17 gửi / 26 phát / 9 bỏ",
        );
      });
    });

    it("bản tóm tắt có cột 'Hiệu ứng bắn thật' (kế hoạch, phát / bỏ, đỉnh / trần cứng); kịch bản không bắn ghi '-'", () => {
      const ev = evaluatePerfResults(
        [
          okFx("burst", "low", {
            fxPlan: "burst",
            fxPlayed: 85,
            fxDropped: 53,
            particlesPeak: 80,
            emittersPeak: 8,
            floatsPeak: 8,
            particleLimit: 60,
            emitterLimit: 4,
          }),
          ok("solo", "low"),
        ],
        budget,
      );
      const md = formatSummary(ev);
      expect(md).toContain("Hiệu ứng bắn thật");
      expect(md).toContain("burst: 85 / 53; 80/120 · 8/8 · 8/8");
      expect(md).toMatch(/`solo`\).*\| - \|/);
    });
  });

  it("bản tóm tắt Markdown nêu kịch bản vi phạm, có cột draw call, và ghi rõ chỉ không chặn FPS", () => {
    const ev = evaluatePerfResults([ok("a", "low", { updateP95Ms: 20 })], budget);
    const md = formatSummary(ev, { timeSlack: 1 });
    expect(md).toContain("❌ 1 chỉ số vượt ngân sách");
    expect(md).toContain("`a`: JS update p95 (ms) = 20");
    expect(md).toContain("Draw call p95");
    expect(md).toContain("4 / 60 (3)"); // p95 / trần (trung bình)
    expect(md).not.toMatch(/KHÔNG chặn.*drawCalls|không chặn trên FPS[^.]*drawCalls/i);
    expect(md).not.toContain("gán cứng");
    expect(md).toContain("Không chặn trên FPS");
    expect(formatSummary(evaluatePerfResults([ok("a", "low")], budget))).toContain(
      "✅ Mọi kịch bản",
    );
  });

  describe("parseOverlayCounts: hợp đồng với lớp phủ ?perf=1 (bài học #390: regex có dấu hai chấm không bao giờ khớp)", () => {
    const snap = (extras: Array<[string, string]>) => ({
      fps: 60,
      p95Ms: 16,
      tier: "high",
      mode: "auto",
      cssW: 390,
      cssH: 844,
      dpr: 2,
      renderScale: 1,
      heapMb: 30,
      governor: { downshifts: 0, badStreak: 0, goodStreak: 3 },
      extras,
    });

    it("đọc đúng chuỗi do CHÍNH formatPerfLines dựng ('hạt 30/520', 'emitter 10/24')", () => {
      const text = formatPerfLines(
        snap([
          ["hạt", "30/520"],
          ["emitter", "10/24"],
          ["fx bỏ", "0 (chữ 0)"],
        ]),
      ).join("\n");
      expect(parseOverlayCounts(text)).toEqual({
        particles: 30,
        particleLimit: 520,
        emitters: 10,
        emitterLimit: 24,
      });
    });

    it("chịu được dấu hai chấm / khoảng trắng; không tìm thấy thì null (KHÔNG mặc định 0)", () => {
      expect(parseOverlayCounts("hạt: 5 / 60\nemitter:1/4")).toMatchObject({
        particles: 5,
        particleLimit: 60,
        emitters: 1,
        emitterLimit: 4,
      });
      const none = { particles: null, particleLimit: null, emitters: null, emitterLimit: null };
      expect(parseOverlayCounts("")).toEqual(none);
      expect(parseOverlayCounts(undefined)).toEqual(none);
      expect(parseOverlayCounts("FPS 60  p95 16 ms\nheap 30 MB")).toEqual(none);
      // chữ "hạt" nằm giữa dòng khác không được tính
      expect(parseOverlayCounts("chất lượng hạt 3/4")).toEqual(none);
    });

    it("fx.ts đăng ký đúng hai khoá 'hạt' / 'emitter' với giá trị dạng `<số>/<trần>` (đổi tên là test đỏ)", () => {
      const src = fs.readFileSync(path.join(repo, "client/src/gfx/fx/fx.ts"), "utf8");
      expect(src).toMatch(/registerPerfStat\("hạt",[\s\S]*?\$\{l\.particles\}\/\$\{/);
      expect(src).toMatch(/registerPerfStat\("emitter",[\s\S]*?\$\{l\.emitters\}\/\$\{/);
    });

    it("harness dùng parseOverlayCounts, không còn regex tự chế đọc lớp phủ", () => {
      const src = fs.readFileSync(
        path.join(repo, "client/scripts/measure-mobile-perf.mjs"),
        "utf8",
      );
      expect(src).toContain("parseOverlayCounts(overlayText)");
      expect(src).not.toMatch(/overlayText\.match\(/);
    });
  });

  describe("ngân sách thiếu khoá, trần lệch mã, số đo hạt vắng", () => {
    it("đột biến: xoá / đổi tên khoá ngân sách -> ĐỎ (trước đây 9999 hạt vẫn xanh vì so với undefined)", () => {
      const broken = JSON.parse(JSON.stringify(budget));
      delete broken.runtime.tiers.mid.peakParticles;
      broken.runtime.tiers.mid.emitterBudget = "10";
      const ev = evaluatePerfResults([ok("a", "mid", { particles: 9999, emitters: 5 })], broken);
      expect(ev.ok).toBe(false);
      expect(ev.violations.map((v) => v.metric)).toEqual([
        "ngân sách của số hạt sống",
        "ngân sách của số emitter",
      ]);
    });

    it("trần hạt / emitter harness đọc từ lớp phủ phải khớp perf-budget.json (hồ sơ trong mã không được trôi khỏi ngân sách)", () => {
      const t = budget.runtime.tiers.mid;
      const same = ok("a", "mid", {
        particleLimit: t.peakParticles,
        emitterLimit: t.emitterBudget,
      });
      expect(evaluatePerfResults([same], budget).ok).toBe(true);
      const ev = evaluatePerfResults(
        [
          ok("a", "mid", {
            particleLimit: t.peakParticles + 10,
            emitterLimit: t.emitterBudget + 1,
          }),
        ],
        budget,
      );
      expect(ev.violations.map((v) => v.metric)).toEqual([
        "trần hạt của hồ sơ",
        "trần emitter của hồ sơ",
      ]);
    });

    it("số hạt null (không đọc được lớp phủ) -> ĐỎ thiếu số đo, không coi là 0", () => {
      const ev = evaluatePerfResults([ok("a", "low", { particles: null, emitters: null })], budget);
      expect(ev.ok).toBe(false);
      expect(ev.violations.map((v) => v.metric)).toEqual(["số hạt sống", "số emitter"]);
    });

    it("cảnh báo (không đỏ) khi MỌI kịch bản Vừa / Cao đều 0 hạt + 0 emitter; có một ca > 0 thì hết cảnh báo", () => {
      const allZero = evaluatePerfResults(
        [ok("l", "low"), ok("m", "mid"), ok("h", "high")],
        budget,
      );
      expect(allZero.ok).toBe(true);
      expect(allZero.warnings).toHaveLength(1);
      expect(formatSummary(allZero)).toContain("⚠️");
      const some = evaluatePerfResults(
        [ok("m", "mid"), ok("h", "high", { particles: 30 })],
        budget,
      );
      expect(some.warnings).toEqual([]);
      // chỉ có bậc Thấp (tắt hạt) thì không cảnh báo
      expect(evaluatePerfResults([ok("l", "low")], budget).warnings).toEqual([]);
    });
  });

  describe("CLI (mã thoát)", () => {
    const run = (
      results: unknown,
      extra: string[] = [],
      envOver: Record<string, string | undefined> = {},
    ) => {
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-perf-gate-"));
      try {
        const file = path.join(dir, "r.json");
        fs.writeFileSync(file, JSON.stringify(results));
        const env = { ...process.env };
        delete env.GITHUB_STEP_SUMMARY;
        delete env.PERF_TIME_SLACK;
        delete env.PERF_STRICT_JS;
        delete env.PERF_JS_REPORT_ONLY;
        for (const [k, v] of Object.entries(envOver)) {
          if (v === undefined) delete env[k];
          else env[k] = v;
        }
        return spawnSync(process.execPath, [gateScript, file, ...extra], { encoding: "utf8", env });
      } finally {
        fs.rmSync(dir, { recursive: true, force: true });
      }
    };

    it("xanh -> exit 0; vượt ngân sách -> exit 1 và in dòng ✗", () => {
      expect(run([ok("a", "low")]).status).toBe(0);
      const bad = run([ok("a", "low", { updateP95Ms: 50 })]);
      expect(bad.status).toBe(1);
      expect(bad.stderr).toContain("✗ a: JS update p95 (ms) = 50");
    });

    it("--time-slack nới ngân sách thời gian; giá trị rác -> exit 1; ghi bản tóm tắt vào --summary", () => {
      const slow = [ok("a", "low", { updateP95Ms: 12 })];
      expect(run(slow).status).toBe(1);
      expect(run(slow, ["--time-slack", "1.5"]).status).toBe(0);
      expect(run(slow, ["--time-slack", "abc"]).status).toBe(1);
      const sum = path.join(os.tmpdir(), `tg-perf-sum-${process.pid}.md`);
      try {
        expect(run(slow, ["--summary", sum]).status).toBe(1);
        expect(fs.readFileSync(sum, "utf8")).toContain("perf:mobile");
      } finally {
        fs.rmSync(sum, { force: true });
      }
    });

    it("tệp kết quả không đọc được / không phải JSON -> exit 1 (không xanh giả)", () => {
      const r = spawnSync(process.execPath, [gateScript, "/khong/co/tep.json"], {
        encoding: "utf8",
      });
      expect(r.status).toBe(1);
    });

    describe("#3376: jsReportOnly cho JS p95 tuyệt đối của cặp cảnh quan (4 nhánh + giữ cứng chỉ số khác)", () => {
      const pairSample = (over: Record<string, unknown> = {}) =>
        ok("lac_ha-high-base", "high", {
          pair: "lac_ha:high",
          role: "base",
          updateP95Ms: 22.4,
          particles: 30,
          emitters: 8,
          heapMb: 40,
          heapGcMb: 36,
          ready: true,
          tierActual: "high",
          loadAvg1: 4.5,
          ...over,
        });

      const pairBoth = (
        baseOver: Record<string, unknown> = {},
        candOver: Record<string, unknown> = {},
      ) => [
        pairSample(baseOver),
        pairSample({
          id: "lac_ha-high-cand",
          role: "cand",
          updateP95Ms: 22.5,
          ...candOver,
        }),
      ];

      it("nhánh 1 (pair + jsReportOnly + !strictJs): JS p95 vượt trần tuyệt đối chỉ cảnh báo, vẫn in số ở Job Summary", () => {
        const ev = evaluatePerfResults([pairSample()], budget, {
          timeSlack: 1.5,
          jsReportOnly: true,
          strictJs: false,
        });
        expect(ev.ok).toBe(true);
        expect(ev.violations).toEqual([]);
        expect(ev.warnings).toHaveLength(1);
        expect(ev.warnings[0]).toContain("lac_ha-high-base");
        expect(ev.warnings[0]).toContain("22.4");
        expect(ev.warnings[0]).toContain("19.5");
        const md = formatSummary(ev, { timeSlack: 1.5 });
        expect(md).toContain("22.4 / 19.5 ms");
        expect(md).toContain("⚠️ JS update p95 (ms)");
      });

      it("nhánh 2 (pair + jsReportOnly + strictJs): strictJs thắng jsReportOnly -> vẫn ĐỎ", () => {
        const ev = evaluatePerfResults([pairSample()], budget, {
          timeSlack: 1.5,
          jsReportOnly: true,
          strictJs: true,
        });
        expect(ev.ok).toBe(false);
        expect(ev.violations.map((v) => v.metric)).toEqual(["JS update p95 (ms)"]);
      });

      it("nhánh 3 (không pair + jsReportOnly + !strictJs): perf:mobile KHÔNG hạ sang cảnh báo -> vẫn ĐỎ", () => {
        const ev = evaluatePerfResults(
          [ok("crowd-high-4x", "high", { updateP95Ms: 22.4, particles: 30, emitters: 8 })],
          budget,
          { timeSlack: 1.5, jsReportOnly: true, strictJs: false },
        );
        expect(ev.ok).toBe(false);
        expect(ev.violations.map((v) => v.metric)).toEqual(["JS update p95 (ms)"]);
      });

      it("nhánh 4 (không pair + jsReportOnly + strictJs) và mặc định (pair + !jsReportOnly): vẫn ĐỎ", () => {
        const nonPairStrict = evaluatePerfResults(
          [ok("crowd-high-4x", "high", { updateP95Ms: 22.4, particles: 30, emitters: 8 })],
          budget,
          { timeSlack: 1.5, jsReportOnly: true, strictJs: true },
        );
        expect(nonPairStrict.ok).toBe(false);
        const pairDefault = evaluatePerfResults([pairSample()], budget, { timeSlack: 1.5 });
        expect(pairDefault.ok).toBe(false);
        expect(pairDefault.violations.map((v) => v.metric)).toEqual(["JS update p95 (ms)"]);
      });

      it("giữ cứng mọi chốt khác khi jsReportOnly trên pair: draw call vượt trần hoặc updateP95Ms thiếu/sai kiểu vẫn ĐỎ", () => {
        const badDraw = evaluatePerfResults(
          [pairSample({ drawCallsP95: budget.runtime.tiers.high.drawCalls + 1 })],
          budget,
          { timeSlack: 1.5, jsReportOnly: true, strictJs: false },
        );
        expect(badDraw.ok).toBe(false);
        expect(badDraw.violations.map((v) => v.metric)).toEqual(["draw call p95 mỗi khung"]);

        const missingJs = evaluatePerfResults([pairSample({ updateP95Ms: undefined })], budget, {
          timeSlack: 1.5,
          jsReportOnly: true,
          strictJs: false,
        });
        expect(missingJs.ok).toBe(false);
        expect(missingJs.violations.map((v) => v.metric)).toEqual(["JS update p95 (ms)"]);
      });

      it("CLI nối PERF_JS_REPORT_ONLY / --js-report-only và PERF_STRICT_JS / --strict-js tới cả evaluatePerfResults", () => {
        // Cặp nền + ứng viên vượt 19,5 ms (giống lượt 52192323327) nhưng draw call / heap / ready / tierActual đạt
        const pair = pairBoth();
        const softEnv = run(pair, ["--time-slack", "1.5"], {
          PERF_JS_REPORT_ONLY: "1",
          PERF_STRICT_JS: "0",
        });
        expect(softEnv.status, softEnv.stderr).toBe(0);
        expect(softEnv.stdout).toContain("22.4 / 19.5 ms");
        expect(softEnv.stdout).toContain("::warning::");

        const softFlag = run(pair, ["--time-slack", "1.5", "--js-report-only"]);
        expect(softFlag.status, softFlag.stderr).toBe(0);

        const strictEnv = run(pair, ["--time-slack", "1.5"], {
          PERF_JS_REPORT_ONLY: "1",
          PERF_STRICT_JS: "1",
        });
        expect(strictEnv.status).toBe(1);
        expect(strictEnv.stderr).toContain("✗ lac_ha-high-base: JS update p95 (ms) = 22.4");

        // Không có pair (perf:mobile) dù PERF_JS_REPORT_ONLY=1 vẫn thoát mã 1
        const mobileRes = run(
          [ok("crowd-high-4x", "high", { updateP95Ms: 22.4, particles: 30, emitters: 8 })],
          ["--time-slack", "1.5"],
          { PERF_JS_REPORT_ONLY: "1" },
        );
        expect(mobileRes.status).toBe(1);

        // Cặp có draw call vượt trần, ready=false hoặc tierActual lệch dù PERF_JS_REPORT_ONLY=1 vẫn thoát mã 1
        const badReady = run(pairBoth({}, { ready: false }), ["--time-slack", "1.5"], {
          PERF_JS_REPORT_ONLY: "1",
        });
        expect(badReady.status).toBe(1);
        const badTier = run(pairBoth({}, { tierActual: "mid" }), ["--time-slack", "1.5"], {
          PERF_JS_REPORT_ONLY: "1",
        });
        expect(badTier.status).toBe(1);
        const badDraw = run(
          pairBoth({ drawCallsP95: budget.runtime.tiers.high.drawCalls + 1 }),
          ["--time-slack", "1.5"],
          { PERF_JS_REPORT_ONLY: "1" },
        );
        expect(badDraw.status).toBe(1);
      });
    });
  });
});

describe("M6 #408 bước 4: harness đo cả bản đồ ngoài với sương + thời tiết + nước bật", () => {
  const src = fs.readFileSync(path.join(repo, "client/scripts/measure-mobile-perf.mjs"), "utf8");

  it("có kịch bản Âm Sương ở đủ ba bậc Thấp / Vừa / Cao (CPU 4x) và hai bản đồ mốc so sánh", () => {
    expect(src).toContain("id: `am-suong-${tier}-4x`");
    expect(src).toContain('["low", "mid", "high"].map((tier)');
    expect(src).toContain('AMBIENT_QUERY("am_suong")');
    expect(src).toContain('AMBIENT_QUERY("hac_phong")');
    expect(src).toContain('AMBIENT_QUERY("lac_ha")');
  });

  it("AMBIENT_QUERY bật sương + thời tiết + nước và chọn bản đồ qua ?map= mà client mock nhận đúng", () => {
    const m = /const AMBIENT_QUERY = \(mapId\) =>\s*`([^`]+)`;/.exec(src);
    expect(m, "không tìm thấy AMBIENT_QUERY").not.toBeNull();
    const q = new URLSearchParams(m![1].replace("${mapId}", "am_suong"));
    for (const k of ["weather", "fog", "water"]) expect(q.get(k), k).toBe("1"); // ?debug tắt mặc định cả ba
    expect(q.get("perf")).toBe("1"); // lớp phủ hạt / emitter cho cổng ngân sách
    expect(mockStartMapId(`?${q.toString()}`, false)).toBe("am_suong");
  });

  it("mọi bản đồ ngoài của shared đều có kịch bản đo (thêm bản đồ ngoài mới mà quên thì đỏ)", () => {
    for (const d of MAPS.filter((x) => !isDungeonMap(x.id))) {
      expect(getMap(d.id)).toBeDefined();
      expect(src, `thiếu kịch bản đo cho ${d.id}`).toContain(`AMBIENT_QUERY("${d.id}")`);
    }
  });
});
