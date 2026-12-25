/* global console, process, Buffer */
// Kiểm HUY HIỆU TRẠNG THÁI của chính mình (M7.7 bước 3a, #508) trong Chrome THẬT (`?skills=mock&status=...`, không cần máy chủ): phát tin `status` qua đúng đường tin
// nhắn của cảnh rồi đo DOM thật và hình học thật:
//  - rỗng thì hàng ẩn và KHÔNG chiếm chỗ (chiều cao #hud bằng lúc chưa có gì); có trạng thái thì đúng ô, đúng thứ tự (có hại trước), đúng chữ và nhãn đọc;
//  - số giây đếm lùi theo đồng hồ, hết hạn thì ô mất, hết cả thì hàng ẩn lại;
//  - gọi mỗi khung KHÔNG dựng lại DOM (số lần dựng chỉ tăng khi số giây đổi);
//  - không ô nào tràn ra ngoài khung HUD / màn hình, các ô không chồng nhau, khối nhiệm vụ bên dưới không bị đè (ở 1280x720 và 360x640);
//  - chữ >= 4,5:1 trên nền ô (màu tính thật từ CSS); sắp hết thì nhấp nháy, giảm chuyển động (OS) thì không.
// Có thể chụp ảnh: `--shots <thư mục>`. Phục vụ `client/dist` bằng máy chủ tĩnh của script (nightly #1458, lô 22: không còn dựng Vite): chạy `npm run build -w client` trước.
//   node client/scripts/check-status-badges.mjs [--shots /tmp/tg-b-shots] [--slow-frame <ms>]
// Chờ THEO ĐIỀU KIỆN (không `sleep` cố định): chờ trạng thái mong đợi bằng `waitUntilTrue`, chờ N KHUNG HÌNH (`frames(n)`) thay đoán giờ; số giây đếm lùi theo đồng hồ THẬT nên chờ nhãn đổi / ô mất.
// `--slow-frame <ms>` (hoặc `TG_SLOW_FRAME_MS`): giả lập runner khung chậm.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import WebSocket from "ws";
import { freePort } from "./free-port.mjs";
import { launchChrome } from "./chrome-launch.mjs";
import { waitUntilTrue } from "./chrome-wait.mjs";
import { slowFrameMs, slowFrameSource } from "./slow-frame.mjs";

