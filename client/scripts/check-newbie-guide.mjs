/* global console, process, Buffer */
// Kiểm CHỈ DẪN NGƯỜI MỚI (#673, #674) trong Chrome THẬT (`?skills=mock`, không cần máy chủ; KHÔNG đặt cờ bỏ qua nên hộp tự mở lần đầu như người mới thật):
//  - hai nút ở chân hộp ("Xem tất cả phím tắt" / "Đã Hiểu") đều >= 44 px, KHÔNG vỡ chữ (một dòng: chiều cao nhỏ hơn 2 dòng chữ + đệm) và không tràn; nút phím tắt không bị ép hẹp hơn chữ của nó
//    (trước đây `.auth-btn-primary` rộng 100 % ép nó còn 44 x 97 px, chữ xuống 5 dòng, nút "Đã Hiểu" cao 97 px); ở cảm ứng THẬT (`data-input="touch"`) nút phím tắt bị CSS ẩn và "Đã Hiểu" chiếm cả hàng; Chrome không đầu chỉ GIẢ khung (`mobile`) mà con trỏ vẫn là chuột nên ở bốn khung này nút phím tắt vẫn HIỆN và được đo như mọi khung;
//  - có thẻ "Chiêu Thức" nói quyển học ở Túi đồ (nút Học), phím L U I O và bảng Công pháp, nhãn phím theo phím ĐANG GÁN (đổi phím thì chữ đổi theo);
//  - Esc / Cách đóng hộp.
// Ở bốn khung nhìn (1280x720 chuột; 844x390, 390x844, 360x640 CẢM ỨNG THẬT: `Emulation.setTouchEmulationEnabled`, `data-input="touch"`): ở cảm ứng hộp chỉ dẫn / dòng chào nêu NÚT thay vì phím (#690). Có thể chụp ảnh: `--shots <thư mục>`. Mặc định tự dựng Vite của cây này trên cổng trống (tự tắt khi xong); `--url` để dùng client đang chạy sẵn.
// Cuối cùng một lượt 1280x720 với `?gd=tulam` (giao diện tự làm, #1830; kèm sáu chỗ tĩnh của lát 6 và sáu chỗ do mã ghi của lát 7): năm thẻ có đủ cặp emoji cũ / hình tự vẽ và bảng còn lớp tối phủ màn.
//   node client/scripts/check-newbie-guide.mjs [--url <client đang chạy sẵn, tuỳ chọn>] [--slow-frame <ms>] [--shots /tmp/tg-b-shots]
import fs from "node:fs";
import path from "node:path";
import WebSocket from "ws";
import { resolveClientUrl } from "./client-url.mjs";
import { launchChrome } from "./chrome-launch.mjs";
import { waitUntilTrue } from "./chrome-wait.mjs";
import { slowFrameMs, slowFrameSource } from "./slow-frame.mjs";

