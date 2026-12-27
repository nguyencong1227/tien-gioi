/* global console, process, Buffer */
// Kiểm HUY HIỆU TRẠNG THÁI CÓ HẠI TRÊN ĐẦU QUÁI (M7.7 bước 3b, #508) trong Chrome THẬT (`?skills=mock`, không cần máy chủ): đặt quái giả vào state với `fx` (mặt nạ bit
// `Monster.fx` của máy chủ, #559) rồi đo ĐIỂM ẢNH THẬT của canvas (snapshotArea) tại đúng chỗ mong đợi (trên đầu quái, mỗi chấm đúng màu của trạng thái):
//  - fx = 0: không chấm, không Graphics hiện; fx bật bit nào thì có đúng chấm đó (số chấm + tên) và đúng MÀU ở đúng VỊ TRÍ (cân giữa, cách đều, trên thanh máu);
//  - sáu bit cùng lúc: sáu màu khác nhau, đều thấy; tắt về 0 thì hết sạch điểm ảnh chấm; trùm có hàng chấm cao hơn quái thường (tránh đè tên trùm);
//  - bật / tắt 30 lần không tạo thêm Graphics (không rò); `fx` rác (NaN, chuỗi, bit lạ, âm) không chấm, không lỗi JS.
// GIAI ĐOẠN 2 (bậc CAO, tải lại trang): hình TR nhiều khung thay chấm của trạng thái đã nạp xong: bỏng -> đúng 1 hình, chấm cũ biến mất, ẩn riêng hình thì điểm ảnh đổi thật (cảnh dừng nên đối chứng ~0); đủ 7 bit -> 7 hình, 0 chấm; fx về 0 / quái rời state -> hình huỷ sạch (`trLayer.alive` = 0); nhân vật MÌNH dính bỏng + độc -> 2 hình, hết thì huỷ.
// BẬC ĐỒ HOẠ THẤP (`tg_quality=low`): từ TR lát 2 (#2987) các bậc Vừa trở lên thay chấm bằng HÌNH nhiều khung của trạng thái đã nạp xong (`check-tr-fx.mjs` kiểm đường hình); bậc Thấp giữ chấm cũ nên đây là bậc duy nhất kiểm được CHẤM ổn định (không đua với việc nạp tờ).
// Có thể chụp ảnh: `--shots <thư mục>`. Phục vụ `client/dist` bằng máy chủ tĩnh của script (nightly #1458, lô 21: không còn dựng Vite): chạy `npm run build -w client` trước.
//   node client/scripts/check-monster-status.mjs [--shots /tmp/tg-b-shots] [--slow-frame <ms>]
// Chờ THEO ĐIỀU KIỆN (không `sleep` cố định): chờ cảnh / quái sẵn sàng bằng `waitUntilTrue`, chờ N KHUNG HÌNH của trang (`frames(n)`) thay đoán giờ; `--slow-frame <ms>` (hoặc `TG_SLOW_FRAME_MS`) giả lập runner khung chậm.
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
/** Bit -> [tên, màu 0xRRGGBB] (khớp `STATUS_BIT` và `PIP_STYLE`) */
const BITS = [
  [1, "Bỏng", [255, 138, 61]],
  [2, "Độc", [139, 224, 78]],
  [4, "Chảy máu", [255, 77, 94]],
  [8, "Tê cóng", [127, 220, 255]],
  [16, "Vỡ giáp", [255, 211, 77]],
  [32, "Choáng", [255, 255, 255]],
];
const PIP_STEP = 11;
let launched = null;
let failures = 0;
const check = (ok, msg) => {
  console.log(`  ${ok ? "✓" : "✗"} ${msg}`);
  if (!ok) failures++;
};
try {
  launched = await launchChrome({ name: "monster-status", extraArgs: [] });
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
  await send("Page.addScriptToEvaluateOnNewDocument", {
    source: `try{localStorage.setItem('tg_newbie_guide_dismissed','1');localStorage.setItem('tg_quality',localStorage.getItem('tg_e2e_tier')||'low');localStorage.removeItem('tg_reduced_motion')}catch(e){}${slowFrameSource(slowFrameMs())}`,
  });
  await send("Emulation.setDeviceMetricsOverride", {
    width: 1280,
    height: 720,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await send("Page.navigate", { url: `${BASE_URL}/?skills=mock&n=2&debug=1` });
  check(
    await waitUntilTrue(
      async () =>
        Boolean(
          await evalJs(
            "Boolean(window.__scene && window.__scene.me && window.__scene.me() && window.__scene.state?.monsters)",
          ),
        ),
      60000,
      100,
    ),
    "cảnh mock sẵn sàng (người chơi + state quái)",
  );
  await frames(10);
  // Chế độ mock không chạy đối chiếu: đặt người chơi giữa trấn, camera nhìn vào đó và đứng yên
  await evalJs(`(() => { const sc = window.__scene, me = sc.me(), t = sc.map.townPx;
    me.x = t.x; me.y = t.y; sc.predX = me.x; sc.predY = me.y; sc.pending.length = 0;
    sc.cameras.main.stopFollow(); sc.cameras.main.centerOn(me.x, me.y); return 1; })()`);
  await frames(8);

  /** Chạy `js` trong trang rồi chụp ở khung hình KẾ TIẾP vào window[name]; trả camera + vị trí gốc quái `id` đúng khung đó */
  const act = (js, name, id = "m1") =>
    evalJs(`new Promise((resolve) => {
      const sc = window.__scene, r = sc.game.canvas.getBoundingClientRect();
      ${js};
      sc.game.renderer.snapshotArea(0, 0, Math.round(r.width), Math.round(r.height), (img) => {
        const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
        const x = c.getContext("2d"); x.drawImage(img, 0, 0);
        window[${JSON.stringify(name)}] = x.getImageData(0, 0, c.width, c.height).data;
        const wv = sc.cameras.main.worldView, e = sc.monsters.get(${JSON.stringify(id)});
        resolve(JSON.stringify({ w: img.width, h: img.height, wvx: wv.x, wvy: wv.y, wvw: wv.width, wvh: wv.height,
          mx: e ? e.root.x : null, my: e ? e.root.y : null, pips: sc.monsterPips(${JSON.stringify(id)}) }));
      });
    })`).then((s) => JSON.parse(s));
  /** Số điểm ảnh gần màu `rgb` (sai số `tol` mỗi kênh) trong hình vuông tâm (cx, cy) cạnh 2 * rad */
  const near = (name, w, cx, cy, rad, rgb, tol) =>
    evalJs(`(() => { const D = window[${JSON.stringify(name)}]; let n = 0;
      for (let y = ${Math.max(0, Math.floor(cy - rad))}; y < ${Math.floor(cy + rad)}; y++) for (let x = ${Math.max(0, Math.floor(cx - rad))}; x < ${Math.floor(cx + rad)}; x++) {
        const i = (y * ${w} + x) * 4;
        if (Math.abs(D[i] - ${rgb[0]}) < ${tol} && Math.abs(D[i + 1] - ${rgb[1]}) < ${tol} && Math.abs(D[i + 2] - ${rgb[2]}) < ${tol}) n++;
      }
      return n; })()`);
  /** Màu điểm ảnh tại tâm (cx, cy) của ảnh chụp `name` (ánh sáng môi trường nhấc các kênh thấp lên ~20-35 nên so sánh theo màu GẦN NHẤT, không theo giá trị tuyệt đối) */
  const centreRgb = (name, w, cx, cy) =>
    J(
      `(() => { const D = window[${JSON.stringify(name)}], i = (Math.round(${cy}) * ${w} + Math.round(${cx})) * 4; return [D[i], D[i + 1], D[i + 2]]; })()`,
    );
  const l1 = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]);
  const nearestBit = (rgb) =>
    BITS.map(([, n, c]) => [n, l1(rgb, c)]).sort((x, y) => x[1] - y[1])[0][0];
  const addMon = (id, kind, dx, dy) =>
    `sc.state.monsters.set(${JSON.stringify(id)}, { kind: ${JSON.stringify(kind)}, x: sc.predX + ${dx}, y: sc.predY + ${dy}, angle: 0, hp: 100, maxHp: 100, fx: 0 })`;
  const setFx = (id, v) => `sc.state.monsters.get(${JSON.stringify(id)}).fx = ${v}`;
  const px = (info, wx, wy) => ({
    x: ((wx - info.wvx) * info.w) / info.wvw,
    y: ((wy - info.wvy) * info.h) / info.wvh,
  });

  // Hôi Lang (bán kính 13) ở bên phải người chơi; trùm Xích Mãng (bán kính 24) ở bên trái
  await act(`${addMon("m1", "lang", 140, -40)}; ${addMon("boss", "mang", -160, -40)}`, "base0");
  // thực thể quái dựng ở khung hình kế tiếp: chờ cả hai có mặt rồi cho vài khung để thanh / bóng dựng xong
  await waitUntilTrue(
    async () =>
      Boolean(
        await evalJs("window.__scene.monsters.has('m1') && window.__scene.monsters.has('boss')"),
      ),
    30000,
    50,
  );
  await frames(6);
  const info0 = await act("0", "base");
  check(
    info0.pips && info0.pips.n === 0 && !info0.pips.visible,
    `fx = 0: không chấm, không Graphics hiện (${JSON.stringify(info0.pips)})`,
  );
  const k = info0.w / info0.wvw;

  /** Kiểm đúng các bit trong `mask` hiện đúng màu ở đúng chỗ, các bit khác KHÔNG */
  const checkMask = async (id, mask, radius, boss, label) => {
    const info = await act(setFx(id, mask), `s${mask}${id}`, id);
    const want = BITS.filter(([b]) => mask & b);
    const text = want.map(([, n]) => n).join(", ");
    check(
      info.pips && info.pips.n === want.length && info.pips.text === text && info.pips.visible,
      `${label}: ${want.length} chấm "${info.pips?.text}" (mong "${text}")`,
    );
    const offs = want.map((_, i) => -((want.length - 1) * PIP_STEP) / 2 + i * PIP_STEP);
    const yOff = -radius - (boss ? 36 : 21);
    let allOk = true;
    const detail = [];
    for (let i = 0; i < want.length; i++) {
      const c = px(info, info.mx + offs[i], info.my + yOff);
      const rgb = await centreRgb(`s${mask}${id}`, info.w, c.x, c.y);
      const own = want[i];
      const nearestName = nearestBit(rgb);
      const lift = Math.max(...rgb.map((v, ch) => Math.abs(v - own[2][ch])));
      // đủ lớn: điểm ảnh gần màu của chấm (sai số 45 mỗi kênh) nhiều hơn ở ảnh nền
      const got = await near(`s${mask}${id}`, info.w, c.x, c.y, 3.5 * k, own[2], 45);
      const base = await near("base", info.w, c.x, c.y, 3.5 * k, own[2], 45);
      detail.push(
        `${own[1]}: tâm (${rgb.join(",")}) gần "${nearestName}", +${got - base} điểm ảnh`,
      );
      if (nearestName !== own[1] || lift > 45 || got - base < 6) allOk = false;
    }
    check(allOk, `${label}: tâm mỗi chấm đúng MÀU ở đúng CHỖ (${detail.join(" | ")})`);
    // các bit KHÔNG bật không có chấm ở vị trí của chúng nếu chúng được bật cùng mặt nạ đầy
    return info;
  };
  await checkMask("m1", 1 | 32, 13, false, "Hôi Lang bỏng + choáng");
  await checkMask("m1", 63, 13, false, "Hôi Lang đủ 6 trạng thái");
  if (SHOTS) {
    const info = await act("0", "shotA");
    const c = px(info, info.mx, info.my - 13);
    const png = await send("Page.captureScreenshot", {
      format: "png",
      clip: {
        x: Math.max(0, c.x - 90),
        y: Math.max(0, c.y - 60),
        width: 180,
        height: 110,
        scale: 4,
      },
    });
    fs.mkdirSync(SHOTS, { recursive: true });
    fs.writeFileSync(
      path.join(SHOTS, "huy-hieu-quai-6.png"),
      Buffer.from(png.result.data, "base64"),
    );
  }
  // sáu màu khác nhau thật trên màn hình: màu ở tâm mỗi chấm gần màu CỦA CHÍNH NÓ hơn mọi màu khác (sáu tên khác nhau)
  const infoAll = await act("0", "all");
  const names = [];
  for (let i = 0; i < 6; i++) {
    const c = px(
      infoAll,
      infoAll.mx + (-((6 - 1) * PIP_STEP) / 2 + i * PIP_STEP),
      infoAll.my - 13 - 21,
    );
    names.push(nearestBit(await centreRgb("all", infoAll.w, c.x, c.y)));
  }
  check(
    JSON.stringify(names) === JSON.stringify(BITS.map(([, n]) => n)),
    `sáu chấm nhận ra đúng sáu màu khác nhau theo thứ tự bit: ${names.join(", ")}`,
  );

  // trùm: hàng chấm cao hơn (tránh đè tên trùm), vẫn đúng màu
  await checkMask("boss", 2, 24, true, "trùm Xích Mãng nhiễm độc");

  // tắt về 0: hết sạch
  const off = await act(setFx("m1", 0), "off");
  const infoOffBase = await act(setFx("m1", 0), "off2");
  const centre0 = px(off, off.mx, off.my - 13 - 21);
  let left = 0;
  for (const [, , rgb] of BITS)
    left +=
      (await near("off2", off.w, centre0.x, centre0.y, 8 * k, rgb, 28)) -
      (await near("base", off.w, centre0.x, centre0.y, 8 * k, rgb, 28));
  check(
    off.pips.n === 0 && !off.pips.visible && Math.abs(left) <= 6,
    `fx về 0: chấm biến mất (số chấm ${off.pips.n}, hiện ${off.pips.visible}, điểm ảnh còn thừa ${left})`,
  );
  void infoOffBase;

  // chỉ vẽ lại khi mặt nạ ĐỔI: giữ nguyên fx qua ~30 khung hình thì số lần vẽ không tăng
  await evalJs("window.__scene.state.monsters.get('m1').fx = 5; 0");
  await waitUntilTrue(
    async () => ((await J("window.__scene.monsterPips('m1')")).draws ?? 0) >= 1,
    15000,
    50,
  );
  await frames(8);
  const d0 = (await J("window.__scene.monsterPips('m1')")).draws;
  await frames(30);
  const d1 = (await J("window.__scene.monsterPips('m1')")).draws;
  check(
    d1 === d0 && d0 >= 1,
    `giữ nguyên fx qua ~30 khung hình: không vẽ lại (số lần vẽ ${d0} -> ${d1})`,
  );
  await evalJs("window.__scene.state.monsters.get('m1').fx = 0; 0");
  await frames(6);

  // không rò: bật / tắt 30 lần, số Graphics con của quái giữ nguyên
  const g0 = await evalJs(
    "window.__scene.monsters.get('m1').root.list.filter((o) => o.type === 'Graphics').length",
  );
  await evalJs(
    `new Promise((res) => { const sc = window.__scene; let i = 0; const iv = setInterval(() => { sc.state.monsters.get('m1').fx = (i++ % 2) ? 0 : 1 + (i % 63); if (i >= 30) { clearInterval(iv); sc.state.monsters.get('m1').fx = 0; res(1); } }, 40); })`,
  );
  await frames(8);
  const g1 = await evalJs(
    "window.__scene.monsters.get('m1').root.list.filter((o) => o.type === 'Graphics').length",
  );
  check(g0 === g1 && g1 <= 2, `bật / tắt 30 lần không tạo thêm Graphics (${g0} -> ${g1})`);

  // fx rác. Bit LẠ = 1 << 20 (ngoài mọi bit của `STATUS_BIT`, kể cả bit 64 `weaken` của mục 51 và bit 128 chừa cho `root`): chọn xa để script không hỏng mỗi lần thêm trạng thái
  const UNKNOWN_BIT = 1 << 20;
  for (const bad of [
    "NaN",
    "'3'",
    "null",
    "undefined",
    "-1",
    "1.5",
    "Infinity",
    String(UNKNOWN_BIT),
    "{}",
  ]) {
    await evalJs(`window.__scene.state.monsters.get('m1').fx = ${bad}; 0`);
    await frames(8); // kiểm PHỦ ĐỊNH: cho cảnh xử lý ít nhất vài khung rồi mới khẳng định KHÔNG chấm
    const p = await J("window.__scene.monsterPips('m1')");
    check(p.n === 0 && !p.visible, `fx rác (${bad}): không chấm`);
  }
  // bit lạ | 2: bit lạ lẫn bit thật => chỉ bit thật
  await evalJs(`window.__scene.state.monsters.get('m1').fx = ${UNKNOWN_BIT} | 2; 0`);
  await waitUntilTrue(
    async () => (await J("window.__scene.monsterPips('m1')")).text === "Độc",
    15000,
    50,
  );
  await frames(4); // cho cảnh đứng yên rồi mới đọc (không có chấm thứ hai nào thò ra sau đó)
  const mixed = await J("window.__scene.monsterPips('m1')");
  check(
    mixed.n === 1 && mixed.text === "Độc",
    `bit lạ lẫn bit thật (1 << 20 | 2): chỉ giữ bit thật (${mixed.text})`,
  );
  // 64 = `weaken` (mục 51) là bit THẬT: chấm "Suy Yếu" (cùng 2 = Độc cho ca trộn)
  await evalJs("window.__scene.state.monsters.get('m1').fx = 64 | 2; 0");
  await waitUntilTrue(async () => (await J("window.__scene.monsterPips('m1')")).n === 2, 15000, 50);
  const weak = await J("window.__scene.monsterPips('m1')");
  check(
    weak.n === 2 && weak.text === "Độc, Suy Yếu",
    `bit 64 là Suy Yếu (weaken) thật: 2 chấm "Độc, Suy Yếu" (${weak.n} chấm, "${weak.text}")`,
  );
  // quái rời state: không lỗi
  await evalJs("window.__scene.state.monsters.delete('m1'); 0");
  await waitUntilTrue(
    async () => (await evalJs("window.__scene.monsterPips('m1')")) === null,
    15000,
    50,
  );
  check(
    (await evalJs("window.__scene.monsterPips('m1')")) === null,
    "quái rời state: entity dọn, không lỗi",
  );

  // ===== GIAI ĐOẠN 2 (TR lát 2, #2987): bậc CAO, hình nhiều khung thay chấm của trạng thái đã nạp xong =====
  await evalJs("localStorage.setItem('tg_e2e_tier', 'high'); 0");
  await send("Page.navigate", { url: `${BASE_URL}/?skills=mock&n=2&debug=1` });
  check(
    await waitUntilTrue(
      async () =>
        Boolean(
          await evalJs(
            "Boolean(window.__scene && window.__scene.me && window.__scene.me() && window.__scene.state?.monsters && window.__scene.trLayer)",
          ),
        ),
      60000,
      100,
    ),
    "bậc Cao: cảnh mock sẵn sàng, có lớp TR",
  );
  check(
    (await evalJs("window.__scene.trLayer.alive")) === 0,
    "bậc Cao, chưa trạng thái nào: chưa có hình TR nào",
  );
  await frames(10);
  await evalJs(`(() => { const sc = window.__scene, me = sc.me(), t = sc.map.townPx;
    me.x = t.x; me.y = t.y; sc.predX = me.x; sc.predY = me.y; sc.pending.length = 0;
    sc.cameras.main.stopFollow(); sc.cameras.main.centerOn(me.x, me.y); return 1; })()`);
  await frames(8);
  const trAlive = () => evalJs("window.__scene.trLayer.alive");
  const waitAlive = (n) => waitUntilTrue(async () => (await trAlive()) === n, 30000, 50);
  /** Số điểm ảnh khác nhau (tổng chênh ba kênh > 60) giữa hai ảnh chụp trong hình vuông tâm (cx, cy) cạnh 2 * rad */
  const diff = (a, b, w, cx, cy, rad) =>
    evalJs(`(() => { const A = window[${JSON.stringify(a)}], B = window[${JSON.stringify(b)}]; let n = 0;
      for (let y = ${Math.max(0, Math.floor(cy - rad))}; y < ${Math.floor(cy + rad)}; y++) for (let x = ${Math.max(0, Math.floor(cx - rad))}; x < ${Math.floor(cx + rad)}; x++) {
        const i = (y * ${w} + x) * 4;
        if (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) > 60) n++;
      }
      return n; })()`);
  await act(addMon("m1", "lang", 140, -40), "t0");
  await waitUntilTrue(
    async () => Boolean(await evalJs("window.__scene.monsters.has('m1')")),
    30000,
    50,
  );
  await frames(6);
  const t0 = await act("0", "t0b");
  const kk = t0.w / t0.wvw;
  const c0 = px(t0, t0.mx, t0.my);
  // bỏng (bit 1): chờ tờ nạp xong thì có ĐÚNG một hình, chấm của nó biến mất, điểm ảnh quanh quái đổi rõ
  await act(setFx("m1", 1), "t1");
  check(await waitAlive(1), "bậc Cao, bỏng: tờ TR nạp xong, có đúng 1 hình");
  await frames(6);
  const t1 = await act("0", "t1b");
  check(
    t1.pips && t1.pips.n === 0 && !t1.pips.visible,
    `bậc Cao, bỏng: chấm cũ của trạng thái đã có hình biến mất (${JSON.stringify(t1.pips)})`,
  );
  // Chênh điểm ảnh do CHÍNH hình TR vẽ: DỪNG cảnh (Phaser vẫn vẽ cảnh đang pause nhưng không cập nhật hoạt ảnh / hạt / ánh sáng) rồi chụp ba ảnh: hình hiện, hình ẩn riêng, hình hiện lại.
  // Hai ảnh "hiện" giống nhau (đối chứng ~0 ở mọi tốc độ khung), ảnh "ẩn" khác đúng phần hình TR vẽ: không còn nhiễu của quái / ánh sáng như khi so hai khung liền của cảnh chạy.
  await evalJs("window.__scene.scene.pause(); 0");
  await frames(3);
  await act("0", "p1");
  await act("for (const r of sc.trLayer.recs) r.img.setVisible(false)", "p2");
  await act("for (const r of sc.trLayer.recs) r.img.setVisible(true)", "p3");
  await evalJs("window.__scene.scene.resume(); 0");
  const withFx = await diff("p1", "p2", t1.w, c0.x, c0.y, 30 * kk);
  const control = await diff("p1", "p3", t1.w, c0.x, c0.y, 30 * kk);
  console.log(`    (ẩn riêng hình TR đổi ${withFx} điểm ảnh; hai ảnh cùng hiện lệch ${control})`);
  check(
    withFx >= 60 && control <= withFx / 4,
    `bậc Cao, bỏng: hình TR vẽ thật quanh quái (ẩn riêng đổi ${withFx} điểm ảnh, đối chứng ${control})`,
  );
  // đủ 7 bit (127): bậc Cao đủ chỗ cho cả bảy tờ, mọi chấm đều được thay
  await act(setFx("m1", 127), "t2");
  check(await waitAlive(7), "bậc Cao, đủ 7 trạng thái: 7 hình, không dư không thiếu");
  await frames(6);
  const t2 = await act("0", "t2b");
  check(
    t2.pips && t2.pips.n === 0 && !t2.pips.visible,
    `bậc Cao, đủ 7 trạng thái: không còn chấm nào (${JSON.stringify(t2.pips)})`,
  );
  if (SHOTS) {
    const c = px(t2, t2.mx, t2.my);
    const png = await send("Page.captureScreenshot", {
      format: "png",
      clip: {
        x: Math.max(0, c.x - 60),
        y: Math.max(0, c.y - 50),
        width: 120,
        height: 100,
        scale: 4,
      },
    });
    fs.mkdirSync(SHOTS, { recursive: true });
    fs.writeFileSync(path.join(SHOTS, "tr-quai-7.png"), Buffer.from(png.result.data, "base64"));
  }
  // tắt hết: hình huỷ sạch
  await act(setFx("m1", 0), "t3");
  check(await waitAlive(0), "fx về 0: mọi hình TR huỷ sạch");
  // nhân vật của MÌNH: dính bỏng + độc thì có hai hình; hết thì huỷ
  await evalJs(
    "(() => { const sc = window.__scene; sc.status.set([['burn', 600000], ['poison', 600000]], performance.now()); return 1; })()",
  );
  check(await waitAlive(2), "nhân vật mình dính bỏng + độc: 2 hình TR bám thân");
  await evalJs("(() => { window.__scene.status.clear(); return 1; })()");
  check(await waitAlive(0), "nhân vật mình hết trạng thái: hình TR huỷ sạch");
  // quái đang mang đủ trạng thái rồi biến khỏi state: không sót hình
  await act(setFx("m1", 127), "t4");
  check(await waitAlive(7), "quái đủ 7 trạng thái (lần hai): 7 hình");
  // đổi sang bậc THẤP lúc đang chơi (hộp chọn chất lượng trong cài đặt): hình huỷ hết VÀ kho nhả hết texture (Thấp sát trần 48 MB; A, review #3066), chấm cũ quay lại
  const resident = () => evalJs("window.__scene.trTex.stats().resident");
  check((await resident()) === 7, `trước khi đổi bậc: kho giữ 7 tờ TR (${await resident()})`);
  await evalJs(
    `(() => { const c = document.getElementById("set-quality"); c.value = "low"; c.dispatchEvent(new Event("change")); return 1; })()`,
  );
  check(await waitAlive(0), "đổi sang bậc Thấp lúc đang chơi: mọi hình TR huỷ");
  check(
    await waitUntilTrue(async () => (await resident()) === 0, 30000, 50),
    `đổi sang bậc Thấp: kho nhả hết texture TR (còn ${await resident()} tờ)`,
  );
  await frames(4);
  const lowPips = await J("window.__scene.monsterPips('m1')");
  check(
    lowPips.n === 7 && lowPips.visible,
    `đổi sang bậc Thấp: chấm cũ của 7 trạng thái quay lại (${JSON.stringify(lowPips)})`,
  );
  await evalJs("window.__scene.state.monsters.delete('m1'); 0");
  check(await waitAlive(0), "quái rời state: không sót hình nào");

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
