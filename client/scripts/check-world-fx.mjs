/* global console */
/**
 * Kiểm HIỆU ỨNG THẾ GIỚI (đồ rơi theo độ hiếm, lấp lánh định kỳ, nhặt đồ, cổng truyền tống xoáy)
 * trong Chrome THẬT (M5.2 #329; ?duel=mock&debug=1, không cần máy chủ game).
 * Đo số HẠT SỐNG THẬT của Phaser, trạng thái chớp của camera VÀ điểm ảnh thật trên canvas.
 *
 * Khẳng định:
 * - Ban đầu không có hạt sống;
 * - Đồ thường xuất hiện: hạt rơi thấp (loot-drop-low 5);
 * - Đồ lam xuất hiện: hạt rơi trung (loot-drop-mid 9) + lấp lánh;
 * - Chỉ còn đồ thường: không lấp lánh định kỳ;
 * - Đồ lam: có lấp lánh lặp lại theo chu kỳ;
 * - Đồ lam ngoài khung camera (xa 1000 px): không nổ hạt xuất hiện, không lấp lánh;
 * - Đồ lam vào khung camera: lấp lánh trở lại;
 * - Mình nhặt đồ: nổ hạt nhặt đồ (loot-pickup 8);
 * - Đồ biến mất mà mình không nhặt: không nổ hạt nhặt đồ;
 * - Món khác id biến mất khi đang nhặt món C: không nổ hạt cho món khác; món C biến mất: có hạt;
 * - Cổng khi KHÔNG tải được tờ cổng của vùng: đốm sáng xoáy liên tục và điểm ảnh thật trên canvas khác ảnh nền chặn phát;
 * - Cổng khi có tờ cổng (#2990): hình cổng hiện trên canvas, đổi khung, và không phát đốm xoáy cũ nữa (#3010);
 * - Hạt sống không vượt trần ngân sách hiệu ứng;
 * - 0 lỗi JS trên trang ở cả hai khung nhìn (1280x720 và 844x390).
 *
 * Chuẩn hoá khuôn nightly Lô 31 (#1432 / #1577):
 *   launchChrome (#1432), phục vụ dist tĩnh client/dist, sạch 13 sleep bằng until + frames rAF,
 *   nhận cờ --slow-frame, --vp, và --shot, chạy cả desktop (1280x720) và mobile (844x390 DPR 2).
 *
 * Chạy:
 *   npm run build -w client && node client/scripts/check-world-fx.mjs [--vp <khung>] [--slow-frame <ms>] [--shot <đường_dẫn>]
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

/** Ca cổng xoáy: số ảnh chụp lúc hạt đang phát và số khung hình giữa hai ảnh (xem chú thích ở chỗ đo). */
const PORTAL_SAMPLES = 10;
const PORTAL_SAMPLE_GAP_FRAMES = 6;

const MIMES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
};

/** Đang giả lỗi tải tờ cổng (`/assets/cong/`): game phải giữ hình tròn + đốm xoáy. */
let blockPortalArt = true;

