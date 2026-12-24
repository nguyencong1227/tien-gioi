/* global console, setTimeout, Buffer */
// Chụp cặp TẮT | BẬT cảnh quan cho trang duyệt đồ hoạ của người dùng (docs/screenshots/canh-quan-duyet/, điều kiện 11 của L5 ở docs/THIET_KE_CANH_DA_DANG.md).
//
//   node client/scripts/chup-duyet-canh-quan.mjs --out /tmp/anh-duyet [--maps lac_ha,hac_phong] [--url <client đang chạy>] [--on-flag 1|auto] [--mode scenery|fx] [--tier low|mid|high|ultra]
//   `--mode fx` (#2628): cặp TẮT | BẬT của HIỆU ỨNG thêm `hieu_ung` (cả hai nửa `scenery=1&weather=1`, nửa TẮT `sceneryfx=0`, nửa BẬT `sceneryfx=1`; mặc định của game đã BẬT từ mục 98); nửa BẬT chụp ngay sau một lần phát hạt để hạt còn sống.
//   python3 client/scripts/ghep-duyet-canh-quan.py /tmp/anh-duyet docs/screenshots/canh-quan-duyet     (ghép nhãn + nén webp; tự đọc `mode.txt` do script này ghi nên nhãn đúng chế độ: `fx` là "BẬT (thêm hiệu ứng)")
//
// Mỗi bản đồ x (360x640, 1366x768): Chrome thật, bậc Vừa, DPR 1, HUD ẩn, nhân vật ngoài khung, CÙNG vị trí camera ở hai nửa = cửa sổ nhiều ô cây + đá (T.Tree / T.Rock) nhất; nửa BẬT chờ cảnh quan
// XONG (`state done` + hết cây chờ huỷ + hết thảm chờ ghi). Mặc định chụp mọi bản đồ có `scenery.json` THẬT trong `client/public/packs`. Ghi `<id>-<WxH>-tat.png` / `-bat.png`.
// Nửa TẮT truyền `&scenery=0` tường minh (không phụ thuộc mặc định, vì cảnh quan BẬT mặc định từ L5 PR3); `--on-flag` chỉ đổi giá trị cờ của nửa BẬT.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import WebSocket from "ws";
import { resolveClientUrl } from "./client-url.mjs";
import { launchChrome } from "./chrome-launch.mjs";
import { waitUntilTrue } from "./chrome-wait.mjs";
import { duyetTier, duyetUrl } from "./chup-duyet-url.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const argOf = (n, d) => {
  const i = process.argv.indexOf(n);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : d;
};
const OUT = argOf("--out", "");
if (!OUT) {
  console.error("Thiếu --out <thư mục>");
  process.exit(2);
}
fs.mkdirSync(OUT, { recursive: true });
const ON_FLAG = argOf("--on-flag", "1");
const MODE = argOf("--mode", "scenery");
const TIER = duyetTier(argOf("--tier", ""));
const packsDir = path.resolve(here, "../public/packs");
const defaultMaps = fs
  .readdirSync(packsDir)
  .filter((d) => d.startsWith("map-") && fs.existsSync(path.join(packsDir, d, "scenery.json")))
  .map((d) => d.slice(4))
  .sort();
const MAPS = argOf("--maps", defaultMaps.join(",")).split(",").filter(Boolean);
const VIEWS = [
  [360, 640],
  [1366, 768],
];
const BASE_URL = await resolveClientUrl(argOf("--url", ""));

