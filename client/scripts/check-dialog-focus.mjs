/* global console, process, setTimeout, Buffer */
// Kiểm VÒNG TIÊU ĐIỂM bàn phím của nút lựa chọn ở hộp thoại NPC (`.dlg-opt-btn:focus-visible`) có nằm TRỌN trong vùng cuộn `.dlg-scroll` không (B, 06/12; I thấy vòng bị cắt ở ảnh G6 mẫu 2).
// Lỗi cũ: `outline: 2px; outline-offset: 2px` nhô ra 4 px quanh nút mà nút đầy bề ngang `.dlg-scroll` (`overflow-y: auto`, không đệm), nên hai cạnh bên (và cạnh trên / dưới ở nút đầu / cuối) bị cắt.
// Chrome thật, chuột giả lập (con trỏ mịn: luật `:focus-visible` chỉ áp ở `(pointer: fine) and (min-width: 641px)`), Tab THẬT qua `Input.dispatchKeyEvent`; hộp dựng bằng `window.__ui.onDialog` (cảnh `?skills=mock`).
//   node client/scripts/check-dialog-focus.mjs [--url <client đang chạy sẵn, tuỳ chọn>] [--frames '[[1280,720],[1024,500]]'] [--shots <thư mục ảnh>]
import fs from "node:fs";
import path from "node:path";
import WebSocket from "ws";
import { resolveClientUrl } from "./client-url.mjs";
import { launchChrome } from "./chrome-launch.mjs";
import { waitUntilTrue } from "./chrome-wait.mjs";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const argOf = (name, dflt) => {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : dflt;
};
const BASE_URL = await resolveClientUrl(argOf("--url", ""));
const SHOTS = argOf("--shots", "");
const FRAMES = JSON.parse(argOf("--frames", "[[1280,720],[1024,500],[844,390]]"));
const MOUSE_FLAGS = [
  "--blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4",
];
const LONG =
  "Đạo hữu tới đúng lúc. Bầy Hôi Lang ngoài bìa rừng dạo này hung hăng lắm, dân trong trấn không dám ra đồng.";
const DIALOG = (long) => ({
  npcId: "truong_tran",
  lines: long
    ? Array.from({ length: 9 }, () => LONG)
    : [LONG, "Nếu đạo hữu giúp được, trấn này sẽ không quên ơn."],
  options: [
    { label: "Nhận nhiệm vụ: Nhập thế", action: { kind: "accept", questId: "nhap_the" } },
    { label: "Xem hàng", action: { kind: "shop" } },
    { label: "Đổi 5 Lang Nha lấy Hồi Khí Đan", action: { kind: "close" } },
    { label: "Cáo từ", action: { kind: "close" } },
  ],
});
let failures = 0;
const check = (ok, msg) => {
  console.log(`  ${ok ? "✓" : "✗"} ${msg}`);
  if (!ok) failures++;
};
let launched = null;
try {
  launched = await launchChrome({ name: "dialog-focus", extraArgs: MOUSE_FLAGS });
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
  const tab = async () => {
    for (const type of ["rawKeyDown", "keyUp"])
      await send("Input.dispatchKeyEvent", {
        type,
        key: "Tab",
        code: "Tab",
        windowsVirtualKeyCode: 9,
        nativeVirtualKeyCode: 9,
      });
    await sleep(80);
  };
  // quầng vẽ ra (outline) so với vùng cuộn: quầng = hộp viền của nút nở thêm (outline-offset + outline-width) về mỗi phía
  const ringProbe = () =>
    J(`(() => {
      const el = document.activeElement;
      if (!el || !el.classList.contains('dlg-opt-btn')) return { onOpt: false, id: el ? (el.id || el.className || el.tagName) : null };
      const cs = getComputedStyle(el); const r = el.getBoundingClientRect(); const s = document.querySelector('#dialog-modal .dlg-scroll').getBoundingClientRect();
      const off = parseFloat(cs.outlineOffset) || 0; const w = cs.outlineStyle === 'none' ? 0 : parseFloat(cs.outlineWidth) || 0; const g = off + w;
      return { onOpt: true, label: el.textContent.trim().slice(0, 24), fv: el.matches(':focus-visible'), style: cs.outlineStyle, w, off,
        ring: { l: r.left - g, t: r.top - g, r: r.right + g, b: r.bottom + g }, scroll: { l: s.left, t: s.top, r: s.right, b: s.bottom },
        scrollable: document.querySelector('#dialog-modal .dlg-scroll').scrollHeight > document.querySelector('#dialog-modal .dlg-scroll').clientHeight + 1 };
    })()`);
  for (const [w, h] of FRAMES) {
    for (const long of [false, true]) {
      console.log(
        `\n--- ${w}x${h} (chuột + Tab thật), lời thoại ${long ? "DÀI (cuộn)" : "ngắn"} ---`,
      );
      await send("Emulation.setDeviceMetricsOverride", {
        width: w,
        height: h,
        deviceScaleFactor: 1,
        mobile: false,
      });
      await evalJs("window.__isOldPage = true; 0");
      await sleep(300);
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
      await evalJs(`window.__ui.onDialog(${JSON.stringify(DIALOG(long))}); 1`);
      await sleep(500);
      // hiện hết chữ (bỏ máy gõ chữ) rồi Tab tới từng nút lựa chọn
      await evalJs(
        `document.getElementById("dlg-body").dispatchEvent(new Event("pointerdown")); 1`,
      );
      await sleep(300);
      const seen = new Map();
      for (let i = 0; i < 14 && seen.size < 3; i++) {
        await tab();
        const p = await ringProbe();
        if (p.onOpt && !seen.has(p.label)) seen.set(p.label, p);
      }
      const probes = [...seen.values()];
      check(
        probes.length >= 3,
        `Tab thật tới được ít nhất ba nút lựa chọn (${probes.length}: ${probes.map((p) => p.label).join(" | ")})`,
      );
      for (const p of probes) {
        check(
          p.fv && p.style !== "none" && p.w >= 2,
          `"${p.label}": có vòng tiêu điểm (focus-visible ${p.fv}, ${p.style} ${p.w}px, cách ${p.off}px)`,
        );
        const e = {
          l: p.ring.l - p.scroll.l,
          t: p.ring.t - p.scroll.t,
          r: p.scroll.r - p.ring.r,
          b: p.scroll.b - p.ring.b,
        };
        check(
          Math.min(e.l, e.t, e.r, e.b) >= -0.5,
          `"${p.label}": vòng nằm TRỌN trong vùng cuộn (lề trái ${e.l.toFixed(1)}, trên ${e.t.toFixed(1)}, phải ${e.r.toFixed(1)}, dưới ${e.b.toFixed(1)} px)`,
        );
      }
      if (SHOTS) {
        const png = await send("Page.captureScreenshot", { format: "png" });
        fs.mkdirSync(SHOTS, { recursive: true });
        fs.writeFileSync(
          path.join(SHOTS, `dialog-focus-${w}x${h}${long ? "-dai" : ""}.png`),
          Buffer.from(png.result.data, "base64"),
        );
      }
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
