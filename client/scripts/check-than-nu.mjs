/* global console */
/**
 * Kiểm thân người chơi Xianxia (NV-02 nữ; `gfx/body-pack.ts`, gói `atlas:than_xianxia`) trong Chrome thật, chế độ mock (?duel=mock&debug=1) trên dist tĩnh, KHÔNG cần server:
 *
 *   npm run build -w client && node client/scripts/check-than-nu.mjs [--shot <thư mục>]
 *
 *   [1] mặc định (Player.gender thiếu / nam): dáng chibi `me`, sprite -12, thanh máu không lệch, gói được xin nhưng KHÔNG đổi hình ai;
 *   [2] đặt `gender = 1` (CHỈ trong công cụ này, không có trong mã chạy thật): gói về thì đổi sang `me-nu`, sprite dời lên -18, hoạt ảnh `me-nu-idle-*` lấy khung từ texture của gói, không nhuộm màu;
 *   [3] người chơi khác (`other`) cũng nữ -> `other-nu`; hướng lên / xuống dùng khung ngang (phải / trái);
 *   [4] bị đánh -> `me-nu-hurt-*`, rồi về đứng; gục -> `me-nu-die` dừng ở khung gục cuối `me-nu-die-3` (xác nằm), hồi sinh về đứng;
 *   [5] đổi lại nam -> về chibi `me`, sprite -12;
 *   [6] gói KHÔNG tải được (chặn URL): người nữ giữ dáng chibi, không ngoại lệ;
 *   [8] áo theo trang bị (NV-03): người nữ mặc MỖI áo trong MƯỜI HAI áo => gói áo của nhóm đó tải lười (bốn gói, mỗi gói ba áo; gói chưa cần thì CHƯA xin), bộ `robe-<id>-nu`, không nhuộm; áo lạ không đổi gì;
 *   [7] cờ ?than_nam=1 (lát 2, mặc định TẮT): người nam cũng thân Xianxia `me-nam`, người nữ vẫn `me-nu`;
 *   [9] áo theo trang bị trên thân nam (NV-03, cùng cờ): `robe-<id>-nam` từ gói áo nam tải lười; cờ tắt thì không tải gì.
 */
import http from "node:http";
import { Buffer } from "node:buffer";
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

const VIEWPORTS = [{ name: "1280x720", w: 1280, h: 720, dpr: 1, mobile: false }];
const SHOT_DIR = process.argv.includes("--shot")
  ? process.argv[process.argv.indexOf("--shot") + 1]
  : null;

