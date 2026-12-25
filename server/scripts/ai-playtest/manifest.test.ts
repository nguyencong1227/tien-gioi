// Test hợp đồng manifest.json (mục 60.1): chứng minh validateManifest CHỪNG CHỈa hợp lệ và BÁC mọi manifest
// sai kiểu / sai schema / đếm summary sai. Mỗi ca là một đột biến tiềm năng: nếu bỏ một kiểm trong
// manifest.ts, ca tương ứng chuyển đỏ (manifest sai lọt qua).
import { describe, expect, it } from "vitest";
import {
  MANIFEST_SCHEMA,
  type Manifest,
  validateManifest,
  exitCodeOf,
  formatStepFindings,
  netErrorLine,
  pickViewports,
  DEFAULT_VIEWPORTS,
  type Finding,
} from "./manifest";

/** Một manifest hợp lệ tối thiểu để làm nền; mỗi ca nhân bản rồi sửa một chỗ. */
function good(): Manifest {
  return {
    schema: MANIFEST_SCHEMA,
    commit: "abc1234",
    startedAt: "2026-11-21T03:00:00.000Z",
    finishedAt: "2026-11-21T03:12:00.000Z",
    server: { port: 36123, ambush: true },
    steps: [
      {
        id: "enter-game",
        scenario: "enter",
        title: "Vào game từ màn đăng nhập",
        viewport: "1366x768",
        input: "gõ tên + mã + Enter",
        shots: ["shots/enter-game-1366x768.jpg"],
        ok: true,
        metrics: { fps: { min: 52, avg: 58 }, player: [{ t: 0, x: 100, y: 200 }] },
        consoleErrors: [],
        networkErrors: [],
        findings: [],
      },
      {
        id: "move-hold",
        scenario: "move",
        title: "Giữ W 3s rồi nhả",
        viewport: "360x640",
        input: "giữ W 3000ms rồi nhả",
        shots: ["shots/move-hold-360x640.jpg"],
        ok: false,
        metrics: {
          fps: { min: 12, avg: 40 },
          player: [
            { t: 0, x: 100, y: 200 },
            { t: 3000, x: 100, y: 200 },
          ],
        },
        consoleErrors: ["CONSOLE ERROR: Cannot read x"],
        networkErrors: [],
        findings: [{ kind: "stall", detail: "giữ phím 3s nhưng player.x không đổi" }],
      },
    ],
    summary: { steps: 2, failed: 1, consoleErrors: 1, findings: 1 },
  };
}

function clone(o: Manifest): Manifest {
  return JSON.parse(JSON.stringify(o));
}

describe("validateManifest — hợp lệ", () => {
  it("chấp nhận manifest đúng và trả về đã gắn kiểu", () => {
    const m = good();
    const v = validateManifest(m);
    expect(v.schema).toBe(MANIFEST_SCHEMA);
    expect(v.steps).toHaveLength(2);
    expect(v.summary).toEqual({ steps: 2, failed: 1, consoleErrors: 1, findings: 1 });
    expect(v.steps[1].findings[0].kind).toBe("stall");
  });

  it("chấp nhận manifest không có lỗi / không có finding nào", () => {
    const m = clone(good());
    m.steps = [m.steps[0]];
    m.summary = { steps: 1, failed: 0, consoleErrors: 0, findings: 0 };
    expect(() => validateManifest(m)).not.toThrow();
  });
});

