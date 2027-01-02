/* global console, process, Buffer */
/**
 * Kiểm HỘP "BA LỰA CHỌN CUỐI" của truyện (chương 10, #1703 lát 10-E; `shared/src/final-choice.ts`, `docs/THIET_KE_LUA_CHON_CUOI.md` mục 4) trong Chrome THẬT qua CDP, chế độ `?skills=mock&n=2`,
 * KHÔNG cần máy chủ: tin `finalChoiceState` đổ vào ĐÚNG đường `reg(FINAL_CHOICE_MSG.state)` qua `room.emit` của máy chủ giả, tin gửi đi bắt ở `__scene.room.send`. Kiểm: tự mở đúng MỘT lần mỗi
 * phiên (tin gửi lại ở phòng khác KHÔNG bật lại hộp), nút HUD "Cánh cửa" mở lại, đóng không chọn không gửi gì, chọn gửi đúng một tin `finalChoice` và khoá nút tới khi có trả lời, `canChoose = false`
 * đóng hộp và ẩn nút, đang đọc hộp thoại NPC thì chờ đóng xong mới mở, gục (`limbo`) bỏ nút, tin sai dạng bị bỏ; bố cục ở desktop / điện thoại (trong màn hình, nút >= 44 px).
 * Có thể chụp ảnh:
 *   npm run build -w client && node client/scripts/check-final-choice.mjs [--shots /tmp/tg-b-shots]
 *
 * Chờ THEO ĐIỀU KIỆN (khuôn nightly #1458): không có `sleep` cố định.
 * `--slow-frame <ms>` (hoặc `TG_SLOW_FRAME_MS`): giả lập runner khung chậm, xem `slow-frame.mjs`.
 */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import WebSocket from "ws";
import { freePort } from "./free-port.mjs";
import { launchChrome } from "./chrome-launch.mjs";
import { waitUntilTrue } from "./chrome-wait.mjs";
import { slowFrameMs, slowFrameSource } from "./slow-frame.mjs";

const __filename = fileURLToPath(import.meta.url);
const REPO = path.resolve(path.dirname(__filename), "../..");
const DIST = path.join(REPO, "client/dist");

const argOf = (name, dflt) => {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : dflt;
};
const SHOTS = argOf("--shots", "");

if (!fs.existsSync(path.join(DIST, "index.html"))) {
  throw new Error("Chưa có client/dist: chạy `npm run build -w client` trước.");
}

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

let launched = null;
let failures = 0;
const check = (ok, msg) => {
  console.log(`  ${ok ? "✓" : "✗"} ${msg}`);
  if (!ok) failures++;
};

