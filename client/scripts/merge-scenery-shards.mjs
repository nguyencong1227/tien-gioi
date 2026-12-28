/* global console, process */
/**
 * Gộp tệp JSON kết quả của các shard `perf-scenery` cho một bậc (#3374) thành một tệp `docs/perf-scenery-results.json`
 * đủ toàn bộ cặp (không cần `npm ci` / phụ thuộc ngoài).
 *
 * Dùng trong `.github/workflows/perf-scenery.yml`:
 *   node client/scripts/merge-scenery-shards.mjs --tier high --in-dir tmp-shards --out docs/perf-scenery-results.json [--only id1,id2]
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { mergeSceneryShardResults, sceneryPairScenarios } from "./scenery-perf.mjs";

const __filename = fileURLToPath(import.meta.url);

function argOf(args, flag) {
  const eq = args.find((a) => a.startsWith(`--${flag}=`));
  if (eq) return eq.slice(flag.length + 3);
  const i = args.indexOf(`--${flag}`);
  return i >= 0 && i + 1 < args.length ? args[i + 1] : null;
}

/** Tìm đệ quy mọi tệp `.json` trong thư mục `dir` (sắp xếp theo đường dẫn để tất định). */
export function collectJsonFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  const walk = (cur) => {
    for (const entry of fs.readdirSync(cur, { withFileTypes: true })) {
      const full = path.join(cur, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.isFile() && entry.name.endsWith(".json")) out.push(full);
    }
  };
  walk(dir);
  return out.sort();
}

if (process.argv[1] === __filename) {
  const args = process.argv.slice(2);
  const tier = argOf(args, "tier");
  const inDir = argOf(args, "in-dir");
  const outPath = argOf(args, "out") ?? "docs/perf-scenery-results.json";
  const onlyRaw = argOf(args, "only") ?? "";

  if (!tier || !inDir) {
    console.error("Thiếu --tier hoặc --in-dir.");
    process.exit(2);
  }

  const files = collectJsonFiles(inDir);
  if (files.length === 0) {
    console.error(`Không tìm thấy tệp JSON shard nào trong "${inDir}".`);
    process.exit(1);
  }

  const shardArrays = [];
  for (const f of files) {
    try {
      shardArrays.push(JSON.parse(fs.readFileSync(f, "utf8")));
    } catch (err) {
      console.error(`[merge-scenery-shards] Không đọc được JSON "${f}": ${err?.message ?? err}`);
      process.exit(1);
    }
  }
  const expectedIds = onlyRaw.trim()
    ? onlyRaw
        .split(",")
        .map((s) => s.trim())
        .filter((id) => id.includes(`-${tier}-`))
    : sceneryPairScenarios({ tiers: [tier] }).map((s) => s.id);
  if (expectedIds.length === 0) {
    console.error(`[merge-scenery-shards] Không có kịch bản kỳ vọng nào cho bậc "${tier}".`);
    process.exit(1);
  }

  const res = mergeSceneryShardResults({ shardArrays, expectedIds });
  if (!res.ok) {
    for (const e of res.errors) console.error(`[merge-scenery-shards] ${e}`);
    process.exit(1);
  }

  fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(res.merged, null, 2) + "\n", "utf8");
  console.log(
    `[merge-scenery-shards] Đã gộp ${files.length} shard -> ${res.merged.length} lượt (${expectedIds.length} kịch bản bậc ${tier}) vào ${outPath}.`,
  );
}
