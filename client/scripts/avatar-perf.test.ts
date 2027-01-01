import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import vm from "node:vm";
import { describe, expect, it } from "vitest";
// @ts-expect-error module .mjs thuần, không kèm .d.ts
import {
  AVATAR_BUDGET,
  AVATAR_PACK_URL,
  AVATAR_PAGE_BYTES_JS,
  AVATAR_STAT_KEYS,
  AVATAR_V2_PACK_URL,
  AVATAR_V2_STORE_STATS_JS,
  STORE_STAT_KEYS,
  avatarPackFile,
  avatarBudgetLines,
  avatarTableMd,
  combinedStoreCapBytes,
  describeRenderer,
  formatLeakStoreLine,
  RENDERER_JS,
  avatarVerdict,
  parseAvatarPageBytes,
  parseAvatarStats,
  parseLayerStoreStats,
  summarizeAvatarWindow,
  summarizeLayerStoresWindow,
  summarizeLayerStoreWindow,
} from "./avatar-perf.mjs";

const stats = (o: Record<string, number> = {}) => ({
  rowsReady: 10,
  rowsWaiting: 1,
  rowsPending: 2,
  pages: 2,
  pageCap: 4,
  composed: 100,
  uploads: 30,
  evicted: 5,
  composeMs: 40.5,
  composeMaxMs: 3.5,
  composeP95Ms: 2.5,
  pagesCreated: 2,
  pageCreateMaxMs: 9.5,
  uploadsMaxPerTick: 1,
  rowsHeld: 2,
  holdTimeouts: 3,
  seated: 12,
  seatCap: 24,
  seatSwaps: 6,
  ...o,
});

describe("parseAvatarStats (đọc stats() của controller, KHÔNG tin)", () => {
  it("đủ mọi trường số hữu hạn thì trả đúng; thiếu một trường / không phải số / không phải JSON / null thì null", () => {
    expect(parseAvatarStats(JSON.stringify(stats()))).toEqual(stats());
    for (const k of Object.keys(stats())) {
      const o: Record<string, unknown> = stats();
      delete o[k];
      expect(parseAvatarStats(JSON.stringify(o)), `thiếu ${k}`).toBeNull();
      expect(parseAvatarStats(JSON.stringify({ ...o, [k]: "5" })), `${k} là chuỗi`).toBeNull();
    }
    for (const bad of ["null", "", "rác", "[]", "5", undefined, null, '{"rowsReady":null}'])
      expect(parseAvatarStats(bad as never), String(bad)).toBeNull();
    // JSON không biểu diễn được NaN / Infinity: chúng thành null và bị từ chối
    expect(parseAvatarStats('{"rowsReady":1e999}')).toBeNull();
  });
});

describe("summarizeAvatarWindow (số trong MỘT cửa sổ lấy mẫu)", () => {
  const PAGE = 1008 * 512 * 4;
  it("số cộng dồn lấy HIỆU cuối - đầu, trạng thái lấy ở cuối, uploads/giây chia theo cửa sổ, texture = số trang x bytes một trang", () => {
    const start = stats({ composed: 100, uploads: 30, evicted: 5, composeMs: 40 });
    const end = stats({
      composed: 112,
      uploads: 36,
      evicted: 6,
      composeMs: 52.5,
      pages: 3,
      rowsReady: 20,
    });
    const r = summarizeAvatarWindow(start, end, 5000, PAGE);
    expect(r).toMatchObject({
      rowsReady: 20,
      pages: 3,
      pageCap: 4,
      uploads: 6,
      uploadsPerSec: 1.2,
      composed: 12,
      composeMs: 12.5,
      evicted: 1,
      totalUploads: 36,
      totalComposed: 112,
      totalEvicted: 6,
      totalComposeMs: 52.5,
    });
    expect(r.textureMb).toBeCloseTo((3 * PAGE) / 1048576, 2);
  });

  it("hàng giữ: `rowsHeld` lấy ở cuối, `holdTimeouts` lấy HIỆU trong cửa sổ, `totalHoldTimeouts` là tổng từ lúc dựng", () => {
    const r = summarizeAvatarWindow(
      stats({ rowsHeld: 7, holdTimeouts: 4 }),
      stats({ rowsHeld: 5, holdTimeouts: 9 }),
      5000,
      PAGE,
    );
    expect(r).toMatchObject({ rowsHeld: 5, holdTimeouts: 5, totalHoldTimeouts: 9 });
  });

  it("chỗ ngồi (#2137): `seated` / `seatCap` lấy ở cuối, `seatSwaps` lấy HIỆU trong cửa sổ, `totalSeatSwaps` là tổng từ lúc dựng", () => {
    const r = summarizeAvatarWindow(
      stats({ seated: 10, seatCap: 12, seatSwaps: 3 }),
      stats({ seated: 12, seatCap: 12, seatSwaps: 8 }),
      5000,
      PAGE,
    );
    expect(r).toMatchObject({ seated: 12, seatCap: 12, seatSwaps: 5, totalSeatSwaps: 8 });
  });

  it("bộ đếm lùi (dựng lại cảnh giữa chừng) không ra số ÂM: kẹp về 0", () => {
    const r = summarizeAvatarWindow(stats({ uploads: 50 }), stats({ uploads: 10 }), 5000, PAGE);
    expect(r.uploads).toBe(0);
    expect(r.uploadsPerSec).toBe(0);
  });

  it("thiếu số đầu hoặc cuối, hoặc cửa sổ không dương -> null (kịch bản báo lỗi, không xanh giả)", () => {
    expect(summarizeAvatarWindow(null, stats(), 5000, PAGE)).toBeNull();
    expect(summarizeAvatarWindow(stats(), null, 5000, PAGE)).toBeNull();
    expect(summarizeAvatarWindow(stats(), stats(), 0, PAGE)).toBeNull();
    expect(summarizeAvatarWindow(stats(), stats(), -1, PAGE)).toBeNull();
    expect(summarizeAvatarWindow(stats(), stats(), Number.NaN, PAGE)).toBeNull();
  });
});

