/* global console, process, Buffer */
// Kiểm hộp thoại Thợ Tóc (#2000 L5 phần 3 lát 2) trong Chrome thật (phòng giả `?skills=mock&debug=1&avatar=lop`). `COSMETIC_NPCS` rỗng tới khi E thêm NPC thật, nên script mở hộp qua
// `window.__mockSalon.open({ owned, free, fee, coin })` (gửi tin `wardrobe` mẫu + ví đúng đường tin của cảnh rồi `ui.openSalon("tho_toc")`) và đặt bảng ngoại trang MẪU bằng `__mockSalon.useTable`.
// Máy chủ giả: đoạn bọc `room.send` ghi lại mọi tin (`window.__sent`); KHÔNG đáp (hộp đóng ngay sau khi gửi, máy chủ thật đáp bằng toast + `wardrobe` + `Player.look`).
//   Máy tính (chuột + bàn phím): hộp mở, tiêu điểm nằm trong, năm hàng chọn (da, mặt, màu mắt, tóc, màu tóc; da từ #2658); chưa đổi gì thì nút KHOÁ và nói giá lần đầu; bấm › / ‹ đổi chữ rồi đổi lại thì nút khoá lại;
//   mặt bán chưa có KHÔNG nằm trong vòng chọn, tin `wardrobe` mới (đã mua) thì hộp đang mở vẽ lại và mặt đó vào vòng; hết lần miễn phí + thiếu Linh thạch thì nút khoá kèm lý do và bấm (kể cả gỡ `disabled`) KHÔNG gửi gì,
//   đủ ví thì nút ghi giá; bấm Đổi gửi ĐÚNG một `lookSalon { npcId, look }` (ô ngoài Thợ Tóc giữ nguyên, ô chọn đúng) rồi hộp đóng; Esc / ✕ đóng mà không gửi gì.
//   Điện thoại (390x844, 320x568, chạm thật): hộp nằm gọn trong màn, mọi nút >= 40 px, chạm › đổi, chạm Đổi gửi tin.
//   npm run e2e:salon -w server   (hoặc: node client/scripts/check-salon.mjs [--url <client đang chạy sẵn>] [--shots <thư mục ảnh>] [--slow-frame <ms>] [--slow-network <ms>])
//   `--slow-network <ms>`: thêm độ trễ <ms> cho MỌI yêu cầu mạng (kéo dài `preload` của cảnh như runner CI chậm) để tái hiện lỗi "mở hộp trước khi cảnh chạy xong" (xem `load`).
//   Phục vụ `client/dist` bằng máy chủ tĩnh của chính script (`dist-url.mjs`): chạy `npm run build -w client` trước (hoặc truyền --url). Đã nối nightly (`e2e:all`).
import fs from "node:fs";
import path from "node:path";
import WebSocket from "ws";
import { resolveDistUrl } from "./dist-url.mjs";
import { launchChrome } from "./chrome-launch.mjs";
import { waitUntilTrue } from "./chrome-wait.mjs";
import { makeCentre, makeFrames, makeSettle } from "./chrome-frames.mjs";
import { slowFrameMs, slowFrameSource } from "./slow-frame.mjs";

const argOf = (name, dflt) => {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : dflt;
};
const BASE_URL = await resolveDistUrl(argOf("--url", ""));
const SHOTS = argOf("--shots", "");
const SLOW_NETWORK_MS = Number(argOf("--slow-network", "0")) || 0;
const MOUSE_FLAGS = [
  "--blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4",
];
let failures = 0;
const check = (ok, msg) => {
  console.log(`  ${ok ? "✓" : "✗"} ${msg}`);
  if (!ok) failures++;
};

/** Bảng mẫu: hai mặt + một mặt BÁN (chưa có thì không được chọn), hai kiểu tóc khởi đầu, một y phục khởi đầu (ô ngoài Thợ Tóc). */
const d = (id, slot, code, name, source) => ({
  id,
  slot,
  code,
  name,
  desc: `Mô tả ${name}.`,
  for: "chung",
  source,
});
const TABLE = [
  d("s_face1", "face", 1, "Mặt thử một", { kind: "start" }),
  d("s_face2", "face", 2, "Mặt thử hai", { kind: "start" }),
  d("s_face_ban", "face", 3, "Mặt bán", { kind: "shop", price: 500 }),
  d("s_hair1", "hair", 1, "Tóc thử một", { kind: "start" }),
  d("s_hair2", "hair", 2, "Tóc thử hai", { kind: "start" }),
  d("s_outfit1", "outfit", 1, "Y phục thử", { kind: "start" }),
];

