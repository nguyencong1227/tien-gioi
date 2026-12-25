/* global console, setTimeout */
/**
 * Đo HIỆU NĂNG của hình chiêu vẽ riêng HU (#2869 L3) phía client: so khung hình khi KHÔNG ai dùng chiêu (nền), khi ĐÔNG NGƯỜI dùng chiêu mà chỉ có HẠT như trước (lớp HU bị tắt trong trang),
 * và khi đông người dùng chiêu CÓ hình HU (sprite tức thời, đạn bay, vùng, chuỗi sét). Mười người khác + mình, mỗi giây ~10 lần dùng chiêu xoay vòng sáu hình (nón, vùng đặt đất, đường, quạt, quanh người,
 * đạn bay, vùng bền, chuỗi sét), mọi tin đi qua đúng đường tin của cảnh (`scene.room.emit`), sát mình để cùng trong khung nhìn.
 * Chrome headless THẬT, mock (`?skills=mock`, không cần máy chủ), viewport điện thoại 390x844 (DPR 2), CPU bị bóp (mặc định 4x), bậc đồ hoạ Thấp và Cao. Đây là số ĐO TRÊN MÁY NÀY (GPU phần mềm)
 * để SO SÁNH ba ca với nhau, KHÔNG phải số của điện thoại thật (số tuyệt đối: `?perf=1` trên thiết bị).
 *
 *   npm run build -w client && node client/scripts/perf-hu.mjs [--cpu 4] [--tier low,high] [--seconds 6]
 *
 * Bằng chứng cơ chế CHẠY THẬT (số đẹp mà hình không phát là vô nghĩa): ca HU bật phải phát >= `MIN_PLAYED` hình, ca hạt cũ phát 0 hình HU, cả hai có hạt; sai thì thoát mã 1.
 */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import WebSocket from "ws";
import { freePort } from "./free-port.mjs";
import { launchChrome } from "./chrome-launch.mjs";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const DIST = path.join(REPO, "client/dist");

const arg = (name, dflt) => {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : dflt;
};
const CPU = Number(arg("cpu", "4"));
const TIERS = arg("tier", "low,high")
  .split(",")
  .map((s) => s.trim());
const SECONDS = Number(arg("seconds", "6"));
/** Ca HU bật phải phát ít nhất chừng này hình (kể cả đạn / vùng / chuỗi) trong thời gian đo. */
const MIN_PLAYED = 15;
/** Như trên cho kho nhỏ (bậc Thấp). */
const MIN_PLAYED_NHO = 5;

/** Chiêu dùng (mỗi chiêu có tờ HU): nón, vùng đặt đất, đường, quạt, quanh người, đạn bay, vùng bền, chuỗi sét. */
const SKILLS = {
  cone: "hoa_van_kiem",
  ground: "cuu_cung_khon_sat",
  line: "huyen_bang_chi",
  fan: "bang_hoa_loan",
  self: "kim_chung_trao",
  bolt: "kim_thoa_xuyen_tam",
  zone: "am_hoa_thieu_cot",
  chain: "loi_lien_chau",
};

