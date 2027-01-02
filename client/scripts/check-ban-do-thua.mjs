/* global console, setTimeout, process, Buffer */
// Kiểm "BÁN ĐỒ THỪA" của cửa hàng (`panels/ban-do-thua.ts`, #3883; QUYET_DINH_M3 mục 151.5) trong Chrome THẬT qua CDP: tab Bán có nút, bấm nút mở
// tấm xem lại (chunk lười) với nguyên liệu dư + đồ thường kém hơn CHỌN SẴN (giữ đủ một lần rèn, bỏ đồ khoá), bỏ chọn một món thì tổng đổi và món đó
// KHÔNG được bán, "Bán N món" gửi tin `sell` từng món cách nhau >= 120 ms, túi đổi giữa chừng thì bỏ món đó, túi không có đồ thừa thì báo rõ, Esc đóng
// tấm trước rồi mới tới cửa hàng; đóng cửa hàng thì tấm đóng theo; <= 3 chạm sau khi mở cửa hàng; năm khung 360x640, 390x844, 844x390, 768x1024, 1280x720.
//   node client/scripts/check-ban-do-thua.mjs [--url <client đang chạy sẵn, tuỳ chọn>] [--shots /tmp/tg-b-shots] [--frame mobile-p]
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
  launched = await launchChrome({ name: "ban-do-thua", extraArgs: CHROME_ARGS });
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
  /** Gieo: đang mặc hac_ho_kiem; túi: kiếm phàm phẩm (kém), lông thỏ x30 (dư 18), nanh sói x14 (dư 4), đan (không bao giờ), món khoá. */
  const seed = async (slots, locked) => {
    await evalJs(`(() => { const me = window.__scene.me(); me.tier = 0; Object.assign(me, { weapon: "hac_ho_kiem", robe: "", jade: "", boots: "", treasure: "" });
      const slots = ${JSON.stringify(slots)}.map((s) => (s ? { itemId: s[0], qty: s[1] } : null));
      while (slots.length < 24) slots.push(null);
      window.__ui.onWallet({ coin: 5000 });
      window.__ui.onQuests({ active: [], done: [], dailyDone: [] });
      window.__ui.onInv({ slots, cd: {}${locked ? `, locked: ${JSON.stringify(locked)}` : ""} });
      window.__sent = [];
      const sc = window.__scene; if (!sc.__sellHooked) { sc.__sellHooked = true; const orig = sc.room.send.bind(sc.room);
        sc.room.send = (t, d) => { if (t === "sell") window.__sent.push({ t, d, at: Date.now() }); return orig(t, d); }; }
      return 1; })()`);
    await sleep(400);
  };
  const BAG = [
    ["lang_nha_kiem", 1],
    ["long_tho", 30],
    ["nanh_soi", 14],
    ["hoi_huyet_dan", 20],
    ["long_tho", 0],
  ].filter((s) => s[1] > 0);
  /** Đứng cạnh NPC (cửa hàng tự đóng khi người chơi đi xa người bán). */
  const standAt = async (npcId) => {
    await evalJs(`(() => { const n = window.__craftData.NPC_BY_ID[${JSON.stringify(npcId)}]; const sc = window.__scene, me = sc.me();
      me.x = n.x + 20; me.y = n.y + 20; sc.predX = n.x + 20; sc.predY = n.y + 20; return 1; })()`);
    await sleep(300);
  };
  /**
   * Mở cửa hàng ở tab Bán. Script tự dựng Vite của cây này (`client-url.mjs`): lần đầu sau khi sửa mã, Vite dựng lại gói phụ thuộc / biến đổi chunk lười
   * nên khung ĐẦU TIÊN có thể chậm hơn 6 s: chờ tới 9 s mỗi bước và thử cả quy trình hai lần trước khi bỏ cuộc.
   */
  const openShopSell = async () => {
    for (let attempt = 0; attempt < 2; attempt++) {
      await standAt("duoc_su");
      await evalJs("window.__ui.closeAllModals(); window.__ui.openShopModal('duoc_su'); 1");
      for (let k = 0; k < 60; k++) {
        await sleep(150);
        const ready = await J(
          "(() => { const t = document.getElementById('tab-shop-sell'); return !!t && !t.hidden && t.getClientRects().length > 0 && !document.getElementById('shop-modal').hidden; })()",
        );
        if (ready) break;
      }
      await tap("#tab-shop-sell");
      for (let k = 0; k < 30; k++) {
        await sleep(100);
        const bar = await J(
          "(() => { const b = document.getElementById('shop-surplus'); return !!b && b.getClientRects().length > 0; })()",
        );
        if (bar) return;
      }
    }
  };
  const sheet = () =>
    J(`(() => {
      const $ = (q) => document.querySelector(q);
      const root = $('#ban-do-thua');
      const r = (e) => { const b = e.getBoundingClientRect(); return { l: Math.round(b.left), t: Math.round(b.top), r: Math.round(b.right), b: Math.round(b.bottom), w: Math.round(b.width), h: Math.round(b.height) }; };
      const bar = $('#shop-surplus-bar'), btn = $('#shop-surplus');
      const vis = (e) => !!e && e.getClientRects().length > 0 && !e.closest('[hidden]');
      const out = { bar: vis(bar), btn: btn && vis(btn) ? r(btn) : null, open: !!root && !root.hidden, shopOpen: !$('#shop-modal').hidden,
        ow: document.documentElement.scrollWidth, vw: innerWidth, vh: innerHeight, toast: $('#toast') ? $('#toast').innerText : '' };
      if (!root || root.hidden) return out;
      const box = root.querySelector('.bdt-box'), ok = root.querySelector('.bdt-ok'), later = root.querySelector('.bdt-later');
      const rows = [...root.querySelectorAll('.bdt-row')].map((li) => ({ name: li.querySelector('.bdt-name').textContent, why: li.querySelector('.bdt-why').textContent,
        price: Number(li.querySelector('.bdt-price').textContent.replace(/[^0-9]/g, '')), on: li.querySelector('input').checked, off: li.classList.contains('off'), h: r(li.querySelector('.bdt-pick')).h, ico: (() => { const i = li.querySelector('.bdt-ico .slot-icon'); return i ? Math.round(i.getBoundingClientRect().width) : 0; })() }));
      const cx = box.getBoundingClientRect(); const at = document.elementFromPoint(cx.left + cx.width / 2, cx.top + 20);
      return { ...out, box: r(box), rows, sum: root.querySelector('.bdt-sum').hidden ? '' : root.querySelector('.bdt-sum').textContent,
        ok: ok.hidden ? null : { ...r(ok), disabled: ok.disabled, text: ok.textContent }, later: { ...r(later), text: later.textContent },
        empty: root.querySelector('.bdt-empty').hidden ? '' : root.querySelector('.bdt-empty').textContent, onTop: !!at && !!at.closest('.bdt-box'),
        focusIn: box.contains(document.activeElement), focusNav: document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.nav || '' : '' };
    })()`);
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
  const openSheet = async () => {
    await tap("#shop-surplus");
    for (let k = 0; k < 60; k++) {
      await sleep(150);
      if ((await sheet()).open) break;
    }
    await sleep(200);
  };

  let st;
  for (const f of FRAMES.filter((x) => !ONLY || x.id === ONLY)) {
    console.log(`--- Bán đồ thừa ở ${f.w}x${f.h} (${f.id}), Kim Đan, mặc hac_ho_kiem ---`);
    await open("skills=mock&n=2&realm=3", f.w, f.h, f.mobile);
    await seed(BAG);
    await openShopSell();
    st = await sheet();
    check(
      st.shopOpen && st.bar && st.btn && st.btn.h >= 48,
      `tab Bán có nút "Bán đồ thừa" cao ${st.btn?.h} px (>= 48), hiện trong cửa hàng`,
    );
    await openSheet();
    st = await sheet();
    if (!st.open) {
      // không mở được tấm: các ca sau vô nghĩa, sang khung kế (không ném lỗi che mất chỗ đỏ đầu tiên)
      check(false, "bấm nút: tấm Bán đồ thừa không mở");
      continue;
    }
    check(
      st.open && st.onTop && st.focusIn,
      `bấm nút: mở tấm, nổi TRÊN cửa hàng, focus vào trong tấm (chạm thứ 2 sau khi mở cửa hàng)`,
    );
    const names = st.rows.map((r) => r.name).join(" | ");
    check(
      st.rows.length === 3 && /Lang Nha|Lang nha|Sói|Kiếm/i.test(st.rows[0].name),
      `ba món thừa: ${names}`,
    );
    check(
      st.rows.some((r) => /Giữ 12, dư 18/.test(r.why)) &&
        st.rows.some((r) => /Giữ 10, dư 4/.test(r.why)) &&
        st.rows.some((r) => /Kém hơn đồ đang mặc/.test(r.why)),
      `lý do từng món: ${st.rows.map((r) => r.why).join(" | ")}`,
    );
    check(
      !st.rows.some((r) => /Đan|đan/.test(r.name)),
      "đan dược KHÔNG nằm trong danh sách dù có 20 viên",
    );
    const total = st.rows.reduce((n, r) => n + r.price, 0);
    check(
      st.rows.every((r) => r.on && !r.off) &&
        st.sum === `Bán 3 món, nhận +${total.toLocaleString("vi-VN")} Linh thạch.`,
      `chọn sẵn hết, tổng "${st.sum}" khớp cộng giá các hàng (${total})`,
    );
    check(
      st.ok &&
        st.ok.h >= 48 &&
        st.later.h >= 48 &&
        st.rows.every((r) => r.h >= 56) &&
        st.box.b <= st.vh &&
        st.box.t >= 0 &&
        st.box.r <= st.vw &&
        st.ow <= st.vw + 1,
      `đích chạm đủ lớn (nút ${st.ok?.h} px, hàng thấp nhất ${Math.min(...st.rows.map((r) => r.h))} px), tấm trong khung, không tràn ngang (${st.ow}/${st.vw})`,
    );
    check(
      st.rows.every((r) => r.ico >= 30),
      `mỗi hàng có biểu tượng món có kích thước thật (${st.rows.map((r) => r.ico).join(" / ")} px; <i> inline thì 0)`,
    );
    await shot(`ban-do-thua-${f.id}`);

    // bỏ chọn món đầu bằng chạm thật vào hàng: tổng đổi, hàng nhạt, focus giữ
    await evalJs(
      "document.querySelector('.bdt-row input').scrollIntoView({ block: 'nearest' }); 1",
    );
    await tap(".bdt-row .bdt-pick");
    st = await sheet();
    const left = st.rows.filter((r) => r.on).reduce((n, r) => n + r.price, 0);
    check(
      !st.rows[0].on &&
        st.rows[0].off &&
        st.sum === `Bán 2 món, nhận +${left.toLocaleString("vi-VN")} Linh thạch.`,
      `bỏ chọn món đầu: hàng nhạt, tổng "${st.sum}"`,
    );

    // bán: chỉ hai món còn chọn, mỗi món một tin sell cách nhau >= 120 ms, đúng ô + số lượng
    await evalJs("window.__sent.length = 0; 1");
    await tap(".bdt-ok");
    await sleep(900);
    st = await sheet();
    const sent = await sentLog();
    check(!st.open && st.shopOpen, "bấm Bán: tấm đóng, cửa hàng vẫn mở");
    check(
      sent.length === 2 &&
        sent.every((m) => m.d.npcId === "duoc_su") &&
        JSON.stringify(sent.map((m) => [m.d.slot, m.d.qty])) ===
          JSON.stringify([
            [1, 18],
            [2, 4],
          ]),
      `gửi đúng hai tin sell (ô, số lượng): ${JSON.stringify(sent.map((m) => [m.d.slot, m.d.qty]))}; KHÔNG có món đã bỏ chọn (ô 0)`,
    );
    check(
      sent.length === 2 && sent[1].at - sent[0].at >= 120,
      `hai tin cách nhau ${sent[1] ? sent[1].at - sent[0].at : -1} ms (>= 120, dưới mức 8 tin / giây)`,
    );

    // túi đổi giữa chừng: mở tấm, rồi bớt lông thỏ còn 8 (< số sẽ bán 18): món đó bị bỏ qua, các món còn lại vẫn bán
    await seed(BAG);
    await openShopSell();
    await openSheet();
    await seed([
      ["lang_nha_kiem", 1],
      ["long_tho", 8],
      ["nanh_soi", 14],
    ]).catch(() => {});
    await evalJs("window.__sent.length = 0; 1");
    st = await sheet();
    await tap(".bdt-ok");
    await sleep(900);
    const sent2 = await sentLog();
    st = await sheet();
    check(
      sent2.length === 2 && !sent2.some((m) => m.d.qty === 18) && /Bỏ qua 1 món/.test(st.toast),
      `túi vừa đổi: bỏ qua món lông thỏ, vẫn bán ${sent2.length} món còn lại, báo "${st.toast.trim().slice(0, 70)}"`,
    );

    // món khoá không được chọn; túi không có đồ thừa thì báo rõ, không có nút Bán
    await seed(BAG, ["long_tho"]);
    await openShopSell();
    await openSheet();
    st = await sheet();
    check(
      st.rows.length === 2 && !st.rows.some((r) => /Lông|lông/.test(r.name)),
      `lông thỏ đang khoá: không có trong danh sách (${st.rows.map((r) => r.name).join(" | ")})`,
    );
    await escape();
    await seed([
      ["hoi_huyet_dan", 20],
      ["long_tho", 5],
    ]);
    await openShopSell();
    await openSheet();
    st = await sheet();
    check(
      st.open &&
        st.rows.length === 0 &&
        /không có đồ thừa/i.test(st.empty) &&
        st.ok === null &&
        st.later.text === "Đóng",
      "không có đồ thừa: báo rõ lý do, không có nút Bán, nút đổi thành Đóng",
    );
    await shot(`ban-do-thua-trong-${f.id}`);

    // Esc: đóng tấm TRƯỚC, cửa hàng còn; Esc lần nữa đóng cửa hàng
    await escape();
    st = await sheet();
    check(!st.open && st.shopOpen, "Esc lần 1: đóng tấm, cửa hàng còn mở");
    await escape();
    check(!(await sheet()).shopOpen, "Esc lần 2: đóng cửa hàng");

    // đóng cửa hàng bằng mã khi tấm đang mở: tấm đóng theo
    await seed(BAG);
    await openShopSell();
    await openSheet();
    await evalJs("window.__ui.closeAllModals(); 1");
    await sleep(300);
    st = await sheet();
    check(!st.open && !st.shopOpen, "đóng cửa hàng khi tấm đang mở: tấm đóng theo");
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
