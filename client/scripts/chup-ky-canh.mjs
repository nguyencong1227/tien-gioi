/* global console, setTimeout, Buffer */
// Chụp và đo kỳ cảnh (#2964) trên client đang chạy: node client/scripts/chup-ky-canh.mjs --url <client> --out <thư mục> [--size 1366x768] [--o 36,18] [--khung 1] [--do] [--doi-bac]
// Vùng có tờ đồ trấn riêng (`<bản đồ>-tran`) thì chờ, lái và đếm cả hai lớp.
import fs from "node:fs";
import process from "node:process";
import { URL } from "node:url";
import WebSocket from "ws";
import { launchChrome } from "./chrome-launch.mjs";
import { waitUntilTrue } from "./chrome-wait.mjs";

const arg = (n, d) => {
  const i = process.argv.indexOf(n);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : d;
};
const URL_ = arg("--url", "http://127.0.0.1:5263");
const OUT = arg("--out", "/tmp");
const [W, H] = arg("--size", "1366x768").split("x").map(Number);
const [OX, OY] = arg("--o", "36,18").split(",").map(Number);
const KHUNG = Number(arg("--khung", "1"));
const MAP = arg("--map", "thien_mon_ha");
const DO = process.argv.includes("--do");
const TRAN = fs.existsSync(new URL(`../public/assets/ky-canh/${MAP}-tran.json`, import.meta.url));
fs.mkdirSync(OUT, { recursive: true });
const l = await launchChrome({ name: "ky-canh" });
let loi = 0;
try {
  const ws = new WebSocket(l.page.webSocketDebuggerUrl);
  await new Promise((r, j) => {
    ws.onopen = r;
    ws.onerror = j;
  });
  let n = 1;
  const cho = new Map();
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    cho.get(m.id)?.(m);
    cho.delete(m.id);
  };
  const send = (method, params = {}) =>
    new Promise((r) => {
      const id = n++;
      cho.set(id, r);
      ws.send(JSON.stringify({ id, method, params }));
    });
  const ev = async (expression) =>
    (await send("Runtime.evaluate", { expression, returnByValue: true })).result?.result?.value;
  const ngu = (ms) => new Promise((r) => setTimeout(r, ms));
  await send("Page.enable");
  await send("Emulation.setDeviceMetricsOverride", {
    width: W,
    height: H,
    deviceScaleFactor: 1,
    mobile: W < 600,
  });
  await send("Page.addScriptToEvaluateOnNewDocument", {
    source: `try{localStorage.setItem("tg_quality","${arg("--tier", "high")}");localStorage.setItem("tg_newbie_guide_dismissed","1")}catch{}`,
  });
  for (const bat of DO ? [0, 1, 0, 1] : [1]) {
    await send("Emulation.setCPUThrottlingRate", { rate: 1 });
    await send("Page.navigate", {
      url: `${URL_}/?map=${MAP}&crowd=${DO ? 30 : 3}&debug=1&visual=1&scenery=1&diahinh=1&kycanh=${bat}`,
    });
    await ngu(1200);
    const xong = await waitUntilTrue(
      async () =>
        Boolean(
          await ev(
            `(()=>{const s=window.__scene;return !!s&&s.map?.def.id==="${MAP}"&&s.scenery?.state==="done"&&!s.pendingGridTiles.length&&(${bat}?!!s.kyCanh&&(!${TRAN}||!!s.doTran):true)})()`,
          ),
        ),
      40000,
      150,
    );
    if (!xong) throw new Error("kỳ cảnh không dựng xong");
    await ev(
      `(()=>{const c=window.__scene.cameras.main;c.stopFollow();c.centerOn(${OX * 32},${OY * 32});const x=document.querySelector("#ui,#hud");if(x&&!${DO})x.style.display="none";return 1})()`,
    );
    await waitUntilTrue(async () => (await ev("window.__scene.ground?.missing")) === 0, 20000, 100);
    if (DO) {
      await ev(
        `(()=>{const g=window.__scene.game,st=g.step.bind(g);window.__t=[];g.step=(a,b)=>{const t=performance.now();st(a,b);window.__t.push(performance.now()-t)};g.loop.callback=g.step;return 1})()`,
      );
      await send("Emulation.setCPUThrottlingRate", { rate: 4 });
      await ngu(1500);
      await ev("window.__t.length=0;1");
      await ngu(5000);
      const t = (await ev("window.__t")).sort((a, b) => a - b);
      const q = (p) => t[Math.min(t.length - 1, Math.floor(t.length * p))].toFixed(1);
      console.log(
        `kỳ cảnh ${bat ? "BẬT" : "TẮT"}: ${t.length} khung, JS giữa ${q(0.5)} p95 ${q(0.95)} ms`,
      );
      continue;
    }
    // nhiều khung: lái đồng hồ của lớp kỳ cảnh (8 khung / giây) để bản chạy động đều nhịp dù máy chậm
    if (KHUNG > 1)
      await ev(
        `(()=>{const s=window.__scene;window.__kc=0;for(const k of [s.kyCanh,s.doTran])if(k){const f=k.step.bind(k);k.step=(n,r)=>f(window.__kc,r)}return 1})()`,
      );
    for (let i = 0; i < KHUNG; i++) {
      if (KHUNG > 1) {
        await ev(`window.__kc=${i * 125};1`);
        await ngu(60);
      }
      const s = await send("Page.captureScreenshot", { format: "png" });
      const ten = `${OUT}/ky-canh-${MAP}-${W}x${H}${KHUNG > 1 ? `-${String(i).padStart(3, "0")}` : ""}.png`;
      fs.writeFileSync(ten, Buffer.from(s.result.data, "base64"));
    }
    console.log(
      `${KHUNG} ảnh, ${await ev("window.__scene.kyCanh.count+(window.__scene.doTran?.count??0)")} vật`,
    );
    if (process.argv.includes("--doi-bac")) {
      // hạ xuống bậc Thấp giữa chừng: lớp và texture phải biến mất; lên lại thì dựng lại đúng một lớp
      const dat = (b) =>
        ev(
          `(()=>{const e=document.querySelector("#set-quality");e.value="${b}";e.dispatchEvent(new Event("input",{bubbles:true}));e.dispatchEvent(new Event("change",{bubbles:true}));return 1})()`,
        );
      const xem = () =>
        ev(
          `(()=>{const s=window.__scene,k=["ky-canh:${MAP}","ky-canh:${MAP}-tran"];return [!!s.kyCanh||!!s.doTran,k.filter(x=>s.textures.exists(x)).length,s.children.list.filter(o=>k.includes(o.texture?.key)).length].join()})()`,
        );
      const dau = await xem();
      await dat("low");
      const thap = await waitUntilTrue(async () => (await xem()) === "false,0,0", 5000, 100);
      await dat("high");
      await dat("low");
      await dat("high");
      const cao = await waitUntilTrue(async () => (await xem()) === dau, 10000, 100);
      console.log(`đổi bậc: đầu ${dau}; Thấp gỡ hết ${thap}; Cao dựng lại ${cao} (${await xem()})`);
      if (!thap || !cao) loi = 1;
    }
  }
} catch (e) {
  console.error(e);
  loi = 1;
} finally {
  await l.close();
}
process.exit(loi);
