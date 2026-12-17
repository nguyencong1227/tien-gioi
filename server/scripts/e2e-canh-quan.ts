// E2E THẬT cảnh quan đa dạng, lát L2 (#2146 mục 84): Chrome headless + client đã build, cảnh giả `?crowd=`, bản đồ `kiem_trach` (2325 ô cây, nhiều nhất), lớp hình Tiled BẬT (`visual=1`), CPU giảm 4x.
// Khẳng định, trên Chrome thật:
//   0. KHÔNG có `?scenery=1` (mặc định): không có số liệu cảnh quan, mọi cây là sprite mặc định (không nhuộm, cùng cỡ), không bộ mờ che người;
//   1. CÓ `?scenery=1`: việc rải CHIA LÁT (nhiều lát, mỗi khung <= ngân sách), không dựng trong một khung (khung dài nhất trong lúc rải dưới ngưỡng); xong thì thay cây MỘT lần;
//   2. các khuôn phủ ĐÚNG số ô `T.Tree` (không thiếu: ô chặn không trống hình; không thừa), có nhiều loài (>= 4 màu nhuộm), có cổ thụ (cây cao >= 3 ô);
//   3. VA CHẠM KHÔNG ĐỔI: `map.tiles` y hệt trước và sau (đồ hoạ không đổi ô logic);
//   4. cổ thụ vào bộ mờ che người (L3): người chơi của mình đứng sau cổ thụ thì cổ thụ mờ;
//   5. bản đồ khác (`lac_ha`) cũng chạy.
// Đột biến: bỏ `stepScenery` khỏi `update` thì ca 1 đỏ; thay cây không kiểm phủ thì ca 2 đỏ khi catalog thiếu.
// Chạy: `npm run build -w client && npm run e2e:canh-quan -w server` (cần google-chrome).
import { execSync, type ChildProcess } from "node:child_process";
import { existsSync, mkdtempSync } from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import { Tab, killChrome, listenWithRetry, removeTmpDirs, sleep } from "./e2e-kit";
import { launchChrome } from "./e2e-chrome";

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, "../..");
const clientDist = path.resolve(repoRoot, "client/dist");
const pickPort = () => 38000 + Math.floor(Math.random() * 2000);
let PORT = pickPort();
const CDP = 9800 + Math.floor(Math.random() * 300);
const out = (m: string) => console.log(m);
/** Khung dài nhất cho phép trong lúc rải (ms, CPU 4x): ngân sách 1,5 ms mỗi khung + khung thường ~16 ms; ngưỡng rộng để không đỏ oan khi máy chung tải. */
const MAX_FRAME_MS = 60;

