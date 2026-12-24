/* global console, Buffer, URL */
// Máy chủ HTTP của trang duyệt đồ hoạ (QUYET_DINH_M3 mục 74 / 77). Không phụ thuộc gói ngoài (node:http).
//  - CHỈ nghe ở địa chỉ Tailscale (`assertListenHost`), cổng riêng (mặc định 8091);
//  - lớp chống dùng ké từ trang web khác mở trong trình duyệt của người dùng: `Host` phải đúng `host:cổng` (chống DNS rebinding), `Origin` / `Sec-Fetch-Site` của POST phải cùng nguồn,
//    POST phải là `application/json` (cú gửi đơn giản của trang lạ không có preflight nào được chấp nhận), thân tối đa `BODY_MAX` byte;
//  - API: GET /api/catalog (danh mục, đổi hiếm), GET /api/duyet (quyết định hiện có, đọc tươi từ tệp), POST /api/tick (ghi quyết định + gửi thư);
//  - ảnh: /anh/... và /tulam/... (bản tự làm của Dev I, #1831) qua `createImageResolver` (danh sách cho phép, chống traversal); tệp giao diện cố định trong `public/` (không liệt kê thư mục);
//  - danh mục SỐNG: `getCatalog()` (tu-lam.mjs) dựng lại từ duyet.json + manifest tự làm mỗi lần hỏi, nên bản tự làm mới hiện ra mà không phải khởi động lại dịch vụ.
import http from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { assertListenHost } from "./host-guard.mjs";
import { catalogForClient } from "./catalog.mjs";
import { validateTick } from "./decisions.mjs";
import { formatTickMail } from "./mail.mjs";

export const BODY_MAX = 4096;
const PUBLIC_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), "public");
const STATIC = Object.freeze({
  "/": ["index.html", "text/html; charset=utf-8"],
  "/index.html": ["index.html", "text/html; charset=utf-8"],
  "/app.js": ["app.js", "text/javascript; charset=utf-8"],
  "/trang-thai.js": ["trang-thai.js", "text/javascript; charset=utf-8"],
  "/style.css": ["style.css", "text/css; charset=utf-8"],
});
const SECURITY_HEADERS = Object.freeze({
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "X-Frame-Options": "DENY",
  "Content-Security-Policy":
    "default-src 'none'; img-src 'self'; style-src 'self'; script-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
});

/** Đọc thân yêu cầu tối đa `max` byte; vượt thì hủy và trả `{ qua: true }`. */
function readBody(req, max) {
  return new Promise((resolve) => {
    const chunks = [];
    let n = 0;
    let done = false;
    req.on("data", (c) => {
      if (done) return;
      n += c.length;
      if (n > max) {
        done = true; // phần dữ liệu còn lại bị bỏ (không gom); ổ cắm đóng sau khi trả 413 kèm Connection: close
        chunks.length = 0;
        resolve({ qua: true });
        return;
      }
      chunks.push(c);
    });
    req.on("end", () => {
      if (!done) resolve({ qua: false, text: Buffer.concat(chunks).toString("utf8") });
    });
    req.on("error", () => {
      if (!done) resolve({ qua: false, text: "" });
    });
  });
}

/**
 * Dựng máy chủ (CHƯA nghe). `options`: `catalog` (tĩnh) HOẶC `getCatalog()` (async, trả `{ catalog, loi, ma_so }`, ưu tiên hơn), `store` (createDecisionStore), `images` (createImageResolver),
 * `mailer` (createMailer), `host`, `port` (để kiểm `Host`; trong test có thể truyền `0` để hệ điều hành cấp cổng rảnh ngay lúc nghe), `allowLoopback` (chỉ test / chạy thử). Trả `{ server, listen(), close() }`; `listen()` kiểm địa chỉ, nghe ở `host:port`, cập nhật `Host` theo cổng thật và trả về số cổng đó.
 */
