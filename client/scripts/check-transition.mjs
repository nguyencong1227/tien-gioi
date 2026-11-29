/* global console */
/**
 * Kiểm chuyển cảnh qua cổng / vào-ra bí cảnh (mống mắt 400 ms, giảm chuyển động chỉ mờ 300 ms, bỏ qua được) trong Chrome thật (M5.2 #329).
 * Dùng chế độ mock (?duel=mock&debug=1) trên dist tĩnh, KHÔNG cần server:
 *
 *   npm run build -w client && node client/scripts/check-transition.mjs [--vp <khung>] [--slow-frame <ms>]
 *
 *   [1] ban đầu: lớp chuyển cảnh ẩn, canvas thấy rõ (cả góc lẫn tâm đều không đen);
 *   [2] mống mắt (mặc định): nửa chừng mép đen nhưng tâm vẫn thấy cảnh; khép hẳn thì đen toàn bộ và hiện tên bản đồ;
 *   [3] mở lại khi tới nơi: sau hideTransition thì ẩn hẳn và cảnh thấy lại;
 *   [4] bỏ qua được: bấm / gõ phím thì phần chờ xong sớm (< 250 ms thay vì ~400 ms); không ai bấm thì chờ đủ;
 *   [5] giảm chuyển động: không mống mắt (nền đặc), chỉ mờ dần 300 ms; nửa chừng bán trong suốt, xong thì đen toàn bộ.
 *
 * Chuyển sang khuôn nightly Lô 26 (#1458 / #1577): launchChrome (#1432), dist tĩnh client/dist, 0 sleep còn lại, nhận --slow-frame, chạy cả hai khung nhìn (1280x720 và 844x390).
 */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import WebSocket from "ws";
import { freePort } from "./free-port.mjs";
import { launchChrome } from "./chrome-launch.mjs";
import { waitUntilTrue } from "./chrome-wait.mjs";
import { slowFrameMs, slowFrameSource } from "./slow-frame.mjs";

const __filename = fileURLToPath(import.meta.url);
const REPO = path.resolve(path.dirname(__filename), "../..");
const DIST = path.join(REPO, "client/dist");

const VIEWPORTS = [
  { name: "1280x720", w: 1280, h: 720, dpr: 1, mobile: false },
  { name: "844x390", w: 844, h: 390, dpr: 2, mobile: true },
];

