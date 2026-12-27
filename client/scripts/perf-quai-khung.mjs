/* global console, setTimeout */
// Đo ĐIỆN THOẠI GIẢ LẬP với gói quái / trùm nhiều khung THẬT (#2659, nợ ghi ở `docs/QUAI_NHIEU_KHUNG.md` mục 5): Chrome thật, 390x844 DPR 2 (cảm ứng), CPU chậm N lần, một bản đồ có gói,
// MỌI loài của gói bản đồ đó nhân `copies` bản đứng trong khung nhìn và đi qua đi lại (kích hoạt khung đi / chạy), đo ở ba bậc đồ hoạ (Thấp = đường cũ không gói; Vừa; Cao):
// FPS + p50 / p95 / lớn nhất của khoảng cách khung (rAF, 6 giây), heap JS, số quái đã gắn `motion`, tổng texture các gói `atlas-mot-*` (MB RGBA, đối chiếu `check:budget`).
// CHỈ CPU được giả lập chậm; GPU là của máy chạy (không phản ánh GPU điện thoại yếu): số này kiểm phần JS / số lần đặt khung, không thay `check:budget` cho VRAM.
//   node client/scripts/perf-quai-khung.mjs [bản đồ = kiem_trach] [số bản mỗi loài = 3] [hệ số chậm CPU = 4] [--url <client đang chạy sẵn>]
// Phục vụ `client/dist` bằng máy chủ tĩnh của chính script: chạy `npm run build -w client` trước. Chạy khi máy RẢNH (đo nhạy với tải): không chạy cùng việc nặng khác.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import WebSocket from "ws";
import { resolveDistUrl } from "./dist-url.mjs";
import { launchChrome } from "./chrome-launch.mjs";
import { waitUntilTrue } from "./chrome-wait.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const PACK_LIST = path.join(here, "../src/gfx/anim/mon-motion-packs.json");
const argUrl = process.argv.includes("--url")
  ? process.argv[process.argv.indexOf("--url") + 1]
  : "";
const pos = process.argv
  .slice(2)
  .filter((a, i, arr) => !a.startsWith("--") && arr[i - 1] !== "--url");
const BASE = await resolveDistUrl(argUrl);
const MAP = pos[0] || "kiem_trach";
const COPIES = Number(pos[1] || 3);
const CPU = Number(pos[2] || 4);
const PACKS = JSON.parse(fs.readFileSync(PACK_LIST, "utf8")).filter((p) => p.maps.includes(MAP));
const kinds = PACKS.flatMap((p) => p.kinds);
console.log(
  `bản đồ ${MAP}: ${PACKS.length} gói, ${kinds.length} loài x ${COPIES} = ${kinds.length * COPIES} quái; CPU ${CPU}x`,
);
const launched = await launchChrome({ name: "perf-qk", extraArgs: [] });
const ws = new WebSocket(launched.page.webSocketDebuggerUrl);
await new Promise((r, j) => {
  ws.onopen = r;
  ws.onerror = j;
});
let id = 1;
const pend = new Map();
let errs = 0;
ws.onmessage = (e) => {
  const m = JSON.parse(e.data);
  if (m.method === "Runtime.exceptionThrown") errs++;
  if (m.id && pend.has(m.id)) {
    pend.get(m.id)(m);
    pend.delete(m.id);
  }
};
const send = (method, params = {}) =>
  new Promise((res) => {
    const i = id++;
    pend.set(i, res);
    ws.send(JSON.stringify({ id: i, method, params }));
  });
