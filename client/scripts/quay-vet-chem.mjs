/* global console, setTimeout */
/**
 * Chụp VỆT CHÉM của đòn đánh thường trong Chrome thật (#1829, mẫu M3; A yêu cầu ở #1897: ảnh `Graphics` THẬT ở DPR 1 và 2, không phải bản mô phỏng Node, kèm số lệnh vẽ
 * và thời gian `fxSlash` trước / sau). Không cần server (`?duel=mock&debug=1`, phục vụ `client/dist` tĩnh). Mỗi DPR chụp HAI bản: `goc` (`?fx=goc`, bản cũ; mặc định từ mục 81 đã là tự làm: hai cung trơn)
 * và `tulam` (`?fx=tulam`: lưỡi trăng khuyết của `gfx/fx/vet-chem.ts`); thêm một lượt DPR 1 ở bậc chất lượng Thấp (`-thap`).
 * Trong trang gọi ĐÚNG `sc.fxSlash(...)` của game (năm kiểu như tờ ảnh thử: chém phải trắng, chéo lên cam, xuống lục, chém trái lam, đòn quái đỏ 0,6 lần), rút chúng khỏi
 * `activeSlashes` để đứng yên ở khung đầu (không mờ, không phóng), hàng trên trên nền tối, hàng dưới trên nền đất thật của bản đồ. Rồi đo trong MỘT lượt chạy trong trang:
 * số lệnh trong `commandBuffer` của một vệt, thời gian gọi `fxSlash` (tia lửa tắt), và thời gian `sys.render` của cảnh khi có 300 vệt đứng yên.
 * Kịch bản tự kiểm: cờ tắt thì vệt là 2 nét / 0 mảng tô, cờ bật thì 1 mảng tô + 1 nét; không tạo `Graphics` ngoài pool; không lỗi JS.
 *
 * Chạy: npm run build -w client && node client/scripts/quay-vet-chem.mjs --out <thư mục>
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
/** Cỡ màn hình giả lập (`--size 360x640` = điện thoại, mặc định 1280x720); dưới 600 px rộng thì bật chế độ di động. */
const SIZE = (() => {
  const m = /^(\d{2,4})x(\d{2,4})$/.exec(argOf("--size", "1280x720"));
  if (!m) throw new Error("--size phải có dạng 1280x720");
  return { w: Number(m[1]), h: Number(m[2]) };
})();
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
  name: "quay-vet-chem",
  extraArgs: ["--window-size=1400,900"],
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

