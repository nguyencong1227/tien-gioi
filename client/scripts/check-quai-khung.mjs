/* global console, process */
// Kiểm QUÁI NHIỀU KHUNG (#2659 lát 2) trong Chrome THẬT (`?skills=mock&debug=1`, không cần máy chủ): các phần 1-9 máy chủ tĩnh trả 404 cho gói THẬT (`atlas-mot_*`) để không giẫm lên gói giả, rồi kịch bản dựng một atlas TỔNG HỢP trong trang
// (canvas nhiều ô màu, mỗi ô một khung tên `mon-tho-<động tác>-<số>`) rồi cài cho loài `tho` bằng `window.__scene.installMotion(...)`: đúng đường mà `applyMotionPack` dùng sau khi nạp gói.
//  1. Quái `tho` có `motion`, sprite dùng texture của gói, khung đứng `idle`; quái loài khác (`lang`, không cài) KHÔNG đổi: không `motion`, hoạt ảnh Phaser cũ vẫn chạy.
//  2. Đứng yên: thở (>= 3 khung `idle` khác nhau). Đi 40 px/s: khung `walk`; chạy 160 px/s (ngưỡng `runFrom` 100): khung `run`; dừng lại: về `idle`.
//  3. CHÂN KHÔNG TRƯỢT: tổng số khung đã tiến trong cửa sổ đi / chạy ~ `n x quãng đã đi / stride` (sai số vài khung), ở cả hai tốc độ.
//  4. Tin `mslash` của quái -> khung `attack` rồi về; tin `dmg` trúng quái -> khung `hurt`; quái biến khỏi state (gục) -> chuỗi `die` đủ tới khung cuối rồi xác bị dọn.
//  5. Giảm chuyển động (`tg_reduced_motion`): quái đứng khung `idle-0`, không thở / đi / đánh; đánh (mslash) không đổi khung.
//  6. 0 lỗi JS trên trang.
//  10. Gói THẬT (#2824): mở lại trang, cho tải gói; mọi loài của bản đồ mặc định gắn chuyển động, vẽ bằng texture gói thật, tin `mslash` ra khung `attack`; bậc Thấp không xin gói nào.
// Ca THEO TỐC ĐỘ (đi / chạy / chân không trượt) phụ thuộc số khung hình: khung quá thấp (< 4 khung/s, vd một lõi ép chậm) thì mỗi khung quái nhảy quá xa nên bộ đo coi là dịch chuyển tức thời; kịch bản ĐO số khung/s trước và
// nói rõ khi bỏ các ca đó (không tính đỏ). Ca trạng thái ngắn (đánh / trúng / gục) đọc nhật ký ghi MỖI khung trong trang chứ không hỏi qua từng lệnh CDP.
//   node client/scripts/check-quai-khung.mjs [--slow-frame <ms>]     (chạy `npm run build -w client` trước; phục vụ `client/dist` bằng máy chủ tĩnh của chính script)
// Chờ THEO ĐIỀU KIỆN (`waitUntilTrue`) và theo KHUNG hình của trang (`frames`), không `sleep` cố định; cửa sổ đo quãng đi lấy mẫu mỗi khung rAF trong trang.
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
const PACK_LIST = path.join(path.dirname(__filename), "../src/gfx/anim/mon-motion-packs.json");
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
/** Bật ở phần 10: cho tải gói chuyển động thật. Tắt thì trả 404 (loài rơi về đường cũ, chỉ còn gói giả của kịch bản). */
let goiThat = false;
/** Số lần trang xin tệp của gói thật. */
let xinGoiThat = 0;
const server = http.createServer((req, res) => {
  const urlPath = req.url.split("?")[0];
  if (urlPath.startsWith("/packs/atlas-mot_")) {
    xinGoiThat++;
    if (!goiThat) {
      // no-store: `packs.ts` tải bằng `force-cache`, 404 bị nhớ lại thì phần 10 không tải được gói thật
      res.writeHead(404, { "Cache-Control": "no-store" });
      res.end();
      return;
    }
  }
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

/** Manifest mẫu (cùng hình dạng `docs/QUAI_NHIEU_KHUNG.md` mục 3): khung nhỏ để atlas nhẹ, tốc độ khung nhanh để cửa sổ đo ngắn. */
const DEF = {
  v: 1,
  w: 32,
  h: 32,
  idle: { n: 4, ms: 100 },
  walk: { n: 8, stride: 16, ms: 80 },
  run: { n: 6, stride: 40, ms: 60 },
  attack: { n: 6, ms: 150, hit: 3 },
  hurt: { n: 3, ms: 200 },
  die: { n: 6, ms: 150 },
  special: { n: 6, ms: 100, name: "tru", everyMs: 600000 },
  runFrom: 100,
};
const DIE_MS = DEF.die.n * DEF.die.ms;

let launched = null;
let failures = 0;
const check = (ok, msg) => {
  console.log(`  ${ok ? "✓" : "✗"} ${msg}`);
  if (!ok) failures++;
};
try {
  launched = await launchChrome({ name: "quai-khung", extraArgs: [] });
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
  const J = async (js) => JSON.parse(await evalJs(`JSON.stringify(${js})`));
  const frames = (n) =>
    evalJs(
      `new Promise((r) => { let k = ${n}; const f = () => (--k <= 0 ? r(1) : requestAnimationFrame(f)); requestAnimationFrame(f); })`,
    );
  await send("Runtime.enable");
  await send("Page.enable");
  await send("Page.addScriptToEvaluateOnNewDocument", {
    source: `try{localStorage.setItem('tg_newbie_guide_dismissed','1');localStorage.setItem('tg_quality',location.search.includes('q=low')?'low':'high');if(location.search.includes('rm=1'))localStorage.setItem('tg_reduced_motion','1');else localStorage.removeItem('tg_reduced_motion')}catch(e){}${slowFrameSource(slowFrameMs())}`,
  });
  await send("Emulation.setDeviceMetricsOverride", {
    width: 1280,
    height: 720,
    deviceScaleFactor: 1,
    mobile: false,
  });

  /** Mở cảnh mock, đặt người chơi giữa trấn, dựng atlas tổng hợp, cài manifest cho `tho`, đặt quái `m-mot` (tho, có chuyển động) và `m-cu` (lang, không cài). */
  const setup = async (query) => {
    await send("Page.navigate", { url: `${BASE_URL}/?skills=mock&n=2&debug=1${query}` });
    const ready = await waitUntilTrue(
      async () =>
        Boolean(
          await evalJs(
            "Boolean(window.__scene && window.__scene.sys && window.__scene.sys.isActive() && window.__scene.me && window.__scene.me() && window.__scene.state?.monsters)",
          ),
        ),
      60000,
      100,
    );
    if (!ready) throw new Error("cảnh mock chưa sẵn sàng sau 60 s");
    await frames(10);
    await evalJs(`(() => { const sc = window.__scene, me = sc.me(), t = sc.map.townPx;
      me.x = t.x; me.y = t.y; sc.predX = me.x; sc.predY = me.y; sc.pending.length = 0;
      sc.cameras.main.stopFollow(); sc.cameras.main.centerOn(me.x, me.y);
      const def = ${JSON.stringify(DEF)};
      const names = [];
      for (const a of ['idle','walk','run','attack','hurt','die','special']) for (let i = 0; i < def[a].n; i++) names.push('mon-tho-' + a + '-' + i);
      const cols = 8, c = document.createElement('canvas'); c.width = cols * def.w; c.height = Math.ceil(names.length / cols) * def.h;
      const g = c.getContext('2d');
      names.forEach((n, i) => { g.fillStyle = 'hsl(' + ((i * 47) % 360) + ' 80% 50%)'; g.fillRect((i % cols) * def.w + 2, Math.floor(i / cols) * def.h + 2, def.w - 4, def.h - 4); });
      const tex = sc.textures.addCanvas('atlas-mot-thu', c);
      names.forEach((n, i) => tex.add(n, 0, (i % cols) * def.w, Math.floor(i / cols) * def.h, def.w, def.h));
      sc.state.monsters.set('m-cu', { kind: 'lang', x: me.x - 140, y: me.y + 60, hp: 40, maxHp: 40, angle: 0 });
      sc.state.monsters.set('m-mot', { kind: 'tho', x: me.x + 120, y: me.y, hp: 40, maxHp: 40, angle: 0 });
      return 1; })()`);
    const both = await waitUntilTrue(
      async () =>
        Boolean(
          await evalJs(
            "window.__scene.monsters.has('m-mot') && window.__scene.monsters.has('m-cu')",
          ),
        ),
      20000,
      100,
    );
    if (!both) throw new Error("quái mẫu chưa sinh");
    await evalJs(`window.__scene.installMotion('tho', ${JSON.stringify(DEF)}, 'atlas-mot-thu'); 0`);
    await frames(3);
  };
  const info = (id = "m-mot") =>
    J(
      `(() => { const e = window.__scene.monsters.get(${JSON.stringify(id)}); return e ? { motion: Boolean(e.motion), frame: e.motionFrame ?? null, tex: e.sprite.texture.key, playing: e.sprite.anims.isPlaying, x: e.root.x } : null; })()`,
    );
  /** Lấy mẫu mỗi khung rAF trong `ms` mili giây: [{ f: tên khung, x: vị trí gốc }] */
  const sample = async (ms, id = "m-mot") =>
    JSON.parse(
      await evalJs(
        `new Promise((resolve) => { const out = [], t0 = performance.now(); const f = () => { const e = window.__scene.monsters.get(${JSON.stringify(id)}); if (e) out.push({ f: e.motionFrame ?? null, x: e.root.x, tex: e.sprite.texture.key, fr: e.sprite.frame.name, sx: e.sprite.scaleX, sy: e.sprite.scaleY, y: e.sprite.y }); if (performance.now() - t0 >= ${ms}) resolve(JSON.stringify(out)); else requestAnimationFrame(f); }; requestAnimationFrame(f); })`,
      ),
    );
  /** Cho quái đi / chạy qua lại trong dải [x0, x1] với tốc độ `v` px/s (0 = đứng): vòng rAF trong trang đổi `state.monsters.x`. */
  const move = (v, id = "m-mot") =>
    evalJs(`(() => { window.__mv = ${v}; if (window.__mvLoop) return 0; window.__mvLoop = true; const sc = window.__scene; const me = sc.me(); const lo = me.x + 40, hi = me.x + 380; let dir = 1, last = performance.now();
      const f = (t) => { const m = sc.state.monsters.get(${JSON.stringify(id)}); const dt = Math.min(0.4, (t - last) / 1000); last = t; if (m && window.__mv > 0) { m.x += dir * window.__mv * dt; if (m.x > hi) { m.x = hi; dir = -1; } if (m.x < lo) { m.x = lo; dir = 1; } } requestAnimationFrame(f); }; requestAnimationFrame(f); return 1; })()`);
  const kindOf = (f) => (f ? f.split("-")[2] : null);
  const idxOf = (f) => Number(f.split("-")[3]);
  /** Số khung đã tiến (cộng chênh lệch chỉ số mod n giữa hai mẫu liên tiếp cùng động tác) và quãng đã đi trong cửa sổ. */
  const advance = (s, action, n) => {
    let adv = 0;
    let dist = 0;
    for (let i = 1; i < s.length; i++) {
      if (kindOf(s[i].f) !== action || kindOf(s[i - 1].f) !== action) continue;
      adv += (((idxOf(s[i].f) - idxOf(s[i - 1].f)) % n) + n) % n;
      dist += Math.abs(s[i].x - s[i - 1].x);
    }
    return { adv, dist };
  };

  /**
   * Đo MỘT cửa sổ đi / chạy. Cửa sổ rơi đúng lúc trang đứng hình (máy tải: dừng 1-5 s giữa hai khung, #2744) chỉ có vài mẫu và quái gần như không nhích
   * nên KHÔNG kết luận được (CI đỏ oan ở lượt 5 / 5: "tiến 0 khung qua 0 px"): đo lại, chờ quái còn đang ở đúng động tác, tối đa 4 lần; lấy cửa sổ đầu tiên đủ mẫu và đủ quãng đi.
   * Quái KHÔNG đi thật hoặc chân trượt thật vẫn ĐỎ: thiếu quãng đi cả bốn lần, hoặc đủ quãng mà số khung lệch.
   */
  const measureWindow = async (ms, action, n, minDist) => {
    let r;
    for (let tries = 1; tries <= 4; tries++) {
      const w = await sample(ms);
      r = { s: w, tries, ...advance(w, action, n) };
      if (w.length >= 12 && r.dist >= minDist) break;
      console.log(
        `  (cửa sổ đo ${action} lần ${tries}/4 không kết luận được: ${w.length} mẫu, ${r.dist.toFixed(0)} px; đo lại)`,
      );
      if (tries < 4)
        await waitUntilTrue(async () => kindOf((await info()).frame) === action, 15000, 100);
    }
    return r;
  };

  /** Nhật ký ghi MỖI khung rAF trong trang: mỗi lần tên khung của quái đổi thì thêm một dòng (đọc trạng thái ngắn mà không bị lệnh CDP chen giữa làm lỡ). */
  const startLog = (id = "m-mot") =>
    evalJs(
      `window.__seen = []; if (window.__logLoop) cancelAnimationFrame(window.__logLoop); (function f() { const e = window.__scene.monsters.get(${JSON.stringify(id)}); if (e && e.motionFrame) { const l = window.__seen; if (!l.length || l[l.length - 1] !== e.motionFrame) l.push(e.motionFrame); } window.__logLoop = requestAnimationFrame(f); })(); 0`,
    );
  const clearLog = () => evalJs("window.__seen.length = 0; 0");
  const seen = (action) =>
    evalJs(`window.__seen.some((f) => f.split('-')[2] === ${JSON.stringify(action)})`);
  const lastAction = () =>
    evalJs(
      "(() => { const l = window.__seen; return l.length ? l[l.length - 1].split('-')[2] : null; })()",
    );
  const measureFps = () =>
    evalJs(
      "new Promise((r) => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 >= 1500) r(n / 1.5); else requestAnimationFrame(f); }; requestAnimationFrame(f); })",
    );

  // ---------------- Phase 1: chuyển động bình thường ----------------
  console.log("\n--- 1. gắn chuyển động, loài khác không đổi ---");
  await setup("");
  let a = await info();
  check(
    a?.motion === true && a.tex === "atlas-mot-thu" && String(a.frame).startsWith("mon-tho-idle-"),
    `quái tho có motion, dùng texture của gói, khung đứng (${a?.tex} / ${a?.frame})`,
  );
  const old = await info("m-cu");
  check(
    old?.motion === false && old.tex !== "atlas-mot-thu" && old.playing === true,
    `quái lang (không cài) KHÔNG đổi: không motion, hoạt ảnh Phaser cũ vẫn phát (tex ${old?.tex}, đang phát ${old?.playing})`,
  );

  console.log("\n--- 2. đứng thở / đi / chạy / dừng ---");
  const fps = await measureFps();
  const breathe = await sample(Math.max(1500, (12 / fps) * 1000)); // >= 12 mẫu kể cả khi khung hình rất thấp
  const idleSet = new Set(breathe.filter((s) => kindOf(s.f) === "idle").map((s) => s.f));
  check(idleSet.size >= 3, `đứng yên: thở bằng >= 3 khung idle khác nhau (${idleSet.size})`);
  check(
    breathe.length > 5 && breathe.every((x) => x.tex === "atlas-mot-thu" && x.fr === x.f),
    `sprite THẬT SỰ hiện khung đã chọn ở mọi khung hình (hoạt ảnh Phaser cũ không đè: ${breathe.filter((x) => x.fr !== x.f).length} mẫu lệch)`,
  );
  let s;
  let adv;
  let dist;
  let want;
  const fast = fps >= 4;
  if (!fast)
    console.log(
      `  (khung hình quá thấp: ${fps.toFixed(1)} khung/s < 4: BỎ các ca theo tốc độ, không tính đỏ)`,
    );
  if (fast) {
    await move(40);
    check(
      await waitUntilTrue(async () => kindOf((await info()).frame) === "walk", 15000, 100),
      "đi 40 px/s (dưới ngưỡng chạy 100): khung walk",
    );
    ({ s, adv, dist } = await measureWindow(
      Math.max(2500, (25 / fps) * 1000),
      "walk",
      DEF.walk.n,
      20,
    )); // >= 25 mẫu kể cả khi khung hình thấp
    check(
      s.every((x) => x.sx === 1 && x.sy === 1 && x.y === 0),
      "khi đi: KHÔNG nhún / co dãn thủ tục (tỉ lệ sprite 1x1, không nhấc gốc)",
    );
    want = (DEF.walk.n * dist) / DEF.walk.stride;
    check(
      dist > 20 && Math.abs(adv - want) <= Math.max(3, want * 0.12),
      `chân KHÔNG trượt khi đi: tiến ${adv} khung / ${want.toFixed(1)} mong đợi qua ${dist.toFixed(0)} px`,
    );
    await move(160);
    check(
      await waitUntilTrue(async () => kindOf((await info()).frame) === "run", 15000, 100),
      "chạy 160 px/s (từ ngưỡng 100): khung run",
    );
    ({ s, adv, dist } = await measureWindow(
      Math.max(1500, (25 / fps) * 1000),
      "run",
      DEF.run.n,
      40,
    ));
    want = (DEF.run.n * dist) / DEF.run.stride;
    check(
      dist > 40 && Math.abs(adv - want) <= Math.max(3, want * 0.12),
      `chân KHÔNG trượt khi chạy: tiến ${adv} khung / ${want.toFixed(1)} mong đợi qua ${dist.toFixed(0)} px`,
    );
    await move(0);
    check(
      await waitUntilTrue(async () => kindOf((await info()).frame) === "idle", 15000, 100),
      "dừng lại: về khung idle",
    );
  }

  console.log("\n--- 3. đánh / trúng đòn ---");
  const fire = (js) =>
    evalJs(
      `(() => { const sc = window.__scene, e = sc.monsters.get('m-mot'); ${js}; return 1; })()`,
    );
  await startLog();
  await clearLog();
  await fire(`sc.onFx({ kind: 'mslash', by: 'm-mot', x: e.root.x, y: e.root.y, angle: 0 })`);
  check(
    await waitUntilTrue(() => seen("attack"), 10000, 20),
    "tin mslash của quái: có khung attack trong nhật ký khung hình",
  );
  check(
    await waitUntilTrue(async () => (await lastAction()) === "idle", 20000, 50),
    "hết đòn đánh: về idle",
  );
  await clearLog();
  await fire(`sc.onDmg({ target: 'm-mot', amount: 3, x: e.root.x, y: e.root.y, crit: false })`);
  check(
    await waitUntilTrue(() => seen("hurt"), 10000, 20),
    "tin dmg trúng quái: có khung hurt trong nhật ký khung hình",
  );
  check(
    await waitUntilTrue(async () => (await lastAction()) === "idle", 20000, 50),
    "hết giật lùi: về idle",
  );

  console.log("\n--- 4. gục ---");
  await evalJs(
    `window.__ent = window.__scene.monsters.get('m-mot'); window.__dieFrames = []; (function f() { const e = window.__ent; if (e && e.motionFrame) { const l = window.__dieFrames; if (!l.length || l[l.length - 1] !== e.motionFrame) l.push(e.motionFrame); } window.__dieLoop = requestAnimationFrame(f); })(); window.__scene.state.monsters.delete('m-mot'); 0`,
  );
  check(
    await waitUntilTrue(
      async () => Boolean(await evalJs("window.__dieFrames.some((f) => f.includes('-die-5'))")),
      20000,
      100,
    ),
    `chuỗi gục chơi tới khung cuối die-5 (${DIE_MS} ms)`,
  );
  const dieSeq = await J("window.__dieFrames.filter((f) => f.includes('-die-'))");
  check(
    dieSeq.length >= 2 && dieSeq.every((f, i) => i === 0 || idxOf(f) >= idxOf(dieSeq[i - 1])),
    `khung gục chỉ đi tới, không lùi (${dieSeq.map((f) => idxOf(f)).join(",")})`,
  );
  check(
    await waitUntilTrue(
      async () =>
        (await evalJs(
          "window.__ent.root.scene === undefined || window.__ent.root.active === false",
        )) === true,
      20000,
      100,
    ),
    "xác bị dọn sau khi mờ dần",
  );
  await evalJs("cancelAnimationFrame(window.__dieLoop); 0");
  check(pageErrors === 0, `0 lỗi trang ở phase 1 (${pageErrors})`);

  // ---------------- Phase 2: giảm chuyển động ----------------
  console.log("\n--- 5. giảm chuyển động ---");
  await setup("&rm=1");
  a = await info();
  check(
    a?.motion === true && a.frame === "mon-tho-idle-0",
    `giảm chuyển động: đứng khung idle-0 (${a?.frame})`,
  );
  await move(40);
  await frames(30);
  const fps2 = await measureFps();
  s = await sample(Math.max(1200, (10 / fps2) * 1000)); // đủ lâu để có >= 10 mẫu kể cả khi khung hình rất thấp
  check(
    s.length > 5 && s.every((x) => x.f === "mon-tho-idle-0"),
    `quái đi mà giữ nguyên khung idle-0 (${new Set(s.map((x) => x.f)).size} khung khác nhau)`,
  );
  await move(0);
  await evalJs(
    `(() => { const sc = window.__scene, e = sc.monsters.get('m-mot'); sc.onFx({ kind: 'mslash', by: 'm-mot', x: e.root.x, y: e.root.y, angle: 0 }); return 1; })()`,
  );
  await frames(20);
  a = await info();
  check(
    a?.frame === "mon-tho-idle-0",
    `tin mslash không đổi khung khi giảm chuyển động (${a?.frame})`,
  );
  check(pageErrors === 0, `0 lỗi trang (${pageErrors})`);
  // ---------------- Phase 3: bậc đồ hoạ THẤP giữ đường cũ hoàn toàn (A2) ----------------
  console.log("\n--- 6. bậc Thấp: đường cũ hoàn toàn ---");
  await setup("&q=low");
  const low = await info();
  check(
    low?.motion === false && low.tex !== "atlas-mot-thu" && low.playing === true,
    `bậc Thấp: gói đã cài mà quái KHÔNG đi đường nhiều khung (motion ${low?.motion}, texture ${low?.tex}, hoạt ảnh cũ đang phát ${low?.playing})`,
  );
  await frames(20);
  const low2 = await info();
  check(
    low2?.motion === false && low2.frame === null,
    `vài khung sau vẫn đường cũ (không có tên khung chuyển động: ${low2?.frame})`,
  );
  check(pageErrors === 0, `0 lỗi trang ở bậc Thấp (${pageErrors})`);
  // ---------------- Phase 4: đổi bậc đồ hoạ LÚC CHẠY (ô Chất lượng ở Cài đặt) ----------------
  console.log("\n--- 7. đổi bậc lúc chạy: xuống Thấp về đường cũ, lên lại thì gắn lại ---");
  await setup("");
  /** Đổi ô Chất lượng; trả về khung đang vẽ của quái `m-mot` NGAY sau khi đổi (chưa có khung hình nào chạy) hoặc null nếu không có ô. */
  const setTier = (t, id = "m-mot") =>
    J(
      `(() => { const s = document.getElementById('set-quality'); if (!s) return null; s.value = ${JSON.stringify(t)}; s.dispatchEvent(new Event('change')); const sp = window.__scene.monsters.get(${JSON.stringify(id)}).sprite; return { tex: sp.texture.key, fr: sp.frame.name }; })()`,
    );
  const hi0 = await info();
  check(hi0?.motion === true, `bậc Cao: quái có gói đi đường nhiều khung (motion ${hi0?.motion})`);
  const now = await setTier("low");
  check(now !== null, "có ô Chất lượng đồ hoạ để đổi bậc");
  check(
    now?.tex !== "atlas-mot-thu" && now?.fr === "mon-tho",
    `ngay khi hạ bậc quái đã về khung atlas cũ, không chờ khung hình sau (${now?.tex} / ${now?.fr})`,
  );
  await frames(8);
  const dn = await info();
  const dnOld = await info("m-cu");
  check(
    dn?.motion === false && dn.frame === null && dn.tex !== "atlas-mot-thu" && dn.playing === true,
    `hạ xuống Thấp: quái đang sống về đường cũ (motion ${dn?.motion}, texture ${dn?.tex}, hoạt ảnh cũ đang phát ${dn?.playing})`,
  );
  check(dnOld?.motion === false, "quái loài không có gói vẫn đường cũ");
  await setTier("high");
  await frames(8);
  const up = await info();
  check(
    up?.motion === true && up.tex === "atlas-mot-thu",
    `lên lại Cao: quái đang sống gắn lại chuyển động (motion ${up?.motion}, texture ${up?.tex})`,
  );
  check(pageErrors === 0, `0 lỗi trang khi đổi bậc (${pageErrors})`);
  // ---------------- Phase 5: cảnh khởi động lại khi texture gói còn (nạp xong giữa lúc đổi bản đồ) ----------------
  console.log("\n--- 8. texture gói còn mà loài chưa cài: cài lại từ bộ nhớ đệm ---");
  await setup("");
  await evalJs(`(() => { const sc = window.__scene, e = sc.monsters.get('m-mot');
    sc.motionOf.clear(); e.motion = undefined; e.motionFrame = undefined; e.monAnimState = undefined;
    e.sprite.setTexture('atlas', 'mon-tho');
    sc.cache.json.add('atlas-mot-thu-motion', { tho: ${JSON.stringify(DEF)} });
    sc.wantMotionPack({ name: 'thu', packId: 'thu', key: 'atlas-mot-thu', image: 'a.png', json: 'a.json', motionJson: 'm.json', maps: [], kinds: ['tho'] });
    return 1; })()`);
  await frames(4);
  const re = await info();
  check(
    re?.motion === true && re.tex === "atlas-mot-thu",
    `cài lại từ texture + bộ nhớ đệm, không xin gói (motion ${re?.motion}, texture ${re?.tex})`,
  );
  check(pageErrors === 0, `0 lỗi trang khi cài lại (${pageErrors})`);
  // ---------------- Phase 6: đổi bản đồ GỠ gói chuyển động của bản đồ cũ (A chốt #2744: bộ nhớ ca xấu nhất THEO BẢN ĐỒ) ----------------
  console.log("\n--- 9. đổi bản đồ: gỡ gói bản đồ cũ, giữ gói còn cần ---");
  await setup("");
  /** Gói giả cho `tho` khai các bản đồ `maps` (kịch bản kiểm; gói thật bị máy chủ tĩnh chặn). */
  const FAKE = (maps) =>
    `({ name: 'thu', packId: 'atlas:thu', key: 'atlas-mot-thu', image: 'a.png', json: 'a.json', motionJson: 'm.json', maps: ${JSON.stringify(maps)}, kinds: ['tho'] })`;
  const state = () =>
    J(`(() => { const sc = window.__scene; return {
      tex: sc.textures.exists('atlas-mot-thu'), json: sc.cache.json.exists('atlas-mot-thu-motion'),
      tho: sc.motionOf.has('tho'), mapId: sc.map.def.id }; })()`);
  await evalJs(
    `window.__scene.cache.json.add('atlas-mot-thu-motion', { tho: ${JSON.stringify(DEF)} }); 0`,
  );
  const s0 = await state();
  check(
    s0.tex && s0.json && s0.tho,
    `trước khi đổi: texture, manifest và loài đều có (${JSON.stringify(s0)})`,
  );
  // (a) bản đồ hiện tại KHAI gói: giữ
  await evalJs(
    `(() => { const sc = window.__scene; sc.releaseMotionPacks([${FAKE([])}].map((p) => ({ ...p, maps: [sc.map.def.id] }))); return 1; })()`,
  );
  const sa = await state();
  check(sa.tex && sa.json && sa.tho, `gói bản đồ HIỆN TẠI khai: giữ (${JSON.stringify(sa)})`);
  // (b) gói của bản đồ KHÁC nhưng còn quái SỐNG thuộc gói (vd trùm thế giới tới): giữ
  await evalJs(`window.__scene.releaseMotionPacks([${FAKE(["bien_gioi_khac"])}]); 0`);
  const sb = await state();
  check(
    sb.tex && sb.json && sb.tho,
    `gói bản đồ khác nhưng còn quái sống thuộc gói: giữ (${JSON.stringify(sb)})`,
  );
  // (c) quái bản đồ cũ đã huỷ (như `clearEntities` của changeMap) rồi gỡ: texture, manifest, loài đều mất
  await evalJs(
    `(() => { const sc = window.__scene; sc.clearEntities(); sc.releaseMotionPacks([${FAKE(["bien_gioi_khac"])}]); return 1; })()`,
  );
  const sc1 = await state();
  check(
    !sc1.tex && !sc1.json && !sc1.tho,
    `đổi bản đồ (không còn quái, gói không khai bản đồ này): gỡ texture, manifest, loài (${JSON.stringify(sc1)})`,
  );
  check(pageErrors === 0, `0 lỗi trang khi gỡ (${pageErrors})`);
  // (d) gỡ rồi vẽ vài khung không lỗi; quái mới cùng loài đi đường cũ (không có gói)
  await evalJs(`(() => { const sc = window.__scene, t = sc.map.townPx;
    sc.state.monsters.set('m-moi', { kind: 'tho', x: t.x + 90, y: t.y, hp: 40, maxHp: 40, angle: 0 }); return 1; })()`);
  await waitUntilTrue(
    async () => Boolean(await evalJs("window.__scene.monsters.has('m-moi')")),
    10000,
    100,
  );
  await frames(6);
  const neu = await info("m-moi");
  check(
    neu?.motion === false && neu.tex !== "atlas-mot-thu",
    `quái mới sau khi gỡ gói: đường cũ (motion ${neu?.motion}, texture ${neu?.tex})`,
  );
  check(pageErrors === 0, `0 lỗi trang sau khi gỡ và vẽ (${pageErrors})`);
  // (e) gói về MUỘN khi đã sang bản đồ khác (không còn quái sống thuộc gói): không cài, gỡ ngay
  await evalJs(`(() => { const sc = window.__scene;
    sc.clearEntities();
    const c = document.createElement('canvas'); c.width = 64; c.height = 64;
    sc.textures.addCanvas('atlas-mot-thu', c);
    sc.cache.json.add('atlas-mot-thu-motion', {});
    const defs = new Map([['tho', ${JSON.stringify(DEF)}]]);
    sc.installMotionDefs(${FAKE(["bien_gioi_khac"])}, defs); return 1; })()`);
  const sd = await state();
  check(
    !sd.tex && !sd.json && !sd.tho,
    `gói về muộn khi đã sang bản đồ khác: không cài, gỡ ngay (${JSON.stringify(sd)})`,
  );
  check(pageErrors === 0, `0 lỗi trang cuối phần gỡ gói (${pageErrors})`);
  // (f) quay lại bản đồ cần gói (đi qua cổng rồi trở lại): gói nạp lại được, loài cài lại, quái mới đi đường nhiều khung
  await evalJs(`(() => { const sc = window.__scene, t = sc.map.townPx;
    const def = ${JSON.stringify(DEF)};
    const names = [];
    for (const a of ['idle','walk','run','attack','hurt','die','special']) for (let i = 0; i < def[a].n; i++) names.push('mon-tho-' + a + '-' + i);
    const c = document.createElement('canvas'); c.width = 8 * def.w; c.height = Math.ceil(names.length / 8) * def.h;
    const tex = sc.textures.addCanvas('atlas-mot-thu', c);
    names.forEach((n, i) => tex.add(n, 0, (i % 8) * def.w, Math.floor(i / 8) * def.h, def.w, def.h));
    sc.cache.json.add('atlas-mot-thu-motion', { tho: def });
    sc.wantMotionPack({ ...${FAKE([])}, maps: [sc.map.def.id] });
    sc.state.monsters.set('m-lai', { kind: 'tho', x: t.x + 60, y: t.y + 40, hp: 40, maxHp: 40, angle: 0 });
    return 1; })()`);
  await waitUntilTrue(
    async () => Boolean(await evalJs("window.__scene.monsters.has('m-lai')")),
    10000,
    100,
  );
  await frames(6);
  const lai = await info("m-lai");
  check(
    lai?.motion === true && lai.tex === "atlas-mot-thu",
    `quay lại bản đồ cần gói: nạp lại được, quái đi đường nhiều khung (motion ${lai?.motion}, texture ${lai?.tex})`,
  );
  check(pageErrors === 0, `0 lỗi trang khi quay lại (${pageErrors})`);
  // (g) A (review #2757): quái VỪA gục còn chơi hoạt ảnh chết (đã ra khỏi `monsters`, `root` sống nhờ tween) lúc qua cổng: `clearEntities` phải huỷ xác TRƯỚC khi gỡ texture, nếu không sprite xác vẽ bằng
  // texture đã gỡ (`Cannot read properties of null (reading 'glTexture')`) và vòng lặp game đứng hẳn
  const g0 = await J(`(() => { const sc = window.__scene;
    for (const id of [...sc.state.monsters.keys()]) sc.state.monsters.delete(id); // KHÔNG còn quái sống: chỉ còn xác đang gục
    return { dying: sc.dying.size }; })()`);
  await frames(2);
  const g1 = await J(
    "({ dying: window.__scene.dying.size, kinds: [...window.__scene.dying].map((e) => e.monKind) })",
  );
  check(
    g1.dying >= 1 && g1.kinds.every((k) => k === "tho" || k === "lang"),
    `quái vừa gục đang chơi hoạt ảnh chết (có xác theo dõi: ${g1.dying}; trước đó ${g0.dying})`,
  );
  // xác còn đang gục dùng texture của gói: chưa được gỡ (kể cả khi bản đồ hiện tại không khai gói)
  await evalJs(`window.__scene.releaseMotionPacks([${FAKE(["bien_gioi_khac"])}]); 0`);
  const gk = await J("({ tex: window.__scene.textures.exists('atlas-mot-thu') })");
  check(gk.tex, "còn xác đang gục dùng gói: giữ texture (chưa gỡ)");
  await evalJs(
    `(() => { const sc = window.__scene; sc.clearEntities(); sc.releaseMotionPacks([${FAKE(["bien_gioi_khac"])}]); return 1; })()`,
  );
  const g2 = await J(
    "({ dying: window.__scene.dying.size, frame: window.__scene.game.loop.frame })",
  );
  await frames(30); // 30 khung rAF của trình duyệt: vòng lặp Phaser còn sống thì `loop.frame` tăng cùng nhịp
  const g3 = await J(
    "({ frame: window.__scene.game.loop.frame, tex: window.__scene.textures.exists('atlas-mot-thu') })",
  );
  check(g2.dying === 0, `qua cổng: xác đang gục bị huỷ (còn ${g2.dying})`);
  check(!g3.tex, "gói của bản đồ cũ đã gỡ");
  check(
    g3.frame - g2.frame >= 5,
    `vòng lặp game VẪN chạy sau khi gỡ (${g3.frame - g2.frame} khung Phaser trong 30 khung trình duyệt)`,
  );
  check(pageErrors === 0, `0 lỗi trang khi gỡ gói lúc có xác đang gục (${pageErrors})`);
  // (h) gói ĐƯỢC GIỮ (bản đồ hiện tại khai) mà xác đang gục bị `clearEntities` (nối lại / quay lại cùng bản đồ): tween phải DỪNG, không để bộ đếm vẽ khung trên sprite đã huỷ
  await evalJs(`(() => { const sc = window.__scene, t = sc.map.townPx;
    const def = ${JSON.stringify(DEF)};
    const names = [];
    for (const a of ['idle','walk','run','attack','hurt','die','special']) for (let i = 0; i < def[a].n; i++) names.push('mon-tho-' + a + '-' + i);
    const c = document.createElement('canvas'); c.width = 8 * def.w; c.height = Math.ceil(names.length / 8) * def.h;
    const tex = sc.textures.addCanvas('atlas-mot-thu', c);
    names.forEach((n, i) => tex.add(n, 0, (i % 8) * def.w, Math.floor(i / 8) * def.h, def.w, def.h));
    sc.cache.json.add('atlas-mot-thu-motion', { tho: def });
    sc.wantMotionPack({ ...${FAKE([])}, maps: [sc.map.def.id] });
    sc.state.monsters.set('m-h', { kind: 'tho', x: t.x + 70, y: t.y + 30, hp: 40, maxHp: 40, angle: 0 });
    return 1; })()`);
  await waitUntilTrue(
    async () => Boolean(await evalJs("window.__scene.monsters.get('m-h')?.motion")),
    10000,
    100,
  );
  await evalJs("window.__scene.state.monsters.delete('m-h'); 0");
  await frames(2);
  const h1 = await J(
    "({ dying: window.__scene.dying.size, tweens: window.__scene.tweens.getTweens().length })",
  );
  await evalJs("window.__scene.clearEntities(); 0");
  const h2 = await J(
    "({ dying: window.__scene.dying.size, tweens: window.__scene.tweens.getTweens().length, tex: window.__scene.textures.exists('atlas-mot-thu') })",
  );
  check(h1.dying >= 1, `(h) quái gục đang chơi chuỗi chết (xác ${h1.dying})`);
  check(
    h2.dying === 0 && h1.tweens - h2.tweens >= 2,
    `(h) clearEntities DỪNG tween của xác (bộ đếm + mờ dần): ${h1.tweens} -> ${h2.tweens}`,
  );
  check(h2.tex, "(h) gói bản đồ hiện tại vẫn được giữ");
  await frames(90); // quá thời gian chuỗi chết: bộ đếm cũ (nếu còn chạy) sẽ vẽ khung trên sprite đã huỷ
  check(pageErrors === 0, `(h) 0 lỗi trang sau thời gian chuỗi chết (${pageErrors})`);
  // ---------------- Phase 7: gói THẬT (#2824) ----------------
  console.log("\n--- 10. gói thật của bản đồ mặc định ---");
  goiThat = true;
  const openReal = async (query) => {
    await send("Page.navigate", { url: `${BASE_URL}/?skills=mock&n=2&debug=1${query}` });
    const ok = await waitUntilTrue(
      // `__scene.me()` đúng cả lúc cảnh còn `preload()` (phòng giả có sẵn state), TRƯỚC `create()`: `create` chạy sau gọi `startFollow(me)` kéo camera đi nơi khác, quái đặt quanh `me` rơi ngoài vùng nhìn nên
      // không bao giờ đổi khung (ca mslash phần 10 đỏ ngẫu nhiên). Chờ cảnh ĐANG CHẠY (`sys.isActive()`: sau `create`) như `check-salon.mjs`.
      async () =>
        Boolean(await evalJs("Boolean(window.__scene?.sys?.isActive() && window.__scene?.me?.())")),
      60000,
      100,
    );
    if (!ok) throw new Error("cảnh mock chưa sẵn sàng sau 60 s (gói thật)");
    await frames(10);
    // như `setup`: đứng giữa trấn, camera ở đó (quái ngoài khung nhìn không đổi khung hình)
    await evalJs(`(() => { const sc = window.__scene, me = sc.me(), t = sc.map.townPx;
      me.x = t.x; me.y = t.y; sc.predX = me.x; sc.predY = me.y; sc.pending.length = 0;
      sc.cameras.main.stopFollow(); sc.cameras.main.centerOn(me.x, me.y); return 1; })()`);
  };
  await openReal("");
  const mapId = await evalJs("window.__scene.map.def.id");
  const packs = JSON.parse(fs.readFileSync(PACK_LIST, "utf8")).filter((p) =>
    p.maps.includes(mapId),
  );
  const packOf = Object.fromEntries(packs.flatMap((p) => p.kinds.map((k) => [k, p.name])));
  const kinds = Object.keys(packOf);
  check(
    kinds.length > 0,
    `bản đồ ${mapId} có gói thật (${packs.length} gói, ${kinds.length} loài)`,
  );
  await evalJs(`(() => { const sc = window.__scene, me = sc.me();
    sc.state.monsters.clear();
    ${JSON.stringify(kinds)}.forEach((kind, i) => sc.state.monsters.set('r-' + kind, { kind, x: me.x - 120 + i * 80, y: me.y + 60, hp: 40, maxHp: 40, angle: 0 }));
    return 1; })()`);
  const real = () =>
    J(
      `${JSON.stringify(kinds)}.map((k) => { const e = window.__scene.monsters.get('r-' + k); return { k, hien: Boolean(e?.root.visible), motion: Boolean(e?.motion), tex: e?.sprite.texture.key ?? null, fr: e?.sprite.frame.name ?? null }; })`,
    );
  const dung = (r) =>
    r.hien && r.motion && r.tex === `atlas-mot-${packOf[r.k]}` && r.fr.startsWith(`mon-${r.k}-`);
  await waitUntilTrue(async () => (await real()).every(dung), 30000, 100);
  for (const r of await real()) check(dung(r), `${r.k}: vẽ bằng gói thật (${r.tex} / ${r.fr})`);
  // đòn thật chỉ 450 ms, ngắn hơn một khung hình khi máy chậm: gửi tin rồi chạy `update` thật của cảnh với giờ ảo (4 bước 100 ms) ngay trong cùng lượt
  const danh = await J(
    `(() => { const sc = window.__scene, e = sc.monsters.get('r-${kinds[0]}'), that = sc.time.now, out = []; sc.onFx({ kind: 'mslash', by: 'r-${kinds[0]}', x: e.root.x, y: e.root.y, angle: 0 }); for (let k = 1; k <= 4; k++) { sc.time.now = that + k * 100; sc.update(sc.time.now, 16); out.push(e.sprite.frame.name); } sc.time.now = that; return out; })()`,
  );
  check(
    danh.some((f) => f.startsWith(`mon-${kinds[0]}-attack-`)),
    `${kinds[0]}: tin mslash ra khung attack của gói thật (${danh.join(", ")})`,
  );
  check(pageErrors === 0, `0 lỗi trang với gói thật (${pageErrors})`);
  // quái MƯỢN HÌNH (`art.tint`): đường cũ thì nhuộm màu, lên hình riêng của gói thật thì phải bỏ nhuộm (không thì hình mới bị tối / lệch màu)
  await evalJs(`(() => { const sc = window.__scene; sc.state.monsters.clear(); sc.changeMap(sc.room, window.__getMap("u_hung_linh"));
    const me = sc.me(), t = sc.map.townPx; me.x = t.x; me.y = t.y; sc.predX = t.x; sc.predY = t.y;
    sc.state.monsters.set('r-mau', { kind: 'hung_non', x: t.x + 60, y: t.y, hp: 40, maxHp: 40, angle: 0 }); return 1; })()`);
  const mau = () =>
    J(
      `(() => { const e = window.__scene.monsters.get('r-mau'); return { motion: Boolean(e?.motion), tint: e ? e.sprite.tintTopLeft : null }; })()`,
    );
  await waitUntilTrue(async () => (await mau()).motion, 30000, 100);
  let m = await mau();
  check(
    m.motion && m.tint === 0xffffff,
    `quái mượn hình lên hình riêng: không nhuộm màu (motion ${m.motion}, tint ${m.tint?.toString(16)})`,
  );
  await setTier("low", "r-mau");
  m = await mau();
  check(
    !m.motion && m.tint === 0x2a2a2a,
    `hạ bậc Thấp: về hình mượn, nhuộm lại (motion ${m.motion}, tint ${m.tint?.toString(16)})`,
  );
  await setTier("high", "r-mau");
  m = await mau();
  check(
    m.motion && m.tint === 0xffffff,
    `lên lại Cao: lại bỏ nhuộm (motion ${m.motion}, tint ${m.tint?.toString(16)})`,
  );
  check(pageErrors === 0, `0 lỗi trang khi đổi màu theo đường vẽ (${pageErrors})`);
  await send("Page.navigate", { url: "about:blank" });
  xinGoiThat = 0;
  await openReal("&q=low");
  await evalJs(`(() => { const sc = window.__scene, me = sc.me();
    sc.state.monsters.set('r-low', { kind: ${JSON.stringify(kinds[0])}, x: me.x + 80, y: me.y, hp: 40, maxHp: 40, angle: 0 }); return 1; })()`);
  await waitUntilTrue(
    async () => Boolean(await evalJs("window.__scene.monsters.has('r-low')")),
    20000,
    100,
  );
  await frames(20);
  const lowReal = await info("r-low");
  check(
    lowReal?.motion === false && xinGoiThat === 0,
    `bậc Thấp: không xin gói thật nào (${xinGoiThat} lần xin, motion ${lowReal?.motion})`,
  );
  check(pageErrors === 0, `0 lỗi trang ở bậc Thấp với gói thật (${pageErrors})`);
  console.log(failures === 0 ? "\nXANH" : `\nĐỎ: ${failures} ca`);
} catch (err) {
  console.error("LỖI:", err?.message ?? err);
  failures++;
} finally {
  if (launched) await launched.close();
  server.close();
}
process.exit(failures === 0 ? 0 : 1);
