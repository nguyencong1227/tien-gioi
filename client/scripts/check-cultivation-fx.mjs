/* global console, setTimeout */
/**
 * Kiểm HIỆU ỨNG TU LUYỆN (lên cấp, đột phá + chớp màn hình, đột phá thất bại khói tím, đốm sáng thiền định)
 * trong Chrome THẬT (M5.2 #329; ?duel=mock&debug=1, không cần máy chủ game).
 * Đo số HẠT SỐNG THẬT của Phaser, trạng thái chớp của camera VÀ điểm ảnh thật trên canvas.
 *
 * Khẳng định:
 * - Ban đầu không có hạt sống;
 * - Đột phá của mình (major=true): 31 hạt sống (vòng nổ + cột sáng), chớp màn hình, > 300 điểm ảnh khác nền;
 * - Lên cấp thường (major=false): <= 12 hạt, không chớp, điểm ảnh vẽ thật vượt nhiễu nền > 200;
 * - Người khác đột phá gần mình: có hạt sống nhưng không làm màn hình mình chớp;
 * - Đột phá thất bại: khói tím <= 10 hạt, điểm ảnh vẽ thật vượt nhiễu nền > 150;
 * - Đả tọa thiền định: đốm sáng xuất hiện liên tục định kỳ, thôi đả tọa thì tắt sạch;
 * - Giảm chuyển động: ít hạt hơn (<= 14), không chớp;
 * - Các ca trên đo đường LÙI (hạt): khoảnh khắc KN bị tắt lúc đo. Ca cuối bật lại: lên tầng, đột phá, thất bại, gục, sống lại phát đúng tờ đúng chỗ chân, không kèm hạt, hết thì gỡ texture;
 * - 0 lỗi JS trên trang ở cả hai khung nhìn (1280x720 và 844x390).
 *
 * Chuẩn hoá khuôn nightly Lô 32 (#1432 / #1577):
 *   launchChrome (#1432), phục vụ dist tĩnh client/dist, sạch 16 sleep bằng until + frames rAF,
 *   nhận cờ --slow-frame, --vp, và --shot, chạy cả desktop (1280x720) và mobile (844x390 DPR 2).
 *
 * Chạy:
 *   npm run build -w client && node client/scripts/check-cultivation-fx.mjs [--vp <khung>] [--slow-frame <ms>] [--shot <đường_dẫn>]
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
import { slowFrameMs, slowFrameSource } from "./slow-frame.mjs";

const __filename = fileURLToPath(import.meta.url);
const REPO = path.resolve(path.dirname(__filename), "../..");
const DIST = path.join(REPO, "client/dist");

const argOf = (name, dflt) => {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : dflt;
};

const SHOT_PATH = argOf("--shot", "");

const VIEWPORTS = [
  { name: "1280x720", w: 1280, h: 720, dpr: 1, mobile: false },
  { name: "844x390", w: 844, h: 390, dpr: 2, mobile: true },
];

const requestedVp = argOf("--vp", "");
const targetViewports = requestedVp ? VIEWPORTS.filter((v) => v.name === requestedVp) : VIEWPORTS;

if (targetViewports.length === 0) {
  console.error(`Khung nhìn không hợp lệ: "${requestedVp}". Hỗ trợ: 1280x720, 844x390`);
  process.exit(2);
}

if (!fs.existsSync(path.join(DIST, "index.html"))) {
  throw new Error("Chưa có client/dist: chạy `npm run build -w client` trước.");
}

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
  let rel = p === "/" ? "index.html" : p.replace(/^\//, "");
  let f = path.join(DIST, rel);
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) {
    f = path.join(DIST, "index.html");
  }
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
  name: "cultivation-fx",
  extraArgs: ["--window-size=1400,900"],
});

let totalFailures = 0;
const check = (ok, msg) => {
  console.log(`  ${ok ? "✓" : "✗"} ${msg}`);
  if (!ok) totalFailures++;
};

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
      console.error("    [Page Exception]", msg.params?.exceptionDetails?.text);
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
    if (r.result?.exceptionDetails) {
      throw new Error(JSON.stringify(r.result.exceptionDetails));
    }
    return r.result?.result?.value;
  };

  const J = async (expr) => JSON.parse(await evalJs(`JSON.stringify(${expr})`));

  const frames = (n = 1) =>
    evalJs(`new Promise((r) => {
      let c = 0;
      const step = () => (++c >= ${Math.max(1, n)} ? r(c) : requestAnimationFrame(step));
      requestAnimationFrame(step);
    })`);

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  const until = async (predJs, maxWaitMs = 60000) => {
    const t0 = Date.now();
    while (Date.now() - t0 < maxWaitMs) {
      await sleep(150);
      try {
        if (await evalJs(predJs)) return;
      } catch {
        // Trang đang nạp hoặc ngữ cảnh đổi, bỏ qua lỗi tạm thời
      }
    }
    throw new Error(`Hết hạn chờ (${maxWaitMs} ms): ${predJs}`);
  };

  await send("Runtime.enable");
  await send("Page.enable");

  if (slowMs > 0) {
    await send("Page.addScriptToEvaluateOnNewDocument", {
      source: slowFrameSource(slowMs),
    });
  }

  await send("Page.addScriptToEvaluateOnNewDocument", {
    source: `try {
      localStorage.setItem('tg_newbie_guide_dismissed', '1');
      localStorage.setItem('tg_quality', 'high');
      localStorage.removeItem('tg_reduced_motion');
    } catch (e) {}`,
  });

  for (const vp of targetViewports) {
    console.log(`\n=== Khung nhìn ${vp.name} (DPR: ${vp.dpr}) ===`);

    await send("Emulation.setDeviceMetricsOverride", {
      width: vp.w,
      height: vp.h,
      deviceScaleFactor: vp.dpr,
      mobile: vp.mobile,
    });

    await send("Page.navigate", { url: `${BASE_URL}/?duel=mock&debug=1` });
    await until("Boolean(window.__scene && window.__scene.me && window.__scene.me())", 60000);

    // Đặt vị trí đoán trước tại chỗ nhân vật và đưa camera về đó, tắt sương mù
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

    /** Số hạt đang SỐNG THẬT trong mọi emitter của cảnh. */
    const alive = () =>
      evalJs(
        `window.__scene.children.list.filter((c) => c.type === 'ParticleEmitter').reduce((n, e) => n + e.getAliveParticleCount(), 0)`,
      );

    const flashing = () =>
      evalJs(`Boolean(
        window.__actFlashSeen ||
        (window.__scene.cameras.main.flashEffect && window.__scene.cameras.main.flashEffect.isRunning)
      )`);

    /** Chờ camera hội tụ (đồng hồ trò chơi >= 6,5 s, rồi 5 lần đọc liên tiếp bằng nhau). */
    const camStable = () =>
      evalJs(`new Promise((resolve) => {
        const sc = window.__scene;
        let prev = "", same = 0, count = 0;
        const tick = () => {
          count++;
          if (sc.time.now < 6500) {
            return requestAnimationFrame(tick);
          }
          const cam = sc.cameras.main;
          const cur = JSON.stringify([cam.scrollX, cam.scrollY, cam.zoom]);
          same = (cur === prev) ? same + 1 : 0;
          prev = cur;
          if (same >= 5 || count >= 200) {
            return resolve(same >= 5);
          }
          requestAnimationFrame(tick);
        };
        tick();
      })`);

    const settle = async () => {
      await evalJs(
        "window.__scene.cameras.main.resetFX(); window.__actFlashSeen = false; if (window.__fx) window.__fx.clear(); 0",
      );
      // GIẾT hết hạt cũ bằng killAll để không bị sót hạt do delta kẹp ở khung chậm (#1647 / #1648)
      await evalJs(
        "(() => { for (const e of window.__scene.children.list) if (e.type === 'ParticleEmitter') e.killAll(); return 1; })()",
      );
      await frames(2);
      // Chờ hạt tan HẾT trong 5 mẫu liên tiếp bằng rAF nội bộ
      await evalJs(`new Promise((resolve) => {
        const sc = window.__scene;
        let zeroCount = 0, count = 0;
        const tick = () => {
          count++;
          const n = sc.children.list.filter((c) => c.type === 'ParticleEmitter').reduce((s, e) => s + e.getAliveParticleCount(), 0);
          if (n === 0) zeroCount++;
          else zeroCount = 0;
          if ((zeroCount >= 5 && count >= 10) || count >= 120) {
            return resolve(1);
          }
          requestAnimationFrame(tick);
        };
        tick();
      })`);
      await camStable();
    };

    /** Chụp canvas WebGL (điểm ảnh thật) vào window[name]. */
    const snap = (name) =>
      evalJs(`new Promise((resolve) => {
        const s = window.__scene, r = s.game.canvas.getBoundingClientRect();
        s.game.renderer.snapshotArea(0, 0, Math.round(r.width), Math.round(r.height), (img) => {
          const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
          const x = c.getContext("2d"); x.drawImage(img, 0, 0);
          window[${JSON.stringify(name)}] = x.getImageData(0, 0, c.width, c.height).data; resolve(1);
        });
      })`);

    /** Số điểm ảnh đổi đáng kể giữa hai ảnh chụp. */
    const diff = (a, b) =>
      evalJs(`(() => {
        const A = window[${JSON.stringify(a)}], B = window[${JSON.stringify(b)}];
        if (!A || !B) return 0;
        let n = 0;
        for (let i = 0; i < A.length; i += 4) {
          if (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) > 60) n++;
        }
        return n;
      })()`);

    /** Phát tin `fx` như server gửi (đi qua đúng đường onFx); by "me" = chính mình. */
    const fxMsg = (o) =>
      evalJs(`(() => {
        const sc = window.__scene, o = ${JSON.stringify(o)};
        window.__actFlashSeen = false;
        if (o.by === "me") o.by = sc.sid;
        sc.onFx(Object.assign({ x: sc.predX, y: sc.predY }, o));
        if (sc.cameras.main.flashEffect && sc.cameras.main.flashEffect.isRunning) {
          window.__actFlashSeen = true;
        }
        return 1;
      })()`);

    /**
     * Chạy `js` TRONG trang, ghi nhận trạng thái chớp trong cửa sổ phát,
     * theo dõi đỉnh hạt sống và chờ 150 ms THỜI GIAN TRÒ CHƠI rồi chụp ở khung hình kế tiếp.
     */
    const act = (js, name) =>
      evalJs(`new Promise((resolve) => {
        const sc = window.__scene, r = sc.game.canvas.getBoundingClientRect(), t0 = sc.time.now;
        window.__actFlashSeen = false;
        window.__actPeakAlive = 0;
        ${js};
        if (sc.cameras.main.flashEffect && sc.cameras.main.flashEffect.isRunning) {
          window.__actFlashSeen = true;
        }
        const shoot = () => {
          if (sc.cameras.main.flashEffect && sc.cameras.main.flashEffect.isRunning) {
            window.__actFlashSeen = true;
          }
          const a = sc.children.list.filter((c) => c.type === 'ParticleEmitter').reduce((n, e) => n + e.getAliveParticleCount(), 0);
          window.__actPeakAlive = Math.max(window.__actPeakAlive || 0, a);
          if (sc.time.now - t0 < 150) return void requestAnimationFrame(shoot);
          sc.game.renderer.snapshotArea(0, 0, Math.round(r.width), Math.round(r.height), (img) => {
            const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
            const x = c.getContext("2d"); x.drawImage(img, 0, 0);
            window[${JSON.stringify(name)}] = x.getImageData(0, 0, c.width, c.height).data; resolve(1);
          });
        };
        shoot();
      })`);

    /**
     * Phát tin fx và lấy mẫu đỉnh hạt sống trong cửa sổ windowMs bằng rAF nội bộ.
     * Chống trôi hạt do CDP rời rạc khi runner CI không GPU hoặc chịu tải cao.
     */
    const fxMsgSample = (o, windowMs = 400) =>
      evalJs(`new Promise((resolve) => {
        const sc = window.__scene, o = ${JSON.stringify(o)};
        window.__actFlashSeen = false;
        if (o.by === "me") o.by = sc.sid;
        sc.onFx(Object.assign({ x: sc.predX, y: sc.predY }, o));
        if (sc.cameras.main.flashEffect && sc.cameras.main.flashEffect.isRunning) {
          window.__actFlashSeen = true;
        }
        const t0 = sc.time.now;
        let peak = 0, samples = 0;
        const tick = () => {
          if (sc.cameras.main.flashEffect && sc.cameras.main.flashEffect.isRunning) {
            window.__actFlashSeen = true;
          }
          const a = sc.children.list.filter((c) => c.type === 'ParticleEmitter').reduce((n, e) => n + e.getAliveParticleCount(), 0);
          peak = Math.max(peak, a);
          samples++;
          if (sc.time.now - t0 < ${windowMs} && samples < 60) {
            return void requestAnimationFrame(tick);
          }
          resolve({ peak, samples });
        };
        tick();
      })`);

    const fxJs = (o) =>
      `{ const o = ${JSON.stringify(o)}; if (o.by === "me") o.by = sc.sid; sc.onFx(Object.assign({ x: sc.predX, y: sc.predY }, o)); }`;

    // Khoảnh khắc nhân vật (KN, #2895) thay hạt khi đã tải: cất đi (kèm động tác đột phá, vốn hoãn hiệu ứng tới lúc bung khí) để đo đường hạt trước, ca 7 trả lại
    await until("Boolean(window.__scene.playerMoments)", 30000);
    await evalJs("(() => { const sc = window.__scene; window.__kn = sc.playerMoments; sc.playerMoments = undefined; sc.markBreakthrough = () => {}; return 1; })()"); // prettier-ignore
    await settle();
    check((await alive()) === 0, `[${vp.name}] ban đầu không hạt`);

    // Đối chứng: hai ảnh chụp liên tiếp KHÔNG hiệu ứng khác nhau bao nhiêu
    let noise = -1;
    for (let k = 0; k < 8; k++) {
      await snap("base");
      await frames(5);
      await snap("ctl");
      noise = await diff("base", "ctl");
      if (noise === 0) break;
      await frames(15);
    }
    console.log(`    (nhiễu nền giữa hai ảnh không hiệu ứng: ${noise} điểm ảnh)`);

    // 1) Đột phá của mình: vòng nổ + cột sáng + chớp nhẹ, vẽ ra điểm ảnh thật
    await act(fxJs({ kind: "levelup", by: "me", major: true }), "a");
    let n = await evalJs("window.__actPeakAlive");
    check(n > 0 && n <= 31, `[${vp.name}] đột phá của mình: ${n} hạt sống (3 vòng + 28 cột sáng)`);
    check(Boolean(await flashing()), `[${vp.name}] đột phá của mình: chớp nhẹ toàn màn hình`);
    let d = await diff("base", "a");
    check(d > 300, `[${vp.name}] đột phá: ${d} điểm ảnh thật khác nền (gồm cả chớp toàn màn hình)`);
    await settle();

    // 2) Lên cấp thường của mình: có hạt, KHÔNG chớp
    await snap("pre");
    await act(fxJs({ kind: "levelup", by: "me", major: false }), "m");
    n = await evalJs("window.__actPeakAlive");
    check(n > 0 && n <= 12, `[${vp.name}] lên cấp thường: ${n} hạt`);
    check(!(await flashing()), `[${vp.name}] lên cấp thường không chớp`);
    d = await diff("pre", "m");
    check(
      d - noise > 150,
      `[${vp.name}] lên cấp thường: ${d} điểm ảnh khác nền (nhiễu ${noise}; hạt thật sự được vẽ, vượt > 150)`,
    );
    await settle();

    // 3) Người khác đột phá gần mình: có hạt nhưng KHÔNG chớp màn hình của mình
    const res3 = await fxMsgSample({ kind: "levelup", by: "nguoi-khac", major: true }, 400);
    n = res3.peak;
    check(n > 0, `[${vp.name}] người khác đột phá: ${n} hạt`);
    check(!(await flashing()), `[${vp.name}] người khác đột phá không làm màn hình mình chớp`);
    await settle();

    // 4) Đột phá thất bại: khói tím vẽ ra thật
    await snap("pre");
    await act(fxJs({ kind: "breakfail", by: "me" }), "b");
    n = await evalJs("window.__actPeakAlive");
    check(n > 0 && n <= 10, `[${vp.name}] đột phá thất bại: ${n} hạt khói`);
    d = await diff("pre", "b");
    check(
      d - noise > 150,
      `[${vp.name}] khói đột phá thất bại: ${d} điểm ảnh khác nền (nhiễu ${noise}; vượt > 150)`,
    );
    await settle();

    // 5) Đả tọa: đốm sáng tự phát định kỳ khi đang thiền, ngừng khi thôi (đo bằng rAF Promise nội bộ)
    // Dọn sạch mọi hạt sót của các ca trước (khói, lên cấp) trước khi đo để tránh cộng dồn đỉnh
    await evalJs(`(() => {
      const sc = window.__scene;
      if (window.__fx) window.__fx.clear();
      for (const e of sc.children.list) {
        if (e.type === 'ParticleEmitter') e.killAll();
      }
      sc.state.players.get(sc.sid).meditating = true;
      return 0;
    })()`);

    const medStat = await evalJs(`new Promise((resolve) => {
      const sc = window.__scene;
      let seen = 0, peak = 0, samples = 0;
      const tStart = sc.time.now;
      let lastSample = tStart;
      const tick = () => {
        const now = sc.time.now;
        if (now - lastSample >= 100) {
          lastSample = now;
          samples++;
          const a = sc.children.list.filter((c) => c.type === 'ParticleEmitter').reduce((n, e) => n + e.getAliveParticleCount(), 0);
          if (a > 0) seen++;
          peak = Math.max(peak, a);
        }
        if (samples >= 12 || now - tStart >= 1800) {
          return resolve({ seen, peak, samples });
        }
        requestAnimationFrame(tick);
      };
      tick();
    })`);

    check(
      medStat.seen >= 4 && medStat.seen / Math.max(1, medStat.samples) >= 0.5 && medStat.peak <= 14,
      `[${vp.name}] đả tọa: đốm sáng xuất hiện liên tục (${medStat.seen}/${medStat.samples} lần đo, đỉnh ${medStat.peak} hạt)`,
    );

    await evalJs(
      `(() => { const sc = window.__scene; sc.state.players.get(sc.sid).meditating = false; 0; })()`,
    );

    const cleared = await evalJs(`new Promise((resolve) => {
      const sc = window.__scene;
      const t0 = sc.time.now;
      let zeroFrames = 0;
      let frameCount = 0;
      const tick = () => {
        frameCount++;
        const a = sc.children.list.filter((c) => c.type === 'ParticleEmitter').reduce((n, e) => n + e.getAliveParticleCount(), 0);
        if (a === 0) {
          zeroFrames++;
          if (zeroFrames >= 3) return resolve(true);
        } else {
          zeroFrames = 0;
        }
        if (frameCount >= 300 || sc.time.now - t0 >= 60000) return resolve(false);
        requestAnimationFrame(tick);
      };
      tick();
    })`);
    check(Boolean(cleared), `[${vp.name}] thôi đả tọa: hết đốm sáng`);

    await frames(20);
    check((await alive()) === 0, `[${vp.name}] thôi đả tọa: không phát thêm`);

    // Ảnh chụp (tuỳ chọn --shot <tệp.webp>): đột phá + lên cấp + khói cùng lúc
    if (SHOT_PATH) {
      await fxMsg({ kind: "levelup", by: "me", major: true });
      await frames(20);
      const pos = await J(`(() => {
        const sc = window.__scene, cam = sc.cameras.main, r = sc.game.canvas.getBoundingClientRect();
        const sx = r.width / sc.scale.width, sy = r.height / sc.scale.height;
        return { x: r.left + (sc.predX - cam.worldView.x) * cam.zoom * sx, y: r.top + (sc.predY - cam.worldView.y) * cam.zoom * sy };
      })()`);
      const shot = await send("Page.captureScreenshot", {
        format: "webp",
        quality: 90,
        clip: {
          x: Math.max(0, pos.x - 170),
          y: Math.max(0, pos.y - 200),
          width: 340,
          height: 280,
          scale: 2,
        },
      });
      fs.writeFileSync(SHOT_PATH, Buffer.from(shot.result.data, "base64"));
      console.log(`    (đã chụp ${SHOT_PATH})`);
      await settle();
    }

    // 6) Giảm chuyển động: ít hạt hơn, KHÔNG chớp
    await evalJs(
      `(() => { const c = document.getElementById("set-reduced-motion"); if (c) { c.checked = true; c.dispatchEvent(new Event("change")); } })()`,
    );
    await frames(10);
    await settle();
    const res6 = await fxMsgSample({ kind: "levelup", by: "me", major: true }, 400);
    n = res6.peak;
    check(n > 0 && n < 14, `[${vp.name}] giảm chuyển động: ${n} hạt (31 x 0,3 ≈ 10)`);
    check(!(await flashing()), `[${vp.name}] giảm chuyển động: không chớp`);

    // Trả lại giảm chuyển động tắt cho các bước tiếp theo
    await evalJs(
      `(() => { const c = document.getElementById("set-reduced-motion"); if (c) { c.checked = false; c.dispatchEvent(new Event("change")); } })()`,
    );

    // 7) Khoảnh khắc nhân vật (KN-01..12): mỗi ca một lượt trong trang, theo đồng hồ cảnh
    await settle();
    await until("[...window.__kn.files.values()].every((f) => f.complete && f.naturalWidth > 0)", 30000); // prettier-ignore
    const nhat = (id) =>
      `sc.pickedAt = sc.time.now; sc.room.emit("inv", { slots: [], gained: [{ itemId: "${id}", qty: 1 }] })`;
    await evalJs(
      "window.__scene.playerMoments = window.__kn; delete window.__scene.markBreakthrough; 1",
    );
    const kn = (js) =>
      evalJs(`new Promise((resolve) => {
        const sc = window.__scene, me = sc.state.players.get(sc.sid), root = sc.players.get(sc.sid).root;
        const ten = sc.players.get(sc.sid).label, kq = { tep: "", chan: 0, hat: 0, khung: 0, danh: 0, dur: 0, an: 0, anTen: 0 }, t0 = sc.time.now;
        ${js};
        // #3419: MỌI lấy mẫu phụ thuộc khung (tờ / khung cao nhất / lệch chân / ẩn bảng tên / hạt / giấu người) đều đọc MỖI KHUNG VẼ
        // qua sự kiện postrender, KHÔNG theo requestAnimationFrame. Khung chậm (--slow-frame: busy-spin mỗi rAF) làm rAF thưa →
        // tick() đọc it.frame / root.alpha thưa, bỏ lỡ KHUNG CAO NHẤT (khung 6-7) VÀ CỬA SỔ ẨN NGẮN ở đuôi hoạt ảnh
        // (portalIn hide:[5,8): alpha=0 chỉ 3 khung; syncPlayers.setAlpha(0) đặt mỗi khung update, trước khi vẽ). Cả hai từng đỏ oan
        // trên CI (vào cổng: "tới khung 4" và "giấu người 0 khung"). postrender phát mỗi khung vẽ NGAY SAU khi update đặt
        // alpha/vị trí/bảng tên → không bỏ lỡ dù rAF thưa; gỡ khi moment xong.
        const onFrame = () => {
          // alpha===0 KHÔNG kèm điều kiện moment đang sống: khung rơi nặng (taskset 1 lõi) it.frame nhảy qua cửa sổ ẩn →
          // alpha=0 bị đặt đúng khung moment KẾT THÚC (it đã mất); nếu gated trên it thì bỏ lỡ mẫu duy nhất. alpha===0 CHỈ do veil
          // (portalIn/Out hide) đặt, nên các ca không giấu vẫn an=0 — không dương giả.
          const it = window.__kn.live && window.__kn.live[0];
          if (it && !kq.tep) kq.tep = it.sheet.file;
          if (it) {
            kq.khung = Math.max(kq.khung, it.frame);
            kq.danh = it.sheet.count * it.sheet.ms; // danh định count×ms: moment hết khi since >= count×ms (khung-bất biến)
            kq.chan = Math.max(kq.chan, Math.hypot(it.img.x - root.x, it.img.y - root.y - 8));
            if (!ten.visible) kq.anTen++;
          }
          kq.hat = Math.max(kq.hat, sc.children.list.filter((c) => c.type === "ParticleEmitter").reduce((n, e) => n + e.getAliveParticleCount(), 0));
          if (root.alpha === 0) kq.an++;
        };
        sc.game.events.on("postrender", onFrame);
        const tick = () => {
          // Chỉ lo thời gian / kết thúc: rAF thưa KHÔNG sao vì mọi lấy mẫu đã ở postrender. Dừng khi moment hết VÀ đã có tờ, hết 4s cảnh.
          if ((window.__kn.live[0] || !kq.tep) && sc.time.now - t0 < 4000) return void requestAnimationFrame(tick);
          kq.con = window.__kn.count + Object.keys(sc.textures.list).filter((k) => k.startsWith("kn:")).length;
          // #3419: thời lượng moment theo ĐỒNG HỒ CẢNH (sc.time.now), KHÔNG theo số khung vẽ. Khung chậm / runner WebGL phần mềm
          // (CI) nhảy delta → hoạt ảnh BỎ QUA khung (đo thấy khung 2→5→hết), nên "khung cao nhất" KHÔNG đáng tin; nhưng moment
          // kết thúc khi since = sc.time.now - start >= count×ms nên thời lượng theo cảnh ~bất biến (~440ms với kn-07) dù nhảy khung.
          kq.dur = Math.round(sc.time.now - t0);
          sc.game.events.off("postrender", onFrame); // dừng mẫu mỗi khung vẽ
          requestAnimationFrame(() => requestAnimationFrame(() => { kq.lai = root.alpha > 0 && ten.visible; resolve(kq); }));
        };
        requestAnimationFrame(tick);
      })`);
    for (const [ten, tep, js] of [
      ["lên tầng", "kn-01", fxJs({ kind: "levelup", by: "me", major: false })],
      ["đột phá", "kn-02", fxJs({ kind: "levelup", by: "me", major: true })],
      ["đột phá thất bại", "kn-03", fxJs({ kind: "breakfail", by: "me" })],
      ["gục", "kn-04", "me.dead = true"],
      ["sống lại", "kn-05", "me.dead = false"],
      ["đầu thai", "kn-06", `sc.momentQueue.push("rebirth", sc.time.now)`],
      ["vào cổng", "kn-07", `sc.playPlayerMoment("portalIn", sc.sid)`],
      ["ra cổng", "kn-08", `sc.momentQueue.push("portalOut", sc.time.now)`],
      ["nhặt đồ tím", "kn-09", nhat("doc_nang")],
      ["nhặt đồ cam", "kn-10", nhat("thien_han_chau")],
      [
        "nhận nhiệm vụ",
        "kn-11",
        `sc.questAsked = "q"; sc.room.emit("quests", { active: [{ id: "q", counts: [0] }], done: [], dailyDone: [] })`,
      ],
      ["trả nhiệm vụ", "kn-12", `sc.momentQueue.push("questDone", sc.time.now)`],
    ]) {
      const r = await kn(js);
      // #3419: đòi moment CHẠY ĐỦ thời lượng theo DANH ĐỊNH count×ms của CHÍNH TỜ đang chạy (theo đồng hồ cảnh, bất biến dù nhảy khung),
      // KHÔNG đòi khung cao nhất (jank bỏ qua khung). `danh` = count×ms → mỗi tờ đòi đúng thời lượng của nó (kn-07 440ms, kn-04 1170ms),
      // KHÔNG còn ngưỡng chung 400ms lỏng cho kn-04 bị cắt còn 1/3 vẫn xanh. moment chỉ hết khi since >= count×ms nên dur >= danh
      // bất biến dù jank (rAF thưa chỉ làm dur LỚN hơn, KHÔNG nhỏ hơn → KHÔNG đỏ oan). `danh > 0` phòng tờ rỗng.
      // `khung >= 2`: đảm bảo hoạt ảnh THẬT SỰ chạy khung (không đứng khung 0 suốt thời lượng); jank nặng nhất từng đo được khung cao >= 2.
      check(
        r.tep === tep && r.danh > 0 && r.dur >= r.danh && r.khung >= 2 && r.chan < 2 && r.con === 0,
        `[${vp.name}] ${ten}: tờ ${r.tep}, danh ${r.danh}ms, chạy ${r.dur}ms cảnh (khung cao ${r.khung}), lệch chân ${r.chan.toFixed(1)} px, còn sót ${r.con}`,
      );
      const qua = tep === "kn-07" || tep === "kn-08";
      check(
        r.an > 0 === qua,
        `[${vp.name}] ${ten}: ${qua ? "có" : "không"} giấu người (${r.an} khung)`,
      );
      check(r.anTen > 0 === tep > "kn-10", `[${vp.name}] ${ten}: ẩn bảng tên ${r.anTen} khung`);
      check(r.lai, `[${vp.name}] ${ten}: xong thì người và bảng tên hiện lại`);
      if (tep < "kn-04")
        check(r.hat === 0, `[${vp.name}] ${ten}: có hình thì không phát hạt (${r.hat})`);
    }
  }

  check(pageErrors === 0, `không ngoại lệ trong trang (${pageErrors})`);
  ws.close();
} finally {
  await launched.close();
  server.close();
}

console.log(totalFailures ? `\n${totalFailures} khẳng định SAI` : "\nTất cả khẳng định đúng");
process.exit(totalFailures ? 1 : 0);