async function main() {
  const onlyVp = process.argv.includes("--vp")
    ? process.argv[process.argv.indexOf("--vp") + 1]
    : null;
  if (!fs.existsSync(path.join(DIST, "index.html")))
    throw new Error("Chưa có client/dist: chạy `npm run build -w client` trước.");

  const MIMES = {
    ".html": "text/html; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".wasm": "application/wasm",
    ".webp": "image/webp",
  };
  const server = http.createServer((req, res) => {
    const u = new URL(req.url, "http://127.0.0.1");
    let f = path.join(DIST, u.pathname === "/" ? "index.html" : u.pathname.slice(1));
    if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
    const ext = path.extname(f);
    res.setHeader("Content-Type", MIMES[ext] || "application/octet-stream");
    res.setHeader("Cache-Control", "no-cache");
    fs.createReadStream(f).pipe(res);
  });
  const port = await freePort();
  await new Promise((r) => server.listen(port, "127.0.0.1", r));
  const BASE_URL = `http://127.0.0.1:${port}`;

  const slowMs = slowFrameMs();
  const launched = await launchChrome({
    name: "transition",
    extraArgs: ["--window-size=1400,900"],
  });

  let totalFailures = 0;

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
    const J = async (expression) => JSON.parse(await evalJs(`JSON.stringify(${expression})`));

    const frames = (n = 1) =>
      evalJs(`new Promise((r) => {
        let c = 0;
        const step = () => (++c >= ${n} ? r(c) : requestAnimationFrame(step));
        requestAnimationFrame(step);
      })`);

    const until = async (probe, timeoutMs = 8000, label = "") => {
      const t0 = Date.now();
      while (Date.now() - t0 < timeoutMs) {
        try {
          const v = await probe();
          if (v) return v;
        } catch {}
        await evalJs(`new Promise((r) => requestAnimationFrame(r))`);
      }
      throw new Error(`Quá hạn ${timeoutMs}ms chờ: ${label}`);
    };

    await send("Runtime.enable");
    await send("Page.enable");

    if (slowMs > 0) {
      await send("Page.addScriptToEvaluateOnNewDocument", {
        source: slowFrameSource(slowMs),
      });
    }

    await send("Page.addScriptToEvaluateOnNewDocument", {
      source:
        "try{localStorage.setItem('tg_newbie_guide_dismissed','1');localStorage.setItem('tg_quality','high');localStorage.removeItem('tg_reduced_motion')}catch(e){}",
    });

    const check = (ok, msg) => {
      console.log(`  ${ok ? "✓" : "✗"} ${msg}`);
      if (!ok) totalFailures++;
    };

    const vps = VIEWPORTS.filter((v) => !onlyVp || v.name === onlyVp);
    if (!vps.length) throw new Error(`Không khớp viewport: ${onlyVp}`);

    for (const vp of vps) {
      console.log(`\n=== Khung nhìn ${vp.name} ===`);

      await send("Emulation.setDeviceMetricsOverride", {
        width: vp.w,
        height: vp.h,
        deviceScaleFactor: vp.dpr,
        mobile: vp.mobile,
      });

      await send("Page.navigate", { url: `${BASE_URL}/?duel=mock&debug=1` });
      const ready = await waitUntilTrue(
        () => evalJs("Boolean(window.__scene && window.__scene.me && window.__scene.me())"),
        15000,
        150,
      );
      if (!ready) throw new Error("Quá hạn 15s chờ window.__scene.me()");

      // Chế độ mock không chạy đối chiếu máy chủ: đặt vị trí đoán trước tại chỗ nhân vật và đưa camera về đó
      await evalJs(`(() => {
        const sc = window.__scene, me = sc.me();
        sc.predX = me.x; sc.predY = me.y;
        sc.cameras.main.centerOn(me.x, me.y);
        sc.applyFog = () => {};
        sc.stepFog = () => {};
        for (const im of sc.fogImages || []) im.destroy();
        sc.fogImages = [];
        return 0;
      })()`);
      await frames(3);

      /** Điểm ảnh (r, g, b) tại các toạ độ CSS từ ảnh chụp màn hình thật (giải mã PNG ngay trong trang). */
      const pixels = async (points) => {
        const shot = await send("Page.captureScreenshot", { format: "png" });
        return JSON.parse(
          await evalJs(`new Promise((resolve) => {
            const img = new Image();
            img.onload = () => {
              const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
              const x = c.getContext("2d"); x.drawImage(img, 0, 0);
              const k = img.width / window.innerWidth;
              resolve(JSON.stringify(${JSON.stringify(points)}.map(([px, py]) => Array.from(x.getImageData(Math.round(px * k), Math.round(py * k), 1, 1).data.slice(0, 3)))));
            };
            img.src = "data:image/png;base64,${shot.result.data}";
          })`),
        );
      };
      const dark = (p) => p[0] < 12 && p[1] < 12 && p[2] < 12;
      const overlayOpen = () => evalJs(`!document.getElementById("transition-overlay").hidden`);
      /** Đóng băng mọi chuyển động CSS của lớp chuyển cảnh ở ms mili giây (tiến độ tất định). */
      const freezeAt = (ms) =>
        evalJs(`(() => {
          const o = document.getElementById("transition-overlay");
          const list = document.getAnimations().filter((a) => a.effect && a.effect.target === o);
          for (const a of list) { a.pause(); a.currentTime = ${ms}; }
          return list.map((a) => a.transitionProperty);
        })()`);
      const irisR = () =>
        evalJs(
          `getComputedStyle(document.getElementById("transition-overlay")).getPropertyValue("--iris-r")`,
        );
      const setReduced = (on) =>
        evalJs(
          `(() => { const c = document.getElementById("set-reduced-motion"); c.checked = ${on}; c.dispatchEvent(new Event("change")); return 1; })()`,
        );

      const W = vp.w,
        H = vp.h;
      const CORNER = [10, 10];
      const CENTER = [Math.round(W / 2), Math.round(H / 2 - Math.min(140, H * 0.28))];

      // 1) Ban đầu: lớp chuyển cảnh ẩn, canvas thấy rõ (cả góc lẫn tâm đều KHÔNG đen)
      check(!(await overlayOpen()), "ban đầu: lớp chuyển cảnh ẩn");
      let [c0, m0] = await pixels([CORNER, CENTER]);
      check(!dark(c0) && !dark(m0), `ban đầu: góc ${c0} và tâm ${m0} không đen`);

      // 2) Mống mắt (mặc định): nửa chừng, MÉP đen nhưng TÂM vẫn thấy cảnh; khép hẳn thì đen toàn bộ và hiện tên bản đồ
      const props = await evalJs(`(() => {
        window.__ui.showTransition("Hắc Phong Cốc");
        const o = document.getElementById("transition-overlay");
        void o.offsetWidth;
        const list = document.getAnimations().filter((a) => a.effect && a.effect.target === o);
        for (const a of list) { a.pause(); a.currentTime = 300; }
        return list.map((a) => a.transitionProperty);
      })()`);
      check(
        props.includes("--iris-r"),
        `đang chạy chuyển động --iris-r (${props.join(",") || "không có"})`,
      );
      const rMid = await irisR();
      check(
        parseFloat(rMid) > 0 && parseFloat(rMid) < 0.9 * Math.max(W, H) * 1.5,
        `nửa chừng: bán kính mống mắt ${rMid} nằm giữa mở và khép`,
      );
      await frames(2);
      const [cm, mm] = await pixels([CORNER, CENTER]);
      check(dark(cm), `nửa chừng: góc đã đen (${cm})`);
      check(!dark(mm), `nửa chừng: tâm vẫn thấy cảnh (${mm})`);

      await evalJs(
        `(() => { for (const a of document.getAnimations()) { try { a.finish(); } catch {} } return 1; })()`,
      );
      // Chờ chữ tên bản đồ hiện đủ opacity
      await until(
        async () => {
          const op = Number(
            await evalJs(
              `getComputedStyle(document.getElementById("transition-map-name")).opacity`,
            ),
          );
          return op >= 0.99;
        },
        3000,
        "chờ map-name hiện",
      );
      await frames(2);

      check(parseFloat(await irisR()) === 0, `khép hẳn: bán kính = ${await irisR()}`);
      const [cc, mc] = await pixels([CORNER, CENTER]);
      check(dark(cc) && dark(mc), `khép hẳn: góc ${cc} và tâm ${mc} đều đen`);
      check(
        Number(
          await evalJs(`getComputedStyle(document.getElementById("transition-map-name")).opacity`),
        ) === 1 &&
          (await evalJs(`document.getElementById("transition-map-name").textContent`)) ===
            "Hắc Phong Cốc",
        "khép hẳn: hiện tên bản đồ",
      );

      // 3) Mở lại khi tới nơi: sau hideTransition thì ẩn hẳn và cảnh thấy lại
      await evalJs(`window.__ui.hideTransition(); 1`);
      await until(async () => !(await overlayOpen()), 4000, "chờ hideTransition hoàn tất");
      await frames(2);
      check(!(await overlayOpen()), "sau hideTransition: lớp chuyển cảnh ẩn hẳn");
      [c0, m0] = await pixels([CORNER, CENTER]);
      check(!dark(c0) && !dark(m0), `sau mở lại: góc ${c0} và tâm ${m0} không đen`);

      // 4) Bỏ qua được: bấm / gõ phím thì phần chờ xong sớm (< 250 ms thay vì ~400 ms); không ai bấm thì chờ đủ
      const hold = async (act) =>
        evalJs(`new Promise((resolve) => {
          window.__ui.showTransition("X");
          const t0 = performance.now();
          window.__ui.transitionHold().then((skipped) => {
            window.__ui.hideTransition();
            resolve({ skipped, ms: Math.round(performance.now() - t0) });
          });
          if (${JSON.stringify(act)}) {
            setTimeout(() => { ${act} }, 10);
          }
        })`);

      let h = await J(`window.__ui.transitionHold ? 1 : 0`);
      check(h === 1, "ui.transitionHold có mặt");
      const hNoAct = await hold("");
      check(
        hNoAct.skipped === false && hNoAct.ms >= 380 && hNoAct.ms < 2000,
        `không bấm: chờ đủ (${hNoAct.ms} ms, skipped=${hNoAct.skipped})`,
      );
      await until(async () => !(await overlayOpen()), 4000, "chờ overlay đóng sau hold không bấm");

      const hClick = await hold(
        `document.getElementById("transition-overlay").dispatchEvent(new Event("pointerdown"));`,
      );
      check(
        hClick.skipped === true && hClick.ms < hNoAct.ms,
        `bấm chuột: bỏ qua sớm (${hClick.ms} ms < ${hNoAct.ms} ms, skipped=${hClick.skipped})`,
      );
      await until(async () => !(await overlayOpen()), 4000, "chờ overlay đóng sau hold chuột");

      const hKey = await hold(
        `window.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" }));`,
      );
      check(
        hKey.skipped === true && hKey.ms < hNoAct.ms,
        `gõ phím: bỏ qua sớm (${hKey.ms} ms < ${hNoAct.ms} ms, skipped=${hKey.skipped})`,
      );
      await until(async () => !(await overlayOpen()), 4000, "chờ overlay đóng sau hold phím");

      // 5) Giảm chuyển động: KHÔNG mống mắt (nền đặc), chỉ mờ dần 300 ms; nửa chừng bán trong suốt, xong thì đen toàn bộ
      await setReduced(true);
      await until(
        async () =>
          evalJs(
            `document.documentElement.getAttribute("data-reduce-motion") === "1" || document.body.classList.contains("reduced-motion")`,
          ),
        3000,
        "chờ bật giảm chuyển động",
      );

      const fp = await evalJs(`(() => {
        window.__ui.showTransition("Hắc Phong Cốc");
        const o = document.getElementById("transition-overlay");
        void o.offsetWidth;
        const list = document.getAnimations().filter((a) => a.effect && a.effect.target === o);
        for (const a of list) { a.pause(); a.currentTime = 150; }
        return list.map((a) => a.transitionProperty);
      })()`);

      const styles = await J(
        `(() => {
          const s = getComputedStyle(document.getElementById("transition-overlay"));
          return { bg: s.backgroundImage, dur: s.transitionDuration, prop: s.transitionProperty };
        })()`,
      );
      check(
        styles.bg === "none",
        `giảm chuyển động: không có lỗ mống mắt (background-image ${styles.bg})`,
      );
      check(
        styles.dur === "0.3s" && styles.prop === "opacity",
        `giảm chuyển động: mờ dần ${styles.dur} trên ${styles.prop} (không phải 0,01 ms của quy tắc toàn cục)`,
      );
      check(
        fp.includes("opacity"),
        `đang chạy chuyển động opacity (${fp.join(",") || "không có"})`,
      );
      const op = Number(
        await evalJs(`getComputedStyle(document.getElementById("transition-overlay")).opacity`),
      );
      check(op > 0.3 && op < 0.7, `nửa chừng: opacity ${op} (mờ dần)`);
      await frames(2);
      const [cf, mf] = await pixels([CORNER, CENTER]);
      check(
        !dark(cf) && !dark(mf),
        `nửa chừng mờ: góc ${cf} và tâm ${mf} chưa đen hẳn (bán trong suốt)`,
      );

      await evalJs(
        `(() => { for (const a of document.getAnimations()) { try { a.finish(); } catch {} } return 1; })()`,
      );
      await until(
        async () =>
          Number(
            await evalJs(`getComputedStyle(document.getElementById("transition-overlay")).opacity`),
          ) >= 0.99,
        3000,
        "chờ mờ xong",
      );
      await frames(2);
      const [cfe, mfe] = await pixels([CORNER, CENTER]);
      check(dark(cfe) && dark(mfe), `mờ xong: góc ${cfe} và tâm ${mfe} đều đen`);

      await evalJs(`window.__ui.hideTransition(); 1`);
      await until(
        async () => !(await overlayOpen()),
        4000,
        "giảm chuyển động: sau hideTransition lớp ẩn hẳn",
      );
      check(!(await overlayOpen()), "giảm chuyển động: sau hideTransition lớp ẩn hẳn");

      // Khôi phục cài đặt reduced motion cho lần chạy sau
      await evalJs(`(() => {
        try { localStorage.removeItem("tg_reduced_motion"); } catch {}
        const c = document.getElementById("set-reduced-motion");
        if (c) { c.checked = false; c.dispatchEvent(new Event("change")); }
      })()`);
      await frames(2);
    }

    check(pageErrors === 0, `không ngoại lệ trong trang (${pageErrors})`);
    ws.close();
  } finally {
    await launched?.close();
    server.close();
  }

  console.log(totalFailures ? `\n${totalFailures} khẳng định SAI` : "\nTất cả khẳng định đúng");
  process.exit(totalFailures ? 1 : 0);
}

main().catch((err) => {
  console.error("Lỗi:", err);
  process.exit(1);
});
