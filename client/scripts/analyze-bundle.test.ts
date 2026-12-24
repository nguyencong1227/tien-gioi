import { describe, it, expect } from "vitest";
import zlib from "node:zlib";
import {
  CATEGORY_DEFINITIONS,
  UI_PANEL_SECTIONS,
  cleanModuleId,
  classifyModules,
  analyzeStartupChunk,
  formatImporters,
  formatStartupConsoleTable,
  formatConsoleReport,
  formatMarkdownReport,
  splitCodeAndMapData,
  budgetFigures,
} from "./analyze-bundle.mjs";

describe("M7.15: analyze-bundle (Phân tích thành phần gói tải JavaScript)", () => {
  it("định nghĩa đầy đủ 6 nhóm thành phần chính", () => {
    expect(CATEGORY_DEFINITIONS.length).toBe(6);
    const ids = CATEGORY_DEFINITIONS.map((c) => c.id);
    expect(ids).toContain("phaser");
    expect(ids).toContain("colyseus");
    expect(ids).toContain("shared");
    expect(ids).toContain("dom_ui");
    expect(ids).toContain("game_code");
    expect(ids).toContain("other");
  });

  it("khớp chính xác module theo quy tắc nhóm", () => {
    const phaserDef = CATEGORY_DEFINITIONS.find((c) => c.id === "phaser")!;
    expect(phaserDef.match("node_modules/phaser/dist/phaser.js")).toBe(true);
    expect(phaserDef.match("client/src/ui.ts")).toBe(false);

    const colyseusDef = CATEGORY_DEFINITIONS.find((c) => c.id === "colyseus")!;
    expect(colyseusDef.match("node_modules/colyseus.js/build/index.js")).toBe(true);
    expect(colyseusDef.match("node_modules/@colyseus/schema/build/index.js")).toBe(true);

    const sharedDef = CATEGORY_DEFINITIONS.find((c) => c.id === "shared")!;
    expect(sharedDef.match("shared/src/items.ts")).toBe(true);

    const domUiDef = CATEGORY_DEFINITIONS.find((c) => c.id === "dom_ui")!;
    expect(domUiDef.match("client/src/ui.ts")).toBe(true);
    expect(domUiDef.match("client/src/skills-panel.ts")).toBe(true);

    const gameDef = CATEGORY_DEFINITIONS.find((c) => c.id === "game_code")!;
    expect(gameDef.match("client/src/scenes/WorldScene.ts")).toBe(true);
  });

  it("khai báo danh sách bảng UI có tiềm năng tách lazy loading", () => {
    expect(UI_PANEL_SECTIONS.length).toBeGreaterThanOrEqual(6);
    const ids = UI_PANEL_SECTIONS.map((p) => p.id);
    expect(ids).toContain("skills_modal");
    expect(ids).toContain("limbo_modal");
    expect(ids).toContain("sect_modal");
    expect(ids).toContain("shop_modal");
    expect(ids).toContain("keys_modal");
    expect(ids).toContain("quest_modal");
  });

  it("classifyModules phân loại và tính tỷ lệ chính xác theo kích thước minified esbuild", () => {
    // Giả lập: Phaser có mã nguồn thô lớn nhưng sau khi nén thì tỷ lệ giảm
    const mockModules = {
      "node_modules/phaser/dist/phaser.js": {
        renderedLength: 80000,
        // Giả lập code với comment dài để esbuild minify nén sâu
        code: "/* " + "A".repeat(50000) + " */ function foo() { return 1; }",
      },
      "node_modules/colyseus.js/index.js": { renderedLength: 10000, minBytes: 8000 },
      "shared/src/items.ts": { renderedLength: 5000, minBytes: 4000 },
      "client/src/ui.ts": { renderedLength: 5000, minBytes: 3000 },
    };
    const totalGzip = 20000;

    const result = classifyModules(mockModules, totalGzip);

    expect(result.totalRenderedLength).toBe(100000);
    expect(result.totalModules).toBe(4);

    const phaserCat = result.categories.find((c) => c.id === "phaser")!;
    expect(phaserCat.rawBytes).toBe(80000);
    expect(phaserCat.rawPct).toBe(80);
    // esbuild nén comment 50KB đi, chỉ còn vài chục bytes cho hàm foo
    expect(phaserCat.minBytes).toBeLessThan(100);

    const colyseusCat = result.categories.find((c) => c.id === "colyseus")!;
    expect(colyseusCat.minBytes).toBe(8000);

    const uiCat = result.categories.find((c) => c.id === "dom_ui")!;
    expect(uiCat.rawBytes).toBe(5000);
    expect(uiCat.minBytes).toBe(3000);

    // Module xếp hạng theo minBytes giảm dần
    expect(result.topModules[0].id).toBe("node_modules/colyseus.js/index.js");
  });

  it("formatConsoleReport và formatMarkdownReport định dạng đầy đủ tiêu đề và bảng", () => {
    const mockReport = {
      chunkFileName: "assets/index-test.js",
      rawBytes: 1000000,
      rawKb: 976.56,
      gzipBytes: 300000,
      gzipKb: 292.97,
      gzipDefaultBytes: 305000,
      viteRawKb: 1000,
      viteGzipKb: 305,
      viteRemainingBudgetKb: 215,
      budgetMaxGzipKb: 520,
      remainingBudgetKb: 227.03,
      breakdown: {
        totalRenderedLength: 1000000,
        totalMinBytes: 500000,
        totalModules: 10,
        categories: [
          {
            id: "phaser",
            name: "Phaser 3 Engine",
            description: "Test Phaser",
            rawBytes: 800000,
            rawKb: 781.25,
            rawPct: 80,
            minBytes: 300000,
            minKb: 292.97,
            minPct: 60,
            estGzipBytes: 180000,
            estGzipKb: 175.78,
            estGzipPct: 60,
            moduleCount: 1,
          },
        ],
        topModules: [
          {
            id: "node_modules/phaser/dist/phaser.js",
            rawBytes: 800000,
            rawKb: 781.25,
            rawPct: 80,
            minBytes: 300000,
            minKb: 292.97,
            minPct: 60,
            estGzipBytes: 180000,
            estGzipKb: 175.78,
          },
        ],
      },
      uiPanels: UI_PANEL_SECTIONS,
      lazyOptimization: {
        totalPanelRawBytes: 60000,
        totalPanelRawKb: 58.59,
        totalPanelMinBytes: 28000,
        totalPanelMinKb: 27.34,
        estGzipSavedBytes: 14000,
        estGzipSavedKb: 13.67,
        projectedInitialGzipKb: 279.3,
        projectedRemainingBudgetKb: 240.7,
        projectedViteGzipKb: 291,
      },
    };

    const consoleReport = formatConsoleReport(mockReport);
    expect(consoleReport).toContain("BÁO CÁO THÀNH PHẦN GÓI TẢI CLIENT");
    expect(consoleReport).toContain("Phaser 3 Engine");
    expect(consoleReport).toContain("TIỀM NĂNG TÁCH DYNAMIC IMPORT()");

    const mdReport = formatMarkdownReport(mockReport);
    expect(mdReport).toContain("# Báo cáo Phân tích Thành phần Gói tải Client");
    expect(mdReport).toContain("## 1. Cơ cấu theo Nhóm thành phần");
    expect(mdReport).toContain("## 4. Quyết định & Đề xuất Kiến trúc cho Nhóm");
  });
  it("splitCodeAndMapData (#1283): chỉ tách `map-files-<băm>.js` KHI ngân sách khai báo trần riêng; tên Rollup có tiền tố `assets/`", () => {
    const chunks = [
      { fileName: "assets/index-DMwuQVDW.js" },
      { fileName: "assets/map-files-Ab1_-x.js" },
      { fileName: "assets/map-files.js" }, // không băm: KHÔNG được miễn
      { fileName: "assets/mapfiles-x.js" },
      { fileName: "assets/xmap-files-a.js" },
      { fileName: "assets/WorldScene-ceN6fDXA.js" },
    ];
    const r = splitCodeAndMapData(chunks, 48);
    expect(r.data.map((c) => c.fileName)).toEqual(["assets/map-files-Ab1_-x.js"]);
    expect(r.code).toHaveLength(5);
    expect(r.code.map((c) => c.fileName)).toContain("assets/map-files.js");
    expect(r.code.map((c) => c.fileName)).toContain("assets/xmap-files-a.js");

    // chưa khai báo trần riêng (hoặc sai kiểu): KHÔNG miễn trừ ai, như `checkTotalJsGzip`
    for (const limit of [undefined, "48", null]) {
      const none = splitCodeAndMapData(chunks, limit as unknown as number | undefined);
      expect(none.data).toEqual([]);
      expect(none.code).toHaveLength(6);
    }
    // không có chunk nào khớp: không ai bị miễn
    expect(splitCodeAndMapData([{ fileName: "assets/index-a.js" }], 48).data).toEqual([]);
  });

  it("budgetFigures (#1283): dư địa = trần MÃ - gzip chunk MÃ (KHÔNG trừ dữ liệu bản đồ); chưa khai báo trần riêng thì tính đủ mọi chunk", () => {
    // mã giả ngẫu nhiên (LCG có hạt) để gzip không nén được gần hết
    const noise = (n: number, seed: number) => {
      let x = seed;
      let out = "";
      for (let i = 0; i < n; i++) {
        x = (Math.imul(x, 1103515245) + 12345) >>> 0;
        out += String.fromCharCode(97 + ((x >>> 16) % 26));
      }
      return out;
    };
    const code = noise(20 * 1024, 31);
    const data = noise(30 * 1024, 37);
    const chunks = [
      { fileName: "assets/index-a.js", code },
      { fileName: "assets/map-files-Zz9.js", code: data },
    ];
    const kib = (str: string) =>
      Number((zlib.gzipSync(str, { level: 9 }).length / 1024).toFixed(2));
    const kb = (str: string) => Number((zlib.gzipSync(str).length / 1000).toFixed(2));

    const f = budgetFigures(chunks, 100, 48);
    expect(f.codeGzipKb).toBe(kib(code));
    expect(f.mapFilesGzipKb).toBe(kib(data));
    expect(f.viteCodeGzipKb).toBe(kb(code));
    expect(f.remainingBudgetKb).toBe(Number((100 - kib(code)).toFixed(2)));
    expect(f.viteRemainingBudgetKb).toBe(Number((100 - kb(code)).toFixed(2)));

    // chưa khai báo trần riêng: không miễn ai, số dư trừ cả hai chunk, dữ liệu bản đồ = 0
    const none = budgetFigures(chunks, 100, undefined);
    expect(none.mapFilesGzipKb).toBe(0);
    expect(none.codeGzipKb).toBeCloseTo(kib(code) + kib(data), 1);
    expect(f.remainingBudgetKb - none.remainingBudgetKb).toBeCloseTo(kib(data), 1);
  });

  it("báo cáo (#1283): dư địa tính trên MÃ và có dòng dữ liệu bản đồ; báo cáo cũ thiếu trường mới vẫn in được", () => {
    const base = {
      chunkFileName: "6 chunk JS (khởi động: assets/index-x.js)",
      startupGzipKb: 195.77,
      rawBytes: 2000000,
      rawKb: 1953.12,
      gzipBytes: 560000,
      gzipKb: 545.88,
      gzipDefaultBytes: 570000,
      viteRawKb: 2000,
      viteGzipKb: 562.3,
      viteRemainingBudgetKb: -0.75,
      budgetMaxGzipKb: 548,
      remainingBudgetKb: 14.52,
      breakdown: {
        totalRenderedLength: 0,
        totalMinBytes: 0,
        totalModules: 0,
        categories: [],
        topModules: [],
      },
      uiPanels: UI_PANEL_SECTIONS,
      lazyOptimization: {
        totalPanelRawBytes: 0,
        totalPanelRawKb: 0,
        totalPanelMinBytes: 0,
        totalPanelMinKb: 0,
        estGzipSavedBytes: 0,
        estGzipSavedKb: 0,
        projectedInitialGzipKb: 0,
        projectedRemainingBudgetKb: 0,
        projectedViteGzipKb: 0,
      },
    };
    const withData = {
      ...base,
      codeGzipKb: 533.48,
      viteCodeGzipKb: 548.75,
      mapFilesGzipKb: 12.4,
      mapFilesLimitKb: 48,
    };
    const c = formatConsoleReport(withData);
    expect(c).toContain("Ngân sách CI     : 533.48 / 548 KiB (Dư: 14.52 KiB) [chỉ mã]");
    expect(c).toContain("Dữ liệu bản đồ   : 12.4 / 48 KiB (trần riêng, không tính vào trần mã)");
    const md = formatMarkdownReport(withData);
    expect(md).toContain("cho MÃ JS (chưa tính dữ liệu bản đồ)");
    expect(md).toContain("**12.4 KiB** / trần riêng **48 KB**");

    // báo cáo cũ (không có trường mới): số tổng mọi chunk, không có dòng dữ liệu bản đồ
    const old = formatConsoleReport(base);
    expect(old).toContain("Ngân sách CI     : 545.88 / 548 KiB (Dư: 14.52 KiB)");
    expect(old).not.toContain("[chỉ mã]");
    expect(old).not.toContain("Dữ liệu bản đồ");
    expect(formatMarkdownReport(base)).not.toContain("trần riêng");
  });

  it("cleanModuleId (#2383): chuẩn hoá đường dẫn khỏi mọi bản sao repo và bỏ ký tự \\0 của Rollup virtual module", () => {
    expect(
      cleanModuleId(
        "/home/nguyencong/TT/tien-gioi-a/client/src/main.ts",
        "/home/nguyencong/TT/tien-gioi-a",
      ),
    ).toBe("client/src/main.ts");
    expect(
      cleanModuleId(
        "/home/runner/work/tien-gioi/tien-gioi/shared/src/items.ts",
        "/home/runner/work/tien-gioi/tien-gioi",
      ),
    ).toBe("shared/src/items.ts");
    expect(cleanModuleId("\0vite/preload-helper.js", "/repo")).toBe("vite/preload-helper.js");
  });

  it("analyzeStartupChunk (#2383): bóc tách RIÊNG gói khởi động kèm gzip ước tính, gzip đứng riêng và đồ thị importers", () => {
    const codeA = "export const alpha = () => '" + "x".repeat(4000) + "';";
    const codeB = "export function beta(v){return v*2+1;} export const list = [1,2,3,4,5,6,7,8,9];";
    const entryChunk = {
      fileName: "assets/index-entry123.js",
      code: `${codeA}\n${codeB}`,
      modules: {
        "/repo/client/src/ui.ts": { renderedLength: codeA.length, code: codeA },
        "/repo/shared/src/items.ts": { renderedLength: codeB.length, code: codeB },
      },
    };
    const importersById = new Map([
      [
        "/repo/client/src/ui.ts",
        {
          importers: ["/repo/client/src/main.ts", "/repo/client/src/scenes/WorldScene.ts"],
          dynamicImporters: [],
        },
      ],
      [
        "/repo/shared/src/items.ts",
        {
          importers: [
            "/repo/client/src/main.ts",
            "/repo/client/src/ui.ts",
            "/repo/shared/src/index.ts",
            "/repo/shared/src/realms.ts",
          ],
          dynamicImporters: [],
        },
      ],
    ]);

    const sb = analyzeStartupChunk(entryChunk, importersById, { rootDir: "/repo" });
    expect(sb.fileName).toBe("assets/index-entry123.js");
    expect(sb.totalModules).toBe(2);
    expect(sb.gzipKb).toBeGreaterThan(0);

    const uiMod = sb.topModules.find((m) => m.id === "client/src/ui.ts")!;
    const itemsMod = sb.topModules.find((m) => m.id === "shared/src/items.ts")!;
    expect(uiMod.soloGzipKb).toBeGreaterThan(0);
    expect(itemsMod.soloGzipKb).toBeGreaterThan(0);
    expect(uiMod.estGzipKb + itemsMod.estGzipKb).toBeCloseTo(sb.gzipKb, 1);
    expect(uiMod.importers).toEqual(["client/src/main.ts", "client/src/scenes/WorldScene.ts"]);
    expect(formatImporters(itemsMod.importers, 3)).toBe(
      "client/src/main.ts, client/src/ui.ts, shared/src/index.ts (+1)",
    );

    const table = formatStartupConsoleTable(sb, 25);
    expect(table).toContain("GÓI KHỞI ĐỘNG (assets/index-entry123.js");
    expect(table).toContain("Ước Gzip");
    expect(table).toContain("Gzip riêng");
    expect(table).toContain("Ai import");
    expect(table).toContain("client/src/main.ts, client/src/scenes/WorldScene.ts");
  });

  it("budgetFigures (#2383): tách cả chunk UI nạp lười (`ui-panels-<hash>.js`) khi khai báo `lazyUiLimitKb`, khớp `check:budget`", () => {
    const noise = (n: number, seed: number) => {
      let x = seed;
      let out = "";
      for (let i = 0; i < n; i++) {
        x = (Math.imul(x, 1103515245) + 12345) >>> 0;
        out += String.fromCharCode(97 + ((x >>> 16) % 26));
      }
      return out;
    };
    const code = noise(16 * 1024, 11);
    const mapData = noise(12 * 1024, 13);
    const lazyUi = noise(10 * 1024, 17);
    const chunks = [
      { fileName: "assets/index-a.js", code },
      { fileName: "assets/map-files-Zz9.js", code: mapData },
      { fileName: "assets/ui-panels-CJJkbB39.js", code: lazyUi },
      { fileName: "assets/ui-panels.js", code: "x" }, // không băm: KHÔNG được miễn
    ];
    const kib = (s: string) => Number((zlib.gzipSync(s, { level: 9 }).length / 1024).toFixed(2));
    const f = budgetFigures(chunks, 100, 48, 22);
    expect(f.lazyUiGzipKb).toBe(kib(lazyUi));
    expect(f.mapFilesGzipKb).toBe(kib(mapData));
    expect(f.codeGzipKb).toBeCloseTo(kib(code) + kib("x"), 1);

    // không truyền lazyUiLimitKb: KHÔNG miễn ui-panels
    const withoutLazy = budgetFigures(chunks, 100, 48);
    expect(withoutLazy.lazyUiGzipKb).toBe(0);
    expect(withoutLazy.codeGzipKb).toBeCloseTo(f.codeGzipKb + kib(lazyUi), 1);
  });

  it("formatConsoleReport & formatMarkdownReport (#2383): in mục GÓI KHỞI ĐỘNG kèm cột Gzip riêng và Ai import", () => {
    const report = {
      chunkFileName: "7 chunk JS (khởi động: assets/index-abc.js)",
      startupGzipKb: 189.04,
      startupBudgetGzipKb: 220,
      startupBreakdown: {
        fileName: "assets/index-abc.js",
        rawBytes: 600000,
        rawKb: 585.94,
        gzipBytes: 193577,
        gzipKb: 189.04,
        totalModules: 174,
        categories: [],
        topModules: [
          {
            id: "client/src/ui.ts",
            rawKb: 208.16,
            minKb: 137.18,
            estGzipKb: 35.26,
            soloGzipKb: 37.39,
            importers: ["client/src/main.ts", "client/src/scenes/WorldScene.ts"],
          },
        ],
      },
      rawBytes: 2500000,
      rawKb: 2441.41,
      gzipBytes: 640000,
      gzipKb: 625.0,
      gzipDefaultBytes: 650000,
      viteRawKb: 2500,
      viteGzipKb: 650,
      viteRemainingBudgetKb: 2.0,
      budgetMaxGzipKb: 584,
      remainingBudgetKb: 3.74,
      codeGzipKb: 580.26,
      viteCodeGzipKb: 582.0,
      mapFilesGzipKb: 46.21,
      mapFilesLimitKb: 48,
      lazyUiGzipKb: 20.55,
      lazyUiLimitKb: 22,
      breakdown: {
        totalRenderedLength: 0,
        totalMinBytes: 0,
        totalModules: 0,
        categories: [],
        topModules: [],
      },
      uiPanels: UI_PANEL_SECTIONS,
      lazyOptimization: {
        totalPanelRawBytes: 0,
        totalPanelRawKb: 0,
        totalPanelMinBytes: 0,
        totalPanelMinKb: 0,
        estGzipSavedBytes: 0,
        estGzipSavedKb: 0,
        projectedInitialGzipKb: 0,
        projectedRemainingBudgetKb: 0,
        projectedViteGzipKb: 0,
      },
    };
    const out = formatConsoleReport(report);
    expect(out).toContain("0. TOP 25 MODULE TRONG GÓI KHỞI ĐỘNG");
    expect(out).toContain("Chunk UI lười    : 20.55 / 22 KiB");
    expect(out).toContain("client/src/main.ts, client/src/scenes/WorldScene.ts");
    const md = formatMarkdownReport(report);
    expect(md).toContain("## 0. Top 25 Module trong Gói khởi động (`assets/index-abc.js`");
    expect(md).toContain(
      "| STT | Module | Minified | Ước Gzip (tỉ lệ) | Gzip đứng riêng | Ai import |",
    );
    expect(md).toContain("| 1 | `client/src/ui.ts` | 137.18 KiB | ~35.26 KiB | 37.39 KiB |");
  });

  it("budgetFigures (#2576): chunk UI theo nhu cầu khớp `lazyOnDemand` KHÔNG tính vào trần MÃ (cùng luật `checkTotalJsGzip`); không khai thì tính đủ", () => {
    const noise = (n: number, seed: number) => {
      let x = seed;
      let out = "";
      for (let i = 0; i < n; i++) {
        x = (Math.imul(x, 1103515245) + 12345) >>> 0;
        out += String.fromCharCode(97 + ((x >>> 16) % 26));
      }
      return out;
    };
    const chunks = [
      { fileName: "assets/index-a.js", code: noise(20000, 1) },
      { fileName: "assets/ui-sect-panel-b.js", code: noise(12000, 2) },
      { fileName: "assets/ui-sect-panel.js", code: noise(3000, 3) }, // không băm: KHÔNG được miễn
    ];
    const none = budgetFigures(chunks, 100, undefined, undefined);
    expect(none.onDemandGzipKb).toBe(0);
    const f = budgetFigures(chunks, 100, undefined, undefined, { "ui-sect-panel": 11 });
    expect(f.onDemandGzipKb).toBeGreaterThan(5);
    expect(f.codeGzipKb).toBeLessThan(none.codeGzipKb);
    expect(f.codeGzipKb + f.onDemandGzipKb).toBeGreaterThan(none.codeGzipKb - 0.5);
    // tên sai kiểu: không miễn
    expect(
      budgetFigures(chunks, 100, undefined, undefined, { "ui-sect-panel": "11" } as never)
        .codeGzipKb,
    ).toBe(none.codeGzipKb);
  });
});
