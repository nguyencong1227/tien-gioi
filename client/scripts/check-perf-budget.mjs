/* global console */
/**
 * Script kiểm tra ngân sách hiệu năng tĩnh (Static Performance Budget Checker)
 * M5.1, Issue #330, THIET_KE_GIAO_DIEN_DO_HOA.md mục 10;
 * M7.15, Issue #516: bổ sung kiểm tra ngân sách theo gói tải (Packs).
 *
 * Kiểm tra các chỉ số tài nguyên tĩnh trước khi merge:
 * 1. Gói JS chính nén gzip (dist/assets/index-*.js) <= 520 KB
 * 2. Bộ tệp atlas + tileset trong client/public/assets/ <= 1024 KB (1 MB)
 * 3. Tổng bộ nhớ texture tĩnh (ảnh PNG + texture sinh bằng mã) <= 48 MB (bậc Thấp)
 * 4. Ngân sách các gói tải (Packs) theo perf-budget.json (core <= 2MB, map <= 2MB, icons <= 3MB, audio <= 5MB, hd <= 3x)
 *
 * Chạy: node client/scripts/check-perf-budget.mjs
 */

import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import crypto from "node:crypto";
import process from "node:process";
import { Buffer } from "node:buffer";
import { fileURLToPath } from "node:url";
import { decodePNG } from "./avatar/surface.mjs";
import {
  DEFAULT_PACKS_DIR,
  DEFAULT_MANIFEST_PATH,
  collectFilesRecursively,
  toPosixPath,
} from "./build-packs.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "../..");
const CLIENT_DIR = path.resolve(ROOT_DIR, "client");
const DIST_DIR = path.resolve(CLIENT_DIR, "dist");
const ASSETS_DIR = path.resolve(CLIENT_DIR, "public/assets");
const BUDGET_FILE = path.resolve(CLIENT_DIR, "perf-budget.json");

/**
 * Đọc chiều rộng và chiều cao từ tiêu đề PNG (chuẩn IHDR chunk)
 * @param {Buffer} buffer
 * @returns {{ width: number, height: number } | null}
 */
export function readPngDimensions(buffer) {
  if (!buffer || !Buffer.isBuffer(buffer) || buffer.length < 24) return null;
  if (
    buffer[0] !== 0x89 ||
    buffer[1] !== 0x50 ||
    buffer[2] !== 0x4e ||
    buffer[3] !== 0x47 ||
    buffer[4] !== 0x0d ||
    buffer[5] !== 0x0a ||
    buffer[6] !== 0x1a ||
    buffer[7] !== 0x0a
  ) {
    return null;
  }
  const ihdrType = buffer.toString("ascii", 12, 16);
  if (ihdrType !== "IHDR") return null;

  const width = buffer.readUInt32BE(16);
  const height = buffer.readUInt32BE(20);
  return { width, height };
}

/**
 * Đọc kích thước (width, height) từ header của tệp WebP (VP8, VP8L hoặc VP8X)
 * @param {Buffer} buffer
 * @returns {{ width: number, height: number } | null}
 */
export function readWebpDimensions(buffer) {
  if (!buffer || !Buffer.isBuffer(buffer) || buffer.length < 16) return null;

  // RIFF header: 'RIFF' (offset 0..3) và 'WEBP' (offset 8..11)
  if (
    buffer[0] !== 0x52 || // 'R'
    buffer[1] !== 0x49 || // 'I'
    buffer[2] !== 0x46 || // 'F'
    buffer[3] !== 0x46 || // 'F'
    buffer[8] !== 0x57 || // 'W'
    buffer[9] !== 0x45 || // 'E'
    buffer[10] !== 0x42 || // 'B'
    buffer[11] !== 0x50 // 'P'
  ) {
    return null;
  }

  const format = buffer.toString("ascii", 12, 16);

  // 1. Extended WebP (VP8X)
  if (format === "VP8X") {
    if (buffer.length < 30) return null;
    // Canvas width: 24-bit LE tại byte 24 + 1
    const width = 1 + (buffer[24] | (buffer[25] << 8) | (buffer[26] << 16));
    // Canvas height: 24-bit LE tại byte 27 + 1
    const height = 1 + (buffer[27] | (buffer[28] << 8) | (buffer[29] << 16));
    return { width, height };
  }

  // 2. Lossless WebP (VP8L)
  if (format === "VP8L") {
    if (buffer.length < 25) return null;
    // Byte 20 phải là 0x2F (signature)
    if (buffer[20] !== 0x2f) return null;
    const bits = buffer.readUInt32LE(21);
    const width = (bits & 0x3fff) + 1;
    const height = ((bits >> 14) & 0x3fff) + 1;
    return { width, height };
  }

  // 3. Lossy WebP (VP8 )
  if (format === "VP8 ") {
    if (buffer.length < 30) return null;
    // VP8 sync code: 0x9D 0x01 0x2A tại offset 23..25
    if (buffer[23] !== 0x9d || buffer[24] !== 0x01 || buffer[25] !== 0x2a) {
      return null;
    }
    const width = buffer.readUInt16LE(26) & 0x3fff;
    const height = buffer.readUInt16LE(28) & 0x3fff;
    return { width, height };
  }

  return null;
}

/**
 * Đọc kích thước ảnh từ buffer theo định dạng PNG hoặc WebP
 * @param {Buffer} buffer
 * @param {string} [ext]
 * @returns {{ width: number, height: number } | null}
 */
export function readImageDimensions(buffer, ext = "") {
  if (!buffer || !Buffer.isBuffer(buffer)) return null;
  const normalized = ext.toLowerCase();
  if (normalized === ".png") {
    return readPngDimensions(buffer);
  }
  if (normalized === ".webp") {
    return readWebpDimensions(buffer);
  }
  return readPngDimensions(buffer) || readWebpDimensions(buffer);
}

/**
 * Tên tệp JS của gói KHỞI ĐỘNG: chunk mà `index.html` nạp bằng `<script type="module">` (từ #1097, Phaser + cảnh thế giới nằm ở chunk riêng tải sau màn đăng nhập,
 * nên "gói chính" không còn là tệp lớn nhất). Không có `index.html` (test dựng dist giả) hoặc không đọc ra được thì lấy tệp `index-*.js` lớn nhất như trước.
 * @param {string} distDir
 * @param {string[]} jsFiles tên các tệp `.js` trong dist/assets
 * @returns {string|null}
 */
export function findStartupChunk(distDir, jsFiles) {
  try {
    const html = fs.readFileSync(path.join(distDir, "index.html"), "utf8");
    const m = /<script[^>]*\btype="module"[^>]*\bsrc="([^"]+)"/.exec(html);
    const name = m ? path.basename(m[1]) : null;
    if (name && jsFiles.includes(name)) return name;
  } catch {
    // không có index.html: dùng cách dự phòng bên dưới
  }
  return null;
}

/**
 * Kiểm tra kích thước gói KHỞI ĐỘNG (JS cần để hiện màn đăng nhập) sau khi nén gzip
 * @param {string} distDir
 * @param {number} limitKb
 * @returns {{ file: string, rawBytes: number, gzipBytes: number, gzipKb: number, limitKb: number, ok: boolean }}
 */
export function checkBundleGzip(distDir, limitKb) {
  const assetsDir = path.join(distDir, "assets");
  if (!fs.existsSync(assetsDir)) {
    throw new Error(
      `Thư mục dist/assets không tồn tại tại: ${assetsDir}. Cần chạy 'npm run build' trước.`,
    );
  }

  const entries = fs.readdirSync(assetsDir);
  const jsFiles = entries.filter((f) => /^index-.*\.js$/.test(f) && !f.endsWith(".map"));
  if (jsFiles.length === 0) {
    throw new Error(`Không tìm thấy tệp bundle JS chính (index-*.js) trong ${assetsDir}`);
  }
  jsFiles.sort(
    (a, b) => fs.statSync(path.join(assetsDir, b)).size - fs.statSync(path.join(assetsDir, a)).size,
  );
  const mainJsFile = findStartupChunk(distDir, entries) ?? jsFiles[0];

  const filePath = path.join(assetsDir, mainJsFile);
  const rawBuffer = fs.readFileSync(filePath);
  const gzipBuffer = zlib.gzipSync(rawBuffer, { level: 9 });
  const rawBytes = rawBuffer.length;
  const gzipBytes = gzipBuffer.length;
  const gzipKb = Number((gzipBytes / 1024).toFixed(2));
  const ok = gzipKb <= limitKb;

  return {
    file: mainJsFile,
    rawBytes,
    gzipBytes,
    gzipKb,
    limitKb,
    ok,
  };
}

/**
 * Chunk DỮ LIỆU bản đồ Tiled (JSON biên dịch thành module JS: `shared/src/map-files`, nhập động ở `game-modules.ts`, #1283): Vite đặt tên `map-files-<băm>.js`. Dữ liệu này tăng theo
 * từng bản đồ mới nên KHÔNG tính vào trần TỔNG JS (trần đó chặn việc "giấu" MÃ vào chunk tải sau, #1097) mà có trần riêng `static.mapFilesGzipKb`.
 * Khớp CHẶT (neo hai đầu, bắt buộc có đoạn băm): `map-files.js` (không băm), `mapfiles-x.js`, `xmap-files-a.js` KHÔNG được miễn.
 */
export const MAP_FILES_CHUNK_RE = /^map-files-[\w-]+\.js$/;

/**
 * Chunk UI NẠP LƯỜI (các bảng giao diện ít dùng tách khỏi `ui.ts`, nạp bằng `import()` sau khi cảnh sẵn sàng; #1702, quyết định của A 30/11): Vite đặt tên `ui-panels-<băm>.js`.
 * Người chơi chưa mở bảng thì chưa tải chunk này (không nằm trên đường tải đầu) nên KHÔNG tính vào trần TỔNG MÃ, nhưng vẫn có trần RIÊNG `static.lazyUiGzipKb` (số đo thật x 1,10 làm tròn
 * lên KiB) để không thành chỗ "giấu" mã (mục đích của #1097). Khớp CHẶT như `MAP_FILES_CHUNK_RE`: `ui-panels.js` (không băm), `ui-panelsx-a.js`, `my-ui-panels-a.js` KHÔNG được miễn.
 */
export const LAZY_UI_CHUNK_RE = /^ui-panels-[\w-]+\.js$/;

/**
 * Chunk UI NẠP THEO NHU CẦU (#2576): một bảng chỉ MỘT NHÓM người chơi dùng (vd hai tab Kho đồ / Nội vụ của Tông môn, chỉ người đã vào tông môn) nên KHÔNG tải sẵn cho mọi người như `ui-panels`.
 * Mỗi chunk có trần RIÊNG theo tên ở `static.lazyOnDemand` (`{ "<tên>": <KiB> }`, số đo thật x 1,10 làm tròn lên KiB); chunk Vite đặt tên `<tên>-<băm>.js`. FAIL-SAFE: chunk KHÔNG có tên trong bảng
 * thì không được miễn trừ gì (tính vào tổng MÃ như mọi chunk lạ), nên thêm chunk mới mà quên khai báo thì `totalJsGzipKb` đỏ chứ không lọt ngoài mọi trần. Tên phải khớp `[a-z][a-z0-9-]*` và
 * KHÔNG được trùng tên đã dành cho hai loại chunk có trần riêng khác (`ui-panels`, `map-files`); tên / trần sai kiểu bị BỎ QUA (không miễn trừ). Khớp theo tên dài nhất trước để `ui-a-b-<băm>.js` không rơi vào `ui-a`.
 * @param {unknown} limits `static.lazyOnDemand`
 * @returns {Array<{ name: string, limitKb: number, re: RegExp }>}
 */
export function onDemandEntries(limits) {
  if (!limits || typeof limits !== "object" || Array.isArray(limits)) return [];
  return Object.entries(limits)
    .filter(
      ([name, kb]) =>
        /^[a-z][a-z0-9-]*$/.test(name) &&
        name !== "ui-panels" &&
        name !== "map-files" &&
        typeof kb === "number" &&
        Number.isFinite(kb) &&
        kb > 0,
    )
    .map(([name, kb]) => ({ name, limitKb: kb, re: new RegExp(`^${name}-[\\w-]+\\.js$`) }))
    .sort((a, b) => b.name.length - a.name.length);
}

/** Tên chunk theo nhu cầu sở hữu tệp `file` (khớp tên dài nhất trước) hoặc `null`. */
export function onDemandOwner(entries, file) {
  return entries.find((e) => e.re.test(file))?.name ?? null;
}

/**
 * Kiểm tra TỔNG JS (mọi tệp `.js` trong dist/assets, gzip mức 9 từng tệp): chặn việc "giấu" mã vào chunk tải sau để né trần gói khởi động (#1097).
 * Khi truyền `mapFilesLimitKb` (số, `static.mapFilesGzipKb`), các chunk dữ liệu bản đồ (`MAP_FILES_CHUNK_RE`) được TÁCH khỏi tổng và kiểm riêng với trần đó (`mapFiles`, #1283).
 * FAIL-SAFE: không truyền `mapFilesLimitKb` (ngân sách chưa khai báo trần riêng) hoặc không thấy chunk nào khớp (đổi tên / gộp chunk) thì KHÔNG miễn trừ gì: mọi JS tính vào tổng,
 * để đổi tên chunk không mở lỗ hổng "giấu mã"; trường hợp thứ hai kèm `warning`.
 * @param {string} distDir
 * @param {number} limitKb
 * Tương tự cho chunk UI nạp lười (`LAZY_UI_CHUNK_RE`, `lazyUiLimitKb` = `static.lazyUiGzipKb`, #1702): tách khỏi tổng và kiểm riêng (`lazyUi`); không khai trần riêng hoặc không thấy chunk khớp
 * thì KHÔNG miễn trừ (mọi JS tính vào tổng), trường hợp thứ hai kèm `lazyUi.warning`.
 * Mốc XEM LẠI (`warnKb` = `static.totalJsWarnKb`, tuỳ chọn, B đề xuất ở #2091): tổng MÃ còn <= trần nhưng đã > mốc thì xanh kèm `nearLimit` (một dòng cảnh báo nêu chỗ dư còn lại và hướng giảm),
 * để việc "xem lại khi sát trần" không phụ thuộc trí nhớ của người; KHÔNG bao giờ làm đỏ.
 * @param {number} [mapFilesLimitKb]
 * @param {number} [lazyUiLimitKb]
 * @param {number} [warnKb]
 * @param {Record<string, number>} [onDemandLimits] `static.lazyOnDemand` (#2576): trần RIÊNG của từng chunk UI nạp theo nhu cầu (`onDemandEntries`); chunk khớp được tách khỏi tổng và kiểm riêng (`onDemand`)
 * @returns {{ files: Array<{ file: string, gzipKb: number }>, gzipBytes: number, gzipKb: number, limitKb: number, ok: boolean,
 *   mapFiles: { files: Array<{ file: string, gzipKb: number }>, gzipBytes: number, gzipKb: number, limitKb: number, ok: boolean } | null,
 *   lazyUi: { files: Array<{ file: string, gzipKb: number }>, gzipBytes: number, gzipKb: number, limitKb: number, ok: boolean, warning: string | null } | null,
 *   onDemand: Array<{ name: string, files: Array<{ file: string, gzipKb: number }>, gzipBytes: number, gzipKb: number, limitKb: number, ok: boolean, warning: string | null }> | null,
 *   warning: string | null, nearLimit: string | null }}
 */
