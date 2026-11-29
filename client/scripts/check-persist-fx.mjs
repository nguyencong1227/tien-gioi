/* global console, process, Buffer */
// Kiểm VẬT THỂ BỀN (`fx` `zone` / `trap` / `totem` / `aura` + `fxEnd`, mục 51, CT11b bước 3b) trong Chrome THẬT (`?skills=mock&crowd=3`, không cần máy chủ): phát tin qua ĐÚNG đường
// nhận tin của cảnh (mock room `emit`), đo vật thể đang giữ (`scene.persists`) và HẠT thật khi bẫy nổ (`__fx.stats()`). Chưa chiêu thật nào có hình này nên script gán tạm `armMs` /
// `tickMs` lên chiêu mẫu. Khẳng định: vật thể hiện ngay, TỰ TẮT đúng lúc hết `ms` (không cần `fxEnd`); bẫy chưa kích hoạt trước `armMs` rồi mới sáng; `fxEnd` `pop` có vòng nổ + bụi,
// `gone` thì mờ tắt không bụi; `fxEnd` id lạ / gửi hai lần bị bỏ qua; hào quang BÁM người dùng, mờ tắt khi người đó chết / rời state; ngoài tầm nhìn / tin hỏng / chiêu lạ không vẽ gì
// và không lỗi JS; số vật thể KHÔNG vượt trần theo bậc chất lượng và theo chủ. Có thể chụp ảnh: `--shots <thư mục>`.
// Phục vụ `client/dist` bằng máy chủ tĩnh của script (nightly #1458, lô 34: không còn dựng Vite): chạy `npm run build -w client` trước.
//   node client/scripts/check-persist-fx.mjs [--shots /tmp/tg-b-shots] [--slow-frame <ms>]
// ĐO TRONG TRANG Ở THỜI GIAN ẢO (không `sleep`, không ghép nhiều lệnh CDP): lớp vật thể tính độ đậm / hạn sống / trạng thái kích hoạt THUẦN theo (`now` - lúc bắt đầu) nên mỗi ca phát tin,
// rồi hỏi `snapshot(t0 + dt)` / `update(t0 + dt)` ngay trong MỘT lượt chạy; `fxEnd` phát lúc `time.now` ảo (t0 + dt, trả lại trong `finally`) để mốc kết thúc đúng. Nguyên nhân đỏ cũ (lô 34):
// kịch bản `sleep(120)` rồi đọc bằng các lệnh CDP rời nhau trong khi vòng nổ chỉ sống `PERSIST_POP_MS` = 280 ms theo GIỜ TƯỜNG, nên ở bậc Cao (nhiều hạt, khung chậm) vật thể đã bị gỡ khi đọc
// ('thân bẫy tắt nhanh khi nổ' đỏ 4/4 lượt) và ở một lõi 'mới dựng thì hiện dần' đọc muộn thấy alpha 1.00: LỖI CỦA KIỂM, không phải lỗi trò chơi (hàm thuần có test đơn vị). Ca cuối của mỗi bậc là
// VÒNG THẬT (bài học (6) AGENTS.md): đồng hồ thật, không đặt `time.now`, không gọi `update`, chờ TRẠNG THÁI CUỐI vĩnh viễn để canh dòng nối `this.persists.update(now)` của vòng cập nhật cảnh.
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
  launched = await launchChrome({ name: "persist-fx", extraArgs: [] });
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
    await send("Page.navigate", { url: `${BASE_URL}/?skills=mock&n=4&debug=1&crowd=3` });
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
      // ghi lại mọi \`time.delayedCall\` để \`reset\` gỡ hẹn giờ cũ, không để nó nhả hạt vào ca sau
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
  /** Gán `armMs` / `tickMs` cho chiêu mẫu ngay trong trang (object `SkillDef` dùng chung của shared). */
  const ARM = 700;
  const tune = (on) =>
    evalJs(`(() => { const L = window.__scene.skills.learnedList(); const a = L.find((x) => x.def.id === "hoa_van_kiem")?.def; if (!a) return 0;
      a.armMs = ${on ? ARM : "undefined"}; a.tickMs = ${on ? 500 : "undefined"}; return 1; })()`);
  /**
   * Chạy `body` TRONG MỘT lượt chạy với x, y, sid (chỗ đứng), sc, p (lớp vật thể), t0 (`time.now` lúc đầu) sẵn có, rồi phân tích JSON nó trả. Phát tin + đọc lớp vật thể phải cùng một lượt:
   * vật thể sống theo GIỜ TƯỜNG (vòng nổ 280 ms), hai lệnh CDP rời nhau mà trang đứng hình giữa chừng (máy tải) làm nó hết hạn trước khi đọc.
   */
  const run = (body) =>
    evalJs(`(() => { const sc = window.__scene, p = sc.persists; sc.cameras.main.centerOn(sc.predX, sc.predY);
      const x = sc.predX, y = sc.predY, sid = sc.sid, t0 = sc.time.now; ${body} })()`).then((s) =>
      JSON.parse(s),
    );
  const admitted = () => evalJs("window.__fx.stats().admitted");
  const reset = async () => {
    await evalJs(
      "(() => { window.__scene.persists.clear(); window.__fx.clear(); for (const ev of window.__dc.splice(0)) ev.remove(false); return 0; })()",
    );
    await settle();
  };
  const obj = (kind, over = "") =>
    `{ kind: "${kind}", by: "mock-bot-1", skill: "hoa_van_kiem", id: 1, x, y, r: 90, ms: 1500${over} }`;
  const emitOf = (m) => `sc.room.emit("fx", ${m});`;
  const LIMITS = { low: { total: 12 }, high: { total: 60 } };
  for (const q of ["high", "low"]) {
    console.log(`--- bậc ${q === "high" ? "Cao" : "Thấp"} (ngân sách emitter ${BUDGET[q]}) ---`);
    await open(q);
    check((await tune(true)) === 1, "gán armMs / tickMs cho chiêu mẫu (hoa_van_kiem)");
    await evalJs(`(() => { const sc = window.__scene; for (let i = 1; i <= 3; i++) { const p = sc.state.players.get("mock-bot-" + i);
      if (p) { p.px = p.x = sc.predX + 30 * i; p.py = p.y = sc.predY + 10; p.dead = false; } } return 1; })()`);
    // chờ người chơi giả (sprite) về đúng chỗ (trạng thái bền: đứng yên ở đó)
    await until(
      () =>
        evalJs(`(() => { const sc = window.__scene; for (let i = 1; i <= 3; i++) { const e = sc.players.get("mock-bot-" + i);
          if (!e || Math.abs(e.root.x - (sc.predX + 30 * i)) > 2) return false; } return true; })()`),
      30000,
    );
    await reset();

    // 1. vùng: hiện ngay (đang hiện dần), đúng chỗ, tự tắt sau ms mà KHÔNG cần fxEnd (độ đậm / hạn sống là hàm thuần của `now`: hỏi ở t0 + dt trong MỘT lượt chạy)
    let r = await run(`${emitOf(obj("zone"))}
      const first = { s: p.stats(), snap: p.snapshot(t0) };
      p.update(t0 + 500); const mid = { s: p.stats(), snap: p.snapshot(t0 + 500) };
      p.update(t0 + 1250); const late = { s: p.stats(), snap: p.snapshot(t0 + 1250) };
      p.update(t0 + 1600); const end = p.stats();
      return JSON.stringify({ x, y, first, mid, late, end });`);
    check(
      r.first.s.alive === 1 && r.first.snap.length === 1,
      `vùng hiện ngay khi nhận tin (giữ ${r.first.s.alive})`,
    );
    check(
      Math.abs(r.first.snap[0].x - r.x) < 1 && Math.abs(r.first.snap[0].y - r.y) < 1,
      "vùng đứng đúng tâm (x, y) máy chủ gửi",
    );
    check(
      r.first.snap[0].alpha < 1,
      `mới dựng thì hiện dần (alpha ${r.first.snap[0].alpha.toFixed(2)})`,
    );
    check(
      r.mid.snap[0]?.alpha === 1 && r.mid.s.drawn === 1,
      "giữa chừng đậm tối đa và đang được vẽ",
    );
    check(r.late.s.alive === 1 && r.late.snap[0].alpha < 1, "cuối đời mờ dần (chưa gỡ)");
    check(r.end.alive === 0, `hết ms thì tự tắt, KHÔNG cần fxEnd (giữ ${r.end.alive})`);
    check(r.end.ended === 0, "không có fxEnd nào được áp dụng");
    await reset();

    // 2. bẫy: chưa kích hoạt trước armMs, rồi sáng; fxEnd pop (phát lúc `time.now` ảo t0 + ARM + 150) có vòng nổ + bụi, rồi gỡ
    const T = ARM + 150;
    r = await run(`${emitOf(obj("trap", ", id: 2, ms: 8000"))}
      const first = p.snapshot(t0)[0];
      const armedSnap = p.snapshot(t0 + ${T})[0];
      const a1 = window.__fx.stats().admitted;
      sc.time.now = t0 + ${T};
      try { ${emitOf('{ kind: "fxEnd", id: 2, x, y, why: "pop" }')} } finally { sc.time.now = t0; }
      const ending = p.snapshot(t0 + ${T})[0];
      const dust = window.__fx.stats().admitted - a1;
      const body = p.snapshot(t0 + ${T + 120})[0];
      p.update(t0 + ${T + 400}); const alive = p.stats().alive;
      return JSON.stringify({ first, armedSnap, ending, dust, body, alive });`);
    check(r.first?.armed === false, "bẫy mới đặt CHƯA kích hoạt (armMs)");
    check(r.armedSnap?.armed === true, "qua armMs thì bẫy kích hoạt");
    check(r.ending?.ending === "pop", "fxEnd pop: bẫy chuyển sang trạng thái nổ");
    check(r.dust >= 1, `bẫy nổ có bụi hạt thật (nhận ${r.dust} điểm)`);
    check(r.body?.alpha < 0.05, `thân bẫy tắt nhanh khi nổ (120 ms sau: alpha ${r.body?.alpha})`);
    check(r.alive === 0, `vòng nổ xong thì gỡ hẳn (giữ ${r.alive})`);
    await reset();

    // 3. fxEnd gone: mờ tắt KHÔNG bụi; fxEnd id lạ / gửi hai lần: bỏ qua
    const a2 = await admitted();
    r = await run(`${emitOf(obj("zone", ", id: 3, ms: 8000"))}
      const e0 = p.stats().ended;
      ${emitOf('{ kind: "fxEnd", id: 999, x, y, why: "gone" }')}
      const eStranger = p.stats().ended;
      ${emitOf('{ kind: "fxEnd", id: 3, x, y, why: "gone" }')}
      const gone1 = p.snapshot(t0)[0]?.ending;
      ${emitOf('{ kind: "fxEnd", id: 3, x, y, why: "pop" }')}
      const gone2 = p.snapshot(t0)[0]?.ending;
      p.update(t0 + 500); const alive = p.stats().alive;
      return JSON.stringify({ e0, eStranger, gone1, gone2, alive });`);
    check(r.eStranger === r.e0, "fxEnd id lạ: bỏ qua (không áp dụng)");
    check(r.gone1 === "gone", "fxEnd gone: vùng chuyển sang mờ tắt");
    check(r.gone2 === "gone", "fxEnd gửi lần hai bị bỏ qua (vẫn là gone, không đổi thành nổ)");
    check(r.alive === 0, `gone: gỡ sau khi mờ (giữ ${r.alive})`);
    await frames(8); // phủ định: không hạt nào xuất hiện sau đó
    check((await admitted()) === a2, "gone KHÔNG có bụi hạt");
    await reset();

    // 4. tượng: đứng yên, sống tới hết ms
    r = await run(`${emitOf(obj("totem", ", id: 4, r: 140, ms: 1200"))}
      const s = p.snapshot(t0 + 600)[0];
      p.update(t0 + 1300); const alive = p.stats().alive;
      return JSON.stringify({ still: s?.kind === "totem" && s.x === x && s.y === y, alive });`);
    check(r.still, "tượng đứng yên ở chỗ dựng");
    check(r.alive === 0, "tượng tự tắt khi hết ms");
    await reset();

    // 5. hào quang: BÁM người dùng (sprite người giả đứng yên ở chỗ mới: trạng thái bền); chết thì tắt; rời state thì tắt sau ân hạn
    const x0 = await evalJs("window.__scene.predX");
    await evalJs(`(() => { const sc = window.__scene; sc.cameras.main.centerOn(sc.predX, sc.predY); const x = sc.predX, y = sc.predY, sid = sc.sid;
      ${emitOf(obj("aura", ", id: 5, r: 70, ms: 20000"))}
      const p = window.__scene.state.players.get("mock-bot-1"); p.px = p.x = sc.predX + 160; p.py = p.y = sc.predY + 40; return 1; })()`);
    const follow = () =>
      evalJs(`(() => { const sc = window.__scene, s = sc.persists.snapshot(sc.time.now)[0], e = sc.players.get("mock-bot-1");
        return JSON.stringify({ sx: s ? s.x : null, bx: e ? e.root.x : null }); })()`).then((s) =>
        JSON.parse(s),
      );
    await until(async () => {
      const f = await follow();
      return (
        f.sx !== null && f.bx !== null && Math.abs(f.sx - f.bx) < 1 && Math.abs(f.sx - x0) > 60
      );
    }, 30000);
    const f = await follow();
    check(
      f.sx !== null && Math.abs(f.sx - f.bx) < 1,
      `hào quang bám theo người dùng (x ${Math.round(f.sx ?? NaN)} so với người ${Math.round(f.bx ?? NaN)})`,
    );
    check(f.sx !== null && Math.abs(f.sx - x0) > 60, "hào quang đã rời chỗ lúc dựng");
    // chết: mờ tắt như `gone` rồi gỡ (cập nhật ở t0 + 100 rồi t0 + 700, cùng một lượt chạy)
    r = await run(`const st = sc.state.players.get("mock-bot-1"); st.dead = true;
      try { p.update(t0 + 100); const ending = p.snapshot(t0 + 100)[0]?.ending; p.update(t0 + 700); return JSON.stringify({ ending, alive: p.stats().alive }); }
      finally { st.dead = false; }`);
    check(r.ending === "gone", "người dùng chết: hào quang mờ tắt");
    check(r.alive === 0, "hào quang chết đã gỡ");
    await reset();
    // của MÌNH: bám vị trí đoán trước `predX`; sprite của mình đi theo `predX` ở vòng cập nhật THẬT của cảnh (không phải hàm thuần), nên chờ trạng thái bền bằng điều kiện
    await run(
      `${emitOf(obj("aura", ", by: sid, id: 6, r: 70, ms: 20000"))} sc.predX += 120; return "1";`,
    );
    const mineOk = await until(
      () =>
        evalJs(`(() => { const sc = window.__scene, s = sc.persists.snapshot(sc.time.now)[0];
          return Boolean(s && s.mine === true && Math.abs(s.x - (${x0} + 120)) < 1); })()`),
      30000,
    );
    await evalJs("window.__scene.predX -= 120; 0");
    check(mineOk, "hào quang của MÌNH bám vị trí đoán trước");
    await reset();
    r = await run(`${emitOf(obj("aura", ", by: 'mock-bot-2', id: 7, r: 70, ms: 20000"))}
      sc.state.players.delete("mock-bot-2");
      p.update(t0 + 400); const inGrace = p.stats().alive === 1 && p.snapshot(t0 + 400)[0]?.ending === null;
      p.update(t0 + 1300); const s = p.snapshot(t0 + 1300);
      return JSON.stringify({ inGrace, after: s.length === 0 || s[0].ending === "gone" });`);
    check(
      r.inGrace === true,
      "người dùng vừa mất khỏi state: còn chờ trong thời gian ân hạn (chưa mờ tắt)",
    );
    check(r.after, "người dùng rời state quá ân hạn: hào quang tắt");
    await reset();

    // 6. ngoài tầm nhìn không vẽ; tin hỏng / chiêu lạ: bỏ cả tin, không lỗi (phát + đọc cùng một lượt chạy)
    r =
      await run(`${emitOf(`{ kind: "zone", by: "mock-bot-1", skill: "hoa_van_kiem", id: 8, x: x + 5000, y, r: 90, ms: 1500 }`)}
      return JSON.stringify(p.stats());`);
    check(r.alive === 0, "vật thể ngoài tầm nhìn không vẽ");
    for (const [name, over] of [
      ["kind lạ", ', kind: "wall"'],
      ["kind độc", ', kind: "constructor"'],
      ["by rỗng", ', by: ""'],
      ["id âm", ", id: -1"],
      ["id lẻ", ", id: 1.5"],
      ["r 0", ", r: 0"],
      ["r NaN", ", r: NaN"],
      ["ms chuỗi", ', ms: "600"'],
      ["ms 0", ", ms: 0"],
      ["x vô cực", ", x: Infinity"],
      ["toạ độ quá biên", ", x: 1e9"],
      ["chiêu lạ", ', skill: "khong_co_chieu_nay"'],
      ["chiêu độc", ', skill: "constructor"'],
    ]) {
      r = await run(`${emitOf(obj("zone", over))} return JSON.stringify(p.stats());`);
      check(r.alive === 0, `tin hỏng (${name}): không vẽ`);
    }
    for (const [name, m] of [
      ["id âm", `{ kind: "fxEnd", id: -1, x, y, why: "pop" }`],
      ["why lạ", `{ kind: "fxEnd", id: 1, x, y, why: "boom" }`],
      ["x NaN", `{ kind: "fxEnd", id: 1, x: NaN, y, why: "gone" }`],
    ]) {
      // dựng một vùng id 1 thật (ms 8000) rồi gửi fxEnd hỏng: KHÔNG được áp dụng (`ended` giữ nguyên)
      r = await run(`${emitOf(obj("zone", ", ms: 8000"))}
        const e0 = p.stats().ended; ${emitOf(m)}
        return JSON.stringify({ e0, e1: p.stats().ended, ending: p.snapshot(t0)[0]?.ending ?? null });`);
      check(r.e1 === r.e0 && r.ending === null, `fxEnd hỏng (${name}): bỏ qua`);
      await evalJs("window.__scene.persists.clear(); 0");
    }
    await reset();

    // 7. cùng id gửi lại: cập nhật, không thêm
    r =
      await run(`${emitOf(obj("zone", ", id: 9, ms: 8000"))} ${emitOf(obj("zone", ", id: 9, ms: 8000, r: 120"))}
      const s = p.snapshot(t0); return JSON.stringify({ alive: p.stats().alive, r: s[0]?.r });`);
    check(r.alive === 1 && r.r === 120, "cùng id gửi lại thì cập nhật đúng cái đó (giữ 1)");
    await reset();

    // 8. trần: một chủ dựng dồn dập, nhiều chủ cùng dựng, chính mình dựng dồn dập
    const spam = (by, n, base) =>
      `for (let i = 0; i < ${n}; i++) sc.room.emit("fx", { kind: "zone", by: ${by}, skill: "hoa_van_kiem", id: ${base} + i, x: x + (i % 5) * 20, y, r: 60, ms: 8000 });
       return JSON.stringify({ s: p.stats(), snap: p.snapshot(t0) });`;
    r = await run(spam('"mock-bot-1"', 20, 100));
    check(r.snap.length <= 4, `20 vật thể của MỘT chủ chỉ giữ ${r.snap.length} (<= 4)`);
    check(
      r.s.recycled >= 16,
      `phần vượt trần được TÁI DÙNG cái cũ (${r.s.recycled} lần), không bỏ tin mới`,
    );
    await reset();
    r = await run(`for (let o = 0; o < 30; o++) for (let i = 0; i < 4; i++)
        sc.room.emit("fx", { kind: "zone", by: "mock-bot-" + (100 + o), skill: "hoa_van_kiem", id: 1000 + o * 4 + i, x, y, r: 60, ms: 8000 });
      return JSON.stringify({ snap: p.snapshot(t0) });`);
    check(
      r.snap.length <= LIMITS[q].total,
      `30 chủ x 4: tổng giữ ${r.snap.length} (<= ${LIMITS[q].total} theo bậc)`,
    );
    check(
      r.snap.length >= Math.min(LIMITS[q].total, 12),
      `không giữ ít hơn trần chung (${r.snap.length})`,
    );
    await reset();
    r = await run(spam("sid", 20, 5000));
    check(
      r.snap.length <= 4 && r.snap.every((s) => s.mine),
      `20 vật thể của chính mình: giữ ${r.snap.length} (<= 4), đều là của mình`,
    );
    await reset();

    // 9. VÒNG THẬT (A, bài học (6) AGENTS.md): các ca trên gọi `p.update(t0 + dt)` THẲNG nên đột biến bỏ dòng nối `this.persists.update(now)` ở vòng cập nhật của cảnh vẫn XANH.
    // Ở đây KHÔNG đặt `sc.time.now`, KHÔNG gọi `update`: phát bằng đồng hồ THẬT rồi chờ TRẠNG THÁI CUỐI vĩnh viễn (vùng 300 ms hết hạn và được vòng cảnh gỡ, alive === 0), hạn chờ lớn 30 s.
    r = await run(`${emitOf(obj("zone", ", id: 10, ms: 300"))} return JSON.stringify(p.stats());`);
    check(
      r.alive === 1,
      `vòng thật: vùng vừa phát đang được giữ (giữ ${r.alive}; không thì ca chờ gỡ bên dưới thành rỗng)`,
    );
    check(
      await until(async () => (await evalJs("window.__scene.persists.stats().alive")) === 0, 30000),
      "vòng thật: vùng hết hạn được gỡ bởi vòng cập nhật CỦA CẢNH (không ai gọi update thay)",
    );
    if (q === "high" && SHOTS) {
      await reset();
      await evalJs(`(() => { const sc = window.__scene; sc.cameras.main.centerOn(sc.predX, sc.predY); const x = sc.predX, y = sc.predY;
        const E = (m) => sc.room.emit("fx", m);
        E({ kind: "zone", by: sc.sid, skill: "hoa_van_kiem", id: 1, x: x - 150, y: y - 20, r: 80, ms: 20000 });
        E({ kind: "trap", by: sc.sid, skill: "hoa_van_kiem", id: 2, x: x - 40, y: y + 70, r: 34, ms: 20000 });
        E({ kind: "totem", by: "mock-bot-1", skill: "huyen_bang_chi", id: 3, x: x + 70, y: y + 60, r: 120, ms: 20000 });
        E({ kind: "aura", by: sc.sid, skill: "hoa_van_kiem", id: 4, x, y, r: 60, ms: 20000 });
        return 1; })()`);
      await frames(40);
      const png = await send("Page.captureScreenshot", {
        format: "png",
        clip: { x: 380, y: 260, width: 520, height: 220, scale: 1.5 },
      });
      fs.mkdirSync(SHOTS, { recursive: true });
      fs.writeFileSync(path.join(SHOTS, "vat-the-ben.png"), Buffer.from(png.result.data, "base64"));
    }
    await reset();
    await tune(false);
  }
  check(pageErrors === 0, `không có lỗi JS trên trang (${pageErrors})`);
} finally {
  await launched?.close();
  server.close();
}
console.log(failures === 0 ? "\nTẤT CẢ ĐẠT" : `\n${failures} LỖI`);
process.exit(failures === 0 ? 0 : 1);
