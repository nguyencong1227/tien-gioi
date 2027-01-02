/* global console, setTimeout, process, Buffer */
// Kiểm bảng NHIỆM VỤ KIỂU MỚI (`?menu=moi`, `panels/nhiem-vu-moi.ts`; QUYET_DINH_M3 mục 150 / 151.5 / 152, #3881) trong Chrome THẬT qua CDP, chế độ `?skills=mock` (KHÔNG cần máy chủ): cờ tắt thì sổ cũ
// (`.q-card`), không có `#nhiem-vu-moi`; cờ bật: mỗi nhiệm vụ đang làm là một THẺ (mặt người giao, tên, loại, hình mục tiêu, câu mô tả bước, thanh tiến độ có số bằng chữ, chip thưởng, nút Dẫn đường >= 48 px, mô tả
// gập); nhiệm vụ đã đủ lên đầu kèm "✓ Đã đủ" và dòng tóm tắt; Dẫn đường = MỘT chạm: đặt nhiệm vụ làm mục tiêu theo dõi, gọi `showQuestNav` đúng một lần và đóng bảng; thẻ "Đã hoàn thành" giữ danh sách cũ;
// tiến độ đổi theo tin máy chủ ngay khi bảng đang mở; không tràn ngang, không lỗi JS; năm khung 360x640, 390x844, 844x390, 768x1024, 1280x720.
// Có thể chụp ảnh: `--shots <thư mục>`. Mặc định tự dựng Vite của cây này trên cổng trống (tự tắt khi xong); `--url` để dùng client đang chạy sẵn.
//   node client/scripts/check-nhiem-vu-moi.mjs [--url <client đang chạy sẵn, tuỳ chọn>] [--shots /tmp/tg-b-shots] [--frame mobile-p]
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
  launched = await launchChrome({ name: "nhiem-vu-moi", extraArgs: CHROME_ARGS });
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
  const tap = async (selector, settleMs = 350) => {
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
    if (settleMs > 0) await sleep(settleMs);
    return true;
  };
  const state = () =>
    J(`(() => {
      const $ = (q) => document.querySelector(q);
      const r = (e) => { const b = e.getBoundingClientRect(); return { l: Math.round(b.left), t: Math.round(b.top), r: Math.round(b.right), b: Math.round(b.bottom), w: Math.round(b.width), h: Math.round(b.height) }; };
      const modal = $('#quest-modal'), root = $('#nhiem-vu-moi');
      const painted = (c) => { if (!c || c.hidden || !c.width) return false; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < d.length; i += 4) if (d[i] > 0) return true; return false; };
      const cards = root ? [...root.querySelectorAll('.nvm-card')].map((c) => { const bar = c.querySelector('.nvm-bar'), go = c.querySelector('.nvm-go'), sum = c.querySelector('.nvm-more-sum');
        return { id: c.dataset.quest, cls: c.className, title: c.querySelector('.nvm-title').textContent, sub: c.querySelector('.nvm-sub').textContent, badge: c.querySelector('.nvm-badge').textContent, step: c.querySelector('.nvm-step').textContent,
          bar: bar ? Number(bar.getAttribute('aria-valuenow')) : null, go: go ? go.textContent : null, goH: go ? r(go).h : 0, sumH: sum ? r(sum).h : 0, face: painted(c.querySelector('.nvm-face')), aim: painted(c.querySelector('canvas.nvm-aim')),
          aimItem: !!c.querySelector('.nvm-aim-item'), rw: [...c.querySelectorAll('.nvm-rw')].map((x) => ({ t: x.textContent, ico: !!x.querySelector('.nvm-rw-ico') })), nonav: !!c.querySelector('.nvm-nonav'), aria: c.getAttribute('aria-label'), ...r(c) }; }) : [];
      return { root: !!root && !root.hidden, rootExists: !!root, cards, sum: root && root.querySelector('.nvm-sum') ? root.querySelector('.nvm-sum').textContent : '', empty: !!(root && root.querySelector('.nvm-empty')),
        oldCards: document.querySelectorAll('#quest-list .q-card').length, oldRows: document.querySelectorAll('#quest-list .q-row').length, oldListText: $('#quest-list').textContent.length,
        turnin: (() => { const b = $('#nhiem-vu-moi .nvm-turnin'); return b ? { text: b.textContent, disabled: b.disabled, h: r(b).h, aria: b.getAttribute('aria-label') } : null; })(), lockNote: (() => { const n = $('#nhiem-vu-moi .nvm-lockednote'); return n ? n.textContent : ''; })(), count: $('#quest-count').textContent, modalHidden: modal.hidden, tracking: window.__ui.getTrackingQuestId(), nav: window.__nav || [],
        bar: modal.querySelector(':scope > .ptabs') ? r(modal.querySelector(':scope > .ptabs')) : null, vh: innerHeight, vw: innerWidth, ow: document.documentElement.scrollWidth, mw: modal.scrollWidth, mc: modal.clientWidth };
    })()`);
  const sentLogNv = () => J("window.__sent");
  const openWith = async (query, f) => {
    await open(query, f.w, f.h, f.mobile);
    await evalJs(`(() => { const sc = window.__scene; window.__nav = [];
      const orig = sc.showQuestNav.bind(sc);
      sc.showQuestNav = (id) => { window.__nav.push(id); return orig(id); };
      window.__sent = []; const os = sc.room.send.bind(sc.room);
      sc.room.send = (t, d) => { if (t === "questTurnIn") window.__sent.push({ t, d, at: Date.now() }); return os(t, d); };
      return 1; })()`);
  };
  const P = (id, step = 0, count = 0) => ({ id, step, count });
  // nhiệm vụ THẬT: hai việc chính (gặp NPC), một việc hằng ngày đang hạ quái (4/10), một việc đã đủ (5 nanh sói trong túi)
  const seed = async (lang = 4) => {
    const active = [P("lang_hai", 0, lang), P("nop_nanh", 1, 0), P("nhap_the"), P("thanh_lo_tram")];
    await evalJs(`(() => { const me = window.__scene.me(); me.tier = 0;
      const slots = [{ itemId: "nanh_soi", qty: 5 }]; while (slots.length < 24) slots.push(null);
      window.__ui.onInv({ slots, cd: {} });
      window.__ui.onQuests({ active: ${JSON.stringify(active)}, done: ["nhap_the_da_xong"], dailyDone: [] });
      return 1; })()`);
    await sleep(400);
  };
  const openQuest = async () => {
    await evalJs("window.__ui.toggleQuestModal(true); 1");
    for (let k = 0; k < 40; k++) {
      await sleep(150);
      const s2 = await state();
      if (s2.cards.length > 0 || s2.oldCards > 0) break;
    }
    await sleep(500); // điện thoại: tấm trượt lên (0,22 s)
  };

  let st;
  // ---------------------------------------------------------------- 2. cờ BẬT ở mọi khung
  for (const f of FRAMES.filter((x) => !ONLY || x.id === ONLY)) {
    console.log(`--- ?menu=moi ở ${f.w}x${f.h} (${f.id}): 4 nhiệm vụ, 1 đã đủ ---`);
    await openWith("skills=mock&n=2&realm=3", f);
    await seed();
    await openQuest();
    st = await state();
    check(
      st.root && st.cards.length === 4 && st.oldCards === 0,
      `thẻ mới thay danh sách cũ: ${st.cards.length} thẻ, sổ cũ ${st.oldCards}`,
    );
    check(
      st.cards.map((c) => c.id).join() === "nop_nanh,nhap_the,thanh_lo_tram,lang_hai",
      `thứ tự: đã đủ lên đầu, rồi chính tuyến, rồi hằng ngày (${st.cards.map((c) => c.id).join(", ")})`,
    );
    check(
      st.sum === "✓ 1 nhiệm vụ đã đủ, về trả" && st.count === "4 / 8 đang làm",
      `dòng tóm tắt "${st.sum}" và đếm "${st.count}"`,
    );
    const ready = st.cards[0];
    check(
      ready.cls.includes("ready") &&
        ready.badge === "✓ Đã đủ" &&
        ready.go === "Dẫn đường về trả" &&
        /Đã đủ, về trả/.test(ready.aria),
      `thẻ đã đủ: huy hiệu "${ready.badge}", nút "${ready.go}", câu đọc nói rõ (không chỉ màu)`,
    );
    const kill = st.cards.find((c) => c.id === "lang_hai");
    check(
      kill.bar === 40 && /4\/10/.test(kill.step) && /Hằng ngày/.test(kill.sub),
      `thẻ hạ quái: thanh ${kill.bar}% kèm chữ "${kill.step}", loại "${kill.sub}"`,
    );
    check(
      st.cards.find((c) => c.id === "nhap_the").bar === null,
      "bước gặp NPC: không có thanh tiến độ",
    );
    check(ready.bar === 100, `thẻ đã đủ: thanh đầy (${ready.bar}%)`);
    check(
      st.cards.every((c) => c.goH >= 48 && c.sumH >= 44),
      `nút Dẫn đường >= 48 px (thấp nhất ${Math.min(...st.cards.map((c) => c.goH))}), nút Mô tả >= 44 (${Math.min(...st.cards.map((c) => c.sumH))})`,
    );
    check(
      st.cards.some((c) => c.face) && kill.aim,
      `hình thật từ cảnh: mặt người giao (${st.cards.filter((c) => c.face).length}/4 thẻ), hình quái ở thẻ hạ quái (${kill.aim})`,
    );
    const nhap = st.cards.find((c) => c.id === "nhap_the");
    check(
      nhap.rw.some((x) => /^15 tu vi$/.test(x.t) && !x.ico) &&
        nhap.rw.some((x) => x.ico && /×3/.test(x.t)),
      `chip thưởng: tu vi chữ, đồ có hình + số lượng (${nhap.rw.map((x) => x.t).join(" | ")})`,
    );
    check(
      ready.aimItem === false && st.cards.find((c) => c.id === "nop_nanh").aim !== undefined,
      "thẻ đã đủ chỉ về người giao (hình NPC, không phải vật thu thập)",
    );
    check(st.ow <= st.vw + 1 && st.mw <= st.mc + 1, `không tràn ngang (${st.ow}/${st.vw})`);
    await shot(`nhiem-vu-moi-${f.id}`);

    // mô tả gập sau nút
    await tap('.nvm-card[data-quest="lang_hai"] .nvm-more-sum');
    check(
      await evalJs("document.querySelector('.nvm-card[data-quest=\"lang_hai\"] .nvm-more').open"),
      "bấm 'Mô tả': mở ra",
    );

    // tiến độ đổi theo tin máy chủ, bảng đang mở
    await evalJs(
      `window.__ui.onQuests({ active: [{ id: "lang_hai", step: 0, count: 7 }, { id: "nop_nanh", step: 1, count: 0 }, { id: "nhap_the", step: 0, count: 0 }, { id: "thanh_lo_tram", step: 0, count: 0 }], done: [], dailyDone: [] }); 1`,
    );
    await sleep(300);
    st = await state();
    check(
      st.cards.find((c) => c.id === "lang_hai").bar === 70,
      "máy chủ giả báo hạ 7/10: thanh nhảy 70% ngay khi bảng đang mở",
    );

    // Dẫn đường = MỘT chạm
    await evalJs("window.__nav.length = 0; 1");
    await tap('.nvm-card[data-quest="lang_hai"] .nvm-go');
    st = await state();
    check(
      st.modalHidden &&
        st.tracking === "lang_hai" &&
        st.nav.length === 1 &&
        st.nav[0] === "lang_hai",
      `chạm Dẫn đường: bảng đóng, theo dõi "${st.tracking}", showQuestNav gọi ${st.nav.length} lần (${st.nav.join()})`,
    );
    await openQuest();
    st = await state();
    const tr = st.cards.find((c) => c.id === "lang_hai");
    check(
      tr.cls.includes("tracked") && tr.go === "Chỉ đường lại",
      `mở lại: thẻ đang chỉ đường mang lớp tracked, nút "${tr.go}"`,
    );

    // thẻ Đã hoàn thành: danh sách cũ
    await tap("#tab-q-done");
    st = await state();
    check(!st.root && st.oldListText > 0, "thẻ 'Đã hoàn thành': thẻ mới ẩn, danh sách cũ hiện");
    await tap("#tab-q-active");
    st = await state();
    check(st.root && st.cards.length === 4, "về thẻ 'Đang làm': thẻ mới hiện lại");

    // hết nhiệm vụ
    await evalJs(`window.__ui.onQuests({ active: [], done: [], dailyDone: [] }); 1`);
    await sleep(300);
    st = await state();
    check(
      st.root && st.empty && st.cards.length === 0,
      "không còn nhiệm vụ: thông báo trống, không thẻ nào",
    );
  }

  // ---------------------------------------------------------------- 3. "Trả N nhiệm vụ ở đây" (A chốt ở #3881): chỉ khi người giao trong NPC_RANGE, trả TUẦN TỰ
  console.log(
    "--- Trả N nhiệm vụ ở đây, 390x844: chỉ khi người giao trong tầm; gửi tuần tự, không dồn ---",
  );
  await openWith("skills=mock&n=2&realm=3&menu=moi", { w: 390, h: 844, mobile: true });
  const seedReady = async (locked) => {
    const active = [P("lang_hai", 1, 0), P("nop_nanh", 1, 0), P("nhap_the", 1, 0)];
    await evalJs(`(() => { const me = window.__scene.me(); me.tier = 0;
      const slots = [{ itemId: "nanh_soi", qty: 5 }]; while (slots.length < 24) slots.push(null);
      window.__ui.onInv({ slots, cd: {}${locked ? `, locked: ${JSON.stringify(locked)}` : ""} });
      window.__ui.onQuests({ active: ${JSON.stringify(active)}, done: [], dailyDone: [] }); return 1; })()`);
    await sleep(300);
  };
  // đứng cách NPC `npc` (`window.__craftData.NPC_BY_ID`, chỉ có ở ?debug=1) `dy` px về phía nam; dy lớn thì ở xa
  const stand = (npc, dy) =>
    evalJs(
      `(() => { const sc = window.__scene, me = sc.me(), n = window.__craftData.NPC_BY_ID.${npc}; me.x = n.x; me.y = n.y + ${dy}; sc.predX = me.x; sc.predY = me.y; return 1; })()`,
    );
  await seedReady();
  await stand("cao_thi", 10); // cách Bảng cáo thị 10 px, cách Trưởng trấn xa hơn tầm nhiều
  await openQuest();
  st = await state();
  check(
    st.turnin &&
      st.turnin.text === "Trả 2 nhiệm vụ ở đây" &&
      !st.turnin.disabled &&
      st.turnin.h >= 48,
    `đứng cạnh Bảng cáo thị: nút "${st.turnin?.text}" (cao ${st.turnin?.h} px), KHÔNG tính nhiệm vụ của Trưởng trấn ở xa`,
  );
  await shot("nhiem-vu-moi-tra-nhieu");
  await stand("cao_thi", 500);
  await evalJs("window.__ui.toggleQuestModal(false); window.__ui.toggleQuestModal(true); 1");
  await sleep(500);
  st = await state();
  check(!st.turnin, "đứng xa mọi người giao: KHÔNG có nút Trả");
  await stand("cao_thi", 10);
  await evalJs("window.__ui.toggleQuestModal(false); window.__ui.toggleQuestModal(true); 1");
  await sleep(500);
  await evalJs("window.__sent.length = 0; 1");
  const t0 = Date.now();
  // Đo TRONG MỘT lượt chạy của trang (AGENTS.md, bài học #1577 (1)): máy tải cao làm trang đứng hình giữa hai lệnh CDP,
  // mà vòng trả chờ xác nhận chỉ 2,5 s; ghép nhiều lệnh rời thì hết hạn chờ TRƯỚC khi máy chủ giả xác nhận và nhiệm
  // vụ thứ hai đi ngay (đỏ oan ~30 %). Bấm xong (không nghỉ), rồi MỘT evalJs đọc trạng thái sau bấm, xác nhận nhiệm vụ
  // đầu và ghi giờ xác nhận bằng đồng hồ của trang; khoảng nghỉ đo cũng bằng đồng hồ trang (`__sent[].at`).
  await tap(".nvm-turnin", 0);
  const after = await J(`(() => {
    const b = document.querySelector('#nhiem-vu-moi .nvm-turnin');
    const snap = { sent: window.__sent.map((m) => m.d.questId), text: b ? b.textContent : null, disabled: b ? b.disabled : null };
    window.__ui.onQuests({ active: ${JSON.stringify([P("nop_nanh", 1, 0), P("nhap_the", 1, 0)])}, done: [], dailyDone: [] });
    snap.tGone = Date.now();
    return snap;
  })()`);
  check(
    after.sent.length === 1 &&
      after.sent[0] === "lang_hai" &&
      after.disabled &&
      /Đang trả/.test(after.text ?? ""),
    `bấm: chỉ MỘT tin questTurnIn đi ngay (${JSON.stringify(after.sent)}), nút "${after.text}" mờ trong lúc chạy`,
  );
  // máy chủ giả đã xác nhận nhiệm vụ đầu (rời sổ): nhiệm vụ kế chỉ đi sau một nhịp cho bảng thưởng hiện
  let sentTurn = await sentLogNv();
  for (let k = 0; k < 40 && sentTurn.length < 2; k++) {
    await sleep(100);
    sentTurn = await sentLogNv();
  }
  const gap = sentTurn[1] ? sentTurn[1].at - after.tGone : -1;
  check(
    sentTurn.length === 2 && sentTurn[1].d.questId === "nop_nanh" && gap >= 900,
    `nhiệm vụ thứ hai đi SAU khi máy chủ xác nhận + nghỉ một nhịp (${gap} ms >= 900), đúng thứ tự (${sentTurn.map((m) => m.d.questId).join(", ")})`,
  );
  // nhiệm vụ thứ hai KHÔNG được xác nhận: hết hạn chờ rồi kết thúc lượt, nút trở lại
  await sleep(3200);
  sentTurn = await sentLogNv();
  st = await state();
  check(
    sentTurn.length === 2 && st.turnin && !st.turnin.disabled,
    `không được xác nhận: hết hạn chờ, KHÔNG gửi thêm, nút dùng lại được ("${st.turnin?.text}")`,
  );
  check(
    Date.now() - t0 > 3000,
    "cả lượt kéo dài đủ lâu để bảng thưởng từng nhiệm vụ hiện được (không dồn)",
  );
  // món cần nộp đang khoá: nhiệm vụ đó bị loại, ghi chú MỘT dòng
  await seedReady(["nanh_soi"]);
  await stand("cao_thi", 10);
  await evalJs("window.__ui.toggleQuestModal(false); window.__ui.toggleQuestModal(true); 1");
  await sleep(500);
  st = await state();
  check(
    st.turnin &&
      st.turnin.text === "Trả 1 nhiệm vụ ở đây" &&
      /Nanh/.test(st.lockNote) &&
      /mở khoá/.test(st.lockNote),
    `món nộp đang khoá: chỉ còn "${st.turnin?.text}", ghi chú một dòng "${st.lockNote}"`,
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
