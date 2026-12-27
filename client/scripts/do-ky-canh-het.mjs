/* global console, setTimeout, URL */
// Đo khi BẬT HẾT kỳ cảnh + đồ trấn, kể cả thẻ chưa duyệt (#3117): node client/scripts/do-ky-canh-het.mjs --url <client> [--map a,b] [--giay 1.5] [--lan 4]
// `--lop khu`: bật / tắt lớp KHU DÂN CƯ thay cho kỳ cảnh (#3366); mỗi trấn chỉ đo chỗ đứng đầu (giữa trấn).
// Đo kỳ cảnh thì tắt khu dân cư: khu đang hiện thay luôn tờ kỳ cảnh / đồ trấn của trấn đó.
// Màn 390x844, CPU chậm 4 lần, 30 người giả. Mỗi chỗ đứng tải trang MỘT lần rồi tắt / bật xen kẽ chính các lớp đang có, nên hai bên cùng cảnh, cùng đám đông.
import fs from "node:fs";
import process from "node:process";
import WebSocket from "ws";
import { launchChrome } from "./chrome-launch.mjs";
import { waitUntilTrue } from "./chrome-wait.mjs";
import { DRAW_COUNTER_SOURCE } from "./draw-counter.mjs";

const arg = (n, d) => {
  const i = process.argv.indexOf(n);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : d;
};
const URL_ = arg("--url", "http://127.0.0.1:5263");
const GIAY = Number(arg("--giay", "1.5"));
const LAN = Number(arg("--lan", "4"));
const KHU = arg("--lop", "kycanh") === "khu";
const COT = KHU ? "s.khuDanCu" : "s.kyCanh,s.doTran";
/** Chỗ đứng (ô): giữa trấn, và trước kỳ cảnh lớn nhất của vùng. */
const CHO = {
  lac_ha: [[48, 46]],
  hac_phong: [[64, 84]],
  am_suong: [[64, 98]],
  han_van: [[65, 114]],
  ho_lam_hai: [[64, 98]],
  ma_xa_hoang: [[64, 98]],
  u_hung_linh: [[64, 98]],
  liet_ho_hoang: [[64, 98]],
  linh_vien_son: [[64, 98]],
  lang_hoang: [
    [64, 98],
    [70, 80],
  ],
  uy_van: [
    [64, 98],
    [70, 38],
  ],
  trieu_khu: [
    [64, 98],
    [73, 24],
  ],
  u_hon_dien: [
    [64, 98],
    [59, 82],
  ],
  kiem_trach: [
    [64, 98],
    [88, 40],
  ],
  thien_mon_ha: [
    [64, 98],
    [36, 22],
  ],
  bi_canh_linh_hu: [[32, 32]],
};
/** Trấn có khu dân cư: đúng các bản đồ có tờ hình; bản đồ khác chờ hết hạn rồi báo lỗi oan. */
const coKhu = (id) =>
  fs.existsSync(new URL(`../public/assets/khu-dan-cu/${id}.json`, import.meta.url));
const MAPS = arg(
  "--map",
  Object.keys(CHO)
    .filter((id) => !KHU || coKhu(id))
    .join(","),
).split(",");

