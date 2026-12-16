/* global console, process, Buffer, URL */
// Kiểm bảng chọn NGOẠI HÌNH ở màn tạo nhân vật (#2000 L2' lát 2) trong Chrome thật: xem trước ghép bằng bộ ghép lớp của game, các hàng chọn, đổi giới, lưu `tg.pendingLook`.
// Gói hình L0 (`docs/art/ngoai-hinh/l0/48x64`, KHÔNG nằm trong `client/public`) được phục vụ qua CDP `Fetch` cho các đường dẫn `/assets/avatar/...`; không có gói thì chạy ca "thiếu gói".
//   1. Cờ TẮT (không `?avatar=lop`): màn KHÔNG đổi gì (không có bảng, không tải gói hình).
//   2. Cờ BẬT + có gói (máy tính, giảm chuyển động để khung ổn định): bảng có mặt ở cả hai màn (chế độ cũ, tạo đạo hiệu); canvas có hình; bước lựa chọn đổi chữ + hình + ghi `tg.pendingLook`, quay về
//      mặc định thì xoá khoá; xoay bốn hướng đổi hình và vòng lại đúng hình cũ; Đi bộ / Đứng yên; đổi sang Nữ vẽ lại các hàng + hình và khoá nhất quán; 0 lỗi trang.
//   3. Cờ BẬT + THIẾU gói: chữ "Chưa có hình xem trước" hiện sau vài giây, các nút chọn VẪN dùng được và vẫn lưu.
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
import { slowFrameMs, slowFrameSource } from "./slow-frame.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const ART_DIR = path.resolve(here, "../../docs/art/ngoai-hinh/l0/48x64");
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
  let servePack = true;
  let packRequests = 0;
  ws.onmessage = (e) => {
    const msg = JSON.parse(e.data);
    if (msg.method === "Runtime.exceptionThrown") pageErrors++;
    if (msg.method === "Fetch.requestPaused") {
      const { requestId, request } = msg.params;
      const m = /\/assets\/avatar\/48x64\/([A-Za-z0-9._-]+)$/.exec(new URL(request.url).pathname);
      packRequests++;
      const file = m ? path.join(ART_DIR, m[1]) : "";
      if (servePack && m && fs.existsSync(file)) {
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
  /** Chờ `n` khung hình ĐÃ VẼ trong trang (không phải thời gian tường: khung chậm / `--slow-frame` vẫn đủ n khung). */
  const frames = (n) =>
    evalJs(
      `new Promise((r) => { let k = ${n}; const f = () => (--k <= 0 ? r(1) : requestAnimationFrame(f)); requestAnimationFrame(f); })`,
    );
  await send("Runtime.enable");
  await send("Page.enable");
  // Gói đã build có service worker (`sw.js`): bỏ qua để mọi yêu cầu đi qua mạng (Fetch.* thấy được) như nhau ở mọi lượt chạy
  await send("Network.enable");
  await send("Network.setBypassServiceWorker", { bypass: true });
  await send("Fetch.enable", { patterns: [{ urlPattern: "*/assets/avatar/*" }] });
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
    await send("Page.navigate", { url: `${BASE_URL}/?${query}` });
    const ready = await waitUntilTrue(
      () =>
        evalJs(
          "Boolean(!window.__isOldPage && window.__switchAuthView && document.getElementById('login-gender'))",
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
      const rows = [...root.querySelectorAll('.look-row')].map((r) => ({ key: r.dataset.lookKey, value: r.querySelector('output').textContent }));
      const r = root.getBoundingClientRect();
      const btn = [...root.querySelectorAll('button')].map((b) => { const q = b.getBoundingClientRect(); return { w: q.width, h: q.height }; });
      const note = root.querySelector('.look-preview-note');
      return {
        present: true, opaque, hash, rows, rect: { x: r.x, w: r.width }, vw: innerWidth, scrollW: document.documentElement.scrollWidth,
        minBtn: btn.length ? Math.min(...btn.map((b) => Math.min(b.w, b.h))) : 0,
        noteShown: note ? !note.hidden : null,
        pending: localStorage.getItem('tg.pendingLook'),
        walk: root.querySelector('[data-look-act="walk"]').getAttribute('aria-pressed'),
        walkText: root.querySelector('[data-look-act="walk"]').textContent,
        rowsInDom: root.querySelector('.look-rows') ? true : false,
      };
    })()`);
  /** Tâm của phần tử sau khi cuộn vào giữa màn, ĐỨNG YÊN qua vài khung và điểm giữa trúng đúng nó (chạm theo toạ độ đo một lần dễ trượt khi bố cục còn dịch). */
  const centre = async (selector) => {
    const sel = JSON.stringify(selector);
    const rectJs = `(() => { const b = document.querySelector(${sel}); if (!b) return null; b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`;
    let last = null;
    await waitUntilTrue(
      async () => {
        const c = await J(rectJs);
        await frames(3);
        const same = c && last && c.x === last.x && c.y === last.y;
        last = c;
        if (!same) return false;
        return evalJs(
          `(() => { const b = document.querySelector(${sel}); const e = document.elementFromPoint(${c.x}, ${c.y}); return Boolean(e) && (e === b || b.contains(e)); })()`,
        );
      },
      10000,
      0,
    );
    return J(rectJs);
  };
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
  const rowBtn = (gid, key, dir) =>
    `${pane(gid)} [data-look-key="${key}"] [data-look-step="${dir}"]`;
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
  servePack = true;
  await load("debug=1");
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
  check(await settled(), "xem trước vẽ ra hình (có điểm ảnh đặc)");
  let p = await probe();
  const keys = p.rows.map((r) => r.key);
  check(keys.includes("skin") && keys.includes("dyeA"), `các hàng chọn: ${keys.join(", ")}`);
  check(p.pending === null, "chưa chọn gì: KHÔNG có tg.pendingLook (máy chủ dùng bộ khởi đầu)");
  check(p.minBtn >= 40, `mọi nút >= 40 px (nhỏ nhất ${Math.round(p.minBtn)})`);
  await shot("tao-nv-1-mac-dinh.png");
  const h0 = p.hash;
  const skin0 = p.rows.find((r) => r.key === "skin").value;

  await click(rowBtn("login-gender", "skin", 1));
  p = await probe();
  const skin1 = p.rows.find((r) => r.key === "skin").value;
  check(skin1 !== skin0, `bước tông da đổi chữ (${skin0} -> ${skin1})`);
  check(p.hash !== h0 && p.opaque > 50, "hình xem trước đổi theo tông da");
  check(typeof p.pending === "string" && p.pending.length > 0, `ghi tg.pendingLook (${p.pending})`);
  await click(rowBtn("login-gender", "skin", -1));
  p = await probe();
  check(
    p.rows.find((r) => r.key === "skin").value === skin0 && p.hash === h0,
    "lùi về mặc định: chữ và hình trở lại",
  );
  check(p.pending === null, "quay về bộ khởi đầu thì XOÁ tg.pendingLook");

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
  await click(rowBtn("login-gender", "skin", 1));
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

  // ---------------- 2b. Vào game: vòng vẽ xem trước dừng; hai bảng đồng bộ ----------------
  console.log("\n--- 2b. vào game (ẩn #login) + đồng bộ hai bảng ---");
  await load("avatar=lop&debug=1");
  check(await settled(), "xem trước có hình");
  // bảng ở màn tạo đạo hiệu đổi trước, bảng ở màn chế độ cũ phải hiện ĐÚNG lựa chọn đó khi chuyển màn
  await evalJs("window.__switchAuthView('character'); 0");
  await frames(5);
  const charSkin0 = (await probe("auth-char-gender")).rows.find((r) => r.key === "skin").value;
  await click(rowBtn("auth-char-gender", "skin", 1));
  const charSkin1 = (await probe("auth-char-gender")).rows.find((r) => r.key === "skin").value;
  check(charSkin1 !== charSkin0, `chọn ở màn tạo đạo hiệu (${charSkin0} -> ${charSkin1})`);
  await evalJs("window.__switchAuthView('legacy'); 0");
  await frames(5);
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
  await click(rowBtn("login-gender", "dyeA", 1));
  const legacyDye = (await probe("login-gender")).rows.find((r) => r.key === "dyeA").value;
  const legacyHash = (await probe("login-gender")).hash;
  await evalJs("window.__switchAuthView('character'); 0");
  await frames(5);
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
  servePack = false;
  await load("avatar=lop&debug=1");
  const noteShown = await waitUntilTrue(async () => (await probe()).noteShown === true, 15000, 300);
  check(noteShown, "hiện chữ 'Chưa có hình xem trước' sau vài giây");
  p = await probe();
  check(p.opaque === 0, "canvas trống (không vẽ rác)");
  const s0 = p.rows.find((r) => r.key === "skin").value;
  await click(rowBtn("login-gender", "skin", 1));
  p = await probe();
  check(
    p.rows.find((r) => r.key === "skin").value !== s0 && typeof p.pending === "string",
    "thiếu gói mà nút chọn VẪN đổi chữ và vẫn lưu",
  );
  await shot("tao-nv-3-thieu-goi.png");
  check(pageErrors === 0, `0 lỗi trang (${pageErrors})`);

  // ---------------- 4. Điện thoại ----------------
  servePack = true;
  for (const [w, h] of [
    [390, 844],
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
    const v0 = p.rows.find((r) => r.key === "dyeA").value;
    await tap(rowBtn("login-gender", "dyeA", 1));
    p = await probe();
    check(p.rows.find((r) => r.key === "dyeA").value !== v0, "chạm thật đổi màu nhuộm");
    await shot(`tao-nv-4-${w}x${h}.png`);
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