export function checkTotalJsGzip(
  distDir,
  limitKb,
  mapFilesLimitKb,
  lazyUiLimitKb,
  warnKb,
  onDemandLimits,
) {
  const assetsDir = path.join(distDir, "assets");
  if (!fs.existsSync(assetsDir)) {
    throw new Error(
      `Thư mục dist/assets không tồn tại tại: ${assetsDir}. Cần chạy 'npm run build' trước.`,
    );
  }
  const all = [];
  for (const f of fs.readdirSync(assetsDir).sort()) {
    if (!f.endsWith(".js")) continue;
    const bytes = zlib.gzipSync(fs.readFileSync(path.join(assetsDir, f)), { level: 9 }).length;
    all.push({ file: f, bytes });
  }
  const declared = typeof mapFilesLimitKb === "number";
  const lazyDeclared = typeof lazyUiLimitKb === "number";
  const isData = (f) => declared && MAP_FILES_CHUNK_RE.test(f.file);
  const isLazy = (f) => lazyDeclared && LAZY_UI_CHUNK_RE.test(f.file);
  const od = onDemandEntries(onDemandLimits);
  const ownerOf = (f) => (isData(f) || isLazy(f) ? null : onDemandOwner(od, f.file));
  const data = all.filter(isData);
  const lazy = all.filter(isLazy);
  const code = all.filter((f) => !isData(f) && !isLazy(f) && ownerOf(f) === null);
  const toKb = (b) => Number((b / 1024).toFixed(2));
  const sum = (list) => list.reduce((a, f) => a + f.bytes, 0);
  const view = (list) => list.map((f) => ({ file: f.file, gzipKb: toKb(f.bytes) }));
  const gzipBytes = sum(code);
  const gzipKb = toKb(gzipBytes);
  const mapFiles = declared
    ? {
        files: view(data),
        gzipBytes: sum(data),
        gzipKb: toKb(sum(data)),
        limitKb: mapFilesLimitKb,
        ok: toKb(sum(data)) <= mapFilesLimitKb,
      }
    : null;
  const warning =
    declared && data.length === 0
      ? `Không thấy chunk dữ liệu bản đồ nào khớp ${MAP_FILES_CHUNK_RE} (đổi tên / gộp chunk?): KHÔNG miễn trừ gì, mọi JS tính vào tổng ${limitKb} KB.`
      : null;
  const lazyUi = lazyDeclared
    ? {
        files: view(lazy),
        gzipBytes: sum(lazy),
        gzipKb: toKb(sum(lazy)),
        limitKb: lazyUiLimitKb,
        ok: toKb(sum(lazy)) <= lazyUiLimitKb,
        warning:
          lazy.length === 0
            ? `Không thấy chunk UI nạp lười nào khớp ${LAZY_UI_CHUNK_RE} (đổi tên / gộp chunk?): KHÔNG miễn trừ gì, mọi JS tính vào tổng ${limitKb} KB.`
            : null,
      }
    : null;
  const onDemand = od.length
    ? od.map((e) => {
        const files = all.filter((f) => ownerOf(f) === e.name);
        return {
          name: e.name,
          files: view(files),
          gzipBytes: sum(files),
          gzipKb: toKb(sum(files)),
          limitKb: e.limitKb,
          ok: toKb(sum(files)) <= e.limitKb,
          warning:
            files.length === 0
              ? `Không thấy chunk UI theo nhu cầu "${e.name}" (${e.re}): đổi tên / gộp chunk? KHÔNG miễn trừ gì cho tên này.`
              : null,
        };
      })
    : null;
  return {
    files: view(code),
    gzipBytes,
    gzipKb,
    limitKb,
    ok: gzipKb <= limitKb,
    mapFiles,
    lazyUi,
    onDemand,
    warning,
    nearLimit:
      typeof warnKb === "number" && gzipKb <= limitKb && gzipKb > warnKb
        ? `Tổng JS ${gzipKb} KB đã vượt mốc xem lại ${warnKb} KB (còn ${toKb((limitKb - gzipKb) * 1024)} KB tới trần ${limitKb} KB): cắt trường chỉ-máy-chủ khỏi gói client / terser passes 3 (docs/BAO_CAO_NGAN_SACH_GOI_TAI.md mục 6.2 và 7) TRƯỚC khi nâng trần; mã UI ít dùng phải nạp lười.`
        : null,
  };
}

/**
 * Kiểm tra tổng kích thước của atlas + tileset
 * @param {string} assetsDir
 * @param {number} limitKb
 * @returns {{ files: Array<{ file: string, bytes: number, kb: number }>, totalBytes: number, totalKb: number, limitKb: number, ok: boolean }}
 */
export function checkAtlasTileset(assetsDir, limitKb) {
  if (!fs.existsSync(assetsDir)) {
    throw new Error(`Thư mục assets không tồn tại tại: ${assetsDir}`);
  }

  const targetFiles = ["atlas.png", "tileset.png", "atlas.json"];
  const files = [];
  let totalBytes = 0;

  for (const name of targetFiles) {
    const fullPath = path.join(assetsDir, name);
    if (fs.existsSync(fullPath)) {
      const stat = fs.statSync(fullPath);
      totalBytes += stat.size;
      files.push({
        file: name,
        bytes: stat.size,
        kb: Number((stat.size / 1024).toFixed(2)),
      });
    }
  }

  const totalKb = Number((totalBytes / 1024).toFixed(2));
  const ok = totalKb <= limitKb;

  return {
    files,
    totalBytes,
    totalKb,
    limitKb,
    ok,
  };
}

/** Trần mặc định của ảnh AI khi `perf-budget.json` thiếu `static.aiAssets` (docs/KE_HOACH_DO_HOA_AI.md mục 9.4 (c)). */
export const DEFAULT_AI_LIMITS = { maxFileKb: 150, totalKb: 300 };

/**
 * Trần dung lượng ảnh do AI sinh (`client/public/assets/ai/`, docs/KE_HOACH_DO_HOA_AI.md mục 9.4 (c)): mỗi ảnh <= `maxFileKb`, tổng <= `totalKb`. Ảnh được
 * precache cho MỌI người chơi web ở lần mở đầu (`stamp-sw.mjs` đưa mọi tệp của `dist/` vào `PRECACHE_URLS`, `cache.addAll` là tất cả hoặc không gì) và vào cả APK,
 * nên trần chặt. Thư mục không tồn tại = chưa có ảnh nào = hợp lệ. Bộ nhớ texture của ảnh đã được `calculateStaticTextureMemory` quét đệ quy tính vào.
 * @param {string} aiDir
 * @param {{ maxFileKb: number, totalKb: number }} limits
 * @returns {{ files: Array<{ file: string, bytes: number, kb: number, over: boolean }>, totalBytes: number, totalKb: number, limits: { maxFileKb: number, totalKb: number }, ok: boolean, errors: string[] }}
 */
export function checkAiAssets(aiDir, limits) {
  const files = [];
  const errors = [];
  let totalBytes = 0;
  const walk = (dir) => {
    if (!fs.existsSync(dir)) return;
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, e.name);
      if (e.isDirectory()) walk(full);
      else if (e.isFile()) {
        const bytes = fs.statSync(full).size;
        totalBytes += bytes;
        const kb = Number((bytes / 1024).toFixed(2));
        const over = kb > limits.maxFileKb;
        files.push({ file: path.relative(aiDir, full).replace(/\\/g, "/"), bytes, kb, over });
        if (over)
          errors.push(
            `Ảnh AI ${path.relative(aiDir, full)} ${kb} KB vượt trần mỗi ảnh ${limits.maxFileKb} KB!`,
          );
      }
    }
  };
  walk(aiDir);
  files.sort((a, b) => a.file.localeCompare(b.file));
  const totalKb = Number((totalBytes / 1024).toFixed(2));
  if (totalKb > limits.totalKb)
    errors.push(`Tổng dung lượng ảnh AI ${totalKb} KB vượt trần ${limits.totalKb} KB!`);
  return { files, totalBytes, totalKb, limits, ok: errors.length === 0, errors };
}

/** Ảnh chỉ DOM trong `assets/` (đường dẫn kiểu `/`): không tính từng tệp vào VRAM trong trận, xem `calculateStaticTextureMemory`. */
export const DOM_ONLY_LOGIN_BG = "ai/login_bg.webp";
export const DOM_ONLY_MAP_CARD = /^ai\/the_[a-z0-9_]+\.webp$/;

/**
 * Tính toán bộ nhớ texture tĩnh (ảnh PNG tải từ assets + texture sinh bằng mã)
 * Mỗi điểm ảnh RGBA chiếm 4 bytes trong bộ nhớ VRAM.
 * @param {string} assetsDir
 * @returns {{ items: Array<{ name: string, width: number, height: number, bytes: number, mb: number }>, totalBytes: number, totalMb: number }}
 */
export function calculateStaticTextureMemory(assetsDir) {
  const items = [];
  let totalBytes = 0;

  // 1. Quét đệ quy tất cả các tệp .png và .webp trong assets
  function scanTextures(dir) {
    if (!fs.existsSync(dir)) return;
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        // Tờ lớp ngoại hình (`avatar/`) được giải mã ra RAM (`layer-store.ts`), KHÔNG phải texture GPU: tính riêng ở `checkAvatarMemory`.
        // Dấu hiệu trạng thái TR (`fx-tr/`, #2987) tải LƯỜI vào kho theo bậc (Thấp không nạp): tính riêng ở `checkTrFxMemory`.
        // Hình chiêu trùm CT (`fx-ct/`, #2987) tải LƯỜI theo trùm đang đánh vào kho LRU theo bậc (Thấp nạp bản rút gọn): tính riêng ở `checkCtFxMemory`.
        // Tờ hình chiêu HU (`fx-hu/`, #2869) tải LƯỜI vào kho LRU theo bậc (không nằm sẵn trong VRAM cả 93 tờ): tính riêng ở `checkHuFxMemory`, ca xấu nhất theo bậc.
        const rel = path.relative(assetsDir, fullPath);
        // Cổng theo vùng (`cong/`, #2941): mỗi lúc chỉ một tờ, bậc Thấp / Vừa nửa số khung: tính ở `portalBytesByTier`.
        // Kỳ cảnh (`ky-canh/`, #2964) chỉ nạp ở bản đồ của nó, bậc Thấp không nạp: tính theo bản đồ ở `mapOnlyBytes`.
        // Khu dân cư (`khu-dan-cu/`, #3175) chỉ nạp ở bản đồ của nó, bậc Thấp nạp tờ chính: cũng ở `mapOnlyBytes`.
        // Thế cục (`the-cuc/`, #3495) tải lười khi sự kiện diễn ra ở bản đồ đang đứng: tính ở `theCucBytesByMap`.
        // Trụ dịch chuyển (`dich-chuyen/`, #3527) tải lười ở bản đồ có điểm, bậc Thấp / Vừa bốn khung: tính ở `dichChuyenBytesByTier`.
        // Linh thú (`linh-thu/`, #3504) tải lười, bậc Thấp và Vừa ít khung hơn: tính ở `linhThuBytesByTier`.
        // Dấu nhiệm vụ + quầng đồ rơi (`dau/`, #2941): bậc Thấp chỉ nạp dấu, nửa số khung: tính ở `markBytesByTier`.
        // Trận pháp (`fx-tran/`, #3508) tải lười, bậc Thấp / Vừa chỉ một tờ một khung: tính ở `tranPhapBytesByTier`.
        // Khe nứt của vùng báo đòn (`bao-truoc/`, #2942): bậc Thấp không nạp, tính ở `warnArtBytesByTier`.
        // Hoa văn trận của thang hào nhoáng (`fx-bac/`, #2842) tải lười, chỉ bậc Cao trở lên: tính ở `tranBytesByTier`.
        // Cảnh phòng Động phủ (`dong-phu/`, #3685) là ảnh DOM chỉ tải khi mở bảng (~0,3 MB sau giải mã), không phải texture GPU của Phaser.
        // Biểu tượng chiêu (`bieu-tuong/`, #3875) là ảnh DOM (`<image>` trong SVG của `skill-icon.ts`), không phải texture của Phaser.
        if (
          ![
            "avatar",
            "avatar-v2",
            "bao-truoc",
            "bieu-tuong",
            "fx-hu",
            "fx-tr",
            "fx-ct",
            "fx-bac",
            "fx-tran",
            "cong",
            "cua",
            "dich-chuyen",
            "dau",
            "dong-phu",
            "ky-canh",
            "khu-dan-cu",
            "linh-thu",
            "the-cuc",
            "mon-fx",
            "sinh-vat",
            "npc-dt",
            "boss-moment",
            "kn",
          ].includes(rel)
        )
          scanTextures(fullPath);
      } else if (entry.isFile()) {
        const ext = path.extname(entry.name).toLowerCase();
        if (ext === ".png" || ext === ".webp") {
          const buf = fs.readFileSync(fullPath);
          const dim = readImageDimensions(buf, ext);
          if (dim && dim.width > 0 && dim.height > 0) {
            const vramBytes = dim.width * dim.height * 4;
            totalBytes += vramBytes;
            const relName = path.relative(assetsDir, fullPath);
            items.push({
              name: relName,
              width: dim.width,
              height: dim.height,
              bytes: vramBytes,
              mb: Number((vramBytes / (1024 * 1024)).toFixed(3)),
            });
          }
        }
      }
    }
  }

  scanTextures(assetsDir);

  // Ảnh chỉ DOM (#3030, A đồng ý): đổi PHÉP ĐO, không phải giảm tải. Nền đăng nhập là CSS `body:has(#login:not([hidden]))` nên trong trận không vẽ; thẻ bản đồ là `<img>` chỉ gắn `src` khi
  // bảng bản đồ mở / đang chuyển cảnh (`ui.ts`), mỗi lúc một ảnh. Không ảnh nào thành texture Phaser (`check-perf-budget.test.ts` canh). Tệp khác trong `ai/` vẫn tính như cũ.
  let largestCard = null;
  for (let i = items.length - 1; i >= 0; i--) {
    const rel = items[i].name.split(path.sep).join("/");
    const isCard = DOM_ONLY_MAP_CARD.test(rel);
    if (!isCard && rel !== DOM_ONLY_LOGIN_BG) continue;
    const [item] = items.splice(i, 1);
    totalBytes -= item.bytes;
    if (isCard && (!largestCard || item.bytes > largestCard.bytes)) largestCard = item;
  }
  if (largestCard) {
    totalBytes += largestCard.bytes;
    items.push({ ...largestCard, name: `${largestCard.name} (một thẻ lớn nhất, DOM)` });
  }

  // Phi kiếm: mỗi màu một texture nhuộm từ cùng một tờ, tờ gốc ở trên mới tính một màu
  const sword = items.find((i) => i.name === path.join("avatar-v2-fx", "40x52", "phi-kiem.png"));
  if (sword) {
    const bytes = sword.bytes * (FLY_SWORD_COLORS - 1);
    totalBytes += bytes;
    items.push({
      ...sword,
      name: `phi-kiem.png (thêm ${FLY_SWORD_COLORS - 1} màu)`,
      bytes,
      mb: Number((bytes / (1024 * 1024)).toFixed(3)),
    });
  }

  // 2. Texture sinh bằng mã lúc chạy (từ gfx/fx và gfx/decor-tileset)
  const codeGenerated = [
    { name: "fx-font (sinh bằng mã)", width: 576, height: 1008 },
    { name: "fx-atlas (sinh bằng mã)", width: 192, height: 32 },
    { name: "decor-tileset (sinh bằng mã)", width: 320, height: 32 },
    { name: "light-vignette (sinh bằng mã)", width: 128, height: 128 },
    { name: "light-white (sinh bằng mã)", width: 4, height: 4 },
    { name: "fog-blob (sinh bằng mã)", width: 128, height: 128 },
    { name: "water-shimmer (sinh bằng mã)", width: 128, height: 32 },
    { name: "blob-shadow (sinh bằng mã)", width: 64, height: 28 },
  ];

  for (const gen of codeGenerated) {
    const vramBytes = gen.width * gen.height * 4;
    totalBytes += vramBytes;
    items.push({
      name: gen.name,
      width: gen.width,
      height: gen.height,
      bytes: vramBytes,
      mb: Number((vramBytes / (1024 * 1024)).toFixed(3)),
    });
  }

  const totalMb = Number((totalBytes / (1024 * 1024)).toFixed(2));
  return {
    items,
    totalBytes,
    totalMb,
  };
}

