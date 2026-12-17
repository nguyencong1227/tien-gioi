import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
// @ts-expect-error module .mjs thuần, không kèm .d.ts
import {
  SCENERY_DELTA_CAPS,
  SCENERY_DENSE_MAPS,
  SCENERY_DENSE_SUFFIX,
  SCENERY_LOAD_WARN,
  SCENERY_PAIR_MAPS,
  SCENERY_PAIR_TIERS,
  SCENERY_RESULT_FILES,
  evaluateSceneryDelta,
  formatSceneryDeltaSummary,
  groupSceneryPairs,
  isDensePair,
  MAX_REPEAT,
  median,
  parseRepeat,
  parseSceneryReady,
  sceneryDenseScenarios,
  sceneryPairScenarios,
  sceneryReadyJs,
  splitSceneryResults,
} from "./scenery-perf.mjs";

const repo = path.resolve(__dirname, "../..");
const gateScript = path.join(repo, "client/scripts/perf-gate.mjs");
const measureScript = path.join(repo, "client/scripts/measure-mobile-perf.mjs");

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

  describe("parseRepeat", () => {
    it("không có cờ -> 1; số nguyên 1..MAX_REPEAT hợp lệ", () => {
      expect(parseRepeat(null)).toEqual({ ok: true, value: 1 });
      expect(parseRepeat(undefined)).toEqual({ ok: true, value: 1 });
      expect(parseRepeat("1")).toEqual({ ok: true, value: 1 });
      expect(parseRepeat("3")).toEqual({ ok: true, value: 3 });
      expect(parseRepeat(String(MAX_REPEAT))).toEqual({ ok: true, value: MAX_REPEAT });
      expect(MAX_REPEAT).toBe(9);
    });

    it("0, vượt trần, số lẻ, âm, chữ, rỗng, ký hiệu khoa học / thập lục -> lỗi nêu giá trị nhận được", () => {
      for (const bad of ["0", "10", "99", "1.5", "-2", "abc", "", " ", "1e1", "0x2", "3 "]) {
        const r = parseRepeat(bad);
        expect(r.ok, JSON.stringify(bad)).toBe(false);
        expect(r.error, JSON.stringify(bad)).toContain(`nhận "${bad}"`);
        expect(r.error).toContain("--repeat");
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

  describe("lượt đo chưa sẵn sàng / tải máy (lát 2)", () => {
    it("ứng viên `ready: false` (cảnh quan rơi về cây mặc định) -> ĐỎ, KHÔNG xanh giả dù hiệu = 0", () => {
      const results = [
        half("p", "base", "low"),
        half("p", "cand", "low", { ready: false, readyNote: "cảnh quan KHÔNG thay cây (kept)" }),
      ];
      const ev = evaluateSceneryDelta(results);
      expect(ev.ok).toBe(false);
      expect(ev.violations[0]).toMatchObject({
        metric: "lượt đo ứng viên chưa sẵn sàng",
        actual: "cảnh quan KHÔNG thay cây (kept)",
      });
      // lượt hỏng bị loại khỏi trung vị nên cặp thiếu nửa ứng viên
      expect(ev.violations.some((v: { metric: string }) => v.metric === "nửa cặp")).toBe(true);
      expect(ev.rows[0].runs).toEqual({ base: 1, cand: 0 });
    });

    it("nền `ready: false` cũng ĐỎ; `ready: true` / không có trường thì bình thường", () => {
      const bad = evaluateSceneryDelta([
        half("p", "base", "low", { ready: false, readyNote: "lớp hình Tiled chưa dựng" }),
        half("p", "cand", "low"),
      ]);
      expect(bad.violations[0].metric).toBe("lượt đo nền chưa sẵn sàng");
      const ok = evaluateSceneryDelta([
        half("p", "base", "low", { ready: true }),
        half("p", "cand", "low", { ready: true }),
      ]);
      expect(ok.ok).toBe(true);
    });

    it("một lượt chưa sẵn sàng giữa các lượt tốt: vẫn ĐỎ (ghi nhận), nhưng trung vị chỉ lấy lượt tốt", () => {
      const results = [
        half("p", "base", "low", { updateP95Ms: 1 }, "b1"),
        half("p", "cand", "low", { updateP95Ms: 1.2, ready: true }, "c1"),
        half("p", "cand", "low", { updateP95Ms: 50, ready: false, readyNote: "đang rải" }, "c2"),
        half("p", "cand", "low", { updateP95Ms: 1.2, ready: true }, "c3"),
      ];
      const ev = evaluateSceneryDelta(results);
      expect(ev.ok).toBe(false);
      expect(ev.violations).toHaveLength(1);
      expect(ev.violations[0].id).toBe("c2");
      expect(ev.rows[0].deltas.updateP95Ms).toBe(0.2); // lượt 50 ms bị loại, không kéo trung vị
      expect(ev.rows[0].runs).toEqual({ base: 1, cand: 2 });
    });

    it("lượt đo hỏng bị bỏ khỏi trung vị thì CẢNH BÁO số lượt dùng được / tổng (nit của B ở #2175); đủ lượt thì im", () => {
      const results = [
        half("p", "base", "low", {}, "b1"),
        half("p", "base", "low", { heapGcMb: 0 }, "b2"), // collectGarbage lỗi
        half("p", "base", "low", { heapGcMb: 0 }, "b3"),
        half("p", "cand", "low", { heapGcMb: 36 }, "c1"),
      ];
      const ev = evaluateSceneryDelta(results);
      expect(ev.ok).toBe(true); // vẫn đo được từ một lượt tốt, chỉ cảnh báo
      expect(ev.warnings).toEqual([
        "p (low, 4x): Heap giữ sau GC: dùng được 1/3 lượt nền, 1/1 lượt ứng viên (lượt đo hỏng bị bỏ khỏi trung vị)",
      ]);
      expect(evaluateSceneryDelta(pairOf("low")).warnings).toEqual([]);
      expect(formatSceneryDeltaSummary(ev)).toContain("dùng được 1/3 lượt nền");
      // lượt hỏng ở phía ứng viên cũng phải được báo (không chỉ phía nền)
      const candBad = evaluateSceneryDelta([
        half("p", "base", "low", {}, "b1"),
        half("p", "cand", "low", {}, "c1"),
        half("p", "cand", "low", { updateP95Ms: Number.NaN }, "c2"),
      ]);
      expect(candBad.ok).toBe(true);
      expect(candBad.warnings).toEqual([
        "p (low, 4x): JS update p95: dùng được 1/1 lượt nền, 1/2 lượt ứng viên (lượt đo hỏng bị bỏ khỏi trung vị)",
      ]);
    });

    it("tải máy: hàng ghi tải CAO NHẤT các lượt; > SCENERY_LOAD_WARN thì CẢNH BÁO (không phải vi phạm)", () => {
      const calm = evaluateSceneryDelta([
        half("p", "base", "low", { loadAvg1: 1.2 }),
        half("p", "cand", "low", { loadAvg1: SCENERY_LOAD_WARN }),
      ]);
      expect(calm.ok).toBe(true);
      expect(calm.warnings).toEqual([]);
      expect(calm.rows[0].load).toBe(SCENERY_LOAD_WARN);
      const busy = evaluateSceneryDelta([
        half("p", "base", "low", { loadAvg1: 9.5 }),
        half("p", "cand", "low", { loadAvg1: 2 }),
      ]);
      expect(busy.ok).toBe(true); // cảnh báo KHÔNG đổi kết luận
      expect(busy.rows[0].load).toBe(9.5);
      expect(busy.warnings[0]).toContain("tải máy 9.5");
      const none = evaluateSceneryDelta(pairOf("low"));
      expect(none.rows[0].load).toBeNull();
      expect(none.warnings).toEqual([]);
    });

    it("bản tóm tắt có cột tải máy và dòng cảnh báo", () => {
      const md = formatSceneryDeltaSummary(
        evaluateSceneryDelta([
          half("p", "base", "low", { loadAvg1: 7 }),
          half("p", "cand", "low", { loadAvg1: 7 }),
        ]),
      );
      expect(md).toContain("| Tải máy |");
      expect(md).toContain("⚠️ p (low, 4x): tải máy 7");
    });
  });

  describe("JS p95 nhiễu theo tải máy (đo 18/12): vượt trần lúc tải cao chỉ cảnh báo", () => {
    const loaded = (load: number | undefined, js: number, extra: Row = {}) => [
      half("p", "base", "low", { loadAvg1: load }),
      half("p", "cand", "low", { loadAvg1: load, updateP95Ms: 1 + js, ...extra }),
    ];

    it("JS vượt trần + tải > SCENERY_LOAD_WARN -> xanh, có cảnh báo 'NHIỄU', hàng đánh dấu noisy", () => {
      const ev = evaluateSceneryDelta(loaded(SCENERY_LOAD_WARN + 0.1, 1.6));
      expect(ev.ok).toBe(true);
      expect(ev.violations).toEqual([]);
      expect(ev.rows[0].noisy).toBe(true);
      expect(ev.rows[0].bad).toEqual([]);
      expect(
        ev.warnings.some((w: string) => w.includes("coi là NHIỄU") && w.includes("thêm 1.6")),
      ).toBe(true);
    });

    it("tải đúng bằng ngưỡng (không vượt) hoặc không biết tải -> vẫn VI PHẠM", () => {
      expect(evaluateSceneryDelta(loaded(SCENERY_LOAD_WARN, 1.6)).ok).toBe(false);
      expect(evaluateSceneryDelta(loaded(undefined, 1.6)).ok).toBe(false);
    });

    it("strictJs: tải cao vẫn VI PHẠM (runner rảnh, --strict-js)", () => {
      const ev = evaluateSceneryDelta(loaded(20, 1.6), { strictJs: true });
      expect(ev.ok).toBe(false);
      expect(ev.violations[0].metric).toBe("JS update p95 thêm so với nền");
    });

    it("CHỈ JS được hạ: draw call và heap vượt trần lúc tải cao vẫn VI PHẠM CỨNG", () => {
      const draw = evaluateSceneryDelta(loaded(20, 0, { drawCallsP95: 9 }));
      expect(draw.ok).toBe(false);
      expect(draw.violations.map((v: { metric: string }) => v.metric)).toEqual([
        "Draw call p95 thêm so với nền",
      ]);
      const heap = evaluateSceneryDelta(loaded(20, 0, { heapGcMb: 50 }));
      expect(heap.ok).toBe(false);
      expect(heap.violations.map((v: { metric: string }) => v.metric)).toEqual([
        "Heap giữ sau GC thêm so với nền",
      ]);
    });

    it("JS vượt trần cùng lúc draw call vượt: JS chỉ cảnh báo, draw call vẫn đỏ", () => {
      const ev = evaluateSceneryDelta(loaded(20, 1.6, { drawCallsP95: 9 }));
      expect(ev.ok).toBe(false);
      expect(ev.violations).toHaveLength(1);
      expect(ev.rows[0].noisy).toBe(true);
    });

    it("bảng tóm tắt ghi '⚠️ JS nhiễu (tải cao)' thay vì ✅ sạch", () => {
      const md = formatSceneryDeltaSummary(evaluateSceneryDelta(loaded(20, 1.6)));
      expect(md).toContain("⚠️ JS nhiễu (tải cao)");
      expect(md).toContain("✅ Mọi cặp nằm trong trần chênh lệch.");
      expect(formatSceneryDeltaSummary(evaluateSceneryDelta(loaded(20, 0.1)))).not.toContain(
        "JS nhiễu (tải cao)",
      );
    });

    it("trong trần thì không đánh dấu noisy dù tải cao", () => {
      const ev = evaluateSceneryDelta(loaded(20, 0.1));
      expect(ev.ok).toBe(true);
      expect(ev.rows[0].noisy).toBeUndefined();
    });
  });

  describe("mốc đo máy rảnh đã commit (docs/perf-scenery-results.json, 18/12/2026)", () => {
    const base = JSON.parse(
      fs.readFileSync(path.join(repo, "docs/perf-scenery-results.json"), "utf8"),
    ) as Row[];

    it("đủ 36 lượt (2 bản đồ x 3 bậc x 2 vai x 3 lượt), mọi lượt sẵn sàng, đo lúc máy rảnh (tải <= 4)", () => {
      expect(base).toHaveLength(36);
      for (const r of base) {
        expect(r.ready, String(r.id)).toBe(true);
        expect(r.loadAvg1 as number, String(r.id)).toBeLessThanOrEqual(4);
      }
      expect(new Set(base.map((r) => r.pair))).toEqual(new Set(SCENERY_PAIR_MAPS));
      expect(new Set(base.map((r) => r.id)).size).toBe(12); // 12 kịch bản, mỗi cái 3 lượt
    });

    it("mốc nằm trong trần chênh lệch kể cả --strict-js (đổi trần / mã cổng phải đo lại mốc)", () => {
      const ev = evaluateSceneryDelta(base, { strictJs: true });
      expect(ev.violations).toEqual([]);
      expect(ev.ok).toBe(true);
      expect(ev.rows).toHaveLength(6);
      for (const r of ev.rows) expect(r.deltas.drawCallsP95, r.pair).toBe(0);
    });
  });

  describe("bộ kịch bản cặp (sceneryPairScenarios)", () => {
    const all = sceneryPairScenarios();
    it("kiem_trach + lac_ha x ba bậc x {nền, ứng viên} = 12 kịch bản, id duy nhất, CPU 4x, opt-in", () => {
      expect(SCENERY_PAIR_MAPS).toEqual(["kiem_trach", "lac_ha"]);
      expect(SCENERY_PAIR_TIERS).toEqual(["low", "mid", "high"]);
      expect(all).toHaveLength(12);
      expect(new Set(all.map((s: { id: string }) => s.id)).size).toBe(12);
      for (const sc of all) {
        expect(sc.cpuRate).toBe(4);
        expect(sc.optIn, sc.id).toBe(true); // KHÔNG vào ma trận chính / nightly
        expect(sc.pair, sc.id).toBe(sc.id.split("-")[2] === "kiem_trach" ? "kiem_trach" : "lac_ha");
      }
    });

    it("nền rồi ứng viên LIỀN NHAU (đo xen kẽ), cùng bản đồ + bậc", () => {
      for (let i = 0; i < all.length; i += 2) {
        expect(all[i].role).toBe("base");
        expect(all[i + 1].role).toBe("cand");
        expect(all[i].pair).toBe(all[i + 1].pair);
        expect(all[i].tier).toBe(all[i + 1].tier);
      }
    });

    it("`visual=1` viết RÕ ở cả hai nửa (`?debug=1` tắt đường kiểu mới); ứng viên = nền + đúng `&scenery=1`", () => {
      for (let i = 0; i < all.length; i += 2) {
        const [base, cand] = [all[i], all[i + 1]];
        expect(base.query).toContain("debug=1");
        expect(base.query).toContain("visual=1");
        expect(base.query).not.toContain("scenery");
        expect(base.query).not.toContain("visual=0");
        expect(cand.query).toBe(`${base.query}&scenery=1`);
        expect(base.query).toContain("crowd=50"); // cùng phép đo tay mục 7.1 của tài liệu
      }
    });

    it("tham số tuỳ chọn: một bản đồ, một bậc, CPU 6x", () => {
      const one = sceneryPairScenarios({ maps: ["lac_ha"], tiers: ["high"], cpuRate: 6 });
      expect(one.map((s: { id: string }) => s.id)).toEqual([
        "canh-quan-lac_ha-base-high-6x",
        "canh-quan-lac_ha-cand-high-6x",
      ]);
    });
  });

  describe("bộ RỪNG DÀY (sceneryDenseScenarios, mục 7.3, lát 4 của #2156)", () => {
    const dense = sceneryDenseScenarios();
    const normal = sceneryPairScenarios();

    it("kiem_trach + lac_ha x ba bậc x {nền, ứng viên} = 12 kịch bản, id duy nhất, CPU 4x, opt-in, camera ở cụm cây dày nhất", () => {
      expect(SCENERY_DENSE_MAPS).toEqual(["kiem_trach", "lac_ha"]);
      expect(dense).toHaveLength(12);
      expect(new Set(dense.map((s: { id: string }) => s.id)).size).toBe(12);
      for (const sc of dense) {
        expect(sc.cpuRate).toBe(4);
        expect(sc.optIn, sc.id).toBe(true);
        expect(sc.treeCluster, sc.id).toBe(true); // KHÔNG có cờ này thì camera ở trấn và ca không còn là "rừng dày"
        expect(isDensePair(sc.pair), sc.id).toBe(true);
        expect(sc.pair, sc.id).toBe(`${sc.id.split("-")[2]}${SCENERY_DENSE_SUFFIX}`);
      }
    });

    it("tách HẲN bộ thường: id không trùng, khoá cặp không trùng, bộ thường KHÔNG có `treeCluster`", () => {
      const ids = new Set(normal.map((s: { id: string }) => s.id));
      for (const sc of dense) expect(ids.has(sc.id), sc.id).toBe(false);
      const pairs = new Set(normal.map((s: { pair: string }) => s.pair));
      for (const sc of dense) expect(pairs.has(sc.pair), sc.id).toBe(false);
      for (const sc of normal) {
        expect(sc.treeCluster, sc.id).toBeUndefined();
        expect(isDensePair(sc.pair), sc.id).toBe(false);
      }
    });

    it("chỉ khác bộ thường ở camera: cùng địa chỉ, cùng bậc, nền rồi ứng viên liền nhau", () => {
      for (let i = 0; i < dense.length; i += 2) {
        expect(dense[i].role).toBe("base");
        expect(dense[i + 1].role).toBe("cand");
        expect(dense[i].pair).toBe(dense[i + 1].pair);
        expect(dense[i + 1].query).toBe(`${dense[i].query}&scenery=1`);
        expect(dense[i].query).toContain("visual=1");
      }
      const query = (
        list: { id: string; query: string }[],
        map: string,
        role: string,
        tier: string,
      ) => list.find((s) => s.id.includes(`-${map}`) && s.id.includes(`-${role}-${tier}-`))?.query;
      for (const map of SCENERY_DENSE_MAPS)
        for (const tier of SCENERY_PAIR_TIERS)
          for (const role of ["base", "cand"])
            expect(query(dense, map, role, tier), `${map} ${role} ${tier}`).toBe(
              query(normal, map, role, tier),
            );
    });

    it("tham số tuỳ chọn: một bản đồ, một bậc, CPU 6x", () => {
      const one = sceneryDenseScenarios({ maps: ["lac_ha"], tiers: ["low"], cpuRate: 6 });
      expect(one.map((s: { id: string }) => s.id)).toEqual([
        "canh-quan-lac_ha-rung-day-base-low-6x",
        "canh-quan-lac_ha-rung-day-cand-low-6x",
      ]);
    });

    it("isDensePair chỉ nhận khoá chuỗi có đúng hậu tố", () => {
      expect(isDensePair("kiem_trach-rung-day")).toBe(true);
      expect(isDensePair("kiem_trach")).toBe(false);
      expect(isDensePair("rung-day-kiem_trach")).toBe(false);
      expect(isDensePair(undefined)).toBe(false);
      expect(isDensePair(42)).toBe(false);
    });

    it("kết quả tách đúng hai bộ; dòng không có khoá cặp (kịch bản thường) và rác bị bỏ", () => {
      const a = half("kiem_trach", "base", "low");
      const b = half("kiem_trach-rung-day", "cand", "high");
      const normalRow = { id: "crowd-low-4x" }; // kịch bản thường, không `pair`
      const split = splitSceneryResults([a, b, normalRow, null, { pair: "" }, { pair: 7 }]);
      expect(split.pairs).toEqual([a]);
      expect(split.dense).toEqual([b]);
      expect(splitSceneryResults(undefined)).toEqual({ pairs: [], dense: [] });
    });

    it("hai bộ ghi ra HAI tệp khác nhau; tệp của bộ thường là tệp có mốc đã commit", () => {
      expect(SCENERY_RESULT_FILES.pairs).toBe("docs/perf-scenery-results.json");
      expect(SCENERY_RESULT_FILES.dense).toBe("docs/perf-scenery-rung-results.json");
      expect(SCENERY_RESULT_FILES.dense).not.toBe(SCENERY_RESULT_FILES.pairs);
    });

    it("cổng so từng khoá cặp riêng: rừng dày vượt trần không bị bộ thường 'pha loãng'", () => {
      const mixed = [
        ...pairOf("low", {}, "kiem_trach"),
        ...pairOf("low", { heap: 3.5 }, "kiem_trach-rung-day"),
      ];
      const ev = evaluateSceneryDelta(mixed);
      expect(ev.ok).toBe(false);
      expect(ev.violations.map((v: { id: string }) => v.id)).toEqual([
        "kiem_trach-rung-day (low, 4x)",
      ]);
    });
  });

  describe("sceneryReadyJs / parseSceneryReady (chạy biểu thức với `window` giả)", () => {
    const run = (role: "base" | "cand", scene: unknown) =>
      parseSceneryReady(
        new Function("window", `return ${sceneryReadyJs(role)}`)({ __scene: scene }),
      );

    it("nền: sẵn sàng khi lớp hình Tiled đã dựng cây; chưa có cảnh / chưa có cây thì chưa", () => {
      expect(run("base", undefined).ready).toBe(false);
      expect(run("base", { visualMap: {}, visualTrees: [] }).ready).toBe(false);
      expect(run("base", { visualTrees: [{}] }).ready).toBe(false);
      expect(run("base", { visualMap: {}, visualTrees: [{}] })).toEqual({
        ready: true,
        final: false,
        note: "",
      });
    });

    it("ứng viên: chỉ `done` + đã huỷ hết cây cũ mới sẵn sàng", () => {
      expect(run("cand", {}).ready).toBe(false); // chưa có `scenery` (cờ chưa nhận)
      expect(run("cand", { scenery: { state: "running" }, retiringTrees: [] }).ready).toBe(false);
      const draining = run("cand", { scenery: { state: "done" }, retiringTrees: [{}] });
      expect(draining.ready).toBe(false);
      expect(draining.note).toContain("còn huỷ cây cũ");
      expect(run("cand", { scenery: { state: "done" }, retiringTrees: [] }).ready).toBe(true);
      expect(run("cand", { scenery: { state: "done" } }).ready).toBe(true); // không có mảng huỷ = đã xong
    });

    it("ứng viên `kept`: KHÔNG đợi thêm (final), kèm lý do; `kept` + lỗi thì ghi lỗi", () => {
      const kept = run("cand", { scenery: { state: "kept" }, retiringTrees: [] });
      expect(kept).toMatchObject({ ready: false, final: true });
      expect(kept.note).toContain("giữ cây mặc định");
      expect(run("cand", { scenery: { state: "kept", error: "boom" } }).note).toContain("boom");
    });

    it("parseSceneryReady: rác / thiếu trường -> CHƯA sẵn sàng (không mặc định sẵn sàng)", () => {
      for (const raw of [undefined, null, "", "không phải JSON", "{}", '{"ready":"true"}', "[]"]) {
        expect(parseSceneryReady(raw).ready, String(raw)).toBe(false);
      }
      expect(parseSceneryReady('{"ready":true,"final":false,"note":"x"}').ready).toBe(true);
    });
  });

  describe("harness measure-mobile-perf.mjs (lát 2)", () => {
    const src = fs.readFileSync(measureScript, "utf8");

    it("nối bộ cặp, cờ --scenery-pairs / --repeat, chờ sẵn sàng và ghi trường cặp vào kết quả", () => {
      expect(src).toContain("...sceneryPairScenarios(),");
      expect(src).toContain('args.includes("--scenery-pairs")');
      expect(src).toContain("sceneryReadyJs(sc.role)");
      expect(src).toContain("pair: sc.pair,");
      expect(src).toContain("role: sc.role,");
      expect(src).toContain("ready: Boolean(pairReady?.ready)");
      expect(src).toContain("loadAvg1: Number(os.loadavg()[0].toFixed(2))");
      // lượt chưa sẵn sàng phải làm kịch bản KHÔNG được coi là đo được (mã thoát 1)
      expect(src).toMatch(/if \(!pairReady\?\.ready\) \{[\s\S]{0,700}?loadFailures\+\+/);
    });

    it("`--scenery-dense`: nối bộ rừng dày, lọc theo khoá cặp, ghi mỗi bộ một tệp (không ghi đè mốc bộ thường)", () => {
      expect(src).toContain("...sceneryDenseScenarios(),");
      expect(src).toContain('args.includes("--scenery-dense")');
      expect(src).toContain(
        "(s) => s.pair && (isDensePair(s.pair) ? wantSceneryDense : wantSceneryPairs)",
      );
      // chạy MỘT PHẦN: không được ghi đè bảng ma trận chính bằng kết quả rừng dày
      expect(src).toMatch(/wantSceneryPairs \|\|\s+wantSceneryDense \|\|/);
      expect(src).toContain("splitSceneryResults(pairItems)");
      expect(src).toContain("path.join(REPO, SCENERY_RESULT_FILES[kind])");
      // không còn đường ghi cứng vào tệp mốc của bộ thường
      expect(src).not.toContain('path.join(REPO, "docs/perf-scenery-results.json")');
      // camera lên cụm cây dày nhất là nhánh `treeCluster` có sẵn của harness: bộ rừng dày phải dựa đúng vào nó
      expect(src).toContain("if (sc.treeCluster) {");
    });

    it("`--avatar` KHÔNG kéo theo nhóm cặp (hai nhóm opt-in tách nhau); nhóm cặp không ghi đè ma trận chính", () => {
      expect(src).toContain("ALL_SCENARIOS.filter((s) => s.optIn && !s.pair)");
      expect(src).toMatch(/isQuick \|\|\s+wantAvatar \|\|\s+wantSceneryPairs \|\|/);
    });

    it("--repeat đọc bằng parseRepeat (hàm thuần, đã test riêng), giá trị xấu -> mã thoát 2 trước khi mở Chrome", () => {
      expect(src).toContain('parseRepeat(getArg("repeat"))');
      expect(src).toMatch(/if \(!repeatParsed\.ok\) \{[\s\S]{0,120}?process\.exit\(2\)/);
      expect(src).toContain("const repeatRuns = repeatParsed.value;");
    });
  });

  describe("CLI perf-gate.mjs", () => {
    const runEnv = (
      results: unknown,
      extraEnv: Record<string, string> = {},
      ...extra: string[]
    ) => {
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-scenery-gate-"));
      try {
        const file = path.join(dir, "r.json");
        fs.writeFileSync(file, JSON.stringify(results));
        const env = { ...process.env, ...extraEnv };
        delete env.GITHUB_STEP_SUMMARY;
        delete env.PERF_TIME_SLACK;
        if (!("PERF_STRICT_JS" in extraEnv)) delete env.PERF_STRICT_JS;
        return spawnSync(process.execPath, [gateScript, file, ...extra], { encoding: "utf8", env });
      } finally {
        fs.rmSync(dir, { recursive: true, force: true });
      }
    };
    const run = (results: unknown, ...extra: string[]) => runEnv(results, {}, ...extra);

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

    it("JS vượt trần lúc tải cao: exit 0 + cảnh báo; --strict-js (hoặc PERF_STRICT_JS=1) -> exit 1", () => {
      const rows = pairOf("low", { js: 1.6 }).map((r) => ({ ...r, loadAvg1: 12 }));
      const soft = run(rows);
      expect(soft.status).toBe(0);
      expect(soft.stdout).toContain(
        "::warning::kiem_trach-rung-day (low, 4x): JS update p95 thêm 1.6",
      );
      const hard = run(rows, "--strict-js");
      expect(hard.status).toBe(1);
      expect(hard.stderr).toContain("JS update p95 thêm so với nền = 1.6");
      expect(runEnv(rows, { PERF_STRICT_JS: "1" }).status).toBe(1);
    });

    it("tải máy cao -> exit 0 nhưng in ::warning::", () => {
      const rows = pairOf("low", { js: 0.1 }).map((r) => ({ ...r, loadAvg1: 12 }));
      const r = run(rows);
      expect(r.status).toBe(0);
      expect(r.stdout).toContain("::warning::kiem_trach-rung-day (low, 4x): tải máy 12");
    });

    it("lượt ứng viên chưa sẵn sàng (kept) -> exit 1", () => {
      const rows = pairOf("low").map((r) =>
        r.role === "cand" ? { ...r, ready: false, readyNote: "kept" } : r,
      );
      const r = run(rows);
      expect(r.status).toBe(1);
      expect(r.stderr).toContain("lượt đo ứng viên chưa sẵn sàng = kept");
    });

    it("thiếu một nửa cặp -> exit 1 (cổng bật mà thiếu số đo không được xanh)", () => {
      const r = run([half("p", "cand", "low")]);
      expect(r.status).toBe(1);
      expect(r.stderr).toContain("nửa cặp");
    });
  });
});