describe("avatarBudgetLines: đối chiếu ngân sách ƯỚC TÍNH mục 7 từng dòng (ĐẠT / LỆCH / ?)", () => {
  const PAGE = 1008 * 512 * 4;
  const win = (o: Record<string, number> = {}) =>
    summarizeAvatarWindow(
      stats(),
      stats({ pages: 2, pageCap: 2, composeMaxMs: 3, ...o }),
      5000,
      PAGE,
    );
  const line = (lines: { metric: string }[], start: string) =>
    lines.find((l) => l.metric.startsWith(start)) as {
      measured: unknown;
      verdict: string;
      note: string;
    };

  it("AVATAR_STAT_KEYS khớp 19 trường stats()", () => {
    expect(AVATAR_STAT_KEYS).toHaveLength(19);
    expect(Object.keys(stats()).sort()).toEqual([...AVATAR_STAT_KEYS].sort());
  });

  it("mọi chỉ tiêu trong ngân sách -> mọi dòng ĐẠT, kết luận 'đạt'", () => {
    const lines = avatarBudgetLines({
      avatar: win(),
      drawCallsP95: 5,
      ref: { drawCallsP95: 3 },
      cpu: 4,
      jsP95Ms: 6,
      jsBudgetMs: 9,
    });
    expect(lines.map((l: { verdict: string }) => l.verdict)).toEqual([
      "ĐẠT",
      "ĐẠT",
      "ĐẠT",
      "ĐẠT",
      "ĐẠT",
      "?", // tạo trang canvas: thông tin, không có ngân sách
      "ĐẠT",
      "ĐẠT",
    ]);
    expect(avatarVerdict(lines)).toBe("đạt");
    expect(line(lines, "Draw call thêm").measured).toBe(2);
  });

  it("bộ nhớ: trên 18 MB là LỆCH; dưới 6 MB vẫn ĐẠT nhưng ghi chú 'dưới ước tính'", () => {
    const over = avatarBudgetLines({
      avatar: win({ pages: 12 }),
      drawCallsP95: 3,
      ref: { drawCallsP95: 3 },
      cpu: 4,
    });
    expect(line(over, "Bộ nhớ").verdict).toBe("LỆCH");
    const under = avatarBudgetLines({
      avatar: win({ pages: 1 }),
      drawCallsP95: 3,
      ref: { drawCallsP95: 3 },
      cpu: 4,
    });
    expect(line(under, "Bộ nhớ").verdict).toBe("ĐẠT");
    expect(line(under, "Bộ nhớ").note).toMatch(/dưới ước tính/);
  });

  it("ghép: khung lâu nhất > 4 ms (quy về CPU 4x) là LỆCH; ở CPU 6x CHUẨN HOÁ x 4/6 rồi mới so (không ĐẠT oan); đúng 4 ms vẫn ĐẠT", () => {
    const at = (composeMaxMs: number, cpu: number) =>
      line(avatarBudgetLines({ avatar: win({ composeMaxMs }), cpu }), "Ghép CPU");
    expect(at(14.9, 4).verdict).toBe("LỆCH");
    expect(at(AVATAR_BUDGET.composeMsPerFrame, 4).verdict).toBe("ĐẠT");
    // 6x: 5,9 ms thô -> 3,93 ms ở 4x: ĐẠT; 6,1 ms thô -> 4,07 ms: LỆCH (số thô LỚN HƠN 4 ở cả hai, nên không thể so thẳng)
    expect(at(5.9, 6).verdict).toBe("ĐẠT");
    expect(at(6.1, 6).verdict).toBe("LỆCH");
    expect(at(18.5, 6).measured).toBeCloseTo(12.33, 2);
    expect(at(18.5, 6).note).toMatch(/quy về 4x/);
  });

  it("ghép p95 (khung CÓ ghép): dòng riêng, cùng ngân sách 4 ms quy về 4x; một khung ngoại lai làm LỆCH dòng 'lâu nhất' nhưng KHÔNG làm LỆCH dòng p95", () => {
    const lines = avatarBudgetLines({
      avatar: win({ composeMaxMs: 33.3, composeP95Ms: 3.1 }),
      cpu: 4,
    });
    expect(line(lines, "Ghép CPU, khung lâu nhất").verdict).toBe("LỆCH");
    const p95 = line(lines, "Ghép CPU, p95");
    expect(p95.verdict).toBe("ĐẠT");
    expect(p95.measured).toBe(3.1);
    const at6 = line(
      avatarBudgetLines({ avatar: win({ composeP95Ms: 7.5 }), cpu: 6 }),
      "Ghép CPU, p95",
    );
    expect(at6.measured).toBe(5); // 7,5 x 4 / 6
    expect(at6.verdict).toBe("LỆCH");
    expect(at6.note).toMatch(/quy về 4x/);
  });

  it("tạo trang canvas: dòng THÔNG TIN (verdict '?', không tính vào kết luận dù rất lớn), quy về 4x ở CPU 6x, ghi số lần", () => {
    const l4 = line(
      avatarBudgetLines({ avatar: win({ pageCreateMaxMs: 500 }), cpu: 4 }),
      "Tạo trang",
    );
    expect(l4.verdict).toBe("?");
    expect(l4.measured).toBe(500);
    expect(l4.limit).toContain("2 lần");
    const l6 = line(
      avatarBudgetLines({ avatar: win({ pageCreateMaxMs: 12 }), cpu: 6 }),
      "Tạo trang",
    );
    expect(l6.measured).toBe(8); // 12 x 4 / 6
    expect(l6.note).toMatch(/quy về 4x/);
    expect(
      avatarVerdict(avatarBudgetLines({ avatar: win({ pageCreateMaxMs: 500 }), cpu: 4 })),
    ).not.toBe("không đạt");
  });

  it("tải trang: hơn MỘT trang trong một khung là LỆCH; số trang vượt trần là LỆCH", () => {
    expect(
      line(avatarBudgetLines({ avatar: win({ uploadsMaxPerTick: 2 }), cpu: 4 }), "Trang tải")
        .verdict,
    ).toBe("LỆCH");
    expect(
      line(avatarBudgetLines({ avatar: win({ pages: 3, pageCap: 2 }), cpu: 4 }), "Số trang")
        .verdict,
    ).toBe("LỆCH");
  });

  it("draw call thêm: vượt số trang + 2 là LỆCH; thiếu kịch bản tham chiếu -> '?' (không ĐẠT oan)", () => {
    expect(
      line(
        avatarBudgetLines({ avatar: win(), drawCallsP95: 9, ref: { drawCallsP95: 3 }, cpu: 4 }),
        "Draw call thêm",
      ).verdict,
    ).toBe("LỆCH"); // thêm 6 > 2 + 2
    expect(
      line(
        avatarBudgetLines({ avatar: win(), drawCallsP95: 4, ref: { drawCallsP95: 3 }, cpu: 4 }),
        "Draw call thêm",
      ).verdict,
    ).toBe("ĐẠT");
    const missing = line(
      avatarBudgetLines({ avatar: win(), drawCallsP95: 4, cpu: 4 }),
      "Draw call thêm",
    );
    expect(missing.verdict).toBe("?");
    expect(missing.note).toMatch(/thiếu/);
    expect(AVATAR_BUDGET.extraDrawCalls(3)).toBe(5);
  });

  it("JS p95 vượt ngân sách bậc là LỆCH; không có `avatar` thì không có dòng nào", () => {
    expect(
      line(avatarBudgetLines({ avatar: win(), cpu: 4, jsP95Ms: 12, jsBudgetMs: 9 }), "JS update")
        .verdict,
    ).toBe("LỆCH");
    expect(avatarBudgetLines({ avatar: null, cpu: 4 })).toEqual([]);
  });

  it("avatarVerdict: một dòng LỆCH là 'không đạt'; dòng '?' không làm hỏng kết luận", () => {
    expect(avatarVerdict([{ verdict: "ĐẠT" }, { verdict: "?" }])).toBe("đạt");
    expect(avatarVerdict([{ verdict: "ĐẠT" }, { verdict: "LỆCH" }])).toBe("không đạt");
    // không có số đo nào thì KHÔNG được ghi "đạt"
    expect(avatarVerdict([])).toBe("không đo được");
    expect(avatarVerdict([{ verdict: "?" }, { verdict: "?" }])).toBe("không đo được");
  });
});