describe("validateManifest — bác manifest sai (mỗi ca = một răng của validator)", () => {
  // Trả `unknown` để các ca đột biến được tự do phá kiểu (validateManifest nhận `unknown`).
  const cases: Array<[string, (m: Manifest) => unknown]> = [
    ["không phải object", () => null],
    ["schema sai", (m) => ({ ...m, schema: "wrong/v0" })],
    [
      "schema thiếu",
      (m) => {
        const m2 = clone(m);
        delete (m2 as unknown as Record<string, unknown>).schema;
        return m2;
      },
    ],
    ["commit quá ngắn", (m) => ({ ...m, commit: "abc" })],
    ["commit không phải chuỗi", (m) => ({ ...m, commit: 123 as unknown as string })],
    ["startedAt không phải ISO", (m) => ({ ...m, startedAt: "not-a-date" })],
    [
      "finishedAt thiếu",
      (m) => {
        const m2 = clone(m);
        delete (m2 as unknown as Record<string, unknown>).finishedAt;
        return m2;
      },
    ],
    [
      "server không phải object",
      (m) => ({ ...m, server: 5 as unknown as Record<string, unknown> }),
    ],
    ["server.port không phải số", (m) => ({ ...m, server: { port: "36123", ambush: true } })],
    ["server.ambush không phải boolean", (m) => ({ ...m, server: { port: 1, ambush: "yes" } })],
    ["steps không phải mảng", (m) => ({ ...m, steps: {} as unknown as [] })],
    [
      "bước thiếu id",
      (m) => {
        const s = { ...m.steps[0] };
        delete (s as Record<string, unknown>).id;
        return { ...m, steps: [s, m.steps[1]] };
      },
    ],
    [
      "bước.ok không phải boolean",
      (m) => {
        const s = { ...m.steps[0] };
        (s as Record<string, unknown>).ok = "true";
        return { ...m, steps: [s, m.steps[1]] };
      },
    ],
    [
      "shots không phải mảng",
      (m) => {
        const s = { ...m.steps[0] };
        (s as Record<string, unknown>).shots = "x.jpg";
        return { ...m, steps: [s, m.steps[1]] };
      },
    ],
    [
      "shots phần tử không phải chuỗi",
      (m) => {
        const s = { ...m.steps[0] };
        (s as Record<string, unknown>).shots = [123];
        return { ...m, steps: [s, m.steps[1]] };
      },
    ],
    [
      "metrics thiếu",
      (m) => {
        const s = { ...m.steps[0] };
        delete (s as Record<string, unknown>).metrics;
        return { ...m, steps: [s, m.steps[1]] };
      },
    ],
    [
      "metrics.fps.avg không phải số",
      (m) => {
        const s = { ...m.steps[0] };
        (s as Record<string, unknown>).metrics = { fps: { min: 50, avg: "x" }, player: [] };
        return { ...m, steps: [s, m.steps[1]] };
      },
    ],
    [
      "player mẫu thiếu y",
      (m) => {
        const s = { ...m.steps[0] };
        (s as Record<string, unknown>).metrics = {
          fps: { min: 50, avg: 55 },
          player: [{ t: 0, x: 1 }],
        };
        return { ...m, steps: [s, m.steps[1]] };
      },
    ],
    [
      "consoleErrors phần tử không phải chuỗi",
      (m) => {
        const s = { ...m.steps[0] };
        (s as Record<string, unknown>).consoleErrors = [42];
        return { ...m, steps: [s, m.steps[1]] };
      },
    ],
    [
      "findings.kind không hợp lệ",
      (m) => {
        const s = { ...m.steps[0] };
        (s as Record<string, unknown>).findings = [{ kind: "explode", detail: "x" }];
        return { ...m, steps: [s, m.steps[1]] };
      },
    ],
    [
      "findings thiếu detail",
      (m) => {
        const s = { ...m.steps[0] };
        (s as Record<string, unknown>).findings = [{ kind: "drift" }];
        return { ...m, steps: [s, m.steps[1]] };
      },
    ],
    [
      "summary thiếu",
      (m) => {
        const m2 = clone(m);
        delete (m2 as unknown as Record<string, unknown>).summary;
        return m2;
      },
    ],
    ["summary.steps đếm sai", (m) => ({ ...m, summary: { ...m.summary, steps: 99 } })],
    ["summary.failed đếm sai", (m) => ({ ...m, summary: { ...m.summary, failed: 0 } })],
    [
      "summary.consoleErrors đếm sai",
      (m) => ({ ...m, summary: { ...m.summary, consoleErrors: 0 } }),
    ],
    ["summary.findings đếm sai", (m) => ({ ...m, summary: { ...m.summary, findings: 0 } })],
  ];

  for (const [name, mutate] of cases) {
    it(`bác manifest ${name}`, () => {
      expect(() => validateManifest(mutate(clone(good())))).toThrow();
    });
  }
});

