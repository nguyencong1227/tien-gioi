/* global console, setTimeout */
/**
 * Chụp GIAO DIỆN (HUD DOM + các bảng) trong Chrome thật để so trước / sau khi làm đẹp (#1830, 2D-6). Không cần server (`?duel=mock&debug=1`, phục vụ `client/dist` tĩnh).
 * Ba khung: máy tính 1280x720 (DPR 1, chuột: cờ `--blink-settings` cho `pointer: fine` + `hover`), điện thoại 390x844 và 320x568 (DPR 2, giả lập CHẠM bật trước khi nạp
 * trang để `data-input` ra `touch`). Kịch bản in và KIỂM môi trường của từng khung (`data-input`, `pointer: fine`): sai khung thì đỏ.
 * Mỗi khung chụp HUD rồi lần lượt mở từng bảng bằng `window.__ui.toggle<Tên>(true)` (trên điện thoại bảng là tấm trượt đáy màn, khác hộp giữa màn của máy tính).
 * `--query "&gd=tulam" --ten -tulam`: chụp bản tự làm (thêm tham số URL, hậu tố tên tệp); mỗi lượt ghi `gd-<khung>-hop<hậu tố>.json` = hộp (x, y, rộng, cao) của ba thanh
 * chỉ số và hai cột HUD để so bố cục trước / sau.
 *
 * Chạy: npm run build -w client && node client/scripts/quay-giao-dien.mjs --out <thư mục> [--bang Inventory,CharModal] [--id outdated-modal] [--js "…"] [--re ".inv-slot:nth-child(3)"] [--query "&gd=tulam"] [--ten -tulam]
 */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { Buffer } from "node:buffer";
import { fileURLToPath } from "node:url";
import WebSocket from "ws";
import { freePort } from "./free-port.mjs";
import { launchChrome } from "./chrome-launch.mjs";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const DIST = path.join(REPO, "client/dist");
const argOf = (name, dflt) => {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : dflt;
};
const OUT = argOf("--out", "");
if (!OUT) throw new Error("Thiếu --out <thư mục>");
if (!fs.existsSync(path.join(DIST, "index.html")))
  throw new Error("Chưa có client/dist: chạy `npm run build -w client` trước.");
fs.mkdirSync(OUT, { recursive: true });