describe("avatarTableMd", () => {
  it("một hàng mỗi kịch bản, có tiêu đề + dòng kẻ, ghi kết luận và draw call thêm; số thiếu thì '?'", () => {
    const PAGE = 1008 * 512 * 4;
    const avatar = summarizeAvatarWindow(
      stats(),
      stats({ pages: 2, pageCap: 2, uploads: 40 }),
      10000,
      PAGE,
    );
    const lines = avatarBudgetLines({
      avatar,
      drawCallsP95: 5,
      ref: { drawCallsP95: 3 },
      cpu: 4,
      jsP95Ms: 6,
      jsBudgetMs: 9,
    });
    const md = avatarTableMd([
      {
        id: "crowd-walk-low-4x",
        tier: "LOW",
        cpu: "4x",
        renderer: "ANGLE (NVIDIA, NVIDIA GeForce RTX 5060, OpenGL)",
        avatar,
        drawCallsP95: 5,
        jsP95Ms: 6,
        lines,
      },
      {
        id: "crowd-walk-mid-4x",
        tier: "MID",
        cpu: "4x",
        avatar: null,
        drawCallsP95: null,
        jsP95Ms: null,
        lines: [],
      },
    ]).split("\n");
    expect(md).toHaveLength(4);
    expect(md[0]).toMatch(/^\| Kịch bản \|/);
    expect(md[1]).toMatch(/^\|---/);
    expect(md[2]).toContain("`crowd-walk-low-4x`");
    expect(md[2]).toContain("(thêm 2)");
    expect(md[2]).toContain("| đạt | - |");
    expect(md[0]).toContain("| Bộ dựng hình |");
    expect(md[2]).toContain("| GPU thật: NVIDIA GeForce RTX 5060 |");
    expect(md[2]).toContain("(giữ 2, quá hạn 3, ngồi 12/24, đổi chỗ 6)");
    expect(md[3]).toContain("| không rõ |");
    expect(md[3]).toContain("?/?");
    expect(md[3]).toContain("| không đo được | - |");
  });

  it("dòng LỆCH ghi RÕ từng dòng (số đo + trần) ở cột cuối, kết luận 'không đạt'", () => {
    const lines = [
      {
        metric: "Ghép CPU, khung lâu nhất",
        measured: 15.1,
        limit: "<= 4",
        verdict: "LỆCH",
        note: "",
      },
      { metric: "Số trang", measured: 2, limit: "<= 2", verdict: "ĐẠT", note: "" },
    ];
    const md = avatarTableMd([
      { id: "x", tier: "LOW", cpu: "4x", avatar: null, drawCallsP95: null, jsP95Ms: null, lines },
    ]).split("\n");
    expect(md[0]).toMatch(/Dòng LỆCH ngân sách mục 7 \|$/);
    expect(md[2]).toMatch(/\| không đạt \| Ghép CPU, khung lâu nhất: 15\.1 \(<= 4\) \|$/);
    expect(md[2]).not.toContain("Số trang:");
  });
});

