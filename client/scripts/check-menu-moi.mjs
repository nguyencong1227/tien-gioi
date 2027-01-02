/* global console, setTimeout, process, Buffer */
// Kiểm MENU KIỂU MỚI (`?menu=moi`, `panels/menu-moi.ts`; QUYET_DINH_M3 mục 150 / 151.5, #3882) trong Chrome THẬT qua CDP, chế độ `?skills=mock` (KHÔNG cần máy chủ). Điện thoại + cờ bật: nút ☰ mở tấm từ dưới lên (không che
// cả màn, phần trên còn thấy màn chơi) với ô hình LỚN có nhãn chữ (>= 88 px), số báo CHỈ ở ô có việc làm được ngay (Đạo thể: món mặc được ngay, Công pháp, Nhiệm vụ đã đủ) kèm câu đọc nói rõ; bấm ô = bấm NÚT HUD THẬT
// (bảng mở, tấm đóng); ô Âm thanh giữ tấm mở và đổi nhãn; nút Đóng >= 52 px ở dưới; Esc, chạm ra ngoài, vuốt xuống đều đóng; focus vào trong tấm. Cờ tắt hoặc KHÔNG phải điện thoại: ☰ mở hàng nút cũ, không có tấm.
// Năm khung 360x640, 390x844, 844x390, 768x1024, 1280x720. Có thể chụp ảnh: `--shots <thư mục>`. Mặc định tự dựng Vite của cây này trên cổng trống (tự tắt khi xong); `--url` để dùng client đang chạy sẵn.
//   node client/scripts/check-menu-moi.mjs [--url <client đang chạy sẵn, tuỳ chọn>] [--shots /tmp/tg-b-shots] [--frame mobile-p]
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

const FRAMES = [
  { id: "mobile-sm", w: 360, h: 640, mobile: true },
  { id: "mobile-p", w: 390, h: 844, mobile: true },
  { id: "mobile-l", w: 844, h: 390, mobile: true },
  { id: "tablet-p", w: 768, h: 1024, mobile: true },
  { id: "desktop-hd", w: 1280, h: 720, mobile: false },
];

