/* global console, process, Buffer */
// Kiểm ĐẠN BAY của người chơi (`fx` `pbolt`, mục 51, CT11b bước 2) trong Chrome THẬT (`?skills=mock`, không cần máy chủ): phát tin qua ĐÚNG đường nhận tin của cảnh
// (mock room `emit`), đo hình đạn đang giữ / vị trí theo thời gian (`scene.pbolts`) và HẠT thật ở cuối đoạn (`__fx.stats()`). Khẳng định: đạn bay thẳng đều theo `speed` /
// `angle`, dừng ở cuối đoạn (không bay quá `ms`), mờ rồi được gỡ; bụi cuối đoạn có hạt; nảy (tin mới đúng lúc) nối tiếp; ngoài tầm nhìn / tin hỏng / chiêu lạ không vẽ gì
// và không lỗi JS; số đạn đang vẽ KHÔNG vượt trần theo bậc chất lượng và theo chủ (16 viên x nhiều người không phình). Có thể chụp ảnh: `--shots <thư mục>`.
// Phục vụ `client/dist` bằng máy chủ tĩnh của script (nightly #1458, lô 33: không còn dựng Vite): chạy `npm run build -w client` trước.
//   node client/scripts/check-pbolt-fx.mjs [--shots /tmp/tg-b-shots] [--slow-frame <ms>]
// ĐO TRONG TRANG Ở THỜI GIAN ẢO (không `sleep`, không ghép nhiều lệnh CDP): lớp đạn tính vị trí / độ mờ / hạn sống THUẦN theo (`now` - lúc bắt đầu) nên mỗi ca phát tin, rồi hỏi `snapshot(t0 + dt)` /
// `update(t0 + dt)` ngay trong MỘT lượt chạy (đoạn nảy phát lúc `time.now` ảo t0 + 300 ms). Chỉ bụi cuối đoạn (hạt, hẹn bằng `time.delayedCall` của cảnh, đi theo delta KẸP của khung) phải CHỜ theo điều kiện;
// hẹn giờ của đạn cũ bị gỡ khi `reset` để không rơi vào ca sau. `--slow-frame <ms>` (hoặc `TG_SLOW_FRAME_MS`) giả lập runner khung chậm.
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
const argOf = (name, dflt) => {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : dflt;
};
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
const SHOTS = argOf("--shots", "");
const BUDGET = { low: 4, high: 24 };
let launched = null;
let failures = 0;
const check = (ok, msg) => {
  console.log(`  ${ok ? "✓" : "✗"} ${msg}`);
  if (!ok) failures++;
};
try {
  launched = await launchChrome({ name: "pbolt-fx", extraArgs: [] });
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
  /** Chờ `n` khung hình của trang (rAF liên tiếp): ở khung chậm mỗi khung dài hơn nên chờ tự co giãn theo (thay `sleep` cố định). */
  const frames = (n) =>
    evalJs(
      `new Promise((r) => { let k = ${n}; const f = () => (--k <= 0 ? r(1) : requestAnimationFrame(f)); requestAnimationFrame(f); })`,
    );
  /** Chờ tới khi `probe()` trả đúng (tối đa `ms`); trả có đạt không. */
  const until = (probe, ms = 30000) => waitUntilTrue(async () => Boolean(await probe()), ms, 60);
  await send("Runtime.enable");
  await send("Page.enable");
  let scriptId = null;
  const open = async (quality) => {
    if (scriptId) await send("Page.removeScriptToEvaluateOnNewDocument", { identifier: scriptId });
    const r = await send("Page.addScriptToEvaluateOnNewDocument", {
      source: `try{localStorage.setItem('tg_newbie_guide_dismissed','1');localStorage.setItem('tg_quality','${quality}');localStorage.removeItem('tg_reduced_motion')}catch(e){}${slowFrameSource(slowFrameMs())}`,
    });
    scriptId = String(r.result?.identifier ?? "");
    await send("Emulation.setDeviceMetricsOverride", {
      width: 1280,
      height: 720,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await send("Page.navigate", { url: `${BASE_URL}/?skills=mock&n=4&debug=1` });
    check(
      await until(
        () =>
          evalJs(
            "Boolean(window.__scene && window.__scene.me && window.__scene.me() && window.__fx)",
          ),
        60000,
      ),
      "cảnh mock sẵn sàng (người chơi + bộ hiệu ứng)",
    );
    await frames(10);
    // Chế độ mock không chạy đối chiếu (predX / predY = 0): đặt người chơi (và đoán trước) vào giữa trấn thoáng, camera nhìn vào đó
    await evalJs(`(() => { const sc = window.__scene, me = sc.me(), t = sc.map.townPx;
      me.x = t.x; me.y = t.y; sc.predX = me.x; sc.predY = me.y; sc.pending.length = 0; sc.cameras.main.centerOn(me.x, me.y);
      // ghi lại mọi \`time.delayedCall\` (bụi cuối đoạn của đạn) để \`reset\` gỡ hẹn giờ của đạn cũ, không để nó nhả hạt vào ca sau
      window.__dc = []; const orig = sc.time.delayedCall.bind(sc.time);
      sc.time.delayedCall = (...a) => { const ev = orig(...a); window.__dc.push(ev); return ev; };
      return 1; })()`);
    await frames(8);
  };
  const settle = async () => {
    await evalJs("window.__fx.clear(); 0");
    // hạt Phaser sống theo delta kẹp: giết hạt cũ, rồi chờ ngân sách hiệu ứng (giờ tường) trả hết
    await evalJs(
      "(() => { for (const e of window.__scene.children.list) if (e.type === 'ParticleEmitter') e.killAll(); return 1; })()",
    );
    await frames(3);
    await until(async () => (await evalJs("window.__fx.stats().liveParticles")) === 0);
  };
  /**
   * Chạy `code` (phát tin qua `sc.room.emit("fx", ...)` với x, y, sid, sc, p sẵn có) rồi chụp lớp đạn (số liệu + từng viên tại `time.now`) TRONG MỘT lượt chạy:
   * đạn sống theo giờ tường (hạn 0,5-2 s) nên hai lệnh CDP rời nhau mà trang đứng hình giữa chừng (máy tải cao) làm đạn hết hạn trước khi chụp (ma trận từng đỏ oan).
   */
  const emitLayer = (code) =>
    evalJs(`(() => { const sc = window.__scene, p = sc.pbolts; sc.cameras.main.centerOn(sc.predX, sc.predY);
      const x = sc.predX, y = sc.predY, sid = sc.sid; ${code}
      return JSON.stringify({ s: p.stats(), snap: p.snapshot(sc.time.now) }); })()`).then((s) =>
      JSON.parse(s),
    );
  /** Một tin `fx` `pbolt` (đường `room.emit` của cảnh giả) rồi chụp lớp đạn; `msgJs` dựng tin từ (x, y, sid) đang đứng. */
  const emitOne = (msgJs) => emitLayer(`sc.room.emit("fx", ${msgJs});`);
  const admitted = () => evalJs("window.__fx.stats().admitted");
  const reset = async () => {
    await evalJs(
      "(() => { window.__scene.pbolts.clear(); window.__fx.clear(); for (const ev of window.__dc.splice(0)) ev.remove(false); return 0; })()",
    );
    await settle();
  };
  const bolt = (over = "") =>
    `{ kind: "pbolt", by: "mock-bot-1", skill: "hoa_van_kiem", x, y, angle: 0, speed: 500, ms: 600${over} }`;
  const LIMITS = { low: { total: 8, perOther: 2 }, high: { total: 24, perOther: 6 } };
  for (const q of ["high", "low"]) {
    console.log(`--- bậc ${q === "high" ? "Cao" : "Thấp"} (ngân sách emitter ${BUDGET[q]}) ---`);
    await open(q);
    await reset();
    let r = null;
    // 1. một đoạn: bay đều, dừng đúng cuối đoạn, mờ rồi gỡ, có bụi cuối đoạn. Phát tin rồi hỏi lớp đạn ở THỜI GIAN ẢO t0 + dt trong MỘT lượt chạy (vị trí / độ mờ / hạn sống là hàm thuần của `now` - lúc bắt đầu)
    const x0 = await evalJs("window.__scene.predX");
    const a0 = await admitted();
    const one = JSON.parse(
      await evalJs(`(() => { const sc = window.__scene, p = sc.pbolts; sc.cameras.main.centerOn(sc.predX, sc.predY);
        const x = sc.predX, y = sc.predY, sid = sc.sid, t0 = sc.time.now;
        sc.room.emit("fx", ${bolt()});
        const first = { s: p.stats(), snap: p.snapshot(t0) };
        const dustDelays = window.__dc.map((e) => e.delay);
        const mid = p.snapshot(t0 + 300), end = p.snapshot(t0 + 800);
        // góc LỆCH (xuống-phải 60 độ, lên-phải -45 độ): trục dọc phải đúng dấu và đúng độ lớn (góc 0 có dy = 0 nên không bắt được lật dấu / mất sin)
        const t1 = sc.time.now;
        sc.room.emit("fx", { kind: "pbolt", by: "mock-bot-2", skill: "hoa_van_kiem", x, y, angle: Math.PI / 3, speed: 500, ms: 600 });
        sc.room.emit("fx", { kind: "pbolt", by: "mock-bot-3", skill: "hoa_van_kiem", x, y, angle: -Math.PI / 4, speed: 500, ms: 600 });
        const tilt = p.snapshot(t1 + 300).filter((s) => s.by !== "mock-bot-1").map((s) => ({ by: s.by, dx: s.x - x, dy: s.y - y }));
        p.update(t0 + 800); const aliveEnd = p.stats().alive;
        p.update(t0 + 1100); const aliveGone = p.stats().alive;
        return JSON.stringify({ first, dustDelays, mid, end, tilt, aliveEnd, aliveGone }); })()`),
    );
    check(
      one.first.s.alive === 1 && one.first.snap.length === 1,
      `đạn hiện ngay khi nhận tin (đang giữ ${one.first.s.alive})`,
    );
    check(
      Math.abs(one.first.snap[0].x - x0) < 40,
      `đạn xuất phát ở điểm bắn (x ${Math.round(one.first.snap[0].x)} so với ${Math.round(x0)})`,
    );
    check(one.first.snap[0].alpha === 1, "đang bay thì đậm tối đa");
    check(
      one.dustDelays.length === 1 && one.dustDelays[0] === 600,
      `bụi cuối đoạn hẹn đúng lúc đạn tới (hẹn ${JSON.stringify(one.dustDelays)} ms, đoạn dài 600 ms)`,
    );
    const mid = one.mid[0]?.x ?? NaN;
    check(
      mid > x0 + 60 && mid < x0 + 260,
      `giữa chặng (300 ms) đạn đã bay xa dần (x ${Math.round(mid - x0)} px từ điểm bắn, cuối đoạn 300 px)`,
    );
    const endX = one.end[0]?.x;
    const down = one.tilt.find((s) => s.by === "mock-bot-2");
    const up = one.tilt.find((s) => s.by === "mock-bot-3");
    check(
      down && Math.abs(down.dx - 75) < 3 && Math.abs(down.dy - 130) < 3,
      `góc +60 độ: sau 300 ms đạn lệch (${Math.round(down?.dx)}, ${Math.round(down?.dy)}) ~ (75, 130): xuống-phải`,
    );
    check(
      up && Math.abs(up.dx - 106) < 3 && Math.abs(up.dy + 106) < 3,
      `góc -45 độ: sau 300 ms đạn lệch (${Math.round(up?.dx)}, ${Math.round(up?.dy)}) ~ (106, -106): lên-phải`,
    );
    check(one.aliveEnd <= 1, `hết đoạn (800 ms): đạn không còn giữ quá một viên (${one.aliveEnd})`);
    if (endX !== undefined)
      check(
        endX <= x0 + 300 + 1,
        `đạn KHÔNG bay quá cuối đoạn (x ${Math.round(endX - x0)} <= 300)`,
      );
    check(one.aliveGone === 0, `mờ xong (1100 ms) thì gỡ hẳn khỏi lớp (đang giữ ${one.aliveGone})`);
    // bụi cuối đoạn: hạt hẹn bằng `time.delayedCall` của cảnh (đi theo delta kẹp của khung): CHỜ tới khi có (tối đa 90 s)
    await until(async () => (await admitted()) - a0 >= 1, 90000);
    check(
      (await admitted()) - a0 >= 1,
      `bụi ở cuối đoạn có hạt thật (nhận ${(await admitted()) - a0} điểm)`,
    );
    await reset();

    // 2. của mình / của người khác
    r = await emitOne(
      `{ kind: "pbolt", by: sid, skill: "hoa_van_kiem", x, y, angle: 0, speed: 500, ms: 400 }`,
    );
    check(r.snap[0]?.mine === true, "đạn của chính mình được nhận ra (mine)");
    r = await emitOne(bolt(", ms: 400"));
    check(
      r.snap.filter((s) => !s.mine).length === 1,
      "đạn của người khác không bị coi là của mình",
    );
    await reset();

    // 3. ngoài tầm nhìn không vẽ; bay ngang qua màn hình (đầu ngoài, cuối trong) thì vẽ
    const aFar = await admitted();
    r = await emitOne(
      `{ kind: "pbolt", by: "mock-bot-1", skill: "hoa_van_kiem", x: x + 5000, y, angle: 0, speed: 500, ms: 600 }`,
    );
    check(
      r.s.alive === 0 && (await admitted()) === aFar,
      `đạn ngoài tầm nhìn không vẽ, không hạt (giữ ${r.s.alive})`,
    );
    r = await emitOne(
      `{ kind: "pbolt", by: "mock-bot-1", skill: "hoa_van_kiem", x: x - 1400, y, angle: 0, speed: 700, ms: 1400 }`,
    );
    check(r.s.alive === 1, "đạn đầu ngoài nhưng cuối trong tầm nhìn vẫn được vẽ");
    await reset();

    // 4. tin hỏng / chiêu lạ: bỏ cả tin, không lỗi
    for (const [name, over] of [
      ["by rỗng", ', by: ""'],
      ["speed NaN", ", speed: NaN"],
      ["speed 0", ", speed: 0"],
      ["ms chuỗi", ', ms: "600"'],
      ["angle thiếu", ", angle: undefined"],
      ["x vô cực", ", x: Infinity"],
      ["toạ độ quá biên", ", x: 1e9"],
      ["chiêu lạ", ', skill: "khong_co_chieu_nay"'],
      ["chiêu độc", ', skill: "constructor"'],
    ]) {
      r = await emitOne(bolt(over));
      check(r.s.alive === 0, `tin hỏng (${name}): không vẽ (giữ ${r.s.alive})`);
    }
    await reset();

    // 5. nảy: đoạn mới đến đúng lúc từ chỗ nảy (phát lúc `time.now` ẢO t0 + 300 ms), hai đoạn cùng tồn tại ngắn rồi gỡ; mỗi đoạn có bụi cuối
    const aB = await admitted();
    const bounce = JSON.parse(
      await evalJs(`(() => { const sc = window.__scene, p = sc.pbolts; sc.cameras.main.centerOn(sc.predX, sc.predY);
        const x = sc.predX, y = sc.predY, sid = sc.sid, t0 = sc.time.now;
        sc.room.emit("fx", ${bolt(", ms: 300")});
        sc.time.now = t0 + 300;
        try { sc.room.emit("fx", { kind: "pbolt", by: "mock-bot-1", skill: "hoa_van_kiem", x: x + 150, y, angle: Math.PI / 2, speed: 500, ms: 300 }); }
        finally { sc.time.now = t0; }
        p.update(t0 + 300); const alive2 = p.stats().alive;
        p.update(t0 + 300 + 900); const alive0 = p.stats().alive;
        return JSON.stringify({ alive2, alive0 }); })()`),
    );
    check(bounce.alive2 === 2, `đoạn nảy nối tiếp đoạn trước (đang giữ ${bounce.alive2})`);
    check(bounce.alive0 === 0, `cả hai đoạn được gỡ sau khi hết (giữ ${bounce.alive0})`);
    await until(async () => (await admitted()) - aB >= 2, 90000);
    await frames(8); // phủ định: không có điểm thứ ba
    check(
      (await admitted()) - aB === 2,
      `mỗi đoạn có bụi cuối (nhận ${(await admitted()) - aB} điểm, đúng 2: mỗi đoạn một)`,
    );
    await reset();

    // 6. trần: một người khác bắn dồn dập, nhiều người cùng bắn, và chính mình bắn dồn dập
    r = await emitLayer(
      `for (let i = 0; i < 40; i++) sc.room.emit("fx", { kind: "pbolt", by: "mock-bot-1", skill: "hoa_van_kiem", x, y, angle: i * 0.1, speed: 300, ms: 1800 });`,
    );
    const lim = LIMITS[q];
    check(
      r.snap.length <= lim.perOther,
      `40 viên của MỘT người khác chỉ giữ ${r.snap.length} (<= ${lim.perOther} theo bậc)`,
    );
    check(
      r.s.recycled >= 40 - lim.perOther,
      `phần vượt trần được TÁI DÙNG viên cũ (${r.s.recycled} lần), không bỏ tin mới`,
    );
    await reset();
    r = await emitLayer(
      `for (let o = 0; o < 20; o++) for (let i = 0; i < 6; i++) sc.room.emit("fx", { kind: "pbolt", by: "mock-bot-" + o, skill: "hoa_van_kiem", x, y, angle: i * 0.3, speed: 300, ms: 1800 });`,
    );
    check(
      r.snap.length <= lim.total,
      `20 người x 6 viên: tổng giữ ${r.snap.length} (<= ${lim.total} theo bậc)`,
    );
    await reset();
    r = await emitLayer(
      `for (let i = 0; i < 40; i++) sc.room.emit("fx", { kind: "pbolt", by: sid, skill: "hoa_van_kiem", x, y, angle: i * 0.1, speed: 300, ms: 1800 });`,
    );
    check(
      r.snap.length <= Math.max(lim.total, 16) && r.snap.every((s) => s.mine),
      `40 viên của chính mình: giữ ${r.snap.length}, đều là của mình`,
    );
    check(
      r.snap.length >= Math.min(lim.total, 16),
      `đạn của mình KHÔNG bị bóp xuống dưới trần chung (${r.snap.length})`,
    );
    // 7. VÒNG THẬT (A, #1577): các ca trên gọi `p.update(t0 + dt)` THẲNG nên đột biến bỏ dòng nối `this.pbolts.update(now)` ở vòng cập nhật của cảnh (`stepTransientFx`) vẫn XANH.
    // Ở đây KHÔNG đặt `sc.time.now`, KHÔNG gọi `update`: phát bằng đồng hồ THẬT rồi chờ TRẠNG THÁI CUỐI vĩnh viễn (đạn hết hạn và được vòng cảnh gỡ, alive === 0), hạn chờ lớn 30 s.
    await reset();
    r = await emitOne(bolt(", ms: 300"));
    check(
      r.s.alive === 1,
      `vòng thật: đạn vừa phát đang được giữ (giữ ${r.s.alive}; không thì ca chờ gỡ bên dưới thành rỗng)`,
    );
    check(
      await until(async () => (await evalJs("window.__scene.pbolts.stats().alive")) === 0, 30000),
      "vòng thật: đạn hết hạn được gỡ bởi vòng cập nhật CỦA CẢNH (không ai gọi update thay)",
    );
    if (q === "high" && SHOTS) {
      await reset();
      await evalJs(`(() => { const sc = window.__scene; sc.cameras.main.centerOn(sc.predX + 150, sc.predY); const x = sc.predX, y = sc.predY;
        sc.room.emit("fx", { kind: "pbolt", by: sc.sid, skill: "hoa_van_kiem", x, y, angle: 0, speed: 500, ms: 700 });
        sc.room.emit("fx", { kind: "pbolt", by: "mock-bot-1", skill: "huyen_bang_chi", x, y: y + 34, angle: 0.15, speed: 420, ms: 700 });
        return 1; })()`);
      await frames(12);
      const png = await send("Page.captureScreenshot", {
        format: "png",
        clip: { x: 580, y: 300, width: 420, height: 160, scale: 2 },
      });
      fs.mkdirSync(SHOTS, { recursive: true });
      fs.writeFileSync(
        path.join(SHOTS, "dan-nguoi-choi.png"),
        Buffer.from(png.result.data, "base64"),
      );
    }
    await reset();
  }
  check(pageErrors === 0, `không có lỗi JS trên trang (${pageErrors})`);
} finally {
  await launched?.close();
  server.close();
}
console.log(failures === 0 ? "\nTẤT CẢ ĐẠT" : `\n${failures} LỖI`);
process.exit(failures === 0 ? 0 : 1);