describe("describeRenderer (bảng ghi rõ GPU thật hay phần mềm, điều kiện của A)", () => {
  it("tên có SwiftShader / llvmpipe / software là PHẦN MỀM, tên khác là GPU thật, rỗng / không phải chuỗi là 'không rõ'", () => {
    expect(describeRenderer("ANGLE (NVIDIA, NVIDIA GeForce RTX 5060, OpenGL 4.5)")).toBe(
      "GPU thật: NVIDIA GeForce RTX 5060",
    );
    // chuỗi THẬT của máy đo (Vulkan): tên thiết bị, bỏ mã 0x..., gộp "NVIDIA NVIDIA"
    expect(
      describeRenderer(
        "ANGLE (NVIDIA, Vulkan 1.4.357 (NVIDIA NVIDIA GeForce RTX 5060 (0x00002F06)), NVIDIA)",
      ),
    ).toBe("GPU thật: NVIDIA GeForce RTX 5060");
    expect(
      describeRenderer(
        "ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)), SwiftShader driver)",
      ),
    ).toBe("phần mềm: SwiftShader Device");
    expect(describeRenderer("Google SwiftShader")).toBe("phần mềm: Google SwiftShader");
    expect(describeRenderer("llvmpipe (LLVM 15)")).toMatch(/^phần mềm: /);
    for (const bad of ["", "   ", null, undefined, 5, {}])
      expect(describeRenderer(bad)).toBe("không rõ");
  });

  it("chuỗi dài bị cắt (bảng không phình), khoảng trắng thừa được gọn", () => {
    const long = describeRenderer("Mali " + "x".repeat(200));
    expect(long.length).toBeLessThan(110);
    expect(long).toContain("...");
    expect(long).not.toContain("  ");
  });

  it("RENDERER_JS đọc WEBGL_debug_renderer_info của gl của cảnh và trả null khi chưa có WebGL", () => {
    expect(RENDERER_JS).toContain("WEBGL_debug_renderer_info");
    expect(RENDERER_JS).toContain("UNMASKED_RENDERER_WEBGL");
    expect(RENDERER_JS).toContain("game.renderer.gl");
  });
});

