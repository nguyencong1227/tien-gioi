/* global console, setTimeout */
/**
 * Chụp HOA VĂN TRẬN của vùng / bẫy trong Chrome thật (#1829, mẫu M5): dựng vật thể bền bằng ĐÚNG `sc.persists.add(...)` của game (lớp `PersistLayer`), để chạy ~700 ms theo đồng
 * hồ của cảnh rồi tạm dừng cảnh cho đứng hình. Cột: vùng r 60 (thuỷ), vùng r 110 (hoả, của mình), bẫy r 40 đã kích hoạt (mộc), bẫy r 40 CHƯA kích hoạt (phải giữ mờ như cũ).
 * Hàng trên nền tối, hàng dưới nền đất thật. Mỗi lượt chụp hai bản: `goc` (`?fx=goc`, bản cũ; mặc định từ mục 81 đã là tự làm) và `tulam` (`?fx=tulam`); DPR 1 / 2 + DPR 1 bậc Thấp (bậc Thấp không có hoa văn).
 * Sau khi chụp, đo trong MỘT lượt chạy trong trang: thời gian `sys.render` của cảnh khi có 24 vùng r 80 cùng trong khung nhìn so với 0 vùng.
 * Kịch bản tự kiểm: số vật thể đang giữ đúng, không lỗi JS.
 *
 * Chạy: npm run build -w client && node client/scripts/quay-hoa-van.mjs --out <thư mục>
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
  name: "quay-hoa-van",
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

const VARIANTS = [
  { name: "goc", query: "&fx=goc" }, // MẶC ĐỊNH đã là `tulam` (mục 81, #2023): bản cũ phải tường minh
  { name: "tulam", query: "&fx=tulam" },
];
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

  const results = {};
  for (const [dpr, bac] of [
    [1, "high"],
    [2, "high"],
    [1, "low"],
  ]) {
    await send("Emulation.setDeviceMetricsOverride", {
      width: 1280,
      height: 720,
      deviceScaleFactor: dpr,
      mobile: false,
    });
    for (const v of VARIANTS) {
      await send("Page.navigate", { url: `${BASE_URL}/?duel=mock&debug=1&bac=${bac}${v.query}` });
      await until(
        "Boolean(window.__scene && window.__scene.me && window.__scene.me() && window.__fx)",
      );
      const info = JSON.parse(
        await evalJs(`(async () => {
        const sc = window.__scene, me = sc.me();
        sc.predX = me.x; sc.predY = me.y;
        sc.applyFog = () => {}; sc.stepFog = () => {};
        for (const im of sc.fogImages || []) im.destroy();
        sc.fogImages = [];
        const cvs = sc.game.canvas;
        for (const el of document.querySelectorAll('body *')) if (el !== cvs && !el.contains(cvs)) el.style.visibility = 'hidden';
        const cam = sc.cameras.main;
        cam.stopFollow && cam.stopFollow();
        cam.centerOn(me.x, me.y);
        const frames = (n) => new Promise((res) => { let i = 0; const st = () => (++i >= n ? res(0) : requestAnimationFrame(st)); requestAnimationFrame(st); });
        // [hình, bán kính, màu, của mình, armMs, khoảng cách tới cột kế]
        const COLS = [['zone', 60, 0x66ccff, false, 0, 190], ['zone', 110, 0xff7a3a, true, 0, 180], ['trap', 40, 0x7be08a, false, 0, 100], ['trap', 40, 0x7be08a, false, 60000, 0]];
        const W = 620, ROW = 240, ox = me.x - W / 2 + 70, oy = me.y - ROW / 2;
        sc.add.rectangle(me.x, oy, W + 20, ROW - 8, 0x23262c).setDepth(-5);
        let id = 900000;
        const now = sc.time.now;
        for (let row = 0; row < 2; row++) {
          let x = ox;
          for (const [kind, r, tint, mine, armMs, gap] of COLS) {
            sc.persists.add({ id: id++, kind, by: 'quay-' + id, x, y: oy + row * ROW, r, ms: 60000, tint, mine, armMs, tickMs: 800 }, now);
            x += gap + (kind === 'zone' && r > 100 ? 0 : 0);
          }
        }
        await new Promise((res) => sc.time.delayedCall(700, () => { sc.scene.pause(); res(0); }));
        await frames(3);
        const alive = sc.persists.stats().alive;
        const z = cam.zoom;
        const sx = (wx) => (wx - cam.worldView.x) * z, sy = (wy) => (wy - cam.worldView.y) * z;
        const cv = sc.game.canvas.getBoundingClientRect();
        const k = cv.width / sc.game.canvas.width;
        const clip = { x: cv.left + sx(me.x - W / 2 - 10) * k, y: cv.top + sy(oy - ROW / 2) * k, w: (W + 20) * z * k, h: 2 * ROW * z * k };
        window.__doHoaVan = async () => {
          sc.scene.resume();
          sc.persists.clear();
          const sys = sc.sys, orig = sys.render;
          let acc = 0, n = 0;
          sys.render = function (r) { const a = performance.now(); orig.call(this, r); acc += performance.now() - a; n++; };
          const measure = async () => { await frames(10); acc = 0; n = 0; await frames(90); return acc / Math.max(1, n); };
          const base = await measure();
          for (let i = 0; i < 24; i++)
            sc.persists.add({ id: id++, kind: 'zone', by: 'do-' + i, x: me.x - 300 + (i % 8) * 85, y: me.y - 120 + Math.floor(i / 8) * 120, r: 80, ms: 60000, tint: 0x66ccff, mine: false, armMs: 0, tickMs: 800 }, sc.time.now);
          const with24 = await measure();
          const st = sc.persists.stats();
          sys.render = orig;
          sc.persists.clear();
          return JSON.stringify({ renderBaseMs: base, render24Ms: with24, alive24: st.alive, drawn24: st.drawn });
        };
        return JSON.stringify({ zoom: z, alive, search: location.search, bac: localStorage.getItem('tg_quality'), clip });
      })()`),
      );
      const c = info.clip;
      const shot = await send("Page.captureScreenshot", {
        format: "png",
        clip: { x: Math.max(0, c.x), y: Math.max(0, c.y), width: c.w, height: c.h, scale: 1 },
      });
      const file = path.join(OUT, `hoa-van-dpr${dpr}${bac === "low" ? "-thap" : ""}-${v.name}.png`);
      fs.writeFileSync(file, Buffer.from(shot.result.data, "base64"));
      const m = JSON.parse(await evalJs("window.__doHoaVan()"));
      results[`dpr${dpr}-${bac}-${v.name}`] = m;
      console.log(
        `DPR ${dpr} bậc ${info.bac} ${v.name}: zoom ${info.zoom}, giữ ${info.alive} vật thể; vẽ cảnh ${m.renderBaseMs.toFixed(3)} ms -> ${m.render24Ms.toFixed(3)} ms với ${m.alive24} vùng (vẽ ${m.drawn24}; ${(((m.render24Ms - m.renderBaseMs) / Math.max(1, m.drawn24)) * 1000).toFixed(1)} µs / vùng / khung) -> ${file}`,
      );
      if (info.alive !== 8) {
        failed++;
        console.error(`  ✗ ${v.name}: giữ ${info.alive} vật thể, cần 8`);
      }
    }
  }
  fs.writeFileSync(path.join(OUT, "hoa-van-so-do.json"), JSON.stringify(results, null, 2) + "\n");
  if (pageErrors) {
    failed++;
    console.error(`✗ ${pageErrors} lỗi JS trên trang`);
  }
} finally {
  await cleanup();
}
process.exit(failed ? 1 : 0);
