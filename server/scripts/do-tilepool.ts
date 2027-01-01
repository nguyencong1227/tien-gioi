// ĐO TRƯỚC-SAU lớp ô cắt mảnh bằng pool (`client/src/gfx/map-pool/`, bản thử sau cờ `?tilepool=1`; A duyệt hướng 01/01/2027) với chính `TilePoolLayer` của game (đóng gói bằng esbuild, không Phaser
// ở phía lớp: chỉ kiểu) trên Phaser 3.90.0 thật trong Chrome headless. So với cách hiện tại (`WorldScene.buildTiledVisual`: ba `make.tilemap({ data })` + `createLayer` phủ cả bản đồ).
// Bản đồ thử sinh bằng mã (gid ngẫu nhiên, ~55% có ô). Đo mỗi cỡ, mỗi mức giảm CPU:
//   TRƯỚC (cả bản đồ): thời gian dựng, heap giữ, thời gian mỗi khung sau dựng;
//   SAU (pool): thời gian dựng + nạp đầu (`prefill`), heap giữ, thời gian mỗi khung khi đứng yên, rồi BAY NGANG 440 px/giây trong `--bay` giây mô phỏng (khung 16,7 ms): thời gian JS mỗi khung
//   (cuộn + `game.step`) p50 / p95 / lớn nhất, số khung còn HỞ nền (mảnh đang nhìn thấy chưa nạp), số mảnh đã ghi.
// Chạy: `npx tsx server/scripts/do-tilepool.ts [--cpu 1,4,6] [--sizes 288x252,384x336] [--bay 20]` (cần google-chrome; KHÔNG chạy cùng lúc với việc nặng khác). Không đăng ký vào `package.json`.
import { type ChildProcess } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { Tab, listenWithRetry, removeTmpDirs, killChrome } from "./e2e-kit";
import { launchChrome } from "./e2e-chrome";
import { freePort } from "../src/test-port.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, "../..");
const out = (m: string) => console.log(m);
function arg(name: string, fallback: string): string {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1]! : fallback;
}
const SIZES = arg("sizes", "288x252,384x336")
  .split(",")
  .map((s) => s.split("x").map(Number) as [number, number]);
const CPU = arg("cpu", "1,4,6").split(",").map(Number);
const BAY_S = Number(arg("bay", "20"));