describe("avatarPackFile (máy chủ tạm phục vụ gói thật ở client/dist/assets/avatar cho perf:mobile / leak:test)", () => {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), "tg-avpack-"));
  const dir = path.join(base, "pack");
  fs.mkdirSync(path.join(dir, "48x64"), { recursive: true });
  fs.writeFileSync(path.join(dir, "48x64", "anchors.json"), "{}");
  fs.writeFileSync(path.join(base, "SECRET.txt"), "không được lộ"); // ngoài thư mục gói

  it("địa chỉ trong gói và có thật -> đường dẫn tệp", () => {
    expect(avatarPackFile(`${AVATAR_PACK_URL}48x64/anchors.json`, dir)).toBe(
      path.join(dir, "48x64", "anchors.json"),
    );
  });

  it("không thuộc gói / thư mục / không có / thoát bằng '..' (cả mã hoá %2e%2e và %2F) / %-mã hỏng / kiểu lạ -> null", () => {
    for (const u of [
      "/assets/atlas.png",
      AVATAR_PACK_URL,
      `${AVATAR_PACK_URL}48x64`,
      `${AVATAR_PACK_URL}48x64/khong-co.png`,
      `${AVATAR_PACK_URL}../SECRET.txt`,
      `${AVATAR_PACK_URL}48x64/../../SECRET.txt`,
      `${AVATAR_PACK_URL}%2e%2e/SECRET.txt`,
      `${AVATAR_PACK_URL}..%2FSECRET.txt`,
      `${AVATAR_PACK_URL}%E0%A4%A`,
    ])
      expect(avatarPackFile(u, dir), u).toBeNull();
    for (const u of [undefined, null, 5, {}]) expect(avatarPackFile(u as never, dir)).toBeNull();
  });

  it("measure-mobile-perf.mjs và leak-test.mjs phục vụ gói thật từ DIST/assets/avatar, KHÔNG ghi đè bằng docs/art/ngoai-hinh/l0 (#2004)", () => {
    for (const name of ["measure-mobile-perf.mjs", "leak-test.mjs"]) {
      const src = fs.readFileSync(new URL(`./${name}`, import.meta.url), "utf-8");
      const code = src
        .split("\n")
        .filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l))
        .join("\n");
      expect(code, `${name} vẫn trỏ docs/art/ngoai-hinh/l0`).not.toContain(
        "docs/art/ngoai-hinh/l0",
      );
      expect(code, `${name} phải đọc gói từ DIST/assets/avatar`).toContain(
        'path.join(DIST, "assets/avatar")',
      );
    }
  });
});

describe("parseLayerStoreStats & summarizeLayerStoreWindow (RAM kho tờ lớp, #2004 / #2564)", () => {
  const MB = 1024 * 1024;
  const st = (o: Record<string, number> = {}) => ({
    sheets: 41,
    bytes: Math.round(21.5 * MB),
    capBytes: 24 * MB,
    evicted: 2,
    ...o,
  });

  it("đủ 4 trường số hữu hạn thì trả đúng; thiếu trường / rác / null thì null", () => {
    expect(STORE_STAT_KEYS).toEqual(["sheets", "bytes", "capBytes", "evicted"]);
    expect(parseLayerStoreStats(JSON.stringify(st()))).toEqual(st());
    for (const k of STORE_STAT_KEYS) {
      const o: Record<string, unknown> = st();
      delete o[k];
      expect(parseLayerStoreStats(JSON.stringify(o)), `thiếu ${k}`).toBeNull();
      expect(parseLayerStoreStats(JSON.stringify({ ...o, [k]: "1" })), `${k} chuỗi`).toBeNull();
    }
    for (const bad of ["null", "", "rác", "[]", undefined, null])
      expect(parseLayerStoreStats(bad as never), String(bad)).toBeNull();
  });

  it("summarizeLayerStoreWindow tính MB, trần kho, hiệu evicted và tổng evicted; đối chiếu ngân sách 32 MB + trần kho", () => {
    const start = st({ evicted: 1 });
    const end = st({ sheets: 39, bytes: Math.round(23.1 * MB), capBytes: 24 * MB, evicted: 4 });
    const sum = summarizeLayerStoreWindow(start, end);
    expect(sum).toEqual({
      sheets: 39,
      ramMb: 23.1,
      capMb: 24,
      evicted: 3,
      totalEvicted: 4,
    });
    expect(summarizeLayerStoreWindow(null, end)).toBeNull();
    expect(summarizeLayerStoreWindow(start, null)).toBeNull();

    const PAGE = 1000 * 416 * 4;
    const avatar = summarizeAvatarWindow(stats(), stats({ pages: 2, pageCap: 2 }), 5000, PAGE);
    const okLines = avatarBudgetLines({ avatar, store: sum, cpu: 4 });
    const ramOk = okLines.find((l: { metric: string }) => l.metric.startsWith("RAM kho"));
    expect(ramOk).toMatchObject({ measured: 23.1, verdict: "ĐẠT" });
    expect(ramOk.note).toContain("39 tờ");
    expect(ramOk.note).toContain("bỏ 4 lần");

    // Vượt trần kho (25 MB > 24 MB) hoặc vượt ngân sách 32 MB -> LỆCH
    const overCap = summarizeLayerStoreWindow(
      start,
      st({ bytes: Math.round(25 * MB), capBytes: 24 * MB }),
    );
    expect(
      avatarBudgetLines({ avatar, store: overCap, cpu: 4 }).find((l: { metric: string }) =>
        l.metric.startsWith("RAM kho"),
      ).verdict,
    ).toBe("LỆCH");
    const overBudget = summarizeLayerStoreWindow(
      start,
      st({ bytes: Math.round(33 * MB), capBytes: 40 * MB }),
    );
    expect(
      avatarBudgetLines({ avatar, store: overBudget, cpu: 4 }).find((l: { metric: string }) =>
        l.metric.startsWith("RAM kho"),
      ).verdict,
    ).toBe("LỆCH");

    const md = avatarTableMd([
      {
        id: "crowd-walk-low-4x",
        tier: "LOW",
        cpu: "4x",
        renderer: "Google SwiftShader",
        avatar,
        store: sum,
        drawCallsP95: 5,
        jsP95Ms: 6,
        lines: okLines,
      },
    ]);
    expect(md).toContain("| RAM kho lớp |");
    expect(md).toContain("23.1/24 MB (39 tờ, bỏ 4)");
  });
});