const VARIANTS = [
  { name: "goc", query: "&fx=goc" }, // MẶC ĐỊNH đã là `tulam` (mục 81, #2023): bản cũ phải tường minh
  { name: "tulam", query: "&fx=tulam" },
  // KHÔNG tham số: MẶC ĐỊNH phải ra ĐÚNG bản tự làm (mục 81, #2023); kiểm hình dạng như `tulam`
  { name: "mac-dinh", query: "" },
];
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

  const results = {};
  // [DPR, bậc chất lượng]: thêm bậc Thấp ở 1x theo góp ý của B ở #1897 (đòn của quái là thông tin để né: phải rõ cả ở bậc Thấp)
  for (const [dpr, bac] of [
    [1, "high"],
    [2, "high"],
    [1, "low"],
  ]) {
    await send("Emulation.setDeviceMetricsOverride", {
      width: SIZE.w,
      height: SIZE.h,
      deviceScaleFactor: dpr,
      mobile: SIZE.w < 600,
    });
    for (const v of VARIANTS) {
      await send("Page.navigate", { url: `${BASE_URL}/?duel=mock&debug=1&bac=${bac}${v.query}` });
      await until(
        "Boolean(window.__scene && window.__scene.me && window.__scene.me() && window.__fx)",
      );
      const info = JSON.parse(
        await evalJs(`(async () => {
        const sc = window.__scene, me = sc.me();
        sc.predX = me.x; sc.predY = me.y;
        sc.applyFog = () => {}; sc.stepFog = () => {};
        for (const im of sc.fogImages || []) im.destroy();
        sc.fogImages = [];
        const cvs = sc.game.canvas;
        for (const el of document.querySelectorAll('body *')) if (el !== cvs && !el.contains(cvs)) el.style.visibility = 'hidden';
        const cam = sc.cameras.main;
        cam.stopFollow && cam.stopFollow();
        cam.centerOn(me.x, me.y);
        const frames = (n) => new Promise((res) => { let i = 0; const st = () => (++i >= n ? res(0) : requestAnimationFrame(st)); requestAnimationFrame(st); });
        const realFx = sc.playFxPoints;
        sc.playFxPoints = () => {}; // tia lửa hai đầu cung là hạt (M2), không thuộc hình vệt chém
        const countG = () => sc.children.list.filter((o) => o.type === 'Graphics').length;
        // [góc, màu, tỉ lệ]: như tờ ảnh thử của #1897
        const CASES = [[0, 0xffffff, 1], [-Math.PI / 4, 0xff9a3c, 1], [Math.PI / 2, 0x7be08a, 1], [Math.PI, 0x8ecbff, 1], [0, 0xff6050, 0.6]];
        const STEP = 150, ROW = 170, ox = me.x - 300, oy = me.y - 150;
        const bg = sc.add.rectangle(ox + 2 * STEP, oy, 5 * STEP + 20, ROW - 10, 0x23262c).setDepth(oy - 400);
        const frozen = [];
        // đếm lệnh tô / nét bằng cách bọc hai hàm của lớp Graphics (mã lệnh trong commandBuffer lẫn với tham số nên không đếm theo giá trị)
        sc.fxSlash(me.x, me.y, 0, 0xffffff, 0.6);
        const g1 = sc.activeSlashes.pop().g;
        g1.setVisible(false);
        sc.slashPool.push(g1);
        const proto = Object.getPrototypeOf(g1), dem = { fill: 0, stroke: 0 };
        const fp = proto.fillPath, sp = proto.strokePath;
        proto.fillPath = function () { dem.fill++; return fp.call(this); };
        proto.strokePath = function () { dem.stroke++; return sp.call(this); };
        for (let row = 0; row < 2; row++)
          CASES.forEach(([ang, color, scale], c) => {
            sc.fxSlash(ox + c * STEP, oy + row * ROW + 8, ang, color, scale);
            frozen.push(sc.activeSlashes.pop().g);
          });
        proto.fillPath = fp; proto.strokePath = sp;
        const shape = { len: frozen[0].commandBuffer.length, fill: dem.fill / frozen.length, stroke: dem.stroke / frozen.length };
        await frames(6);
        const z = cam.zoom;
        const sx = (wx) => (wx - cam.worldView.x) * z, sy = (wy) => (wy - cam.worldView.y) * z;
        const cv = sc.game.canvas.getBoundingClientRect();
        const k = cv.width / sc.game.canvas.width;
        const clip = { x: cv.left + (sx(ox) - 85) * k, y: cv.top + (sy(oy) - 90) * k, w: (5 * STEP + 20) * z * k, h: (2 * ROW + 10) * z * k };
        window.__donVetChem = async () => {
          // ĐO (sau khi chụp): một lượt chạy trong trang
          for (const g of frozen) { g.setVisible(false); sc.slashPool.push(g); }
          bg.destroy();
          const g0 = countG();
          const N = 20000;
          const t0 = performance.now();
          for (let i = 0; i < N; i++) {
            sc.fxSlash(me.x, me.y, i * 0.01, 0xffffff, 1);
            const it = sc.activeSlashes.pop();
            it.g.setVisible(false);
            sc.slashPool.push(it.g);
          }
          const callUs = ((performance.now() - t0) / N) * 1000;
          const grew = countG() - g0;
          // thời gian vẽ của cảnh với 300 vệt đứng yên so với 0 vệt
          const sys = sc.sys, orig = sys.render;
          let acc = 0, n = 0;
          sys.render = function (r) { const a = performance.now(); orig.call(this, r); acc += performance.now() - a; n++; };
          const measure = async () => { await frames(10); acc = 0; n = 0; await frames(90); return acc / Math.max(1, n); };
          const base = await measure();
          const held = [];
          for (let i = 0; i < 300; i++) {
            sc.fxSlash(me.x - 280 + (i % 20) * 28, me.y - 150 + Math.floor(i / 20) * 20, i * 0.4, 0xffffff, 1);
            held.push(sc.activeSlashes.pop().g);
          }
          const with300 = await measure();
          sys.render = orig;
          for (const g of held) { g.setVisible(false); sc.slashPool.push(g); }
          sc.playFxPoints = realFx;
          return JSON.stringify({ callUs, grew, renderBaseMs: base, render300Ms: with300 });
        };
        return JSON.stringify({ zoom: z, canvas: [sc.game.canvas.width, sc.game.canvas.height], search: location.search, bac: localStorage.getItem('tg_quality'), shape, clip, graphics: countG(), active: sc.activeSlashes.length });
      })()`),
      );
      const c = info.clip;
      const shot = await send("Page.captureScreenshot", {
        format: "png",
        clip: { x: Math.max(0, c.x), y: Math.max(0, c.y), width: c.w, height: c.h, scale: 1 },
      });
      const file = path.join(
        OUT,
        `vet-chem-dpr${dpr}${bac === "low" ? "-thap" : ""}-${v.name}.png`,
      );
      fs.writeFileSync(file, Buffer.from(shot.result.data, "base64"));
      const m = JSON.parse(await evalJs("window.__donVetChem()"));
      results[`dpr${dpr}-${bac}-${v.name}`] = { ...info.shape, ...m };
      console.log(
        `DPR ${dpr} bậc ${info.bac} ${v.name}: zoom ${info.zoom}, canvas ${info.canvas.join("x")}, một vệt = ${info.shape.len} ô lệnh (${info.shape.fill} mảng tô, ${info.shape.stroke} nét); fxSlash ${m.callUs.toFixed(2)} µs / lần; vẽ cảnh ${m.renderBaseMs.toFixed(3)} ms -> ${m.render300Ms.toFixed(3)} ms với 300 vệt (${(((m.render300Ms - m.renderBaseMs) / 300) * 1000).toFixed(1)} µs / vệt / khung); Graphics thêm ngoài pool: ${m.grew} -> ${file}`,
      );
      const want = v.name === "goc" ? [0, 2] : [1, 1];
      if (info.shape.fill !== want[0] || info.shape.stroke !== want[1]) {
        failed++;
        console.error(
          `  ✗ ${v.name}: ${info.shape.fill} mảng tô / ${info.shape.stroke} nét, cần ${want.join(" / ")}`,
        );
      }
      if (m.grew !== 0) {
        failed++;
        console.error(`  ✗ ${v.name}: tạo thêm ${m.grew} Graphics ngoài pool`);
      }
    }
  }
  fs.writeFileSync(path.join(OUT, "vet-chem-so-do.json"), JSON.stringify(results, null, 2) + "\n");
  if (pageErrors) {
    failed++;
    console.error(`✗ ${pageErrors} lỗi JS trên trang`);
  }
} finally {
  await cleanup();
}
process.exit(failed ? 1 : 0);
