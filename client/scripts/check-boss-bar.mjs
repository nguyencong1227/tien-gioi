/* global console, Buffer, setTimeout */
/**
 * Kiểm THANH MÁU TRÙM + VÙNG CẢNH BÁO VÀNH KHUYÊN (QUYET_DINH_M3 mục 42, issue T4 #873) trong Chrome THẬT, chế độ mock (không cần máy chủ / Vite), 6 khung nhìn (có 568x320):
 *
 *   npm run build -w client && node client/scripts/check-boss-bar.mjs [--shots <thư mục>] [--vp <khung>]
 *
 * Nhét trùm vào `state.monsters` rồi phát `fx` (`bossCast` / `bossPhase` / `bossEnrage` / `warn`) qua bộ xử lý thật của cảnh:
 *   - không trùm / trùm ngoài tầm: không có thanh; 8 Hắc Giao rải bản đồ: CHỈ MỘT thanh (con gần nhất); trùm bí cảnh (always) luôn hiện;
 *   - mốc giai đoạn đúng chỗ (vạch + "Giai đoạn 2 / 2" khi khí huyết dưới mốc), `aria` progressbar; khí huyết cập nhật;
 *   - `bossCast`: "Đang vận: <tên chiêu>" bằng CHỮ + thanh tiến độ, giữ thêm một chút rồi tắt; `bossPhase` chớp rồi hết; `bossEnrage` hiện chỉ báo "Cuồng nộ" bằng chữ;
 *   - vùng cảnh báo VÀNH KHUYÊN (`warn` có `r0`): đứng ở TÂM (chỗ an toàn) KHÔNG báo nguy hiểm, bước lên DẢI thì báo, vòng tròn đặc thì báo cả ở tâm;
 *   - thanh nằm gọn trong khung nhìn, không chặn chạm (`pointer-events: none`), không chữ Hán. `--shots`: lưu ảnh mỗi khung nhìn.
 *   - dòng báo (`#toast`) nằm TRÊN thanh trùm, banner trùm thế giới (`#wb-banner`) và HUD phục kích (`#ambush-hud`): `elementFromPoint`, bố cục thật + ép chồng vào giữa HUD.
 * `--slow-frame <ms>` (hoặc `TG_SLOW_FRAME_MS`): giả lập runner khung chậm, xem `slow-frame.mjs`.
 *
 * Chờ THEO ĐIỀU KIỆN (nightly #1458, lô 20): không còn `sleep` cố định. Điều khẳng định 'tự tắt sau vài giây' (chiêu, tiếng gầm, chớp, giáp, dòng gọi quái) chờ tới khi điều kiện đúng (hạn dài) thay vì
 * đoán giờ; kiểm PHỦ ĐỊNH ('không báo', 'không có tiếng') chờ một khoảng thời gian THẬT tối thiểu (`settle`); kiểm bù độ trễ mạng đọc mô hình vùng báo / thanh gồng ở MỘT thời điểm tổng hợp
 * (`snapshot(t)`, `modelOf(..., t)`) thay vì ngủ 880 ms rồi hy vọng khung hình đến đúng lúc.
 */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import WebSocket from "ws";
import { freePort } from "./free-port.mjs";
import { launchChrome } from "./chrome-launch.mjs";
import { waitUntilTrue } from "./chrome-wait.mjs";
import { slowFrameMs, slowFrameSource } from "./slow-frame.mjs";

const __filename = fileURLToPath(import.meta.url);
const REPO = path.resolve(path.dirname(__filename), "../..");
const DIST = path.join(REPO, "client/dist");

export const VIEWPORTS = [
  { name: "1280x720", w: 1280, h: 720, dpr: 1, mobile: false },
  { name: "768x1024", w: 768, h: 1024, dpr: 2, mobile: true },
  { name: "844x390", w: 844, h: 390, dpr: 2, mobile: true },
  { name: "390x844", w: 390, h: 844, dpr: 2, mobile: true },
  { name: "360x640", w: 360, h: 640, dpr: 2, mobile: true },
  { name: "568x320", w: 568, h: 320, dpr: 2, mobile: true },
];

