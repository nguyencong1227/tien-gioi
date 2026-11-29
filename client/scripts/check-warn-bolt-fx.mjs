/* global console */
/**
 * Kiểm BÁO TRƯỚC ĐÒN (`warn`) và ĐẠN TẦM XA (`bolt`) của quái (M7.7, #508) trong Chrome THẬT
 * (`?skills=mock&n=4&debug=1`, không cần máy chủ): phát tin `fx` qua ĐÚNG đường tin
 * nhắn của cảnh (mock room `emit`) rồi đo ĐIỂM ẢNH THẬT của canvas (snapshotArea) chứ không chỉ đọc trạng thái:
 *  - vùng `circle` / `cone` / `line` hiện đúng KÍCH THƯỚC và đúng CHỖ (hộp bao của điểm ảnh đổi màu khớp r, góc mở, chiều dài, bề rộng theo zoom của camera);
 *  - vùng tô đặc lớn dần theo thời gian (nhiều điểm ảnh đỏ hơn lúc gần đáp so với lúc mới báo), hết hạn thì biến mất và Graphics về pool;
 *  - đạn bay ĐÚNG chỗ theo `speed` / `angle` (vị trí đo cùng khung hình với ảnh chụp) và có đúng màu hệ; hết tầm thì biến mất;
 *  - trần theo bậc chất lượng (Thấp 4 vùng / 8 đạn, Cao 14 / 24): vượt trần thì tái dùng, không tạo thêm Graphics; tin hỏng bị bỏ, không lỗi JS.
 *
 * Chuẩn hoá khuôn nightly Lô 36 (#1432 / #1577):
 *   launchChrome (#1432), phục vụ dist tĩnh client/dist, sạch sleep cố định bằng until + frames rAF,
 *   nhận cờ --slow-frame, --vp, và --shots, hỗ trợ cả desktop (1280x720) và mobile (844x390 DPR 2).
 *
 * Chạy:
 *   npm run build -w client && node client/scripts/check-warn-bolt-fx.mjs [--vp <khung>] [--slow-frame <ms>] [--shots <thư_mục>]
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
import { slowFrameMs, slowFrameSource } from "./slow-frame.mjs";

const __filename = fileURLToPath(import.meta.url);
const REPO = path.resolve(path.dirname(__filename), "../..");
const DIST = path.join(REPO, "client/dist");

const argOf = (name, dflt) => {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : dflt;
};

const SHOTS = argOf("--shots", "");
const requestedVp = argOf("--vp", "");
const slowMs = slowFrameMs();

/** Trần theo bậc (khớp `telegraphLimits`): Thấp emitterBudget 4, Cao 24 */
const LIMITS = { low: { warns: 4, bolts: 8 }, high: { warns: 14, bolts: 24 } };

const VIEWPORTS = [
  { name: "1280x720", w: 1280, h: 720, dpr: 1, mobile: false },
  { name: "844x390", w: 844, h: 390, dpr: 2, mobile: true },
];

const targetViewports = requestedVp ? VIEWPORTS.filter((v) => v.name === requestedVp) : VIEWPORTS;

if (targetViewports.length === 0) {
  console.error(`Khung nhìn không hợp lệ: "${requestedVp}". Hỗ trợ: 1280x720, 844x390`);
  process.exit(2);
}

if (!fs.existsSync(path.join(DIST, "index.html"))) {
  console.error("Chưa có client/dist: chạy `npm run build -w client` trước.");
  process.exit(2);
}

const MIMES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".wasm": "application/wasm",
};

const server = http.createServer((req, res) => {
  const p = (req.url || "/").split("?")[0];
  let rel = p === "/" ? "index.html" : p.replace(/^\//, "");
  let f = path.join(DIST, rel);
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) {
    f = path.join(DIST, "index.html");
  }
  const ext = path.extname(f);
  res.setHeader("Content-Type", MIMES[ext] || "application/octet-stream");
  res.setHeader("Cache-Control", "no-cache");
  fs.createReadStream(f).pipe(res);
});

const port = await freePort();
await new Promise((r) => server.listen(port, "127.0.0.1", r));
const BASE_URL = `http://127.0.0.1:${port}`;

const launched = await launchChrome({
  name: "warn-bolt-fx",
  extraArgs: ["--window-size=1400,900"],
});

const cleanup = async () => {
  try {
    await launched?.close();
  } catch {
    // bỏ qua nếu đã đóng
  }
  try {
    server.close();
  } catch {
    // bỏ qua nếu server đã đóng
  }
};
process.on("SIGINT", async () => {
  await cleanup();
  process.exit(130);
});
process.on("SIGTERM", async () => {
  await cleanup();
  process.exit(143);
});

