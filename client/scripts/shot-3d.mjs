/* global console, setTimeout, clearTimeout, URL */
/**
 * Chụp ảnh BẢN THỬ 3D (`docs/THIET_KE_3D_BAN_THU.md`) bằng Chrome headless, không cần máy chủ game:
 *
 *   npm run build:3d -w client && npm run shot:3d -w client -- [--out <thư mục>] [--x <px> --y <px>]
 *
 * Phục vụ `client/dist-3d` ở một cổng trống trên 127.0.0.1, chụp hai khung 1280x720 và 390x844 (WebGL phần mềm nên chạy được trên máy không GPU / CI).
 * Ảnh ra `--out` (mặc định `/tmp/tg-3d-shots`): ảnh để xem / dán vào PR, KHÔNG commit vào repo.
 */
import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import process from "node:process";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { freePort } from "./free-port.mjs";

const DIST = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../dist-3d");
const arg = (name, def) => {
  const i = process.argv.indexOf(name);
  return i >= 0 ? process.argv[i + 1] : def;
};
const out = path.resolve(arg("--out", "/tmp/tg-3d-shots"));
const query = ["x", "y"]
  .filter((k) => arg(`--${k}`) !== undefined)
  .map((k) => `${k}=${encodeURIComponent(arg(`--${k}`))}`)
  .join("&");
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css" };

if (!fs.existsSync(path.join(DIST, "3d.html")))
  throw new Error("Chưa có client/dist-3d: chạy `npm run build:3d -w client` trước.");
fs.mkdirSync(out, { recursive: true });

const port = await freePort();
const server = http.createServer((req, res) => {
  const rel = decodeURIComponent(new URL(req.url, "http://x").pathname);
  const file = path.join(DIST, rel);
  // Chỉ phục vụ tệp nằm TRONG dist-3d
  if (!file.startsWith(DIST + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    res.writeHead(404).end();
    return;
  }
  res.writeHead(200, { "content-type": MIME[path.extname(file)] ?? "application/octet-stream" });
  fs.createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(port, "127.0.0.1", r));

let failed = false;
for (const [w, h] of [
  [1280, 720],
  [390, 844],
]) {
  const png = path.join(out, `3d-${w}x${h}.png`);
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), "tg-3d-shot-"));
  // `spawn` BẤT ĐỒNG BỘ: `spawnSync` chặn vòng sự kiện nên máy chủ tệp ở trên không trả lời được và Chrome treo tới hết hạn
  const r = await new Promise((resolve) => {
    const child = spawn(
      "google-chrome",
      [
        "--headless=new",
        "--no-sandbox",
        "--hide-scrollbars",
        "--enable-unsafe-swiftshader",
        "--use-angle=swiftshader",
        `--user-data-dir=${profile}`,
        `--window-size=${w},${h}`,
        "--virtual-time-budget=4000",
        `--screenshot=${png}`,
        `http://127.0.0.1:${port}/3d.html${query ? `?${query}` : ""}`,
      ],
      { stdio: ["ignore", "ignore", "pipe"] },
    );
    let stderr = "";
    child.stderr.on("data", (d) => (stderr += d));
    const timer = setTimeout(() => child.kill("SIGKILL"), 60000);
    child.on("close", (status) => {
      clearTimeout(timer);
      resolve({ status, stderr });
    });
  });
  fs.rmSync(profile, { recursive: true, force: true });
  if (r.status !== 0 || !fs.existsSync(png)) {
    failed = true;
    console.error(`✗ ${w}x${h}: Chrome thoát mã ${r.status}\n${r.stderr?.slice(-600)}`);
  } else console.log(`✓ ${png} (${Math.round(fs.statSync(png).size / 1024)} KB)`);
}
server.close();
process.exit(failed ? 1 : 0);
