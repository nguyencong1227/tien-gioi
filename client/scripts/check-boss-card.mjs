/* global console, Buffer */
/**
 * Kiểm THẺ TRÙM trên THANH MÁU TRÙM (`client/src/boss-card.ts`, `boss-bar-ui.ts`, gói tải theo nhu cầu `art:trum`; M7.12 / #513) trong Chrome THẬT,
 * chế độ mock (không cần máy chủ / Vite), qua ĐƯỜNG TẢI THẬT của gói (manifest -> tải tệp -> URL có băm -> giải mã): máy chủ tĩnh của script dựng
 * một gói GIẢ `art:trum` (ảnh thế chỗ `login_bg.webp`, cỡ + băm tính từ tệp thật), còn `BOSS_CARDS` thì đặt qua `window.__bossCardOverride`
 * (chỉ có ở `?debug`) vì chưa có ảnh lô 2.
 *
 *   npm run build -w client && node client/scripts/check-boss-card.mjs [--shots <thư mục>] [--vp <khung>]
 *
 * Sáu khung (năm chuẩn + 568x320): gói tải OK => ảnh đại diện HIỆN sau khi tải xong, vuông, nằm TRỌN trong thanh, tên trùm KHÔNG bị đè, thanh vẫn
 * nằm gọn khung nhìn; manifest chỉ tải MỘT lần và tệp tải bằng URL có băm; đổi sang trùm KHÔNG có thẻ thì ảnh ẩn NGAY; về lại trùm có thẻ thì hiện
 * lại; hết trùm thì thanh + ảnh ẩn. Riêng khung 1280x720: không có gói (manifest 404), tệp gói lỗi (404), và gói về MUỘN sau 3 giây (ẩn rồi hiện).
 * `--shots`: lưu ảnh thanh trùm có thẻ mỗi khung. `--slow-frame <ms>` (hoặc `TG_SLOW_FRAME_MS`): giả lập runner khung chậm, xem `slow-frame.mjs`.
 *
 * Chờ THEO ĐIỀU KIỆN (nightly #1458, lô 17): không còn `sleep` cố định. Ba ca "không hiện" (không gói / tệp lỗi / gói về muộn) chờ tới khi máy chủ giả ĐÃ trả lời yêu cầu
 * rồi mới khẳng định ảnh vẫn ẩn; ca gói về muộn GIỮ phản hồi tới khi script thả (thay vì hẹn 4,5 giây) nên không phụ thuộc tốc độ khung.
 */
import http from "node:http";
import { BOSS_CARD_FLUX_BATCH } from "./art/lo-flux.mjs";
import { BOSS_CARD_BATCH } from "./art/prompt-rules.mjs";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import process from "node:process";
import { fileURLToPath } from "node:url";
import WebSocket from "ws";
import { freePort } from "./free-port.mjs";
import { launchChrome } from "./chrome-launch.mjs";
import { waitUntilTrue } from "./chrome-wait.mjs";
import { slowFrameMs, slowFrameSource } from "./slow-frame.mjs";
/** Mỗi trùm của lô 2 và lô 4 (#3222), tên tệp thẻ, cỡ ảnh (`prompt-rules.mjs` là nguồn; `boss-card.test.ts` giữ `BOSS_CARDS` khớp). */
const REAL_CARDS = [BOSS_CARD_BATCH, BOSS_CARD_FLUX_BATCH].flatMap((lo) =>
  lo.items
    .filter((i) => !lo.choAnh?.includes(i.bossId)) // chờ ảnh: chưa có tệp để hiện
    .map((i) => [i.bossId, `${i.id}.webp`, lo.final.w]),
);

const __filename = fileURLToPath(import.meta.url);
const REPO = path.resolve(path.dirname(__filename), "../..");
const DIST = path.join(REPO, "client/dist");
/** Hạn chờ gói của thẻ (ms): đọc thẳng từ `client/src/art-image.ts` để không lệch khỏi mã thật (ca "gói về muộn" cần chờ QUA hạn này rồi mới thả phản hồi). */
const ART_WAIT_MS = (() => {
  const m = /export const ART_WAIT_MS = (\d+);/.exec(
    fs.readFileSync(path.join(REPO, "client/src/art-image.ts"), "utf8"),
  );
  if (!m) throw new Error("Không đọc được ART_WAIT_MS từ client/src/art-image.ts");
  return Number(m[1]);
})();