async function main() {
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
    launched = await launchChrome({ name: "than-nu", extraArgs: [] });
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

    const packBlocked = async (blocked) => {
      await send("Network.enable");
      await send("Network.setBlockedURLs", { urls: blocked ? ["*atlas-than_xianxia*"] : [] });
    };
    const open = async (vp, query = "") => {
      await send("Emulation.setDeviceMetricsOverride", {
        width: vp.w,
        height: vp.h,
        deviceScaleFactor: vp.dpr,
        mobile: vp.mobile,
      });
      await evalJs("window.__isOldPage = true");
      await send("Page.navigate", {
        url: `http://127.0.0.1:${HTTP_PORT}/?avatar=cu&duel=mock&debug=1&crowd=6${query}`,
      });
      const ready = await until(
        async () =>
          Boolean(
            await evalJs(
              `Boolean(!window.__isOldPage && window.__scene && window.__scene.me && window.__scene.me() && window.__scene.players && window.__scene.players.get(window.__scene.sid))`,
            ),
          ),
        30000,
        50,
      );
      // Chế độ mock không chạy đối chiếu máy chủ: đặt vị trí đoán trước tại chỗ nhân vật và đưa camera về đó (sáu bot `crowd=6` đứng quanh chỗ xuất hiện)
      await evalJs(`(() => {
        const sc = window.__scene, me = sc.me();
        sc.predX = me.x; sc.predY = me.y;
        sc.cameras.main.centerOn(me.x, me.y);
        return 0;
      })()`);
      await frames(6);
      return ready;
    };
    const me = (expr) =>
      J(
        `(() => { const sc = window.__scene; const e = sc.players.get(sc.sid); return (${expr}); })()`,
      );
    const look = () =>
      me(
        `({ prefix: e.animPrefix ?? null, baseY: e.spriteBaseY, extra: e.bodyExtraH ?? 0, key: e.sprite.anims.currentAnim ? e.sprite.anims.currentAnim.key : null, tex: e.sprite.texture.key, tint: e.sprite.isTinted })`,
      );
    const setGender = (g, id = null) =>
      evalJs(
        `(() => { const sc = window.__scene; const p = sc.state.players.get(${id === null ? "sc.sid" : JSON.stringify(id)}); p.gender = ${g}; 0; })()`,
      );
    /** Ảnh chụp: cả màn hình, và (nếu có `--shot`) thêm một ô cắt quanh người chơi phóng 4 lần để xem tận mắt. */
    const shot = async (name) => {
      if (!SHOT_DIR) return;
      fs.mkdirSync(SHOT_DIR, { recursive: true });
      const box = await evalJs(`(() => {
        const sc = window.__scene, e = sc.players.get(sc.sid), cam = sc.cameras.main, r = sc.game.canvas.getBoundingClientRect();
        // chỉ để chụp: ẩn HUD, mở rộng biên camera để người chơi (mock đứng sát góc bản đồ) nằm giữa màn hình
        const ui = document.getElementById("ui");
        if (ui) ui.style.visibility = "hidden";
        cam.stopFollow();
        cam.setBounds(-2000, -2000, 8000, 8000);
        cam.centerOn(e.root.x, e.root.y);
        cam.preRender?.();
        const k = r.width / sc.scale.width;
        return JSON.stringify({ x: r.left + (e.root.x - cam.worldView.x) * cam.zoom * k, y: r.top + (e.root.y - cam.worldView.y) * cam.zoom * k, z: cam.zoom * k });
      })()`).then((v) => JSON.parse(v));
      const half = 48;
      const r = await send("Page.captureScreenshot", {
        format: "png",
        clip: {
          x: Math.max(0, box.x - half),
          y: Math.max(0, box.y - 72),
          width: half * 2,
          height: 110,
          scale: 4,
        },
      });
      fs.writeFileSync(path.join(SHOT_DIR, name), Buffer.from(r.result.data, "base64"));
    };

    /** Đòn đánh (NV-04): đặt `slashUntil` rồi ghi mọi khoá hoạt ảnh trong 700 ms theo đồng hồ cảnh; trả danh sách khoá liên tiếp khác nhau. */
    const slashKeys = () =>
      evalJs(`new Promise((resolve) => {
        const sc = window.__scene, e = sc.players.get(sc.sid), t0 = sc.time.now, seen = [];
        e.slashUntil = t0 + 220;
        const tick = () => {
          const key = e.sprite.anims.currentAnim ? e.sprite.anims.currentAnim.key : null;
          if (seen[seen.length - 1] !== key) seen.push(key);
          if (sc.time.now - t0 >= 700) return resolve(JSON.stringify(seen));
          requestAnimationFrame(tick);
        };
        tick();
      })`).then((v) => JSON.parse(v));

    for (const vp of VIEWPORTS) {
      console.log(`\n=== Khung nhìn ${vp.name} (gói tải được) ===`);
      await packBlocked(false);
      if (!(await open(vp))) {
        console.log(`  ✗ thực thể người chơi không dựng được ở ${vp.name}`);
        failures++;
        continue;
      }

      // [1] mặc định: chibi; gói về cũng không đổi hình người nam
      let l = await look();
      check(
        l.prefix === "me" && l.baseY === -12 && l.extra === 0,
        `[1] mặc định nam: chibi (${JSON.stringify(l)})`,
      );
      await until(
        async () => (await evalJs(`window.__scene.textures.exists("atlas-than-xianxia")`)) === true,
        10000,
      );
      await frames(4);
      l = await look();
      check(
        (await evalJs(`window.__scene.textures.exists("atlas-than-xianxia")`)) === true &&
          l.prefix === "me",
        `[1] gói thân Xianxia đã tải lúc vào phòng mà người nam vẫn chibi (${l.prefix})`,
      );

      await shot("0-nam-chibi.png");

      // [2] nữ
      await setGender(1);
      await until(async () => (await look()).prefix === "me-nu", 5000);
      l = await look();
      check(l.prefix === "me-nu", `[2] đặt gender = 1: sang thân nữ (${l.prefix})`);
      check(
        l.baseY === -18 && l.extra === 6,
        `[2] sprite dời lên cho chân chạm bóng (baseY ${l.baseY}, thêm ${l.extra})`,
      );
      check(
        /^me-nu-idle-/.test(l.key ?? "") && l.tex === "atlas-than-xianxia",
        `[2] hoạt ảnh đứng lấy khung từ gói (${l.key} / ${l.tex})`,
      );
      check(l.tint === false, `[2] không nhuộm màu lên thân vẽ sẵn (isTinted ${l.tint})`);
      await frames(4);
      await shot("1-nu-dung.png");

      // [2b] gói về MUỘN (người nữ đã vào phòng trước khi gói tải xong): giả bằng cách gỡ texture + hoạt ảnh của gói, thấy chibi, rồi gói "về" lại => tự đổi sang thân nữ, KHÔNG cần đổi giới tính lần nữa
      await evalJs(`(() => {
        const sc = window.__scene;
        for (const k of [...sc.anims.anims.keys()]) if (/^(me|other)-nu-/.test(k)) sc.anims.remove(k);
        sc.textures.remove("atlas-than-xianxia");
        const e = sc.players.get(sc.sid);
        e.lastEquipKey = undefined;
        0;
      })()`);
      await until(async () => (await look()).prefix === "me", 5000);
      check((await look()).prefix === "me", "[2b] gói bị gỡ: người nữ tạm về chibi");
      await evalJs(
        `(() => { const sc = window.__scene; sc.bodyPackTries = new Map(); sc.bodyPackAsking = new Set(); sc.wantBodyPack(); return 0; })()`,
      );
      await until(async () => (await look()).prefix === "me-nu", 8000);
      l = await look();
      check(
        l.prefix === "me-nu" && l.baseY === -18,
        `[2b] gói về muộn: tự đổi sang thân nữ (${l.prefix}, baseY ${l.baseY})`,
      );

      // [3] người khác: `crowd=6` dựng sáu bot quanh chỗ xuất hiện; chọn bot KHÔNG mặc áo đang trong vùng nhìn: nữ => `other-nu`, nam => chibi `other`
      await frames(10);
      const bots = await evalJs(
        `JSON.stringify([...window.__scene.players.entries()].filter(([id, e]) => id !== window.__scene.sid && e.root.visible && !window.__scene.state.players.get(id).robe).map(([id]) => id))`,
      ).then((v) => JSON.parse(v));
      const botId = bots[0];
      const botPrefix = () =>
        evalJs(`window.__scene.players.get(${JSON.stringify(botId ?? "")})?.animPrefix ?? null`);
      if (botId) {
        await until(async () => /^other/.test((await botPrefix()) ?? ""), 8000);
        check(
          /^other$/.test((await botPrefix()) ?? ""),
          `[3] ${botId} nam (gender mặc định): chibi other (${await botPrefix()})`,
        );
        await setGender(1, botId);
        await until(async () => (await botPrefix()) === "other-nu", 8000);
        check(
          (await botPrefix()) === "other-nu",
          `[3] người chơi khác nữ: other-nu (${await botPrefix()})`,
        );
        // Hoạt ảnh ĐANG PHÁT cũng phải là của bộ nữ: chỉ kiểm tiền tố thì bỏ lời gọi `updatePlayerAnim` của người khác (dòng nối trong `syncPlayers`) vẫn xanh (A, bài học #1641 / #1650)
        const botAnimKey = () =>
          evalJs(
            `window.__scene.players.get(${JSON.stringify(botId)})?.sprite.anims.currentAnim?.key ?? null`,
          );
        await until(async () => /^other-nu-/.test((await botAnimKey()) ?? ""), 8000);
        check(
          /^other-nu-/.test((await botAnimKey()) ?? ""),
          `[3b] người chơi khác nữ: hoạt ảnh đang phát là của bộ nữ (${await botAnimKey()})`,
        );
        await setGender(0, botId);
        await until(async () => (await botPrefix()) === "other", 8000);
        check((await botPrefix()) === "other", "[3] bot đổi lại nam: về chibi other");
      } else {
        check(false, "[3] không có bot không mặc áo trong vùng nhìn (crowd=6)");
      }
      for (const [dir, expectFrame] of [
        ["up", "-left-"],
        ["down", "-right-"],
        ["left", "-left-"],
        ["right", "-right-"],
      ]) {
        const frame = await evalJs(
          `(() => { const sc = window.__scene; const k = "me-nu-walk-${dir}"; return sc.anims.get(k)?.frames[0]?.textureFrame ?? null; })()`,
        );
        check(
          typeof frame === "string" && frame.includes(expectFrame),
          `[3] đi ${dir}: khung ${frame} (dùng khung ngang ${expectFrame.replaceAll("-", "")})`,
        );
      }

      // [4] bị đánh, gục, hồi sinh
      const seq = await evalJs(`new Promise((resolve) => {
        const sc = window.__scene, e = sc.players.get(sc.sid), t0 = sc.time.now, seen = [];
        sc.onDmg({ target: sc.sid, amount: 7, x: sc.predX, y: sc.predY - 20, toPlayer: true });
        const tick = () => {
          const key = e.sprite.anims.currentAnim ? e.sprite.anims.currentAnim.key : null;
          if (seen[seen.length - 1] !== key) seen.push(key);
          if (sc.time.now - t0 >= 800) return resolve(JSON.stringify(seen));
          requestAnimationFrame(tick);
        };
        tick();
      })`).then((v) => JSON.parse(v));
      check(
        seq.some((k) => /^me-nu-hurt-/.test(k ?? "")),
        `[4] trúng đòn: chớp bị đánh nữ (${seq.join(" -> ")})`,
      );
      check(
        /^me-nu-idle-/.test(seq[seq.length - 1] ?? ""),
        `[4] hết giật lùi: về đứng nữ (${seq[seq.length - 1]})`,
      );

      // đòn đánh (NV-04): hoạt ảnh chém Xianxia 4 khung rồi về đứng
      const sl = await slashKeys();
      check(
        sl.some((k) => /^me-nu-slash-/.test(k ?? "")) &&
          /^me-nu-idle-/.test(sl[sl.length - 1] ?? ""),
        `[4] đánh: hoạt ảnh chém nữ rồi về đứng (${sl.join(" -> ")})`,
      );
      // [4b] đánh bằng ĐƯỜNG THẬT: `slashKeys` ở trên TỰ đặt `slashUntil` nên không bao giờ đi qua hàm chém; bỏ dòng đặt `slashUntil` ở `slash()` vẫn xanh. Ở đây gọi chính `sc.slash()`
      // (như phím J) và kiểm cả việc HÀM tự đặt `slashUntil` lẫn hoạt ảnh chém rồi về đứng.
      const real = await evalJs(`new Promise((resolve) => {
        const sc = window.__scene, e = sc.players.get(sc.sid), t0 = sc.time.now, seen = [];
        sc.nextSlash = 0;
        e.slashUntil = 0;
        sc.slash(0);
        const setByCode = e.slashUntil > t0;
        const tick = () => {
          const key = e.sprite.anims.currentAnim ? e.sprite.anims.currentAnim.key : null;
          if (seen[seen.length - 1] !== key) seen.push(key);
          if (sc.time.now - t0 >= 700) return resolve(JSON.stringify({ setByCode, seen }));
          requestAnimationFrame(tick);
        };
        tick();
      })`).then((v) => JSON.parse(v));
      check(real.setByCode === true, "[4b] sc.slash() tự đặt slashUntil (không đặt tay)");
      check(
        real.seen.some((k) => /^me-nu-slash-/.test(k ?? "")) &&
          /^me-nu-idle-/.test(real.seen[real.seen.length - 1] ?? ""),
        `[4b] đánh bằng đường thật: hoạt ảnh chém nữ rồi về đứng (${real.seen.join(" -> ")})`,
      );

      await evalJs(
        `(() => { const sc = window.__scene; sc.state.players.get(sc.sid).dead = true; 0; })()`,
      );
      await until(async () => (await look()).key === "me-nu-die", 5000);
      await until(async () => (await me(`e.sprite.anims.isPlaying`)) === false, 5000);
      await frames(2);
      const dead = await me(
        `({ frame: e.sprite.anims.currentFrame ? e.sprite.anims.currentFrame.textureFrame : null, playing: e.sprite.anims.isPlaying })`,
      );
      check(
        dead.frame === "me-nu-die-3" && dead.playing === false,
        `[4] gục xong dừng ở khung xác nằm (${dead.frame}, đang chạy: ${dead.playing})`,
      );
      await shot("2-nu-guc.png");
      await evalJs(
        `(() => { const sc = window.__scene; sc.state.players.get(sc.sid).dead = false; 0; })()`,
      );
      await until(async () => /^me-nu-idle-/.test((await look()).key ?? ""), 5000);
      check(/^me-nu-idle-/.test((await look()).key ?? ""), "[4] hồi sinh: về đứng nữ");

      // [5] đổi lại nam
      await setGender(0);
      await until(async () => (await look()).prefix === "me", 5000);
      l = await look();
      check(
        l.prefix === "me" && l.baseY === -12 && l.extra === 0,
        `[5] đổi lại nam: về chibi (${JSON.stringify(l)})`,
      );
      await shot("3-nam-chibi.png");
    }

    // [8] áo theo trang bị (NV-03): người nữ mặc áo có bản vẽ => gói áo TẢI LƯỜI (không xin lúc vào phòng), về thì đổi sang `robe-<id>-nu` (không nhuộm); cởi áo về thân nữ; áo không có bản vẽ không đổi gì
    console.log("\n=== Áo Xianxia (thân nữ) ===");
    await packBlocked(false);
    if (await open(VIEWPORTS[0])) {
      await until(
        async () => (await evalJs(`window.__scene.textures.exists("atlas-than-xianxia")`)) === true,
        10000,
      );
      await setGender(1);
      await until(async () => (await look()).prefix === "me-nu", 5000);
      const aoLoaded = () => evalJs(`window.__scene.textures.exists("atlas-ao-xianxia")`);
      check((await aoLoaded()) === false, "[8] chưa ai mặc áo: gói áo CHƯA được xin (tải lười)");
      const setRobe = (r) =>
        evalJs(
          `(() => { const sc = window.__scene; sc.state.players.get(sc.sid).robe = ${JSON.stringify(r)}; return 0; })()`,
        );
      // Mười hai áo theo nhóm gói (khớp `XIANXIA_ROBE_GROUPS_NU` + `AO_XIANXIA_PACK` của `gfx/body-pack.ts`): khoá texture của từng gói
      const GOI_AO = [
        ["atlas-ao-xianxia", ["tho_nhung_bao", "hac_ho_bao", "xich_lan_bao"]],
        ["atlas-ao-xianxia-2", ["suong_ho_bao", "quy_giap_bao", "giao_lan_bao"]],
        ["atlas-ao-xianxia-3", ["han_lang_bao", "bao_huyet_nguyet", "bao_lan_giao"]],
        ["atlas-ao-xianxia-4", ["bao_sa_giap", "bao_khoi_giap", "bao_hao_quang"]],
      ];
      for (const [texKey, robes] of GOI_AO) {
        // tải LƯỜI theo nhóm: mới chỉ mặc áo của nhóm trước thì gói nhóm này CHƯA được xin (gói đầu đã tải ở trên)
        if (texKey !== "atlas-ao-xianxia") {
          check(
            (await evalJs(`window.__scene.textures.exists(${JSON.stringify(texKey)})`)) === false,
            `[8] chưa ai mặc áo của nhóm ${texKey}: gói CHƯA được xin (tải lười từng gói)`,
          );
        }
        for (const robe of robes) {
          await setRobe(robe);
          await until(async () => (await look()).prefix === `robe-${robe}-nu`, 8000);
          const l = await look();
          check(l.prefix === `robe-${robe}-nu`, `[8] mặc ${robe}: áo vẽ riêng (${l.prefix})`);
          check(
            l.tex === texKey && l.tint === false && l.baseY === -18,
            `[8] ${robe}: khung từ gói ${texKey}, không nhuộm, chân chạm bóng (${l.tex}, tint ${l.tint}, baseY ${l.baseY})`,
          );
          if (robe === "hac_ho_bao") await shot("5-nu-hac-ho.png");
          if (robe === "xich_lan_bao") await shot("6-nu-xich-lan.png");
          if (robe === "tho_nhung_bao") await shot("7-nu-tho-nhung.png");
          if (robe === "suong_ho_bao") await shot("8-nu-suong-ho.png");
          if (robe === "bao_khoi_giap") await shot("9-nu-khoi-giap.png");
          if (robe === "bao_hao_quang") await shot("10-nu-hao-quang.png");
        }
      }
      await setRobe("ao_khong_ton_tai");
      await until(async () => (await look()).prefix === "me-nu", 5000);
      check(
        (await look()).prefix === "me-nu",
        "[8] áo LẠ (không có trong dữ liệu trang bị): giữ thân nữ gốc, không ngoại lệ",
      );
      await setRobe("");
      await until(async () => (await look()).prefix === "me-nu", 5000);
      check((await look()).prefix === "me-nu", "[8] cởi áo: về thân nữ gốc");
    } else {
      console.log("  ✗ không dựng được người chơi để thử áo");
      failures++;
    }

    // [7] cờ thân nam Xianxia (lát 2, MẶC ĐỊNH TẮT): ?than_nam=1 => người nam cũng thân Xianxia (me-nam), gói nam được xin; người nữ vẫn me-nu
    console.log("\n=== Cờ ?than_nam=1 (thân nam Xianxia, xem thử) ===");
    await packBlocked(false);
    if (await open(VIEWPORTS[0], "&than_nam=1")) {
      await until(async () => (await look()).prefix === "me-nam", 10000);
      let l = await look();
      check(l.prefix === "me-nam", `[7] cờ bật: người nam dùng thân Xianxia (${l.prefix})`);
      check(
        l.baseY === -18 && l.extra === 6,
        `[7] sprite dời lên cho chân chạm bóng (baseY ${l.baseY}, thêm ${l.extra})`,
      );
      check(
        /^me-nam-idle-/.test(l.key ?? "") && l.tex === "atlas-than-xianxia-nam",
        `[7] hoạt ảnh đứng lấy khung từ gói nam (${l.key} / ${l.tex})`,
      );
      check(l.tint === false, `[7] không nhuộm màu (isTinted ${l.tint})`);
      await shot("4-nam-xianxia.png");
      await setGender(1);
      await until(async () => (await look()).prefix === "me-nu", 8000);
      check((await look()).prefix === "me-nu", "[7] cờ nam bật: người nữ vẫn thân nữ (me-nu)");
      await setGender(0);
      await until(async () => (await look()).prefix === "me-nam", 8000);
      check((await look()).prefix === "me-nam", "[7] đổi lại nam: me-nam");
      const dmg = await evalJs(`new Promise((resolve) => {
        const sc = window.__scene, e = sc.players.get(sc.sid), t0 = sc.time.now, seen = [];
        sc.onDmg({ target: sc.sid, amount: 7, x: sc.predX, y: sc.predY - 20, toPlayer: true });
        const tick = () => {
          const key = e.sprite.anims.currentAnim ? e.sprite.anims.currentAnim.key : null;
          if (seen[seen.length - 1] !== key) seen.push(key);
          if (sc.time.now - t0 >= 800) return resolve(JSON.stringify(seen));
          requestAnimationFrame(tick);
        };
        tick();
      })`).then((v) => JSON.parse(v));
      check(
        dmg.some((k) => /^me-nam-hurt-/.test(k ?? "")),
        `[7] trúng đòn: chớp bị đánh nam (${dmg.join(" -> ")})`,
      );
      const slm = await slashKeys();
      check(
        slm.some((k) => /^me-nam-slash-/.test(k ?? "")) &&
          /^me-nam-idle-/.test(slm[slm.length - 1] ?? ""),
        `[7] đánh: hoạt ảnh chém nam rồi về đứng (${slm.join(" -> ")})`,
      );
    } else {
      console.log("  ✗ không dựng được người chơi với cờ ?than_nam=1");
      failures++;
    }

    // [9] áo theo trang bị trên thân NAM (NV-03, sau cờ): ?than_nam=1 => người nam mặc áo có bản vẽ thì gói áo nam tải lười, bộ `robe-<id>-nam`, không nhuộm; cờ TẮT => không tải gói áo nam, người nam giữ chibi mặc áo
    console.log("\n=== Áo Xianxia (thân nam, ?than_nam=1) ===");
    await packBlocked(false);
    const setRobeNam = (r) =>
      evalJs(
        `(() => { const sc = window.__scene; sc.state.players.get(sc.sid).robe = ${JSON.stringify(r)}; return 0; })()`,
      );
    if (await open(VIEWPORTS[0], "&than_nam=1")) {
      await until(async () => (await look()).prefix === "me-nam", 10000);
      const aoNam = () => evalJs(`window.__scene.textures.exists("atlas-ao-xianxia-nam")`);
      // mock: bot số 1 (nam) mặc thổ nhung, mình chưa mặc gì => gói áo nam được xin LƯỜI chỉ vì thấy người KHÁC mặc áo, và bot đó ra bộ `robe-tho_nhung_bao-nam`
      const botOf = () =>
        evalJs(
          `JSON.stringify([...window.__scene.players.keys()].filter((id) => id !== window.__scene.sid && window.__scene.state.players.get(id).robe === "tho_nhung_bao"))`,
        ).then((v) => JSON.parse(v));
      const robeBots = await botOf();
      check(robeBots.length > 0, `[9] có bot nam mặc thổ nhung để thử người khác (${robeBots})`);
      if (robeBots.length > 0) {
        const bp = () =>
          evalJs(`window.__scene.players.get(${JSON.stringify(robeBots[0])})?.animPrefix ?? null`);
        await until(async () => (await bp()) === "robe-tho_nhung_bao-nam", 8000);
        check(
          (await aoNam()) === true && (await bp()) === "robe-tho_nhung_bao-nam",
          `[9] thấy người KHÁC (nam) mặc thổ nhung: gói áo nam được xin, bot ra bộ áo (${await bp()})`,
        );
      }
      check((await look()).prefix === "me-nam", "[9] mình chưa mặc áo: vẫn thân nam gốc (me-nam)");
      for (const robe of ["tho_nhung_bao", "hac_ho_bao", "xich_lan_bao"]) {
        await setRobeNam(robe);
        await until(async () => (await look()).prefix === `robe-${robe}-nam`, 8000);
        const l = await look();
        check(l.prefix === `robe-${robe}-nam`, `[9] nam mặc ${robe}: áo vẽ riêng (${l.prefix})`);
        check(
          l.tex === "atlas-ao-xianxia-nam" && l.tint === false && l.baseY === -18,
          `[9] ${robe}: khung từ gói áo nam, không nhuộm, chân chạm bóng (${l.tex}, tint ${l.tint}, baseY ${l.baseY})`,
        );
        if (robe === "hac_ho_bao") await shot("8-nam-hac-ho.png");
        if (robe === "xich_lan_bao") await shot("9-nam-xich-lan.png");
        if (robe === "tho_nhung_bao") await shot("10-nam-tho-nhung.png");
      }
      const slr = await slashKeys();
      check(
        slr.some((k) => /^robe-xich_lan_bao-nam-slash-/.test(k ?? "")) &&
          /^robe-xich_lan_bao-nam-idle-/.test(slr[slr.length - 1] ?? ""),
        `[9] nam mặc áo đánh: chém rồi về đứng đều là bộ áo (${slr.join(" -> ")})`,
      );
      await setRobeNam("suong_ho_bao");
      await until(async () => (await look()).prefix === "me-nam", 5000);
      check(
        (await look()).prefix === "me-nam",
        "[9] áo KHÔNG có bản vẽ (suong_ho_bao): giữ thân nam gốc",
      );
      await setRobeNam("");
      await until(async () => (await look()).prefix === "me-nam", 5000);
      check((await look()).prefix === "me-nam", "[9] cởi áo: về thân nam gốc");
    } else {
      console.log("  ✗ không dựng được người chơi với cờ ?than_nam=1 để thử áo nam");
      failures++;
    }
    // cờ TẮT (mặc định): nam mặc áo vẫn là chibi, KHÔNG tải gói áo nam (không tốn byte)
    if (await open(VIEWPORTS[0])) {
      await frames(20);
      await setRobeNam("hac_ho_bao");
      await frames(40);
      const l = await look();
      check(
        !/-nam$/.test(l.prefix ?? "") && l.baseY === -12,
        `[9] cờ TẮT: nam mặc áo giữ chibi (${l.prefix}, baseY ${l.baseY})`,
      );
      check(
        (await evalJs(`window.__scene.textures.exists("atlas-ao-xianxia-nam")`)) === false,
        "[9] cờ TẮT: gói áo nam không được tải",
      );
    } else {
      console.log("  ✗ không dựng được người chơi (cờ tắt) để thử áo nam");
      failures++;
    }

    // [6] gói không tải được: người nữ giữ chibi, không ngoại lệ
    console.log("\n=== Gói bị chặn (thiếu gói) ===");
    await packBlocked(true);
    if (await open(VIEWPORTS[0])) {
      await setGender(1);
      await frames(30);
      const l = await look();
      check(
        l.prefix === "me" &&
          l.baseY === -12 &&
          (await evalJs(`window.__scene.textures.exists("atlas-than-xianxia")`)) === false,
        `[6] thiếu gói: người nữ giữ dáng chibi (${JSON.stringify(l)})`,
      );
    } else {
      console.log("  ✗ không dựng được người chơi khi gói bị chặn");
      failures++;
    }
    await packBlocked(false);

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
