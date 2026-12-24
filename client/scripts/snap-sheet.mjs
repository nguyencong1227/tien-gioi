/* global console, setTimeout, Buffer, process */
// Chụp ảnh + khẳng định bố cục cho tấm chung (.sheet, M5.1 #326) ở nhiều khung nhìn.
// Mặc định tự dựng Vite của cây này trên cổng trống (tự tắt khi xong); `--url` để dùng client đang chạy sẵn (kể cả `vite preview`). Dùng chế độ mock (?duel=mock&debug=1) nên KHÔNG cần server.
//   node client/scripts/snap-sheet.mjs [--url <client đang chạy sẵn, tuỳ chọn>] [--out docs/screenshots] [--no-shot]
// Thuộc tính <html data-form|orient> và --vh do gfx/display.ts (A, #322) đặt; script KHẲNG ĐỊNH chúng đúng với từng khung nhìn.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import WebSocket from "ws";
import { launchChrome } from "./chrome-launch.mjs";
import { resolveClientUrl } from "./client-url.mjs";
import { resolveDistUrl } from "./dist-url.mjs";
import { slowFrameMs, slowFrameSource } from "./slow-frame.mjs";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, "../..");
const arg = (name, def) => {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : def;
};
// `--dist` (nightly, #2740): phục vụ gói đã build `client/dist` thay vì dựng Vite; `--slow-frame <ms>`: giả runner chậm (`slow-frame.mjs`)
const resolveUrl = process.argv.includes("--dist") ? resolveDistUrl : resolveClientUrl;
const BASE_URL = await resolveUrl(arg("url", ""));
const SLOW_FRAME = slowFrameMs();
const OUT_DIR = path.resolve(REPO, arg("out", "docs/screenshots"));
const NO_SHOT = process.argv.includes("--no-shot");

// Khung nhìn theo bảng phân loại mục 4.1 của THIET_KE_GIAO_DIEN_DO_HOA.md
const VIEWPORTS = [
  // desktop (con trỏ chuột) phải đứng đầu: xem ghi chú ở vòng lặp bên dưới
  { name: "1280x720", w: 1280, h: 720, form: "desktop", orient: "landscape" },
  { name: "360x640", w: 360, h: 640, form: "phone", orient: "portrait" },
  { name: "390x844", w: 390, h: 844, form: "phone", orient: "portrait" },
  { name: "844x390", w: 844, h: 390, form: "phone", orient: "landscape" },
  { name: "768x1024", w: 768, h: 1024, form: "tablet", orient: "portrait" },
];
// Bảng đã chuyển sang tấm chung: [id bảng, tên hàm mở, tên hàm đóng]
const PANELS = [
  ["inv-modal", "toggleInventory"],
  ["char-modal", "toggleCharModal"],
  ["settings-modal", "toggleSettingsModal"],
  ["map-modal", "toggleMapModal"],
  ["quest-modal", "toggleQuestModal"],
  ["shop-modal", "toggleShopModal"],
  ["forge-modal", "toggleForgeModal"],
  ["sect-modal", "toggleSectModal"],
  ["social-modal", "toggleSocialModal"], // M9 (cờ `?social=1` ở địa chỉ trang)
];
// Tấm KHÔNG tự cuộn, từng view cuộn bên trong (để hộp xác nhận lồng luôn phủ kín tấm): bỏ ca "tấm cuộn được" và đo hộp xác nhận
const INNER_SCROLL = new Set(["sect-modal"]);
// Bảng RỘNG CÓ CHỦ Ý ở điện thoại ngang: bản đồ lớn rộng min(780px, 94%) (style.css, `#map-modal.sheet:not(.sheet-card)`: tám nút bản đồ cùng một hàng cần ~90 px mỗi nút) thay vì
// min(560px, 64%) của ngăn kéo thường (`sheet.css`). Ca "phone ngang" cũ đòi mọi bảng <= 64 % nên đỏ oan với bản đồ lớn từ khi mở rộng (#2715).
const LANDSCAPE_WIDTH = {
  "map-modal": (iw) => ({ min: Math.min(780, iw * 0.94), max: Math.min(780, iw * 0.94) }),
};
const landscapeWidth = (id, iw) =>
  (LANDSCAPE_WIDTH[id] ?? ((w) => ({ min: 0, max: w * 0.64 })))(iw);
