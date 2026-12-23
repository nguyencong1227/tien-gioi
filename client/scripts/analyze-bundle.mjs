/* global console */
/**
 * Công cụ phân tích thành phần gói tải JavaScript (Client Bundle Analyzer)
 * M7.15, Phân tích chi tiết thành phần gói chính (dist/assets/index-*.js)
 *
 * Nhiệm vụ:
 * 1. Bóc tách tỷ lệ đóng góp của từng thành phần: Phaser 3, Colyseus, Shared, DOM UI, Mã Game.
 * 2. Đo kích thước thô (raw bytes) và kích thước nén gzip (chuẩn zlib level 9 và chuẩn Vite).
 * 3. Bóc tách chi tiết các bảng UI ít dùng trong client/src/ui.ts và các panels phụ
 *    để đề xuất phương án tách import() động (lazy loading / code splitting).
 *
 * Chạy:
 *   node client/scripts/analyze-bundle.mjs
 *   node client/scripts/analyze-bundle.mjs --json
 *   node client/scripts/analyze-bundle.mjs --markdown
 *   node client/scripts/analyze-bundle.mjs --save
 */

import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { transformSync } from "esbuild";
import {
  LAZY_UI_CHUNK_RE,
  MAP_FILES_CHUNK_RE,
  onDemandEntries,
  onDemandOwner,
} from "./check-perf-budget.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "../..");
const CLIENT_DIR = path.resolve(ROOT_DIR, "client");

/**
 * Định nghĩa các nhóm thành phần chính của bundle
 */
export const CATEGORY_DEFINITIONS = [
  {
    id: "phaser",
    name: "Phaser 3 Engine",
    match: (id) => id.includes("node_modules/phaser/"),
    description: "Bộ engine game 2D chính (dist/phaser.js)",
  },
  {
    id: "colyseus",
    name: "Colyseus Client & Schema",
    match: (id) =>
      id.includes("node_modules/colyseus.js/") || id.includes("node_modules/@colyseus/"),
    description: "Kết nối WebSocket, đồng bộ Schema state và msgpackr",
  },
  {
    id: "shared",
    name: "Hợp đồng Game (shared/)",
    match: (id) => id.startsWith("shared/") || id.includes("/shared/src/"),
    description: "Bản đồ, vật phẩm, công thức, nhiệm vụ, cảnh giới, chiêu thức",
  },
  {
    id: "dom_ui",
    name: "DOM UI (HUD & Panels)",
    match: (id) =>
      id.includes("client/src/ui.ts") ||
      id.includes("client/src/auth-ui.ts") ||
      id.includes("client/src/dpad.ts") ||
      id.includes("client/src/contrast.ts") ||
      id.includes("client/src/a11y.ts") ||
      id.includes("client/src/credits-ui.ts") ||
      id.includes("client/src/ctx-btn") ||
      id.includes("client/src/death-text.ts") ||
      id.includes("client/src/skills-panel.ts") ||
      id.includes("client/src/quest-log.ts") ||
      id.includes("client/src/status-speed.ts") ||
      id.includes("client/src/text-scale.ts") ||
      id.includes("client/src/sheet-swipe.ts") ||
      id.includes("client/src/engrave.ts") ||
      id.includes("client/src/reincarnate.ts") ||
      id.includes("client/src/sect.ts"),
    description: "Giao diện HTML/DOM: HUD, phím tắt, bảng phím, modal, chat",
  },
  {
    id: "game_code",
    name: "Mã Game (Scenes, GFX, Logic)",
    match: (id) => id.startsWith("client/src/") || id.includes("/client/src/"),
    description: "Phaser WorldScene, map-render, VFX, âm thanh, điều khiển",
  },
  {
    id: "other",
    name: "Thư viện khác & Polyfills",
    match: () => true,
    description: "Capacitor, tslib, vite/modulepreload-polyfill",
  },
];

/**
 * Định nghĩa các khối bảng UI lớn trong client/src/ui.ts để đánh giá khả năng tách import()
 */
export const UI_PANEL_SECTIONS = [
  {
    id: "keys_modal",
    name: "Bảng Phím tắt (Keys Modal)",
    shortcut: "Phím H hoặc nút Trợ giúp",
    description: "Cấu hình phím bấm, lắng nghe đổi phím, hướng dẫn",
    lines: 108,
    rawBytes: 3860,
  },
  {
    id: "quest_modal",
    name: "Bảng Nhiệm vụ chi tiết (Quest Modal)",
    shortcut: "Phím Q hoặc nút Nhiệm vụ",
    description: "Chi tiết nhiệm vụ chính tuyến / phụ tuyến, phần thưởng",
    lines: 384,
    rawBytes: 12226,
  },
  {
    id: "forge_modal",
    name: "Bảng Thợ rèn & Luyện khí (Forge Modal)",
    shortcut: "Nói chuyện NPC Thợ rèn",
    description: "Giao diện luyện khí, nâng cấp, tỉ lệ thành công",
    lines: 108,
    rawBytes: 3963,
  },
  {
    id: "shop_modal",
    name: "Bảng Cửa hàng & Đổi đồ (Shop Modal)",
    shortcut: "Nói chuyện NPC Thương nhân",
    description: "Mua bán vật phẩm, tính tổng tiền, xác nhận",
    lines: 420,
    rawBytes: 12626,
  },
  {
    id: "skills_modal",
    name: "Bảng Công pháp (Skills Modal)",
    shortcut: "Phím K hoặc nút Công pháp",
    description: "Danh sách công pháp đã học, ngưng tụ, gán vào ô 2-5",
    lines: 149,
    rawBytes: 5693,
  },
  {
    id: "limbo_modal",
    name: "Bảng Hoàng Tuyền (Limbo & Reincarnation)",
    shortcut: "Chết / Gục ngã vào Hoàng Tuyền",
    description: "Khắc bia chân linh, chọn khởi đầu chuyển sinh, bảo vật",
    lines: 354,
    rawBytes: 11715,
  },
  {
    id: "sect_modal",
    name: "Bảng Tông môn (Sect Modal)",
    shortcut: "Phím G hoặc nút Tông môn",
    description: "Thành viên, bổng lộc, kho chung, quyền Tông chủ",
    lines: 238,
    rawBytes: 8284,
  },
  {
    id: "party_modal",
    name: "Bảng Tổ đội & Thách đấu (Party & Duel)",
    shortcut: "Phím P hoặc nút Đội",
    description: "Mời đội, rời đội, chuyển trưởng đội, thách đấu PK",
    lines: 118,
    rawBytes: 3973,
  },
];

