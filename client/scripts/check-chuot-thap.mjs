/* global console, setTimeout, process, Buffer */
// Kiểm bộ giao diện của cửa sổ CHUỘT thấp (#676, A quyết ở issue): chuột + cạnh ngắn < 600 chỉ là điện thoại khi hẹp (< 900) HOẶC thấp hơn `DESKTOP_MIN_HEIGHT`. Script này:
//  (a) ĐO ở các khung thấp xem bố cục MÁY TÍNH còn dùng được không, để CHỌN mốc `DESKTOP_MIN_HEIGHT` bằng số đo chứ không đoán. Mỗi khung: HUD không tràn trang / không ra ngoài khung / không chồng
//      nhau (khung trái, nhiệm vụ, chat, bản đồ nhỏ, nút HUD, ô chiêu, nút Chém / Kiếm khí / Đả tọa / Đột phá, Nói, ô nhanh), nút HUD >= 44 px; rồi mở lần lượt túi, nhân vật, nhiệm vụ, công pháp,
//      bản đồ lớn, cài đặt, hộp thoại NPC, chỉ dẫn: bảng nằm trong khung, không tràn ngang, nút Đóng trong khung và >= 44 px, nút >= 44 px; bảng phải tự cuộn thì ghi chú (không tính lỗi: tấm dài tự cuộn là thiết kế);
//  (b) khẳng định phân loại (`data-form`) đúng quy tắc và KHÔNG có vấn đề bố cục ở mọi khung truyền vào.
// Con trỏ CHUỘT (cờ Chrome như check-skills-panel), `?skills=mock&n=4&realm=4`. Có thể chụp ảnh: `--shots <thư mục>`. Mặc định tự dựng Vite của cây này trên cổng trống (tự tắt khi xong); `--url` để dùng client đang chạy sẵn.
//   node client/scripts/check-chuot-thap.mjs [--url <client đang chạy sẵn, tuỳ chọn>] [--slow-frame <ms>] [--shots /tmp/tg-b-shots] [--measure] [--min-h <số>] [--ui-scale 1.15] [--frames '[[1280,577],[1366,625]]']
//   --measure: chỉ in số đo, không khẳng định (dùng để chọn `DESKTOP_MIN_HEIGHT`); --min-h: ghi đè `DESKTOP_MIN_HEIGHT` để kiểm `data-form` (mặc định: giá trị trong `client/src/gfx/display.ts`).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import WebSocket from "ws";
import { resolveClientUrl } from "./client-url.mjs";
import { launchChrome } from "./chrome-launch.mjs";
import { waitUntilTrue } from "./chrome-wait.mjs";
import { slowFrameMs, slowFrameSource } from "./slow-frame.mjs";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const argOf = (name, dflt) => {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : dflt;
};
const BASE_URL = await resolveClientUrl(argOf("--url", ""));
const SHOTS = argOf("--shots", "");
const MEASURE = process.argv.includes("--measure");
// `DESKTOP_MIN_HEIGHT` đọc thẳng từ nguồn (một nơi duy nhất): chạy trần không cờ thì khẳng định theo mốc thật đang cài, không phải gõ `--min-h 500` (nit của A ở #682)
const SRC_MIN_H = Number(
  /DESKTOP_MIN_HEIGHT\s*=\s*(\d+)/.exec(
    fs.readFileSync(
      path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../src/gfx/display.ts"),
      "utf8",
    ),
  )?.[1],
);
if (!Number.isFinite(SRC_MIN_H)) throw new Error("Không đọc được DESKTOP_MIN_HEIGHT từ display.ts");
const POINTER_FLAGS = [
  "--blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4",
];
let launched = null;
let failures = 0;
const check = (ok, msg) => {
  console.log(`  ${ok ? "✓" : "✗"} ${msg}`);
  if (!ok) failures++;
};
try {
  launched = await launchChrome({ name: "chuot-thap", extraArgs: POINTER_FLAGS });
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
    // `--ui-scale 1.15`: cỡ chữ "Lớn" (Cài đặt) làm nội dung cao thêm; mốc `DESKTOP_MIN_HEIGHT` phải đủ cho cả cỡ này
    // `--slow-frame <ms>` (hoặc `TG_SLOW_FRAME_MS`): giả lập runner khung chậm, xem `slow-frame.mjs`
    source: `try{localStorage.setItem('tg_newbie_guide_dismissed','1');localStorage.setItem('tg_quality','high');localStorage.setItem('tg_ui_scale',${JSON.stringify(argOf("--ui-scale", "1"))});localStorage.removeItem('tg_reduced_motion')}catch(e){}${slowFrameSource(slowFrameMs())}`,
  });

  // khung CHUỘT (không bật `mobile`): [rộng, cao]
  const FRAMES = JSON.parse(
    argOf(
      "--frames",
      JSON.stringify([
        [1280, 720],
        [1366, 768],
        [1920, 1080],
        [1280, 577],
        [1366, 625],
        [1280, 520],
        [1280, 500],
        [1280, 480],
        [1280, 450],
        [1280, 400],
        [900, 577],
        [899, 577],
        [767, 500],
        // máy tính HẸP + THẤP (chat mở mặc định chồng hàng nút HUD ở < ~1132 px khi cao <= 540; 07/12): trước đây mọi khung thấp đều rộng 1280 nên không thấy
        [1100, 520],
        [1000, 500],
        [900, 500],
      ]),
    ),
  );
  const PANELS = [
    [
      "inv-modal",
      // túi có đồ và ô đầu được chọn: chi tiết hiện đủ các nút Dùng / Vứt (túi rỗng ẩn chúng nên không lộ được chuyện bị cắt)
      `window.__ui.onInv({ slots: [{ itemId: 'hoi_huyet_dan', qty: 3 }, { itemId: 'thuong_hoi_linh_dan', qty: 2 }], cd: {} }); window.__ui.toggleInventory(true)`,
    ],
    ["char-modal", "window.__ui.toggleCharModal(true)"],
    ["quest-modal", "window.__ui.toggleQuestModal(true)"],
    ["skills-modal", "window.__ui.toggleSkillsModal(true)"],
    ["map-modal", "window.__ui.toggleMapModal(true)"],
    ["settings-modal", "window.__ui.toggleSettingsModal(true)"],
    [
      "dialog-modal",
      `window.__ui.onDialog({ npcId: 'truong_tran', lines: ['Người lạ mặt, ngươi mới tới Lạc Hà Trấn sao?', 'Muốn bước lên con đường tu tiên thì trước hết phải biết giữ mạng.'], options: [{ label: 'Nhận nhiệm vụ: Nhập thế', action: { kind: 'accept', questId: 'nhap_the' } }, { label: 'Rời đi', action: { kind: 'close' } }] })`,
    ],
    ["newbie-guide-modal", "window.__ui.showNewbieGuide(true)"],
  ];
  /** Ba nút ngữ cảnh (phím F) và cao tối thiểu để khẳng định chồng chéo của chúng với thông báo nhận đồ: khớp mốc `min-height: 620px` của luật `#gain-feed` ở style.css */
  const CTX_BUTTONS = ["btn-talk", "btn-portal", "btn-pickup"];
  const CTX_MIN_H = 620;
  const HUD_SEL = [
    "#hud-col-left",
    "#quest-tracker",
    "#chat",
    "#minimap-wrap",
    "#hud-menu-items",
    "#skill-slots",
    "#sk-break",
    "#sk-med",
    "#sk-sword",
    "#sk-slash",
    "#btn-talk",
    // ba nút ngữ cảnh dùng chung một chỗ (F: nói / cổng / nhặt) và khung thông báo nhận đồ: ẩn mặc định; vòng ngữ cảnh ở cuối mỗi khung ép hiện TỪNG nút một + bơm thông báo
    "#btn-portal",
    "#btn-pickup",
    "#gain-feed",
    "#quick-1",
    "#quick-2",
    // gợi ý phím (#1911): không được chồng bản đồ nhỏ / cột HUD trái (chỉ hiện ở máy tính: `vis` bỏ qua khi ẩn)
    "#help",
  ];
  /** Bảng KHÔNG được tự cuộn làm mất nút: nút (Dùng / Vứt, Đóng, Đã Hiểu, lựa chọn hộp thoại, nút bản đồ) nằm ngoài phần nhìn thấy của bảng là bị CẮT */
  const CUT_PANELS = ["inv-modal", "char-modal", "dialog-modal", "newbie-guide-modal", "map-modal"];
  const probeJs = (panelId, ctx = null) => `(() => {
    const vis = (e) => { if (!e || e.hidden) return false; const st = getComputedStyle(e); if (st.display === 'none' || st.visibility === 'hidden') return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
    const out = { form: document.documentElement.dataset.form, input: document.documentElement.dataset.input, vw: innerWidth, vh: innerHeight, problems: [], scroll: 0 };
    const P = (m) => out.problems.push(m);
    const small = (e) => { const r = e.getBoundingClientRect(); return r.width < 43.5 || r.height < 43.5; };
    if (!${JSON.stringify(panelId)}) {
      // ctx = id một nút ngữ cảnh: ép hiện ĐÚNG nút đó (hai nút kia ẩn, vì chúng chung chỗ) và bơm NĂM thông báo nhận đồ (số dòng mà gain-feed-layout.test.ts bảo đảm vẫn dưới thanh nút bản đồ nhỏ; trong đó HAI tên dài >= 22 ký tự, tự xuống dòng ở trần 160 px) để đo ca xấu nhất
      const ctx = ${JSON.stringify(ctx)};
      if (ctx) {
        for (const id of ['btn-talk', 'btn-portal', 'btn-pickup']) { const b = document.getElementById(id); if (b) b.hidden = id !== ctx; }
        const feed = document.getElementById('gain-feed'); feed.replaceChildren();
        for (const t of ['+1 Thương Hồi Linh Đan', '+3 Nanh sói', '+1 Mảnh tàn bia Đoạn Thiên', '+12 Linh thạch', '+25 tu vi']) { const it = document.createElement('div'); it.className = 'gain-item'; it.innerHTML = '<i></i><span></span>'; it.lastChild.textContent = t; it.style.animation = 'none'; feed.append(it); }
        const cb = document.getElementById(ctx).getBoundingClientRect(); const fr = feed.getBoundingClientRect(); const rr = (r) => [r.left, r.top, r.right, r.bottom].map(Math.round); out.ctxRects = { nút: rr(cb), thôngBáo: rr(fr) };
        if (cb.width < 43.5 || cb.height < 43.5) P('nút ngữ cảnh ' + ctx + ' < 44 px: ' + Math.round(cb.width) + 'x' + Math.round(cb.height));
      }
      const de = document.documentElement;
      if (de.scrollWidth > innerWidth + 2) P('tràn ngang trang ' + de.scrollWidth + '/' + innerWidth);
      if (de.scrollHeight > innerHeight + 2) P('tràn dọc trang ' + de.scrollHeight + '/' + innerHeight);
      const els = ${JSON.stringify(HUD_SEL)}.map((s) => [s, document.querySelector(s)]).filter(([, e]) => vis(e));
      for (const [s, e] of els) { const r = e.getBoundingClientRect(); if (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) P(s + ' ra ngoài khung (' + [r.left, r.top, r.right, r.bottom].map(Math.round) + ')'); }
      for (let i = 0; i < els.length; i++) for (let j = i + 1; j < els.length; j++) {
        if (els[i][1].contains(els[j][1]) || els[j][1].contains(els[i][1])) continue;
        const a = els[i][1].getBoundingClientRect(), b = els[j][1].getBoundingClientRect();
        const xo = Math.min(a.right, b.right) - Math.max(a.left, b.left), yo = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (xo > 4 && yo > 4) P(els[i][0] + ' chồng ' + els[j][0] + ' (' + Math.round(xo) + 'x' + Math.round(yo) + ')');
      }
      // #help là NÚT: hộp phải CO THEO CHỮ, không giãn kín khoảng giữa cột HUD trái và bản đồ nhỏ (đặt cả left lẫn right làm thêm ~620 px vùng trống bấm được ở 1920 px; A bắt ở review #1911).
      // Chữ một dòng thì bề rộng hộp <= bề rộng chữ + 2; chữ nhiều dòng (hộp chạm trần max-width) thì chồng chéo đã kiểm ở trên.
      const hp = document.getElementById('help');
      if (vis(hp)) {
        const rg = document.createRange(); rg.selectNodeContents(hp);
        const lines = rg.getClientRects().length, tw = rg.getBoundingClientRect().width, bw = hp.getBoundingClientRect().width;
        out.help = { lines, tw: Math.round(tw), bw: Math.round(bw) };
        if (lines === 1 && bw > tw + 2) P('#help giãn rộng hơn chữ (hộp ' + Math.round(bw) + ' px, chữ ' + Math.round(tw) + ' px): thêm vùng trống bấm được');
      }
      const sm = [...document.querySelectorAll('#sk-break, #sk-med, #sk-sword, #sk-slash, #btn-talk, #quick-1, #quick-2, #skill-slots .sk.slot')].filter(vis).filter(small);
      if (sm.length) P(sm.length + ' nút HUD < 44 px: ' + sm.slice(0, 4).map((b) => b.id || b.className).join(','));
      return out;
    }
    const m = document.getElementById(${JSON.stringify(panelId)});
    if (!vis(m)) { P('bảng không hiện'); return out; }
    const r = m.getBoundingClientRect();
    if (r.top < -1 || r.bottom > innerHeight + 1 || r.left < -1 || r.right > innerWidth + 1) P('bảng ra ngoài khung ' + [r.left, r.top, r.right, r.bottom].map(Math.round));
    out.scroll = m.scrollHeight - m.clientHeight;
    if (m.scrollWidth > m.clientWidth + 1) P('bảng tràn ngang ' + m.scrollWidth + '/' + m.clientWidth);
    const closeBtn = m.querySelector('.modal-close');
    if (closeBtn && vis(closeBtn)) {
      const cr = closeBtn.getBoundingClientRect();
      if (cr.bottom > innerHeight + 1 || cr.top < -1 || cr.right > innerWidth + 1) P('nút Đóng ngoài khung ' + [cr.left, cr.top, cr.right, cr.bottom].map(Math.round));
      if (small(closeBtn)) P('nút Đóng < 44 px ' + Math.round(cr.width) + 'x' + Math.round(cr.height));
    }
    if (${JSON.stringify(CUT_PANELS)}.includes(${JSON.stringify(panelId)})) {
      const cut = [...m.querySelectorAll('button')].filter(vis).filter((b) => { const br = b.getBoundingClientRect(); return br.bottom > r.bottom + 1 || br.top < r.top - 1; });
      if (cut.length) P(cut.length + ' nút bị cắt (nằm ngoài phần nhìn thấy của bảng): ' + cut.slice(0, 3).map((b) => (b.id || b.className || b.textContent).toString().slice(0, 20)).join(' | '));
    }
    // nút >= 44 px (trừ ô chọn nhỏ có nhãn bao quanh và nhãn số phím của hộp thoại)
    const smallB = [...m.querySelectorAll('button')].filter(vis).filter((b) => small(b) && !b.classList.contains('opt-key'));
    if (smallB.length) P(smallB.length + ' nút < 44 px: ' + smallB.slice(0, 3).map((b) => (b.id || b.className || b.textContent).toString().slice(0, 24)).join(' | '));
    return out;
  })()`;
  const results = [];
  for (const [w, h] of FRAMES) {
    console.log(`\n--- chuột ${w}x${h} ---`);
    await send("Emulation.setDeviceMetricsOverride", {
      width: w,
      height: h,
      deviceScaleFactor: 1,
      mobile: false,
    });
    // Đánh dấu tài liệu CŨ rồi mới điều hướng: điều kiện sẵn sàng KHÔNG được đúng trên tài liệu cũ (chưa kịp đổi trang)
    await evalJs("window.__isOldPage = true");
    await send("Page.navigate", { url: `${BASE_URL}/?skills=mock&n=4&realm=4&debug=1` });
    const ready = await waitUntilTrue(
      () =>
        evalJs(
          "Boolean(!window.__isOldPage && window.__ui && window.__scene && window.__scene.me && window.__scene.me())",
        ),
      60000,
      300,
    );
    if (!ready) throw new Error(`${w}x${h}: cảnh mock không sẵn sàng sau 60 s`);
    // Chờ THEO ĐIỀU KIỆN thay `sleep(1200)`: phông Noto Serif đã tải xong (đo chữ bằng phông dự phòng sẽ sai) và `data-input` đã đặt lên <html>
    const settled = await waitUntilTrue(
      () =>
        evalJs(
          `document.fonts.status === "loaded" && Boolean(document.documentElement.dataset.input)`,
        ),
      30000,
      100,
    );
    if (!settled) throw new Error(`${w}x${h}: phông chưa tải xong / thiếu data-input sau 30 s`);
    const hud = await J(probeJs(null));
    const row = { w, h, form: hud.form, hud: hud.problems, panels: {} };
    console.log(
      `  data-form=${hud.form} data-input=${hud.input}  HUD: ${hud.problems.length === 0 ? "ổn" : hud.problems.join(" ; ")}`,
    );
    if (hud.help)
      console.log(`  #help: ${hud.help.lines} dòng, chữ ${hud.help.tw} px, hộp ${hud.help.bw} px`);
    if (SHOTS) {
      const png = await send("Page.captureScreenshot", { format: "png" });
      fs.mkdirSync(SHOTS, { recursive: true });
      fs.writeFileSync(
        path.join(SHOTS, `chuot-${w}x${h}-hud.png`),
        Buffer.from(png.result.data, "base64"),
      );
    }
    for (const [id, open] of PANELS) {
      await evalJs(`${open}; 0`);
      await sleep(350);
      const p = await J(probeJs(id));
      row.panels[id] = p.problems;
      console.log(
        `  ${id.padEnd(20)} ${p.problems.length === 0 ? "ổn" : p.problems.join(" ; ")}${p.scroll > 1 ? `  [tự cuộn +${p.scroll}px]` : ""}`,
      );
      if (SHOTS && ["inv-modal", "skills-modal", "map-modal"].includes(id)) {
        const png = await send("Page.captureScreenshot", { format: "png" });
        fs.mkdirSync(SHOTS, { recursive: true });
        fs.writeFileSync(
          path.join(SHOTS, `chuot-${w}x${h}-${id}.png`),
          Buffer.from(png.result.data, "base64"),
        );
      }
      await evalJs("window.__ui.closeAllModals(); 0");
      await sleep(150);
    }
    // Ca xấu nhất của HUD: từng nút ngữ cảnh hiện CÙNG năm thông báo nhận đồ (hai tên dài xuống dòng). Chỉ khung xếp MÁY TÍNH và đủ cao (>= CTX_MIN_H): cửa sổ thấp còn chồng nút ngữ cảnh / thông báo với hàng ô chiêu là
    // đánh đổi có chủ ý của #1895 / #1912 (thông báo giữ chỗ cũ khi < 620 px). Chạy SAU các bảng: ép hiện chỉ có tác dụng tới lần điều hướng kế.
    row.ctx = {};
    if (hud.form === "desktop" && h >= CTX_MIN_H) {
      for (const id of CTX_BUTTONS) {
        const c = await J(probeJs(null, id));
        row.ctx[id] = c.problems;
        console.log(
          `  ngữ cảnh ${id.padEnd(11)} ${c.problems.length === 0 ? "ổn" : c.problems.join(" ; ")}  [nút ${c.ctxRects.nút} | thông báo ${c.ctxRects.thôngBáo}]`,
        );
      }
    }
    results.push(row);
  }
  // Điện thoại NGANG (cảm ứng): hàng nút HUD (#hud-menu-items, z-index 10) nằm TRÊN chat (z-index 5), nên chat MỞ mà chồng hàng nút thì phần đáy chat bị che và NHẬN MẤT lần chạm: ở 740x360 tâm ô nhập
  // từng rơi trúng hàng nút (chạm giữa ô gõ bấm nhầm menu), ở 844x390 nửa phải ô nhập nằm dưới nút (B, 07/12). Mở bằng nút thu gọn THẬT của chat rồi đo ngay; thử chạm ở trái / giữa / phải ô nhập.
  const PHONE_FRAMES = [
    [932, 430],
    [844, 390],
    [740, 360],
  ];
  const chatOpenProbeJs = `(() => {
    const out = { form: document.documentElement.dataset.form, input: document.documentElement.dataset.input, problems: [] };
    const P = (m) => out.problems.push(m);
    const chat = document.getElementById('chat'), items = document.getElementById('hud-menu-items'), log = document.getElementById('chat-log'), inp = document.getElementById('chat-input');
    if (!chat || !items || !log || !inp) { P('thiếu #chat / #hud-menu-items / #chat-log / #chat-input'); return out; }
    if (chat.classList.contains('collapsed')) document.getElementById('chat-toggle').click();
    if (chat.classList.contains('collapsed')) { P('bấm #chat-toggle mà chat vẫn thu gọn'); return out; }
    const rc = chat.getBoundingClientRect(), ri = items.getBoundingClientRect();
    out.rects = { chat: [rc.left, rc.top, rc.right, rc.bottom].map(Math.round), nút: [ri.left, ri.top, ri.right, ri.bottom].map(Math.round) };
    if (ri.width < 1) { P('hàng nút HUD không hiện: khung này không còn là ca cần đo'); return out; }
    const xo = Math.min(rc.right, ri.right) - Math.max(rc.left, ri.left), yo = Math.min(rc.bottom, ri.bottom) - Math.max(rc.top, ri.top);
    if (xo > 4 && yo > 4) P('chat mở chồng hàng nút HUD (' + Math.round(xo) + 'x' + Math.round(yo) + ')');
    out.logH = Math.round(log.getBoundingClientRect().height);
    if (out.logH < 20) P('log chat cao ' + out.logH + ' px (< một dòng)');
    if (chat.scrollHeight > chat.clientHeight + 1) P('nội dung chat tràn khung (' + chat.scrollHeight + ' > ' + chat.clientHeight + ')');
    const rin = inp.getBoundingClientRect();
    for (const [name, x] of [['trái', rin.left + 8], ['giữa', (rin.left + rin.right) / 2], ['phải', rin.right - 8]]) {
      const hit = document.elementFromPoint(x, (rin.top + rin.bottom) / 2);
      if (hit !== inp) P('chạm ' + name + ' ô nhập (x=' + Math.round(x) + ') trúng ' + (hit ? hit.id || String(hit.className) || hit.tagName : 'không gì'));
    }
    return out;
  })()`;
  const phoneRows = [];
  if (!MEASURE) {
    for (const [w, h] of PHONE_FRAMES) {
      console.log(`\n--- điện thoại ngang ${w}x${h} (cảm ứng) ---`);
      await send("Emulation.setDeviceMetricsOverride", {
        width: w,
        height: h,
        deviceScaleFactor: 1,
        mobile: true,
      });
      await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
      await evalJs("window.__isOldPage = true");
      await send("Page.navigate", { url: `${BASE_URL}/?skills=mock&n=4&realm=4&debug=1` });
      const ready = await waitUntilTrue(
        () =>
          evalJs(
            "Boolean(!window.__isOldPage && window.__ui && window.__scene && window.__scene.me && window.__scene.me())",
          ),
        60000,
        300,
      );
      if (!ready) throw new Error(`${w}x${h} cảm ứng: cảnh mock không sẵn sàng sau 60 s`);
      const settled = await waitUntilTrue(
        () =>
          evalJs(
            `document.fonts.status === "loaded" && Boolean(document.documentElement.dataset.input)`,
          ),
        30000,
        100,
      );
      if (!settled) throw new Error(`${w}x${h} cảm ứng: phông chưa tải xong / thiếu data-input`);
      const c = await J(chatOpenProbeJs);
      phoneRows.push({ w, h, c });
      console.log(
        `  data-form=${c.form} data-input=${c.input}  chat mở: ${c.problems.length === 0 ? "ổn" : c.problems.join(" ; ")}  [chat ${c.rects?.chat} | hàng nút ${c.rects?.["nút"]} | log ${c.logH} px]`,
      );
    }
  }
  const badOf = (r) => [
    ...r.hud,
    ...Object.entries(r.ctx ?? {}).flatMap(([k, v]) => v.map((x) => `ngữ cảnh ${k}: ${x}`)),
    ...Object.entries(r.panels).flatMap(([k, v]) => v.map((x) => `${k}: ${x}`)),
  ];
  console.log("\n=== TỔNG KẾT ===");
  for (const r of results)
    console.log(
      `${r.w}x${r.h}  form=${r.form}  ${badOf(r).length === 0 ? "KHÔNG vấn đề" : badOf(r).length + " vấn đề"}`,
    );
  if (!MEASURE) {
    const minH = Number(argOf("--min-h", String(SRC_MIN_H)));
    console.log(`\n--- khẳng định (DESKTOP_MIN_HEIGHT = ${minH}) ---`);
    for (const r of results) {
      const want = r.w >= 900 && r.h >= minH ? "desktop" : "phone";
      check(r.form === want, `${r.w}x${r.h} chuột -> data-form=${r.form} (mong đợi ${want})`);
      // Bố cục chỉ khẳng định ở khung được xếp MÁY TÍNH (đó là điều #676 mới cho phép): khung còn xếp ĐIỆN THOẠI giữ nguyên hành vi cũ (tấm tự cuộn, nút Đóng cố định),
      // nên "nút nằm ngoài phần nhìn thấy" ở đó là thiết kế của bộ điện thoại, không phải lỗi
      if (want === "desktop") {
        const bad = badOf(r);
        check(
          bad.length === 0,
          `${r.w}x${r.h} bố cục máy tính không vấn đề${bad.length ? `: ${bad.slice(0, 3).join(" ; ")}` : ""}`,
        );
      }
    }
    for (const { w, h, c } of phoneRows) {
      check(
        c.form === "phone" && c.input === "touch",
        `${w}x${h} điện thoại ngang cảm ứng -> data-form=${c.form}, data-input=${c.input} (mong đợi phone / touch)`,
      );
      check(
        c.problems.length === 0,
        `${w}x${h} điện thoại ngang: chat MỞ không chồng hàng nút HUD, log >= một dòng, ô nhập nhận chạm${c.problems.length ? `: ${c.problems.slice(0, 3).join(" ; ")}` : ""}`,
      );
    }
    check(pageErrors === 0, `không có lỗi JS trên trang (${pageErrors})`);
  }
  ws.close();
} catch (err) {
  console.error(err);
  failures++;
} finally {
  if (launched) await launched.close();
}
console.log(failures === 0 ? "\nTẤT CẢ ĐẠT" : `\n${failures} LỖI`);
process.exit(failures === 0 ? 0 : 1);
