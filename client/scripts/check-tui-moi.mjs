/* global console, setTimeout, process, Buffer */
// Kiểm bảng TÚI ĐỒ KIỂU MỚI (`?menu=moi`, `panels/tui-moi.ts`; QUYET_DINH_M3 mục 150 / 151.5, #3880) trong Chrome THẬT qua CDP, chế độ `?skills=mock` (KHÔNG cần máy chủ): cờ tắt thì không có thanh công cụ
// (`#tui-bar`) và lưới ô y nguyên; cờ bật: thanh công cụ (Sắp xếp + chip lọc kèm số món, nút >= 48 px), dấu "▲" ở MỌI ô có món tốt hơn hẳn món đang mặc (kèm câu đọc "tốt hơn món đang mặc"), lọc theo loại chỉ hiện
// ô đúng loại, sắp xếp đổi thứ tự DOM (Tab khớp thứ tự nhìn thấy) nhưng ô THẬT không đổi: chạm một ô sau khi lọc / sắp xếp vẫn chọn đúng món, Mặc gửi đúng chỉ số ô máy chủ; đóng bảng thì lưới về nguyên trạng;
// không tràn ngang, không lỗi JS; năm khung 360x640, 390x844, 844x390, 768x1024, 1280x720.
// Có thể chụp ảnh: `--shots <thư mục>`. Mặc định tự dựng Vite của cây này trên cổng trống (tự tắt khi xong); `--url` để dùng client đang chạy sẵn.
//   node client/scripts/check-tui-moi.mjs [--url <client đang chạy sẵn, tuỳ chọn>] [--shots /tmp/tg-b-shots] [--frame mobile-p]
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
  launched = await launchChrome({ name: "tui-moi", extraArgs: CHROME_ARGS });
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
      const modal = $('#inv-modal'), bar = $('#tui-bar');
      const grid = $('#inv-grid');
      const cells = [...grid.children].map((b) => ({ slot: Number(b.dataset.slot), lock: !!b.querySelector('.tui-lock') && !b.querySelector('.tui-lock').hidden, hidden: b.hidden || getComputedStyle(b).display === 'none', up: !!b.querySelector('.tui-up') && !b.querySelector('.tui-up').hidden, aria: b.getAttribute('aria-label') || '', empty: b.classList.contains('empty'), sel: b.classList.contains('selected'), ...r(b) }));
      if (!bar) return { bar: false, cells, ow: document.documentElement.scrollWidth, vw: innerWidth };
      const chips = [...bar.querySelectorAll('.tui-chip')].map((b) => ({ id: b.dataset.filter, text: b.textContent, pressed: b.getAttribute('aria-pressed') === 'true', hidden: b.hidden, ...r(b) }));
      const sort = bar.querySelector('.tui-sort');
      const tabs = modal.querySelector(':scope > .ptabs');
      return { bar: true, cells, chips, sort: sort.textContent, sortH: r(sort).h, barBox: r(bar), gridBox: r($('#inv-grid')), tabs: tabs ? r(tabs) : null,
        name: $('#inv-item-name').textContent, lockBtn: $('#tui-lock-btn') ? { text: $('#tui-lock-btn').textContent, pressed: $('#tui-lock-btn').getAttribute('aria-pressed'), disabled: $('#tui-lock-btn').disabled, h: r($('#tui-lock-btn')).h, aria: $('#tui-lock-btn').getAttribute('aria-label') } : null, drop1: { disabled: $('#inv-btn-drop1').disabled, title: $('#inv-btn-drop1').title }, dropAll: { disabled: $('#inv-btn-dropall').disabled }, vh: innerHeight, vw: innerWidth, ow: document.documentElement.scrollWidth, mw: modal.scrollWidth, mc: modal.clientWidth };
    })()`);
  const openWith = async (query, f) => {
    await open(query, f.w, f.h, f.mobile);
    await evalJs(`(() => { const sc = window.__scene; window.__sent = [];
      const orig = sc.room.send.bind(sc.room);
      sc.room.send = (t, d) => { if (t === "equip" || t === "unequip" || t === "use" || t === "drop" || t === "invLock") window.__sent.push({ t, d }); return orig(t, d); };
      return 1; })()`);
  };
  // Đồ thật: đang mặc Lang Nha Kiếm (atk 4) + Tố Nhung Bào; túi có 2 kiếm tốt hơn (ô 2, 3), 1 áo tốt hơn (ô 6), đan, kinh quyển, nguyên liệu, một món chưa đủ cảnh giới
  const WEAR = {
    weapon: "lang_nha_kiem",
    robe: "tho_nhung_bao",
    jade: "",
    boots: "",
    treasure: "",
  };
  const BAG = [
    "hoi_huyet_dan", // 0 đan phẩm 0
    null, // 1
    "suong_vu_kiem", // 2 kiếm tốt hơn (Kim Đan)
    "hac_ho_kiem", // 3 kiếm tốt hơn (ít hơn)
    "kinh_hoa_van_kiem", // 4 kinh quyển phẩm 1
    "vay_mang", // 5 nguyên liệu phẩm 2
    "suong_ho_bao", // 6 áo tốt hơn
    "giao_lan_bao", // 7 áo chưa đủ cảnh giới (Kim Đan tầng 2)
    "tu_khi_dan", // 8 đan phẩm 1
    "long_tho", // 9 nguyên liệu phẩm 0
  ];
  const seed = async (wear, bag, locked) => {
    await evalJs(`(() => { const me = window.__scene.me(); me.tier = 0; Object.assign(me, ${JSON.stringify(wear)});
      const slots = ${JSON.stringify(bag)}.map((id) => (id ? { itemId: id, qty: 1 } : null));
      while (slots.length < 24) slots.push(null);
      window.__ui.onInv({ slots, cd: {}${locked ? `, locked: ${JSON.stringify(locked)}` : ""} }); return 1; })()`);
    await sleep(400);
  };
  const openBag = async () => {
    await evalJs("window.__ui.toggleInventory(true); 1");
    for (let k = 0; k < 40; k++) {
      await sleep(150);
      if ((await state()).bar) break;
    }
    await sleep(500); // điện thoại: tấm trượt lên (0,22 s)
  };
  const shownOrder = (st) => st.cells.filter((c) => !c.hidden).map((c) => c.slot);
  const chipOf = (st, id) => st.chips.find((c) => c.id === id);

  // ---------------------------------------------------------------- 1. cờ TẮT = túi cũ nguyên vẹn
  console.log("--- cờ TẮT (mặc định): túi cũ, không có thanh công cụ ---");
  await openWith("skills=mock&n=2&realm=3", { w: 1280, h: 720, mobile: false });
  await seed(WEAR, BAG);
  await evalJs("window.__ui.toggleInventory(true); 1");
  await sleep(600);
  let st = await state();
  check(
    !st.bar && st.cells.length === 24 && st.cells.every((c, i) => c.slot === i && !c.up),
    "không có #tui-bar, 24 ô đúng thứ tự, không ô nào có dấu ▲",
  );

  // ---------------------------------------------------------------- 2. cờ BẬT ở mọi khung
  for (const f of FRAMES.filter((x) => !ONLY || x.id === ONLY)) {
    console.log(
      `--- ?menu=moi ở ${f.w}x${f.h} (${f.id}), Kim Đan: túi có 10 món, 3 món tốt hơn ---`,
    );
    await openWith("skills=mock&n=2&realm=3&menu=moi", f);
    await seed(WEAR, BAG);
    await openBag();
    st = await state();
    check(st.bar && st.cells.length === 24, `thanh công cụ có mặt, 24 ô (${st.cells.length})`);
    check(
      st.chips.map((c) => c.id).join() === "all,better,equip,consumable,book,material" &&
        st.chips.every((c) => c.hidden === false),
      `chip lọc: ${st.chips.map((c) => c.text).join(" | ")}`,
    );
    check(
      chipOf(st, "all").text === "Tất cả 9" &&
        chipOf(st, "better").text === "▲ Tốt hơn 3" &&
        chipOf(st, "equip").text === "Trang bị 4" &&
        chipOf(st, "consumable").text === "Đan dược 2",
      "số món mỗi chip đúng (9 món, 3 tốt hơn, 4 trang bị, 2 đan dược)",
    );
    check(
      st.sortH >= 48 && st.chips.every((c) => c.h >= 48),
      `nút Sắp xếp và chip cao >= 48 px (${st.sortH}, thấp nhất chip ${Math.min(...st.chips.map((c) => c.h))})`,
    );
    const ups = st.cells.filter((c) => c.up).map((c) => c.slot);
    check(
      ups.join() === "2,3,6",
      `dấu ▲ ở đúng ba ô có món tốt hơn hẳn: ${ups.join(", ")} (không ở áo chưa đủ cảnh giới ô 7)`,
    );
    check(
      st.cells.filter((c) => c.up).every((c) => /tốt hơn món đang mặc/.test(c.aria)) &&
        st.cells.filter((c) => !c.up && !c.empty).every((c) => !/tốt hơn/.test(c.aria)),
      "câu đọc của ô có dấu nói 'tốt hơn món đang mặc' (không chỉ dấu ▲); ô khác thì không",
    );
    check(st.ow <= st.vw + 1 && st.mw <= st.mc + 1, `không tràn ngang (${st.ow}/${st.vw})`);
    check(
      st.tabs && st.gridBox.b <= st.tabs.t + 1 ? true : st.gridBox.h > 0,
      `lưới còn chỗ (${st.gridBox.h} px cao)`,
    );
    await shot(`tui-moi-${f.id}`);

    // lọc: Trang bị -> chỉ 4 ô trang bị hiện, đúng thứ tự ô; các ô khác ẩn
    await tap('.tui-chip[data-filter="equip"]');
    st = await state();
    check(
      shownOrder(st).join() === "2,3,6,7" &&
        chipOf(st, "equip").pressed &&
        !chipOf(st, "all").pressed,
      `lọc 'Trang bị': hiện ô ${shownOrder(st).join(", ")}, chip được chọn (aria-pressed)`,
    );
    check(
      st.cells.filter((c) => c.hidden).length === 20,
      `20 ô còn lại ẩn hẳn (không chiếm chỗ): ${st.cells.filter((c) => c.hidden).length}`,
    );
    {
      // ô đang chọn (mặc định ô 0: Hồi Huyết Đan) bị lọc ẩn: chi tiết chuyển sang món HIỆN đầu tiên, không còn nút Vứt của món đã ẩn
      const sel = st.cells.find((c) => c.sel);
      check(
        sel && !sel.hidden && sel.slot === 2 && /Sương Vũ Kiếm/.test(st.name),
        `ô đang chọn bị lọc ẩn: chuyển sang ô hiện đầu tiên (ô ${sel?.slot}, chi tiết "${st.name}")`,
      );
    }
    await shot(`tui-moi-loc-${f.id}`);
    {
      // A (#3951): túi đổi vì lý do khác bộ lọc (món ô 2 đang chọn vừa biến mất) thì KHÔNG nhảy sang món khác
      await tap('#inv-grid .inv-slot[data-slot="2"]');
      await seed(WEAR, [
        "hoi_huyet_dan",
        null,
        null,
        "hac_ho_kiem",
        "kinh_hoa_van_kiem",
        "vay_mang",
        "suong_ho_bao",
        "giao_lan_bao",
        "tu_khi_dan",
        "long_tho",
      ]);
      const after = await state();
      const selAfter = after.cells.find((c) => c.sel);
      check(
        selAfter && selAfter.slot === 2 && selAfter.hidden,
        `món đang chọn vừa biến mất (ô 2 trống, đang lọc 'Trang bị'): KHÔNG nhảy sang món khác (ô ${selAfter?.slot})`,
      );
      await seed(WEAR, BAG);
      await tap('#inv-grid .inv-slot[data-slot="6"]');
    }

    // chạm món SAU KHI LỌC: chọn đúng món (ô thật 6), Mặc gửi đúng chỉ số ô thật
    await evalJs("window.__sent.length = 0; 1");
    await tap('#inv-grid .inv-slot[data-slot="6"]');
    st = await state();
    check(
      /Sương Hồ Bào/.test(st.name) && st.cells.find((c) => c.slot === 6).sel,
      `chạm ô sau khi lọc: chọn đúng món ô thật 6 ("${st.name}")`,
    );
    await tap("#inv-btn-equip");
    const sent = await sentLog();
    check(
      sent.length === 1 && sent[0].t === "equip" && sent[0].d.slot === 6,
      `Mặc gửi đúng chỉ số ô thật 6 dù lưới đang lọc (${JSON.stringify(sent)})`,
    );

    // lọc 'Tốt hơn': đúng ba ô
    await tap('.tui-chip[data-filter="better"]');
    st = await state();
    check(
      shownOrder(st).join() === "2,3,6",
      `lọc '▲ Tốt hơn': hiện ô ${shownOrder(st).join(", ")}`,
    );

    // sắp xếp theo phẩm + lọc Tất cả: thứ tự đổi, ô thật không đổi
    await tap('.tui-chip[data-filter="all"]');
    await tap(".tui-sort");
    st = await state();
    check(/Theo phẩm/.test(st.sort), `nút Sắp xếp đổi sang "${st.sort}"`);
    const byRarity = shownOrder(st);
    check(
      byRarity.length === 24 && byRarity[0] !== 0 && new Set(byRarity).size === 24,
      `sắp xếp theo phẩm: mọi ô có mặt đúng một lần, ô phẩm cao lên trước (đầu: ${byRarity.slice(0, 5).join(", ")})`,
    );
    check(
      st.cells.slice(-14).every((c) => c.empty),
      "ô trống dồn xuống cuối khi sắp xếp",
    );
    // thứ tự DOM (Tab) khớp thứ tự nhìn thấy: toạ độ tăng dần theo hàng
    const rows = st.cells.filter((c) => !c.hidden).map((c) => c.t * 10000 + c.l);
    check(
      rows.every((v, i) => i === 0 || v >= rows[i - 1]),
      "thứ tự DOM khớp thứ tự nhìn thấy (phím Tab đi đúng chiều)",
    );
    await tap('#inv-grid .inv-slot[data-slot="2"]');
    check(
      /Sương Vũ Kiếm/.test((await state()).name),
      "chạm ô sau khi sắp xếp: vẫn chọn đúng món (ô thật 2)",
    );
    await tap(".tui-sort");
    st = await state();
    check(
      /Theo loại/.test(st.sort) && shownOrder(st).slice(0, 4).sort().join() === "2,3,6,7",
      `sắp xếp theo loại: trang bị lên đầu ("${st.sort}")`,
    );
    await shot(`tui-moi-sap-xep-${f.id}`);

    // đóng bảng: lưới về nguyên trạng
    await evalJs("window.__ui.toggleInventory(false); 1");
    await sleep(400);
    await evalJs("window.__ui.toggleInventory(true); 1");
    await sleep(700);
    st = await state();
    check(
      shownOrder(st).join() === [...Array(24).keys()].join() &&
        chipOf(st, "all").pressed &&
        /Theo ô/.test(st.sort),
      "đóng rồi mở lại: đủ món, thứ tự theo ô, chip Tất cả, sắp xếp Theo ô",
    );

    // mặc xong (máy chủ giả đáp): dấu ▲ của món đã mặc biến mất, chip 'Tốt hơn' đếm lại
    await seed(
      { weapon: "suong_vu_kiem", robe: "suong_ho_bao", jade: "", boots: "", treasure: "" },
      [
        "hoi_huyet_dan",
        null,
        "lang_nha_kiem",
        "hac_ho_kiem",
        "kinh_hoa_van_kiem",
        "vay_mang",
        "tho_nhung_bao",
        "giao_lan_bao",
        "tu_khi_dan",
        "long_tho",
      ],
    );
    st = await state();
    check(
      st.cells.every((c) => !c.up) && chipOf(st, "better").hidden,
      "máy chủ giả đáp (đã mặc đồ tốt nhất): hết dấu ▲, chip 'Tốt hơn' ẩn",
    );
  }

  // ---------------------------------------------------------------- 3. bộ lọc hết món -> tự về Tất cả
  console.log(
    "--- lọc 'Đan dược' rồi dùng hết đan: tự về Tất cả (không kẹt ở danh sách trống) ---",
  );
  await openWith("skills=mock&n=2&realm=3&menu=moi", { w: 390, h: 844, mobile: true });
  await seed(WEAR, BAG);
  await openBag();
  await tap('.tui-chip[data-filter="consumable"]');
  check(shownOrder(await state()).join() === "0,8", "lọc 'Đan dược': ô 0 và 8");
  await seed(WEAR, ["kinh_hoa_van_kiem", "vay_mang"]);
  st = await state();
  check(
    chipOf(st, "all").pressed && chipOf(st, "consumable").hidden && shownOrder(st).length === 24,
    "hết đan dược: chip ẩn, bộ lọc tự về 'Tất cả', đủ ô hiện",
  );

  // ---------------------------------------------------------------- 4. khoá món (#3880): client chỉ gửi ý định, máy chủ quyết
  console.log(
    "--- khoá món, 390x844: biểu tượng khoá, nút Khoá / Mở khoá, Vứt mờ; KHÔNG đoán trước ---",
  );
  await openWith("skills=mock&n=2&realm=3&menu=moi", { w: 390, h: 844, mobile: true });
  await seed(WEAR, BAG, ["hoi_huyet_dan"]);
  await openBag();
  await shot("tui-moi-khoa");
  st = await state();
  check(
    st.cells[0].lock &&
      /đã khoá/.test(st.cells[0].aria) &&
      st.cells.filter((c) => c.lock).length === 1,
    "ô Hồi Huyết Đan (máy chủ báo đã khoá): có biểu tượng khoá và nhãn đọc 'đã khoá'; ô khác không",
  );
  check(
    st.name === "Hồi Huyết Đan" &&
      st.lockBtn.text === "Mở khoá" &&
      st.lockBtn.pressed === "true" &&
      st.lockBtn.h >= 48 &&
      st.drop1.disabled &&
      /đang khoá/.test(st.drop1.title) &&
      st.dropAll.disabled,
    `ô đang chọn là món khoá: nút "${st.lockBtn.text}" (cao ${st.lockBtn.h}), Vứt / Vứt hết mờ kèm lý do "${st.drop1.title}"`,
  );
  await tap('#inv-grid .inv-slot[data-slot="2"]');
  st = await state();
  check(
    /Sương Vũ Kiếm/.test(st.name) &&
      st.lockBtn.text === "Khoá" &&
      st.lockBtn.pressed === "false" &&
      !st.dropAll.disabled,
    `chọn món chưa khoá: nút "${st.lockBtn.text}", Vứt dùng được (${!st.dropAll.disabled})`,
  );
  await evalJs("window.__sent.length = 0; 1");
  await tap("#tui-lock-btn");
  let sentLock = await sentLog();
  st = await state();
  check(
    sentLock.length === 1 &&
      sentLock[0].t === "invLock" &&
      sentLock[0].d.itemId === "suong_vu_kiem" &&
      sentLock[0].d.locked === true,
    `bấm Khoá: đúng một tin invLock {itemId, locked: true} (${JSON.stringify(sentLock)})`,
  );
  check(
    !st.cells[2].lock && st.lockBtn.text === "Khoá",
    "máy chủ giả chưa đáp: KHÔNG đoán trước (chưa có biểu tượng khoá, nút vẫn 'Khoá')",
  );
  await seed(WEAR, BAG, ["hoi_huyet_dan", "suong_vu_kiem"]);
  st = await state();
  check(
    st.cells[2].lock && st.lockBtn.text === "Mở khoá" && st.drop1.disabled,
    "máy chủ đáp (danh sách khoá mới): ô có khoá, nút 'Mở khoá', Vứt mờ",
  );
  await evalJs("window.__sent.length = 0; 1");
  await tap("#tui-lock-btn");
  sentLock = await sentLog();
  check(
    sentLock.length === 1 &&
      sentLock[0].d.itemId === "suong_vu_kiem" &&
      sentLock[0].d.locked === false,
    `bấm Mở khoá: đúng một tin invLock {locked: false} (${JSON.stringify(sentLock)})`,
  );
  // tin inv KHÔNG kèm danh sách khoá (máy chủ cũ): giữ nguyên khoá đang có
  await evalJs(
    `(() => { const slots = [{ itemId: "hoi_huyet_dan", qty: 1 }, null, { itemId: "suong_vu_kiem", qty: 1 }]; while (slots.length < 24) slots.push(null); window.__ui.onInv({ slots, cd: {} }); return 1; })()`,
  );
  await sleep(300);
  st = await state();
  check(
    st.cells[0].lock && st.cells[2].lock,
    "tin inv không có `locked`: danh sách khoá GIỮ NGUYÊN (không xoá oan)",
  );
  await seed(WEAR, BAG, []);
  st = await state();
  check(
    st.cells.every((c) => !c.lock),
    "tin inv có `locked: []`: gỡ hết khoá",
  );
  await tap('#inv-grid .inv-slot[data-slot="1"]');
  st = await state();
  check(st.lockBtn.disabled, "ô trống được chọn: nút Khoá mờ (không có món để khoá)");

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