// Bảng mới chụp ảnh WebP
const WEBP_PANELS = new Set(["sect-modal"]);
// Thẻ (.sheet.sheet-card): hộp thoại kết quả / chỉ dẫn / cảnh báo có nút hành động riêng; mở bằng cách bỏ `hidden` (bố cục đo theo nội dung mặc định)
const CARDS = ["dungeon-end-modal", "duel-end-modal", "newbie-guide-modal", "outdated-modal"];
// Hộp thoại NPC (#dialog-modal, dock đáy): hai tin mẫu. "dien-hinh" = NPC thường (3 lựa chọn), "nhieu" = ca xấu (chữ dài + 12 lựa chọn, buộc phải cuộn)
const DIALOG_LINES = [
  "Đạo hữu đến thật đúng lúc. Linh dược trong núi Hắc Phong dạo này bị yêu thú giẫm nát hết cả, ta cần người giúp hái ba cây Huyết Tinh Thảo.",
  "Làm xong ta sẽ không để đạo hữu thiệt thòi: một bình Hồi Huyết Đan cùng chút linh thạch lộ phí.",
];
const DIALOGS = {
  "dien-hinh": {
    npcId: "duoc_su",
    lines: DIALOG_LINES,
    options: [
      { label: "Nhận nhiệm vụ: Thu hái Huyết Tinh Thảo", action: { kind: "accept", questId: "x" } },
      { label: "Cửa hàng", action: { kind: "shop" } },
      { label: "Rời đi", action: { kind: "close" } },
    ],
  },
  nhieu: {
    npcId: "duoc_su",
    lines: DIALOG_LINES,
    options: [
      ...Array.from({ length: 11 }, (_, k) => ({
        label: `Đổi ${k + 2} Huyết Tinh Thảo lấy ${k + 1} Hồi Huyết Đan`,
        action: { kind: "accept", questId: "x" },
      })),
      { label: "Rời đi", action: { kind: "close" } },
    ],
  },
};

// Chrome qua `launchChrome` (chờ page target, thử lại một lần, dọn CẢ NHÓM tiến trình khi node thoát / nhận tín hiệu: #2621, #2625)
const launched = await launchChrome({ name: "snap-sheet" });

let failures = 0;
const check = (ok, msg) => {
  console.log(`  ${ok ? "✓" : "✗"} ${msg}`);
  if (!ok) failures++;
};

