// Gợi ý cập nhật `SCRIPT_COST_SEC` (shard-costs.ts) từ log CI của `e2e:all` (A, Refs #1577). LƯU Ý TÊN TỆP: KHÔNG đặt tên `e2e-*.ts` (`e2e-cdp-wait.test.ts` bắt mọi `server/scripts/e2e*.ts` phải import
// `launchChrome`) và tên script npm KHÔNG bắt đầu bằng `e2e:` (`e2e-all.ts` coi mọi `e2e:*` ở package.json là một kịch bản nightly).
//
// Vì sao có: hai PR liền (`e2e:sfx` 10 s, `e2e:lod` 14 s so với số đo CI 40 / 53 s) đặt chi phí ước sai vì phải đọc tay log CI. Công cụ này đọc các dòng `[i/n] e2e:<tên> ... ✓ XANH (<giây>s)` của một hay nhiều run
// (`gh api .../actions/jobs/<id>/logs`), lấy TRUNG VỊ theo từng kịch bản (chỉ lượt XANH / FLAKY có số đo thật), so với `SCRIPT_COST_SEC` rồi in các dòng nên sửa / thêm (lệch > 15 % VÀ >= 10 s, hoặc chưa có dòng).
//
//   npm run chi-phi-shard -w server -- <runId> [<runId>...]        # lấy log bằng `gh` (cần đăng nhập)
//   npm run chi-phi-shard -w server -- --tep log1.txt [log2.txt]   # hoặc đọc tệp log đã tải
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { SCRIPT_COST_SEC } from "./shard-costs";

export interface Row {
  script: string;
  sec: number;
  status: string;
}

/** Ngưỡng lệch tương đối và tuyệt đối (giây) để đề nghị sửa một dòng chi phí. */
export const REL_TOL = 0.15;
export const ABS_TOL_SEC = 10;

const LINE =
  /(?:^|[\s\]])(e2e(?::[a-z0-9-]+)?) \.\.\. (✓ XANH|⚠ FLAKY|❌ ĐỎ|⏭ BỎ QUA|[^(\n]*?)\s*\((\d+(?:\.\d+)?)s\)/;

/** Mọi dòng `e2e` hoặc `e2e:<tên> ... <trạng thái> (<giây>s)` của văn bản log (bỏ phần đầu dòng của log CI: giờ, tên job). */
export function parseRows(text: string): Row[] {
  const rows: Row[] = [];
  for (const line of text.split("\n")) {
    const m = LINE.exec(line);
    if (!m) continue;
    const sec = Number(m[3]);
    if (!Number.isFinite(sec) || sec < 0) continue;
    rows.push({ script: m[1]!, sec, status: m[2]!.trim() });
  }
  return rows;
}

const median = (xs: number[]): number => {
  const s = [...xs].sort((a, b) => a - b);
  const mid = s.length >> 1;
  return s.length % 2 ? s[mid]! : (s[mid - 1]! + s[mid]!) / 2;
};

/** Trung vị thời gian theo kịch bản; chỉ lượt có số đo thật (XANH / FLAKY, không phải ĐỎ / BỎ QUA: ĐỎ có thể chết sớm hoặc chạm hạn chờ). */
export function measuredMedians(rows: readonly Row[]): Map<string, { sec: number; n: number }> {
  const by = new Map<string, number[]>();
  for (const r of rows) {
    if (!/XANH|FLAKY/.test(r.status)) continue;
    const a = by.get(r.script) ?? [];
    a.push(r.sec);
    by.set(r.script, a);
  }
  return new Map([...by].map(([k, v]) => [k, { sec: median(v), n: v.length }]));
}

export interface Suggestion {
  script: string;
  current: number | null;
  measured: number;
  n: number;
  /** Giá trị đề nghị (làm tròn lên số nguyên giây). */
  suggest: number;
}

/** Những dòng nên sửa / thêm: chưa có trong bảng (`current` null) hoặc lệch > `REL_TOL` VÀ >= `ABS_TOL_SEC` giây; xếp theo độ lệch tuyệt đối giảm dần. */
export function suggestions(
  measured: ReadonlyMap<string, { sec: number; n: number }>,
  current: Readonly<Record<string, number>> = SCRIPT_COST_SEC,
): Suggestion[] {
  const out: Suggestion[] = [];
  for (const [script, { sec, n }] of measured) {
    const cur = Object.prototype.hasOwnProperty.call(current, script) ? current[script]! : null;
    const suggest = Math.ceil(sec);
    if (cur === null || (Math.abs(sec - cur) >= ABS_TOL_SEC && Math.abs(sec - cur) / cur > REL_TOL))
      out.push({ script, current: cur, measured: Math.round(sec * 10) / 10, n, suggest });
  }
  return out.sort(
    (a, b) => Math.abs(b.suggest - (b.current ?? 0)) - Math.abs(a.suggest - (a.current ?? 0)),
  );
}

export function format(list: readonly Suggestion[], scripts: number): string {
  if (list.length === 0)
    return `Đã đo ${scripts} kịch bản: không dòng nào lệch quá ngưỡng (${REL_TOL * 100} % và ${ABS_TOL_SEC} s).`;
  const lines = [
    `Đã đo ${scripts} kịch bản; ${list.length} dòng nên sửa / thêm ở server/scripts/shard-costs.ts:`,
  ];
  for (const s of list)
    lines.push(
      `  "${s.script}": ${s.suggest}, // ${s.current === null ? "CHƯA có dòng" : `đang ${s.current}`}; trung vị CI ${s.measured} s (${s.n} lượt)`,
    );
  return lines.join("\n");
}

/** Gọi `gh` và trả stdout (log job CI có thể vài MB). */
const gh = (args: string[]): string =>
  execFileSync("gh", args, { encoding: "utf8", maxBuffer: 512 * 1024 * 1024 });

/** Log của mọi job của một run: `gh run view --log` trả RỖNG với run `workflow_dispatch` nhiều job (đã gặp), nên đi đường `gh api .../jobs` + `.../jobs/<id>/logs`. */
function runLogs(id: string): string {
  const repo = gh(["repo", "view", "--json", "nameWithOwner", "-q", ".nameWithOwner"]).trim();
  const jobs = gh(["api", `repos/${repo}/actions/runs/${id}/jobs`, "-q", ".jobs[].id"])
    .split("\n")
    .filter((j) => /^\d+$/.test(j));
  let text = "";
  for (const j of jobs) text += gh(["api", `repos/${repo}/actions/jobs/${j}/logs`]) + "\n";
  return text;
}

function main(argv: string[]): void {
  let text = "";
  if (argv[0] === "--tep") {
    for (const f of argv.slice(1)) text += readFileSync(f, "utf8") + "\n";
  } else if (argv.length > 0) {
    for (const id of argv) {
      if (!/^\d+$/.test(id)) throw new Error(`runId không hợp lệ: ${id}`);
      text += runLogs(id);
    }
  } else {
    console.error("Dùng: chi-phi-shard <runId>...  |  chi-phi-shard --tep <log>...");
    process.exit(2);
  }
  const med = measuredMedians(parseRows(text));
  console.log(format(suggestions(med), med.size));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main(process.argv.slice(2));