/**
 * Mặc định khi `perf-budget.json` không khai `static.huFx` (A chốt ở #2869: kho LRU theo bậc, bậc Thấp nạp nửa độ phân giải = 1/4 số điểm ảnh). Số tờ giữ lại phải khớp
 * `HU_STORE_CAP_BY_TIER` / `HU_LOW_SCALE` ở `client/src/gfx/fx/hu-store.ts` (`hu-store.test.ts` canh).
 */
export const DEFAULT_HU_FX_LIMITS = {
  capByTier: { low: 2, mid: 12, high: 24, ultra: 24 },
  lowScale: 0.25,
};

/**
 * Bộ nhớ texture CA XẤU NHẤT của kho tờ hình chiêu HU (`assets/fx-hu/`) theo bậc: kho giữ tối đa `capByTier[bậc]` tờ, ca xấu nhất là các tờ LỚN NHẤT nằm cùng lúc;
 * bậc Thấp nhân `lowScale` (nạp nửa độ phân giải). Cộng vào VRAM ca xấu nhất qua `tierExtraBytes`. Thiếu manifest thì 0.
 * @returns {{ sheetCount: number, totalMb: number, bytesByTier: Record<string, number> }}
 */
export function checkHuFxMemory(assetsDir, limits = DEFAULT_HU_FX_LIMITS) {
  const file = path.join(assetsDir, "fx-hu", "manifest.json");
  const sizes = [];
  const cut = []; // bậc nguyên độ phân giải nạp tờ đã cắt khoảng trống (`cat`, #3112); bậc Thấp nạp nửa cỡ cả khung
  if (fs.existsSync(file)) {
    const m = JSON.parse(fs.readFileSync(file, "utf8"));
    for (const e of Object.values(m.sheets ?? {})) {
      const full = e.w * e.frames * e.h * 4;
      sizes.push(full);
      cut.push(e.cat ? e.cat.w * e.cat.h * 4 : full);
    }
  }
  const MB = 1024 * 1024;
  sizes.sort((a, b) => b - a);
  cut.sort((a, b) => b - a);
  const bytesByTier = Object.fromEntries(
    Object.entries(limits.capByTier).map(([tier, cap]) => {
      const raw = (tier === "low" ? sizes : cut).slice(0, cap).reduce((a, b) => a + b, 0);
      return [tier, Math.round(tier === "low" ? raw * limits.lowScale : raw)];
    }),
  );
  return {
    sheetCount: sizes.length,
    totalMb: Number((cut.reduce((a, b) => a + b, 0) / MB).toFixed(2)),
    bytesByTier,
  };
}

/** Byte texture của tờ PNG lớn nhất trong `dir` (0 khi không có thư mục). */
function maxSheetBytes(dir) {
  let max = 0;
  for (const f of fs.existsSync(dir) ? fs.readdirSync(dir) : []) {
    const d = f.endsWith(".png") ? readPngDimensions(fs.readFileSync(path.join(dir, f))) : null;
    if (d) max = Math.max(max, d.width * d.height * 4);
  }
  return max;
}

/**
 * Mặc định khi `perf-budget.json` không khai `static.trFx` (A / B, #2987): kho tờ dấu hiệu trạng thái TR-01..16 theo bậc. Khớp `TR_STORE_CAP_BY_TIER` ở `client/src/gfx/fx/tr-store.ts`
 * (`tr-store.test.ts` canh). Bậc Thấp 0 tờ (giữ chấm cũ): VRAM Thấp sát trần 48 MB.
 */
export const DEFAULT_TR_FX_LIMITS = { capByTier: { low: 0, mid: 10, high: 16, ultra: 16 } };

/**
 * Bộ nhớ texture CA XẤU NHẤT của kho tờ dấu hiệu trạng thái (`assets/fx-tr/`) theo bậc: kho giữ tối đa `capByTier[bậc]` tờ, ca xấu nhất là các tờ LỚN NHẤT nằm cùng lúc (không hạ độ
 * phân giải). Cộng vào VRAM ca xấu nhất qua `tierExtraBytes`. Thiếu manifest thì 0.
 * @returns {{ sheetCount: number, totalMb: number, bytesByTier: Record<string, number> }}
 */
export function checkTrFxMemory(assetsDir, limits = DEFAULT_TR_FX_LIMITS) {
  const file = path.join(assetsDir, "fx-tr", "manifest.json");
  const sizes = [];
  if (fs.existsSync(file)) {
    const m = JSON.parse(fs.readFileSync(file, "utf8"));
    for (const e of Object.values(m.sheets ?? {}))
      sizes.push((e.cat ? e.cat.w * e.cat.h : e.w * e.frames * e.h) * 4); // tờ có bảng cắt: chỉ phần có hình lên GPU
  }
  const MB = 1024 * 1024;
  sizes.sort((a, b) => b - a);
  const bytesByTier = Object.fromEntries(
    Object.entries(limits.capByTier).map(([tier, cap]) => [
      tier,
      sizes.slice(0, cap).reduce((a, b) => a + b, 0),
    ]),
  );
  return {
    sheetCount: sizes.length,
    totalMb: Number((sizes.reduce((a, b) => a + b, 0) / MB).toFixed(2)),
    bytesByTier,
  };
}

/**
 * Mặc định khi `perf-budget.json` không khai `static.ctFx` (B, #2987): kho tờ hình chiêu trùm CT theo bậc. Khớp `CT_STORE_CAP_BY_TIER` ở `client/src/gfx/fx/ct-store.ts` (`ct-store.test.ts` canh).
 * Bậc Thấp 3 tờ rút gọn (`ctRutGon`), mỗi tờ không quá `lowMaxBytes` (= `CT_LOW_MAX_BYTES`, test canh mọi tờ trong game).
 */
export const DEFAULT_CT_FX_LIMITS = {
  capByTier: { low: 3, mid: 4, high: 12, ultra: 12 },
  lowMaxBytes: 256 * 1024,
};

/**
 * Bộ nhớ texture CA XẤU NHẤT của kho tờ hình chiêu trùm (`assets/fx-ct/`) theo bậc: kho giữ tối đa `capByTier[bậc]` tờ, ca xấu nhất là các tờ LỚN NHẤT nằm cùng lúc (không hạ độ phân giải; tờ vẽ nửa cỡ
 * `ti_le` đã nhỏ sẵn trong tệp). Cộng vào VRAM ca xấu nhất qua `tierExtraBytes`. Thiếu manifest thì 0.
 * @returns {{ sheetCount: number, totalMb: number, bytesByTier: Record<string, number> }}
 */
export function checkCtFxMemory(assetsDir, limits = DEFAULT_CT_FX_LIMITS) {
  const file = path.join(assetsDir, "fx-ct", "manifest.json");
  const sizes = [];
  if (fs.existsSync(file)) {
    const m = JSON.parse(fs.readFileSync(file, "utf8"));
    // tờ có bảng cắt khoảng trống (`cat`, #3112 của M) chỉ nạp phần có hình: texture rộng `cat.w` x cao `cat.h` (bậc Thấp nạp bản rút gọn, tính theo `lowMaxBytes`)
    for (const e of Object.values(m.sheets ?? {}))
      sizes.push(e.cat ? e.cat.w * e.cat.h * 4 : e.w * e.frames * e.h * 4);
  }
  const MB = 1024 * 1024;
  sizes.sort((a, b) => b - a);
  const bytesByTier = Object.fromEntries(
    Object.entries(limits.capByTier).map(([tier, cap]) => [
      tier,
      tier === "low" && limits.lowMaxBytes
        ? Math.min(cap, sizes.length) * limits.lowMaxBytes
        : sizes.slice(0, cap).reduce((a, b) => a + b, 0),
    ]),
  );
  return {
    sheetCount: sizes.length,
    totalMb: Number((sizes.reduce((a, b) => a + b, 0) / MB).toFixed(2)),
    bytesByTier,
  };
}

/**
 * Bộ nhớ texture của cổng theo vùng (`assets/cong/`, #2941): mỗi bản đồ một tờ nên lấy tờ LỚN NHẤT; bậc Thấp / Vừa giữ nửa số khung (`portalFrames`).
 * @param {string} assetsDir
 * @returns {Record<string, number>}
 */
export function portalBytesByTier(assetsDir) {
  const max = maxSheetBytes(path.join(assetsDir, "cong"));
  return { low: max / 2, mid: max / 2, high: max, ultra: max };
}

/** Số khung bậc Thấp / Vừa giữ của mỗi tờ trụ dịch chuyển (`TRU_KHUNG_NHE` ở `gfx/dich-chuyen/tru-art.ts`; test canh) và số khung của tệp. */
const TRU_KHUNG = { "be.png": [2, 17], "tru-chua.png": [1, 1], "tru-mo.png": [1, 8], "tru-dung.png": [0, 8] }; // prettier-ignore

/**
 * Bộ nhớ texture của trụ dịch chuyển (`assets/dich-chuyen/`, #3527). Tính cho mọi bản đồ: bản đồ nào cũng có thể có điểm.
 * @param {string} assetsDir
 * @returns {Record<string, number>}
 */
export function dichChuyenBytesByTier(assetsDir) {
  const dir = path.join(assetsDir, "dich-chuyen");
  let nhe = 0;
  let du = 0;
  for (const [f, [it, het]] of Object.entries(TRU_KHUNG)) {
    const p = path.join(dir, f);
    const d = fs.existsSync(p) ? readPngDimensions(fs.readFileSync(p)) : null;
    if (!d) continue;
    du += d.width * d.height * 4;
    nhe += (d.width * d.height * 4 * it) / het;
  }
  return { low: nhe, mid: nhe, high: du, ultra: du };
}

/** Số tờ khoảnh khắc trùm phát cùng lúc theo bậc (`MOMENT_LIVE` ở `gfx/boss-moment/moment-art.ts`; test canh). */
export const BOSS_MOMENT_LIVE = { low: 0, mid: 1, high: 2, ultra: 2 };

/**
 * Bộ nhớ texture của khoảnh khắc trùm (`assets/boss-moment/`, #2900): texture chỉ sống lúc phát và rộng một trong tám khung của tờ (`boss-moments.ts`), nhân số tờ phát cùng lúc; bản đồ nào cũng có thể có trùm.
 * @param {string} assetsDir
 * @returns {Record<string, number>}
 */
export function bossMomentBytesByTier(assetsDir) {
  const max = maxSheetBytes(path.join(assetsDir, "boss-moment")) / 8;
  return Object.fromEntries(Object.entries(BOSS_MOMENT_LIVE).map(([t, n]) => [t, max * n]));
}

/** Số khoảnh khắc nhân vật phát cùng lúc theo bậc (`KN_LIVE` ở `gfx/player-moment/player-moments.ts`; test canh). */
export const PLAYER_MOMENT_LIVE = { low: 1, mid: 3, high: 5, ultra: 5 };