try {
  const page = launched.page;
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

  await send("Runtime.enable");
  await send("Page.enable");
  await send("Emulation.setDeviceMetricsOverride", {
    width: 1280,
    height: 720,
    deviceScaleFactor: 1,
    mobile: false,
  });
  // Tắt bảng chỉ dẫn người mới (nếu không nó phủ lên tấm đang thử)
  if (SLOW_FRAME)
    await send("Page.addScriptToEvaluateOnNewDocument", { source: slowFrameSource(SLOW_FRAME) });
  await send("Page.addScriptToEvaluateOnNewDocument", {
    source: "try{localStorage.setItem('tg_newbie_guide_dismissed','1')}catch(e){}",
  });
  await send("Page.navigate", { url: `${BASE_URL}/?duel=mock&debug=1&social=1` });
  let ready = false;
  for (let i = 0; i < 40; i++) {
    await sleep(300);
    if (await evalJs("Boolean(window.__ui && window.__scene)")) {
      ready = true;
      break;
    }
  }
  if (!ready)
    throw new Error(
      "Client mock không khởi động kịp sau 12s (client có đang chạy ở " + BASE_URL + "?).",
    );
  // Ẩn dải "giả lập" của chế độ mock để không che tiêu đề trong ảnh
  await evalJs(
    "document.querySelectorAll('.duel-mock-badge,.dungeon-mock-badge').forEach((e) => e.remove());0",
  );
  // Cửa hàng / Lò rèn TỰ ĐÓNG khi không có NPC ở gần (WorldScene.syncNpcs mỗi khung), mà cảnh mock không có NPC: vô hiệu hoá để tấm ở yên cho phép đo
  await evalJs("window.__scene.syncNpcs = () => {};0");
  await sleep(500);
  if (!NO_SHOT) fs.mkdirSync(OUT_DIR, { recursive: true });

  for (const vp of VIEWPORTS) {
    // phone / tablet = cảm ứng (con trỏ chính coarse), desktop = chuột
    const touch = vp.form !== "desktop";
    // Con trỏ chính cảm ứng (coarse): chỉ BẬT được, Chrome không trả về chuột trong cùng phiên
    // (setEmulatedMedia không hỗ trợ `pointer`), nên desktop phải đứng ĐẦU danh sách VIEWPORTS.
    if (touch)
      await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
    await send("Emulation.setDeviceMetricsOverride", {
      width: vp.w,
      height: vp.h,
      deviceScaleFactor: 1,
      mobile: touch,
    });
    await sleep(400); // display.ts gom sự kiện đổi kích thước ~100 ms
    const dd = JSON.parse(
      await evalJs(`JSON.stringify({
        form: document.documentElement.dataset.form,
        orient: document.documentElement.dataset.orient,
        vh: document.documentElement.style.getPropertyValue("--vh"),
        ih: innerHeight,
      })`),
    );
    console.log(`\n[${vp.name}] display.ts: form=${dd.form} orient=${dd.orient} --vh=${dd.vh}`);
    check(
      dd.form === vp.form && dd.orient === vp.orient,
      `display.ts phân loại ${vp.form}/${vp.orient}`,
    );
    check(dd.vh === `${dd.ih}px`, "--vh bằng chiều cao khung nhìn (px)");
    for (const [id, toggle] of PANELS) {
      console.log(`\n[${vp.name} ${vp.form}/${vp.orient}] ${id}`);
      await evalJs(`window.__ui.${toggle}(true);0`);
      await sleep(450); // chờ hết animation trượt (220 ms)
      const m = JSON.parse(
        await evalJs(`(() => {
          const el = document.getElementById(${JSON.stringify(id)});
          const r = el.getBoundingClientRect();
          const close = el.querySelector(".modal-close");
          const c = close.getBoundingClientRect();
          // Trước khi chèn chiều cao giả: tấm có vừa nội dung tự nhiên không, và có cho cuộn không (overflow-y)
          const naturalFits = el.scrollHeight <= el.clientHeight + 1;
          const overflowY = getComputedStyle(el).overflowY;
          // Ép nội dung dài để tấm CHẮC CHẮN cuộn được, rồi cuộn xuống đáy: nút đóng phải đứng yên
          const spacer = document.createElement("div");
          spacer.style.cssText = "height:1800px;flex:none";
          el.appendChild(spacer);
          el.scrollTop = el.scrollHeight;
          const c2 = close.getBoundingClientRect();
          const scrolled = el.scrollTop;
          el.scrollTop = 0;
          spacer.remove();
          const de = document.documentElement;
          // Lấy mẫu lưới 5x5 trên tấm: mọi điểm phải thuộc tấm (không có HUD / lớp khác chắn bắt chạm)
          let foreign = 0;
          for (let i = 0; i < 5; i++) {
            for (let j = 0; j < 5; j++) {
              const px = Math.min(r.x + ((i + 0.5) / 5) * r.width, innerWidth - 1);
              const py = Math.min(r.y + ((j + 0.5) / 5) * r.height, innerHeight - 1);
              const t = document.elementFromPoint(px, py);
              if (!t || !el.contains(t)) foreign++;
            }
          }
          // Tiêu đề của tấm không được bị ÉP thấp hơn nội dung (ảnh chơi thử AI v0.5.4: tấm là cột flex cao cố định, tiêu đề có min-height nên CO lại khi tấm dài, chữ tràn
          // ra hai phía và tên bảng Bản đồ cụt mất nửa trên ở 360x640): mọi phần tử con (trừ nút Đóng nổi) phải nằm trong hộp của tiêu đề
          const hd = el.querySelector(":scope > .inv-head");
          let headClip = 0;
          if (hd) {
            const hr = hd.getBoundingClientRect();
            for (const k of hd.children) {
              if (getComputedStyle(k).position === "fixed") continue;
              const kr = k.getBoundingClientRect();
              if (kr.height === 0) continue;
              headClip = Math.max(headClip, hr.top - kr.top, kr.bottom - hr.bottom);
            }
          }
          // Danh sách trong tấm (Lò rèn / Cửa hàng / Sổ nhiệm vụ) không được có khung cuộn riêng khi tấm đã tự cuộn (hai thanh cuộn lồng nhau)
          const nestedScroll = [...el.querySelectorAll(".forge-list, .shop-list, #quest-list")].filter((l) =>
            ["auto", "scroll"].includes(getComputedStyle(l).overflowY),
          ).length;
          return JSON.stringify({
            headClip,
            nestedScroll,
            naturalFits,
            overflowY,
            foreign,
            iw: innerWidth, ih: innerHeight,
            sheet: { x: r.x, y: r.y, w: r.width, h: r.height, r: r.right, b: r.bottom },
            close: { x: c.x, y: c.y, w: c.width, h: c.height, r: c.right, b: c.bottom },
            closeAfterScrollY: c2.y,
            scrolled,
            docScrollW: de.scrollWidth, docScrollH: de.scrollHeight,
            bodyScrollW: document.body.scrollWidth, bodyScrollH: document.body.scrollHeight,
          });
        })()`),
      );
      check(
        m.foreign === 0,
        `tấm nằm trên cùng, không lớp khác chắn (${m.foreign}/25 điểm mẫu bị chắn)`,
      );
      check(
        m.docScrollW <= m.iw && m.docScrollH <= m.ih,
        `không thanh cuộn ngoài ý muốn (doc ${m.docScrollW}x${m.docScrollH} / khung ${m.iw}x${m.ih})`,
      );
      check(
        m.headClip <= 1,
        `tiêu đề không bị ép thấp hơn nội dung (chữ / ảnh lệch ra ngoài hộp tiêu đề ${Math.round(m.headClip)} px)`,
      );
      check(
        m.close.w >= 44 && m.close.h >= 44,
        `nút đóng >= 44x44 (${Math.round(m.close.w)}x${Math.round(m.close.h)})`,
      );
      if (vp.form === "phone") {
        // Chỉ điện thoại: nút đóng cố định ở vùng với tay. Cửa sổ nổi (tablet / desktop) để nút đóng ở đầu bảng như cũ.
        if (INNER_SCROLL.has(id))
          check(
            m.overflowY === "hidden" &&
              m.naturalFits &&
              Math.abs(m.closeAfterScrollY - m.close.y) < 1,
            `tấm không tự cuộn (overflow-y ${m.overflowY}, vừa nội dung: ${m.naturalFits}; view cuộn bên trong), nút đóng đứng yên`,
          );
        else
          check(
            m.scrolled > 0 && Math.abs(m.closeAfterScrollY - m.close.y) < 1,
            `nút đóng đứng yên khi cuộn nội dung (đã cuộn ${Math.round(m.scrolled)} px)`,
          );
      }
      if (vp.form === "phone") {
        check(
          m.nestedScroll === 0,
          `phone: danh sách trong tấm không có khung cuộn riêng (${m.nestedScroll} khung)`,
        );
        check(
          Math.abs(m.sheet.h - m.ih) < 1,
          `phone: tấm cao đủ màn hình (${Math.round(m.sheet.h)} / ${m.ih})`,
        );
        if (vp.orient === "portrait") {
          check(Math.abs(m.sheet.w - m.iw) < 1 && m.sheet.x < 1, "phone dọc: tấm toàn màn hình");
        } else {
          const lw = landscapeWidth(id, m.iw);
          check(
            Math.abs(m.sheet.r - m.iw) < 1 && m.sheet.w <= lw.max + 1 && m.sheet.w >= lw.min - 1,
            `phone ngang: ngăn kéo sát cạnh phải (rộng ${Math.round(m.sheet.w)}, khoảng cho phép ${Math.round(lw.min)}-${Math.round(lw.max)})`,
          );
        }
        check(
          m.close.r <= m.iw - 12 + 1 && m.close.b <= m.ih - 12 + 1,
          "nút đóng ở góc dưới phải, cách mép >= 12 px",
        );
      } else {
        check(
          m.sheet.x >= 0 && m.sheet.r <= m.iw && m.sheet.y >= 0 && m.sheet.b <= m.ih,
          "cửa sổ nổi nằm gọn trong màn hình",
        );
        check(Math.abs(m.sheet.x + m.sheet.w / 2 - m.iw / 2) < 2, "cửa sổ nổi căn giữa ngang");
      }
      if (!NO_SHOT) {
        // Bảng mới dùng WebP (nhẹ hơn PNG ~3 lần); các bảng cũ giữ PNG để ảnh cũ không thành mồ côi
        const webp = WEBP_PANELS.has(id);
        const shot = await send(
          "Page.captureScreenshot",
          webp ? { format: "webp", quality: 90 } : { format: "png" },
        );
        const file = `sheet-${id.replace("-modal", "")}-${vp.name}.${webp ? "webp" : "png"}`;
        fs.writeFileSync(path.join(OUT_DIR, file), Buffer.from(shot.result.data, "base64"));
        console.log(`  ✓ ảnh ${file}`);
      }
      if (id === "sect-modal") {
        // Hộp xác nhận lồng (Nhường / Trục xuất / Rời): phải phủ KÍN tấm, nằm trên cùng, nút >= 44 px trên điện thoại
        const cf = JSON.parse(
          await evalJs(`(() => {
            const el = document.getElementById("sect-modal"), ov = document.getElementById("sect-action-confirm");
            document.getElementById("sect-action-confirm-text").textContent = "Xác nhận thao tác tông môn?";
            ov.hidden = false;
            const s = el.getBoundingClientRect(), o = ov.getBoundingClientRect();
            const pts = [[0.05, 0.05], [0.95, 0.05], [0.05, 0.95], [0.95, 0.95], [0.5, 0.5]];
            let foreign = 0;
            for (const [fx, fy] of pts) {
              const t = document.elementFromPoint(Math.min(s.x + fx * s.width, innerWidth - 1), Math.min(s.y + fy * s.height, innerHeight - 1));
              if (!t || !ov.contains(t)) foreign++;
            }
            const btns = [...ov.querySelectorAll("button")].map((b) => { const q = b.getBoundingClientRect(); return { w: q.width, h: q.height, ok: q.top >= s.top && q.bottom <= s.bottom && q.left >= s.left && q.right <= s.right }; });
            ov.hidden = true;
            return JSON.stringify({ dx: Math.abs(o.x - s.x), dy: Math.abs(o.y - s.y), dw: Math.abs(o.width - s.width), dh: Math.abs(o.height - s.height), foreign, btns });
          })()`),
        );
        check(
          // hộp phủ khung đệm của tấm, tấm có viền 1 px (cửa sổ nổi) nên lệch <= 1 px mỗi cạnh, cỡ lệch <= 2 px
          cf.dx < 1.5 && cf.dy < 1.5 && cf.dw < 2.5 && cf.dh < 2.5,
          `hộp xác nhận lồng phủ kín tấm (lệch ${cf.dx.toFixed(1)},${cf.dy.toFixed(1)} cỡ ${cf.dw.toFixed(1)}x${cf.dh.toFixed(1)})`,
        );
        check(cf.foreign === 0, `hộp xác nhận nằm trên cùng (${cf.foreign}/5 điểm mẫu bị chắn)`);
        check(
          cf.btns.length === 2 &&
            cf.btns.every((b) => b.ok && b.h >= (vp.form === "phone" ? 44 : 36)),
          `hai nút xác nhận nằm trong tấm, đủ lớn (${cf.btns.map((b) => Math.round(b.h)).join(", ")} px)`,
        );
      }
      await evalJs(`window.__ui.${toggle}(false);0`);
      await sleep(100);
    }
    for (const id of CARDS) {
      console.log(`\n[${vp.name} ${vp.form}/${vp.orient}] ${id} (thẻ)`);
      await evalJs(`document.getElementById(${JSON.stringify(id)}).hidden = false;0`);
      await sleep(450);
      const c = JSON.parse(
        await evalJs(`(() => {
          const el = document.getElementById(${JSON.stringify(id)});
          const r0 = el.getBoundingClientRect();
          let foreign = 0;
          for (let i = 0; i < 5; i++)
            for (let j = 0; j < 5; j++) {
              const t = document.elementFromPoint(Math.min(r0.x + ((i + 0.5) / 5) * r0.width, innerWidth - 1), Math.min(r0.y + ((j + 0.5) / 5) * r0.height, innerHeight - 1));
              if (!t || !el.contains(t)) foreign++;
            }
          const cantScroll = el.scrollHeight <= el.clientHeight + 1;
          el.scrollTop = el.scrollHeight; // kéo xuống đáy: nút hành động cuối phải với tới được
          const r = el.getBoundingClientRect();
          const btns = [...el.querySelectorAll("button")].filter((b) => b.getClientRects().length > 0).map((b) => {
            const q = b.getBoundingClientRect();
            return { id: b.id, w: q.width, h: q.height, top: q.top, bottom: q.bottom, inCard: q.top >= r.top - 1 && q.bottom <= r.bottom + 1, fixed: getComputedStyle(b).position === "fixed" };
          });
          el.scrollTop = 0;
          const de = document.documentElement;
          return JSON.stringify({
            foreign, iw: innerWidth, ih: innerHeight, cantScroll,
            card: { x: r.x, y: r.y, w: r.width, h: r.height, r: r.right, b: r.bottom },
            sheetW: parseFloat(getComputedStyle(el).getPropertyValue("--sheet-w")),
            btns,
            docScrollW: de.scrollWidth, docScrollH: de.scrollHeight,
          });
        })()`),
      );
      check(
        c.foreign === 0,
        `thẻ nằm trên cùng, không lớp khác chắn (${c.foreign}/25 điểm mẫu bị chắn)`,
      );
      check(
        c.docScrollW <= c.iw && c.docScrollH <= c.ih,
        `không thanh cuộn ngoài ý muốn (doc ${c.docScrollW}x${c.docScrollH} / khung ${c.iw}x${c.ih})`,
      );
      check(
        c.card.x >= 0 && c.card.r <= c.iw && c.card.y >= 0 && c.card.b <= c.ih,
        `thẻ nằm gọn trong màn hình (${Math.round(c.card.x)},${Math.round(c.card.y)} ${Math.round(c.card.w)}x${Math.round(c.card.h)} / ${c.iw}x${c.ih})`,
      );
      check(Math.abs(c.card.x + c.card.w / 2 - c.iw / 2) < 2, "thẻ căn giữa ngang");
      check(
        c.cantScroll
          ? Math.abs(c.card.y + c.card.h / 2 - c.ih / 2) < 2
          : c.card.h <= c.ih - 23 && c.card.h >= c.ih * 0.5,
        `thẻ căn giữa dọc (hoặc, nếu dài, cuộn trong khung chừa lề >= 12 px: cao ${Math.round(c.card.h)} / ${c.ih})`,
      );
      check(
        c.card.w <= Math.min(c.iw * 0.94, c.sheetW) + 1,
        `bề rộng thẻ <= min(94 % khung, --sheet-w ${c.sheetW}) (${Math.round(c.card.w)})`,
      );
      check(
        c.btns.length > 0,
        `thẻ có nút hành động hiện (${c.btns.map((b) => b.id || "?").join(", ")})`,
      );
      check(
        c.btns.every((b) => b.h >= 44 && b.w >= 44),
        `mọi nút >= 44x44 (${c.btns.map((b) => `${b.id || "?"} ${Math.round(b.w)}x${Math.round(b.h)}`).join(", ")})`,
      );
      check(
        c.btns.every((b) => b.inCard && b.bottom <= c.ih && b.top >= 0 && !b.fixed),
        "kéo xuống đáy: mọi nút nằm trong thẻ, với tới được, không bị ghim ra ngoài thẻ",
      );
      if (!NO_SHOT) {
        const shot = await send("Page.captureScreenshot", { format: "webp", quality: 90 });
        const file = `sheet-${id.replace("-modal", "")}-${vp.name}.webp`;
        fs.writeFileSync(path.join(OUT_DIR, file), Buffer.from(shot.result.data, "base64"));
        console.log(`  ✓ ảnh ${file}`);
      }
      await evalJs(`document.getElementById(${JSON.stringify(id)}).hidden = true;0`);
      await sleep(100);
    }
    for (const [kind, msg] of Object.entries(DIALOGS)) {
      console.log(`\n[${vp.name} ${vp.form}/${vp.orient}] dialog-modal (hộp thoại NPC, ${kind})`);
      await evalJs(`window.__ui.onDialog(${JSON.stringify(msg)});0`);
      // Bỏ qua hiệu ứng gõ chữ: lựa chọn chỉ hiện khi gõ xong
      await evalJs(
        'document.getElementById("dlg-body").dispatchEvent(new Event("pointerdown", { cancelable: true }));0',
      );
      await sleep(300);
      const d = JSON.parse(
        await evalJs(`(() => {
          const el = document.getElementById("dialog-modal");
          const sc = el.querySelector(".dlg-scroll");
          const r = el.getBoundingClientRect();
          let foreign = 0;
          for (let i = 0; i < 5; i++)
            for (let j = 0; j < 5; j++) {
              const t = document.elementFromPoint(Math.min(r.x + ((i + 0.5) / 5) * r.width, innerWidth - 1), Math.min(r.y + ((j + 0.5) / 5) * r.height, innerHeight - 1));
              if (!t || !el.contains(t)) foreign++;
            }
          const closeR = el.querySelector("#dlg-close").getBoundingClientRect();
          const scrollable = sc.scrollHeight > sc.clientHeight + 1;
          const scr0 = sc.scrollTop;
          sc.scrollTop = sc.scrollHeight; // kéo xuống đáy: tiêu đề + nút đóng phải đứng yên, lựa chọn cuối với tới được
          const closeAfter = el.querySelector("#dlg-close").getBoundingClientRect();
          const rb = el.getBoundingClientRect();
          const opts = [...el.querySelectorAll(".dlg-opt-btn")].map((b) => {
            const q = b.getBoundingClientRect();
            return { h: q.height };
          });
          const bodyR = el.querySelector("#dlg-body").getBoundingClientRect();
          const optsR = el.querySelector("#dlg-options").getBoundingClientRect();
          const textR = el.querySelector("#dlg-text").getBoundingClientRect();
          // Chữ và danh sách lựa chọn không được chồng nhau (hộp chữ phải chứa vừa đoạn chữ, hai khối không giao nhau)
          const overlap = !(bodyR.bottom <= optsR.top + 1 || optsR.bottom <= bodyR.top + 1 || bodyR.right <= optsR.left + 1 || optsR.right <= bodyR.left + 1);
          const textClipped = textR.bottom > bodyR.bottom + 1;
          const lastR = el.querySelector(".dlg-opt-btn:last-child").getBoundingClientRect();
          const scrolledTo = sc.scrollTop;
          sc.scrollTop = scr0;
          const de = document.documentElement;
          return JSON.stringify({
            foreign, iw: innerWidth, ih: innerHeight, scrollable, scrolledTo,
            box: { x: r.x, y: r.y, w: r.width, h: r.height, r: r.right, b: r.bottom },
            close: { w: closeR.width, h: closeR.height, top: closeR.top, bottom: closeR.bottom },
            closeMoved: Math.abs(closeAfter.top - closeR.top),
            overlap, textClipped,
            lastInside: lastR.bottom <= rb.bottom + 1 && lastR.top >= rb.top - 1,
            opts, cols: getComputedStyle(sc).gridTemplateColumns,
            docScrollW: de.scrollWidth, docScrollH: de.scrollHeight,
          });
        })()`),
      );
      check(
        d.foreign === 0,
        `hộp thoại nằm trên cùng, không lớp khác chắn (${d.foreign}/25 điểm mẫu bị chắn)`,
      );
      check(
        d.box.x >= 0 && d.box.r <= d.iw && d.box.y >= 0 && d.box.b <= d.ih,
        `hộp thoại nằm gọn trong màn hình (${Math.round(d.box.x)},${Math.round(d.box.y)} ${Math.round(d.box.w)}x${Math.round(d.box.h)} / ${d.iw}x${d.ih})`,
      );
      check(
        d.docScrollW <= d.iw && d.docScrollH <= d.ih,
        `không thanh cuộn ngoài ý muốn (doc ${d.docScrollW}x${d.docScrollH} / khung ${d.iw}x${d.ih})`,
      );
      check(
        d.close.w >= 44 && d.close.h >= 44 && d.close.top >= 0 && d.close.bottom <= d.ih,
        `nút đóng >= 44x44 và nằm trong màn hình (${Math.round(d.close.w)}x${Math.round(d.close.h)} ở y=${Math.round(d.close.top)})`,
      );
      check(
        d.opts.length > 0 && d.opts.every((o) => o.h >= 44),
        `mọi lựa chọn >= 44 px cao (${d.opts.length} nút, nhỏ nhất ${Math.round(Math.min(...d.opts.map((o) => o.h)))} px)`,
      );
      check(
        !d.overlap && !d.textClipped,
        "chữ và danh sách lựa chọn không chồng nhau, chữ không bị ép",
      );
      check(d.closeMoved < 1, "kéo xuống đáy: tiêu đề + nút đóng đứng yên");
      check(
        d.box.h <= d.ih - 23,
        `hộp thoại chừa lề >= 12 px trên + dưới (cao ${Math.round(d.box.h)} / ${d.ih})`,
      );
      if (kind === "nhieu") {
        // Khung nhìn đủ cao (máy tính bảng) thì 12 lựa chọn vẫn vừa: chỉ đòi cuộn khi hộp đã chạm trần chiều cao
        const capped = d.box.h >= d.ih - 30;
        check(
          !capped || (d.scrollable && d.scrolledTo > 0),
          `ca xấu ${capped ? "chạm trần chiều cao nên cuộn được trong hộp" : "vừa khung nhìn"} (cuộn ${Math.round(d.scrolledTo)} px)`,
        );
        check(d.lastInside, "kéo xuống đáy: lựa chọn cuối nằm trong hộp, với tới được");
      }
      if (vp.orient === "landscape" && vp.form === "phone")
        check(
          d.cols.trim().split(/\s+/).length === 2,
          `điện thoại ngang: chữ + lựa chọn xếp 2 cột (${d.cols})`,
        );
      // Ngón vuốt để cuộn KHÔNG được kích hoạt lựa chọn (đổi pointerdown -> click); chạm thật thì có
      if (kind === "nhieu" && vp.form === "phone" && d.scrollable) {
        const pt = JSON.parse(
          await evalJs(`(() => {
            const sc = document.querySelector("#dialog-modal .dlg-scroll");
            sc.scrollTop = 0;
            const b = [...sc.querySelectorAll(".dlg-opt-btn")].find((x) => { const q = x.getBoundingClientRect(); return q.top > ${d.box.y} + 90 && q.bottom < innerHeight - 30; });
            const q = b.getBoundingClientRect();
            return JSON.stringify({ x: q.x + q.width / 2, y: q.y + q.height / 2 });
          })()`),
        );
        await send("Input.dispatchTouchEvent", {
          type: "touchStart",
          touchPoints: [{ x: pt.x, y: pt.y }],
        });
        for (let step = 1; step <= 8; step++) {
          await send("Input.dispatchTouchEvent", {
            type: "touchMove",
            touchPoints: [{ x: pt.x, y: pt.y - step * 14 }],
          });
          await sleep(16);
        }
        await send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
        await sleep(300);
        const after = JSON.parse(
          await evalJs(`JSON.stringify({
            open: !document.getElementById("dialog-modal").hidden,
            top: document.querySelector("#dialog-modal .dlg-scroll").scrollTop,
          })`),
        );
        check(after.open, "vuốt trên danh sách lựa chọn KHÔNG kích hoạt lựa chọn (hộp vẫn mở)");
        check(after.top > 0, `vuốt cuộn được danh sách (scrollTop ${Math.round(after.top)})`);
        // Chạm thật vào nút "Rời đi" (action close): hộp đóng
        const leave = JSON.parse(
          await evalJs(`(() => {
            const sc = document.querySelector("#dialog-modal .dlg-scroll");
            sc.scrollTop = sc.scrollHeight;
            const b = sc.querySelector(".dlg-opt-btn:last-child");
            const q = b.getBoundingClientRect();
            return JSON.stringify({ x: q.x + q.width / 2, y: q.y + q.height / 2 });
          })()`),
        );
        await send("Input.dispatchTouchEvent", {
          type: "touchStart",
          touchPoints: [{ x: leave.x, y: leave.y }],
        });
        await send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
        await sleep(300);
        check(
          await evalJs('document.getElementById("dialog-modal").hidden'),
          'chạm thật vào "Rời đi": hộp đóng',
        );
        // Mở lại để chụp ảnh
        await evalJs(`window.__ui.onDialog(${JSON.stringify(msg)});0`);
        await evalJs(
          'document.getElementById("dlg-body").dispatchEvent(new Event("pointerdown", { cancelable: true }));0',
        );
        await sleep(300);
      }
      if (!NO_SHOT) {
        const shot = await send("Page.captureScreenshot", { format: "webp", quality: 90 });
        const file = `sheet-dialog-${kind}-${vp.name}.webp`;
        fs.writeFileSync(path.join(OUT_DIR, file), Buffer.from(shot.result.data, "base64"));
        console.log(`  ✓ ảnh ${file}`);
      }
      await evalJs("window.__ui.closeDialog();0");
      await sleep(100);
    }
  }
  // ---- Bàn phím ảo: khung nhìn chỉ thấp đi (không xoay máy) thì tấm KHÔNG được đổi dạng (#339) ----
  // Ca thật: điện thoại nhỏ 360x640 mở bàn phím còn ~360x340 (rộng >= cao nên phân loại thô sẽ ra landscape).
  console.log("\n[bàn phím ảo] 360x640 -> 360x340 -> xoay 640x360 -> về 360x640");
  // Chờ hết hoạt ảnh / chuyển tiếp HỮU HẠN rồi mới đo: máy một lõi trượt ngăn kéo lâu hơn `sleep` cố định (#2740: "xoay máy: ngăn kéo cạnh phải" đỏ oan)
  const measure = async (id) =>
    JSON.parse(
      await evalJs(`(async () => {
        const frame = () => new Promise((r) => requestAnimationFrame(() => r()));
        await frame();
        await frame();
        const running = document.getAnimations().filter((a) => Number.isFinite(a.effect?.getComputedTiming().endTime));
        await Promise.race([Promise.allSettled(running.map((a) => a.finished)), new Promise((r) => setTimeout(r, 5000))]);
        const el = document.getElementById(${JSON.stringify(id)});
        const r = el.getBoundingClientRect();
        const de = document.documentElement;
        return JSON.stringify({
          form: de.dataset.form, orient: de.dataset.orient, input: de.dataset.input,
          vh: de.style.getPropertyValue("--vh"), iw: innerWidth, ih: innerHeight,
          x: r.x, w: r.width, h: r.height, r: r.right,
        });
      })()`),
    );
  const setSize = async (w, h) => {
    await send("Emulation.setDeviceMetricsOverride", {
      width: w,
      height: h,
      deviceScaleFactor: 1,
      mobile: true,
    });
    await sleep(400);
  };
  await setSize(360, 640);
  // Một lần chạm thật để display.ts biết đang dùng cảm ứng (data-input="touch"), như người chơi thật
  await send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 5, y: 5 }] });
  await send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await evalJs("window.__ui.toggleInventory(true);0");
  await sleep(450);
  let k = await measure("inv-modal");
  check(k.input === "touch", `đã nhận cảm ứng (data-input=${k.input})`);
  check(k.form === "phone" && k.orient === "portrait", `trước bàn phím: ${k.form}/${k.orient}`);
  await setSize(360, 340);
  k = await measure("inv-modal");
  check(k.vh === "340px", `--vh theo chiều cao THẬT khi mở bàn phím (${k.vh})`);
  check(
    k.form === "phone" && k.orient === "portrait",
    `bàn phím mở: vẫn phone/portrait, không lật landscape (${k.form}/${k.orient})`,
  );
  check(
    k.x < 1 && Math.abs(k.w - k.iw) < 1 && Math.abs(k.h - k.ih) < 1,
    `tấm vẫn toàn màn hình và co theo chỗ còn lại (${Math.round(k.w)}x${Math.round(k.h)} / ${k.iw}x${k.ih})`,
  );
  await setSize(360, 640);
  k = await measure("inv-modal");
  check(k.orient === "portrait" && k.vh === "640px", `đóng bàn phím: portrait, --vh=${k.vh}`);
  await setSize(640, 360); // xoay máy thật: bề rộng đổi nên phân loại lại
  k = await measure("inv-modal");
  check(
    k.form === "phone" && k.orient === "landscape",
    `xoay máy: phone/landscape (${k.form}/${k.orient})`,
  );
  check(
    Math.abs(k.r - k.iw) < 1 && k.w <= k.iw * 0.64 + 1,
    `xoay máy: ngăn kéo cạnh phải (rộng ${Math.round(k.w)})`,
  );
  await setSize(360, 640);
  k = await measure("inv-modal");
  check(k.orient === "portrait", `xoay lại: portrait (${k.orient})`);
  await evalJs("window.__ui.toggleInventory(false);0");
  // Máy tính bảng + bàn phím: 768x1024 -> 768x560 vẫn là tablet (cửa sổ nổi), không thành phone
  await setSize(768, 1024);
  await setSize(768, 560);
  k = await measure("inv-modal");
  check(k.form === "tablet", `tablet + bàn phím vẫn là tablet (${k.form}/${k.orient})`);
  ws.close();
} finally {
  await launched.close();
}
console.log(failures ? `\n${failures} khẳng định SAI` : "\nTất cả khẳng định đúng");
process.exit(failures ? 1 : 0);
