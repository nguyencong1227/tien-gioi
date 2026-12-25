/* global console, process, Buffer */
// Kiểm bảng Ngoại trang / tủ đồ (#2000 lát 3b) trong Chrome thật (phòng giả `?skills=mock&debug=1&avatar=lop`). Script đặt bảng MẪU (ngắn, ổn định) vào
// panel qua `window.__mockWardrobe.useTable`; máy chủ giả là đoạn bọc `room.send`: nhận `lookSet` thì (chế độ nhận) 300 ms sau ghi `me.look` + gửi lại tin `wardrobe`, (chế độ từ chối) chỉ gửi lại `wardrobe`.
//   Máy tính (chuột + bàn phím): cờ tắt -> nút Ngoại trang ẩn; cờ bật -> bấm nút: bảng nhân vật đóng, bảng Ngoại trang mở, tiêu điểm nằm trong; bảy thẻ ô; mục có sẵn "Đeo", mục chưa có "Chưa có" kèm cách
//   mở và KHÔNG gửi gì khi bấm; tin `wardrobe` mở khoá mục đã mua; bấm mục gửi ĐÚNG một `lookSet` và mục hiện ĐANG ĐEO ngay (không nháy về cũ trong lúc chờ máy chủ), bấm lại thì gỡ; máy chủ từ chối thì
//   hết hạn chờ là hiện lại bản cũ; nhuộm màu đổi chữ và giữ tiêu điểm đúng nút; mũi tên trái / phải đổi ô; Enter bấm mục; Esc về bảng nhân vật rồi Esc nữa đóng hẳn; closeAllModals đóng hết, KHÔNG mở lại bảng
//   nhân vật; chunk nạp lười hỏng -> báo lỗi, bảng nhân vật mở lại, bấm lại sau khi hết lỗi thì mở được.
//   Điện thoại (390x844, 320x568, chạm thật): bảng nằm gọn trong màn, mọi nút >= 40 px, chạm mục gửi đúng tin.
//   npm run e2e:tu-do -w server   (hoặc: node client/scripts/check-tu-do.mjs [--url <client đang chạy sẵn>] [--shots <thư mục ảnh>] [--slow-frame <ms>])
//   Phục vụ `client/dist` bằng máy chủ tĩnh của chính script (`dist-url.mjs`): chạy `npm run build -w client` trước (hoặc truyền --url).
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
const MOUSE_FLAGS = [
  "--blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4",
];
let failures = 0;
const check = (ok, msg) => {
  console.log(`  ${ok ? "✓" : "✗"} ${msg}`);
  if (!ok) failures++;
};

/** Bảng mẫu: mặt / tóc khởi đầu (để `defaultLook` có mã), y phục (khởi đầu + bán + thành tựu), mũ bán, hài khởi đầu. */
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
  d("t_face", "face", 1, "Mặt thử", { kind: "start" }),
  d("t_hair", "hair", 1, "Tóc thử", { kind: "start" }),
  d("t_hair2", "hair", 2, "Tóc thử hai", { kind: "start" }),
  d("t_o_start", "outfit", 1, "Y phục thường", { kind: "start" }),
  d("t_o_shop", "outfit", 2, "Y phục bán", { kind: "shop", price: 1500 }),
  d("t_o_ach", "outfit", 3, "Y phục thành tựu", { kind: "achievement", id: "trum_han_5" }),
  d("t_hat", "hat", 1, "Mũ bán", { kind: "shop", price: 900 }),
  d("t_boots", "boots", 1, "Hài thường", { kind: "start" }),
];