describe("pickViewports — chọn khung hình cho bước chạy", () => {
  const dummyStep = { viewports: ["360x640", "1366x768"] };

  it("không có filter (--viewports): dùng đúng danh sách step.viewports", () => {
    const vps = pickViewports(dummyStep);
    expect(vps.map((v) => v.id)).toEqual(["360x640", "1366x768"]);
    // Chứng minh không phải trả toàn bộ DEFAULT_VIEWPORTS (bắt mã chết)
    expect(vps.length).toBeLessThan(DEFAULT_VIEWPORTS.length);
  });

  it("mảng filter rỗng (--viewports rỗng): dùng đúng danh sách step.viewports", () => {
    const vps = pickViewports(dummyStep, []);
    expect(vps.map((v) => v.id)).toEqual(["360x640", "1366x768"]);
  });

  it("có filter (--viewports): lọc theo danh sách ID người dùng chỉ định", () => {
    const vps = pickViewports(dummyStep, ["915x412", "1920x1080"]);
    expect(vps.map((v) => v.id)).toEqual(["915x412", "1920x1080"]);
  });

  it("filter toàn ID lạ: ném lỗi rõ ràng, không để chạy 0 bước trong im lặng", () => {
    expect(() => pickViewports(dummyStep, ["unknown_viewport", "la_lung"])).toThrow(
      /Không tìm thấy khung màn hình nào khớp với --viewports/,
    );
  });

  it("step.viewports rỗng hoặc toàn ID không tồn tại: ném lỗi rõ ràng, không chạy ngầm", () => {
    expect(() => pickViewports({ viewports: [] })).toThrow(
      /Bước không khai báo khung màn hình hợp lệ/,
    );
    expect(() => pickViewports({ viewports: ["khong_co_that"] })).toThrow(
      /Bước không khai báo khung màn hình hợp lệ/,
    );
  });

  it("step.viewports chứa một phần ID không tồn tại: chỉ lấy các ID hợp lệ", () => {
    const vps = pickViewports({ viewports: ["360x640", "khong_co_that"] });
    expect(vps.map((v) => v.id)).toEqual(["360x640"]);
  });
});

describe("exitCodeOf: mã thoát của lượt chơi thử (#1780)", () => {
  it("có bước và không bước nào đỏ: 0", () => {
    expect(exitCodeOf({ steps: 4, failed: 0 })).toBe(0);
  });
  it("một bước đỏ: 1", () => {
    expect(exitCodeOf({ steps: 4, failed: 1 })).toBe(1);
  });
  it("mọi bước đỏ: 1", () => {
    expect(exitCodeOf({ steps: 4, failed: 4 })).toBe(1);
  });
  it("không chạy bước nào (gõ sai --only): 1, KHÔNG xanh giả", () => {
    expect(exitCodeOf({ steps: 0, failed: 0 })).toBe(1);
  });
  it("chỉ nhìn steps / failed: findings / lỗi console không làm đổi mã (stall không làm bước đỏ)", () => {
    const withExtras = { steps: 2, failed: 0, consoleErrors: 3, findings: 5 };
    expect(exitCodeOf(withExtras)).toBe(0);
  });
});

describe("formatStepFindings: in chi tiết findings + console cho bước ĐỎ (log CI, #2326)", () => {
  const finding = (kind: Finding["kind"], detail: string): Finding => ({ kind, detail });
  it("mỗi finding một dòng `finding <kind>: <detail>`", () => {
    const lines = formatStepFindings({
      findings: [finding("timeout", "Hết thời gian chờ (8000ms) màn Mạnh Bà (showReborn) đã chạy")],
      consoleErrors: [],
    });
    expect(lines).toEqual([
      "    finding timeout: Hết thời gian chờ (8000ms) màn Mạnh Bà (showReborn) đã chạy",
    ]);
  });
  it("console errors: tối đa 3 dòng đầu, mỗi dòng `console: <msg>`", () => {
    const lines = formatStepFindings({
      findings: [],
      consoleErrors: ["a", "b", "c", "d", "e"],
    });
    expect(lines).toEqual(["    console: a", "    console: b", "    console: c"]);
  });
  it("lỗi mạng: in tối đa 3 dòng `network: <msg>` (bước đỏ chỉ vì mạng không được câm)", () => {
    const lines = formatStepFindings({
      findings: [],
      consoleErrors: [],
      networkErrors: ["a", "b", "c", "d"],
    });
    expect(lines).toEqual(["    network: a", "    network: b", "    network: c"]);
  });
  it("netErrorLine: đường dẫn không kèm máy chủ / query + lý do Chrome", () => {
    expect(
      netErrorLine("http://127.0.0.1:36123/assets/a.png?t=1", {
        requestId: "9.1",
        type: "Image",
        errorText: "net::ERR_ABORTED",
        canceled: true,
      }),
    ).toBe("NET /assets/a.png Image net::ERR_ABORTED (canceled)");
    expect(netErrorLine(undefined, { requestId: "9.2" })).toBe("NET 9.2 ? failed");
  });
  it("detail / console quá dài bị cắt ~300 ký tự + dấu …", () => {
    const long = "x".repeat(400);
    const lines = formatStepFindings({ findings: [finding("stuck", long)], consoleErrors: [] });
    expect(lines[0].endsWith("…")).toBe(true);
    expect(lines[0].length).toBeLessThanOrEqual(4 + "finding stuck: ".length + 301);
  });
  it("không findings và không console: mảng rỗng (KHÔNG in gì thừa)", () => {
    expect(formatStepFindings({ findings: [], consoleErrors: [] })).toEqual([]);
  });
});
