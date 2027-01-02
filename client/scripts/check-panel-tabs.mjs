/* global console, setTimeout, process, Buffer */
// Kiểm THANH THẺ dưới đáy của bốn bảng chính (Đạo thể, Công pháp, Túi đồ, Nhiệm vụ + Đóng; QUYET_DINH_M3 mục 151.5, `panels/panel-tabs.ts`) trong Chrome THẬT qua CDP,
// chế độ `?skills=mock&n=2` (KHÔNG cần máy chủ): (1) cờ TẮT (mặc định) thì không có thanh, ✕ đầu bảng còn nguyên; (2) `?menu=moi`: mở Công pháp có thanh năm nút (bốn thẻ + Đóng) cao >= 48 px,
// dính đáy khung nhìn (không tràn), thẻ đang xem có `aria-current`; chạm MỘT lần vào thẻ khác thì đúng một bảng mở (bảng cũ đóng, HUD `aria-expanded` khớp) và focus ở lại trên thanh;
// đổi hết vòng bốn bảng rồi về; chỗ cuộn của Công pháp được NHỚ qua lần đổi bảng; chạm Đóng đóng bảng; Esc vẫn đóng; điện thoại ẩn ✕ đầu bảng (thanh đã có Đóng); phím mũi tên
// đi giữa các thẻ, Enter đổi bảng. Chạy ở năm khung 360x640, 390x844, 844x390, 1280x720, 768x1024. Có thể chụp ảnh: `--shots <thư mục>`.
// Mặc định tự dựng Vite của cây này trên cổng trống (tự tắt khi xong); `--url` để dùng client đang chạy sẵn.
//   node client/scripts/check-panel-tabs.mjs [--url <client đang chạy sẵn, tuỳ chọn>] [--shots /tmp/tg-b-shots] [--frame mobile-p]
import fs from "node:fs";
import path from "node:path";
import WebSocket from "ws";
import { resolveClientUrl } from "./client-url.mjs";
import { launchChrome } from "./chrome-launch.mjs";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const argOf = (name, dflt) => {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : dflt;
};
const BASE_URL = await resolveClientUrl(argOf("--url", ""));
const SHOTS = argOf("--shots", "");
const ONLY = argOf("--frame", ""); // chỉ chạy một khung (mobile-sm | mobile-p | mobile-l | tablet-p | desktop-hd)
const CHROME_ARGS = [
  "--blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4",
];
let failures = 0;
const check = (ok, msg) => {
  console.log(`  ${ok ? "✓" : "✗"} ${msg}`);
  if (!ok) failures++;
};

const PANELS = [
  { tab: "char", panel: "char-modal", hud: "btn-char", label: "Đạo thể" },
  { tab: "skills", panel: "skills-modal", hud: "btn-skills", label: "Công pháp" },
  { tab: "bag", panel: "inv-modal", hud: "btn-bag", label: "Túi đồ" },
  { tab: "quest", panel: "quest-modal", hud: "btn-quest", label: "Nhiệm vụ" },
];
const FRAMES = [
  { id: "mobile-sm", w: 360, h: 640, mobile: true },
  { id: "mobile-p", w: 390, h: 844, mobile: true },
  { id: "mobile-l", w: 844, h: 390, mobile: true },
  { id: "tablet-p", w: 768, h: 1024, mobile: true },
  { id: "desktop-hd", w: 1280, h: 720, mobile: false },
];

