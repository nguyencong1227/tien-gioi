/* global console */
/**
 * Sinh `client/public/packs/map-<id>/scenery.json` từ `docs/canh-quan/<id>.md` (L1b, `docs/THIET_KE_CANH_DA_DANG.md` mục 12).
 *
 *   node client/scripts/dung-canh-quan.mjs            # sinh mọi bản đồ có md + gói, rồi cập nhật manifest gói
 *   node client/scripts/dung-canh-quan.mjs --check    # không ghi: đỏ (mã 1) nếu tệp trên đĩa lệch bản sinh
 *   node client/scripts/dung-canh-quan.mjs --only lac_ha
 *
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

/** Chuỗi `scenery.json` sinh cho `id` (đọc md thật trong `docsDir`). */
export function sceneryJsonFor(id, docsDir = DEFAULT_DOCS_DIR) {
  const md = fs.readFileSync(path.join(docsDir, `${id}.md`), "utf8");
  return stringifySceneryJson(buildSceneryJson(id, parseCanhQuanMd(md)));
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
