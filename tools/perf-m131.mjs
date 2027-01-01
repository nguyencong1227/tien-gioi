/* global console */
// Một lệnh duy nhất chạy lại trọn bộ mốc đo mục 131 điểm 6 (#3575):
//   1. Máy chủ 1 tiến trình Colyseus thật (20 bot x mọi bản đồ thường, cổng dev của C)
//   2. Máy giả lập điện thoại bậc Thấp ở Lạc Hà 20 bot (JS p95, draw call, VRAM texture, tải lần đầu)
//   3. Gộp JSON (`docs/perf-m131-baseline.json`) và cập nhật mục 2.1c trong `docs/HIEU_NANG_DI_DONG.md` khi có `--write`.
//
// Chạy:
//   npm run perf:m131
//   npm run perf:m131 -- --write [--bots 20] [--seconds 15] [--port 2587] [--skip-build]
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { formatM131Markdown } from "../client/scripts/m131-report.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, "..");
const DOC_PATH = path.join(REPO, "docs/HIEU_NANG_DI_DONG.md");
const JSON_PATH = path.join(REPO, "docs/perf-m131-baseline.json");
const START_MARKER = "<!-- PERF-M131:START -->";
const END_MARKER = "<!-- PERF-M131:END -->";

const args = process.argv.slice(2);
const wantWrite = args.includes("--write");
const skipBuild = args.includes("--skip-build");
const getArg = (k) => {
  const eq = args.find((a) => a.startsWith(`--${k}=`));
  if (eq) return eq.split("=")[1];
  const i = args.indexOf(`--${k}`);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : null;
};

const bots = getArg("bots");
const seconds = getArg("seconds");
const port = getArg("port");
const sampleMs = getArg("sample-ms");

const run = (cmd, argv, cwd = REPO) => {
  execFileSync(cmd, argv, { cwd, stdio: "inherit" });
};

let commit = "?";
try {
  commit = execFileSync("git", ["rev-parse", "--short", "HEAD"], {
    cwd: REPO,
    encoding: "utf8",
  }).trim();
} catch {
  // bỏ qua nếu không có git
}

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-m131-"));
const serverJson = path.join(tmpDir, "server.json");
const clientJson = path.join(tmpDir, "client.json");

try {
  if (!skipBuild || !fs.existsSync(path.join(REPO, "client/dist/index.html"))) {
    console.log(">>> Bước 0/2: Dựng client/dist...");
    run("npm", ["run", "build", "-w", "client"]);
  }

  console.log("\n>>> Bước 1/2: Đo tải máy chủ (20 bot x mọi bản đồ thường)...");
  const svArgs = ["tsx", "scripts/perf-m131-server.ts", "--json", serverJson];
  if (bots) svArgs.push("--bots", bots);
  if (seconds) svArgs.push("--seconds", seconds);
  if (port) svArgs.push("--port", port);
  run("npx", svArgs, path.join(REPO, "server"));

  console.log("\n>>> Bước 2/2: Đo điện thoại bậc Thấp ở Lạc Hà (20 bot)...");
  const clArgs = ["client/scripts/measure-m131-client.mjs", "--json", clientJson];
  if (sampleMs) clArgs.push("--sample-ms", sampleMs);
  run("node", clArgs);

  const report = {
    timestamp: new Date().toISOString(),
    commit,
    server: JSON.parse(fs.readFileSync(serverJson, "utf8")),
    client: JSON.parse(fs.readFileSync(clientJson, "utf8")),
  };
  const md = formatM131Markdown(report);
  console.log("\n=== BẢNG TỔNG HỢP MỐC ĐO MỤC 131 (#3575) ===\n");
  console.log(md);

  if (wantWrite) {
    fs.writeFileSync(JSON_PATH, JSON.stringify(report, null, 2) + "\n", "utf8");
    console.log(`\n- Đã ghi JSON: ${JSON_PATH}`);
    if (fs.existsSync(DOC_PATH)) {
      const doc = fs.readFileSync(DOC_PATH, "utf8");
      if (doc.includes(START_MARKER) && doc.includes(END_MARKER)) {
        const updated =
          doc.split(START_MARKER)[0] +
          START_MARKER +
          "\n" +
          md +
          "\n" +
          END_MARKER +
          doc.split(END_MARKER)[1];
        fs.writeFileSync(DOC_PATH, updated, "utf8");
        console.log(`- Đã cập nhật bảng vào: ${DOC_PATH}`);
      } else {
        console.warn(`- Không thấy cặp dấu ${START_MARKER} / ${END_MARKER} trong ${DOC_PATH}.`);
      }
    }
  } else {
    console.log(
      "\n(Chạy thử không ghi tệp. Dùng `npm run perf:m131 -- --write` để cập nhật JSON + tài liệu).",
    );
  }
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