try {
  launched = await launchChrome({
    name: "final-choice",
    extraArgs: [
      "--blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4",
    ],
  });
  const ws = new WebSocket(launched.page.webSocketDebuggerUrl);
  await new Promise((res, rej) => {
    ws.onopen = res;
    ws.onerror = rej;
  });

  let nextId = 1;
  const pending = new Map();
  let pageErrors = 0;
  const pageErrorLog = [];
  ws.onmessage = (e) => {
    const msg = JSON.parse(e.data);
    if (msg.method === "Runtime.exceptionThrown") {
      pageErrors++;
      pageErrorLog.push(
        String(
          msg.params?.exceptionDetails?.exception?.description ??
            msg.params?.exceptionDetails?.text ??
            "",
        ).slice(0, 700),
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

  /** Chờ `n` khung hình của trang (rAF liên tiếp): ở khung chậm mỗi khung dài hơn nên chờ tự co giãn theo. */
  const frames = (n) =>
    evalJs(
      `new Promise((r) => { let k = ${n}; const f = () => (--k <= 0 ? r(1) : requestAnimationFrame(f)); requestAnimationFrame(f); })`,
    );

  /** Tin `limbo` mẫu (cùng dạng `check-limbo-confirm.mjs`): máy chủ gửi khi gục. */
  const LIMBO = {
    summary: { kiep: 1, realm: 9, tier: 2, minutes: 400, kills: 900, bossKills: 12, gain: 30 },
    soul: { kiep: 1, duyen: 500, unlocks: { ky_vat: 1, khac: 1 }, origins: [], engraved: [] },
    keepable: [],
    engravable: [],
  };

  await send("Runtime.enable");
  await send("Page.enable");
  await send("Page.addScriptToEvaluateOnNewDocument", {
    source: `try{localStorage.setItem('tg_newbie_guide_dismissed','1');localStorage.setItem('tg_quality','high')}catch(e){}${slowFrameSource(slowFrameMs())}
(() => {
  window.__sent = [];
  let _sc = null;
  Object.defineProperty(window, '__scene', {
    configurable: true,
    enumerable: true,
    get() { return _sc; },
    set(v) {
      _sc = v;
      if (v && v.room && !v.room.__hookedSent) {
        v.room.__hookedSent = true;
        const orig = v.room.send.bind(v.room);
        v.room.send = (t, d) => {
          if (/^finalChoice$|^input$/.test(t)) window.__sent.push({ t, d });
          return orig(t, d);
        };
      }
    }
  });
})();`,
  });

  const open = async (w, h, mobile = false) => {
    await send("Emulation.setDeviceMetricsOverride", {
      width: w,
      height: h,
      deviceScaleFactor: 1,
      mobile,
    });
    await send(
      "Emulation.setTouchEmulationEnabled",
      mobile ? { enabled: true, maxTouchPoints: 5 } : { enabled: false },
    );
    await evalJs("window.__isOldPage = true");
    await send("Page.navigate", { url: `http://127.0.0.1:${HTTP_PORT}/?skills=mock&n=2&debug=1` });
    const ready = await waitUntilTrue(
      async () =>
        Boolean(
          await evalJs(
            "Boolean(!window.__isOldPage && window.__scene && window.__scene.me && window.__scene.me() && window.__ui)",
          ),
        ),
      45000,
      100,
    );
    if (!ready) throw new Error("Không thể khởi động cảnh kiểm thử.");
    await frames(5);
    // `__scene` có thể được gán trước lúc hook kịp gắn: gắn bù (idempotent)
    await evalJs(`(() => {
      const sc = window.__scene;
      window.__sent = window.__sent || [];
      if (sc && sc.room && !sc.room.__hookedSent) {
        sc.room.__hookedSent = true;
        const orig = sc.room.send.bind(sc.room);
        sc.room.send = (t, d) => {
          if (/^finalChoice$|^input$/.test(t)) window.__sent.push({ t, d });
          return orig(t, d);
        };
      }
      return 1;
    })()`);
  };

  const KEY = {
    Escape: { code: "Escape", key: "Escape", vk: 27 },
    Enter: { code: "Enter", key: "Enter", vk: 13 },
  };
  const base = (k) => ({
    code: k.code,
    key: k.key,
    windowsVirtualKeyCode: k.vk,
    nativeVirtualKeyCode: k.vk,
  });
  const press = async (name) => {
    const k = KEY[name];
    if (name === "Enter")
      await send("Input.dispatchKeyEvent", { type: "keyDown", text: "\r", ...base(k) });
    else await send("Input.dispatchKeyEvent", { type: "rawKeyDown", ...base(k) });
    await send("Input.dispatchKeyEvent", { type: "keyUp", ...base(k) });
    await frames(3);
  };
  const sent = async () => (await J("window.__sent")).filter((x) => x.t === "finalChoice");
  const clearSent = () => evalJs("window.__sent.length = 0; 1");
  const shot = async (name) => {
    if (!SHOTS) return;
    await frames(4);
    const png = await send("Page.captureScreenshot", { format: "png" });
    fs.mkdirSync(SHOTS, { recursive: true });
    fs.writeFileSync(path.join(SHOTS, `${name}.png`), Buffer.from(png.result.data, "base64"));
  };
  /** Máy chủ giả gửi tin `finalChoiceState` qua ĐÚNG đường `reg(...)` của cảnh (không gọi `__ui` trực tiếp). */
  const emitState = (msg) =>
    evalJs(`window.__scene.room.emit("finalChoiceState", ${JSON.stringify(msg)}); 1`);
  const until = (expr, ms = 5000) => waitUntilTrue(async () => Boolean(await evalJs(expr)), ms, 50);
  const state = () =>
    J(`(() => {
      const q = (id) => document.getElementById(id);
      const m = q('final-choice-modal');
      const hud = q('btn-final-choice');
      const list = q('final-choice-list');
      const btns = [...list.querySelectorAll('button.fc-choice')];
      return { open: !m.hidden, uiOpen: window.__ui.isFinalChoiceOpen(), hud: !hud.hidden, fcOn: document.body.classList.contains('final-choice-on'), captured: window.__ui.isKeyboardCaptured(),
        focus: document.activeElement ? (document.activeElement.id || document.activeElement.className || document.activeElement.tagName) : '',
        choices: btns.map((b) => ({ id: b.dataset.choice, label: b.querySelector('.fc-label').textContent, dis: b.disabled, h: Math.round(b.getBoundingClientRect().height) })),
        busy: list.getAttribute('aria-busy'), dialog: window.__ui.isDialogOpen(), limbo: window.__ui.isLimboOpen() };
    })()`);
  const layout = () =>
    J(`(() => {
      const r = document.getElementById('final-choice-modal').getBoundingClientRect();
      return { vw: innerWidth, vh: innerHeight, l: r.left, t: r.top, r: r.right, b: r.bottom, sw: document.documentElement.scrollWidth };
    })()`);
  const clickId = (id) => evalJs(`document.getElementById(${JSON.stringify(id)}).click(); 1`);
  const clickChoice = (c) =>
    evalJs(
      `document.querySelector('button.fc-choice[data-choice=${JSON.stringify(c)}]').click(); 1`,
    );

  console.log("--- 1280x720: tự mở một lần, nút HUD, đóng không chọn ---");
  await open(1280, 720);
  let s = await state();
  check(!s.open && !s.hud, "chưa có hộp và nút HUD lúc đầu (chưa trả nhiệm vụ cuối)");
  await emitState({ choice: null, canChoose: false });
  s = await state();
  check(!s.open && !s.hud, "canChoose = false lúc vào phòng: không hộp, không nút");

  await emitState({ choice: null, canChoose: true });
  await until(`!document.getElementById('final-choice-modal').hidden`);
  s = await state();
  check(s.open && s.uiOpen && s.hud, "canChoose = true: hộp TỰ MỞ và nút HUD 'Cánh cửa' hiện");
  check(s.fcOn, "nút HUD hiện: body có lớp final-choice-on (CSS menu 9 nút)");
  check(
    JSON.stringify(s.choices.map((c) => c.id)) ===
      JSON.stringify(["phong_tiep", "mo_ra", "dung_nhin"]) &&
      JSON.stringify(s.choices.map((c) => c.label)) ===
        JSON.stringify(["Phong tiếp", "Mở ra", "Đứng nhìn"]),
    `ba nút đúng thứ tự lời sấm: ${s.choices.map((c) => c.label).join(" / ")}`,
  );
  check(s.captured, "bàn phím bị giữ khi hộp mở (phím thế giới không chạy)");
  check(
    s.focus === "final-choice-close" || /modal-close/.test(s.focus),
    `focus ở nút ✕, KHÔNG ở một lựa chọn (${s.focus})`,
  );
  check(
    s.choices.every((c) => !c.dis),
    "ba nút bấm được",
  );
  await shot("lua-chon-cuoi-mo-1280");

  await clearSent();
  await press("Enter"); // Enter đang ở nút ✕ = đóng, KHÔNG chọn nhầm
  s = await state();
  check(!s.open && !s.uiOpen && s.hud, "Enter lúc focus ở ✕ đóng hộp, nút HUD vẫn còn");
  check((await sent()).length === 0, "đóng không chọn: KHÔNG gửi finalChoice");

  await emitState({ choice: null, canChoose: true }); // qua cổng: phòng mới gửi lại cùng tin
  await frames(4);
  s = await state();
  check(!s.open && s.hud, "tin gửi lại (đi qua cổng): hộp KHÔNG tự bật lại, nút HUD còn");

  await clickId("btn-final-choice");
  await until(`!document.getElementById('final-choice-modal').hidden`);
  s = await state();
  check(s.open, "nút HUD mở lại hộp");
  await press("Escape");
  s = await state();
  check(!s.open && !s.uiOpen, "Esc đóng hộp");
  await clickId("btn-final-choice");
  await until(`!document.getElementById('final-choice-modal').hidden`);
  await clickId("final-choice-later");
  s = await state();
  check(!s.open && (await sent()).length === 0, "'Để sau' đóng hộp, không gửi gì");

  console.log("--- chọn: gửi đúng một tin, khoá nút, canChoose = false đóng hộp ---");
  await clickId("btn-final-choice");
  await until(`!document.getElementById('final-choice-modal').hidden`);
  await clickChoice("dung_nhin");
  await clickChoice("mo_ra"); // bấm lần hai trong lúc chờ: bỏ qua
  s = await state();
  let m = await sent();
  check(
    m.length === 1 && m[0].d.choice === "dung_nhin" && Object.keys(m[0].d).length === 1,
    `gửi đúng MỘT tin finalChoice { choice: 'dung_nhin' } (${m.length}: ${JSON.stringify(m.map((x) => x.d))})`,
  );
  check(
    s.busy === "true" && s.choices.every((c) => c.dis),
    "chờ máy chủ: ba nút mờ, aria-busy = true",
  );
  await emitState({ choice: "dung_nhin", canChoose: false });
  s = await state();
  check(
    !s.open && !s.hud && !s.fcOn,
    "máy chủ báo canChoose = false (đã chọn): hộp đóng, nút HUD ẩn, lớp final-choice-on gỡ",
  );

  console.log(
    "--- máy chủ từ chối (không có tin trạng thái): nút bấm lại được sau thời hạn chờ ---",
  );
  await emitState({ choice: null, canChoose: true });
  await until(`!document.getElementById('final-choice-modal').hidden`);
  await clearSent();
  await clickChoice("phong_tiep");
  check((await state()).busy === "true", "vừa bấm: đang chờ");
  const freed = await until(
    `document.getElementById('final-choice-list').getAttribute('aria-busy') === 'false'`,
    8000,
  );
  s = await state();
  check(
    freed && s.choices.every((c) => !c.dis) && s.open,
    "hết hạn chờ mà không có trả lời: nút bấm lại được, hộp vẫn mở",
  );

  // máy chủ TỪ CHỐI: toast + gửi lại trạng thái cũ (canChoose vẫn true): nút mở khoá NGAY, không chờ hết hạn
  await clickChoice("mo_ra");
  check((await state()).busy === "true", "bấm lại: đang chờ");
  await emitState({ choice: null, canChoose: true });
  s = await state();
  check(
    s.busy === "false" && s.choices.every((c) => !c.dis) && s.open,
    "máy chủ gửi lại trạng thái (từ chối): nút mở khoá NGAY, hộp vẫn mở",
  );
  await clickId("final-choice-later");

  console.log("--- hộp thoại NPC: chờ đóng xong mới mở ---");
  await emitState({ choice: "phong_tiep", canChoose: false }); // đặt lại luồng (kiếp mới)
  await evalJs(
    `window.__ui.onDialog({ npcId: "lao_do_ben_cuoi", lines: ["Bần tăng là Thích Không."], options: [] }); 1`,
  );
  await emitState({ choice: null, canChoose: true });
  await frames(4);
  s = await state();
  check(
    s.dialog && !s.open && s.hud,
    "đang đọc hộp thoại NPC: hộp lựa chọn CHƯA mở (nút HUD đã hiện)",
  );
  await evalJs("window.__ui.closeDialog(); 1");
  await until(`!document.getElementById('final-choice-modal').hidden`);
  s = await state();
  check(s.open && !s.dialog, "đóng hộp thoại NPC xong: hộp lựa chọn tự mở");
  await evalJs(
    `window.__ui.onDialog({ npcId: "lao_do_ben_cuoi", lines: ["Chuyện cũ."], options: [] }); 1`,
  );
  s = await state();
  check(s.dialog && !s.open, "hộp thoại NPC tới khi hộp đang mở: hộp nhường chỗ");
  await evalJs("window.__ui.closeDialog(); 1");
  await until(`!document.getElementById('final-choice-modal').hidden`);
  check((await state()).open, "đóng hộp thoại: hộp mở lại");
  await clickId("final-choice-later");

  console.log("--- tin sai dạng, gục ---");
  await emitState({ canChoose: "yes" });
  await emitState(null);
  s = await state();
  check(!s.open && s.hud, "tin sai dạng bị bỏ: nút HUD giữ nguyên, không mở hộp");
  await evalJs(`window.__scene.room.emit("limbo", ${JSON.stringify(LIMBO)}); 1`);
  await until(`window.__ui.isLimboOpen()`);
  s = await state();
  check(
    !s.open && !s.hud && !s.fcOn,
    "gục (tin limbo): nút HUD ẩn, lớp final-choice-on gỡ, hộp không mở (nhiệm vụ cuối đã xoá theo kiếp)",
  );
  await emitState({ choice: null, canChoose: true });
  await frames(4);
  s = await state();
  check(!s.open, "đang ở màn Hoàng Tuyền: hộp KHÔNG chen lên");

  console.log("--- 390x844 điện thoại ---");
  await open(390, 844, true);
  await emitState({ choice: null, canChoose: true });
  await until(`!document.getElementById('final-choice-modal').hidden`);
  const L = await layout();
  s = await state();
  check(
    L.l >= -0.5 && L.r <= L.vw + 0.5 && L.t >= -0.5 && L.b <= L.vh + 0.5 && L.sw <= L.vw + 1,
    `hộp nằm trong màn hình, không tràn ngang (l ${Math.round(L.l)}, r ${Math.round(L.r)}/${L.vw}, b ${Math.round(L.b)}/${L.vh})`,
  );
  const small = s.choices.filter((c) => c.h < 44);
  check(small.length === 0, `ba nút >= 44 px chiều cao (${s.choices.map((c) => c.h).join(", ")})`);
  await shot("lua-chon-cuoi-dien-thoai");

  console.log("--- menu HUD 9 nút (nút 'Cánh cửa' hiện): bố cục ở nhiều khung ---");
  const measureMenu = () =>
    J(`(() => {
      const shown = (el) => !!el && !el.hidden && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
      const r = (el) => { const b = el.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom, w: b.width, h: b.height }; };
      const mini = document.getElementById('minimap-wrap');
      return { W: innerWidth, H: innerHeight, toggle: shown(document.getElementById('btn-menu')),
        items: [...document.querySelectorAll('#hud-menu-items > button')].filter(shown).map(r), mini: shown(mini) ? r(mini) : null };
    })()`);
  const overlaps = (a, b) =>
    Math.min(a.r, b.r) - Math.max(a.l, b.l) > 1 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 1;
  // [rộng, cao, cảm ứng, số nút mỗi hàng từ trên xuống]: máy tính một hàng 9 nút; điện thoại bốn nút một hàng, thêm mục Đột phá khi chưa đủ tu vi (bố cục vòng cung, #3868)
  for (const [w, h, mobile, rows] of [
    [360, 640, true, [4, 4, 2]],
    [412, 915, true, [4, 4, 2]],
    [568, 320, true, [4, 4, 2]],
    [640, 360, true, [4, 4, 2]],
    [844, 390, true, [4, 4, 2]],
    [1366, 768, false, [9]],
  ]) {
    await open(w, h, mobile);
    await emitState({ choice: null, canChoose: true });
    await until(`!document.getElementById('btn-final-choice').hidden`);
    await evalJs(`window.__ui.toggleFinalChoice(false); 1`);
    if ((await measureMenu()).toggle) {
      await evalJs(`document.getElementById('btn-menu').click(); 1`);
      await until(`getComputedStyle(document.getElementById('hud-menu-items')).display !== 'none'`);
    }
    await frames(4);
    const m = await measureMenu();
    const tops = [];
    for (const it of [...m.items].sort((a, b) => a.t - b.t || a.l - b.l)) {
      const last = tops[tops.length - 1];
      if (last && Math.abs(last.t - it.t) < 6) last.n++;
      else tops.push({ t: it.t, n: 1 });
    }
    const tag = `${w}x${h}`;
    const want = rows.reduce((a, n) => a + n, 0);
    check(m.items.length === want, `${tag}: đủ ${want} nút menu đang hiện (${m.items.length})`);
    check(
      m.items.every((i) => i.l >= 0 && i.r <= m.W && i.t >= 0 && i.b <= m.H),
      `${tag}: mọi nút nằm TRONG khung nhìn (nút thấp nhất b = ${Math.round(Math.max(...m.items.map((i) => i.b)))} / ${m.H})`,
    );
    check(
      JSON.stringify(tops.map((x) => x.n)) === JSON.stringify(rows),
      `${tag}: xếp ${rows.join(" + ")} nút mỗi hàng (đo được ${tops.map((x) => x.n).join(" + ")})`,
    );
    check(
      !m.mini || m.items.every((i) => !overlaps(i, m.mini)),
      `${tag}: không nút nào chồng bản đồ nhỏ`,
    );
    if (mobile)
      check(
        m.items.every((i) => Math.min(i.w, i.h) >= 44),
        `${tag}: nút cảm ứng >= 44 px`,
      );
    await shot(`menu-9-nut-${tag}`);
  }

  check(
    pageErrors === 0,
    `không có lỗi JS trên trang (${pageErrors}: ${pageErrorLog.join(" | ")})`,
  );
} finally {
  server.close();
  if (launched) await launched.close();
}

console.log(failures === 0 ? "\nTẤT CẢ ĐẠT" : `\n${failures} KIỂM TRA THẤT BẠI`);
process.exit(failures === 0 ? 0 : 1);
