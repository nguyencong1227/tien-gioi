/* global console, process, Buffer */
// Kiểm hộp thoại TIỆM PHỤC SỨC (cửa hàng ngoại trang, #2658 d) trong Chrome thật (phòng giả `?skills=mock&debug=1&avatar=lop`). Hộp mở qua `window.__mockCosShop.open({ owned, coin })`
// (gửi tin `wardrobe` mẫu + ví đúng đường tin của cảnh rồi `ui.openCosShop("tiem_y_phuc")`), bảng ngoại trang MẪU đặt bằng `__mockCosShop.useTable` (không phụ thuộc dữ liệu thật của E).
// Máy chủ giả: đoạn bọc `room.send` ghi lại mọi tin (`window.__sent`); KHÔNG tự đáp: kịch bản tự gửi `wardrobe` + ví mới đúng như máy chủ thật sau khi mua.
//   Máy tính (chuột + bàn phím): hộp mở, tiêu điểm trong hộp, nhóm theo ô, nút Mua đúng trạng thái (đủ tiền bật / thiếu tiền khoá kèm "Thiếu N" / đã có khoá "Đã có"); bấm tên món chỉ MẶC THỬ (đánh dấu,
//   không gửi gì, bấm lại thì bỏ); bấm Mua gửi ĐÚNG một `lookBuy { npcId, id }` (bấm đúp ĐỒNG BỘ trong trang vẫn một tin) và GIỮ hộp mở; sau tin `wardrobe` + ví mới dòng chuyển "Đã có", các nút khác khoá theo ví còn lại;
//   bấm nút khoá (kể cả gỡ `disabled` bằng tay) KHÔNG gửi gì; Esc / ✕ đóng, focus về canvas game; rời tầm / mở lại không nhớ món mặc thử dở.
//   Điện thoại (390x844, 320x568, chạm thật): hộp gọn trong màn, mọi nút >= 40 px, chạm tên mặc thử, chạm Mua gửi tin.
//   npm run e2e:phuc-suc -w server   (hoặc: node client/scripts/check-cosshop.mjs [--url <client đang chạy sẵn>] [--shots <thư mục ảnh>] [--slow-frame <ms>] [--slow-network <ms>])
//   Phục vụ `client/dist` bằng máy chủ tĩnh của chính script (`dist-url.mjs`): chạy `npm run build -w client` trước (hoặc truyền --url). CHƯA nối nightly `e2e:all` (cần 5 lượt CI `no_retry` xanh, AGENTS.md).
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

/** Bảng mẫu: hai mũ + hai phụ kiện BÁN (giá khác nhau), một mục khởi đầu, một mục đã gỡ, một mục nguồn thành tựu (ba mục sau KHÔNG được hiện trong cửa hàng). */
const d = (id, slot, code, name, source, extra = {}) => ({
  id,
  slot,
  code,
  name,
  desc: `Mô tả ${name}.`,
  for: "chung",
  source,
  ...extra,
});
const TABLE = [
  d("s_hat_re", "hat", 2, "Mũ thử rẻ", { kind: "shop", price: 1800 }),
  d("s_hat_dat", "hat", 3, "Mũ thử đắt", { kind: "shop", price: 3500 }),
  d("s_acc_a", "accessory", 2, "Phụ kiện thử A", { kind: "shop", price: 1800 }),
  d("s_acc_b", "accessory", 3, "Phụ kiện thử B", { kind: "shop", price: 2600 }),
  d("s_hat_dau", "hat", 1, "Mũ khởi đầu", { kind: "start" }),
  d("s_hat_go", "hat", 4, "Mũ đã gỡ", { kind: "shop", price: 100 }, { retired: true }),
  d("s_acc_tt", "accessory", 4, "Phụ kiện thành tựu", { kind: "achievement", id: "x" }),
];
const NPC = "tiem_y_phuc";

