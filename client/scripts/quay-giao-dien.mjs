/* global console, setTimeout */
/**
 * Chụp GIAO DIỆN (HUD DOM + các bảng) trong Chrome thật để so trước / sau khi làm đẹp (#1830, 2D-6). Không cần server (`?duel=mock&debug=1`, phục vụ `client/dist` tĩnh).
 * Chụp cả trang ở hai cỡ: máy tính 1280x720 (DPR 1) và điện thoại 390x844 (DPR 2); mỗi cỡ một ảnh HUD trống rồi lần lượt bấm từng phím mở bảng (bấm lại để đóng).
 * Mỗi phím in ra id các bảng đang hiện (để biết phím nào mở bảng nào); điện thoại không có bàn phím nên chỉ chụp HUD.
 *
 * `--query "&gd=tulam" --ten -tulam`: chụp bản tự làm (thêm tham số URL, hậu tố tên tệp); mỗi lượt ghi `gd-<cỡ>-hop<hậu tố>.json` = hộp (x, y, rộng, cao) của ba thanh chỉ số
 * và hai cột HUD để so bố cục trước / sau.
 *
 * Chạy: npm run build -w client && node client/scripts/quay-giao-dien.mjs --out <thư mục> [--phim b,c,k] [--query "&gd=tulam"] [--ten -tulam]
 */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { Buffer } from "node:buffer";
import { fileURLToPath } from "node:url";
import WebSocket from "ws";
import { freePort } from "./free-port.mjs";
import { launchChrome } from "./chrome-launch.mjs";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const DIST = path.join(REPO, "client/dist");
const argOf = (name, dflt) => {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : dflt;
};
const OUT = argOf("--out", "");
if (!OUT) throw new Error("Thiếu --out <thư mục>");
if (!fs.existsSync(path.join(DIST, "index.html")))
  throw new Error("Chưa có client/dist: chạy `npm run build -w client` trước.");
fs.mkdirSync(OUT, { recursive: true });