let launched = null;
try {
  launched = await launchChrome({ name: "salon", extraArgs: MOUSE_FLAGS });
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
  const frames = makeFrames(evalJs); // chờ n khung ĐÃ VẼ (chrome-frames.mjs)
  const centre = makeCentre({ J, evalJs, frames }); // tâm phần tử đứng yên + trúng điểm giữa (chrome-frames.mjs)
  const settleModal = makeSettle({ evalJs, frames }); // tấm trượt đã hiện và đứng yên qua vài KHUNG (chrome-frames.mjs)
  await send("Runtime.enable");
  await send("Page.enable");
  // Gói đã build có service worker: bỏ qua để mọi yêu cầu (chunk nạp lười `ui-panels`) đi thẳng tới máy chủ tĩnh của script
  await send("Network.enable");
  await send("Network.setBypassServiceWorker", { bypass: true });
  await send("Page.addScriptToEvaluateOnNewDocument", {
    source:
      "try{localStorage.setItem('tg_newbie_guide_dismissed','1');localStorage.setItem('tg_quality','high');localStorage.setItem('tg_reduced_motion','0');}catch(e){}" +
      slowFrameSource(slowFrameMs()),
  });
  const load = async () => {
    if (SLOW_NETWORK_MS > 0)
      await send("Network.emulateNetworkConditions", {
        offline: false,
        latency: SLOW_NETWORK_MS,
        downloadThroughput: 4 * 1024 * 1024,
        uploadThroughput: 4 * 1024 * 1024,
      });
    await evalJs("window.__isOldPage = true; 0");
    await send("Page.navigate", { url: `${BASE_URL}/?skills=mock&n=4&realm=4&debug=1&avatar=lop` });
    const ready = await waitUntilTrue(
      () =>
        evalJs(
          // `__scene.me()` đúng ngay lúc cảnh còn `preload()` (phòng giả có sẵn state), TRƯỚC `create()` nơi `ui.init` chạy: mở hộp lúc đó thì `salon.init` bị bỏ qua (`panelBindTap` còn null),
          // hộp hiện mà KHÔNG có hàng nào và không bao giờ vẽ lại (nightly 25/12 đỏ cả hai lần ở runner chậm). Nên chờ cảnh đang chạy (`sys.isActive()`: sau `create`).
          "Boolean(!window.__isOldPage && window.__ui && window.__scene && window.__scene.sys && window.__scene.sys.isActive() && window.__scene.me && window.__scene.me() && window.__mockSalon)",
        ),
      60000,
      300,
    );
    if (!ready) throw new Error("cảnh mock không sẵn sàng sau 60 s");
    const settled = await waitUntilTrue(
      () =>
        evalJs(
          `document.fonts.status === "loaded" && Boolean(document.documentElement.dataset.input)`,
        ),
      30000,
      100,
    );
    if (!settled) throw new Error("phông chưa tải xong sau 30 s");
    // Máy chủ giả: bọc `room.send` để ghi lại mọi tin
    await evalJs(
      `window.__sent = []; { const r = window.__scene.room; const orig = r.send; r.send = (t, m) => { window.__sent.push([t, m]); return orig && orig.call(r, t, m); }; } 0`,
    );
  };
  /** Mở hộp qua bơm giả (nạp lười: chờ chunk về) rồi đợi tấm trượt đứng yên. */
  const openSalon = async (o = {}) => {
    await evalJs(
      `(async () => { await window.__mockSalon.useTable(${JSON.stringify(TABLE)}); window.__mockSalon.open(${JSON.stringify(o)}); })()`,
    );
    const ok = await waitUntilTrue(
      () =>
        evalJs(
          "(() => { const m = document.getElementById('salon-modal'); return !m.hidden && m.getBoundingClientRect().height > 0 && document.querySelectorAll('#sl-rows .look-row').length > 0; })()",
        ),
      20000,
      100,
    );
    if (!ok) throw new Error("hộp Thợ Tóc không mở được");
    await settleModal("salon-modal");
  };
  const probe = () =>
    J(`(() => {
      const m = document.getElementById('salon-modal');
      const r = m.getBoundingClientRect();
      const q = (s) => [...document.querySelectorAll(s)];
      const act = document.activeElement;
      const apply = document.getElementById('sl-apply');
      return {
        open: !m.hidden, uiOpen: window.__ui.isSalonOpen(), vw: innerWidth, vh: innerHeight, rect: { x: r.x, y: r.y, w: r.width, h: r.height },
        rows: q('#sl-rows .look-row').map((row) => ({ label: row.querySelector('.look-label').textContent, value: row.querySelector('.look-value').textContent })),
        price: document.getElementById('sl-price').textContent,
        applyText: apply.textContent, applyDisabled: apply.disabled,
        minBtn: Math.min(...q('#salon-modal button').filter((b) => b.getBoundingClientRect().width > 0).map((b) => { const x = b.getBoundingClientRect(); return Math.min(x.width, x.height); })),
        inside: m.contains(act),
        onCanvas: !!act && act.tagName === 'CANVAS' && !!act.closest('#game'), activeTag: act ? act.tagName : null,
        status: document.getElementById('sl-status').textContent,
        sent: window.__sent.filter((s) => s[0] === 'lookSalon').map((s) => s[1]),
        sentOther: window.__sent.filter((s) => s[0] !== 'lookSalon').length,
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
  const KEYS = { Enter: 13, Escape: 27 };
  const key = async (k) => {
    await send("Input.dispatchKeyEvent", {
      type: "keyDown",
      key: k,
      code: k,
      windowsVirtualKeyCode: KEYS[k] ?? 0,
      ...(k === "Enter" ? { text: "\r" } : {}),
    });
    await send("Input.dispatchKeyEvent", {
      type: "keyUp",
      key: k,
      code: k,
      windowsVirtualKeyCode: KEYS[k] ?? 0,
    });
    await frames(3);
  };
  const shot = async (name) => {
    if (!SHOTS) return;
    const png = await send("Page.captureScreenshot", { format: "png" });
    fs.mkdirSync(SHOTS, { recursive: true });
    fs.writeFileSync(path.join(SHOTS, name), Buffer.from(png.result.data, "base64"));
  };
  /** Nút ‹ / › của hàng `key` (da `skin`, mặt `face`, màu mắt `eyeColor`, tóc `hair`, màu tóc `hairColor`). */
  const step = (k, dir) => `#sl-rows [data-salon-key="${k}"][data-salon-step="${dir}"]`;
  const rowOf = (p, label) => p.rows.find((r) => r.label === label);
  /** Gửi tin `wardrobe` mới (đúng đường tin của cảnh) lúc hộp đang mở. */
  const emitWardrobe = (o) =>
    evalJs(`window.__scene.room.emit('wardrobe', ${JSON.stringify(o)}); 0`);
  /** Ngoại hình KHỞI ĐẦU đã biết (LOOK_KEYS: skin, face, eyeColor, hair, hairColor, outfit, legs, boots, hat, cloak, accessory, weaponSkin, dyeA, dyeB): da 2, mặt 1, tóc 1, y phục 1, còn lại 0. */
  const LOOK0 = "2.1.0.1.0.1.0.0.0.0.0.0.0.0.0";
  const setLook = () => evalJs(`window.__scene.me().look = ${JSON.stringify(LOOK0)}; 0`);
  const setCoin = (coin) => evalJs(`window.__ui.onWallet({ coin: ${coin} }); 0`);

  // ---------------- Máy tính ----------------
  console.log("\n--- máy tính 1280x720 (chuột + bàn phím) ---");
  await send("Emulation.setDeviceMetricsOverride", {
    width: 1280,
    height: 720,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await send("Emulation.setTouchEmulationEnabled", { enabled: false });
  await load();
  await setLook();
  await openSalon({ free: true, fee: 200, coin: 0 });
  let p = await probe();
  check(p.open && p.uiOpen, "mở hộp Thợ Tóc qua `ui.openSalon`");
  check(p.inside, "tiêu điểm bàn phím nằm TRONG hộp");
  check(
    p.rows.map((r) => r.label).join() === "Tông da,Khuôn mặt,Màu mắt,Kiểu tóc,Màu tóc",
    `năm hàng chọn theo thứ tự, da đứng đầu (#2658) (${p.rows.map((r) => r.label).join()})`,
  );
  check(
    p.applyDisabled &&
      p.applyText === "Đổi diện mạo" &&
      p.price === "Lần đầu đổi diện mạo miễn phí.",
    `chưa đổi gì: nút khoá, nói giá lần đầu (${p.price})`,
  );
  await shot("salon-1-mo.png");

  const faceBefore = rowOf(p, "Khuôn mặt").value;
  const hairBefore = rowOf(p, "Kiểu tóc").value;
  await click(step("hair", 1));
  p = await probe();
  check(
    rowOf(p, "Kiểu tóc").value !== hairBefore && rowOf(p, "Khuôn mặt").value === faceBefore,
    `bấm › hàng tóc: chỉ tóc đổi ("${hairBefore}" -> "${rowOf(p, "Kiểu tóc").value}")`,
  );
  check(
    !p.applyDisabled && p.price === "Lần đầu: miễn phí.",
    `có đổi + còn lần miễn phí: nút bật, giá "miễn phí" (${p.price})`,
  );
  await click(step("hair", -1));
  p = await probe();
  check(
    rowOf(p, "Kiểu tóc").value === hairBefore && p.applyDisabled,
    "bấm ‹ đổi lại như cũ: nút khoá lại (không đổi gì thì không trả / không tiêu lần miễn phí)",
  );

  // mặt bán chưa có: không nằm trong vòng chọn (hai mục khởi đầu: bấm › hai lần là về chỗ cũ)
  await click(step("face", 1));
  await click(step("face", 1));
  p = await probe();
  check(
    rowOf(p, "Khuôn mặt").value === faceBefore,
    `mặt bán CHƯA có: vòng chọn chỉ hai mục khởi đầu (${rowOf(p, "Khuôn mặt").value})`,
  );
  // tin `wardrobe` mới (đã mua mặt bán) lúc hộp mở: hộp vẽ lại và mặt đó vào vòng (ba mục: bấm › hai lần ra mặt thứ ba)
  await emitWardrobe({ owned: ["s_face_ban"], salonFree: true, salonFee: 200 });
  await waitUntilTrue(
    () =>
      evalJs(
        `(async () => { const b = document.querySelector('${step("face", 1)}'); if (!b) return false; b.click(); b.click(); const row = [...document.querySelectorAll('#sl-rows .look-row')].find((r) => r.querySelector('.look-label').textContent === 'Khuôn mặt'); return row?.querySelector('.look-value').textContent === 'Mặt bán'; })()`,
      ),
    5000,
    100,
  );
  p = await probe();
  check(
    rowOf(p, "Khuôn mặt").value === "Mặt bán",
    `tin wardrobe mới: hộp đang mở vẽ lại, mặt đã có vào vòng chọn (${rowOf(p, "Khuôn mặt").value})`,
  );
  await emitWardrobe({ owned: [], salonFree: true, salonFee: 200 }); // gỡ kho: bản nháp giữ mặt chưa sở hữu thì bị làm sạch về hiện có
  await frames(3);
  p = await probe();
  check(
    rowOf(p, "Khuôn mặt").value !== "Mặt bán",
    `kho mất mặt đó: bản nháp bị làm sạch, không còn chọn mặt chưa sở hữu (${rowOf(p, "Khuôn mặt").value})`,
  );

  // hết lần miễn phí + thiếu ví: nút khoá kèm lý do, bấm KHÔNG gửi gì
  await emitWardrobe({ owned: [], salonFree: false, salonFee: 200 });
  await setCoin(100);
  await click(step("hair", 1));
  p = await probe();
  check(
    p.applyDisabled && p.price.startsWith("Không đủ Linh thạch: cần 200"),
    `hết lần miễn phí + ví 100: nút khoá, nói cần bao nhiêu (${p.price})`,
  );
  await evalJs("document.getElementById('sl-apply').click(); 0");
  // Rào thứ hai (trong mã, không dựa vào thuộc tính `disabled`): gỡ `disabled` bằng tay rồi bấm, báo giá `canApply` sai thì vẫn KHÔNG gửi
  await evalJs(
    "{ const b = document.getElementById('sl-apply'); b.disabled = false; b.click(); } 0",
  );
  await frames(3);
  p = await probe();
  check(
    p.sent.length === 0 && p.open,
    "bấm nút khoá (kể cả gỡ `disabled` bằng tay): KHÔNG gửi gì, hộp vẫn mở",
  );
  // đủ ví: nút ghi giá
  await setCoin(500);
  await frames(3);
  p = await probe();
  check(
    !p.applyDisabled &&
      p.applyText === "Đổi diện mạo (200 Linh thạch)" &&
      p.price.startsWith("Phí đổi: 200 Linh thạch"),
    `đủ ví 500: nút ghi giá và bật (${p.applyText} / ${p.price})`,
  );
  await shot("salon-2-tra-phi.png");

  // bấm Đổi: gửi ĐÚNG một lookSalon, ô chọn đúng, ô ngoài Thợ Tóc giữ nguyên; hộp đóng
  await click("#sl-apply");
  p = await probe();
  check(
    p.sent.length === 1 && p.sentOther === 0,
    `bấm Đổi: gửi ĐÚNG một lookSalon (${p.sent.length})`,
  );
  check(!p.open && !p.uiOpen, "gửi xong thì hộp đóng");
  const msg = p.sent[0];
  check(
    msg && msg.npcId === "tho_toc" && typeof msg.look === "string" && msg.look.length > 0,
    `tin có npcId của Thợ Tóc và chuỗi ngoại hình (${JSON.stringify(msg)})`,
  );
  if (msg) {
    // So CHẶT từng ô với bộ khởi đầu đã đặt: da (0), y phục (5) và mọi ô ngoài Thợ Tóc giữ nguyên; tóc (3) đổi từ 1 sang 2
    const sent = msg.look.split(".");
    const base = LOOK0.split(".");
    check(
      sent.length === base.length && sent.every((c, i) => i === 3 || c === base[i]),
      `chỉ ô tóc đổi, mọi ô khác (da, y phục...) giữ nguyên (${msg.look})`,
    );
    check(sent[3] === "2", `ô tóc đổi 1 -> 2 (${sent[3]})`);
  }

  // Esc và ✕ đóng mà không gửi gì
  await evalJs("window.__sent.length = 0; 0");
  await openSalon({ free: true, fee: 200, coin: 0 });
  await click(step("hair", 1));
  await key("Escape");
  p = await probe();
  check(!p.open && !p.uiOpen && p.sent.length === 0, "Esc: đóng hộp, KHÔNG gửi gì dù đã chọn dở");
  check(p.onCanvas, `Esc: focus trả về canvas game, không rơi về BODY (${p.activeTag})`);
  await openSalon({ free: true, fee: 200, coin: 0 });
  p = await probe();
  check(
    rowOf(p, "Kiểu tóc").value === hairBefore,
    `mở lại: bản nháp bắt đầu từ ngoại hình hiện có, không nhớ lần chọn dở (${rowOf(p, "Kiểu tóc").value})`,
  );
  await click("#sl-close");
  p = await probe();
  check(!p.open && !p.uiOpen && p.sent.length === 0, "bấm ✕: đóng hộp, không gửi gì");
  check(p.onCanvas, `bấm ✕: focus trả về canvas game (${p.activeTag})`);
  check(
    (await evalJs(
      "(() => { const c = document.querySelector('#game canvas'); return c.getAttribute('tabindex') === '-1' && getComputedStyle(c).outlineStyle === 'none'; })()",
    )) === true,
    "canvas game: tabindex=-1 (không vào vòng Tab) và không vẽ vòng focus",
  );
  check(pageErrors === 0, `0 lỗi trang (${pageErrors})`);

  // ---------------- Điện thoại ----------------
  for (const [w, h] of [
    [390, 844],
    [320, 568],
  ]) {
    console.log(`\n--- điện thoại ${w}x${h} (chạm thật) ---`);
    await send("Emulation.setDeviceMetricsOverride", {
      width: w,
      height: h,
      deviceScaleFactor: 2,
      mobile: true,
    });
    await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
    await load();
    await setLook();
    await openSalon({ free: true, fee: 200, coin: 0 });
    p = await probe();
    check(p.open, "hộp Thợ Tóc mở");
    check(
      p.rect.x >= -0.5 && p.rect.x + p.rect.w <= p.vw + 0.5,
      `hộp gọn ngang (x ${Math.round(p.rect.x)}, rộng ${Math.round(p.rect.w)} <= ${p.vw})`,
    );
    check(
      p.rect.y >= -0.5 && p.rect.y + p.rect.h <= p.vh + 0.5,
      `hộp gọn dọc (đáy ${Math.round(p.rect.y + p.rect.h)} <= ${p.vh})`,
    );
    check(p.minBtn >= 40, `mọi nút >= 40 px (nhỏ nhất ${Math.round(p.minBtn)})`);
    await shot(`salon-3-${w}x${h}.png`);
    const before = rowOf(p, "Kiểu tóc").value;
    await tap(step("hair", 1));
    p = await probe();
    check(
      rowOf(p, "Kiểu tóc").value !== before && !p.applyDisabled,
      `chạm ›: tóc đổi, nút Đổi bật ("${before}" -> "${rowOf(p, "Kiểu tóc").value}")`,
    );
    await tap("#sl-apply");
    p = await probe();
    check(
      p.sent.length === 1 && !p.open,
      `chạm Đổi: gửi một lookSalon và hộp đóng (${p.sent.length})`,
    );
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