/**
 * Bộ nhớ texture của khoảnh khắc nhân vật (`assets/kn/`, #2895): như khoảnh khắc trùm, texture rộng MỘT khung; mỗi tờ có 8 hoặc 9 khung, chia 8 là mức cao.
 * @param {string} assetsDir
 * @returns {Record<string, number>}
 */
export function playerMomentBytesByTier(assetsDir) {
  const max = maxSheetBytes(path.join(assetsDir, "kn")) / 8;
  return Object.fromEntries(Object.entries(PLAYER_MOMENT_LIVE).map(([t, n]) => [t, max * n]));
}

/** Byte hình đòn của quái thường (`assets/mon-fx/`, #2942) mà mỗi bản đồ cần; `mon-fx.test.ts` tính lại từ bảng quái và đỏ khi lệch. */
export const MON_FX_MAPS_FILE = path.resolve(CLIENT_DIR, "scripts/mon-fx-maps.json");

/** Byte tờ NPC nhiều khung (`assets/npc-dt/`, #3114) của các NPC đứng ở mỗi bản đồ; `npc-dong-goi.test.ts` tính lại từ bảng NPC và đỏ khi lệch. */
export const NPC_DT_MAPS_FILE = path.resolve(CLIENT_DIR, "scripts/npc-dt-maps.json");

/** Cửa bí cảnh (`gfx/dungeon-gate/gate-art.ts`; test canh cả ba số): bản đồ có cửa, số khung trong tờ, số khung giữ ở bậc Thấp. */
const GATE = { map: "lac_ha", frames: 16, lowFrames: 2 };

/**
 * Bộ nhớ texture của thứ chỉ nạp ở MỘT bản đồ và được gỡ khi rời đi: kỳ cảnh (`ky-canh/<bản đồ>.png`, #2964, bậc Thấp không nạp), khu dân cư (`khu-dan-cu/`, #3175) và cửa bí cảnh (`cua/`, #2941).
 * Cùng bản đồ có nhiều thứ thì CỘNG. Hình đòn của quái (`mon-fx/`, #2942) lấy từ `MON_FX_MAPS_FILE`, mỗi bản đồ `{ low, full }` vì bậc Thấp chỉ nạp bộ khung rút gọn, NPC nhiều khung (`npc-dt/`, #3114, bậc Thấp không nạp) lấy từ `NPC_DT_MAPS_FILE`.
 * @param {string} assetsDir
 * @returns {Record<string, Record<string, number>>} bản đồ -> bậc -> byte
 */
export function mapOnlyBytes(assetsDir) {
  const out = {};
  const add = (mapId, low, full) => {
    const o = (out[mapId] ??= { low: 0, mid: 0, high: 0, ultra: 0 });
    o.low += low;
    for (const t of ["mid", "high", "ultra"]) o[t] += full;
  };
  const size = (file) => {
    const d = readPngDimensions(fs.readFileSync(file));
    return d ? d.width * d.height * 4 : 0;
  };
  const ky = path.join(assetsDir, "ky-canh");
  for (const f of fs.existsSync(ky) ? fs.readdirSync(ky) : [])
    if (f.endsWith(".png")) add(f.slice(0, -4).replace(/-tran$/, ""), 0, size(path.join(ky, f)));
  // khu dân cư: mọi bậc nạp tờ chính, từ bậc Vừa thêm tờ chuyển động
  const khu = path.join(assetsDir, "khu-dan-cu");
  for (const f of fs.existsSync(khu) ? fs.readdirSync(khu) : [])
    if (f.endsWith(".png")) {
      const b = size(path.join(khu, f));
      add(f.slice(0, -4).replace(/-dong$/, ""), f.endsWith("-dong.png") ? 0 : b, b);
    }
  const gate = path.join(assetsDir, "cua", "vt-07.png");
  if (fs.existsSync(gate)) add(GATE.map, (size(gate) * GATE.lowFrames) / GATE.frames, size(gate));
  const doc = (goi, bang) =>
    fs.existsSync(path.join(assetsDir, goi))
      ? Object.entries(JSON.parse(fs.readFileSync(bang, "utf8")))
      : [];
  for (const [mapId, b] of doc("mon-fx", MON_FX_MAPS_FILE)) add(mapId, b.low, b.full);
  for (const [mapId, b] of doc("npc-dt", NPC_DT_MAPS_FILE)) add(mapId, 0, b);
  return out;
}

/** Tờ hạt thời tiết (`gfx/weather-art/weather-sheet.ts`, #2901) nằm trong gói JS dạng nhúng, bậc Thấp không nạp; test canh bằng cỡ ảnh thật. */
export const WEATHER_ART_BYTES = 380 * 19 * 4;

/**
 * Sinh vật nền (#2901): bản đồ -> byte ở bậc Vừa trở lên. Hình nhúng trong gói JS nên đọc danh sách loài từ mã nguồn; lớp vẽ chỉ giữ hàng của loài có ở bản đồ đang đứng.
 * @returns {Record<string, number>}
 */
export function critterBytesByMap() {
  const src = fs.readFileSync(
    path.join(path.dirname(fileURLToPath(import.meta.url)), "../src/gfx/critters/critter-sheet.ts"),
    "utf8",
  );
  const [, w, h, cols] = /CRITTER_SHEET = \{ w: (\d+), h: (\d+), cols: (\d+)/.exec(src).map(Number);
  const out = {};
  for (const [, list] of src.matchAll(/maps: \[([^\]]*)\]/g))
    for (const [, id] of list.matchAll(/"([^"]+)"/g)) out[id] = (out[id] ?? 0) + w * h * cols * 4;
  return out;
}

/** Cộng byte của sinh vật nền vào bảng theo bản đồ (bậc Thấp không có). */
function withCritters(byMap) {
  const out = { ...byMap };
  for (const [id, b] of Object.entries(critterBytesByMap())) {
    const o = out[id] ?? { low: 0, mid: 0, high: 0, ultra: 0 };
    out[id] = { low: o.low, mid: o.mid + b, high: o.high + b, ultra: o.ultra + b };
  }
  return out;
}

/** Hình thế cục (`TO_HINH` ở `gfx/the-cuc/to-hinh.ts`; test canh): loại -> tờ [tên, số khung]. */
export const THE_CUC_TO = {
  huyet_nguyet: [
    ["sat-khi", 8],
    ["trang-nuoc", 8],
  ],
  le_hoi: [
    ["day-den", 8],
    ["thap-den", 8],
    ["trong-hoi", 8],
    ["co-hoi", 8],
    ["hoa-dang", 8],
    ["hoa-dang-vang", 8],
    ["hoa-dang-lam", 8],
    ["thien-dang", 8],
  ],
  thu_trieu: [
    ["phong-hoa-dai", 8],
    ["co-bao", 8],
    ["cu-ma", 1],
    ["dau-chan", 8],
  ],
};
/** Quầng đèn vẽ lúc chạy (`QUANG_CO` ở `gfx/the-cuc/do-bay.ts`), chỉ lễ hội, bậc Thấp không có. */
const THE_CUC_QUANG = 64 * 64 * 4;

/**
 * Bộ nhớ texture của thế cục (`assets/the-cuc/`, #3495) theo bản đồ: đọc bảng sự kiện `shared/src/the-cuc-data.ts`; mỗi lúc chỉ MỘT sự kiện nên lấy cái nặng nhất. Bậc Thấp giữ một khung mỗi tờ.
 * @param {string} assetsDir
 * @returns {Record<string, Record<string, number>>} bản đồ -> bậc -> byte
 */
export function theCucBytesByMap(assetsDir) {
  const src = fs.readFileSync(path.resolve(CLIENT_DIR, "../shared/src/the-cuc-data.ts"), "utf8");
  const out = {};
  for (const [, loai, mapId] of src.matchAll(/loai: "(\w+)",[^}]*?mapId: "(\w+)"/g)) {
    let low = 0;
    let full = 0;
    for (const [ten, khung] of THE_CUC_TO[loai] ?? []) {
      const p = path.join(assetsDir, "the-cuc", `${ten}.png`);
      const d = fs.existsSync(p) ? readPngDimensions(fs.readFileSync(p)) : null;
      if (!d) continue;
      full += d.width * d.height * 4;
      low += (d.width * d.height * 4) / khung;
    }
    if (full && loai === "le_hoi") full += THE_CUC_QUANG;
    const o = (out[mapId] ??= { low: 0, mid: 0, high: 0, ultra: 0 });
    o.low = Math.max(o.low, low);
    for (const t of ["mid", "high", "ultra"]) o[t] = Math.max(o[t], full);
  }
  return out;
}

/** Cộng hình thế cục vào bảng theo bản đồ. */
function withTheCuc(byMap, assetsDir) {
  const out = { ...byMap };
  for (const [id, b] of Object.entries(theCucBytesByMap(assetsDir))) {
    const o = out[id] ?? { low: 0, mid: 0, high: 0, ultra: 0 };
    out[id] = Object.fromEntries(Object.keys(o).map((t) => [t, o[t] + b[t]]));
  }
  return out;
}

/** Số hàng giữ trong bộ nhớ của từng quầng (`HALO_ART[].rows` ở `gfx/mark/mark-art.ts`; test canh); tờ không có ở đây giữ cả khung. */
export const MARK_ROWS = {
  "vt-10.png": 14,
  "vt-11.png": 18,
  "vt-12.png": 38,
  "vt-13.png": 49,
  "vt-14.png": 61,
};

/** Tờ nạp ở bậc Thấp (`marksToLoad` ở `gfx/mark/mark-art.ts`; test canh). */
export const LOW_TIER_MARKS = ["vt-08.png", "vt-09.png"];

/**
 * Bộ nhớ texture của hoa văn trận (`assets/fx-bac/`, #2842): ca xấu nhất là đủ mười hệ cùng nằm; CHỈ bậc Cao trở lên nạp (`TRAN_TIERS` ở `gfx/fx/aura.ts`).
 * @param {string} assetsDir
 * @returns {Record<string, number>}
 */
export function tranBytesByTier(assetsDir) {
  const dir = path.join(assetsDir, "fx-bac");
  let sum = 0;
  for (const f of fs.existsSync(dir) ? fs.readdirSync(dir) : []) {
    const d = f.endsWith(".png") ? readPngDimensions(fs.readFileSync(path.join(dir, f))) : null;
    if (d) sum += d.width * d.height * 4;
  }
  return { low: 0, mid: 0, high: sum, ultra: sum };
}

/** Mặc định khi `perf-budget.json` không khai `static.tranPhap`. Khớp `TRAN_TEP_BY_TIER` ở `client/src/gfx/tran-phap/tran-tep.ts` (test canh). */
export const DEFAULT_TRAN_PHAP_LIMITS = {
  byTier: {
    low: { khung: false, tran: 1 },
    mid: { khung: false, tran: 1 },
    high: { khung: true, tran: 3 },
    ultra: { khung: true, tran: 3 },
  },
};

/**
 * Bộ nhớ texture của ảnh khe nứt vùng báo đòn (`assets/bao-truoc/`, #2942): `WorldScene` chỉ gọi `loadWarnArt` từ bậc Vừa trở lên (test canh).
 * @param {string} assetsDir
 * @returns {Record<string, number>}
 */
export function warnArtBytesByTier(assetsDir) {
  const b = maxSheetBytes(path.join(assetsDir, "bao-truoc"));
  return { low: 0, mid: b, high: b, ultra: b };
}

/**
 * Bộ nhớ texture ca xấu nhất của trận pháp (`assets/fx-tran/`, #3508): tờ vật dựng dùng chung + `tran` tờ lớp đất lớn nhất (`<loại>.png` đủ khung, `<loại>-1.png` một khung).
 * @param {string} assetsDir
 * @returns {Record<string, number>}
 */
export function tranPhapBytesByTier(assetsDir, limits = DEFAULT_TRAN_PHAP_LIMITS) {
  const dir = path.join(assetsDir, "fx-tran");
  let vat = 0;
  const to = { true: [], false: [] };
  for (const f of fs.existsSync(dir) ? fs.readdirSync(dir) : []) {
    const d = f.endsWith(".png") ? readPngDimensions(fs.readFileSync(path.join(dir, f))) : null;
    if (!d) continue;
    const b = d.width * d.height * 4;
    if (f === "vat.png") vat = b;
    else to[!f.endsWith("-1.png")].push(b);
  }
  return Object.fromEntries(
    Object.entries(limits.byTier).map(([t, { khung, tran }]) => {
      const lon = to[khung].sort((a, b) => b - a).slice(0, tran);
      return [t, lon.reduce((a, b) => a + b, vat)];
    }),
  );
}

/**
 * Bộ nhớ texture của dấu nhiệm vụ + quầng đồ rơi (`assets/dau/`, #2941): nạp cả bộ; bậc Vừa nửa số khung, bậc Thấp chỉ hai dấu, nửa số khung.
 * @param {string} assetsDir
 * @returns {Record<string, number>}
 */
export function markBytesByTier(assetsDir) {
  const dir = path.join(assetsDir, "dau");
  let all = 0;
  let low = 0;
  for (const f of fs.existsSync(dir) ? fs.readdirSync(dir) : []) {
    const d = f.endsWith(".png") ? readPngDimensions(fs.readFileSync(path.join(dir, f))) : null;
    if (!d) continue;
    all += d.width * (MARK_ROWS[f] ?? d.height) * 4;
    if (LOW_TIER_MARKS.includes(f)) low += d.width * d.height * 2;
  }
  return { low, mid: all / 2, high: all, ultra: all };
}

/** Bộ nhớ hình linh thú (#3504, `gfx/linh-thu/linh-thu-canh.ts`): mỗi loài một tờ, ca xấu nhất là các loài nặng nhất cùng lúc tới trần `TRAN_LOAI` của bậc; bậc Thấp và Vừa giữ 5 trong 12 khung mỗi hướng (`boCuc`; test canh). */
export const LINH_THU_MAX = { low: 4, mid: 6, high: 12, ultra: 18 };
export function linhThuBytesByTier(assetsDir) {
  const dir = path.join(assetsDir, "linh-thu");
  const to = (fs.existsSync(dir) ? fs.readdirSync(dir) : [])
    .filter((f) => f.endsWith(".png"))
    .map((f) => readPngDimensions(fs.readFileSync(path.join(dir, f))))
    .map((d) => (d ? d.width * d.height * 4 : 0))
    .sort((a, b) => b - a);
  const tong = (n) => to.slice(0, n).reduce((a, b) => a + b, 0);
  const { low, mid, high, ultra } = LINH_THU_MAX;
  return { low: (tong(low) * 5) / 12, mid: (tong(mid) * 5) / 12, high: tong(high), ultra: tong(ultra) }; // prettier-ignore
}

