/* global console, process, Buffer, setTimeout, clearTimeout */
// Kiểm BÁO TRƯỚC ĐÒN (`warn`) và ĐẠN TẦM XA (`bolt`) của quái (M7.7, #508) trong Chrome THẬT (`?skills=mock`, không cần máy chủ): phát tin `fx` qua ĐÚNG đường tin
// nhắn của cảnh (mock room `emit`) rồi đo ĐIỂM ẢNH THẬT của canvas (snapshotArea) chứ không chỉ đọc trạng thái:
//  - vùng `circle` / `cone` / `line` hiện đúng KÍCH THƯỚC và đúng CHỖ (hộp bao của điểm ảnh đổi màu khớp r, góc mở, chiều dài, bề rộng theo zoom của camera);
//  - vùng tô đặc lớn dần theo thời gian (nhiều điểm ảnh đỏ hơn lúc gần đáp so với lúc mới báo; MÉP tô đặc ở đúng `r * p` và độ đậm tô tăng đúng `warnFillAlpha`, đo dọc tia từ gốc ở tiến độ ảo 0,3 và 0,9), hết hạn thì biến mất và Graphics về pool;
//  - hình báo trước BD-01..04 (#2942, từ bậc Vừa, shader `warn-art.ts`): bốn dáng khớp từng điểm ảnh với hình đã duyệt (`veVung`), không điểm nào ngoài vùng trúng; ca sóng xung kích đo hình vẽ bằng nét cũ;
//  - đạn bay ĐÚNG chỗ theo `speed` / `angle` (vị trí đo cùng khung hình với ảnh chụp) và có đúng màu hệ; hết tầm thì biến mất;
//  - trần theo bậc chất lượng (Thấp 10 vùng / 16 đạn, Cao 14 / 24): vượt trần thì tái dùng, không tạo thêm Graphics; tin hỏng bị bỏ, không lỗi JS.
// Có thể chụp ảnh: `--shots <thư mục>`. Phục vụ `client/dist` bằng máy chủ tĩnh của script (nightly #1458, lô 35: không còn dựng Vite): chạy `npm run build -w client` trước.
//   node client/scripts/check-warn-bolt-fx.mjs [--shots /tmp/tg-b-shots] [--slow-frame <ms>]
// ĐO Ở THỜI GIAN ẢO, KHÔNG `sleep`: vị trí đạn, tiến độ / độ mờ / hạn sống của vùng báo là hàm THUẦN của (`now` - lúc bắt đầu), nên mỗi ca TẠM DỪNG vòng cập nhật của cảnh (`telegraphs.update` = no-op),
// phát tin bằng `room.emit`, gọi bản `update` gốc ở thời điểm ảo `T0 + dt` rồi chụp ở khung kế tiếp: số điểm ảnh tất định, không lệch theo khung chậm (đồng hồ tường của trang không còn dính vào phép đo).
// Phần DÂY NỐI thật (vòng cập nhật của cảnh gọi `telegraphs.update(now)` để gỡ vùng / đạn hết hạn) có hai ca VÒNG THẬT riêng (chờ theo điều kiện): bỏ dòng nối đó thì hai ca này đỏ.
// `--slow-frame <ms>` (hoặc `TG_SLOW_FRAME_MS`) giả lập runner khung chậm.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import WebSocket from "ws";
import { freePort } from "./free-port.mjs";
import { launchChrome } from "./chrome-launch.mjs";
import { waitUntilTrue } from "./chrome-wait.mjs";
import {
  SCENE_DIAG_EXPR,
  createTail,
  formatSceneDiag,
  tailLineOfCdpEvent,
} from "./chrome-diag.mjs";
import { slowFrameMs, slowFrameSource } from "./slow-frame.mjs";
import { khungVung, VUNG_MAU, veVung } from "./vat-the/bao-truoc.mjs";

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
/** Hạn chờ cảnh mock dựng xong sau mỗi lần nạp trang (ms) */
const SCENE_WAIT_MS = 60000;
/** Trần theo bậc (khớp `telegraphLimits`): Thấp emitterBudget 4, Cao 24 */
const LIMITS = { low: { warns: 10, bolts: 16 }, high: { warns: 14, bolts: 24 } };
let launched = null;
let failures = 0;
const check = (ok, msg) => {
  console.log(`  ${ok ? "✓" : "✗"} ${msg}`);
  if (!ok) failures++;
};
const cleanup = async () => {
  try {
    await launched?.close();
  } catch {
    // bỏ qua nếu đã đóng
  }
  try {
    server.close();
  } catch {
    // bỏ qua nếu máy chủ đã đóng
  }
};
process.on("SIGINT", async () => {
  await cleanup();
  process.exit(130);
});
process.on("SIGTERM", async () => {
  await cleanup();
  process.exit(143);
});
process.on("unhandledRejection", async (err) => {
  console.error("Unhandled Rejection:", err);
  await cleanup();
  process.exit(1);
});
try {
  launched = await launchChrome({ name: "warn-bolt-fx", extraArgs: [] });
  const ws = new WebSocket(launched.page.webSocketDebuggerUrl);
  await new Promise((res, rej) => {
    ws.onopen = res;
    ws.onerror = rej;
  });
  let nextId = 1;
  const pending = new Map();
  let pageErrors = 0;
  // Chẩn đoán khi cảnh không dựng kịp (chỉ ghi lại để IN, không đổi hành vi): vài dòng console / pageerror / log gần nhất của trang
  const tail = createTail(10);
  ws.onmessage = (e) => {
    const msg = JSON.parse(e.data);
    if (msg.method === "Runtime.exceptionThrown") pageErrors++;
    const tailLine = tailLineOfCdpEvent(msg);
    if (tailLine) tail.push(tailLine);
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
  /** Chờ `n` khung hình của trang (rAF liên tiếp): ở khung chậm mỗi khung dài hơn nên chờ tự co giãn theo (thay `sleep` cố định). */
  const frames = (n) =>
    evalJs(
      `new Promise((r) => { let k = ${n}; const f = () => (--k <= 0 ? r(1) : requestAnimationFrame(f)); requestAnimationFrame(f); })`,
    );
  /** Chờ tới khi `probe()` trả đúng (tối đa `ms`); trả có đạt không. */
  const until = (probe, ms = 30000) => waitUntilTrue(async () => Boolean(await probe()), ms, 60);
  await send("Runtime.enable");
  await send("Page.enable");
  await send("Log.enable");
  let scriptId = null;
  let openCalls = 0;
  /** In chẩn đoán trang khi hết hạn chờ cảnh (không nạp lại, không nuốt lỗi): trang treo thì `Runtime.evaluate` không trả, nên có hạn 5 s riêng. */
  const dumpSceneDiag = async (attempt, quality, reduced, waitedMs) => {
    let info;
    let timer;
    try {
      info = await Promise.race([
        evalJs(SCENE_DIAG_EXPR).then((v) => JSON.parse(v)),
        new Promise((r) => {
          timer = setTimeout(() => r(null), 5000);
        }),
      ]);
    } catch (err) {
      info = { error: String(err?.message ?? err) };
    } finally {
      clearTimeout(timer);
    }
    console.log(
      formatSceneDiag({
        attempt,
        quality,
        reduced,
        waitedMs,
        info,
        tail: tail.lines(),
        pageErrors,
      }),
    );
  };
  const open = async (quality, { reduced = false } = {}) => {
    const attempt = ++openCalls;
    tail.push(
      `--- lần mở thứ ${attempt} (bậc ${quality}${reduced ? ", giảm chuyển động" : ""}) ---`,
    );
    if (scriptId) await send("Page.removeScriptToEvaluateOnNewDocument", { identifier: scriptId });
    const r = await send("Page.addScriptToEvaluateOnNewDocument", {
      source: `try{localStorage.setItem('tg_newbie_guide_dismissed','1');localStorage.setItem('tg_quality','${quality}');${reduced ? "localStorage.setItem('tg_reduced_motion','1')" : "localStorage.removeItem('tg_reduced_motion')"}}catch(e){}${slowFrameSource(slowFrameMs())}`,
    });
    scriptId = String(r.result?.identifier ?? "");
    await send("Emulation.setDeviceMetricsOverride", {
      width: 1280,
      height: 720,
      deviceScaleFactor: 1,
      mobile: false,
    });
    // Tắt HÌNH khu dân cư (mục 114): nhà vẽ đè lên lớp báo như NPC, mà ở đây chỉ đo hình học của lớp báo. Tường của trấn vẫn có thật.
    await send("Page.navigate", { url: `${BASE_URL}/?skills=mock&n=4&debug=1&khudancu=0` });
    const sceneReady = await until(
      () =>
        evalJs(
          "Boolean(window.__scene && window.__scene.me && window.__scene.me() && window.__scene.telegraphs)",
        ),
      SCENE_WAIT_MS,
    );
    check(sceneReady, "cảnh mock sẵn sàng (người chơi + lớp báo trước)");
    if (!sceneReady) await dumpSceneDiag(attempt, quality, reduced, SCENE_WAIT_MS);
    await frames(10);
    // Chế độ mock không chạy đối chiếu (predX / predY = 0): đặt người chơi vào giữa trấn thoáng, camera nhìn vào đó và đứng yên
    await evalJs(`(() => { const sc = window.__scene, me = sc.me(), t = sc.map.townPx;
      me.x = t.x; me.y = t.y; sc.predX = me.x; sc.predY = me.y; sc.hasMe = true; sc.pending.length = 0;
      sc.cameras.main.stopFollow(); sc.cameras.main.centerOn(me.x, me.y); return 1; })()`);
    await frames(8);
  };
  const J = async (js) => JSON.parse(await evalJs(`JSON.stringify(${js})`));
  /** Giờ của CẢNH (không phải đồng hồ tường: máy bận thì chậm) */
  const sceneMs = () => evalJs("window.__scene.time.now");
  /** Chờ đồng hồ CẢNH tiến thêm `ms` (điều kiện, không `sleep`); trả có đạt không */
  const waitScene = async (ms, limit = 60000) => {
    const t0 = await sceneMs();
    return until(async () => (await sceneMs()) - t0 >= ms, limit);
  };
  // ---- ĐỒNG HỒ TAY của lớp báo trước: tạm dừng vòng cập nhật của cảnh, tự gọi bản `update` gốc ở thời điểm ảo ----
  const FREEZE = `if (!sc.__origTeleUpdate) { sc.__origTeleUpdate = sc.telegraphs.update; sc.telegraphs.update = () => {}; }`;
  const THAW = `if (sc.__origTeleUpdate) { sc.telegraphs.update = sc.__origTeleUpdate; sc.__origTeleUpdate = null; }`;
  /** Vẽ lớp báo ở thời điểm ảo `tExpr` (biểu thức JS trong trang) bằng bản `update` gốc */
  const DRIVE = (tExpr) => `sc.__origTeleUpdate.call(sc.telegraphs, ${tExpr});`;
  const freeze = () => evalJs(`(() => { const sc = window.__scene; ${FREEZE} return 1; })()`);
  const thaw = () =>
    evalJs(`(() => { const sc = window.__scene; ${THAW} sc.telegraphs.clear(); return 1; })()`);
  /**
   * Chạy `js` TRONG trang rồi chụp ở khung hình KẾ TIẾP (điểm ảnh thật) vào window[name]; trả hộp thông tin camera + đạn / vùng báo ở thời điểm `at`
   * (mặc định giờ cảnh; ca đồng hồ tay truyền thời điểm ảo) + số liệu `stats()` ngay sau `js`. Vị trí tính THUẦN theo `at` nên đúng với hình vừa vẽ ở `update(at)`.
   */
  const act = (js, name, at = "sc.time.now") =>
    evalJs(`new Promise((resolve) => {
      const sc = window.__scene, r = sc.game.canvas.getBoundingClientRect();
      ${js};
      const T = ${at}, snapNow = sc.telegraphs.snapshot(T), st = sc.telegraphs.stats();
      sc.game.renderer.snapshotArea(0, 0, Math.round(r.width), Math.round(r.height), (img) => {
        const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
        const x = c.getContext("2d"); x.drawImage(img, 0, 0);
        window[${JSON.stringify(name)}] = x.getImageData(0, 0, c.width, c.height).data;
        const wv = sc.cameras.main.worldView;
        resolve(JSON.stringify({ w: img.width, h: img.height, wvx: wv.x, wvy: wv.y, wvw: wv.width, wvh: wv.height,
          bolts: snapNow.bolts, warns: snapNow.warns, stats: st }));
      });
    })`).then((s) => JSON.parse(s));
  /**
   * Ẩn MỌI NPC (thân + tên + dấu "!" / "?" nhiệm vụ nằm trong cùng một khung chứa): NPC đứng yên vẫn là vật cản vẽ ĐÈ lên lớp báo (độ sâu = y của NPC), mà `calmSpot` chỉ loại chỗ có
   * thứ CỬ ĐỘNG nên không thấy. Đỏ thật ở nightly 21/12 (bisect `abc1e89d`, #2037 lát 1: ẩn giả Đỗ Tang đứng ở (1504, 1336) Lạc Hà, ngay trên trục hình `line` đặt ở (1386, 1316)):
   * mép tô đặc đo 129 px thay vì 303,7 px ở CẢ năm tia, vì cả năm tia đều xuyên qua thân NPC. Hình học vùng báo không phụ thuộc NPC nên đo khi chúng ẩn; thêm NPC vào trấn
   * sau này không làm đỏ oan nữa. Trả số NPC đã ẩn (0 = không tìm thấy `sc.npcs`: ca kiểm báo đỏ, đừng im lặng bỏ qua).
   */
  const hideNpcs = () =>
    evalJs(`(() => { const sc = window.__scene; let n = 0;
      if (sc.npcs && typeof sc.npcs.values === "function") for (const ne of sc.npcs.values()) { ne.root.setVisible(false); ne.nhan.setVisible(false); n++; }
      return n; })()`);
  /**
   * Tìm chỗ YÊN TĨNH để đo hộp bao: trong trấn có NPC cử động, ngoài trấn có nước / vòng an toàn nhấp nháy, nên chụp hai ảnh cách nhau 1 s (giờ CẢNH) ở từng ứng viên và lấy chỗ
   * gần như không đổi (<= 40 điểm ảnh lệch) trong vùng sẽ đặt hình. Đặt người chơi + camera ở đó, trả độ lệch so với giữa trấn.
   */
  const calmSpot = async () => {
    const offsets = [
      [0, 0],
      [700, 0],
      [-700, 0],
      [0, -650],
      [0, 650],
      [700, -650],
      [-700, -650],
      [700, 650],
      [-700, 650],
      [1100, 0],
      [-1100, 0],
    ];
    for (const [ox, oy] of offsets) {
      const ok = await evalJs(`(() => { const sc = window.__scene, me = sc.me(), t = sc.map.townPx;
        const x = t.x + ${ox}, y = t.y + ${oy};
        if (x < 420 || y < 320 || x > sc.map.worldW - 420 || y > sc.map.worldH - 320) return false;
        me.x = x; me.y = y; sc.predX = x; sc.predY = y; sc.hasMe = true; sc.cameras.main.centerOn(x, y); return true; })()`);
      if (!ok) continue;
      // Chỗ mới có thể còn NẠP (ô bản đồ / kết cấu nạp theo giờ TƯỜNG, chậm ở máy bận / khung chậm trong khi giờ cảnh vẫn trôi): hai ảnh cách 1 s giờ cảnh
      // lệch hàng nghìn điểm ảnh dù chỗ đó yên (đo 1 lõi + --slow-frame 25: 1725 -> 0, 4942 -> 1752 -> 0). Nên so ẢNH NỐI TIẾP (ảnh sau thành ảnh trước của cặp kế)
      // tới khi lệch <= 40, tối đa 4 cặp; chỗ có NPC / nước cử động thì không bao giờ xuống nên bỏ qua sang ứng viên khác.
      await waitScene(600);
      await act("", "calmA");
      let n = Infinity;
      for (let t = 0; t < 4 && n > 40; t++) {
        await waitScene(1000);
        const info = await act("", "calmB");
        n =
          await evalJs(`(() => { const A = window.calmA, B = window.calmB, W = ${info.w}; let n = 0;
          for (let y = ${Math.floor(info.h / 2 - 270)}; y < ${Math.floor(info.h / 2 + 210)}; y++) for (let x = ${Math.floor(info.w / 2 - 330)}; x < ${Math.floor(info.w / 2 + 330)}; x++) {
            const i = (y * W + x) * 4;
            if (Math.max(Math.abs(A[i] - B[i]), Math.abs(A[i + 1] - B[i + 1]), Math.abs(A[i + 2] - B[i + 2])) > 30) n++;
          }
          window.calmA = window.calmB;
          return n; })()`);
      }
      if (n <= 40) return { ox, oy, n };
    }
    return null;
  };
  const clear = () => evalJs("window.__scene.telegraphs.clear(); 0");
  const stats = () => J("window.__scene.telegraphs.stats()");
  /** Hộp bao + số điểm ảnh "đỏ lên" so với ảnh nền `pre` (điểm ảnh có r - g tăng > 25 và r > 150), trong vùng [x0, x1] x [y0, y1]. Ngưỡng 25 vì nền sáng (đường đất, điểm ảnh nền r - g = +15) làm nét viền chỉ tăng ~42 chứ không ~87 như trên cỏ (nit N1 của A ở #556: ngưỡng 45 làm mất cạnh hình tròn khi nền là đường đất); nhiễu do NPC / nước đã loại bằng `calmSpot`. */
  const redGrowth = (pre, post, box) =>
    evalJs(`(() => { const A = window[${JSON.stringify(pre)}], B = window[${JSON.stringify(post)}];
      const W = ${box.w}; let n = 0, x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
      for (let y = ${Math.max(0, Math.floor(box.y0))}; y < ${Math.floor(box.y1)}; y++) for (let x = ${Math.max(0, Math.floor(box.x0))}; x < ${Math.floor(box.x1)}; x++) {
        const i = (y * W + x) * 4;
        if (B[i] > 150 && (B[i] - B[i + 1]) - (A[i] - A[i + 1]) > 25) { n++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      }
      return JSON.stringify({ n, x0, y0, x1, y1 }); })()`).then((s) => JSON.parse(s));
  /**
   * Đo VÙNG TÔ ĐẶC dọc các TIA từ gốc (ox, oy) của vùng báo (`rays` = danh sách góc, rad; mỗi hình chọn các góc nằm TRONG hình): `front` = khoảng cách (điểm ảnh) từ gốc tới MÉP tô đặc
   * (đi theo tia từng 1 px, dừng ở điểm ảnh đầu tiên KHÔNG đổi so với ảnh nền `pre`; nét viền ở r nằm xa mép tô khi chưa đáp nên không dính vào) và `alpha` = độ đậm tô ước lượng theo
   * công thức hoà trộn `B = A + a (F - A)` với F = WARN_FILL, lấy TRUNG VỊ từng điểm ảnh ở khúc tô cách gốc >= 4 px và cách mép >= 4 px. Lấy tia đi XA NHẤT: vật cản tĩnh của bản đồ
   * (cây, đá vẽ đè lên lớp báo) chặn một tia ở giữa chừng (tái hiện ở hình nón: mép giả ở 113 px thay vì 203 px, cả bảy hàng sát trục) nhưng không chặn mọi tia. Đo như vậy ghim CẢ bán
   * kính tô (`plan.r * p`) LẪN độ đậm (`warnFillAlpha`) tại từng tiến độ, thay vì chỉ "đỏ hơn lúc gần đáp" (đột biến bán kính * 0,5 và độ đậm cố định 0,4 từng XANH, A đo ở lượt 1532).
   */
  const fillProbe = (pre, post, w, ox, oy, rangePx, rays) =>
    evalJs(`(() => { const A = window[${JSON.stringify(pre)}], B = window[${JSON.stringify(post)}];
      const W = ${w}, F = [0xff, 0x40, 0x30], lim = Math.round(${rangePx}) + 12;
      const at = (a, t) => (Math.round(${oy} + t * Math.sin(a)) * W + Math.round(${ox} + t * Math.cos(a))) * 4;
      const diff = (a, t) => { const i = at(a, t); return Math.abs(B[i] - A[i]) + Math.abs(B[i + 1] - A[i + 1]) + Math.abs(B[i + 2] - A[i + 2]); };
      let front = -1, best = 0;
      for (const a of ${JSON.stringify(rays)}) { let t = 4; while (t < lim && diff(a, t) >= 8) t++; if (t - 1 > front) { front = t - 1; best = a; } }
      const est = [];
      for (let t = 4; t <= front - 4; t++) {
        const i = at(best, t); let num = 0, den = 0;
        for (let c = 0; c < 3; c++) { const f = F[c] - A[i + c]; num += (B[i + c] - A[i + c]) * f; den += f * f; }
        if (den > 0) est.push(num / den);
      }
      est.sort((u, v) => u - v);
      return JSON.stringify({ front, alpha: est.length ? est[est.length >> 1] : -1, n: est.length }); })()`).then(
      (s) => JSON.parse(s),
    );
  /** Số điểm ảnh gần màu (r, g, b) trong hình vuông tâm (cx, cy) cạnh 2 * rad */
  const nearColor = (name, w, cx, cy, rad, rgb, tol) =>
    evalJs(`(() => { const D = window[${JSON.stringify(name)}]; let n = 0;
      for (let y = ${Math.max(0, Math.floor(cy - rad))}; y < ${Math.floor(cy + rad)}; y++) for (let x = ${Math.max(0, Math.floor(cx - rad))}; x < ${Math.floor(cx + rad)}; x++) {
        const i = (y * ${w} + x) * 4;
        if (Math.abs(D[i] - ${rgb[0]}) < ${tol} && Math.abs(D[i + 1] - ${rgb[1]}) < ${tol} && Math.abs(D[i + 2] - ${rgb[2]}) < ${tol}) n++;
      }
      return n; })()`);
  const emit = (msg) => `sc.room.emit("fx", ${JSON.stringify(msg)})`;
  /** Đổi toạ độ thế giới -> điểm ảnh ảnh chụp */
  const toPx = (info, wx, wy) => ({
    x: ((wx - info.wvx) * info.w) / info.wvw,
    y: ((wy - info.wvy) * info.h) / info.wvh,
  });

  for (const q of ["high", "low"]) {
    console.log(`\n--- bậc ${q === "high" ? "Cao" : "Thấp"} ---`);
    await open(q);
    const tier = await evalJs("document.documentElement.dataset.quality");
    check(tier === q, `đã ghim bậc chất lượng ${q} (data-quality=${tier})`);
    await clear();
    check(
      (await stats()).warns === 0 && (await stats()).bolts === 0,
      "ban đầu không vùng báo, không đạn",
    );
    const ratio = await evalJs(
      "(() => { const sc = window.__scene, r = sc.game.canvas.getBoundingClientRect(); return sc.game.canvas.width / Math.round(r.width); })()",
    );
    check(Math.abs(ratio - 1) < 0.01, `canvas 1 điểm ảnh = 1 CSS px (tỉ lệ ${ratio})`);

    // ---- Hình học trên điểm ảnh thật, ở một chỗ yên tĩnh (không NPC / nước cử động) để hộp bao chỉ do vùng báo tạo ra ----
    // Đo ở chế độ GIẢM CHUYỂN ĐỘNG: nét viền nhịp thở (độ đậm 0,45 - 0,95) làm điểm ảnh ở cực của hình tròn lúc lên lúc xuống quanh ngưỡng đo nên cạnh trên lệch
    // tới 8 px tuỳ pha (nit N1 của A ở #556, tái hiện ổn định trên máy A); giảm chuyển động thì viền đứng yên ở 0,8 nên phép đo tất định. Phần còn lại mở lại bình thường.
    await open(q, { reduced: true });
    const rmAttr = await evalJs("document.documentElement.getAttribute('data-reduce-motion')");
    check(rmAttr === "1", `đo hình học ở chế độ giảm chuyển động (data-reduce-motion=${rmAttr})`);
    const nHidden = await hideNpcs();
    check(
      nHidden > 0,
      `ẩn NPC của bản đồ trước khi đo hình học (vật cản tĩnh vẽ đè lên lớp báo; đã ẩn ${nHidden})`,
    );
    await frames(2);
    const calm = await calmSpot();
    check(
      !!calm,
      `tìm được chỗ yên tĩnh để đo (lệch (${calm?.ox}, ${calm?.oy}) so với giữa trấn, ${calm?.n} điểm ảnh lệch)`,
    );
    if (!calm) continue;
    const cx = await evalJs("window.__scene.predX");
    const cy = await evalJs("window.__scene.predY");
    const cases = [
      // [tên, tin, hộp bao mong đợi (tương đối so với (x, y) của tin): [x0, y0, x1, y1]]
      [
        "circle r=90",
        { kind: "warn", shape: "circle", x: cx + 200, y: cy, r: 90, ms: 1600 },
        [-90, -90, 90, 90],
        [0, 0.7, -0.7, 1.4, -1.4, 2.1, -2.1, 2.8, -2.8, Math.PI],
      ],
      [
        "cone r=200 arc=1.2 angle=0",
        { kind: "warn", shape: "cone", x: cx - 260, y: cy, r: 200, angle: 0, arc: 1.2, ms: 1600 },
        [0, -200 * Math.sin(0.6), 200, 200 * Math.sin(0.6)],
        [0, 0.15, -0.15, 0.3, -0.3, 0.45, -0.45],
      ],
      [
        "line r=300 w=40 angle=0",
        {
          kind: "warn",
          shape: "line",
          x: cx - 150,
          y: cy - 220,
          r: 300,
          w: 40,
          angle: 0,
          ms: 1600,
        },
        [-20, -20, 320, 20], // hai đầu tròn (#3035): dư w/2 ở mỗi đầu
        [0, 0.02, -0.02, 0.04, -0.04],
      ],
    ];
    await freeze();
    for (const [name, msg, want, rays] of cases) {
      await clear();
      await act("window.__scene.telegraphs.clear()", "before"); // ảnh nền ngay trước ca (nền có thể trôi chậm)
      // phát tin rồi vẽ ở THỜI ĐIỂM ẢO tiến độ 0,9 (vùng tô đặc đã lớn gần hết), chụp ở khung kế tiếp
      const late = Math.round(msg.ms * 0.9);
      const info = await act(
        `${emit(msg)}; window.__T0 = sc.time.now; ${DRIVE(`window.__T0 + ${late}`)}`,
        "post",
        `window.__T0 + ${late}`,
      );
      check(info.stats.warns === 1, `${name}: máy chủ giả phát tin => 1 vùng báo sống`);
      const snap = info.warns[0];
      const p = toPx(info, msg.x, msg.y);
      // hộp mong đợi theo ĐIỂM ẢNH: kích thước thế giới nhân zoom của camera (canvas / vùng nhìn)
      const k = info.w / info.wvw;
      const wantPx = want.map((v) => v * k);
      const box = {
        w: info.w,
        x0: p.x + wantPx[0] - 14,
        y0: p.y + wantPx[1] - 14,
        x1: p.x + wantPx[2] + 14,
        y1: p.y + wantPx[3] + 14,
      };
      const g2 = await redGrowth("before", "post", box);
      const tol = 4;
      const okBox =
        g2.n > 0 &&
        Math.abs(g2.x0 - (p.x + wantPx[0])) <= tol &&
        Math.abs(g2.y0 - (p.y + wantPx[1])) <= tol &&
        Math.abs(g2.x1 - (p.x + wantPx[2])) <= tol &&
        Math.abs(g2.y1 - (p.y + wantPx[3])) <= tol;
      check(
        okBox,
        `${name}: hộp bao điểm ảnh đỏ lên [${g2.x0},${g2.y0} .. ${g2.x1},${g2.y1}] khớp mong đợi [${(p.x + wantPx[0]).toFixed(0)},${(p.y + wantPx[1]).toFixed(0)} .. ${(p.x + wantPx[2]).toFixed(0)},${(p.y + wantPx[3]).toFixed(0)}] (±${tol} px, zoom ${k.toFixed(3)}, tiến độ ${snap ? snap.progress.toFixed(2) : "?"})`,
      );
      check(
        snap && snap.progress > 0.8 && g2.n > 400,
        `${name}: ${g2.n} điểm ảnh đỏ lên khi gần đáp (vùng tô đặc đã lớn)`,
      );
      // kiểm vùng tô đặc LỚN DẦN: ảnh lúc mới báo (tiến độ ảo 0,05) ít điểm đỏ hơn lúc gần đáp
      await clear();
      const early = Math.round(msg.ms * 0.05);
      await act(
        `${emit(msg)}; window.__T0 = sc.time.now; ${DRIVE(`window.__T0 + ${early}`)}`,
        "early",
        `window.__T0 + ${early}`,
      );
      const gEarly = await redGrowth("before", "early", box);
      check(
        gEarly.n < g2.n,
        `${name}: lúc mới báo ${gEarly.n} điểm đỏ < ${g2.n} lúc gần đáp (vùng tô đặc lớn dần)`,
      );
      // VÙNG TÔ ĐẶC đo trên điểm ảnh ở HAI tiến độ (0,3 và 0,9): mép tô đúng `r * p` và độ đậm đúng `warnFillAlpha`
      const late9 = await fillProbe("before", "post", info.w, p.x, p.y, wantPx[2], rays);
      await clear();
      const mid = Math.round(msg.ms * 0.3);
      const infoMid = await act(
        `${emit(msg)}; window.__T0 = sc.time.now; ${DRIVE(`window.__T0 + ${mid}`)}`,
        "mid",
        `window.__T0 + ${mid}`,
      );
      const pMid = infoMid.warns[0] ? infoMid.warns[0].progress : -1;
      const mid3 = await fillProbe("before", "mid", info.w, p.x, p.y, wantPx[2], rays);
      const pLate = snap ? snap.progress : -1;
      for (const [tag, pr, pb] of [
        ["0,3", pMid, mid3],
        ["0,9", pLate, late9],
      ]) {
        // đường (#3035): thân dài r * p, thêm đầu tròn w/2 cố định
        const cap = msg.shape === "line" ? (msg.w / 2) * (wantPx[2] / want[2]) : 0;
        const wantFront = pr * (wantPx[2] - cap) + cap;
        check(
          pr > 0 && Math.abs(pb.front - wantFront) <= 4,
          `${name}: mép tô đặc ở tiến độ ${tag} cách gốc ${pb.front} px ≈ r * p * zoom = ${wantFront.toFixed(1)} px (±4; tiến độ thật ${pr.toFixed(2)})`,
        );
      }
      // độ đậm: `warnFillAlpha` = 0,14 + 0,26 p (tăng dần). Tỉ số giữa hai tiến độ độc lập với mọi lớp phủ của bậc Cao (vùng sáng tối làm độ đậm đo được thấp hơn công thức ~15-30 %, tuỳ chỗ);
      // bậc Thấp không có lớp phủ nên so thẳng với công thức. Độ đậm cố định (mọi tiến độ như nhau) cho tỉ số 1,00.
      const ratioA = late9.alpha / mid3.alpha;
      check(
        late9.n >= 20 && mid3.n >= 10 && ratioA >= 1.6 && ratioA <= 1.85,
        `${name}: độ đậm tô tăng theo tiến độ (alpha ${mid3.alpha.toFixed(3)} lúc 0,3 -> ${late9.alpha.toFixed(3)} lúc 0,9, tỉ số ${ratioA.toFixed(2)} trong [1,60; 1,85]; công thức cho 1,72)`,
      );
      if (q === "low") {
        const wantMid = 0.14 + 0.26 * pMid;
        const wantLate = 0.14 + 0.26 * pLate;
        check(
          Math.abs(mid3.alpha - wantMid) <= 0.03 && Math.abs(late9.alpha - wantLate) <= 0.03,
          `${name}: độ đậm tô ${mid3.alpha.toFixed(3)} / ${late9.alpha.toFixed(3)} khớp 0,14 + 0,26 p = ${wantMid.toFixed(3)} / ${wantLate.toFixed(3)} (±0,03)`,
        );
      }
      // hết hạn (thời điểm ảo ms + mờ): biến mất, Graphics về pool
      const left = await evalJs(
        `(() => { const sc = window.__scene; ${DRIVE(`window.__T0 + ${msg.ms + 160 + 150}`)} return sc.telegraphs.stats().warns; })()`,
      );
      check(left === 0, `${name}: hết ms + mờ thì biến mất (còn ${left})`);
    }
    await thaw();

    // ---- Sóng xung kích lúc đòn TRÒN đáp xuống (đập đất, #629): vòng sóng thẫm nở ra ngoài r, đo bằng điểm ảnh thật ----
    // Đồng hồ vùng báo được điều khiển TAY (như trên) nên phép đo tất định, không phụ thuộc máy chậm / nhanh.
    // Chuyển động bình thường: lúc ms + 40 vòng sóng ở r * (1 + 0,2 * easeOut) ~ r * 1,127; giảm chuyển động: KHÔNG nở (vòng đứng ở r) và KHÔNG chớp.
    for (const reducedMode of [true, false]) {
      const tag = reducedMode ? "giảm chuyển động" : "chuyển động thường";
      await open(q, { reduced: reducedMode });
      // sóng xung kích là của hình vẽ bằng nét (giảm chuyển động, bậc Thấp, Canvas 2D); hình BD có ca riêng ở dưới
      await evalJs("window.__scene.telegraphs.deps.warnImage = undefined; 0");
      const calmB = await calmSpot();
      check(!!calmB, `sóng xung kích (${tag}): tìm được chỗ yên tĩnh`);
      if (!calmB) continue;
      const bcx = await evalJs("window.__scene.predX");
      const bcy = await evalJs("window.__scene.predY");
      const R = 90;
      const MS = 600;
      const DT = 40;
      const burstMsg = { kind: "warn", shape: "circle", x: bcx + 200, y: bcy, r: R, ms: MS };
      await freeze();
      await clear();
      await act("window.__scene.telegraphs.clear()", "burstbefore");
      // phát vùng báo, nhảy tới ms + DT ở thời điểm ảo, chụp ở khung kế tiếp
      const bi = await act(
        `window.__T0 = sc.time.now; sc.telegraphs.warn(${JSON.stringify(burstMsg)}, window.__T0); ${DRIVE(`window.__T0 + ${MS + DT}`)}`,
        "burstpost",
        `window.__T0 + ${MS + DT}`,
      );
      await thaw();
      const kb = bi.w / bi.wvw;
      const cb = toPx(bi, burstMsg.x, burstMsg.y);
      const scaleWant = reducedMode ? 1 : 1 + 0.2 * (1 - Math.pow(1 - DT / 140, 3));
      // điểm ảnh TỐI đi (nét viền thẫm 0x8a1c10 của vòng sóng: G và B giảm mạnh; R không giảm vì đỏ thẫm sáng hơn nền cỏ) trong hai vành: SÁT r (0,9 - 1,07 r) và NGOÀI r (1,07 - 1,3 r)
      const ring = JSON.parse(
        await evalJs(`(() => { const A = window.burstbefore, B = window.burstpost, W = ${bi.w};
          const cx = ${cb.x}, cy = ${cb.y}, r0 = ${R * kb}, hi = r0 * 1.3;
          let nIn = 0, nOut = 0, sum = 0;
          for (let y = Math.max(0, Math.floor(cy - hi)); y < Math.min(${bi.h}, Math.ceil(cy + hi)); y++) for (let x = Math.max(0, Math.floor(cx - hi)); x < Math.min(W, Math.ceil(cx + hi)); x++) {
            const d = Math.hypot(x - cx, y - cy); if (d < r0 * 0.9 || d > hi) continue;
            const i = (y * W + x) * 4;
            if ((A[i + 1] - B[i + 1]) > 35 && (A[i + 2] - B[i + 2]) > 25) { if (d <= r0 * 1.07) nIn++; else { nOut++; sum += d; } }
          }
          return JSON.stringify({ nIn, nOut, mean: nOut ? sum / nOut : 0 }); })()`),
      );
      if (reducedMode) {
        check(
          ring.nIn > 100 && ring.nOut < 40,
          `sóng xung kích (${tag}): vòng sóng đứng đúng r (${ring.nIn} điểm ảnh tối sát r, ${ring.nOut} ở ngoài r * 1,07: KHÔNG nở)`,
        );
      } else {
        const wantD = R * kb * scaleWant;
        check(
          ring.nOut > 300 && Math.abs(ring.mean - wantD) <= 4,
          `sóng xung kích (${tag}): ${ring.nOut} điểm ảnh tối ở ngoài r, bán kính trung bình ${ring.mean.toFixed(1)} px khớp r * ${scaleWant.toFixed(3)} * zoom ${kb.toFixed(3)} = ${wantD.toFixed(1)} px (±4)`,
        );
      }
      await clear();
    }

    // ---- Đạn: đúng chỗ theo speed / angle, đúng màu hệ, hết tầm thì biến mất (mở lại bình thường: có nhịp thở, ngân sách đủ) ----
    await open(q);
    await freeze();
    await clear();
    const bx = (await evalJs("window.__scene.predX")) - 380;
    // dọc phố lớn (hàng 49): thấp hơn nữa là phố chợ, đạn sinh trong nhà thì bị tường chặn ngay
    const by = (await evalJs("window.__scene.predY")) + 24;
    const bolt = { kind: "bolt", x: bx, y: by, angle: 0, speed: 260, range: 640, element: "thuy" };
    await act("window.__scene.telegraphs.clear()", "boltbase");
    // phát tin rồi vẽ ở THỜI ĐIỂM ẢO T0 + 300 ms, chụp ở khung kế tiếp
    const info = await act(
      `${emit(bolt)}; window.__T0 = sc.time.now; ${DRIVE("window.__T0 + 300")}`,
      "bolt1",
      "window.__T0 + 300",
    );
    const b = info.bolts[0];
    check(info.stats.bolts === 1 && info.bolts.length === 1 && !!b, "tin bolt => 1 đạn sống");
    // vị trí tính cùng thời điểm ảo với hình vừa vẽ
    check(
      b && Math.abs(b.y - by) < 0.5 && b.x >= bx - 0.5 && b.x <= bx + 640 + 0.5,
      `đạn nằm trên đường bắn (x ${b?.x?.toFixed(1)}, y ${b?.y?.toFixed(1)}; đường y = ${by})`,
    );
    // 6 mẫu cách nhau 120 ms ẢO: đạn tiến đều theo speed (độ chênh vị trí / độ chênh thời gian ~ 260 px/s)
    const samples = await J(`(() => { const sc = window.__scene, t0 = window.__T0, out = [];
      for (let k = 0; k < 6; k++) { ${DRIVE("t0 + k * 120")} const s = sc.telegraphs.snapshot(t0 + k * 120).bolts[0]; if (s) out.push({ t: t0 + k * 120, x: s.x, y: s.y }); }
      return out; })()`);
    check(samples.length === 6, `lấy được ${samples.length} / 6 mẫu vị trí đạn`);
    let okSpeed = true;
    let note = "";
    for (let i = 1; i < samples.length; i++) {
      const dt = (samples[i].t - samples[i - 1].t) / 1000;
      const v = (samples[i].x - samples[i - 1].x) / dt;
      if (!(Math.abs(v - 260) < 6)) {
        okSpeed = false;
        note += ` ${v.toFixed(0)}`;
      }
    }
    check(okSpeed, `tốc độ đạn đo từ các mẫu ~ 260 px/s${okSpeed ? "" : " (lệch:" + note + ")"}`);
    // màu hệ thủy #4a90e2 (74, 144, 226): lõi đạn đứng đúng chỗ trong ảnh chụp. Đo ở thời điểm ảo 0 ms (đạn vừa xuất hiện): màu lõi hệ thủy lệch dần khỏi #4a90e2 khi đạn bay
    // (đo 30/11 với dung sai 40: +40 điểm ảnh ở 0 ms, +29 ở 16 ms, +13 ở 33 ms, +9 ở 50 ms, 0 từ 80 ms; không đạn = 0), nên chụp 'ở khung kế tiếp' theo giờ tường chỉ đạt khi khung nhanh.
    const info2 = await act(
      `sc.telegraphs.clear(); ${emit({ ...bolt, speed: 120 })}; window.__T0 = sc.time.now; ${DRIVE("window.__T0")}`,
      "bolt2",
      "window.__T0",
    );
    const b2 = info2.bolts[0];
    const bp = toPx(info2, b2.x, b2.y);
    const blue = await nearColor("bolt2", info2.w, bp.x, bp.y, 10, [74, 144, 226], 40);
    const blueBase = await nearColor("boltbase", info2.w, bp.x, bp.y, 10, [74, 144, 226], 40);
    check(
      blue - blueBase >= 12,
      `lõi đạn (hệ thuỷ, xanh) hiện tại đúng chỗ: +${blue - blueBase} điểm ảnh gần màu #4a90e2`,
    );
    // đạn không hệ => đỏ cam trung tính; đạn hệ hoả => #e8573a
    const info3 = await act(
      `sc.telegraphs.clear(); ${emit({ ...bolt, element: undefined, speed: 120 })}; window.__T0 = sc.time.now; ${DRIVE("window.__T0")}`,
      "bolt3",
      "window.__T0",
    );
    const b3 = info3.bolts[0];
    const bp3 = toPx(info3, b3.x, b3.y);
    const orange = await nearColor("bolt3", info3.w, bp3.x, bp3.y, 10, [255, 96, 80], 30);
    const orangeBase = await nearColor("boltbase", info3.w, bp3.x, bp3.y, 10, [255, 96, 80], 30);
    check(
      orange - orangeBase >= 12,
      `đạn không hệ: lõi đỏ cam trung tính (+${orange - orangeBase} điểm ảnh)`,
    );
    // hết tầm thì biến mất: bay 400 px / 800 px/s = 500 ms rồi mờ 90 ms (thời điểm ảo)
    const gone = await J(`(() => { const sc = window.__scene; sc.telegraphs.clear();
      ${emit({ ...bolt, speed: 800, range: 400 })}; const T0 = sc.time.now; const alive0 = sc.telegraphs.stats().bolts;
      ${DRIVE("T0 + 500 + 90 + 150")} return { alive0, alive1: sc.telegraphs.stats().bolts }; })()`);
    check(
      gone.alive0 === 1 && gone.alive1 === 0,
      `bay hết tầm (400 px / 800 px/s) rồi mờ thì biến mất (${gone.alive0} -> ${gone.alive1})`,
    );

    // ---- Đạn cắt tầm ở ô chặn (máy chủ dừng đạn ở tường nên hình không được bay xuyên): dò ô chặn gần nhất quanh mình trên bản đồ THẬT của cảnh ----
    await clear();
    const wall =
      await J(`(() => { const sc = window.__scene, x = sc.predX, y = sc.predY; let best = null;
      for (let k = 0; k < 32; k++) { const a = (k * Math.PI) / 16, ux = Math.cos(a), uy = Math.sin(a);
        for (let d = 8; d <= 500; d += 4) if (sc.map.isBlockedPx(x + ux * d, y + uy * d)) { if (!best || d < best.d) best = { a, d, x, y }; break; } }
      return best; })()`);
    if (!wall) {
      console.log("  (bỏ qua: không có ô chặn trong 500 px quanh chỗ đứng ở cảnh này)");
    } else {
      // ngay sau khi phát, đọc quãng bay ở một "bây giờ" rất xa: bằng đúng tầm đã cắt
      const farTravel = (msg) =>
        evalJs(
          `(() => { const sc = window.__scene; sc.telegraphs.clear(); ${emit(msg)}; const b = sc.telegraphs.snapshot(sc.time.now + 60000).bolts[0]; return b ? b.travelled : -1; })()`,
        );
      const base = { kind: "bolt", x: wall.x, y: wall.y, angle: wall.a, speed: 800 };
      const clipped = await farTravel({ ...base, range: 900 });
      check(
        clipped > wall.d - 6 && clipped <= wall.d + 0.5,
        `đạn bắn vào tường cách ${wall.d} px: tầm vẽ bị cắt còn ${clipped.toFixed?.(1) ?? clipped} px (không bay hết 900 px xuyên tường)`,
      );
      const shortRange = Math.max(2, wall.d - 12);
      const unclipped = await farTravel({ ...base, range: shortRange });
      check(
        Math.abs(unclipped - shortRange) < 0.01,
        `tầm ngắn hơn tường (${shortRange} px): giữ nguyên, không bị cắt (${unclipped})`,
      );
      await clear();
    }

    // ---- Báo động khi mình đứng TRONG vùng: viền trắng dày + một tiếng báo cho mỗi vùng; ngoài vùng thì không ----
    // Đồng hồ tay: `danger` / tiếng báo được tính trong lần vẽ `update(T)`; vẽ ở T0 + 100 ms rồi T0 + 600 ms ảo (0,5 s đứng yên sau đó)
    await clear();
    const cues0 = await evalJs("window.__scene.dangerCues");
    await act("window.__scene.telegraphs.clear()", "dangerbase");
    // vùng A bao lấy mình (tâm lệch 20 px, r = 90); vùng B cách xa 420 px (không bao)
    const dInfo = await act(
      `sc.room.emit("fx", { kind: "warn", shape: "circle", x: sc.predX + 20, y: sc.predY, r: 90, ms: 6000 });
       sc.room.emit("fx", { kind: "warn", shape: "circle", x: sc.predX + 420, y: sc.predY, r: 90, ms: 6000 });
       window.__T0 = sc.time.now; ${DRIVE("window.__T0 + 100")}`,
      "dangerpost",
      "window.__T0 + 100",
    );
    const dW = [...dInfo.warns].sort((a, b) => a.x - b.x);
    check(
      dW.length === 2 && dW[0].danger === true && dW[1].danger === false,
      `vùng bao lấy mình: danger = true; vùng cách xa: danger = false (${dW.map((w) => w.danger).join(", ")})`,
    );
    check(
      (await evalJs("window.__scene.dangerCues")) === cues0 + 1,
      `đúng MỘT tiếng báo cho vùng bao lấy mình (${(await evalJs("window.__scene.dangerCues")) - cues0})`,
    );
    // đứng yên thêm 0,5 giây ảo (vẽ lại ở T0 + 600): KHÔNG báo lặp lại
    const dInfo2 = await act(DRIVE("window.__T0 + 600"), "dangerpost2", "window.__T0 + 600");
    check(
      (await evalJs("window.__scene.dangerCues")) === cues0 + 1,
      "đứng yên trong vùng thêm 0,5 giây: KHÔNG báo lặp lại",
    );
    // điểm ảnh: viền của vùng bao mình là TRẮNG, viền vùng xa là màu cam nhạt (cạnh trái của mỗi vùng)
    const k2 = dInfo2.w / dInfo2.wvw;
    const edge = (w) => toPx(dInfo2, w.x - w.r, w.y);
    const eA = edge(dW[0]);
    const eB = edge(dW[1]);
    const whiteA =
      (await nearColor("dangerpost2", dInfo2.w, eA.x, eA.y, 4 * k2, [255, 255, 255], 30)) -
      (await nearColor("dangerbase", dInfo2.w, eA.x, eA.y, 4 * k2, [255, 255, 255], 30));
    const whiteB =
      (await nearColor("dangerpost2", dInfo2.w, eB.x, eB.y, 4 * k2, [255, 255, 255], 30)) -
      (await nearColor("dangerbase", dInfo2.w, eB.x, eB.y, 4 * k2, [255, 255, 255], 30));
    check(
      whiteA >= 12 && whiteB <= 3,
      `viền vùng bao mình trắng (+${whiteA} điểm ảnh trắng ở cạnh trái), viền vùng xa không (+${whiteB})`,
    );
    // bước ra khỏi vùng: danger tắt, không báo thêm
    await evalJs(
      `(() => { const sc = window.__scene; sc.predX += 300; ${DRIVE("window.__T0 + 700")} return 1; })()`,
    );
    const out = await J("window.__scene.telegraphs.snapshot(window.__T0 + 700).warns");
    check(
      out.every((w) => w.danger === false) &&
        (await evalJs("window.__scene.dangerCues")) === cues0 + 1,
      "bước ra ngoài (cách 280 px): danger tắt, không báo thêm",
    );
    await evalJs("(() => { const sc = window.__scene; sc.predX -= 300; return 1; })()");
    await thaw();

    // ---- VÒNG THẬT (dây nối): vòng cập nhật CỦA CẢNH gọi `telegraphs.update(now)` để gỡ vùng báo / đạn hết hạn. Các ca trên dùng đồng hồ tay nên không thấy dòng nối này;
    // bỏ dòng `this.telegraphs.update(now)` ở WorldScene thì vùng / đạn không bao giờ hết hạn và hai ca dưới ĐỎ. Chờ theo điều kiện, không `sleep`.
    await clear();
    const lw = await J(`(() => { const sc = window.__scene;
      sc.room.emit("fx", { kind: "warn", shape: "circle", x: sc.predX + 200, y: sc.predY, r: 60, ms: 400 });
      return sc.telegraphs.stats().warns; })()`);
    check(lw === 1, `vòng thật: vừa phát vùng báo ms = 400 có 1 vùng sống (${lw})`);
    check(
      await until(async () => (await stats()).warns === 0, 30000),
      "vòng thật: vòng cập nhật của cảnh tự gỡ vùng báo hết hạn (dây nối telegraphs.update)",
    );
    const lb = await J(`(() => { const sc = window.__scene;
      sc.room.emit("fx", { kind: "bolt", x: sc.predX - 300, y: sc.predY + 100, angle: 0, speed: 800, range: 400, element: "thuy" });
      return sc.telegraphs.stats().bolts; })()`);
    check(lb === 1, `vòng thật: vừa phát đạn 400 px / 800 px/s có 1 đạn sống (${lb})`);
    check(
      await until(async () => (await stats()).bolts === 0, 30000),
      "vòng thật: vòng cập nhật của cảnh tự gỡ đạn bay hết tầm (dây nối telegraphs.update)",
    );
    await clear();

    // ---- Trần theo bậc, tái dùng, không rò, tin hỏng ----
    await clear();
    const lim = LIMITS[q];
    const before = await stats();
    const full = await J(`(() => { const sc = window.__scene;
      for (let i = 0; i < 40; i++) sc.room.emit("fx", { kind: "warn", shape: "circle", x: sc.predX + i * 3, y: sc.predY, r: 50, ms: 2500 });
      for (let i = 0; i < 80; i++) sc.room.emit("fx", { kind: "bolt", x: sc.predX, y: sc.predY + i, angle: 0, speed: 50, range: 900 });
      return sc.telegraphs.stats(); })()`);
    check(
      full.warns === lim.warns && full.bolts === lim.bolts,
      `trần bậc ${q}: ${full.warns} vùng báo (<= ${lim.warns}), ${full.bolts} đạn (<= ${lim.bolts}) sau 40 + 80 tin`,
    );
    check(
      full.recycledWarns - before.recycledWarns === 40 - lim.warns &&
        full.recycledBolts - before.recycledBolts === 80 - lim.bolts,
      `vượt trần thì tái dùng, không bỏ tin: ${full.recycledWarns - before.recycledWarns} / ${full.recycledBolts - before.recycledBolts} lần`,
    );
    const g0 = full.graphics;
    await clear();
    const g1 = await evalJs(`(() => { const sc = window.__scene;
      for (let i = 0; i < 40; i++) sc.room.emit("fx", { kind: "warn", shape: "cone", x: sc.predX, y: sc.predY, r: 80, ms: 400 });
      return sc.telegraphs.stats().graphics; })()`);
    check(g1 === g0, `phát lại sau khi dọn dùng lại pool (Graphics ${g0} -> ${g1})`);
    await clear();
    const rej0 = (await stats()).rejected;
    const bad = await J(`(() => { const sc = window.__scene;
      for (const m of [
        { kind: "warn", shape: "circle", x: NaN, y: 0, r: 10, ms: 100 },
        { kind: "warn", shape: "triangle", x: 0, y: 0, r: 10, ms: 100 },
        { kind: "warn", shape: "circle", x: 0, y: 0, r: -4, ms: 100 },
        { kind: "warn", shape: "constructor", x: 0, y: 0, r: 10, ms: 100 },
        { kind: "bolt", x: 0, y: 0, angle: 0, speed: 0, range: 100 },
        { kind: "bolt", x: 0, y: 0, angle: NaN, speed: 100, range: 100 },
        { kind: "bolt", x: 0, y: 0, angle: 0, speed: 100, range: Infinity },
      ]) sc.room.emit("fx", m);
      return sc.telegraphs.stats(); })()`);
    check(
      bad.warns === 0 && bad.bolts === 0 && bad.rejected - rej0 === 7,
      `7 tin hỏng: không vẽ gì, đếm bỏ ${bad.rejected - rej0}/7`,
    );

    // ---- Hình báo trước BD (#2942): so điểm ảnh của shader với hình đã duyệt ----
    if (q === "high") {
      const co = await waitUntilTrue(
        () => evalJs('window.__scene.textures.exists("bd-nut")'),
        10_000,
        100,
      );
      check(co, "ảnh khe nứt của hình báo trước đã nạp (bậc Cao)");
      await freeze();
      await clear();
      for (const [ma, v] of co ? Object.entries(VUNG_MAU) : []) {
        const { w, h, o } = khungVung(v);
        const shape = { tron: "circle", quat: "cone", duong: "line" }[v.hinh];
        const msg = { kind: "warn", shape, x: 0, y: 0, angle: 0, ms: 1000, ...v };
        // qua ĐÚNG đường tin rồi dựng riêng hình đó lên nền trống, camera 1:1; đọc thẳng bộ đệm của WebGL
        for (const [dt, p, k, dap] of [
          [400, 0.4, 2, 0],
          [900, 0.9, 6, 0],
          [1010, 1, 7, 1],
          [1060, 1, 7, 2],
        ]) {
          const b64 =
            await evalJs(`(() => { const sc = window.__scene, T = sc.telegraphs, g = sc.game.renderer;
            const cu = [T.deps.player, T.deps.inView]; T.deps.player = undefined; T.deps.inView = () => true;
            window.__T0 = sc.time.now; T.warn(${JSON.stringify(msg)}, window.__T0); ${DRIVE(`window.__T0 + ${dt}`)}
            [T.deps.player, T.deps.inView] = cu;
            const { art, g: net } = T.warns[0]; if (!art || net.visible) return "";
            const cam = new sc.cameras.main.constructor(-${o[0]}, -${o[1]}, 1000, 800); cam.setScene(sc);
            cam.setPosition(0, 0).setScroll(-${o[0]}, -${o[1]}); cam.preRender();
            g.preRender(); g.gl.clearColor(0, 0, 0, 0); g.gl.clear(g.gl.COLOR_BUFFER_BIT);
            art.renderWebGL(g, art, cam); g.pipelines.flush();
            const px = new Uint8Array(${w * h * 4});
            g.gl.readPixels(0, g.height - ${h}, ${w}, ${h}, g.gl.RGBA, g.gl.UNSIGNED_BYTE, px); g.postRender();
            let t = ""; for (let i = 0; i < px.length; i += 8192) t += String.fromCharCode(...px.subarray(i, i + 8192));
            T.clear(); return btoa(t); })()`);
          const px = Buffer.from(b64 ?? "", "base64");
          const m = veVung(v, p, k, dap);
          let [n, sai, ngoai] = [0, 0, 0];
          for (let y = 0; y < h && px.length; y++)
            for (let x = 0; x < w; x++) {
              const [i, j] = [(y * w + x) * 4, ((h - 1 - y) * w + x) * 4];
              const a = m.data[i + 3];
              if (!a)
                ngoai += px[j] + px[j + 1] + px[j + 2] > 0 ? 1 : 0; // nền đen; alpha của canvas luôn 255
              else {
                n++;
                if ([0, 1, 2].some((c) => Math.abs((m.data[i + c] * a) / 255 - px[j + c]) > 24))
                  sai++;
              }
            }
          // vết cào của quạt dùng gợn khác (không chép bảng nhiễu vào shader): cho lệch nhiều hơn
          const tran = ma === "BD-03" ? 0.2 : 0.02;
          check(
            n > 5000 && sai / n <= tran && ngoai === 0,
            `${ma} lúc ${dt} ms: ${n} điểm, lệch ${((100 * sai) / n).toFixed(1)} % (<= ${tran * 100} %), ${ngoai} điểm ngoài vùng trúng`,
          );
        }
      }
      await thaw();
    }

    if (q === "high" && SHOTS) {
      await clear();
      // đồng hồ tay: vẽ ở T0 + 2200 ms ảo (vùng gần đầy, đạn đã bay xa) rồi chụp
      await freeze();
      await evalJs(`(() => { const sc = window.__scene; ${FREEZE} sc.cameras.main.centerOn(sc.predX, sc.predY);
        const x = sc.predX, y = sc.predY;
        sc.room.emit("fx", { kind: "warn", shape: "cone", x: x - 250, y: y + 10, r: 180, angle: 0, arc: 1.2, ms: 3000 });
        sc.room.emit("fx", { kind: "warn", shape: "circle", x: x + 150, y: y - 40, r: 90, ms: 3000 });
        sc.room.emit("fx", { kind: "warn", shape: "line", x: x - 60, y: y + 130, r: 280, w: 36, angle: -0.25, ms: 3000 });
        sc.room.emit("fx", { kind: "bolt", x: x - 300, y: y - 120, angle: 0.1, speed: 90, range: 700, element: "thuy" });
        sc.room.emit("fx", { kind: "bolt", x: x - 300, y: y - 90, angle: 0.1, speed: 90, range: 700, element: "hoa" });
        sc.room.emit("fx", { kind: "bolt", x: x - 300, y: y - 60, angle: 0.1, speed: 90, range: 700 });
        ${DRIVE("sc.time.now + 2200")} return 1; })()`);
      await frames(3);
      const png = await send("Page.captureScreenshot", { format: "png" });
      fs.mkdirSync(SHOTS, { recursive: true });
      fs.writeFileSync(
        path.join(SHOTS, "fx-bao-truoc-dan.png"),
        Buffer.from(png.result.data, "base64"),
      );
      await thaw();
    }
  }
  check(pageErrors === 0, `không có lỗi JS trên trang (${pageErrors})`);
  ws.close();
} catch (err) {
  console.error(err);
  failures++;
} finally {
  await cleanup();
}
console.log(failures === 0 ? "\nTẤT CẢ ĐẠT" : `\n${failures} LỖI`);
process.exit(failures === 0 ? 0 : 1);
