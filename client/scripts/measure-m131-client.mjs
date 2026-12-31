/* global console, setTimeout, fetch */
// Đo máy giả lập điện thoại bậc Thấp ở Lạc Hà Trấn với 20 bot (Mục 131 điểm 6, #3575):
// JS p95, draw call, bộ nhớ texture (VRAM ước tính theo nhóm), dung lượng tải lần đầu (tải lạnh, nén gzip).
//
// Chạy trực tiếp:
//   node client/scripts/measure-m131-client.mjs [--json <tệp>] [--sample-ms 10000]
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import process from "node:process";
import zlib from "node:zlib";
import { Buffer } from "node:buffer";
import { fileURLToPath } from "node:url";
import WebSocket from "ws";
import {
  AVATAR_PACK_URL,
  AVATAR_PAGE_BYTES_JS,
  AVATAR_V2_PACK_URL,
  AVATAR_V2_STORE_STATS_JS,
  RENDERER_JS,
  avatarPackFile,
  describeRenderer,
  parseAvatarPageBytes,
  parseAvatarStats,
  parseLayerStoreStats,
  summarizeAvatarWindow,
  summarizeLayerStoresWindow,
} from "./avatar-perf.mjs";
import { AVATAR_DRIVER_SOURCE, parseAvatarDriverReport } from "./avatar-driver.mjs";
import { DRAW_COUNTER_SOURCE, parseDrawCounterSnapshot } from "./draw-counter.mjs";
import { freePort } from "./free-port.mjs";
import { launchChrome } from "./chrome-launch.mjs";
import { COMPRESSIBLE_EXTS, HEALTH_JSON_BODY } from "./measure-4g.mjs";
import {
  GROUND_SETTLE_MAX_POLLS,
  GROUND_SETTLE_POLL_MS,
  MAX_SAMPLE_MS,
  MIN_SAMPLE_FRAMES,
  SAMPLE_POLL_MS,
  shouldContinueSampling,
} from "./perf-sample.mjs";
import { TEXTURE_VRAM_JS, summarizeFirstLoad, summarizeTextureVram } from "./m131-report.mjs";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, "../..");
const DIST = path.join(REPO, "client/dist");
const BUDGET_PATH = path.join(REPO, "client/perf-budget.json");
const AVATAR_PACK_DIR = path.join(DIST, "assets/avatar");
const AVATAR_V2_PACK_DIR = path.join(DIST, "assets/avatar-v2");
const AVATAR_PAGE_BYTES_FALLBACK = 992 * 544 * 4;

const MIMES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".png": "image/png",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".webmanifest": "application/manifest+json",
};