/** Số màu phi kiếm nằm cùng lúc trong VRAM (ca xấu nhất): khớp `MAX_COLORS` ở `gfx/avatar/fly-sword.ts` (`scripts/avatar-budget.test.ts` canh). */
export const FLY_SWORD_COLORS = 6;

/**
 * Mặc định khi `perf-budget.json` không khai `static.avatar`. Cỡ trang là trang của gói v2 (tám hướng, bật mặc định), số trang và trần kho phải khớp `AVATAR_V2_PAGE_COLS` / `AVATAR_V2_PAD` / `AVATAR_PAGE_LINES` /
 * `AVATAR_TIER_BUDGET` ở `gfx/avatar/avatar-system.ts` và `AVATAR_STORE_CAP_MB` ở `gfx/avatar/layer-store.ts` (`scripts/avatar-budget.test.ts` canh).
 */
export const DEFAULT_AVATAR_LIMITS = {
  decodedMaxMb: 32,
  storeCapMb: 24,
  pageW: 992,
  pageH: 544,
  pagesByTier: { low: 2, mid: 4, high: 8, ultra: 16 },
};

/** Tên nhóm tờ của gói bản 2 (`nhom` ở `anchors.json`; đuôi `-<nhóm>` của tên tệp tờ lưới khung): khớp `look-assets.ts` (`groupFileSuffix`), `goi-avatar-game.test.ts` canh khi gói có anchors bản 2. */
export const AVATAR_SHEET_GROUPS = ["chieu", "chieu_cao", "dot_pha", "ngu_kiem"];

/** "Ô" của một tờ lớp: mọi biến thể của cùng một lớp (body-nam / body-nu, outfit-<bộ>-<giới>, hair-<mã>-back...) chung một ô; một ngoại hình dùng MỖI ô đúng một tờ. */
function avatarSheetSlot(fileName) {
  const parts = path.basename(fileName, path.extname(fileName)).split("-");
  return parts[0] === "hair" ? `hair-${parts[parts.length - 1]}` : parts[0];
}

/**
 * Bộ nhớ của ngoại hình theo lớp (mục 81): hai phần KHÁC nhau.
 * - RAM: mọi tờ lớp dưới `assets/avatar/` giải mã ra điểm ảnh thô. Kho lớp (`layer-store.ts`) bỏ tờ dùng lâu nhất khi vượt `storeCapMb`, nên TRẦN RAM THỰC GIỮ là
 *   `min(cả gói, storeCapMb)` cộng một tờ đang giải mã dở (lớn nhất); cả gói có thể vượt `decodedMaxMb` (#2542), kho thì không. Một ngoại hình phải VỪA trong kho
 *   (`maxLookMb` = tờ lớn nhất của từng ô cộng lại <= `storeCapMb`), không thì kho tự bỏ tờ của người đang ghép. Thiếu `storeCapMb` thì kho coi như không có trần:
 *   cả gói phải vừa `decodedMaxMb` (cách tính cũ).
 * - VRAM: chỉ các trang ghép hàng được tải lên GPU, tối đa `pagesByTier` trang theo bậc.
 */
/**
 * Byte RAM thực giữ của MỘT tờ lớp đã giải mã, đúng cách kho tính (`client/src/gfx/avatar/indexed.ts`, `imageBytes` của `toStored`, #2580 / #3007): đổi được sang dạng CHỈ SỐ MÀU (mọi điểm
 * alpha 0 hoặc 255, <= 255 màu đặc) thì `w * h` byte chỉ số + 4 byte mỗi mục bảng màu (kể cả mục 0 không dùng); không đổi được (hoặc PNG không giải mã được ở đây) thì RGBA `w * h * 4`.
 * `cell` (`{ w, h }`, chỉ truyền cho tờ LƯỚI KHUNG: thân / hài / y phục / áo choàng / phụ kiện) thì kho còn cắt lề trống từng ô: mỗi ô chỉ giữ hộp bao phần đặc (`rộng x cao` byte) cộng
 * thư mục 12 byte mỗi ô (`toCropped`). `client/src/goi-avatar-game.test.ts` canh số này khớp `imageBytes(toStored(...))` trên gói thật.
 */
export function decodedSheetBytes(buf, dim, cell = null) {
  const rgba = dim.width * dim.height * 4;
  try {
    const { data } = decodePNG(buf);
    const seen = new Set();
    for (let i = 0; i < data.length; i += 4) {
      const a = data[i + 3];
      if (a === 0) continue;
      if (a !== 255) return rgba;
      seen.add((data[i] << 16) | (data[i + 1] << 8) | data[i + 2]);
      if (seen.size > 255) return rgba;
    }
    const pal = (seen.size + 1) * 4;
    const okCell = (n) => Number.isInteger(n) && n >= 1 && n <= 65535;
    if (!cell || !okCell(cell.w) || !okCell(cell.h)) return dim.width * dim.height + pal;
    const { width: w, height: h } = dim;
    const cols = Math.ceil(w / cell.w);
    const rows = Math.ceil(h / cell.h);
    let boxes = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x0 = c * cell.w;
        const y0 = r * cell.h;
        const x1 = Math.min(w, x0 + cell.w);
        const y1 = Math.min(h, y0 + cell.h);
        let minX = x1;
        let maxX = -1;
        let minY = y1;
        let maxY = -1;
        for (let y = y0; y < y1; y++) {
          for (let x = x0; x < x1; x++) {
            if (data[(y * w + x) * 4 + 3] === 0) continue;
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            maxY = y;
          }
        }
        if (maxX >= 0) boxes += (maxX - minX + 1) * (maxY - minY + 1);
      }
    }
    return boxes + pal + cols * rows * 12;
  } catch {
    return rgba;
  }
}

/** Nhớ kết quả theo NỘI DUNG tệp + ô khung: một tiến trình (test) gọi `checkAvatarMemory` nhiều lần trên cùng gói hàng trăm tờ, giải mã lại mỗi lần là quá hạn ở máy CI. */
const nhoByte = new Map();
function decodedSheetBytesNho(buf, dim, cell) {
  const k = `${crypto.createHash("sha1").update(buf).digest("hex")}|${cell ? `${cell.w}x${cell.h}` : ""}`;
  let n = nhoByte.get(k);
  if (n === undefined) nhoByte.set(k, (n = decodedSheetBytes(buf, dim, cell)));
  return n;
}

/** Ô khung của tờ lớp ở `file` (trong `.../avatar/<rộng>x<cao>/<tên>.png`) nếu là tờ LƯỚI KHUNG, không thì `null`: khớp `FRAME_GRID_LAYERS` + `cellOfSize` ở `indexed.ts` (`goi-avatar-game.test.ts` canh). */
export function avatarSheetCell(file) {
  const slot = avatarSheetSlot(file);
  if (!["body", "boots", "outfit", "cloak", "accessory"].includes(slot)) return null;
  const m = /^(\d{1,4})x(\d{1,4})$/.exec(path.basename(path.dirname(file)));
  if (!m) return null;
  const cell = { w: Number(m[1]), h: Number(m[2]) };
  return cell.w >= 1 && cell.h >= 1 ? cell : null;
}

export function checkAvatarMemory(
  assetsDir,
  limits = DEFAULT_AVATAR_LIMITS,
  goi = ["avatar", "avatar-v2"], // các gói cùng nằm trong game; gói phiên bản 2 (#2985) chỉ được chứa tờ lớp (`goi-avatar-v2-game.test.ts` canh)
) {
  let bytes = 0;
  let maxSheetBytes = 0;
  const maxBySlot = new Map();
  const byVariant = new Map();
  const walk = (dir) => {
    if (!fs.existsSync(dir)) return;
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, e.name);
      if (e.isDirectory()) walk(full);
      else {
        const ext = path.extname(e.name).toLowerCase();
        if (ext !== ".png" && ext !== ".webp") continue;
        const buf = fs.readFileSync(full);
        const dim = readImageDimensions(buf, ext);
        if (!dim) continue;
        const n =
          ext === ".png"
            ? decodedSheetBytesNho(buf, dim, avatarSheetCell(full))
            : dim.width * dim.height * 4;
        bytes += n;
        maxSheetBytes = Math.max(maxSheetBytes, n);
        // Gói bản 2 tách tờ lưới khung theo nhóm động tác (`<tờ>-chieu.png`, `<tờ>-chieu_cao.png`): một ngoại hình có thể nạp CẢ ba nhóm của cùng một tờ, nên bộ nhớ một biến thể = TỔNG các nhóm.
        const variant = path
          .basename(e.name, ext)
          .replace(new RegExp(`-(${AVATAR_SHEET_GROUPS.join("|")})$`), "");
        const slot = avatarSheetSlot(e.name);
        const k = `${path.dirname(full)}|${variant}`;
        const cur = byVariant.get(k) ?? { slot, bytes: 0 };
        cur.bytes += n;
        byVariant.set(k, cur);
      }
    }
  };
  for (const g of goi) walk(path.join(assetsDir, g));
  for (const { slot, bytes } of byVariant.values())
    maxBySlot.set(slot, Math.max(maxBySlot.get(slot) ?? 0, bytes));
  const MB = 1024 * 1024;
  const round2 = (n) => Number((n / MB).toFixed(2));
  const decodedMb = round2(bytes);
  const maxSheetMb = round2(maxSheetBytes);
  const maxLookMb = round2([...maxBySlot.values()].reduce((a, b) => a + b, 0));
  const hasCap = typeof limits.storeCapMb === "number";
  const retainedMb = hasCap
    ? bytes <= limits.storeCapMb * MB
      ? decodedMb
      : Number((limits.storeCapMb + maxSheetMb).toFixed(2))
    : decodedMb;
  const retainedOk = retainedMb <= limits.decodedMaxMb;
  const lookFits = !hasCap || maxLookMb <= limits.storeCapMb;
  const pageBytes = limits.pageW * limits.pageH * 4;
  const pageBytesByTier = Object.fromEntries(
    Object.entries(limits.pagesByTier).map(([tier, n]) => [tier, n * pageBytes]),
  );
  return {
    ok: retainedOk && lookFits,
    retainedOk,
    lookFits,
    decodedMb,
    decodedMaxMb: limits.decodedMaxMb,
    storeCapMb: hasCap ? limits.storeCapMb : null,
    retainedMb,
    maxSheetMb,
    maxLookMb,
    pageBytesByTier,
  };
}

/**
 * Tính kích thước đã nén hiệu dụng ("byte thật phải tải", THIET_KE_GIAO_DIEN_DO_HOA.md mục 10.1):
 * - Ảnh (.png, .webp, .jpg) và âm thanh (.ogg, .mp3): byte trên đĩa (định dạng vốn đã nén).
 * - Văn bản (.json, .svg, .txt, .csv, .xml, .css, .js): gzip level 9.
 * - Khác: kích thước đĩa.
 * @param {string} filePath
 * @returns {number} Số byte hiệu dụng
 */
export function calculateEffectiveFileSize(filePath) {
  const stat = fs.statSync(filePath);
  const ext = path.extname(filePath).toLowerCase();
  const uncompressedTextExts = new Set([
    ".json",
    ".svg",
    ".txt",
    ".csv",
    ".xml",
    ".css",
    ".js",
    ".html",
  ]);
  if (uncompressedTextExts.has(ext)) {
    const raw = fs.readFileSync(filePath);
    return zlib.gzipSync(raw, { level: 9 }).length;
  }
  return stat.size;
}

/** Các giới hạn khớp bộ nạp client (client/src/gfx/packs.ts) */
export const PACK_ID_RE = /^[a-z0-9_:.-]{1,64}$/i;
export const MAX_PACKS = 128;
export const MAX_FILES_PER_PACK = 512;
/** Trần mặc định của gói ảnh minh hoạ AI `art:*` (mỗi gói) và của MỖI ảnh trong đó, khi `perf-budget.json` thiếu `packs.art`. */
export const DEFAULT_ART_PACK_KB = 512;
export const DEFAULT_ART_FILE_KB = 60;
/** Trần mặc định của gói atlas hình tải theo nhu cầu `atlas:*` (mỗi gói), khi `perf-budget.json` thiếu `packs.atlas`. */
export const DEFAULT_ATLAS_PACK_KB = 256;
export const MAX_PATH_LENGTH = 200;

/**
 * Kiểm tra tính hợp lệ của đường dẫn tệp trong gói
 * @param {string} relPath
 * @returns {string | null} Lỗi phát hiện hoặc null nếu hợp lệ
 */
export function validatePackFilePath(relPath) {
  if (typeof relPath !== "string" || relPath.length === 0) {
    return "Đường dẫn tệp trong gói rỗng!";
  }
  if (relPath.length > MAX_PATH_LENGTH) {
    return `Đường dẫn tệp '${relPath}' dài ${relPath.length} ký tự, vượt quá giới hạn tối đa ${MAX_PATH_LENGTH} ký tự!`;
  }
  if (
    relPath.startsWith("/") ||
    relPath.includes("\\") ||
    relPath.includes("?") ||
    relPath.includes("#")
  ) {
    return `Đường dẫn tệp '${relPath}' chứa ký tự cấm (?, #, \\ hoặc bắt đầu bằng /)!`;
  }
  const segments = relPath.split("/");
  if (segments.some((seg) => seg === ".." || seg === "." || seg === "")) {
    return `Đường dẫn tệp '${relPath}' chứa đoạn không hợp lệ ('.' hoặc '..' hoặc '//')!`;
  }
  return null;
}

/**
 * Kiểm tra ngân sách cho các gói tải theo nhu cầu (M7.15, #516; THIET_KE_GIAO_DIEN_DO_HOA.md mục 10.1)
 * @param {{
 *   packsDir?: string,
 *   manifestPath?: string,
 *   budgetPacks?: any
 * }} [opts]
 * @returns {{
 *   ok: boolean,
 *   manifestFound: boolean,
 *   packs: Array<{ id: string, kind: string, mapId?: string, fileCount: number, rawKb: number, compressedKb: number, limitKb: number, vramBytes: number, vramMb: number, ok: boolean }>,
 *   errors: string[]
 * }}
 */
