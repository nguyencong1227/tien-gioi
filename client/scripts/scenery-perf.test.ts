import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
// @ts-expect-error module .mjs thuần, không kèm .d.ts
import {
  SCENERY_DELTA_CAPS,
  SCENERY_LOAD_WARN,
  SCENERY_CLUSTER_MAPS,
  SCENERY_PAIR_MAPS,
  SCENERY_PAIR_TIERS,
  SCENERY_READY_MAX_POLLS,
  SCENERY_READY_POLL_MS,
  SCENERY_READY_TIMEOUT_MS,
  evaluateSceneryDelta,
  formatSceneryDeltaSummary,
  groupSceneryPairs,
  halfPairWarning,
  MAX_REPEAT,
  median,
  mergeSceneryResults,
  mergeSceneryShardResults,
  parseOverlayTier,
  parseRepeat,
  parseSceneryReady,
  parseShard,
  planSceneryWrite,
  sceneryPairScenarios,
  sceneryReadyJs,
  sliceSceneryPairsByShard,
  tierMismatchNote,
} from "./scenery-perf.mjs";

const repo = path.resolve(__dirname, "../..");
const gateScript = path.join(repo, "client/scripts/perf-gate.mjs");
const measureScript = path.join(repo, "client/scripts/measure-mobile-perf.mjs");
const mergeScript = path.join(repo, "client/scripts/merge-scenery-shards.mjs");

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
      expect(MAX_REPEAT).toBe(10);
    });

    it("0, vượt trần, số lẻ, âm, chữ, rỗng, ký hiệu khoa học / thập lục -> lỗi nêu giá trị nhận được", () => {
      for (const bad of ["0", "11", "99", "1.5", "-2", "abc", "", " ", "1e1", "0x2", "3 "]) {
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

    it("jsReportOnly: JS vượt trần kể cả lúc tải <= 4 chỉ CẢNH BÁO, KHÔNG vi phạm; bảng đánh dấu cột JS là chỉ báo (runner CI 4 vCPU SwiftShader)", () => {
      const ev = evaluateSceneryDelta(loaded(3.95, 0.8), { jsReportOnly: true });
      expect(ev.ok).toBe(true);
      expect(ev.jsReportOnly).toBe(true);
      expect(ev.violations).toEqual([]);
      expect(ev.rows[0].jsReported).toBe(true);
      expect(ev.rows[0].bad).toEqual([]);
      expect(
        ev.warnings.some((w: string) => w.includes("chế độ chỉ báo JS p95") && w.includes("0.8")),
      ).toBe(true);
      const md = formatSceneryDeltaSummary(ev);
      expect(md).toContain("JS p95 thêm (ms, chỉ báo)");
      expect(md).toContain("⚠️ JS chỉ báo");
      // Kể cả khi KHÔNG vượt trần JS, bảng vẫn đánh dấu cột JS là chỉ báo; mặc định thì không
      const clean = evaluateSceneryDelta(loaded(3.95, 0.1), { jsReportOnly: true });
      expect(clean.ok).toBe(true);
      expect(clean.jsReportOnly).toBe(true);
      expect(formatSceneryDeltaSummary(clean)).toContain("JS p95 thêm (ms, chỉ báo)");
      const normal = evaluateSceneryDelta(loaded(3.95, 0.1));
      expect(normal.jsReportOnly).toBe(false);
      expect(formatSceneryDeltaSummary(normal)).not.toContain("chỉ báo");
    });

    it("jsReportOnly: draw call, heap, ready=false, tierActual sai, THIẾU số đo JS VẪN VI PHẠM CỨNG và strictJs thắng jsReportOnly", () => {
      const draw = evaluateSceneryDelta(loaded(3.95, 0.8, { drawCallsP95: 9 }), {
        jsReportOnly: true,
      });
      expect(draw.ok).toBe(false);
      expect(draw.violations.map((v: { metric: string }) => v.metric)).toEqual([
        "Draw call p95 thêm so với nền",
      ]);
      const heap = evaluateSceneryDelta(loaded(3.95, 0.8, { heapGcMb: 50 }), {
        jsReportOnly: true,
      });
      expect(heap.ok).toBe(false);
      expect(heap.violations.map((v: { metric: string }) => v.metric)).toEqual([
        "Heap giữ sau GC thêm so với nền",
      ]);
      const notReady = evaluateSceneryDelta(loaded(3.95, 0, { ready: false, readyNote: "kept" }), {
        jsReportOnly: true,
      });
      expect(notReady.ok).toBe(false);
      const wrongTier = evaluateSceneryDelta(loaded(3.95, 0, { tierActual: "mid" }), {
        jsReportOnly: true,
      });
      expect(wrongTier.ok).toBe(false);
      expect(
        wrongTier.violations.some((v: { metric: string }) => v.metric.includes("bậc thật")),
      ).toBe(true);
      const missingJs = evaluateSceneryDelta(loaded(3.95, 0, { updateP95Ms: null }), {
        jsReportOnly: true,
      });
      expect(missingJs.ok).toBe(false);
      expect(
        missingJs.violations.some((v: { metric: string }) => v.metric.includes("thiếu số đo")),
      ).toBe(true);
      // strictJs luôn thắng jsReportOnly nếu truyền cả hai
      const both = evaluateSceneryDelta(loaded(3.95, 0.8), {
        strictJs: true,
        jsReportOnly: true,
      });
      expect(both.ok).toBe(false);
      expect(both.jsReportOnly).toBe(false);
      expect(both.violations[0].metric).toBe("JS update p95 thêm so với nền");
      expect(formatSceneryDeltaSummary(both)).not.toContain("JS p95 thêm (ms, chỉ báo)");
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

  describe("ghép kết quả đo MỘT PHẦN vào tệp mốc (mergeSceneryResults / planSceneryWrite)", () => {
    const row = (id: string, v: number) => ({ id, updateP95Ms: v });
    const old = [row("a", 1), row("a", 2), row("a", 3), row("b", 4), row("b", 5), row("b", 6)];

    it("đo lại `a`: thay TRỌN các lượt cũ của `a` TẠI CHỖ (cùng vị trí), giữ nguyên `b` (nit 2 của B ở #2196: diff JSON gọn)", () => {
      const out = mergeSceneryResults(old, [row("a", 10), row("a", 20), row("a", 30)]);
      expect(out.map((r: { id: string }) => r.id)).toEqual(["a", "a", "a", "b", "b", "b"]);
      expect(out.slice(0, 3).map((r: { updateP95Ms: number }) => r.updateP95Ms)).toEqual([
        10, 20, 30,
      ]);
      expect(out.slice(3)).toEqual(old.slice(3));
    });

    it("mốc xếp theo khối lặp (a b a b a b): lượt mới thứ k thay ĐÚNG chỗ lượt cũ thứ k của cùng id", () => {
      const spread = [row("a", 1), row("b", 2), row("a", 3), row("b", 4), row("a", 5), row("b", 6)];
      const out = mergeSceneryResults(spread, [row("b", 20), row("b", 40), row("b", 60)]);
      expect(out).toEqual([
        row("a", 1),
        row("b", 20),
        row("a", 3),
        row("b", 40),
        row("a", 5),
        row("b", 60),
      ]);
    });

    it("mới ít hơn cũ: lượt cũ dư bị bỏ; mới nhiều hơn cũ: phần dư nối cuối; lượt mới không có id chuỗi nối cuối", () => {
      const fewer = mergeSceneryResults(old, [row("a", 10)]);
      expect(fewer.map((r: { id: string }) => r.id)).toEqual(["a", "b", "b", "b"]);
      const more = mergeSceneryResults(
        [row("a", 1), row("b", 2)],
        [row("a", 10), row("a", 20), row("a", 30)],
      );
      expect(more).toEqual([row("a", 10), row("b", 2), row("a", 20), row("a", 30)]);
      const noId = mergeSceneryResults([row("a", 1)], [{ updateP95Ms: 9 }, row("a", 2)]);
      expect(noId).toEqual([row("a", 2), { updateP95Ms: 9 }]);
    });

    it("id mới thì nối thêm, không mất lượt cũ nào; không sửa mảng đầu vào", () => {
      const snapshot = JSON.stringify(old);
      const fresh = [row("c", 7)];
      const out = mergeSceneryResults(old, fresh);
      expect(out).toHaveLength(7);
      expect(out.slice(0, 6)).toEqual(old);
      expect(JSON.stringify(old)).toBe(snapshot);
      expect(fresh).toHaveLength(1);
    });

    it("tệp cũ không phải mảng -> chỉ phần vừa đo; phần tử cũ không có id chuỗi được GIỮ (không đoán là trùng)", () => {
      expect(mergeSceneryResults(null, [row("a", 1)])).toEqual([row("a", 1)]);
      expect(mergeSceneryResults({ a: 1 }, [row("a", 1)])).toEqual([row("a", 1)]);
      const odd = [{ x: 1 }, { id: 5 }, null, row("a", 9)];
      expect(mergeSceneryResults(odd, [row("a", 1)])).toEqual([
        { x: 1 },
        { id: 5 },
        null,
        row("a", 1),
      ]);
    });

    it("planSceneryWrite: đo cả bộ (partial = false) -> GHI ĐÈ bằng kết quả mới, không đọc tệp cũ", () => {
      const p = planSceneryWrite({
        partial: false,
        existingText: JSON.stringify(old),
        fresh: [row("c", 7)],
      });
      expect(p).toEqual({ out: [row("c", 7)], merged: false, kept: 0, warn: "" });
    });

    it("planSceneryWrite: đo MỘT PHẦN -> GHÉP, báo số lượt cũ giữ lại", () => {
      const p = planSceneryWrite({
        partial: true,
        existingText: JSON.stringify(old),
        fresh: [row("a", 10)],
      });
      expect(p.merged).toBe(true);
      expect(p.kept).toBe(3); // ba lượt `b`
      expect(p.out).toHaveLength(4);
      expect(p.warn).toBe("");
    });

    it("đo MỘT NỬA cặp (chỉ nền hoặc chỉ ứng viên) -> ghép VẪN chạy nhưng kèm cảnh báo nêu cặp + vai (nit của B ở #2196)", () => {
      const pr = (pair: string, role: string, tier = "high") => ({
        id: `${pair}-${role}-${tier}`,
        pair,
        role,
        tier,
        cpu: "4x",
      });
      const half = planSceneryWrite({
        partial: true,
        existingText: JSON.stringify([pr("x", "base"), pr("x", "cand")]),
        fresh: [pr("x", "base")],
      });
      expect(half.merged).toBe(true);
      expect(half.warn).toContain("MỘT NỬA");
      expect(half.warn).toContain("x (high, 4x) chỉ base");
      // đủ hai vai -> không cảnh báo; nhiều lượt cùng vai vẫn là một vai
      expect(halfPairWarning([pr("x", "base"), pr("x", "base"), pr("x", "cand")])).toBe("");
      expect(halfPairWarning([pr("x", "cand"), pr("x", "cand")])).toContain(
        "x (high, 4x) chỉ cand",
      );
      // hai cặp khác bậc: chỉ cặp thiếu vai bị nêu
      const w = halfPairWarning([
        pr("x", "base", "low"),
        pr("x", "cand", "low"),
        pr("x", "base", "mid"),
      ]);
      expect(w).toContain("x (mid, 4x) chỉ base");
      expect(w).not.toContain("(low, 4x)");
      // kết quả không thuộc cặp nào (kịch bản thường) bị bỏ qua
      expect(halfPairWarning([{ id: "solo" }, { id: "q", pair: 5, role: "base" }])).toBe("");
    });

    it("planSceneryWrite: chưa có tệp cũ -> ghi phần vừa đo, không cảnh báo", () => {
      expect(planSceneryWrite({ partial: true, existingText: null, fresh: [row("a", 1)] })).toEqual(
        {
          out: [row("a", 1)],
          merged: false,
          kept: 0,
          warn: "",
        },
      );
    });

    it("planSceneryWrite: tệp cũ HỎNG (không phải JSON / không phải mảng) -> ghi phần vừa đo KÈM cảnh báo (không im lặng mất mốc)", () => {
      const bad = planSceneryWrite({ partial: true, existingText: "{hong", fresh: [row("a", 1)] });
      expect(bad.merged).toBe(false);
      expect(bad.out).toEqual([row("a", 1)]);
      expect(bad.warn).toContain("không đọc được");
      const notArr = planSceneryWrite({
        partial: true,
        existingText: '{"a":1}',
        fresh: [row("a", 1)],
      });
      expect(notArr.merged).toBe(false);
      expect(notArr.warn).toContain("không phải mảng");
    });
  });

  describe("mốc đo máy rảnh đã commit (docs/perf-scenery-results.json, 18/12/2026)", () => {
    const base = JSON.parse(
      fs.readFileSync(path.join(repo, "docs/perf-scenery-results.json"), "utf8"),
    ) as Row[];

    it("đủ 384 lượt (128 kịch bản x 3 lượt: 15 bản đồ + camera rừng dày, x 4 bậc gồm Rất cao x 2 vai), mọi lượt sẵn sàng, đo lúc máy rảnh (tải <= 4)", () => {
      expect(base).toHaveLength(384);
      for (const r of base) {
        expect(r.ready, String(r.id)).toBe(true);
        expect(r.loadAvg1 as number, String(r.id)).toBeLessThanOrEqual(4);
        // bậc THẬT của trang (lớp phủ ?perf=1) phải bằng bậc yêu cầu: mốc ghép tay không được mang số đo của bậc khác (nit của B ở #2211);
        // bậc Rất cao BẮT BUỘC có `tierActual` (lượt Thấp / Vừa / Cao đo trước khi harness ghi trường này nên chỉ kiểm khi có)
        if (r.tier === "ultra") expect(r.tierActual, `${r.id}: thiếu tierActual`).toBeDefined();
        if (r.tierActual !== undefined)
          expect(r.tierActual, `${r.id}: bậc thật lệch bậc yêu cầu`).toBe(r.tier);
      }
      // mốc phủ ĐÚNG bộ kịch bản hiện tại (thêm bản đồ / ca vào `scenery-perf.mjs` mà không đo lại mốc thì ca này ĐỎ)
      expect(new Set(base.map((r) => r.pair))).toEqual(
        new Set([
          ...SCENERY_PAIR_MAPS,
          ...SCENERY_CLUSTER_MAPS.map((m: string) => `${m}-rung-day`),
        ]),
      );
      expect(new Set(base.map((r) => r.id))).toEqual(
        new Set(sceneryPairScenarios().map((s: { id: string }) => s.id)),
      );
    });

    it("mốc nằm trong trần chênh lệch kể cả --strict-js (đổi trần / mã cổng phải đo lại mốc)", () => {
      const ev = evaluateSceneryDelta(base, { strictJs: true });
      expect(ev.violations).toEqual([]);
      expect(ev.ok).toBe(true);
      expect(ev.rows).toHaveLength(64); // 16 khoá cặp (15 bản đồ + camera rừng dày) x 4 bậc (kể cả Rất cao)
      // ứng viên KHÔNG THÊM draw call nào (hình tạm thay cây 1:1); có thể ÍT hơn nền (`kiem_trach` Rất cao 9 -> 8)
      for (const r of ev.rows)
        expect(r.deltas.drawCallsP95, `${r.pair} ${r.tier}`).toBeLessThanOrEqual(0);
      // mỗi khoá cặp đủ 3 lượt nền + 3 lượt ứng viên (mốc ghép tay từ nhiều đợt đo: một lượt đổi `role` làm trung vị lệch mà id / pair vẫn đủ; nit của B ở #2193)
      for (const r of ev.rows) expect(r.runs, `${r.pair} ${r.tier}`).toEqual({ base: 3, cand: 3 });
    });
  });

  describe('bậc THẬT của trang (parseOverlayTier / tierMismatchNote): chặn số đo "Rất cao" thực ra là bậc khác', () => {
    it("parseOverlayTier đọc bậc từ dòng lớp phủ ?perf=1, không phân biệt hoa thường; rác / rỗng -> null", () => {
      expect(parseOverlayTier("FPS 60  p95 16.7 ms | chất lượng high (high)  hạ 0  xấu 0")).toBe(
        "high",
      );
      expect(parseOverlayTier("x | chất lượng ULTRA (ultra) | y")).toBe("ultra");
      expect(parseOverlayTier("chất lượng mid (mid)")).toBe("mid");
      expect(parseOverlayTier("chất lượng low (low)")).toBe("low");
      for (const bad of [
        "",
        "FPS 60",
        "chất lượng cao (high)",
        "chất lượng xyz (xyz)",
        null,
        undefined,
      ]) {
        expect(parseOverlayTier(bad as string), String(bad)).toBeNull();
      }
    });

    it("tierMismatchNote: đúng bậc -> rỗng; bậc khác hoặc không đọc được -> LÝ DO (không đoán là đúng)", () => {
      expect(tierMismatchNote("ultra", "ultra")).toBe("");
      expect(tierMismatchNote("low", "low")).toBe("");
      expect(tierMismatchNote("ultra", "mid")).toContain("THẬT là mid");
      expect(tierMismatchNote("ultra", "mid")).toContain("yêu cầu ultra");
      expect(tierMismatchNote("high", null)).toContain("không đọc được");
    });

    it("lượt rơi về bậc khác làm cổng ĐỎ (ready = false + readyNote): không xanh giả", () => {
      const note = tierMismatchNote("ultra", "mid");
      const row = (role: "base" | "cand") =>
        half("p", role, "ultra", { ready: false, readyNote: note });
      const ev = evaluateSceneryDelta([row("base"), row("cand")]);
      expect(ev.ok).toBe(false);
      expect(ev.violations.length).toBeGreaterThan(0);
    });
  });

  describe("bộ kịch bản cặp (sceneryPairScenarios)", () => {
    const all = sceneryPairScenarios();
    it("mười lăm bản đồ + camera rừng dày x bốn bậc (kể cả Rất cao) x {nền, ứng viên} = 128 kịch bản, id duy nhất, CPU 4x, opt-in", () => {
      expect(SCENERY_PAIR_MAPS).toEqual([
        "kiem_trach",
        "lac_ha",
        "hac_phong",
        "am_suong",
        "han_van",
        "lang_hoang",
        "uy_van",
        "trieu_khu",
        "u_hon_dien",
        "thien_mon_ha",
        "ma_xa_hoang",
        "ho_lam_hai",
        "u_hung_linh",
        "liet_ho_hoang",
        "linh_vien_son",
      ]);
      expect(SCENERY_CLUSTER_MAPS).toEqual(["kiem_trach"]);
      expect(SCENERY_PAIR_TIERS).toEqual(["low", "mid", "high", "ultra"]);
      expect(all).toHaveLength(15 * 4 * 2 + 1 * 4 * 2);
      expect(new Set(all.map((s: { id: string }) => s.id)).size).toBe(128);
      for (const sc of all) {
        expect(sc.cpuRate).toBe(4);
        expect(sc.optIn, sc.id).toBe(true); // KHÔNG vào ma trận chính / nightly
        const rung = sc.id.includes("-rung-");
        const map = sc.id.split("-")[2]; // canh-quan-<bản đồ>[-rung]-<vai>-<bậc>-<cpu>x (tên bản đồ có gạch dưới, không gạch nối)
        expect(sc.pair, sc.id).toBe(rung ? `${map}-rung-day` : map);
        expect(Boolean(sc.treeCluster), sc.id).toBe(rung);
      }
    });

    it("`desktop: true` CHỈ ở bậc ultra (Rất cao chỉ có ở máy tính), kể cả ca camera rừng dày; low / mid / high giữ viewport điện thoại", () => {
      for (const sc of all) {
        expect(Boolean(sc.desktop), sc.id).toBe(sc.tier === "ultra");
      }
      expect(all.filter((x: { desktop?: boolean }) => x.desktop)).toHaveLength(32); // (15 bản đồ + 1 camera rừng dày) x 2 vai
    });

    it("camera rừng dày: chỉ bản đồ trong SCENERY_CLUSTER_MAPS, cùng truy vấn với ca thường (khác nhau CHỈ ở treeCluster)", () => {
      const rung = all.filter((s: { treeCluster?: boolean }) => s.treeCluster);
      expect(rung).toHaveLength(8);
      for (const sc of rung) {
        const normal = all.find((x: { id: string }) => x.id === sc.id.replace("-rung-", "-"));
        expect(normal, sc.id).toBeTruthy();
        expect(sc.query, sc.id).toBe(normal.query);
        expect(sc.tier).toBe(normal.tier);
      }
      expect(
        sceneryPairScenarios({ clusterMaps: [] }).some(
          (s: { treeCluster?: boolean }) => s.treeCluster,
        ),
      ).toBe(false);
    });

    it("nền rồi ứng viên LIỀN NHAU (đo xen kẽ), cùng bản đồ + bậc", () => {
      for (let i = 0; i < all.length; i += 2) {
        expect(all[i].role).toBe("base");
        expect(all[i + 1].role).toBe("cand");
        expect(all[i].pair).toBe(all[i + 1].pair);
        expect(all[i].tier).toBe(all[i + 1].tier);
      }
    });

    it("`visual=1` viết RÕ ở cả hai nửa (`?debug=1` tắt đường kiểu mới); nền mang `&scenery=0` tường minh (đón L5 bật mặc định), ứng viên thay bằng `&scenery=1`", () => {
      for (let i = 0; i < all.length; i += 2) {
        const [base, cand] = [all[i], all[i + 1]];
        expect(base.query, base.id).toContain("debug=1");
        expect(base.query, base.id).toContain("visual=1");
        expect(base.query, base.id).toMatch(/&scenery=0$/);
        expect(base.query, base.id).not.toContain("scenery=1");
        expect(base.query, base.id).not.toContain("visual=0");
        expect(cand.query, cand.id).toBe(base.query.replace(/&scenery=0$/, "&scenery=1"));
        expect(base.query, base.id).toContain("crowd=50"); // cùng phép đo tay mục 7.1 của tài liệu
      }
    });

    it("tham số tuỳ chọn: một bản đồ, một bậc, CPU 6x", () => {
      const one = sceneryPairScenarios({
        maps: ["lac_ha"],
        tiers: ["high"],
        cpuRate: 6,
        clusterMaps: [],
      });
      expect(one.map((s: { id: string }) => s.id)).toEqual([
        "canh-quan-lac_ha-base-high-6x",
        "canh-quan-lac_ha-cand-high-6x",
      ]);
    });
  });

  describe("sceneryReadyJs / parseSceneryReady (chạy biểu thức với `window` giả)", () => {
    const run = (role: "base" | "cand", scene: unknown) =>
      parseSceneryReady(
        new Function("window", `return ${sceneryReadyJs(role)}`)({ __scene: scene }),
      );

    it("nền: sẵn sàng khi lớp hình Tiled đã dựng cây và cảnh quan TẮT; nếu `window.__scene.scenery` tồn tại -> đỏ ngay (`final: true`, chặn xanh giả L5)", () => {
      expect(run("base", undefined).ready).toBe(false);
      expect(run("base", { visualMap: {}, visualTrees: [] }).ready).toBe(false);
      expect(run("base", { visualTrees: [{}] }).ready).toBe(false);
      expect(run("base", { visualMap: {}, visualTrees: [{}] })).toEqual({
        ready: true,
        final: false,
        note: "",
      });
      for (const scenery of [{ state: "done" }, { state: "running" }, { state: "kept" }, {}]) {
        const r = run("base", { visualMap: {}, visualTrees: [{}], scenery });
        expect(r.ready, JSON.stringify(scenery)).toBe(false);
        expect(r.final, JSON.stringify(scenery)).toBe(true);
        expect(r.note, JSON.stringify(scenery)).toContain("nửa nền lại bật cảnh quan");
      }
    });

    it("ứng viên: chỉ `done` + đã huỷ hết cây cũ + đã ghi xong thảm chờ mới sẵn sàng", () => {
      expect(run("cand", {}).ready).toBe(false); // chưa có `scenery` (cờ chưa nhận)
      expect(run("cand", { scenery: { state: "running" }, retiringTrees: [] }).ready).toBe(false);
      const draining = run("cand", { scenery: { state: "done" }, retiringTrees: [{}] });
      expect(draining.ready).toBe(false);
      expect(draining.note).toContain("còn huỷ cây cũ");
      // lát 3b-2 (#2264): thảm ghi dần theo lô -> còn `thamPending` hoặc `pendingGridTiles` thì chưa sẵn sàng
      const putting = run("cand", {
        scenery: { state: "done", thamPending: 800 },
        retiringTrees: [],
        pendingGridTiles: [],
      });
      expect(putting).toMatchObject({ ready: false, final: false });
      expect(putting.note).toContain("còn ghi thảm");
      expect(putting.note).not.toContain("còn huỷ cây cũ");
      const queued = run("cand", {
        scenery: { state: "done", thamPending: 0 },
        retiringTrees: [],
        pendingGridTiles: [{}],
      });
      expect(queued).toMatchObject({ ready: false, final: false });
      expect(queued.note).toContain("còn ghi thảm");
      const both = run("cand", {
        scenery: { state: "done", thamPending: 400 },
        retiringTrees: [{}],
      });
      expect(both.ready).toBe(false);
      expect(both.note).toContain("còn huỷ cây cũ");
      expect(both.note).toContain("còn ghi thảm");
      expect(
        run("cand", {
          scenery: { state: "done", thamPending: 0 },
          retiringTrees: [],
          pendingGridTiles: [],
        }).ready,
      ).toBe(true);
      expect(run("cand", { scenery: { state: "done" }, retiringTrees: [] }).ready).toBe(true);
      expect(run("cand", { scenery: { state: "done" } }).ready).toBe(true); // tương thích ngược khi chưa có mảng huỷ / thảm chờ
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

    it("`--avatar` KHÔNG kéo theo nhóm cặp (hai nhóm opt-in tách nhau); nhóm cặp không ghi đè ma trận chính", () => {
      // (`--cast`, #2365 PR 4, là nhóm opt-in thứ ba: `--avatar` cũng KHÔNG kéo nó theo)
      expect(src).toContain("ALL_SCENARIOS.filter((s) => s.optIn && !s.pair && !s.castPerf)");
      expect(src).toMatch(/isQuick \|\|\s+wantAvatar \|\|\s+wantCast \|\|\s+wantSceneryPairs \|\|/);
    });

    it("kịch bản `desktop` đặt viewport máy tính 1472x832 + giả 8 lõi, cửa sổ camera rừng dày 46x26; lượt cặp qua cổng bậc thật", () => {
      expect(src).toContain("width: 1472, height: 832, deviceScaleFactor: 1, mobile: false");
      expect(src).toContain("width: 390, height: 844, deviceScaleFactor: 2, mobile: true");
      expect(src).toContain(
        '"Emulation.setHardwareConcurrencyOverride", { hardwareConcurrency: 8 }',
      );
      expect(src).toContain("sc.desktop ? [46, 26] : [40, 22]");
      expect(src).toContain("tierMismatchNote(sc.tier, tierActual)");
      expect(src).toContain("ready: Boolean(pairReady?.ready) && !tierNote");
    });

    it("--write ghi mốc cặp qua planSceneryWrite; chạy MỘT PHẦN (--only / --tier / --cpu / --quick / --shard) thì partial = true (ghép, không ghi đè)", () => {
      expect(src).toContain("planSceneryWrite({");
      expect(src).toMatch(
        /partial:\s*isQuick\s*\|\|\s*Boolean\(filterOnly\)\s*\|\|\s*Boolean\(filterTier\)\s*\|\|\s*Boolean\(filterCpu\)\s*\|\|\s*Boolean\(shardSpec\)/,
      );
      expect(src).toContain("fresh: pairItems,");
      expect(src).toContain("JSON.stringify(plan.out, null, 2)");
    });

    it("--repeat và --shard đọc bằng hàm thuần (parseRepeat / parseShard), giá trị xấu thoát mã 2 TRƯỚC khi mở Chrome", () => {
      expect(src).toContain('parseRepeat(getArg("repeat"))');
      expect(src).toMatch(/if \(!repeatParsed\.ok\) \{[\s\S]{0,120}?process\.exit\(2\)/);
      expect(src).toContain("const repeatRuns = repeatParsed.value;");
      expect(src).toContain('parseShard(getArg("shard"))');
      expect(src).toMatch(/if \(!shardParsed\.ok\) \{[\s\S]{0,120}?process\.exit\(2\)/);
      expect(src).toContain("sliceSceneryPairsByShard(scenariosToRun, shardSpec)");
      // Chrome chỉ được khởi động SAU khi lọc shard (shard rỗng khi --only không tốn lần mở Chrome)
      const sliceIdx = src.indexOf("sliceSceneryPairsByShard(scenariosToRun, shardSpec)");
      const launchIdx = src.indexOf("await launchChrome(");
      expect(sliceIdx).toBeGreaterThan(-1);
      expect(launchIdx).toBeGreaterThan(sliceIdx);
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
        if (!("PERF_JS_REPORT_ONLY" in extraEnv)) delete env.PERF_JS_REPORT_ONLY;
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

    it("JS vượt trần lúc tải <= 4: mặc định exit 1; --js-report-only (hoặc PERF_JS_REPORT_ONLY=1) -> exit 0 + cảnh báo, nhưng draw call / --strict-js vẫn exit 1", () => {
      const rows = pairOf("low", { js: 0.8 }).map((r) => ({ ...r, loadAvg1: 3.95 }));
      expect(run(rows).status).toBe(1);
      const rep = run(rows, "--js-report-only");
      expect(rep.status).toBe(0);
      expect(rep.stdout).toContain("::warning::kiem_trach-rung-day (low, 4x): JS update p95");
      expect(runEnv(rows, { PERF_JS_REPORT_ONLY: "1" }).status).toBe(0);
      // Cổng cứng draw call vẫn đỏ dù js-report-only
      const badDraw = pairOf("low", { js: 0.8, draw: 3 }).map((r) => ({ ...r, loadAvg1: 3.95 }));
      expect(run(badDraw, "--js-report-only").status).toBe(1);
      // --strict-js thắng --js-report-only
      expect(run(rows, "--strict-js", "--js-report-only").status).toBe(1);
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

  describe("hạn chờ pairReady cho cặp cảnh quan (#2156, sau thảm #2264)", () => {
    it("nới hạn chờ lên >= 60 s (<= 120 s) và đồng bộ chu kỳ thăm dò", () => {
      expect(SCENERY_READY_TIMEOUT_MS).toBeGreaterThanOrEqual(60_000);
      expect(SCENERY_READY_TIMEOUT_MS).toBeLessThanOrEqual(120_000);
      expect(SCENERY_READY_POLL_MS).toBeGreaterThan(0);
      expect(SCENERY_READY_MAX_POLLS * SCENERY_READY_POLL_MS).toBeGreaterThanOrEqual(
        SCENERY_READY_TIMEOUT_MS,
      );
    });

    it("measure-mobile-perf.mjs dùng hằng SCENERY_READY_* (không hard-code lại 150 / 30 s)", () => {
      const src = fs.readFileSync(measureScript, "utf8");
      expect(src).toContain("SCENERY_READY_MAX_POLLS");
      expect(src).toContain("SCENERY_READY_POLL_MS");
      expect(src).toContain("SCENERY_READY_TIMEOUT_MS");
      expect(src).not.toMatch(/for\s*\(\s*let\s+i\s*=\s*0;\s*i\s*<\s*150;/);
      expect(src).not.toContain("chưa ở đúng đường vẽ sau 30 s");
    });
  });

  describe("chia shard theo cặp và gộp kết quả shard (#3374)", () => {
    it("parseShard: null/undefined -> null; <k>/<n> hợp lệ; rỗng / ngoài biên / rác -> lỗi nêu --shard", () => {
      expect(parseShard(null)).toEqual({ ok: true, value: null });
      expect(parseShard(undefined)).toEqual({ ok: true, value: null });
      expect(parseShard("1/1")).toEqual({ ok: true, value: { index: 1, total: 1 } });
      expect(parseShard("1/2")).toEqual({ ok: true, value: { index: 1, total: 2 } });
      expect(parseShard("2/2")).toEqual({ ok: true, value: { index: 2, total: 2 } });
      expect(parseShard("2/3")).toEqual({ ok: true, value: { index: 2, total: 3 } });
      for (const bad of [
        "",
        " ",
        "0/2",
        "3/2",
        "1/0",
        "0/0",
        "-1/2",
        "1/2 ",
        " 1/2",
        "abc",
        "1/2/3",
      ]) {
        const r = parseShard(bad);
        expect(r.ok, JSON.stringify(bad)).toBe(false);
        expect(r.error, JSON.stringify(bad)).toContain("--shard");
        expect(r.error, JSON.stringify(bad)).toContain(`nhận "${bad}"`);
      }
    });

    it("sliceSceneryPairsByShard: giữ nguyên cặp base+cand liền nhau, phân hoạch đủ không trùng, tách hai bản đồ nặng vào hai shard khác nhau", () => {
      const high = sceneryPairScenarios({ tiers: ["high"] }) as {
        id: string;
        pair: string;
        role: string;
        tier: string;
      }[];
      expect(sliceSceneryPairsByShard(high, null)).toEqual(high);
      expect(sliceSceneryPairsByShard(high, { index: 1, total: 1 })).toEqual(high);

      for (const total of [2, 3, 4]) {
        const shards = Array.from({ length: total }, (_, i) =>
          sliceSceneryPairsByShard(high, { index: i + 1, total }),
        );
        const allIds = new Set<string>();
        for (const sh of shards) {
          expect(sh.length % 2, `total=${total} phải luôn chẵn (base+cand)`).toBe(0);
          for (let i = 0; i < sh.length; i += 2) {
            expect(sh[i].role).toBe("base");
            expect(sh[i + 1].role).toBe("cand");
            expect(sh[i].pair).toBe(sh[i + 1].pair);
            expect(sh[i].tier).toBe(sh[i + 1].tier);
          }
          for (const sc of sh) {
            expect(allIds.has(sc.id), `trùng ${sc.id} ở total=${total}`).toBe(false);
            allIds.add(sc.id);
          }
        }
        expect(allIds).toEqual(new Set(high.map((s) => s.id)));
      }

      // Với 2 shard cho 16 cặp: mỗi shard đúng 8 cặp (16 kịch bản); kiem_trach (0) và kiem_trach-rung-day (15) khác shard
      const s1 = sliceSceneryPairsByShard(high, { index: 1, total: 2 });
      const s2 = sliceSceneryPairsByShard(high, { index: 2, total: 2 });
      expect(s1).toHaveLength(16);
      expect(s2).toHaveLength(16);
      const s1Pairs = new Set(s1.map((s: { pair: string }) => s.pair));
      const s2Pairs = new Set(s2.map((s: { pair: string }) => s.pair));
      expect(s1Pairs.has("kiem_trach")).toBe(true);
      expect(s2Pairs.has("kiem_trach-rung-day")).toBe(true);
      expect(s1Pairs.has("kiem_trach-rung-day")).toBe(false);

      // Kịch bản thường không có pair được giữ nguyên
      const solo = { id: "plain-1", tier: "high", cpuRate: 4 };
      expect(sliceSceneryPairsByShard([solo], { index: 2, total: 2 })).toEqual([solo]);
    });

    it("mergeSceneryShardResults: gộp đủ shard -> ok; thiếu id / trùng giữa shard / id lạ / mảng rỗng -> ĐỎ", () => {
      const high = sceneryPairScenarios({ tiers: ["high"] }) as {
        id: string;
        pair: string;
        role: "base" | "cand";
      }[];
      const expectedIds = high.map((s) => s.id);
      const makeRows = (subset: typeof high, repeat = 3) =>
        Array.from({ length: repeat }, () =>
          subset.map((s) => half(s.pair, s.role, "high", {}, s.id)),
        ).flat();
      const s1 = makeRows(sliceSceneryPairsByShard(high, { index: 1, total: 2 }));
      const s2 = makeRows(sliceSceneryPairsByShard(high, { index: 2, total: 2 }));

      const ok = mergeSceneryShardResults({ shardArrays: [s1, s2], expectedIds });
      expect(ok.ok).toBe(true);
      expect(ok.merged).toHaveLength(96); // 32 kịch bản x 3 lượt
      expect(ok.missing).toEqual([]);
      expect(ok.duplicates).toEqual([]);
      expect(ok.unexpected).toEqual([]);

      // Thiếu shard 2
      const miss = mergeSceneryShardResults({ shardArrays: [s1], expectedIds });
      expect(miss.ok).toBe(false);
      expect(miss.missing).toHaveLength(16);

      // Trùng 1 id giữa hai shard
      const dup = mergeSceneryShardResults({ shardArrays: [s1, [...s2, s1[0]]], expectedIds });
      expect(dup.ok).toBe(false);
      expect(dup.duplicates).toEqual([s1[0].id]);

      // Lọt id lạ của bậc khác vào tệp gộp
      const extra = mergeSceneryShardResults({
        shardArrays: [
          s1,
          [...s2, half("lac_ha", "base", "low", {}, "canh-quan-lac_ha-base-low-4x")],
        ],
        expectedIds,
      });
      expect(extra.ok).toBe(false);
      expect(extra.unexpected).toEqual(["canh-quan-lac_ha-base-low-4x"]);

      // Mảng shard rỗng hoặc phần tử không phải mảng
      expect(mergeSceneryShardResults({ shardArrays: [], expectedIds }).ok).toBe(false);
      expect(
        mergeSceneryShardResults({ shardArrays: ["rác" as unknown as Row[]], expectedIds }).ok,
      ).toBe(false);
    });

    it("CLI merge-scenery-shards.mjs: gộp thư mục con download-artifact thành JSON tổng; lỗi khi thiếu / trùng / JSON hỏng; hỗ trợ --only", () => {
      const high = sceneryPairScenarios({ tiers: ["high"] }) as {
        id: string;
        pair: string;
        role: "base" | "cand";
      }[];
      const makeRows = (subset: typeof high) =>
        Array.from({ length: 3 }, () =>
          subset.map((s) => half(s.pair, s.role, "high", {}, s.id)),
        ).flat();
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-merge-shards-"));
      try {
        const inDir = path.join(dir, "in");
        const s1Dir = path.join(inDir, "perf-scenery-high-s1of2-1-abc");
        const s2Dir = path.join(inDir, "perf-scenery-high-s2of2-1-abc");
        fs.mkdirSync(s1Dir, { recursive: true });
        fs.mkdirSync(s2Dir, { recursive: true });
        const rows1 = makeRows(sliceSceneryPairsByShard(high, { index: 1, total: 2 }));
        const rows2 = makeRows(sliceSceneryPairsByShard(high, { index: 2, total: 2 }));
        fs.writeFileSync(path.join(s1Dir, "perf-scenery-results.json"), JSON.stringify(rows1));
        fs.writeFileSync(path.join(s2Dir, "perf-scenery-results.json"), JSON.stringify(rows2));

        const outFile = path.join(dir, "merged.json");
        const ok = spawnSync(
          process.execPath,
          [mergeScript, "--tier", "high", "--in-dir", inDir, "--out", outFile],
          { encoding: "utf8" },
        );
        expect(ok.status, ok.stderr).toBe(0);
        const merged = JSON.parse(fs.readFileSync(outFile, "utf8")) as Row[];
        expect(merged).toHaveLength(96);

        // --only chứa cả id bậc low lẫn high: chỉ kiểm id thuộc bậc high
        const onlyDir = path.join(dir, "only-in");
        fs.mkdirSync(path.join(onlyDir, "s1"), { recursive: true });
        const onePair = high.slice(0, 2);
        fs.writeFileSync(path.join(onlyDir, "s1", "r.json"), JSON.stringify(makeRows(onePair)));
        const onlyOut = path.join(dir, "only-merged.json");
        const onlyRes = spawnSync(
          process.execPath,
          [
            mergeScript,
            "--tier",
            "high",
            "--in-dir",
            onlyDir,
            "--out",
            onlyOut,
            "--only",
            `canh-quan-lac_ha-base-low-4x,${onePair[0].id},${onePair[1].id}`,
          ],
          { encoding: "utf8" },
        );
        expect(onlyRes.status, onlyRes.stderr).toBe(0);
        expect(JSON.parse(fs.readFileSync(onlyOut, "utf8"))).toHaveLength(6);

        // Trùng id giữa hai shard -> exit 1
        const dupDir = path.join(dir, "dup-in");
        fs.mkdirSync(path.join(dupDir, "s1"), { recursive: true });
        fs.mkdirSync(path.join(dupDir, "s2"), { recursive: true });
        fs.writeFileSync(path.join(dupDir, "s1", "r.json"), JSON.stringify(rows1));
        fs.writeFileSync(path.join(dupDir, "s2", "r.json"), JSON.stringify([...rows2, rows1[0]]));
        const dup = spawnSync(
          process.execPath,
          [
            mergeScript,
            "--tier",
            "high",
            "--in-dir",
            dupDir,
            "--out",
            path.join(dir, "m-dup.json"),
          ],
          { encoding: "utf8" },
        );
        expect(dup.status).toBe(1);
        expect(dup.stderr).toContain("Trùng");

        // Thiếu shard 2 -> exit 1
        fs.rmSync(s2Dir, { recursive: true, force: true });
        const miss = spawnSync(
          process.execPath,
          [mergeScript, "--tier", "high", "--in-dir", inDir, "--out", path.join(dir, "m2.json")],
          { encoding: "utf8" },
        );
        expect(miss.status).toBe(1);
        expect(miss.stderr).toContain("Thiếu");

        // Tệp JSON hỏng -> exit 1
        const badDir = path.join(dir, "bad-json");
        fs.mkdirSync(badDir, { recursive: true });
        fs.writeFileSync(path.join(badDir, "broken.json"), "{hong");
        const broken = spawnSync(
          process.execPath,
          [mergeScript, "--tier", "high", "--in-dir", badDir, "--out", path.join(dir, "m3.json")],
          { encoding: "utf8" },
        );
        expect(broken.status).toBe(1);
        expect(broken.stderr).toContain("Không đọc được JSON");
      } finally {
        fs.rmSync(dir, { recursive: true, force: true });
      }
    });
  });
});
