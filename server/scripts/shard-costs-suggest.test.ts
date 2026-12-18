import { describe, expect, it } from "vitest";
import {
  ABS_TOL_SEC,
  REL_TOL,
  format,
  measuredMedians,
  parseRows,
  suggestions,
} from "./shard-costs-suggest";
import { SCRIPT_COST_SEC } from "./shard-costs";

// Mẫu dòng thật của log CI (`gh api .../jobs/<id>/logs`): tiền tố giờ + `[i/n] e2e:<tên> ... <trạng thái> (<giây>s)`; `gh run view --log` còn thêm "<job>\t<bước>\t" ở đầu.
const LOG = [
  "2026-11-29T11:03:59.2763126Z [1/1] e2e:lod ... ✓ XANH (52.2s)",
  "E2E Shard 1/4\tChạy e2e\t2026-11-29T11:05:00.0000000Z [1/3] e2e:lod ... ✓ XANH (33.1s)",
  "2026-11-29T11:06:00.0000000Z [2/3] e2e:lod ... ✓ XANH (63.3s)",
  "2026-11-29T11:06:30.0000000Z [3/3] e2e:anim ... ❌ ĐỎ (300.0s)",
  "2026-11-29T11:07:00.0000000Z [1/1] e2e:anim ... ⚠ FLAKY (20.5s)",
  "2026-11-29T11:08:00.0000000Z [1/1] e2e:moi-hoan-toan ... ✓ XANH (15s)",
  "2026-12-17T23:28:25.8507049Z [2/19] e2e ... ✓ XANH (8.9s)",
  "2026-12-17T23:28:30.0000000Z [3/19] foo-e2e ... ✓ XANH (10.0s)",
  "dòng khác: không phải kết quả e2e:lod ... không có số đo",
].join("\n");

describe("parseRows", () => {
  it("đọc đủ dòng kết quả (kể cả tiền tố của gh run view --log, số nguyên và số lẻ), bỏ dòng khác", () => {
    const rows = parseRows(LOG);
    expect(rows.map((r) => `${r.script}:${r.sec}:${r.status}`)).toEqual([
      "e2e:lod:52.2:✓ XANH",
      "e2e:lod:33.1:✓ XANH",
      "e2e:lod:63.3:✓ XANH",
      "e2e:anim:300:❌ ĐỎ",
      "e2e:anim:20.5:⚠ FLAKY",
      "e2e:moi-hoan-toan:15:✓ XANH",
      "e2e:8.9:✓ XANH",
    ]);
  });
  it("văn bản rỗng / không có dòng nào thì mảng rỗng", () => {
    expect(parseRows("")).toEqual([]);
    expect(parseRows("không có gì\nở đây")).toEqual([]);
  });
});

describe("measuredMedians", () => {
  it("trung vị theo kịch bản; lượt ĐỎ không tính (có thể chạm hạn chờ), FLAKY tính", () => {
    const m = measuredMedians(parseRows(LOG));
    expect(m.get("e2e:lod")).toEqual({ sec: 52.2, n: 3 });
    expect(m.get("e2e:anim")).toEqual({ sec: 20.5, n: 1 }); // 300 s ĐỎ bị bỏ
    expect(m.get("e2e:moi-hoan-toan")).toEqual({ sec: 15, n: 1 });
    expect(m.get("e2e")).toEqual({ sec: 8.9, n: 1 });
  });
  it("số lượt chẵn lấy trung bình hai số giữa", () => {
    const m = measuredMedians([
      { script: "e2e:x", sec: 10, status: "✓ XANH" },
      { script: "e2e:x", sec: 30, status: "✓ XANH" },
    ]);
    expect(m.get("e2e:x")!.sec).toBe(20);
  });
});

describe("suggestions", () => {
  const med = (o: Record<string, number>) =>
    new Map(Object.entries(o).map(([k, v]) => [k, { sec: v, n: 5 }]));
  it("chưa có dòng thì đề nghị thêm; lệch > 15 % VÀ >= 10 s thì đề nghị sửa; lệch nhỏ thì im", () => {
    const cur = { "e2e:a": 100, "e2e:b": 100, "e2e:c": 100, "e2e:d": 10, "e2e:e": 100 };
    const out = suggestions(
      med({ "e2e:a": 100, "e2e:b": 116, "e2e:c": 150, "e2e:d": 20, "e2e:e": 85.1, "e2e:moi": 40 }),
      cur,
    );
    expect(out.map((s) => s.script)).toEqual(["e2e:c", "e2e:moi", "e2e:b", "e2e:d"]); // theo độ lệch tuyệt đối giảm dần; e lệch 14,9 % nên im
  });
  it("ranh giới: đúng 15 % KHÔNG đủ (cần > 15 %), đúng 10 s mà < 15 % KHÔNG đủ (cần cả hai)", () => {
    const cur = { "e2e:a": 100, "e2e:b": 200 };
    expect(suggestions(med({ "e2e:a": 115 }), cur)).toEqual([]); // 15 % đúng, 15 s
    expect(suggestions(med({ "e2e:a": 115.5 }), cur).map((s) => s.script)).toEqual(["e2e:a"]);
    expect(suggestions(med({ "e2e:b": 210 }), cur)).toEqual([]); // 10 s nhưng 5 %
    expect(suggestions(med({ "e2e:a": 109 }), cur)).toEqual([]); // 9 % và 9 s
    expect(REL_TOL).toBe(0.15);
    expect(ABS_TOL_SEC).toBe(10);
  });
  it("khoá prototype không lọt: 'constructor' coi là chưa có dòng, không ném lỗi", () => {
    const out = suggestions(med({ constructor: 30, "e2e:toString": 30 }), {});
    expect(out.map((s) => s.current)).toEqual([null, null]);
  });
  it("làm tròn LÊN giây nguyên, kèm số lượt", () => {
    const out = suggestions(med({ "e2e:moi": 40.2 }), {});
    expect(out[0]).toMatchObject({ suggest: 41, measured: 40.2, n: 5, current: null });
  });
  it("mặc định so với bảng thật: kịch bản có dòng đúng số đo thì không bị đề nghị", () => {
    const first = Object.entries(SCRIPT_COST_SEC)[0]!;
    expect(suggestions(med({ [first[0]]: first[1] }))).toEqual([]);
  });
});

describe("format", () => {
  it("không có gì lệch thì nói rõ; có thì in từng dòng dán được vào shard-costs.ts", () => {
    expect(format([], 12)).toMatch(/Đã đo 12 kịch bản: không dòng nào lệch/);
    const text = format(
      [
        { script: "e2e:moi", current: null, measured: 40.2, n: 5, suggest: 41 },
        { script: "e2e:lod", current: 14, measured: 52.2, n: 5, suggest: 53 },
      ],
      2,
    );
    expect(text).toContain('  "e2e:moi": 41, // CHƯA có dòng; trung vị CI 40.2 s (5 lượt)');
    expect(text).toContain('  "e2e:lod": 53, // đang 14; trung vị CI 52.2 s (5 lượt)');
  });
});