/** Bộ phát chạy TRONG trang (không để độ trễ CDP làm lệch nhịp): mọi tin đi qua `scene.room.emit` -> `onFx` thật; `huOff` thay các hàm phát của lớp HU bằng hàm không làm gì (ca "chỉ hạt"). */
const MECH_SOURCE = `(() => {
  const sc = window.__scene;
  const SK = ${JSON.stringify(SKILLS)};
  const ALL = ["cone", "ground", "line", "fan", "self", "bolt", "zone", "chain", "cone", "line"];
  let ORDER = ALL;
  const save = {};
  for (const k of ["play", "playBolt", "playPersist", "playChain"]) save[k] = sc.hu[k].bind(sc.hu);
  let timer = null, n = 0, zoneId = 900000;
  const stat = { sent: 0 };
  const pos = (k) => {
    const a = k * 2.399, r = 50 + ((k * 37) % 140);
    return [sc.predX + Math.cos(a) * r, sc.predY + Math.sin(a) * r * 0.7];
  };
  const fire = () => {
    const k = n++;
    const kind = ORDER[k % ORDER.length];
    const by = k % 11 === 0 ? sc.sid : "mock-bot-" + (1 + (k % 10));
    const [x, y] = pos(k);
    const angle = (k * 0.7) % 6.28;
    let m;
    if (kind === "bolt") m = { kind: "pbolt", by, skill: SK.bolt, x, y, angle, speed: 380, ms: 450 };
    else if (kind === "zone") m = { kind: "zone", by, skill: SK.zone, id: ++zoneId, x, y, r: 110, ms: 2500 };
    else if (kind === "chain") m = { kind: "chain", by, skill: SK.chain, x, y, pts: [x, y, x + 120, y - 20, x + 190, y + 50] };
    else m = { kind: "cast", by, skill: SK[kind], x, y, angle, range: 150 };
    sc.room.emit("fx", m);
    stat.sent++;
  };
  window.__huMech = {
    stat,
    /** Chỉ dùng các chiêu (theo khoá hình) mà tờ HU đang CÓ trong kho: đo tải sprite lớn nhất khi kho nhỏ (bậc Thấp giữ 2 tờ); null = dùng đủ. */
    only(keys) { ORDER = keys ? ALL.filter((k) => keys.includes(k)) : ALL; },
    huOff(off) {
      for (const k of Object.keys(save)) sc.hu[k] = off ? () => false : save[k];
    },
    start() { timer = setInterval(fire, 100); },
    stop() { clearInterval(timer); timer = null; },
    huStats: () => sc.hu.stats(),
    particles: () => window.__fx.stats(),
  };
  return 1;
})()`;