let launched = null;
try {
  launched = await launchChrome({ name: "tu-do", extraArgs: MOUSE_FLAGS });
  const ws = new WebSocket(launched.page.webSocketDebuggerUrl);
  await new Promise((res, rej) => {
    ws.onopen = res;
    ws.onerror = rej;
  });
  let nextId = 1;
  const pending = new Map();
  let pageErrors = 0;
  let blockPanels = false; // chặn tải chunk UI nạp lười (ui-panels) để thử đường LỖI TẢI
  ws.onmessage = (e) => {
    const msg = JSON.parse(e.data);
    if (msg.method === "Runtime.exceptionThrown") pageErrors++;
    if (msg.method === "Fetch.requestPaused") {
      const requestId = msg.params.requestId;
      void (blockPanels
        ? send("Fetch.failRequest", { requestId, errorReason: "Failed" })
        : send("Fetch.continueRequest", { requestId }));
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
  /** Máy chủ giả đã đáp XONG mọi `lookSet` đang chờ (và giao diện đã kịp vẽ lại vài khung): chờ ĐIỀU KIỆN thay cho `sleep`. */
  const srvSettled = async () => {
    await waitUntilTrue(() => evalJs("window.__srvPending === 0"), 20000, 50);
    await frames(4);
  };
  const settleModal = makeSettle({ evalJs, frames }); // tấm trượt đã hiện và đứng yên qua vài KHUNG (chrome-frames.mjs)
  await send("Runtime.enable");
  await send("Page.enable");
  // Gói đã build có service worker (`sw.js`): nó phục vụ chunk lười từ kho của nó mà Fetch.* KHÔNG thấy (ca "chunk tải lỗi" sẽ thấy bảng vẫn mở). Bỏ qua service worker.
  await send("Network.enable");
  await send("Network.setBypassServiceWorker", { bypass: true });
  await send("Fetch.enable", { patterns: [{ urlPattern: "*ui-panels*" }] });
  await send("Page.addScriptToEvaluateOnNewDocument", {
    source:
      "try{localStorage.setItem('tg_newbie_guide_dismissed','1');localStorage.setItem('tg_quality','high');localStorage.setItem('tg_reduced_motion','0');}catch(e){}" +
      slowFrameSource(slowFrameMs()),
  });
  const load = async (avatar = true) => {
    await evalJs("window.__isOldPage = true; 0");
    await send("Page.navigate", {
      url: `${BASE_URL}/?skills=mock&n=4&realm=4&debug=1${avatar ? "&avatar=lop" : "&avatar=cu"}`,
    });
    const ready = await waitUntilTrue(
      () =>
        evalJs(
          "Boolean(!window.__isOldPage && window.__ui && window.__scene && window.__scene.me && window.__scene.me() && window.__mockWardrobe)",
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
    // Máy chủ giả: bọc `room.send` (ghi lại mọi tin; `lookSet` thì 300 ms sau đáp theo chế độ)
    await evalJs(
      `window.__sent = []; window.__serverMode = 'accept'; window.__owned = []; window.__srvPending = 0;
       { const r = window.__scene.room; const orig = r.send;
         r.send = (t, m) => {
           window.__sent.push([t, m]);
           if (t === 'lookSet') { window.__srvPending++; setTimeout(() => {
             if (window.__serverMode === 'accept') window.__scene.me().look = m.look;
             r.emit('wardrobe', { owned: window.__owned, salonFree: true, salonFee: 200 });
             window.__srvPending--;
           }, 300); }
           return orig && orig.call(r, t, m);
         }; }
       0`,
    );
  };
  const setOwned = (ids) =>
    evalJs(
      `window.__owned = ${JSON.stringify(ids)}; window.__scene.room.emit('wardrobe', { owned: window.__owned, salonFree: true, salonFee: 200 }); 0`,
    );
  /** Mở bảng Ngoại trang từ bảng nhân vật bằng nút thật; đợi tấm trượt đứng yên. */
  const openWardrobe = async () => {
    await evalJs(
      `(async () => { await window.__mockWardrobe.useTable(${JSON.stringify(TABLE)}); window.__ui.toggleCharModal(true); })()`,
    );
    await settleModal("char-modal");
    await click("#btn-wardrobe");
    const ok = await waitUntilTrue(
      () =>
        evalJs(
          "(() => { const m = document.getElementById('wardrobe-modal'); return !m.hidden && m.getBoundingClientRect().height > 0; })()",
        ),
      15000,
      150,
    );
    if (!ok) throw new Error("bảng Ngoại trang không mở được");
    await settleModal("wardrobe-modal");
  };
  const probe = () =>
    J(`(() => {
      const m = document.getElementById('wardrobe-modal');
      const r = m.getBoundingClientRect();
      const q = (s) => [...document.querySelectorAll(s)];
      const txt = (b, s) => { const e = b.querySelector(s); return e ? e.textContent : ''; };
      const act = document.activeElement;
      return {
        open: !m.hidden, vw: innerWidth, vh: innerHeight, rect: { x: r.x, y: r.y, w: r.width, h: r.height },
        charOpen: !document.getElementById('char-modal').hidden,
        uiOpen: window.__ui.isWardrobeOpen(), uiCharOpen: window.__ui.isCharModalOpen(),
        tabs: q('#wd-tabs .wd-tab').map((b) => ({ slot: b.dataset.slot, label: b.textContent, sel: b.getAttribute('aria-selected'), idx: b.tabIndex })),
        items: q('#wd-items .wd-item').map((b) => ({ code: b.dataset.code, name: txt(b, '.wd-name'), badge: txt(b, '.wd-badge'), pressed: b.getAttribute('aria-pressed'),
          disabled: b.getAttribute('aria-disabled'), how: txt(b, '.wd-how'), note: txt(b, '.wd-note') })),
        empty: q('#wd-items .wd-empty').length,
        dye: q('.wd-dye-row').map((row) => ({ key: row.dataset.dyeKey, val: txt(row, '.wd-dye-val') })),
        pal: q('.wd-pal-row').map((row) => ({ key: row.dataset.palKey, val: txt(row, '.wd-pal-val'), chip: row.querySelector('.wd-pal-chip')?.style.getPropertyValue('--sw') ?? '' })),
        minBtn: Math.min(...q('#wardrobe-modal button').filter((b) => b.getBoundingClientRect().width > 0).map((b) => { const x = b.getBoundingClientRect(); return Math.min(x.width, x.height); })),
        active: act ? (act.dataset.nav || act.id || act.tagName) : null,
        inside: m.contains(act),
        charInside: document.getElementById('char-modal').contains(act),
        status: document.getElementById('wd-status').textContent,
        walk: { pressed: document.getElementById('wd-walk').getAttribute('aria-pressed'), text: document.getElementById('wd-walk').textContent },
        sent: window.__sent.filter((s) => s[0] === 'lookSet').map((s) => s[1].look),
        sentOther: window.__sent.filter((s) => s[0] !== 'lookSet').length,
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
  const KEYS = { Enter: 13, Escape: 27, ArrowLeft: 37, ArrowRight: 39, Tab: 9 };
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
  const item = (code) => `#wd-items [data-code="${code}"]`;
  const itemOf = (p, code) => p.items.find((i) => i.code === String(code));
  /** Cách `focus()` thật, dùng để thử phím (đã có tiêu điểm trong bảng, nhưng cho chắc). */
  const focusSel = (sel) => evalJs(`document.querySelector(${JSON.stringify(sel)}).focus(); 0`);

  // ---------------- Máy tính ----------------
  console.log("\n--- máy tính 1280x720 (chuột + bàn phím) ---");
  await send("Emulation.setDeviceMetricsOverride", {
    width: 1280,
    height: 720,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await send("Emulation.setTouchEmulationEnabled", { enabled: false });

  await load(false);
  // `__scene.me()` có sớm hơn lúc `ui.init` chạy (phòng giả): chờ vài chục khung để chắc `ui.init` đã quyết ẩn / hiện nút (ca này chỉ có thể xanh oan, không đỏ oan)
  await frames(40);
  check(
    (await evalJs("document.getElementById('btn-wardrobe').hidden")) === true,
    "cờ `avatar=lop` TẮT: nút Ngoại trang ẩn (bảng nhân vật giữ như hôm nay)",
  );

  await load(true);
  // chờ ĐIỀU KIỆN: `ui.init` bỏ `hidden` của nút (có thể muộn hơn lúc `__scene.me()` sẵn sàng, nhất là khi khung chậm)
  await waitUntilTrue(
    () => evalJs("document.getElementById('btn-wardrobe').hidden === false"),
    20000,
    100,
  );
  check(
    (await evalJs("document.getElementById('btn-wardrobe').hidden")) === false,
    "cờ bật: nút Ngoại trang hiện ở bảng nhân vật",
  );
  await openWardrobe();
  let p = await probe();
  check(p.open && p.uiOpen, "bấm nút (chuột thật) mở bảng Ngoại trang");
  check(!p.charOpen && !p.uiCharOpen, "bảng nhân vật tạm ĐÓNG (không chồng hai tờ)");
  check(p.inside, `tiêu điểm bàn phím nằm TRONG bảng (${p.active})`);
  check(
    p.tabs.length === 9 &&
      p.tabs.map((t) => t.slot).join() ===
        "outfit,legs,boots,hat,cloak,accessory,weaponSkin,hair,face",
    `chín thẻ ô theo thứ tự: bảy ô ngoại trang rồi tóc, mặt (${p.tabs.map((t) => t.slot).join()})`,
  );
  check(
    p.tabs.filter((t) => t.sel === "true").length === 1 && p.tabs[0].sel === "true",
    "đúng MỘT thẻ được chọn: Y phục (ô đầu có mục)",
  );
  check(
    p.tabs.filter((t) => t.idx === 0).length === 1,
    "một điểm dừng Tab cho cả hàng thẻ (tabindex 0 duy nhất)",
  );
  check(
    p.items.length === 4 && p.items[0].name === "Không đeo" && p.items[0].pressed === "true",
    `danh sách Y phục: "Không đeo" (đang chọn) + 3 mục (${p.items.map((i) => i.name).join(" | ")})`,
  );
  let o = itemOf(p, 1);
  check(o && o.badge === "Đeo" && o.disabled === null, `mục khởi đầu mặc được (${o?.badge})`);
  check(
    o && o.note.includes("Chưa có hình riêng"),
    `mục chưa có hình riêng nói rõ "đeo vẫn vẽ như mặc định" (${o?.note})`,
  );
  o = itemOf(p, 2);
  check(
    o && o.badge === "Chưa có" && o.disabled === "true" && o.how.includes("1500 Linh thạch"),
    `mục bán còn khoá, ghi cách mở (${o?.how})`,
  );
  o = itemOf(p, 3);
  check(
    o && o.disabled === "true" && o.how.length > 0,
    `mục thành tựu còn khoá, ghi cách mở (${o?.how})`,
  );
  check(
    p.dye.length === 2 && p.dye.every((x) => x.val === "Màu gốc"),
    `hai hàng nhuộm màu, đang là màu gốc (${p.dye.map((x) => x.key).join()})`,
  );
  check(p.status.includes("Chưa nhận được tủ đồ"), `chưa có tin wardrobe: nói rõ (${p.status})`);
  await shot("tu-do-1-mo.png");

  // Dòng "Chưa có hình lớp" hiện sau 4 giây kể từ lần đổi ngoại hình cuối (thiếu gói hình): nút xoay / đi bộ KHÔNG được nhảy xuống lúc đó (CI `e2e:tu-do` từng chập chờn ~1/8 vì chạm trượt)
  const walkY = () => evalJs("document.getElementById('wd-walk').getBoundingClientRect().y");
  const walkY0 = await walkY();
  const noteShown = await waitUntilTrue(
    () => evalJs("!document.getElementById('wd-preview-note').classList.contains('is-off')"),
    15000,
    100,
  );
  await frames(3);
  const walkY1 = await walkY();
  check(
    walkY0 === walkY1,
    noteShown
      ? `dòng 'Chưa có hình lớp' hiện mà nút đi bộ KHÔNG dịch (y ${walkY0} -> ${walkY1})`
      : `có gói hình (dòng 'Chưa có hình lớp' không hiện): nút đi bộ đứng yên (y ${walkY0} -> ${walkY1})`,
  );

  // Danh sách TRÀN (nhiều mục, mô tả dài, `.wd-items` có `max-height`): thẻ KHÔNG bị flex nén về `min-height` làm mô tả / "cách có" chảy ra ngoài đáy thẻ và đè lên thẻ sau (ảnh thật với bảng ngoại
  // trang của E: thẻ cao 59 px, nội dung cần 72 px; bảng mẫu ngắn không bao giờ tràn nên không thấy). Mục khoá + mục thành tựu để dòng "cách có" (`.wd-how`) hiện đủ.
  {
    const LONG_DESC =
      "Áo viền đen, tưởng niệm lần đầu đặt chân lên đỉnh núi; mô tả cố ý đủ dài để xuống ít nhất hai dòng trong bảng.";
    const BIG = [
      ...TABLE.filter((x) => x.slot === "face" || x.slot === "hair"),
      ...Array.from({ length: 10 }, (_, i) => ({
        ...d(`t_dai${i}`, "outfit", 20 + i, `Y phục dài ${i}`, {
          kind: "achievement",
          id: "trum_han_5",
        }),
        desc: LONG_DESC,
      })),
    ];
    await evalJs(`window.__mockWardrobe.useTable(${JSON.stringify(BIG)})`);
    await waitUntilTrue(
      () => evalJs("document.querySelectorAll('#wd-items .wd-item').length >= 11"),
      15000,
      100,
    );
    await frames(3);
    const fit = await J(`(() => {
      const l = document.getElementById('wd-items');
      const its = [...l.querySelectorAll('.wd-item')];
      return { n: its.length, scrolls: l.scrollHeight > l.clientHeight + 1,
        worst: Math.max(...its.map((b) => b.scrollHeight - b.clientHeight)) };
    })()`);
    check(
      fit.n >= 11 && fit.scrolls,
      `danh sách dài phải cuộn (${fit.n} mục, cuộn ${fit.scrolls})`,
    );
    check(
      fit.worst <= 1,
      `thẻ mục KHÔNG bị nén: nội dung vừa trong thẻ (lệch lớn nhất ${fit.worst} px)`,
    );
    await shot("tu-do-1b-dai.png");
    await evalJs(`window.__mockWardrobe.useTable(${JSON.stringify(TABLE)})`);
    await waitUntilTrue(
      () => evalJs("document.querySelectorAll('#wd-items .wd-item').length === 4"),
      15000,
      100,
    );
    await frames(3);
  }

  // bấm mục KHOÁ: không gửi gì
  await click(item(2));
  p = await probe();
  check(p.sent.length === 0, "bấm mục khoá: KHÔNG gửi lookSet");

  // tin wardrobe mở khoá mục đã mua
  await setOwned(["t_o_shop"]);
  await frames(3);
  p = await probe();
  o = itemOf(p, 2);
  check(
    o && o.badge === "Đeo" && o.disabled === null && p.status === "",
    `tin wardrobe: mục đã mua mặc được, bỏ lời "chưa nhận được" (${o?.badge})`,
  );
  check(itemOf(p, 3).disabled === "true", "mục thành tựu vẫn khoá");

  // mặc mục: gửi ĐÚNG một lookSet và hiện ĐANG ĐEO ngay, không nháy về cũ khi chờ máy chủ
  await click(item(2));
  // Lấy mẫu MỖI khung cho tới khi máy chủ giả đáp xong (300 ms) rồi thêm vài khung: mục phải ĐANG ĐEO ở MỌI mẫu (không nháy về bản cũ trong lúc chờ)
  const samples = [];
  for (let k = 0; k < 600; k++) {
    samples.push(
      await J(
        "(() => { const b = document.querySelector('#wd-items [data-code=\"2\"]'); return b ? b.getAttribute('aria-pressed') : null; })()",
      ),
    );
    if ((await evalJs("window.__srvPending === 0")) === true && samples.length >= 2) break;
    await frames(1);
  }
  await frames(4);
  samples.push(
    await J(
      "(() => { const b = document.querySelector('#wd-items [data-code=\"2\"]'); return b ? b.getAttribute('aria-pressed') : null; })()",
    ),
  );
  p = await probe();
  check(
    p.sent.length === 1 && p.sentOther === 0,
    `bấm mục gửi ĐÚNG một lookSet (${p.sent.length})`,
  );
  check(
    samples.length >= 3 && samples.every((s) => s === "true"),
    `mục ĐANG ĐEO ngay và giữ nguyên qua lúc máy chủ chưa cập nhật + lúc cập nhật xong (${samples.length} mẫu: ${samples.join("")})`,
  );
  o = itemOf(p, 2);
  check(
    o.badge === "Đang đeo" && itemOf(p, 0).pressed === "false",
    `nhãn "Đang đeo", "Không đeo" bỏ chọn (${o.badge})`,
  );
  const worn = await evalJs("window.__scene.me().look");
  check(worn === p.sent[0], "máy chủ giả đã nhận đúng chuỗi look vừa gửi");

  // bấm lại mục đang đeo -> gỡ
  await click(item(2));
  await srvSettled();
  p = await probe();
  check(
    p.sent.length === 2 && p.sent[1] !== p.sent[0],
    "bấm lại mục đang đeo gửi lookSet mới (gỡ)",
  );
  check(
    itemOf(p, 0).pressed === "true" && itemOf(p, 2).pressed === "false",
    "sau khi gỡ: 'Không đeo' được chọn, mục bỏ đeo",
  );
  check(p.active === "item:2", `tiêu điểm vẫn ở đúng mục vừa bấm sau khi vẽ lại (${p.active})`);

  // máy chủ TỪ CHỐI: hết hạn chờ thì hiện lại bản cũ
  await evalJs("window.__serverMode = 'reject'; 0");
  const before = (await probe()).sent.length;
  await click(item(1));
  let pp = await probe();
  check(itemOf(pp, 1).pressed === "true", "vừa bấm: hiện đang đeo ngay (lạc quan)");
  // máy chủ từ chối: sau hạn chờ (1,5 s) bảng phải tự hiện lại bản cũ; chờ ĐIỀU KIỆN (mục bỏ đeo), không chờ thời gian cố định
  await waitUntilTrue(
    () =>
      evalJs(
        "document.querySelector('#wd-items [data-code=\"1\"]')?.getAttribute('aria-pressed') === 'false'",
      ),
    20000,
    100,
  );
  await srvSettled();
  pp = await probe();
  check(
    pp.sent.length === before + 1 &&
      itemOf(pp, 1).pressed === "false" &&
      itemOf(pp, 0).pressed === "true",
    "máy chủ từ chối: quá hạn chờ thì hiện lại bản cũ (không kẹt ở bản không có thật)",
  );
  await evalJs("window.__serverMode = 'accept'; 0");

  // nhuộm màu
  const sentBeforeDye = (await probe()).sent.length;
  await click('[data-dye-key="dyeA"] [data-dye-step="1"]');
  await srvSettled();
  p = await probe();
  check(
    p.sent.length === sentBeforeDye + 1 && p.dye[0].val === "Màu 1" && p.dye[1].val === "Màu gốc",
    `nhuộm A một nấc: gửi lookSet, hiện "Màu 1", B giữ nguyên (${p.dye.map((x) => x.val).join(" / ")})`,
  );
  check(p.active === "dye:dyeA:1", `tiêu điểm giữ đúng nút nhuộm sau khi vẽ lại (${p.active})`);
  await click('[data-dye-key="dyeA"] [data-dye-step="-1"]');
  await srvSettled();
  p = await probe();
  check(p.dye[0].val === "Màu gốc", "lùi một nấc về màu gốc");

  // màu DIỆN MẠO (da / mắt / tóc; #2658 phần c): ba hàng riêng `.wd-pal-row`, ô màu thật, đổi miễn phí, không lẫn hàng nhuộm
  check(
    p.pal.length === 3 &&
      p.pal.map((x) => x.key).join() === "skin,eyeColor,hairColor" &&
      p.pal.every((x) => /^#[0-9a-f]{6}$/.test(x.chip)) &&
      p.dye.length === 2,
    `ba hàng màu diện mạo (da, mắt, tóc) có ô màu thật, hai hàng nhuộm giữ nguyên (${p.pal.map((x) => `${x.key}=${x.val}`).join(" / ")})`,
  );
  const palBefore = p.pal.map((x) => x.val);
  const chipSkin0 = p.pal[0].chip;
  const sentBeforePal = p.sent.length;
  await click('[data-pal-key="skin"] [data-pal-step="1"]');
  await srvSettled();
  p = await probe();
  check(
    p.sent.length === sentBeforePal + 1 &&
      p.pal[0].val !== palBefore[0] &&
      p.pal[1].val === palBefore[1] &&
      p.pal[2].val === palBefore[2] &&
      p.pal[0].chip !== chipSkin0,
    `đổi da một nấc: gửi lookSet, chữ và ô màu đổi, mắt / tóc giữ (${palBefore[0]} -> ${p.pal[0].val})`,
  );
  check(p.active === "pal:skin:1", `tiêu điểm giữ đúng nút sau khi vẽ lại (${p.active})`);
  await click('[data-pal-key="skin"] [data-pal-step="-1"]');
  await srvSettled();
  p = await probe();
  check(p.pal[0].val === palBefore[0], "lùi một nấc về tông cũ");
  // thẻ Kiểu tóc: ô gốc không có "Không đeo", mục đang dùng không gỡ được, mục khác đổi được
  await click('#wd-tabs [data-slot="hair"]');
  p = await probe();
  check(
    p.items.length === 2 &&
      p.items.every((i) => i.name !== "Không đeo") &&
      p.items[0].pressed === "true" &&
      p.items[0].badge === "Đang dùng",
    `thẻ Kiểu tóc: hai mục, KHÔNG có "Không đeo", mục đang dùng ghi "Đang dùng" (${p.items.map((i) => `${i.name}:${i.badge}`).join(" | ")})`,
  );
  const sentBeforeHair = p.sent.length;
  await click(item(1)); // bấm mục ĐANG dùng: không gỡ được, không gửi gì
  await frames(3);
  p = await probe();
  check(
    p.sent.length === sentBeforeHair,
    "bấm mục tóc đang dùng: không gửi gì (mặt / tóc không gỡ được)",
  );
  await click(item(2));
  await srvSettled();
  p = await probe();
  check(
    p.sent.length === sentBeforeHair + 1 &&
      itemOf(p, 2)?.pressed === "true" &&
      itemOf(p, 1)?.pressed === "false",
    `đổi sang Tóc thử hai: gửi lookSet và mục mới thành "đang dùng"`,
  );
  await click(item(1));
  await srvSettled();
  await click('#wd-tabs [data-slot="outfit"]'); // trả về thẻ Y phục cho các ca bàn phím phía sau
  p = await probe();

  // Player.look đổi từ NGUỒN KHÁC (Thợ Tóc, lệnh khác...) mà KHÔNG có tin wardrobe: bảng đang mở phải đọc lại (cảnh báo qua `applyPlayerEquip` -> `ui.onMyLookChanged`)
  const look0 = await evalJs("window.__scene.me().look");
  for (let i = 0; i < 3; i++) {
    await click('[data-dye-key="dyeA"] [data-dye-step="1"]');
    await srvSettled();
  }
  const look3 = await evalJs("window.__scene.me().look");
  for (let i = 0; i < 3; i++) {
    await click('[data-dye-key="dyeA"] [data-dye-step="-1"]');
    await srvSettled();
  }
  p = await probe();
  check(p.dye[0].val === "Màu gốc", "nhuộm A về màu gốc trước khi thử đổi từ nguồn khác");
  const sentBeforeExt = p.sent.length;
  await evalJs(`window.__scene.me().look = ${JSON.stringify(look3)}; 0`);
  // chờ ĐIỀU KIỆN (bảng đọc lại và hiện "Màu 3"); không đạt thì ca kiểm bên dưới báo đỏ
  await waitUntilTrue(
    () =>
      evalJs(
        "document.querySelector('[data-dye-key=\"dyeA\"] .wd-dye-val')?.textContent === 'Màu 3'",
      ),
    10000,
    100,
  );
  p = await probe();
  check(
    p.dye[0].val === "Màu 3" && p.sent.length === sentBeforeExt,
    `Player.look đổi từ nguồn khác: bảng đọc lại, hiện "Màu 3", không gửi gì (${p.dye[0].val})`,
  );
  await evalJs(`window.__scene.me().look = ${JSON.stringify(look0)}; 0`);
  await frames(5);

  // xoay / đi bộ không gửi gì
  const sentBeforeRot = (await probe()).sent.length;
  await click("#wd-rot-r");
  await click("#wd-walk");
  p = await probe();
  check(
    p.walk.pressed === "true" && p.walk.text === "Đứng yên" && p.sent.length === sentBeforeRot,
    `xoay / đi bộ chỉ đổi bản xem trước, không gửi gì (đi bộ ${JSON.stringify(p.walk)}; gửi ${p.sent.length} so với ${sentBeforeRot}; tiêu điểm ${p.active})`,
  );

  // bàn phím: mũi tên phải đổi ô, Enter bấm mục
  await focusSel('#wd-tabs [aria-selected="true"]');
  await key("ArrowRight");
  p = await probe();
  check(
    p.tabs[1].sel === "true" && p.tabs[0].sel === "false" && p.active === "tab:legs",
    `mũi tên phải: sang thẻ Quần váy và tiêu điểm theo (${p.active})`,
  );
  check(p.empty === 1, "ô không có mục nào: nói 'Chưa có mục nào cho ô này.'");
  await key("ArrowLeft");
  await key("ArrowLeft"); // vòng từ Y phục về ô cuối
  p = await probe();
  check(
    p.tabs[8].sel === "true" && p.active === "tab:face",
    `mũi tên trái ở ô đầu vòng về ô cuối: Khuôn mặt (${p.active})`,
  );
  await key("ArrowRight"); // về Y phục
  await focusSel(item(1));
  const sentBeforeEnter = (await probe()).sent.length;
  await key("Enter");
  await srvSettled();
  p = await probe();
  check(
    p.sent.length === sentBeforeEnter + 1 && itemOf(p, 1).pressed === "true",
    "Enter trên mục: đeo mục (bàn phím dùng được cả bảng)",
  );

  // Esc: về bảng nhân vật; Esc nữa: đóng hẳn
  await key("Escape");
  p = await probe();
  check(
    !p.open && !p.uiOpen && p.charOpen && p.uiCharOpen && p.charInside,
    `Esc đóng Ngoại trang, mở lại bảng nhân vật và tiêu điểm nằm trong đó (${p.active})`,
  );
  await key("Escape");
  p = await probe();
  check(!p.charOpen && !p.uiCharOpen, "Esc lần hai đóng hẳn bảng nhân vật");

  // closeAllModals khi Ngoại trang mở: đóng hết, KHÔNG mở lại bảng nhân vật
  await openWardrobe();
  await evalJs("window.__ui.closeAllModals(); 0");
  p = await probe();
  check(
    !p.open && !p.uiOpen && !p.charOpen && !p.uiCharOpen,
    "closeAllModals đóng hết, không mở lại bảng nhân vật",
  );

  // nút ✕
  await openWardrobe();
  await click("#wd-close");
  p = await probe();
  check(!p.open && p.charOpen, "nút ✕ đóng Ngoại trang và quay về bảng nhân vật");
  await evalJs("window.__ui.toggleCharModal(false); 0");

  // chunk nạp lười hỏng
  blockPanels = true;
  await load(true);
  await evalJs("window.__ui.toggleCharModal(true); 0");
  await settleModal("char-modal");
  await click("#btn-wardrobe");
  // chờ ĐIỀU KIỆN (báo lỗi tải đã hiện) rồi mới kiểm bảng không mở
  await waitUntilTrue(
    () =>
      evalJs(
        "[...document.querySelectorAll('#toast p')].some((e) => e.textContent.includes('Chưa tải được bảng ngoại trang'))",
      ),
    20000,
    100,
  );
  p = await probe();
  check(!p.open && !p.uiOpen, "chunk không tải được: bảng KHÔNG mở, cờ ý định tắt");
  check(p.charOpen, "bảng nhân vật mở lại (người chơi không bị mất màn hình)");
  const failToast = await evalJs(
    "[...document.querySelectorAll('#toast p')].map((e) => e.textContent).join(' | ')",
  );
  check(failToast.includes("Chưa tải được bảng ngoại trang"), `báo cho người chơi (${failToast})`);
  blockPanels = false;
  await click("#btn-wardrobe");
  await waitUntilTrue(
    () => evalJs("!document.getElementById('wardrobe-modal').hidden"),
    20000,
    100,
  );
  p = await probe();
  check(p.open && p.uiOpen, "hết lỗi mạng: bấm lại mở được");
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
    await load(true);
    await setOwned(["t_o_shop"]);
    await evalJs(
      `(async () => { await window.__mockWardrobe.useTable(${JSON.stringify(TABLE)}); window.__ui.toggleCharModal(true); })()`,
    );
    await settleModal("char-modal");
    // Cú VUỐT bắt đầu ngay trên nút (cuộn bảng nhân vật bằng ngón cái đặt lên nút) KHÔNG được mở bảng Ngoại trang: nút kích hoạt ở `click` (trình duyệt không bắn `click` khi cú chạm
    // thành vuốt), không ở `pointerdown` như `bindTap` (#2604: vuốt ở thân bảng nhân vật mở nhầm bảng; đột biến `bindClick` -> `bindTap` làm ca này ĐỎ)
    const swipeFrom = async (selector) => {
      const c = await centre(selector);
      await send("Input.dispatchTouchEvent", {
        type: "touchStart",
        touchPoints: [{ x: c.x, y: c.y }],
      });
      for (let i = 1; i <= 5; i++)
        await send("Input.dispatchTouchEvent", {
          type: "touchMove",
          touchPoints: [{ x: c.x, y: c.y + i * 14 }],
        });
      await send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      await frames(6);
    };
    await swipeFrom("#btn-wardrobe");
    check(
      (await evalJs(
        "(() => { const m = document.getElementById('wardrobe-modal'); return !m || m.hidden; })()",
      )) === true,
      "vuốt bắt đầu trên nút Ngoại trang KHÔNG mở bảng (nút kích hoạt ở click, không ở pointerdown)",
    );
    check(
      (await evalJs("!document.getElementById('char-modal').hidden")) === true,
      "sau cú vuốt bảng nhân vật vẫn mở",
    );
    await tap("#btn-wardrobe");
    await waitUntilTrue(
      () => evalJs("!document.getElementById('wardrobe-modal').hidden"),
      15000,
      150,
    );
    await settleModal("wardrobe-modal");
    p = await probe();
    check(p.open, "chạm nút Ngoại trang mở bảng");
    check(
      p.rect.x >= -0.5 && p.rect.x + p.rect.w <= p.vw + 0.5,
      `bảng gọn ngang (x ${Math.round(p.rect.x)}, rộng ${Math.round(p.rect.w)} <= ${p.vw})`,
    );
    check(
      p.rect.y >= -0.5 && p.rect.y + p.rect.h <= p.vh + 0.5,
      `bảng gọn dọc (đáy ${Math.round(p.rect.y + p.rect.h)} <= ${p.vh})`,
    );
    check(p.minBtn >= 40, `mọi nút >= 40 px (nhỏ nhất ${Math.round(p.minBtn)})`);
    await shot(`tu-do-2-${w}x${h}.png`);
    await tap(item(2));
    await srvSettled();
    p = await probe();
    check(
      p.sent.length === 1 && itemOf(p, 2).pressed === "true",
      `chạm thật vào mục: gửi một lookSet và mục đang đeo (${p.sent.length})`,
    );
    await tap('[data-dye-key="dyeB"] [data-dye-step="1"]');
    await srvSettled();
    p = await probe();
    check(p.dye[1].val === "Màu 1", `chạm nút nhuộm B: "Màu 1" (${p.dye[1].val})`);
    await tap("#wd-close");
    p = await probe();
    check(!p.open && p.charOpen, "chạm ✕ về bảng nhân vật");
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