const __filename = fileURLToPath(import.meta.url);
const DIST = path.join(path.resolve(path.dirname(__filename), "../.."), "client/dist");
const argOf = (name, dflt) => {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : dflt;
};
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
const BASE_URL = `http://127.0.0.1:${HTTP_PORT}`;
const SHOTS = argOf("--shots", "");
let launched = null;
let failures = 0;
const check = (ok, msg) => {
  console.log(`  ${ok ? "✓" : "✗"} ${msg}`);
  if (!ok) failures++;
};
try {
  launched = await launchChrome({ name: "status-badges", extraArgs: [] });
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
  /** Chờ `n` khung hình của trang (rAF liên tiếp): ở khung chậm mỗi khung dài hơn nên chờ tự co giãn theo (thay `sleep` cố định). */
  const frames = (n) =>
    evalJs(
      `new Promise((r) => { let k = ${n}; const f = () => (--k <= 0 ? r(1) : requestAnimationFrame(f)); requestAnimationFrame(f); })`,
    );
  await send("Runtime.enable");
  await send("Page.enable");
  let scriptId = null;
  /** Mở trang với (rộng, cao), có / không giả lập `prefers-reduced-motion`, và `status` ban đầu */
  const open = async (w, h, { status = "", reduce = false } = {}) => {
    if (scriptId) await send("Page.removeScriptToEvaluateOnNewDocument", { identifier: scriptId });
    const r = await send("Page.addScriptToEvaluateOnNewDocument", {
      source: `try{localStorage.setItem('tg_newbie_guide_dismissed','1');localStorage.setItem('tg_quality','high');localStorage.removeItem('tg_reduced_motion')}catch(e){}${slowFrameSource(slowFrameMs())}`,
    });
    scriptId = String(r.result?.identifier ?? "");
    await send("Emulation.setDeviceMetricsOverride", {
      width: w,
      height: h,
      deviceScaleFactor: 1,
      mobile: w < 700,
    });
    await send("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-reduced-motion", value: reduce ? "reduce" : "no-preference" }],
    });
    await send("Page.navigate", {
      url: `${BASE_URL}/?skills=mock&n=2${status ? `&status=${status}` : ""}&debug=1`,
    });
    await waitUntilTrue(
      async () =>
        Boolean(
          await evalJs(
            "Boolean(window.__scene && window.__scene.me && window.__scene.me() && window.__mockStatus)",
          ),
        ),
      60000,
      100,
    );
    // ĐỒNG HỒ TRANG CHẬM 50 lần + nhảy tay: huy hiệu tính số giây còn lại bằng `performance.now()`, nên nếu để đồng hồ chạy thật thì ô 'sắp hết' (1,2 giây) hết hạn trước khi kịp đo ở
    // máy tải / khung chậm (đỏ giả: 'chữ >= 4,5:1' chỉ còn 2 ô, 'có trạng thái' chỉ 2 ô). Sau khi cảnh sẵn sàng, đồng hồ trôi 1 / 50 tốc độ thật (khung hình vẫn chạy bình thường)
    // và `advance(ms)` nhảy tiến đúng ms khi cần kiểm đếm lùi / hết hạn: kết quả tất định, không phụ thuộc tốc độ khung. Danh sách trạng thái được bơm LẠI sau khi cài đồng hồ (mốc hết hạn
    // tính từ lúc bơm).
    // danh sách ban đầu trên URL (`&status=`) do trang tự bơm ~500 ms sau khi dựng: chờ nó hiện ĐỦ rồi mới cài đồng hồ + bơm lại, nếu không bơm của trang ghi đè bơm của script (đỏ giả ở máy rảnh)
    if (status) await until(async () => (await chips()).length === parseStatus(status).length);
    await evalJs(`(() => {
      const real = performance.now.bind(performance);
      const t0 = real();
      window.__tgClock = { off: 0 };
      performance.now = () => t0 + (real() - t0) * 0.02 + window.__tgClock.off;
      return 1;
    })()`);
    if (status) await evalJs(`window.__mockStatus.emit(${JSON.stringify(parseStatus(status))}); 0`);
    await frames(8);
  };
  /** Nhảy đồng hồ trang tiến `ms` rồi chờ vài khung để huy hiệu cập nhật. */
  const advance = async (ms) => {
    await evalJs(`window.__tgClock.off += ${ms}; 0`);
    await frames(6);
  };
  /** Chờ tới khi `fn()` đúng (hạn THẬT `ms`); trả `true` / `false`. */
  const until = (fn, ms = 15000) => waitUntilTrue(fn, ms, 50);
  /** `burn:6,haste:8:0.3` (id:giây[:cường độ]) -> `[['burn', 6000], ['haste', 8000, 0.3]]` như `parseMockStatus` của client. */
  const parseStatus = (spec) =>
    spec
      .split(",")
      .filter(Boolean)
      .map((p) => {
        const [id, secs, k] = p.split(":");
        return k === undefined ? [id, Number(secs) * 1000] : [id, Number(secs) * 1000, Number(k)];
      });
  const chips = () =>
    J(`[...document.querySelectorAll('#hud-status .st-badge')].map((c) => {
      const r = c.getBoundingClientRect();
      return { id: c.dataset.status, text: c.textContent, aria: c.getAttribute('aria-label'), role: c.getAttribute('role'), cls: c.className,
        l: r.left, t: r.top, r: r.right, b: r.bottom, anim: getComputedStyle(c).animationName };
    })`);
  const box = () =>
    J(`(() => { const s = document.getElementById('hud-status'); const h = document.getElementById('hud').getBoundingClientRect(); const rs = s.getBoundingClientRect();
      const q = document.getElementById('quest-tracker').getBoundingClientRect();
      return { hidden: s.hidden, display: getComputedStyle(s).display, hudH: h.height, hudL: h.left, hudR: h.right, hudB: h.bottom, sH: rs.height, qTop: q.top, vw: innerWidth }; })()`);

  for (const [W, H] of [
    [1280, 720],
    [360, 640],
    [568, 320],
  ]) {
    console.log(`\n--- ${W}x${H} ---`);
    // Đo chiều cao HUD lúc CHƯA có trạng thái
    await open(W, H);
    const base = await box();
    check(
      base.hidden && base.display === "none" && base.sH === 0,
      `chưa có trạng thái: hàng ẩn (display ${base.display}), không chiếm chỗ`,
    );
    // Có trạng thái: ba ô (hai có hại, một có lợi)
    await open(W, H, { status: "burn:6,haste:8:0.3,stun:1.2" });
    await until(async () => (await chips()).length > 0);
    const c0 = await chips();
    const b0 = await box();
    check(
      !b0.hidden && c0.length === 3,
      `có trạng thái: hàng hiện, ${c0.length} ô (${c0.map((c) => c.text).join(" | ")})`,
    );
    check(
      JSON.stringify(c0.map((c) => c.id)) === JSON.stringify(["burn", "stun", "haste"]),
      `thứ tự: có hại trước (bỏng, choáng) rồi có lợi (tăng tốc): ${c0.map((c) => c.id).join(", ")}`,
    );
    check(
      /^Bỏng [56]$/.test(c0[0].text) &&
        /^Choáng [12]$/.test(c0[1].text) &&
        /^Tăng tốc \+30% [78]$/.test(c0[2].text),
      `chữ trên ô có tên, cường độ tăng tốc và số giây: ${c0.map((c) => c.text).join(" | ")}`,
    );
    check(
      c0.every(
        (c) =>
          c.role === "img" &&
          /còn \d+ giây$/.test(c.aria) &&
          c.aria.startsWith(c.text.split(" ")[0]),
      ),
      `mỗi ô có role=img và nhãn đọc "tên: tác dụng, còn N giây" (${c0[0].aria})`,
    );
    // Hình huy hiệu (UI-09, #2840): phần tử giả `::before` là khung 20x20 cắt từ dải `assets/status/huy-hieu.png` theo `--st-i` (chỉ số trong BADGE_FRAME_ORDER); dải tải được, đủ 16 khung; hình KHÔNG làm đổi chữ
    const hinh = JSON.parse(
      await evalJs(`(async () => {
        const out = [...document.querySelectorAll('#hud-status .st-badge')].map((c) => {
          const b = getComputedStyle(c, '::before');
          return { id: c.dataset.status, cls: c.className, w: b.width, h: b.height, img: b.backgroundImage, x: b.backgroundPositionX, rep: b.backgroundRepeat, i: c.style.getPropertyValue('--st-i') };
        });
        const url = ((out[0] && out[0].img.match(/url\\("?([^")]+)"?\\)/)) || [])[1] || '';
        const dim = await new Promise((ok) => { const im = new Image(); im.onload = () => ok([im.naturalWidth, im.naturalHeight]); im.onerror = () => ok([0, 0]); im.src = url; });
        return JSON.stringify({ out, url, dim });
      })()`),
    );
    const CHI_SO = { burn: 0, stun: 5, haste: 8 }; // chỉ số trong BADGE_FRAME_ORDER
    check(
      hinh.out.length === 3 &&
        hinh.out.every(
          (o) =>
            /\bco-hinh\b/.test(o.cls) &&
            o.w === "20px" &&
            o.h === "20px" &&
            o.rep === "no-repeat" &&
            o.i === String(CHI_SO[o.id]) &&
            o.x === `${-20 * CHI_SO[o.id]}px` &&
            /\/assets\/status\/huy-hieu\.png/.test(o.img),
        ),
      `mỗi ô có hình 20x20 cắt đúng khung của trạng thái (${hinh.out.map((o) => `${o.id}: --st-i ${o.i}, x ${o.x}`).join(" | ")})`,
    );
    check(
      hinh.dim[0] === 16 * 20 && hinh.dim[1] === 20,
      `dải huy hiệu tải được, đủ 16 khung 20x20 (${hinh.dim.join("x")})`,
    );
    // Trạng thái CHƯA có hình (phù hệ Lôi, tám hệ ngoài Hỏa: I vẽ ở #3151) giữ ô chữ như cũ; phù hệ Hỏa đã duyệt thì có hình (khung 14)
    await open(W, H, { status: "amp_hoa:5:0.2,amp_loi:5:0.2" });
    await until(async () => (await chips()).length === 2);
    const mix = JSON.parse(
      await evalJs(`JSON.stringify([...document.querySelectorAll('#hud-status .st-badge')].map((c) => {
        const b = getComputedStyle(c, '::before');
        return { id: c.dataset.status, cls: c.className, disp: getComputedStyle(c).display, content: b.content, i: c.style.getPropertyValue('--st-i') };
      }))`),
    );
    const hoa = mix.find((o) => o.id === "amp_hoa");
    const loi = mix.find((o) => o.id === "amp_loi");
    check(
      hoa && /\bco-hinh\b/.test(hoa.cls) && hoa.i === "14" && /flex/.test(hoa.disp), // `inline-flex` con của hàng flex được tính thành `flex`
      `phù hệ Hỏa (đã duyệt) có hình: khung 14, flex (${JSON.stringify(hoa)})`,
    );
    check(
      loi &&
        !/\bco-hinh\b/.test(loi.cls) &&
        loi.i === "" &&
        !/flex/.test(loi.disp) &&
        (loi.content === "none" || loi.content === "normal"),
      `phù hệ Lôi (chưa có hình) giữ ô chữ như cũ: không lớp co-hinh, không --st-i, không ::before (${JSON.stringify(loi)})`,
    );
    await open(W, H, { status: "burn:6,haste:8:0.3,stun:1.2" });
    await until(async () => (await chips()).length === 3);
    check(
      b0.hudH > base.hudH,
      `HUD cao thêm ${(b0.hudH - base.hudH).toFixed(0)} px để chứa hàng ô`,
    );
    // hình học
    const inside = c0.every((c) => c.l >= b0.hudL - 0.5 && c.r <= b0.hudR + 0.5 && c.r <= b0.vw);
    check(
      inside,
      `mọi ô nằm trong khung HUD (${b0.hudL.toFixed(0)}..${b0.hudR.toFixed(0)}) và trong màn hình (${b0.vw})`,
    );
    let overlap = false;
    for (let i = 0; i < c0.length; i++)
      for (let j = i + 1; j < c0.length; j++) {
        const a = c0[i];
        const b = c0[j];
        if (a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b) overlap = true;
      }
    check(!overlap, "các ô không chồng nhau");
    check(
      b0.qTop >= b0.hudB - 0.5,
      `khối nhiệm vụ bên dưới không bị đè (top ${b0.qTop.toFixed(0)} >= đáy HUD ${b0.hudB.toFixed(0)})`,
    );
    // tương phản thật
    const ct = await J(`(() => {
      const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
      const rgb = (s) => s.match(/\\d+(\\.\\d+)?/g).slice(0, 3).map(Number);
      return [...document.querySelectorAll('#hud-status .st-badge')].map((el) => {
        const cs = getComputedStyle(el); const a = lum(rgb(cs.color)), b = lum(rgb(cs.backgroundColor));
        return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      });
    })()`);
    check(
      ct.length === 3 && ct.every((v) => v >= 4.5),
      `chữ >= 4,5:1 trên nền ô thật: ${ct.map((v) => v.toFixed(1)).join(", ")}`,
    );
    // nhấp nháy: ô choáng (<= 2 giây) là urgent
    check(
      c0[1].cls.includes("urgent") &&
        c0[1].anim === "st-badge-blink" &&
        !c0[0].cls.includes("urgent") &&
        c0[0].anim === "none",
      `ô sắp hết (choáng 1,2 giây) nhấp nháy, ô còn lâu thì không (anim ${c0[1].anim} / ${c0[0].anim})`,
    );
    if (SHOTS) {
      const png = await send("Page.captureScreenshot", {
        format: "png",
        clip: { x: 0, y: 0, width: Math.min(W, 420), height: Math.min(H, 260), scale: 2 },
      });
      fs.mkdirSync(SHOTS, { recursive: true });
      fs.writeFileSync(
        path.join(SHOTS, `trang-thai-${W}x${H}.png`),
        Buffer.from(png.result.data, "base64"),
      );
    }

    // đếm lùi theo đồng hồ + hết hạn
    await evalJs("window.__mockStatus.emit([['burn', 3000], ['haste', 9000, 0.3]]); 0");
    await until(async () => (await chips()).length === 2);
    const d0 = await chips();
    const sec = (c, id) =>
      Number(
        c
          .find((x) => x.id === id)
          ?.text.split(" ")
          .pop(),
      );
    // đồng hồ trang nhảy tiến 1,5 giây: cả hai nhãn phải giảm >= 1 giây
    await advance(1500);
    let d1 = d0;
    await until(async () => {
      d1 = await chips();
      return sec(d0, "burn") - sec(d1, "burn") >= 1 && sec(d0, "haste") - sec(d1, "haste") >= 1;
    }, 20000);
    // làm tròn LÊN số giây còn lại (còn 1,5 s ghi 2, không ghi 1; tăng tốc tối đa 8 s nên sau 1,5 s còn 6,5 s ghi 7): đồng hồ trang chậm 50 lần nên sai số giờ thật chỉ vài chục ms
    check(
      sec(d1, "burn") === 2 && sec(d1, "haste") === 7,
      `số giây còn lại làm tròn LÊN: bỏng còn 1,5 s ghi ${sec(d1, "burn")}, tăng tốc (tối đa 8 s) còn 6,5 s ghi ${sec(d1, "haste")}`,
    );
    check(
      sec(d0, "burn") - sec(d1, "burn") >= 1 && sec(d0, "haste") - sec(d1, "haste") >= 1,
      `số giây đếm lùi theo đồng hồ: bỏng ${sec(d0, "burn")} -> ${sec(d1, "burn")}, tăng tốc ${sec(d0, "haste")} -> ${sec(d1, "haste")}`,
    );
    // bỏng (3 giây) hết hạn thì ô mất: nhảy đồng hồ tiếp 2,5 giây (tổng 4 giây > 3 giây), tăng tốc (9 giây) còn
    await advance(2500);
    await until(async () => (await chips()).length === 1, 20000);
    const d2 = await chips();
    check(
      d2.length === 1 && d2[0].id === "haste",
      `bỏng (3 giây) hết hạn thì ô mất, tăng tốc còn: ${d2.map((c) => c.id).join(", ")}`,
    );
    // không dựng lại mỗi khung
    // dựng lại chỉ khi SỐ GIÂY đổi: qua 20 khung hình, số lần dựng <= số mốc giây đã đi qua + 1 (không phụ thuộc tốc độ khung: ở khung chậm 20 khung dài hơn 1 giây)
    const tr0 = Date.now();
    const r0 = await evalJs("window.__scene.statusBadges.rebuilds");
    await frames(20);
    const r1 = await evalJs("window.__scene.statusBadges.rebuilds");
    const dt = Date.now() - tr0;
    const allowed = Math.floor(dt / 1000) + 1;
    check(
      r1 - r0 <= allowed,
      `gọi mỗi khung không dựng lại DOM: ${r1 - r0} lần dựng trong ${dt} ms (số giây đổi nhiều nhất ${allowed} lần)`,
    );
    // hết hết thì ẩn lại và HUD cao đúng như lúc đầu
    await evalJs("window.__mockStatus.emit([]); 0");
    await until(async () => (await box()).hidden);
    const e = await box();
    check(
      e.hidden && e.display === "none" && Math.abs(e.hudH - base.hudH) < 0.5,
      `hết trạng thái: hàng ẩn lại, HUD cao ${e.hudH.toFixed(1)} = ${base.hudH.toFixed(1)} lúc đầu`,
    );
    // nối lại phòng (attachRoom): trạng thái của Room cũ không còn đúng nên huy hiệu mất NGAY; máy chủ gửi lại danh sách thì hiện lại
    await evalJs("window.__mockStatus.emit([['poison', 9000]]); 0");
    await until(async () => (await chips()).length === 1);
    check((await chips()).length === 1, "trước khi nối lại: 1 ô (Độc)");
    // ĐỌC NGAY trong cùng lượt chạy JS (trước mọi khung hình): nhân vật chưa có lại (`hasMe` = false) nên vòng khung chưa vẽ lại, phải do `attachRoom` tự xoá
    const afterAttach = await J(`(() => { window.__scene.attachRoom(window.__scene.room);
      return { hidden: document.getElementById('hud-status').hidden, n: document.querySelectorAll('#hud-status .st-badge').length }; })()`);
    check(
      afterAttach.hidden && afterAttach.n === 0,
      `nối lại phòng: huy hiệu của Room cũ mất NGAY (chưa tới khung hình kế): ẩn ${afterAttach.hidden}, ${afterAttach.n} ô`,
    );
    await evalJs("window.__mockStatus.emit([['poison', 7000]]); 0");
    await until(async () => (await chips()).length === 1);
    check((await chips()).length === 1, "máy chủ gửi lại danh sách sau nối lại: huy hiệu hiện lại");
    await evalJs("window.__mockStatus.emit([]); 0");
    await until(async () => (await box()).hidden);
    // tin hỏng không ném lỗi, không vẽ ô lạ
    await evalJs(
      "window.__mockStatus.emit([['constructor', 3000], ['burn', -5], 'rác', null, ['poison', 'x']]); 0",
    );
    await frames(10); // kiểm PHỦ ĐỊNH: cho cảnh xử lý vài khung rồi mới khẳng định KHÔNG ô nào
    check(
      (await chips()).length === 0 && (await box()).hidden,
      "tin trạng thái hỏng (id lạ, số âm, rác): không ô nào",
    );
  }

  console.log("\n--- giảm chuyển động của hệ điều hành ---");
  await open(1280, 720, { status: "stun:1.2,burn:8", reduce: true });
  await until(async () => (await chips()).length > 0);
  const rm = await chips();
  const rmStun = rm.find((c) => c.id === "stun");
  check(
    rm.length === 2 && !!rmStun && rmStun.cls.includes("urgent") && rmStun.anim === "none",
    `prefers-reduced-motion: ô sắp hết vẫn đánh dấu urgent nhưng KHÔNG nhấp nháy (anim ${rmStun?.anim})`,
  );

  check(pageErrors === 0, `không có lỗi JS trên trang (${pageErrors})`);
  ws.close();
} catch (err) {
  console.error(err);
  failures++;
} finally {
  await launched?.close();
  server.close();
}
console.log(failures === 0 ? "\nTẤT CẢ ĐẠT" : `\n${failures} LỖI`);
process.exit(failures === 0 ? 0 : 1);
