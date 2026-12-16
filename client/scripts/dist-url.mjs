/* global fetch, AbortSignal */
// Địa chỉ client cho script Chrome / CDP chạy HẰNG ĐÊM (`e2e:*`): phục vụ `client/dist` (gói đã build, giống người chơi thật) bằng máy chủ tĩnh của CHÍNH script, KHÔNG dựng Vite
// (Vite lạnh chậm, nạp từng module nên nhấp nháy theo tải máy; điều kiện (2) của docs/VAN_HANH.md mục "Điều kiện nối một tệp"). Cùng khuôn `resolveClientUrl` (`client-url.mjs`):
//  - có `--url <địa chỉ>`: dùng đúng địa chỉ đó sau khi kiểm nối được;
//  - không có: cần `client/dist/index.html` (chạy `npm run build -w client` trước), dựng máy chủ tĩnh trên cổng trống (`freePort()`), tự đóng khi script thoát.
// Máy chủ tĩnh CHỈ nghe 127.0.0.1, không đi ra ngoài `client/dist` (chặn `..` và đường dẫn mã hoá), tệp không có thì trả `index.html` (như SPA), mọi tệp kèm đúng kiểu nội dung.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { freePort } from "./free-port.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_DIST = path.resolve(here, "..", "dist");

export const MIMES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".webmanifest": "application/manifest+json",
  ".png": "image/png",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".ttf": "font/ttf",
  ".ogg": "audio/ogg",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".wasm": "application/wasm",
};

/**
 * Đường dẫn tệp trong `root` cho `url` của yêu cầu, hoặc `null` nếu thoát ra ngoài `root` / đường dẫn hỏng.
 * `/` và tệp không có đều về `index.html` (SPA).
 */
export function distFileFor(root, url) {
  let rel;
  try {
    rel = decodeURIComponent(String(url).split("?")[0].split("#")[0]);
  } catch {
    return null; // %-mã hoá hỏng
  }
  if (rel.includes("\0")) return null;
  const file = path.resolve(root, "." + path.posix.normalize("/" + rel));
  if (file !== root && !file.startsWith(root + path.sep)) return null;
  if (rel === "/" || !fs.existsSync(file) || fs.statSync(file).isDirectory())
    return path.join(root, "index.html");
  return file;
}

/** Dựng máy chủ tĩnh cho `root`; trả `{ url, close }`. */
export async function serveDist(root = DEFAULT_DIST) {
  const abs = path.resolve(root);
  if (!fs.existsSync(path.join(abs, "index.html")))
    throw new Error(
      `Chưa có ${path.join(abs, "index.html")}: chạy \`npm run build -w client\` trước (hoặc truyền --url tới client đang chạy).`,
    );
  const server = http.createServer((req, res) => {
    const file = distFileFor(abs, req.url ?? "/");
    if (!file) {
      res.writeHead(403);
      res.end();
      return;
    }
    try {
      res.writeHead(200, {
        "Content-Type": MIMES[path.extname(file).toLowerCase()] ?? "application/octet-stream",
      });
      res.end(fs.readFileSync(file));
    } catch {
      res.writeHead(404);
      res.end();
    }
  });
  const port = await freePort();
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, "127.0.0.1", resolve);
  });
  // Không giữ vòng lặp sự kiện: script kết thúc tự nhiên vẫn thoát được
  server.unref();
  const close = () => new Promise((resolve) => server.close(() => resolve()));
  process.once("exit", () => server.close());
  return { url: `http://127.0.0.1:${port}`, close };
}

/**
 * `explicit` rỗng -> phục vụ `client/dist`; khác rỗng -> dùng địa chỉ đó sau khi kiểm nối được.
 * @param {string} explicit giá trị `--url` ("" nếu không truyền)
 * @param {{ root?: string }} [opts]
 * @returns {Promise<string>} địa chỉ gốc, không có dấu `/` ở cuối
 */
export async function resolveDistUrl(explicit = "", opts = {}) {
  if (explicit) {
    const url = explicit.replace(/\/+$/, "");
    let ok;
    try {
      ok = (await fetch(url, { signal: AbortSignal.timeout(5000) })).ok;
    } catch {
      ok = false;
    }
    if (!ok)
      throw new Error(
        `Không nối được client ở ${url}: chưa chạy hay sai cổng? Bỏ --url để script tự phục vụ client/dist.`,
      );
    return url;
  }
  return (await serveDist(opts.root)).url;
}