let launched = null;
try {
  launched = await launchChrome({ name: "panel-tabs", extraArgs: CHROME_ARGS });
  const page = launched.page;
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
  const J = async (expression) => JSON.parse(await evalJs(`JSON.stringify(${expression})`));

  await send("Runtime.enable");
  await send("Page.enable");
  await send("Page.addScriptToEvaluateOnNewDocument", {
    source:
      "try{localStorage.setItem('tg_newbie_guide_dismissed','1');localStorage.setItem('tg_quality','high')}catch(e){}",
  });

  const open = async (query, w, h, mobile) => {
    await send("Emulation.setDeviceMetricsOverride", {
      width: w,
      height: h,
      deviceScaleFactor: 1,
      mobile,
    });
    await send("Page.navigate", { url: `${BASE_URL}/?${query}&debug=1` });
    for (let k = 0; k < 50; k++) {
      await sleep(300);
      if (await evalJs("Boolean(window.__scene && window.__scene.me && window.__scene.me())"))
        break;
    }
    await sleep(800);
  };
  const shot = async (name) => {
    if (!SHOTS) return;
    const png = await send("Page.captureScreenshot", { format: "png" });
    fs.mkdirSync(SHOTS, { recursive: true });
    fs.writeFileSync(path.join(SHOTS, `${name}.png`), Buffer.from(png.result.data, "base64"));
  };
  const key = async (name, modifiers = 0) => {
    const k = {
      Escape: { code: "Escape", key: "Escape", vk: 27 },
      Enter: { code: "Enter", key: "Enter", vk: 13 },
      ArrowRight: { code: "ArrowRight", key: "ArrowRight", vk: 39 },
      ArrowLeft: { code: "ArrowLeft", key: "ArrowLeft", vk: 37 },
    }[name];
    const base = {
      code: k.code,
      key: k.key,
      windowsVirtualKeyCode: k.vk,
      nativeVirtualKeyCode: k.vk,
      modifiers,
    };
    if (name === "Enter")
      await send("Input.dispatchKeyEvent", { type: "keyDown", text: "\r", ...base });
    else await send("Input.dispatchKeyEvent", { type: "rawKeyDown", ...base });
    await send("Input.dispatchKeyEvent", { type: "keyUp", ...base });
    await sleep(200);
  };
  let lastHit = "";
  /** Chạm thật (chuột) vào tâm phần tử khớp `selector`; trả false nếu không có hoặc không nhìn thấy. */
  const tap = async (selector) => {
    const c = await J(`(() => { const e = document.querySelector(${JSON.stringify(selector)});
      if (!e) return null; const b = e.getBoundingClientRect();
      return b.width > 0 && b.height > 0 ? { x: b.left + b.width / 2, y: b.top + b.height / 2 } : null; })()`);
    if (!c) return false;
    lastHit = await evalJs(
      `(() => { const e = document.elementFromPoint(${c.x}, ${c.y}); return e ? e.tagName + '#' + e.id + '.' + e.className : 'null'; })()`,
    );
    const base = { x: c.x, y: c.y, button: "left", clickCount: 1 };
    await send("Input.dispatchMouseEvent", { type: "mouseMoved", ...base });
    await send("Input.dispatchMouseEvent", { type: "mousePressed", ...base });
    await send("Input.dispatchMouseEvent", { type: "mouseReleased", ...base });
    await sleep(350);
    return true;
  };
  const openPanels = () =>
    J(
      `${JSON.stringify(PANELS.map((p) => p.panel))}.filter((id) => !document.getElementById(id).hidden)`,
    );
  const hudExpanded = () =>
    J(
      `${JSON.stringify(PANELS.map((p) => p.hud))}.filter((id) => document.getElementById(id).getAttribute('aria-expanded') === 'true')`,
    );
  const bar = () =>
    J(`(() => {
      const sheet = [...document.querySelectorAll('.sheet')].find((s) => !s.hidden && s.querySelector(':scope > .ptabs'));
      if (!sheet) return null;
      const nav = sheet.querySelector(':scope > .ptabs');
      const nb = nav.getBoundingClientRect(), sb = sheet.getBoundingClientRect();
      const btns = [...nav.querySelectorAll('.ptab')].map((b) => { const r = b.getBoundingClientRect();
        return { id: b.id, tab: b.dataset.tab || 'close', label: b.querySelector('.ptab-label').textContent, h: Math.round(r.height), w: Math.round(r.width),
          current: b.getAttribute('aria-current') === 'page',
          clipped: (() => { const l = b.querySelector('.ptab-label'); return l.scrollWidth > l.clientWidth + 1; })(),
          lines: (() => { const l = b.querySelector('.ptab-label'); return Math.round(l.getBoundingClientRect().height / parseFloat(getComputedStyle(l).lineHeight)); })(), aria: b.getAttribute('aria-label') || '', inView: r.left >= -0.5 && r.right <= innerWidth + 0.5 && r.bottom <= innerHeight + 0.5 }; });
      const closeX = sheet.querySelector(':scope > .inv-head .modal-close');
      return { panel: sheet.id, btns, navBottom: Math.round(nb.bottom), sheetBottom: Math.round(sb.bottom), vh: innerHeight, vw: innerWidth,
        navLeft: Math.round(nb.left), navRight: Math.round(nb.right),
        closeXShown: closeX ? getComputedStyle(closeX).display !== 'none' : null,
        focusId: document.activeElement ? document.activeElement.id : '', hasClass: sheet.classList.contains('has-ptabs'),
        form: document.documentElement.dataset.form, orient: document.documentElement.dataset.orient };
    })()`);

  // ---------------------------------------------------------------- 1. cờ TẮT = giao diện cũ nguyên vẹn
  console.log("--- cờ TẮT (mặc định): không có thanh thẻ, ✕ đầu bảng còn ---");
  await open("skills=mock&n=2", 1280, 720, false);
  for (const p of PANELS) {
    await evalJs(`window.__ui.${toggleName(p.panel)}(true); 1`);
    await sleep(250);
    const r =
      await J(`({ nav: document.querySelectorAll('.ptabs').length, cls: document.documentElement.classList.contains('menu-moi'),
      closeShown: getComputedStyle(document.querySelector('#${p.panel} .modal-close')).display !== 'none' })`);
    check(
      r.nav === 0 && !r.cls && r.closeShown,
      `${p.label}: cờ tắt -> không thanh, không lớp menu-moi, ✕ hiện`,
    );
    await evalJs(`window.__ui.${toggleName(p.panel)}(false); 1`);
  }

  // ---------------------------------------------------------------- 2. cờ BẬT ở mọi khung
  for (const f of FRAMES.filter((x) => !ONLY || x.id === ONLY)) {
    console.log(`--- ?menu=moi ở ${f.w}x${f.h} (${f.id}) ---`);
    await open("skills=mock&n=2&menu=moi", f.w, f.h, f.mobile);
    check(
      await evalJs("document.documentElement.classList.contains('menu-moi')"),
      "lớp menu-moi có trên <html>",
    );

    // danh sách dài (bốn lần 12 chiêu thật, hàng lặp đổi id) để ca nhớ chỗ cuộn luôn có chỗ để cuộn ở MỌI khung
    await evalJs(`(() => { const ui = window.__ui, orig = ui.setSkillsModel.bind(ui);
      ui.setSkillsModel = (m) => { const rows = [];
        for (let k = 0; k < 4; k++) for (const r of m.rows) rows.push(k === 0 ? r : { ...r, id: r.id + '_' + k, slotNow: null, slotLabel: 'Chưa gắn', unequip: null, slots: r.slots.map((s) => ({ ...s, here: false })) });
        orig({ ...m, rows, count: rows.length + ' chiêu đã học' }); };
      return 1; })()`);
    await key("Escape");
    await evalJs("window.__ui.toggleSkillsModal(true); 1");
    for (let k = 0; k < 20 && !(await bar()); k++) await sleep(150);
    await sleep(600); // điện thoại: tấm trượt từ đáy lên (0,22 s); đo / chạm sau khi đã yên vị
    let b = await bar();
    check(b !== null, "mở Công pháp: thanh thẻ xuất hiện (chunk nạp lười)");
    if (!b) continue;
    check(
      b.btns.length === 5 &&
        b.btns.map((x) => x.label).join("|") === "Đạo thể|Công pháp|Túi đồ|Nhiệm vụ|Đóng",
      `năm nút đúng thứ tự: ${b.btns.map((x) => x.label).join(", ")}`,
    );
    check(
      b.btns.every((x) => x.h >= 48 && x.w >= 44),
      `mọi nút >= 48 px cao, >= 44 px rộng (thấp nhất ${Math.min(...b.btns.map((x) => x.h))} x ${Math.min(...b.btns.map((x) => x.w))})`,
    );
    check(
      b.btns.every((x) => !x.clipped) && b.btns.every((x) => x.lines === 1),
      `mọi nhãn đọc được trọn vẹn trên MỘT dòng (cắt: ${b.btns.filter((x) => x.clipped).map((x) => x.label)}; nhiều dòng: ${b.btns.filter((x) => x.lines !== 1).map((x) => x.label)})`,
    );
    check(
      b.btns.every((x) => x.inView),
      "mọi nút nằm TRONG khung nhìn (không tràn ngang / dọc)",
    );
    check(
      Math.abs(b.navBottom - b.sheetBottom) <= 1 && b.navBottom <= b.vh + 1,
      `thanh dính đáy tấm (đáy thanh ${b.navBottom}, đáy tấm ${b.sheetBottom}, khung ${b.vh})`,
    );
    check(
      b.btns
        .filter((x) => x.current)
        .map((x) => x.tab)
        .join() === "skills",
      "đúng MỘT thẻ đang xem (aria-current): Công pháp",
    );
    check(
      b.btns.every((x) => x.aria !== "" && x.label !== ""),
      "mọi nút có nhãn chữ và aria-label",
    );
    if (b.form === "phone")
      check(b.closeXShown === false, "điện thoại: ✕ đầu bảng ẩn (thanh đã có nút Đóng)");
    else check(b.closeXShown === true, "máy tính / máy tính bảng: ✕ đầu bảng vẫn hiện");
    check(
      b.focusId.startsWith("ptab-") || (b.form !== "phone" && b.focusId === "skills-close"),
      `focus nằm trong bảng, không ở nút bị ẩn (${b.focusId || "?"})`,
    );
    await shot(`thanh-the-cong-phap-${f.id}`);

    // chạm MỘT lần: đổi sang từng bảng, đúng một bảng mở, HUD khớp, focus ở trên thanh
    for (const to of ["bag", "quest", "char", "skills"]) {
      const target = PANELS.find((p) => p.tab === to);
      const ok = await tap(`.sheet:not([hidden]) > .ptabs .ptab[data-tab="${to}"]`);
      const open1 = await openPanels();
      const hud = await hudExpanded();
      const nb = await bar();
      check(
        ok && open1.length === 1 && open1[0] === target.panel && hud.join() === target.hud,
        `một chạm -> ${target.label}: mở [${open1.join(",")}], HUD [${hud.join(",")}]`,
      );
      check(
        nb !== null &&
          nb.btns
            .filter((x) => x.current)
            .map((x) => x.tab)
            .join() === to,
        `thẻ đang xem đổi theo: ${target.label}`,
      );
      check(
        nb !== null && nb.focusId === `ptab-${target.panel}-${to}`,
        `focus ở lại trên thanh, đúng thẻ mới (${nb?.focusId ?? "?"})`,
      );
      await shot(`thanh-the-${to}-${f.id}`);
    }

    // chạm thẻ ĐANG XEM: không làm gì (vẫn đúng một bảng)
    await tap('.sheet:not([hidden]) > .ptabs .ptab[data-tab="skills"]');
    check(
      (await openPanels()).join() === "skills-modal",
      "chạm thẻ đang xem: vẫn một bảng, không nháy đóng / mở",
    );

    // chỗ cuộn được NHỚ: cuộn vùng cuộn của Công pháp (danh sách ở máy tính, cả tấm ở điện thoại), đổi sang Túi đồ rồi về
    const sc = await J(`(() => {
      const list = document.getElementById('skills-list'), sheet = document.getElementById('skills-modal');
      const el = list.scrollHeight > list.clientHeight + 40 ? list : sheet;
      if (el.scrollHeight <= el.clientHeight + 40) return { id: '', scrollable: false };
      el.scrollTop = Math.min(120, el.scrollHeight - el.clientHeight); return { id: el.id, scrollable: true, top: el.scrollTop }; })()`);
    await sleep(150);
    if (sc.scrollable && sc.top > 0) {
      await tap('.sheet:not([hidden]) > .ptabs .ptab[data-tab="bag"]');
      // trình duyệt có thể làm mất chỗ cuộn của tấm đã ẩn (Chrome hay giữ, máy khác thì không): giả bằng cách đưa về 0 lúc tấm ẩn, để ca này kiểm đúng việc TRẢ LẠI
      await evalJs(`(() => { const s = document.getElementById('skills-modal'); s.hidden = false; s.style.visibility = 'hidden';
        s.scrollTop = 0; document.getElementById('skills-list').scrollTop = 0; s.hidden = true; s.style.visibility = ''; return 1; })()`);
      await sleep(100);
      await tap('.sheet:not([hidden]) > .ptabs .ptab[data-tab="skills"]');
      await sleep(400);
      const back = await evalJs(`document.getElementById(${JSON.stringify(sc.id)}).scrollTop`);
      check(
        Math.abs(back - sc.top) <= 2,
        `chỗ cuộn của Công pháp được nhớ qua lần đổi bảng (${sc.top} -> ${back})`,
      );
    } else {
      check(
        false,
        `có vùng cuộn để thử nhớ chỗ cuộn (danh sách không đủ dài: ${JSON.stringify(sc)})`,
      );
    }

    // bàn phím: mũi tên Phải sang thẻ kế, Enter đổi bảng
    await evalJs(`document.getElementById('ptab-skills-modal-skills').focus(); 1`);
    await key("ArrowRight");
    const kf = await evalJs("document.activeElement.id");
    check(kf === "ptab-skills-modal-bag", `mũi tên Phải: focus sang Túi đồ (${kf})`);
    await key("Enter");
    check((await openPanels()).join() === "inv-modal", "Enter trên thẻ Túi đồ: mở Túi đồ");

    // Đóng
    const tapped = await tap(".sheet:not([hidden]) > .ptabs .ptab-close");
    const left = await openPanels();
    const hudLeft = await hudExpanded();
    check(
      tapped && left.length === 0 && hudLeft.length === 0,
      `chạm Đóng: không còn bảng nào mở, HUD aria-expanded về false (chạm ${tapped} vào ${lastHit}, còn mở [${left}], HUD [${hudLeft}])`,
    );
    // Esc vẫn đóng như cũ
    await evalJs("window.__ui.toggleQuestModal(true); 1");
    await sleep(300);
    await key("Escape");
    const leftEsc = await openPanels();
    check(leftEsc.length === 0, `Esc vẫn đóng bảng (phím cũ giữ nguyên; còn mở [${leftEsc}])`);
  }

  // ---------------------------------------------------------------- 3. huy hiệu "việc làm được ngay" trên thẻ Công pháp (mục 151.3)
  console.log("--- huy hiệu thẻ Công pháp: chỉ khi có chiêu gắn được ngay ---");
  const badgeOf = () =>
    J(`(() => { const b = document.querySelector('.sheet:not([hidden]) > .ptabs .ptab[data-tab="skills"]');
      const n = b.querySelector('.ptab-badge'); return { hidden: n.hidden, text: n.textContent, aria: b.getAttribute('aria-label') }; })()`);
  // n=0: chưa gắn chiêu nào, Trúc Cơ mở ô 2, 3 -> 2 việc; đang ở Túi đồ mà thẻ Công pháp vẫn báo (số do ui.ts giữ, thanh nạp sau)
  await open("skills=mock&n=0&menu=moi", 1280, 720, false);
  await evalJs("window.__ui.toggleInventory(true); 1");
  for (let k = 0; k < 20 && !(await bar()); k++) await sleep(150);
  await sleep(300);
  let bd = await badgeOf();
  check(
    !bd.hidden && bd.text === "2" && bd.aria === "Công pháp, 2 việc làm được ngay",
    `chưa gắn chiêu nào, hai ô mở: thẻ Công pháp báo 2 (${JSON.stringify(bd)})`,
  );
  // gắn một chiêu (máy chủ giả đáp `skills`): còn 1 ô trống -> 1
  await evalJs("window.__ui.toggleInventory(false); window.__ui.toggleSkillsModal(true); 1");
  await sleep(500);
  await evalJs(`document.querySelector('#skills-list .sk-line').click(); 1`);
  await sleep(200);
  await evalJs(`document.querySelector('#skills-list .sk-slot-btn:not(.locked)').click(); 1`);
  await sleep(800);
  bd = await badgeOf();
  check(
    !bd.hidden && bd.text === "1",
    `gắn một chiêu vào ô 2: thẻ Công pháp báo 1 (${JSON.stringify(bd)})`,
  );
  // n=2: hai ô đã gắn đủ -> không báo (không báo đỏ khi không có việc làm được ngay)
  await open("skills=mock&n=2&menu=moi", 1280, 720, false);
  await evalJs("window.__ui.toggleInventory(true); 1");
  for (let k = 0; k < 20 && !(await bar()); k++) await sleep(150);
  await sleep(300);
  bd = await badgeOf();
  check(bd.hidden && bd.text === "", `hai ô đã gắn đủ: không huy hiệu (${JSON.stringify(bd)})`);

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

/** Tên hàm `toggle...` của `window.__ui` cho một tấm. */
function toggleName(panel) {
  return {
    "char-modal": "toggleCharModal",
    "skills-modal": "toggleSkillsModal",
    "inv-modal": "toggleInventory",
    "quest-modal": "toggleQuestModal",
  }[panel];
}