describe("AVATAR_PAGE_BYTES_JS, parseAvatarPageBytes & AVATAR_V2_PACK_URL (#2004)", () => {
  const FALLBACK = 1000 * 416 * 4;
  const runPageBytes = (list: unknown) =>
    vm.runInNewContext(AVATAR_PAGE_BYTES_JS, {
      window: { __scene: { textures: { list } } },
    });

  it("đọc đúng số byte RGBA thật của trang atlas v2 (992x544) và v1 (1000x416), bỏ qua texture khác", () => {
    expect(
      runPageBytes({
        atlas: { source: [{ width: 1024, height: 1024 }] },
        "avatar-page-0": { source: [{ width: 992, height: 544 }] },
      }),
    ).toBe(992 * 544 * 4);
    expect(
      runPageBytes({
        "avatar-page-1": { source: [{ width: 1000, height: 416 }] },
      }),
    ).toBe(1000 * 416 * 4);
    expect(runPageBytes({ atlas: { source: [{ width: 1024, height: 1024 }] } })).toBeNull();
    expect(runPageBytes(null)).toBeNull();
  });

  it("parseAvatarPageBytes chỉ nhận số nguyên dương hữu hạn, còn lại lùi về fallback", () => {
    expect(parseAvatarPageBytes(992 * 544 * 4, FALLBACK)).toBe(992 * 544 * 4);
    for (const bad of [null, undefined, 0, -4, 1.5, Number.NaN, Number.POSITIVE_INFINITY, "992"])
      expect(parseAvatarPageBytes(bad as never, FALLBACK), String(bad)).toBe(FALLBACK);
  });

  it("avatarPackFile hỗ trợ tiền tố gói v2 (/assets/avatar-v2/) và vẫn chặn path traversal", () => {
    const base = fs.mkdtempSync(path.join(os.tmpdir(), "tg-av-v2-"));
    const dir = path.join(base, "pack-v2");
    fs.mkdirSync(path.join(dir, "40x52"), { recursive: true });
    fs.writeFileSync(path.join(dir, "40x52", "anchors.json"), "{}");
    fs.writeFileSync(path.join(base, "SECRET.txt"), "khong-duoc-lo");
    expect(avatarPackFile(`${AVATAR_V2_PACK_URL}40x52/anchors.json`, dir, AVATAR_V2_PACK_URL)).toBe(
      path.join(dir, "40x52", "anchors.json"),
    );
    expect(
      avatarPackFile(`${AVATAR_V2_PACK_URL}../SECRET.txt`, dir, AVATAR_V2_PACK_URL),
    ).toBeNull();
    expect(
      avatarPackFile(`${AVATAR_PACK_URL}40x52/anchors.json`, dir, AVATAR_V2_PACK_URL),
    ).toBeNull();
  });

  it("measure-mobile-perf.mjs và leak-test.mjs nối đúng gói v2 và AVATAR_PAGE_BYTES_JS", () => {
    const measureSrc = fs.readFileSync(
      new URL("./measure-mobile-perf.mjs", import.meta.url),
      "utf-8",
    );
    const leakSrc = fs.readFileSync(new URL("./leak-test.mjs", import.meta.url), "utf-8");
    expect(measureSrc).toContain("AVATAR_PAGE_BYTES_JS");
    expect(measureSrc).toContain("parseAvatarPageBytes(");
    expect(measureSrc).toContain("AVATAR_V2_PACK_URL");
    expect(measureSrc).toContain("AVATAR_V2_STORE_STATS_JS");
    expect(measureSrc).toContain("summarizeLayerStoresWindow(");
    expect(leakSrc).toContain("AVATAR_V2_PACK_URL");
    expect(leakSrc).toContain("AVATAR_V2_STORE_STATS_JS");
    expect(leakSrc).toContain("formatLeakStoreLine(");
  });
});