const PAGE = `<!doctype html><meta charset="utf-8"><title>do tilepool</title>
<body style="margin:0"><div id="g"></div>
<script src="/phaser.js"></script>
<script src="/pool.js"></script>
<script>
const MEM = () => performance.memory.usedJSHeapSize;
const gcNow = async () => { for (let i = 0; i < 3; i++) { window.gc(); await new Promise((r) => setTimeout(r, 30)); } };
let scene;
window.ready = new Promise((resolve) => {
  new Phaser.Game({
    type: Phaser.CANVAS, width: 1280, height: 720, parent: "g", banner: false, audio: { noAudio: true },
    scene: { create() {
      scene = this;
      const c = this.textures.createCanvas("world", 16 * 64, 16 * 64);
      const ctx = c.getContext(); ctx.fillStyle = "#4a7"; ctx.fillRect(0, 0, 16 * 64, 16 * 64); c.refresh();
      resolve(1);
    } },
  });
});
function gids(w, h, seed) {
  let s = seed >>> 0;
  const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const d = new Uint16Array(w * h);
  for (let i = 0; i < d.length; i++) d[i] = rnd() < 0.55 ? 1 + ((rnd() * 254) | 0) : 0;
  return d;
}
const rowsOf = (d, w, h) => { const r = []; for (let y = 0; y < h; y++) r.push(Array.from(d.subarray(y * w, (y + 1) * w))); return r; };
const step = () => scene.game.step(performance.now(), 16.7);
const pct = (a, p) => { const b = [...a].sort((x, y) => x - y); return b[Math.min(b.length - 1, Math.floor(b.length * p))]; };
const VIEW = (cx, cy) => ({ x: cx - 640, y: cy - 360, width: 1280, height: 720 });

// TRƯỚC: cách hiện tại (WorldScene.buildTiledVisual)
window.runBefore = async (w, h) => {
  await gcNow(); const h0 = MEM();
  const t0 = performance.now();
  const data = [gids(w, h, 1), gids(w, h, 2), gids(w, h, 3)];
  const tms = data.map((d, i) => {
    const tm = scene.make.tilemap({ data: rowsOf(d, w, h), tileWidth: 16, tileHeight: 16 });
    const set = tm.addTilesetImage("world", "world", 16, 16, 0, 0, 1);
    tm.createLayer(0, set, 0, 0).setScale(2).setDepth(-10 + i);
    return tm;
  });
  const tBuild = performance.now() - t0;
  scene.cameras.main.centerOn(w * 16, h * 16);
  await gcNow(); const h1 = MEM();
  for (let i = 0; i < 5; i++) step();
  const ts = []; for (let i = 0; i < 60; i++) { const a = performance.now(); step(); ts.push(performance.now() - a); }
  tms.forEach((t) => t.destroy());
  await gcNow();
  return { w, h, tBuild, heap: h1 - h0, frameP50: pct(ts, 0.5), frameP95: pct(ts, 0.95) };
};

// SAU: pool; đứng yên rồi bay ngang
window.runAfter = async (w, h, flySeconds) => {
  await gcNow(); const h0 = MEM();
  const t0 = performance.now();
  const datas = [gids(w, h, 1), gids(w, h, 2), gids(w, h, 3)];
  const pools = datas.map((d, i) => new Pool.TilePoolLayer(scene, { key: "world", margin: 0, spacing: 0, firstgid: 1 }, d, w, h, { depth: -10 + i }));
  let cx = w * 16, cy = h * 16; // giữa bản đồ (px thế giới)
  scene.cameras.main.centerOn(cx, cy);
  pools.forEach((p) => p.prefill(VIEW(cx, cy)));
  const tBuild = performance.now() - t0;
  await gcNow(); const h1 = MEM();
  const frame = (view) => { const a = performance.now(); pools.forEach((p) => p.step(view, 1 / 3)); step(); return performance.now() - a; };
  for (let i = 0; i < 5; i++) frame(VIEW(cx, cy));
  const still = []; for (let i = 0; i < 60; i++) still.push(frame(VIEW(cx, cy)));
  // bay ngang 440 px/giây, quay đầu ở mép (giữ tâm trong bản đồ)
  const dt = 1 / 60, vx0 = 440; let vx = vx0;
  const fly = [], gaps = []; let holeFrames = 0, maxPending = 0;
  const fills0 = pools.reduce((s, p) => s + p.fills, 0);
  const frames = Math.round(flySeconds * 60);
  for (let i = 0; i < frames; i++) {
    cx += vx * dt;
    if (cx > w * 32 - 1500) vx = -vx0; else if (cx < 1500) vx = vx0;
    scene.cameras.main.centerOn(cx, cy);
    const view = VIEW(cx, cy);
    fly.push(frame(view));
    const miss = pools.reduce((s, p) => s + p.missingInView(view), 0);
    if (miss > 0) holeFrames++;
    maxPending = Math.max(maxPending, miss);
  }
  const fills = pools.reduce((s, p) => s + p.fills, 0) - fills0;
  await gcNow(); const h2 = MEM();
  pools.forEach((p) => p.destroy());
  await gcNow();
  return { w, h, tBuild, heap: h1 - h0, heapAfterFly: h2 - h0, stillP50: pct(still, 0.5), stillP95: pct(still, 0.95), flyP50: pct(fly, 0.5), flyP95: pct(fly, 0.95), flyMax: Math.max(...fly), frames, holeFrames, maxMissing: maxPending, fills };
};
</script>`;

interface Before {
  w: number;
  h: number;
  tBuild: number;
  heap: number;
  frameP50: number;
  frameP95: number;
}
interface After {
  w: number;
  h: number;
  tBuild: number;
  heap: number;
  heapAfterFly: number;
  stillP50: number;
  stillP95: number;
  flyP50: number;
  flyP95: number;
  flyMax: number;
  frames: number;
  holeFrames: number;
  maxMissing: number;
  fills: number;
}

const mb = (b: number) => (b / 1048576).toFixed(1);
const f1 = (t: number) => t.toFixed(1);