async function main() {
  // Phần ĐO THỜI GIAN THẬT (hoạt ảnh gồng / đáp lấy mẫu từng khung, tiếng gồng / đòn rơi theo nhịp chiêu) rất nhạy với tốc độ khung: bật bằng `--timing` (kiểm tay trên máy dev); nightly chạy phần còn lại
  const TIMING = process.argv.includes("--timing");
  const shotsArg = process.argv.indexOf("--shots");
  const shotsDir = shotsArg >= 0 ? path.resolve(process.argv[shotsArg + 1]) : null;
  if (shotsDir) fs.mkdirSync(shotsDir, { recursive: true });
  const onlyVp = process.argv.includes("--vp")
    ? process.argv[process.argv.indexOf("--vp") + 1]
    : null;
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
  let launched = null;
  let failures = 0;
  const check = (ok, msg) => {
    console.log(`  ${ok ? "✓" : "✗"} ${msg}`);
    if (!ok) failures++;
  };
  try {
    launched = await launchChrome({ name: "boss-bar", extraArgs: [] });
    const ws = new WebSocket(launched.page.webSocketDebuggerUrl);
    await new Promise((res, rej) => {
      ws.onopen = res;
      ws.onerror = rej;
    });
    let nextId = 1;
    const pending = new Map();
    // Lỗi trang gần nhất, chỉ in khi cảnh không sẵn sàng (chẩn đoán).
    const pageErrors = [];
    ws.onmessage = (e) => {
      const msg = JSON.parse(e.data);
      if (msg.method === "Runtime.exceptionThrown")
        pageErrors.push(
          msg.params.exceptionDetails.exception?.description ?? msg.params.exceptionDetails.text,
        );
      if (msg.method === "Runtime.consoleAPICalled" && msg.params.type === "error")
        pageErrors.push(msg.params.args.map((a) => a.value ?? a.description).join(" "));
      if (msg.method === "Inspector.targetCrashed") pageErrors.push("trang bị sập (targetCrashed)");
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
    /** Chờ GIỜ THẬT tối thiểu `ms` (cho kiểm PHỦ ĐỊNH: 'không báo', 'không có tiếng', phải để thời gian trôi) bằng điều kiện, không `sleep`. */
    const settle = async (ms) => {
      const t0 = Date.now();
      await frames(3);
      await waitUntilTrue(async () => Date.now() - t0 >= ms, ms + 5000, 20);
    };
    /** Chờ tới khi `fn()` (không đồng bộ) đúng, hạn THẬT `ms`; trả `true` / `false`. */
    const until = (fn, ms = 15000) => waitUntilTrue(fn, ms, 50);
    await send("Page.enable");
    await send("Runtime.enable");
    // Ca này kiểm thanh máu trùm, không kiểm service worker (đã có `e2e:pwa`). Từ lần mở trang thứ hai SW kiểm soát trang, và trên CI đã thấy `import()` chunk phaser hỏng
    // ("Failed to fetch dynamically imported module") ở lần mở thứ sáu khi bật ngoại hình theo lớp (#2638): bỏ qua SW như các `check-*.mjs` chế độ mock khác.
    await send("Network.enable");
    await send("Network.setBypassServiceWorker", { bypass: true });
    await send("Page.addScriptToEvaluateOnNewDocument", {
      source: `try { localStorage.setItem('tg_newbie_guide_dismissed','1'); localStorage.setItem('tg_quality','low'); } catch (e) {}${slowFrameSource(slowFrameMs())}`,
    });

    for (const vp of VIEWPORTS) {
      if (onlyVp && vp.name !== onlyVp) continue;
      console.log(`\n=== ${vp.name} ===`);
      await send("Emulation.setDeviceMetricsOverride", {
        width: vp.w,
        height: vp.h,
        deviceScaleFactor: vp.dpr,
        mobile: vp.mobile,
      });
      if (vp.mobile)
        await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
      await evalJs("window.__isOldPage = true");
      await send("Page.navigate", {
        url: `http://127.0.0.1:${HTTP_PORT}/?dungeon=mock&debug=1&map=am_suong`,
      });
      const ready = await waitUntilTrue(
        async () =>
          Boolean(
            await evalJs(
              `Boolean(!window.__isOldPage && window.__getMap && window.__scene && window.__ui && window.__craftData && !document.getElementById("ui")?.hidden)`,
            ),
          ),
        45000,
        100,
      );
      if (!ready) {
        console.log("  ✗ cảnh không sẵn sàng (cần ?debug)");
        const state = await Promise.race([
          evalJs(
            `JSON.stringify({ old: !!window.__isOldPage, readyState: document.readyState, getMap: !!window.__getMap, scene: !!window.__scene, ui: !!window.__ui, craft: !!window.__craftData, uiHidden: document.getElementById("ui")?.hidden ?? null, url: location.href, res: performance.getEntriesByType("resource").length, sw: !!navigator.serviceWorker?.controller })`,
          ),
          new Promise((r) => setTimeout(() => r("trang không trả lời sau 10 s"), 10000)),
        ]).catch((e) => String(e));
        console.log(`    trạng thái: ${state}`);
        console.log(
          `    lỗi trang (${pageErrors.length}): ${pageErrors.slice(-5).join(" | ").slice(0, 1500)}`,
        );
        failures++;
        continue;
      }
      await frames(5);
      await evalJs(
        `["dungeon-mock-badge", "duel-mock-badge"].forEach((id) => { const el = document.getElementById(id); if (el) el.hidden = true; })`,
      );
      await evalJs(`(() => {
        const sc = window.__scene;
        sc.room.send = () => {};
        const n = window.__craftData.NPC_BY_ID.tho_ren_suong;
        sc.predX = n.x; sc.predY = n.y + 90; sc.cameras.main.centerOn(sc.predX, sc.predY);
        window.__start = { x: sc.predX, y: sc.predY };
        return 1;
      })()`);
      const setBoss = (id, o) =>
        evalJs(
          `(() => { const sc = window.__scene; sc.state.monsters.set(${JSON.stringify(id)}, Object.assign({ kind: "mang", x: window.__start.x + 80, y: window.__start.y, hp: 4000, maxHp: 4000, angle: 0, fx: 0, elite: 0 }, ${JSON.stringify(o)})); return 1; })()`,
        );
      const clearBosses = () =>
        evalJs(
          `(() => { const m = window.__scene.state.monsters; for (const k of [...m.keys()]) m.delete(k); return 1; })()`,
        );
      const fx = (m) =>
        evalJs(`(() => { window.__scene.onFx(${JSON.stringify(m)}); return 1; })()`);
      const bar = () =>
        evalJs(`(() => {
          const r = document.getElementById("boss-bar");
          const rect = r.getBoundingClientRect();
          const cs = getComputedStyle(r);
          return {
            hidden: r.hidden || cs.display === "none",
            name: document.getElementById("boss-bar-name").textContent,
            phase: document.getElementById("boss-bar-phase").hidden ? "" : document.getElementById("boss-bar-phase").textContent,
            hp: document.getElementById("boss-bar-hp").textContent,
            fill: document.getElementById("boss-bar-fill").style.width,
            marks: [...document.querySelectorAll("#boss-bar-track .boss-bar-mark")].map((e) => e.style.left),
            cast: document.getElementById("boss-bar-cast").textContent,
            castBar: !document.querySelector(".boss-bar-castbar").hidden,
            enrage: !document.getElementById("boss-bar-enrage").hidden,
            roaring: r.classList.contains("roaring"),
            flash: r.classList.contains("enrage-flash"),
            vt: document.getElementById("boss-bar-track").getAttribute("aria-valuetext"),
            vn: document.getElementById("boss-bar-track").getAttribute("aria-valuenow"),
            pe: cs.pointerEvents,
            rect: { l: rect.left, r: rect.right, t: rect.top, b: rect.bottom },
            count: document.querySelectorAll("#boss-bar").length,
          };
        })()`);
      // thanh cập nhật ~10 lần / giây: kiểm khẳng định chờ thanh ĐÃ cập nhật (`tick` = tối thiểu 300 ms thật + vài khung), kiểm tự tắt dùng `until`
      const tick = () => settle(300);
      const barUntil = async (pred, ms = 15000) => {
        let r = await bar();
        await until(async () => pred((r = await bar())), ms);
        return r;
      };

      // Tên chiêu hiện RẤT NGẮN (900 ms + giữ chút): lệnh CDP đọc thanh có thể trễ cả giây ở khung chậm và bỏ lỡ. Cài MutationObserver TRONG TRANG trước khi phát chiêu, ghi mọi chữ tên chiêu
      // từng hiện và thanh tiến độ từng hiện: khẳng định 'đã hiện' không phụ thuộc nhịp đọc.
      const watchCast = () =>
        evalJs(`(() => {
          const el = document.getElementById("boss-bar-cast");
          const cb = document.querySelector(".boss-bar-castbar");
          window.__castSeen = { texts: [], castBar: false };
          const rec = () => {
            if (el.textContent && !window.__castSeen.texts.includes(el.textContent)) window.__castSeen.texts.push(el.textContent);
            if (!cb.hidden) window.__castSeen.castBar = true;
          };
          if (window.__castObs) window.__castObs.disconnect();
          window.__castObs = new MutationObserver(rec);
          window.__castObs.observe(el, { childList: true, characterData: true, subtree: true });
          window.__castObs.observe(cb, { attributes: true, attributeFilter: ["hidden", "style", "class"] });
          rec();
          return 1;
        })()`);
      const castSeen = () => evalJs(`window.__castSeen`);
      // Trạng thái SỐNG NGẮN của thanh (tên chiêu 800 ms + 500 ms giữ, chớp gầm, chớp cuồng nộ) đo bằng ĐỒNG HỒ ẢO trong MỘT lượt chạy trong trang (bài học #1577): phát `fx` rồi, tại từng mốc `atMs`
      // (ms kể từ lúc phát, theo đồng hồ cảnh), đưa `now` thẳng vào `modelOf` + `bossBar.update` và đọc DOM ngay (đồng bộ, vòng cập nhật thật không chen giữa). Đọc bằng nhiều lệnh CDP rời thì
      // ở máy tải / MỘT lõi trang đứng hình tới cả giây giữa hai lệnh, trạng thái hết hạn trước lệnh đọc và ca kiểm đỏ oan (đã đo: 'chiêu lạ' / 'bossPhase: chớp' / 'bossEnrage: chớp').
      const virtualBar = (msg, atMs) =>
        evalJs(`(() => {
          const sc = window.__scene, t0 = sc.time.now, m = sc.state.monsters.get("m1");
          const cand = { id: "m1", kind: m.kind, hp: m.hp, maxHp: m.maxHp };
          const read = () => {
            const r = document.getElementById("boss-bar");
            return {
              cast: document.getElementById("boss-bar-cast").textContent,
              roaring: r.classList.contains("roaring"),
              flash: r.classList.contains("enrage-flash"),
              enrage: !document.getElementById("boss-bar-enrage").hidden,
            };
          };
          const out = [];
          try {
            sc.onFx(${JSON.stringify(msg)});
            for (const dt of ${JSON.stringify(atMs)}) {
              sc.bossBar.update(sc.bossFx.modelOf(cand, t0 + dt));
              out.push(read());
            }
          } finally { sc.time.now = t0; }
          return out;
        })()`);

      // ---- không trùm / trùm ngoài tầm: không có thanh ----
      await clearBosses();
      await tick(); // PHỦ ĐỊNH ('không có thanh'): để thanh kịp cập nhật rồi mới khẳng định ẩn
      check((await barUntil((x) => x.hidden)).hidden, "không có trùm: thanh ẩn");
      await setBoss("xa", {});
      await evalJs(`window.__scene.state.monsters.get("xa").x = window.__start.x + 5000; 1`);
      await tick();
      check((await bar()).hidden, "trùm ngoài tầm 600 px: thanh ẩn (ngoài hoang)");
      await clearBosses();

      // ---- 8 Hắc Giao rải bản đồ: CHỈ MỘT thanh (con gần nhất) ----
      for (let i = 0; i < 8; i++)
        await setBoss(`hg${i}`, {
          kind: "hac_giao",
          hp: 50000,
          maxHp: 50000,
        });
      await evalJs(
        `(() => { const m = window.__scene.state.monsters; const s = window.__start; for (let i = 0; i < 8; i++) { const e = m.get("hg" + i); e.x = s.x + 150 + i * 60; e.y = s.y; } return 1; })()`,
      );
      const b8 = await barUntil((x) => !x.hidden && x.name === "Hắc Giao");
      check(!b8.hidden && b8.count === 1, `8 Hắc Giao: đúng MỘT thanh (${b8.count})`);
      check(b8.name === "Hắc Giao", `thanh là của con gần nhất: "${b8.name}"`);
      check(b8.hp === "50.000 / 50.000", `khí huyết: "${b8.hp}"`);
      await clearBosses();

      // ---- Xích Mãng: mốc giai đoạn, giai đoạn, aria, khí huyết cập nhật ----
      await setBoss("m1", {});
      let b = await barUntil((x) => !x.hidden && x.name === "Xích Mãng");
      check(!b.hidden && b.name === "Xích Mãng", `trùm trong tầm: thanh hiện "${b.name}"`);
      check(
        b.marks.length === 1 && b.marks[0] === "50%",
        `vạch mốc giai đoạn ở 50%: ${JSON.stringify(b.marks)}`,
      );
      check(b.phase === "Giai đoạn 1 / 2", `giai đoạn đầy máu: "${b.phase}"`);
      check(b.fill === "100%" && b.vn === "100", `thanh đầy: fill ${b.fill}, aria ${b.vn}`);
      await evalJs(`window.__scene.state.monsters.get("m1").hp = 1500; 1`);
      b = await barUntil((x) => x.phase === "Giai đoạn 2 / 2" && x.hp === "1.500 / 4.000");
      check(
        b.phase === "Giai đoạn 2 / 2" && b.fill === "37.5%",
        `dưới mốc 50%: "${b.phase}", fill ${b.fill}`,
      );
      check(
        /giai đoạn 2 \/ 2/.test(b.vt) && /38 % khí huyết/.test(b.vt),
        `aria-valuetext: "${b.vt}"`,
      );
      check(b.hp === "1.500 / 4.000", `khí huyết chữ: "${b.hp}"`);

      // ---- bossCast: tên chiêu bằng chữ ----
      await watchCast();
      await fx({
        kind: "bossCast",
        by: "m1",
        y: 0,
        ability: "quat_duoi",
        ms: 900,
      });
      await until(async () => (await castSeen()).texts.includes("Đang vận: Quất đuôi"), 8000);
      let seen = await castSeen();
      check(
        seen.texts.includes("Đang vận: Quất đuôi") && seen.castBar,
        `bossCast: từng hiện "${seen.texts.join(" | ")}" + thanh tiến độ ${seen.castBar ? "có" : "KHÔNG"}`,
      );
      b = await barUntil((x) => x.cast === "" && !x.castBar);
      check(
        b.cast === "" && !b.castBar,
        `hết chiêu (+ thời gian giữ): tên chiêu tắt ("${b.cast}")`,
      );
      const [unk] = await virtualBar(
        { kind: "bossCast", by: "m1", x: 0, y: 0, ability: "chieu_la", ms: 800 },
        [100],
      );
      check(
        unk.cast === "Đang vận: Đang vận chiêu",
        `chiêu lạ vẫn báo 'Đang vận chiêu' (không im lặng): "${unk.cast}"`,
      );

      // ---- hoạt ảnh gồng / đáp trên THÂN trùm (boss-cast-anim.ts): co thấp + nở ngang + ánh đỏ cam, đáp bật vươn rồi trả về ----
      // (mock chạy ở bậc đồ hoạ Thấp: tín hiệu chiến đấu vẫn phải chạy)
      // Phát chiêu VÀ lấy mẫu trong MỘT lệnh, theo đồng hồ CẢNH (`sc.time.now`, cùng đồng hồ với `bossCastPose`): mỗi mẫu ghi `el` = ms tính từ lúc báo chiêu. Phân loại gồng / đáp theo `el`,
      // KHÔNG theo giờ tường (lệnh CDP trễ ở khung chậm làm cửa sổ giờ tường lệch khỏi pha thật của hoạt ảnh). Dừng khi đồng hồ cảnh qua hạn đáp + 300 ms (hạn giờ tường 20 s phòng treo).
      const castRun = (ms, ability = "quat_duoi") =>
        evalJs(`(async () => {
          const sc = window.__scene;
          const e = sc.monsters.get("m1");
          const out = [];
          const w0 = performance.now();
          const t0 = sc.time.now;
          sc.onFx({ kind: "bossCast", by: "m1", x: 0, y: 0, ability: ${JSON.stringify(ability)}, ms: ${ms} });
          while (sc.time.now - t0 < ${ms} + 160 + 300 && performance.now() - w0 < 20000) {
            out.push({ el: sc.time.now - t0, sx: e.sprite.scaleX, sy: e.sprite.scaleY, glow: e.bossGlow || 0, tinted: !!e.sprite.isTinted });
            await new Promise((r) => requestAnimationFrame(r));
          }
          return out;
        })()`);
      const near1 = (v) => Math.abs(v - 1) < 1e-6;
      const rest = (p) => near1(p.sx) && near1(p.sy) && p.glow === 0 && !p.tinted;
      // chiêu lạ ở trên (800 ms + thời gian đáp) xong: tên chiêu tắt VÀ thân trùm đã về tỉ lệ 1 x 1 (hết đáp)
      await barUntil((x) => x.cast === "" && !x.castBar);
      await until(() =>
        evalJs(
          `(() => { const e = window.__scene.monsters.get("m1"); return e.sprite.scaleX === 1 && e.sprite.scaleY === 1 && !(e.bossGlow || 0) && !e.sprite.isTinted; })()`,
        ),
      );
      await frames(4);
      const idle = await evalJs(
        `(() => { const e = window.__scene.monsters.get("m1"); return { sx: e.sprite.scaleX, sy: e.sprite.scaleY, glow: e.bossGlow || 0, tinted: !!e.sprite.isTinted }; })()`,
      );
      check(
        rest(idle),
        `không vận chiêu: thân trùm đứng yên (tỉ lệ ${idle.sx.toFixed(3)} x ${idle.sy.toFixed(3)}, không ánh)`,
      );
      if (TIMING) {
        let ser = await castRun(1200);
        const maxGap = (xs) => Math.max(0, ...xs.map((p, i) => (i ? p.el - xs[i - 1].el : 0)));
        const wind = ser.filter((p) => p.el < 1100);
        check(
          wind.length > 0 &&
            wind.some((p) => p.sx > 1.01 && p.sy < 0.99 && p.tinted && p.glow >= 3),
          "gồng: thân co thấp + nở ngang + ánh đỏ cam (cuối chiêu: " +
            `${wind.at(-1)?.sx.toFixed(3)} x ${wind.at(-1)?.sy.toFixed(3)}, ánh ${wind.at(-1)?.glow}/8; ${wind.length} mẫu)`,
        );
        check(
          wind.every((p, i) => i === 0 || p.glow >= wind[i - 1].glow),
          "gồng: ánh chỉ tăng, không giật lùi",
        );
        // đáp (el trong [1200, 1360)): đỉnh vươn cao + hẹp ngang. Đòn đáp chỉ dài 160 ms: runner khung rất chậm (khoảng cách hai mẫu >= 150 ms) có thể KHÔNG có khung nào rơi vào đó,
        // khi đó ca này ghi 1 dòng `?` thay vì đỏ giả (hình dáng đỉnh đáp đã có test đơn vị `boss-cast-anim.test.ts`; ca này chứng minh DÂY NỐI vào sprite khi có khung).
        const strike = ser.filter((p) => p.el >= 1200 && p.el < 1360);
        if (maxGap(ser) >= 150 && strike.length === 0)
          console.log(
            `  ? đáp: khung quá chậm (khoảng cách mẫu lớn nhất ${Math.round(maxGap(ser))} ms): không có khung nào trong đòn đáp 160 ms, bỏ qua ca đỉnh đáp`,
          );
        else
          check(
            strike.some((p) => p.sy > 1.02 && p.sx < 0.99),
            `đáp: thân bật vươn cao + hẹp ngang (đỉnh ${Math.max(...strike.map((p) => p.sy), 0).toFixed(3)} dọc; ${strike.length} mẫu trong đòn đáp, khoảng cách mẫu lớn nhất ${Math.round(maxGap(ser))} ms)`,
          );
        let last = ser[ser.length - 1];
        check(
          last.el >= 1360 && rest(last),
          `hết đáp: tỉ lệ về đúng 1 x 1 và hết ánh (mẫu cuối ở ${Math.round(last.el)} ms: ${last.sx.toFixed(3)} x ${last.sy.toFixed(3)}, ánh ${last.glow})`,
        );
        // giảm chuyển động: KHÔNG co giãn, chỉ còn ánh màu
        await evalJs(
          `(() => { const c = document.getElementById("set-reduced-motion"); c.checked = true; c.dispatchEvent(new Event("change")); return 1; })()`,
        );
        ser = await castRun(1000);
        check(
          ser.every((p) => near1(p.sx) && near1(p.sy)),
          "giảm chuyển động: thân trùm KHÔNG co giãn lúc nào",
        );
        check(
          ser.some((p) => p.tinted && p.glow >= 4),
          "giảm chuyển động: vẫn có ánh màu báo gồng (tên chiêu bằng chữ trên thanh là dấu hiệu thứ hai)",
        );
        last = ser[ser.length - 1];
        check(
          last.el >= 1160 && last.glow === 0 && !last.tinted,
          `giảm chuyển động: hết đáp thì hết ánh (mẫu cuối ở ${Math.round(last.el)} ms)`,
        );
        await evalJs(
          `(() => { const c = document.getElementById("set-reduced-motion"); c.checked = false; c.dispatchEvent(new Event("change")); return 1; })()`,
        );
      } else
        console.log(
          "  (bỏ qua hoạt ảnh gồng / đáp lấy mẫu từng khung: nhạy tốc độ khung, chạy bằng --timing)",
        );

      // ---- tiếng riêng của trùm (sound.boss): gồng ngay lúc báo, đòn rơi đúng lúc đáp, sắc theo hệ của chiêu ----
      await evalJs(`(() => {
        const sd = window.__sound;
        window.__bossSfx = [];
        if (!sd.__origBoss) sd.__origBoss = sd.boss.bind(sd);
        sd.boss = (kind, element) => { window.__bossSfx.push({ kind, element, t: performance.now() }); };
        return 1;
      })()`);
      const sfxLog = () => evalJs(`window.__bossSfx.splice(0)`);
      // Chờ tới khi nghe tiếng `kind` (hạn 8 s), trả MỌI tiếng đã nghe: tiếng 'strike' của chiêu TRƯỚC (đòn rơi trễ ở máy tải) có thể lọt vào giữa nên KHÔNG đòi danh sách chỉ có đúng một tiếng.
      const sfxUntil = async (kind) => {
        const got = [];
        await until(async () => {
          got.push(...(await sfxLog()));
          return got.some((x) => x.kind === kind);
        }, 8000);
        return got;
      };
      await frames(8); // tiếng của chiêu trước (nếu còn) đã phát xong rồi mới xoá nhật ký
      await sfxLog();
      const bx = await evalJs(`window.__start.x + 80`); // máy chủ gửi x, y CỦA TRÙM trong fx (mock: trùm đặt ở start + 80)
      const by = await evalJs(`window.__start.y`);
      await fx({ kind: "bossCast", by: "m1", x: bx, y: by, ability: "quat_duoi", ms: 700 });
      if (TIMING) {
        // tiếng gồng phát NGAY lúc báo (chờ tới khi có), đòn rơi chưa tới (700 ms sau): lấy nhật ký ngay khi thấy tiếng gồng
        let snd = [];
        await until(async () => {
          snd.push(...(await sfxLog()));
          return snd.length > 0;
        }, 8000);
        check(
          snd.length === 1 && snd[0].kind === "cast",
          `bossCast: tiếng gồng phát NGAY (${JSON.stringify(snd.map((x) => x.kind))}), chưa có tiếng đòn rơi`,
        );
        // đòn rơi đúng lúc đáp (ms sau): chờ tới khi tiếng đòn rơi tới
        snd = [];
        await until(async () => {
          snd.push(...(await sfxLog()));
          return snd.length > 0;
        }, 8000);
        check(
          snd.length === 1 && snd[0].kind === "strike",
          `đúng lúc đáp (ms sau): tiếng đòn rơi (${JSON.stringify(snd.map((x) => x.kind))})`,
        );
        await fx({ kind: "bossCast", by: "m1", x: 5000, y: 5000, ability: "quat_duoi", ms: 300 });
        await settle(650); // kiểm PHỦ ĐỊNH: để thời gian trôi qua cả lúc gồng (300 ms) lẫn lúc đáp
        snd = await sfxLog();
        check(snd.length === 0, "trùm vận chiêu ở NGOÀI tầm nhìn: không có tiếng");
      } else
        console.log(
          "  (bỏ qua tiếng gồng / đòn rơi theo nhịp chiêu: nhạy tốc độ khung, chạy bằng --timing)",
        );
      // ---- bossPhase / bossEnrage ----
      await sfxLog();
      const [roar, roarOver] = await virtualBar(
        { kind: "bossPhase", by: "m1", x: bx, y: by, phase: 1 },
        [100, 10_000],
      );
      check(roar.roaring, "bossPhase: thanh chớp");
      check(!roarOver.roaring, "bossPhase: 10 giây sau (đồng hồ ảo) thanh hết chớp");
      let snd = await sfxUntil("phase");
      check(
        snd.some((x) => x.kind === "phase"),
        `bossPhase: tiếng gầm đổi giai đoạn (${JSON.stringify(snd.map((x) => x.kind))})`,
      );
      check(!(await barUntil((x) => !x.roaring)).roaring, "hết tiếng gầm: thanh hết chớp");
      check(!(await bar()).enrage, "chưa cuồng nộ: không có chỉ báo");
      const [rage, rageOver] = await virtualBar(
        { kind: "bossEnrage", by: "m1", x: bx, y: by },
        [100, 10_000],
      );
      check(rage.enrage && rage.flash, "bossEnrage: chỉ báo 'Cuồng nộ' bằng chữ + chớp");
      check(
        rageOver.enrage && !rageOver.flash,
        "bossEnrage: 10 giây sau (đồng hồ ảo) hết chớp mà chỉ báo cuồng nộ vẫn còn",
      );
      snd = await sfxUntil("enrage");
      check(
        snd.some((x) => x.kind === "enrage"),
        `bossEnrage: còi cuồng nộ (${JSON.stringify(snd.map((x) => x.kind))})`,
      );
      await evalJs(`(() => { const sd = window.__sound; sd.boss = sd.__origBoss; return 1; })()`);
      b = await barUntil((x) => !x.flash);
      check(b.enrage && !b.flash, "hết chớp mà chỉ báo cuồng nộ vẫn còn");

      // ---- GIÁP (bossArmor) + GỌI QUÁI CON (bossSummon) của trùm: chữ trên thanh, vầng giáp quanh thân, số bay xanh, tiếng, tự hết ----
      await evalJs(`(() => {
        const sd = window.__sound;
        window.__bossSfx = [];
        if (!sd.__origBoss) sd.__origBoss = sd.boss.bind(sd);
        sd.boss = (kind, element) => { window.__bossSfx.push({ kind, element }); };
        return 1;
      })()`);
      await sfxLog();
      const armorUi = () =>
        evalJs(`(() => {
          const a = document.getElementById("boss-bar-armor");
          const e = window.__scene.monsters.get("m1");
          return {
            text: a.hidden ? "" : a.textContent,
            cls: document.getElementById("boss-bar").classList.contains("armored"),
            aura: Boolean(e?.armorAura?.visible),
            auraStroke: e?.armorAura ? e.armorAura.isStroked : false,
            armoredHit: window.__scene.hitInput({ target: "m1", amount: 5, x: 0, y: 0, toPlayer: false }).armored === true,
            vt: document.getElementById("boss-bar-track").getAttribute("aria-valuetext"),
          };
        })()`);
      await fx({ kind: "bossArmor", by: "m1", x: bx, y: by, ms: 2500, mult: 0.5 });
      let au = await armorUi();
      await until(async () => {
        au = await armorUi();
        return au.text !== "" && au.cls && au.aura;
      }, 8000);
      check(
        /Giáp: nhận 50% sát thương \([1-3] s\)/.test(au.text) && au.cls,
        `bossArmor: thanh trùm ghi bằng CHỮ "${au.text}"`,
      );
      check(
        au.aura && au.auraStroke,
        "bossArmor: vầng giáp (vòng tròn CÓ VIỀN) bao quanh thân trùm",
      );
      await fx({ kind: "bossSummon", by: "m1", x: bx, y: by, n: 1 }); // cả hai dòng ghi chú cùng hiện: thanh vẫn nằm gọn nửa trên khung nhìn
      const bb = await barUntil((x) => !x.hidden && x.rect.b > 0, 8000);
      check(
        bb.rect.l >= 0 && bb.rect.r <= vp.w && bb.rect.t >= 0 && bb.rect.b <= vp.h * 0.5,
        `giáp + gọi quái con cùng hiện: thanh vẫn gọn trong nửa trên khung nhìn (${Math.round(bb.rect.t)}-${Math.round(bb.rect.b)} / ${vp.h * 0.5})`,
      );
      check(
        au.armoredHit,
        "bossArmor: số sát thương bay lên trùm đang có giáp mang cờ 'armored' (xanh nhạt)",
      );
      check(
        /có giáp \(nhận 50 % sát thương\)/.test(au.vt),
        `bossArmor: aria-valuetext có giáp: "${au.vt}"`,
      );
      snd = await sfxUntil("armor");
      check(
        snd.some((x) => x.kind === "armor"),
        `bossArmor: tiếng giáp (${JSON.stringify(snd.map((x) => x.kind))})`,
      );
      // quá hạn giáp (2500 ms): chờ tới khi chữ, vầng và cờ số bay đều tắt
      au = await armorUi();
      await until(async () => {
        au = await armorUi();
        return au.text === "" && !au.cls && !au.aura && !au.armoredHit;
      });
      check(
        au.text === "" && !au.cls && !au.aura && !au.armoredHit,
        `hết giáp: chữ, vầng và cờ số bay đều tắt (${JSON.stringify({ t: au.text, c: au.cls, a: au.aura, h: au.armoredHit })})`,
      );
      await fx({ kind: "bossArmor", by: "m1", x: bx, y: by, ms: 2500, mult: 3 }); // fx hỏng (mult ngoài (0, 1])
      await fx({ kind: "bossArmor", by: "m1", x: bx, y: by, ms: -5, mult: 0.5 });
      await tick();
      au = await armorUi();
      check(au.text === "" && !au.aura, "bossArmor hỏng (mult 3 / ms âm): bỏ qua, không dựng giáp");
      await sfxLog();
      const summonText = () =>
        evalJs(
          `(() => { const e = document.getElementById("boss-bar-summon"); return e.hidden ? "" : e.textContent; })()`,
        );
      await fx({ kind: "bossSummon", by: "m1", x: bx, y: by, n: 2 });
      // dòng của lần gọi TRƯỚC (n = 1, ở trên) có thể còn hiện: chờ đúng chữ của lần này, không chờ 'có chữ'
      await until(async () => (await summonText()) === "Gọi 2 quái con", 8000);
      const sm = await summonText();
      check(sm === "Gọi 2 quái con", `bossSummon: thanh trùm ghi "${sm}"`);
      snd = await sfxUntil("summon");
      check(
        snd.some((x) => x.kind === "summon"),
        `bossSummon: tiếng gọi quái con (${JSON.stringify(snd.map((x) => x.kind))})`,
      );
      await until(async () => (await summonText()) === "");
      const sm2 = await summonText();
      check(sm2 === "", "bossSummon: dòng 'Gọi quái con' tự tắt sau vài giây");
      await evalJs(`(() => { const sd = window.__sound; sd.boss = sd.__origBoss; return 1; })()`);

      // ---- hồi máu CẮT ĐƯỢC (#1606): trùm Hóa Thần thật (Thiên Lang Vương, chiêu `yeu_huyet_tai_sinh`: cắt khi dồn 4 % khí huyết tối đa) ----
      // Cả đường `fx` -> `BossFxTracker` -> `BossBarDom` đo trong MỘT lượt chạy trong trang với ĐỒNG HỒ ẢO (đặt `sc.time.now`, đưa `now` thẳng vào `modelOf`): các dòng "đang vận công" / "hồi +N" /
      // "đã CẮT" chỉ hiện 3 giây, mà lệnh CDP đọc thanh có thể trễ cả giây ở khung chậm / máy tải (bài học #1577). Trùm đặt ngoài tầm 600 px nên vòng cập nhật thật của cảnh không tranh thanh
      // trong lượt đo (vòng đó chỉ chạy giữa hai lệnh); xong trả đồng hồ về giá trị cũ.
      await setBoss("m9", {
        kind: "thien_lang_vuong",
        hp: 100000,
        maxHp: 100000,
        x: await evalJs(`window.__start.x + 5000`),
      });
      const healRun = await evalJs(`(() => {
        const sc = window.__scene, t0 = sc.time.now, X = ${bx}, Y = ${by};
        const read = () => {
          const h = document.getElementById("boss-bar-heal"), r = document.getElementById("boss-bar");
          const cs = getComputedStyle(r);
          return {
            text: h.hidden ? "" : h.textContent,
            // chip bị cắt chữ ("...") khi chữ thừa nằm ngoài clientWidth; chip gập dòng thì KHÔNG cắt (scrollHeight vẫn bằng clientHeight)
            clipped: h.scrollWidth > h.clientWidth + 1 || h.scrollHeight > h.clientHeight + 1,
            hw: Math.round(h.clientWidth), hsw: Math.round(h.scrollWidth),
            healing: r.classList.contains("healing"),
            notesHidden: document.getElementById("boss-bar-notes").hidden,
            outline: cs.outlineStyle + " " + cs.outlineColor,
            vt: document.getElementById("boss-bar-track").getAttribute("aria-valuetext"),
            bottom: r.getBoundingClientRect().bottom,
          };
        };
        const cand = (hp) => ({ id: "m9", kind: "thien_lang_vuong", hp, maxHp: 100000 });
        const show = (hp, dt) => { sc.bossBar.update(sc.bossFx.modelOf(cand(hp), t0 + dt)); return read(); };
        const heal = (dt, state, amount) => { sc.time.now = t0 + dt; sc.onFx({ kind: "bossHeal", by: "m9", x: X, y: Y, state, amount }); };
        const out = { expectDone: "💚 Trùm hồi +" + (4321).toLocaleString("vi-VN") };
        try {
          sc.onFx({ kind: "bossCast", by: "m9", x: X, y: Y, ability: "yeu_huyet_tai_sinh", ms: 3000 });
          out.start = show(100000, 100);
          out.half = show(98000, 1000);
          out.full = show(96000, 2000);
          heal(3000, "done", 4321);
          out.done = show(100000, 3100);
          heal(3200, "cut", 0);
          out.cut = show(100000, 3300);
          heal(3400, "done", -5); // fx hỏng (số âm): bị bỏ, dòng "đã CẮT" còn nguyên
          out.bad = show(100000, 3500);
          out.gone = show(100000, 3200 + 3100); // quá 3 giây kể từ kết quả cuối: dòng và vùng ghi chú tắt
        } finally { sc.time.now = t0; }
        return out;
      })()`);
      check(
        healRun.start.text === "💚 Trùm đang hồi máu: dồn sát thương để CẮT (0%)" &&
          healRun.start.healing &&
          !healRun.start.notesHidden,
        `hồi máu: đang vận công, chữ nhắc dồn sát thương để CẮT (0%) + thanh viền xanh (${JSON.stringify(healRun.start)})`,
      );
      // chip hồi máu KHÔNG bị cắt chữ ở khung nào (điện thoại đứng hẹp từng cắt đúng chỗ số %: 360x640 cắt 13 px, "(100%)" dài hơn "(0%)" hai ký tự nên cắt nhiều hơn)
      check(
        !healRun.start.clipped && !healRun.full.clipped,
        `hồi máu: chip không bị cắt chữ "..." (đang vận công 0 %: ${healRun.start.hw} / ${healRun.start.hsw} px, 100 %: ${healRun.full.hw} / ${healRun.full.hsw} px)`,
      );
      check(
        /^solid /.test(healRun.start.outline) &&
          /đang vận công hồi máu \(đã dồn 0 % để cắt\)/.test(healRun.start.vt),
        `hồi máu: lớp \`healing\` có VIỀN thật trong CSS và aria-valuetext báo (${healRun.start.outline} | ${healRun.start.vt})`,
      );
      check(
        healRun.half.text === "💚 Trùm đang hồi máu: dồn sát thương để CẮT (50%)" &&
          healRun.full.text === "💚 Trùm đang hồi máu: dồn sát thương để CẮT (100%)",
        `hồi máu: dồn 2 % khí huyết tối đa = 50 % ngưỡng cắt, 4 % = 100 % ("${healRun.half.text}" / "${healRun.full.text}")`,
      );
      check(
        healRun.done.text === healRun.expectDone && !healRun.done.healing,
        `hồi máu xong: "${healRun.done.text}" (cần "${healRun.expectDone}", hết vận công thì hết viền xanh)`,
      );
      check(
        healRun.cut.text === "✂ Đã CẮT hồi máu của trùm" && !healRun.cut.healing,
        `hồi máu bị cắt: "${healRun.cut.text}"`,
      );
      check(
        healRun.bad.text === "✂ Đã CẮT hồi máu của trùm",
        `fx bossHeal hỏng (amount âm) bị bỏ: dòng vẫn là "${healRun.bad.text}"`,
      );
      check(
        healRun.gone.text === "" && healRun.gone.notesHidden,
        `hồi máu: quá 3 giây dòng kết quả và vùng ghi chú tự tắt ("${healRun.gone.text}", ghi chú ẩn ${healRun.gone.notesHidden})`,
      );
      check(
        [healRun.start, healRun.done, healRun.cut].every((s) => s.bottom <= vp.h * 0.5),
        `hồi máu: thanh có thêm dòng ghi chú vẫn gọn trong nửa trên khung nhìn (đáy ${Math.round(healRun.start.bottom)} / ${vp.h * 0.5})`,
      );
      await evalJs(
        `(() => { const sc = window.__scene; sc.state.monsters.delete("m9"); sc.bossFx.forget("m9"); return 1; })()`,
      );
      // ---- giáp VÀ hồi máu cùng hiện (điện thoại đứng hẹp <= 400 px, nơi chip gập dòng): chip hồi máu xuống DÒNG DƯỚI nguyên bề rộng, không bị bóp thành cột hẹp cạnh chip giáp ----
      // (`flex-wrap` của ô ghi chú: thiếu nó chip hồi máu bị bóp còn ~100 px và gập 4 dòng). Một lượt đo trong trang với đồng hồ ảo như ca hồi máu ở trên; trùm riêng `m10` để không dính trạng thái của `m9`.
      if (vp.w <= 400 && vp.h > vp.w) {
        await setBoss("m10", {
          kind: "thien_lang_vuong",
          hp: 100000,
          maxHp: 100000,
          x: await evalJs(`window.__start.x + 5000`),
        });
        const pair = await evalJs(`(() => {
          const sc = window.__scene, t0 = sc.time.now, X = ${bx}, Y = ${by};
          try {
            sc.onFx({ kind: "bossArmor", by: "m10", x: X, y: Y, ms: 2500, mult: 0.5 });
            sc.onFx({ kind: "bossCast", by: "m10", x: X, y: Y, ability: "yeu_huyet_tai_sinh", ms: 3000 });
            sc.bossBar.update(sc.bossFx.modelOf({ id: "m10", kind: "thien_lang_vuong", hp: 100000, maxHp: 100000 }, t0 + 100));
            const a = document.getElementById("boss-bar-armor"), h = document.getElementById("boss-bar-heal");
            const clipped = (e) => e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1;
            return { armor: !a.hidden, heal: !h.hidden, aw: Math.round(a.clientWidth), hw: Math.round(h.clientWidth), hsw: Math.round(h.scrollWidth), clipped: clipped(a) || clipped(h),
              hLines: Math.round(h.getBoundingClientRect().height / 17) };
          } finally { sc.time.now = t0; }
        })()`);
        check(
          pair.armor && pair.heal,
          `giáp và hồi máu cùng hiện (tự kiểm phép đo: giáp ${pair.armor}, hồi máu ${pair.heal})`,
        );
        check(
          !pair.clipped && pair.hw >= 200,
          `giáp + hồi máu cùng hiện: không chip nào bị cắt, chip hồi máu xuống dòng dưới nguyên bề rộng (giáp ${pair.aw} px, hồi máu ${pair.hw} / ${pair.hsw} px, ~${pair.hLines} dòng)`,
        );
        await evalJs(
          `(() => { const sc = window.__scene; sc.state.monsters.delete("m10"); sc.bossFx.forget("m10"); return 1; })()`,
        );
      }

      // ---- bố cục ----
      check(b.pe === "none", "thanh không chặn chạm / nhấp (pointer-events: none)");
      check(
        b.rect.l >= 0 && b.rect.r <= vp.w && b.rect.t >= 0 && b.rect.b <= vp.h * 0.5,
        `thanh nằm gọn trong nửa trên khung nhìn (${Math.round(b.rect.l)}-${Math.round(b.rect.r)} / ${Math.round(b.rect.t)}-${Math.round(b.rect.b)})`,
      );
      const txt = await evalJs(`document.getElementById("boss-bar").innerText`);
      check(
        !new RegExp(
          "[" + String.fromCharCode(0x4e00) + "-" + String.fromCharCode(0x9fff) + "]",
        ).test(txt),
        "không chữ Hán",
      );
      // ---- dòng báo (#toast) KHÔNG bị thanh trùm che (điện thoại ngang: thanh nằm 8-109 px, dòng báo ở 16 % chiều cao nên từng nằm trọn dưới thanh, 65 / 65 điểm bị che) ----
      // `elementFromPoint` bỏ qua phần tử `pointer-events: none` (thanh trùm và dòng báo đều vậy), nên BẬT `auto` tạm thời cho cả hai trong CHÍNH lệnh đo rồi trả lại; đo trong MỘT lệnh để
      // máy tải cao không làm dòng báo hết hạn giữa hai lệnh CDP.
      await barUntil((x) => !x.hidden);
      const tov = await evalJs(`(() => {
        const st = document.createElement("style");
        st.textContent = "#toast, #toast *, .boss-bar, .boss-bar * { pointer-events: auto !important }";
        document.head.append(st);
        try {
          // tự kiểm phép đo: khi CHƯA có dòng báo, điểm giữa thanh trùm phải trả về chính thanh trùm (thiếu pointer-events auto cho thanh thì nó bị bỏ qua và ca này xanh giả)
          const bb0 = document.getElementById("boss-bar").getBoundingClientRect();
          const mid = document.elementFromPoint(bb0.left + bb0.width / 2, bb0.top + bb0.height / 2);
          const barHit = Boolean(mid && document.getElementById("boss-bar").contains(mid));
          window.__ui.toast({ text: "Nhặt được: Linh thạch x12 và Đan dược hồi phục", tone: "info" });
          const p = document.querySelector("#toast p:last-child");
          const r = p.getBoundingClientRect();
          let n = 0, hid = 0;
          for (let i = 0; i <= 12; i++) for (let j = 0; j <= 4; j++) {
            const x = r.left + 1 + (r.width - 2) * i / 12, y = r.top + 1 + (r.height - 2) * j / 4;
            if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) continue;
            n++;
            const el = document.elementFromPoint(x, y);
            if (!el || !document.getElementById("toast").contains(el)) hid++;
          }
          p.remove();
          const bb = document.getElementById("boss-bar").getBoundingClientRect();
          return { barHit, n, hid, top: Math.round(r.top), bottom: Math.round(r.bottom), barTop: Math.round(bb.top), barBottom: Math.round(bb.bottom), bar: !document.getElementById("boss-bar").hidden };
        } finally { st.remove(); }
      })()`);
      check(
        tov.bar && tov.barHit && tov.n >= 40 && tov.hid === 0,
        `dòng báo không bị thanh trùm che: ${tov.n - tov.hid} / ${tov.n} điểm thấy được (dòng báo ${tov.top}-${tov.bottom} px, thanh trùm ${tov.barTop}-${tov.barBottom} px; phép đo thấy được thanh: ${tov.barHit})`,
      );
      // ---- dòng báo cũng nằm TRÊN banner trùm thế giới (#wb-banner) và HUD phục kích (#ambush-hud): cùng z-index 19 với nhau, dưới dòng báo (20) ----
      // Trước đây chỉ `toast-tren-thanh-hud.test.ts` canh NGUỒN hai khối này; ở đây đo thật bằng `elementFromPoint`, mỗi HUD hai phép đo trong MỘT lệnh (máy tải cao không làm dòng báo hết hạn giữa hai lệnh):
      //  (a) BỐ CỤC THẬT: dòng báo ở chỗ của nó (16 % chiều cao) và HUD ở chỗ của nó: mọi điểm của dòng báo phải thuộc `#toast` (chồng nhau bao nhiêu thì tuỳ khung);
      //  (b) CHỒNG ÉP: dời `#toast` vào đúng giữa HUD (tạm, bằng `top` nội tuyến) để ca KHÔNG phụ thuộc việc khung đó có chồng thật hay không (một thay đổi bố cục làm hai hộp xa nhau
      //      sẽ làm (a) xanh suông); chỉ tính khi >= 25 % điểm của dòng báo nằm trong hộp HUD (dòng báo thường rộng hơn HUD phục kích). Tự kiểm phép đo: khi CHƯA có dòng báo, điểm giữa HUD phải trả về chính HUD.
      // `elementFromPoint` bỏ qua phần tử `pointer-events: none`, nên BẬT `auto` tạm cho cả hai trong chính lệnh đo.
      const toastOverHud = (sel, show, hide) =>
        evalJs(`(() => {
        const st = document.createElement("style");
        st.textContent = ${JSON.stringify(`#toast, #toast *, ${sel}, ${sel} * { pointer-events: auto !important }`)};
        document.head.append(st);
        const toastEl = document.getElementById("toast");
        const savedTop = toastEl.style.top;
        try {
          ${show}
          const hud = document.querySelector(${JSON.stringify(sel)});
          const hb = () => hud.getBoundingClientRect();
          const h0 = hb();
          const mid = document.elementFromPoint(h0.left + h0.width / 2, h0.top + h0.height / 2);
          const hudHit = !hud.hidden && Boolean(mid && hud.contains(mid));
          window.__ui.toast({ text: "Nhặt được: Linh thạch x12 và Đan dược hồi phục", tone: "info" });
          const p = document.querySelector("#toast p:last-child");
          const measure = () => {
            const r = p.getBoundingClientRect(), h = hb();
            let n = 0, hid = 0, inHud = 0;
            for (let i = 0; i <= 12; i++) for (let j = 0; j <= 4; j++) {
              const x = r.left + 1 + (r.width - 2) * i / 12, y = r.top + 1 + (r.height - 2) * j / 4;
              if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) continue;
              n++;
              if (x >= h.left && x <= h.right && y >= h.top && y <= h.bottom) inHud++;
              const el = document.elementFromPoint(x, y);
              if (!el || !toastEl.contains(el)) hid++;
            }
            return { n, hid, inHud, top: Math.round(r.top), bottom: Math.round(r.bottom), hudTop: Math.round(h.top), hudBottom: Math.round(h.bottom) };
          };
          const real = measure();
          const hh = hb(), pr = p.getBoundingClientRect(), tr = toastEl.getBoundingClientRect();
          toastEl.style.top = (hh.top + hh.height / 2 - pr.height / 2 - (pr.top - tr.top)) + "px";
          const forced = measure();
          p.remove();
          return { hudHit, real, forced };
        } finally { toastEl.style.top = savedTop; st.remove(); ${hide} }
      })()`);
      for (const [sel, nameVi, show, hide] of [
        [
          "#wb-banner",
          "banner trùm thế giới",
          `window.__ui.setWorldBoss(window.__sample.worldBoss("live"));`,
          `window.__ui.setWorldBoss(window.__sample.worldBoss("none"));`,
        ],
        [
          "#ambush-hud",
          "HUD phục kích",
          `window.__ui.onAmbushState({ msLeft: 83000, price: { exp: 840, coin: { price: 60, enough: true } } });`,
          `window.__ui.hideAmbush();`,
        ],
      ]) {
        const o = await toastOverHud(sel, show, hide);
        check(
          o.hudHit && o.real.n >= 40 && o.real.hid === 0,
          `dòng báo không bị ${nameVi} che (bố cục thật): ${o.real.n - o.real.hid} / ${o.real.n} điểm thấy được, chồng thật ${o.real.inHud} điểm (dòng báo ${o.real.top}-${o.real.bottom} px, ${nameVi} ${o.real.hudTop}-${o.real.hudBottom} px; phép đo thấy được ${nameVi}: ${o.hudHit})`,
        );
        check(
          o.forced.n >= 40 && o.forced.inHud >= o.forced.n * 0.25 && o.forced.hid === 0,
          `dòng báo dời vào giữa ${nameVi}: ${o.forced.n - o.forced.hid} / ${o.forced.n} điểm thấy được, ${o.forced.inHud} điểm nằm trong hộp ${nameVi} (dòng báo ${o.forced.top}-${o.forced.bottom} px, ${nameVi} ${o.forced.hudTop}-${o.forced.hudBottom} px)`,
        );
        await until(
          async () =>
            await evalJs(
              `document.getElementById(${JSON.stringify(sel.slice(1))}).hidden && !document.body.classList.contains("in-arena")`,
            ),
        );
      }
      if (shotsDir) {
        await fx({ kind: "bossCast", by: "m1", x: 0, y: 0, ability: "cuon_minh", ms: 5000 });
        await frames(10);
        const shot = await send("Page.captureScreenshot", { format: "png" });
        fs.writeFileSync(
          path.join(shotsDir, `boss-bar-${vp.name}.png`),
          Buffer.from(shot.result.data, "base64"),
        );
      }
      await clearBosses();
      await tick();
      check((await bar()).hidden, "trùm biến mất: thanh ẩn");

      // ---- vùng cảnh báo VÀNH KHUYÊN ----
      const alerts = () => evalJs(`window.__scene.telegraphs.dangerAlerts`);
      const standAt = (dx) =>
        evalJs(
          `(() => { const sc = window.__scene; sc.predX = window.__start.x + ${dx}; sc.predY = window.__start.y; return 1; })()`,
        );
      // tâm vùng = chỗ đứng gốc
      const place = (extra) =>
        evalJs(
          `(() => { const s = window.__start; window.__scene.onFx(Object.assign({ kind: "warn", shape: "circle", x: s.x, y: s.y, r: 120, ms: 900 }, ${JSON.stringify(extra)})); return 1; })()`,
        );
      // vùng báo (900 ms) hết hạn trước khi sang ca sau (chờ tới khi không còn vùng báo nào, không đoán giờ)
      const noWarns = () =>
        until(
          async () =>
            (await evalJs(
              `(() => { const sc = window.__scene; return sc.telegraphs.snapshot(sc.time.now).warns.length; })()`,
            )) === 0,
        );
      await standAt(0);
      const a0 = await alerts();
      await place({ r0: 60 });
      await settle(350); // kiểm PHỦ ĐỊNH: để thời gian trôi rồi mới khẳng định KHÔNG báo
      check((await alerts()) === a0, "vành khuyên: đứng ở TÂM (chỗ an toàn) KHÔNG báo nguy hiểm");
      await noWarns();
      await standAt(90);
      const a1 = await alerts();
      await place({ r0: 60 });
      await until(async () => (await alerts()) >= a1 + 1);
      await settle(300); // báo ĐÚNG MỘT lần: để thời gian trôi, bộ đếm không được tăng thêm
      check(
        (await alerts()) === a1 + 1,
        "vành khuyên: đứng trên DẢI thì báo nguy hiểm đúng một lần",
      );
      await noWarns();
      await standAt(0);
      const a2 = await alerts();
      await place({});
      await until(async () => (await alerts()) >= a2 + 1);
      await settle(300);
      check((await alerts()) === a2 + 1, "hình tròn ĐẶC (không r0): đứng ở tâm vẫn báo nguy hiểm");
      await noWarns();

      // ---- bù độ trễ mạng (#873, hướng 2): `rttSource` rút ngắn vùng báo VÀ thanh gồng CÙNG MỘT mức ----
      // độ bù = clamp(RTT + 10, 0, min(250, 0,3 x ms)); RTT chưa biết (null) thì không bù (mock không có nhịp tim nên mặc định là null)
      // MỘT lệnh duy nhất (đặt RTT, dọn, đặt trùm, phát chiêu + vùng báo, đo): nhiều lệnh CDP rời nhau làm chiêu 1000 ms đã hết trước khi đo ở khung chậm (`castTiming` = null).
      // Đo ở thời điểm tổng hợp `afterMs` (xem `fullAfter`): mỗi mô hình tại lúc nó đã trôi ĐÚNG `afterMs` tính từ `elapsed` của chính nó, không phụ thuộc tốc độ khung.
      const lat = (rtt, ms, afterMs = 880) =>
        evalJs(`(() => {
          const sc = window.__scene;
          const s = window.__start;
          sc.rttSource = () => ${JSON.stringify(rtt)};
          sc.telegraphs.clear();
          sc.bossFx.clear();
          const m = sc.state.monsters;
          for (const k of [...m.keys()]) m.delete(k);
          m.set("m1", { kind: "mang", x: s.x + 80, y: s.y, hp: 4000, maxHp: 4000, angle: 0, fx: 0, elite: 0 });
          sc.onFx({ kind: "bossCast", by: "m1", x: 0, y: 0, ability: "quat_duoi", ms: ${ms} });
          sc.onFx({ kind: "warn", shape: "circle", x: s.x, y: s.y, r: 120, ms: ${ms} });
          const now = sc.time.now;
          const w = sc.telegraphs.snapshot(now).warns;
          const c = sc.bossFx.castTiming("m1", now);
          const w1 = w[0] ? sc.telegraphs.snapshot(now + (${afterMs} - w[0].elapsed)).warns[0] : null;
          const castFrac = c ? sc.bossFx.modelOf({ id: "m1", kind: "mang", hp: 4000, maxHp: 4000 }, now + (${afterMs} - c.elapsedMs)).castFrac : null;
          return {
            rings: w.length, ringMs: w[0] && w[0].ms, castMs: c && c.castMs,
            progress: w1 ? w1.progress : null, elapsed: w1 ? w1.elapsed : null, castFrac,
          };
        })()`);
      check(
        (await evalJs(`window.__scene.rttSource()`)) === null,
        "mock: rttSource mặc định là null (không bù khi chưa có nhịp tim)",
      );
      for (const [rtt, ms, want] of [
        [null, 1000, 1000], // chưa đủ mẫu: không bù
        [0, 1000, 990],
        [60, 1000, 930],
        [160, 1000, 830],
        [1000, 1000, 750], // RTT hỏng: kẹp 250 ms
        [1000, 800, 560], // báo trước ngắn: không co quá 30 %
        [-50, 1000, 1000], // RTT âm không làm vùng báo dài ra
      ]) {
        const r = await lat(rtt, ms);
        check(
          r.rings === 1 &&
            Math.abs(r.ringMs - want) < 1e-6 &&
            r.castMs !== null &&
            Math.abs(r.castMs - want) < 1e-6,
          `bù độ trễ RTT ${rtt}, báo trước ${ms} ms: vùng báo ${r.ringMs} = thanh gồng ${r.castMs} = ${want}`,
        );
      }
      // đầy SỚM đúng mức: RTT 160 thì sau ~870 ms vùng báo đã đầy và thanh gồng đã chạm 100 % (không bù thì mới ~87 %)
      // đầy SỚM đúng mức đọc ở thời điểm tổng hợp (lat ở trên): không ngủ rồi hy vọng khung hình đến đúng lúc
      const fullAfter = (rtt, afterMs) => lat(rtt, 1000, afterMs);
      const withComp = await fullAfter(160, 880);
      check(
        withComp.progress === 1 && withComp.elapsed >= 830 && withComp.elapsed < 1000,
        `RTT 160: sau ${Math.round(withComp.elapsed)} ms vùng báo đã ĐẦY (tiến độ ${withComp.progress})`,
      );
      check(
        withComp.castFrac === 1,
        `RTT 160: thanh gồng cũng đã đầy cùng lúc (${withComp.castFrac.toFixed(2)})`,
      );
      const noComp = await fullAfter(null, 880);
      check(
        noComp.progress < 1 && noComp.castFrac < 1 && noComp.elapsed >= 830,
        `không bù (RTT chưa biết): cùng thời điểm vùng báo và thanh gồng CHƯA đầy (${noComp.progress.toFixed(2)} / ${noComp.castFrac.toFixed(2)})`,
      );
      await evalJs(
        `(() => { const sc = window.__scene; sc.rttSource = () => null; sc.telegraphs.clear(); return 1; })()`,
      );
      await clearBosses();
      await frames(5);
    }
  } finally {
    await launched?.close();
    server.close();
  }
  console.log(failures === 0 ? "\nTẤT CẢ ĐẠT" : `\n${failures} LỖI`);
  process.exit(failures === 0 ? 0 : 1);
}

if (process.argv[1] === __filename) {
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