async function main() {
  if (!fs.existsSync(path.join(DIST, "assets/fx-hu/manifest.json")))
    throw new Error(
      "Chưa có client/dist (hoặc thiếu assets/fx-hu): chạy `npm run build -w client` trước.",
    );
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
  const launched = await launchChrome({ name: "perf-hu" });
  const rows = [];
  const pageErrors = [];
  try {
    const ws = new WebSocket(launched.page.webSocketDebuggerUrl);
    await new Promise((res, rej) => {
      ws.onopen = res;
      ws.onerror = rej;
    });
    let nextId = 1;
    const pending = new Map();
    ws.onmessage = (e) => {
      const msg = JSON.parse(e.data);
      if (msg.method === "Runtime.exceptionThrown")
        pageErrors.push(
          msg.params?.exceptionDetails?.exception?.description?.split("\n")[0] ?? "ngoại lệ",
        );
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
    await send("Page.enable");
    await send("Runtime.enable");

    for (const tier of TIERS) {
      const src = `try { localStorage.setItem('tg_newbie_guide_dismissed','1'); localStorage.setItem('tg_quality','${tier}'); localStorage.setItem('tg_reduced_motion','0'); } catch (e) {}`;
      const reg = await send("Page.addScriptToEvaluateOnNewDocument", { source: src });
      await send("Emulation.setDeviceMetricsOverride", {
        width: 390,
        height: 844,
        deviceScaleFactor: 2,
        mobile: true,
      });
      await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
      await send("Emulation.setCPUThrottlingRate", { rate: CPU });
      await evalJs("window.__isOldPage = true");
      await send("Page.navigate", {
        url: `http://127.0.0.1:${HTTP_PORT}/?skills=mock&n=4&debug=1&perf=1`,
      });
      let ready = false;
      for (let i = 0; i < 150 && !ready; i++) {
        await sleep(200);
        ready = Boolean(
          await evalJs(
            "Boolean(!window.__isOldPage && window.__scene && window.__scene.me && window.__scene.me() && window.__fx && window.__scene.hu && window.__scene.huTex && window.__tgPerf)",
          ),
        );
      }
      if (!ready) throw new Error(`Cảnh không sẵn sàng (bậc ${tier})`);
      await sleep(800);
      await evalJs(`(() => { const sc = window.__scene, me = sc.me(), t = sc.map.townPx;
        sc.room.send = () => {};
        me.x = t.x; me.y = t.y; sc.predX = me.x; sc.predY = me.y; sc.pending.length = 0; sc.cameras.main.centerOn(me.x, me.y); return 1; })()`);
      await evalJs(MECH_SOURCE);
      // nạp sẵn mọi tờ có thể (bậc Thấp kho chỉ giữ 2 tờ: ca đông người ở đó phần lớn chiêu chưa có hình, đúng như trong game)
      await evalJs(
        `(() => { for (const id of ${JSON.stringify(Object.values(SKILLS))}) window.__scene.huTex.request(id, 2); return 1; })()`,
      );
      await sleep(4000);
      const resident = await evalJs(
        `${JSON.stringify(Object.values(SKILLS))}.filter((id) => Boolean(window.__scene.huTex.get(id))).length`,
      );

      const sample = async (name, { casts, huOff, only = false }) => {
        await evalJs(`window.__huMech.huOff(${huOff}); 1`);
        const keys = only
          ? JSON.parse(
              await evalJs(
                `JSON.stringify(Object.entries(${JSON.stringify(SKILLS)}).filter(([, id]) => Boolean(window.__scene.huTex.get(id))).map(([k]) => k))`,
              ),
            )
          : null;
        await evalJs(`window.__huMech.only(${JSON.stringify(keys)}); 1`);
        if (casts) await evalJs("window.__huMech.start(); 1");
        await sleep(1500); // khởi động nhịp
        await evalJs("window.__tgPerf.reset(); 1");
        const h0 = JSON.parse(await evalJs("JSON.stringify(window.__huMech.huStats())"));
        const a0 = await evalJs("window.__huMech.particles().admitted");
        await sleep(SECONDS * 1000);
        const snap = JSON.parse(await evalJs("JSON.stringify(window.__tgPerf.snapshot())"));
        const h1 = JSON.parse(await evalJs("JSON.stringify(window.__huMech.huStats())"));
        const a1 = await evalJs("window.__huMech.particles().admitted");
        const peak = JSON.parse(await evalJs("JSON.stringify(window.__fx.stats())")).liveParticles;
        if (casts) await evalJs("window.__huMech.stop(); 1");
        rows.push({
          tier,
          name,
          ...snap,
          played: h1.played - h0.played,
          limited: h1.limited - h0.limited,
          notReady: h1.notReady - h0.notReady,
          admitted: a1 - a0,
          peakParticles: peak,
          resident,
        });
        await sleep(2500); // để hình / hạt tàn hết trước ca sau
        await evalJs(
          "window.__fx.clear(); window.__scene.hu.clear(); window.__scene.persists.clear(); 1",
        );
      };
      await sample("nền (không ai dùng chiêu)", { casts: false, huOff: false });
      await sample("đông người, CHỈ HẠT (HU tắt)", { casts: true, huOff: true });
      await sample("đông người, CÓ HÌNH HU", { casts: true, huOff: false });
      // kho nhỏ (bậc Thấp giữ 2 tờ) thì ca trên phần lớn chỉ có hạt: thêm ca chỉ dùng chiêu CÓ tờ để đo tải sprite lớn nhất ở bậc đó
      if (resident < Object.keys(SKILLS).length)
        await sample("đông người, CÓ HÌNH HU (chỉ chiêu có tờ)", {
          casts: true,
          huOff: false,
          only: true,
        });
      await send("Page.removeScriptToEvaluateOnNewDocument", { identifier: reg.result.identifier });
    }
  } finally {
    server.close();
    await launched.close();
  }

  if (pageErrors.length)
    console.log(
      `\nLỗi trang (${pageErrors.length}): ${[...new Set(pageErrors)].slice(0, 3).join(" | ")}`,
    );
  console.log(`\nĐo hình chiêu HU: CPU ${CPU}x, ${SECONDS} giây mỗi ca, 390x844 DPR 2\n`);
  console.log(
    "| bậc | ca | FPS | khung p95 (ms) | khung p99 (ms) | > 33 ms | > 50 ms | update TB (ms) | update p95 (ms) | hình HU phát | bị cổng | chưa nạp | điểm hạt |",
  );
  console.log("|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|");
  for (const r of rows)
    console.log(
      `| ${r.tier} | ${r.name} | ${r.fpsAvg} | ${r.frameP95Ms} | ${r.frameP99Ms} | ${r.longFramesOver33Ms} | ${r.longFramesOver50Ms} | ${r.updateAvgMs} | ${r.updateP95Ms} | ${r.played} | ${r.limited} | ${r.notReady} | ${r.admitted} |`,
    );
  for (const tier of TIERS) {
    const hat = rows.find((r) => r.tier === tier && r.name.includes("CHỈ HẠT"));
    const hu = rows.find((r) => r.tier === tier && r.name.endsWith("CÓ HÌNH HU"));
    const huMax = rows.find((r) => r.tier === tier && r.name.includes("chỉ chiêu có tờ"));
    if (hat && huMax)
      console.log(
        `\nBậc ${tier}, tải sprite lớn nhất (chỉ chiêu có tờ, ${huMax.played} hình phát, ${huMax.limited} bị cổng): FPS ${hat.fpsAvg} -> ${huMax.fpsAvg}, khung p95 ${hat.frameP95Ms} -> ${huMax.frameP95Ms} ms, update p95 ${hat.updateP95Ms} -> ${huMax.updateP95Ms} ms`,
      );
    if (hat && hu)
      console.log(
        `\nBậc ${tier} (tờ giữ trong kho: ${hu.resident} / ${Object.keys(SKILLS).length}): thêm hình HU làm FPS ${hat.fpsAvg} -> ${hu.fpsAvg}, khung p95 ${hat.frameP95Ms} -> ${hu.frameP95Ms} ms, update p95 ${hat.updateP95Ms} -> ${hu.updateP95Ms} ms (chênh ${(hu.updateP95Ms - hat.updateP95Ms).toFixed(3)} ms)`,
      );
  }
  const bad = [];
  if (pageErrors.length)
    bad.push(`có ${pageErrors.length} lỗi trang: ${[...new Set(pageErrors)][0]}`);
  for (const r of rows) {
    // kho đủ tờ: >= MIN_PLAYED; kho nhỏ (bậc Thấp giữ 2 tờ, người khác tối đa 2 hình cùng lúc) thì chỉ cần >= MIN_PLAYED_NHO: vẫn đủ để chứng minh lớp HU chạy thật
    const need = r.resident >= Object.keys(SKILLS).length ? MIN_PLAYED : MIN_PLAYED_NHO;
    if (r.name.includes("CÓ HÌNH") && r.played < need)
      bad.push(`bậc ${r.tier}: ca "${r.name}" chỉ phát ${r.played} hình (cần >= ${need})`);
    if (r.name.includes("CHỈ HẠT") && r.played !== 0)
      bad.push(`bậc ${r.tier}: ca HU tắt vẫn phát ${r.played} hình`);
    if (r.name.startsWith("đông") && r.admitted < 20)
      bad.push(`bậc ${r.tier}: ca "${r.name}" chỉ có ${r.admitted} điểm hạt (cần >= 20)`);
  }
  if (bad.length) {
    console.error(`\n❌ SỐ ĐO KHÔNG ĐÁNG TIN:\n- ${bad.join("\n- ")}`);
    process.exit(1);
  }
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