export function checkPacksBudget(opts = {}) {
  const packsDir = opts.packsDir || DEFAULT_PACKS_DIR;
  const manifestPath = opts.manifestPath || DEFAULT_MANIFEST_PATH;
  const budgetPacks = opts.budgetPacks;
  const errors = [];

  // Nếu không có cấu hình ngân sách packs: bỏ qua
  if (!budgetPacks) {
    return { ok: true, manifestFound: false, packs: [], errors: [] };
  }

  const manifestExists = fs.existsSync(manifestPath);
  const packsDirExists = fs.existsSync(packsDir);

  // Không có thư mục packs và không có manifest: hợp lệ (chưa có tài sản gói nào)
  if (!packsDirExists && !manifestExists) {
    return { ok: true, manifestFound: false, packs: [], errors: [] };
  }

  // Có thư mục packs nhưng không có manifest:
  if (packsDirExists && !manifestExists) {
    const diskFiles = collectFilesRecursively(packsDir);
    if (diskFiles.length === 0) {
      return { ok: true, manifestFound: false, packs: [], errors: [] };
    }
    errors.push(
      `Thư mục packs chứa ${diskFiles.length} tệp nhưng thiếu manifest.json! Hãy chạy 'npm run build:packs'.`,
    );
    return { ok: false, manifestFound: false, packs: [], errors };
  }

  // Đọc manifest
  let manifest;
  try {
    manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  } catch (err) {
    errors.push(`Lỗi đọc JSON manifest tại ${manifestPath}: ${err.message}`);
    return { ok: false, manifestFound: true, packs: [], errors };
  }

  if (!manifest || typeof manifest !== "object" || !Array.isArray(manifest.packs)) {
    errors.push(`Cấu trúc manifest tại ${manifestPath} không hợp lệ (thiếu mảng 'packs').`);
    return { ok: false, manifestFound: true, packs: [], errors };
  }

  // N1: Kiểm tra số lượng gói tối đa
  if (manifest.packs.length > MAX_PACKS) {
    errors.push(
      `Tổng số gói (${manifest.packs.length}) vượt quá giới hạn tối đa ${MAX_PACKS} gói mà client hỗ trợ!`,
    );
  }

  // 1. Kiểm tra tính toàn vẹn 2 chiều giữa đĩa và manifest (nếu thư mục packs tồn tại)
  if (packsDirExists) {
    const diskFilePaths = collectFilesRecursively(packsDir);
    const diskMap = new Map();
    for (const abs of diskFilePaths) {
      const rel = toPosixPath(path.relative(packsDir, abs));
      const stat = fs.statSync(abs);
      const sha256 = crypto
        .createHash("sha256")
        .update(fs.readFileSync(abs))
        .digest("hex")
        .toLowerCase();
      diskMap.set(rel, { abs, size: stat.size, sha256 });
    }

    const manifestMap = new Map();
    for (const p of manifest.packs) {
      if (Array.isArray(p.files)) {
        for (const f of p.files) {
          manifestMap.set(f.path, { file: f, packId: p.id });
        }
      }
    }

    // Mọi tệp trên đĩa phải có trong manifest (trừ âm thanh dạng tệp: danh mục riêng `tep.json`, `danh-muc.test.ts` đối chiếu từng tệp)
    for (const [rel] of diskMap) {
      if (!manifestMap.has(rel) && !AUDIO_DIRS.includes(rel.split("/")[0])) {
        errors.push(`Tệp trên đĩa '${rel}' không được khai báo trong manifest.json!`);
      }
    }

    // Mọi tệp trong manifest phải có trên đĩa và khớp kích thước / mã băm
    for (const [rel, { file, packId }] of manifestMap) {
      const onDisk = diskMap.get(rel);
      if (!onDisk) {
        errors.push(
          `Tệp '${rel}' trong gói '${packId}' được khai báo trong manifest nhưng không tồn tại trên đĩa!`,
        );
        continue;
      }
      if (onDisk.size !== file.bytes) {
        errors.push(
          `Tệp '${rel}' trong gói '${packId}' sai kích thước bytes: trên đĩa ${onDisk.size} != manifest ${file.bytes}`,
        );
      }
      if (onDisk.sha256 !== file.sha256.toLowerCase()) {
        errors.push(
          `Tệp '${rel}' trong gói '${packId}' sai mã băm SHA-256: trên đĩa ${onDisk.sha256} != manifest ${file.sha256}`,
        );
      }
    }
  }

  // 2. Tính toán dung lượng và so sánh với ngân sách từng gói
  const evaluatedPacks = [];
  const packMap = new Map();

  for (const p of manifest.packs) {
    // N1: Kiểm tra định dạng ID gói
    if (!PACK_ID_RE.test(p.id)) {
      errors.push(`Id gói '${p.id}' không hợp lệ! Phải khớp /^[a-z0-9_:.-]{1,64}$/i.`);
    }
    if (p.mapId && !PACK_ID_RE.test(p.mapId)) {
      errors.push(`mapId '${p.mapId}' trong gói '${p.id}' không hợp lệ!`);
    }

    let totalRawBytes = 0;
    let totalCompressedBytes = 0;
    let totalVramBytes = 0;

    if (!Array.isArray(p.files)) {
      errors.push(`Gói '${p.id}' thiếu mảng 'files'!`);
    } else {
      if (p.files.length > MAX_FILES_PER_PACK) {
        errors.push(
          `Gói '${p.id}' chứa ${p.files.length} tệp, vượt quá giới hạn tối đa ${MAX_FILES_PER_PACK} tệp/gói!`,
        );
      }

      for (const f of p.files) {
        // N1: Kiểm tra đường dẫn tệp trong gói
        const pathErr = validatePackFilePath(f.path);
        if (pathErr) {
          errors.push(`Gói '${p.id}': ${pathErr}`);
        }

        totalRawBytes += f.bytes || 0;
        let compBytes = f.bytes || 0;
        let fileVramBytes = 0;

        const ext = path.extname(f.path || "").toLowerCase();
        const isTexture = ext === ".png" || ext === ".webp";

        if (packsDirExists) {
          const abs = path.join(packsDir, f.path);
          if (fs.existsSync(abs)) {
            compBytes = calculateEffectiveFileSize(abs);
            if (isTexture) {
              const buf = fs.readFileSync(abs);
              const dim = readImageDimensions(buf, ext);
              if (dim && dim.width > 0 && dim.height > 0) {
                fileVramBytes = dim.width * dim.height * 4;
              }
            }
          }
        }

        // Hỗ trợ mock vramBytes trong unit test nếu không có file thật trên đĩa
        if (fileVramBytes === 0 && typeof f.vramBytes === "number") {
          fileVramBytes = f.vramBytes;
        }

        totalCompressedBytes += compBytes;
        totalVramBytes += fileVramBytes;
      }
    }

    const rawKb = Number((totalRawBytes / 1024).toFixed(2));
    const compressedKb = Number((totalCompressedBytes / 1024).toFixed(2));
    const vramMb = Number((totalVramBytes / (1024 * 1024)).toFixed(3));

    const packRecord = {
      id: p.id,
      kind: p.kind,
      ...(p.mapId ? { mapId: p.mapId } : {}),
      fileCount: Array.isArray(p.files) ? p.files.length : 0,
      rawBytes: totalRawBytes,
      rawKb,
      compressedBytes: totalCompressedBytes,
      compressedKb,
      vramBytes: totalVramBytes,
      vramMb,
      limitKb: 0,
      ok: true,
    };
    evaluatedPacks.push(packRecord);
    packMap.set(p.id, packRecord);
  }

  // Đánh giá hạn mức cho từng gói
  for (const p of evaluatedPacks) {
    let limitKb;
    if (p.kind === "core") {
      limitKb = budgetPacks.core?.maxKb ?? 2048;
    } else if (p.kind === "map") {
      limitKb = budgetPacks.map?.maxKb ?? 2048;
    } else if (p.kind === "icons") {
      limitKb = budgetPacks.icons?.maxKb ?? 3072;
    } else if (p.kind === "audio") {
      limitKb = budgetPacks.audio?.maxKb ?? 5120;
    } else if (p.kind === "art") {
      limitKb = budgetPacks.art?.maxKb ?? DEFAULT_ART_PACK_KB;
    } else if (p.kind === "atlas") {
      limitKb = budgetPacks.atlas?.maxKb ?? DEFAULT_ATLAS_PACK_KB;
    } else if (p.kind === "hd") {
      const maxFactor = budgetPacks.hdMaxFactor ?? 3;
      // Tìm gói thường tương ứng (hd:core -> core, hd:map:hac_phong -> map:hac_phong)
      let baseId = p.id.replace(/^hd:/, "");
      const basePack = packMap.get(baseId);
      if (basePack) {
        limitKb = Number((basePack.compressedKb * maxFactor).toFixed(2));
      } else {
        const baseLimit = baseId.startsWith("map:")
          ? (budgetPacks.map?.maxKb ?? 2048)
          : (budgetPacks.core?.maxKb ?? 2048);
        limitKb = baseLimit * maxFactor;
      }
    } else {
      limitKb = budgetPacks.core?.maxKb ?? 2048;
    }

    p.limitKb = limitKb;
    if (p.compressedKb > limitKb) {
      p.ok = false;
      errors.push(
        `Gói '${p.id}' (${p.compressedKb} KB đã nén) vượt ngân sách cho phép (${limitKb} KB)!`,
      );
    }
  }

  // Gói ảnh minh hoạ AI: MỖI ảnh cũng có trần riêng (một ảnh phình to làm chậm lần mở bảng đầu tiên dù cả gói còn trong trần)
  const artFileKb = budgetPacks.art?.maxFileKb ?? DEFAULT_ART_FILE_KB;
  for (const p of manifest.packs) {
    if (p.kind !== "art" || !Array.isArray(p.files)) continue;
    for (const f of p.files) {
      const kb = Number(((f.bytes || 0) / 1024).toFixed(2));
      if (kb > artFileKb)
        errors.push(
          `Ảnh '${f.path}' trong gói '${p.id}' (${kb} KB) vượt trần mỗi ảnh ${artFileKb} KB!`,
        );
    }
  }

  return {
    ok: errors.length === 0,
    manifestFound: true,
    packs: evaluatedPacks,
    errors,
  };
}

/** Thư mục âm thanh dưới `packs/`: nhạc, môi trường, tiếng ngắn. */
export const AUDIO_DIRS = ["nhac", "moi-truong", "tieng"];

/**
 * Ngân sách ÂM THANH (QUYET_DINH_M3 mục 111.6): nhạc / môi trường tải theo bản đồ nên trần tính trên MỖI tệp, tiếng ngắn (`tieng/`) tải chung một lượt nên trần tính trên TỔNG.
 * Ba thư mục này không phải gói (`parsePackDir` trả null): client tải thẳng theo `client/src/am-thanh/tep.json`.
 * @returns {{ ok: boolean, coreKb: number, files: Array<{ file: string, kb: number }>, errors: string[] }}
 */
export function checkAudioBudget({
  packsDir = path.join(CLIENT_DIR, "public/packs"),
  limits = {},
} = {}) {
  const { trackMaxKb = 2048, coreMaxKb = 1024 } = limits;
  const scan = (dir) => {
    const root = path.join(packsDir, dir);
    if (!fs.existsSync(root)) return [];
    return fs
      .readdirSync(root, { recursive: true, withFileTypes: true })
      .filter((e) => e.isFile())
      .map((e) => {
        const p = path.join(e.parentPath, e.name);
        return {
          file: path.relative(packsDir, p),
          kb: Number((fs.statSync(p).size / 1024).toFixed(1)),
        };
      });
  };
  const tracks = [...scan("nhac"), ...scan("moi-truong")];
  const core = scan("tieng");
  const coreKb = Number(core.reduce((a, f) => a + f.kb, 0).toFixed(1));
  const errors = tracks
    .filter((f) => f.kb > trackMaxKb)
    .map((f) => `Bản nhạc '${f.file}' (${f.kb} KB) vượt trần mỗi bản ${trackMaxKb} KB!`);
  if (coreKb > coreMaxKb)
    errors.push(`Gói tiếng 'tieng/' (${coreKb} KB) vượt ngân sách ${coreMaxKb} KB!`);
  return { ok: errors.length === 0, coreKb, files: [...tracks, ...core], errors };
}

/** Danh sách gói quái nhiều khung (tệp sinh bởi `quai-khung/dong-goi.ts`, client đọc cùng tệp này qua `MOTION_PACKS`). */
export const MOTION_PACK_LIST_FILE = path.resolve(CLIENT_DIR, "src/gfx/anim/mon-motion-packs.json");

/** Gói khung tĩnh chỉ bậc Thấp nạp, gỡ khi sang bản đồ khác (#3720; client đọc cùng tệp qua `LOW_ATLAS_PACKS`). */
export const LOW_PACK_LIST_FILE = path.resolve(CLIENT_DIR, "src/gfx/mon-low-packs.json");

/** @returns {Array<{ name: string, maps: string[], kinds: string[] }>} rỗng khi tệp chưa có */
export function readMotionPackList(file = MOTION_PACK_LIST_FILE) {
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : [];
}

/**
 * Bản đồ cần từng gói atlas quái vẽ riêng. Bản sao của `MONSTER_ATLAS_PACKS` (`client/src/gfx/atlas-overlay.ts`; script này chạy bằng node thuần nên không import được tệp đó),
 * `check-perf-budget.test.ts` canh hai bên khớp. Client gỡ gói khi sang bản đồ không cần nó (`releaseMonsterPacks`). `maps` rỗng hoặc gói vắng ở đây thì tính vào MỌI bản đồ.
 */
export const MONSTER_ATLAS_MAPS = [
  { name: "hoa_than", maps: ["lang_hoang", "uy_van"] },
  { name: "luyen_hu", maps: ["trieu_khu"] },
  { name: "hop_the", maps: ["u_hon_dien"] },
  { name: "dai_thua", maps: ["kiem_trach"] },
  { name: "do_kiep", maps: ["thien_mon_ha"] },
  { name: "han_giao", maps: ["han_giao_linh"] },
  { name: "han_giao_trum", maps: ["han_giao_linh"] },
  { name: "me_hat", maps: ["me_hat_hoang"] },
];

