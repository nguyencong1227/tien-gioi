/* global console, setTimeout */
/**
 * Chụp GIAO DIỆN (HUD DOM + các bảng) trong Chrome thật để so trước / sau khi làm đẹp (#1830, 2D-6). Không cần server (`?duel=mock&debug=1`, phục vụ `client/dist` tĩnh).
 * Ba khung: máy tính 1280x720 (DPR 1, chuột: cờ `--blink-settings` cho `pointer: fine` + `hover`), điện thoại 390x844 và 320x568 (DPR 2, giả lập CHẠM bật trước khi nạp
 * trang để `data-input` ra `touch`). Kịch bản in và KIỂM môi trường của từng khung (`data-input`, `pointer: fine`): sai khung thì đỏ.
 * Mỗi khung chụp HUD rồi lần lượt mở từng bảng bằng `window.__ui.toggle<Tên>(true)` (trên điện thoại bảng là tấm trượt đáy màn, khác hộp giữa màn của máy tính).
 * `--query "&gd=cu" --ten -cu`: chụp bản CŨ (thêm tham số URL, hậu tố tên tệp; bản tự làm là MẶC ĐỊNH từ mục 90 nên không cần tham số, bản trước lô đó là `&gd=cu`); mỗi lượt ghi `gd-<khung>-hop<hậu tố>.json` = hộp (x, y, rộng, cao) của ba thanh
 * chỉ số và hai cột HUD để so bố cục trước / sau.
 *
 * Chạy: npm run build -w client && node client/scripts/quay-giao-dien.mjs --out <thư mục> [--bang Inventory,CharModal] [--id outdated-modal] [--js "…"] [--re ".inv-slot:nth-child(3)"] [--trang-thai "#btn-settings"] [--do-mo] [--query "&gd=tulam"] [--ten -tulam]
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

  const QUERY = argOf("--query", ""); // vd "&gd=cu" (bản cũ)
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
  const STATES = argOf("--trang-thai", "").split(",").filter(Boolean);
  const DO_MO = process.argv.includes("--do-mo");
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
    // hộp của ba thanh chỉ số + bảng HUD + ô đan dược + nút menu + bốn nút tròn (ba nhóm sau để `giao-dien/chup-ui.mjs` cắt ảnh trang duyệt): so trước / sau công tắc phải trùng từng px (bố cục không đổi)
    const rects = await evalJs(
      `JSON.stringify([...document.querySelectorAll('#hud .bar, #hud .bar i, #hud .bar span, #hud-col-left, #hud-col-right, .hud-chip, .hud-chip b, #btn-settings, .chat-toggle, .chat-caret, #quickbar .qslot, .hud-btn, #sk-break, #sk-med, #sk-sword, #sk-slash')].map((e) => { const r = e.getBoundingClientRect(); return [e.id || e.className, r.x, r.y, r.width, r.height].join(' '); }))`,
    );
    fs.writeFileSync(path.join(OUT, `gd-${ten}-hop${TEN}.json`), rects + "\n");
    console.log(`  HUD -> gd-${ten}-hud${TEN}.png (${JSON.parse(rects).length} hộp đã đo)`);
    // `--do-mo` (chỉ khung máy tính, chạy TRƯỚC `--trang-thai`): chờ khung truyền âm tự MỜ (`#chat.idle`, ~6 s không dùng) trên cảnh thật của game rồi đo trên ảnh
    // chụp tương phản WCAG giữa điểm SÁNG NHẤT của ký hiệu nút truyền âm và nền của nút quanh nó (trung vị). Ghi `gd-<khung>-mo<hậu tố>.json`; lượt có `--ten`
    // mà thư mục đã có số của lượt cờ tắt thì ĐỎ nếu thấp hơn (bản tự làm không được chìm hơn bản đang dùng: nét vàng rỗng từng chỉ còn ~1,9 so với 2,85).
    if (!touch && DO_MO) {
      await until("document.getElementById('chat').classList.contains('idle')", 15000);
      // bản tự làm mờ ít hơn (lát 11: 0.66 = mức thấp nhất cho chữ tin nhắn đạt 4,5:1 trên cỏ sáng); bản đang dùng 0.4
      const MO = (await evalJs("document.documentElement.classList.contains('gd-tulam')"))
        ? "0.66"
        : "0.4";
      await until(`getComputedStyle(document.getElementById('chat')).opacity === '${MO}'`, 5000);
      await sleep(300);
      const shot = await snap();
      const mo = JSON.parse(
        await evalJs(`new Promise((resolve) => {
          const btn = document.getElementById('chat-toggle');
          const rb = btn.getBoundingClientRect();
          const ico = [...btn.firstElementChild.children].find((e) => e.getClientRects().length) || btn.firstElementChild;
          const ri = ico.getBoundingClientRect();
          const rc = btn.querySelector('.chat-caret').getBoundingClientRect();
          const img = new Image();
          img.onload = () => {
            const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
            const x = c.getContext('2d'); x.drawImage(img, 0, 0);
            const k = img.width / window.innerWidth;
            const lum = (d, i) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(d[i]) + 0.7152 * f(d[i + 1]) + 0.0722 * f(d[i + 2]); };
            const inside = (r, px, py) => px >= r.left && px < r.right && py >= r.top && py < r.bottom;
            let max = 0; const bg = [];
            for (let py = Math.ceil(rb.top); py < Math.floor(rb.bottom); py++)
              for (let px = Math.ceil(rb.left); px < Math.floor(rb.right); px++) {
                const d = x.getImageData(Math.round(px * k), Math.round(py * k), 1, 1).data;
                const l = lum(d, 0);
                if (inside(ri, px, py)) max = Math.max(max, l);
                else if (!inside(rc, px, py)) bg.push(l);
              }
            bg.sort((a, b) => a - b);
            const med = bg[bg.length >> 1];
            resolve(JSON.stringify({ opacity: getComputedStyle(document.getElementById('chat')).opacity, kyHieu: [ri.width, ri.height], sangNhat: max, nen: med, tuongPhan: (max + 0.05) / (med + 0.05) }));
          };
          img.src = 'data:image/png;base64,${shot}';
        })`),
      );
      fs.writeFileSync(path.join(OUT, `gd-${ten}-mo${TEN}.png`), Buffer.from(shot, "base64"));
      fs.writeFileSync(path.join(OUT, `gd-${ten}-mo${TEN}.json`), JSON.stringify(mo) + "\n");
      const basePath = path.join(OUT, `gd-${ten}-mo.json`);
      const base =
        TEN && fs.existsSync(basePath) ? JSON.parse(fs.readFileSync(basePath, "utf8")) : null;
      const ok = mo.opacity === MO && (!base || mo.tuongPhan >= base.tuongPhan - 0.01);
      console.log(
        `  truyền âm lúc mờ (opacity ${mo.opacity}): tương phản ${mo.tuongPhan.toFixed(2)}${base ? ` (cờ tắt ${base.tuongPhan.toFixed(2)})` : ""} ${ok ? "✓" : "✗ CHÌM HƠN bản đang dùng"}`,
      );
      if (!ok) failed++;
      // đánh thức khung truyền âm lại cho các bước sau
      await evalJs(
        `document.getElementById('chat').dispatchEvent(new MouseEvent('mouseenter', { bubbles: true })), document.getElementById('chat').classList.remove('idle')`,
      );
      await sleep(300);
    }
    // `--trang-thai "#btn-settings,#chat-toggle"` (chỉ khung máy tính): chụp từng nút lúc RÊ CHUỘT và lúc ĐANG BẤM bằng sự kiện chuột thật của CDP (không phải
    // `__ui.toggle*`: lớp `:hover` / `:active` chỉ khớp với con trỏ thật); nhả chuột Ở NGOÀI nút nên không có `click`. Thêm một tấm HUD trên NỀN SÁNG giả
    // (ẩn canvas, nền trang màu cỏ sáng) để xem ký hiệu / chip khi phía sau không tối.
    if (!touch && STATES.length) {
      for (const sel of STATES) {
        const c = JSON.parse(
          await evalJs(
            `(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b || !b.getClientRects().length) return 'null'; const r = b.getBoundingClientRect(); return JSON.stringify([r.x + r.width / 2, r.y + r.height / 2]); })()`,
          ),
        );
        if (!c) {
          failed++;
          console.error(`  ✗ không thấy ${sel}`);
          continue;
        }
        const tag = sel.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "");
        // hộp của nút ở TỪNG tấm (nút có thể đổi chỗ khi bấm, vd thu gọn khung truyền âm): ghi vào `gd-<khung>-tt<hậu tố>.json` để cắt ảnh đúng chỗ
        const noteBox = async (file) =>
          fs.appendFileSync(
            path.join(OUT, `gd-${ten}-tt${TEN}.json`),
            JSON.stringify([
              file,
              sel,
              ...JSON.parse(
                await evalJs(
                  `(() => { const r = document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect(); return JSON.stringify([r.x, r.y, r.width, r.height]); })()`,
                ),
              ),
            ]) + "\n",
          );
        const info = () =>
          evalJs(
            `(() => { const b = document.querySelector(${JSON.stringify(sel)}); return 'hover=' + b.matches(':hover') + ' active=' + b.matches(':active') + ' expanded=' + b.getAttribute('aria-expanded'); })()`,
          );
        await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: c[0], y: c[1] });
        await sleep(250);
        fs.writeFileSync(
          path.join(OUT, `gd-${ten}-tt-${tag}-re${TEN}.png`),
          Buffer.from(await snap(), "base64"),
        );
        await noteBox(`gd-${ten}-tt-${tag}-re${TEN}.png`);
        console.log(`  ${sel} rê chuột: ${await info()}`);
        await send("Input.dispatchMouseEvent", {
          type: "mousePressed",
          x: c[0],
          y: c[1],
          button: "left",
          clickCount: 1,
        });
        await sleep(200);
        fs.writeFileSync(
          path.join(OUT, `gd-${ten}-tt-${tag}-bam${TEN}.png`),
          Buffer.from(await snap(), "base64"),
        );
        await noteBox(`gd-${ten}-tt-${tag}-bam${TEN}.png`);
        console.log(`  ${sel} đang bấm: ${await info()}`);
        await send("Input.dispatchMouseEvent", {
          type: "mouseMoved",
          x: 640,
          y: 360,
          button: "left",
        });
        await send("Input.dispatchMouseEvent", {
          type: "mouseReleased",
          x: 640,
          y: 360,
          button: "left",
          clickCount: 1,
        });
        await sleep(200);
      }
      await evalJs(
        `(() => { for (const c of document.querySelectorAll('canvas')) c.style.visibility = 'hidden'; document.body.style.background = '#cfe0a0'; document.documentElement.style.background = '#cfe0a0'; })()`,
      );
      await sleep(200);
      fs.writeFileSync(
        path.join(OUT, `gd-${ten}-tt-nen-sang${TEN}.png`),
        Buffer.from(await snap(), "base64"),
      );
      for (const sel of STATES)
        fs.appendFileSync(
          path.join(OUT, `gd-${ten}-tt${TEN}.json`),
          JSON.stringify([
            `gd-${ten}-tt-nen-sang${TEN}.png`,
            sel,
            ...JSON.parse(
              await evalJs(
                `(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b) return '[]'; const r = b.getBoundingClientRect(); return JSON.stringify([r.x, r.y, r.width, r.height]); })()`,
              ),
            ),
          ]) + "\n",
        );
      await evalJs(
        `(() => { for (const c of document.querySelectorAll('canvas')) c.style.visibility = ''; document.body.style.background = ''; document.documentElement.style.background = ''; })()`,
      );
      await sleep(200);
    }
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
        `JSON.stringify([...document.querySelectorAll('.modal-box:not([hidden]), .modal-box:not([hidden]) > *, .modal-box:not([hidden]) .modal-close, .modal-box:not([hidden]) .inv-slot, .modal-box:not([hidden]) .inv-slot > *, .modal-box:not([hidden]) .set-ctrl, .modal-box:not([hidden]) .set-row input')].filter((e) => e.getClientRects().length).map((e) => { const r = e.getBoundingClientRect(); return [e.id || e.className || e.tagName, r.x, r.y, r.width, r.height].join(' '); }))`,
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