const MIMES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
};
const server = http.createServer((req, res) => {
  const p = (req.url || "/").split("?")[0];
  let f = path.join(DIST, p === "/" ? "index.html" : p.replace(/^\//, ""));
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.setHeader("Content-Type", MIMES[path.extname(f)] || "application/octet-stream");
  res.setHeader("Cache-Control", "no-cache");
  fs.createReadStream(f).pipe(res);
});
const port = await freePort();
await new Promise((r) => server.listen(port, "127.0.0.1", r));
const BASE_URL = `http://127.0.0.1:${port}`;
const launched = await launchChrome({
  name: "quay-giao-dien",
  extraArgs: ["--window-size=1400,900"],
});
const cleanup = async () => {
  try {
    await launched?.close();
  } catch {
    // đã đóng
  }
  try {
    server.close();
  } catch {
    // đã đóng
  }
};
for (const sig of ["SIGINT", "SIGTERM"])
  process.on(sig, async () => {
    await cleanup();
    process.exit(130);
  });

let failed = 0;
try {
  const ws = new WebSocket(launched.page.webSocketDebuggerUrl);
  await new Promise((res, rej) => {
    ws.onopen = res;
    ws.onerror = rej;
  });
  let nextId = 1;
  const pending = new Map();
  let pageErrors = 0;
  ws.onmessage = (e) => {
    const msg = JSON.parse(e.data);
    if (msg.method === "Runtime.exceptionThrown") {
      pageErrors++;
      console.error("  [lỗi trang]", msg.params?.exceptionDetails?.text);
    }
    if (msg.id && pending.has(msg.id)) {
      pending.get(msg.id)(msg);
      pending.delete(msg.id);
    }
  };
  const send = (method, params = {}) =>
    new Promise((resolve) => {
      const id = nextId++;
      pending.set(id, resolve);
      ws.send(JSON.stringify({ id, method, params }));
    });
  const evalJs = async (expression) => {
    const r = await send("Runtime.evaluate", {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails));
    return r.result?.result?.value;
  };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const until = async (predJs, maxWaitMs = 60000) => {
    const t0 = Date.now();
    while (Date.now() - t0 < maxWaitMs) {
      await sleep(150);
      try {
        if (await evalJs(predJs)) return;
      } catch {
        // trang đang nạp
      }
    }
    throw new Error(`Hết hạn chờ (${maxWaitMs} ms): ${predJs}`);
  };
  await send("Runtime.enable");
  await send("Page.enable");
  await send("Page.addScriptToEvaluateOnNewDocument", {
    source: `try {
      localStorage.setItem('tg_newbie_guide_dismissed', '1');
      localStorage.setItem('tg_quality', new URLSearchParams(location.search).get('bac') || 'high');
      localStorage.removeItem('tg_reduced_motion');
    } catch (e) {}`,
  });

  const QUERY = argOf("--query", ""); // vd "&gd=tulam"
  const TEN = argOf("--ten", "");
  const KEYS = argOf("--phim", "b,c,k,j,m,p,l,n,t,h,g,v,o,i,u,y").split(",");
  for (const [ten, w, h, dpr, mobile] of [
    ["may-tinh", 1280, 720, 1, false],
    ["dien-thoai", 390, 844, 2, true],
  ]) {
    await send("Emulation.setDeviceMetricsOverride", {
      width: w,
      height: h,
      deviceScaleFactor: dpr,
      mobile,
    });
    await send("Page.navigate", { url: `${BASE_URL}/?duel=mock&debug=1${QUERY}` });
    await until("Boolean(window.__scene && window.__scene.me && window.__scene.me())");
    await sleep(1500);
    const snap = async () => (await send("Page.captureScreenshot", { format: "png" })).result.data;
    const base = await snap();
    fs.writeFileSync(path.join(OUT, `gd-${ten}-hud${TEN}.png`), Buffer.from(base, "base64"));
    // hộp của ba thanh chỉ số + bảng HUD: so trước / sau công tắc phải trùng từng px (bố cục không đổi)
    const rects = await evalJs(
      `JSON.stringify([...document.querySelectorAll('#hud .bar, #hud .bar i, #hud .bar span, #hud-col-left, #hud-col-right')].map((e) => { const r = e.getBoundingClientRect(); return [e.id || e.className, r.x, r.y, r.width, r.height].join(' '); }))`,
    );
    fs.writeFileSync(path.join(OUT, `gd-${ten}-hop${TEN}.json`), rects + "\n");
    console.log(`${ten}: HUD -> gd-${ten}-hud${TEN}.png (${JSON.parse(rects).length} hộp đã đo)`);
    if (mobile) continue; // điện thoại không có bàn phím: chỉ chụp HUD
    for (const k of KEYS) {
      const ev = {
        key: k,
        code: `Key${k.toUpperCase()}`,
        windowsVirtualKeyCode: k.toUpperCase().charCodeAt(0),
      };
      const press = async () => {
        await send("Input.dispatchKeyEvent", { type: "keyDown", ...ev });
        await send("Input.dispatchKeyEvent", { type: "keyUp", ...ev });
        await sleep(450);
      };
      await press();
      const opened = await evalJs(
        `[...document.querySelectorAll('body *')].filter((e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 200 && r.height > 150 && s.position !== 'static' && s.display !== 'none' && s.visibility !== 'hidden' && e.id && e.id !== 'hud' && e.tagName !== 'CANVAS'; }).map((e) => e.id).join(',')`,
      );
      const shot = await snap();
      fs.writeFileSync(
        path.join(OUT, `gd-${ten}-phim-${k}${TEN}.png`),
        Buffer.from(shot, "base64"),
      );
      console.log(`${ten}: phím ${k} -> ${opened || "(không thấy bảng)"}`);
      await press();
      await send("Input.dispatchKeyEvent", {
        type: "keyDown",
        key: "Escape",
        code: "Escape",
        windowsVirtualKeyCode: 27,
      });
      await send("Input.dispatchKeyEvent", {
        type: "keyUp",
        key: "Escape",
        code: "Escape",
        windowsVirtualKeyCode: 27,
      });
      await sleep(250);
    }
  }
  if (pageErrors) {
    failed++;
    console.error(`✗ ${pageErrors} lỗi JS trên trang`);
  }
} finally {
  await cleanup();
}
process.exit(failed ? 1 : 0);