let launched = null;
try {
  launched = await launchChrome({ name: "cosshop", extraArgs: MOUSE_FLAGS });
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
          // `__scene.me()` đúng ngay lúc cảnh còn `preload()` (phòng giả có sẵn state), TRƯỚC `create()` nơi `ui.init` chạy: mở hộp lúc đó thì `cosShop.init` bị bỏ qua (`panelBindTap` còn null),
          // hộp hiện mà KHÔNG có hàng nào và không bao giờ vẽ lại (nightly 25/12 đỏ cả hai lần ở runner chậm). Nên chờ cảnh đang chạy (`sys.isActive()`: sau `create`).
          "Boolean(!window.__isOldPage && window.__ui && window.__scene && window.__scene.sys && window.__scene.sys.isActive() && window.__scene.me && window.__scene.me() && window.__mockCosShop)",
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
  const openShop = async (o = {}) => {
    await evalJs(
      `(async () => { await window.__mockCosShop.useTable(${JSON.stringify(TABLE)}); window.__mockCosShop.open(${JSON.stringify(o)}); })()`,
    );
    const ok = await waitUntilTrue(
      () =>
        evalJs(
          "(() => { const m = document.getElementById('cosshop-modal'); return !m.hidden && m.getBoundingClientRect().height > 0 && document.querySelectorAll('#cs-rows .cs-row').length > 0; })()",
        ),
      20000,
      100,
    );
    if (!ok) throw new Error("hộp Tiệm Phục Sức không mở được");
    await settleModal("cosshop-modal");
  };
  const probe = () =>
    J(`(() => {
      const m = document.getElementById('cosshop-modal');
      const r = m.getBoundingClientRect();
      const q = (s) => [...document.querySelectorAll(s)];
      const act = document.activeElement;
      return {
        open: !m.hidden, uiOpen: window.__ui.isCosShopOpen(), vw: innerWidth, vh: innerHeight, rect: { x: r.x, y: r.y, w: r.width, h: r.height },
        groups: q('#cs-rows .cs-group-title').map((t) => t.textContent),
        rows: q('#cs-rows .cs-row').map((row) => {
          const buy = row.querySelector('[data-cs-buy]');
          const pick = row.querySelector('[data-cs-pick]');
          return { id: buy.dataset.csBuy, name: row.querySelector('.cs-name').textContent, price: row.querySelector('.cs-price').textContent,
            buy: buy.textContent, miss: row.querySelector('.cs-miss') ? row.querySelector('.cs-miss').textContent : '', buyDisabled: buy.disabled, buyBg: getComputedStyle(buy).backgroundColor, pickW: pick.getBoundingClientRect().width, rowW: row.getBoundingClientRect().width, priceClip: row.querySelector('.cs-price').scrollWidth > row.querySelector('.cs-price').clientWidth + 1, buyClip: buy.scrollWidth > buy.clientWidth + 1,  selected: row.classList.contains('is-selected'), pressed: pick.getAttribute('aria-pressed'), owned: row.classList.contains('is-owned') };
        }),
        status: document.getElementById('cs-status').textContent,
        minBtn: Math.min(...q('#cosshop-modal button').filter((b) => b.getBoundingClientRect().width > 0).map((b) => { const x = b.getBoundingClientRect(); return Math.min(x.width, x.height); })),
        inside: m.contains(act),
        onCanvas: !!act && act.tagName === 'CANVAS' && !!act.closest('#game'), activeTag: act ? act.tagName : null,
        sent: window.__sent.filter((s) => s[0] === 'lookBuy').map((s) => s[1]),
        sentOther: window.__sent.filter((s) => s[0] !== 'lookBuy').length,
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
  const rowOf = (p, id) => p.rows.find((r) => r.id === id);
  const buyBtn = (id) => `#cs-rows [data-cs-buy="${id}"]`;
  const pickBtn = (id) => `#cs-rows [data-cs-pick="${id}"]`;
  /** Gửi tin `wardrobe` mới (đúng đường tin của cảnh) như máy chủ thật sau khi mua. */
  const emitWardrobe = (owned) =>
    evalJs(
      `window.__scene.room.emit('wardrobe', ${JSON.stringify({ owned, salonFree: true, salonFee: 200 })}); 0`,
    );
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
  // ---- Pha 1: bảng THẬT (dữ liệu của E / K, KHÔNG đặt bảng mẫu): có hàng, giá hợp lệ, mặc thử món đầu tiên làm ảnh xem trước ĐỔI rồi bỏ mặc thử thì về như cũ ----
  await evalJs("window.__mockCosShop.open({ owned: [], coin: 99999 }); 0");
  const thatOk = await waitUntilTrue(
    () =>
      evalJs(
        "(() => { const m = document.getElementById('cosshop-modal'); return !m.hidden && document.querySelectorAll('#cs-rows .cs-row').length > 0; })()",
      ),
    20000,
    100,
  );
  check(thatOk, "bảng THẬT: hộp mở và có ít nhất một món bán");
  if (thatOk) {
    await settleModal("cosshop-modal");
    const real = await probe();
    check(
      real.rows.every((r) => /^[\d.]+ Linh thạch$/.test(r.price) && !r.buyDisabled),
      `bảng thật: mọi món có giá hợp lệ và mua được khi ví 99.999 (${real.rows.map((r) => `${r.name} ${r.price}`).join(" | ")})`,
    );
    const canvasSig = () => evalJs("document.getElementById('cs-canvas').toDataURL()");
    const settledSig = async () => {
      // chờ ảnh xem trước đứng yên (hai lần đọc liên tiếp cách vài khung giống nhau): lớp ảnh nạp lười có thể về trễ
      let prev = await canvasSig();
      for (let i = 0; i < 80; i++) {
        await frames(3);
        const cur = await canvasSig();
        if (cur === prev) return cur;
        prev = cur;
      }
      return prev;
    };
    // ảnh xem trước có hoạt hình đứng thở: tắt chuyển động (đọc mỗi khung) để so ảnh ổn định, xong trả lại
    await evalJs("localStorage.setItem('tg_reduced_motion', '1'); 0");
    const base = await settledSig();
    const first = real.rows[0];
    await click(pickBtn(first.id));
    const tried = await settledSig();
    check(
      tried !== base,
      `mặc thử "${first.name}": ảnh xem trước ĐỔI (món có hình lớp trong gói game)`,
    );
    await click(pickBtn(first.id));
    const back = await settledSig();
    check(back === base, "bấm lại để bỏ mặc thử: ảnh xem trước về như ban đầu");
    await shot("cosshop-0-bang-that.png");
    await evalJs("localStorage.setItem('tg_reduced_motion', '0'); 0");
    await key("Escape");
    await evalJs("window.__sent.length = 0; 0");
  }
  // ---- Pha 2: bảng MẪU (kiểm từng trạng thái nút) ----
  await openShop({ owned: [], coin: 2000 });
  let p = await probe();
  check(p.open && p.uiOpen, "mở hộp Tiệm Phục Sức qua `ui.openCosShop`");
  check(p.inside, "tiêu điểm bàn phím nằm TRONG hộp");
  check(
    p.groups.join() === "Mũ phát quan,Phụ kiện",
    `hai nhóm theo ô, mũ đứng trước phụ kiện (${p.groups.join()})`,
  );
  check(
    p.rows.map((r) => r.id).join() === "s_hat_re,s_hat_dat,s_acc_a,s_acc_b",
    `chỉ mục BÁN còn hàng: không có mục khởi đầu / đã gỡ / nguồn thành tựu, xếp giá tăng dần trong ô (${p.rows.map((r) => r.id).join()})`,
  );
  check(p.status.startsWith("Ngươi có 2.000 Linh thạch."), `báo ví (${p.status})`);
  check(
    !rowOf(p, "s_hat_re").buyDisabled &&
      rowOf(p, "s_hat_re").buy === "Mua" &&
      rowOf(p, "s_hat_dat").buyDisabled &&
      rowOf(p, "s_hat_dat").buy === "Thiếu tiền" &&
      rowOf(p, "s_hat_dat").miss === "Thiếu 1.500 Linh thạch" &&
      !rowOf(p, "s_acc_a").buyDisabled &&
      rowOf(p, "s_acc_b").buyDisabled &&
      rowOf(p, "s_acc_b").buy === "Thiếu tiền" &&
      rowOf(p, "s_acc_b").miss === "Thiếu 600 Linh thạch",
    `ví 2.000: mũ rẻ + phụ kiện A mua được, mũ đắt thiếu 1.500, phụ kiện B thiếu 600 (${p.rows.map((r) => `${r.id}:${r.buy}${r.miss ? ` (${r.miss})` : ""}`).join(" | ")})`,
  );
  check(
    rowOf(p, "s_hat_re").buyBg !== rowOf(p, "s_hat_dat").buyBg,
    `nút khoá KHÁC nút bật về màu nền (bật ${rowOf(p, "s_hat_re").buyBg}, khoá ${rowOf(p, "s_hat_dat").buyBg}): không còn đỏ y nhau`,
  );
  check(
    p.rows.every((r) => r.pickW >= r.rowW - 24 && !r.priceClip && !r.buyClip),
    "tên + mô tả chiếm TRỌN hàng (không bị nút dài bóp hẹp), giá và nút không bị cắt chữ",
  );
  check(
    rowOf(p, "s_hat_re").price === "1.800 Linh thạch",
    `giá theo vi-VN (${rowOf(p, "s_hat_re").price})`,
  );
  await shot("cosshop-1-mo.png");

  // bấm tên: chỉ mặc thử, không gửi gì; bấm lại thì bỏ
  await click(pickBtn("s_hat_dat"));
  p = await probe();
  check(
    rowOf(p, "s_hat_dat").selected &&
      rowOf(p, "s_hat_dat").pressed === "true" &&
      !rowOf(p, "s_hat_re").selected &&
      p.sent.length === 0 &&
      p.sentOther === 0,
    "bấm tên món: đánh dấu mặc thử, KHÔNG gửi tin nào",
  );
  await click(pickBtn("s_hat_re"));
  p = await probe();
  check(
    rowOf(p, "s_hat_re").selected && !rowOf(p, "s_hat_dat").selected,
    "chọn món khác: dấu chuyển sang món đó (chỉ một món mặc thử)",
  );
  await click(pickBtn("s_hat_re"));
  p = await probe();
  check(
    p.rows.every((r) => !r.selected && r.pressed === "false"),
    "bấm lại món đang mặc thử: bỏ mặc thử",
  );

  // mua: bấm đúp ĐỒNG BỘ (hai `click()` cùng một lượt chạy trong trang: không phụ thuộc tốc độ khung / độ trễ bộ hẹn giờ của runner chậm, AGENTS.md bài học (2)) vẫn chỉ một tin;
  // rồi một cú bấm CHUỘT thật vào món khác gửi đúng một tin; hộp vẫn mở
  await evalJs(
    `(() => { const b = document.querySelector('${buyBtn("s_acc_a")}'); b.click(); b.click(); return 0; })()`,
  );
  await click(buyBtn("s_hat_re"));
  p = await probe();
  check(
    p.sent.length === 2 && p.sentOther === 0,
    `bấm đúp đồng bộ một món + bấm chuột một món khác: gửi ĐÚNG hai lookBuy (${p.sent.length})`,
  );
  check(
    p.sent.filter((m) => m.id === "s_acc_a").length === 1 &&
      p.sent.filter((m) => m.id === "s_hat_re").length === 1,
    `mỗi món đúng một tin, kể cả món bị bấm đúp (${JSON.stringify(p.sent)})`,
  );
  check(
    p.sent.every((m) => m.npcId === NPC),
    `mọi tin có npcId người bán (${JSON.stringify(p.sent[0])})`,
  );
  check(p.open && p.uiOpen, "mua xong hộp vẫn MỞ (chờ máy chủ đáp)");

  // máy chủ đáp: wardrobe (đã có) + ví còn 200
  await emitWardrobe(["s_hat_re"]);
  await setCoin(200);
  await waitUntilTrue(
    () => evalJs(`document.querySelector('${buyBtn("s_hat_re")}').textContent === 'Đã có'`),
    5000,
    100,
  );
  p = await probe();
  check(
    rowOf(p, "s_hat_re").buy === "Đã có" &&
      rowOf(p, "s_hat_re").buyDisabled &&
      rowOf(p, "s_hat_re").owned,
    "sau tin wardrobe: dòng chuyển 'Đã có', nút khoá, viền xanh",
  );
  check(
    rowOf(p, "s_acc_a").buyDisabled &&
      rowOf(p, "s_acc_a").miss === "Thiếu 1.600 Linh thạch" &&
      p.status.startsWith("Ngươi có 200 Linh thạch."),
    `ví còn 200: nút các món khác khoá theo ví mới (${rowOf(p, "s_acc_a").miss} / ${p.status})`,
  );
  await shot("cosshop-2-da-mua.png");

  // bấm nút khoá (kể cả gỡ `disabled` bằng tay) KHÔNG gửi gì
  await evalJs(`document.querySelector('${buyBtn("s_acc_a")}').click(); 0`);
  await evalJs(
    `{ const b = document.querySelector('${buyBtn("s_acc_a")}'); b.disabled = false; b.click(); } 0`,
  );
  await evalJs(
    `{ const b = document.querySelector('${buyBtn("s_hat_re")}'); b.disabled = false; b.click(); } 0`,
  );
  await frames(3);
  p = await probe();
  check(
    p.sent.length === 2 && p.open,
    `bấm nút khoá (kể cả gỡ \`disabled\` bằng tay: thiếu tiền, đã có): KHÔNG gửi thêm gì (${p.sent.length})`,
  );

  // đủ ví lại thì mua được món khác
  await setCoin(5000);
  await frames(3);
  p = await probe();
  check(
    !rowOf(p, "s_acc_b").buyDisabled && rowOf(p, "s_acc_b").buy === "Mua",
    "ví tăng: nút của món chưa có bật lại",
  );

  // Esc và ✕ đóng mà không gửi thêm gì; mở lại không nhớ món mặc thử dở
  await click(pickBtn("s_acc_a"));
  await key("Escape");
  p = await probe();
  check(!p.open && !p.uiOpen && p.sent.length === 2, "Esc: đóng hộp, KHÔNG gửi thêm gì");
  check(p.onCanvas, `Esc: focus trả về canvas game, không rơi về BODY (${p.activeTag})`);
  await evalJs("window.__sent.length = 0; 0");
  await openShop({ owned: ["s_hat_re"], coin: 5000 });
  p = await probe();
  check(
    p.rows.every((r) => !r.selected),
    "mở lại: không nhớ món mặc thử dở",
  );
  await click("#cs-close");
  p = await probe();
  check(!p.open && !p.uiOpen && p.sent.length === 0, "bấm ✕: đóng hộp, không gửi gì");
  check(p.onCanvas, `bấm ✕: focus trả về canvas game (${p.activeTag})`);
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
    await openShop({ owned: [], coin: 2000 });
    p = await probe();
    check(p.open, "hộp Tiệm Phục Sức mở");
    check(
      p.rect.x >= -0.5 && p.rect.x + p.rect.w <= p.vw + 0.5,
      `hộp gọn ngang (x ${Math.round(p.rect.x)}, rộng ${Math.round(p.rect.w)} <= ${p.vw})`,
    );
    check(
      p.rect.y >= -0.5 && p.rect.y + p.rect.h <= p.vh + 0.5,
      `hộp gọn dọc (đáy ${Math.round(p.rect.y + p.rect.h)} <= ${p.vh})`,
    );
    check(p.minBtn >= 40, `mọi nút >= 40 px (nhỏ nhất ${Math.round(p.minBtn)})`);
    check(
      p.rows.every((r) => r.pickW >= r.rowW - 24 && !r.priceClip && !r.buyClip),
      "tên + mô tả chiếm trọn hàng, giá và nút không bị cắt chữ (kể cả màn 320 px)",
    );
    await shot(`cosshop-3-${w}x${h}.png`);
    await tap(pickBtn("s_acc_a"));
    p = await probe();
    check(rowOf(p, "s_acc_a").selected && p.sent.length === 0, "chạm tên: mặc thử, không gửi gì");
    await tap(buyBtn("s_acc_a"));
    p = await probe();
    check(
      p.sent.length === 1 && p.sent[0].id === "s_acc_a" && p.open,
      `chạm Mua: gửi một lookBuy đúng món, hộp vẫn mở (${p.sent.length})`,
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
