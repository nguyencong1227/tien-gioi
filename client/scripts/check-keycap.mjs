/* global console */
/**
 * Kiểm NHÃN PHÍM (`.keycap`) trên nút kỹ năng của MÁY TÍNH không đè ký hiệu / chữ (#2507, Dev I hỏi 23/12 khi chụp UI-08): Chrome thật, chế độ mock (không cần máy chủ / Vite),
 * bản dựng `client/dist`. Lỗi cũ: ở 1280 x 720 nhãn V / Z / K / J (đặt `top: 3px`, `top: 9px`) chồng lên ký hiệu 7,8 px ở nút tròn 62 px và 8,5 px ở nút Chém 84 px; ca
 * `e2e:ban-phim` chỉ kiểm nhãn CÓ hiện và đúng chữ, không kiểm vị trí, nên lọt.
 *
 *   npm run build -w client && node client/scripts/check-keycap.mjs [--probe]
 *
 * Với mỗi nút `.sk` có nhãn phím hiện (máy tính: `pointer: fine`, rộng > 640 px; Chrome headless báo `pointer: none` nên truyền `--blink-settings` như `quay-giao-dien.mjs`):
 *  - nhãn nằm trọn trong hộp nút;
 *  - nhãn không chồng lên ký hiệu và không chồng lên chữ (hai hộp giao nhau cả theo chiều ngang lẫn dọc); ô chiêu vuông `.slot` được dung sai 2 px vì hộp `svg` có lề
 *    trong (nét vẽ của khung ô chiêu nằm sâu hơn hộp);
 *  - nút TRÒN: bốn góc hộp chữ nằm trong vòng tròn của nút (chữ dài như "Kiếm khí" không chạm vành khi ký hiệu dồn xuống).
 * Hai khung máy tính: 1280x720 và 1920x1080. `--probe` chỉ in số đo.
 */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import WebSocket from "ws";
import { freePort } from "./free-port.mjs";
import { launchChrome } from "./chrome-launch.mjs";
import { waitUntilTrue } from "./chrome-wait.mjs";

const __filename = fileURLToPath(import.meta.url);
const REPO = path.resolve(path.dirname(__filename), "../..");
const DIST = path.join(REPO, "client/dist");

/** Khung máy tính (DPR 1, chuột): chỉ khung này nhãn phím mới hiện. */
export const VIEWPORTS = [
  { name: "1280x720", w: 1280, h: 720 },
  { name: "1920x1080", w: 1920, h: 1080 },
];
/** Dung sai (px) cho ô chiêu vuông: hộp `svg` có lề trong nên nét vẽ thật nằm sâu hơn hộp. */
export const SLOT_TOLERANCE_PX = 2;
/** Phông 10 px: hộp vùng chữ cao 14 px nhưng nét chữ chỉ chiếm khoảng 2 px từ trên và 3 px từ dưới trở vào. */
export const INK_TOP = 2;
export const INK_BOTTOM = 3;

const overlapX = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0;
/** Số px nhãn lấn xuống phía `box` (dương = đè; âm = còn khe), chỉ khi hai hộp giao nhau theo chiều ngang. */
const lanXuong = (k, box) => (overlapX(k, box) ? k.bottom - box.top : -Infinity);

/**
 * Hàm THUẦN: nhận số đo (toạ độ px TƯƠNG ĐỐI góc trên-trái hộp viền của nút) và trả danh sách lỗi (rỗng = đạt).
 * Mỗi nút: `{ id, slot, round, w, h, keycap, icon, label }`; `keycap` / `icon` / `label` là `{ top, bottom, left, right }` hoặc `null`.
 */
