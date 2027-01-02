/* global console, setTimeout, process, Buffer */
// Kiểm bảng CÔNG PHÁP KIỂU MỚI (`?menu=moi`, `panels/skills-moi.ts`; QUYET_DINH_M3 mục 150.3 / 151.5) trong Chrome THẬT qua CDP, chế độ `?skills=mock` (KHÔNG cần máy chủ): cờ tắt thì
// không có `#skills-moi`; cờ bật: chiêu đang chọn + BỐN ô số (Sức, Tầm, Hồi, Linh lực) + lưới chiêu (mỗi chiêu một ô hình, cả ô bấm được) + hàng ô chiêu Ở DƯỚI, trên thanh thẻ;
// chọn chiêu rồi chạm MỘT ô là gắn (đúng một `skillSlot`), chạm ô đang giữ chính chiêu đó là gỡ, chạm ô khoá chỉ báo (không gửi); mô tả dài gập sau nút; đổi chiêu <= 3 chạm tính từ lúc
// bảng đóng; ô tìm khi >= 8 chiêu; đích chạm (ô chiêu >= 44, ô gắn >= 56, nút >= 48), không tràn, ô gắn nằm trên thanh thẻ; năm khung 360x640, 390x844, 844x390, 768x1024, 1280x720.
// Có thể chụp ảnh: `--shots <thư mục>`. Mặc định tự dựng Vite của cây này trên cổng trống (tự tắt khi xong); `--url` để dùng client đang chạy sẵn.
//   node client/scripts/check-cong-phap-moi.mjs [--url <client đang chạy sẵn, tuỳ chọn>] [--shots /tmp/tg-b-shots] [--frame mobile-p]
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
  const key = async (name, modifiers = 0) => {
    const k = {
      Escape: { code: "Escape", key: "Escape", vk: 27 },
      Enter: { code: "Enter", key: "Enter", vk: 13 },
      ArrowRight: { code: "ArrowRight", key: "ArrowRight", vk: 39 },
      ArrowLeft: { code: "ArrowLeft", key: "ArrowLeft", vk: 37 },
      Delete: { code: "Delete", key: "Delete", vk: 46 },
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
  const sentLog = () => J("window.__sent");
  const state = () =>
    J(`(() => {
      const $ = (q) => document.querySelector(q);
      const r = (e) => { const b = e.getBoundingClientRect(); return { l: Math.round(b.left), t: Math.round(b.top), r: Math.round(b.right), b: Math.round(b.bottom), w: Math.round(b.width), h: Math.round(b.height) }; };
      const root = $('#skills-moi'), modal = $('#skills-modal');
      if (!root) return { root: false, oldListShown: getComputedStyle($('#skills-list')).display !== 'none' };
      const tiles = [...root.querySelectorAll('.skm-tile')].map((b) => ({ id: b.dataset.skill, pressed: b.getAttribute('aria-pressed') === 'true', tag: b.querySelector('.skm-tile-tag').textContent, ...r(b) }));
      const slots = [...root.querySelectorAll('.skm-slot')].map((b) => ({ slot: b.dataset.nav.split(':')[1], cls: b.className, sub: b.querySelector('.skm-slot-sub').textContent, aria: b.getAttribute('aria-label'), ...r(b) }));
      const facts = [...root.querySelectorAll('.skm-fact')].map((f) => { const ic = f.querySelector('.skm-fact-ico .bt-menu'); const b = ic ? ic.getBoundingClientRect() : null; return { label: f.querySelector('.skm-fact-l').textContent, value: f.querySelector('.skm-fact-v').textContent, ico: !!ic, icoHidden: ic ? ic.getAttribute('aria-hidden') === 'true' : false, icoW: b ? Math.round(b.width) : 0, icoH: b ? Math.round(b.height) : 0, icoShown: ic ? getComputedStyle(ic).display !== 'none' && b.width > 0 : false }; });
      const detail = $('#skm-detail'), more = root.querySelector('.skm-more'), bar = modal.querySelector(':scope > .ptabs');
      const heroName = root.querySelector('.skm-name');
      return { root: true, oldListShown: getComputedStyle($('#skills-list')).display !== 'none', oldHintShown: getComputedStyle($('.skills-hint')).display !== 'none',
        name: heroName ? heroName.firstChild.textContent : '', facts, tiles, slots, find: !root.querySelector('.skm-find').hidden,
        detailOpen: detail ? !detail.hidden : null, moreExpanded: more ? more.getAttribute('aria-expanded') : null, moreH: more ? r(more).h : 0, moreB: more ? r(more).b : 0,
        bar: bar ? r(bar) : null, grid: r(root.querySelector('.skm-grid')), vh: innerHeight, vw: innerWidth, ow: document.documentElement.scrollWidth, mw: modal.scrollWidth, mc: modal.clientWidth,
        unequip: !!root.querySelector('.skm-unequip'), count: $('#skills-count').textContent,
        form: document.documentElement.dataset.form, orient: document.documentElement.dataset.orient };
    })()`);
  /** Mục gập "Chưa học": đọc một lượt trong trang. */
  const foldInfo = () =>
    J(`(() => {
      const r = document.querySelector('.skm-fold'); if (!r) return null;
      const h = r.querySelector('.skm-fold-head'), b = r.querySelector('.skm-fold-body'), more = r.querySelector('.skm-fold-more');
      const rows = [...r.querySelectorAll('.skm-fold-row')];
      const ready = (x) => x.classList.contains('ready');
      return { title: r.querySelector('.skm-fold-title').textContent, expanded: h.getAttribute('aria-expanded'), bodyHidden: b.hidden,
        inGrid: !!r.closest('.skm-grid'), headH: Math.round(h.getBoundingClientRect().height),
        rows: rows.length, ready: rows.filter(ready).length, readyFirst: rows.every((x, i) => i === 0 || !(ready(x) && !ready(rows[i - 1]))),
        names: rows.map((x) => x.querySelector('.skm-fold-name').textContent), src: rows.map((x) => x.querySelector('.skm-fold-src').textContent),
        rowsRight: Math.max(0, ...rows.map((x) => Math.round(x.getBoundingClientRect().right))),
        moreHidden: more.hidden, moreText: more.textContent, moreH: Math.round(more.getBoundingClientRect().height),
        nomatch: !!r.querySelector('.skm-nomatch'), ow: document.documentElement.scrollWidth, vw: innerWidth };
    })()`);
  const openWith = async (query, f) => {
    await open(query, f.w, f.h, f.mobile);
    await evalJs(`(() => { const sc = window.__scene; window.__sent = [];
      const orig = sc.room.send.bind(sc.room);
      sc.room.send = (t, d) => { if (t === "skillSlot" || t === "cast") window.__sent.push({ t, d }); return orig(t, d); };
      return 1; })()`);
  };
  const openSkills = async () => {
    await evalJs("window.__ui.toggleSkillsModal(true); 1");
    for (let k = 0; k < 30; k++) {
      await sleep(150);
      if ((await state()).root) break;
    }
    await sleep(500); // điện thoại: tấm trượt lên (0,22 s)
  };

  let st;
  // ---------------------------------------------------------------- 2. cờ BẬT ở mọi khung
  for (const f of FRAMES.filter((x) => !ONLY || x.id === ONLY)) {
    console.log(
      `--- ?menu=moi ở ${f.w}x${f.h} (${f.id}), Kim Đan (mở ô 2-4), 2 chiêu đã gắn (ô 2, 3), học 5 chiêu ---`,
    );
    await openWith("skills=mock&n=2&realm=3", f);
    await openSkills();
    st = await state();
    check(
      st.root && !st.oldListShown && !st.oldHintShown,
      "bảng mới thay phần cũ (danh sách, dòng hướng dẫn cũ ẩn)",
    );
    check(
      st.tiles.length === 5 && st.count === "5 chiêu đã học",
      `lưới ${st.tiles.length} chiêu, ${st.count}`,
    );
    check(
      st.tiles.filter((t) => t.pressed).length === 1 &&
        st.tiles.find((t) => t.pressed).tag === "Ô 2",
      "mặc định chọn chiêu đang gắn ở ô thấp nhất (Ô 2), đúng MỘT ô được chọn (aria-pressed)",
    );
    check(
      st.facts.map((x) => x.label).join("|") === "Sức|Tầm|Hồi|Linh lực" &&
        st.facts.every((x) => x.value !== ""),
      `bốn ô số: ${st.facts.map((x) => `${x.label} ${x.value}`).join(", ")}`,
    );
    check(
      st.facts.length === 4 &&
        st.facts.every((x) => x.ico && x.icoHidden && x.icoShown && x.icoW >= 24 && x.icoH >= 24),
      "mỗi ô số có biểu tượng (aria-hidden, hiện, >= 24 px) VÀ vẫn còn nhãn chữ bên dưới",
    );
    check(st.detailOpen === false && st.moreExpanded === "false", "mô tả dài gập sau nút");
    check(!st.find, "5 chiêu (< 8): chưa hiện ô tìm");
    check(
      st.tiles.every((t) => t.h >= 44 && t.w >= 44) &&
        st.slots.every((s) => s.h >= 56 && s.w >= 44) &&
        st.moreH >= 48,
      `đích chạm đủ lớn (ô chiêu thấp nhất ${Math.min(...st.tiles.map((t) => t.h))} px, ô gắn ${Math.min(...st.slots.map((s) => s.h))} px, nút mô tả ${st.moreH} px)`,
    );
    check(
      st.slots.length === 4 &&
        st.bar &&
        st.slots.every((s) => s.b <= st.bar.t + 1) &&
        st.slots.every((s) => s.r <= st.vw + 1 && s.b <= st.vh),
      `hàng ô gắn nằm TRÊN thanh thẻ và trong khung (đáy ô ${Math.max(...st.slots.map((s) => s.b))}, đỉnh thanh ${st.bar?.t})`,
    );
    check(
      st.grid.h >= 80 && st.ow <= st.vw + 1 && st.mw <= st.mc + 1,
      `lưới còn chỗ (${st.grid.h} px cao) và không tràn ngang (${st.ow}/${st.vw})`,
    );
    check(
      st.slots.map((s) => s.cls.match(/s-(\w+)/)[1]).join() === "here,other,empty,locked",
      `ô gắn theo chiêu đang chọn: ${st.slots.map((s) => s.cls.match(/s-(\w+)/)[1]).join(", ")}`,
    );
    check(
      st.moreB <= st.bar.t + 1,
      `nút mô tả nằm trên thanh thẻ, không phải cuộn tới (đáy nút ${st.moreB}, đỉnh thanh ${st.bar.t})`,
    );
    await shot(`cong-phap-moi-${f.id}`);

    // ---- mục gập "Chưa học" (A giao 02/01/2027): cuối lưới, gập mặc định; mở ra có nơi lấy kinh quyển, hiện thêm, tìm riêng
    console.log("  -- mục gập Chưa học --");
    let fd = await foldInfo();
    const foldTotal = Number(fd?.title.match(/\((\d+)\)/)?.[1] ?? 0);
    check(
      fd &&
        fd.inGrid &&
        fd.expanded === "false" &&
        fd.bodyHidden &&
        fd.rows === 0 &&
        foldTotal >= 100,
      `mục "${fd?.title}" nằm cuối lưới, gập mặc định (không dựng hàng nào)`,
    );
    await tap(".skm-fold-head");
    fd = await foldInfo();
    check(
      fd.expanded === "true" && !fd.bodyHidden && fd.rows === 12,
      `bấm đầu mục: mở, hiện ${fd.rows} chiêu đầu (mỗi lần 12)`,
    );
    check(
      fd.ready >= 1 && fd.readyFirst,
      `chiêu đủ cảnh giới (Học được ngay) đứng trước, ${fd.ready} chiêu đầu danh sách học được ngay`,
    );
    check(
      fd.src.every((t) => /^Kinh quyển .+: (Bán ở|Rơi từ) /.test(t)),
      `mỗi hàng ghi kinh quyển và nơi lấy: "${fd.src[0]}"`,
    );
    check(
      fd.headH >= 48 && fd.moreH >= 48 && fd.rowsRight <= fd.vw + 1 && fd.ow <= fd.vw + 1,
      `đích chạm đủ lớn (đầu mục ${fd.headH} px, nút hiện thêm ${fd.moreH} px) và không tràn ngang (${fd.ow}/${fd.vw})`,
    );
    check(
      !fd.moreHidden && fd.moreText === `Hiện thêm 12 chiêu (còn ${foldTotal - 12})`,
      `nút "${fd.moreText}"`,
    );
    await shot(`cong-phap-moi-chua-hoc-${f.id}`);
    await tap(".skm-fold-more");
    fd = await foldInfo();
    check(fd.rows === 24, `bấm "Hiện thêm": ${fd.rows} hàng (24)`);
    // tìm riêng trong mục: gõ thật tên một chiêu ở cuối danh sách; lưới chiêu đã học KHÔNG đổi, focus không mất
    const want = fd.names[fd.names.length - 1];
    await evalJs("document.querySelector('.skm-fold-find').focus(); 1");
    await send("Input.insertText", { text: want });
    await sleep(250);
    fd = await foldInfo();
    check(
      fd.rows >= 1 && fd.rows < 24 && fd.names.includes(want),
      `gõ "${want}" vào ô tìm của mục: còn ${fd.rows} hàng, có chiêu đó`,
    );
    check(
      (await evalJs("document.activeElement.className")) === "skm-fold-find" &&
        (await state()).tiles.length === 5,
      "gõ tìm không mất focus ở ô tìm của mục và không đụng lưới chiêu đã học (5 ô)",
    );
    await evalJs(
      "(() => { const q = document.querySelector('.skm-fold-find'); q.value = 'zzzzqq'; q.dispatchEvent(new Event('input', { bubbles: true })); return 1; })()",
    );
    await sleep(150);
    fd = await foldInfo();
    check(
      fd.rows === 0 && fd.nomatch && fd.moreHidden,
      "không khớp: báo 'Không có chiêu nào khớp', ẩn nút hiện thêm",
    );
    await evalJs(
      "(() => { const q = document.querySelector('.skm-fold-find'); q.value = ''; q.dispatchEvent(new Event('input', { bubbles: true })); return 1; })()",
    );
    await sleep(150);
    fd = await foldInfo();
    check(fd.rows === 12, `xoá ô tìm: về trang đầu (${fd.rows} hàng)`);
    await tap(".skm-fold-head");
    fd = await foldInfo();
    check(
      fd.expanded === "false" && fd.bodyHidden && fd.rows === 0,
      "bấm lại đầu mục: gập, bỏ hàng khỏi DOM",
    );
    await tap(".skm-fold-head");
    await evalJs("window.__ui.toggleSkillsModal(false); 1");
    await sleep(300);
    await openSkills();
    fd = await foldInfo();
    check(fd.expanded === "false" && fd.rows === 0, "đóng rồi mở bảng: mục về trạng thái gập");

    // mở mô tả
    await tap(".skm-more");
    st = await state();
    check(st.detailOpen === true && st.moreExpanded === "true", "bấm nút: mô tả và hiệu ứng mở ra");
    await shot(`cong-phap-moi-mo-ta-${f.id}`);
    await tap(".skm-more");
    check((await state()).detailOpen === false, "bấm lại: gập");

    // chọn chiêu khác (ô 5 của lưới: chiêu chưa gắn)
    const free = (await state()).tiles.find((t) => t.tag === "Chưa gắn");
    const nameBefore = (await state()).name;
    await evalJs(
      `document.querySelector('.skm-tile[data-skill="${free.id}"]').scrollIntoView({ block: 'nearest' }); 1`,
    );
    await tap(`.skm-tile[data-skill="${free.id}"]`);
    st = await state();
    check(
      st.name !== nameBefore &&
        st.tiles.find((t) => t.pressed).id === free.id &&
        st.tiles.filter((t) => t.pressed).length === 1,
      `chọn chiêu khác: đầu bảng đổi ("${nameBefore}" -> "${st.name}"), đúng một ô được chọn`,
    );
    check(
      st.slots.map((s) => s.cls.match(/s-(\w+)/)[1]).join() === "other,other,empty,locked",
      `chiêu chưa gắn: hai ô đang giữ chiêu khác -> thay, ô 4 trống, ô 5 khoá (${st.slots.map((s) => s.cls.match(/s-(\w+)/)[1]).join(", ")})`,
    );

    // chạm ô 4 (trống): đúng MỘT skillSlot gắn chiêu này
    await evalJs("window.__sent.length = 0; 1");
    await tap('.skm-slot[data-nav="skm-slot:4"]');
    await sleep(400);
    let sent = await sentLog();
    check(
      sent.length === 1 &&
        sent[0].t === "skillSlot" &&
        sent[0].d.slot === 4 &&
        sent[0].d.skillId === free.id,
      `chạm ô 4: đúng một skillSlot gắn ${free.id} (${JSON.stringify(sent)})`,
    );
    st = await state();
    check(
      st.slots[2].cls.includes("s-here") && st.tiles.find((t) => t.id === free.id).tag === "Ô 4",
      "máy chủ giả đáp: ô 4 đang giữ chiêu, ô chiêu hiện 'Ô 4' (client không đoán trước, chờ `skills`)",
    );
    await shot(`cong-phap-moi-da-gan-${f.id}`);

    // chạm lại ô 4 (đang giữ chính chiêu này): gỡ
    await evalJs("window.__sent.length = 0; 1");
    await tap('.skm-slot[data-nav="skm-slot:4"]');
    await sleep(400);
    sent = await sentLog();
    check(
      sent.length === 1 && sent[0].d.slot === 4 && sent[0].d.skillId === "",
      `chạm ô đang giữ chính chiêu: gỡ (skillSlot skillId rỗng; ${JSON.stringify(sent)})`,
    );
    check((await state()).slots[2].cls.includes("s-empty"), "sau khi gỡ: ô 4 trống");

    // ô khoá: chỉ báo, không gửi
    await evalJs("window.__sent.length = 0; 1");
    await tap('.skm-slot[data-nav="skm-slot:5"]');
    await sleep(300);
    check((await sentLog()).length === 0, "chạm ô khoá (ô 5): KHÔNG gửi gì");
    check(
      /chưa mở/.test(await evalJs("document.getElementById('toast').textContent")),
      "ô khoá: hiện lý do ở thông báo",
    );

    // thay chiêu ở ô đã có chiêu khác: ô 2 giữ Hỏa Vân Kiếm -> chiêu đang chọn thay vào
    await evalJs("window.__sent.length = 0; 1");
    await tap('.skm-slot[data-nav="skm-slot:2"]');
    await sleep(400);
    sent = await sentLog();
    check(
      sent.length === 1 && sent[0].d.slot === 2 && sent[0].d.skillId === free.id,
      `chạm ô 2 đang giữ chiêu khác: gắn thay (${JSON.stringify(sent)})`,
    );

    // bàn phím: Delete gỡ chiêu đang chọn khỏi ô đang giữ
    await evalJs(`document.querySelector('.skm-tile[data-skill="${free.id}"]').focus(); 1`);
    await evalJs("window.__sent.length = 0; 1");
    await key("Delete");
    await sleep(300);
    sent = await sentLog();
    check(
      sent.length === 1 && sent[0].d.skillId === "",
      `Delete trên ô chiêu: gỡ chiêu đang chọn khỏi ô đang giữ (${JSON.stringify(sent)})`,
    );

    // ---- khung xem trước chiêu (N #3875, #3879): hình lớn của chiêu đang chọn; đóng bảng là dừng hẳn
    console.log("  -- khung xem trước chiêu --");
    const stageInfo = () =>
      J(`(() => {
        const r = (e) => { const b = e.getBoundingClientRect(); return { l: Math.round(b.left), t: Math.round(b.top), r: Math.round(b.right), b: Math.round(b.bottom), w: Math.round(b.width), h: Math.round(b.height) }; };
        const hosts = [...document.querySelectorAll('#skills-moi .skm-stage')];
        const cvs = [...document.querySelectorAll('canvas.xem-truoc-chieu')];
        const h = hosts[0], cv = h && h.querySelector('canvas.xem-truoc-chieu');
        const ico = document.querySelector('#skills-moi .skm-preview');
        return { hosts: hosts.length, canvases: cvs.length, state: h ? h.dataset.xemTruoc : null, box: h ? r(h) : null,
          cvW: cv ? cv.width : 0, cvH: cv ? cv.height : 0, icoShown: ico ? getComputedStyle(ico).display !== 'none' : null,
          vw: innerWidth, vh: innerHeight };
      })()`);
    const stageReady = async () => {
      for (let k = 0; k < 60; k++) {
        const s2 = await stageInfo();
        if (s2.state === "ready") return s2;
        await sleep(250);
      }
      return stageInfo();
    };
    await evalJs("window.__ui.toggleSkillsModal(false); 1");
    await sleep(400);
    let sg = await stageInfo();
    check(
      sg.hosts === 0 && sg.canvases === 0,
      `bảng đóng: không còn khung / canvas xem trước (${sg.hosts} khung, ${sg.canvases} canvas)`,
    );
    await openSkills();
    sg = await stageReady();
    check(
      sg.hosts === 1 && sg.canvases === 1 && sg.state === "ready",
      `mở bảng: đúng MỘT khung xem trước, trạng thái '${sg.state}' (${sg.hosts} khung, ${sg.canvases} canvas)`,
    );
    const tall = sg.vh >= 780;
    check(
      sg.box &&
        sg.box.l >= 0 &&
        sg.box.r <= sg.vw &&
        sg.box.b <= sg.vh &&
        sg.box.w >= 88 &&
        sg.box.h >= 48 &&
        Math.abs(sg.box.w / sg.box.h - 16 / 9) < 0.15,
      `khung nằm trong màn hình, tỉ lệ 16:9 (${sg.box?.w}x${sg.box?.h} tại ${sg.box?.l},${sg.box?.t})`,
    );
    check(
      sg.cvW >= 200 && sg.cvH >= 100,
      `canvas có hình thật (${sg.cvW}x${sg.cvH} px, không phải khung rỗng)`,
    );
    check(
      sg.icoShown === tall,
      `ô biểu tượng ${tall ? "hiện lại cạnh tên (màn cao)" : "nhường chỗ cho khung (màn thấp)"}: ${sg.icoShown}`,
    );
    await shot(`cong-phap-moi-xem-truoc-${f.id}`);
    // hoạt ảnh thật: hình đổi theo thời gian (nhân vật ra chiêu rồi về thế đứng)
    const frames = new Set();
    for (let k = 0; k < 25; k++) {
      frames.add(
        await evalJs("document.querySelector('canvas.xem-truoc-chieu').toDataURL().length"),
      );
      await sleep(120);
    }
    check(
      frames.size >= 3,
      `hình chuyển động theo thời gian (${frames.size} khung khác nhau trong 3 giây)`,
    );
    // vẽ lại bảng (máy chủ gửi lại sổ chiêu, ...) KHÔNG dựng lại khung: vẫn đúng canvas cũ
    await evalJs(
      "window.__cv0 = document.querySelector('canvas.xem-truoc-chieu'); window.__scene.refreshSkillsPanel(); window.__scene.refreshSkillsPanel(); 1",
    );
    await sleep(300);
    check(
      await evalJs("document.querySelector('canvas.xem-truoc-chieu') === window.__cv0"),
      "vẽ lại bảng cùng chiêu: giữ nguyên khung đang chạy (hoạt ảnh không khựng)",
    );
    // đổi chiêu: khung cũ bỏ, khung mới của chiêu mới
    const other = (await state()).tiles.find((t) => !t.pressed);
    await tap(`.skm-tile[data-skill="${other.id}"]`);
    sg = await stageReady();
    check(
      sg.hosts === 1 &&
        sg.canvases === 1 &&
        sg.state === "ready" &&
        (await evalJs("document.querySelector('canvas.xem-truoc-chieu') !== window.__cv0")),
      `đổi chiêu: khung cũ bị bỏ, vẫn đúng một khung mới '${sg.state}' (${sg.canvases} canvas)`,
    );
    await evalJs("window.__ui.toggleSkillsModal(false); 1");
    await sleep(400);
    sg = await stageInfo();
    check(
      sg.hosts === 0 && sg.canvases === 0,
      `đóng bảng sau khi đổi chiêu: không còn canvas nào (${sg.canvases})`,
    );
  }

  // ---------------------------------------------------------------- 3. đổi chiêu <= 3 chạm từ lúc bảng đóng (mục 151.6)
  console.log("--- đổi một chiêu: mở bảng + chọn + chạm ô = 3 chạm (hạn mức 151.6: <= 4) ---");
  // máy tính: nút Công pháp nằm sẵn ở HUD (điện thoại còn phải mở ☰ trước, việc của #3884)
  await openWith("skills=mock&n=2&realm=3", { w: 1280, h: 720, mobile: false });
  let taps = 0;
  const tapN = async (sel) => {
    taps++;
    return tap(sel);
  };
  await tapN("#btn-skills");
  for (let k = 0; k < 30 && !(await state()).root; k++) await sleep(150);
  await sleep(500);
  const target = (await state()).tiles.find((t) => t.tag === "Chưa gắn");
  await evalJs("window.__sent.length = 0; 1");
  await tapN(`.skm-tile[data-skill="${target.id}"]`);
  await tapN('.skm-slot[data-nav="skm-slot:3"]');
  await sleep(400);
  const sent3 = await sentLog();
  check(
    taps === 3 && sent3.length === 1 && sent3[0].d.slot === 3 && sent3[0].d.skillId === target.id,
    `đổi chiêu ở ô 3 bằng ${taps} chạm, đúng một skillSlot (${JSON.stringify(sent3)})`,
  );

  // ---------------------------------------------------------------- 4. nhiều chiêu: ô tìm
  console.log("--- 20 chiêu: có ô tìm, gõ là lọc lưới ---");
  await openWith("skills=mock&n=2&realm=3", { w: 1280, h: 720, mobile: false });
  await evalJs(`(() => { const ui = window.__ui, orig = ui.setSkillsModel.bind(ui);
    ui.setSkillsModel = (m) => { const rows = [];
      for (let k = 0; k < 4; k++) for (const r of m.rows) rows.push(k === 0 ? r : { ...r, id: r.id + '_' + k, name: r.name + ' ' + k, slotNow: null, slotLabel: 'Chưa gắn', unequip: null, slots: r.slots.map((s) => ({ ...s, here: false })) });
      orig({ ...m, rows, count: rows.length + ' chiêu đã học' }); };
    return 1; })()`);
  await openSkills();
  st = await state();
  check(st.find && st.tiles.length === 20, `20 chiêu: hiện ô tìm (${st.tiles.length} ô)`);
  await evalJs(
    `(() => { const q = document.querySelector('.skm-find'); q.focus(); q.value = 'BĂNG'; q.dispatchEvent(new Event('input', { bubbles: true })); return 1; })()`,
  );
  await sleep(200);
  st = await state();
  check(
    st.tiles.length > 0 && st.tiles.length < 20,
    `gõ "BĂNG" (không dấu / hoa thường tuỳ ý): lưới còn ${st.tiles.length} ô`,
  );
  check(
    (await evalJs("document.activeElement.className")) === "skm-find",
    "gõ tìm không làm mất focus ở ô tìm",
  );

  // ---------------------------------------------------------------- 5. sổ chiêu trống: vẫn thấy mục "Chưa học" (biết cần kinh quyển nào)
  for (const f of [FRAMES[1], FRAMES[4]].filter((x) => !ONLY || x.id === ONLY)) {
    console.log(
      `--- sổ chiêu TRỐNG ở ${f.w}x${f.h} (${f.id}): mục Chưa học nằm dưới nút Mở Túi đồ ---`,
    );
    await openWith("skills=mock&n=2&realm=1", f);
    await evalJs(`(() => { const ui = window.__ui, orig = ui.setSkillsModel.bind(ui);
      ui.setSkillsModel = (m) => orig({ ...m, rows: [], count: '0 chiêu đã học', empty: 'Chưa học chiêu nào. Đọc kinh quyển trong Túi đồ để học chiêu.' });
      return 1; })()`);
    await openSkills();
    await sleep(300);
    const e =
      await J(`(() => { const em = document.querySelector('.skm-empty'), f = em && em.querySelector('.skm-fold');
      return { shown: !!em && !em.hidden, inEmpty: !!f, go: !!em && !!em.querySelector('.skm-empty-go'), ow: document.documentElement.scrollWidth, vw: innerWidth }; })()`);
    check(
      e.shown && e.go && e.inEmpty,
      "sổ trống: thông báo + nút 'Mở Túi đồ' + mục 'Chưa học' cùng một khối",
    );
    await tap(".skm-fold-head");
    const fe = await foldInfo();
    check(
      fe.expanded === "true" &&
        fe.rows === 12 &&
        fe.ready >= 1 &&
        fe.src.every((t) => /(Bán ở|Rơi từ) /.test(t)) &&
        fe.ow <= fe.vw + 1,
      `sổ trống, mở mục: ${fe.rows} chiêu, ${fe.ready} học được ngay, nơi lấy có đủ, không tràn ngang (${fe.ow}/${fe.vw})`,
    );
    await shot(`cong-phap-moi-chua-hoc-trong-${f.id}`);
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
