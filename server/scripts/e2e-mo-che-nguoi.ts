// E2E THẬT "mờ khi che người" (L3 của #2146, D8 của A ở #2155): Chrome headless + client đã build, cảnh giả `?crowd=` (không cần máy chủ trò chơi), bản đồ `kiem_trach` với lớp hình Tiled BẬT (`visual=1`: cây là
// sprite) và ngưỡng vật che hạ xuống 2 ô (`occ=2`: cây hiện nay cao 2 ô; mặc định 3 nên bình thường không có vật che nào). Khẳng định, trên Chrome thật:
//   0. mặc định (không `occ`): KHÔNG có bộ mờ nào (cây cao 2 ô không phải vật che) và mọi cây alpha 1;
//   1. người chơi của MÌNH đứng ngay sau một cây (độ sâu nhỏ hơn gốc cây, trong tán): cây đó mờ về ~0,45 (không dưới 0,35); cây khác xa nguyên vẹn;
//   2. đứng TRƯỚC cây (độ sâu lớn hơn gốc): cây KHÔNG mờ;
//   3. đi ra khỏi sau tán: cây vẫn mờ trong độ trễ giữ (>= 400 ms; đo từng khung bằng đồng hồ cảnh) rồi sáng lại về 1 DẦN (không nháy);
//   4. giảm chuyển động (`prefers-reduced-motion`): mờ / sáng TỨC THÌ (chỉ hai giá trị alpha, không trung gian).
// Đột biến: bỏ `stepOcclusion` khỏi `update` thì ca 1 đỏ; bỏ độ trễ giữ thì ca 3 đỏ.
// Chạy: `npm run build -w client && npm run e2e:mo-che-nguoi -w server` (cần google-chrome).
import { type ChildProcess } from "node:child_process";
import { mkdtempSync } from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import {
  Tab,
  killChrome,
  listenWithRetry,
  removeTmpDirs,
  sleep,
  ensureClientDist,
} from "./e2e-kit";
import { launchChrome } from "./e2e-chrome";

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, "../..");
const clientDist = path.resolve(repoRoot, "client/dist");
const pickPort = () => 38000 + Math.floor(Math.random() * 2000);
let PORT = pickPort();
const CDP = 9800 + Math.floor(Math.random() * 300);
const out = (m: string) => console.log(m);

