/* global console, process, Buffer, URL */
// Kiểm bảng chọn NGOẠI HÌNH ở màn tạo nhân vật (#2000 L2' lát 2, bố cục mới #2658) trong Chrome thật: xem trước LỚN ghép bằng bộ ghép lớp của game, dải thẻ + lưới chọn, đổi giới, lưu `tg.pendingLook`.
// Gói hình (`client/public/assets/avatar/40x52`: ĐÚNG gói game, gồm cả y phục theo bậc áo bào mà người mới tạo dùng, `outfit-vai_tho`; từ #2568 KHÔNG còn chỉ ở `docs/art/ngoai-hinh/l0`) được phục vụ qua CDP `Fetch` cho các đường dẫn `/assets/avatar/...`; không có gói thì chạy ca "thiếu gói".
//   1. Cờ TẮT (không `?avatar=lop`): màn KHÔNG đổi gì (không có bảng, không tải gói hình).
//   2. Cờ BẬT + có gói (máy tính, giảm chuyển động để khung ổn định): bảng có mặt ở cả hai màn (chế độ cũ, tạo đạo hiệu); canvas có hình; bước lựa chọn đổi chữ + hình + ghi `tg.pendingLook`, quay về
//      mặc định thì xoá khoá; xoay bốn hướng đổi hình và vòng lại đúng hình cũ; Đi bộ / Đứng yên; đổi sang Nữ vẽ lại các hàng + hình và khoá nhất quán; 0 lỗi trang.
//   3. Cờ BẬT + THIẾU gói: chữ "Chưa có hình xem trước" hiện sau vài giây, các nút chọn VẪN dùng được và vẫn lưu.
//      Chỉ thiếu gói bản 2 thì lùi về bản 1; đủ hai gói thì dáng khác bản 1 (mục 122).
//   4. Điện thoại (390x844 và 320x568, chạm thật): bảng nằm gọn ngang, nút >= 40 px, chạm đổi được lựa chọn.
//   npm run e2e:tao-nv -w server   (hoặc: node client/scripts/check-tao-nv.mjs [--url <client đang chạy sẵn>] [--shots <thư mục ảnh>] [--slow-frame <ms>])
//   Phục vụ `client/dist` bằng máy chủ tĩnh của chính script (`dist-url.mjs`): chạy `npm run build -w client` trước (hoặc truyền --url).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import WebSocket from "ws";
import { resolveDistUrl } from "./dist-url.mjs";
import { launchChrome } from "./chrome-launch.mjs";
import { waitUntilTrue } from "./chrome-wait.mjs";
import { makeCentre, makeFrames } from "./chrome-frames.mjs";
import { slowFrameMs, slowFrameSource } from "./slow-frame.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const ART_DIR = path.resolve(here, "../public/assets");
const argOf = (name, dflt) => {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : dflt;
};
const BASE_URL = await resolveDistUrl(argOf("--url", ""));
const SHOTS = argOf("--shots", "");
const MOUSE_FLAGS = [
  "--blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4",
];
let failures = 0;
const check = (ok, msg) => {
  console.log(`  ${ok ? "✓" : "✗"} ${msg}`);
  if (!ok) failures++;
};
let launched = null;
try {
  launched = await launchChrome({ name: "tao-nv", extraArgs: MOUSE_FLAGS });
  const ws = new WebSocket(launched.page.webSocketDebuggerUrl);
  await new Promise((res, rej) => {
    ws.onopen = res;
    ws.onerror = rej;
  });
  let nextId = 1;
  const pending = new Map();
  let pageErrors = 0;
  /** Gói nào còn phục vụ (thiếu tên = giả gói không có trên máy chủ). */
  let serve = ["avatar", "avatar-v2"];
  let packRequests = 0;
  let askedPacks = new Set();
  ws.onmessage = (e) => {
    const msg = JSON.parse(e.data);
    if (msg.method === "Runtime.exceptionThrown") pageErrors++;
    if (msg.method === "Fetch.requestPaused") {
      const { requestId, request } = msg.params;
      const m = /\/assets\/(avatar|avatar-v2)\/40x52\/([A-Za-z0-9._-]+)$/.exec(
        new URL(request.url).pathname,
      );
      packRequests++;
      if (m) askedPacks.add(m[1]);
      const file = m ? path.join(ART_DIR, m[1], "40x52", m[2]) : "";
      if (m && serve.includes(m[1]) && fs.existsSync(file)) {
        const body = fs.readFileSync(file).toString("base64");
        const type = file.endsWith(".json") ? "application/json" : "image/png";
        void send("Fetch.fulfillRequest", {
          requestId,
          responseCode: 200,
          responseHeaders: [{ name: "Content-Type", value: type }],
          body,
        });
      } else {
        void send("Fetch.failRequest", { requestId, errorReason: "NameNotResolved" });
      }
      return;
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
  const J = async (js) => JSON.parse(await evalJs(`JSON.stringify(${js})`));
  const frames = makeFrames(evalJs); // chờ n khung ĐÃ VẼ (chrome-frames.mjs)
  const centre = makeCentre({ J, evalJs, frames }); // tâm phần tử đứng yên + trúng điểm giữa (chrome-frames.mjs)
  await send("Runtime.enable");
  await send("Page.enable");
  // Gói đã build có service worker (`sw.js`): bỏ qua để mọi yêu cầu đi qua mạng (Fetch.* thấy được) như nhau ở mọi lượt chạy
  await send("Network.enable");
  await send("Network.setBypassServiceWorker", { bypass: true });
  await send("Fetch.enable", {
    patterns: [{ urlPattern: "*/assets/avatar/*" }, { urlPattern: "*/assets/avatar-v2/*" }],
  });
  // khung giữ chỗ của bảng (nạp lười ở chunk ui-panels, #2658): ghi chiều cao của khung ĐANG HIỆN ngay lúc nó được chèn (trước khi chunk về)
  await send("Page.addScriptToEvaluateOnNewDocument", {
    source:
      "window.__reserved = {}; new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1 && n.classList.contains('look-pick-pending') && n.getClientRects().length) window.__reserved[n.dataset.lookPick] = { h: n.getBoundingClientRect().height, busy: n.getAttribute('aria-busy') }; }).observe(document, { childList: true, subtree: true });",
  });
  await send("Page.addScriptToEvaluateOnNewDocument", {
    source:
      "try{localStorage.setItem('tg_newbie_guide_dismissed','1');localStorage.setItem('tg_quality','high');localStorage.setItem('tg_reduced_motion','1');}catch(e){} window.__puts = 0; try { const o = CanvasRenderingContext2D.prototype.putImageData; CanvasRenderingContext2D.prototype.putImageData = function () { window.__puts++; return o.apply(this, arguments); }; } catch (e) {}" +
      slowFrameSource(slowFrameMs()),
  });
  const load = async (query) => {
    await evalJs(
      "window.__isOldPage = true; try { localStorage.removeItem('tg.pendingLook'); localStorage.removeItem('tg.pendingGender'); } catch (e) {} 0",
    );
    packRequests = 0;
    askedPacks = new Set();
    await send("Page.navigate", { url: `${BASE_URL}/?${query}` });
    const ready = await waitUntilTrue(
      () =>
        evalJs(
          "Boolean(!window.__isOldPage && window.__switchAuthView && document.getElementById('login-gender') && !document.querySelector('.look-pick-pending'))",
        ),
      60000,
      300,
    );
    if (!ready) throw new Error("trang chưa sẵn sàng sau 60 s");
    await evalJs("window.__switchAuthView('legacy'); 0");
    await frames(5);
  };
  const pane = (gid) => `.look-pick[data-look-pick="${gid}"]`;
  const probe = (gid = "login-gender") =>
    J(`(() => {
      const root = document.querySelector('${pane(gid)}');
      if (!root) return { present: false };
      const cv = root.querySelector('.look-preview');
      const ctx = cv.getContext('2d');
      const px = ctx.getImageData(0, 0, cv.width, cv.height).data;
      let opaque = 0, hash = 0;
      for (let i = 0; i < px.length; i += 4) { if (px[i + 3] > 0) opaque++; hash = (hash * 31 + px[i] + px[i + 1] * 3 + px[i + 2] * 7 + px[i + 3]) | 0; }
      const rows = [...root.querySelectorAll('.lp-sect')].map((r) => ({ key: r.dataset.lookKey, value: r.querySelector('output').textContent, checked: r.querySelector('input:checked')?.value ?? null, options: r.querySelectorAll('input[type=radio]').length }));
      const tabs = [...root.querySelectorAll('[role=tab]')].map((t) => ({ id: t.dataset.lookTab, selected: t.getAttribute('aria-selected') === 'true', tabindex: t.getAttribute('tabindex') }));
      const r = root.getBoundingClientRect();
      const cvr = cv.getBoundingClientRect();
      const lg = document.getElementById('login').getBoundingClientRect();
      const btn = [...root.querySelectorAll('button, .lp-opt')].map((b) => { const q = b.getBoundingClientRect(); return { w: q.width, h: q.height }; });
      const note = root.querySelector('.look-preview-note');
      return {
        present: true, opaque, hash, rows, tabs, rect: { x: r.x, w: r.width }, vw: innerWidth, scrollW: document.documentElement.scrollWidth,
        cv: { x: cvr.x, y: cvr.y, w: cvr.width, h: cvr.height }, login: { x: lg.x, y: lg.y, w: lg.width, h: lg.height }, loginWide: document.getElementById('login').classList.contains('login-look'),
        panelLabelled: root.querySelector('[role=tabpanel]').getAttribute('aria-labelledby'),
        minBtn: btn.length ? Math.min(...btn.map((b) => Math.min(b.w, b.h))) : 0,
        noteShown: note ? !note.hidden : null,
        pending: localStorage.getItem('tg.pendingLook'),
        walk: root.querySelector('[data-look-act="walk"]').getAttribute('aria-pressed'),
        walkText: root.querySelector('[data-look-act="walk"]').textContent,
        oldRowsInDom: root.querySelector('.look-rows, .look-row') ? true : false,
      };
    })()`);
  const click = async (selector) => {
    const c = await centre(selector);
    await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: c.x, y: c.y });
    await send("Input.dispatchMouseEvent", {
      type: "mousePressed",
      x: c.x,
      y: c.y,
      button: "left",
      clickCount: 1,
    });
    await send("Input.dispatchMouseEvent", {
      type: "mouseReleased",
      x: c.x,
      y: c.y,
      button: "left",
      clickCount: 1,
    });
    await frames(3);
  };
  const tap = async (selector) => {
    const c = await centre(selector);
    await send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ x: c.x, y: c.y }],
    });
    await send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await frames(4);
  };
  const shot = async (name) => {
    if (!SHOTS) return;
    const png = await send("Page.captureScreenshot", { format: "png" });
    fs.mkdirSync(SHOTS, { recursive: true });
    fs.writeFileSync(path.join(SHOTS, name), Buffer.from(png.result.data, "base64"));
  };
  /** Ô chọn (radio) của `key` có giá trị `value` ở bảng `gid`; chỉ có khi thẻ chứa `key` đang mở. */
  const opt = (gid, key, value) => `${pane(gid)} [data-look-key="${key}"] input[value="${value}"]`;
  const tabBtn = (gid, id) => `${pane(gid)} [data-look-tab="${id}"]`;
  const keyPress = async (key, code) => {
    await send("Input.dispatchKeyEvent", {
      type: "rawKeyDown",
      key,
      code,
      windowsVirtualKeyCode:
        code === "ArrowRight" ? 39 : code === "ArrowLeft" ? 37 : code === "Home" ? 36 : 35,
    });
    await send("Input.dispatchKeyEvent", {
      type: "keyUp",
      key,
      code,
      windowsVirtualKeyCode:
        code === "ArrowRight" ? 39 : code === "ArrowLeft" ? 37 : code === "Home" ? 36 : 35,
    });
    await frames(3);
  };
  const settled = (gid = "login-gender") =>
    waitUntilTrue(async () => (await probe(gid)).opaque > 50, 20000, 200);

  // ---------------- 1. Cờ tắt ----------------
  console.log("\n--- 1. cờ TẮT: màn không đổi ---");
  await send("Emulation.setDeviceMetricsOverride", {
    width: 1280,
    height: 720,
    deviceScaleFactor: 1,
    mobile: false,
  });
  serve = ["avatar", "avatar-v2"];
  await load("avatar=cu&debug=1");
  const off = await J(
    "({ panels: document.querySelectorAll('.look-pick').length, radios: document.querySelectorAll('#login-gender input[type=radio]').length })",
  );
  // ca ÂM TÍNH (không có gì được tải): cửa sổ đo bằng KHUNG đã vẽ, không bằng thời gian tường
  await frames(40);
  check(off.panels === 0, `không có bảng nào (${off.panels})`);
  check(off.radios === 2, `ô chọn Nam / Nữ vẫn như cũ (${off.radios} ô)`);
  check(packRequests === 0, `không tải gói hình (${packRequests} yêu cầu)`);

  // ---------------- 2. Cờ bật + có gói ----------------
  console.log("\n--- 2. cờ BẬT + có gói (máy tính) ---");
  await load("avatar=lop&debug=1");
  check((await probe()).present, "bảng có ở màn chế độ cũ (login-gender)");
  check((await probe("auth-char-gender")).present, "bảng có ở màn tạo đạo hiệu (auth-char-gender)");
  // nạp lười: khung giữ chỗ được chèn ĐỒNG BỘ, cao sẵn (không làm nút bên dưới nhảy xuống khi chunk về), rồi được thay bằng bảng thật (hết aria-busy / lớp giữ chỗ)
  const reserved = await J("window.__reserved");
  check(
    reserved["login-gender"]?.busy === "true" && reserved["login-gender"].h >= 200,
    `khung giữ chỗ chèn sẵn lúc đầu (cao ${Math.round(reserved["login-gender"]?.h ?? 0)} px, aria-busy ${reserved["login-gender"]?.busy})`,
  );
  check(
    (await J("document.querySelectorAll('.look-pick-pending, .look-pick[aria-busy]').length")) ===
      0,
    "bảng thật đã thay khung giữ chỗ ở cả hai màn",
  );
  check(await settled(), "xem trước vẽ ra hình (có điểm ảnh đặc)");
  let p = await probe();
  const keys = p.rows.map((r) => r.key);
  check(keys.includes("skin") && keys.includes("face"), `thẻ đầu có các ô: ${keys.join(", ")}`);
  const tabIds = p.tabs.map((t) => t.id);
  check(
    tabIds.includes("than") && tabIds.includes("toc") && tabIds.includes("nhuom"),
    `dải thẻ: ${tabIds.join(", ")}`,
  );
  check(
    p.tabs.filter((t) => t.selected).length === 1 &&
      p.tabs.find((t) => t.selected).id === tabIds[0],
    "đúng MỘT thẻ đang mở (thẻ đầu), vùng nội dung gắn nhãn theo thẻ đó",
  );
  check(
    p.panelLabelled === `lp-tab-login-gender-${tabIds[0]}`,
    `tabpanel aria-labelledby (${p.panelLabelled})`,
  );
  check(p.oldRowsInDom === false, "không còn hàng chọn ‹ › kiểu cũ");
  check(
    p.loginWide === true && p.login.w >= 600,
    `thẻ đăng nhập nới rộng cho xem trước lớn (${Math.round(p.login.w)} px)`,
  );
  check(
    Math.round(p.cv.w) === 192 && Math.round(p.cv.h) === 256,
    `xem trước 4x = 192x256 ở cửa sổ 1280x720 (${Math.round(p.cv.w)}x${Math.round(p.cv.h)})`,
  );
  check(p.pending === null, "chưa chọn gì: KHÔNG có tg.pendingLook (máy chủ dùng bộ khởi đầu)");
  check(p.minBtn >= 40, `mọi nút >= 40 px (nhỏ nhất ${Math.round(p.minBtn)})`);
  await shot("tao-nv-1-mac-dinh.png");
  const h0 = p.hash;
  const skin0 = p.rows.find((r) => r.key === "skin").value;

  await click(opt("login-gender", "skin", 1));
  p = await probe();
  const skin1 = p.rows.find((r) => r.key === "skin").value;
  check(skin1 !== skin0, `chọn tông da đổi chữ (${skin0} -> ${skin1})`);
  check(
    p.rows.find((r) => r.key === "skin").checked === "1",
    "ô vừa bấm là ô đang chọn (radio checked)",
  );
  check(p.hash !== h0 && p.opaque > 50, "hình xem trước đổi theo tông da");
  check(typeof p.pending === "string" && p.pending.length > 0, `ghi tg.pendingLook (${p.pending})`);
  await click(opt("login-gender", "skin", 0));
  p = await probe();
  check(
    p.rows.find((r) => r.key === "skin").value === skin0 && p.hash === h0,
    "lùi về mặc định: chữ và hình trở lại",
  );
  check(p.pending === null, "quay về bộ khởi đầu thì XOÁ tg.pendingLook");

  // bàn phím: mũi tên / Home / End đổi thẻ (tablist, tiêu điểm đi theo thẻ mở), mũi tên đổi lựa chọn trong nhóm (radio thật)
  const activeId = () =>
    evalJs(`document.activeElement?.dataset?.lookTab ?? document.activeElement?.tagName`);
  await evalJs(`document.querySelector('${tabBtn("login-gender", tabIds[0])}').focus(); 0`);
  await keyPress("ArrowRight", "ArrowRight");
  p = await probe();
  check(
    p.tabs.find((t) => t.selected).id === tabIds[1] && (await activeId()) === tabIds[1],
    `mũi tên phải: mở thẻ kế (${tabIds[1]}) và tiêu điểm đi theo`,
  );
  await keyPress("End", "End");
  check(
    (await probe()).tabs.find((t) => t.selected).id === tabIds[tabIds.length - 1],
    "End: thẻ cuối",
  );
  await keyPress("ArrowRight", "ArrowRight");
  check(
    (await probe()).tabs.find((t) => t.selected).id === tabIds[0],
    "mũi tên phải ở thẻ cuối: vòng về thẻ đầu",
  );
  await keyPress("ArrowLeft", "ArrowLeft");
  await keyPress("Home", "Home");
  p = await probe();
  check(
    p.tabs.find((t) => t.selected).id === tabIds[0] &&
      p.tabs.filter((t) => t.tabindex === "0").length === 1,
    "Home: thẻ đầu; chỉ thẻ đang mở nằm trong thứ tự Tab (tabindex 0)",
  );
  await evalJs(`document.querySelector('${opt("login-gender", "skin", 0)}').focus(); 0`);
  await keyPress("ArrowRight", "ArrowRight");
  p = await probe();
  check(
    p.rows.find((r) => r.key === "skin").checked === "1" &&
      p.rows.find((r) => r.key === "skin").value !== skin0,
    "mũi tên phải trong lưới tông da: chọn ô kế, chữ và hình đổi theo",
  );
  await keyPress("ArrowLeft", "ArrowLeft");
  p = await probe(); // làm mới p: ca xoay bên dưới lấy hình gốc từ đây
  check(p.pending === null, "mũi tên trái về ô đầu: quay về bộ khởi đầu, xoá tg.pendingLook");

  // xoay bốn hướng
  const hashes = [p.hash];
  for (let i = 0; i < 4; i++) {
    await click(`${pane("login-gender")} [data-look-act="rot-r"]`);
    hashes.push((await probe()).hash);
  }
  check(
    new Set(hashes.slice(0, 4)).size >= 3,
    `xoay đổi hình (${new Set(hashes.slice(0, 4)).size} hình khác nhau trong 4 hướng)`,
  );
  check(hashes[4] === hashes[0], "xoay đủ bốn nấc quay về đúng hình cũ");
  await click(`${pane("login-gender")} [data-look-act="rot-l"]`);
  check((await probe()).hash === hashes[3], "xoay trái một nấc = hướng thứ tư");
  await click(`${pane("login-gender")} [data-look-act="rot-r"]`);

  // đi bộ
  const idleHash = (await probe()).hash;
  await click(`${pane("login-gender")} [data-look-act="walk"]`);
  p = await probe();
  check(
    p.walk === "true" && p.walkText === "Đứng yên",
    `nút đi bộ: aria-pressed + chữ (${p.walk} / ${p.walkText})`,
  );
  check(p.hash !== idleHash, "khung đi bộ khác khung đứng");
  await click(`${pane("login-gender")} [data-look-act="walk"]`);
  p = await probe();
  check(
    p.walk === "false" && p.walkText === "Đi bộ" && p.hash === idleHash,
    "bấm lại về đứng yên đúng hình cũ",
  );

  // đổi giới sang Nữ
  await click(opt("login-gender", "skin", 1));
  const maleLook = await probe();
  await evalJs("document.querySelector('#login-gender input[value=\"nu\"]').click(); 0");
  await frames(5);
  p = await probe();
  check(await settled(), "đổi sang Nữ: xem trước vẫn có hình");
  check(p.hash !== maleLook.hash, "đổi giới đổi hình (thân nữ)");

  check(p.rows.find((r) => r.key === "skin").value === skin1, "đổi giới giữ tông da đã chọn");
  const consistent = await evalJs(
    "(() => { const v = localStorage.getItem('tg.pendingLook'); return v === null || /^[0-9a-z]{1,3}(\\.[0-9a-z]{1,3})*$/.test(v); })()",
  );
  check(consistent === true, "khoá lưu nhất quán sau khi đổi giới");
  await shot("tao-nv-2-nu.png");
  check(pageErrors === 0, `0 lỗi trang (${pageErrors})`);

  // cửa sổ cao (1440x900): xem trước lớn nhất 5x = 240x320
  await send("Emulation.setDeviceMetricsOverride", {
    width: 1440,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await load("avatar=lop&debug=1");
  check(await settled(), "cửa sổ 1440x900: xem trước có hình");
  p = await probe();
  check(
    Math.round(p.cv.w) === 240 && Math.round(p.cv.h) === 320,
    `cửa sổ cao: xem trước 5x = 240x320 (${Math.round(p.cv.w)}x${Math.round(p.cv.h)})`,
  );
  await shot("tao-nv-2c-1440x900.png");
  // máy tính phổ biến 1366x768 (thấp hơn 820 px nên xem trước 4x = 192x256): ảnh cho PR / duyệt
  await send("Emulation.setDeviceMetricsOverride", {
    width: 1366,
    height: 768,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await load("avatar=lop&debug=1");
  check(await settled(), "cửa sổ 1366x768: xem trước có hình");
  p = await probe();
  check(
    Math.round(p.cv.w) === 192 && Math.round(p.cv.h) === 256 && p.loginWide === true,
    `1366x768: xem trước 4x = 192x256, thẻ nới rộng (${Math.round(p.cv.w)}x${Math.round(p.cv.h)})`,
  );
  await shot("tao-nv-2d-1366x768.png");
  await send("Emulation.setDeviceMetricsOverride", {
    width: 1280,
    height: 720,
    deviceScaleFactor: 1,
    mobile: false,
  });

  // ---------------- 2b. Vào game: vòng vẽ xem trước dừng; hai bảng đồng bộ ----------------
  console.log("\n--- 2b. vào game (ẩn #login) + đồng bộ hai bảng ---");
  await load("avatar=lop&debug=1");
  check(await settled(), "xem trước có hình");
  // bảng ở màn tạo đạo hiệu đổi trước, bảng ở màn chế độ cũ phải hiện ĐÚNG lựa chọn đó khi chuyển màn
  await evalJs("window.__switchAuthView('character'); 0");
  await frames(5);
  const charSkin0 = (await probe("auth-char-gender")).rows.find((r) => r.key === "skin").value;
  await click(opt("auth-char-gender", "skin", 1));
  const charSkin1 = (await probe("auth-char-gender")).rows.find((r) => r.key === "skin").value;
  check(charSkin1 !== charSkin0, `chọn ở màn tạo đạo hiệu (${charSkin0} -> ${charSkin1})`);
  check(
    (await probe("auth-char-gender")).loginWide === true,
    "màn tạo đạo hiệu (có bảng): thẻ đăng nhập nới rộng",
  );
  await evalJs("window.__switchAuthView('login'); 0");
  await frames(5);
  check(
    (await evalJs("document.getElementById('login').classList.contains('login-look')")) === false,
    "màn đăng nhập (KHÔNG có bảng): thẻ trở về cỡ cũ (hết lớp login-look)",
  );
  await evalJs("window.__switchAuthView('legacy'); 0");
  await frames(5);
  check(
    (await probe("login-gender")).loginWide === true,
    "về màn chế độ cũ (có bảng): nới rộng lại",
  );
  p = await probe("login-gender");
  check(
    p.rows.find((r) => r.key === "skin").value === charSkin1,
    `sang màn chế độ cũ: bảng hiện đúng lựa chọn đã chọn (${p.rows.find((r) => r.key === "skin").value})`,
  );
  check(
    p.pending === (await probe("auth-char-gender")).pending && p.pending !== null,
    `cả hai bảng cùng khoá đã lưu (${p.pending})`,
  );
  // ngược lại: chọn ở màn chế độ cũ rồi về màn tạo đạo hiệu
  await click(tabBtn("login-gender", "nhuom"));
  await click(opt("login-gender", "dyeA", 1));
  const legacyDye = (await probe("login-gender")).rows.find((r) => r.key === "dyeA").value;
  const legacyHash = (await probe("login-gender")).hash;
  await evalJs("window.__switchAuthView('character'); 0");
  await frames(5);
  await click(tabBtn("auth-char-gender", "nhuom"));
  check(
    (await probe("auth-char-gender")).rows.find((r) => r.key === "dyeA").value === legacyDye,
    `chọn ở màn chế độ cũ cũng sang bảng kia (${legacyDye})`,
  );
  check(
    await waitUntilTrue(
      async () => (await probe("auth-char-gender")).hash === legacyHash,
      8000,
      200,
    ),
    "bảng ở màn kia vẽ ĐÚNG hình xem trước vừa chọn (cùng ngoại hình, cùng khung)",
  );
  await evalJs("window.__switchAuthView('legacy'); 0");
  await frames(5);
  // vòng vẽ: bật đi bộ (8 khung / giây) và TẮT giảm chuyển động (các ca trên bật để khung ổn định) để nếu vòng còn chạy thì sẽ vẽ liên tục
  await evalJs("localStorage.setItem('tg_reduced_motion', '0'); 0");
  await click(`${pane("login-gender")} [data-look-act="walk"]`);
  const puts = () => evalJs("window.__puts");
  const w0 = await puts();
  // chờ ĐIỀU KIỆN (số lần vẽ tăng), không chờ thời gian cố định: khung chậm thì lâu hơn nhưng vẫn tới
  const drawing = await waitUntilTrue(async () => (await puts()) > w0, 20000, 0);
  const w1 = await puts();
  check(drawing === true && w1 > w0, `đang hiện: xem trước vẽ liên tục (${w0} -> ${w1} lần)`);
  await evalJs("document.getElementById('login').hidden = true; 0"); // đúng việc `ui.ts` làm khi vào game
  // `IntersectionObserver` báo ẩn ở khung kế tiếp: chờ ĐIỀU KIỆN "số lần vẽ không đổi qua 15 khung liên tiếp" (vòng còn sống thì đi bộ 8 khung / giây luôn làm số này đổi => hết giờ => ĐỎ)
  const quiet = await waitUntilTrue(
    async () => {
      const a = await puts();
      await frames(15);
      return (await puts()) === a;
    },
    20000,
    0,
  );
  const g0 = await puts();
  await frames(60); // cửa sổ ÂM TÍNH đo bằng KHUNG đã vẽ: vòng còn chạy thì 60 khung (>= 0,5 giây ở 60 Hz) chắc chắn có nhiều lần vẽ
  const g1 = await puts();
  check(
    quiet === true && g1 === g0,
    `đã vào game (#login ẩn): xem trước KHÔNG vẽ nữa (${g0} -> ${g1} lần trong 60 khung)`,
  );
  await evalJs("document.getElementById('login').hidden = false; 0");
  const resumed = await waitUntilTrue(async () => (await puts()) > g1, 20000, 0);
  const g2 = await puts();
  check(resumed === true && g2 > g1, `hiện lại thì vẽ tiếp (${g1} -> ${g2})`);
  check(pageErrors === 0, `0 lỗi trang (${pageErrors})`);

  // ---------------- 3. Thiếu gói ----------------
  console.log("\n--- 3. cờ BẬT + THIẾU gói ---");
  serve = [];
  await load("avatar=lop&debug=1");
  const noteShown = await waitUntilTrue(async () => (await probe()).noteShown === true, 15000, 300);
  check(noteShown, "hiện chữ 'Chưa có hình xem trước' sau vài giây");
  p = await probe();
  check(p.opaque === 0, "canvas trống (không vẽ rác)");
  const s0 = p.rows.find((r) => r.key === "skin").value;
  await click(opt("login-gender", "skin", 1));
  p = await probe();
  check(
    p.rows.find((r) => r.key === "skin").value !== s0 && typeof p.pending === "string",
    "thiếu gói mà nút chọn VẪN đổi chữ và vẫn lưu",
  );
  await shot("tao-nv-3-thieu-goi.png");
  check(pageErrors === 0, `0 lỗi trang (${pageErrors})`);

  // ---------------- 3b. Chỉ thiếu gói bản 2: xem thử lùi về bản 1 ----------------
  console.log("\n--- 3b. chỉ thiếu gói hình bản 2 ---");
  serve = ["avatar"];
  await load("avatar=lop&debug=1");
  check(await settled(), "vẫn có hình (gói bản 1)");
  check(askedPacks.has("avatar"), "đã xin gói bản 1");
  const cu = (await probe()).hash;

  // ---------------- 3c. Đủ gói: dáng của bản 2 ----------------
  console.log("\n--- 3c. đủ hai gói: xem thử dùng dáng mới như trong game (mục 122) ---");
  serve = ["avatar", "avatar-v2"];
  await load("avatar=lop&debug=1");
  check(
    await waitUntilTrue(
      async () => {
        const q = await probe();
        return q.opaque > 0 && q.hash !== cu;
      },
      15000,
      300,
    ),
    "hình khác hình của gói bản 1",
  );
  check(pageErrors === 0, `0 lỗi trang (${pageErrors})`);

  // ---------------- 4. Điện thoại ----------------
  for (const [w, h] of [
    [390, 844],
    [360, 640],
    [320, 568],
  ]) {
    console.log(`\n--- 4. điện thoại ${w}x${h} (chạm) ---`);
    await send("Emulation.setDeviceMetricsOverride", {
      width: w,
      height: h,
      deviceScaleFactor: 2,
      mobile: true,
    });
    await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
    await load("avatar=lop&debug=1");
    check(await settled(), "xem trước có hình");
    p = await probe();
    check(
      p.rect.x >= 0 && p.rect.x + p.rect.w <= p.vw + 0.5,
      `bảng nằm gọn ngang (x ${Math.round(p.rect.x)}, rộng ${Math.round(p.rect.w)} <= ${p.vw})`,
    );
    check(p.scrollW <= p.vw + 1, `trang không tràn ngang (${p.scrollW} <= ${p.vw})`);
    check(p.minBtn >= 40, `nút >= 40 px (nhỏ nhất ${Math.round(p.minBtn)})`);
    check(
      Math.round(p.cv.w) === 144 && Math.round(p.cv.h) === 192,
      `xem trước 3x = 144x192 (${Math.round(p.cv.w)}x${Math.round(p.cv.h)})`,
    );
    await tap(tabBtn("login-gender", "nhuom"));
    p = await probe();
    const v0 = p.rows.find((r) => r.key === "dyeA").value;
    await tap(opt("login-gender", "dyeA", 1));
    p = await probe();
    check(p.rows.find((r) => r.key === "dyeA").value !== v0, "chạm thật đổi màu nhuộm");
    // cuộn thẻ đăng nhập (khung cuộn) xuống hết: xem trước DÍNH đầu thẻ nên vẫn nằm trong thẻ, trên mọi lưới chọn
    await evalJs("document.getElementById('login').scrollTop = 99999; 0");
    await frames(4);
    const stuck = await probe();
    check(
      stuck.cv.y >= stuck.login.y - 2 &&
        stuck.cv.y + stuck.cv.h <= stuck.login.y + stuck.login.h + 2,
      `cuộn hết thẻ: xem trước vẫn dính trong khung nhìn (y ${Math.round(stuck.cv.y)}, thẻ ${Math.round(stuck.login.y)}..${Math.round(stuck.login.y + stuck.login.h)})`,
    );
    await evalJs("document.getElementById('login').scrollTop = 0; 0");
    await shot(`tao-nv-4-${w}x${h}.png`);
    await evalJs("document.getElementById('login').scrollTop = 99999; 0");
    await frames(4);
    await shot(`tao-nv-4-${w}x${h}-cuon.png`);
    await evalJs("document.getElementById('login').scrollTop = 0; 0");
    check(pageErrors === 0, `0 lỗi trang (${pageErrors})`);
  }
  console.log(failures === 0 ? "\nXANH" : `\nĐỎ: ${failures} ca`);
} catch (err) {
  console.error("LỖI:", err?.message ?? err);
  failures++;
} finally {
  if (launched) await launched.close();
}
process.exit(failures === 0 ? 0 : 1);
