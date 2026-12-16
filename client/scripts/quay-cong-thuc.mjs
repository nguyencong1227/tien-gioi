/* global console, setTimeout */
/**
 * Chụp CÔNG THỨC HẠT đang phát trong Chrome thật (#1829, mẫu M4): `hit-spark`, `hit-crit`, `cast-slash-fire` phát bằng ĐÚNG `fx.play` của game, mỗi công thức bốn bản
 * lệch nhau theo đồng hồ của cảnh (`sc.time.delayedCall`) để một ảnh cho thấy hạt ở tuổi ~40 / 100 / 180 / 260 ms, rồi tạm dừng cảnh cho đứng hình. Khối trái trên nền
 * tối, khối phải trên nền đất thật. `Math.random` trong trang được gieo hạt cố định để hai lần chụp so được với nhau.
 * Mỗi lượt chụp hai bản: `goc` (`?fx=goc`, bản cũ; mặc định từ mục 81 đã là tự làm) và `tulam` (`?fx=tulam`). Muốn so "khung nét cứng + công thức GỐC" với "khung nét cứng + công thức tự làm" thì build
 * `main` vào một thư mục khác rồi chạy kịch bản hai lần với `--dist` / `--ten` khác nhau (kịch bản không thêm cờ nào vào game).
 *
 * Chạy: npm run build -w client && node client/scripts/quay-cong-thuc.mjs --out <thư mục> [--dist <client/dist khác>] [--ten <hậu tố tên tệp>]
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

const argOf = (name, dflt) => {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : dflt;
};
const OUT = argOf("--out", "");
const DIST = path.resolve(argOf("--dist", path.join(REPO, "client/dist")));
const TEN = argOf("--ten", "");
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
  name: "quay-cong-thuc",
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

  const AGES = [40, 100, 180, 260];
  const IDS = ["hit-spark", "hit-crit", "cast-slash-fire"];
  for (const dpr of [1, 2]) {
    await send("Emulation.setDeviceMetricsOverride", {
      width: 1280,
      height: 720,
      deviceScaleFactor: dpr,
      mobile: false,
    });
    for (const v of VARIANTS) {
      await send("Page.navigate", { url: `${BASE_URL}/?duel=mock&debug=1${v.query}` });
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
        // gieo hạt cố định cho Math.random (mulberry32)
        let seed = 20261206;
        Math.random = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
        const AGES = ${JSON.stringify(AGES)}, IDS = ${JSON.stringify(IDS)};
        const CELL = 124, BLOCK = AGES.length * CELL, ox = me.x - BLOCK - 10 + CELL / 2, oy = me.y - CELL - 40;
        sc.add.rectangle(ox + BLOCK / 2 - CELL / 2, oy + CELL, BLOCK + 8, IDS.length * CELL + 8, 0x23262c).setDepth(-5);
        const MAX = Math.max(...AGES);
        let played = 0, refused = 0;
        await new Promise((res) => {
          AGES.forEach((age, c) =>
            sc.time.delayedCall(MAX - age + 1, () => {
              for (let half = 0; half < 2; half++)
                IDS.forEach((id, r) => {
                  if (window.__fx.play(id, ox + c * CELL + half * (BLOCK + 20), oy + r * CELL, { priority: 2 })) played++;
                  else refused++;
                });
            }));
          sc.time.delayedCall(MAX + 2, () => { sc.scene.pause(); res(0); });
        });
        await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
        const z = cam.zoom;
        const sx = (wx) => (wx - cam.worldView.x) * z, sy = (wy) => (wy - cam.worldView.y) * z;
        const cv = sc.game.canvas.getBoundingClientRect();
        const k = cv.width / sc.game.canvas.width;
        return JSON.stringify({ zoom: z, played, refused, search: location.search,
          clip: { x: cv.left + (sx(ox) - CELL / 2 - 6) * k, y: cv.top + (sy(oy) - CELL / 2 - 6) * k, w: (2 * BLOCK + 32) * z * k, h: (IDS.length * CELL + 12) * z * k } });
      })()`),
      );
      const c = info.clip;
      const shot = await send("Page.captureScreenshot", {
        format: "png",
        clip: { x: Math.max(0, c.x), y: Math.max(0, c.y), width: c.w, height: c.h, scale: 1 },
      });
      const file = path.join(OUT, `cong-thuc-dpr${dpr}-${v.name}${TEN ? "-" + TEN : ""}.png`);
      fs.writeFileSync(file, Buffer.from(shot.result.data, "base64"));
      console.log(
        `DPR ${dpr} ${v.name}: zoom ${info.zoom}, phát ${info.played}, bị ngân sách từ chối ${info.refused} -> ${file}`,
      );
      if (info.refused || info.played !== AGES.length * IDS.length * 2) {
        failed++;
        console.error(`  ✗ ${v.name}: không phát đủ ${AGES.length * IDS.length * 2} lần`);
      }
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