export function createDuyetServer({
  catalog,
  getCatalog,
  store,
  images,
  mailer,
  host,
  port,
  allowLoopback = false,
}) {
  assertListenHost(host, { allowLoopback });
  const source = getCatalog ?? (async () => ({ catalog, loi: [], ma_so: "" }));
  const send = (res, status, headers, body) => {
    res.writeHead(status, { ...SECURITY_HEADERS, ...headers });
    res.end(body);
  };
  const json = (res, status, obj) =>
    send(
      res,
      status,
      { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
      JSON.stringify(obj),
    );
  let boundPort = port;
  let expectedHost = `${host}:${boundPort}`;

  async function handle(req, res) {
    // Chống DNS rebinding / truy cập bằng tên lạ: Host phải đúng địa chỉ đang nghe.
    if (String(req.headers.host ?? "").toLowerCase() !== expectedHost)
      return json(res, 403, { ok: false, loi: "Host không hợp lệ" });
    let url;
    try {
      url = new URL(req.url ?? "/", `http://${expectedHost}`);
    } catch {
      return json(res, 400, { ok: false, loi: "địa chỉ hỏng" });
    }
    const pathname = url.pathname;
    const method = req.method ?? "GET";

    if (method === "POST") {
      if (pathname !== "/api/tick") return json(res, 404, { ok: false, loi: "không có" });
      const origin = req.headers.origin;
      if (origin !== undefined && origin !== `http://${expectedHost}`)
        return json(res, 403, { ok: false, loi: "Origin không hợp lệ" });
      const fetchSite = req.headers["sec-fetch-site"];
      if (fetchSite !== undefined && fetchSite !== "same-origin" && fetchSite !== "none")
        return json(res, 403, { ok: false, loi: "yêu cầu chéo nguồn" });
      if (!/^application\/json(\s*;|$)/i.test(String(req.headers["content-type"] ?? "")))
        return json(res, 415, { ok: false, loi: "cần Content-Type: application/json" });
      const body = await readBody(req, BODY_MAX);
      if (body.qua)
        return send(
          res,
          413,
          {
            "Content-Type": "application/json; charset=utf-8",
            "Cache-Control": "no-store",
            Connection: "close",
          },
          JSON.stringify({ ok: false, loi: `thân yêu cầu quá lớn (tối đa ${BODY_MAX} byte)` }),
        );
      let input;
      try {
        input = JSON.parse(body.text);
      } catch {
        return json(res, 400, { ok: false, loi: "JSON hỏng" });
      }
      const cur = (await source()).catalog;
      const v = validateTick(cur, input);
      if (!v.ok) return json(res, 400, v);
      let r;
      try {
        r = await store.apply(v.tick);
      } catch (e) {
        console.warn(`Ghi quyết định lỗi: ${e?.code ?? e}`);
        return json(res, 500, { ok: false, loi: "không ghi được tệp quyết định" });
      }
      // Thư báo: lỗi gửi KHÔNG làm hỏng cú tick (quyết định đã nằm trong tệp).
      const thu = await mailer.notify(formatTickMail(cur, v.tick.ma, r.truoc, r.moi)).catch((e) => {
        console.warn(`Gửi thư lỗi: ${e?.code ?? e}`);
        return { gui: 0, loi: 1 };
      });
      // `den` = người nhận thư (trang ghi "đã báo Dev I và Dev A", không viết cứng)
      return json(res, 200, {
        ok: true,
        ma: v.tick.ma,
        moi: r.moi,
        truoc: r.truoc,
        thu: { ...thu, den: Array.isArray(mailer.to) ? mailer.to : [] },
      });
    }

    if (method !== "GET" && method !== "HEAD")
      return json(res, 405, { ok: false, loi: "chỉ hỗ trợ GET và POST" });
    if (pathname === "/api/catalog") {
      const cur = await source();
      return send(
        res,
        200,
        { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-cache" },
        JSON.stringify({ ...catalogForClient(cur.catalog, cur.loi), ma_so: cur.ma_so }),
      );
    }
    if (pathname === "/api/duyet") return json(res, 200, await store.snapshot());
    const st = Object.hasOwn(STATIC, pathname) ? STATIC[pathname] : null;
    if (st) {
      try {
        const data = await fs.readFile(path.join(PUBLIC_DIR, st[0]));
        return send(res, 200, { "Content-Type": st[1], "Cache-Control": "no-cache" }, data);
      } catch {
        return json(res, 500, { ok: false, loi: "thiếu tệp giao diện" });
      }
    }
    const img = await images.resolve(pathname);
    if (!img) return json(res, 404, { ok: false, loi: "không có" });
    try {
      const data = await fs.readFile(img.file);
      return send(
        res,
        200,
        { "Content-Type": img.type, "Cache-Control": "private, max-age=300" },
        method === "HEAD" ? undefined : data,
      );
    } catch {
      return json(res, 404, { ok: false, loi: "không có" });
    }
  }

  const server = http.createServer((req, res) => {
    handle(req, res).catch((e) => {
      console.warn(`Lỗi xử lý yêu cầu: ${e?.code ?? e}`);
      if (!res.headersSent) json(res, 500, { ok: false, loi: "lỗi máy chủ" });
      else res.end();
    });
  });
  return {
    server,
    listen: () =>
      new Promise((resolve, reject) => {
        server.once("error", reject);
        server.listen(port, host, () => {
          server.off("error", reject);
          const addr = server.address();
          if (addr && typeof addr === "object") {
            boundPort = addr.port;
            expectedHost = `${host}:${boundPort}`;
          }
          resolve(boundPort);
        });
      }),
    close: () => new Promise((resolve) => server.close(() => resolve(undefined))),
  };
}
