/* global console, process, Buffer */
// Kiểm hiệu ứng công pháp (kiếm khí rải hạt dọc đường bay, tia lửa hai đầu cung chém) trong Chrome thật (M5.2 #329).
// Phục vụ `client/dist` bằng máy chủ tĩnh của script (nightly #1458, lô 32: không còn dựng Vite): chạy `npm run build -w client` trước.
//   node client/scripts/check-skill-fx.mjs [--shot docs/screenshots/combat-fx.webp] [--slow-frame <ms>]
// Chờ THEO ĐIỀU KIỆN (không `sleep` cố định): cửa sổ `act` là một `time.delayedCall` CỦA CẢNH (hẹn giờ + hạt Phaser tiến theo delta KẸP của khung nên ở khung chậm đi chậm hơn giờ tường; hạt trễ của kiếm khí
// hẹn bằng cùng bộ đó), dọn hạt cũ bằng `killAll` + chờ ngân sách (giờ tường) trả hết; `--slow-frame <ms>` (hoặc `TG_SLOW_FRAME_MS`) giả lập runner khung chậm.
// Đo số HẠT SỐNG THẬT của Phaser, trạng thái chớp của camera VÀ điểm ảnh thật trên canvas (so với ảnh nền không hiệu ứng).
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import WebSocket from "ws";
import { freePort } from "./free-port.mjs";
import { launchChrome } from "./chrome-launch.mjs";
import { waitUntilTrue } from "./chrome-wait.mjs";
import { slowFrameMs, slowFrameSource } from "./slow-frame.mjs";

const __filename = fileURLToPath(import.meta.url);
const DIST = path.join(path.resolve(path.dirname(__filename), "../.."), "client/dist");
if (!fs.existsSync(path.join(DIST, "index.html")))
  throw new Error("Chưa có client/dist: chạy `npm run build -w client` trước.");
