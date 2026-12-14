/* global console, process */
// Kiểm màn KẾT QUẢ BÍ CẢNH (thắng / thua) và hộp "PHIÊN BẢN ĐÃ CŨ" trên điện thoại ở sáu khung (dọc 390x844 / 320x568, NẰM NGANG 844x390 / 667x375 / 640x360 / 568x320): hộp nằm trong màn và
// MỌI nút hành động nằm TRONG màn ngay khi mở (không phải cuộn), >= 40 px.
// Phát hiện (B, quét tràn khung 06/12): ở 568x320 kết quả Bí cảnh cao hơn màn 146 px, hai nút ở y 330 / 384 > 320 (người chơi thấy phần thưởng mà không thấy nút); hộp bản cũ cắt nút "Tải lại trang"
// còn 20 / 48 px; 844x390 nút "Về Lạc Hà ngay" ở y 384. Chrome thật, giả lập CHẠM; dựng bằng `window.__ui.onDungeonEnd / showClientOutdated` (cảnh `?skills=mock`).
//   node client/scripts/check-modal-ket-thuc-ngang.mjs [--url <client đang chạy sẵn, tuỳ chọn>] [--frames '[[568,320]]']
import WebSocket from "ws";
import { resolveClientUrl } from "./client-url.mjs";
import { launchChrome } from "./chrome-launch.mjs";
import { waitUntilTrue } from "./chrome-wait.mjs";

const argOf = (name, dflt) => {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : dflt;
};
const BASE_URL = await resolveClientUrl(argOf("--url", ""));
const FRAMES = JSON.parse(
  argOf("--frames", "[[390,844],[320,568],[844,390],[667,375],[640,360],[568,320]]"),
);
const CASES = [
  [
    "kết quả Bí cảnh (thắng, có thưởng)",
    "dungeon-end-modal",
    "window.__ui.onDungeonEnd({ result: 'won', reason: 'boss_dead', reward: { coin: 700, items: [{ itemId: 'hoi_huyet_dan', qty: 2 }, { itemId: 'thuong_hoi_linh_dan', qty: 1 }] }, rewardsLeft: 2 })",
  ],
  [
    "kết quả Bí cảnh (thua)",
    "dungeon-end-modal",
    "window.__ui.onDungeonEnd({ result: 'lost', reason: 'timeout', rewardsLeft: 2 })",
  ],
  ["hộp Phiên bản đã cũ", "outdated-modal", "window.__ui.showClientOutdated(99, () => {})"],
];
let failures = 0;
const check = (ok, msg) => {
  console.log(`  ${ok ? "✓" : "✗"} ${msg}`);
  if (!ok) failures++;
};
let launched = null;
try {
  launched = await launchChrome({ name: "modal-ket-thuc-ngang", extraArgs: [] });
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
  for (const [w, h] of FRAMES) {
    console.log(`\n--- điện thoại ${w}x${h} (chạm) ---`);
    await send("Emulation.setDeviceMetricsOverride", {
      width: w,
      height: h,
      deviceScaleFactor: 2,
      mobile: true,
    });
    await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
    for (const [name, boxId, open] of CASES) {
      await evalJs("window.__isOldPage = true; 0");
      await send("Page.navigate", { url: `${BASE_URL}/?skills=mock&n=4&realm=4&debug=1` });
      const ready = await waitUntilTrue(
        () =>
          evalJs(
            "Boolean(!window.__isOldPage && window.__ui && window.__scene && window.__scene.me && window.__scene.me())",
          ),
        60000,
        300,
      );
      if (!ready) throw new Error("cảnh mock không sẵn sàng sau 60 s");
      await waitUntilTrue(
        () =>
          evalJs(
            `document.fonts.status === "loaded" && Boolean(document.documentElement.dataset.input)`,
          ),
        30000,
        100,
      );
      // Vite lạnh có thể nạp lại trang: mở LẶP LẠI tới khi hộp hiện thật
      const shown = await waitUntilTrue(
        async () => {
          try {
            return await evalJs(
              `(() => { if (!window.__ui) return false; ${open}; const b = document.getElementById(${JSON.stringify(boxId)}); return Boolean(b) && !b.hidden && b.getBoundingClientRect().height > 0; })()`,
            );
          } catch {
            return false;
          }
        },
        30000,
        400,
      );
      if (!shown) throw new Error(`${name}: hộp không hiện sau 30 s`);
      const m = await J(`(() => {
        const b = document.getElementById(${JSON.stringify(boxId)}); b.scrollTop = 0; const r = b.getBoundingClientRect();
        const btns = [...b.querySelectorAll('button')].filter((x) => !x.hidden && x.getBoundingClientRect().height > 0).map((x) => { const q = x.getBoundingClientRect(); return { t: (x.id || x.textContent || '').trim().slice(0, 18), top: q.top, bottom: q.bottom, left: q.left, right: q.right, h: q.height }; });
        return { top: r.top, bottom: r.bottom, vh: innerHeight, vw: innerWidth, btns };
      })()`);
      check(
        m.top >= -0.5 && m.bottom <= m.vh + 0.5,
        `${name}: hộp nằm trong màn (y ${Math.round(m.top)} .. ${Math.round(m.bottom)} / cao màn ${h})`,
      );
      const bad = m.btns.filter(
        (b) =>
          b.top < -0.5 ||
          b.bottom > m.vh + 0.5 ||
          b.left < -0.5 ||
          b.right > m.vw + 0.5 ||
          b.h < 39.5,
      );
      check(
        m.btns.length >= 1 && bad.length === 0,
        `${name}: ${m.btns.length} nút thấy NGAY khi mở, >= 40 px (${m.btns.map((b) => `${b.t} y${Math.round(b.top)}..${Math.round(b.bottom)}`).join(" | ")})`,
      );
    }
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
