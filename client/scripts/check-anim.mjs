/* global console */
/**
 * Kiểm hoạt ảnh người chơi bị đánh / gục / giảm chuyển động trong Chrome thật (M5.2 #328 phần 2).
 * Dùng chế độ mock (?duel=mock&debug=1) trên dist tĩnh, KHÔNG cần server:
 *
 *   npm run build -w client && node client/scripts/check-anim.mjs [--vp <khung>] [--slow-frame <ms>]
 *
 *   [1] ban đầu đứng (state 'idle', key '-idle-');
 *   [2] bị đánh (tin dmg toPlayer): chớp bị đánh ('hurt', '-hurt-'), rồi hết giật lùi về đứng;
 *   [3] dmg lên quái (toPlayer = false): không làm người chơi chớp;
 *   [4] gục (dead = true): me-die phát hoạt ảnh rồi dừng ở khung cuối ('-die-3', isPlaying = false, alpha < 0.5); hồi sinh -> về đứng;
 *   [5] bị đánh giữa đòn Chém (slashUntil): chuỗi trạng thái slash -> hurt -> idle (không cắt đòn Chém);
 *   [6] giảm chuyển động (tg_reduced_motion): trúng đòn không chớp;
 *   [7] giảm chuyển động khi gục: chỉ hiện thẳng khung xác nằm lại (-die-3), không phát 4 khung đổ xuống; hồi sinh về đứng.
 *
 * Chuyển sang khuôn nightly Lô 25 (#1458 / #1577): launchChrome (#1432), dist tĩnh client/dist, 0 sleep còn lại, nhận --slow-frame, chạy cả hai khung nhìn (1280x720 và 844x390).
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

  let launched = null;
  let failures = 0;
  const check = (ok, msg) => {
    console.log(`  ${ok ? "✓" : "✗"} ${msg}`);
    if (!ok) failures++;
  };
  try {
    launched = await launchChrome({ name: "anim", extraArgs: [] });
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

    /** Chờ `n` khung hình của trang (rAF liên tiếp): ở khung chậm mỗi khung dài hơn nên chờ tự co giãn theo (thay `sleep` cố định). */
    const frames = (n = 1) =>
      evalJs(
        `new Promise((r) => { let k = ${n}; const f = () => (--k <= 0 ? r(1) : requestAnimationFrame(f)); requestAnimationFrame(f); })`,
      );
    /** Chờ tới khi probe() trả giá trị truthy (thay sleep). */
    const until = (probe, timeoutMs = 15000, pollIntervalMs = 50) =>
      waitUntilTrue(probe, timeoutMs, pollIntervalMs);

    await send("Runtime.enable");
    await send("Page.enable");
    await send("Page.addScriptToEvaluateOnNewDocument", {
      source: `try { localStorage.setItem('tg_newbie_guide_dismissed','1'); localStorage.setItem('tg_quality','low'); } catch (e) {}${slowFrameSource(slowFrameMs())}`,
    });

    const dmgToMe = `sc.onDmg({ target: sc.sid, amount: 7, x: sc.predX, y: sc.predY - 20, toPlayer: true })`;
    const fmt = (seq) => seq.map((x) => `${x.state}/${x.key}`).join(" -> ");

    for (const vp of VIEWPORTS) {
      if (onlyVp ? vp.name !== onlyVp : false) continue;
      console.log(`\n=== Khung nhìn ${vp.name} ===`);
      await send("Emulation.setDeviceMetricsOverride", {
        width: vp.w,
        height: vp.h,
        deviceScaleFactor: vp.dpr,
        mobile: vp.mobile,
      });
      if (vp.mobile) {
        await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
      }

      await evalJs("window.__isOldPage = true");
      await send("Page.navigate", {
        url: `http://127.0.0.1:${HTTP_PORT}/?avatar=cu&duel=mock&debug=1`,
      });

      const ready = await until(
        async () =>
          Boolean(
            await evalJs(
              `Boolean(!window.__isOldPage && window.__scene && window.__scene.me && window.__scene.me() && window.__scene.players && window.__scene.players.get(window.__scene.sid) && window.__scene.players.get(window.__scene.sid).sprite)`,
            ),
          ),
        30000,
        50,
      );
      if (!ready) {
        console.log(`  ✗ thực thể người chơi không dựng được sau 30 giây ở ${vp.name}`);
        failures++;
        continue;
      }
      await frames(6);

      // Ghi lại mọi lần Sprite.play bắt đầu bằng me- / other- / robe-
      await evalJs(`(() => {
        const sc = window.__scene;
        window.__plays = [];
        const e = sc.players.get(sc.sid);
        const S = Object.getPrototypeOf(e.sprite);
        const orig = S.play;
        S.play = function (k, ...a) {
          const key = typeof k === "string" ? k : k && k.key;
          if (key && /^(me|other|robe-)/.test(key)) window.__plays.push(key);
          return orig.call(this, k, ...a);
        };
        0;
      })()`);

      const st = () =>
        J(
          `(() => { const sc = window.__scene; const e = sc.players.get(sc.sid); return { state: e.playerAnimState, key: e.sprite.anims.currentAnim ? e.sprite.anims.currentAnim.key : null, plays: window.__plays.slice() }; })()`,
        );

      /**
       * Chạy `action` rồi ghi lại (state, key hoạt ảnh) MỖI KHUNG HÌNH trong `ms` mili giây của đồng hồ trò chơi, hoàn toàn TRONG trang.
       */
      const watch = (action, ms) =>
        evalJs(`new Promise((resolve) => {
          const sc = window.__scene, e = sc.players.get(sc.sid), t0 = sc.time.now, seen = [];
          ${action};
          const tick = () => {
            const state = e.playerAnimState, key = e.sprite.anims.currentAnim ? e.sprite.anims.currentAnim.key : null;
            const last = seen[seen.length - 1];
            if (!last || last.state !== state || last.key !== key) seen.push({ state, key });
            if (sc.time.now - t0 >= ${ms}) return resolve(JSON.stringify(seen));
            requestAnimationFrame(tick);
          };
          tick();
        })`).then((v) => JSON.parse(v));

      let s = await st();
      check(
        s.state === "idle" && /-idle-/.test(s.key ?? ""),
        `[0] ban đầu đứng (${s.state} / ${s.key})`,
      );

      // 1) Bị đánh: tin dmg toPlayer đúng người chơi. Quan sát 800 ms trong trang: có chớp bị đánh (`hurt` với khung `-hurt-`), rồi hết giật lùi và về đứng
      const seq1 = await watch(dmgToMe, 800);
      check(
        seq1.some((x) => x.state === "hurt" && /-hurt-/.test(x.key ?? "")),
        `[1] trúng đòn: chớp bị đánh (${fmt(seq1)})`,
      );
      const end1 = seq1[seq1.length - 1];
      check(
        end1.state === "idle" && /-idle-/.test(end1.key ?? ""),
        `[1] hết giật lùi: về đứng (${end1.state} / ${end1.key})`,
      );

      // 2) Tin dmg lên QUÁI (toPlayer sai) không làm người chơi chớp: quan sát 400 ms trong trang, MỌI khung đều là đứng
      const seq2 = await watch(
        `sc.onDmg({ target: "khong-co-quai", amount: 3, x: sc.predX, y: sc.predY, crit: false })`,
        400,
      );
      check(
        seq2.every((x) => x.state === "idle"),
        `[2] sát thương lên quái không làm mình chớp (${fmt(seq2)})`,
      );

      // 3) Gục: p.dead = true -> me-die phát hoạt ảnh rồi dừng ở khung cuối; hồi sinh -> đứng
      await evalJs(
        `(() => { const sc = window.__scene; sc.state.players.get(sc.sid).dead = true; 0; })()`,
      );
      await until(async () => {
        const cur = await st();
        return cur.state === "die" && /-die$/.test(cur.key ?? "");
      }, 5000);
      s = await st();
      check(
        s.state === "die" && /-die$/.test(s.key ?? ""),
        `[3] gục: hoạt ảnh gục (${s.state} / ${s.key})`,
      );

      // Chờ hoạt ảnh gục phát xong (!isPlaying)
      await until(async () => {
        const a = await J(
          `(() => { const sc = window.__scene, e = sc.players.get(sc.sid); return { playing: e.sprite.anims.isPlaying }; })()`,
        );
        return a.playing === false;
      }, 5000);
      await frames(2);
      const last = await J(
        `(() => { const sc = window.__scene; const e = sc.players.get(sc.sid); const a = e.sprite.anims; return { playing: a.isPlaying, frame: a.currentFrame ? a.currentFrame.textureFrame : null, alpha: e.root.alpha }; })()`,
      );
      check(
        last.playing === false && /-die-3$/.test(last.frame ?? ""),
        `[3] gục xong dừng ở khung cuối (${last.frame}, đang chạy: ${last.playing})`,
      );
      // Rõ suốt lúc ngã rồi mới mờ (#3924): chạy đúng `sc.update` trong MỘT lượt với tuổi gục đặt sẵn, rồi chờ trạng thái cuối bằng vòng thật
      const giua = await J(
        `(() => { const sc = window.__scene, e = sc.players.get(sc.sid), cu = e.deadSince; e.deadSince = sc.time.now - 600; sc.update(sc.time.now, 16); const a = e.root.alpha; e.deadSince = cu; return { a }; })()`,
      );
      check(giua.a === 1, `[3] đang ngã: người còn rõ (alpha ${giua.a})`);
      const alpha = () =>
        J(
          `(() => { const sc = window.__scene; return { a: sc.players.get(sc.sid).root.alpha }; })()`,
        );
      await until(async () => (await alpha()).a < 0.5, 5000);
      const xac = await alpha();
      check(Math.abs(xac.a - 0.35) < 0.15, `[3] ngã xong: xác mờ (alpha ${xac.a})`);

      // Hồi sinh
      await evalJs(
        `(() => { const sc = window.__scene; sc.state.players.get(sc.sid).dead = false; 0; })()`,
      );
      await until(async () => {
        const cur = await st();
        return cur.state === "idle" && /-idle-/.test(cur.key ?? "");
      }, 5000);
      s = await st();
      check(
        s.state === "idle" && /-idle-/.test(s.key ?? ""),
        `[3] hồi sinh: về đứng (${s.state} / ${s.key})`,
      );

      // 4) Bị đánh GIỮA đòn đánh không cắt khung Chém: chuỗi trạng thái theo từng khung hình phải là slash -> hurt -> idle
      const sample = (ms) =>
        evalJs(`new Promise((resolve) => {
          const sc = window.__scene, e = sc.players.get(sc.sid), t0 = sc.time.now, seq = [];
          e.slashUntil = t0 + 240;
          sc.onDmg({ target: sc.sid, amount: 7, x: sc.predX, y: sc.predY - 20, toPlayer: true });
          const tick = () => {
            const st = e.playerAnimState;
            if (st && seq[seq.length - 1] !== st) seq.push(st);
            if (sc.time.now - t0 >= ${ms}) return resolve(JSON.stringify(seq));
            requestAnimationFrame(tick);
          };
          tick();
        })`).then((v) => JSON.parse(v));
      const seq = await sample(900);
      check(
        JSON.stringify(seq.slice(Math.max(0, seq.indexOf("slash")))) ===
          JSON.stringify(["slash", "hurt", "idle"]),
        `[4] bị đánh giữa đòn Chém: chuỗi trạng thái ${seq.join(" -> ")} (slash trước, hurt sau, rồi idle; trước sửa: hurt cắt slash)`,
      );

      // 5) Giảm chuyển động: không chớp bị đánh
      await evalJs(
        `localStorage.setItem("tg_reduced_motion", "1"); document.querySelector("#set-reduced-motion") && 0; 0`,
      );
      await evalJs(
        `(() => { const c = document.getElementById("set-reduced-motion"); if (c) { c.checked = true; c.dispatchEvent(new Event("change")); } })()`,
      );
      await frames(5);
      const seq4 = await watch(dmgToMe, 600);
      check(
        seq4.every((x) => x.state === "idle"),
        `[5] giảm chuyển động: trúng đòn không chớp (${fmt(seq4)})`,
      );

      // 6) Giảm chuyển động: gục KHÔNG phát 4 khung đổ xuống, chỉ hiện thẳng khung xác nằm lại
      const dieFrames = await evalJs(`new Promise((resolve) => {
        const sc = window.__scene, e = sc.players.get(sc.sid), t0 = sc.time.now, seen = new Set();
        sc.state.players.get(sc.sid).dead = true;
        const tick = () => {
          seen.add(e.sprite.frame.name);
          if (sc.time.now - t0 >= 700) return resolve(JSON.stringify({ frames: [...seen], playing: e.sprite.anims.isPlaying }));
          requestAnimationFrame(tick);
        };
        tick();
      })`).then((v) => JSON.parse(v));
      const dieSeen = dieFrames.frames.filter((f) => /-die-\d$/.test(f));
      check(
        dieSeen.length === 1 && /-die-3$/.test(dieSeen[0]) && dieFrames.playing === false,
        `[6] giảm chuyển động: gục chỉ hiện khung cuối (${dieSeen.join(", ") || "không có"}; đang phát hoạt ảnh: ${dieFrames.playing})`,
      );

      await evalJs(
        `(() => { const sc = window.__scene; sc.state.players.get(sc.sid).dead = false; 0; })()`,
      );
      await until(async () => {
        const cur = await st();
        return cur.state === "idle" && /-idle-/.test(cur.key ?? "");
      }, 5000);
      s = await st();
      check(
        s.state === "idle" && /-idle-/.test(s.key ?? ""),
        `[6] giảm chuyển động: hồi sinh về đứng (${s.state} / ${s.key})`,
      );

      // Khôi phục cài đặt reduced motion cho lần chạy sau
      await evalJs(`(() => {
        localStorage.removeItem("tg_reduced_motion");
        const c = document.getElementById("set-reduced-motion");
        if (c) { c.checked = false; c.dispatchEvent(new Event("change")); }
      })()`);
      await frames(3);
    }

    check(pageErrors === 0, `không ngoại lệ trong trang (${pageErrors})`);
    ws.close();
  } finally {
    await launched?.close();
    server.close();
  }
  console.log(failures ? `\n${failures} khẳng định SAI` : "\nTất cả khẳng định đúng");
  process.exit(failures ? 1 : 0);
}

main().catch((err) => {
  console.error("Lỗi kịch bản:", err);
  process.exit(1);
});