async function main() {
  out("=== E2E THẬT mờ khi che người: Chrome headless + client đã build ===");
  ensureClientDist(repoRoot);
  const chromeDir = mkdtempSync(path.join(os.tmpdir(), "tien-gioi-e2e-mo-che-nguoi-chrome-"));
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
    await T.send("Page.addScriptToEvaluateOnNewDocument", {
      source: `localStorage.setItem("tg_quality", "mid"); localStorage.setItem("tg_newbie_guide_dismissed", "1");`,
    });
    // L5 PR3: cảnh quan BẬT mặc định và thay `visualTrees` giữa chừng; ca này kiểm độ mờ của cây MẶC ĐỊNH nên mọi lệnh mở trang TẮT tường minh bằng `&scenery=0`
    // (cây cảnh quan bị che người là việc của `e2e:canh-quan` + `occlusion.test.ts`).
    const open = async (query: string) => {
      // Kiếm Trạch có khu dân cư (mục 117): nhà luôn mờ khi che người nên cảnh có sẵn bộ mờ; ca này chỉ đo CÂY nên tắt khu dân cư
      await T.send("Page.navigate", { url: `http://127.0.0.1:${PORT}/?${query}&khudancu=0` });
      await T.waitFor(
        `!!window.__scene && !!window.__scene.game && !!window.__scene.state?.players`,
        "cảnh dựng xong",
      );
      // lớp hình Tiled về MUỘN sau cảnh (gói + ảnh tải về rồi dựng lại): chờ có cây sprite
      await T.waitFor(
        `(window.__scene.visualTrees || []).length > 100`,
        "cây sprite dựng xong",
        30000,
      );
      await sleep(600); // qua tween làm mờ chuyển bản đồ
    };

    // ---------------------------------------------------------------- 0. mặc định: không vật che nào
    await open("map=kiem_trach&crowd=3&debug=1&visual=1&scenery=0");
    const def = await ev(
      `JSON.stringify({ occ: !!window.__scene.occ, trees: window.__scene.visualTrees.length, allOne: window.__scene.visualTrees.every((t) => t.alpha === 1) })`,
    );
    const d0 = JSON.parse(String(def));
    out(`  mặc định: ${JSON.stringify(d0)}`);
    must(d0.occ === false, "mặc định (cây cao 2 ô) KHÔNG được có bộ mờ che người");
    must(d0.allOne === true, "mặc định: mọi cây phải alpha 1");
    ok("mặc định: cây cao 2 ô không phải vật che, không có bộ mờ nào");

    // ---------------------------------------------------------------- bật ngưỡng 2 ô
    await open("map=kiem_trach&crowd=3&debug=1&visual=1&occ=2&scenery=0");
    must(Boolean(await ev(`!!window.__scene.occ`)), "occ=2: phải có bộ mờ");
    ok("occ=2: có bộ mờ che người");

    // chọn một cây đứng RIÊNG (không cây nào khác trong 3 ô quanh) và đủ xa trấn để người chơi không bị ép về chỗ cũ
    const pick = JSON.parse(
      String(
        await ev(`(() => {
          const ts = window.__scene.visualTrees;
          const near = (a, b) => Math.abs(a.x - b.x) < 96 && Math.abs(a.y - b.y) < 140;
          for (let i = 0; i < ts.length; i++) {
            const t = ts[i];
            if (t.x < 300 || t.y < 300) continue;
            if (ts.some((o, j) => j !== i && near(t, o))) continue;
            return JSON.stringify({ i, x: t.x, y: t.y, w: t.displayWidth, h: t.displayHeight });
          }
          return JSON.stringify(null);
        })()`),
      ),
    );
    must(pick !== null, "không tìm được cây đứng riêng");
    out(`  cây thử: ${JSON.stringify(pick)}`);
    const setMe = (x: number, y: number) =>
      ev(
        `(() => { const sc = window.__scene; const me = sc.me(); me.x = ${x}; me.y = ${y}; if ('px' in me) { me.px = ${x}; me.py = ${y}; } sc.predX = ${x}; sc.predY = ${y}; sc.corrX = 0; sc.corrY = 0; sc.pending && (sc.pending.length = 0); return 1; })()`,
      );
    const alphaOf = async (i: number) => Number(await ev(`window.__scene.visualTrees[${i}].alpha`));
    const waitAlpha = async (i: number, pred: (a: number) => boolean, label: string, ms = 3000) => {
      const t0 = Date.now();
      let a = await alphaOf(i);
      while (!pred(a) && Date.now() - t0 < ms) {
        await sleep(50);
        a = await alphaOf(i);
      }
      must(pred(a), `${label}: alpha cây = ${a}`);
      return a;
    };

    // ---------------------------------------------------------------- 2. đứng TRƯỚC cây: không mờ
    await setMe(pick.x, pick.y + 40);
    await sleep(800);
    const front = await alphaOf(pick.i);
    must(front === 1, `đứng TRƯỚC cây mà cây mờ (alpha ${front})`);
    ok("đứng trước cây: cây không mờ");

    // ---------------------------------------------------------------- 1. đứng SAU cây: mờ
    await setMe(pick.x, pick.y - 24);
    const faded = await waitAlpha(pick.i, (a) => a <= 0.5, "đứng sau cây phải mờ");
    must(faded >= 0.35, `mờ quá sàn 0,35: ${faded}`);
    ok(`đứng sau cây: cây mờ về ${faded.toFixed(2)} (sàn 0,35)`);
    const others = Number(
      await ev(
        `window.__scene.visualTrees.filter((t, j) => j !== ${pick.i} && t.alpha < 1).length`,
      ),
    );
    must(others <= 2, `quá nhiều cây khác bị mờ (${others})`);
    ok(`cây khác không bị mờ lây (${others} cây kề bị mờ)`);

    // ---------------------------------------------------------------- 3. ra khỏi sau tán: giữ >= 400 ms rồi sáng (đo theo TỪNG KHUNG bằng đồng hồ cảnh, không bằng sleep của Node)
    // Bộ ghi chạy TRONG trang: đặt vị trí rồi ghi (thời gian cảnh, alpha) mỗi khung; t0 là thời gian cảnh lúc đặt vị trí nên không đua với độ trễ bộ hẹn giờ của Node.
    // `den`: dừng ngay khi alpha tới mức cuối mong đợi (1 = sáng hẳn, 0.45 = mờ hẳn), `ms` chỉ là hạn trên. Máy chậm (khung ~70 ms) thì Phaser kẹp delta nên quãng sáng dần (và quãng hình người trôi tới chỗ mới) dài hơn nhiều so với đồng hồ cảnh: cửa sổ cố định 1,6 s từng đỏ oan trên CI.
    const record = async (
      x: number,
      y: number,
      ms: number,
      den?: 1 | 0.45,
    ): Promise<{ t: number; a: number }[]> =>
      JSON.parse(
        String(
          await ev(`new Promise((resolve) => {
            const sc = window.__scene; const im = sc.visualTrees[${pick.i}]; const me = sc.me();
            me.x = ${x}; me.y = ${y}; if ('px' in me) { me.px = ${x}; me.py = ${y}; }
            sc.predX = ${x}; sc.predY = ${y}; sc.corrX = 0; sc.corrY = 0; sc.pending && (sc.pending.length = 0);
            const t0 = sc.time.now; const rows = [];
            const tick = () => { rows.push({ t: Math.round(sc.time.now - t0), a: Number(im.alpha.toFixed(3)) }); if (sc.time.now - t0 < ${ms} && !(rows.length > 1 && Math.abs(im.alpha - ${den ?? -1}) < 0.001)) requestAnimationFrame(tick); else resolve(JSON.stringify(rows)); };
            tick();
          })`),
        ),
      );
    await setMe(pick.x, pick.y - 24); // đang sau tán, đã mờ hẳn
    await waitAlpha(pick.i, (a) => a <= 0.46, "đứng sau cây phải mờ hẳn");
    const leave = await record(pick.x, pick.y + 60, 10000, 1);
    const early = leave.filter((r) => r.t < 350);
    // số khung phụ thuộc tốc độ máy (CI chậm: 5 khung trong 350 ms, đỏ oan ở nightly thử 17/12): chỉ cần ĐỦ KHUNG ĐỂ CHỨNG MINH độ trễ giữ, tức có khung ở cuối cửa sổ
    // (>= 200 ms sau khi rời tán, mọi khung tới đó vẫn mờ <= 0,5) thay vì đòi một số khung cố định
    const lastEarly = early.length > 0 ? Math.max(...early.map((r) => r.t)) : -1;
    must(
      early.length >= 2 && lastEarly >= 200,
      `quá ít khung lấy mẫu để chứng minh độ trễ giữ (${early.length} khung, khung cuối ở ${lastEarly} ms; cần >= 2 khung và khung cuối >= 200 ms)`,
    );
    must(
      early.every((r) => r.a <= 0.5),
      `trong 350 ms đầu sau khi ra khỏi tán cây phải VẪN mờ (độ trễ giữ >= 400 ms); thấy alpha tối đa ${Math.max(...early.map((r) => r.a))}`,
    );
    ok(
      `ra khỏi sau tán: ${early.length} khung đầu (<350 ms, khung cuối ở ${lastEarly} ms) cây vẫn mờ <= 0,5 (độ trễ giữ)`,
    );
    const lit = leave.find((r) => r.a === 1);
    must(lit !== undefined, "cây phải sáng lại về 1 sau độ trễ giữ");
    must(lit!.t >= 380, `cây sáng lại sau ${lit!.t} ms < 380 ms`);
    ok(`cây sáng lại về 1 sau ${lit!.t} ms (độ trễ giữ + sáng dần)`);
    const mid = leave.filter((r) => r.a > 0.46 && r.a < 0.99);
    must(mid.length > 0, "sáng lại phải DẦN (có giá trị trung gian) khi không giảm chuyển động");
    ok(`sáng dần qua ${mid.length} khung trung gian (không giảm chuyển động)`);
    must(
      Number(await ev(`window.__scene.occ.fader.activeCount`)) === 0,
      "tập hoạt động phải rỗng khi mọi cây đã sáng",
    );
    ok("tập hoạt động rỗng (không tốn gì khi không ai sau tán)");
    // mờ đi cũng DẦN
    const dim = await record(pick.x, pick.y - 24, 10000, 0.45);
    must(
      dim.some((r) => r.a > 0.46 && r.a < 0.99),
      "mờ đi phải DẦN (có giá trị trung gian) khi không giảm chuyển động",
    );
    ok("mờ đi dần (có khung trung gian)");

    // ---------------------------------------------------------------- 4. giảm chuyển động: mờ / sáng TỨC THÌ (chỉ có hai giá trị 1 và ~0,45)
    await T.send("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-reduced-motion", value: "reduce" }],
    });
    await open("map=kiem_trach&crowd=3&debug=1&visual=1&occ=2&scenery=0");
    await setMe(pick.x, pick.y + 60);
    await sleep(700);
    const rmIn = await record(pick.x, pick.y - 24, 10000, 0.45);
    const rmOut = await record(pick.x, pick.y + 60, 10000, 1);
    const vals = new Set([...rmIn, ...rmOut].map((r) => r.a));
    out(`  giảm chuyển động: các giá trị alpha thấy = ${JSON.stringify([...vals].sort())}`);
    must(
      rmIn.some((r) => r.a < 0.5),
      "giảm chuyển động: cây vẫn phải mờ khi đứng sau",
    );
    must(
      [...vals].every((a) => a === 1 || Math.abs(a - 0.45) < 0.001),
      "giảm chuyển động: alpha phải đổi TỨC THÌ (chỉ 1 và 0,45, không giá trị trung gian)",
    );
    must(
      rmOut.some((r) => r.a === 1),
      "giảm chuyển động: cây phải sáng lại",
    );
    ok("giảm chuyển động: mờ / sáng tức thì (chỉ hai giá trị)");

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
  out("\n✓ XANH: mờ khi che người.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