async function main() {
  // Đóng gói lớp pool (chỉ kiểu từ phaser: không kéo Phaser vào gói) thành IIFE `Pool`
  const bundle = await build({
    stdin: {
      contents: `export { TilePoolLayer } from "./client/src/gfx/map-pool/tile-pool";\nexport * from "./client/src/gfx/map-pool/tile-window";`,
      resolveDir: repoRoot,
      loader: "ts",
    },
    bundle: true,
    format: "iife",
    globalName: "Pool",
    write: false,
    target: "es2022",
    logLevel: "silent",
  });
  const poolJs = bundle.outputFiles[0]!.text;
  const phaser = readFileSync(path.join(repoRoot, "node_modules/phaser/dist/phaser.min.js"));
  const server = http.createServer((req, res) => {
    if (req.url === "/phaser.js") {
      res.setHeader("content-type", "text/javascript");
      res.end(phaser);
    } else if (req.url === "/pool.js") {
      res.setHeader("content-type", "text/javascript");
      res.end(poolJs);
    } else {
      res.setHeader("content-type", "text/html");
      res.end(PAGE);
    }
  });
  const PORT = await listenWithRetry(server, await freePort(), {
    explicit: false,
    pick: () => 48000 + Math.floor(Math.random() * 2000),
  });
  const CDP = await freePort();
  const chromeDir = mkdtempSync(path.join(os.tmpdir(), "tien-gioi-do-tilepool-"));
  let chrome: ChildProcess | null = null;
  let tab: Tab | null = null;
  const results: { cpu: number; before: Before[]; after: After[] }[] = [];
  try {
    const launched = await launchChrome({
      cdpPort: CDP,
      userDataDir: chromeDir,
      log: out,
      extraFlags: ["--enable-precise-memory-info", "--js-flags=--expose-gc"],
    });
    chrome = launched.chrome;
    tab = await Tab.open("DP", launched.webSocketDebuggerUrl);
    const T = tab;
    await T.send("Page.navigate", { url: `http://127.0.0.1:${PORT}/` });
    await T.waitFor(
      `typeof window.runBefore === 'function' && typeof Pool === 'object'`,
      "trang đo",
      30000,
    );
    await T.ev(`window.ready`);
    out(
      `Phaser ${(await T.ev(`Phaser.VERSION`)) as string}; mảnh ${(await T.ev(`Pool.POOL_CHUNK`)) as number}x${(await T.ev(`Pool.POOL_CHUNK`)) as number}, cửa sổ ${(await T.ev(`Pool.POOL_SPAN`)) as number}x${(await T.ev(`Pool.POOL_SPAN`)) as number}, 3 lớp, bay ${BAY_S} s ở 440 px/giây`,
    );
    for (const cpu of CPU) {
      await T.send("Emulation.setCPUThrottlingRate", { rate: cpu });
      const before: Before[] = [];
      const after: After[] = [];
      for (const [w, h] of SIZES) {
        before.push((await T.ev(`window.runBefore(${w}, ${h})`)) as Before);
        after.push((await T.ev(`window.runAfter(${w}, ${h}, ${BAY_S})`)) as After);
      }
      results.push({ cpu, before, after });
      await T.send("Emulation.setCPUThrottlingRate", { rate: 1 });
    }
  } finally {
    tab?.close();
    killChrome(chrome);
    await new Promise<void>((r) => server.close(() => r()));
    await removeTmpDirs(chromeDir);
  }

  for (const r of results) {
    out(`\n### CPU x${r.cpu}`);
    out("| Cỡ (ô) | | Dựng (ms) | Heap giữ (MB) | Khung đứng yên p50 / p95 (ms) |");
    out("|---|---|---|---|---|");
    r.before.forEach((b, i) => {
      const a = r.after[i]!;
      out(
        `| ${b.w}x${b.h} | TRƯỚC (cả bản đồ) | ${b.tBuild.toFixed(0)} | ${mb(b.heap)} | ${f1(b.frameP50)} / ${f1(b.frameP95)} |`,
      );
      out(
        `| ${a.w}x${a.h} | SAU (pool) | ${a.tBuild.toFixed(0)} | ${mb(a.heap)} | ${f1(a.stillP50)} / ${f1(a.stillP95)} |`,
      );
    });
    out(`\nBay ngang 440 px/giây (pool), CPU x${r.cpu}:`);
    out(
      "| Cỡ (ô) | JS mỗi khung p50 / p95 / lớn nhất (ms) | Heap sau bay (MB) | Khung hở nền | Hở nhiều nhất (mảnh) | Mảnh đã ghi |",
    );
    out("|---|---|---|---|---|---|");
    for (const a of r.after)
      out(
        `| ${a.w}x${a.h} | ${f1(a.flyP50)} / ${f1(a.flyP95)} / ${f1(a.flyMax)} | ${mb(a.heapAfterFly)} | ${a.holeFrames} / ${a.frames} | ${a.maxMissing} | ${a.fills} |`,
      );
  }
}

main().catch((err) => {
  console.error("Đo pool THẤT BẠI:", err);
  process.exit(1);
});
