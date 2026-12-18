/* global console */
/**
 * Sinh `client/public/packs/map-<id>/scenery.json` từ `docs/canh-quan/<id>.md` (L1b, `docs/THIET_KE_CANH_DA_DANG.md` mục 12).
 *
 *   node client/scripts/dung-canh-quan.mjs            # sinh mọi bản đồ có md + gói, rồi cập nhật manifest gói
 *   node client/scripts/dung-canh-quan.mjs --check    # không ghi: đỏ (mã 1) nếu tệp trên đĩa lệch bản sinh
 *   node client/scripts/dung-canh-quan.mjs --only lac_ha
 *
 * Có `docs/art/tu-lam/canh-quan/to-<id>.json` (bảng khung tờ của Dev I) thì dùng khung thật cho loại có trong bảng (xem `canh-quan-md.mjs`); không có thì hình tạm như trước.
 * Chưa có md thật (README là khung): không làm gì, mã thoát 0. md có mà chưa có thư mục gói `map-<id>` (vd bí cảnh) thì BỎ QUA có báo (cảnh vẽ như hiện nay).
 * md sai khung / sai lược đồ thì ném lỗi gom đủ dòng (sửa md, đừng sửa tệp sinh bằng tay).
 */
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { buildSceneryJson, parseCanhQuanMd, stringifySceneryJson } from "./canh-quan-md.mjs";
import { DEFAULT_PACKS_DIR, writePacksManifest } from "./build-packs.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_DOCS_DIR = path.resolve(here, "../../docs/canh-quan");

/** Mọi id bản đồ có md (trừ README), theo thứ tự tên để kết quả không đổi giữa các máy. */
export function listCanhQuanIds(docsDir = DEFAULT_DOCS_DIR) {
  if (!fs.existsSync(docsDir)) return [];
  return fs
    .readdirSync(docsDir)
    .filter((f) => f.endsWith(".md") && f !== "README.md")
    .map((f) => f.slice(0, -3))
    .sort();
}

/**
 * Thư mục bảng khung tờ cảnh quan của Dev I (`to-<id>.json`) theo `docsDir`: cùng gốc `docs/` (`docs/canh-quan` -> `docs/art/tu-lam/canh-quan`), nên thư mục md TẠM của test
 * không bao giờ vô tình đọc bảng THẬT của repo.
 */
export const sheetDirOf = (docsDir = DEFAULT_DOCS_DIR) =>
  path.join(docsDir, "..", "art", "tu-lam", "canh-quan");

/** Bảng khung của `id` (đối tượng JSON) nếu có, không thì `null` (bản đồ chưa có tờ: dựng hình tạm như trước). Tệp có mà hỏng JSON thì ném lỗi, không im lặng bỏ. */
export function sheetFor(id, docsDir = DEFAULT_DOCS_DIR) {
  const file = path.join(sheetDirOf(docsDir), `to-${id}.json`);
  if (!fs.existsSync(file)) return null;
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (e) {
    throw new Error(
      `canh-quan ${id}: ${path.basename(file)} không phải JSON (${e instanceof Error ? e.message : String(e)})`,
      { cause: e },
    );
  }
}

/** Chuỗi `scenery.json` sinh cho `id` (đọc md thật trong `docsDir`, kèm bảng khung tờ nếu có). */
export function sceneryJsonFor(id, docsDir = DEFAULT_DOCS_DIR) {
  const md = fs.readFileSync(path.join(docsDir, `${id}.md`), "utf8");
  return stringifySceneryJson(buildSceneryJson(id, parseCanhQuanMd(md), sheetFor(id, docsDir)));
}

/**
 * Chạy một lượt. Trả `{ written, same, skipped, missing, drift }` (mảng id). `check` = không ghi: `drift` = tệp có mà LỆCH md (đỏ); `missing` = có md mà chưa sinh tệp (KHÔNG đỏ: PR của D / G chỉ có md, B sinh sau).
 */
export function run({
  docsDir = DEFAULT_DOCS_DIR,
  packsDir = DEFAULT_PACKS_DIR,
  check = false,
  only,
} = {}) {
  const out = { written: [], same: [], skipped: [], missing: [], drift: [] };
  for (const id of listCanhQuanIds(docsDir)) {
    if (only && id !== only) continue;
    const dir = path.join(packsDir, `map-${id}`);
    if (!fs.existsSync(dir)) {
      out.skipped.push(id);
      continue;
    }
    const want = sceneryJsonFor(id, docsDir);
    const file = path.join(dir, "scenery.json");
    const have = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null;
    if (have === want) out.same.push(id);
    else if (check && have === null) out.missing.push(id);
    else if (check) out.drift.push(id);
    else {
      fs.writeFileSync(file, want);
      out.written.push(id);
    }
  }
  if (!check && out.written.length > 0)
    writePacksManifest(packsDir, path.join(packsDir, "manifest.json"));
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const check = args.includes("--check");
  const oi = args.indexOf("--only");
  const only = oi >= 0 ? args[oi + 1] : undefined;
  try {
    const r = run({ check, only });
    console.log(
      `canh-quan: ghi ${r.written.length}, giữ nguyên ${r.same.length}, bỏ qua (chưa có gói) ${r.skipped.length}, chưa sinh ${r.missing.length}${
        r.drift.length ? `, LỆCH ${r.drift.join(", ")}` : ""
      }`,
    );
    if (r.skipped.length) console.log(`  bỏ qua: ${r.skipped.join(", ")}`);
    if (r.drift.length) {
      console.error("scenery.json lệch md: chạy `node client/scripts/dung-canh-quan.mjs`");
      process.exit(1);
    }
  } catch (e) {
    console.error(e instanceof Error ? e.message : String(e));
    process.exit(1);
  }
}