/**
 * Chuẩn hoá đường dẫn module của Rollup về dạng tương đối so với gốc repo (bỏ ký tự `\0` của virtual module).
 * Không cứng tên thư mục `tien-gioi-c` để chạy đúng ở mọi bản sao (`tien-gioi-a`, `tien-gioi-b`, runner CI).
 * @param {string} id
 * @param {string} [rootDir]
 * @returns {string}
 */
export function cleanModuleId(id, rootDir = ROOT_DIR) {
  const noNull = String(id).replace(/\0/g, "");
  const norm = noNull.replace(/\\/g, "/");
  const prefix = rootDir.replace(/\\/g, "/").replace(/\/+$/, "") + "/";
  if (norm.startsWith(prefix)) return norm.slice(prefix.length);
  return norm.replace(/^.*?\/tien-gioi(?:-[a-z])?\//, "");
}

/**
 * Thu thập và phân loại danh sách module từ bundle Rollup
 * @param {Record<string, { renderedLength?: number, code?: string, minBytes?: number, importers?: string[] }>} modules
 * @param {number} totalGzipSize
 * @param {{ importersById?: Map<string, { importers?: string[], dynamicImporters?: string[] }>, rootDir?: string }} [opts]
 * @returns {object}
 */
export function classifyModules(modules, totalGzipSize, opts = {}) {
  const importersById = opts.importersById;
  const rootDir = opts.rootDir ?? ROOT_DIR;
  let totalRenderedLength = 0;
  let totalMinBytes = 0;
  const moduleList = [];

  for (const [id, mod] of Object.entries(modules)) {
    const rawLen = mod.renderedLength || 0;
    let minLen;
    let soloGzipBytes = 0;

    if (mod.code) {
      let minCode = mod.code;
      try {
        const res = transformSync(mod.code, { minify: true });
        minCode = res.code;
        minLen = minCode.length;
      } catch {
        minLen = mod.renderedLength || mod.code.length;
      }
      soloGzipBytes = zlib.gzipSync(minCode, { level: 9 }).length;
    } else if (typeof mod.minBytes === "number") {
      minLen = mod.minBytes;
    } else {
      minLen = rawLen;
    }

    if (rawLen === 0 && minLen === 0) continue;

    const cleanId = cleanModuleId(id, rootDir);
    const info = importersById?.get(id);
    const rawImporters = info?.importers ?? mod.importers ?? [];
    const rawDynImporters = info?.dynamicImporters ?? [];
    const importers = rawImporters.map((imp) => cleanModuleId(imp, rootDir));
    const dynamicImporters = rawDynImporters.map((imp) => cleanModuleId(imp, rootDir));

    totalRenderedLength += rawLen;
    totalMinBytes += minLen;
    moduleList.push({
      id: cleanId,
      rawBytes: rawLen,
      minBytes: minLen,
      soloGzipBytes,
      importers,
      dynamicImporters,
    });
  }

  // Khởi tạo các nhóm
  const categories = CATEGORY_DEFINITIONS.map((def) => ({
    id: def.id,
    name: def.name,
    description: def.description,
    rawBytes: 0,
    minBytes: 0,
    moduleCount: 0,
  }));

  const categoryMap = new Map(categories.map((c) => [c.id, c]));

  for (const m of moduleList) {
    let matched = false;
    for (const def of CATEGORY_DEFINITIONS) {
      if (def.match(m.id)) {
        const cat = categoryMap.get(def.id);
        if (cat) {
          cat.rawBytes += m.rawBytes;
          cat.minBytes += m.minBytes;
          cat.moduleCount++;
        }
        matched = true;
        break;
      }
    }
    if (!matched) {
      const otherCat = categoryMap.get("other");
      if (otherCat) {
        otherCat.rawBytes += m.rawBytes;
        otherCat.minBytes += m.minBytes;
        otherCat.moduleCount++;
      }
    }
  }

  // Tính tỷ lệ % và ước tính gzip theo kích thước đã nén (minBytes)
  const categoryResults = categories.map((c) => {
    const rawPct = totalRenderedLength > 0 ? (c.rawBytes / totalRenderedLength) * 100 : 0;
    const minPct = totalMinBytes > 0 ? (c.minBytes / totalMinBytes) * 100 : 0;
    const estGzipBytes =
      totalMinBytes > 0 ? Math.round((c.minBytes / totalMinBytes) * totalGzipSize) : 0;
    const estGzipPct = totalGzipSize > 0 ? (estGzipBytes / totalGzipSize) * 100 : 0;
    return {
      id: c.id,
      name: c.name,
      description: c.description,
      rawBytes: c.rawBytes,
      rawKb: Number((c.rawBytes / 1024).toFixed(2)),
      rawPct: Number(rawPct.toFixed(1)),
      minBytes: c.minBytes,
      minKb: Number((c.minBytes / 1024).toFixed(2)),
      minPct: Number(minPct.toFixed(1)),
      estGzipBytes,
      estGzipKb: Number((estGzipBytes / 1024).toFixed(2)),
      estGzipPct: Number(estGzipPct.toFixed(1)),
      moduleCount: c.moduleCount,
    };
  });

  // Xếp hạng top modules theo minBytes
  moduleList.sort((a, b) => b.minBytes - a.minBytes || b.rawBytes - a.rawBytes);
  const topModules = moduleList.map((m) => {
    const rawPct = totalRenderedLength > 0 ? (m.rawBytes / totalRenderedLength) * 100 : 0;
    const minPct = totalMinBytes > 0 ? (m.minBytes / totalMinBytes) * 100 : 0;
    const estGzipBytes =
      totalMinBytes > 0 ? Math.round((m.minBytes / totalMinBytes) * totalGzipSize) : 0;
    return {
      id: m.id,
      rawBytes: m.rawBytes,
      rawKb: Number((m.rawBytes / 1024).toFixed(2)),
      rawPct: Number(rawPct.toFixed(1)),
      minBytes: m.minBytes,
      minKb: Number((m.minBytes / 1024).toFixed(2)),
      minPct: Number(minPct.toFixed(1)),
      estGzipBytes,
      estGzipKb: Number((estGzipBytes / 1024).toFixed(2)),
      soloGzipBytes: m.soloGzipBytes,
      soloGzipKb: Number((m.soloGzipBytes / 1024).toFixed(2)),
      importers: m.importers,
      dynamicImporters: m.dynamicImporters,
    };
  });

  return {
    totalRenderedLength,
    totalMinBytes,
    totalModules: moduleList.length,
    categories: categoryResults,
    topModules,
  };
}

/**
 * Bóc tách RIÊNG gói khởi động (`entryChunk`, tải trước màn đăng nhập; Refs #2383):
 * không gộp các chunk tải sau (`phaser`, `WorldScene`, `map-files`, `ui-panels`), kèm đồ thị `importers`,
 * kích thước gzip đứng riêng (`soloGzipKb`) và gzip ước tính theo tỉ lệ `minBytes` (`estGzipKb`) cộng khớp `gzipKb` của entry.
 * @param {{ fileName: string, code: string, modules: Record<string, any> }} entryChunk
 * @param {Map<string, { importers?: string[], dynamicImporters?: string[] }>} [importersById]
 * @param {{ rootDir?: string }} [opts]
 */
export function analyzeStartupChunk(entryChunk, importersById, opts = {}) {
  const rawBytes = entryChunk.code.length;
  const gzipBytes = zlib.gzipSync(entryChunk.code, { level: 9 }).length;
  const breakdown = classifyModules(entryChunk.modules ?? {}, gzipBytes, {
    importersById,
    rootDir: opts.rootDir,
  });
  return {
    fileName: entryChunk.fileName,
    rawBytes,
    rawKb: Number((rawBytes / 1024).toFixed(2)),
    gzipBytes,
    gzipKb: Number((gzipBytes / 1024).toFixed(2)),
    totalModules: breakdown.totalModules,
    categories: breakdown.categories,
    topModules: breakdown.topModules,
  };
}

/**
 * Rút gọn danh sách `importers` để hiển thị trong bảng console / Markdown (giữ tối đa `limit` mục).
 * @param {string[] | undefined} importers
 * @param {number} [limit]
 * @returns {string}
 */
export function formatImporters(importers, limit = 3) {
  if (!Array.isArray(importers) || importers.length === 0) return "-";
  const shown = importers.slice(0, limit);
  const more = importers.length - shown.length;
  return more > 0 ? `${shown.join(", ")} (+${more})` : shown.join(", ");
}

/**
 * Tách các chunk JS thành MÃ và DỮ LIỆU bản đồ Tiled (#1283), cùng luật với `checkTotalJsGzip` của `check-perf-budget.mjs`: chỉ tách khi ngân sách khai báo `mapFilesGzipKb` (số),
 * và chỉ chunk khớp CHẶT `MAP_FILES_CHUNK_RE` (`map-files-<băm>.js`). Số "dư địa ngân sách" của báo cáo so với trần MÃ (`totalJsGzipKb`) phải trừ dữ liệu bản đồ, nếu không báo cáo
 * nói còn dư ít hơn thật và lệch với cổng CI (`npm run check:budget`).
 * @template {{ fileName: string }} T
 * @param {T[]} chunks
 * @param {number | undefined} mapFilesLimitKb `static.mapFilesGzipKb` của perf-budget.json
 * @returns {{ code: T[], data: T[] }}
 */
export function splitCodeAndMapData(chunks, mapFilesLimitKb) {
  const declared = typeof mapFilesLimitKb === "number";
  const isData = (c) => declared && MAP_FILES_CHUNK_RE.test(path.basename(c.fileName));
  return { code: chunks.filter((c) => !isData(c)), data: chunks.filter(isData) };
}

/**
 * Số liệu ngân sách của báo cáo (#1283, #1702): dư địa so với trần MÃ (`totalJsGzipKb`) chỉ tính chunk mã,
 * tách riêng dữ liệu bản đồ (`map-files-*.js`) và chunk UI nạp lười (`ui-panels-*.js`) khi được khai báo trần riêng,
 * khớp cùng luật với `checkTotalJsGzip` trong `check-perf-budget.mjs`.
 * @param {Array<{ fileName: string, code: string }>} jsChunks
 * @param {number} budgetMaxGzipKb trần tổng MÃ
 * @param {number | undefined} mapFilesLimitKb trần riêng của dữ liệu bản đồ
 * @param {number | undefined} [lazyUiLimitKb] trần riêng của chunk UI nạp lười
 * @param {Record<string, number> | undefined} [onDemandLimits] `static.lazyOnDemand` (#2576): trần riêng từng chunk UI nạp theo nhu cầu; chunk khớp tên không tính vào trần MÃ (cùng luật `checkTotalJsGzip`)
 */
export function budgetFigures(
  jsChunks,
  budgetMaxGzipKb,
  mapFilesLimitKb,
  lazyUiLimitKb,
  onDemandLimits,
) {
  const { code: nonMap, data } = splitCodeAndMapData(jsChunks, mapFilesLimitKb);
  const lazyDeclared = typeof lazyUiLimitKb === "number";
  const isLazy = (c) => lazyDeclared && LAZY_UI_CHUNK_RE.test(path.basename(c.fileName));
  const lazy = nonMap.filter(isLazy);
  const od = onDemandEntries(onDemandLimits);
  const isOnDemand = (c) => !isLazy(c) && onDemandOwner(od, path.basename(c.fileName)) !== null;
  const onDemand = nonMap.filter(isOnDemand);
  const code = nonMap.filter((c) => !isLazy(c) && !isOnDemand(c));
  const gz9 = (list) => list.reduce((a, c) => a + zlib.gzipSync(c.code, { level: 9 }).length, 0);
  const gzDefault = (list) => list.reduce((a, c) => a + zlib.gzipSync(c.code).length, 0);
  const codeGzipKb = Number((gz9(code) / 1024).toFixed(2));
  const viteCodeGzipKb = Number((gzDefault(code) / 1000).toFixed(2));
  return {
    codeGzipKb,
    viteCodeGzipKb,
    mapFilesGzipKb: Number((gz9(data) / 1024).toFixed(2)),
    lazyUiGzipKb: Number((gz9(lazy) / 1024).toFixed(2)),
    onDemandGzipKb: Number((gz9(onDemand) / 1024).toFixed(2)),
    remainingBudgetKb: Number((budgetMaxGzipKb - codeGzipKb).toFixed(2)),
    viteRemainingBudgetKb: Number((budgetMaxGzipKb - viteCodeGzipKb).toFixed(2)),
  };
}

/**
 * Phân tích bundle client bằng cách gọi Vite build
 * @param {{ clientDir?: string, logLevel?: 'silent' | 'info' }} [options]
 * @returns {Promise<object>}
 */
export async function analyzeClientBundle(options = {}) {
  const clientDir = options.clientDir || CLIENT_DIR;
  const logLevel = options.logLevel || "silent";

  const { build } = await import("vite");

  let capturedBundle = null;
  /** @type {Map<string, { importers: string[], dynamicImporters: string[] }>} */
  const importersById = new Map();

  await build({
    root: clientDir,
    configFile: path.resolve(clientDir, "vite.config.ts"),
    mode: "production",
    logLevel,
    build: {
      write: false,
    },
    plugins: [
      {
        name: "bundle-breakdown-collector",
        generateBundle(_opts, bundle) {
          capturedBundle = bundle;
          for (const item of Object.values(bundle)) {
            if (item.type !== "chunk" || !item.fileName.endsWith(".js")) continue;
            for (const id of Object.keys(item.modules ?? {})) {
              if (importersById.has(id)) continue;
              const info = this.getModuleInfo(id);
              importersById.set(id, {
                importers: info?.importers ? [...info.importers] : [],
                dynamicImporters: info?.dynamicImporters ? [...info.dynamicImporters] : [],
              });
            }
          }
        },
      },
    ],
  });

  if (!capturedBundle) {
    throw new Error("Không thể thu thập dữ liệu bundle từ Vite build.");
  }

  // Từ #1097 Phaser + cảnh thế giới nằm ở chunk riêng (tải sau màn đăng nhập): thành phần được tính trên TỔNG mọi chunk JS, gói khởi động báo riêng
  const chunks = Object.values(capturedBundle).filter((item) => item.type === "chunk");
  const jsChunks = chunks.filter((c) => c.fileName.endsWith(".js") && c.code);
  if (jsChunks.length === 0) {
    throw new Error("Không tìm thấy chunk JavaScript nào trong bundle.");
  }
  const entryChunk = jsChunks.find((c) => c.isEntry) ?? jsChunks[0];
  // Mỗi mô-đun nằm ở đúng một chunk nên gộp bảng `modules` không trùng khoá
  const mainChunk = {
    fileName:
      jsChunks.length === 1
        ? entryChunk.fileName
        : `${jsChunks.length} chunk JS (khởi động: ${entryChunk.fileName})`,
    code: jsChunks.map((c) => c.code).join("\n"),
    modules: Object.assign({}, ...jsChunks.map((c) => c.modules)),
  };

  // Nén gzip từng chunk rồi cộng (trình duyệt tải từng tệp riêng); level 9 là chuẩn của check-perf-budget.mjs, mặc định là chuẩn của Vite build output
  const rawBytes = jsChunks.reduce((a, c) => a + c.code.length, 0);
  const gzipBytes = jsChunks.reduce((a, c) => a + zlib.gzipSync(c.code, { level: 9 }).length, 0);
  const gzipDefaultBytes = jsChunks.reduce((a, c) => a + zlib.gzipSync(c.code).length, 0);
  const startupBreakdown = analyzeStartupChunk(entryChunk, importersById);
  const startupGzipKb = startupBreakdown.gzipKb;
  const chunksSummary = jsChunks
    .map((c) => ({
      fileName: c.fileName,
      isEntry: Boolean(c.isEntry),
      rawKb: Number((c.code.length / 1024).toFixed(2)),
      gzipKb: Number((zlib.gzipSync(c.code, { level: 9 }).length / 1024).toFixed(2)),
      moduleCount: Object.keys(c.modules ?? {}).length,
    }))
    .sort((a, b) => b.gzipKb - a.gzipKb);

  const breakdown = classifyModules(mainChunk.modules, gzipBytes, { importersById });

  // Đọc giới hạn ngân sách tĩnh để so sánh
  let budgetMaxGzipKb = 540; // trần TỔNG MÃ JS (`totalJsGzipKb`)
  /** @type {number | undefined} */
  let startupBudgetGzipKb;
  /** @type {number | undefined} */
  let mapFilesLimitKb; // trần RIÊNG của dữ liệu bản đồ (`mapFilesGzipKb`, #1283)
  /** @type {number | undefined} */
  let lazyUiLimitKb; // trần RIÊNG của chunk UI nạp lười (`lazyUiGzipKb`, #1702)
  /** @type {Record<string, number> | undefined} */
  let onDemandLimits; // trần RIÊNG từng chunk UI nạp theo nhu cầu (`lazyOnDemand`, #2576)
  const budgetPath = path.resolve(clientDir, "perf-budget.json");
  if (fs.existsSync(budgetPath)) {
    try {
      const budget = JSON.parse(fs.readFileSync(budgetPath, "utf-8"));
      if (budget.static?.totalJsGzipKb) {
        budgetMaxGzipKb = budget.static.totalJsGzipKb;
      } else if (budget.mainJsGzipMaxKb) {
        budgetMaxGzipKb = budget.mainJsGzipMaxKb;
      }
      if (typeof budget.static?.startupGzipKb === "number") {
        startupBudgetGzipKb = budget.static.startupGzipKb;
      }
      if (typeof budget.static?.mapFilesGzipKb === "number") {
        mapFilesLimitKb = budget.static.mapFilesGzipKb;
      }
      if (typeof budget.static?.lazyUiGzipKb === "number") {
        lazyUiLimitKb = budget.static.lazyUiGzipKb;
      }
      if (budget.static?.lazyOnDemand && typeof budget.static.lazyOnDemand === "object") {
        onDemandLimits = budget.static.lazyOnDemand;
      }
    } catch {
      // Dùng mặc định
    }
  }

  // Dữ liệu bản đồ và chunk UI nạp lười có trần riêng (#1283, #1702): số dư địa so với trần MÃ khớp `check:budget`
  const {
    codeGzipKb,
    viteCodeGzipKb,
    mapFilesGzipKb,
    lazyUiGzipKb,
    onDemandGzipKb,
    remainingBudgetKb,
    viteRemainingBudgetKb,
  } = budgetFigures(jsChunks, budgetMaxGzipKb, mapFilesLimitKb, lazyUiLimitKb, onDemandLimits);
  const totalGzipKb = Number((gzipBytes / 1024).toFixed(2));

  // Kích thước hiển thị dạng thập phân (decimal KB) như Vite build log
  const viteRawKb = Number((rawBytes / 1000).toFixed(2));
  const viteGzipKb = Number((gzipDefaultBytes / 1000).toFixed(2));

  // Tính tiềm năng tiết kiệm khi tách các bảng UI
  let lazyCandidatesRawBytes = 0;
  for (const p of UI_PANEL_SECTIONS) {
    lazyCandidatesRawBytes += p.rawBytes;
  }

  // Tỷ lệ nén minified của ui.ts
  const uiMod = breakdown.topModules.find((m) => m.id.includes("client/src/ui.ts"));
  const uiMinRatio = uiMod && uiMod.rawBytes > 0 ? uiMod.minBytes / uiMod.rawBytes : 0.465;
  const lazyCandidatesMinBytes = Math.round(lazyCandidatesRawBytes * uiMinRatio);

  // Mã UI DOM có tỷ lệ nén gzip thực tế khoảng ~4:1 (so với mã nguồn thô),
  // cho hiệu quả tiết kiệm thực tế ~12-15 KiB gzip
  const estGzipSavedBytes = Math.round(lazyCandidatesRawBytes / 4.2);
  const lazyEstGzipKb = Number((estGzipSavedBytes / 1024).toFixed(2));

  return {
    chunkFileName: mainChunk.fileName,
    startupGzipKb,
    startupBudgetGzipKb,
    startupBreakdown,
    chunksSummary,
    rawBytes,
    rawKb: Number((rawBytes / 1024).toFixed(2)),
    gzipBytes,
    gzipKb: totalGzipKb,
    gzipDefaultBytes,
    viteRawKb,
    viteGzipKb,
    viteRemainingBudgetKb,
    budgetMaxGzipKb,
    remainingBudgetKb,
    codeGzipKb,
    viteCodeGzipKb,
    mapFilesGzipKb,
    mapFilesLimitKb,
    lazyUiGzipKb,
    lazyUiLimitKb,
    onDemandGzipKb,
    onDemandLimits,
    breakdown,
    uiPanels: UI_PANEL_SECTIONS,
    lazyOptimization: {
      totalPanelRawBytes: lazyCandidatesRawBytes,
      totalPanelRawKb: Number((lazyCandidatesRawBytes / 1024).toFixed(2)),
      totalPanelMinBytes: lazyCandidatesMinBytes,
      totalPanelMinKb: Number((lazyCandidatesMinBytes / 1024).toFixed(2)),
      estGzipSavedBytes,
      estGzipSavedKb: lazyEstGzipKb,
      projectedInitialGzipKb: Number((totalGzipKb - lazyEstGzipKb).toFixed(2)),
      projectedRemainingBudgetKb: Number(
        (budgetMaxGzipKb - (codeGzipKb - lazyEstGzipKb)).toFixed(2),
      ),
      projectedViteGzipKb: Number((viteGzipKb - lazyEstGzipKb * 1.024).toFixed(2)),
    },
  };
}

/**
 * Định dạng riêng bảng top module trong GÓI KHỞI ĐỘNG (`entryChunk`: gzip ước tính theo tỉ lệ,
 * gzip đứng riêng sau minify, và danh sách `importers`; Refs #2383).
 * @param {object} startupBreakdown
 * @param {number} [topN]
 * @returns {string}
 */
export function formatStartupConsoleTable(startupBreakdown, topN = 25) {
  const lines = [];
  lines.push(
    `GÓI KHỞI ĐỘNG (${startupBreakdown.fileName} — ${startupBreakdown.totalModules} module, ${startupBreakdown.rawKb} KiB thô, ${startupBreakdown.gzipKb} KiB gzip [level 9]):`,
  );
  lines.push(
    "--------------------------------------------------------------------------------------------------------------------------",
  );
  lines.push(
    "STT Module                                              Min (KiB)  Ước Gzip   Gzip riêng  Ai import",
  );
  lines.push(
    "--------------------------------------------------------------------------------------------------------------------------",
  );
  startupBreakdown.topModules.slice(0, topN).forEach((m, idx) => {
    const rank = String(idx + 1).padStart(2);
    const id = m.id.length > 50 ? `...${m.id.slice(-47)}` : m.id.padEnd(50);
    const min = `${m.minKb}`.padStart(9);
    const est = `~${m.estGzipKb}`.padStart(9);
    const solo = `${m.soloGzipKb ?? 0}`.padStart(11);
    const imp = formatImporters(m.importers, 3);
    lines.push(`${rank}. ${id} ${min} ${est} ${solo}  ${imp}`);
  });
  lines.push(
    "--------------------------------------------------------------------------------------------------------------------------",
  );
  return lines.join("\n");
}

/**
 * Định dạng báo cáo dòng lệnh
 * @param {object} report
 * @returns {string}
 */
export function formatConsoleReport(report) {
  const lines = [];
  lines.push("================================================================================");
  lines.push("           BÁO CÁO THÀNH PHẦN GÓI TẢI CLIENT (BUNDLE BREAKDOWN)");
  lines.push("================================================================================");
  lines.push(
    `Chunk chính      : ${report.chunkFileName} (${report.rawKb} KiB thô, ${report.gzipKb} KiB gzip [level 9])`,
  );
  if (report.startupGzipKb !== undefined) {
    const cap =
      report.startupBudgetGzipKb !== undefined
        ? ` / ${report.startupBudgetGzipKb} KiB (Dư: ${Number((report.startupBudgetGzipKb - report.startupGzipKb).toFixed(2))} KiB)`
        : "";
    lines.push(
      `Gói khởi động    : ${report.startupGzipKb} KiB gzip${cap} (JS cần để hiện màn đăng nhập)`,
    );
  }
  lines.push(`Theo chuẩn Vite  : ${report.viteRawKb} KB thô, ${report.viteGzipKb} KB gzip`);
  // Từ #1283 trần tổng chỉ tính MÃ (dữ liệu bản đồ có trần riêng): báo cáo cũ (thiếu `codeGzipKb`) rơi về tổng mọi chunk
  const usedCi = report.codeGzipKb ?? report.gzipKb;
  const usedVite = report.viteCodeGzipKb ?? report.viteGzipKb;
  lines.push(
    `Ngân sách CI     : ${usedCi} / ${report.budgetMaxGzipKb} KiB (Dư: ${report.remainingBudgetKb} KiB)${report.codeGzipKb !== undefined ? " [chỉ mã]" : ""}`,
  );
  lines.push(
    `Ngân sách Vite   : ${usedVite} / ${report.budgetMaxGzipKb} KB (Dư: ${report.viteRemainingBudgetKb} KB)${report.viteCodeGzipKb !== undefined ? " [chỉ mã]" : ""}`,
  );
  if (report.mapFilesLimitKb !== undefined) {
    lines.push(
      `Dữ liệu bản đồ   : ${report.mapFilesGzipKb} / ${report.mapFilesLimitKb} KiB (trần riêng, không tính vào trần mã)`,
    );
  }
  if (report.lazyUiLimitKb !== undefined) {
    lines.push(
      `Chunk UI lười    : ${report.lazyUiGzipKb} / ${report.lazyUiLimitKb} KiB (trần riêng, không tính vào trần mã)`,
    );
  }
  if (report.onDemandLimits && Object.keys(report.onDemandLimits).length) {
    lines.push(
      `Chunk UI theo nhu cầu: ${report.onDemandGzipKb} KiB gộp (${Object.entries(
        report.onDemandLimits,
      )
        .map(([n, kb]) => `${n} <= ${kb}`)
        .join(", ")}; trần riêng từng chunk, không tính vào trần mã)`,
    );
  }
  if (report.startupBreakdown) {
    lines.push("");
    lines.push("0. TOP 25 MODULE TRONG GÓI KHỞI ĐỘNG (ENTRY CHUNK — THEO MINIFIED):");
    lines.push(formatStartupConsoleTable(report.startupBreakdown, 25));
  }
  lines.push("");
  lines.push("1. CƠ CẤU THEO NHÓM THÀNH PHẦN:");
  lines.push(
    "--------------------------------------------------------------------------------------------------------",
  );
  lines.push(
    "Thành phần                                  Thô (KiB)      %   Min (KiB)      %     Gzip (KiB)     %",
  );
  lines.push(
    "--------------------------------------------------------------------------------------------------------",
  );

  for (const cat of report.breakdown.categories) {
    const name = cat.name.padEnd(40);
    const raw = String(cat.rawKb).padStart(10);
    const rawPct = `${cat.rawPct}%`.padStart(7);
    const min = String(cat.minKb).padStart(10);
    const minPct = `${cat.minPct}%`.padStart(7);
    const gzip = String(cat.estGzipKb).padStart(12);
    const gzipPct = `${cat.estGzipPct}%`.padStart(6);
    lines.push(`${name} ${raw} ${rawPct} ${min} ${minPct} ${gzip} ${gzipPct}`);
  }

  lines.push(
    "--------------------------------------------------------------------------------------------------------",
  );
  lines.push("");
  lines.push("2. TOP 15 MODULE NẶNG NHẤT (THEO KÍCH THƯỚC MINIFIED):");
  lines.push(
    "--------------------------------------------------------------------------------------------------------",
  );
  lines.push(
    "Module                                              Thô (KiB)   Min (KiB)     Gzip (KiB)",
  );
  lines.push(
    "--------------------------------------------------------------------------------------------------------",
  );

  for (const m of report.breakdown.topModules.slice(0, 15)) {
    const id = m.id.length > 50 ? `...${m.id.slice(-47)}` : m.id.padEnd(50);
    const raw = `${m.rawKb} KiB`.padStart(11);
    const min = `${m.minKb} KiB`.padStart(11);
    const gzip = `~${m.estGzipKb} KiB`.padStart(14);
    lines.push(`${id} ${raw} ${min} ${gzip}`);
  }

  lines.push(
    "--------------------------------------------------------------------------------------------------------",
  );
  lines.push("");
  lines.push("3. TIỀM NĂNG TÁCH DYNAMIC IMPORT() CÁC BẢNG UI ÍT DÙNG (LAZY LOADING):");
  lines.push(
    "--------------------------------------------------------------------------------------------------------",
  );

  for (const panel of report.uiPanels) {
    const name = panel.name.padEnd(42);
    const linesStr = `${panel.lines} dòng`.padStart(10);
    const raw = `${(panel.rawBytes / 1024).toFixed(2)} KiB`.padStart(10);
    lines.push(`${name} ${linesStr} ${raw} (${panel.shortcut})`);
  }

  lines.push(
    "--------------------------------------------------------------------------------------------------------",
  );
  lines.push(
    `Tổng các bảng có thể tách : ${report.lazyOptimization.totalPanelRawKb} KiB thô (~${report.lazyOptimization.estGzipSavedKb} KiB gzip)`,
  );
  lines.push(
    `Gói ban đầu sau khi tách  : ~${report.lazyOptimization.projectedInitialGzipKb} KiB (~${report.lazyOptimization.projectedViteGzipKb} KB Vite)`,
  );
  lines.push(
    `Dư địa ngân sách mới      : ~${report.lazyOptimization.projectedRemainingBudgetKb} KiB an toàn`,
  );
  lines.push("================================================================================");

  return lines.join("\n");
}

/**
 * Định dạng báo cáo Markdown chi tiết
 * @param {object} report
 * @returns {string}
 */
export function formatMarkdownReport(report) {
  const lines = [];
  lines.push("# Báo cáo Phân tích Thành phần Gói tải Client (Bundle Breakdown)");
  lines.push("");
  lines.push(`> Ngày cập nhật: 2026-11-15 (M7.15, Refs #516)`);
  lines.push(
    `> Gói JS chính: \`${report.chunkFileName}\` — **${report.rawKb} KiB** thô, **${report.gzipKb} KiB** gzip level 9 (hoặc **${report.viteGzipKb} KB** theo log của Vite).`,
  );
  lines.push(
    `> Ngân sách tối đa: **${report.budgetMaxGzipKb} KB** ${report.codeGzipKb !== undefined ? "cho MÃ JS (chưa tính dữ liệu bản đồ) " : ""}(Khoảng đệm an toàn hiện tại: **${report.remainingBudgetKb} KiB** / **${report.viteRemainingBudgetKb} KB**).`,
  );
  if (report.mapFilesLimitKb !== undefined) {
    lines.push(
      `> Dữ liệu bản đồ Tiled (\`map-files-*.js\`): **${report.mapFilesGzipKb} KiB** / trần riêng **${report.mapFilesLimitKb} KB** (#1283).`,
    );
  }
  if (report.lazyUiLimitKb !== undefined) {
    lines.push(
      `> Chunk UI nạp lười (\`ui-panels-*.js\`): **${report.lazyUiGzipKb} KiB** / trần riêng **${report.lazyUiLimitKb} KB** (#1702).`,
    );
  }
  if (report.startupBreakdown) {
    const sb = report.startupBreakdown;
    lines.push("");
    lines.push(
      `## 0. Top 25 Module trong Gói khởi động (\`${sb.fileName}\` — **${sb.gzipKb} KiB** gzip, ${sb.totalModules} module)`,
    );
    lines.push("");
    lines.push("| STT | Module | Minified | Ước Gzip (tỉ lệ) | Gzip đứng riêng | Ai import |");
    lines.push("| :---: | :--- | :---: | :---: | :---: | :--- |");
    sb.topModules.slice(0, 25).forEach((m, idx) => {
      lines.push(
        `| ${idx + 1} | \`${m.id}\` | ${m.minKb} KiB | ~${m.estGzipKb} KiB | ${m.soloGzipKb ?? 0} KiB | ${formatImporters(m.importers, 3)} |`,
      );
    });
  }
  lines.push("");
  lines.push("## 1. Cơ cấu theo Nhóm thành phần");
  lines.push("");
  lines.push(
    "| Thành phần | Mô tả | Kích thước thô | Tỷ lệ thô | Minified | Tỷ lệ Min | Ước tính Gzip | Tỷ lệ Gzip |",
  );
  lines.push("| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |");

  for (const cat of report.breakdown.categories) {
    lines.push(
      `| **${cat.name}** | ${cat.description} | ${cat.rawKb} KiB | ${cat.rawPct}% | ${cat.minKb} KiB | ${cat.minPct}% | **${cat.estGzipKb} KiB** | ${cat.estGzipPct}% |`,
    );
  }

  lines.push("");
  lines.push("### Nhận định trọng điểm:");
  const phaserCat = report.breakdown.categories.find((c) => c.id === "phaser");
  const colyseusCat = report.breakdown.categories.find((c) => c.id === "colyseus");
  const gameCat = report.breakdown.categories.find((c) => c.id === "game_code");
  const domUiCat = report.breakdown.categories.find((c) => c.id === "dom_ui");
  const sharedCat = report.breakdown.categories.find((c) => c.id === "shared");

  lines.push(
    `- **Phaser 3 Engine**: chiếm **~${phaserCat?.estGzipKb || 282} KiB gzip** (${phaserCat?.estGzipPct || 61}% bundle). Tỷ lệ minified thực tế phản ánh chính xác kích thước trong gói so với mã nguồn thô chưa nén. Khi áp dụng production alias \`phaser-arcade-physics.min.js\` (#565), Phaser giảm từ ~441 KiB xuống ~282 KiB gzip.`,
  );
  lines.push(
    `- **Colyseus Client + Schema**: chiếm **~${colyseusCat?.estGzipKb || 31} KiB gzip** (~${colyseusCat?.estGzipPct || 6.1}%).`,
  );
  lines.push(
    `- **Mã Game (WorldScene, GFX, FX, Connection)**: chiếm **~${gameCat?.estGzipKb || 65} KiB gzip** (~${gameCat?.estGzipPct || 12.8}%).`,
  );
  lines.push(
    `- **DOM UI (HUD, Modal, Chat, Panels)**: chiếm **~${domUiCat?.estGzipKb || 24} KiB gzip** (~${domUiCat?.estGzipPct || 4.8}%).`,
  );
  lines.push(
    `- **Hợp đồng Shared**: chiếm **~${sharedCat?.estGzipKb || 19} KiB gzip** (~${sharedCat?.estGzipPct || 3.7}%).`,
  );
  lines.push("");
  lines.push("## 2. Top 20 Module nặng nhất trong Bundle (xếp theo Minified)");
  lines.push("");
  lines.push("| STT | Module | Kích thước thô | Minified | Tỷ lệ Min | Ước tính Gzip |");
  lines.push("| :---: | :--- | :---: | :---: | :---: | :---: |");

  let rank = 1;
  for (const m of report.breakdown.topModules.slice(0, 20)) {
    lines.push(
      `| ${rank++} | \`${m.id}\` | ${m.rawKb} KiB | ${m.minKb} KiB | ${m.minPct}% | ~${m.estGzipKb} KiB |`,
    );
  }

  lines.push("");
  lines.push("## 3. Tiềm năng Tách Dynamic `import()` các Bảng UI ít dùng");
  lines.push("");
  lines.push(
    "Hiện tại, file `client/src/ui.ts` chứa hơn 5.250 dòng lệnh và gom toàn bộ các cửa sổ/modal vào gói khởi động chính. Người chơi lúc vào game chưa cần mở ngay các bảng này.",
  );
  lines.push("");
  lines.push("| Bảng UI / Modal | Điều kiện mở | Số dòng | Kích thước thô |");
  lines.push("| :--- | :--- | :---: | :---: |");

  for (const panel of report.uiPanels) {
    lines.push(
      `| **${panel.name}** | ${panel.shortcut} | ${panel.lines} dòng | ${(panel.rawBytes / 1024).toFixed(2)} KiB |`,
    );
  }

  lines.push("");
  lines.push("### Hiệu quả dự kiến:");
  lines.push(
    `- **Tổng mã các bảng có thể tách**: **${report.lazyOptimization.totalPanelRawKb} KiB thô**, tương đương **~${report.lazyOptimization.estGzipSavedKb} KiB gzip** (với tỉ lệ nén mã ứng dụng HTML/DOM thực tế ~4:1).`,
  );
  lines.push(
    `- **Gói chính lúc khởi động sau khi tách**: giảm từ **${report.gzipKb} KiB** (${report.viteGzipKb} KB) xuống còn **~${report.lazyOptimization.projectedInitialGzipKb} KiB** (~${report.lazyOptimization.projectedViteGzipKb} KB).`,
  );
  lines.push(
    `- **Dư địa ngân sách an toàn**: tăng từ **${report.remainingBudgetKb} KiB** (${report.viteRemainingBudgetKb} KB) lên **~${report.lazyOptimization.projectedRemainingBudgetKb} KiB**, tạo khoảng đệm an toàn lớn cho các tính năng tiếp theo của M7 và M8.`,
  );
  lines.push("");
  lines.push("## 4. Quyết định & Đề xuất Kiến trúc cho Nhóm");
  lines.push("");
  lines.push(
    "> **Quyết định (M7):** PR #565 của Dev A (cấu hình production alias `phaser` -> `phaser-arcade-physics.min.js`) đã giúp gói chính giảm ~34 KB gzip (còn ~463 KB gzip, dư ~57 KB tới trần 520 KB). Áp lực ngân sách gói tải M7 đã được giải tỏa hoàn toàn mà không cần thay đổi mã game.",
  );
  lines.push(
    "> Do đó, nhóm **chưa cần tách `import()` các bảng UI ở M7**. Phương án tách panel dưới đây được lưu lại làm kiến trúc chuẩn bị cho M8 khi bổ sung thêm các tính năng lớn.",
  );
  lines.push("");
  lines.push("### Lộ trình tách Panel khi cần (M8):");
  lines.push("1. **Tách các panel thành các file riêng trong `client/src/panels/`**:");
  lines.push(
    "   - `client/src/panels/skills-modal.ts` (Bảng Công pháp: danh sách chiêu, ngưng tụ, gán ô)",
  );
  lines.push(
    "   - `client/src/panels/limbo-modal.ts` (Bảng Hoàng Tuyền: khắc bia chân linh, chọn xuất thân)",
  );
  lines.push("   - `client/src/panels/sect-modal.ts` (Bảng Tông môn: thành viên, kho, bổng lộc)");
  lines.push(
    "   - `client/src/panels/shop-modal.ts` (Bảng Cửa hàng & Thợ rèn: mua bán, luyện khí)",
  );
  lines.push("   - `client/src/panels/keys-modal.ts` (Bảng Phím tắt: gợi ý, đổi phím bấm)");
  lines.push(
    "   - `client/src/panels/quest-modal.ts` (Bảng Nhiệm vụ chi tiết: lịch sử, chuỗi nhiệm vụ)",
  );
  lines.push("2. **Cơ chế nạp theo nhu cầu (Lazy Loading)**:");
  lines.push(
    "   - Khi người chơi bấm phím tắt hoặc click nút: gọi `import('./panels/<tên>.js').then(m => m.open(...))`.",
  );
  lines.push(
    "   - Lưu cache module sau lần nạp đầu tiên để mở tức thì ở các lần sau mà không nạp lại.",
  );

  lines.push("3. **Tách riêng chunk Phaser 3 (Tùy chọn tương lai cho M8)**:");
  lines.push("   - Cấu hình Rollup `manualChunks: { vendor_phaser: ['phaser'] }`.");
  lines.push(
    "   - Chunk Phaser (~282 KiB gzip) sẽ được Service Worker cache immutable vĩnh viễn. Khi cập nhật bản mới, người chơi chỉ cần tải lại chunk game thay vì toàn bộ bundle.",
  );

  return lines.join("\n");
}

// Chạy CLI nếu được gọi trực tiếp
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const isJson = args.includes("--json");
  const isMarkdown = args.includes("--markdown");
  const isStartupOnly = args.includes("--startup");
  const shouldSave = args.includes("--save");

  analyzeClientBundle()
    .then((report) => {
      if (isJson) {
        console.log(JSON.stringify(isStartupOnly ? report.startupBreakdown : report, null, 2));
      } else if (isStartupOnly) {
        console.log(formatStartupConsoleTable(report.startupBreakdown, 25));
      } else if (isMarkdown) {
        console.log(formatMarkdownReport(report));
      } else {
        console.log(formatConsoleReport(report));
      }

      if (shouldSave) {
        const distDir = path.resolve(CLIENT_DIR, "dist");
        if (!fs.existsSync(distDir)) {
          fs.mkdirSync(distDir, { recursive: true });
        }
        const jsonPath = path.resolve(distDir, "bundle-report.json");
        fs.writeFileSync(jsonPath, JSON.stringify(report, null, 2), "utf-8");

        const docPath = path.resolve(ROOT_DIR, "docs/BAO_CAO_THANH_PHAN_GOI.md");
        fs.writeFileSync(docPath, formatMarkdownReport(report), "utf-8");
        console.log(`\n✓ Đã lưu báo cáo JSON: ${path.relative(ROOT_DIR, jsonPath)}`);
        console.log(`✓ Đã lưu báo cáo Markdown: ${path.relative(ROOT_DIR, docPath)}`);
      }
    })
    .catch((err) => {
      console.error("[LỖI] Không thể phân tích bundle:", err);
      process.exit(1);
    });
}
