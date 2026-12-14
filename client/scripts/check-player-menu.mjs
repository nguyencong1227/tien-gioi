/* global console, process */
// Kiểm TÊN trong đầu MENU NGƯỜI CHƠI (`#pm-name`, mở khi bấm vào người chơi khác): tên dài (<= 20 ký tự, giới hạn đạo hiệu) hiện ĐỦ ở mọi khung (B, quét tên bị cắt 07/12).
// Lỗi cũ: `#pm-name { max-width: 140px }` cắt "Bạch Vân Kiếm Tôn Gi..." ở MỌI khung (tên 20 ký tự rộng ~152 px) dù hộp rộng 240 px còn ~176 px cho tên (trừ nút đóng 44 px). Nay tên co theo chỗ còn lại.
// Chrome thật (Vite của cây này, không cần máy chủ, `?skills=mock&n=4&realm=4&debug=1`), `window.__ui.openPlayerMenu` mở menu; mỗi khung đo MỘT lệnh trong trang:
//  - tên 12 ký tự và 20 ký tự hiện đủ (`scrollWidth <= clientWidth + 1`, không "..."); nút đóng nằm trong hộp, không đè tên; hộp nằm trong màn hình theo chiều ngang.
// Khung: 568x320 / 390x844 / 360x640 / 320x568 (điện thoại, chạm) và 1280x720 (máy tính).
//   node client/scripts/check-player-menu.mjs [--url <client đang chạy sẵn, tuỳ chọn>] [--frames '[[568,320,true]]']
import WebSocket from "ws";
import { resolveClientUrl } from "./client-url.mjs";
import { launchChrome } from "./chrome-launch.mjs";
import { waitUntilTrue } from "./chrome-wait.mjs";

const argOf = (name, dflt) => {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : dflt;
};
const BASE_URL = await resolveClientUrl(argOf("--url", ""));
// [rộng, cao, chạm (điện thoại)]
const FRAMES = JSON.parse(
  argOf(
    "--frames",
    "[[568,320,true],[390,844,true],[360,640,true],[320,568,true],[1280,720,false]]",
  ),
);
const NAMES = ["Đồng Đạo Hữu", "Bạch Vân Kiếm Tôn Gi"]; // 12 và 20 ký tự (đạo hiệu tối đa 20)
let failures = 0;
const check = (ok, msg) => {
  console.log(`  ${ok ? "✓" : "✗"} ${msg}`);
  if (!ok) failures++;
};
let launched = null;
try {
  launched = await launchChrome({ name: "player-menu", extraArgs: [] });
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
  for (const [w, h, touch] of FRAMES) {
    console.log(`\n--- ${touch ? "điện thoại (chạm)" : "máy tính"} ${w}x${h} ---`);
    await send("Emulation.setDeviceMetricsOverride", {
      width: w,
      height: h,
      deviceScaleFactor: touch ? 2 : 1,
      mobile: touch,
    });
    await send("Emulation.setTouchEmulationEnabled", { enabled: touch, maxTouchPoints: 5 });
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
    for (const name of NAMES) {
      // mở menu và đo trong MỘT lệnh
      const m = await J(`(() => {
        window.__ui.openPlayerMenu(${JSON.stringify(name)}, 2, 1, Math.round(innerWidth / 2), Math.round(innerHeight / 2));
        const nm = document.getElementById("pm-name"), cl = document.getElementById("pm-close");
        const box = nm.closest('[role="dialog"]');
        const br = box.getBoundingClientRect(), nr = nm.getBoundingClientRect(), cr = cl.getBoundingClientRect();
        return {
          open: !box.hidden && br.width > 0, text: nm.textContent,
          nameW: Math.round(nm.clientWidth), nameFull: Math.round(nm.scrollWidth), cut: nm.scrollWidth > nm.clientWidth + 1,
          closeOut: cr.left < br.left - 0.5 || cr.right > br.right + 0.5, overlap: nr.right > cr.left + 0.5,
          boxOut: br.left < -0.5 || br.right > innerWidth + 0.5, boxW: Math.round(br.width), vw: innerWidth,
        };
      })()`);
      check(m.open && m.text === name, `menu người chơi mở cho "${name}" (${m.text})`);
      check(!m.boxOut, `hộp nằm trong chiều ngang màn hình (rộng ${m.boxW} / ${m.vw})`);
      check(!m.cut, `tên ${name.length} ký tự hiện ĐỦ, không "...": ${m.nameW} / ${m.nameFull} px`);
      check(!m.closeOut && !m.overlap, "nút đóng nằm trong hộp và không đè tên");
      await evalJs(
        `document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); 1`,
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
