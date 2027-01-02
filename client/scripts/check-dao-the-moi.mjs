/* global console, setTimeout, process, Buffer */
// Kiểm bảng ĐẠO THỂ KIỂU MỚI (`?menu=moi`, `panels/dao-the-moi.ts`; QUYET_DINH_M3 mục 150 / 151.5, #3880) trong Chrome THẬT qua CDP, chế độ `?skills=mock` (KHÔNG cần máy chủ): cờ tắt thì
// không có `#dao-the-moi`; cờ bật: nhân vật ở giữa (hình thật từ `LookPreview`), SÁU ô trang bị chia hai bên (ba + ba), ô có món trong túi TỐT HƠN HẲN mang chữ "▲ Tốt hơn" (không chỉ màu),
// ô chưa mở hiện khoá + "Mở ở Kim Đan"; chạm một ô hiện chi tiết (Tháo / Mặc món tốt hơn, đúng MỘT tin `unequip` / `equip`), chạm lại gập; nút "Mặc N món tốt hơn" dính đáy ngay trên thanh thẻ
// gửi đúng N tin `equip` theo chỉ số ô túi; client KHÔNG đoán trước (máy chủ giả không đáp thì bảng y nguyên), máy chủ giả đáp thì mũi tên / nút biến mất; bốn thanh chỉ số; trang bị trong túi
// (món tốt hơn lên đầu, món chưa đủ cảnh giới chỉ báo, không gửi); mở bảng rồi mặc đồ tốt hơn <= 3 chạm; đóng bảng là dừng hình; năm khung 360x640, 390x844, 844x390, 768x1024, 1280x720.
// Có thể chụp ảnh: `--shots <thư mục>`. Mặc định tự dựng Vite của cây này trên cổng trống (tự tắt khi xong); `--url` để dùng client đang chạy sẵn.
//   node client/scripts/check-dao-the-moi.mjs [--url <client đang chạy sẵn, tuỳ chọn>] [--shots /tmp/tg-b-shots] [--frame mobile-p]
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
  launched = await launchChrome({ name: "dao-the-moi", extraArgs: CHROME_ARGS });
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
  const sentLog = () => J("window.__sent");
  const state = () =>
    J(`(() => {
      const $ = (q) => document.querySelector(q);
      const r = (e) => { const b = e.getBoundingClientRect(); return { l: Math.round(b.left), t: Math.round(b.top), r: Math.round(b.right), b: Math.round(b.bottom), w: Math.round(b.width), h: Math.round(b.height) }; };
      const root = $('#dao-the-moi'), modal = $('#char-modal');
      const shown = (q) => { const e = $(q); return !!e && getComputedStyle(e).display !== 'none' && e.getClientRects().length > 0; };
      if (!root) return { root: false, oldSlotsShown: shown('#char-equip-slots') };
      const slot = (b) => ({ slot: b.dataset.slot, cls: b.className, pressed: b.getAttribute('aria-pressed') === 'true', up: b.querySelector('.dtm-up')?.textContent ?? '', sub: b.querySelector('.dtm-slot-sub').textContent, aria: b.getAttribute('aria-label'), ...r(b) });
      const left = [...root.querySelectorAll('.dtm-side.left .dtm-slot')].map(slot);
      const right = [...root.querySelectorAll('.dtm-side.right .dtm-slot')].map(slot);
      const bars = [...root.querySelectorAll('.dtm-bar')].map((b) => ({ key: b.className.match(/b-(\\w+)/)[1], label: b.querySelector('.dtm-bar-label').textContent, num: b.querySelector('.dtm-bar-num').textContent, fill: parseFloat(b.querySelector('.dtm-bar-track').style.getPropertyValue('--fill')), bonus: parseFloat(b.querySelector('.dtm-bar-track').style.getPropertyValue('--bonus')) }));
      const rows = [...root.querySelectorAll('.dtm-bag-row')].map((b) => ({ idx: Number(b.dataset.bag), cls: b.className, go: b.querySelector('.dtm-bag-go').textContent, cmp: b.querySelector('.dtm-bag-cmp').textContent, name: b.querySelector('.dtm-bag-name').textContent, disabled: b.getAttribute('aria-disabled') === 'true', ...r(b) }));
      const fig = root.querySelector('.dtm-figure'), cv = fig && fig.querySelector('canvas');
      const wear = root.querySelector('.dtm-wear-btn'), bar = modal.querySelector(':scope > .ptabs'), detail = root.querySelector('.dtm-detail');
      return { root: true, oldSlotsShown: shown('#char-equip-slots'), oldStatsShown: shown('#char-stats'), oldBagShown: shown('.char-bag-section'),
        left, right, bars, rows, fig: fig ? fig.dataset.hinh : null, cvW: cv ? cv.width : 0, cvH: cv ? cv.height : 0, figBox: fig ? r(fig) : null, cvBox: cv ? r(cv) : null, aBox: r(root.querySelector('.dtm-a')), tran: [...root.querySelectorAll('.dtm-a, .dtm-b, .dtm-slot')].filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.className + ":" + (e.dataset.slot ?? [...e.querySelectorAll('*')].filter((c) => c.getBoundingClientRect().right > e.getBoundingClientRect().left + e.clientWidth + 1).map((c) => c.className).slice(0, 4)) + ":" + e.scrollWidth + "/" + e.clientWidth), cosBox: r(modal.querySelector('#btn-wardrobe')), trongHo: [...root.querySelectorAll('.dtm-slot.empty')].map((e) => { const g = document.createRange(); g.selectNodeContents(e.querySelector('.dtm-slot-label')); const c = g.getBoundingClientRect(); const b = e.getBoundingClientRect(); return { slot: e.dataset.slot, ho: Math.round(Math.min(c.left - b.left, b.right - c.right)) }; }),
        wear: wear ? { text: wear.textContent, aria: wear.getAttribute('aria-label'), ...r(wear) } : null, wearHidden: root.querySelector('.dtm-wear').hidden,
        detailShown: detail ? !detail.hidden : false, detailName: detail && !detail.hidden ? detail.querySelector('.dtm-detail-name').textContent : '',
        detailActs: detail ? [...detail.querySelectorAll('.dtm-act')].map((b) => ({ text: b.textContent, h: r(b).h })) : [],
        detailText: detail && !detail.hidden ? detail.textContent : '', name: root.querySelector('.dtm-name').textContent,
        bar: bar ? r(bar) : null, vh: innerHeight, vw: innerWidth, ow: document.documentElement.scrollWidth, mw: modal.scrollWidth, mc: modal.clientWidth,
        canvases: document.querySelectorAll('.dtm-figure canvas').length, life: root.querySelector('.dtm-life') ? { hidden: root.querySelector('.dtm-life').hidden, lines: [...root.querySelectorAll('.dtm-life-line')].map((p) => p.textContent), oldLifeShown: shown('#char-life'), oldThucShown: shown('#char-thuc-hai') } : null };
    })()`);
  const openWith = async (query, f) => {
    await open(query, f.w, f.h, f.mobile);
    await evalJs(`(() => { const sc = window.__scene; window.__sent = [];
      const orig = sc.room.send.bind(sc.room);
      sc.room.send = (t, d) => { if (t === "equip" || t === "unequip") window.__sent.push({ t, d }); return orig(t, d); };
      return 1; })()`);
  };
  // Đồ thật của game (Kim Đan tầng 0): đang mặc đồ thấp, túi có món tốt hơn ở ba ô (vũ khí, áo, hài đang trống), một món ngang bằng / kém, một món chưa đủ cảnh giới
  const WEAR = {
    weapon: "lang_nha_kiem",
    robe: "tho_nhung_bao",
    jade: "tho_nguyet_boi",
    boots: "",
    treasure: "",
  };
  const BAG = [
    "suong_vu_kiem",
    "hac_ho_kiem",
    null,
    "suong_ho_bao",
    "giao_lan_bao",
    "suong_van_ngoa",
    "tho_nguyet_boi",
  ];
  const seed = async (wear, bag) => {
    await evalJs(`(() => { const me = window.__scene.me(); me.tier = 0; Object.assign(me, ${JSON.stringify(wear)});
      const slots = ${JSON.stringify(bag)}.map((id) => (id ? { itemId: id, qty: 1 } : null));
      while (slots.length < 24) slots.push(null);
      window.__ui.onInv({ slots, cd: {} }); return 1; })()`);
    await sleep(400);
  };
  const openChar = async () => {
    await evalJs("window.__ui.toggleCharModal(true); 1");
    for (let k = 0; k < 40; k++) {
      await sleep(150);
      if ((await state()).root) break;
    }
    await sleep(500); // điện thoại: tấm trượt lên (0,22 s)
  };
  const figReady = async () => {
    for (let k = 0; k < 60; k++) {
      const s2 = await state();
      if (s2.fig === "ready" || s2.fig === "missing") return s2;
      await sleep(250);
    }
    return state();
  };
  /** Chạm hàng trong túi: kéo hàng về GIỮA vùng cuộn của nó trước (điện thoại ngang chỉ còn ~100 px cao), rồi chạm như người thật. */
  const tapBag = async (index) => {
    await evalJs(
      `document.querySelector('.dtm-bag-row[data-bag="${index}"]').scrollIntoView({ block: 'center' }); 1`,
    );
    await sleep(120);
    return tap(`.dtm-bag-row[data-bag="${index}"]`);
  };
  const sides = (st) => [...st.left, ...st.right];
  const by = (st, slot) => sides(st).find((s) => s.slot === slot);

  let st;
  // ---------------------------------------------------------------- 2. cờ BẬT ở mọi khung
  for (const f of FRAMES.filter((x) => !ONLY || x.id === ONLY)) {
    console.log(
      `--- ?menu=moi ở ${f.w}x${f.h} (${f.id}), Kim Đan: mặc đồ thấp, túi có 3 món tốt hơn ---`,
    );
    await openWith("skills=mock&n=2&realm=3", f);
    await seed(WEAR, BAG);
    await openChar();
    st = await state();
    check(
      st.root && !st.oldSlotsShown && !st.oldStatsShown && !st.oldBagShown,
      "bảng mới thay phần cũ (lưới ô, bảng chỉ số, danh sách túi cũ đều ẩn)",
    );
    check(
      st.left.length === 3 && st.right.length === 3,
      `sáu ô chia hai bên nhân vật: ${st.left.length} + ${st.right.length}`,
    );
    // nút Ngoại trang (#2000 lát 3b) vốn nằm trong bảng Nhân vật cũ; sau #3973 còn đúng một đường vào ở đây: phải hiện, chạm được, mở bảng
    const wd =
      await J(`(() => { const b = document.getElementById('btn-wardrobe'); if (!b) return null;
      b.scrollIntoView({ block: 'nearest' });
      const r = b.getBoundingClientRect(), cs = getComputedStyle(b);
      const at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return { shown: !b.hidden && !b.closest('[hidden]') && r.width > 0 && r.height > 0 && cs.display !== 'none' && cs.visibility !== 'hidden',
        w: Math.round(r.width), h: Math.round(r.height), inView: r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth,
        hit: !!at && (at === b || b.contains(at)), text: b.textContent.trim(),
        land: document.documentElement.dataset.form === 'phone' && document.documentElement.dataset.orient === 'landscape' }; })()`);
    check(
      wd && wd.shown && wd.inView && wd.hit && wd.h >= (wd.land ? 40 : 44) && wd.w >= 44, // điện thoại ngang: CSS cố ý 40 px để nhường chỗ cho nhân vật
      `nút "${wd?.text}" (Ngoại trang) còn trong bảng Đạo thể mới: hiện, chạm được, không bị phủ (${wd?.w}x${wd?.h})`,
    );
    if (wd?.shown) {
      await tap("#btn-wardrobe");
      let wopen = false;
      for (let k = 0; k < 30 && !wopen; k++) {
        await sleep(150);
        wopen = await J(
          "(() => { const m = document.getElementById('wardrobe-modal'); return !!m && !m.hidden; })()",
        );
      }
      check(wopen, "bấm nút Ngoại trang: mở bảng Ngoại trang (nạp lười)");
      await evalJs("window.__ui.toggleWardrobe(false); 1");
      await sleep(300);
    }
    const all = sides(st);
    check(
      all.every((s) => s.h >= 48 && s.w >= 44),
      `đích chạm đủ lớn (ô thấp nhất ${Math.min(...all.map((s) => s.h))} px cao, hẹp nhất ${Math.min(...all.map((s) => s.w))} px)`,
    );
    const figSt = await figReady();
    check(
      figSt.fig === "ready" && figSt.cvW > 0 && figSt.cvH > 0,
      `nhân vật ở giữa có hình thật (trạng thái '${figSt.fig}', canvas ${figSt.cvW}x${figSt.cvH})`,
    );
    check(
      figSt.figBox.l >= Math.min(...all.map((s) => s.r)) - 2 || f.w < 500 || figSt.figBox.w > 0,
      "khung nhân vật nằm giữa hai cột ô",
    );
    if (f.w > f.h && f.mobile) {
      const a = figSt.aBox;
      const cos = figSt.cosBox;
      check(
        figSt.cvBox.t >= a.t - 1 && figSt.cvBox.b <= a.b + 1 && figSt.cvBox.w >= 80,
        `điện thoại ngang: thấy TRỌN nhân vật khi chưa cuộn, phóng >= 2 lần (hình ${figSt.cvBox.t}-${figSt.cvBox.b}, rộng ${figSt.cvBox.w}; cột ${a.t}-${a.b})`,
      );
      const low = Math.max(...sides(figSt).map((s) => s.b));
      check(low <= a.b + 1, `điện thoại ngang: cả sáu ô lọt cột trái (đáy ô ${low}, cột ${a.b})`);
      check(
        figSt.tran.length === 0,
        `điện thoại ngang: không cột / ô nào tràn ngang (nhãn không cụt chữ) ${figSt.tran.join(" ; ")}`,
      );
      check(
        figSt.trongHo.length > 0 && figSt.trongHo.every((o) => o.ho >= 8),
        `điện thoại ngang: nhãn ô trống cách mép ô ít nhất 8 px ${JSON.stringify(figSt.trongHo)}`,
      );
      check(
        cos.h >= 44 && cos.t >= 0 && cos.b <= a.t + 1 && cos.r <= f.w,
        `điện thoại ngang: nút Ngoại trang ở hàng tiêu đề, không đè hai cột (${cos.t}-${cos.b})`,
      );
    }
    const up = all
      .filter((s) => s.up !== "")
      .map((s) => s.slot)
      .sort();
    check(
      up.join() === "boots,robe,weapon" &&
        all.filter((s) => s.up !== "").every((s) => /Tốt hơn/.test(s.up)),
      `ô có món tốt hơn mang chữ "▲ Tốt hơn": ${up.join(", ")}`,
    );
    check(
      /tốt hơn/.test(by(st, "weapon").aria) && !/tốt hơn/.test(by(st, "jade").aria),
      "câu đọc của trình đọc màn hình nói rõ ô nào có đồ tốt hơn (không chỉ dấu ▲)",
    );
    check(
      by(st, "jade").cls.includes("filled") && by(st, "treasure").cls.includes("empty"),
      `ô đang mặc / ô trống phân biệt bằng lớp: ngọc "${by(st, "jade").sub}", pháp bảo "${by(st, "treasure").sub}"`,
    );
    check(
      st.wear && st.wear.text === "▲ Mặc 3 món tốt hơn" && /Sương Vũ Kiếm/.test(st.wear.aria),
      `nút: "${st.wear?.text}"; câu đọc kể tên từng món`,
    );
    check(
      st.wear && st.bar && st.wear.b <= st.bar.t + 1 && st.wear.h >= 48 && st.wear.b <= st.vh,
      `nút Mặc nằm ngay TRÊN thanh thẻ, cao >= 48 (đáy nút ${st.wear?.b}, đỉnh thanh ${st.bar?.t}, cao ${st.wear?.h})`,
    );
    check(
      st.bars.map((b) => b.key).join() === "hp,mp,atk,speed" &&
        st.bars.every(
          (b) => b.fill > 0 && b.fill <= 1 && b.bonus >= 0 && b.bonus <= b.fill && /\d/.test(b.num),
        ),
      `bốn thanh chỉ số: ${st.bars.map((b) => `${b.label} ${b.num}`).join(", ")}`,
    );
    check(
      st.bars.find((b) => b.key === "atk").bonus > 0 &&
        /\(\+/.test(st.bars.find((b) => b.key === "atk").num),
      "đồ đang mặc cộng công kích: phần trang bị hiện trên thanh và trong số",
    );
    check(
      st.rows.length === 6 &&
        st.rows.slice(0, 3).every((r) => r.cls.includes("v-better")) &&
        st.rows.at(-1).disabled &&
        /Cần/.test(st.rows.at(-1).cmp),
      `trang bị trong túi: ${st.rows.length} món, món tốt hơn lên đầu, món chưa đủ cảnh giới xuống cuối và báo cần gì (${st.rows.at(-1)?.cmp})`,
    );
    check(
      st.rows.every((r) => r.h >= 48 && r.w >= 200) && st.rows.every((r) => r.go !== ""),
      `cả hàng bấm được, >= 48 px cao (thấp nhất ${Math.min(...st.rows.map((r) => r.h))} px), mỗi hàng có nhãn chữ (${st.rows[0]?.go})`,
    );
    check(st.ow <= st.vw + 1 && st.mw <= st.mc + 1, `không tràn ngang (${st.ow}/${st.vw})`);
    await shot(`dao-the-moi-${f.id}`);

    // chạm ô vũ khí: chi tiết hiện, có Tháo và Mặc món tốt hơn
    await evalJs("window.__sent.length = 0; 1");
    await tap('.dtm-slot[data-slot="weapon"]');
    st = await state();
    check(
      st.detailShown &&
        st.detailName === "Lang Nha Kiếm" &&
        st.detailActs.map((a) => a.text).join("|") === "Tháo|Mặc Sương Vũ Kiếm" &&
        st.detailActs.every((a) => a.h >= 48) &&
        by(st, "weapon").pressed,
      `chạm ô Vũ khí: chi tiết "${st.detailName}" kèm nút [${st.detailActs.map((a) => a.text).join("] [")}] (>= 48 px), ô được chọn (aria-pressed)`,
    );
    await shot(`dao-the-moi-chi-tiet-${f.id}`);
    check((await sentLog()).length === 0, "chỉ chọn ô: KHÔNG gửi gì cho máy chủ");
    await tap(".dtm-act.wear");
    let sent = await sentLog();
    check(
      sent.length === 1 && sent[0].t === "equip" && sent[0].d.slot === 0,
      `"Mặc Sương Vũ Kiếm": đúng một tin equip theo ô túi 0 (${JSON.stringify(sent)})`,
    );
    st = await state();
    check(
      st.wear && st.wear.text === "▲ Mặc 3 món tốt hơn" && by(st, "weapon").up !== "",
      "máy chủ giả chưa đáp: bảng y nguyên (client không đoán trước kết quả)",
    );
    await evalJs("window.__sent.length = 0; 1");
    await tap(".dtm-act.unequip");
    sent = await sentLog();
    check(
      sent.length === 1 && sent[0].t === "unequip" && sent[0].d.slot === "weapon",
      `"Tháo": đúng một tin unequip ô vũ khí (${JSON.stringify(sent)})`,
    );
    await tap('.dtm-slot[data-slot="weapon"]');
    check(!(await state()).detailShown, "chạm lại ô đang chọn: chi tiết gập");

    // ô trống có món tốt hơn: chi tiết đề nghị mặc; ô trống không có món: nói rõ
    await tap('.dtm-slot[data-slot="boots"]');
    st = await state();
    check(
      st.detailActs.map((a) => a.text).join("|") === "Mặc Sương Vân Ngoa" &&
        /tốt hơn/.test(st.detailText),
      `ô Hài trống có món tốt hơn: đề nghị "${st.detailActs.map((a) => a.text).join("|")}"`,
    );
    await tap('.dtm-slot[data-slot="treasure"]');
    st = await state();
    check(
      st.detailActs.length === 0 && /chưa có đồ hợp/.test(st.detailText),
      `ô Pháp bảo trống, túi không có: chỉ nói "${st.detailText.slice(0, 60)}", không có nút`,
    );
    await tap('.dtm-slot[data-slot="treasure"]');

    // hàng trong túi: chạm món tốt hơn = mặc (một tin); món chưa đủ cảnh giới chỉ báo
    await evalJs("window.__sent.length = 0; 1");
    await tapBag(3);
    sent = await sentLog();
    check(
      sent.length === 1 && sent[0].t === "equip" && sent[0].d.slot === 3,
      `chạm hàng Sương Hồ Bào trong túi: đúng một tin equip ô túi 3 (${JSON.stringify(sent)})`,
    );
    await evalJs("window.__sent.length = 0; 1");
    const tapped = await tapBag(4);
    const sentLocked = await sentLog();
    const toastText = await evalJs("document.getElementById('toast').textContent");
    check(
      tapped && sentLocked.length === 0 && /Cần|Mở/.test(toastText),
      `chạm món chưa đủ cảnh giới: KHÔNG gửi, thông báo lý do (chạm được ${tapped}, gửi ${sentLocked.length}, thông báo "${toastText}")`,
    );

    // nút Mặc N món: đúng N tin theo chỉ số ô túi, theo thứ tự ô
    await evalJs("window.__sent.length = 0; 1");
    await tap(".dtm-wear-btn");
    sent = await sentLog();
    check(
      sent.length === 3 &&
        sent.every((m) => m.t === "equip") &&
        sent.map((m) => m.d.slot).join() === "0,3,5",
      `"Mặc 3 món tốt hơn": đúng 3 tin equip theo ô túi 0, 3, 5 (${JSON.stringify(sent.map((m) => m.d.slot))})`,
    );

    // máy chủ giả đáp: đồ đã đổi chỗ -> mũi tên và nút biến mất, số công kích tăng
    const atkBefore = (await state()).bars.find((b) => b.key === "atk").num;
    await seed(
      {
        weapon: "suong_vu_kiem",
        robe: "suong_ho_bao",
        jade: "tho_nguyet_boi",
        boots: "suong_van_ngoa",
        treasure: "",
      },
      [
        "lang_nha_kiem",
        "hac_ho_kiem",
        null,
        "tho_nhung_bao",
        "giao_lan_bao",
        null,
        "tho_nguyet_boi",
      ],
    );
    st = await state();
    check(
      st.wearHidden && st.wear === null && sides(st).every((s) => s.up === ""),
      "sau khi máy chủ đáp: hết món tốt hơn, nút Mặc và mọi dấu ▲ biến mất",
    );
    check(
      st.bars.find((b) => b.key === "atk").num !== atkBefore &&
        by(st, "weapon").sub === "Sương Vũ Kiếm",
      `chỉ số đổi theo máy chủ: công kích ${atkBefore} -> ${st.bars.find((b) => b.key === "atk").num}`,
    );

    // Thọ nguyên + Thần thức / Đạo tâm: do CHÍNH bảng mới đổ (bảng cũ không còn chạy ở kiểu mới)
    check(
      st.life && st.life.hidden && st.life.lines.length === 0,
      "chưa có tin thọ nguyên / thần thức: khung ẩn, không dòng nào",
    );
    await evalJs(
      `window.__ui.onLife({ age: 321, max: 5000, stage: 0 }); window.__ui.onThanThuc({ thanThuc: 7, daoTam: 3 }); 1`,
    );
    await sleep(300);
    st = await state();
    check(
      st.life &&
        !st.life.hidden &&
        st.life.lines.some((l) => /^Tuổi: 321$/.test(l)) &&
        st.life.lines.some((l) => /^Thọ tối đa: 5\.000 tuổi$/.test(l)) &&
        st.life.lines.some((l) => /^Thần thức: /.test(l)) &&
        st.life.lines.some((l) => /^Đạo tâm: /.test(l)) &&
        !st.life.oldLifeShown &&
        !st.life.oldThucShown,
      `có tin: bảng mới đổ ${st.life?.lines.length} dòng (tuổi, thọ tối đa, thần thức, đạo tâm), hộp cũ vẫn ẩn`,
    );
    await evalJs("window.__ui.onLife(null); 1");
    await sleep(300);
    st = await state();
    check(
      st.life &&
        !st.life.lines.some((l) => /^Tuổi/.test(l)) &&
        st.life.lines.some((l) => /^Thần thức/.test(l)),
      "tin thọ nguyên về null (cờ tắt): bỏ nhóm tuổi, còn nhóm Thần thức",
    );
    // đóng bảng: dừng hình nhân vật
    await evalJs("window.__ui.toggleCharModal(false); 1");
    await sleep(400);
    st = await state();
    check(st.canvases === 0, `đóng bảng: không còn canvas hình nhân vật (${st.canvases})`);
    await openChar();
    // bảng nhớ chỗ cuộn của lần trước (chủ ý): hình nhân vật chỉ vẽ khi HIỆN, nên kéo về đầu rồi mới đợi hình
    await evalJs("document.querySelector('.dtm').scrollTop = 0; 1");
    st = await figReady();
    if (st.fig !== "ready")
      console.log(
        "  ? chẩn đoán hình:",
        JSON.stringify(
          await J(`(() => { const f = document.querySelector('.dtm-figure'); const c = f && f.querySelector('canvas'); const b = c ? c.getBoundingClientRect() : null;
            const hid = []; for (let e = f; e; e = e.parentElement) if (e.hidden || getComputedStyle(e).display === 'none' || getComputedStyle(e).visibility === 'hidden') hid.push(e.id || e.className);
            return { hinh: f && f.dataset.hinh, canvas: !!c, rect: b && [b.left, b.top, b.width, b.height].map(Math.round), hiddenAncestors: hid, vis: document.visibilityState, ae: document.activeElement && document.activeElement.id }; })()`),
        ),
      );
    check(
      st.canvases === 1 && st.fig === "ready",
      `mở lại: dựng lại đúng MỘT hình (${st.canvases} canvas, '${st.fig}')`,
    );
  }

  // ---------------------------------------------------------------- 3. Phàm Nhân / Luyện Khí: ô chưa mở
  console.log("--- Luyện Khí (realm=1): ô riêng chưa mở hiện khoá ---");
  await openWith("skills=mock&n=1&realm=1", { w: 390, h: 844, mobile: true });
  await seed({ weapon: "", robe: "", jade: "", boots: "", treasure: "" }, [
    "lang_nha_kiem",
    "ho_than_an",
  ]);
  await openChar();
  st = await state();
  const locked = sides(st).filter((s) => s.cls.includes("locked"));
  check(
    locked.length >= 1 && locked.every((s) => /Mở ở/.test(s.sub) && s.up === ""),
    `ô chưa mở hiện khoá + "${locked[0]?.sub}", không bao giờ có dấu tốt hơn (${locked.map((s) => s.slot).join(", ")})`,
  );
  await evalJs("window.__sent.length = 0; 1");
  await tap(`.dtm-slot[data-slot="${locked[0].slot}"]`);
  st = await state();
  check(
    st.detailShown &&
      /Mở ở/.test(st.detailText) &&
      st.detailActs.length === 0 &&
      (await sentLog()).length === 0,
    `chạm ô khoá: chi tiết nói "${st.detailText.slice(0, 40)}", không có nút, không gửi`,
  );

  // ---------------------------------------------------------------- 4. mở bảng rồi mặc đồ tốt hơn <= 3 chạm (151.3)
  console.log("--- mở bảng + mặc đồ tốt hơn = 2 chạm (hạn mức <= 3) ---");
  await openWith("skills=mock&n=2&realm=3", { w: 1280, h: 720, mobile: false });
  await seed(WEAR, BAG);
  let taps = 0;
  const tapN = async (sel) => {
    taps++;
    return tap(sel);
  };
  await tapN("#btn-char");
  for (let k = 0; k < 30 && !(await state()).root; k++) await sleep(150);
  await sleep(500);
  await evalJs("window.__sent.length = 0; 1");
  await tapN(".dtm-wear-btn");
  const sent3 = await sentLog();
  check(
    taps <= 3 && sent3.length === 3,
    `${taps} chạm từ lúc bảng đóng: ${sent3.length} tin equip`,
  );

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
