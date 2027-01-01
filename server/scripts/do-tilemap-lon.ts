// ĐO chi phí tilemap của client khi bản đồ lớn (ngự kiếm, `docs/THIET_KE_NGU_KIEM.md` mục 7-8: K ước 220-390 nghìn đối tượng, "có thể hơn 100 MB", CHƯA đo).
// Vi đo DÙNG ĐÚNG CÁCH DỰNG CỦA GAME (`WorldScene.buildTiledVisual`): mỗi lớp `make.tilemap({ data: number[][], tileWidth: 16, tileHeight: 16 })` + `addTilesetImage` + `createLayer` +
// `setScale(2)`; ba lớp (ground, decor, over). Phaser tạo MỘT đối tượng `Tile` cho mỗi ô của mỗi lớp. KHÔNG sửa mã game, KHÔNG chạy game thật: chỉ Phaser + Chrome headless.
// Đo (mỗi cỡ, mỗi mức giảm CPU): thời gian dựng (số liệu + tilemap), heap JS giữ lại sau dọn rác (byte mỗi ô mỗi lớp), thời gian gỡ + heap còn sót (rò), thời gian mỗi khung sau khi dựng
// (`game.step`, khung nhìn 1280x720: chỉ ô trong khung nhìn được vẽ nên KHÔNG nên tăng theo cỡ bản đồ), và biến thể CẮT MẢNH (chỉ dựng cửa sổ 3x3 mảnh quanh camera).
// Chạy: `npx tsx server/scripts/do-tilemap-lon.ts [--cpu 1,4,6] [--sizes 96x96,128x112] [--chunk 64] [--json <tệp>]` (cần google-chrome; KHÔNG chạy cùng lúc với việc nặng khác: RAM).
// Không đăng ký vào `package.json` / e2e:all (công cụ đo, không phải ca kiểm).
import { type ChildProcess } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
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

/** Cỡ bản đồ (ô logic = ô tilemap: lớp Tiled 16 px phóng x2 lên TILE 32 nên MỘT ô logic = MỘT ô tilemap). */
const SIZES = arg("sizes", "96x96,128x112,128x128,160x160,192x168,288x252,384x336")
  .split(",")
  .map((s) => s.split("x").map(Number) as [number, number]);
const CPU = arg("cpu", "1,4,6").split(",").map(Number);
const CHUNK = Number(arg("chunk", "64"));
const LAYERS = 3;