describe("summarizeLayerStoresWindow, AVATAR_V2_STORE_STATS_JS & formatLeakStoreLine (#3570)", () => {
  const MB = 1024 * 1024;
  const st = (o: Record<string, number> = {}) => ({
    sheets: 319,
    bytes: Math.round(10.12 * MB),
    capBytes: 24 * MB,
    evicted: 0,
    ...o,
  });

  it("AVATAR_V2_STORE_STATS_JS đọc window.__scene.avatar.v2Stats() dạng JSON, trả 'null' khi chưa có", () => {
    const run = (avatar: unknown) =>
      vm.runInNewContext(AVATAR_V2_STORE_STATS_JS, { window: { __scene: { avatar } } });
    const v2 = st({ sheets: 190, bytes: Math.round(11.96 * MB), capBytes: 12 * MB, evicted: 232 });
    expect(parseLayerStoreStats(run({ v2Stats: () => v2 }))).toEqual(v2);
    expect(run({ v2Stats: () => null })).toBe("null");
    expect(run({})).toBe("null");
    expect(run(null)).toBe("null");
  });

  it("combinedStoreCapBytes tính đúng trần gộp động sau #3569 (không cộng thành 48 MiB khi v1 = 0)", () => {
    expect(combinedStoreCapBytes(null, null)).toBe(0);
    expect(combinedStoreCapBytes(st({ bytes: 0, capBytes: 24 * MB }), null)).toBe(24 * MB);
    expect(combinedStoreCapBytes(null, st({ bytes: 18 * MB, capBytes: 24 * MB }))).toBe(24 * MB);
    // v1 = 0, v2 cap = 24 -> 24 (không phải 48)
    expect(
      combinedStoreCapBytes(
        st({ bytes: 0, capBytes: 24 * MB }),
        st({ bytes: 20 * MB, capBytes: 24 * MB }),
      ),
    ).toBe(24 * MB);
    // v1 = 5, v2 cap = 19 -> 24
    expect(
      combinedStoreCapBytes(
        st({ bytes: 5 * MB, capBytes: 24 * MB }),
        st({ bytes: 18 * MB, capBytes: 19 * MB }),
      ),
    ).toBe(24 * MB);
    // v1 = 16, v2 chạm sàn 12 -> 28
    expect(
      combinedStoreCapBytes(
        st({ bytes: 16 * MB, capBytes: 24 * MB }),
        st({ bytes: 11 * MB, capBytes: 12 * MB }),
      ),
    ).toBe(28 * MB);
    // Ca xấu nhất: v1 đầy 24, v2 sàn 12 -> 36
    expect(
      combinedStoreCapBytes(
        st({ bytes: 24 * MB, capBytes: 24 * MB }),
        st({ bytes: 12 * MB, capBytes: 12 * MB }),
      ),
    ).toBe(36 * MB);
  });

  it("chỉ có v1 (v2 = null) giữ nguyên kết quả phẳng như cũ; có cả v1 và v2 thì cộng tổng, tính trần gộp thực và giữ chi tiết v1/v2", () => {
    const v1Start = st({ evicted: 0 });
    const v1End = st({ evicted: 1 });
    const onlyV1 = summarizeLayerStoresWindow(v1Start, v1End, null, null);
    expect(onlyV1).toEqual(summarizeLayerStoreWindow(v1Start, v1End));
    expect("v1" in onlyV1).toBe(false);

    const v2Start = st({
      sheets: 120,
      bytes: Math.round(9.5 * MB),
      capBytes: 12 * MB,
      evicted: 40,
    });
    const v2End = st({
      sheets: 190,
      bytes: Math.round(11.96 * MB),
      capBytes: 12 * MB,
      evicted: 232,
    });
    const merged = summarizeLayerStoresWindow(v1Start, v1End, v2Start, v2End);
    expect(merged).toEqual({
      sheets: 509,
      ramMb: 22.08,
      capMb: 24,
      evicted: 193,
      totalEvicted: 233,
      v1: { sheets: 319, ramMb: 10.12, capMb: 24, evicted: 1, totalEvicted: 1 },
      v2: { sheets: 190, ramMb: 11.96, capMb: 12, evicted: 192, totalEvicted: 232 },
    });

    // Ca sau #3569: v1 rỗng (0 MB, cap 24 MB), v2 dùng trọn 24 MB -> trần gộp là 24 MB (không phải 48 MB)
    const emptyV1 = st({ sheets: 0, bytes: 0, capBytes: 24 * MB, evicted: 0 });
    const fullV2 = st({
      sheets: 365,
      bytes: Math.round(20.27 * MB),
      capBytes: 24 * MB,
      evicted: 0,
    });
    const sharedCap = summarizeLayerStoresWindow(emptyV1, emptyV1, fullV2, fullV2);
    expect(sharedCap).toMatchObject({ sheets: 365, ramMb: 20.27, capMb: 24, totalEvicted: 0 });

    // v2 mới tải xong giữa cửa sổ (v2Start = null, v2End có thật): vẫn gộp đúng, evicted trong cửa sổ = toàn bộ v2End.evicted
    const lateV2 = summarizeLayerStoresWindow(v1Start, v1End, null, v2End);
    expect(lateV2.evicted).toBe(233);
    expect(lateV2.v2.evicted).toBe(232);
    expect(summarizeLayerStoresWindow(null, null, null, null)).toBeNull();
  });

  it("avatarBudgetLines và avatarTableMd hiển thị tổng RAM + phân tách v1/v2, vượt trần gộp hoặc 32 MB là LỆCH", () => {
    const PAGE = 992 * 544 * 4;
    const avatar = summarizeAvatarWindow(stats(), stats({ pages: 4, pageCap: 4 }), 10000, PAGE);
    const v1 = st({ sheets: 0, bytes: 0, capBytes: 24 * MB, evicted: 0 });
    const v2 = st({ sheets: 365, bytes: Math.round(20.27 * MB), capBytes: 24 * MB, evicted: 0 });
    const merged = summarizeLayerStoresWindow(v1, v1, v2, v2);

    const lines = avatarBudgetLines({ avatar, store: merged, cpu: 4 });
    const ram = lines.find((l: { metric: string }) => l.metric.startsWith("RAM kho"));
    expect(ram).toMatchObject({ measured: 20.27, verdict: "ĐẠT" });
    expect(ram.limit).toContain("trần kho 24 MB");
    expect(ram.note).toContain("v1 0/24 MB bỏ 0");
    expect(ram.note).toContain("v2 20.27/24 MB bỏ 0");

    const md = avatarTableMd([
      {
        id: "crowd-walk-mid-4x",
        tier: "MID",
        cpu: "4x",
        renderer: "ANGLE (NVIDIA, NVIDIA GeForce RTX 5060, OpenGL)",
        avatar,
        store: merged,
        drawCallsP95: 5,
        jsP95Ms: 4.1,
        lines,
      },
    ]);
    expect(md).toContain("20.27/24 MB (365 tờ, bỏ 0; v1 0 bỏ 0, v2 20.27/24 bỏ 0)");

    // Đột biến vượt trần gộp 24 MB (v1 = 0, v2 = 25 MB > 24 MB) -> LỆCH (nhờ không cộng thành 48 MB!)
    const overV2 = st({ sheets: 400, bytes: Math.round(25 * MB), capBytes: 24 * MB, evicted: 0 });
    const overCap = summarizeLayerStoresWindow(v1, v1, overV2, overV2);
    expect(
      avatarBudgetLines({ avatar, store: overCap, cpu: 4 }).find((l: { metric: string }) =>
        l.metric.startsWith("RAM kho"),
      ).verdict,
    ).toBe("LỆCH");

    // Đột biến vượt trần ngân sách 32 MB khi v1 + v2 = 33 MB (cap gộp 33 MB) -> LỆCH
    const heavyV1 = st({ bytes: Math.round(21 * MB), capBytes: 24 * MB });
    const floorV2 = st({ bytes: Math.round(12 * MB), capBytes: 12 * MB });
    const heavy = summarizeLayerStoresWindow(heavyV1, heavyV1, floorV2, floorV2);
    expect(heavy.capMb).toBe(33);
    const overLine = avatarBudgetLines({ avatar, store: heavy, cpu: 4 }).find(
      (l: { metric: string }) => l.metric.startsWith("RAM kho"),
    );
    expect(overLine.verdict).toBe("LỆCH");
  });

  it("formatLeakStoreLine giữ nguyên định dạng khi chỉ có v1 và in đúng trần gộp + tách v1/v2 khi có v2", () => {
    const v1 = st({ sheets: 0, bytes: 0, capBytes: 24 * MB, evicted: 0 });
    const v2 = st({ sheets: 349, bytes: Math.round(18.4 * MB), capBytes: 24 * MB, evicted: 0 });
    expect(formatLeakStoreLine(null, null)).toBe("");
    expect(formatLeakStoreLine(v1, null)).toBe(" | kho lớp 0.00/24 MB (0 tờ, bỏ 0)");
    expect(formatLeakStoreLine(v1, v2)).toBe(
      " | kho lớp 18.40/24 MB (349 tờ, bỏ 0; v1 0.00 bỏ 0, v2 18.40/24 bỏ 0)",
    );
  });
});
