// E2E THẬT "Canvas2D không trắng xoá" (#2149, từ #2130): Chrome headless KHÔNG CÓ WebGL (`--disable-3d-apis`: `getContext("webgl") === null` ở mọi bản Chrome, kể cả những bản còn
// giữ SwiftShader khi chỉ có `--disable-gpu`) mở client đã build (cảnh giả `?crowd=`, không cần máy chủ trò chơi). Phaser.AUTO rơi IM LẶNG sang Canvas2D, mà Canvas2D KHÔNG hỗ trợ `Image.setTint()`:
// ba lớp phủ nền trắng nhuộm bằng `setTint` (ánh sáng chung, vignette, sương) vẽ TRẮNG TINH. Ở bản đồ tối / sương dày (Hắc Phong Cốc, Âm Sương Trạch) bậc Cao, với sương + thời tiết + nước BẬT:
//   1. cảnh phải biết mình chạy Canvas2D (`renderer.type === Phaser.CANVAS`);
//   2. ba lớp phủ KHÔNG được dựng (`WorldScene.lightAmbient` / `lightVignette` ẩn, không có mảng sương);
//   3. màn hình KHÔNG trắng xoá: độ chói trung bình bốn GÓC (nơi vignette trắng đậm nhất) và độ chói trung bình toàn khung của canvas thật dưới ngưỡng.
//      Hiệu chuẩn (#2149, 390x844, Chrome 159): bản CÓ lỗi góc 212-214 / trung bình 189-196; bản sửa góc 140-150 / trung bình 148-158; ngưỡng ở giữa hai cụm.
// Đột biến: bỏ `overlayFlags` khỏi `applyLight` / `applyFog` (hoặc `detectRenderer`) thì ca 2 và 3 ĐỎ.
// Chạy: `npm run build -w client && npm run e2e:canvas2d -w server` (cần google-chrome). Tuỳ chọn: `--measure-only` (chỉ in số đo, không khẳng định).
import { execSync, type ChildProcess } from "node:child_process";
import { existsSync, mkdtempSync } from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import { Tab, listenWithRetry, removeTmpDirs, sleep } from "./e2e-kit";
import { launchChrome } from "./e2e-chrome";

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, "../..");
const clientDist = path.resolve(repoRoot, "client/dist");
const pickPort = () => 38000 + Math.floor(Math.random() * 2000);
let PORT = pickPort();
const CDP = 9800 + Math.floor(Math.random() * 300);
const out = (m: string) => console.log(m);
const MEASURE_ONLY = process.argv.includes("--measure-only");

/** Ngưỡng "không trắng xoá" (xem phần hiệu chuẩn ở `docs/HIEU_NANG_DI_DONG.md` mục 8). */
export const MAX_CORNER_LUMA = 180;
export const MAX_MEAN_LUMA = 176;

/** Số đo màu của canvas THẬT (Canvas2D đọc ngược được bằng `getImageData`): chói trung bình toàn khung, chói trung bình bốn góc (12 % x 12 %), tỉ lệ điểm gần trắng (chỉ để in: quá nhỏ ở cả hai bản nên KHÔNG dùng làm ngưỡng). */
const MEASURE_JS = `(() => {
  const c = window.__scene.game.canvas;
  const ctx = c.getContext("2d");
  if (!ctx) return JSON.stringify({ ok: false, why: "không đọc được canvas 2D" });
  const w = c.width, h = c.height;
  const d = ctx.getImageData(0, 0, w, h).data;
  const luma = (i) => 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
  let sum = 0, white = 0;
  for (let i = 0; i < d.length; i += 4) {
    sum += luma(i);
    if (d[i] >= 235 && d[i + 1] >= 235 && d[i + 2] >= 235) white++;
  }
  const cw = Math.max(1, Math.floor(w * 0.12)), ch = Math.max(1, Math.floor(h * 0.12));
  let cs = 0, cn = 0;
  for (const [x0, y0] of [[0, 0], [w - cw, 0], [0, h - ch], [w - cw, h - ch]])
    for (let y = y0; y < y0 + ch; y++) for (let x = x0; x < x0 + cw; x++) { cs += luma((y * w + x) * 4); cn++; }
  return JSON.stringify({ ok: true, w, h, mean: sum / (w * h), corners: cs / cn, nearWhite: white / (w * h) });
})()`;

