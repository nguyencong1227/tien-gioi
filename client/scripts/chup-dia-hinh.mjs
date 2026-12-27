/* global console, setTimeout, Buffer */
// Chụp cặp CŨ | MỚI của nền tự nhiên (QUYET_DINH_M3 mục 100) trong game thật cho người dùng xem.
//   node client/scripts/chup-dia-hinh.mjs --out /tmp/dh --map trieu_khu --at 64:102,58:16 [--size 1366x768] [--url <client đang chạy>]
// `--at` là các tâm khung hình, tính theo Ô. Ghi `<map>-<x>-<y>-cu.png` / `-moi.png` + in số khung chậm lúc vẽ nền. Chrome thật, HUD ẩn.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import WebSocket from "ws";
import { resolveClientUrl } from "./client-url.mjs";
import { launchChrome } from "./chrome-launch.mjs";
import { waitUntilTrue } from "./chrome-wait.mjs";

const argOf = (n, d) => {
  const i = process.argv.indexOf(n);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : d;
};
const MAP = argOf("--map", "trieu_khu");
// bí cảnh không vào được bằng `?map=`: phòng giả "gục" dựng thẳng bản đồ đó, và khi tắt nền mới thì chỉ có lớp ô cũ
const CAVE = MAP === "bi_canh_linh_hu";
const ENTRY = CAVE ? "dungeon=fallen" : `dungeon=mock&map=${MAP}`;
const OUT = argOf("--out", "");
const AT = argOf("--at", "64:102")
  .split(",")
  .map((p) => p.split(":").map(Number));
const [W, H] = argOf("--size", "1366x768").split("x").map(Number);
if (!OUT) {
  console.error("Thiếu --out <thư mục>");
  process.exit(2);
}
fs.mkdirSync(OUT, { recursive: true });
const BASE_URL = await resolveClientUrl(argOf("--url", ""));

let launched = null;
try {
  launched = await launchChrome({ name: "dia-hinh" });
  const ws = new WebSocket(launched.page.webSocketDebuggerUrl);
  await new Promise((res, rej) => {
    ws.onopen = res;
    ws.onerror = rej;
  });
  let nextId = 1;
  const pending = new Map();
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    pending.get(m.id)?.(m);
    pending.delete(m.id);
  };
  const send = (method, params = {}) =>
    new Promise((res) => {
      pending.set(nextId, res);
      ws.send(JSON.stringify({ id: nextId++, method, params }));
    });
  const ev = async (expression) => {
    const r = await send("Runtime.evaluate", {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (r.result?.exceptionDetails)
      throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 400));
    return r.result?.result?.value;
  };
  const until = async (expr, what) => {
    if (!(await waitUntilTrue(async () => Boolean(await ev(`Boolean(${expr})`)), 90000, 200)))
      throw new Error(`Quá hạn chờ: ${what}`);
  };
  await send("Page.enable");
  await send("Runtime.enable");
  await send("Page.addScriptToEvaluateOnNewDocument", {
    source: `try{localStorage.setItem('tg_quality','mid'); localStorage.setItem('tg_newbie_guide_dismissed','1')}catch(e){}`,
  });
  await send("Emulation.setDeviceMetricsOverride", {
    width: W,
    height: H,
    deviceScaleFactor: 1,
    mobile: false,
  });
  for (const [half, flag] of [
    ["cu", "0"],
    ["moi", "1"],
  ]) {
    await send("Page.navigate", { url: "about:blank" });
    await send("Page.navigate", {
      url: `${BASE_URL}/?${ENTRY}&debug=1&visual=1&scenery=1&diahinh=${flag}`,
    });
    await until(
      CAVE && half === "cu"
        ? `window.__scene?.mapLayer`
        : `window.__scene && window.__scene.visualLayers?.length >= 3 && !document.getElementById("ui")?.hidden`,
      "cảnh sẵn sàng",
    );
    await until(
      `window.__scene.scenery?.state !== "running" && !(window.__scene.scenery?.thamPending > 0)`,
      "cảnh quan rải xong",
    );
    if (half === "moi") await until(`window.__scene.ground`, "chunk nền tự nhiên");
    await new Promise((r) => setTimeout(r, 2000));
    await ev(
      `(() => { for (const sel of ["#ui", "#dungeon-mock-badge", "#duel-mock-badge", "#chat", "#toast", "#death"]) { const e = document.querySelector(sel); if (e) e.style.visibility = "hidden"; } const sc = window.__scene; sc.room.send = () => {}; sc.cameras.main.stopFollow(); return 1; })()`,
    );
    for (const [x, y] of AT) {
      const t =
        await ev(`(async () => { const sc = window.__scene; sc.cameras.main.centerOn(${x * 32}, ${y * 32});
        const f = []; let p = performance.now(); const t0 = p;
        for (let i = 0; i < 1200; i++) { await new Promise((r) => requestAnimationFrame(r)); const n = performance.now(); f.push(n - p); p = n; if (i > 5 && (!sc.ground || sc.ground.missing === 0)) break; }
        f.sort((a, b) => a - b); return { ms: Math.round(p - t0), khung: f.length, giua: +f[f.length >> 1].toFixed(1), max: +f.at(-1).toFixed(1), manh: sc.ground?.count ?? 0, thieu: sc.ground?.missing ?? 0 }; })()`);
      if (t.thieu > 0) throw new Error(`nền chưa vẽ xong ở ${x}:${y}`);
      await new Promise((r) => setTimeout(r, 700));
      const r = await send("Page.captureScreenshot", { format: "png" });
      fs.writeFileSync(
        path.join(OUT, `${MAP}-${x}-${y}-${half}.png`),
        Buffer.from(r.result.data, "base64"),
      );
      console.log(`${MAP} ${x}:${y} ${half}: ${JSON.stringify(t)}`);
    }
  }
} finally {
  if (launched) await launched.close();
}
process.exit(0);