const argOf = (name, dflt) => {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : dflt;
};
const BASE_URL = await resolveClientUrl(argOf("--url", ""));
const SHOTS = argOf("--shots", "");
let launched = null;
let failures = 0;
const check = (ok, msg) => {
  console.log(`  ${ok ? "✓" : "✗"} ${msg}`);
  if (!ok) failures++;
};
try {
  launched = await launchChrome({ name: "newbie-guide" });
  const page = launched.page;
  if (!page) throw new Error("Không tìm thấy Chrome page target.");
  const ws = new WebSocket(page.webSocketDebuggerUrl);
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
  await send("Runtime.enable");
  await send("Page.enable");
  await send("Page.addScriptToEvaluateOnNewDocument", {
    // KHÔNG đặt `tg_newbie_guide_dismissed`: người mới thật thấy hộp chỉ dẫn tự mở
    // `--slow-frame <ms>` (hoặc `TG_SLOW_FRAME_MS`): giả lập runner khung chậm, xem `slow-frame.mjs`
    source: `try{localStorage.removeItem('tg_newbie_guide_dismissed');localStorage.setItem('tg_quality','high');localStorage.removeItem('tg_reduced_motion')}catch(e){}${slowFrameSource(slowFrameMs())}`,
  });
  const pressKey = async (key, code, vk, text) => {
    await send("Input.dispatchKeyEvent", {
      type: text ? "keyDown" : "rawKeyDown",
      key,
      code,
      windowsVirtualKeyCode: vk,
      nativeVirtualKeyCode: vk,
      ...(text ? { text } : {}),
    });
    await send("Input.dispatchKeyEvent", {
      type: "keyUp",
      key,
      code,
      windowsVirtualKeyCode: vk,
      nativeVirtualKeyCode: vk,
    });
  };
  // Mở LẠI bảng Chỉ dẫn từ Cài đặt (A gợi ý ở review #1963, 07/12): bảng chỉ tự mở MỘT lần, còn lối mở lại cũ là bấm dòng gợi ý phím `#help`, vốn ẩn trên cảm ứng, cửa sổ <= 760 px và cửa sổ máy tính thấp
  // <= 540 px. Nút "Xem lại chỉ dẫn" ở Cài đặt phải: là <button> thật, nhận chạm / bấm THẬT, mở bảng và bảng KHÔNG bị `click` ma của chính cú bấm đó đóng ngay (nút gắn bằng `click`, không `bindTap` ở
  // `pointerdown`: bảng hiện ngay dưới ngón rồi `click` rơi vào nút của bảng; bài học #1959 / #1962), Esc đóng bảng mà Cài đặt vẫn mở và focus TRẢ VỀ đúng nút (trước đây luôn về `#help` đã ẩn).
  const reopenFromSettings = async (tag, touch) => {
    await evalJs("window.__ui.toggleSettingsModal(true); 0");
    const settingsUp = await waitUntilTrue(
      () =>
        evalJs(
          "Boolean(document.getElementById('set-open-guide')) && !document.getElementById('settings-modal').hidden",
        ),
      8000,
      100,
    );
    check(settingsUp, `${tag}: Cài đặt mở và có nút "Xem lại chỉ dẫn"`);
    if (!settingsUp) return;
    const readPos = () =>
      J(`(() => {
      const b = document.getElementById('set-open-guide'); b.scrollIntoView({ block: 'center' });
      const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, hit = document.elementFromPoint(x, y);
      return { x, y, h: Math.round(r.height), shown: getComputedStyle(b).display !== 'none' && r.width > 0, tag: b.tagName, type: b.getAttribute('type'), hit: hit === b || b.contains(hit) };
    })()`);
    // Ở khung điện thoại Cài đặt là tấm TRƯỢT lên: đo vị trí ngay lúc mở là đo giữa lúc đang trượt (chạm trượt ra ngoài nút). Chờ THEO ĐIỀU KIỆN tới khi vị trí đứng yên 3 lần đo liền
    let pos = await readPos();
    let still = 0;
    await waitUntilTrue(
      async () => {
        const p = await readPos();
        still = p.x === pos.x && p.y === pos.y ? still + 1 : 0;
        pos = p;
        return still >= 3;
      },
      8000,
      60,
    );
    check(
      pos.shown && pos.tag === "BUTTON" && pos.type === "button",
      `${tag}: nút "Xem lại chỉ dẫn" hiện, là <button type="button"> thật (${pos.tag} ${pos.type})`,
    );
    check(pos.hit, `${tag}: giữa nút nhận được lần chạm (không bị lớp nào chắn)`);
    if (touch) check(pos.h >= 44, `${tag}: nút cao ${pos.h} px (>= 44 trên cảm ứng)`);
    if (touch) {
      await send("Input.dispatchTouchEvent", {
        type: "touchStart",
        touchPoints: [{ x: pos.x, y: pos.y }],
      });
      await send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    } else {
      const m = { x: pos.x, y: pos.y, button: "left", clickCount: 1 };
      await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: pos.x, y: pos.y });
      await send("Input.dispatchMouseEvent", { type: "mousePressed", ...m });
      await send("Input.dispatchMouseEvent", { type: "mouseReleased", ...m });
    }
    const opened = await waitUntilTrue(() => evalJs("window.__ui.isNewbieGuideOpen()"), 5000, 100);
    check(opened, `${tag}: ${touch ? "chạm" : "bấm"} "Xem lại chỉ dẫn" mở bảng Chỉ dẫn`);
    if (!opened) return;
    // Cửa sổ 700 ms THEO ĐIỀU KIỆN: thăm dò mỗi 50 ms, bảng mà đóng ở BẤT KỲ lúc nào trong đó (click ma đến muộn) là đỏ; hết 700 ms mà bảng còn mở là đạt
    const closedEarly = await waitUntilTrue(
      async () => !(await evalJs("window.__ui.isNewbieGuideOpen()")),
      700,
      50,
    );
    check(
      !closedEarly,
      `${tag}: bảng Chỉ dẫn VẪN mở trong 700 ms sau khi bấm (không bị click ma của chính cú bấm đóng ngay)`,
    );
    const st = await J(`(() => {
      const m = document.getElementById('newbie-guide-modal'), r = m.getBoundingClientRect(), hit = document.elementFromPoint(r.left + r.width / 2, r.top + 30);
      return { top: Boolean(hit && m.contains(hit)), focusIn: m.contains(document.activeElement), chat: document.activeElement?.id === 'chat-input' };
    })()`);
    check(
      st.top && st.focusIn && !st.chat,
      `${tag}: bảng Chỉ dẫn nằm TRÊN Cài đặt và nhận focus (trên cùng ${st.top}, focus trong bảng ${st.focusIn}, focus ở ô chat ${st.chat})`,
    );
    await pressKey("Escape", "Escape", 27);
    const closed = await waitUntilTrue(
      async () => !(await evalJs("window.__ui.isNewbieGuideOpen()")),
      10000,
      100,
    );
    check(closed, `${tag}: Esc đóng bảng Chỉ dẫn`);
    const after = await J(
      `({ settingsUp: !document.getElementById('settings-modal').hidden, active: document.activeElement?.id ?? '' })`,
    );
    check(after.settingsUp, `${tag}: Cài đặt vẫn mở bên dưới sau khi đóng bảng Chỉ dẫn`);
    check(
      after.active === "set-open-guide",
      `${tag}: focus TRẢ VỀ nút "Xem lại chỉ dẫn" (đang ở "${after.active}")`,
    );
    if (!touch) {
      // bàn phím: Enter trên nút đang giữ focus cũng mở bảng (nút <button>: Enter tự sinh click), focus vào bảng chứ không bị Enter kéo về ô chat
      await evalJs("document.getElementById('set-open-guide').focus(); 0");
      await pressKey("Enter", "Enter", 13, "\r");
      const viaKey = await waitUntilTrue(
        () => evalJs("window.__ui.isNewbieGuideOpen()"),
        5000,
        100,
      );
      check(viaKey, `${tag}: Enter trên nút mở bảng Chỉ dẫn`);
      if (viaKey) {
        await waitUntilTrue(
          () =>
            evalJs(
              "document.getElementById('newbie-guide-modal').contains(document.activeElement)",
            ),
          3000,
          50,
        );
        const k = await J(
          `({ focusIn: document.getElementById('newbie-guide-modal').contains(document.activeElement), chat: document.activeElement?.id === 'chat-input' })`,
        );
        check(
          k.focusIn && !k.chat,
          `${tag}: sau Enter focus nằm trong bảng Chỉ dẫn (trong bảng ${k.focusIn}, ô chat ${k.chat})`,
        );
        await pressKey("Escape", "Escape", 27);
        await waitUntilTrue(
          async () => !(await evalJs("window.__ui.isNewbieGuideOpen()")),
          10000,
          100,
        );
        const a2 = await evalJs("document.activeElement?.id ?? ''");
        check(a2 === "set-open-guide", `${tag}: Esc sau Enter trả focus về nút (đang ở "${a2}")`);
      }
    }
    await evalJs("window.__ui.closeAllModals(); 0");
  };
  // khung chuột TRƯỚC, khung cảm ứng SAU: một khi Chrome bật giả lập cảm ứng thì không tắt lại được trong cùng phiên (như capture-viewports)
  for (const [W, H, mobile, realTouch] of [
    [1280, 720, false, false],
    [1280, 520, false, false], // cửa sổ máy tính THẤP (<= 540 px): `#help` ẩn (#1963), lối mở lại là nút trong Cài đặt
    [844, 390, true, true],
    [390, 844, true, true],
    [360, 640, true, true],
  ]) {
    console.log(`\n--- ${W}x${H}${mobile ? " (cảm ứng)" : ""} ---`);
    await send("Emulation.setDeviceMetricsOverride", {
      width: W,
      height: H,
      deviceScaleFactor: 1,
      mobile,
    });
    if (realTouch) {
      // cảm ứng THẬT (con trỏ chính là cảm ứng, `data-input="touch"`): `mobile` một mình chỉ giả khung nên con trỏ vẫn là chuột
      await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
      await send("Emulation.setEmitTouchEventsForMouse", {
        enabled: true,
        configuration: "mobile",
      });
    }
    // Đánh dấu tài liệu CŨ rồi mới điều hướng: điều kiện sẵn sàng KHÔNG được đúng trên tài liệu cũ (chưa kịp đổi trang)
    await evalJs("window.__isOldPage = true");
    await send("Page.navigate", { url: `${BASE_URL}/?skills=mock&n=2&debug=1` });
    const ready = await waitUntilTrue(
      () =>
        evalJs(
          "Boolean(!window.__isOldPage && window.__ui && window.__scene && window.__scene.me && window.__scene.me())",
        ),
      60000,
      300,
    );
    if (!ready) throw new Error(`${W}x${H}: cảnh mock không sẵn sàng sau 60 s`);
    // Chờ THEO ĐIỀU KIỆN thay `sleep(800)`: phông Noto Serif đã tải xong (đo chữ bằng phông dự phòng sẽ sai) và `data-input` đã đặt lên <html>
    const settled = await waitUntilTrue(
      () =>
        evalJs(
          `document.fonts.status === "loaded" && Boolean(document.documentElement.dataset.input)`,
        ),
      30000,
      100,
    );
    if (!settled) throw new Error(`${W}x${H}: phông chưa tải xong / thiếu data-input sau 30 s`);
    check(
      Boolean(await evalJs("window.__ui.isNewbieGuideOpen()")),
      "hộp chỉ dẫn tự mở khi vào game lần đầu (chưa có cờ đã đọc)",
    );
    const g = await J(`(() => {
      const m = document.getElementById('newbie-guide-modal'), k = document.getElementById('newbie-btn-keys'), d = document.getElementById('newbie-btn-dismiss');
      const r = (e) => { const b = e.getBoundingClientRect(); return { w: Math.round(b.width), h: Math.round(b.height), shown: getComputedStyle(e).display !== 'none' }; };
      const lh = parseFloat(getComputedStyle(k).lineHeight) || parseFloat(getComputedStyle(k).fontSize) * 1.3;
      return { keys: r(k), dismiss: r(d), fs: parseFloat(getComputedStyle(k).fontSize), lh, form: document.documentElement.dataset.form,
        sw: m.scrollWidth, cw: m.clientWidth, ow: document.documentElement.scrollWidth, vw: innerWidth,
        cards: [...document.querySelectorAll('#newbie-guide-modal .newbie-card')].map((c) => c.innerText.replace(/\\s+/g, ' ')),
        keysTextH: k.scrollHeight, keysTextW: k.scrollWidth, keysClientW: k.clientWidth };
    })()`);
    const touch = !g.keys.shown;
    check(
      g.dismiss.h >= 44 && g.dismiss.h < 80 && g.dismiss.w >= 150,
      `nút "Đã Hiểu" ${g.dismiss.w} x ${g.dismiss.h} px: >= 44, không bị kéo cao bất thường (< 80), đủ rộng`,
    );
    if (!touch) {
      check(g.keys.h >= 44, `nút phím tắt cao ${g.keys.h} px (>= 44)`);
      check(
        g.keysTextW <= g.keysClientW + 1,
        `nút phím tắt không tràn / không bị ép hẹp (chữ ${g.keysTextW}, nút ${g.keysClientW}, rộng ${g.keys.w} px)`,
      );
      check(
        g.keys.h < g.lh * 2 + 40,
        `nút phím tắt MỘT dòng chữ (cao ${g.keys.h} px, dòng ${Math.round(g.lh)} px; trước đây 97 px và 5 dòng)`,
      );
    } else {
      check(true, "cảm ứng: nút phím tắt ẩn (không bàn phím), 'Đã Hiểu' chiếm cả hàng");
    }
    check(
      g.sw <= g.cw + 1 && g.ow <= g.vw + 1,
      `không tràn ngang (hộp ${g.sw}/${g.cw}, trang ${g.ow}/${g.vw})`,
    );
    const input = await evalJs("document.documentElement.dataset.input");
    check(
      realTouch ? input === "touch" : input === "mouse",
      `data-input = ${input} (mong đợi ${realTouch ? "touch" : "mouse"})`,
    );
    const skill = g.cards.find((c) => c.startsWith("📖") || c.includes("Chiêu Thức"));
    check(
      Boolean(skill) && /Túi đồ/.test(skill) && /Học/.test(skill) && /Công pháp/.test(skill),
      `có thẻ Chiêu Thức nêu Túi đồ + nút Học + bảng Công pháp: "${(skill ?? "").slice(0, 140)}"`,
    );
    const visibleText = g.cards.join(" ");
    const dismissText = await evalJs("document.getElementById('newbie-btn-dismiss').innerText");
    // Dòng chào ở chat do WorldScene phát khi đăng ký xử lý tin (có thể SAU lúc hộp chỉ dẫn đã mở, nhất là ở khung đầu tiên còn lạnh khi máy tải nặng): chờ THEO ĐIỀU KIỆN,
    // không đọc ngay. Cả hai bản (phím / nút) đều mở đầu bằng "Chào mừng đạo hữu", nên ca kiểm bên dưới vẫn bắt được chào SAI bản.
    await waitUntilTrue(
      () => evalJs("/Chào mừng đạo hữu/.test(document.getElementById('chat')?.innerText ?? '')"),
      15000,
      100,
    );
    const chat = String(await evalJs("document.getElementById('chat')?.innerText ?? ''"));
    if (realTouch) {
      // người chơi cảm ứng KHÔNG có phím: chữ hiển thị nêu NÚT, không còn tên phím (#690)
      check(
        !/\bPhím\b|\bTab\b|Shift\+|\bEsc\b|\bEnter\b/.test(visibleText),
        `hộp chỉ dẫn ở cảm ứng không còn tên phím (Phím / Tab / Shift+ / Esc / Enter): "${visibleText.match(/\bPhím\b|\bTab\b|Shift\+\S*|\bEsc\b|\bEnter\b/)?.[0] ?? ""}"`,
      );
      check(
        /nút hướng cố định/.test(visibleText),
        "hộp chỉ dẫn ở cảm ứng nhắc cả kiểu NÚT HƯỚNG cố định (tg_touch_scheme = dpad, đổi ở Cài đặt), không chỉ cần điều khiển nổi",
      );
      check(
        /Chém/.test(visibleText) &&
          /Mục tiêu/.test(visibleText) &&
          /Đả tọa/.test(visibleText) &&
          /Nói/.test(visibleText),
        "hộp chỉ dẫn ở cảm ứng nêu các NÚT: Chém, Mục tiêu, Đả tọa, Nói",
      );
      check(
        !/Phím Cách|Esc/.test(dismissText) && /Đã Hiểu/.test(dismissText),
        `nút đóng ở cảm ứng: "${dismissText.replace(/\s+/g, " ")}" (không bảo bấm phím)`,
      );
      check(
        /nút Nói/.test(chat) && !/\(F\)/.test(chat),
        "dòng chào ở chat nêu nút Nói, không nêu phím (F)",
      );
      const qkey = await evalJs(
        "(() => { const k = document.querySelector('#quick-1 .qkey'); return k ? getComputedStyle(k).display : 'none'; })()",
      );
      check(qkey === "none", `số phím '1' trên ô nhanh bị ẩn ở cảm ứng (${qkey})`);
    } else {
      check(
        Boolean(skill) && /\bL\b.*\bU\b.*\bI\b.*\bO\b/.test(skill) && /Shift\+K/.test(skill),
        "thẻ Chiêu Thức ghi đúng phím mặc định L U I O và Shift+K (lấy theo phím đang gán)",
      );
      check(
        /Phím J/.test(visibleText) && /Phím Cách hoặc Esc/.test(dismissText),
        "chuột: chữ hiển thị vẫn là bản phím (Phím J..., Phím Cách hoặc Esc)",
      );
      check(/\(F\)/.test(chat), "chuột: dòng chào ở chat nêu phím (F)");
    }
    if (SHOTS) {
      const png = await send("Page.captureScreenshot", { format: "png" });
      fs.mkdirSync(SHOTS, { recursive: true });
      fs.writeFileSync(
        path.join(SHOTS, `chi-dan-${W}x${H}.png`),
        Buffer.from(png.result.data, "base64"),
      );
    }
    // đóng bằng phím Esc thật
    await send("Input.dispatchKeyEvent", {
      type: "rawKeyDown",
      key: "Escape",
      code: "Escape",
      windowsVirtualKeyCode: 27,
      nativeVirtualKeyCode: 27,
    });
    await send("Input.dispatchKeyEvent", {
      type: "keyUp",
      key: "Escape",
      code: "Escape",
      windowsVirtualKeyCode: 27,
      nativeVirtualKeyCode: 27,
    });
    // Chờ THEO ĐIỀU KIỆN thay `sleep(200)` cố định: trang đang bận (tải nặng) xử lý phím Esc muộn hơn 200 ms
    const closed = await waitUntilTrue(
      async () => !(await evalJs("window.__ui.isNewbieGuideOpen()")),
      10000,
      100,
    );
    check(closed, "hộp chỉ dẫn đã đóng");
    // Mở lại từ Cài đặt, ở MỌI khung (kể cả 1280x720 nơi `#help` còn hiện: nút phải chạy bất kể); riêng khung thấp / cảm ứng khẳng định thêm `#help` đã ẩn (lý do cần nút này)
    const tag = `${W}x${H}${mobile ? " cảm ứng" : ""}`;
    if (realTouch || H <= 540) {
      const helpShown = await evalJs(
        "(() => { const h = document.getElementById('help'); return Boolean(h) && getComputedStyle(h).display !== 'none'; })()",
      );
      check(!helpShown, `${tag}: dòng gợi ý phím #help ẩn (lối mở lại cũ không còn)`);
    }
    await reopenFromSettings(tag, realTouch);
  }
  // Bản giao diện tự làm (`?gd=tulam`, #1830 G3a-3; A yêu cầu ở #1943): đọc DOM THẬT ở khung máy tính: năm thẻ đều có đủ cặp emoji cũ (ẩn) + hình tự vẽ (hiện),
  // không còn emoji trần nào ngoài `.gd-cu`, và bảng vẫn làm TỐI phần màn còn lại (lớp bóng 100vmax không bị khung của bản tự làm nuốt)
  console.log("\n--- 1280x720 ?gd=tulam ---");
  await send("Emulation.setEmitTouchEventsForMouse", { enabled: false });
  await send("Emulation.setTouchEmulationEnabled", { enabled: false });
  await send("Emulation.setDeviceMetricsOverride", {
    width: 1280,
    height: 720,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await evalJs("window.__isOldPage = true");
  await send("Page.navigate", { url: `${BASE_URL}/?skills=mock&n=2&debug=1&gd=tulam` });
  const readyTuLam = await waitUntilTrue(
    () =>
      evalJs(
        "Boolean(!window.__isOldPage && window.__ui && window.__scene && window.__scene.me && window.__scene.me() && window.__ui.isNewbieGuideOpen())",
      ),
    60000,
    200,
  );
  check(readyTuLam, "?gd=tulam: trang nạp xong và hộp chỉ dẫn tự mở");
  if (readyTuLam) {
    const t = JSON.parse(
      await evalJs(`JSON.stringify({
        lop: document.documentElement.classList.contains('gd-tulam'),
        the: [...document.querySelectorAll('#newbie-guide-modal .newbie-icon')].map((ic) => {
          const cu = ic.querySelectorAll('.gd-cu');
          const moi = ic.querySelectorAll('svg.gd-moi');
          const r = moi[0] ? moi[0].getBoundingClientRect() : { width: 0, height: 0 };
          return {
            cu: cu.length,
            moi: moi.length,
            cuAn: cu[0] ? getComputedStyle(cu[0]).display === 'none' : false,
            moiHien: r.width >= 12 && r.height >= 12,
            tran: [...ic.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join(''),
          };
        }),
        bong: getComputedStyle(document.getElementById('newbie-guide-modal')).boxShadow,
      })`),
    );
    check(t.lop, "?gd=tulam: <html> có lớp gd-tulam");
    check(t.the.length === 5, `?gd=tulam: đủ năm thẻ (${t.the.length})`);
    check(
      t.the.every((x) => x.cu === 1 && x.moi === 1 && x.cuAn && x.moiHien),
      `?gd=tulam: mỗi thẻ đúng MỘT emoji cũ (ẩn) + MỘT hình tự vẽ (hiện, >= 12 px): ${JSON.stringify(t.the)}`,
    );
    check(
      t.the.every((x) => x.tran === ""),
      "?gd=tulam: không còn emoji / chữ trần trong ô ký hiệu ngoài .gd-cu",
    );
    // `100vmax` ở 1280x720 = 1280 px: lớp bóng lan 1280 px phải còn (bản đầu của khung tự làm thay cả box-shadow nên màn phía sau sáng trưng)
    check(
      /0px 0px 0px 1280px/.test(t.bong),
      `?gd=tulam: bảng vẫn có lớp tối phủ màn (box-shadow lan 1280 px): ${t.bong}`,
    );
    // G3a-3 lát 6 (#1945): sáu chỗ emoji tĩnh còn lại của index.html. Đọc DOM SAU KHI trò chơi đã chạy (mã ghi `textContent` lên chỗ chứa là cặp mất ngay):
    // mỗi chỗ còn đúng MỘT emoji cũ (ẩn) + MỘT hình tự vẽ đúng khoá (không ẩn). Phần lớn chỗ chứa đang ẩn ở cảnh này nên so `display` tính được của
    // chính cặp, không đo hộp
    const LAT6 = [
      ["#boss-bar-enrage", "🔥", "lua", null],
      [".dhud-clock-icon", "⏳", "dong-ho-cat", null],
      [".duel-hud-clock-icon", "⏱", "dong-ho-bam", null],
      [".lduyen-total", "☯", "thai-cuc", null],
      [".reborn-bowl", "🍵", "bat-canh", null],
      // câu hướng dẫn chạm: hình là thứ duy nhất nói phải chạm vào đâu nên mang nhãn
      [
        "#newbie-guide-modal .newbie-card:last-child .guide-touch",
        "💬",
        "truyen-am",
        "nút truyền âm",
      ],
    ];
    const l6 = JSON.parse(
      await evalJs(`JSON.stringify(${JSON.stringify(LAT6)}.map(([sel, emoji, khoa, nhan]) => {
        const c = document.querySelector(sel);
        if (!c) return { sel, loi: 'không thấy chỗ chứa' };
        const cu = c.querySelectorAll('.gd-cu');
        const moi = c.querySelectorAll('svg.gd-moi');
        return {
          sel,
          cu: cu.length,
          moi: moi.length,
          emoji: cu[0] ? cu[0].textContent === emoji : false,
          cuAn: cu[0] ? getComputedStyle(cu[0]).display === 'none' : false,
          moiHien: moi[0] ? getComputedStyle(moi[0]).display !== 'none' : false,
          khoa: moi[0] ? moi[0].classList.contains('gd-ico-' + khoa) : false,
          nhan: moi[0] ? (nhan === null ? moi[0].getAttribute('aria-hidden') === 'true' && !moi[0].hasAttribute('aria-label') : moi[0].getAttribute('role') === 'img' && moi[0].getAttribute('aria-label') === nhan) : false,
        };
      }))`),
    );
    for (const x of l6) {
      check(
        !x.loi && x.cu === 1 && x.moi === 1 && x.emoji && x.cuAn && x.moiHien && x.khoa && x.nhan,
        `?gd=tulam (lát 6): ${x.sel} còn đúng một cặp emoji cũ (ẩn) + hình tự vẽ đúng khoá, nhãn đúng: ${JSON.stringify(x)}`,
      );
    }
    // G3a-3 lát 7 + 8 + 9 (#1946, #1950 và PR nút sao chép): ký hiệu do MÃ ghi (không có sẵn trong index.html). Dựng từng trạng thái bằng đường thật của giao diện (`BossBarDom.update`, `onParty`,
    // màn Hoàng Tuyền giả lập) và đọc DOM trong CÙNG một lượt chạy trong trang: vòng cập nhật của cảnh giấu thanh trùm ở khung kế (không có trùm thật)
    const l7 = JSON.parse(
      await evalJs(`(() => {
        const doc = (c, emoji, khoa, nhan) => {
          if (!c) return { loi: 'không thấy chỗ chứa' };
          const cu = c.querySelectorAll('.gd-cu');
          const moi = c.querySelectorAll('svg.gd-moi');
          const r = moi[0] ? moi[0].getBoundingClientRect() : { width: 0, height: 0 };
          return {
            chu: c.textContent,
            cu: cu.length,
            moi: moi.length,
            emoji: cu[0] ? cu[0].textContent === emoji : false,
            cuAn: cu[0] ? getComputedStyle(cu[0]).display === 'none' : false,
            moiHien: moi[0] ? getComputedStyle(moi[0]).display !== 'none' : false,
            rong: r.width,
            cao: r.height,
            khoa: moi[0] ? moi[0].classList.contains('gd-ico-' + khoa) : false,
            nhan: moi[0] ? (nhan === null ? moi[0].getAttribute('aria-hidden') === 'true' && !moi[0].hasAttribute('aria-label') : moi[0].getAttribute('role') === 'img' && moi[0].getAttribute('aria-label') === nhan) : false,
          };
        };
        const sc = window.__scene;
        const mau = (o) => Object.assign({ id: 'm1', kind: 'mang', name: 'Xích Mãng', hp: 8000, maxHp: 10000, frac: 0.8, phase: 0, phaseCount: 2, marks: [50], castName: null, castFrac: 0, roaring: false, enrageFlash: false, enraged: false, armor: null, summonN: null, heal: null, healNote: null }, o);
        const giap = document.getElementById('boss-bar-armor'), hoi = document.getElementById('boss-bar-heal');
        const out = {};
        // chiều cao thanh KHÔNG đổi khi giáp hiện (A chốt ở #1946: bản cũ ký tự 🛡 đội dòng 19 -> 23 px, bản tự làm giữ 19 px): đo cùng dòng "đang hồi", không / có giáp
        const thanh = document.getElementById('boss-bar');
        sc.bossBar.update(mau({ heal: { cutPct: 50 } }));
        out.caoKhongGiap = thanh.getBoundingClientRect().height;
        sc.bossBar.update(mau({ armor: { pct: 40, leftMs: 2500 }, heal: { cutPct: 50 } }));
        out.caoCoGiap = thanh.getBoundingClientRect().height;
        out.giap = doc(giap, '🛡', 'khien', null);
        out.dangHoi = doc(hoi, '💚', 'tim', null);
        sc.bossBar.update(mau({ healNote: { state: 'done', amount: 4321 } }));
        out.daHoi = doc(hoi, '💚', 'tim', null);
        out.giapTat = { chu: giap.textContent, con: giap.children.length };
        sc.bossBar.update(mau({ healNote: { state: 'cut', amount: 0 } }));
        out.daCat = doc(hoi, '✂', 'keo', null);
        sc.bossBar.update(null);
        const ten = sc.me().name || 'Ta';
        window.__ui.onParty({ leader: ten, members: [{ name: ten, realm: 1, tier: 1, hp: 90, maxHp: 100, x: 0, y: 0 }, { name: 'Đồng Đạo', realm: 1, tier: 1, hp: 50, maxHp: 100, x: 0, y: 0 }] });
        out.doiTruong = doc(document.querySelector('#party-panel .pmem-leader-icon'), '👑', 'vuong-mien', 'Đội trưởng');
        out.soVuongMien = document.querySelectorAll('#party-panel .gd-ico-vuong-mien').length;
        window.__debugLimbo();
        out.khoa = doc([...document.querySelectorAll('#limbo-origin-list .origin-card-cost')].find((e) => e.querySelector('.gd-cu')), '🔒', 'o-khoa', null);
        out.expectDaHoi = '💚 Trùm hồi +' + (4321).toLocaleString('vi-VN');
        // lát 9: nút sao chép mã khôi phục (màn đang ẩn: không đo hộp): initAuthUi đã đổi chữ trần của index.html thành cặp ngay lúc nối dây
        out.saoChep = doc(document.getElementById('auth-copy-code-btn'), '📋', 'bang-chep', null);
        return JSON.stringify(out);
      })()`),
    );
    const LAT7 = [
      ["giap", "dòng giáp", "🛡 Giáp: nhận 40% sát thương (3 s)"],
      ["dangHoi", "dòng trùm đang hồi máu", "💚 Trùm đang hồi máu: dồn sát thương để CẮT (50%)"],
      ["daHoi", "dòng trùm đã hồi", l7.expectDaHoi],
      ["daCat", "dòng đã cắt", "✂ Đã CẮT hồi máu của trùm"],
      ["doiTruong", "vương miện đội trưởng", "👑"],
      ["khoa", "thẻ xuất thân khoá", "🔒 Khóa"],
    ];
    for (const [k, ten, chu] of LAT7) {
      const x = l7[k];
      check(
        !x.loi &&
          x.chu === chu &&
          x.cu === 1 &&
          x.moi === 1 &&
          x.emoji &&
          x.cuAn &&
          x.moiHien &&
          x.rong >= 8 &&
          x.cao >= 8 &&
          x.khoa &&
          x.nhan,
        `?gd=tulam (lát 7): ${ten}: chữ giữ nguyên, đúng một cặp emoji cũ (ẩn) + hình tự vẽ đúng khoá (hiện, >= 8 px), nhãn đúng: ${JSON.stringify(x)}`,
      );
    }
    check(
      l7.caoKhongGiap > 40 && Math.abs(l7.caoCoGiap - l7.caoKhongGiap) <= 0.5,
      `?gd=tulam (lát 8): thanh trùm cao như nhau khi không giáp / có giáp (${l7.caoKhongGiap} / ${l7.caoCoGiap} px, sai số <= 0,5): hình khiên không đội dòng ghi chú`,
    );
    check(
      l7.giapTat.chu === "" && l7.giapTat.con === 0,
      `?gd=tulam (lát 7): hết giáp thì dòng giáp không còn chữ lẫn hình sót: ${JSON.stringify(l7.giapTat)}`,
    );
    {
      const x = l7.saoChep;
      check(
        !x.loi &&
          x.chu === "📋 Sao chép" &&
          x.cu === 1 &&
          x.moi === 1 &&
          x.emoji &&
          x.cuAn &&
          x.moiHien &&
          x.khoa &&
          x.nhan,
        `?gd=tulam (lát 9): nút sao chép mã khôi phục: chữ giữ nguyên, đúng một cặp emoji cũ (ẩn) + hình bảng kẹp, trang trí: ${JSON.stringify(x)}`,
      );
    }
    check(
      l7.soVuongMien === 1,
      `?gd=tulam (lát 7): đội hai người chỉ MỘT vương miện (${l7.soVuongMien})`,
    );
  }
  check(pageErrors === 0, `không có lỗi JS trên trang (${pageErrors})`);
  ws.close();
} catch (err) {
  console.error(err);
  failures++;
} finally {
  if (launched) await launched.close();
}
console.log(failures === 0 ? "\nTẤT CẢ ĐẠT" : `\n${failures} LỖI`);
process.exit(failures === 0 ? 0 : 1);