const MIMES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".png": "image/png",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
};
const server = http.createServer((req, res) => {
  const urlPath = req.url.split("?")[0];
  let filePath = path.join(DIST, urlPath === "/" ? "index.html" : urlPath);
  if (!fs.existsSync(filePath)) filePath = path.join(DIST, "index.html");
  try {
    res.writeHead(200, {
      "Content-Type": MIMES[path.extname(filePath)] || "application/octet-stream",
    });
    res.end(fs.readFileSync(filePath));
  } catch {
    res.writeHead(404);
    res.end();
  }
});
const HTTP_PORT = await freePort();
await new Promise((r) => server.listen(HTTP_PORT, "127.0.0.1", r));
const BASE_URL = `http://127.0.0.1:${HTTP_PORT}`;
let launched = null;
let failures = 0;
const check = (ok, msg) => {
  console.log(`  ${ok ? "✓" : "✗"} ${msg}`);
  if (!ok) failures++;
};
try {
  launched = await launchChrome({ name: "skill-fx", extraArgs: [] });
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
  const J = async (expression) => JSON.parse(await evalJs(`JSON.stringify(${expression})`));
  /** Chờ `n` khung hình của trang (rAF liên tiếp): ở khung chậm mỗi khung dài hơn nên chờ tự co giãn theo (thay `sleep` cố định). */
  const frames = (n) =>
    evalJs(
      `new Promise((r) => { let k = ${n}; const f = () => (--k <= 0 ? r(1) : requestAnimationFrame(f)); requestAnimationFrame(f); })`,
    );
  /** Chờ tới khi `probe()` trả đúng (tối đa `ms`); trả có đạt không. */
  const until = (probe, ms = 30000) => waitUntilTrue(async () => Boolean(await probe()), ms, 60);

  await send("Runtime.enable");
  await send("Page.enable");
  await send("Page.addScriptToEvaluateOnNewDocument", {
    // Chất lượng Cao (cho rung + chớp), bỏ hướng dẫn tân thủ
    source:
      "try{localStorage.setItem('tg_newbie_guide_dismissed','1');localStorage.setItem('tg_quality','high');localStorage.removeItem('tg_reduced_motion')}catch(e){}" +
      slowFrameSource(slowFrameMs()),
  });
  await send("Emulation.setDeviceMetricsOverride", {
    width: 900,
    height: 600,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await send("Page.navigate", { url: `${BASE_URL}/?duel=mock&debug=1` });
  check(
    await until(
      () => evalJs("Boolean(window.__scene && window.__scene.me && window.__scene.me())"),
      60000,
    ),
    "cảnh mock sẵn sàng",
  );
  await frames(10);

  // Chế độ mock không chạy đối chiếu máy chủ: đặt vị trí đoán trước tại chỗ nhân vật và đưa camera về đó
  await evalJs(`(() => {
    const sc = window.__scene, me = sc.me();
    sc.predX = me.x; sc.predY = me.y;
    sc.cameras.main.centerOn(me.x, me.y);
    // Sương trôi (#362) và thời tiết làm nền ĐỔI THEO THỜI GIAN nên phép so điểm ảnh / đối chứng nhiễu sai: các script đo hạt tắt hẳn
    // sương (không dựng lại khi đổi bậc chất lượng / bản đồ). Kiểm riêng sương nằm ở server/scripts/e2e-map.ts (Ca 7).
    sc.applyFog = () => {};
    sc.stepFog = () => {};
    for (const im of sc.fogImages || []) im.destroy();
    sc.fogImages = [];
    return 0;
  })()`);

  /** Số hạt đang SỐNG THẬT trong mọi emitter của cảnh. */
  const alive = () =>
    evalJs(
      `window.__scene.children.list.filter((c) => c.type === 'ParticleEmitter').reduce((n, e) => n + e.getAliveParticleCount(), 0)`,
    );
  /**
   * Chạy `js` TRONG trang, chờ `gameMs` THỜI GIAN TRÒ CHƠI rồi chụp ở khung hình kế tiếp. "Thời gian trò chơi" = một `time.delayedCall(gameMs)` CỦA CẢNH: hẹn giờ và hạt Phaser tiến theo delta
   * ĐÃ KẸP của khung nên ở khung chậm đi chậm hơn giờ tường và cả `sc.time.now` (hạt trễ của kiếm khí cũng hẹn bằng bộ hẹn giờ này: đo theo `time.now` thì cửa sổ đóng trước khi hạt trễ kịp ra).
   * `gameMs = 0`: chụp ngay (khung kế tiếp). Trả về số hạt sống tại thời điểm chụp.
   */
  const act = (js, name, gameMs) =>
    evalJs(`new Promise((resolve) => {
      const sc = window.__scene, r = sc.game.canvas.getBoundingClientRect();
      ${js};
      const count = () => sc.children.list.filter((c) => c.type === 'ParticleEmitter').reduce((n, e) => n + e.getAliveParticleCount(), 0);
      let peak = 0, over = ${gameMs} <= 0;
      if (!over) sc.time.delayedCall(${gameMs}, () => { over = true; });
      const shoot = () => {
        peak = Math.max(peak, count());
        if (!over) return void requestAnimationFrame(shoot);
        sc.game.renderer.snapshotArea(0, 0, Math.round(r.width), Math.round(r.height), (img) => {
          const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
          const x = c.getContext("2d"); x.drawImage(img, 0, 0);
          window[${JSON.stringify(name)}] = x.getImageData(0, 0, c.width, c.height).data;
          resolve({ alive: count(), peak });
        });
      };
      shoot();
    })`);
  const snap = (name) => act("", name, 0);
  const diff = (a, b) =>
    evalJs(`(() => { const A = window[${JSON.stringify(a)}], B = window[${JSON.stringify(b)}]; let n = 0;
      for (let i = 0; i < A.length; i += 4)
        if (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) > 60) n++;
      return n; })()`);
  /** Chờ camera hội tụ (đồng hồ trò chơi >= 6,5 s, rồi 3 lần đọc liên tiếp bằng nhau, tối đa 8 s): camera còn đang nội suy về nhân vật thì ảnh chụp lệch 1 điểm ảnh làm "nhiễu nền" vọt lên (máy chậm / nhiều lớp phủ hơn => hội tụ muộn hơn). */
  const camStable = async () => {
    // Camera nội suy về nhân vật theo đồng hồ TRÒ CHƠI và chỉ "nhích" 1 điểm ảnh khi giá trị thực vượt mốc làm tròn (~3,9 s sau khi vào cảnh):
    // đọc scroll nguyên không thấy được phần lẻ nên chờ cho đồng hồ trò chơi qua 6,5 s (tối đa 30 s thật) rồi mới đo; sau đó 3 lần đọc liên tiếp (cách nhau 3 khung) bằng nhau.
    await until(async () => Number(await evalJs("window.__scene.time.now")) >= 6500);
    let prev = "";
    let same = 0;
    for (let k = 0; k < 53 && same < 3; k++) {
      await frames(3);
      const cur = await evalJs(
        "JSON.stringify([window.__scene.cameras.main.scrollX, window.__scene.cameras.main.scrollY, window.__scene.cameras.main.zoom])",
      );
      same = cur === prev ? same + 1 : 0;
      prev = cur;
    }
  };
  const settle = async () => {
    await evalJs("window.__fx.clear(); 0");
    // Hạt Phaser sống theo delta kẹp (ở khung chậm còn sống rất lâu sau khi ngân sách giờ tường đã trả): GIẾT hết hạt cũ, rồi chờ ngân sách hiệu ứng (giờ tường) trả hết
    await evalJs(
      "(() => { for (const e of window.__scene.children.list) if (e.type === 'ParticleEmitter') e.killAll(); return 1; })()",
    );
    await frames(3);
    await until(async () => (await alive()) === 0);
    await until(async () => (await evalJs("window.__fx.stats().liveEmitters")) === 0);
    await camStable();
  };

  await settle();
  check((await alive()) === 0, "ban đầu không hạt");

  // 1) Kiếm khí của mình: hạt rải dọc đường bay + mũi; đo điểm ảnh khi ảnh kiếm khí ĐÃ TAN (sau 450 ms trò chơi) nên chỉ còn hạt
  await snap("pre");
  let r = await act("sc.fxSword(sc.predX, sc.predY, 0, 260, 0xffffff, true)", "sw", 450);
  check(
    r.peak > 8 && r.peak <= 32,
    `kiếm khí của mình: đỉnh ${r.peak} hạt sống (4 điểm qi x 6 + mũi 8 = 32 tối đa)`,
  );
  check(
    r.alive > 0,
    `kiếm khí: ${r.alive} hạt còn sống sau 450 ms (hạt đi cùng ảnh kiếm khí, tan sau ảnh)`,
  );
  const d = await diff("pre", "sw");
  check(
    d > 30,
    `kiếm khí: ${d} điểm ảnh khác nền khi ảnh kiếm khí đã tan (hạt thật sự được vẽ, > 30)`,
  );
  await settle();

  // 2) Qua đúng đường người chơi gọi (nút / phím): sword() và slash() của mình
  r = await act("sc.nextSword = 0; sc.sword()", "sw2", 300);
  check(r.peak > 8, `sword() của mình qua đường thật: đỉnh ${r.peak} hạt`);
  await settle();

  // 3) Hạt trễ theo thời gian bay: ngay khung đầu CHƯA có mũi nổ; xong thời gian bay thì có hạt mũi
  r = await act("sc.fxSword(sc.predX, sc.predY, 0, 260, 0xffffff, true)", "x", 0);
  const early = r.peak;
  const later = (await act("", "y", 300)).peak;
  check(
    later > early,
    `hạt theo thời gian bay: ${early} hạt lúc ra đòn -> đỉnh ${later} khi kiếm khí bay tới mũi`,
  );
  await settle();

  // 4) Người khác tung kiếm khí (tin fx 'sword'): vẫn có hạt (ưu tiên 1)
  r = await act(
    `sc.onFx({ kind: "sword", by: "nguoi-khac", x: sc.predX, y: sc.predY, angle: 0, range: 260 })`,
    "o",
    300,
  );
  check(r.peak > 8, `kiếm khí của người khác: đỉnh ${r.peak} hạt`);
  await settle();

  // 5) Chém: tia lửa hai đầu cung (của mình) có hạt; yêu thú chém (mslash, vòng nhỏ) KHÔNG thêm hạt
  r = await act("sc.nextSlash = 0; sc.slash(0)", "sl", 60);
  check(r.peak > 0 && r.peak <= 8, `chém của mình: đỉnh ${r.peak} hạt (2 đầu cung x 4)`);
  await settle();
  r = await act(
    `sc.onFx({ kind: "mslash", by: "quai-1", x: sc.predX, y: sc.predY, angle: 0 })`,
    "ms",
    60,
  );
  check(r.peak === 0, `yêu thú chém: ${r.peak} hạt (không thêm tia lửa)`);
  await settle();

  // 5b) Bậc Thấp (4 emitter): một đòn kiếm khí của mình chỉ chiếm 1 điểm qi + mũi = 2 emitter (không nuốt ngân sách), nên hiệu ứng
  // ưu tiên 1 của người khác phát ngay sau đó VẪN được nhận; chém chỉ một đầu cung (nit A ở #356)
  await evalJs(
    `(() => { const c = document.getElementById("set-quality"); c.value = "low"; c.dispatchEvent(new Event("change")); return 1; })()`,
  );
  await frames(8); // bộ chọn chất lượng đổi xong ở khung kế tiếp
  await settle();
  const a0 = await evalJs("window.__fx.stats().admitted");
  r = await act("sc.fxSword(sc.predX, sc.predY, 0, 260, 0xffffff, true)", "lo", 300);
  const a1 = await evalJs("window.__fx.stats().admitted");
  check(
    a1 - a0 === 2,
    `bậc Thấp: kiếm khí của mình phát ${a1 - a0} lần (1 qi + mũi = 2; trước sửa: 5)`,
  );
  const accepted = await evalJs(
    `window.__fx.play("hit-spark", window.__scene.predX + 200, window.__scene.predY, { priority: 1 })`,
  );
  check(
    accepted === true,
    "bậc Thấp: ngay sau kiếm khí, hiệu ứng ưu tiên 1 của người khác vẫn được nhận (không bị nuốt ngân sách)",
  );
  await settle();
  const b0 = await evalJs("window.__fx.stats().admitted");
  await act("sc.nextSlash = 0; sc.slash(0)", "lo2", 60);
  const b1 = await evalJs("window.__fx.stats().admitted");
  check(b1 - b0 === 1, `bậc Thấp: chém của mình phát ${b1 - b0} lần (1 đầu cung)`);
  await settle();
  await evalJs(
    `(() => { const c = document.getElementById("set-quality"); c.value = "high"; c.dispatchEvent(new Event("change")); return 1; })()`,
  );
  await frames(8);
  await settle();

  // 6) Giảm chuyển động: ít hạt hơn (x 0,3)
  await evalJs(
    `(() => { const c = document.getElementById("set-reduced-motion"); c.checked = true; c.dispatchEvent(new Event("change")); })()`,
  );
  await frames(8);
  await settle();
  r = await act("sc.fxSword(sc.predX, sc.predY, 0, 260, 0xffffff, true)", "rm", 300);
  check(r.peak > 0 && r.peak < 14, `giảm chuyển động: đỉnh ${r.peak} hạt (32 x 0,3 ≈ 10)`);

  // Ảnh chụp (tuỳ chọn --shot <tệp.webp>): kiếm khí đang bay + chém
  const si = process.argv.indexOf("--shot");
  if (si >= 0 && process.argv[si + 1]) {
    await evalJs(
      `(() => { const c = document.getElementById("set-reduced-motion"); c.checked = false; c.dispatchEvent(new Event("change")); })()`,
    );
    await frames(8);
    await settle();
    await act(
      "sc.fxSword(sc.predX, sc.predY, 0, 260, 0xbfe8ff, true); sc.fxSlash(sc.predX, sc.predY, -1.2, 0xffffff, 1, true)",
      "shot",
      130,
    );
    const pos = await J(`(() => {
      const sc = window.__scene, cam = sc.cameras.main, r = sc.game.canvas.getBoundingClientRect();
      const sx = r.width / sc.scale.width, sy = r.height / sc.scale.height;
      return { x: r.left + (sc.predX - cam.worldView.x) * cam.zoom * sx, y: r.top + (sc.predY - cam.worldView.y) * cam.zoom * sy };
    })()`);
    const shot = await send("Page.captureScreenshot", {
      format: "webp",
      quality: 90,
      clip: {
        x: Math.max(0, pos.x - 80),
        y: Math.max(0, pos.y - 150),
        width: 360,
        height: 220,
        scale: 2,
      },
    });
    fs.writeFileSync(process.argv[si + 1], Buffer.from(shot.result.data, "base64"));
    console.log(`    (đã chụp ${process.argv[si + 1]})`);
  }

  check(pageErrors === 0, `không ngoại lệ trong trang (${pageErrors})`);
  ws.close();
} finally {
  await launched?.close();
  server.close();
}
console.log(failures ? `\n${failures} khẳng định SAI` : "\nTất cả khẳng định đúng");
process.exit(failures ? 1 : 0);