export function judgeKeycap(buttons) {
  const bad = [];
  if (!buttons.length) return ["không đo được nút nào có nhãn phím (chế độ máy tính không bật?)"];
  for (const b of buttons) {
    const k = b.keycap;
    if (!k) {
      bad.push(`${b.id}: không có nhãn phím hiện`);
      continue;
    }
    if (k.left < 0 || k.right > b.w || k.top < 0 || k.bottom > b.h)
      bad.push(`${b.id}: nhãn phím ra ngoài hộp nút`);
    const tol = b.slot ? SLOT_TOLERANCE_PX : 0;
    if (b.icon) {
      const d = lanXuong(k, b.icon);
      if (d > tol)
        bad.push(`${b.id}: nhãn phím đè lên ký hiệu ${d.toFixed(1)} px (cho phép ${tol})`);
    }
    if (b.label) {
      const d = lanXuong(k, b.label);
      if (d > 0) bad.push(`${b.id}: nhãn phím đè lên chữ ${d.toFixed(1)} px`);
      if (b.round) {
        // góc hộp chữ phải nằm trong vòng tròn (trừ viền 2 px): chữ dài không được chạm vành
        const r = b.w / 2 - 2;
        const cx = b.w / 2;
        const cy = b.h / 2;
        // hộp của vùng chữ (Range) cao bằng khung phông, cao hơn nét chữ thật: lấy phần nét chữ (trên bớt INK_TOP, dưới bớt INK_BOTTOM)
        const top = b.label.top + INK_TOP;
        const bottom = b.label.bottom - INK_BOTTOM;
        const out = [
          [b.label.left, top],
          [b.label.right, top],
          [b.label.left, bottom],
          [b.label.right, bottom],
        ].filter(([x, y]) => Math.hypot(x - cx, y - cy) > r);
        if (out.length)
          bad.push(`${b.id}: chữ chạm / vượt vành tròn (${out.length} / 4 góc ngoài vòng)`);
      }
    }
  }
  return bad;
}

/** Chạy TRONG trang: đo mọi nút `.sk` có nhãn phím đang hiện. */
const MEASURE = `(() => {
  const rel = (r, o) => ({ top: r.top - o.top, bottom: r.bottom - o.top, left: r.left - o.left, right: r.right - o.left });
  const out = [];
  for (const b of document.querySelectorAll('.sk')) {
    const k = b.querySelector('.keycap');
    if (!k || getComputedStyle(k).display === 'none') continue;
    const br = b.getBoundingClientRect();
    if (br.width === 0) continue;
    const ico = b.querySelector('.ico svg') || b.querySelector('.ico');
    const lab = b.querySelector('small');
    let labelRect = null;
    if (lab && lab.textContent.trim()) {
      const rg = document.createRange(); rg.selectNodeContents(lab);
      const r = rg.getBoundingClientRect(); if (r.width > 0) labelRect = rel(r, br);
    }
    const ir = ico ? ico.getBoundingClientRect() : null;
    out.push({
      id: b.id || b.className, slot: b.classList.contains('slot'), round: getComputedStyle(b).borderRadius.includes('%') || parseFloat(getComputedStyle(b).borderRadius) >= br.width / 2 - 1,
      w: br.width, h: br.height, keycap: rel(k.getBoundingClientRect(), br),
      icon: ir && ir.width > 0 ? rel(ir, br) : null, label: labelRect,
    });
  }
  return JSON.stringify(out);
})()`;

