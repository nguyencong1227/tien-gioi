/* global console, setTimeout */
/**
 * Kiểm hiệu ứng chiến đấu (hạt, rung, chữ bay, hồi máu, quái tan) trong Chrome thật (M5.2 #329; ?duel=mock&debug=1, không cần server).
 * Đo số HẠT SỐNG THẬT của Phaser (không đọc sổ ngân sách) và trạng thái rung của camera.
 *
 * Khẳng định:
 * - Ban đầu không hạt, không chữ bay;
 * - Đòn thường của mình: tia lửa (hit-spark <= 8) + 1 chữ bay, không rung, vẽ điểm ảnh trắng sáng;
 * - Dồn đòn lên cùng mục tiêu: các chữ bay xếp lệch hàng không đè nhau (minGap >= 10); mục tiêu khác ở hàng 0;
 * - Chí mạng của mình: nhiều hạt hơn (<= 16), rung nhẹ màn hình, vẽ chữ "Bạo!" vàng;
 * - Người khác chí mạng gần mình: có hạt nhưng không rung màn hình của mình;
 * - Bị đòn nặng: màn hình rung, vẽ chữ sát thương đỏ; bị đòn nhẹ: có hạt nhưng không rung;
 * - Hồi tự nhiên nhỏ không chữ bay; hồi máu lớn: chữ "+597" xanh + hạt heal-glow;
 * - Quái gục trong màn hình tan thành điểm sáng (mon-vanish <= 12); quái xa ngoài camera rời vùng nhìn không nổ hạt;
 * - Camera zoom 0.3: quái xa 1200 px rời vùng nhìn không nổ hạt; quái gần 300 px gục phát đúng 1 lần;
 * - Trùm và quái Kim Đan: đòn thường lên Hắc Giao phát boss-hit (<= 12 hạt), không rung; chí mạng lên trùm hit-heavy + rung;
 *   đòn lên Độc Thiềm hạt màu 0xc4f24a; quái cũ Linh Thố không đổi màu;
 * - Gục: trùm nổ boss-vanish (<= 20 hạt, màu 0x8fd0ff); Sương Hồ tan trắng băng 0xdff3ff;
 * - Cảnh đông: 120 đòn trong 1 khung hình không vượt trần hạt và chữ bay;
 * - Giảm chuyển động: ít hạt hơn (<= 6), không rung màn hình;
 * - 0 lỗi JS trên trang ở cả hai khung nhìn (1280x720 và 844x390 DPR 2).
 *
 * Chuẩn hoá khuôn nightly Lô 33 (#1432 / #1577):
 *   launchChrome (#1432), phục vụ dist tĩnh client/dist, sạch 27 sleep bằng until + frames rAF,
 *   nhận cờ --slow-frame, --vp, --shot, --shot-boss, chạy cả desktop (1280x720) và mobile (844x390 DPR 2).
 *
 * Chạy:
 *   npm run build -w client && node client/scripts/check-combat-fx.mjs [--vp <khung>] [--slow-frame <ms>] [--shot <tệp.webp>]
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
const SHOT_BOSS_PATH = argOf("--shot-boss", "");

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
  name: "combat-fx",
  extraArgs: ["--window-size=1400,900"],
});

const cleanup = async () => {
  try {
    await launched?.close();
  } catch {
    // bỏ qua nếu đã đóng
  }
  try {
    server.close();
  } catch {
    // bỏ qua nếu server đã đóng
  }
};
process.on("SIGINT", async () => {
  await cleanup();
  process.exit(130);
});
process.on("SIGTERM", async () => {
  await cleanup();
  process.exit(143);
});
process.on("unhandledRejection", async (err) => {
  console.error("Unhandled Rejection:", err);
  await cleanup();
  process.exit(1);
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
        // Bỏ qua lỗi tạm thời khi trang đang nạp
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

    // Chế độ mock không chạy đối chiếu: đặt vị trí đoán trước tại chỗ nhân vật và đưa camera về đó, tắt sương mù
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

    const shaking = () =>
      evalJs(
        `Boolean(window.__actShakeSeen || (window.__scene.cameras.main.shakeEffect && window.__scene.cameras.main.shakeEffect.isRunning))`,
      );

    const floats = () => evalJs("window.__fx ? window.__fx.stats().floatsActive : 0");

    /** Chờ camera hội tụ (đồng hồ trò chơi >= 6,5 s, rồi 5 lần đọc liên tiếp bằng nhau). */
    const camStable = () =>
      evalJs(`new Promise((resolve) => {
        const sc = window.__scene;
        let prev = "", same = 0, count = 0;
        const tick = () => {
          count++;
          if (sc.time.now < 6500) return requestAnimationFrame(tick);
          const cam = sc.cameras.main;
          const cur = JSON.stringify([cam.scrollX, cam.scrollY, cam.zoom]);
          same = (cur === prev) ? same + 1 : 0;
          prev = cur;
          if (same >= 5 || count >= 200) return resolve(same >= 5);
          requestAnimationFrame(tick);
        };
        tick();
      })`);

    const settle = async () => {
      await evalJs("window.__scene.cameras.main.resetFX(); window.__actShakeSeen = false; 0");
      // Chờ hạt tan HẾT trong 10 mẫu liên tiếp bằng rAF nội bộ
      await evalJs(`new Promise((resolve) => {
        const sc = window.__scene;
        let zeroCount = 0, count = 0;
        const tick = () => {
          count++;
          const n = sc.children.list.filter((c) => c.type === 'ParticleEmitter').reduce((s, e) => s + e.getAliveParticleCount(), 0);
          if (n === 0) zeroCount++;
          else zeroCount = 0;
          if ((zeroCount >= 10 && count >= 15) || count >= 180) return resolve(1);
          requestAnimationFrame(tick);
        };
        tick();
      })`);
      await camStable();
    };

    /** Chụp canvas WebGL (điểm ảnh thật) vào window[name]. */
    const snap = (name) =>
      evalJs(`new Promise((resolve) => {
        const s = window.__scene, w = s.game.canvas.width, h = s.game.canvas.height;
        s.game.renderer.snapshotArea(0, 0, w, h, (img) => {
          const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
          const x = c.getContext("2d"); x.drawImage(img, 0, 0);
          window[${JSON.stringify(name)}] = x.getImageData(0, 0, c.width, c.height).data; resolve(1);
        });
      })`);

    /**
     * Chạy `js` TRONG trang rồi chụp ở khung hình KẾ TIẾP (snapshotArea chạy sau lần vẽ tới):
     * đo theo khung hình chứ không theo đồng hồ tường nên không lệch khi máy bận
     * (chữ bay mờ dần theo thời gian thật, mà vòng CDP có thể chậm hàng trăm ms).
     * `freeze` = ĐÓNG BĂNG cảnh (scene.pause) từ lúc phát tới lúc chụp rồi resume: chữ / hạt giữ đúng trạng thái lúc vừa phát (alpha 1,
     * 0 ms trôi) nên số điểm ảnh KHÔNG phụ thuộc thời gian khung. Chỉ dùng cho đòn phát thẳng bằng onHitFx; đổi state (hồi máu, quái
     * biến mất) cần vòng update chạy để sinh hiệu ứng nên KHÔNG đóng băng. Đo CI / 1 lõi 30/11: khung chậm 250-600 ms làm chữ đã mờ
     * (alpha 0,32) ở ảnh chụp đầu nên điểm ảnh đỏ rơi về nền; đóng băng cho +152 đỏ / +480 vàng ổn định ở ms 0 và 45.
     */
    const act = (js, name, freeze = false) =>
      evalJs(`new Promise((resolve) => {
        const sc = window.__scene, w = sc.game.canvas.width, h = sc.game.canvas.height;
        window.__actShakeSeen = false;
        window.__actPeakAlive = 0;
        window.__actFloats = 0;
        window.__actFloatTexts = [];
        ${js};
        if (sc.cameras.main.shakeEffect && sc.cameras.main.shakeEffect.isRunning) {
          window.__actShakeSeen = true;
        }
        window.__actFloats = window.__fx ? window.__fx.stats().floatsActive : 0;
        ${freeze ? "sc.scene.pause(); setTimeout(() => sc.scene.resume(), 8000);" : ""}
        sc.game.renderer.snapshotArea(0, 0, w, h, (img) => {
          if (sc.cameras.main.shakeEffect && sc.cameras.main.shakeEffect.isRunning) {
            window.__actShakeSeen = true;
          }
          const a = sc.children.list.filter((c) => c.type === 'ParticleEmitter').reduce((n, e) => n + e.getAliveParticleCount(), 0);
          window.__actPeakAlive = Math.max(window.__actPeakAlive || 0, a);
          window.__actFloats = Math.max(window.__actFloats || 0, window.__fx ? window.__fx.stats().floatsActive : 0);
          window.__actFloatTexts = sc.children.list.filter((c) => c.type === 'BitmapText' && c.visible).map((c) => c.text);
          const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
          const x = c.getContext("2d"); x.drawImage(img, 0, 0);
          window[${JSON.stringify(name)}] = x.getImageData(0, 0, c.width, c.height).data;
          ${freeze ? "sc.scene.resume();" : ""}
          resolve(1);
        });
      })`);

    const dmgJs = (o, mine) =>
      `sc.lastAttack = ${mine ? "{ at: sc.time.now, range: 64 }" : "null"}; sc.onHitFx(Object.assign({ x: sc.predX + 30, y: sc.predY }, ${JSON.stringify(o)}))`;

    /**
     * Phát đòn và lấy mẫu đỉnh hạt sống + rung màn hình trong cửa sổ windowMs bằng rAF nội bộ.
     */
    const dmgSample = (o, mine, windowMs = 300) =>
      evalJs(`new Promise((resolve) => {
        const sc = window.__scene;
        window.__actShakeSeen = false;
        sc.lastAttack = ${mine ? "{ at: sc.time.now, range: 64 }" : "null"};
        sc.onHitFx(Object.assign({ x: sc.predX + 30, y: sc.predY }, ${JSON.stringify(o)}));
        if (sc.cameras.main.shakeEffect && sc.cameras.main.shakeEffect.isRunning) {
          window.__actShakeSeen = true;
        }
        const t0 = sc.time.now;
        let peak = 0, samples = 0;
        const tick = () => {
          if (sc.cameras.main.shakeEffect && sc.cameras.main.shakeEffect.isRunning) {
            window.__actShakeSeen = true;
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

    /** Số điểm ảnh trong ảnh chụp thoả điều kiện `cond`. */
    const count = (name, cond) =>
      evalJs(`(() => { const D = window[${JSON.stringify(name)}]; let n = 0;
        if (!D) return 0;
        for (let i = 0; i < D.length; i += 4) { const r = D[i], g = D[i + 1], b = D[i + 2]; if (${cond}) n++; }
        return n; })()`);

    const GOLD = "r > 200 && g > 150 && g < 235 && b < 130 && r - b > 110";
    const RED = "r > 170 && r - g > 50 && r - b > 50";
    const GREEN = "g > 200 && r < 175 && b > 125 && g - r > 60";
    const WHITE = "r > 235 && g > 215 && b > 150";

    await settle();
    check(
      (await alive()) === 0 && (await floats()) === 0,
      `[${vp.name}] ban đầu không hạt, không chữ bay`,
    );

    await snap("base");
    const base0 = {
      gold: await count("base", GOLD),
      red: await count("base", RED),
      green: await count("base", GREEN),
    };

    // 1) Mình đánh thường: tia lửa + chữ, KHÔNG rung
    await snap("pre1");
    const white0 = await count("pre1", WHITE);
    await act(dmgJs({ target: "quai-1", amount: 12 }, true), "s1", true);
    let n = await evalJs("window.__actPeakAlive");
    check(n > 0 && n <= 8, `[${vp.name}] đòn thường: ${n} hạt sống (hit-spark 8)`);
    check(!(await shaking()), `[${vp.name}] đòn thường không rung màn hình`);
    check((await evalJs("window.__actFloats")) === 1, `[${vp.name}] đòn thường: một chữ bay`);
    const white1 = await count("s1", WHITE);
    check(
      white1 - white0 > 20,
      `[${vp.name}] đòn thường: điểm ảnh trắng sáng ${white0} -> ${white1} (tia lửa + chữ thật sự được vẽ)`,
    );
    await settle();

    // 1b) Dồn đòn lên CÙNG mục tiêu: chữ mới đẩy chữ cũ lên một hàng, không đè lên nhau (#3961). `fx.update` đặt vị trí thật ngay trong lượt này
    await settle();
    const ys = await J(`(() => {
      const sc = window.__scene;
      sc.lastAttack = null;
      const base = { target: "quai-chong", x: sc.predX + 30, y: sc.predY };
      sc.onHitFx({ ...base, amount: 11 });
      sc.onHitFx({ ...base, amount: 22, crit: true });
      sc.onHitFx({ ...base, amount: 33 });
      sc.onHitFx({ ...base, amount: 44, crit: true });
      sc.fx.update(sc.time.now);
      return sc.children.list.filter((c) => c.type === "BitmapText" && c.visible).map((c) => ({ t: c.text, y: Math.round(c.y) }));
    })()`);
    const sortedY = ys.map((f) => f.y).sort((a, b) => a - b);
    const minGap =
      sortedY.length > 1 ? Math.min(...sortedY.slice(1).map((v, i) => v - sortedY[i])) : 0;
    check(ys.length === 4, `[${vp.name}] dồn 4 đòn lên cùng mục tiêu: ${ys.length} chữ bay`);
    check(
      minGap >= 10,
      `[${vp.name}] 4 chữ xếp 4 hàng, hai chữ gần nhất cách ${minGap} px (>= 10, không đè nhau): ${ys.map((f) => `${f.t}@${f.y}`).join(" | ")}`,
    );

    // Mục tiêu KHÁC không bị đẩy lên
    await settle();
    const ys2 = await J(`(() => {
      const sc = window.__scene;
      sc.lastAttack = null;
      const at = { x: sc.predX + 30, y: sc.predY };
      sc.onHitFx({ ...at, target: "quai-a", amount: 1 });
      sc.onHitFx({ ...at, target: "quai-a", amount: 2 });
      sc.onHitFx({ ...at, target: "quai-b", amount: 3 });
      sc.fx.update(sc.time.now);
      const y = (t) => Math.round(sc.children.list.find((c) => c.type === "BitmapText" && c.visible && c.text === t).y);
      return { a1: y("1"), a2: y("2"), b1: y("3") };
    })()`);
    check(
      ys2.a1 <= ys2.a2 - 10 && ys2.b1 === ys2.a2,
      `[${vp.name}] chữ mới đẩy chữ cũ cùng mục tiêu: A ${ys2.a1} nằm trên ${ys2.a2}; mục tiêu khác không bị đẩy: B ${ys2.b1}`,
    );

    // Số mất máu của mình bắt đầu DƯỚI chân (trên đầu là tên): máy chủ gửi y cao hơn chân 20 px
    await settle();
    const chan = await J(`(() => {
      const sc = window.__scene;
      sc.onHitFx({ target: sc.sid, x: sc.predX, y: sc.predY - 20, amount: 7, toPlayer: true });
      sc.fx.update(sc.time.now);
      return Math.round(sc.children.list.find((c) => c.type === "BitmapText" && c.visible && c.text === "7").y - sc.predY);
    })()`);
    check(
      chan >= 36,
      `[${vp.name}] số mất máu của mình bắt đầu dưới chân ${chan} px (>= 36 = quãng bay)`,
    );

    // 1c) Vòng cảnh thật (bài học (6) AGENTS.md): phát đòn rồi chờ chữ bay tự tắt qua dòng nối
    // `this.fx.update(now)` ở stepTransientFx của WorldScene: nếu dòng này bị bỏ (void 0),
    // chữ bay không được step và không bao giờ tắt.
    await settle();
    const fInit = await evalJs(`(() => {
      const sc = window.__scene;
      sc.lastAttack = { at: sc.time.now, range: 64 };
      sc.onHitFx({ target: "quai-vong-that", x: sc.predX + 30, y: sc.predY, amount: 99 });
      return window.__fx ? window.__fx.stats().floatsActive : 0;
    })()`);
    check(fInit >= 1, `[${vp.name}] vòng thật: vừa phát có chữ bay (floats >= 1)`);
    await until("(window.__fx ? window.__fx.stats().floatsActive : 0) === 0", 4000);
    check(
      (await floats()) === 0,
      `[${vp.name}] vòng thật: chữ bay mờ dần rồi tự tắt qua dòng nối this.fx.update(now)`,
    );
    await settle();

    // 2) Mình chí mạng: nhiều hạt hơn + rung nhẹ
    await act(dmgJs({ target: "quai-1", amount: 40, crit: true }, true), "s2", true);
    n = await evalJs("window.__actPeakAlive");
    check(n > 8 && n <= 16, `[${vp.name}] chí mạng của mình: ${n} hạt (hit-heavy 16)`);
    check(Boolean(await shaking()), `[${vp.name}] chí mạng của mình: màn hình rung nhẹ`);
    const critTxt = await evalJs(
      `window.__actFloatTexts && window.__actFloatTexts.length ? window.__actFloatTexts.join('|') : ''`,
    );
    check(/Bạo!\s*40/.test(critTxt), `[${vp.name}] chí mạng: có chữ "Bạo! 40" (${critTxt})`);
    let c = (await count("s2", GOLD)) - base0.gold;
    check(
      c > 150,
      `[${vp.name}] chí mạng: ${c} điểm ảnh vàng TĂNG so với nền (${base0.gold}), đúng màu chữ "Bạo!" trên canvas (> 150)`,
    );
    await settle();

    // 3) Người khác chí mạng gần mình: có hạt nhưng KHÔNG rung màn hình của mình
    const res3 = await dmgSample({ target: "quai-1", amount: 40, crit: true }, false, 250);
    n = res3.peak;
    check(n > 0, `[${vp.name}] chí mạng của người khác: ${n} hạt`);
    check(!(await shaking()), `[${vp.name}] chí mạng của người khác không làm màn hình mình rung`);
    await settle();

    // 4) Mình bị đánh nặng (>= 15 % khí huyết tối đa 2500): hạt đỏ + rung; bị đánh nhẹ: không rung
    await act(dmgJs({ target: "mock-session-01", amount: 500, toPlayer: true }, false), "s4", true);
    check(Boolean(await shaking()), `[${vp.name}] bị đòn nặng (500 / 2500): màn hình rung`);
    const hurtTxt = await evalJs(
      `window.__actFloatTexts && window.__actFloatTexts.length ? window.__actFloatTexts.join('|') : ''`,
    );
    check(/500/.test(hurtTxt), `[${vp.name}] bị đòn nặng: có chữ "500" (${hurtTxt})`);
    c = (await count("s4", RED)) - base0.red;
    check(
      c > 50,
      `[${vp.name}] bị đòn nặng: ${c} điểm ảnh đỏ TĂNG so với nền (${base0.red}), đúng màu chữ sát thương trên canvas (> 50)`,
    );
    await settle();

    const res4b = await dmgSample(
      { target: "mock-session-01", amount: 30, toPlayer: true },
      false,
      250,
    );
    n = res4b.peak;
    check(n > 0 && !(await shaking()), `[${vp.name}] bị đòn nhẹ: ${n} hạt, không rung`);
    await settle();

    // 5) Hồi máu: khí huyết nhảy một bước lớn -> chữ "+N" xanh + hạt; hồi tự nhiên nhỏ thì không
    await evalJs(
      `(() => { window.__scene.state.players.get(window.__scene.sid).hp = 1000; return 0; })()`,
    );
    await frames(5);
    await settle();
    const beforeFloats = await floats();
    await evalJs(
      `(() => { window.__scene.state.players.get(window.__scene.sid).hp = 1003; return 0; })()`,
    );
    await frames(5);
    check(
      (await floats()) === beforeFloats,
      `[${vp.name}] hồi tự nhiên (+3) không có chữ bay (${beforeFloats})`,
    );

    await act("sc.state.players.get(sc.sid).hp = 1600", "s5");
    const txt = await evalJs(
      `window.__actFloatTexts && window.__actFloatTexts.length ? window.__actFloatTexts.join('|') : window.__scene.children.list.filter((c) => c.type === 'BitmapText' && c.visible).map((c) => c.text).join('|')`,
    );
    check(/\+597/.test(txt ?? ""), `[${vp.name}] hồi máu lớn: chữ "+597" (${txt})`);
    check(
      (await evalJs("window.__actPeakAlive")) > 0,
      `[${vp.name}] hồi máu lớn: có hạt heal-glow`,
    );
    c = (await count("s5", GREEN)) - base0.green;
    check(
      c > 30,
      `[${vp.name}] hồi máu: ${c} điểm ảnh xanh TĂNG so với nền, đúng màu chữ "+597" trên canvas (> 30)`,
    );
    await settle();

    // 6) Quái biến khỏi state ngay trong màn hình: tan thành điểm sáng
    await evalJs(`(() => {
      const sc = window.__scene;
      sc.state.monsters.set("t-quai", { kind: "tho", x: sc.predX + 80, y: sc.predY, hp: 40, maxHp: 40, angle: 0 });
      return 0;
    })()`);
    await frames(5);
    check((await alive()) === 0, `[${vp.name}] quái đang đứng yên: chưa có hạt`);
    await act(`sc.state.monsters.delete("t-quai")`, "post");
    n = await evalJs("window.__actPeakAlive");
    check(n > 0 && n <= 12, `[${vp.name}] quái gục trong màn hình: ${n} hạt tan (mon-vanish 12)`);
    await settle();
    // Hạt thật sự được VẼ: đóng băng cảnh, phát mon-vanish thẳng (ở chỗ không còn quái), chụp CÓ hạt rồi killAll và chụp lại trong
    // cùng khung đóng băng => chênh điểm ảnh CHỈ là phần của hạt. (So ảnh trước / sau khi quái biến mất thì lẫn cả hình con quái,
    // 2500-3900 px, nên luôn > 50 dù hạt vô hình: A vòng 3, đột biến alpha mon-vanish = 0 vẫn xanh.)
    const vanishPx = await evalJs(`new Promise((resolve) => {
      const sc = window.__scene, w = sc.game.canvas.width, h = sc.game.canvas.height;
      const grab = (cb) => sc.game.renderer.snapshotArea(0, 0, w, h, (img) => {
        const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
        const x = c.getContext("2d"); x.drawImage(img, 0, 0); cb(x.getImageData(0, 0, c.width, c.height).data);
      });
      const emitters = () => sc.children.list.filter((c) => c.type === "ParticleEmitter");
      sc.scene.pause();
      setTimeout(() => sc.scene.resume(), 8000);
      window.__fx.play("mon-vanish", sc.predX + 80, sc.predY);
      grab((A) => {
        emitters().forEach((e) => e.killAll());
        grab((B) => {
          let d = 0;
          for (let i = 0; i < A.length; i += 4)
            if (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) > 30) d++;
          sc.scene.resume();
          resolve(d);
        });
      });
    })`);
    check(
      vanishPx > 60,
      `[${vp.name}] quái tan: hạt mon-vanish vẽ ${vanishPx} điểm ảnh (> 60; hạt vô hình => 0)`,
    );
    await settle();

    // Quái ở xa ngoài khung camera rồi mới biến (rời vùng nhìn) thì KHÔNG nổ hạt
    await evalJs(`(() => {
      const sc = window.__scene;
      sc.state.monsters.set("t-xa", { kind: "tho", x: sc.predX + 3000, y: sc.predY, hp: 40, maxHp: 40, angle: 0 });
      return 0;
    })()`);
    await frames(5);
    await evalJs(`window.__scene.state.monsters.delete("t-xa"); 0;`);
    await frames(5);
    check((await alive()) === 0, `[${vp.name}] quái rời vùng nhìn (ngoài camera): không nổ hạt`);

    // Màn hình RỘNG (thu phóng thấp 0.3)
    await evalJs(
      `(() => { const f = window.__fx, o = f.play.bind(f); window.__vanish = 0; f.play = (id, x, y, op) => { if (id === "mon-vanish") window.__vanish++; return o(id, x, y, op); }; return 1; })()`,
    );
    await evalJs(
      `(() => { const sc = window.__scene; sc.cameras.main.setZoom(0.3); sc.cameras.main.centerOn(sc.predX, sc.predY); return 1; })()`,
    );
    await frames(5);
    await evalJs(`(() => {
      const sc = window.__scene;
      sc.state.monsters.set("t-roi", { kind: "tho", x: sc.predX + 1200, y: sc.predY, hp: 40, maxHp: 40, angle: 0 });
      sc.state.monsters.set("t-gan", { kind: "tho", x: sc.predX + 300, y: sc.predY, hp: 40, maxHp: 40, angle: 0 });
      return 1;
    })()`);
    await frames(5);
    const visFar = await evalJs(`window.__scene.monsters.get("t-roi").root.visible`);
    check(
      visFar === true,
      `[${vp.name}] (điều kiện thử) quái ở xa 1200 px đang HIỆN trong khung camera thu phóng 0,3`,
    );
    await act(`sc.state.monsters.delete("t-roi")`, "far");
    check(
      (await evalJs("window.__vanish")) === 0,
      `[${vp.name}] quái còn sống rời vùng nhìn (xa 1200 px, vẫn trong khung): KHÔNG phát hạt tan`,
    );
    await act(`sc.state.monsters.delete("t-gan")`, "near");
    check(
      (await evalJs("window.__vanish")) === 1,
      `[${vp.name}] quái gục gần (300 px) trong cùng cảnh: phát đúng 1 lần hạt tan`,
    );
    await evalJs(
      `(() => { const sc = window.__scene; sc.cameras.main.setZoom(0.9375); sc.cameras.main.centerOn(sc.predX, sc.predY); return 1; })()`,
    );
    await settle();

    // 7) Trùm và quái Kim Đan
    await evalJs(
      `(() => { const f = window.__fx, o = f.play.bind(f); window.__plays = []; f.play = (id, x, y, op) => { window.__plays.push({ id, tint: op && op.tint, priority: op && op.priority }); return o(id, x, y, op); }; return 1; })()`,
    );
    const lastPlay = () => J(`window.__plays[window.__plays.length - 1] || null`);
    const addMon = (id, kind, maxHp) =>
      evalJs(
        `(() => { const sc = window.__scene; sc.state.monsters.set(${JSON.stringify(id)}, { kind: ${JSON.stringify(kind)}, x: sc.predX + 30, y: sc.predY, hp: ${maxHp}, maxHp: ${maxHp}, angle: 0 }); return 1; })()`,
      );

    await addMon("t-boss", "hac_giao", 50000);
    await frames(5);
    await settle();
    await act(dmgJs({ target: "t-boss", amount: 12 }, true), "b1");
    let lp = await lastPlay();
    n = await evalJs("window.__actPeakAlive");
    check(
      lp?.id === "boss-hit" && lp?.priority === 2,
      `[${vp.name}] đòn thường lên trùm Hắc Giao: phát ${lp?.id} (ưu tiên ${lp?.priority})`,
    );
    check(
      n > 8 && n <= 12,
      `[${vp.name}] đòn thường lên trùm: ${n} hạt sống (boss-hit 12, nổi hơn hit-spark 8)`,
    );
    check(!(await shaking()), `[${vp.name}] đòn thường lên trùm không rung màn hình`);
    await settle();

    await act(dmgJs({ target: "t-boss", amount: 12, crit: true }, true), "b2");
    lp = await lastPlay();
    check(
      lp?.id === "hit-heavy" && (await shaking()),
      `[${vp.name}] chí mạng lên trùm: vẫn hit-heavy và rung (đòn mạnh đọc ra ngay)`,
    );
    await settle();

    await addMon("t-doc", "doc_thiem", 2600);
    await frames(5);
    await act(dmgJs({ target: "t-doc", amount: 12 }, true), "k1");
    lp = await lastPlay();
    check(
      lp?.id === "hit-spark" && lp?.tint === 0xc4f24a,
      `[${vp.name}] đòn thường lên Độc Thiềm: ${lp?.id}, màu hạt 0x${(lp?.tint ?? 0).toString(16)} (độc vàng lục 0xc4f24a)`,
    );
    await settle();

    await addMon("t-tho", "tho", 400);
    await frames(5);
    await act(dmgJs({ target: "t-tho", amount: 12 }, true), "k2");
    lp = await lastPlay();
    check(
      lp?.id === "hit-spark" && lp?.tint === undefined,
      `[${vp.name}] đòn thường lên quái cũ (Linh Thố): hit-spark, KHÔNG đổi màu`,
    );
    await settle();

    // Gục: trùm nổ lớn
    // Hắc Giao có tờ gục riêng (#2900): tờ tải xong thì thay hạt, chưa xong thì phát hạt. Ca này đo HẠT nên giả như chưa có tờ, không để tuỳ lúc tải xong.
    await evalJs(
      `(() => { const b = window.__scene.bossMoments; if (b) b.play = () => false; return 1; })()`,
    );
    await act(`sc.state.monsters.delete("t-boss")`, "d1");
    lp = await lastPlay();
    n = await evalJs("window.__actPeakAlive");
    check(
      lp?.id === "boss-vanish" && lp?.priority === 2 && lp?.tint === 0x8fd0ff,
      `[${vp.name}] trùm gục: ${lp?.id} ưu tiên ${lp?.priority} màu 0x${(lp?.tint ?? 0).toString(16)} (0x8fd0ff)`,
    );
    check(
      n > 12 && n <= 20,
      `[${vp.name}] trùm gục: ${n} hạt sống (boss-vanish 20, nổi hơn mon-vanish 12)`,
    );
    await settle();

    await addMon("t-suong", "suong_ho", 1600);
    await frames(5);
    await act(`sc.state.monsters.delete("t-suong")`, "d2");
    lp = await lastPlay();
    n = await evalJs("window.__actPeakAlive");
    check(
      lp?.id === "mon-vanish" && lp?.tint === 0xdff3ff && n > 0 && n <= 12,
      `[${vp.name}] Sương Hồ gục: ${lp?.id} màu 0x${(lp?.tint ?? 0).toString(16)}, ${n} hạt (mon-vanish 12, trắng băng 0xdff3ff)`,
    );
    await settle();

    await act(`sc.state.monsters.delete("t-tho")`, "d3");
    lp = await lastPlay();
    check(
      lp?.id === "mon-vanish" && lp?.tint === undefined,
      `[${vp.name}] Linh Thố gục: mon-vanish như trước, KHÔNG đổi màu`,
    );
    await evalJs(
      `(() => { const sc = window.__scene; for (const id of ["t-doc"]) sc.state.monsters.delete(id); return 1; })()`,
    );
    await settle();

    // Ảnh chụp tuỳ chọn (--shot, --shot-boss)
    if (SHOT_PATH) {
      await settle();
      await dmgSample({ target: "quai-1", amount: 88, crit: true }, true, 100);
      await dmgSample({ target: "mock-session-01", amount: 420, toPlayer: true }, false, 100);
      await evalJs(
        `(() => { const sc = window.__scene; sc.state.players.get(sc.sid).hp = 900; return 0; })()`,
      );
      await frames(5);
      await settle();
      await evalJs(
        `(() => { const sc = window.__scene; sc.state.players.get(sc.sid).hp = 1700; return 0; })()`,
      );
      await dmgSample({ target: "quai-1", amount: 88, crit: true }, true, 100);
      await dmgSample({ target: "mock-session-01", amount: 420, toPlayer: true }, false, 100);
      await frames(5);
      const pos = await J(`(() => {
        const sc = window.__scene, cam = sc.cameras.main, r = sc.game.canvas.getBoundingClientRect();
        const sx = r.width / sc.scale.width, sy = r.height / sc.scale.height;
        return { x: r.left + (sc.predX - cam.worldView.x) * cam.zoom * sx, y: r.top + (sc.predY - cam.worldView.y) * cam.zoom * sy, zoom: cam.zoom * sx };
      })()`);
      const shot = await send("Page.captureScreenshot", {
        format: "webp",
        quality: 90,
        clip: {
          x: Math.max(0, pos.x - 140),
          y: Math.max(0, pos.y - 130),
          width: 280,
          height: 220,
          scale: 2.5,
        },
      });
      fs.writeFileSync(SHOT_PATH, Buffer.from(shot.result.data, "base64"));
      console.log(`    (đã chụp ${SHOT_PATH})`);
      await settle();
    }

    if (SHOT_BOSS_PATH) {
      await settle();
      await evalJs(`(() => {
        const sc = window.__scene, X = sc.predX, Y = sc.predY;
        sc.lastAttack = { at: sc.time.now, range: 400 };
        const put = (id, kind, dx, dy, hp) => sc.state.monsters.set(id, { kind, x: X + dx, y: Y + dy, hp, maxHp: hp, angle: 0 });
        put("s-boss-a", "hac_giao", -70, -10, 50000);
        put("s-boss-b", "hac_giao", 70, -40, 50000);
        put("s-doc", "doc_thiem", 0, 50, 2600);
        put("s-suong", "suong_ho", 60, 40, 1600);
        return 1;
      })()`);
      await frames(5);
      await evalJs(`(() => {
        const sc = window.__scene, X = sc.predX, Y = sc.predY;
        sc.onHitFx({ target: "s-boss-b", amount: 40, x: X + 70, y: Y - 40 });
        sc.onHitFx({ target: "s-doc", amount: 30, x: X, y: Y + 50 });
        sc.state.monsters.delete("s-boss-a");
        sc.state.monsters.delete("s-suong");
        return 1;
      })()`);
      await frames(5);
      const bp = await J(`(() => {
        const sc = window.__scene, cam = sc.cameras.main, r = sc.game.canvas.getBoundingClientRect();
        const sx = r.width / sc.scale.width, sy = r.height / sc.scale.height;
        return { x: r.left + (sc.predX - cam.worldView.x) * cam.zoom * sx, y: r.top + (sc.predY - cam.worldView.y) * cam.zoom * sy };
      })()`);
      const bshot = await send("Page.captureScreenshot", {
        format: "webp",
        quality: 90,
        clip: {
          x: Math.max(0, bp.x - 150),
          y: Math.max(0, bp.y - 110),
          width: 300,
          height: 220,
          scale: 2.5,
        },
      });
      fs.writeFileSync(SHOT_BOSS_PATH, Buffer.from(bshot.result.data, "base64"));
      console.log(`    (đã chụp ${SHOT_BOSS_PATH})`);
      await evalJs(
        `(() => { const sc = window.__scene; for (const id of ["s-boss-b", "s-doc"]) sc.state.monsters.delete(id); return 1; })()`,
      );
      await settle();
    }

    // 7b) Cảnh đông: 120 đòn trong 1 khung hình (phát và lấy mẫu đỉnh hạt / chữ bay trong cùng evaluate)
    await settle();
    const lim = await J("window.__fx.stats()");
    const crowd = await evalJs(`new Promise((resolve) => {
      const sc = window.__scene;
      sc.lastAttack = null;
      for (let k = 0; k < 120; k++)
        sc.onHitFx({ target: "quai-" + (k % 7), amount: 10 + k, crit: k % 2 === 0, x: sc.predX + 30, y: sc.predY });
      let peak = 0, peakFloats = 0, n = 0;
      const tick = () => {
        peak = Math.max(peak, sc.children.list.filter((c) => c.type === 'ParticleEmitter').reduce((s, e) => s + e.getAliveParticleCount(), 0));
        peakFloats = Math.max(peakFloats, window.__fx ? window.__fx.stats().floatsActive : 0);
        if (++n >= 3) return resolve({ peak, peakFloats });
        requestAnimationFrame(tick);
      };
      tick();
    })`);
    const peak = crowd.peak;
    const peakFloats = crowd.peakFloats;
    const st = await J("window.__fx.stats()");
    console.log(
      `    (số đo: đỉnh ${peak} hạt sống / trần ${lim.particleLimit}; đỉnh ${peakFloats} chữ bay; bỏ ${st.dropped} hiệu ứng, ${st.floatsDropped} chữ)`,
    );
    check(
      peak > 0 && peak <= lim.particleLimit,
      `[${vp.name}] cảnh đông: hạt sống ${peak} <= trần ${lim.particleLimit}`,
    );
    check(
      st.dropped > 0,
      `[${vp.name}] cảnh đông: ngân sách có bỏ bớt hiệu ứng ưu tiên thấp (${st.dropped})`,
    );
    check(
      peakFloats <= 28,
      `[${vp.name}] cảnh đông: chữ bay ${peakFloats} <= damageNumbers (Cao 28)`,
    );
    await settle();

    // 8) Giảm chuyển động: ít hạt hơn, không rung
    await evalJs(
      `(() => { const c = document.getElementById("set-reduced-motion"); if (c) { c.checked = true; c.dispatchEvent(new Event("change")); } })()`,
    );
    await frames(5);
    await settle();
    const res8 = await dmgSample({ target: "quai-1", amount: 40, crit: true }, true, 250);
    n = res8.peak;
    check(n > 0 && n <= 6, `[${vp.name}] giảm chuyển động: ${n} hạt (16 x 0,3 ≈ 5)`);
    check(!(await shaking()), `[${vp.name}] giảm chuyển động: không rung`);

    // Trả lại giảm chuyển động tắt
    await evalJs(
      `(() => { const c = document.getElementById("set-reduced-motion"); if (c) { c.checked = false; c.dispatchEvent(new Event("change")); } })()`,
    );
    await frames(5);
  }

  check(pageErrors === 0, `không ngoại lệ trong trang (${pageErrors})`);
  ws.close();
} finally {
  await cleanup();
}

console.log(totalFailures ? `\n${totalFailures} khẳng định SAI` : "\nTất cả khẳng định đúng");
process.exit(totalFailures ? 1 : 0);