/** Năm khung nhìn như `check-forge-shop.mjs` + một khung điện thoại ngang nhỏ. */
export const VIEWPORTS = [
  { name: "1280x720", w: 1280, h: 720, dpr: 1, mobile: false },
  { name: "768x1024", w: 768, h: 1024, dpr: 2, mobile: true },
  { name: "844x390", w: 844, h: 390, dpr: 2, mobile: true },
  { name: "390x844", w: 390, h: 844, dpr: 2, mobile: true },
  { name: "360x640", w: 360, h: 640, dpr: 2, mobile: true },
  // Điện thoại ngang NHỎ (iPhone SE ngang): khung duy nhất mà trần theo chiều cao (`40vh`) của thẻ có tác dụng
  { name: "568x320", w: 568, h: 320, dpr: 2, mobile: true },
];

async function main() {
  const shotsArg = process.argv.indexOf("--shots");
  const shotsDir = shotsArg >= 0 ? path.resolve(process.argv[shotsArg + 1]) : null;
  const onlyVp = process.argv.includes("--vp")
    ? process.argv[process.argv.indexOf("--vp") + 1]
    : null;
  if (shotsDir) fs.mkdirSync(shotsDir, { recursive: true });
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
  // Gói GIẢ `art:trum`: ảnh thế chỗ là `login_bg.webp` của bản dựng. `packMode` đổi theo từng ca (script gán trước khi mở trang).
  const standBase = fs.readFileSync(path.join(DIST, "assets/ai/login_bg.webp"));
  // Mỗi chế độ một tệp có băm KHÁC (thêm vài byte đuôi, ảnh vẫn giải mã được): URL `?v=<băm>` khác nên không dính bộ nhớ đệm của Service
  // Worker từ ca trước (nếu không thì ca "lỗi" / "muộn" lấy ảnh từ bộ nhớ đệm và không thử được gì).
  const payloadOf = (mode) =>
    mode === "ok" ? standBase : Buffer.concat([standBase, Buffer.from(mode)]);
  const shaOf = (b) => crypto.createHash("sha256").update(b).digest("hex");
  const PACK_FILE = "art-trum/the_xich_mang.webp";
  // `manifestReq`: MỌI yêu cầu manifest (kể cả ca "none" trả 404 / index.html) để biết khi nào client đã thử xong; `fileAt`: giờ máy chủ nhận yêu cầu tệp thẻ;
  // `held`: phản hồi tệp đang GIỮ của ca "slow" (script thả bằng `releaseSlow`, không hẹn giờ).
  const state = {
    packMode: "ok",
    manifestHits: 0,
    manifestReq: 0,
    fileUrls: [],
    fileAt: 0,
    held: null,
    slowSeen: false,
  };
  const releaseSlow = () => {
    const h = state.held;
    state.held = null;
    h?.();
  };
  const server = http.createServer((req, res) => {
    const urlPath = req.url.split("?")[0];
    if (urlPath === "/packs/manifest.json") state.manifestReq++;
    // Ca "none": máy chủ KHÔNG có gói nào => manifest 404. Phải trả 404 RÕ RÀNG: bản dựng đã có `client/dist/packs/manifest.json` thật nên để rơi xuống tệp tĩnh thì client nhận manifest
    // THẬT (và ca "không có gói" chỉ xanh vì tệp thẻ giả lệch kích thước), không còn là ca không có manifest.
    if (urlPath === "/packs/manifest.json" && state.packMode === "none") {
      res.writeHead(404);
      res.end();
      return;
    }
    if (
      urlPath === "/packs/manifest.json" &&
      state.packMode !== "none" &&
      state.packMode !== "real"
    ) {
      state.manifestHits++;
      const body = payloadOf(state.packMode);
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(
        JSON.stringify({
          packs: [
            {
              id: "art:trum",
              kind: "art",
              files: [{ path: PACK_FILE, bytes: body.length, sha256: shaOf(body) }],
              bytes: body.length,
            },
          ],
        }),
      );
      return;
    }
    if (state.packMode === "real" && urlPath.startsWith("/packs/art-trum/"))
      state.fileUrls.push(req.url); // chế độ "real": manifest và thẻ lấy từ `client/dist/packs` THẬT (đi tiếp xuống phần tệp tĩnh)
    if (urlPath === `/packs/${PACK_FILE}` && state.packMode !== "real") {
      state.fileUrls.push(req.url);
      state.fileAt = Date.now();
      if (state.packMode === "badfile") {
        res.writeHead(404);
        res.end();
        return;
      }
      const body = payloadOf(state.packMode);
      const send = () => {
        res.writeHead(200, { "Content-Type": "image/webp", "Cache-Control": "no-store" });
        res.end(body);
      };
      // chỉ GIỮ yêu cầu ĐẦU của ca "slow" (tới khi script thả bằng `releaseSlow`): yêu cầu SAU (vd `<img>` xin lại khi Service Worker chưa kịp lưu bản `fetch`) trả ngay, nếu không nó ghi đè
      // phản hồi đang giữ (không ai thả) hoặc bị giữ thêm lần nữa và ảnh không bao giờ hiện (đỏ ngắt quãng khi chạy nhanh, đo 1 / 4 lượt không ghim lõi)
      if (state.packMode === "slow" && !state.slowSeen) {
        state.slowSeen = true;
        state.held = send;
      } else send();
      return;
    }
    // Đường dẫn lạ trả index.html (text/html): manifest 404 thành "không có gói", đúng ca máy chủ tĩnh không có /packs/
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
    launched = await launchChrome({ name: "boss-card", extraArgs: [] });
    const ws = new WebSocket(launched.page.webSocketDebuggerUrl);
    await new Promise((res, rej) => {
      ws.onopen = res;
      ws.onerror = rej;
    });
    let nextId = 1;
    const pending = new Map();
    /** Đuôi console của trang (cảnh báo / lỗi), chỉ để chẩn đoán khi kiểm đỏ */
    const consoleTail = [];
    ws.onmessage = (e) => {
      const msg = JSON.parse(e.data);
      if (
        msg.method === "Runtime.consoleAPICalled" &&
        ["warning", "error"].includes(msg.params.type)
      ) {
        consoleTail.push(
          msg.params.args
            .map((a) => a.value ?? a.description ?? "")
            .join(" ")
            .slice(0, 160),
        );
        if (consoleTail.length > 8) consoleTail.shift();
      }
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
    await send("Page.enable");
    await send("Runtime.enable");
    await send("Page.addScriptToEvaluateOnNewDocument", {
      source: `try { localStorage.setItem('tg_newbie_guide_dismissed','1'); localStorage.setItem('tg_quality','low'); } catch (e) {}${slowFrameSource(slowFrameMs())}`,
    });

    /** Mở trang mock mới với chế độ gói `mode`; trả về khi cảnh sẵn sàng và đã đặt điểm đứng gần NPC. */
    const loadPage = async (vp, mode) => {
      releaseSlow(); // phản hồi còn giữ của ca trước (nếu có) thì thả, đừng để treo
      state.packMode = mode;
      state.manifestHits = 0;
      state.manifestReq = 0;
      state.fileAt = 0;
      state.slowSeen = false;
      state.fileUrls.length = 0;
      await send("Emulation.setDeviceMetricsOverride", {
        width: vp.w,
        height: vp.h,
        deviceScaleFactor: vp.dpr,
        mobile: vp.mobile,
      });
      await evalJs("window.__isOldPage = true");
      await send("Page.navigate", {
        url: `http://127.0.0.1:${HTTP_PORT}/?dungeon=mock&debug=1&map=am_suong`,
      });
      const ready = await waitUntilTrue(
        async () =>
          Boolean(
            await evalJs(
              `Boolean(!window.__isOldPage && window.__scene && window.__ui && window.__bossCardOverride && window.__craftData && !document.getElementById("ui")?.hidden)`,
            ),
          ),
        45000,
        100,
      );
      if (!ready) return false;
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
      return true;
    };
    const setBoss = (id, kind) =>
      evalJs(
        `(() => { const sc = window.__scene; sc.state.monsters.set(${JSON.stringify(id)}, { kind: ${JSON.stringify(kind)}, x: window.__start.x + 80, y: window.__start.y, hp: 4000, maxHp: 4000, angle: 0, fx: 0, elite: 0 }); return 1; })()`,
      );
    const clearBosses = () =>
      evalJs(
        `(() => { const m = window.__scene.state.monsters; for (const k of [...m.keys()]) m.delete(k); return 1; })()`,
      );
    const measure = () =>
      evalJs(`(() => {
        const bar = document.getElementById("boss-bar");
        const art = document.getElementById("boss-bar-art");
        const name = document.getElementById("boss-bar-name");
        const R = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height, shown: e.getClientRects().length > 0 }; };
        return {
          vw: window.innerWidth, vh: window.innerHeight,
          barHidden: bar.hidden || getComputedStyle(bar).display === "none",
          bar: R(bar), art: R(art), name: R(name), nameText: name.textContent,
          artHidden: art.hidden, artSrc: art.getAttribute("src"), nw: art.naturalWidth, nh: art.naturalHeight,
          artAlt: art.getAttribute("alt"), artAria: art.getAttribute("aria-hidden"), artPtr: getComputedStyle(art).pointerEvents,
          headAlign: getComputedStyle(art.parentElement).alignItems, artSelf: getComputedStyle(art).alignSelf,
          scrollW: document.documentElement.scrollWidth,
        };
      })()`);
    /** Chờ tới khi `pred(m)` đúng (hạn THẬT `ms`, không đếm vòng), trả số đo cuối. */
    const until = async (pred, ms = 15000) => {
      await waitUntilTrue(async () => pred(await measure()), ms, 50);
      return measure();
    };
    /** Chờ tới khi `fn()` đúng (điều kiện phía script / máy chủ giả), hạn THẬT `ms`. */
    const untilTrue = (fn, ms = 15000) => waitUntilTrue(async () => fn(), ms, 50);

    for (const vp of VIEWPORTS) {
      if (onlyVp && vp.name !== onlyVp) continue;
      console.log(`\n=== ${vp.name} ===`);

      // ---- A. gói tải OK (đường tải thật) ----
      if (!(await loadPage(vp, "ok"))) {
        console.log("  ✗ cảnh không sẵn sàng (cần ?debug)");
        failures++;
        continue;
      }
      await evalJs(`window.__bossCardOverride("mang", "the_xich_mang.webp"); 1`);
      await setBoss("m1", "mang");
      let m = await until((x) => !x.barHidden && x.art.shown);
      check(!m.barHidden && m.nameText === "Xích Mãng", "thanh trùm hiện với tên Xích Mãng");
      check(m.art.shown && !m.artHidden, "ảnh đại diện HIỆN sau khi gói tải xong");
      check(
        m.artSrc !== null &&
          /^\/packs\/art-trum\/the_xich_mang\.webp\?v=[0-9a-f]{12}$/.test(m.artSrc),
        `ảnh trỏ URL CÓ BĂM của tệp trong gói (${m.artSrc})`,
      );
      check(m.nw > 0 && m.nh > 0, `ảnh đã giải mã (${m.nw}x${m.nh})`);
      check(
        Math.abs(m.art.w - m.art.h) < 0.5,
        `ảnh vuông (${Math.round(m.art.w)}x${Math.round(m.art.h)})`,
      );
      check(
        m.art.l >= m.bar.l - 0.5 &&
          m.art.r <= m.bar.r + 0.5 &&
          m.art.t >= m.bar.t - 0.5 &&
          m.art.b <= m.bar.b + 0.5,
        "ảnh nằm TRỌN trong thanh trùm",
      );
      check(m.name.l >= m.art.r - 0.5, "tên trùm KHÔNG bị ảnh đè (nằm bên phải ảnh)");
      check(
        m.bar.l >= 0 &&
          m.bar.r <= m.vw + 0.5 &&
          m.bar.t >= 0 &&
          m.bar.b <= m.vh &&
          m.scrollW <= m.vw + 1,
        `thanh trùm nằm gọn khung nhìn (cao ${Math.round(m.bar.h)} px)`,
      );
      check(
        m.artAlt === "" && m.artAria === "true" && m.artPtr === "none",
        "ảnh chỉ trang trí: alt rỗng, aria-hidden, không bắt chuột",
      );
      check(
        m.headAlign === "baseline" && m.artSelf === "center",
        `hàng đầu giữ căn theo đường chữ (${m.headAlign}), chỉ ảnh tự căn giữa (${m.artSelf})`,
      );
      check(state.manifestHits === 1, `manifest tải đúng MỘT lần (${state.manifestHits})`);
      // Tệp gói được lấy qua `fetch` (nạp gói, `packs.ts`) rồi qua `<img>` (giải mã): tối đa HAI yêu cầu mạng, MỌI yêu cầu đều bằng URL CÓ BĂM. NGUYÊN NHÂN số yêu cầu không cố định
      // (A thấy xanh / đỏ / xanh ở khung đầu 1280x720): máy chủ giả đặt `no-store` để đếm được, nhưng Service Worker (`sw.js`, cache-first cho tệp gói có `?v=`) vẫn lưu bản `fetch`.
      // Khung ĐẦU TIÊN của một hồ sơ Chrome mới: trang chưa được Service Worker kiểm soát tới lúc nó kích hoạt + `clients.claim()` (đua với việc tải) nên `fetch` và `<img>` đều ra
      // mạng (2) hoặc `<img>` kịp lấy bản đã lưu (1); các khung SAU dùng lại bản đã lưu (0, cùng băm). Vậy 0 / 1 / 2 đều đúng, chỉ 3 trở lên (tải thừa) là lỗi: KHÔNG ghim đúng một.
      check(
        state.fileUrls.length <= 2 && state.fileUrls.every((u) => /\?v=[0-9a-f]{12}$/.test(u)),
        `tệp gói được tải bằng URL có băm, tối đa hai yêu cầu (${state.fileUrls.length})`,
      );
      if (shotsDir) {
        const s = await send("Page.captureScreenshot", { format: "webp", quality: 75 });
        fs.writeFileSync(
          path.join(shotsDir, `thanh-trum-co-the-${vp.name}.webp`),
          Buffer.from(s.result.data, "base64"),
        );
      }
      // đổi sang trùm KHÔNG có thẻ: ảnh ẩn NGAY, bỏ src. `hac_giao` giờ CÓ thẻ trong `BOSS_CARDS` (lô 2), nên làm nó không thẻ bằng mục ghi đè có tên tệp KHÔNG hợp lệ (có dấu
      // `/`: `bossCardTarget` trả `null`), độc lập với việc `BOSS_CARDS` thêm / bớt trùm. Nếu để nguyên, gói giả thiếu tệp của `hac_giao` làm ảnh ẩn nhờ `showArtImage` chứ không nhờ
      // `clearArt` của thanh trùm (đột biến gỡ `clearArt` ở nhánh đổi trùm vẫn xanh).
      await evalJs(`window.__bossCardOverride("hac_giao", "khong/co-the.webp"); 1`);
      await clearBosses();
      await setBoss("m2", "hac_giao");
      m = await until((x) => !x.barHidden && x.nameText === "Hắc Giao" && !x.art.shown);
      check(
        m.nameText === "Hắc Giao" && !m.art.shown && m.artSrc === null,
        "đổi sang trùm không thẻ: ảnh ẩn, bỏ src",
      );
      // về lại trùm có thẻ: hiện lại (gói đã có sẵn, không tải thêm manifest)
      await clearBosses();
      await setBoss("m3", "mang");
      m = await until((x) => !x.barHidden && x.art.shown);
      check(m.art.shown && m.nameText === "Xích Mãng", "về lại trùm có thẻ: ảnh hiện lại");
      check(state.manifestHits === 1, "vẫn chỉ MỘT lần tải manifest sau khi đổi trùm qua lại");
      // hết trùm: thanh + ảnh ẩn
      await clearBosses();
      m = await until((x) => x.barHidden);
      check(m.barHidden && !m.art.shown && m.artSrc === null, "hết trùm: thanh và ảnh ẩn, bỏ src");

      if (vp.name !== "1280x720") continue;

      // ---- B. không có gói nào (manifest 404): ảnh ẩn, thanh bình thường ----
      await loadPage(vp, "none");
      await evalJs(`window.__bossCardOverride("mang", "the_xich_mang.webp"); 1`);
      await setBoss("m1", "mang");
      // chờ tới khi máy chủ giả ĐÃ trả lời yêu cầu manifest (404 / index.html) rồi cho vài khung để client xử lý kết quả "không có gói" (thay `sleep(1800)`)
      check(
        await untilTrue(() => state.manifestReq >= 1),
        "không có gói: client đã hỏi manifest (máy chủ giả đã trả 404)",
      );
      await frames(10);
      m = await measure();
      check(
        !m.barHidden && m.nameText === "Xích Mãng",
        "không có gói: thanh trùm vẫn hiện với tên",
      );
      check(!m.art.shown && m.artSrc === null, "không có gói: ảnh ẩn, không ô trống / ảnh vỡ");

      // ---- C. tệp gói lỗi (404): ảnh ẩn ----
      await loadPage(vp, "badfile");
      await evalJs(`window.__bossCardOverride("mang", "the_xich_mang.webp"); 1`);
      await setBoss("m1", "mang");
      // chờ tới khi máy chủ giả ĐÃ nhận yêu cầu tệp thẻ và trả 404, rồi cho vài khung để client xử lý lỗi (thay `sleep(2000)`)
      check(
        await untilTrue(() => state.fileUrls.length >= 1),
        "tệp gói lỗi: client đã xin tệp thẻ (máy chủ giả đã trả 404)",
      );
      await frames(10);
      m = await measure();
      check(
        !m.barHidden && !m.art.shown && m.artSrc === null,
        "tệp gói lỗi: thanh vẫn hiện, ảnh ẩn",
      );

      // ---- D. gói về MUỘN (quá hạn chờ ART_WAIT_MS, 3 giây): ẩn trước, hiện khi về ----
      // Máy chủ giả GIỮ phản hồi tệp tới khi script thả (không hẹn 4,5 giây như trước): ảnh không thể hiện trước lúc thả bất kể tốc độ khung. Hạn chờ của client tính theo giờ
      // THẬT, nên chờ QUA hạn đó kể từ lúc máy chủ nhận yêu cầu tệp (client đặt hạn ngay quanh lúc xin tệp) rồi mới thả: nhờ vậy ca "về muộn" đi đúng đường `onReady`.
      await loadPage(vp, "slow");
      await evalJs(`window.__bossCardOverride("mang", "the_xich_mang.webp"); 1`);
      await setBoss("m1", "mang");
      check(
        await untilTrue(() => state.fileAt > 0 && state.held !== null),
        "gói về muộn: máy chủ giả đã nhận yêu cầu tệp thẻ và đang giữ phản hồi",
      );
      await untilTrue(() => Date.now() - state.fileAt >= ART_WAIT_MS + 700, ART_WAIT_MS + 15000);
      m = await measure();
      check(
        !m.barHidden && !m.art.shown && state.held !== null,
        `gói chưa về sau ${ART_WAIT_MS / 1000} giây: ảnh ẩn, thanh vẫn dùng được`,
      );
      releaseSlow();
      m = await until((x) => x.art.shown);
      check(m.art.shown && m.nw > 0, "gói về muộn: ảnh HIỆN (áp dụng khi về)");

      // ---- E. gói THẬT của bản dựng (`client/dist/packs`, KHÔNG ghi đè `BOSS_CARDS`): mỗi trùm trong `BOSS_CARDS` hiện đúng thẻ của mình ----
      const realManifest = path.join(DIST, "packs/manifest.json");
      if (!fs.existsSync(realManifest)) {
        check(
          false,
          "bản dựng không có packs/manifest.json (chạy `npm run build -w client` sau `npm run build:packs`)",
        );
      } else {
        const real = JSON.parse(fs.readFileSync(realManifest, "utf8")).packs.find(
          (p) => p.id === "art:trum",
        );
        // Mỗi lần mở trang của ca này bắt đầu từ hồ sơ SẠCH: rời trang cũ TRƯỚC (về about:blank) rồi xoá dữ liệu của nguồn bằng CDP (Service Worker, Cache Storage, bộ nhớ đệm HTTP) để
        // manifest / tệp giả của các ca trước không dính sang ca gói thật (gỡ đăng ký từ TRONG trang cũ thì Service Worker cũ còn chạy tới khi trang rời đi, có thể đăng ký lại ngay).
        // Bản dựng nạp manifest MỘT lần ở đầu phiên và GIỮ kết quả cả phiên (`loadManifest` ở `gfx/packs.ts`, kể cả khi lần nạp đầu lỗi thoáng qua: không có gói tới khi tải lại trang).
        // Đo ~2 / 154 lượt chạy một lõi và 1 / 12 ở `--slow-frame 36` TRƯỚC khi xoá bằng CDP: cả bốn thẻ không hiện, máy chủ giả KHÔNG nhận yêu cầu tệp nào (manifest hỏi lại sau đó vẫn tải được),
        // mở lại trang không cứu được. Sau khi xoá bằng CDP: 0 / 36 ở khung 36. Phòng xa: thẻ đầu không hiện sau 10 giây thì xoá + mở lại trang ĐÚNG MỘT lần (ghi một dòng `?` để thấy tần suất);
        // lần hai cũng không hiện thì các kiểm bên dưới đỏ như thường (kèm chẩn đoán).
        for (let attempt = 1; attempt <= 2; attempt++) {
          await send("Page.navigate", { url: "about:blank" });
          await send("Network.enable");
          await send("Network.clearBrowserCache");
          await send("Storage.clearDataForOrigin", {
            origin: `http://127.0.0.1:${HTTP_PORT}`,
            storageTypes: "all",
          });
          if (!(await loadPage(vp, "real"))) {
            check(false, "cảnh không sẵn sàng ở ca gói thật");
            break;
          }
          await clearBosses();
          await setBoss(`r_thu_${attempt}`, REAL_CARDS[0][0]);
          m = await until((x) => !x.barHidden && x.art.shown, 10000);
          if (m.art.shown || attempt === 2) break;
          console.log(
            "  ? ca gói thật: thẻ đầu không hiện sau 10 giây, xoá hồ sơ và mở lại trang một lần",
          );
        }
        for (const [kind, file, co] of REAL_CARDS) {
          const entry = real?.files.find((f) => f.path === `art-trum/${file}`);
          check(entry !== undefined, `manifest thật có art-trum/${file}`);
          await clearBosses();
          await setBoss(`r_${kind}`, kind);
          m = await until(
            (x) => !x.barHidden && x.art.shown && (x.artSrc ?? "").includes(`/${file}?v=`),
          );
          if (!m.art.shown) {
            // chẩn đoán khi ảnh không hiện (lỗi chập chờn hiếm ở ca gói thật): trạng thái Service Worker, manifest, số yêu cầu máy chủ giả nhận
            const diag = await evalJs(`(async () => {
              const r = await fetch("/packs/manifest.json").then((x) => x.status + " " + x.headers.get("content-type"), (e) => "lỗi " + e);
              const res = performance.getEntriesByType("resource").filter((x) => x.name.includes("/packs/")).map((x) => x.name.split("/packs/")[1] + " " + Math.round(x.duration) + "ms/" + x.transferSize + "B");
              const art = document.getElementById("boss-bar-art");
              return { sw: navigator.serviceWorker.controller ? "đang kiểm soát" : "chưa kiểm soát", manifest: r, res, art: art ? art.outerHTML.slice(0, 160) : null, artState: art ? { hidden: art.hidden, complete: art.complete, nw: art.naturalWidth, rects: art.getClientRects().length } : null, barHidden: document.getElementById("boss-bar").hidden };
            })()`);
            console.log(
              `  ? chẩn đoán ${kind}: ${JSON.stringify(diag)}, manifestReq=${state.manifestReq}, fileUrls=${state.fileUrls.length}, console=${JSON.stringify(consoleTail)}`,
            );
          }
          const want = new RegExp(
            `^/packs/art-trum/${file.replace(".", "\\.")}\\?v=${entry?.sha256.slice(0, 12)}$`,
          );
          check(
            m.art.shown && m.artSrc !== null && want.test(m.artSrc),
            `${kind}: ảnh HIỆN, URL có băm ĐÚNG của thẻ thật (${m.artSrc})`,
          );
          check(
            m.nw === co && m.nh === co,
            `${kind}: thẻ thật giải mã đúng ${co}x${co} (${m.nw}x${m.nh})`,
          );
          check(
            m.art.l >= m.bar.l - 0.5 && m.art.r <= m.bar.r + 0.5 && m.name.l >= m.art.r - 0.5,
            `${kind}: ảnh nằm trong thanh, tên không bị đè`,
          );
          if (shotsDir) {
            const png = await send("Page.captureScreenshot", {
              format: "png",
              clip: { x: m.bar.l, y: m.bar.t, width: m.bar.w, height: m.bar.h, scale: 3 },
            });
            fs.mkdirSync(shotsDir, { recursive: true });
            fs.writeFileSync(
              path.join(shotsDir, `thanh-trum-that-${kind}.png`),
              Buffer.from(png.result.data, "base64"),
            );
          }
        }
        check(
          state.fileUrls.length >= 1 && state.fileUrls.every((u) => /\?v=[0-9a-f]{12}$/.test(u)),
          `mọi yêu cầu tệp thẻ thật đều dùng URL có băm (${state.fileUrls.length} yêu cầu tới máy chủ; phần còn lại lấy từ bộ nhớ đệm của trình duyệt)`,
        );
      }
    }
  } finally {
    releaseSlow();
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