async function main() {
  const probe = process.argv.includes("--probe");
  if (!fs.existsSync(path.join(DIST, "index.html")))
    throw new Error("Chưa có client/dist: chạy `npm run build -w client` trước.");
  const MIMES = {
    ".html": "text/html; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".json": "application/json",
    ".png": "image/png",
    ".webp": "image/webp",
    ".svg": "image/svg+xml",
  };
  const server = http.createServer((req, res) => {
    const urlPath = req.url.split("?")[0];
    let filePath = path.join(DIST, urlPath === "/" ? "index.html" : urlPath);
    if (!fs.existsSync(filePath)) filePath = path.join(DIST, "index.html");
    try {
      res.writeHead(200, {
        "Content-Type": MIMES[path.extname(filePath)] || "application/octet-stream",
      });
      res.end(fs.readFileSync(filePath));
    } catch {
      res.writeHead(404);
      res.end();
    }
  });
  const HTTP_PORT = await freePort();
  await new Promise((r) => server.listen(HTTP_PORT, "127.0.0.1", r));
  let failures = 0;
  let launched = null;
  try {
    launched = await launchChrome({
      name: "keycap",
      extraArgs: [
        "--window-size=1400,900",
        // Chrome headless báo `pointer: none` / `hover: none`: thiếu cờ này thì bố cục MÁY TÍNH (`@media (pointer: fine)`) không áp, nhãn phím ẩn
        "--blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4",
      ],
    });
    const page = launched.page;
    if (!page) throw new Error("Không tìm thấy Chrome page target.");
    const ws = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((res, rej) => {
      ws.onopen = res;
      ws.onerror = rej;
    });
    let nextId = 1;
    const pending = new Map();
    ws.onmessage = (e) => {
      const msg = JSON.parse(e.data);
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
    await send("Page.enable");
    await send("Runtime.enable");
    await send("Page.addScriptToEvaluateOnNewDocument", {
      source: `try { localStorage.setItem('tg_newbie_guide_dismissed','1'); localStorage.setItem('tg_quality','low'); } catch (e) {}`,
    });
    for (const vp of VIEWPORTS) {
      console.log(`\n=== ${vp.name} ===`);
      await send("Emulation.setDeviceMetricsOverride", {
        width: vp.w,
        height: vp.h,
        deviceScaleFactor: 1,
        mobile: false,
      });
      // đánh dấu tài liệu CŨ rồi mới điều hướng: điều kiện sẵn sàng không được đúng trên tài liệu cũ
      await evalJs("window.__isOldPage = true");
      await send("Page.navigate", {
        url: `http://127.0.0.1:${HTTP_PORT}/?skills=mock&n=4&realm=4&debug=1`,
      });
      const ready = await waitUntilTrue(
        () =>
          evalJs(
            `Boolean(!window.__isOldPage && window.__ui && document.fonts.status === "loaded" && document.querySelectorAll('#skill-slots .sk .keycap').length >= 4 && document.querySelector('#sk-break .keycap') && getComputedStyle(document.querySelector('#sk-break .keycap')).display !== 'none')`,
          ),
        60000,
        200,
      );
      if (!ready) throw new Error(`${vp.name}: màn chơi mock / nhãn phím chưa sẵn sàng sau 60 s`);
      const buttons = JSON.parse(await evalJs(MEASURE));
      if (probe) {
        for (const b of buttons)
          console.log(
            `  ${b.id} ${b.w}x${b.h}${b.round ? " tròn" : ""}: nhãn y ${b.keycap.top.toFixed(1)}-${b.keycap.bottom.toFixed(1)}, ký hiệu y ${b.icon ? b.icon.top.toFixed(1) + "-" + b.icon.bottom.toFixed(1) : "-"}, chữ y ${b.label ? b.label.top.toFixed(1) + "-" + b.label.bottom.toFixed(1) : "-"}`,
          );
      }
      const ids = buttons.map((b) => b.id);
      // phải thấy đủ nút tròn V / Z / K / J (nếu không, ca kiểm rỗng vô nghĩa)
      for (const need of ["sk-break", "sk-med", "sk-sword", "sk-slash"])
        if (!ids.includes(need)) {
          console.log(`  ✗ thiếu nút ${need} trong số đo`);
          failures++;
        }
      const bad = judgeKeycap(buttons);
      for (const m of bad) console.log(`  ✗ ${m}`);
      failures += bad.length;
      if (!bad.length)
        console.log(
          `  ✓ ${buttons.length} nút: nhãn phím không đè ký hiệu / chữ, chữ trong vòng tròn`,
        );
    }
  } finally {
    try {
      await launched?.close();
    } catch {
      // đã đóng
    }
    server.close();
  }
  if (failures) {
    console.log(`\n❌ ${failures} lỗi.`);
    process.exit(1);
  }
  console.log("\n🎉 Nhãn phím không đè ký hiệu ở cả hai khung máy tính.");
  process.exit(0);
}

if (process.argv[1] === __filename) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
