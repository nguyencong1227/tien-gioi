/* global console, process, Buffer */
// Kiểm hộp chọn tầng ở Thủ Môn Vô Nhai Uyên (T5 lát 3, #2056) trong Chrome thật (phòng giả `?skills=mock&debug=1`; `window.__mockTower.openGate(best)` gửi tin `soul` mang tầng cao nhất
// qua `room.emit` rồi mở hộp ở Thủ Môn giả; từ #2125 `TOWER_NPCS` = ["vo_nhai"] nên có thêm một mục đường THẬT: đứng gần Diêu Không bấm F mở hộp, đi xa tự đóng, Thủ Môn bí cảnh vẫn hộp thoại thường):
//   Máy tính (chuột + bàn phím): chưa thắng gì -> chỉ tầng 1 mở và được chọn sẵn; thắng tới 12 -> mở 1..13, chọn sẵn 13; chọn tầng khác (chuột / mũi tên) đổi chữ tả tầng + nhãn nút; tầng chưa mở
//   không chọn được; Enter và nút "Vào tầng N" gửi ĐÚNG một tin `towerEnter { npcId, floor }` rồi đóng hộp; Esc đóng không gửi gì; tin `soul` mới lúc hộp mở mở thêm tầng, giữ tầng đang chọn.
//   Điện thoại (390x844, 320x568, chạm thật): hộp nằm gọn trong màn, mọi ô >= 40 px, chạm chọn tầng rồi chạm "Vào tầng" gửi đúng tin.
//   npm run e2e:thu-mon-thap -w server   (hoặc: node client/scripts/check-thu-mon-thap.mjs [--url <client đang chạy sẵn>] [--shots <thư mục ảnh>] [--slow-frame <ms>])
//   Phục vụ `client/dist` bằng máy chủ tĩnh của chính script (`dist-url.mjs`): chạy `npm run build -w client` trước (hoặc truyền --url).
import fs from "node:fs";
import path from "node:path";
import WebSocket from "ws";
import { resolveDistUrl } from "./dist-url.mjs";
import { launchChrome } from "./chrome-launch.mjs";
import { waitUntilTrue } from "./chrome-wait.mjs";
import { makeFrames, makeSettle } from "./chrome-frames.mjs";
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
let launched = null;
try {
  launched = await launchChrome({ name: "thu-mon-thap", extraArgs: MOUSE_FLAGS });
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
  const settleModal = makeSettle({ evalJs, frames }); // tấm trượt đã hiện và đứng yên qua vài KHUNG (chrome-frames.mjs)
  await send("Runtime.enable");
  await send("Page.enable");
  // Gói đã build có service worker (`sw.js`): nó phục vụ chunk lười từ kho của nó mà Fetch.* KHÔNG thấy, làm ca "chunk tải lỗi" thấy hộp vẫn mở. Bỏ qua service worker (như check-npc-wuxia).
  await send("Network.enable");
  await send("Network.setBypassServiceWorker", { bypass: true });
  await send("Fetch.enable", { patterns: [{ urlPattern: "*ui-panels*" }] });
  await send("Page.addScriptToEvaluateOnNewDocument", {
    source:
      "try{localStorage.setItem('tg_newbie_guide_dismissed','1');localStorage.setItem('tg_quality','high');}catch(e){}" +
      slowFrameSource(slowFrameMs()),
  });
  const load = async () => {
    await evalJs("window.__isOldPage = true; 0");
    await send("Page.navigate", { url: `${BASE_URL}/?skills=mock&n=4&realm=4&debug=1` });
    const ready = await waitUntilTrue(
      () =>
        evalJs(
          "Boolean(!window.__isOldPage && window.__ui && window.__scene && window.__scene.me && window.__scene.me() && window.__mockTower && window.__mockTower.openGate)",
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
    await evalJs(
      "window.__sent = []; { const r = window.__scene.room; const orig = r.send; r.send = (t, d) => { window.__sent.push([t, d]); return orig && orig.call(r, t, d); }; } 0",
    );
  };
  /** Mở hộp với tầng cao nhất `best` (bơm lặp tới khi hộp hiện thật: Vite lạnh có thể nạp lại trang giữa chừng). */
  const openGate = async (best) => {
    const ok = await waitUntilTrue(
      async () => {
        try {
          return await evalJs(
            `(() => { window.__mockTower.openGate(${best}); const m = document.getElementById('tower-gate-modal'); return !m.hidden && m.getBoundingClientRect().height > 0 && window.__ui.getTowerBest() === ${best}; })()`,
          );
        } catch {
          return false;
        }
      },
      30000,
      300,
    );
    if (!ok) throw new Error(`hộp chọn tầng không mở được (best ${best})`);
    // tấm trượt lên có hiệu ứng: đợi nó đứng yên qua vài KHUNG (không phải vài ms: hai lần đo cách nhau bằng đồng hồ tường có thể cùng rơi vào lúc tấm CHƯA bắt đầu trượt, CI lượt 4 / 5) rồi mới đo hình học
    await settleModal("tower-gate-modal");
  };
  const probe = () =>
    J(`(() => {
      const m = document.getElementById('tower-gate-modal');
      const r = m.getBoundingClientRect();
      const radios = [...document.querySelectorAll('#tg-grid input[type=radio]')];
      const chip = (i) => { const q = i.closest('label').getBoundingClientRect(); return Math.min(q.width, q.height); };
      const checked = radios.find((i) => i.checked);
      return {
        open: !m.hidden, vw: innerWidth, vh: innerHeight, rect: { x: r.x, y: r.y, w: r.width, h: r.height },
        total: radios.length, enabled: radios.filter((i) => !i.disabled).length,
        maxEnabled: Math.max(0, ...radios.filter((i) => !i.disabled).map((i) => Number(i.value))),
        checked: checked ? Number(checked.value) : null,
        minChip: radios.length ? Math.min(...radios.map(chip)) : 0,
        progress: document.getElementById('tg-progress').textContent,
        detail: document.getElementById('tg-detail').textContent,
        enterText: document.getElementById('tg-enter').textContent,
        greeting: document.getElementById('tg-greeting').textContent,
        req: document.getElementById('tg-req').textContent,
        legends: document.querySelectorAll('#tg-grid legend').length,
        active: document.activeElement ? document.activeElement.id || document.activeElement.type || document.activeElement.tagName : null,
        activeValue: document.activeElement && document.activeElement.type === 'radio' ? Number(document.activeElement.value) : null,
        sent: window.__sent.map((s) => ({ t: s[0], d: s[1] })),
      };
    })()`);
  const centre = (selector) =>
    J(
      `(() => { const b = document.querySelector(${JSON.stringify(selector)}); b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`,
    );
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
    await frames(5);
  };
  const VK = { Enter: 13, Escape: 27, ArrowLeft: 37, ArrowRight: 39, f: 70 };
  const key = async (k, code) => {
    await send("Input.dispatchKeyEvent", {
      type: "keyDown",
      key: k,
      code: code ?? k,
      windowsVirtualKeyCode: VK[k] ?? 0,
    });
    await send("Input.dispatchKeyEvent", {
      type: "keyUp",
      key: k,
      code: code ?? k,
      windowsVirtualKeyCode: VK[k] ?? 0,
    });
    await frames(3);
  };
  const shot = async (name) => {
    if (!SHOTS) return;
    const png = await send("Page.captureScreenshot", { format: "png" });
    fs.mkdirSync(SHOTS, { recursive: true });
    fs.writeFileSync(path.join(SHOTS, name), Buffer.from(png.result.data, "base64"));
  };
  const chip = (n) => `#tg-grid input[value="${n}"]`;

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

  await openGate(0);
  let p = await probe();
  check(
    p.total === 40 && p.legends === 8,
    `40 ô tầng trong 8 đoạn (${p.total} ô, ${p.legends} đoạn)`,
  );
  check(
    p.enabled === 1 && p.maxEnabled === 1 && p.checked === 1,
    `chưa thắng gì: chỉ tầng 1 mở và chọn sẵn (${p.enabled} ô mở, chọn ${p.checked})`,
  );
  check(p.progress === "Chưa thắng tầng nào · vào được tầng 1.", `dòng tiến độ (${p.progress})`);
  check(
    p.enterText === "Vào tầng 1" && p.detail.startsWith("Tầng 1:"),
    `nút + chữ tả tầng 1 (${p.enterText} / ${p.detail.slice(0, 40)})`,
  );
  check(
    p.req.includes("Nguyên Anh") && p.req.includes("chỉ đội trưởng"),
    "điều kiện vào nêu cảnh giới và đội trưởng",
  );
  const focusInside = await evalJs(
    "document.getElementById('tower-gate-modal').contains(document.activeElement)",
  );
  check(focusInside === true, "mở hộp: tiêu điểm bàn phím nằm TRONG hộp");
  check(p.greeting.length > 0, `lời chào của Thủ Môn (${p.greeting.slice(0, 30)}...)`);
  check(p.minChip >= 40, `mọi ô >= 40 px (nhỏ nhất ${Math.round(p.minChip)})`);
  check(
    p.rect.x >= 0 && p.rect.y >= 0 && p.rect.x + p.rect.w <= p.vw && p.rect.y + p.rect.h <= p.vh,
    "hộp nằm gọn trong màn",
  );
  await key("Escape");
  p = await probe();
  check(!p.open && p.sent.length === 0, "Esc đóng hộp, KHÔNG gửi gì");
  // đóng xong không để lại mục mồ côi trong `modalStack` (nếu còn, Esc kế tiếp bị "đóng" một hộp không có thật và nuốt mất)
  check(
    (await evalJs("window.__ui.closeTopModal()")) === false,
    "đóng hộp xong: modalStack sạch (Esc kế không bị nuốt)",
  );

  // nút ✕ đóng hộp, không gửi gì
  await openGate(3);
  await click("#tg-close");
  p = await probe();
  check(!p.open && p.sent.length === 0, "nút ✕ đóng hộp, KHÔNG gửi gì");

  await openGate(12);
  p = await probe();
  check(
    p.enabled === 13 && p.maxEnabled === 13 && p.checked === 13,
    `thắng tới 12: mở 1..13, chọn sẵn 13 (${p.enabled} ô mở, chọn ${p.checked})`,
  );
  check(
    p.progress === "Đã thắng tới tầng 12 / 40 · vào được tới tầng 13.",
    `dòng tiến độ (${p.progress})`,
  );
  check(p.enterText === "Vào tầng 13", `nhãn nút (${p.enterText})`);
  await shot("thu-mon-1-mo.png");

  await click(chip(5));
  p = await probe();
  check(
    p.checked === 5 && p.enterText === "Vào tầng 5" && p.detail.startsWith("Tầng 5:"),
    `chuột chọn tầng 5: nhãn + chữ tả đổi (${p.enterText})`,
  );
  await click(chip(20)); // tầng chưa mở: ô bị vô hiệu
  p = await probe();
  check(p.checked === 5 && p.enterText === "Vào tầng 5", "bấm tầng 20 chưa mở: lựa chọn KHÔNG đổi");

  // bàn phím: focus vào ô đang chọn rồi mũi tên (radio thường: đổi lựa chọn)
  await evalJs(`document.querySelector(${JSON.stringify(chip(5))}).focus(); 0`);
  await key("ArrowRight");
  p = await probe();
  check(p.checked === 6 && p.detail.startsWith("Tầng 6:"), `mũi tên phải: tầng 6 (${p.checked})`);
  await key("ArrowLeft");
  await key("ArrowLeft");
  p = await probe();
  check(p.checked === 4 && p.enterText === "Vào tầng 4", `mũi tên trái x2: tầng 4 (${p.checked})`);
  // tin soul mới lúc hộp còn mở: mở thêm tầng, giữ tầng đang chọn
  await evalJs(
    "window.__scene.room.emit('soul', { kiep: 1, duyen: 0, unlocks: {}, origins: [], tower: 13 }); 0",
  );
  await frames(3);
  p = await probe();
  check(
    p.enabled === 14 && p.maxEnabled === 14 && p.checked === 4,
    `vừa thắng tầng 13 lúc hộp mở: mở tới 14, giữ tầng đang chọn 4 (${p.enabled} mở, chọn ${p.checked})`,
  );
  // Enter trong lưới gửi tin
  await evalJs(`document.querySelector(${JSON.stringify(chip(4))}).focus(); 0`);
  await key("Enter");
  p = await probe();
  check(!p.open, "Enter đóng hộp");
  check(
    p.sent.length === 1 &&
      p.sent[0].t === "towerEnter" &&
      p.sent[0].d.floor === 4 &&
      p.sent[0].d.npcId === "thu_mon",
    `Enter gửi đúng MỘT towerEnter tầng 4 (${JSON.stringify(p.sent)})`,
  );

  // nút Vào tầng
  await evalJs("window.__sent.length = 0; 0");
  await openGate(13);
  p = await probe();
  check(
    p.checked === 14,
    `mở lại hộp: chọn sẵn tầng mới nhất mở được (14), không giữ tầng 4 của lần trước (${p.checked})`,
  );
  await click(chip(9));
  await click("#tg-enter");
  p = await probe();
  check(
    !p.open && p.sent.length === 1 && p.sent[0].d.floor === 9,
    `nút "Vào tầng 9" gửi towerEnter tầng 9 rồi đóng (${JSON.stringify(p.sent)})`,
  );
  check(pageErrors === 0, `0 lỗi trang (${pageErrors})`);

  // ---------------- Thủ Môn THẬT (`TOWER_NPCS` = ["vo_nhai"], #2055 / #2125) ----------------
  console.log("\n--- Thủ Môn thật `vo_nhai` ở Lạc Hà Trấn (đứng gần, bấm F) ---");
  await load();
  /** Đặt người chơi giả ở (x, y) (cả vị trí thật lẫn vị trí dự đoán mà cảnh dùng) rồi chờ `closestNpcId` đúng ý (null = không NPC nào trong tầm). */
  const standAt = async (x, y, npcId) => {
    await evalJs(
      `(() => { const s = window.__scene; const me = s.me(); me.x = ${x}; me.y = ${y}; s.predX = ${x}; s.predY = ${y}; return 1; })()`,
    );
    return waitUntilTrue(
      () => evalJs(`window.__scene.closestNpcId === ${JSON.stringify(npcId)}`),
      15000,
      100,
    );
  };
  // Chỗ đứng của NPC đọc từ CẢNH (khu dân cư dời NPC, không viết cứng toạ độ)
  await waitUntilTrue(
    () => evalJs("['vo_nhai', 'thu_mon'].every((id) => window.__scene.npcs.has(id))"),
    15000,
    100,
  );
  const choNpc = JSON.parse(
    await evalJs(
      "JSON.stringify([...window.__scene.npcs.values()].map((n) => ({ id: n.id, x: n.x, y: n.y })))",
    ),
  );
  const cho = (id) => choNpc.find((n) => n.id === id);
  /** Điểm cách mọi NPC ít nhất 300 px: dò ngang từ Diêu Không sang đông. */
  const xaMoiNpc = () => {
    const { x, y } = cho("vo_nhai");
    for (let dx = 300; ; dx += 50)
      if (choNpc.every((n) => Math.hypot(n.x - x - dx, n.y - y) >= 300)) return [x + dx, y];
  };
  check(
    await standAt(cho("vo_nhai").x, cho("vo_nhai").y + 40, "vo_nhai"),
    "đứng gần Diêu Không: NPC gần nhất là vo_nhai",
  );
  await evalJs("window.__sent.length = 0; 0");
  await key("f", "KeyF");
  check(
    await waitUntilTrue(() => evalJs("window.__ui.isTowerGateOpen()"), 15000, 100),
    "bấm F: mở hộp chọn tầng (không phải hộp thoại thường)",
  );
  await settleModal("tower-gate-modal");
  p = await probe();
  check(
    (await evalJs("window.__ui.getTowerGateNpc()")) === "vo_nhai" &&
      p.sent.every((x) => x.t !== "talk"),
    `hộp mở cho vo_nhai và KHÔNG gửi tin talk (${JSON.stringify(p.sent.map((x) => x.t))})`,
  );
  const greet = await evalJs("document.getElementById('tg-greeting').textContent");
  check(
    greet.startsWith("Vô Nhai Uyên là tháp bốn mươi tầng"),
    `hộp hiện lời chào của client (không phải lời thoại NPC: bản dựng cắt bỏ) (${greet.slice(0, 40)}...)`,
  );
  await shot("thu-mon-3-that.png");
  // đi xa khỏi tầm: hộp mở cho Thủ Môn THẬT thì tự đóng
  check(await standAt(...xaMoiNpc(), null), "đi xa khỏi mọi NPC: closestNpcId = null");
  check(
    await waitUntilTrue(() => evalJs("!window.__ui.isTowerGateOpen()"), 15000, 100),
    "rời tầm Diêu Không: hộp chọn tầng tự đóng",
  );
  // Thủ Môn bí cảnh (không thuộc TOWER_NPCS): bấm F vẫn là hộp thoại thường (gửi talk), KHÔNG mở hộp chọn tầng
  check(
    await standAt(cho("thu_mon").x, cho("thu_mon").y + 44, "thu_mon"),
    "đứng gần Thủ Môn bí cảnh: NPC gần nhất là thu_mon",
  );
  await evalJs("window.__sent.length = 0; 0");
  await key("f", "KeyF");
  await waitUntilTrue(() => evalJs("window.__sent.some((x) => x[0] === 'talk')"), 15000, 100);
  p = await probe();
  check(
    !(await evalJs("window.__ui.isTowerGateOpen()")) &&
      p.sent.some((x) => x.t === "talk" && x.d.npcId === "thu_mon"),
    `Thủ Môn bí cảnh: gửi talk thu_mon, KHÔNG mở hộp chọn tầng (${JSON.stringify(p.sent)})`,
  );
  check(pageErrors === 0, `0 lỗi trang (${pageErrors})`);

  // ---------------- Chunk nạp lười tải LỖI ----------------
  console.log("\n--- chunk ui-panels tải lỗi rồi thử lại ---");
  blockPanels = true;
  await load();
  await evalJs("window.__mockTower.openGate(5); 0");
  // chờ ĐIỀU KIỆN (báo lỗi tải đã hiện) rồi mới kiểm hộp không mở, không chờ thời gian cố định
  await waitUntilTrue(
    () =>
      evalJs(
        "[...document.querySelectorAll('#toast p')].some((e) => e.textContent.includes('Chưa tải được hộp chọn tầng'))",
      ),
    15000,
    100,
  );
  p = await probe();
  check(!p.open, "chunk không tải được: hộp KHÔNG mở");
  check(
    (await evalJs("window.__ui.isTowerGateOpen()")) === false,
    "cờ ý định mở đã tắt (lần bấm sau thử lại được)",
  );
  const failToast = await evalJs(
    "[...document.querySelectorAll('#toast p')].map((e) => e.textContent).join(' | ')",
  );
  check(failToast.includes("Chưa tải được hộp chọn tầng"), `báo cho người chơi (${failToast})`);
  blockPanels = false;
  await openGate(5);
  p = await probe();
  check(p.open && p.checked === 6, `hết lỗi mạng: bấm lại mở được, chọn sẵn tầng 6 (${p.checked})`);
  check(pageErrors === 0, `0 lỗi trang (${pageErrors})`);

  // ---------------- Điện thoại ----------------
  for (const [w, h] of [
    [390, 844],
    [320, 568],
  ]) {
    console.log(`\n--- điện thoại ${w}x${h} (chạm) ---`);
    await send("Emulation.setDeviceMetricsOverride", {
      width: w,
      height: h,
      deviceScaleFactor: 2,
      mobile: true,
    });
    await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
    await load();
    await openGate(25);
    p = await probe();
    check(
      p.enabled === 26 && p.checked === 26,
      `thắng tới 25: mở 26 tầng, chọn sẵn 26 (${p.enabled}, ${p.checked})`,
    );
    check(
      p.rect.x >= -0.5 && p.rect.x + p.rect.w <= p.vw + 0.5,
      `hộp gọn ngang (x ${Math.round(p.rect.x)}, rộng ${Math.round(p.rect.w)} <= ${p.vw})`,
    );
    check(
      p.rect.y + p.rect.h <= p.vh + 0.5,
      `hộp gọn dọc (đáy ${Math.round(p.rect.y + p.rect.h)} <= ${p.vh})`,
    );
    check(p.minChip >= 40, `mọi ô >= 40 px (nhỏ nhất ${Math.round(p.minChip)})`);
    await shot(`thu-mon-2-${w}x${h}.png`);
    await tap(chip(7));
    p = await probe();
    check(p.checked === 7 && p.enterText === "Vào tầng 7", `chạm thật chọn tầng 7 (${p.checked})`);
    await tap("#tg-enter");
    p = await probe();
    check(
      !p.open && p.sent.length === 1 && p.sent[0].t === "towerEnter" && p.sent[0].d.floor === 7,
      `chạm "Vào tầng 7" gửi towerEnter tầng 7 (${JSON.stringify(p.sent)})`,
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