function createM131StaticServer(onServe) {
  const rootDir = path.resolve(DIST);
  return http.createServer((req, res) => {
    const urlPath = (req.url || "/").split("?")[0];
    if (urlPath === "/health") {
      const body = Buffer.from(HEALTH_JSON_BODY, "utf8");
      res.writeHead(200, {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Length": body.length,
      });
      res.end(body);
      return;
    }
    // Bỏ qua Service Worker precache nền (370 URL của nhiều bản đồ khác) để đo đúng dung lượng tải lần đầu vào Lạc Hà
    if (urlPath === "/sw.js") {
      res.writeHead(404);
      res.end();
      return;
    }
    if (urlPath.startsWith(AVATAR_PACK_URL) || urlPath.startsWith(AVATAR_V2_PACK_URL)) {
      const isV2 = urlPath.startsWith(AVATAR_V2_PACK_URL);
      const file = avatarPackFile(
        urlPath,
        isV2 ? AVATAR_V2_PACK_DIR : AVATAR_PACK_DIR,
        isV2 ? AVATAR_V2_PACK_URL : AVATAR_PACK_URL,
      );
      if (!file) {
        res.writeHead(404);
        res.end();
        return;
      }
      const ext = path.extname(file).toLowerCase();
      const mime = MIMES[ext] || "application/octet-stream";
      const raw = fs.readFileSync(file);
      let data = raw;
      const headers = { "Content-Type": mime };
      if (
        COMPRESSIBLE_EXTS.has(ext) &&
        String(req.headers["accept-encoding"] || "").includes("gzip")
      ) {
        data = zlib.gzipSync(raw);
        headers["Content-Encoding"] = "gzip";
      }
      headers["Content-Length"] = data.length;
      res.writeHead(200, headers);
      res.end(data);
      onServe?.({
        url: urlPath,
        mimeType: mime,
        transferBytes: data.length,
        decodedBytes: raw.length,
      });
      return;
    }

    const relPath = urlPath === "/" ? "index.html" : urlPath.replace(/^\/+/, "");
    let filePath = path.resolve(rootDir, relPath);
    if (
      (filePath !== rootDir && !filePath.startsWith(rootDir + path.sep)) ||
      !fs.existsSync(filePath) ||
      !fs.statSync(filePath).isFile()
    ) {
      filePath = path.join(rootDir, "index.html");
    }
    const ext = path.extname(filePath).toLowerCase();
    const mime = MIMES[ext] || "application/octet-stream";
    try {
      const raw = fs.readFileSync(filePath);
      let data = raw;
      const headers = { "Content-Type": mime };
      if (
        COMPRESSIBLE_EXTS.has(ext) &&
        String(req.headers["accept-encoding"] || "").includes("gzip")
      ) {
        data = zlib.gzipSync(raw);
        headers["Content-Encoding"] = "gzip";
      }
      headers["Content-Length"] = data.length;
      res.writeHead(200, headers);
      res.end(data);
      onServe?.({
        url: urlPath,
        mimeType: mime,
        transferBytes: data.length,
        decodedBytes: raw.length,
      });
    } catch {
      res.writeHead(404);
      res.end();
    }
  });
}

