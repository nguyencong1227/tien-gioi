/* global console, process */
// Kiểm HỘP LỜI MỜI (bí cảnh / thách đấu / tông môn / tổ đội) trên điện thoại ở cả bốn khung (dọc 390x844 / 320x568, NẰM NGANG 844x390 / 568x320): hộp nằm gọn trong màn (hoặc tự cuộn)
// và MỌI nút trong hộp (Vào / Nhận / Từ chối...) nằm trong màn, >= 40 px.
// Phát hiện (B, quét tràn khung 06/12): hộp neo ĐÁY cách mép dưới 195 px, nhưng ở nằm ngang thấp hộp cao ~210 px nên đỉnh lọt khỏi màn (844x390: -27; 568x320: -97 / -39 / -37), mất tiêu đề + người mời.
// Chrome thật, giả lập CHẠM; hộp dựng bằng `window.__ui.onDungeonInvite / onDuelInvited / onSectInvited / onPartyInvited` (cảnh `?skills=mock`).
//   node client/scripts/check-moi-nam-ngang.mjs [--url <client đang chạy sẵn, tuỳ chọn>] [--frames '[[844,390]]']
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
const INVITES = [
  [
    "bí cảnh",
    "dungeon-invite-box",
    "window.__ui.onDungeonInvite({ runId: 'r1', dungeonId: 'linh_hu', from: 'Dao Huu Hai Nguyet', expiresInMs: 60000, rewardsLeft: 3 })",
  ],
  [
    "thách đấu",
    "duel-invite-box",
    "window.__ui.onDuelInvited({ from: 'Dao Huu Hai Nguyet', ttlMs: 30000 })",
  ],
  [
    "tông môn",
    "sect-invite-box",
    "window.__ui.onSectInvited({ from: 'Dao Huu Hai Nguyet', sect: 'Thanh Van Tong', tag: 'TVT', ttlMs: 30000 })",
  ],
  [
    "tổ đội",
    "party-invite-box",
    "window.__ui.onPartyInvited({ from: 'Dao Huu Hai Nguyet', ttlMs: 30000 })",
  ],
];
let failures = 0;
const check = (ok, msg) => {
  console.log(`  ${ok ? "✓" : "✗"} ${msg}`);
  if (!ok) failures++;
};
let launched = null;
try {
  launched = await launchChrome({ name: "moi-nam-ngang", extraArgs: [] });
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
    for (const [name, boxId, open] of INVITES) {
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
      // Vite lạnh có thể nạp lại trang: bơm lời mời LẶP LẠI tới khi hộp hiện thật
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
      if (!shown) throw new Error(`hộp mời ${name} không hiện sau 30 s`);
      const m = await J(`(() => {
        const b = document.getElementById(${JSON.stringify(boxId)}); const r = b.getBoundingClientRect();
        const btns = [...b.querySelectorAll('button')].filter((x) => !x.hidden && x.getBoundingClientRect().height > 0);
        const out = btns.map((x) => { const q = x.getBoundingClientRect(); return { t: (x.textContent || '').trim().slice(0, 14), top: q.top, bottom: q.bottom, left: q.left, right: q.right, w: q.width, h: q.height }; });
        return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, vh: innerHeight, vw: innerWidth, btns: out };
      })()`);
      check(
        m.top >= -0.5 && m.bottom <= m.vh + 0.5 && m.left >= -0.5 && m.right <= m.vw + 0.5,
        `hộp mời ${name} nằm gọn trong màn (y ${Math.round(m.top)} .. ${Math.round(m.bottom)} / cao màn ${h})`,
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
        m.btns.length >= 2 && bad.length === 0,
        `  ${m.btns.length} nút (${m.btns.map((b) => b.t).join(" / ")}) trong màn và >= 40 px${bad.length ? `; LỖI: ${bad.map((b) => `${b.t} [${Math.round(b.top)}..${Math.round(b.bottom)}] ${Math.round(b.h)}px`).join(", ")}` : ""}`,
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