const server = http.createServer((req, res) => {
  const p = (req.url || "/").split("?")[0];
  if (blockPortalArt && p.startsWith("/assets/cong/")) {
    res.writeHead(404);
    res.end();
    return;
  }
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
  name: "world-fx",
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
  const eventWaiters = new Map();
  let pageErrors = 0;
  ws.onmessage = (e) => {
    const msg = JSON.parse(e.data);
    if (msg.method === "Runtime.exceptionThrown") {
      pageErrors++;
      console.error("    [Page Exception]", msg.params?.exceptionDetails?.text);
    }
    if (msg.method && eventWaiters.has(msg.method)) {
      const list = eventWaiters.get(msg.method);
      eventWaiters.delete(msg.method);
      for (const fn of list) fn(msg.params);
    }
    if (msg.id && pending.has(msg.id)) {
      pending.get(msg.id)(msg);
      pending.delete(msg.id);
    }
  };

  const waitEvent = (method, maxWaitMs = 30000) =>
    new Promise((resolve, reject) => {
      const onEvent = (params) => {
        globalThis.clearTimeout(timer);
        resolve(params);
      };
      const timer = globalThis.setTimeout(() => {
        const list = eventWaiters.get(method);
        if (list) {
          const idx = list.indexOf(onEvent);
          if (idx >= 0) list.splice(idx, 1);
          if (list.length === 0) eventWaiters.delete(method);
        }
        reject(new Error(`Hết hạn chờ sự kiện CDP ${method} (${maxWaitMs} ms)`));
      }, maxWaitMs);
      if (!eventWaiters.has(method)) eventWaiters.set(method, []);
      eventWaiters.get(method).push(onEvent);
    });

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

  const until = async (predJs, maxWaitMs = 30000) => {
    const t0 = Date.now();
    while (Date.now() - t0 < maxWaitMs) {
      if (await evalJs(predJs)) return;
      await frames(2);
    }
    throw new Error(`Hết hạn chờ (${maxWaitMs} ms): ${predJs}`);
  };

  await send("Runtime.enable");
  await send("Page.enable");
  await send("Network.enable");
  await send("Network.setCacheDisabled", { cacheDisabled: true });
  await send("Network.setBypassServiceWorker", { bypass: true });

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

    // Đặt dấu trên tài liệu CŨ và chờ `Page.loadEventFired` của tài liệu MỚI:
    // ở khung nhìn thứ hai (cùng URL trên cùng tab), `Page.navigate` trả về trước khi tài liệu cũ
    // bị huỷ, nên `until(window.__scene ...)` có thể thoát sớm trên trang cũ rồi chết ở `window.__fx.clear()`
    // khi trang mới vừa đổi ngữ cảnh (FLAKY nightly 51205866547, Shard 4).
    blockPortalArt = true;
    await evalJs("window.__navMark = 1; 1");
    const loaded = waitEvent("Page.loadEventFired", 30000);
    await send("Page.navigate", { url: `${BASE_URL}/?duel=mock&debug=1` });
    await loaded;
    await until(
      "window.__navMark === undefined && Boolean(window.__scene && window.__fx && window.__scene.me && window.__scene.me())",
      30000,
    );
    await frames(4);

    // Chế độ mock không chạy đối chiếu máy chủ: đặt vị trí đoán trước tại chỗ nhân vật và đưa camera về đó
    await evalJs(`(() => {
      const sc = window.__scene, me = sc.me();
      sc.predX = me.x; sc.predY = me.y;
      sc.cameras.main.centerOn(me.x, me.y);
      // Đồ rơi mới nổ hạt xuất hiện ngay, không hoãn 1000-1500 ms
      sc.lootFxFrom = sc.time.now - 1;
      // Chặn cổng phát hạt ở các bước 1, 2, 3 để không gây nhiễu số hạt đo được của đồ rơi
      for (const q of sc.map.portals) sc.portalFxAt.set(q.id, 1e12);
      // Sương trôi (#362) và thời tiết làm nền đổi theo thời gian: tắt sương để phép đo điểm ảnh chuẩn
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

    const snap = (name) =>
      evalJs(`new Promise((resolve) => {
        const s = window.__scene, r = s.game.canvas.getBoundingClientRect();
        s.game.renderer.snapshotArea(0, 0, Math.round(r.width), Math.round(r.height), (img) => {
          const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
          const x = c.getContext("2d"); x.drawImage(img, 0, 0);
          window[${JSON.stringify(name)}] = x.getImageData(0, 0, c.width, c.height).data; resolve(1);
        });
      })`);

    const diff = (a, b) =>
      evalJs(`(() => {
        const A = window[${JSON.stringify(a)}], B = window[${JSON.stringify(b)}];
        let n = 0;
        for (let i = 0; i < A.length; i += 4) {
          if (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) > 60) n++;
        }
        return n;
      })()`);

    /** Đặt đồ rơi vào state (như server) ngay cạnh nhân vật. */
    const putLoot = (id, itemId, dx = 40) =>
      evalJs(`(() => {
        const sc = window.__scene;
        sc.state.loot.set(${JSON.stringify(id)}, {
          itemId: ${JSON.stringify(itemId)},
          x: sc.predX + ${dx},
          y: sc.predY,
          qty: 1,
          owner: ""
        });
        return 1;
      })()`);

    const delLoot = (id) => evalJs(`window.__scene.state.loot.delete(${JSON.stringify(id)}); 1`);

    const clearFx = async () => {
      await evalJs(`(() => {
        window.__fx.clear();
        for (const c of window.__scene.children.list) {
          if (c.type === 'ParticleEmitter') c.killAll();
        }
        return 0;
      })()`);
      await frames(2);
    };

    // Đồ có sẵn lúc vào cảnh không nổ hạt "xuất hiện"
    await clearFx();
    check((await alive()) === 0, `[${vp.name}] ban đầu không hạt`);

    // 1) Đồ thường (độ hiếm 0) xuất hiện: 5 hạt; đồ lam (2): 9 hạt
    await putLoot("l-thuong", "hoi_huyet_dan", 40);
    await frames(2);
    let n = await alive();
    check(n > 0 && n <= 5, `[${vp.name}] đồ thường xuất hiện: ${n} hạt (loot-drop-low 5)`);
    await clearFx();

    await putLoot("l-lam", "vay_mang", -40);
    await frames(2);
    n = await alive();
    check(
      n > 5 && n <= 9 + 6,
      `[${vp.name}] đồ lam xuất hiện: ${n} hạt (loot-drop-mid 9, cộng lấp lánh)`,
    );
    await delLoot("l-lam");
    await frames(2);
    await clearFx();

    // 2) Lấp lánh định kỳ chỉ trên đồ từ lam trở lên: đồ lam còn đó thì có hạt lặp lại; đồ thường thì không
    const seenThuong = await evalJs(`new Promise((resolve) => {
      let seen = 0, f = 40;
      const countAlive = () => window.__scene.children.list.filter((c) => c.type === 'ParticleEmitter').reduce((n, e) => n + e.getAliveParticleCount(), 0);
      const step = () => {
        if (countAlive() > 0) seen++;
        if (--f <= 0) resolve(seen);
        else requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    })`);
    check(
      seenThuong === 0,
      `[${vp.name}] chỉ còn đồ thường: không lấp lánh (${seenThuong}/40 khung hình có hạt)`,
    );

    await putLoot("l-lam2", "vay_mang", -40);
    // Chờ qua đợt nổ xuất hiện ban đầu (~45 khung hình) rồi đo 90 khung hình xem có đợt lấp lánh
    const seenLam = await evalJs(`new Promise((resolve) => {
      let seen = 0, f = 135, waitInit = 45;
      const countAlive = () => window.__scene.children.list.filter((c) => c.type === 'ParticleEmitter').reduce((n, e) => n + e.getAliveParticleCount(), 0);
      const step = () => {
        if (--waitInit <= 0) {
          if (countAlive() > 0) seen++;
        }
        if (--f <= 0) resolve(seen);
        else requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    })`);
    check(seenLam >= 4, `[${vp.name}] đồ lam: lấp lánh lặp lại (${seenLam} khung hình có hạt)`);
    await delLoot("l-lam2");
    await clearFx();

    // 2b) Đồ lam NGOÀI khung camera nhưng vẫn trong vùng nhìn của server (xa 1000 px):
    // không nổ hạt xuất hiện, không lấp lánh (tiết kiệm ngân sách)
    await evalJs(`(() => {
      const f = window.__fx, o = f.play.bind(f);
      window.__lootPlays = 0;
      f.play = (id, x, y, op) => {
        if (id.startsWith("loot-")) window.__lootPlays++;
        return o(id, x, y, op);
      };
      return 1;
    })()`);

    await putLoot("l-xa", "vay_mang", 1000);
    await frames(45);
    check(
      (await evalJs("window.__lootPlays")) === 0,
      `[${vp.name}] đồ lam ngoài khung camera (xa 1000 px): không nổ hạt xuất hiện, không lấp lánh`,
    );

    // ...và khi nó đi vào khung (dời camera sang) thì lấp lánh trở lại
    await evalJs(`(() => {
      const sc = window.__scene;
      sc.cameras.main.centerOn(sc.predX + 1000, sc.predY);
      return 1;
    })()`);
    await frames(40);
    check(
      (await evalJs("window.__lootPlays")) > 0,
      `[${vp.name}] đồ lam vào khung camera thì lấp lánh (điều kiện đối chứng của phép đo)`,
    );

    await evalJs(`(() => {
      const sc = window.__scene;
      sc.cameras.main.centerOn(sc.predX, sc.predY);
      return 1;
    })()`);
    await delLoot("l-xa");
    await clearFx();

    // 3) Nhặt đồ: nhặt của mình -> đốm bay lên (loot-pickup 8); đồ biến mất vì lý do khác -> không nổ
    await delLoot("l-thuong");
    await clearFx();
    await putLoot("l-a", "hoi_huyet_dan", 30);
    await frames(4);
    await clearFx();
    // Bấm nhặt và xóa l-a trong cùng một lượt evalJs để không bị frame trượt xung xen giữa
    await evalJs(`(() => {
      const sc = window.__scene;
      sc.nearestLootId = "l-a";
      sc.pickupNearest();
      sc.state.loot.delete("l-a");
      return 1;
    })()`);
    await frames(2);
    n = await alive();
    check(n > 0 && n <= 8, `[${vp.name}] mình nhặt đồ: ${n} hạt (loot-pickup 8)`);
    await clearFx();

    await putLoot("l-b", "hoi_huyet_dan", 30);
    await frames(4);
    await clearFx();
    await delLoot("l-b"); // không nhặt
    await frames(2);
    check(
      (await alive()) === 0,
      `[${vp.name}] đồ biến mất mà mình không nhặt: không nổ hạt nhặt đồ`,
    );

    // Mình đang nhặt món C; món D biến mất trước -> không nổ hạt cho D; C biến mất -> có hạt
    await putLoot("l-c", "hoi_huyet_dan", 30);
    await putLoot("l-d", "hoi_huyet_dan", -30);
    await frames(4);
    await clearFx();
    // Bước 3b: đang nhặt C (lastPickup = C), xóa D -> kiểm tra D không nổ hạt
    await evalJs(`(() => {
      const sc = window.__scene;
      sc.nearestLootId = "l-c";
      sc.pickupNearest();
      sc.state.loot.delete("l-d");
      return 1;
    })()`);
    await frames(2);
    check(
      (await alive()) === 0,
      `[${vp.name}] món khác id biến mất khi mình đang nhặt món C: không nổ hạt`,
    );
    // Món C biến mất: đảm bảo lastPickup vẫn trong hạn 1200 ms dù CDP có trễ
    await evalJs(`(() => {
      const sc = window.__scene;
      if (sc.lastPickup && sc.lastPickup.id === "l-c") {
        sc.lastPickup.at = sc.time.now;
      }
      sc.state.loot.delete("l-c");
      return 1;
    })()`);
    await frames(2);
    n = await alive();
    check(n > 0 && n <= 8, `[${vp.name}] món C (đang nhặt) biến mất: ${n} hạt nhặt đồ`);
    await clearFx();

    // 4) Cổng truyền tống xoáy: đứng cạnh cổng Bắc Môn Quan, đốm tím liên tục; đo điểm ảnh so với ảnh chặn phát
    await evalJs(`(() => {
      const sc = window.__scene, p = sc.map.portals[0];
      sc.predX = p.x;
      sc.predY = p.y + 90;
      sc.cameras.main.centerOn(p.x, p.y + 40);
      for (const q of sc.map.portals) sc.portalFxAt.set(q.id, 1e12); // chặn phát để lấy ảnh đối chứng
      return 1;
    })()`);
    // Ẩn hình cổng (có hoạt ảnh quay) để nền tĩnh: chỉ còn hạt là thứ thay đổi
    await evalJs(`(() => {
      for (const o of window.__scene.portalVisuals) o.setVisible(false);
      return 1;
    })()`);
    await clearFx();

    // Camera đuổi theo vị trí mới kiểu nội suy (lerp) và còn bò dưới 1 px một lúc: cặp ảnh nền cách 20 khung có thể giống nhau (nhiễu 0) rồi ảnh SAU đó lệch 1 px, cả khung đổi ~29 000
    // điểm ảnh (đo ở máy dev 09/12: scrollX 891 -> 892; ca cổng xoáy xanh nhờ NỀN TRÔI chứ không nhờ hạt, đột biến không bao giờ đỏ). Chờ camera đứng yên hẳn (3 lần đọc liên tiếp cách 10
    // khung không đổi tới 0,01 px) rồi mới chụp ảnh nền; hết hạn (600 khung) thì chạy tiếp như cũ.
    let camStill = 0;
    let camLast = "";
    for (let k = 0; k < 60 && camStill < 3; k++) {
      const cur = await evalJs(
        `(() => { const c = window.__scene.cameras.main; return c.scrollX.toFixed(2) + "," + c.scrollY.toFixed(2); })()`,
      );
      camStill = cur === camLast ? camStill + 1 : 0;
      camLast = cur;
      await frames(10);
    }

    // Dấu nhiệm vụ, quầng đồ rơi (#2941) là hoạt ảnh chạy mãi: dừng hết để nền chỉ còn hạt thay đổi (không dừng thì nhiễu ~300 điểm ảnh, che mất hạt)
    await evalJs("window.__scene.anims.pauseAll(); 1");
    // Chờ nền đứng yên: lấy cặp ảnh cách nhau 20 khung hình (~0.3-0.4 s), lặp tối đa 4 lần cho tới khi nhiễu = 0
    let noise = Infinity;
    for (let k = 0; k < 4 && noise !== 0; k++) {
      await snap("c1");
      await frames(20);
      await snap("c2");
      noise = await diff("c1", "c2");
    }
    console.log(`    [${vp.name}] (nhiễu nền giữa hai ảnh khi chặn phát: ${noise} điểm ảnh)`);

    // Gỡ chặn phát hạt cổng và đo liên tục trong browser bằng rAF (tránh nghẽn lệnh CDP)
    const portalStat = await evalJs(`new Promise((resolve) => {
      window.__scene.portalFxAt.clear();
      let seen = 0, peakAlive = 0, f = 60;
      const countAlive = () => window.__scene.children.list.filter((c) => c.type === 'ParticleEmitter').reduce((n, e) => n + e.getAliveParticleCount(), 0);
      const step = () => {
        const a = countAlive();
        if (a > 0) seen++;
        peakAlive = Math.max(peakAlive, a);
        if (--f <= 0) resolve({ seen, peakAlive });
        else requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    })`);
    check(
      portalStat.seen >= 30 && portalStat.peakAlive <= 40,
      `[${vp.name}] cổng xoáy: đốm sáng liên tục (${portalStat.seen}/60 khung hình, đỉnh ${portalStat.peakAlive} hạt)`,
    );

    // Chụp lại canvas khi hạt cổng đang phát để so khớp với ảnh chặn phát c2. Hạt phát CÁCH QUÃNG (420 ms + nhiễu 0-120 ms, `nextDueAt`) và mờ dần, nên MỘT ảnh rơi vào lúc thưa hạt chỉ
    // khác ảnh nền vài chục điểm ảnh (nightly 09/12, 844x390: 32 so với ngưỡng 40, các lượt khác 201-322; thử lại là qua). Chụp nhiều ảnh trải qua hơn hai chu kỳ phát (10 ảnh cách 6 khung
    // hình ~ 1 s) và lấy ảnh NHIỀU hạt nhất: hạt không được vẽ thì mọi ảnh đều ~0 nên ca vẫn đỏ đúng.
    const samples = [];
    for (let k = 0; k < PORTAL_SAMPLES; k++) {
      await snap("s");
      samples.push(await diff("c2", "s"));
      await frames(PORTAL_SAMPLE_GAP_FRAMES);
    }
    const best = Math.max(...samples);
    check(
      best - noise > 40,
      `[${vp.name}] cổng xoáy: ${best} điểm ảnh khác ảnh chặn phát (nhiễu ${noise}; hạt thật sự được vẽ, vượt > 40; ${samples.length} ảnh: ${samples.join(" ")})`,
    );
    await evalJs(
      "for (const q of window.__scene.map.portals) window.__scene.portalFxAt.set(q.id, 1e12); 0",
    );

    // Ảnh chụp tuỳ chọn (--shot <tệp.webp>)
    if (SHOT_PATH) {
      await evalJs(`(() => {
        const sc = window.__scene;
        sc.predX = sc.map.portals[0].x;
        sc.predY = sc.map.portals[0].y + 90;
        return 1;
      })()`);
      await putLoot("l-shot", "vay_mang", -60);
      await frames(45);
      const pos = await J(`(() => {
        const sc = window.__scene, cam = sc.cameras.main, r = sc.game.canvas.getBoundingClientRect();
        const sx = r.width / sc.scale.width, sy = r.height / sc.scale.height, p = sc.map.portals[0];
        return {
          x: r.left + (p.x - cam.worldView.x) * cam.zoom * sx,
          y: r.top + (p.y - cam.worldView.y) * cam.zoom * sy
        };
      })()`);
      const shot = await send("Page.captureScreenshot", {
        format: "webp",
        quality: 90,
        clip: {
          x: Math.max(0, pos.x - 170),
          y: Math.max(0, pos.y - 110),
          width: 340,
          height: 280,
          scale: 2,
        },
      });
      fs.writeFileSync(SHOT_PATH, Buffer.from(shot.result.data, "base64"));
      console.log(`    (đã chụp ${SHOT_PATH})`);
      await delLoot("l-shot");
    }

    // 4b) Có tờ cổng của vùng: dựng lại bản đồ để game tải tờ thật, cổng thay hình tròn và tự quay, đốm xoáy cũ tắt
    check(
      (await evalJs("window.__scene.portalArt")) === "",
      `[${vp.name}] tờ cổng không tải được: giữ hình tròn (điều kiện của ca trên)`,
    );
    blockPortalArt = false;
    await clearFx();
    await evalJs(`(() => {
      window.__scene.anims.resumeAll();
      const sc = window.__scene, f = window.__fx, o = f.play.bind(f);
      window.__swirls = 0;
      f.play = (id, x, y, op) => {
        if (id === "portal-swirl") window.__swirls++;
        return o(id, x, y, op);
      };
      sc.buildMapVisuals();
      sc.portalFxAt.clear();
      return 1;
    })()`);
    const gate = "window.__scene.portalVisuals.find((o) => o.texture?.key.startsWith('cong:'))";
    await until(`Boolean(${gate})`, 15000);
    await evalJs("window.__swirls = 0; 1");
    const first = await evalJs(`String(${gate}.frame.name)`);
    await until(`String(${gate}.frame.name) !== ${JSON.stringify(first)}`, 10000);
    check(true, `[${vp.name}] có tờ cổng: hình cổng đổi khung`);
    await frames(60);
    const swirls = await evalJs("window.__swirls");
    check(swirls === 0, `[${vp.name}] có tờ cổng: không phát đốm xoáy cũ (${swirls} lần)`);
    await evalJs("window.__scene.anims.pauseAll(); 1");
    await frames(2);
    await snap("g1");
    await evalJs(`${gate}.setVisible(false); 1`);
    await frames(2);
    await snap("g2");
    await frames(4);
    await snap("g3");
    const [drawn, gateNoise] = [await diff("g1", "g2"), await diff("g2", "g3")];
    check(
      drawn - gateNoise > 400,
      `[${vp.name}] có tờ cổng: hình cổng chiếm ${drawn} điểm ảnh trên canvas (nhiễu ${gateNoise})`,
    );

    await evalJs("window.__scene.anims.resumeAll(); 1");

    // 5) Chặn tiết kiệm: hạt sống không vượt trần ngân sách
    check(
      (await evalJs("window.__fx.stats().liveParticles")) <=
        (await evalJs("window.__fx.stats().particleLimit")),
      `[${vp.name}] hạt sống không vượt trần ngân sách`,
    );
  }

  check(pageErrors === 0, `không ngoại lệ trong trang (${pageErrors})`);
  ws.close();
} finally {
  await launched.close();
  server.close();
}

console.log(totalFailures ? `\n❌ ${totalFailures} khẳng định SAI` : "\n✓ Tất cả khẳng định đúng");
process.exit(totalFailures ? 1 : 0);
