/* global console, process */
// Cổng kiểm cử chỉ KÉO ĐỂ ĐÓNG TẤM (M5.1 #326, docs/THIET_KE_GIAO_DIEN_DO_HOA.md mục 4.2 điều 5; client/src/gfx/sheet-swipe.ts) trong Chrome thật,
// bằng cảm ứng thật qua CDP (`Input.dispatchTouchEvent`): trên điện thoại vuốt TIÊU ĐỀ tấm xuống (dọc) / sang phải (ngang) thì tấm theo ngón tay,
// thả đủ xa hoặc vuốt nhanh thì đóng, thả sớm thì trả về; vuốt ngược chiều / sai trục / ở thân tấm thì không đóng; máy tính bảng không có cử chỉ này;
// Giảm chuyển động thì đóng ngay. Phục vụ `client/dist` bằng máy chủ tĩnh của script (nightly #1458, lô 26: không còn dựng Vite): chạy `npm run build -w client` trước;
// chế độ mock (?duel=mock&debug=1), KHÔNG cần server.
//   node client/scripts/check-sheet-swipe.mjs [--slow-frame <ms>]
// Chờ THEO ĐIỀU KIỆN (không `sleep` cố định): mở tấm thì chờ tấm hiện và hết hoạt ảnh (`getAnimations()` rỗng); sau khi thả thì chờ tới khi tấm ĐÃ ĐÓNG hoặc ĐÃ TRẢ VỀ (kiểu inline dọn xong);
// ca PHỦ ĐỊNH (vuốt ngược chiều / sai trục / ở thân tấm / máy tính bảng: tấm phải đứng yên) chờ `quiet()` = tối thiểu 2 x (ANIM_MS + 30 ms) của `sheet-swipe.ts` theo giờ trang VÀ vài khung hình
// (hành vi sai sẽ hiện trong cửa sổ đó: đóng muộn nhất sau ANIM_MS + 30 ms); `--slow-frame <ms>` (hoặc `TG_SLOW_FRAME_MS`) giả lập runner khung chậm.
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
  launched = await launchChrome({ name: "sheet-swipe", extraArgs: [] });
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
  /**
   * Cửa sổ "YÊN LẶNG" cho kiểm PHỦ ĐỊNH (tấm phải đứng yên): hành vi sai sẽ lộ ra trong `QUIET_MS` giờ trang (thả tay đặt hẹn giờ đóng / trả về sau `ANIM_MS + 30` = 210 ms trong
   * `sheet-swipe.ts`) VÀ ít nhất `QUIET_FRAMES` khung hình (ở khung chậm giờ trang trôi nhiều hơn số khung); chờ cả hai, không đoán bằng `sleep`.
   */
  const QUIET_MS = 450;
  const QUIET_FRAMES = 5;
  const quiet = () =>
    evalJs(`new Promise((r) => { const t0 = performance.now(); let n = 0;
      const f = () => { n++; if (performance.now() - t0 >= ${QUIET_MS} && n >= ${QUIET_FRAMES}) r(1); else requestAnimationFrame(f); };
      requestAnimationFrame(f); })`);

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
  await send("Page.navigate", { url: `${BASE_URL}/?avatar=cu&duel=mock&debug=1&crowd=6&social=1` });
  check(
    await until(
      () => evalJs("Boolean(window.__scene && window.__scene.me && window.__scene.me())"),
      60000,
    ),
    "cảnh mock sẵn sàng",
  );
  await frames(10);

  await evalJs("window.__scene.syncNpcs = () => {};0");
  await evalJs(
    "document.querySelectorAll('.duel-mock-badge,.dungeon-mock-badge').forEach((e) => e.remove());0",
  );
  const PANELS = [
    ["inv-modal", "toggleInventory"],
    ["char-modal", "toggleCharModal"],
    ["settings-modal", "toggleSettingsModal"],
    ["map-modal", "toggleMapModal"],
    ["quest-modal", "toggleQuestModal"],
    ["shop-modal", "toggleShopModal"],
    ["forge-modal", "toggleForgeModal"],
    ["sect-modal", "toggleSectModal"],
    ["social-modal", "toggleSocialModal"], // M9 (cờ `?social=1` ở địa chỉ trang)
  ];
  const VPS = [
    { name: "390x844", w: 390, h: 844, form: "phone", orient: "portrait", panels: PANELS },
    { name: "844x390", w: 844, h: 390, form: "phone", orient: "landscape", panels: PANELS },
    { name: "568x320", w: 568, h: 320, form: "phone", orient: "landscape", panels: PANELS },
    {
      name: "360x640",
      w: 360,
      h: 640,
      form: "phone",
      orient: "portrait",
      panels: PANELS.slice(0, 2),
    },
    {
      name: "768x1024",
      w: 768,
      h: 1024,
      form: "tablet",
      orient: "portrait",
      panels: PANELS.slice(0, 2),
    },
  ];
  // Thời gian ẢO (timestamp của sự kiện cảm ứng do script đặt, giây): vận tốc vuốt tất định, không phụ thuộc độ trễ CDP
  let vt = Date.now() / 1000;
  const touch = (type, x, y) =>
    send("Input.dispatchTouchEvent", {
      type,
      touchPoints: type === "touchEnd" ? [] : [{ x, y }],
      timestamp: vt,
    });
  /** Vuốt từ (x, y) với các bước (dx, dy) cách nhau `gap` ms (thời gian ảo); `beforeEnd` chạy khi ngón còn trên màn hình. */
  // Số bước ÍT (mỗi bước là một vòng CDP chờ trang xử lý; ở runner CI khung chậm một bước ~100-200 ms) nhưng GIỮ NGUYÊN TỐC ĐỘ px / ms của bản cũ (bước dài hơn x gap dài hơn),
  // nên vận tốc tính từ thời gian ẢO của sự kiện (cửa sổ 120 ms) không đổi; ca 'vuốt nhanh' (flick) giữ nguyên 5 bước cách 10 ms.
  const swipe = async (x, y, steps, gap, beforeEnd) => {
    vt += 0.5; // tách khỏi cử chỉ trước
    await touch("touchStart", x, y);
    let cx = x;
    let cy = y;
    for (const [dx, dy] of steps) {
      cx += dx;
      cy += dy;
      vt += gap / 1000;
      await touch("touchMove", cx, cy);
    }
    if (beforeEnd) await beforeEnd();
    vt += 0.001;
    await touch("touchEnd", cx, cy);
  };
  const repeat = (n, dx, dy) => Array.from({ length: n }, () => [dx / n, dy / n]);
  const state = (id) =>
    evalJs(`(() => {
      const el = document.getElementById(${JSON.stringify(id)});
      const r = el.getBoundingClientRect();
      return JSON.stringify({ hidden: el.hidden, transform: el.style.transform, animation: el.style.animation, transition: el.style.transition,
        top: r.top, left: r.left, right: r.right, w: r.width, h: r.height, iw: innerWidth });
    })()`).then(JSON.parse);
  const headPoint = (id) =>
    evalJs(`(() => {
      const r = document.getElementById(${JSON.stringify(id)}).querySelector(":scope > .inv-head").getBoundingClientRect();
      return JSON.stringify({ x: r.x + 40, y: r.y + r.height / 2, w: r.width, h: r.height });
    })()`).then(JSON.parse);
  /** Mở / đóng tấm `id` bằng `window.__ui.<toggle>`; chờ tấm HIỆN và hết hoạt ảnh trượt vào (mở) hoặc ĐÃ ẨN (đóng) */
  const open = async (id, toggle, on) => {
    await evalJs(`window.__ui.${toggle}(${on});0`);
    await until(() =>
      evalJs(
        on
          ? `(() => { const el = document.getElementById(${JSON.stringify(id)}); return !el.hidden && el.getAnimations().length === 0; })()`
          : `document.getElementById(${JSON.stringify(id)}).hidden`,
      ),
    );
  };
  /** Chờ tấm `id` ĐÃ ĐÓNG hoặc ĐÃ TRẢ VỀ sau khi thả (kiểu inline `transform` / `transition` đã dọn) */
  const settled = (id) =>
    until(() =>
      evalJs(
        `(() => { const el = document.getElementById(${JSON.stringify(id)}); return el.hidden || (el.style.transform === "" && el.style.transition === ""); })()`,
      ),
    );
  /** Mép tấm ở đúng chỗ (chưa dịch): dọc top = 0; ngang sát cạnh phải. */
  const atRest = (s, orient) =>
    orient === "portrait" ? Math.abs(s.top) < 1 : Math.abs(s.right - s.iw) < 1;
  const shift = (s, rest, orient) =>
    orient === "portrait" ? s.top - rest.top : s.left - rest.left;

  for (const vp of VPS) {
    console.log(`\n=== ${vp.name} (${vp.form}/${vp.orient}) ===`);
    await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
    await send("Emulation.setDeviceMetricsOverride", {
      width: vp.w,
      height: vp.h,
      deviceScaleFactor: 1,
      mobile: true,
    });
    await until(
      async () =>
        (await evalJs(
          "document.documentElement.dataset.form + '/' + document.documentElement.dataset.orient",
        )) === `${vp.form}/${vp.orient}`,
    );
    const dd = await evalJs(
      "document.documentElement.dataset.form + '/' + document.documentElement.dataset.orient",
    );
    check(dd === `${vp.form}/${vp.orient}`, `display.ts phân loại ${vp.form}/${vp.orient} (${dd})`);
    const dir = vp.orient === "portrait" ? [0, 1] : [1, 0]; // chiều đóng
    const cross = vp.orient === "portrait" ? [1, 0] : [0, 1];
    for (const [id, toggle] of vp.panels) {
      await open(id, toggle, true);
      const rest = await state(id);
      const hp = await headPoint(id);
      const size = vp.orient === "portrait" ? rest.h : rest.w;
      const tag = `${vp.name} ${id}`;
      // Tấm KHÔNG được tự cuộn lúc mở (`focusModal` dùng preventScroll): trên điện thoại tấm cao hơn màn hình và nút đóng nằm giữa / cuối nội dung, `focus()`
      // mặc định kéo cuộn tới nút (Cài đặt mở ở scrollTop 426) làm tiêu đề trôi khỏi màn hình, cử chỉ kéo-để-đóng với tay không tới (28 mục đỏ trên main, lượt 448)
      check(
        hp.y > 0 && hp.y < vp.h,
        `${tag}: tiêu đề tấm nằm trong màn hình lúc mở, tấm không tự cuộn (tâm tiêu đề y=${Math.round(hp.y)} / ${vp.h})`,
      );
      if (vp.form !== "phone") {
        // Máy tính bảng: cửa sổ nổi, không có cử chỉ kéo để đóng. Ép `touch-action: none` ở tiêu đề để trình duyệt không tự huỷ cử chỉ:
        // chỉ còn chốt `data-form === "phone"` trong JS đứng giữa cú vuốt và việc đóng tấm
        await evalJs(
          `document.getElementById(${JSON.stringify(id)}).querySelector(":scope > .inv-head").style.touchAction = "none";0`,
        );
        await swipe(hp.x, hp.y, repeat(4, 0, 300), 50);
        await quiet();
        const s = await state(id);
        check(
          !s.hidden && s.transform === "",
          `${tag}: máy tính bảng, vuốt tiêu đề KHÔNG đóng / không dịch tấm`,
        );
        await open(id, toggle, false);
        continue;
      }
      check(Math.abs(rest.top) < 1 || vp.orient === "landscape", `${tag}: tấm mở ở chỗ nghỉ`);
      // A. Vuốt ngắn: tấm theo ngón tay rồi trả về
      let mid = null;
      await swipe(hp.x, hp.y, repeat(4, dir[0] * 40, dir[1] * 40), 60, async () => {
        await frames(3); // chờ khung hình xử lý nốt sự kiện di chuyển cuối
        mid = await state(id);
      });
      const dMid = shift(mid, rest, vp.orient);
      check(
        Math.abs(dMid - 40) <= 3,
        `${tag}: tấm theo ngón tay khi vuốt (dịch ${dMid.toFixed(1)} / 40 px)`,
      );
      await settled(id); // thả sớm: trả về, kiểu inline dọn xong
      let s = await state(id);
      check(
        !s.hidden &&
          s.transform === "" &&
          s.animation === "" &&
          s.transition === "" &&
          atRest(s, vp.orient),
        `${tag}: thả sớm (40 px, chậm) thì trả về, dọn kiểu inline`,
      );
      // D. Ngược chiều đóng: đứng yên
      // Đo cả LÚC NGÓN CÒN TRÊN MÀN HÌNH: hai lớp chặn ngược chiều (`swipeIntent` đòi `main > 0`, `dragOffset` kẹp về 0) dư nhau nên bỏ riêng từng lớp không đổi kết quả cuối; bỏ CẢ HAI
      // thì tấm bị kéo NGƯỢC rồi mới bật về, chỉ thấy được khi đo giữa cú vuốt (trạng thái cuối sau khi thả vẫn "đứng yên").
      let midRev = null;
      await swipe(hp.x, hp.y, repeat(4, -dir[0] * 20 + dir[0] * 0, -dir[1] * 20), 40, async () => {
        await frames(3);
        midRev = await state(id);
      });
      const dRev = shift(midRev, rest, vp.orient);
      check(
        Math.abs(dRev) < 1,
        `${tag}: vuốt ngược chiều đóng: tấm KHÔNG dịch theo ngón tay khi ngón còn trên màn hình (dịch ${dRev.toFixed(1)} px)`,
      );
      await quiet();
      s = await state(id);
      check(!s.hidden && s.transform === "", `${tag}: vuốt ngược chiều đóng thì tấm đứng yên`);
      // E. Sai trục (vuốt ngang trên tấm dọc, dọc trên ngăn kéo ngang)
      await swipe(hp.x, hp.y, repeat(4, cross[0] * 20, cross[1] * 20), 40);
      await quiet();
      s = await state(id);
      check(!s.hidden && s.transform === "", `${tag}: vuốt sai trục thì tấm đứng yên`);
      // F. Vuốt ở THÂN tấm (không phải tiêu đề): không đóng
      const bodyY = vp.orient === "portrait" ? rest.h * 0.45 : rest.h * 0.45;
      const bodyX = vp.orient === "portrait" ? rest.w * 0.5 : rest.left + rest.w * 0.5;
      await swipe(bodyX, bodyY, repeat(4, dir[0] * 0.4 * size, dir[1] * 0.4 * size), 50);
      await quiet();
      s = await state(id);
      check(
        !s.hidden && s.transform === "",
        `${tag}: vuốt ở thân tấm (0,4 x kích thước) KHÔNG đóng`,
      );
      // C. Vuốt nhanh (flick) ngắn: đóng
      await swipe(hp.x, hp.y, repeat(5, dir[0] * 70, dir[1] * 70), 10);
      await until(async () => (await state(id)).hidden);
      s = await state(id);
      check(
        s.hidden && s.transform === "" && s.transition === "",
        `${tag}: vuốt nhanh 70 px đóng tấm, dọn kiểu inline`,
      );
      // Mở lại: animation trượt vào còn nguyên (kiểu inline đã dọn)
      await open(id, toggle, true);
      s = await state(id);
      check(
        !s.hidden && s.transform === "" && atRest(s, vp.orient),
        `${tag}: mở lại bình thường sau khi đóng bằng cử chỉ`,
      );
      // B. Vuốt chậm nhưng đủ xa (0,45 x kích thước): đóng
      await swipe(hp.x, hp.y, repeat(6, dir[0] * 0.45 * size, dir[1] * 0.45 * size), 60);
      await settled(id);
      s = await state(id);
      check(s.hidden, `${tag}: vuốt chậm qua 30 % kích thước đóng tấm`);
      if (!s.hidden) await open(id, toggle, false);

      // D. Ngưỡng 30 % (SWIPE_CLOSE_FRAC) phải tách bạch với vuốt nhanh (flick): hai ca dưới đều đi RẤT CHẬM
      // (20 bước cách 40 ms, ~0,2-0,4 px/ms, dưới SWIPE_FLICK_V = 0,6) nên chỉ ngưỡng quãng đường quyết định.
      // (Ca "vuốt chậm" phía trên thật ra ~1 px/ms nên đóng nhờ flick, không chứng minh được ngưỡng.)
      await open(id, toggle, true);
      await swipe(hp.x, hp.y, repeat(8, dir[0] * 0.2 * size, dir[1] * 0.2 * size), 100);
      await settled(id);
      s = await state(id);
      check(
        !s.hidden && s.transform === "" && s.transition === "" && atRest(s, vp.orient),
        `${tag}: thả CHẬM ở 20 % kích thước thì trả về (không đóng), dọn kiểu inline`,
      );
      await swipe(hp.x, hp.y, repeat(8, dir[0] * 0.4 * size, dir[1] * 0.4 * size), 100);
      await settled(id);
      s = await state(id);
      check(
        s.hidden,
        `${tag}: thả CHẬM ở 40 % kích thước thì đóng (đủ ngưỡng 30 %, không phải flick)`,
      );
      if (!s.hidden) await open(id, toggle, false);
    }
    if (vp.name === "390x844") {
      // Giảm chuyển động: đóng ngay, không trượt
      await evalJs('document.documentElement.dataset.reduceMotion = "1";0');
      await open("inv-modal", "toggleInventory", true);
      const hp = await headPoint("inv-modal");
      await swipe(hp.x, hp.y, repeat(4, 0, 400), 50);
      await frames(1); // ĐÓNG NGAY: chỉ một khung (không chờ hẹn giờ trượt ANIM_MS + 30 = 210 ms)
      check(
        (await state("inv-modal")).hidden,
        "giảm chuyển động: thả xong tấm đóng ngay (không chờ trượt)",
      );
      await evalJs("delete document.documentElement.dataset.reduceMotion;0");
    }
  }
  check(pageErrors === 0, `không ngoại lệ trong trang (${pageErrors})`);
  ws.close();
} catch (err) {
  console.error(err);
  failures++;
} finally {
  await launched?.close();
  server.close();
}
console.log(failures ? `\n${failures} khẳng định SAI` : "\nTất cả khẳng định đúng");
process.exit(failures ? 1 : 0);