async function main() {
  out("=== E2E THẬT Canvas2D (không WebGL) không trắng xoá: Chrome headless + client đã build ===");
  if (!existsSync(path.join(clientDist, "index.html"))) {
    execSync("npm run build -w client", { cwd: repoRoot, stdio: "inherit" });
  }
  const chromeDir = mkdtempSync(path.join(os.tmpdir(), "tien-gioi-e2e-canvas2d-chrome-"));
  const app = express();
  app.use(express.static(clientDist));
  const httpServer = http.createServer(app);
  try {
    PORT = await listenWithRetry(httpServer, PORT, { explicit: false, pick: pickPort });
  } catch (err) {
    await removeTmpDirs(chromeDir);
    throw err;
  }

  let chrome: ChildProcess | null = null;
  let tab: Tab | null = null;
  let failed: string | null = null;
  const ok = (m: string) => out(`  ✓ ${m}`);
  const must = (cond: boolean, msg: string) => {
    if (!cond) throw new Error(msg);
  };

  try {
    const launched = await launchChrome({
      cdpPort: CDP,
      userDataDir: chromeDir,
      log: out,
      // KHÔNG dùng cờ GPU mặc định (`getChromeGpuFlags` bật WebGL phần cứng / SwiftShader): ca này cần trình duyệt KHÔNG có WebGL
      customArgs: (port, dir) => [
        "--headless=new",
        "--no-sandbox",
        "--password-store=basic",
        "--disable-gpu",
        "--disable-3d-apis",
        `--remote-debugging-port=${port}`,
        `--user-data-dir=${dir}`,
        "--window-size=1280,720",
        "about:blank",
      ],
    });
    chrome = launched.chrome;
    tab = await Tab.open("A", launched.webSocketDebuggerUrl);
    const T = tab;
    const ev = (expr: string) => T.ev(expr) as Promise<any>;
    await T.send("Page.enable");
    await T.send("Runtime.enable");
    await T.send("Emulation.setDeviceMetricsOverride", {
      width: 390,
      height: 844,
      deviceScaleFactor: 1,
      mobile: true,
    });
    // bậc Cao: ánh sáng + vignette + sương đủ (bậc Thấp đã tắt cả ba nên không thấy lỗi)
    await T.send("Page.addScriptToEvaluateOnNewDocument", {
      source: `localStorage.setItem("tg_quality", "high"); localStorage.setItem("tg_newbie_guide_dismissed", "1");`,
    });

    const results: Record<string, { corners: number; nearWhite: number; mean: number }> = {};
    for (const mapId of ["hac_phong", "am_suong"]) {
      out(`\n--- bản đồ ${mapId} ---`);
      await T.send("Page.navigate", {
        url: `http://127.0.0.1:${PORT}/?map=${mapId}&crowd=5&debug=1&weather=1&fog=1&water=1`,
      });
      await T.waitFor(
        `!!window.__scene && !!window.__scene.game && !!window.__scene.game.canvas`,
        "cảnh dựng xong",
      );
      // không có WebGL thật sự (điều kiện của ca): ngoài cảnh, trình duyệt cũng không tạo được ngữ cảnh webgl
      const gl = await ev(
        `(() => { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl") || c.getContext("experimental-webgl")); })()`,
      );
      must(
        gl === false,
        "Chrome vẫn có WebGL: ca này cần trình duyệt KHÔNG có WebGL (kiểm cờ --disable-3d-apis)",
      );
      const type = await ev(`window.__scene.game.renderer.type`);
      ok(`renderer.type = ${type} (1 = Canvas2D)`);
      must(type === 1, `renderer.type phải là Phaser.CANVAS (1), nhận ${type}`);
      await sleep(1500); // cho vài khung vẽ (cảnh giả, thời tiết, bot)
      const info = JSON.parse(
        String(
          await ev(
            `JSON.stringify({ ambient: !!(window.__scene.lightAmbient && window.__scene.lightAmbient.visible), vignette: !!(window.__scene.lightVignette && window.__scene.lightVignette.visible), fog: (window.__scene.fogImages || []).length })`,
          ),
        ),
      );
      out(
        `  lớp phủ dựng: ánh sáng=${info.ambient} vignette=${info.vignette} sương=${info.fog} mảng`,
      );
      const m = JSON.parse(String(await ev(MEASURE_JS)));
      must(m.ok === true, `đo canvas lỗi: ${m.why}`);
      out(
        `  số đo canvas ${m.w}x${m.h}: chói TB ${m.mean.toFixed(1)}, chói TB bốn góc ${m.corners.toFixed(1)}, điểm gần trắng ${(m.nearWhite * 100).toFixed(2)} %`,
      );
      results[mapId] = { corners: m.corners, nearWhite: m.nearWhite, mean: m.mean };
      if (MEASURE_ONLY) continue;
      must(
        !info.ambient && !info.vignette && info.fog === 0,
        `Canvas2D vẫn dựng lớp phủ nhuộm bằng setTint (ánh sáng=${info.ambient}, vignette=${info.vignette}, sương=${info.fog})`,
      );
      ok("ba lớp phủ nhuộm bằng setTint KHÔNG được dựng ở Canvas2D");
      must(
        m.corners <= MAX_CORNER_LUMA,
        `bốn góc trắng xoá: chói TB ${m.corners.toFixed(1)} > ${MAX_CORNER_LUMA}`,
      );
      must(
        m.mean <= MAX_MEAN_LUMA,
        `màn hình sáng trắng: chói TB ${m.mean.toFixed(1)} > ${MAX_MEAN_LUMA}`,
      );
      ok(`màn hình không trắng xoá (góc <= ${MAX_CORNER_LUMA}, trung bình <= ${MAX_MEAN_LUMA})`);
    }
    must(T.errors.length === 0, `lỗi trang: ${T.errors.slice(0, 3).join(" | ")}`);
    ok("không có lỗi / ngoại lệ của trang");
    out(`\nTóm tắt số đo: ${JSON.stringify(results)}`);
  } catch (err) {
    failed = (err as Error).message;
  } finally {
    tab?.close();
    if (chrome) {
      const { killChrome } = await import("./e2e-kit");
      killChrome(chrome);
    }
    await new Promise<void>((r) => httpServer.close(() => r()));
    await removeTmpDirs(chromeDir);
  }
  if (failed) {
    out(`\n✗ ĐỎ: ${failed}`);
    process.exit(1);
  }
  out(MEASURE_ONLY ? "\n(--measure-only: chỉ in số đo)" : "\n✓ XANH: Canvas2D không trắng xoá.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
