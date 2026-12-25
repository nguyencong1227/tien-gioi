/* global console, setTimeout, Buffer */
// Chụp cảnh quan của MỘT bản đồ ở nhiều ĐIỂM (tâm camera theo ô) để so trước / sau hai cây mã (QUYET_DINH_M3 mục 96 điểm 5).
//   node client/scripts/chup-canh-quan-diem.mjs --map ho_lam_hai --diem tram:64,98 --out /tmp/anh [--size 1366x768] [--tier high] [--tat] [--dia-hinh] [--url <client đang chạy>]
// Khác `chup-duyet-canh-quan.mjs` (TẮT | BẬT, một cửa sổ dày cây nhất): ở đây tự chọn điểm, luôn BẬT trừ khi có --tat. In số liệu `scene.scenery` để kiểm hình có vẽ thật.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import WebSocket from "ws";
import { launchChrome } from "./chrome-launch.mjs";
import { waitUntilTrue } from "./chrome-wait.mjs";
import { duyetUrl } from "./chup-duyet-url.mjs";
import { resolveClientUrl } from "./client-url.mjs";

const argOf = (n, d) => {
  const i = process.argv.indexOf(n);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : d;
};
const OUT = argOf("--out", "");
const MAP = argOf("--map", "");
const DIEM = argOf("--diem", "")
  .split(";")
  .filter(Boolean)
  .map((d) => {
    const [ten, xy] = d.split(":");
    const [x, y] = xy.split(",").map(Number);
    return { ten, x, y };
  });
if (!OUT || !MAP || DIEM.length === 0) {
  console.error('Cần --map <id> --diem "tên:x,y;tên:x,y" --out <thư mục>');
  process.exit(2);
}
const [W, H] = argOf("--size", "1366x768").split("x").map(Number);
const TIER = argOf("--tier", "high");
/** `--tat`: chụp bản TẮT cảnh quan (hình người chơi đang thấy ở bản đồ chưa duyệt) để làm nửa TRƯỚC. */
const TAT = process.argv.includes("--tat");
const DIA_HINH = process.argv.includes("--dia-hinh") ? "&diahinh=1" : ""; // kèm nền tự nhiên của `gfx/ground/`
fs.mkdirSync(OUT, { recursive: true });
const base = await resolveClientUrl(argOf("--url", ""));
let launched = null;
try {
  launched = await launchChrome({ name: "canh-quan-diem" });
  const ws = new WebSocket(launched.page.webSocketDebuggerUrl);
  await new Promise((res, rej) => {
    ws.onopen = res;
    ws.onerror = rej;
  });
  let nextId = 1;
  const cho = new Map();
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    cho.get(m.id)?.(m);
    cho.delete(m.id);
  };
  const send = (method, params = {}) =>
    new Promise((res) => {
      const id = nextId++;
      cho.set(id, res);
      ws.send(JSON.stringify({ id, method, params }));
    });
  const ev = async (expression) => {
    const r = await send("Runtime.evaluate", { expression, returnByValue: true });
    if (r.result?.exceptionDetails)
      throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 300));
    return r.result?.result?.value;
  };
  await send("Page.enable");
  await send("Page.addScriptToEvaluateOnNewDocument", {
    source: `try{localStorage.setItem('tg_quality','${TIER}');localStorage.setItem('tg_newbie_guide_dismissed','1')}catch(e){}`,
  });
  await send("Emulation.setDeviceMetricsOverride", {
    width: W,
    height: H,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await send("Page.navigate", {
    url:
      duyetUrl({ base, id: MAP, half: TAT ? "tat" : "bat", mode: "scenery", onFlag: "1" }) +
      DIA_HINH,
  });
  const xong = await waitUntilTrue(
    async () =>
      Boolean(
        await ev(
          `(() => { const s = window.__scene, st = s?.scenery; return (${TAT} ? !!s?.map : !!st && st.state !== "running") && !s.retiringTrees.length && !s.pendingGridTiles.length; })()`,
        ),
      ),
    90000,
    250,
  );
  console.log(MAP, JSON.stringify(await ev("window.__scene?.scenery")));
  if (!xong) throw new Error("cảnh quan không xong");
  await new Promise((r) => setTimeout(r, 1500));
  for (const d of DIEM) {
    await ev(
      `(() => { for (const q of ["#ui", "#dungeon-mock-badge", "#duel-mock-badge", "#chat", "#toast"]) { const e = document.querySelector(q); if (e) e.style.visibility = "hidden"; } const sc = window.__scene; sc.room.send = () => {}; sc.predX = 0; sc.predY = 0; sc.cameras.main.stopFollow(); sc.cameras.main.centerOn(${d.x * 32}, ${d.y * 32}); return 1; })()`,
    );
    await new Promise((r) => setTimeout(r, 700));
    const r = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(
      path.join(OUT, `${MAP}-${d.ten}-${W}x${H}.png`),
      Buffer.from(r.result.data, "base64"),
    );
  }
} finally {
  await launched?.close();
}
process.exit(0);
