/* global console, setTimeout */
/**
 * Chụp bảng so sánh KHUNG HẠT trong Chrome thật (#1829, mẫu M2; A yêu cầu ở #1894: kết luận lọc NEAREST bằng hình trong game ở DPR 1 và 2, hạt xoay + thu nhỏ).
 * Không cần server (`?duel=mock&debug=1`, phục vụ `client/dist` tĩnh). Mỗi DPR chụp HAI bản: `goc` (`?fx=goc`, bản cũ; mặc định từ mục 81 đã là tự làm) và `tulam` (`?fx=tulam`: bốn khung `dot` / `spark` / `ring` /
 * `ember` nét cứng; `petal` + `smoke` giữ bản mềm). Không bản nào đổi bộ lọc texture (kịch bản kiểm điều đó): lần chụp đầu (06/12) có thêm bản ép NEAREST ở DPR 1, `ring` vỡ
 * nét đứt khi thu nhỏ nên A chốt bỏ (#1894).
 * Trong trang dựng một BẢNG ảnh của chính texture `fx-atlas`: mỗi hàng một khung, mỗi cột một nấc thu nhỏ từ 0,85 về 0,08 (các nấc mà hạt đi qua khi `scale.end = 0`),
 * ba hàng đầu xoay dần; cộng sáng + nhuộm như công thức. Nửa trên trên nền tối, nửa dưới trên nền đất thật của bản đồ. Cạnh bảng phát vài công thức THẬT (`fx.play`).
 *
 * Chạy: npm run build -w client && node client/scripts/quay-hat-fx.mjs --out <thư mục>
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
/** Cỡ màn hình giả lập (`--size 360x640` = điện thoại, mặc định 1280x720); dưới 600 px rộng thì bật chế độ di động. */
const SIZE = (() => {
  const m = /^(\d{2,4})x(\d{2,4})$/.exec(argOf("--size", "1280x720"));
  if (!m) throw new Error("--size phải có dạng 1280x720");
  return { w: Number(m[1]), h: Number(m[2]) };
})();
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
const launched = await launchChrome({ name: "quay-hat-fx", extraArgs: ["--window-size=1400,900"] });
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
      localStorage.setItem('tg_quality', 'high');
      localStorage.removeItem('tg_reduced_motion');
    } catch (e) {}`,
  });

  for (const dpr of [1, 2]) {
    await send("Emulation.setDeviceMetricsOverride", {
      width: SIZE.w,
      height: SIZE.h,
      deviceScaleFactor: dpr,
      mobile: SIZE.w < 600,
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
        // giấu HUD DOM (đè lên bảng), chỉ để lại canvas của game
        const cvs = sc.game.canvas;
        for (const el of document.querySelectorAll('body *')) if (el !== cvs && !el.contains(cvs)) el.style.visibility = 'hidden';
        const cam = sc.cameras.main;
        cam.stopFollow && cam.stopFollow();
        cam.centerOn(me.x, me.y);
        const tex = sc.textures.get('fx-atlas');
        const FRAMES = [['ember', 0xff7a3a, true], ['spark', 0xffe9a8, true], ['petal', 0xff9ac0, true], ['dot', 0xbfe8ff, false], ['ring', 0xffffff, false], ['smoke', 0xb8c0cc, false]];
        const SCALES = [0.85, 0.7, 0.6, 0.5, 0.42, 0.35, 0.28, 0.22, 0.16, 0.12, 0.08];
        const STEP = 30, ox = me.x - 330, oy = me.y - 190;
        const bg = sc.add.rectangle(ox + (SCALES.length * STEP) / 2 - STEP / 2, oy + (FRAMES.length * STEP) / 2 - STEP / 2, SCALES.length * STEP + 8, FRAMES.length * STEP + 8, 0x23262c).setDepth(900000);
        const made = [bg];
        for (let half = 0; half < 2; half++)
          FRAMES.forEach(([name, tint, rot], r) =>
            SCALES.forEach((s, c) => {
              const im = sc.add.image(ox + c * STEP, oy + r * STEP + half * (FRAMES.length * STEP + 14), 'fx-atlas', name);
              im.setScale(s).setTint(tint).setBlendMode(1).setDepth(900001);
              if (rot) im.setRotation(c * 0.37);
              made.push(im);
            }));
        // công thức THẬT cạnh bảng (đúng đường game: fx.play)
        const px = ox + SCALES.length * STEP + 70;
        const play = () => {
          window.__fx.play('hit-crit', px, oy + 30, { priority: 2 });
          window.__fx.play('hit-heavy', px + 90, oy + 30, { priority: 2 });
          window.__fx.play('cast-slash-fire', px, oy + 130, { priority: 2 });
          window.__fx.play('level-up', px + 90, oy + 130, { priority: 2 });
        };
        const bg2 = sc.add.rectangle(px + 45, oy + 80, 220, 230, 0x23262c).setDepth(-5);
        made.push(bg2);
        play();
        await new Promise((res) => { let n = 0; const st = () => (++n >= 7 ? res(0) : requestAnimationFrame(st)); requestAnimationFrame(st); });
        const z = cam.zoom;
        const sx = (wx) => (wx - cam.worldView.x) * z, sy = (wy) => (wy - cam.worldView.y) * z;
        const cv = sc.game.canvas.getBoundingClientRect();
        const k = cv.width / sc.game.canvas.width;
        return JSON.stringify({
          zoom: z, dprPage: window.devicePixelRatio, canvas: [sc.game.canvas.width, sc.game.canvas.height], css: [cv.width, cv.height],
          filter: tex.source[0].scaleMode,
          search: location.search, aa: sc.game.config.antialias, other: sc.textures.get('atlas') && sc.textures.get('atlas').source[0] ? sc.textures.get('atlas').source[0].scaleMode : -1, keys: sc.textures.getTextureKeys().slice(0, 6),
          recipes: window.__fx.stats ? window.__fx.stats() : null,
          clip: { x: cv.left + (sx(ox) - 24) * k, y: cv.top + (sy(oy) - 24) * k, w: (SCALES.length * STEP + 300) * z * k, h: (FRAMES.length * STEP * 2 + 50) * z * k },
        });
      })()`),
      );
      const c = info.clip;
      const shot = await send("Page.captureScreenshot", {
        format: "png",
        clip: { x: Math.max(0, c.x), y: Math.max(0, c.y), width: c.w, height: c.h, scale: 1 },
      });
      const file = path.join(OUT, `hat-dpr${dpr}-${v.name}.png`);
      fs.writeFileSync(file, Buffer.from(shot.result.data, "base64"));
      console.log(
        `DPR ${dpr} ${v.name}: zoom ${info.zoom}, canvas ${info.canvas.join("x")}, lọc fx-atlas = ${info.filter} (0 tuyến tính, 1 NEAREST), search=${info.search} aa=${info.aa} other=${info.other} keys=${info.keys} -> ${file}`,
      );
      // KHÔNG bản nào được đổi bộ lọc: Phaser tự bật `pixelArt` (mọi texture NEAREST) khi `scale.zoom !== 1` (DPR 2), còn DPR 1 lọc tuyến tính
      const want = info.aa ? 0 : 1;
      if (info.filter !== want) {
        failed++;
        console.error(`  ✗ bộ lọc fx-atlas = ${info.filter}, cần ${want}`);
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