const PAGE = `<!doctype html><meta charset="utf-8"><title>do tilemap</title>
<body style="margin:0"><div id="g"></div>
<script src="/phaser.js"></script>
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
// gid giả lập bản đồ thật: ~55% có ô, số gid 1..255 (phân bố không ảnh hưởng số đối tượng Tile: Phaser tạo Tile cho MỌI ô, kể cả rỗng)
function rows(w, h, seed) {
  let s = seed >>> 0;
  const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const data = [];
  for (let y = 0; y < h; y++) { const r = new Array(w); for (let x = 0; x < w; x++) r[x] = rnd() < 0.55 ? 1 + ((rnd() * 254) | 0) : 0; data.push(r); }
  return data;
}
function build(w, h, layers, seed) {
  const tms = [];
  for (let l = 0; l < layers; l++) {
    const tm = scene.make.tilemap({ data: rows(w, h, seed + l), tileWidth: 16, tileHeight: 16 });
    const set = tm.addTilesetImage("world", "world", 16, 16, 0, 0, 1);
    const layer = tm.createLayer(0, set, 0, 0);
    layer.setScale(2).setDepth(-10 + l);
    tms.push(tm);
  }
  return tms;
}
function frames(n) {
  const t0 = performance.now();
  for (let i = 0; i < n; i++) window.game_step(i);
  return (performance.now() - t0) / n;
}
window.game_step = (i) => scene.game.step(performance.now(), 16.7);
window.runFull = async (w, h, layers) => {
  await gcNow(); const h0 = MEM();
  const t0 = performance.now();
  const tms = build(w, h, layers, 7);
  const tBuild = performance.now() - t0;
  scene.cameras.main.centerOn(w * 16, h * 16); // giữa bản đồ (toạ độ thế giới: ô 32 px)
  await gcNow(); const h1 = MEM();
  frames(5); const tFrame = frames(60);
  const t1 = performance.now(); for (const t of tms) t.destroy(); const tDestroy = performance.now() - t1;
  await gcNow(); const h2 = MEM();
  return { w, h, layers, cells: w * h * layers, tBuild, heapKept: h1 - h0, bytesPerCell: (h1 - h0) / (w * h * layers), tFrame, tDestroy, heapLeft: h2 - h0 };
};
// Cắt mảnh: chỉ dựng cửa sổ 3x3 mảnh C x C quanh camera (layers lớp); đo heap, thời gian dựng cửa sổ, và một bước cuộn (gỡ 3 mảnh trái, dựng 3 mảnh phải)
window.runChunked = async (w, h, layers, C) => {
  await gcNow(); const h0 = MEM();
  const win = new Map(); // "cx,cy" -> tilemaps
  let built = 0;
  const mk = (cx, cy) => {
    const cw = Math.min(C, w - cx * C), ch = Math.min(C, h - cy * C);
    if (cw <= 0 || ch <= 0) return; // mảnh ngoài bản đồ (bản đồ nhỏ hơn cửa sổ 3x3)
    built += cw * ch * layers;
    win.set(cx + "," + cy, build(cw, ch, layers, cx * 131 + cy));
  };
  const cx0 = Math.max(0, ((w / 2 / C) | 0) - 1), cy0 = Math.max(0, ((h / 2 / C) | 0) - 1);
  const t0 = performance.now();
  for (let dy = 0; dy < 3; dy++) for (let dx = 0; dx < 3; dx++) mk(cx0 + dx, cy0 + dy);
  const tWindow = performance.now() - t0;
  const builtWindow = built; // chỉ cửa sổ ban đầu (bước cuộn dựng thêm mảnh sau đó)
  await gcNow(); const h1 = MEM();
  const t1 = performance.now();
  for (let dy = 0; dy < 3; dy++) { const old = win.get(cx0 + "," + (cy0 + dy)); if (old) old.forEach((t) => t.destroy()); win.delete(cx0 + "," + (cy0 + dy)); mk(cx0 + 3, cy0 + dy); }
  const tScroll = performance.now() - t1;
  await gcNow(); const h2 = MEM();
  for (const tms of win.values()) tms.forEach((t) => t.destroy());
  await gcNow(); const h3 = MEM();
  return { w, h, layers, C, windowCells: builtWindow, tWindow, heapKept: h1 - h0, tScroll, heapAfterScroll: h2 - h0, heapLeft: h3 - h0 };
};
// Cắt mảnh DÙNG LẠI lớp (pool 3x3 mảnh x layers lớp trong MỘT tilemap, MỘT tileset; lớp không bao giờ bị gỡ): cuộn = dời vị trí lớp + ghi lại chỉ số ô
window.runChunkedPool = async (w, h, layers, C) => {
  await gcNow(); const h0 = MEM();
  const map = scene.make.tilemap({ tileWidth: 16, tileHeight: 16, width: w, height: h });
  const set = map.addTilesetImage("world", "world", 16, 16, 0, 0, 1);
  const cols = Math.ceil(w / C), rowsC = Math.ceil(h / C);
  const cx0 = Math.max(0, ((w / 2 / C) | 0) - 1), cy0 = Math.max(0, ((h / 2 / C) | 0) - 1);
  const pool = []; // { layer, cx, cy, l }
  const fill = (e, cx, cy) => {
    const cw = Math.min(C, w - cx * C), ch = Math.min(C, h - cy * C);
    const rr = rows(cw, ch, cx * 131 + cy + e.l);
    for (let y = 0; y < C; y++) for (let x = 0; x < C; x++) { const v = y < ch && x < cw ? rr[y][x] : 0; e.layer.putTileAt(v > 0 ? v : -1, x, y, false); }
    e.layer.setPosition(cx * C * 32, cy * C * 32); e.cx = cx; e.cy = cy;
  };
  let n = 0;
  const t0 = performance.now();
  for (let dy = 0; dy < 3; dy++) for (let dx = 0; dx < 3; dx++) for (let l = 0; l < layers; l++) {
    const layer = map.createBlankLayer("p" + (n++), set, 0, 0, C, C, 16, 16);
    layer.setScale(2).setDepth(-10 + l);
    const e = { layer, cx: 0, cy: 0, l };
    fill(e, Math.min(cx0 + dx, cols - 1), Math.min(cy0 + dy, rowsC - 1));
    pool.push(e);
  }
  const tWindow = performance.now() - t0;
  const builtWindow = pool.length * C * C;
  await gcNow(); const h1 = MEM();
  // Một bước cuộn sang phải: ba mảnh cột trái (x layers lớp) dời sang cột mới ở bên phải cửa sổ
  const scrollOnce = (from, to) => { for (const e of pool) if (e.cx === from) fill(e, to, e.cy); };
  const t1 = performance.now();
  scrollOnce(Math.min(cx0, cols - 1), Math.min(cx0 + 3, cols - 1));
  const tScroll = performance.now() - t1;
  await gcNow(); const h2 = MEM();
  // Rò rỉ: 30 bước qua lại (cột trái nhất <-> cột phải nhất)
  let left = Math.min(cx0 + 1, cols - 1), right = Math.min(cx0 + 3, cols - 1);
  for (let k = 0; k < 30; k++) { const to = k % 2 ? left : right + 0; const from = k % 2 ? right : left; scrollOnce(from, to === from ? Math.max(0, from - 1) : to); }
  await gcNow(); const h2b = MEM();
  map.destroy();
  await gcNow(); const h3 = MEM();
  return { w, h, layers, C, windowCells: builtWindow, tWindow, heapKept: h1 - h0, tScroll, heapAfterScroll: h2 - h0, heapAfter30: h2b - h0, heapLeft: h3 - h0 };
};
// Cạm bẫy ghi nhận: gỡ một lớp động khỏi tilemap chung rồi tạo lại lớp cùng tên
window.pitfall = () => {
  const map = scene.make.tilemap({ tileWidth: 16, tileHeight: 16, width: 8, height: 8 });
  const set = map.addTilesetImage("world", "world", 16, 16, 0, 0, 1);
  const a = map.createBlankLayer("a", set, 0, 0, 8, 8, 16, 16);
  const b = map.createBlankLayer("b", set, 0, 0, 8, 8, 16, 16);
  const before = map.layers.length;
  map.destroyLayer(a);
  const after = map.layers.length;
  const reuse = map.createBlankLayer("a", set, 0, 0, 8, 8, 16, 16);
  const out = { layersBefore: before, layersAfterDestroy: after, reuseNameIsNull: reuse === null, bLayerIndex: b.layerIndex, bActualIndex: map.layers.findIndex((l) => l.tilemapLayer === b) };
  map.destroy();
  return out;
};
</script>`;