/**
 * Bộ nhớ texture của gói quái nhiều khung ở TỪNG bản đồ: client gỡ gói của bản đồ cũ khi sang bản đồ khác (`motionPacksToRelease`, A chốt #2744) nên không cộng dồn mọi bản đồ.
 * Cộng NGUYÊN GÓI (texture nạp theo gói). Gói không khai bản đồ nào thì không biết lúc nào gỡ: vào `always`.
 * @returns {{ always: number, byMap: Map<string, number>, ids: Set<string> }}
 */
export function motionVramByMap(packs, motionPacks) {
  const vram = new Map(packs.map((p) => [p.id, p.vramBytes || 0]));
  const byMap = new Map();
  let always = 0;
  const ids = new Set();
  for (const m of motionPacks) {
    const id = `atlas:${m.name}`;
    ids.add(id);
    const v = vram.get(id) ?? 0;
    if (m.maps.length === 0) always += v;
    for (const mapId of new Set(m.maps)) byMap.set(mapId, (byMap.get(mapId) ?? 0) + v);
  }
  return { always, byMap, ids };
}

/**
 * Kiểm tra bộ nhớ texture ca xấu nhất lúc chạy (Worst-case Texture Memory) theo từng bậc đồ hoạ. Tính tổng ở TỪNG bản đồ rồi lấy bản đồ nặng nhất (A chốt 25/12, #2941),
 * vì gói cảnh, gói quái nhiều khung, kỳ cảnh và cửa bí cảnh của bản đồ cũ đều được gỡ khi sang bản đồ khác:
 * - Mọi bản đồ đều cộng: texture tĩnh + core + icons + gói atlas không theo bản đồ (thân, áo) + `tierExtraBytes`
 * - Riêng bản đồ: gói cảnh + gói quái nhiều khung (bậc Thấp không nạp, `motionTierAllowed`; thay bằng gói khung tĩnh `lowPacks`) + atlas quái vẽ riêng (mọi bậc) + `mapExtraBytes`
 * - Bản đồ không có gói cảnh riêng (đấu trường, vùng ẩn mượn hình vùng khác) thì tính gói cảnh LỚN NHẤT
 * - Bậc Rất cao (ultra) dùng `hd:*` khi có
 * @param {{
 *   staticTextureBytes: number,
 *   packs: Array<{ id: string, kind: string, mapId?: string, vramBytes?: number }>,
 *   tierLimits?: { low?: number, mid?: number, high?: number, ultra?: number },
 *   tierExtraBytes?: Record<string, number>,
 *   mapExtraBytes?: Record<string, Record<string, number>>,
 *   motionPacks?: Array<{ name: string, maps: string[] }>,
 *   monsterAtlases?: Array<{ name: string, maps: string[] }>,
 *   lowPacks?: Array<{ name: string, maps: string[] }>
 * }} params
 * @returns {{
 *   ok: boolean,
 *   tiers: Record<string, { tier: string, mapId: string | null, mapOnlyMb: number, staticMb: number, packMb: number, totalMb: number, limitMb: number, ok: boolean }>,
 *   errors: string[]
 * }}
 */
export function checkWorstCaseTextureMemoryByTier({
  staticTextureBytes = 0,
  packs = [],
  tierLimits = { low: 48, mid: 80, high: 256, ultra: 512 },
  tierExtraBytes = {},
  mapExtraBytes = {},
  motionPacks = [],
  monsterAtlases = [],
  lowPacks = [],
}) {
  const packMap = new Map();
  for (const p of packs) {
    packMap.set(p.id, p);
  }

  const corePack = packMap.get("core");
  const iconsPack = packMap.get("icons");
  const mapPacks = packs.filter((p) => p.kind === "map");
  const mapPackOf = new Map(mapPacks.map((p) => [p.mapId ?? p.id.replace(/^map:/, ""), p]));

  // Gói atlas không gắn với bản đồ nào (thân, áo) KHÔNG gỡ: ca xấu nhất cộng cả tổng. Atlas quái vẽ riêng gỡ theo bản đồ như gói nhiều khung, nhưng nạp ở MỌI bậc
  const motion = motionVramByMap(packs, motionPacks);
  const monster = motionVramByMap(packs, monsterAtlases);
  const low = motionVramByMap(packs, lowPacks);
  const atlasVram = packs
    .filter((p) => p.kind === "atlas" && ![motion, monster, low].some((m) => m.ids.has(p.id)))
    .reduce((sum, p) => sum + (p.vramBytes || 0), monster.always);

  // Bậc Rất cao: dùng bản HD nếu có
  const vramOf = (pack, ultra) =>
    ((ultra ? packMap.get(`hd:${pack?.id}`)?.vramBytes : undefined) ?? pack?.vramBytes) || 0;

  const mapIds = new Set([
    ...mapPackOf.keys(),
    ...motion.byMap.keys(),
    ...monster.byMap.keys(),
    ...low.byMap.keys(),
    ...Object.keys(mapExtraBytes),
  ]);
  /** Bản đồ nặng nhất ở `tier`: gói (cảnh + quái) và phần riêng của bản đồ. */
  const heaviest = (tier) => {
    const ultra = tier === "ultra";
    const maxMap = Math.max(0, ...mapPacks.map((p) => vramOf(p, ultra)));
    let best = { mapId: null, pack: maxMap, extra: 0 };
    let bestSum = -1;
    for (const mapId of mapIds) {
      const own = mapPackOf.get(mapId);
      const pack =
        (own ? vramOf(own, ultra) : maxMap) +
        (monster.byMap.get(mapId) ?? 0) +
        ((tier === "low" ? low : motion).byMap.get(mapId) ?? 0);
      const extra = mapExtraBytes[mapId]?.[tier] ?? 0;
      if (pack + extra > bestSum) {
        bestSum = pack + extra;
        best = { mapId, pack, extra };
      }
    }
    return best;
  };

  const results = {};
  const tiers = ["low", "mid", "high", "ultra"];
  const errors = [];

  for (const tier of tiers) {
    const ultra = tier === "ultra";
    const map = heaviest(tier);
    const packVram =
      vramOf(corePack, ultra) +
      vramOf(iconsPack, ultra) +
      atlasVram +
      (tier === "low" ? low : motion).always +
      map.pack;
    const totalBytes = staticTextureBytes + packVram + map.extra + (tierExtraBytes[tier] ?? 0);
    const totalMb = Number((totalBytes / (1024 * 1024)).toFixed(2));
    const limitMb = tierLimits[tier] ?? (tier === "ultra" ? 512 : 48);
    const ok = totalMb <= limitMb;
    if (!ok) {
      errors.push(
        `Bộ nhớ texture ca xấu nhất ở bậc ${tier} (${totalMb} MB${map.mapId ? `, bản đồ ${map.mapId}` : ""}) vượt ngân sách ${limitMb} MB!`,
      );
    }
    results[tier] = {
      tier,
      mapId: map.mapId,
      mapOnlyMb: Number((map.extra / (1024 * 1024)).toFixed(2)),
      staticMb: Number((staticTextureBytes / (1024 * 1024)).toFixed(2)),
      packMb: Number((packVram / (1024 * 1024)).toFixed(2)),
      totalMb,
      limitMb,
      ok,
    };
  }

  return {
    ok: errors.length === 0,
    tiers: results,
    errors,
  };
}

/**
 * Byte texture phát sinh lúc chạy theo bậc: trang ghép ngoại hình + các mảnh nền bản đồ tự nhiên (`static.ground.maxMbByTier`, mục 100).
 * @param {Record<string, number>} pageBytesByTier
 * @param {Record<string, number>} [groundMbByTier]
 * @returns {Record<string, number>}
 */
export function runtimeTextureBytesByTier(pageBytesByTier, groundMbByTier = {}) {
  const out = {};
  for (const tier of ["low", "mid", "high", "ultra"])
    out[tier] = (pageBytesByTier[tier] ?? 0) + (groundMbByTier[tier] ?? 0) * 1024 * 1024;
  return out;
}

/**
 * Kiểm tra toàn bộ ngân sách tĩnh so với perf-budget.json
 * @param {{ budgetPath?: string, distDir?: string, assetsDir?: string, packsDir?: string, manifestPath?: string, motionListPath?: string }} [opts]
 * @returns {{ ok: boolean, bundle: any, totalJs: any, atlas: any, texture: any, packs: any, worstCaseTexture: any, errors: string[], warnings: string[] }}
 */
export function checkPerfBudget(opts = {}) {
  const budgetPath = opts.budgetPath || BUDGET_FILE;
  const distDir = opts.distDir || DIST_DIR;
  const assetsDir = opts.assetsDir || ASSETS_DIR;
  const packsDir = opts.packsDir || DEFAULT_PACKS_DIR;
  const manifestPath = opts.manifestPath || DEFAULT_MANIFEST_PATH;
  const motionListPath = opts.motionListPath || MOTION_PACK_LIST_FILE;
  const aiDir = opts.aiDir || path.join(assetsDir, "ai");

  if (!fs.existsSync(budgetPath)) {
    throw new Error(`Tệp cấu hình ngân sách không tồn tại: ${budgetPath}`);
  }

  const budget = JSON.parse(fs.readFileSync(budgetPath, "utf-8"));
  const errors = [];

  // 1. Kiểm tra gói KHỞI ĐỘNG (`startupGzipKb`; khoá cũ `bundleGzipKb` vẫn đọc được) và TỔNG JS (`totalJsGzipKb`, tuỳ chọn)
  const bundle = checkBundleGzip(
    distDir,
    budget.static.startupGzipKb ?? budget.static.bundleGzipKb,
  );
  if (!bundle.ok) {
    errors.push(
      `Gói JS khởi động (${bundle.file}) nén gzip ${bundle.gzipKb} KB vượt ngân sách ${bundle.limitKb} KB!`,
    );
  }
  const totalJs =
    typeof budget.static.totalJsGzipKb === "number"
      ? checkTotalJsGzip(
          distDir,
          budget.static.totalJsGzipKb,
          budget.static.mapFilesGzipKb,
          budget.static.lazyUiGzipKb,
          budget.static.totalJsWarnKb,
          budget.static.lazyOnDemand,
        )
      : null;
  if (totalJs && !totalJs.ok) {
    errors.push(
      `Tổng JS (${totalJs.files.length} tệp) nén gzip ${totalJs.gzipKb} KB vượt ngân sách ${totalJs.limitKb} KB!`,
    );
  }
  if (totalJs?.mapFiles && !totalJs.mapFiles.ok) {
    errors.push(
      `Dữ liệu bản đồ (${totalJs.mapFiles.files.map((f) => f.file).join(", ")}) nén gzip ${totalJs.mapFiles.gzipKb} KB vượt ngân sách riêng ${totalJs.mapFiles.limitKb} KB!`,
    );
  }
  if (totalJs?.lazyUi && !totalJs.lazyUi.ok) {
    errors.push(
      `Chunk UI nạp lười (${totalJs.lazyUi.files.map((f) => f.file).join(", ")}) nén gzip ${totalJs.lazyUi.gzipKb} KB vượt ngân sách riêng ${totalJs.lazyUi.limitKb} KB!`,
    );
  }
  for (const c of totalJs?.onDemand ?? []) {
    if (!c.ok)
      errors.push(
        `Chunk UI theo nhu cầu ${c.name} (${c.files.map((f) => f.file).join(", ")}) nén gzip ${c.gzipKb} KB vượt ngân sách riêng ${c.limitKb} KB!`,
      );
  }
  const warnings = [
    totalJs?.warning,
    totalJs?.lazyUi?.warning,
    ...(totalJs?.onDemand ?? []).map((c) => c.warning),
    totalJs?.nearLimit,
  ].filter(Boolean);

  // 2. Kiểm tra Atlas + Tileset
  const atlas = checkAtlasTileset(assetsDir, budget.static.atlasTilesetKb);
  if (!atlas.ok) {
    errors.push(
      `Tổng dung lượng atlas + tileset ${atlas.totalKb} KB vượt ngân sách ${atlas.limitKb} KB!`,
    );
  }

  // 2b. Ảnh do AI sinh: trần mỗi ảnh + tổng (M7.12 #513). Ngân sách thiếu khai báo thì dùng trần mặc định (không lặng lẽ bỏ kiểm tra).
  const aiLimits = budget.static.aiAssets ?? DEFAULT_AI_LIMITS;
  const aiAssets = checkAiAssets(aiDir, aiLimits);
  errors.push(...aiAssets.errors);

  // 3. Kiểm tra Texture Memory tĩnh (so với bậc Thấp)
  const texture = calculateStaticTextureMemory(assetsDir);
  const textureLimitMb = budget.static.textureMemoryMb.low;
  const textureOk = texture.totalMb <= textureLimitMb;
  if (!textureOk) {
    errors.push(
      `Tổng bộ nhớ texture tĩnh ${texture.totalMb} MB vượt ngân sách bậc Thấp ${textureLimitMb} MB!`,
    );
  }

  // 3b. Ngoại hình theo lớp: trần RAM cho tờ đã giải mã; trang ghép (VRAM) cộng vào ca xấu nhất ở mục 5
  const avatar = checkAvatarMemory(assetsDir, budget.static.avatar ?? DEFAULT_AVATAR_LIMITS);
  const huFx = checkHuFxMemory(assetsDir, budget.static.huFx ?? DEFAULT_HU_FX_LIMITS);
  const trFx = checkTrFxMemory(assetsDir, budget.static.trFx ?? DEFAULT_TR_FX_LIMITS);
  const ctFx = checkCtFxMemory(assetsDir, budget.static.ctFx ?? DEFAULT_CT_FX_LIMITS);
  if (!avatar.retainedOk) {
    errors.push(
      avatar.storeCapMb === null
        ? `Tờ lớp ngoại hình giải mã ${avatar.decodedMb} MB vượt ngân sách RAM ${avatar.decodedMaxMb} MB (kho lớp chưa khai trần \`storeCapMb\`)!`
        : `RAM thực giữ của kho tờ lớp ngoại hình ${avatar.retainedMb} MB (trần kho ${avatar.storeCapMb} MB + một tờ ${avatar.maxSheetMb} MB đang giải mã) vượt ngân sách RAM ${avatar.decodedMaxMb} MB!`,
    );
  }
  if (!avatar.lookFits) {
    errors.push(
      `Một ngoại hình dùng tới ${avatar.maxLookMb} MB tờ lớp (tờ lớn nhất của mỗi ô cộng lại), vượt trần kho \`storeCapMb\` ${avatar.storeCapMb} MB: kho sẽ bỏ tờ của chính người đang ghép!`,
    );
  }

  // 4. Kiểm tra Packs (M7.15, #516)
  const packs = checkPacksBudget({
    packsDir,
    manifestPath,
    budgetPacks: budget.packs,
  });
  if (!packs.ok) {
    errors.push(...packs.errors);
  }

  // 4b. Âm thanh dạng tệp (mục 111.6)
  const audio = checkAudioBudget({ packsDir, limits: budget.packs?.sound });
  errors.push(...audio.errors);

  // 5. Kiểm tra Bộ nhớ texture ca xấu nhất theo từng bậc (M7.15, N3)
  const staticLimits = budget.static?.textureMemoryMb || {};
  const runtimeTiers = budget.runtime?.tiers || {};
  const tierLimits = {
    low: staticLimits.low ?? runtimeTiers.low?.maxTextureMemoryMb ?? 48,
    mid: staticLimits.mid ?? runtimeTiers.mid?.maxTextureMemoryMb ?? 80,
    high: staticLimits.high ?? runtimeTiers.high?.maxTextureMemoryMb ?? 256,
    ultra: staticLimits.ultra ?? runtimeTiers.ultra?.maxTextureMemoryMb ?? 512,
  };
  const groundMbByTier = budget.static.ground?.maxMbByTier ?? {};
  const portal = portalBytesByTier(assetsDir);
  const tru = dichChuyenBytesByTier(assetsDir);
  const mark = markBytesByTier(assetsDir);
  const linhThu = linhThuBytesByTier(assetsDir);
  const warnArt = warnArtBytesByTier(assetsDir);
  const tran = tranBytesByTier(assetsDir);
  const tranPhap = tranPhapBytesByTier(assetsDir, budget.static.tranPhap);
  const moment = bossMomentBytesByTier(assetsDir);
  const kn = playerMomentBytesByTier(assetsDir);
  const worstCaseTexture = checkWorstCaseTextureMemoryByTier({
    staticTextureBytes: texture.totalBytes,
    packs: packs.packs,
    tierLimits,
    tierExtraBytes: runtimeTextureBytesByTier(
      Object.fromEntries(
        Object.keys({
          ...avatar.pageBytesByTier,
          ...huFx.bytesByTier,
          ...trFx.bytesByTier,
          ...ctFx.bytesByTier,
          ...portal,
          ...mark,
          ...tran,
        }).map((t) => [
          t,
          (avatar.pageBytesByTier[t] ?? 0) +
            (huFx.bytesByTier[t] ?? 0) +
            (trFx.bytesByTier[t] ?? 0) +
            (ctFx.bytesByTier[t] ?? 0) +
            (portal[t] ?? 0) +
            (tru[t] ?? 0) +
            (mark[t] ?? 0) +
            linhThu[t] +
            (warnArt[t] ?? 0) +
            (tran[t] ?? 0) +
            (tranPhap[t] ?? 0) +
            (moment[t] ?? 0) +
            (kn[t] ?? 0) +
            (t === "low" ? 0 : WEATHER_ART_BYTES),
        ]),
      ),
      groundMbByTier,
    ),
    mapExtraBytes: withTheCuc(withCritters(mapOnlyBytes(assetsDir)), assetsDir),
    motionPacks: readMotionPackList(motionListPath),
    monsterAtlases: MONSTER_ATLAS_MAPS,
    lowPacks: readMotionPackList(LOW_PACK_LIST_FILE),
  });
  if (!worstCaseTexture.ok) {
    errors.push(...worstCaseTexture.errors);
  }

  return {
    ok: errors.length === 0,
    bundle,
    totalJs,
    atlas,
    aiAssets,
    texture: { ...texture, limitMb: textureLimitMb, ok: textureOk },
    avatar,
    huFx,
    trFx,
    ctFx,
    portal,
    mark,
    warnArt,
    packs,
    groundMbByTier,
    worstCaseTexture,
    errors,
    warnings,
  };
}