export async function runM131ClientMeasure({ sampleMs = 10_000 } = {}) {
  if (!fs.existsSync(path.join(DIST, "index.html"))) {
    throw new Error(
      `Chưa có bản dựng ${DIST}/index.html. Hãy chạy 'npm run build -w client' trước.`,
    );
  }
  const budget = fs.existsSync(BUDGET_PATH)
    ? JSON.parse(fs.readFileSync(BUDGET_PATH, "utf8"))
    : null;
  const lowTier = budget?.runtime?.tiers?.low;
  const jsBudgetMs = lowTier?.jsFrameP95Ms ?? 9;
  const drawCallBudget = lowTier?.drawCalls ?? 60;

  const firstLoadEntries = [];
  let captureNetwork = true;
  const server = createM131StaticServer((entry) => {
    if (captureNetwork) firstLoadEntries.push(entry);
  });
  const HTTP_PORT = await freePort();
  await new Promise((resolve) => server.listen(HTTP_PORT, "127.0.0.1", resolve));

  const launched = await launchChrome({
    name: "perf-m131",
    extraArgs: ["--disable-dev-shm-usage"],
  });
  const CDP_PORT = launched.cdpPort;
  const origin = `http://127.0.0.1:${HTTP_PORT}`;
  const targetUrl = `${origin}/?map=lac_ha&crowd=20&looks=many&debug=1&perf=1&visual=1&weather=1&fog=1&water=1`;

  try {
    const newTabRes = await fetch(`http://127.0.0.1:${CDP_PORT}/json/new?about:blank`, {
      method: "PUT",
    });
    const tabData = await newTabRes.json();
    const cdpWs = new WebSocket(tabData.webSocketDebuggerUrl);
    await new Promise((resolve) => cdpWs.on("open", resolve));

    let cdpId = 1;
    const pending = new Map();
    const pageErrors = [];

    cdpWs.on("message", (raw) => {
      const msg = JSON.parse(raw);
      if (msg.id && pending.has(msg.id)) {
        pending.get(msg.id)(msg);
        pending.delete(msg.id);
        return;
      }
      if (msg.method === "Runtime.exceptionThrown") {
        const d = msg.params?.exceptionDetails;
        pageErrors.push(`${d?.exception?.description ?? d?.text ?? "?"}`.split("\n")[0]);
      }
    });

    const cdpSend = (method, params = {}) =>
      new Promise((resolve) => {
        const id = cdpId++;
        pending.set(id, resolve);
        cdpWs.send(JSON.stringify({ id, method, params }));
      });

    await cdpSend("Page.enable");
    await cdpSend("Runtime.enable");
    await cdpSend("Network.enable");
    await cdpSend("Storage.enable");
    await cdpSend("HeapProfiler.enable");

    await cdpSend("Storage.clearDataForOrigin", { origin, storageTypes: "all" });
    await cdpSend("Network.clearBrowserCache");
    await cdpSend("Network.setCacheDisabled", { cacheDisabled: true });

    await cdpSend("Emulation.setDeviceMetricsOverride", {
      width: 390,
      height: 844,
      deviceScaleFactor: 2,
      mobile: true,
    });
    await cdpSend("Emulation.setCPUThrottlingRate", { rate: 4 });
    await cdpSend("Page.addScriptToEvaluateOnNewDocument", {
      source: `
        localStorage.setItem("tg_quality", "low");
        localStorage.setItem("tg_newbie_guide_dismissed", "1");
        ${DRAW_COUNTER_SOURCE}
      `,
    });

    const t0 = Date.now();
    await cdpSend("Page.navigate", { url: targetUrl });

    let ready = false;
    for (let i = 0; i < 60; i++) {
      await sleep(200);
      const r = await cdpSend("Runtime.evaluate", {
        expression: `Boolean(window.__tgPerf && window.__scene && window.__scene.me && window.__scene.me())`,
        returnByValue: true,
      });
      if (r?.result?.result?.value) {
        ready = true;
        break;
      }
    }
    if (!ready) throw new Error("Kịch bản Lạc Hà 20 bot không tải xong sau 12s.");
    const ttgMs = Date.now() - t0;

    // Chờ lớp hình Tiled (`visual=1`) và mảnh nền (`GroundLayer`) dựng xong để tính đủ gói bản đồ Lạc Hà vào tải lần đầu & VRAM
    for (let i = 0; i < 50; i++) {
      const v = await cdpSend("Runtime.evaluate", {
        expression: `Boolean(window.__scene && window.__scene.visualMap)`,
        returnByValue: true,
      });
      if (v?.result?.result?.value) break;
      await sleep(200);
    }
    for (let i = 0; i < GROUND_SETTLE_MAX_POLLS; i++) {
      const g = await cdpSend("Runtime.evaluate", {
        expression: `window.__scene && window.__scene.ground ? window.__scene.ground.missing : 0`,
        returnByValue: true,
      });
      if (g?.result?.result?.value === 0) break;
      await sleep(GROUND_SETTLE_POLL_MS);
    }
    await sleep(1500);
    // Chốt mốc dung lượng tải lần đầu sau khi cảnh vào game và tải gói khởi đầu xong
    captureNetwork = false;
    const firstLoad = summarizeFirstLoad(firstLoadEntries);

    await cdpSend("Runtime.evaluate", {
      expression: `window.__tgPerf.reset(); window.__tgDraw && window.__tgDraw.reset()`,
    });
    const AVATAR_STATS_JS = `JSON.stringify(window.__scene && window.__scene.avatar ? window.__scene.avatar.controller.stats() : null)`;
    const AVATAR_STORE_JS = `JSON.stringify(window.__scene && window.__scene.avatar && window.__scene.avatar.store ? window.__scene.avatar.store.stats() : null)`;
    const avStart = parseAvatarStats(
      (await cdpSend("Runtime.evaluate", { expression: AVATAR_STATS_JS, returnByValue: true }))
        ?.result?.result?.value,
    );
    const v1Start = parseLayerStoreStats(
      (await cdpSend("Runtime.evaluate", { expression: AVATAR_STORE_JS, returnByValue: true }))
        ?.result?.result?.value,
    );
    const v2Start = parseLayerStoreStats(
      (
        await cdpSend("Runtime.evaluate", {
          expression: AVATAR_V2_STORE_STATS_JS,
          returnByValue: true,
        })
      )?.result?.result?.value,
    );

    // Cho 20 bot đi lại / đổi hướng / chém thật trong cửa sổ đo
    await cdpSend("Runtime.evaluate", {
      expression: `${AVATAR_DRIVER_SOURCE}\n;JSON.stringify(window.__tgAvatarDriver.start(null))`,
      returnByValue: true,
    });

    const maxSampleMs = Math.max(sampleMs, MAX_SAMPLE_MS);
    const sampleStart = Date.now();
    await sleep(sampleMs);
    for (;;) {
      const elapsedMs = Date.now() - sampleStart;
      const framesRes = await cdpSend("Runtime.evaluate", {
        expression: `window.__tgPerf ? (window.__tgPerf.snapshot()?.frames ?? 0) : -1`,
        returnByValue: true,
      });
      if (
        !shouldContinueSampling(framesRes?.result?.result?.value, elapsedMs, {
          targetMs: sampleMs,
          minFrames: MIN_SAMPLE_FRAMES,
          maxMs: maxSampleMs,
          isQuick: false,
        })
      ) {
        break;
      }
      await sleep(Math.min(SAMPLE_POLL_MS, maxSampleMs - elapsedMs));
    }
    const actualSampleMs = Date.now() - sampleStart;

    const snapRaw = (
      await cdpSend("Runtime.evaluate", {
        expression: `JSON.stringify(window.__tgPerf.snapshot())`,
        returnByValue: true,
      })
    )?.result?.result?.value;
    const drawRaw = (
      await cdpSend("Runtime.evaluate", {
        expression: `JSON.stringify(window.__tgDraw ? window.__tgDraw.snapshot() : null)`,
        returnByValue: true,
      })
    )?.result?.result?.value;
    const driverRaw = (
      await cdpSend("Runtime.evaluate", {
        expression: `window.__tgAvatarDriver ? window.__tgAvatarDriver.stop() : null`,
        returnByValue: true,
      })
    )?.result?.result?.value;
    const texRaw = (
      await cdpSend("Runtime.evaluate", { expression: TEXTURE_VRAM_JS, returnByValue: true })
    )?.result?.result?.value;
    const renderer =
      (await cdpSend("Runtime.evaluate", { expression: RENDERER_JS, returnByValue: true }))?.result
        ?.result?.value ?? null;
    const pageBytes = parseAvatarPageBytes(
      (await cdpSend("Runtime.evaluate", { expression: AVATAR_PAGE_BYTES_JS, returnByValue: true }))
        ?.result?.result?.value,
      AVATAR_PAGE_BYTES_FALLBACK,
    );
    const avEnd = parseAvatarStats(
      (await cdpSend("Runtime.evaluate", { expression: AVATAR_STATS_JS, returnByValue: true }))
        ?.result?.result?.value,
    );
    const v1End = parseLayerStoreStats(
      (await cdpSend("Runtime.evaluate", { expression: AVATAR_STORE_JS, returnByValue: true }))
        ?.result?.result?.value,
    );
    const v2End = parseLayerStoreStats(
      (
        await cdpSend("Runtime.evaluate", {
          expression: AVATAR_V2_STORE_STATS_JS,
          returnByValue: true,
        })
      )?.result?.result?.value,
    );

    const heapBefore =
      (
        await cdpSend("Runtime.evaluate", {
          expression: `performance?.memory ? performance.memory.usedJSHeapSize : 0`,
          returnByValue: true,
        })
      )?.result?.result?.value || 0;
    await cdpSend("HeapProfiler.collectGarbage");
    await sleep(200);
    await cdpSend("HeapProfiler.collectGarbage");
    const heapAfter =
      (
        await cdpSend("Runtime.evaluate", {
          expression: `performance?.memory ? performance.memory.usedJSHeapSize : 0`,
          returnByValue: true,
        })
      )?.result?.result?.value || 0;

    if (pageErrors.length > 0) {
      throw new Error(`Trang có ${pageErrors.length} ngoại lệ: ${pageErrors[0]}`);
    }

    const snap = JSON.parse(snapRaw);
    const draw = parseDrawCounterSnapshot(drawRaw);
    const driver = parseAvatarDriverReport(driverRaw);
    const textures = summarizeTextureVram(texRaw);
    if (!textures) throw new Error("Không đọc được bộ nhớ texture từ cảnh.");

    cdpWs.close();
    await fetch(`http://127.0.0.1:${CDP_PORT}/json/close/${tabData.id}`);

    return {
      timestamp: new Date().toISOString(),
      mapId: "lac_ha",
      tier: "low",
      cpu: "4x",
      viewport: "390x844@2x",
      bots: driver?.bots ?? 20,
      renderer,
      rendererLabel: describeRenderer(renderer),
      ttgSec: Number((ttgMs / 1000).toFixed(2)),
      fpsAvg: snap.fpsAvg,
      frameP95Ms: snap.frameP95Ms,
      jsP95Ms: Number((snap.updateP95Ms ?? snap.updateAvgMs ?? 0).toFixed(2)),
      jsBudgetMs,
      drawCallsAvg: draw.drawCallsAvg,
      drawCallsP95: draw.drawCallsP95,
      drawCallFrames: draw.drawCallFrames,
      drawCallBudget,
      textures,
      firstLoad,
      heapMb: Number((heapBefore / 1048576).toFixed(1)),
      heapGcMb: Number((heapAfter / 1048576).toFixed(1)),
      avatar: summarizeAvatarWindow(avStart, avEnd, actualSampleMs, pageBytes),
      avatarStore: summarizeLayerStoresWindow(v1Start, v1End, v2Start, v2End),
      driver,
    };
  } finally {
    server.close();
    await launched.close();
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const getArg = (k) => {
    const eq = args.find((a) => a.startsWith(`--${k}=`));
    if (eq) return eq.split("=")[1];
    const i = args.indexOf(`--${k}`);
    return i >= 0 ? args[i + 1] : null;
  };
  const jsonOut = getArg("json");
  const sampleMs = Number(getArg("sample-ms")) || 10_000;

  runM131ClientMeasure({ sampleMs })
    .then((rep) => {
      console.log("\n=== MỐC ĐO ĐIỆN THOẠI BẬC THẤP (LẠC HÀ 20 BOT, MỤC 131) ===");
      console.log(
        `Bộ dựng hình: ${rep.rendererLabel} | TTG: ${rep.ttgSec}s | FPS: ${rep.fpsAvg} | JS p95: ${rep.jsP95Ms} ms (<= ${rep.jsBudgetMs} ms)`,
      );
      console.log(
        `Draw call TB / p95: ${rep.drawCallsAvg} / ${rep.drawCallsP95} (<= ${rep.drawCallBudget}) | Texture VRAM: ${rep.textures.vramMb} MB (${rep.textures.count} texture)`,
      );
      console.log(
        `Tải lần đầu (lạnh, gzip): ${rep.firstLoad.transferKb} KB (${rep.firstLoad.transferMb} MB, ${rep.firstLoad.requests} yêu cầu) | Heap: ${rep.heapMb} MB (sau GC: ${rep.heapGcMb} MB)`,
      );
      if (jsonOut) {
        fs.writeFileSync(jsonOut, JSON.stringify(rep, null, 2) + "\n", "utf8");
        console.log(`Đã ghi JSON client: ${jsonOut}`);
      }
    })
    .catch((err) => {
      console.error("[M131 Client] Lỗi:", err);
      process.exit(1);
    });
}