const MIMES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
};
const server = http.createServer((req, res) => {
  const p = (req.url || "/").split("?")[0];
  let f = path.join(DIST, p === "/" ? "index.html" : p.replace(/^\//, ""));
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.setHeader("Content-Type", MIMES[path.extname(f)] || "application/octet-stream");
  res.setHeader("Cache-Control", "no-cache");
  fs.createReadStream(f).pipe(res);
});
const port = await freePort();
await new Promise((r) => server.listen(port, "127.0.0.1", r));
const BASE_URL = `http://127.0.0.1:${port}`;
const launched = await launchChrome({
  name: "quay-giao-dien",
  extraArgs: [
    "--window-size=1400,900",
    // Chrome headless báo `pointer: none` / `hover: none`: thiếu cờ này thì bố cục MÁY TÍNH (`@media (pointer: fine)`) không áp (B nêu ở #1908)
    "--blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4",
  ],
});
const cleanup = async () => {
  try {
    await launched?.close();
  } catch {
    // đã đóng
  }
  try {
    server.close();
  } catch {
    // đã đóng
  }
};
for (const sig of ["SIGINT", "SIGTERM"])
  process.on(sig, async () => {
    await cleanup();
    process.exit(130);
  });

let failed = 0;
try {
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
    if (msg.method === "Runtime.exceptionThrown") {
      pageErrors++;
      console.error("  [lỗi trang]", msg.params?.exceptionDetails?.text);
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
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const until = async (predJs, maxWaitMs = 60000) => {
    const t0 = Date.now();
    while (Date.now() - t0 < maxWaitMs) {
      await sleep(150);
      try {
        if (await evalJs(predJs)) return;
      } catch {
        // trang đang nạp
      }
    }
    throw new Error(`Hết hạn chờ (${maxWaitMs} ms): ${predJs}`);
  };
  await send("Runtime.enable");
  await send("Page.enable");
  await send("Page.addScriptToEvaluateOnNewDocument", {
    source: `try {
      localStorage.setItem('tg_newbie_guide_dismissed', '1');
      localStorage.setItem('tg_quality', new URLSearchParams(location.search).get('bac') || 'high');
      localStorage.removeItem('tg_reduced_motion');
    } catch (e) {}`,
  });

  const QUERY = argOf("--query", ""); // vd "&gd=tulam"
  const TEN = argOf("--ten", "");
  // bảng mở bằng `window.__ui.toggle*(true)` (có sẵn với `?debug=1`): chạy được cả trên điện thoại (không bàn phím), nơi bảng là tấm trượt đáy màn
  const PANELS = argOf(
    "--bang",
    "Inventory,CharModal,QuestModal,SkillsModal,SettingsModal,MapModal,SectModal",
  )
    .split(",")
    .filter(Boolean);
  // bảng KHÔNG có hàm `toggle*` (kết thúc bí cảnh / thách đấu, hướng dẫn người mới, bản cũ): mở bằng cách gỡ thuộc tính `hidden` theo id (nội dung có thể trống,
  // đủ để xem khung và nền riêng của bảng); vd `--id dungeon-end-modal,duel-end-modal,newbie-guide-modal,outdated-modal`
  const IDS = argOf("--id", "").split(",").filter(Boolean);
  const JS = argOf("--js", "");
  const RE = argOf("--re", "");
  for (const [ten, w, h, dpr, touch] of [
    ["may-tinh", 1280, 720, 1, false],
    ["dien-thoai", 390, 844, 2, true],
    ["dien-thoai-nho", 320, 568, 2, true],
  ]) {
    await send("Emulation.setDeviceMetricsOverride", {
      width: w,
      height: h,
      deviceScaleFactor: dpr,
      mobile: touch,
    });
    // PHẢI đặt trước khi nạp trang: client chọn bố cục theo `data-input` (chuột / chạm) lúc khởi động
    await send(
      "Emulation.setTouchEmulationEnabled",
      touch ? { enabled: true, maxTouchPoints: 5 } : { enabled: false },
    );
    await send("Page.navigate", { url: `${BASE_URL}/?duel=mock&debug=1${QUERY}` });
    await until(
      "Boolean(window.__scene && window.__scene.me && window.__scene.me() && window.__ui)",
    );
    await sleep(1500);
    // `--js "<biểu thức>"`: chạy trong trang sau khi nạp xong mỗi khung (vd nạp vài món vào túi bằng `window.__ui.onInv(...)` để chụp ô có đồ)
    if (JS) await evalJs(`(() => { ${JS}; return 1; })()`);
    const env = JSON.parse(
      await evalJs(
        `JSON.stringify({ input: document.documentElement.dataset.input, form: document.documentElement.dataset.form, fine: matchMedia('(pointer: fine)').matches, hover: matchMedia('(hover: hover)').matches })`,
      ),
    );
    const envOk = touch ? env.input === "touch" : env.input !== "touch" && env.fine && env.hover;
    console.log(
      `${ten} ${w}x${h}: data-input=${env.input} data-form=${env.form} pointer-fine=${env.fine} hover=${env.hover} ${envOk ? "✓" : "✗ SAI KHUNG"}`,
    );
    if (!envOk) failed++;
    const snap = async () => (await send("Page.captureScreenshot", { format: "png" })).result.data;
    const base = await snap();
    fs.writeFileSync(path.join(OUT, `gd-${ten}-hud${TEN}.png`), Buffer.from(base, "base64"));
    // hộp của ba thanh chỉ số + bảng HUD: so trước / sau công tắc phải trùng từng px (bố cục không đổi)
    const rects = await evalJs(
      `JSON.stringify([...document.querySelectorAll('#hud .bar, #hud .bar i, #hud .bar span, #hud-col-left, #hud-col-right')].map((e) => { const r = e.getBoundingClientRect(); return [e.id || e.className, r.x, r.y, r.width, r.height].join(' '); }))`,
    );
    fs.writeFileSync(path.join(OUT, `gd-${ten}-hop${TEN}.json`), rects + "\n");
    console.log(`  HUD -> gd-${ten}-hud${TEN}.png (${JSON.parse(rects).length} hộp đã đo)`);
    for (const pn of PANELS) {
      const ok = await evalJs(
        `(() => { const f = window.__ui && window.__ui['toggle${pn}']; if (typeof f !== 'function') return false; f.call(window.__ui, true); return true; })()`,
      );
      if (!ok) {
        failed++;
        console.error(`  ✗ không có __ui.toggle${pn}`);
        continue;
      }
      await sleep(500);
      const file = `gd-${ten}-${pn.replace(/Modal$/, "").toLowerCase()}${TEN}.png`;
      // hộp của bảng đang mở, tiêu đề, nút đóng và mọi con trực tiếp: trước / sau công tắc phải trùng (G2 chỉ đổi hình, không đổi bố cục)
      const pr = await evalJs(
        `JSON.stringify([...document.querySelectorAll('.modal-box:not([hidden]), .modal-box:not([hidden]) > *, .modal-box:not([hidden]) .modal-close, .modal-box:not([hidden]) .inv-slot, .modal-box:not([hidden]) .inv-slot > *')].filter((e) => e.getClientRects().length).map((e) => { const r = e.getBoundingClientRect(); return [e.id || e.className || e.tagName, r.x, r.y, r.width, r.height].join(' '); }))`,
      );
      fs.appendFileSync(path.join(OUT, `gd-${ten}-hop${TEN}.json`), pn + " " + pr + "\n");
      fs.writeFileSync(path.join(OUT, file), Buffer.from(await snap(), "base64"));
      console.log(`  ${pn} -> ${file}`);
      // `--re "<bộ chọn>"` (chỉ khung máy tính): bảng nào đang mở có phần tử khớp thì rê chuột thật lên phần tử ĐẦU TIÊN khớp và chụp thêm một tấm `-re`
      if (!touch && RE) {
        const c = JSON.parse(
          await evalJs(
            `(() => { const b = [...document.querySelectorAll(${JSON.stringify(RE)})].find((e) => e.getClientRects().length); if (!b) return 'null'; const r = b.getBoundingClientRect(); return JSON.stringify([r.x + r.width / 2, r.y + r.height / 2]); })()`,
          ),
        );
        if (c) {
          await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: c[0], y: c[1] });
          await sleep(250);
          fs.writeFileSync(
            path.join(OUT, file.replace(/\.png$/, "-re.png")),
            Buffer.from(await snap(), "base64"),
          );
          console.log(`  ${pn} rê chuột ${RE} -> ${file.replace(/\.png$/, "-re.png")}`);
          await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 5, y: 715 });
          await sleep(150);
        }
      }
      await evalJs(`window.__ui['toggle${pn}'](false)`);
      await sleep(300);
    }
    for (const id of IDS) {
      const ok = await evalJs(
        `(() => { const e = document.getElementById(${JSON.stringify(id)}); if (!e || !e.classList.contains('modal-box')) return false; e.hidden = false; return true; })()`,
      );
      if (!ok) {
        failed++;
        console.error(`  ✗ không có bảng #${id}`);
        continue;
      }
      await sleep(300);
      const file = `gd-${ten}-${id.replace(/-modal$/, "")}${TEN}.png`;
      const pr = await evalJs(
        `JSON.stringify([document.getElementById(${JSON.stringify(id)}), ...document.getElementById(${JSON.stringify(id)}).children].filter((e) => e.getClientRects().length).map((e) => { const r = e.getBoundingClientRect(); return [e.id || e.className || e.tagName, r.x, r.y, r.width, r.height].join(' '); }))`,
      );
      fs.appendFileSync(path.join(OUT, `gd-${ten}-hop${TEN}.json`), id + " " + pr + "\n");
      fs.writeFileSync(path.join(OUT, file), Buffer.from(await snap(), "base64"));
      console.log(`  #${id} -> ${file}`);
      await evalJs(`document.getElementById(${JSON.stringify(id)}).hidden = true`);
      await sleep(200);
    }
  }
  if (pageErrors) {
    failed++;
    console.error(`✗ ${pageErrors} lỗi JS trên trang`);
  }
} finally {
  await cleanup();
}
process.exit(failed ? 1 : 0);