// Chạy trực tiếp qua CLI
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log("=== KIỂM TRA NGÂN SÁCH HIỆU NĂNG TĨNH (PERFORMANCE BUDGET) ===");
  try {
    const res = checkPerfBudget();

    console.log(
      `\n1. Gói JS khởi động (gzip; Phaser + cảnh thế giới ở chunk tải sau màn đăng nhập):`,
    );
    console.log(
      `   ${res.bundle.ok ? "✓" : "✗"} Tệp: ${res.bundle.file} - ${res.bundle.gzipKb} KB / Ngân sách: <= ${res.bundle.limitKb} KB (Thô: ${(res.bundle.rawBytes / 1024).toFixed(2)} KB)`,
    );
    if (res.totalJs) {
      console.log(
        `   ${res.totalJs.ok ? "✓" : "✗"} Tổng JS (${res.totalJs.files.length} tệp${res.totalJs.mapFiles ? ", chưa tính dữ liệu bản đồ" : ""}${res.totalJs.lazyUi && res.totalJs.lazyUi.files.length ? ", chưa tính chunk UI nạp lười" : ""}${res.totalJs.onDemand?.some((c) => c.files.length) ? ", chưa tính chunk UI theo nhu cầu" : ""}) - ${res.totalJs.gzipKb} KB / Ngân sách: <= ${res.totalJs.limitKb} KB`,
      );
      if (res.totalJs.mapFiles) {
        const m = res.totalJs.mapFiles;
        console.log(
          `   ${m.ok ? "✓" : "✗"} Dữ liệu bản đồ (${m.files.length} tệp) - ${m.gzipKb} KB / Ngân sách riêng: <= ${m.limitKb} KB`,
        );
      }
      if (res.totalJs.lazyUi) {
        const u = res.totalJs.lazyUi;
        console.log(
          `   ${u.ok ? "✓" : "✗"} Chunk UI nạp lười (${u.files.length} tệp) - ${u.gzipKb} KB / Ngân sách riêng: <= ${u.limitKb} KB`,
        );
      }
      for (const c of res.totalJs.onDemand ?? []) {
        console.log(
          `   ${c.ok ? "✓" : "✗"} Chunk UI theo nhu cầu ${c.name} (${c.files.length} tệp) - ${c.gzipKb} KB / Ngân sách riêng: <= ${c.limitKb} KB`,
        );
      }
    }
    for (const w of res.warnings) {
      console.log(`   ⚠ ${w}`);
      // Trên CI: chú thích `::warning::` hiện vàng ở trang PR / tóm tắt lượt chạy (không làm đỏ), người review không phải đọc log
      if (process.env.GITHUB_ACTIONS === "true") console.log(`::warning title=Ngân sách JS::${w}`);
    }

    console.log(`\n2. Atlas & Tileset:`);
    for (const f of res.atlas.files) {
      console.log(`   - ${f.file}: ${f.kb} KB`);
    }
    console.log(
      `   ${res.atlas.ok ? "✓" : "✗"} Tổng: ${res.atlas.totalKb} KB / Ngân sách: <= ${res.atlas.limitKb} KB`,
    );

    console.log(`\n2b. Ảnh do AI sinh (assets/ai/):`);
    if (res.aiAssets.files.length === 0) {
      console.log(`   ✓ Chưa có ảnh AI nào (thư mục trống hoặc chưa tạo là hợp lệ).`);
    } else {
      for (const f of res.aiAssets.files) {
        console.log(
          `   ${f.over ? "✗" : "✓"} ${f.file}: ${f.kb} KB / Trần mỗi ảnh: <= ${res.aiAssets.limits.maxFileKb} KB`,
        );
      }
      console.log(
        `   ${res.aiAssets.totalKb <= res.aiAssets.limits.totalKb ? "✓" : "✗"} Tổng: ${res.aiAssets.totalKb} KB / Trần: <= ${res.aiAssets.limits.totalKb} KB`,
      );
    }

    console.log(`\n3. Bộ nhớ Texture tĩnh (VRAM RGBA):`);
    for (const it of res.texture.items) {
      console.log(`   - ${it.name} (${it.width}x${it.height}): ${it.mb} MB`);
    }
    console.log(
      `   ${res.texture.ok ? "✓" : "✗"} Tổng bộ nhớ texture: ${res.texture.totalMb} MB / Ngân sách bậc Thấp: <= ${res.texture.limitMb} MB`,
    );

    console.log(`\n3b. Tờ lớp ngoại hình (giải mã ra RAM, không phải VRAM):`);
    if (res.avatar.storeCapMb === null) {
      console.log(
        `   ${res.avatar.retainedOk ? "✓" : "✗"} Cả gói: ${res.avatar.decodedMb} MB / Ngân sách: <= ${res.avatar.decodedMaxMb} MB`,
      );
    } else {
      console.log(
        `   • Cả gói trên đĩa khi giải mã: ${res.avatar.decodedMb} MB (kho chỉ giữ tối đa trần kho)`,
      );
      console.log(
        `   ${res.avatar.retainedOk ? "✓" : "✗"} RAM thực giữ tối đa của kho: ${res.avatar.retainedMb} MB (trần kho ${res.avatar.storeCapMb} MB) / Ngân sách: <= ${res.avatar.decodedMaxMb} MB`,
      );
      console.log(
        `   ${res.avatar.lookFits ? "✓" : "✗"} Một ngoại hình dùng ${res.avatar.maxLookMb} MB / trần kho: <= ${res.avatar.storeCapMb} MB`,
      );
    }

    console.log(`\n3c. Tờ hình chiêu HU (tải lười, kho LRU theo bậc; ca xấu nhất cộng vào mục 5):`);
    console.log(
      `   • ${res.huFx.sheetCount} tờ, nếu nạp hết ${res.huFx.totalMb} MB RGBA (KHÔNG bao giờ nạp hết). Ca xấu nhất theo bậc: ${Object.entries(
        res.huFx.bytesByTier,
      )
        .map(([t, b]) => `${t} ${(b / 1048576).toFixed(2)} MB`)
        .join(", ")}`,
    );

    console.log(
      `\n3d. Dấu hiệu trạng thái TR (tải lười, kho theo bậc, Thấp không nạp; ca xấu nhất cộng vào mục 5):`,
    );
    console.log(
      `   • ${res.trFx.sheetCount} tờ, nếu nạp hết ${res.trFx.totalMb} MB RGBA. Ca xấu nhất theo bậc: ${Object.entries(
        res.trFx.bytesByTier,
      )
        .map(([t, b]) => `${t} ${(b / 1048576).toFixed(2)} MB`)
        .join(", ")}`,
    );

    console.log(
      `\n3e. Hình chiêu trùm CT (tải lười theo trùm đang đánh, kho LRU theo bậc, Thấp dùng tờ rút gọn; ca xấu nhất cộng vào mục 5):`,
    );
    console.log(
      `   • ${res.ctFx.sheetCount} tờ, nếu nạp hết ${res.ctFx.totalMb} MB RGBA. Ca xấu nhất theo bậc: ${Object.entries(
        res.ctFx.bytesByTier,
      )
        .map(([t, b]) => `${t} ${(b / 1048576).toFixed(2)} MB`)
        .join(", ")}`,
    );

    console.log(`\n4. Các gói tài nguyên tải theo nhu cầu (Packs):`);
    if (res.packs.packs.length === 0) {
      console.log(`   ✓ Chưa có gói tải nào trong client/public/packs/ (manifest rỗng là hợp lệ).`);
    } else {
      for (const p of res.packs.packs) {
        console.log(
          `   ${p.ok ? "✓" : "✗"} Gói ${p.id} (${p.kind}): ${p.compressedKb} KB / Ngân sách: <= ${p.limitKb} KB (${p.fileCount} tệp)`,
        );
      }
    }

    console.log(`\n5. Bộ nhớ Texture ca xấu nhất theo bậc đồ hoạ (Worst-case VRAM):`);
    for (const [tier, r] of Object.entries(res.worstCaseTexture.tiers)) {
      console.log(
        `   ${r.ok ? "✓" : "✗"} Bậc ${tier}: ${r.totalMb} MB ở ${r.mapId} (Tĩnh: ${r.staticMb} MB + Gói: ${r.packMb} MB + Trang ghép ngoại hình: ${((res.avatar.pageBytesByTier[tier] ?? 0) / 1048576).toFixed(2)} MB + Kho tờ chiêu HU: ${((res.huFx.bytesByTier[tier] ?? 0) / 1048576).toFixed(2)} MB + Dấu trạng thái TR: ${((res.trFx.bytesByTier[tier] ?? 0) / 1048576).toFixed(2)} MB + Hình chiêu trùm CT: ${((res.ctFx.bytesByTier[tier] ?? 0) / 1048576).toFixed(2)} MB + Cổng: ${((res.portal[tier] ?? 0) / 1048576).toFixed(2)} MB + Dấu, quầng: ${((res.mark[tier] ?? 0) / 1048576).toFixed(2)} MB + Khe nứt báo đòn: ${((res.warnArt[tier] ?? 0) / 1048576).toFixed(2)} MB + Kỳ cảnh, cửa bí cảnh, đòn quái, sinh vật: ${r.mapOnlyMb} MB + Nền tự nhiên: ${res.groundMbByTier[tier] ?? 0} MB) / Ngân sách: <= ${r.limitMb} MB`,
      );
    }

    if (!res.ok) {
      console.error("\n❌ PHÁT HIỆN VI PHẠM NGÂN SÁCH HIỆU NĂNG:");
      for (const err of res.errors) {
        console.error(`   - ${err}`);
      }
      process.exit(1);
    }

    console.log("\n🎉 TẤT CẢ CHỈ SỐ TÀI NGUYÊN ĐỀU NẰM TRONG NGÂN SÁCH AN TOÀN!");
  } catch (err) {
    console.error(`\n❌ Lỗi khi kiểm tra ngân sách: ${err.message}`);
    process.exit(1);
  }
}