async function main() {
  out("=== E2E THẬT cảnh quan đa dạng (L2): Chrome headless, CPU 4x ===");
  if (!existsSync(path.join(clientDist, "index.html"))) {
    execSync("npm run build -w client", { cwd: repoRoot, stdio: "inherit" });
  }
  const chromeDir = mkdtempSync(path.join(os.tmpdir(), "tien-gioi-e2e-canh-quan-chrome-"));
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
    const launched = await launchChrome({ cdpPort: CDP, userDataDir: chromeDir, log: out });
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
    await T.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await T.send("Page.addScriptToEvaluateOnNewDocument", {
      source: `localStorage.setItem("tg_quality", "mid"); localStorage.setItem("tg_newbie_guide_dismissed", "1");
        window.__frames = []; window.__stepLog = []; (() => { let last = performance.now(); const f = (t) => { window.__frames.push(Math.round(t - last)); last = t; const sc = window.__scene; window.__stepLog.push(sc && sc.scenery ? sc.scenery.steps : -1); requestAnimationFrame(f); }; requestAnimationFrame(f); })();`,
    });
    const open = async (query: string) => {
      await T.send("Page.navigate", { url: `http://127.0.0.1:${PORT}/?${query}` });
      await T.waitFor(
        `!!window.__scene && !!window.__scene.state?.players`,
        "cảnh dựng xong",
        60000,
      );
      await T.waitFor(
        `(window.__scene.visualTrees || []).length > 100`,
        "cây sprite dựng xong",
        60000,
      );
    };
    const tilesHash = `(() => { const t = window.__scene.map.tiles; let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t[i]; h = Math.imul(h, 16777619); } return h >>> 0; })()`;

    // ---------------------------------------------------------------- 0. mặc định: không đổi gì
    await open("map=kiem_trach&crowd=3&debug=1&visual=1");
    await sleep(2500);
    const d0 = JSON.parse(
      String(
        await ev(
          `JSON.stringify({ sc: !!window.__scene.scenery, occ: !!window.__scene.occ, n: window.__scene.visualTrees.length, tinted: window.__scene.visualTrees.filter((t) => t.tintTopLeft !== 0xffffff).length, scales: [...new Set(window.__scene.visualTrees.map((t) => t.scaleX))] })`,
        ),
      ),
    );
    out(`  mặc định: ${JSON.stringify(d0)}`);
    must(d0.sc === false && d0.occ === false, "mặc định phải không có cảnh quan / bộ mờ");
    must(d0.tinted === 0 && d0.scales.length === 1, "mặc định mọi cây phải cùng cỡ và không nhuộm");
    ok(`mặc định (không ?scenery=1): ${d0.n} cây mặc định, không nhuộm, cùng cỡ, không cảnh quan`);

    // ---------------------------------------------------------------- 1. ?scenery=1: chia lát
    await T.send("Page.navigate", { url: "about:blank" });
    await T.send("Page.navigate", {
      url: `http://127.0.0.1:${PORT}/?map=kiem_trach&crowd=3&debug=1&visual=1&scenery=1`,
    });
    await T.waitFor(`!!window.__scene && !!window.__scene.state?.players`, "cảnh dựng xong", 60000);
    await T.waitFor(
      `(window.__scene.visualTrees || []).length > 100`,
      "cây sprite dựng xong",
      60000,
    );
    const hashBefore = Number(await ev(tilesHash));
    const f0 = Number(await ev(`window.__frames.length`)); // chỉ tính khung TỪ LÚC cây mặc định đã dựng (loại khung tải trang)
    const t0 = Date.now();
    await T.waitFor(
      `!!window.__scene.scenery && window.__scene.scenery.state !== "running"`,
      "cảnh quan rải xong",
      45000,
    );
    const wall = Date.now() - t0;
    const st = JSON.parse(String(await ev(`JSON.stringify(window.__scene.scenery)`)));
    out(`  cảnh quan: ${JSON.stringify(st)} (chờ ${wall} ms)`);
    must(
      st.state === "done",
      `cảnh quan phải thay cây (state ${st.state}; phủ ${st.covered} / ${st.treeCells})`,
    );
    must(st.steps >= 100, `việc rải phải chia NHIỀU lát (>= 100), thấy ${st.steps}`);
    // tiến độ TRẢI QUA nhiều khung (ngân sách mỗi khung), không xong trong một khung: đếm số giá trị `steps` khác nhau thấy ở các khung liên tiếp
    const progress = (
      JSON.parse(String(await ev(`JSON.stringify(window.__stepLog)`))) as number[]
    ).filter((v) => v > 0);
    const distinct = new Set(progress).size;
    out(`  tiến độ rải thấy ở ${distinct} khung khác nhau (tối đa ${Math.max(...progress)} lát)`);
    must(
      distinct >= 5,
      `việc rải phải trải qua >= 5 khung (ngân sách mỗi khung), thấy ${distinct}`,
    );
    ok(`việc rải trải qua ${distinct} khung (không dựng một lần trong một khung)`);
    ok(
      `việc rải chia ${st.steps} lát, tổng ${st.ms.toFixed(0)} ms CPU (CPU 4x), thay cây trong ${st.applyMs.toFixed(0)} ms`,
    );
    const frames: number[] = JSON.parse(
      String(await ev(`JSON.stringify(window.__frames.slice(${f0}))`)),
    );
    const worst = Math.max(...frames);
    out(
      `  khung dài nhất trong lúc rải + thay cây: ${worst} ms (ngưỡng ${MAX_FRAME_MS} ms, ${frames.length} khung)`,
    );
    must(frames.length > 10, `quá ít khung lấy mẫu (${frames.length})`);
    must(
      worst <= MAX_FRAME_MS,
      `khung dài nhất ${worst} ms > ${MAX_FRAME_MS} ms: việc rải / thay cây chiếm khung quá lâu (CPU 4x)`,
    );
    ok(`không khung nào > ${MAX_FRAME_MS} ms trong lúc rải + thay cây (dài nhất ${worst} ms)`);
    must(
      st.applyMs < 250,
      `thay cây mất ${st.applyMs.toFixed(0)} ms trong MỘT khung (CPU 4x): quá lâu, cần chia lát`,
    );
    ok("thay cây trong một khung dưới 250 ms ở CPU 4x");
    // cây mặc định đã thay được huỷ DẦN rồi hết (không rò sprite)
    await T.waitFor(
      `window.__scene.retiringTrees.length === 0`,
      "huỷ hết cây mặc định đã thay",
      15000,
    );
    ok("cây mặc định đã thay được huỷ hết (không rò sprite)");

    // ---------------------------------------------------------------- 2. phủ đúng, nhiều loài, có cổ thụ
    must(st.covered === st.treeCells, `khuôn phủ ${st.covered} ô, bản đồ có ${st.treeCells} ô cây`);
    ok(`khuôn phủ ĐÚNG ${st.treeCells} ô cây (không thiếu, không thừa)`);
    const look = JSON.parse(
      String(
        await ev(
          `JSON.stringify({ n: window.__scene.visualTrees.length, tints: [...new Set(window.__scene.visualTrees.map((t) => t.tintTopLeft))].length, tall: window.__scene.visualTrees.filter((t) => t.displayHeight >= 96).length, huge: window.__scene.visualTrees.filter((t) => t.displayHeight >= 128).length, destroyed: window.__scene.visualTrees.filter((t) => !t.scene).length })`,
        ),
      ),
    );
    out(`  cây sau khi thay: ${JSON.stringify(look)}`);
    must(look.destroyed === 0, "không được còn sprite đã huỷ trong danh sách cây");
    must(look.tints >= 5, `cần nhiều màu / loài (>= 5), thấy ${look.tints}`);
    must(
      look.tall >= 10 && look.huge >= 1,
      `cần cổ thụ (>= 10 cây cao >= 96 px, >= 1 cây 128 px), thấy ${look.tall} / ${look.huge}`,
    );
    ok(
      `nhiều loài (${look.tints} màu nhuộm), ${look.tall} cổ thụ cao >= 3 ô (${look.huge} cây 3x3)`,
    );

    // ---------------------------------------------------------------- 3. va chạm không đổi
    const hashAfter = Number(await ev(tilesHash));
    must(hashAfter === hashBefore, "map.tiles đã đổi: đồ hoạ KHÔNG được đổi va chạm");
    ok("va chạm KHÔNG đổi: map.tiles y hệt trước và sau khi thay cây");

    // ---------------------------------------------------------------- 4. cổ thụ vào bộ mờ che người
    must(
      Boolean(await ev(`!!window.__scene.occ`)),
      "có cổ thụ cao >= 3 ô thì phải có bộ mờ che người",
    );
    const pick = JSON.parse(
      String(
        await ev(`(() => {
          const ts = window.__scene.visualTrees;
          for (let i = 0; i < ts.length; i++) {
            const t = ts[i];
            if (t.displayHeight < 96 || t.x < 300 || t.y < 400) continue;
            if (ts.some((o, j) => j !== i && o.displayHeight >= 96 && Math.abs(o.x - t.x) < 160 && Math.abs(o.y - t.y) < 220)) continue;
            return JSON.stringify({ i, x: t.x, y: t.y });
          }
          return JSON.stringify(null);
        })()`),
      ),
    );
    must(pick !== null, "không tìm được cổ thụ đứng riêng");
    await ev(
      `(() => { const sc = window.__scene; const me = sc.me(); me.x = ${pick.x}; me.y = ${pick.y - 30}; if ('px' in me) { me.px = ${pick.x}; me.py = ${pick.y - 30}; } sc.predX = ${pick.x}; sc.predY = ${pick.y - 30}; sc.corrX = 0; sc.corrY = 0; sc.pending && (sc.pending.length = 0); })()`,
    );
    const t1 = Date.now();
    let a = 1;
    while (a > 0.5 && Date.now() - t1 < 4000) {
      await sleep(60);
      a = Number(await ev(`window.__scene.visualTrees[${pick.i}].alpha`));
    }
    must(a <= 0.5 && a >= 0.35, `cổ thụ phải mờ khi người chơi đứng sau (alpha ${a})`);
    ok(`cổ thụ mờ về ${a.toFixed(2)} khi người chơi đứng sau (L3 chạy với cổ thụ thật)`);

    // ---------------------------------------------------------------- 5. bản đồ khác
    await T.send("Page.navigate", {
      url: `http://127.0.0.1:${PORT}/?map=lac_ha&crowd=3&debug=1&visual=1&scenery=1`,
    });
    await T.waitFor(`!!window.__scene && !!window.__scene.state?.players`, "cảnh dựng xong", 60000);
    await T.waitFor(
      `!!window.__scene.scenery && window.__scene.scenery.state !== "running"`,
      "cảnh quan rải xong",
      45000,
    );
    const st2 = JSON.parse(String(await ev(`JSON.stringify(window.__scene.scenery)`)));
    must(st2.state === "done" && st2.covered === st2.treeCells, `lac_ha: ${JSON.stringify(st2)}`);
    ok(`lac_ha cũng chạy: ${st2.objects} vật, phủ ${st2.treeCells} ô cây`);

    must(T.errors.length === 0, `lỗi trang: ${T.errors.slice(0, 3).join(" | ")}`);
    ok("không có lỗi / ngoại lệ của trang");
  } catch (err) {
    failed = (err as Error).message;
  } finally {
    tab?.close();
    if (chrome) killChrome(chrome);
    await new Promise<void>((r) => httpServer.close(() => r()));
    await removeTmpDirs(chromeDir);
  }
  if (failed) {
    out(`\n✗ ĐỎ: ${failed}`);
    process.exit(1);
  }
  out("\n✓ XANH: cảnh quan đa dạng (L2).");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