interface Full {
  w: number;
  h: number;
  layers: number;
  cells: number;
  tBuild: number;
  heapKept: number;
  bytesPerCell: number;
  tFrame: number;
  tDestroy: number;
  heapLeft: number;
}
interface Chunked {
  /** Chỉ biến thể pool: heap sau 30 bước cuộn qua lại (phải bằng heap sau một bước: lớp không bị gỡ nên không rò). */
  heapAfter30?: number;
  w: number;
  h: number;
  layers: number;
  C: number;
  windowCells: number;
  tWindow: number;
  heapKept: number;
  tScroll: number;
  heapAfterScroll: number;
  heapLeft: number;
}

const mb = (b: number) => (b / 1048576).toFixed(1);
const ms = (t: number) => t.toFixed(0);

async function main() {
  const CDP = await freePort();
  const phaserPath = path.join(repoRoot, "node_modules/phaser/dist/phaser.min.js");
  const phaser = readFileSync(phaserPath);
  const server = http.createServer((req, res) => {
    if (req.url === "/phaser.js") {
      res.setHeader("content-type", "text/javascript");
      res.end(phaser);
    } else {
      res.setHeader("content-type", "text/html");
      res.end(PAGE);
    }
  });
  const PORT = await listenWithRetry(server, await freePort(), {
    explicit: false,
    pick: () => 46000 + Math.floor(Math.random() * 2000),
  });
  const chromeDir = mkdtempSync(path.join(os.tmpdir(), "tien-gioi-do-tilemap-"));
  let chrome: ChildProcess | null = null;
  let tab: Tab | null = null;
  let pitfall: Record<string, unknown> | undefined;
  const results: { cpu: number; full: Full[]; chunked: Chunked[]; pool: Chunked[] }[] = [];
  try {
    const launched = await launchChrome({
      cdpPort: CDP,
      userDataDir: chromeDir,
      log: out,
      extraFlags: ["--enable-precise-memory-info", "--js-flags=--expose-gc"],
    });
    chrome = launched.chrome;
    tab = await Tab.open("DO", launched.webSocketDebuggerUrl);
    const T = tab;
    await T.send("Page.navigate", { url: `http://127.0.0.1:${PORT}/` });
    await T.waitFor(`typeof window.runFull === 'function'`, "trang đo", 30000);
    await T.ev(`window.ready`);
    out(
      `Phaser ${(await T.ev(`Phaser.VERSION`)) as string}, Chrome headless, ${LAYERS} lớp, mảnh ${CHUNK}x${CHUNK}`,
    );
    pitfall = (await T.ev(`window.pitfall()`)) as Record<string, unknown>;
    for (const cpu of CPU) {
      await T.send("Emulation.setCPUThrottlingRate", { rate: cpu });
      const full: Full[] = [];
      const chunked: Chunked[] = [];
      const pool: Chunked[] = [];
      for (const [w, h] of SIZES) {
        full.push((await T.ev(`window.runFull(${w}, ${h}, ${LAYERS})`)) as Full);
        chunked.push((await T.ev(`window.runChunked(${w}, ${h}, ${LAYERS}, ${CHUNK})`)) as Chunked);
        const sh = (await T.ev(
          `window.runChunkedPool(${w}, ${h}, ${LAYERS}, ${CHUNK})`,
        )) as Chunked & {
          err?: string;
        };
        if (sh.err) throw new Error(`biến thể pool lỗi: ${sh.err}`);
        pool.push(sh);
      }
      results.push({ cpu, full, chunked, pool });
      await T.send("Emulation.setCPUThrottlingRate", { rate: 1 });
    }
  } finally {
    tab?.close();
    killChrome(chrome);
    await new Promise<void>((r) => server.close(() => r()));
    await removeTmpDirs(chromeDir);
  }

  for (const r of results) {
    out(`\n### Dựng CẢ bản đồ (${LAYERS} lớp), CPU x${r.cpu}`);
    out(
      "| Cỡ (ô) | Đối tượng Tile | Dựng (ms) | Heap giữ (MB) | Byte / ô / lớp | Gỡ (ms) | Heap sót (MB) | Khung (ms) |",
    );
    out("|---|---|---|---|---|---|---|---|");
    for (const f of r.full)
      out(
        `| ${f.w}x${f.h} | ${f.cells.toLocaleString("vi-VN")} | ${ms(f.tBuild)} | ${mb(f.heapKept)} | ${f.bytesPerCell.toFixed(0)} | ${ms(f.tDestroy)} | ${mb(f.heapLeft)} | ${f.tFrame.toFixed(2)} |`,
      );
    out(`\n### Cắt MẢNH ${CHUNK}x${CHUNK} (cửa sổ 3x3 mảnh, ${LAYERS} lớp), CPU x${r.cpu}`);
    out(
      "| Bản đồ | Ô dựng | Dựng cửa sổ (ms) | Heap giữ (MB) | Một bước cuộn (ms) | Heap sau cuộn (MB) | Heap sót (MB) |",
    );
    out("|---|---|---|---|---|---|---|");
    for (const c of r.chunked)
      out(
        `| ${c.w}x${c.h} | ${c.windowCells.toLocaleString("vi-VN")} | ${ms(c.tWindow)} | ${mb(c.heapKept)} | ${ms(c.tScroll)} | ${mb(c.heapAfterScroll)} | ${mb(c.heapLeft)} |`,
      );
    out(
      `\n### Cắt MẢNH ${CHUNK}x${CHUNK} DÙNG LẠI lớp (pool 3x3 x 3 lớp trong 1 tilemap, 1 tileset), CPU x${r.cpu}`,
    );
    out(
      "| Bản đồ | Ô dựng | Dựng cửa sổ (ms) | Heap giữ (MB) | Một bước cuộn (ms) | Heap sau 1 bước (MB) | Heap sau 30 bước (MB) | Heap sót (MB) |",
    );
    out("|---|---|---|---|---|---|---|---|");
    for (const c of r.pool)
      out(
        `| ${c.w}x${c.h} | ${c.windowCells.toLocaleString("vi-VN")} | ${ms(c.tWindow)} | ${mb(c.heapKept)} | ${ms(c.tScroll)} | ${mb(c.heapAfterScroll)} | ${mb(c.heapAfter30 ?? 0)} | ${mb(c.heapLeft)} |`,
      );
  }
  out("\n### Cạm bẫy Phaser 3.90: gỡ lớp động khỏi tilemap chung");
  out(JSON.stringify(pitfall ?? {}, null, 2));
  const jsonPath = arg("json", "");
  if (jsonPath) writeFileSync(jsonPath, JSON.stringify(results, null, 2));
}

main().catch((err) => {
  console.error("Đo tilemap THẤT BẠI:", err);
  process.exit(1);
});