let failures = 0;
const check = (ok, msg) => {
  console.log(`  ${ok ? "✓" : "✗"} ${msg}`);
  if (!ok) failures++;
};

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
    if (msg.method === "Runtime.exceptionThrown") pageErrors++;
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

  const frames = (n = 1) =>
    evalJs(`new Promise((r) => {
      let c = 0;
      const step = () => (++c >= ${n} ? r(c) : requestAnimationFrame(step));
      requestAnimationFrame(step);
    })`);

  const until = async (predJs, maxWaitMs = 30000) => {
    const t0 = Date.now();
    while (Date.now() - t0 < maxWaitMs) {
      if (await evalJs(predJs)) return;
      await frames(2);
    }
    throw new Error(`Hết hạn chờ (${maxWaitMs} ms): ${predJs}`);
  };

  await send("Runtime.enable");
  await send("Page.enable");

  if (slowMs > 0) {
    await send("Page.addScriptToEvaluateOnNewDocument", {
      source: slowFrameSource(slowMs),
    });
  }

  let scriptId = null;
  const open = async (vp, quality, { reduced = false } = {}) => {
    if (scriptId) await send("Page.removeScriptToEvaluateOnNewDocument", { identifier: scriptId });
    const r = await send("Page.addScriptToEvaluateOnNewDocument", {
      source: `try{localStorage.setItem('tg_newbie_guide_dismissed','1');localStorage.setItem('tg_quality','${quality}');${reduced ? "localStorage.setItem('tg_reduced_motion','1')" : "localStorage.removeItem('tg_reduced_motion')"}}catch(e){}`,
    });
    scriptId = String(r.result?.identifier ?? "");
    await send("Emulation.setDeviceMetricsOverride", {
      width: vp.w,
      height: vp.h,
      deviceScaleFactor: vp.dpr,
      mobile: vp.mobile,
    });
    await send("Page.navigate", { url: `${BASE_URL}/?skills=mock&n=4&debug=1` });
    await until(
      "Boolean(window.__scene && window.__scene.me && window.__scene.me() && window.__scene.telegraphs)",
      30000,
    );
    // chờ đồng hồ cảnh chạy được 1,2 s (camera / bản đồ đã ổn định) thay vì ngủ cố định theo đồng hồ tường
    await until("window.__scene.time.now > 1200", 30000);
    // Chế độ mock không chạy đối chiếu (predX / predY = 0): đặt người chơi vào giữa trấn thoáng, camera nhìn vào đó và đứng yên
    await evalJs(`(() => { const sc = window.__scene, me = sc.me(), t = sc.map.townPx;
      me.x = t.x; me.y = t.y; sc.predX = me.x; sc.predY = me.y; sc.hasMe = true; sc.pending.length = 0;
      sc.cameras.main.stopFollow(); sc.cameras.main.centerOn(me.x, me.y); return 1; })()`);
    await frames(10);
  };

  const J = async (js) => JSON.parse(await evalJs(`JSON.stringify(${js})`));

  /**
   * Chạy `js` TRONG trang rồi chụp ở khung hình KẾ TIẾP (điểm ảnh thật) vào window[name]; trả hộp thông tin camera + đạn đúng khung hình đó.
   * `freeze` = ĐÓNG BĂNG cảnh (scene.pause) TRƯỚC khi chạy `js` tới lúc chụp rồi resume: đồng hồ cảnh đứng, đạn / vùng báo giữ đúng chỗ lúc
   * vừa phát (`warn()` / `bolt()` vẽ ngay khi nhận tin) nên điểm ảnh KHÔNG phụ thuộc thời gian khung (khuôn Lô 33 combat-fx).
   */
  const act = (js, name, freeze = false) =>
    evalJs(`new Promise((resolve) => {
      const sc = window.__scene, W = sc.game.canvas.width, H = sc.game.canvas.height;
      ${freeze ? "sc.scene.pause(); setTimeout(() => sc.scene.resume(), 8000);" : ""}
      ${js};
      sc.game.renderer.snapshotArea(0, 0, W, H, (img) => {
        const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
        const x = c.getContext("2d"); x.drawImage(img, 0, 0);
        window[${JSON.stringify(name)}] = x.getImageData(0, 0, c.width, c.height).data;
        const wv = sc.cameras.main.worldView;
        const s = sc.telegraphs.snapshot(sc.time.now);
        ${freeze ? "sc.scene.resume();" : ""}
        resolve(JSON.stringify({ w: img.width, h: img.height, wvx: wv.x, wvy: wv.y, wvw: wv.width, wvh: wv.height,
          bolts: s.bolts, warns: s.warns }));
      });
    })`).then((s) => JSON.parse(s));

  /**
   * Đo hình học một vùng báo trong MỘT evaluate, cảnh ĐÓNG BĂNG suốt từ ảnh nền tới ảnh cuối (nền không đổi giữa các ảnh):
   * ảnh nền -> phát tin qua `room.emit` (đúng đường tin nhắn) -> ảnh "early" (vừa báo, tiến độ 0) -> vẽ lại ở tiến độ `frac`
   * bằng `update(start + frac * ms)` THẬT -> ảnh "post". Không phụ thuộc thời gian khung (khung chậm 50 ms không làm vùng quá đáp).
   */
  const warnShots = (msgJs, frac, pre, early, post) =>
    evalJs(`new Promise((resolve) => {
      const sc = window.__scene, t = sc.telegraphs, W = sc.game.canvas.width, H = sc.game.canvas.height;
      const grab = (name, cb) => sc.game.renderer.snapshotArea(0, 0, W, H, (img) => {
        const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
        const x = c.getContext("2d"); x.drawImage(img, 0, 0);
        window[name] = x.getImageData(0, 0, c.width, c.height).data; cb(img);
      });
      sc.scene.pause();
      setTimeout(() => sc.scene.resume(), 8000);
      t.clear();
      grab(${JSON.stringify(pre)}, () => {
        ${msgJs};
        const live = t.warns.length;
        grab(${JSON.stringify(early)}, () => {
          const it = t.warns[0];
          const T = it ? it.start + ${frac} * it.plan.ms : sc.time.now;
          t.update(T);
          grab(${JSON.stringify(post)}, (img) => {
            const wv = sc.cameras.main.worldView;
            const s = t.snapshot(T);
            sc.scene.resume();
            resolve(JSON.stringify({ live, w: img.width, h: img.height, wvx: wv.x, wvy: wv.y, wvw: wv.width, wvh: wv.height, warns: s.warns }));
          });
        });
      });
    })`).then((s) => JSON.parse(s));

  /**
   * Tìm chỗ YÊN TĨNH để đo hộp bao: trong trấn có NPC cử động, ngoài trấn có nước / vòng an toàn nhấp nháy, nên chụp hai ảnh cách nhau ở từng ứng viên và lấy chỗ
   * gần như không đổi (<= 40 điểm ảnh lệch) trong vùng sẽ đặt hình. Đặt người chơi + camera ở đó, trả độ lệch so với giữa trấn.
   */
  const calmSpot = async () => {
    const offsets = [
      [0, 0],
      [700, 0],
      [-700, 0],
      [0, -650],
      [0, 650],
      [700, -650],
      [-700, -650],
      [700, 650],
      [-700, 650],
      [1100, 0],
      [-1100, 0],
    ];
    for (const [ox, oy] of offsets) {
      const ok = await evalJs(`(() => { const sc = window.__scene, me = sc.me(), t = sc.map.townPx;
        const x = t.x + ${ox}, y = t.y + ${oy};
        if (x < 420 || y < 320 || x > sc.map.worldW - 420 || y > sc.map.worldH - 320) return false;
        me.x = x; me.y = y; sc.predX = x; sc.predY = y; sc.hasMe = true; sc.cameras.main.centerOn(x, y); return true; })()`);
      if (!ok) continue;
      await frames(10);
      const ta = await evalJs("window.__scene.time.now");
      await act("", "calmA");
      // hai ảnh cách nhau 1 s theo ĐỒNG HỒ CẢNH (không ngủ cố định theo đồng hồ tường)
      await waitScene(ta, 1000);
      const info = await act("", "calmB");
      const n =
        await evalJs(`(() => { const A = window.calmA, B = window.calmB, W = ${info.w}; let n = 0;
        const yStart = Math.max(0, Math.floor(${info.h / 2 - 270}));
        const yEnd = Math.min(${info.h}, Math.floor(${info.h / 2 + 210}));
        const xStart = Math.max(0, Math.floor(${info.w / 2 - 330}));
        const xEnd = Math.min(${info.w}, Math.floor(${info.w / 2 + 330}));
        let sample = [];
        // bỏ hộp quanh chính người chơi giữa màn hình (hoạt ảnh đứng yên của nhân vật luôn đổi; ở 844x390 DPR 2 zoom 1,5 nó chiếm
        // tới ~86 đơn vị thế giới phía trên tâm, > ngưỡng 40 điểm ảnh; bậc Thấp vẽ canvas độ phân giải thấp nên tỉ lệ lấy từ worldView, không từ zoom). Mọi phép đo điểm ảnh đều chụp khi cảnh ĐÓNG BĂNG nên nhân vật không làm lệch ảnh nền / ảnh sau.
        const sc = window.__scene, k = W / sc.cameras.main.worldView.width; // điểm ảnh ảnh chụp trên mỗi đơn vị thế giới
        const px0 = W / 2 - 64 * k, px1 = W / 2 + 64 * k, py0 = ${info.h} / 2 - 110 * k, py1 = ${info.h} / 2 + 20 * k;
        for (let y = yStart; y < yEnd; y++) for (let x = xStart; x < xEnd; x++) {
          if (x >= px0 && x <= px1 && y >= py0 && y <= py1) continue;
          const i = (y * W + x) * 4;
          const diff = Math.max(Math.abs(A[i] - B[i]), Math.abs(A[i + 1] - B[i + 1]), Math.abs(A[i + 2] - B[i + 2]));
          if (diff > 30) {
            n++;
            if (sample.length < 5) sample.push({x, y, diff, A: [A[i], A[i+1], A[i+2]], B: [B[i], B[i+1], B[i+2]]});
          }
        }
        window.__sample = sample;
        return n; })()`);
      const sample = await evalJs("JSON.stringify(window.__sample)");
      console.log(`      [calmSpot] offset (${ox}, ${oy}) => ${n} điểm ảnh lệch, mẫu: ${sample}`);
      if (n <= 40) return { ox, oy, n };
    }
    return null;
  };

  const clear = () => evalJs("window.__scene.telegraphs.clear(); 0");
  const stats = () => J("window.__scene.telegraphs.stats()");

  /** Hộp bao + số điểm ảnh "đỏ lên" so với ảnh nền `pre` (điểm ảnh có r - g tăng > 25 và r > 150), trong vùng [x0, x1] x [y0, y1]. */
  const redGrowth = (pre, post, box) =>
    evalJs(`(() => { const A = window[${JSON.stringify(pre)}], B = window[${JSON.stringify(post)}];
      const W = ${box.w}; let n = 0, x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
      for (let y = ${Math.max(0, Math.floor(box.y0))}; y < ${Math.floor(box.y1)}; y++) for (let x = ${Math.max(0, Math.floor(box.x0))}; x < ${Math.floor(box.x1)}; x++) {
        const i = (y * W + x) * 4;
        if (B[i] > 150 && (B[i] - B[i + 1]) - (A[i] - A[i + 1]) > 25) { n++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      }
      return JSON.stringify({ n, x0, y0, x1, y1 }); })()`).then((s) => JSON.parse(s));

  /** Số điểm ảnh gần màu (r, g, b) trong hình vuông tâm (cx, cy) cạnh 2 * rad */
  const nearColor = (name, w, cx, cy, rad, rgb, tol) =>
    evalJs(`(() => { const D = window[${JSON.stringify(name)}]; let n = 0;
      for (let y = ${Math.max(0, Math.floor(cy - rad))}; y < ${Math.floor(cy + rad)}; y++) for (let x = ${Math.max(0, Math.floor(cx - rad))}; x < ${Math.floor(cx + rad)}; x++) {
        const i = (y * ${w} + x) * 4;
        if (Math.abs(D[i] - ${rgb[0]}) < ${tol} && Math.abs(D[i + 1] - ${rgb[1]}) < ${tol} && Math.abs(D[i + 2] - ${rgb[2]}) < ${tol}) n++;
      }
      return n; })()`);

  const emit = (msg) => `sc.room.emit("fx", ${JSON.stringify(msg)})`;

  /** Chờ đồng hồ CẢNH (không phải đồng hồ tường: máy bận thì chậm) tới `ms` kể từ mốc `t0` */
  const waitScene = async (t0, ms, limit = 15000) => {
    const tEnd = Date.now() + limit;
    while (Date.now() < tEnd) {
      if ((await evalJs("window.__scene.time.now")) - t0 >= ms) return true;
      await frames(2);
    }
    return false;
  };

  /** Đổi toạ độ thế giới -> điểm ảnh ảnh chụp */
  const toPx = (info, wx, wy) => ({
    x: ((wx - info.wvx) * info.w) / info.wvw,
    y: ((wy - info.wvy) * info.h) / info.wvh,
  });

  // Chạy trên danh sách khung nhìn (mặc định cả 1280x720 và 844x390 DPR 2)
  for (const vp of targetViewports) {
    console.log(`\n=== Khung nhìn ${vp.name} (DPR: ${vp.dpr}) ===`);

    for (const q of ["high", "low"]) {
      console.log(`\n--- [${vp.name}] bậc ${q === "high" ? "Cao" : "Thấp"} ---`);
      await open(vp, q);
      const tier = await evalJs("document.documentElement.dataset.quality");
      check(tier === q, `đã ghim bậc chất lượng ${q} (data-quality=${tier})`);
      await clear();
      check(
        (await stats()).warns === 0 && (await stats()).bolts === 0,
        "ban đầu không vùng báo, không đạn",
      );

      // ---- Hình học trên điểm ảnh thật, ở một chỗ yên tĩnh để hộp bao chỉ do vùng báo tạo ra ----
      await open(vp, q, { reduced: true });
      const rmAttr = await evalJs("document.documentElement.getAttribute('data-reduce-motion')");
      check(rmAttr === "1", `đo hình học ở chế độ giảm chuyển động (data-reduce-motion=${rmAttr})`);
      const calm = await calmSpot();
      check(
        !!calm,
        `tìm được chỗ yên tĩnh để đo (lệch (${calm?.ox}, ${calm?.oy}) so với giữa trấn, ${calm?.n} điểm ảnh lệch)`,
      );
      if (!calm) continue;
      const cx = await evalJs("window.__scene.predX");
      const cy = await evalJs("window.__scene.predY");
      const cases = [
        [
          "circle r=90",
          { kind: "warn", shape: "circle", x: cx + 200, y: cy, r: 90, ms: 1600 },
          [-90, -90, 90, 90],
        ],
        [
          "cone r=200 arc=1.2 angle=0",
          { kind: "warn", shape: "cone", x: cx - 260, y: cy, r: 200, angle: 0, arc: 1.2, ms: 1600 },
          [0, -200 * Math.sin(0.6), 200, 200 * Math.sin(0.6)],
        ],
        [
          "line r=300 w=40 angle=0",
          {
            kind: "warn",
            shape: "line",
            x: cx - 150,
            y: cy - 220,
            r: 300,
            w: 40,
            angle: 0,
            ms: 1600,
          },
          [0, -20, 300, 20],
        ],
      ];
      for (const [name, msg, want] of cases) {
        await clear();
        // MỘT evaluate, cảnh đóng băng: nền -> phát tin -> "early" (tiến độ 0) -> "post" (tiến độ 0,9 vẽ bằng update THẬT)
        const info = await warnShots(emit(msg), 0.9, "before", "early", "post");
        check(info.live === 1, `${name}: máy chủ giả phát tin => 1 vùng báo sống (${info.live})`);
        const snap = info.warns[0];
        const p = toPx(info, msg.x, msg.y);
        const k = info.w / info.wvw;
        const wantPx = want.map((v) => v * k);
        const box = {
          w: info.w,
          x0: p.x + wantPx[0] - 14,
          y0: p.y + wantPx[1] - 14,
          x1: p.x + wantPx[2] + 14,
          y1: p.y + wantPx[3] + 14,
        };
        const g2 = await redGrowth("before", "post", box);
        const tol = Math.max(4, Math.round(4 * vp.dpr));
        const okBox =
          g2.n > 0 &&
          Math.abs(g2.x0 - (p.x + wantPx[0])) <= tol &&
          Math.abs(g2.y0 - (p.y + wantPx[1])) <= tol &&
          Math.abs(g2.x1 - (p.x + wantPx[2])) <= tol &&
          Math.abs(g2.y1 - (p.y + wantPx[3])) <= tol;
        check(
          okBox,
          `${name}: hộp bao điểm ảnh đỏ lên [${g2.x0},${g2.y0} .. ${g2.x1},${g2.y1}] khớp mong đợi [${(p.x + wantPx[0]).toFixed(0)},${(p.y + wantPx[1]).toFixed(0)} .. ${(p.x + wantPx[2]).toFixed(0)},${(p.y + wantPx[3]).toFixed(0)}] (±${tol} px, zoom ${k.toFixed(3)}, tiến độ ${snap ? snap.progress.toFixed(2) : "?"})`,
        );
        check(
          snap && snap.progress > 0.8 && g2.n > 300,
          `${name}: ${g2.n} điểm ảnh đỏ lên khi gần đáp (vùng tô đặc đã lớn)`,
        );

        // kiểm vùng tô đặc LỚN DẦN: ảnh lúc mới báo ít điểm đỏ hơn lúc gần đáp (cùng nền đóng băng)
        const gEarly = await redGrowth("before", "early", box);
        check(
          gEarly.n < g2.n,
          `${name}: lúc mới báo ${gEarly.n} điểm đỏ < ${g2.n} lúc gần đáp (vùng tô đặc lớn dần)`,
        );

        // hết hạn: phát lại rồi chờ theo ĐỒNG HỒ CẢNH, biến mất, Graphics về pool
        await clear();
        await evalJs(`(() => { const sc = window.__scene; ${emit(msg)}; return 1; })()`);
        const s1 = await evalJs("window.__scene.time.now");
        await waitScene(s1, 1600 + 160 + 150);
        await evalJs("window.__scene.telegraphs.update(window.__scene.time.now); 0");
        const st = await stats();
        check(st.warns === 0, `${name}: hết ms + mờ thì biến mất (còn ${st.warns})`);
      }

      // ---- Sóng xung kích lúc đòn TRÒN đáp xuống (đập đất, #629) ----
      // Chỗ yên tĩnh chỉ tìm được ở chế độ giảm chuyển động (chuyển động thường thì nước / NPC luôn động); đo đóng băng nên nền hai ảnh
      // giống hệt nhau: chế độ thường dùng LẠI chỗ đã tìm (cùng bản đồ, cùng vị trí), chỗ đó không có vật che vòng sóng.
      let burstSpot = null;
      for (const reducedMode of [true, false]) {
        const tag = reducedMode ? "giảm chuyển động" : "chuyển động thường";
        await open(vp, q, { reduced: reducedMode });
        if (reducedMode) {
          burstSpot = await calmSpot();
          check(!!burstSpot, `sóng xung kích (${tag}): tìm được chỗ yên tĩnh`);
        } else if (burstSpot) {
          await evalJs(`(() => { const sc = window.__scene, me = sc.me(), t = sc.map.townPx;
            const x = t.x + ${burstSpot.ox}, y = t.y + ${burstSpot.oy};
            me.x = x; me.y = y; sc.predX = x; sc.predY = y; sc.hasMe = true; sc.cameras.main.centerOn(x, y); return 1; })()`);
          await frames(10);
        }
        if (!burstSpot) continue;
        const bcx = await evalJs("window.__scene.predX");
        const bcy = await evalJs("window.__scene.predY");
        const R = 90;
        const MS = 600;
        const DT = 40;
        const burstMsg = { kind: "warn", shape: "circle", x: bcx + 200, y: bcy, r: R, ms: MS };
        await clear();
        // MỘT evaluate, cảnh đóng băng: nền -> vùng tròn nhận tin ở T0 -> vẽ bằng update THẬT ở T0 + ms + DT (vừa đáp DT ms) -> chụp
        const bi = JSON.parse(
          await evalJs(`new Promise((resolve) => {
            const sc = window.__scene, t = sc.telegraphs, W = sc.game.canvas.width, H = sc.game.canvas.height;
            const grab = (name, cb) => sc.game.renderer.snapshotArea(0, 0, W, H, (img) => {
              const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
              const x = c.getContext("2d"); x.drawImage(img, 0, 0);
              window[name] = x.getImageData(0, 0, c.width, c.height).data; cb(img);
            });
            sc.scene.pause();
            setTimeout(() => sc.scene.resume(), 8000);
            t.clear();
            grab("burstbefore", () => {
              const T0 = sc.time.now;
              t.warn(${JSON.stringify(burstMsg)}, T0);
              t.update(T0 + ${MS + DT});
              grab("burstpost", (img) => {
                const wv = sc.cameras.main.worldView;
                t.clear();
                sc.scene.resume();
                resolve(JSON.stringify({ w: img.width, h: img.height, wvx: wv.x, wvy: wv.y, wvw: wv.width, wvh: wv.height }));
              });
            });
          })`),
        );
        const kb = bi.w / bi.wvw;
        const cb = toPx(bi, burstMsg.x, burstMsg.y);
        const scaleWant = reducedMode ? 1 : 1 + 0.2 * (1 - Math.pow(1 - DT / 140, 3));
        const ring = JSON.parse(
          await evalJs(`(() => { const A = window.burstbefore, B = window.burstpost, W = ${bi.w};
            const cx = ${cb.x}, cy = ${cb.y}, r0 = ${R * kb}, hi = r0 * 1.3;
            let nIn = 0, nOut = 0, sum = 0;
            for (let y = Math.max(0, Math.floor(cy - hi)); y < Math.min(${bi.h}, Math.ceil(cy + hi)); y++) for (let x = Math.max(0, Math.floor(cx - hi)); x < Math.min(W, Math.ceil(cx + hi)); x++) {
              const d = Math.hypot(x - cx, y - cy); if (d < r0 * 0.9 || d > hi) continue;
              const i = (y * W + x) * 4;
              if ((A[i + 1] - B[i + 1]) > 35 && (A[i + 2] - B[i + 2]) > 25) { if (d <= r0 * 1.07) nIn++; else { nOut++; sum += d; } }
            }
            return JSON.stringify({ nIn, nOut, mean: nOut ? sum / nOut : 0 }); })()`),
        );
        if (reducedMode) {
          check(
            ring.nIn > 80 && ring.nOut < 50,
            `sóng xung kích (${tag}): vòng sóng đứng đúng r (${ring.nIn} điểm ảnh tối sát r, ${ring.nOut} ở ngoài r * 1,07: KHÔNG nở)`,
          );
        } else {
          const wantD = R * kb * scaleWant;
          const tolD = Math.max(4, Math.round(4 * vp.dpr));
          check(
            ring.nOut > 200 && Math.abs(ring.mean - wantD) <= tolD,
            `sóng xung kích (${tag}): ${ring.nOut} điểm ảnh tối ở ngoài r, bán kính trung bình ${ring.mean.toFixed(1)} px khớp r * ${scaleWant.toFixed(3)} * zoom ${kb.toFixed(3)} = ${wantD.toFixed(1)} px (±${tolD})`,
          );
        }
        await clear();
      }

      // ---- Đạn: đúng chỗ theo speed / angle, đúng màu hệ, hết tầm thì biến mất ----
      await open(vp, q);
      await clear();
      const bx = (await evalJs("window.__scene.predX")) - 380;
      const by = (await evalJs("window.__scene.predY")) + 120;
      const bolt = {
        kind: "bolt",
        x: bx,
        y: by,
        angle: 0,
        speed: 260,
        range: 640,
        element: "thuy",
      };
      await act("window.__scene.telegraphs.clear()", "boltbase", true);
      const info = await act(emit(bolt), "bolt1");
      const b = info.bolts[0];
      check(info.bolts.length === 1 && !!b, "tin bolt => 1 đạn sống");
      check(
        b && Math.abs(b.y - by) < 0.5 && b.x >= bx - 0.5 && b.x <= bx + 640 + 0.5,
        `đạn nằm trên đường bắn (x ${b?.x?.toFixed(1)}, y ${b?.y?.toFixed(1)}; đường y = ${by})`,
      );

      // theo dõi mẫu: đạn tiến đều theo speed
      const samples = [];
      for (let k = 0; k < 6; k++) {
        await frames(8);
        const s = await J(`(() => { const sc = window.__scene; sc.telegraphs.update(sc.time.now);
          const b = sc.telegraphs.snapshot(sc.time.now).bolts[0]; return b ? { t: sc.time.now, x: b.x, y: b.y } : null; })()`);
        if (s) samples.push(s);
      }
      check(samples.length >= 4, `lấy được ${samples.length} mẫu vị trí đạn`);
      let okSpeed = true;
      let note = "";
      for (let i = 1; i < samples.length; i++) {
        const dt = (samples[i].t - samples[i - 1].t) / 1000;
        const v = (samples[i].x - samples[i - 1].x) / dt;
        if (!(Math.abs(v - 260) < 10)) {
          okSpeed = false;
          note += ` ${v.toFixed(0)}`;
        }
      }
      check(okSpeed, `tốc độ đạn đo từ các mẫu ~ 260 px/s${okSpeed ? "" : " (lệch:" + note + ")"}`);

      // màu hệ thủy #4a90e2 (74, 144, 226)
      await clear();
      const info2 = await act(emit({ ...bolt, speed: 120 }), "bolt2", true);
      const b2 = info2.bolts[0];
      const bp = toPx(info2, b2.x, b2.y);
      const radNear = Math.max(10, Math.round(10 * vp.dpr));
      const blue = await nearColor("bolt2", info2.w, bp.x, bp.y, radNear, [74, 144, 226], 40);
      const blueBase = await nearColor(
        "boltbase",
        info2.w,
        bp.x,
        bp.y,
        radNear,
        [74, 144, 226],
        40,
      );
      check(
        blue - blueBase >= 10,
        `lõi đạn (hệ thuỷ, xanh) hiện tại đúng chỗ: +${blue - blueBase} điểm ảnh gần màu #4a90e2`,
      );

      // đạn không hệ => đỏ cam trung tính
      await clear();
      const info3 = await act(emit({ ...bolt, element: undefined, speed: 120 }), "bolt3", true);
      const b3 = info3.bolts[0];
      const bp3 = toPx(info3, b3.x, b3.y);
      const orange = await nearColor("bolt3", info3.w, bp3.x, bp3.y, radNear, [255, 96, 80], 30);
      const orangeBase = await nearColor(
        "boltbase",
        info3.w,
        bp3.x,
        bp3.y,
        radNear,
        [255, 96, 80],
        30,
      );
      check(
        orange - orangeBase >= 10,
        `đạn không hệ: lõi đỏ cam trung tính (+${orange - orangeBase} điểm ảnh)`,
      );

      // hết tầm thì biến mất
      await clear();
      await evalJs(
        `(() => { const sc = window.__scene; ${emit({ ...bolt, speed: 800, range: 400 })}; return 1; })()`,
      );
      const f0 = await evalJs("window.__scene.time.now");
      await waitScene(f0, 500 + 90 + 150);
      await evalJs("window.__scene.telegraphs.update(window.__scene.time.now); 0");
      check((await stats()).bolts === 0, "bay hết tầm (400 px / 800 px/s) rồi mờ thì biến mất");

      // ---- Đạn cắt tầm ở ô chặn (tường) ----
      await clear();
      const wall =
        await J(`(() => { const sc = window.__scene, x = sc.predX, y = sc.predY; let best = null;
        for (let k = 0; k < 32; k++) { const a = (k * Math.PI) / 16, ux = Math.cos(a), uy = Math.sin(a);
          for (let d = 8; d <= 500; d += 4) if (sc.map.isBlockedPx(x + ux * d, y + uy * d)) { if (!best || d < best.d) best = { a, d, x, y }; break; } }
        return best; })()`);
      if (wall) {
        const farTravel = (msg) =>
          evalJs(
            `(() => { const sc = window.__scene; sc.telegraphs.clear(); ${emit(msg)}; const b = sc.telegraphs.snapshot(sc.time.now + 60000).bolts[0]; return b ? b.travelled : -1; })()`,
          );
        const base = { kind: "bolt", x: wall.x, y: wall.y, angle: wall.a, speed: 800 };
        const clipped = await farTravel({ ...base, range: 900 });
        check(
          clipped > wall.d - 6 && clipped <= wall.d + 0.5,
          `đạn bắn vào tường cách ${wall.d} px: tầm vẽ bị cắt còn ${clipped.toFixed?.(1) ?? clipped} px (không bay hết 900 px xuyên tường)`,
        );
        const shortRange = Math.max(2, wall.d - 12);
        const unclipped = await farTravel({ ...base, range: shortRange });
        check(
          Math.abs(unclipped - shortRange) < 0.01,
          `tầm ngắn hơn tường (${shortRange} px): giữ nguyên, không bị cắt (${unclipped})`,
        );
        await clear();
      }

      // ---- Báo động khi mình đứng TRONG vùng: viền trắng dày + một tiếng báo ----
      await clear();
      const cues0 = await evalJs("window.__scene.dangerCues");
      await act("window.__scene.telegraphs.clear()", "dangerbase", true);
      const dInfo = await act(
        `${emit({ kind: "warn", shape: "circle", x: "__X1__", y: "__Y__", r: 90, ms: 6000 })};
         ${emit({ kind: "warn", shape: "circle", x: "__X2__", y: "__Y__", r: 90, ms: 6000 })}`
          .replaceAll('"__X1__"', "sc.predX + 20")
          .replaceAll('"__X2__"', "sc.predX + 420")
          .replaceAll('"__Y__"', "sc.predY"),
        "dangerpost",
      );
      await frames(10);
      const dW = (
        await J("window.__scene.telegraphs.snapshot(window.__scene.time.now).warns")
      ).sort((a, b) => a.x - b.x);
      check(
        dW.length === 2 && dW[0].danger === true && dW[1].danger === false,
        `vùng bao lấy mình: danger = true; vùng cách xa: danger = false (${dW.map((w) => w.danger).join(", ")})`,
      );
      check(
        (await evalJs("window.__scene.dangerCues")) === cues0 + 1,
        `đúng MỘT tiếng báo cho vùng bao lấy mình (${(await evalJs("window.__scene.dangerCues")) - cues0})`,
      );
      await frames(20);
      check(
        (await evalJs("window.__scene.dangerCues")) === cues0 + 1,
        "đứng yên trong vùng thêm: KHÔNG báo lặp lại",
      );

      // điểm ảnh: viền của vùng bao mình là TRẮNG
      const dInfo2 = await act("0", "dangerpost2", true);
      const k2 = dInfo2.w / dInfo2.wvw;
      // ô đo quanh cạnh trái: 4 đơn vị thế giới, tối thiểu 6 điểm ảnh (bậc Thấp 844x390 vẽ canvas 0,75 điểm ảnh / đơn vị nên 4 * k chỉ còn 3)
      const edgeRad = Math.max(6, 4 * k2);
      const edge = (w) => toPx(dInfo2, w.x - w.r, w.y);
      const eA = edge(dW[0]);
      const eB = edge(dW[1]);
      const whiteA =
        (await nearColor("dangerpost2", dInfo2.w, eA.x, eA.y, edgeRad, [255, 255, 255], 30)) -
        (await nearColor("dangerbase", dInfo2.w, eA.x, eA.y, edgeRad, [255, 255, 255], 30));
      const whiteB =
        (await nearColor("dangerpost2", dInfo2.w, eB.x, eB.y, edgeRad, [255, 255, 255], 30)) -
        (await nearColor("dangerbase", dInfo2.w, eB.x, eB.y, edgeRad, [255, 255, 255], 30));
      check(
        whiteA >= 10 && whiteB <= 4,
        `viền vùng bao mình trắng (+${whiteA} điểm ảnh trắng ở cạnh trái), viền vùng xa không (+${whiteB})`,
      );
      void dInfo;

      // bước ra khỏi vùng: danger tắt, không báo thêm
      await evalJs("(() => { const sc = window.__scene; sc.predX += 300; return 1; })()");
      await frames(10);
      const out = await J("window.__scene.telegraphs.snapshot(window.__scene.time.now).warns");
      check(
        out.every((w) => w.danger === false) &&
          (await evalJs("window.__scene.dangerCues")) === cues0 + 1,
        "bước ra ngoài (cách 280 px): danger tắt, không báo thêm",
      );
      await evalJs("(() => { const sc = window.__scene; sc.predX -= 300; return 1; })()");
      await clear();

      // ---- Trần theo bậc, tái dùng, không rò, tin hỏng ----
      await clear();
      const lim = LIMITS[q];
      const before = await stats();
      await evalJs(`(() => { const sc = window.__scene;
        for (let i = 0; i < 40; i++) sc.room.emit("fx", { kind: "warn", shape: "circle", x: sc.predX + i * 3, y: sc.predY, r: 50, ms: 2500 });
        for (let i = 0; i < 80; i++) sc.room.emit("fx", { kind: "bolt", x: sc.predX, y: sc.predY + i, angle: 0, speed: 50, range: 900 });
        return 1; })()`);
      const full = await stats();
      check(
        full.warns === lim.warns && full.bolts === lim.bolts,
        `trần bậc ${q}: ${full.warns} vùng báo (<= ${lim.warns}), ${full.bolts} đạn (<= ${lim.bolts}) sau 40 + 80 tin`,
      );
      check(
        full.recycledWarns - before.recycledWarns === 40 - lim.warns &&
          full.recycledBolts - before.recycledBolts === 80 - lim.bolts,
        `vượt trần thì tái dùng, không bỏ tin: ${full.recycledWarns - before.recycledWarns} / ${full.recycledBolts - before.recycledBolts} lần`,
      );
      const g0 = full.graphics;
      await clear();
      await evalJs(`(() => { const sc = window.__scene;
        for (let i = 0; i < 40; i++) sc.room.emit("fx", { kind: "warn", shape: "cone", x: sc.predX, y: sc.predY, r: 80, ms: 400 });
        return 1; })()`);
      check(
        (await stats()).graphics === g0,
        `phát lại sau khi dọn dùng lại pool (Graphics ${g0} -> ${(await stats()).graphics})`,
      );
      await clear();
      const rej0 = (await stats()).rejected;
      await evalJs(`(() => { const sc = window.__scene;
        for (const m of [
          { kind: "warn", shape: "circle", x: NaN, y: 0, r: 10, ms: 100 },
          { kind: "warn", shape: "triangle", x: 0, y: 0, r: 10, ms: 100 },
          { kind: "warn", shape: "circle", x: 0, y: 0, r: -4, ms: 100 },
          { kind: "warn", shape: "constructor", x: 0, y: 0, r: 10, ms: 100 },
          { kind: "bolt", x: 0, y: 0, angle: 0, speed: 0, range: 100 },
          { kind: "bolt", x: 0, y: 0, angle: NaN, speed: 100, range: 100 },
          { kind: "bolt", x: 0, y: 0, angle: 0, speed: 100, range: Infinity },
        ]) sc.room.emit("fx", m);
        return 1; })()`);
      const bad = await stats();
      check(
        bad.warns === 0 && bad.bolts === 0 && bad.rejected - rej0 === 7,
        `7 tin hỏng: không vẽ gì, đếm bỏ ${bad.rejected - rej0}/7`,
      );

      if (q === "high" && SHOTS) {
        await clear();
        await evalJs(`(() => { const sc = window.__scene; sc.cameras.main.centerOn(sc.predX, sc.predY);
          const x = sc.predX, y = sc.predY;
          sc.room.emit("fx", { kind: "warn", shape: "cone", x: x - 250, y: y + 10, r: 180, angle: 0, arc: 1.2, ms: 3000 });
          sc.room.emit("fx", { kind: "warn", shape: "circle", x: x + 150, y: y - 40, r: 90, ms: 3000 });
          sc.room.emit("fx", { kind: "warn", shape: "line", x: x - 60, y: y + 130, r: 280, w: 36, angle: -0.25, ms: 3000 });
          sc.room.emit("fx", { kind: "bolt", x: x - 300, y: y - 120, angle: 0.1, speed: 90, range: 700, element: "thuy" });
          sc.room.emit("fx", { kind: "bolt", x: x - 300, y: y - 90, angle: 0.1, speed: 90, range: 700, element: "hoa" });
          sc.room.emit("fx", { kind: "bolt", x: x - 300, y: y - 60, angle: 0.1, speed: 90, range: 700 });
          return 1; })()`);
        await frames(60);
        const png = await send("Page.captureScreenshot", { format: "png" });
        fs.mkdirSync(SHOTS, { recursive: true });
        fs.writeFileSync(
          path.join(SHOTS, `fx-bao-truoc-dan-${vp.name}.png`),
          Buffer.from(png.result.data, "base64"),
        );
        await clear();
      }
    }
  }

  check(pageErrors === 0, `không có lỗi JS trên trang (${pageErrors})`);
  ws.close();
} catch (err) {
  console.error(err);
  failures++;
} finally {
  await cleanup();
}

console.log(failures === 0 ? "\nTẤT CẢ ĐẠT" : `\n${failures} LỖI`);
process.exit(failures === 0 ? 0 : 1);
