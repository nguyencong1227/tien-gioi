/* global console, process */
// Kiểm HUD Quyết đấu trên điện thoại ở cả bốn khung (dọc 390x844 / 320x568, NẰM NGANG 844x390 / 568x320): bảng hiện, nằm gọn trong màn HOẶC tự cuộn mà nút Nhận thua (và hộp xác nhận) cuộn tới được.
// Phát hiện (B, quét tràn khung 06/12): ở 568x320 bảng cao 185 px bắt đầu y = 162 nên đáy 347 > 320, nút Nhận thua bị cắt. Chrome thật, giả lập CHẠM; HUD dựng bằng `window.__ui.onDuelState` (cảnh `?duel=mock`).
//   node client/scripts/check-duel-hud-ngang.mjs [--url <client đang chạy sẵn, tuỳ chọn>]
import WebSocket from "ws";
import { resolveClientUrl } from "./client-url.mjs";
import { launchChrome } from "./chrome-launch.mjs";
import { waitUntilTrue } from "./chrome-wait.mjs";

const argOf = (name, dflt) => {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : dflt;
};
const BASE_URL = await resolveClientUrl(argOf("--url", ""));
const FRAMES = JSON.parse(argOf("--frames", "[[390,844],[320,568],[844,390],[568,320]]"));
let failures = 0;
const check = (ok, msg) => {
  console.log(`  ${ok ? "✓" : "✗"} ${msg}`);
  if (!ok) failures++;
};
let launched = null;
try {
  launched = await launchChrome({ name: "duel-hud-ngang", extraArgs: [] });
  const ws = new WebSocket(launched.page.webSocketDebuggerUrl);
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
    source:
      "try{localStorage.setItem('tg_newbie_guide_dismissed','1');localStorage.setItem('tg_quality','high')}catch(e){}",
  });
  // đo "nút `id` tới được": nếu bảng cuộn thì cuộn xuống đáy rồi đo, xong đưa về đầu
  const reach = (id) =>
    J(`(() => {
      const hud = document.getElementById('duel-hud'); const btn = document.getElementById(${JSON.stringify(id)});
      const vis = !btn.hidden && btn.getBoundingClientRect().height > 0;
      hud.scrollTop = hud.scrollHeight;
      const b = btn.getBoundingClientRect(); const r = hud.getBoundingClientRect();
      const out = { vis, scrolls: hud.scrollHeight > hud.clientHeight + 1, top: b.top, bottom: b.bottom, hudTop: r.top, hudBottom: r.bottom, hudH: r.height, vh: innerHeight, hudY: r.top };
      hud.scrollTop = 0; return out;
    })()`);
  // Dòng báo (`#toast p`) phải nằm TRÊN bảng (B 06/12, Dev I thấy ở ?dungeon=fallen): ở điện thoại dọc bảng chiếm cột trái đúng chỗ dòng báo hiện (16 % chiều cao) và có z-index CAO HƠN `#toast`,
  // nên che tới 60-70 % điểm trên các dòng "Túi đồ đã đầy" / lỗi / thưởng. Đo bằng `elementFromPoint` tại các điểm của dòng báo nằm TRONG hộp bảng: không điểm nào được rơi vào bảng. `#toast` có `pointer-events: none` (elementFromPoint bỏ qua nó dù nằm trên) nên BẬT `auto` lúc đo rồi trả lại.
  const toastHiddenByHud = (hudId) =>
    J(`(() => {
      const box = document.getElementById('toast'); box.innerHTML = ''; box.style.pointerEvents = 'auto';
      for (const t of [{ text: 'Túi đồ đã đầy, không nhặt được', tone: 'bad' }, { text: 'Hộ đạo: cộng 15% xác suất đột phá lần kế trong 15 phút', tone: 'good' }, { text: 'Đã nhận nhiệm vụ: Diệt Hôi Lang', tone: 'info' }]) window.__ui.toast(t);
      const hr = document.getElementById(${JSON.stringify(hudId)}).getBoundingClientRect();
      let overlap = 0, hidden = 0;
      for (const p of document.querySelectorAll('#toast p')) {
        const b = p.getBoundingClientRect();
        for (let fx = 0.05; fx <= 0.96; fx += 0.1) for (let fy = 0.3; fy <= 0.71; fy += 0.2) {
          const x = b.x + b.width * fx, y = b.y + b.height * fy;
          if (x < hr.left || x > hr.right || y < hr.top || y > hr.bottom) continue;
          overlap++; const el = document.elementFromPoint(x, y); if (!(el && box.contains(el))) hidden++;
        }
      }
      box.innerHTML = ''; box.style.pointerEvents = '';
      return { overlap, hidden };
    })()`);
  // Click ma (B 06/12; hộp giải tán tông môn từng dính, #1933): nút kích hoạt mở hộp ở `pointerdown` rồi ẨN, hộp THẾ CHỖ ngay dưới ngón, và `click` của cú chạm đó rơi vào phần tử vừa hiện.
  // Hai nút xác nhận phải nằm HẲN dưới đáy nút kích hoạt (không chồng lên vùng nó vừa chiếm): đo ở điện thoại thật thấy khoảng cách chỉ 3-5 px NHỜ nhãn hộp xuống hai dòng, nhãn một dòng là hết an toàn.
  const gapBelowTrigger = (hudId, triggerId, confirmId, yesId, noId) =>
    J(`(() => {
      const hud = document.getElementById(${JSON.stringify(hudId)}); hud.scrollTop = 0;
      const trigger = document.getElementById(${JSON.stringify(triggerId)}); const box = document.getElementById(${JSON.stringify(confirmId)});
      const wasHidden = box.hidden; box.hidden = true; trigger.hidden = false;
      const t = trigger.getBoundingClientRect();
      trigger.hidden = true; box.hidden = false;
      const y = document.getElementById(${JSON.stringify(yesId)}).getBoundingClientRect(); const n = document.getElementById(${JSON.stringify(noId)}).getBoundingClientRect();
      const out = { triggerBottom: t.bottom, yesTop: y.top, noTop: n.top, labelLines: Math.round(document.querySelector('#' + ${JSON.stringify(confirmId)} + ' > span').getBoundingClientRect().height) };
      box.hidden = wasHidden; trigger.hidden = !wasHidden;
      return out;
    })()`);
  for (const [w, h] of FRAMES) {
    console.log(`\n--- điện thoại ${w}x${h} (chạm) ---`);
    await send("Emulation.setDeviceMetricsOverride", {
      width: w,
      height: h,
      deviceScaleFactor: 2,
      mobile: true,
    });
    await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
    await evalJs("window.__isOldPage = true; 0");
    await send("Page.navigate", { url: `${BASE_URL}/?duel=mock&debug=1` });
    const ready = await waitUntilTrue(
      () =>
        evalJs(
          "Boolean(!window.__isOldPage && window.__scene && window.__scene.me && window.__scene.me() && window.__ui)",
        ),
      60000,
      300,
    );
    if (!ready) throw new Error("cảnh duel mock không sẵn sàng sau 60 s");
    await waitUntilTrue(
      () =>
        evalJs(
          `document.fonts.status === "loaded" && Boolean(document.documentElement.dataset.input)`,
        ),
      30000,
      100,
    );
    // Vite lạnh có thể nạp lại trang: bơm trạng thái trận LẶP LẠI tới khi bảng hiện thật
    const shown = await waitUntilTrue(
      async () => {
        try {
          return await evalJs(
            `(() => { if (!window.__ui) return false; window.__ui.onDuelState({ phase: 'fight', opponent: 'Dao Huu Hai Nguyet', startsInMs: 0, endsInMs: 90000 }); const h = document.getElementById('duel-hud'); return Boolean(h) && !h.hidden && h.getBoundingClientRect().height > 0; })()`,
          );
        } catch {
          return false;
        }
      },
      30000,
      400,
    );
    if (!shown) throw new Error("HUD Quyết đấu không hiện sau 30 s");
    const r = await reach("duel-btn-yield");
    check(r.vis, "nút Nhận thua hiện");
    check(
      r.hudBottom <= h + 0.5,
      `bảng nằm gọn trong màn (y ${Math.round(r.hudY)} .. ${Math.round(r.hudBottom)} / cao màn ${h})`,
    );
    check(
      r.bottom <= Math.min(r.vh, r.hudBottom) + 0.5 && r.top >= r.hudTop - 0.5,
      `nút Nhận thua tới được (cuộn trong bảng: ${r.scrolls ? "có" : "không cần"}; đáy nút ${Math.round(r.bottom)} <= ${Math.round(Math.min(r.vh, r.hudBottom))})`,
    );
    // click ma: hai nút xác nhận không chồng lên vùng nút "Đầu Hàng" mà hộp thế chỗ (đo TRƯỚC khi bật hộp thật bên dưới)
    const gapY = await gapBelowTrigger(
      "duel-hud",
      "duel-btn-yield",
      "duel-yield-confirm",
      "duel-btn-yield-yes",
      "duel-btn-yield-no",
    );
    check(
      gapY.yesTop >= gapY.triggerBottom - 0.5 && gapY.noTop >= gapY.triggerBottom - 0.5,
      `hộp nhận thua: nút xác nhận nằm DƯỚI nút Đầu Hàng, không chồng (khoảng cách ${Math.round(Math.min(gapY.yesTop, gapY.noTop) - gapY.triggerBottom)} px, nhãn cao ${gapY.labelLines} px)`,
    );
    const tDuel = await toastHiddenByHud("duel-hud");
    check(
      tDuel.hidden === 0,
      `bảng quyết đấu: dòng báo nằm TRÊN bảng (${tDuel.overlap} điểm mẫu chồng, ${tDuel.hidden} bị bảng che)`,
    );
    // hộp xác nhận nhận thua (thay nút) cũng phải tới được
    await evalJs(
      "document.getElementById('duel-btn-yield').hidden = true; document.getElementById('duel-yield-confirm').hidden = false; 0",
    );
    const c = await reach("duel-btn-yield-yes");
    check(
      c.vis && c.bottom <= Math.min(c.vh, c.hudBottom) + 0.5 && c.top >= c.hudTop - 0.5,
      `nút xác nhận 'Nhận thua' tới được (đáy ${Math.round(c.bottom)} <= ${Math.round(Math.min(c.vh, c.hudBottom))})`,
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