const l = await launchChrome({ name: "ky-canh-het" });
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
    (await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true })).result
      ?.result?.value;
  const ngu = (ms) => new Promise((r) => setTimeout(r, ms));
  await send("Page.enable");
  await send("Emulation.setDeviceMetricsOverride", {
    width: 390,
    height: 844,
    deviceScaleFactor: 1,
    mobile: true,
  });
  await send("Page.addScriptToEvaluateOnNewDocument", { source: DRAW_COUNTER_SOURCE });
  await send("Page.addScriptToEvaluateOnNewDocument", {
    source: `try{localStorage.setItem("tg_quality","${arg("--tier", "mid")}");localStorage.setItem("tg_newbie_guide_dismissed","1")}catch{}`,
  });
  console.log(
    "| Bản đồ | Chỗ (ô) | Vật thấy | JS giữa tắt / bật (ms) | JS p95 tắt / bật (ms) | Khung/giây tắt / bật | Lệnh vẽ cao nhất tắt / bật | Texture cả trang (của lớp), MB |",
  );
  console.log("|---|---|---|---|---|---|---|---|");
  for (const map of MAPS) {
    await send("Emulation.setCPUThrottlingRate", { rate: 1 });
    await send("Page.navigate", {
      url: `${URL_}/?map=${map}&crowd=30&debug=1&visual=1&scenery=1&diahinh=1&kycanh=1${KHU ? "" : "&khudancu=0"}`,
    });
    await ngu(800);
    const xong = await waitUntilTrue(
      async () =>
        Boolean(
          await ev(
            `(async()=>{const s=window.__scene;if(!s||s.map?.def.id!=="${map}"||s.scenery?.state!=="done"||s.pendingGridTiles.length)return false;if(${KHU})return !!s.khuDanCu;if(!s.kyCanh)return false;return !!s.doTran||!(window.__coTran??=await fetch("/assets/ky-canh/${map}-tran.json").then(r=>r.ok&&(r.headers.get("content-type")||"").includes("json")?1:0))})()`,
          ),
        ),
      30000,
      150,
    );
    if (!xong) {
      const tt = await ev(
        `(()=>{const s=window.__scene;return JSON.stringify({canh:s?.scenery?.state,cho:s?.pendingGridTiles?.length,kyCanh:!!s?.kyCanh,doTran:!!s?.doTran,khu:!!s?.khuDanCu})})()`,
      );
      console.log(`| ${map} | không dựng xong: ${tt} |`);
      loi = 1;
      continue;
    }
    await ev(
      `(()=>{const s=window.__scene,g=s.game,st=g.step.bind(g);window.__t=[];g.step=(a,b)=>{const t=performance.now();st(a,b);window.__t.push(performance.now()-t)};g.loop.callback=g.step;
        window.__lop=[${COT}].filter(Boolean).map(k=>({k,step:k.step.bind(k)}));
        window.__bat=(b)=>{for(const o of window.__lop){o.k.step=b?o.step:()=>{};if(!b)for(const i of o.k.ims){i.im.setVisible(false);for(const g of i.bong??[])g.setVisible(false)}}};return 1})()`,
    );
    await send("Emulation.setCPUThrottlingRate", { rate: 4 });
    for (const [x, y] of (CHO[map] ?? []).slice(0, KHU ? 1 : undefined)) {
      await ev(
        `(()=>{const c=window.__scene.cameras.main;c.stopFollow();c.centerOn(${x * 32},${y * 32});return 1})()`,
      );
      await waitUntilTrue(
        async () => (await ev("window.__scene.ground?.missing")) === 0,
        15000,
        100,
      );
      const so = [[], []];
      const ve = [[], []];
      let thay = 0;
      for (let i = 0; i < LAN * 2; i++) {
        // tắt, bật, bật, tắt...: máy nóng dần không nghiêng về bên nào
        const b = [0, 1, 1, 0][i % 4];
        await ev(`window.__bat(${b});1`);
        await ngu(250);
        await ev("window.__t.length=0;window.__tgDraw.reset();1");
        await ngu(GIAY * 1000);
        so[b].push(...(await ev("window.__t")));
        ve[b].push(...(await ev("window.__tgDraw.snapshot().frames.filter((n)=>n>0)")));
        if (b)
          thay = await ev("window.__lop.reduce((n,o)=>n+o.k.ims.filter(i=>i.im.visible).length,0)");
      }
      const q = (t, p) => t[Math.min(t.length - 1, Math.floor(t.length * p))].toFixed(1);
      for (const t of [...so, ...ve]) t.sort((a, b) => a - b);
      const mb = await ev(
        `(()=>{const L=window.__scene.textures.list,da=new Set(),cua=new Set();for(const o of window.__lop)for(const i of o.k.ims)cua.add(i.im.texture.key);let t=0,k=0;for(const x in L)for(const n of L[x].source){if(da.has(n.image))continue;da.add(n.image);const m=n.width*n.height*4/1048576;t+=m;if(cua.has(x))k+=m}return[t.toFixed(1),k.toFixed(2)]})()`,
      );
      const f = (t) => (t.length / (LAN * GIAY)).toFixed(0);
      console.log(
        `| ${map} | ${x},${y} | ${thay} | ${q(so[0], 0.5)} / ${q(so[1], 0.5)} | ${q(so[0], 0.95)} / ${q(so[1], 0.95)} | ${f(so[0])} / ${f(so[1])} | ${ve[0].at(-1)} / ${ve[1].at(-1)} | ${mb[0]} (${mb[1]}) |`,
      );
    }
  }
} catch (e) {
  console.error(e);
  loi = 1;
} finally {
  await l.close();
}
process.exit(loi);