let launched = null;
try {
  launched = await launchChrome({ name: "duyet" });
  const ws = new WebSocket(launched.page.webSocketDebuggerUrl);
  await new Promise((res, rej) => {
    ws.onopen = res;
    ws.onerror = rej;
  });
  let nextId = 1;
  const pending = new Map();
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) {
      pending.get(m.id)(m);
      pending.delete(m.id);
    }
  };
  const send = (method, params = {}) =>
    new Promise((res) => {
      const id = nextId++;
      pending.set(id, res);
      ws.send(JSON.stringify({ id, method, params }));
    });
  const ev = async (expr) => {
    const r = await send("Runtime.evaluate", {
      expression: expr,
      returnByValue: true,
      awaitPromise: true,
    });
    if (r.result?.exceptionDetails)
      throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 300));
    return r.result?.result?.value;
  };
  await send("Page.enable");
  await send("Runtime.enable");
  await send("Page.addScriptToEvaluateOnNewDocument", {
    source: `try{localStorage.setItem('tg_quality','${TIER}'); localStorage.setItem('tg_newbie_guide_dismissed','1')}catch(e){}`,
  });
  for (const id of MAPS)
    for (const [W, H] of VIEWS) {
      const shots = {};
      let center = null;
      for (const flag of ["tat", "bat"]) {
        await send("Emulation.setDeviceMetricsOverride", {
          width: W,
          height: H,
          deviceScaleFactor: 1,
          mobile: false,
        });
        await send("Page.navigate", { url: "about:blank" });
        await send("Page.navigate", {
          url: duyetUrl({ base: BASE_URL, id, half: flag, mode: MODE, onFlag: ON_FLAG }),
        });
        const ready = await waitUntilTrue(
          async () =>
            Boolean(
              await ev(
                `Boolean(window.__scene && window.__scene.visualLayers && window.__scene.visualLayers.length >= 3 && window.__scene.visualTrees.length > 0 && !document.getElementById("ui")?.hidden)`,
              ),
            ),
          90000,
          250,
        );
        if (!ready) throw new Error(`${id} ${W}x${H} ${flag}: cảnh không sẵn sàng`);
        if (flag === "bat" || MODE === "fx") {
          const done = await waitUntilTrue(
            async () =>
              Boolean(
                await ev(
                  `(() => { const s = window.__scene, st = s.scenery; return !!st && st.state === "done" && (!s.retiringTrees || s.retiringTrees.length === 0) && !(st.thamPending > 0) && (!s.pendingGridTiles || s.pendingGridTiles.length === 0); })()`,
                ),
              ),
            90000,
            250,
          );
          if (!done)
            throw new Error(
              `${id} ${W}x${H}: cảnh quan không xong: ${JSON.stringify(await ev("window.__scene.scenery"))}`,
            );
        }
        await new Promise((r) => setTimeout(r, 2500));
        await ev(
          `(() => { for (const sel of ["#ui", "#dungeon-mock-badge", "#duel-mock-badge", "#chat", "#toast"]) { const e = document.querySelector(sel); if (e) e.style.visibility = "hidden"; } window.__scene.room.send = () => {}; return 1; })()`,
        );
        if (!center) {
          center =
            await ev(`(() => { const sc = window.__scene, m = sc.map, w = m.def.w, h = m.def.h, T = 32;
            const WW = Math.ceil(${W} / T), WH = Math.ceil(${H} / T);
            const pref = new Uint32Array((w + 1) * (h + 1));
            for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const t = m.tiles[y * w + x]; pref[(y + 1) * (w + 1) + x + 1] = pref[y * (w + 1) + x + 1] + pref[(y + 1) * (w + 1) + x] - pref[y * (w + 1) + x] + (t === 4 || t === 5 ? 1 : 0); }
            let best = { n: -1, x: 0, y: 0 };
            for (let y0 = 0; y0 + WH <= h; y0 += 2) for (let x0 = 0; x0 + WW <= w; x0 += 2) { const n = pref[(y0 + WH) * (w + 1) + x0 + WW] - pref[y0 * (w + 1) + x0 + WW] - pref[(y0 + WH) * (w + 1) + x0] + pref[y0 * (w + 1) + x0]; if (n > best.n) best = { n, x: x0, y: y0 }; }
            return { cx: (best.x + WW / 2) * T, cy: (best.y + WH / 2) * T }; })()`);
        }
        await ev(
          `(() => { const sc = window.__scene; sc.predX = 0; sc.predY = 0; sc.cameras.main.stopFollow(); sc.cameras.main.centerOn(${center.cx}, ${center.cy}); return 1; })()`,
        );
        await new Promise((r) => setTimeout(r, 900));
        if (MODE === "fx" && flag === "bat") {
          // chụp NGAY SAU một lần phát hạt của bộ thêm (nhịp ~2 s) để hạt còn sống; bậc Thấp không có bộ nào (`emitters` rỗng) thì chụp luôn
          const n = Number(await ev(`window.__scene.scenery?.fx?.emitters?.length ?? -1`));
          if (n < 0)
            throw new Error(`${id} ${W}x${H}: không có scenery.fx (cờ sceneryfx chưa được nhận)`);
          if (n > 0) {
            const p0 = Number(await ev(`window.__scene.scenery.fx.played`));
            const fired = await waitUntilTrue(
              async () => Number(await ev(`window.__scene.scenery.fx.played`)) > p0,
              15000,
              100,
            );
            if (!fired) throw new Error(`${id} ${W}x${H}: bộ hạt thêm không phát trong 15 s`);
            await new Promise((r) => setTimeout(r, 700));
          }
          console.log(`  ${id} ${W}x${H}: ${n} bộ hạt thêm (${TIER})`);
        }
        const r = await send("Page.captureScreenshot", { format: "png" });
        shots[flag] = Buffer.from(r.result.data, "base64");
      }
      fs.writeFileSync(path.join(OUT, `${id}-${W}x${H}-tat.png`), shots.tat);
      fs.writeFileSync(path.join(OUT, `${id}-${W}x${H}-bat.png`), shots.bat);
      fs.writeFileSync(path.join(OUT, "mode.txt"), MODE); // dấu chế độ cho `ghep-duyet-canh-quan.py` (nhãn "BẬT (thêm hiệu ứng)" ở chế độ fx)
      console.log(
        `${id} ${W}x${H}: xong (camera ${Math.round(center.cx)},${Math.round(center.cy)})`,
      );
    }
} finally {
  if (launched) await launched.close();
}
console.log("XONG");
process.exit(0);