const ev = async (expression) => {
  const r = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
  if (r.result?.exceptionDetails)
    throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 400));
  return r.result?.result?.value;
};
await send("Runtime.enable");
await send("Page.enable");
await send("Network.enable");
await send("Network.setBypassServiceWorker", { bypass: true });
await send("Emulation.setDeviceMetricsOverride", {
  width: 390,
  height: 844,
  deviceScaleFactor: 2,
  mobile: true,
});
await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
const rows = [];
for (const tier of ["low", "mid", "high"]) {
  await send("Emulation.setCPUThrottlingRate", { rate: 1 });
  await send("Page.addScriptToEvaluateOnNewDocument", {
    source: `try{localStorage.setItem('tg_newbie_guide_dismissed','1');localStorage.setItem('tg_quality','${tier}');localStorage.setItem('tg_reduced_motion','0');}catch(e){}`,
  });
  await ev("window.__old = true; 0");
  await send("Page.navigate", { url: `${BASE}/?skills=mock&n=2&debug=1` });
  const ok = await waitUntilTrue(
    () =>
      ev(
        "Boolean(!window.__old && window.__scene?.sys?.isActive() && window.__scene?.me?.() && window.__getMap)",
      ),
    60000,
    200,
  );
  if (!ok) throw new Error("cảnh chưa sẵn sàng");
  await ev(`(() => { const sc = window.__scene; sc.changeMap(sc.room, window.__getMap(${JSON.stringify(MAP)})); const me = sc.me(), t = sc.map.townPx; me.x = t.x; me.y = t.y; sc.predX = t.x; sc.predY = t.y; sc.pending.length = 0;
    sc.state.monsters.clear(); const ks = ${JSON.stringify(kinds)}; let i = 0; window.__base = [];
    for (let c = 0; c < ${COPIES}; c++) for (const kind of ks) { const col = i % 6, row = Math.floor(i / 6); const x = t.x - 125 + col * 50, y = t.y - 100 + row * 40; const key = 'p-' + kind + '-' + c; sc.state.monsters.set(key, { kind, x, y, hp: 40, maxHp: 40, angle: 0 }); window.__base.push([key, x, y]); i++; }
    sc.cameras.main.stopFollow(); sc.cameras.main.centerOn(t.x, t.y); return i; })()`);
  // chờ gói về (bậc Thấp: không có gói, đường cũ)
  const want = tier !== "low";
  await waitUntilTrue(
    () =>
      ev(
        `[...window.__scene.monsters.values()].length > 0 && ${want ? "[...window.__scene.monsters.values()].filter((e) => e.motion).length >= " + Math.floor(kinds.length * COPIES * 0.9) : "true"}`,
      ),
    60000,
    300,
  );
  // quái đi lại (kích hoạt khung đi / chạy)
  await ev(
    `(() => { const sc = window.__scene; let t = 0; window.__walk = setInterval(() => { t += 0.05; for (const [k, x, y] of window.__base) { const m = sc.state.monsters.get(k); if (m) { m.x = x + 18 * Math.sin(t + x); m.y = y + 10 * Math.cos(t + y); } } }, 50); return 1; })()`,
  );
  await send("Emulation.setCPUThrottlingRate", { rate: CPU });
  await new Promise((r) => setTimeout(r, 1500));
  const r = JSON.parse(
    await ev(`new Promise((done) => { const d = []; let last = performance.now(); const t0 = last; const loop = (now) => { d.push(now - last); last = now; if (now - t0 < 6000) requestAnimationFrame(loop); else { d.shift(); d.sort((a, b) => a - b); const sc = window.__scene; let tex = 0, texN = 0; for (const k of sc.textures.getTextureKeys()) { if (!k.startsWith('atlas-mot')) continue; const s = sc.textures.get(k).source[0]; tex += s.width * s.height * 4; texN++; }
    done(JSON.stringify({ n: d.length, fps: Math.round(1000 / (d.reduce((a, b) => a + b, 0) / d.length)), p50: +d[Math.floor(d.length / 2)].toFixed(1), p95: +d[Math.floor(d.length * 0.95)].toFixed(1), max: +d[d.length - 1].toFixed(1), heapMB: Math.round((performance.memory?.usedJSHeapSize ?? 0) / 1048576), texMB: +(tex / 1048576).toFixed(2), texN, withMotion: [...sc.monsters.values()].filter((e) => e.motion).length, total: sc.monsters.size })); } }; requestAnimationFrame(loop); })`),
  );
  rows.push({ tier, cpu: CPU, ...r });
  await ev("clearInterval(window.__walk); 0");
}
console.table(rows);
console.log("lỗi trang:", errs);
await launched.close();
process.exit(0);