let launched = null;
try {
  launched = await launchChrome({ name: "menu-moi", extraArgs: CHROME_ARGS });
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
    if (msg.method === "Runtime.exceptionThrown") {
      pageErrors++;
      const d = msg.params?.exceptionDetails;
      console.log(
        `  ! lỗi JS: ${(d?.exception?.description ?? d?.text ?? "").split("\n").slice(0, 4).join(" | ").slice(0, 400)}`,
      );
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
  /** Chạm thật (chuột) vào tâm phần tử khớp `selector`; trả false nếu không có hoặc không nhìn thấy. */
  const tap = async (selector) => {
    await evalJs(
      `(() => { const e = document.querySelector(${JSON.stringify(selector)}); if (e) e.scrollIntoView({ block: 'nearest' }); return 1; })()`,
    );
    await sleep(60);
    const c = await J(`(() => { const e = document.querySelector(${JSON.stringify(selector)});
      if (!e) return null; const b = e.getBoundingClientRect();
      return b.width > 0 && b.height > 0 ? { x: b.left + b.width / 2, y: b.top + b.height / 2 } : null; })()`);
    if (!c) return false;
    const base = { x: c.x, y: c.y, button: "left", clickCount: 1 };
    await send("Input.dispatchMouseEvent", { type: "mouseMoved", ...base });
    await send("Input.dispatchMouseEvent", { type: "mousePressed", ...base });
    await send("Input.dispatchMouseEvent", { type: "mouseReleased", ...base });
    await sleep(350);
    return true;
  };
  const state = () =>
    J(`(() => {
      const $ = (q) => document.querySelector(q);
      const r = (e) => { const b = e.getBoundingClientRect(); return { l: Math.round(b.left), t: Math.round(b.top), r: Math.round(b.right), b: Math.round(b.bottom), w: Math.round(b.width), h: Math.round(b.height) }; };
      const root = $('#menu-moi'), sheet = root && root.querySelector('.mmoi-sheet');
      const vis = (e) => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden' && !e.closest('[hidden]');
      const tiles = root ? [...root.querySelectorAll('.mmoi-tile')].map((b) => ({ btn: b.dataset.btn, label: b.querySelector('.mmoi-label').textContent, badge: b.querySelector('.mmoi-badge') ? b.querySelector('.mmoi-badge').textContent : '', aria: b.getAttribute('aria-label'), glyph: b.querySelector('.mmoi-ico').textContent, svg: !!b.querySelector('.mmoi-ico svg'), keep: b.classList.contains('keep'), ...r(b) })) : [];
      const realShown = ['btn-char','btn-skills','btn-bag','btn-quest','btn-sect','btn-social','btn-dong-phu','btn-linh-thu','btn-final-choice','btn-mute','btn-settings'].filter((id) => { const b = document.getElementById(id); return b && !b.closest('[hidden]'); });
      const close = root && root.querySelector('.mmoi-close');
      return { exists: !!root, open: !!root && !root.hidden && vis(sheet), tiles, realShown, sheet: sheet && vis(sheet) ? r(sheet) : null, close: close && vis(close) ? r(close) : null,
        menuBtnExpanded: $('#btn-menu').getAttribute('aria-expanded'), menuBtnVisible: vis($('#btn-menu')), oldOpen: $('#hud-menu').classList.contains('open'),
        form: document.documentElement.dataset.form, vh: innerHeight, vw: innerWidth, ow: document.documentElement.scrollWidth,
        focusIn: !!sheet && sheet.contains(document.activeElement), questOpen: !$('#quest-modal').hidden, settingsOpen: !$('#settings-modal').hidden,
        mutePressed: $('#btn-mute').getAttribute('aria-pressed') };
    })()`);
  const openWith = async (query, f) => {
    await open(query, f.w, f.h, f.mobile);
  };
  const P = (id, step = 0, count = 0) => ({ id, step, count });
  // Kim Đan: đang mặc đồ thấp, túi có 3 món mặc được ngay (kiếm, áo, hài), một nhiệm vụ đã đủ
  const seed = async () => {
    await evalJs(`(() => { const me = window.__scene.me(); me.tier = 0; Object.assign(me, ${JSON.stringify({ weapon: "lang_nha_kiem", robe: "tho_nhung_bao", jade: "", boots: "", treasure: "" })});
      const slots = [${["suong_vu_kiem", "suong_ho_bao", "suong_van_ngoa", "nanh_soi"].map((x) => JSON.stringify({ itemId: x, qty: x === "nanh_soi" ? 5 : 1 })).join(",")}]; while (slots.length < 24) slots.push(null);
      window.__ui.onInv({ slots, cd: {} });
      window.__ui.onQuests({ active: ${JSON.stringify([P("nop_nanh", 1, 0), P("nhap_the")])}, done: [], dailyDone: [] });
      return 1; })()`);
    await sleep(500);
  };
  const escape = async () => {
    const base = {
      code: "Escape",
      key: "Escape",
      windowsVirtualKeyCode: 27,
      nativeVirtualKeyCode: 27,
      modifiers: 0,
    };
    await send("Input.dispatchKeyEvent", { type: "rawKeyDown", ...base });
    await send("Input.dispatchKeyEvent", { type: "keyUp", ...base });
    await sleep(300);
  };
  const openMenu = async () => {
    await tap("#btn-menu");
    for (let k = 0; k < 30; k++) {
      await sleep(120);
      if ((await state()).open) break;
    }
    await sleep(350); // tấm trượt lên 0,2 s
  };

  let st;
  // ---------------------------------------------------------------- 2. cờ BẬT ở mọi khung
  for (const f of FRAMES.filter((x) => !ONLY || x.id === ONLY)) {
    await openWith("skills=mock&n=2&realm=3", f);
    await seed();
    st = await state();
    console.log(`--- ?menu=moi ở ${f.w}x${f.h} (${f.id}, form ${st.form}) ---`);
    if (st.form !== "phone" || !st.menuBtnVisible) {
      // ☰ chỉ hiện ở màn hẹp (< 620 px) hoặc hud-cung; màn rộng có dải nút hiện sẵn: không có gì để mở tấm
      // không phải điện thoại: ☰ giữ nguyên hành vi cũ (thiết kế: chưa trả lời thì menu ô lớn chỉ cho điện thoại); ☰ ẩn (màn rộng, dải nút hiện sẵn) thì không có gì để bấm
      if (st.form === "phone") {
        check(
          !st.menuBtnVisible && !st.exists,
          `☰ ẩn ở khung này (dải nút hiện sẵn), không có tấm mới (☰ hiện: ${st.menuBtnVisible})`,
        );
      } else {
        await evalJs("document.getElementById('btn-menu').click(); 1");
        await sleep(300);
        st = await state();
        check(
          !st.exists && st.oldOpen,
          `không phải điện thoại: ☰ (bấm bằng mã) mở hàng nút cũ, không có tấm mới (form ${st.form})`,
        );
      }
      continue;
    }
    await openMenu();
    st = await state();
    check(
      st.open && st.menuBtnExpanded === "true" && st.focusIn,
      `☰ mở tấm: hiện, aria-expanded=true, focus vào trong tấm (${st.focusIn})`,
    );
    check(
      st.tiles.map((t) => t.btn).join() === st.realShown.join(),
      `mỗi nút HUD đang dùng được có đúng một ô, cùng thứ tự: ${st.tiles.map((t) => t.label).join(" | ")}`,
    );
    check(
      st.tiles.every((t) => t.label !== "" && t.h >= 72 && t.w >= 72 && (t.svg || t.glyph !== "")),
      `ô hình lớn có nhãn chữ (thấp nhất ${Math.min(...st.tiles.map((t) => t.h))} px, hẹp nhất ${Math.min(...st.tiles.map((t) => t.w))} px)`,
    );
    const tile = (b) => st.tiles.find((t) => t.btn === b);
    check(
      tile("btn-char").badge === "3" && /3 món mặc được ngay/.test(tile("btn-char").aria),
      `Đạo thể báo "3": ba món mặc được ngay, câu đọc "${tile("btn-char").aria}"`,
    );
    check(
      tile("btn-quest").badge === "1" && /đã đủ, về trả/.test(tile("btn-quest").aria),
      `Nhiệm vụ báo "1": một việc đã đủ, câu đọc "${tile("btn-quest").aria}"`,
    );
    check(
      tile("btn-bag").badge === "" && tile("btn-settings").badge === "",
      "ô không có việc làm được ngay thì KHÔNG có số báo (Túi, Cài đặt)",
    );
    const portrait = f.h > f.w;
    check(
      st.sheet &&
        st.sheet.b <= st.vh + 1 &&
        st.sheet.t >= st.vh * (portrait ? 0.35 : 0.1) &&
        st.close &&
        st.close.h >= 52 &&
        st.close.b <= st.vh,
      `tấm không che cả màn (đỉnh ${st.sheet?.t}/${st.vh}), nút Đóng ở dưới cao ${st.close?.h} px`,
    );
    check(st.ow <= st.vw + 1, `không tràn ngang (${st.ow}/${st.vw})`);
    await shot(`menu-moi-${f.id}`);

    // Âm thanh: giữ tấm mở, đổi nhãn theo nút thật
    await tap('.mmoi-tile[data-btn="btn-mute"]');
    st = await state();
    check(
      st.open &&
        st.mutePressed === "true" &&
        st.tiles.find((t) => t.btn === "btn-mute").label === "Âm thanh: tắt",
      `ô Âm thanh: tấm vẫn mở, nút thật aria-pressed=${st.mutePressed}, nhãn "${st.tiles.find((t) => t.btn === "btn-mute").label}"`,
    );
    await tap('.mmoi-tile[data-btn="btn-mute"]');
    st = await state();
    check(
      st.mutePressed === "false" &&
        st.tiles.find((t) => t.btn === "btn-mute").label === "Âm thanh: bật",
      "bấm lại: bật âm, nhãn đổi lại",
    );

    // Esc đóng
    await escape();
    st = await state();
    check(!st.open && st.menuBtnExpanded === "false", "Esc: đóng tấm, ☰ aria-expanded=false");

    // chạm ra ngoài đóng
    await openMenu();
    await evalJs("document.querySelector('.mmoi-back').click(); 1");
    await sleep(200);
    check(!(await state()).open, "chạm ra ngoài tấm: đóng");

    // vuốt xuống đóng (sự kiện cảm ứng giả trong trang, đồng bộ)
    await openMenu();
    await evalJs(`(() => { const s = document.querySelector('.mmoi-sheet'); const mk = (type, y) => new TouchEvent(type, { bubbles: true, cancelable: true, touches: type === 'touchend' ? [] : [new Touch({ identifier: 1, target: s, clientX: 100, clientY: y })], changedTouches: [new Touch({ identifier: 1, target: s, clientX: 100, clientY: y })] });
      s.dispatchEvent(mk('touchstart', 300)); s.dispatchEvent(mk('touchend', 400)); return 1; })()`);
    await sleep(200);
    check(!(await state()).open, "vuốt xuống 100 px: đóng");
    await openMenu();
    await evalJs(`(() => { const s = document.querySelector('.mmoi-sheet'); const mk = (type, y) => new TouchEvent(type, { bubbles: true, cancelable: true, touches: type === 'touchend' ? [] : [new Touch({ identifier: 1, target: s, clientX: 100, clientY: y })], changedTouches: [new Touch({ identifier: 1, target: s, clientX: 100, clientY: y })] });
      s.dispatchEvent(mk('touchstart', 300)); s.dispatchEvent(mk('touchend', 330)); return 1; })()`);
    await sleep(200);
    check((await state()).open, "vuốt xuống chỉ 30 px: KHÔNG đóng");

    // nút Đóng
    await tap(".mmoi-close");
    check(!(await state()).open, "nút Đóng: đóng tấm");

    // bấm ô Nhiệm vụ = bấm nút thật: bảng mở, tấm đóng
    await openMenu();
    await tap('.mmoi-tile[data-btn="btn-quest"]');
    await sleep(400);
    st = await state();
    check(
      !st.open && st.questOpen,
      `bấm ô Nhiệm vụ: tấm đóng, sổ nhiệm vụ mở (nút HUD thật): ${st.questOpen}`,
    );
    await evalJs("window.__ui.toggleQuestModal(false); 1");
    await sleep(300);

    // bấm ô Cài đặt
    await openMenu();
    await tap('.mmoi-tile[data-btn="btn-settings"]');
    await sleep(400);
    st = await state();
    check(!st.open && st.settingsOpen, "bấm ô Cài đặt: tấm đóng, màn Cài đặt mở");
    await evalJs("window.__ui.toggleSettingsModal(false); 1");
    await sleep(300);
    check(!(await state()).oldOpen, "hàng nút cũ không bị mở theo");

    // ---- Động phủ + Linh thú (C báo 19:17): hai nút HUD do tính năng gắn vào `#hud-menu-items` LÚC CHẠY; hàng đó không mở trên
    // điện thoại nên phải có ô trong tấm. Giả đúng cách gắn của `dong-phu-ui.ts` / `linh-thu-ui.ts` (nút `hud-btn` thêm vào hàng).
    console.log("  -- ô Động phủ / Linh thú (nút gắn lúc chạy) --");
    await evalJs(`(() => { window.__fakeClicks = { dp: 0, lt: 0 };
      const host = document.getElementById('hud-menu-items');
      for (const [id, key] of [['btn-dong-phu', 'dp'], ['btn-linh-thu', 'lt']]) {
        if (document.getElementById(id)) continue;
        const b = document.createElement('button'); b.type = 'button'; b.id = id; b.className = 'hud-btn';
        b.onclick = () => { window.__fakeClicks[key]++; }; host.append(b);
      }
      return 1; })()`);
    await openMenu();
    st = await state();
    const ids = st.tiles.map((t) => t.btn);
    check(
      ids.includes("btn-dong-phu") &&
        ids.indexOf("btn-linh-thu") === ids.indexOf("btn-dong-phu") + 1 &&
        ids.join() === st.realShown.join(),
      `nút gắn lúc chạy có ô: ${st.tiles.map((t) => t.label).join(" | ")}`,
    );
    check(
      ["btn-dong-phu", "btn-linh-thu"].every((b) => {
        const t = st.tiles.find((x) => x.btn === b);
        return t && t.label !== "" && t.svg && t.h >= 72 && t.w >= 72;
      }),
      "hai ô mới có nhãn, hình, đích chạm >= 72 px",
    );
    check(
      st.sheet && st.sheet.b <= st.vh + 1 && st.close && st.close.b <= st.vh && st.ow <= st.vw + 1,
      `thêm hai ô tấm vẫn trong khung, nút Đóng còn thấy (đáy tấm ${st.sheet?.b}/${st.vh}), không tràn ngang`,
    );
    await shot(`menu-moi-dong-phu-${f.id}`);
    await tap('.mmoi-tile[data-btn="btn-dong-phu"]');
    await sleep(300);
    let fc = await J("window.__fakeClicks");
    check(
      fc.dp === 1 && fc.lt === 0 && !(await state()).open,
      "bấm ô Động phủ: bấm nút HUD thật đúng một lần, tấm đóng",
    );
    await openMenu();
    await tap('.mmoi-tile[data-btn="btn-linh-thu"]');
    await sleep(300);
    fc = await J("window.__fakeClicks");
    check(
      fc.lt === 1 && fc.dp === 1 && !(await state()).open,
      "bấm ô Linh thú: bấm nút HUD thật đúng một lần, tấm đóng",
    );
    // tính năng tắt (nút bị gỡ / ẩn): ô biến mất, các ô cũ không đổi
    await evalJs(
      `document.getElementById('btn-linh-thu').hidden = true; document.getElementById('btn-dong-phu').remove(); 1`,
    );
    await openMenu();
    st = await state();
    check(
      !st.tiles.some((t) => t.btn === "btn-dong-phu" || t.btn === "btn-linh-thu") &&
        st.tiles.map((t) => t.btn).join() === st.realShown.join(),
      "nút bị gỡ hoặc ẩn: không còn ô Động phủ / Linh thú",
    );
    await tap(".mmoi-close");
    await evalJs("document.getElementById('btn-linh-thu').remove(); 1");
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
