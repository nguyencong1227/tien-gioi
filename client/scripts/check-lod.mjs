/* global console */
/**
 * Kiểm mức chi tiết thực thể theo hồ sơ chất lượng (hoạt ảnh ở xa theo farAnimHz, bóng đốm, bán kính nhãn tên) trong Chrome thật (M5.2 #329).
 * Dùng chế độ mock (?duel=mock&debug=1&crowd=6) trên dist tĩnh, KHÔNG cần server:
 *
 *   npm run build -w client && node client/scripts/check-lod.mjs [--vp <khung>] [--slow-frame <ms>]
 *
 *   [1] Hoạt ảnh thực thể Ở XA theo farAnimHz: bậc Thấp 8 Hz; gần thì mỗi khung;
 *   [2] Bóng đốm theo cờ blobShadows: Thấp tắt; Vừa / Cao bật; người chơi và quái đều có;
 *   [3] Bóng được VẼ thật: ở bậc Cao, bật / tắt riêng bóng của mình rồi đo độ sáng ngay dưới chân trên canvas WebGL;
 *   [4] Bán kính nhãn tên theo hồ sơ: bot gần 300 px, bot xa 440 px (Thấp: ẩn cả 2; Vừa: gần hiện xa ẩn; Cao: hiện cả 2);
 *   [5] Chi phí: bật / tắt MỌI bóng cùng bậc, cùng cảnh: draw call mỗi khung (WebGL thật) chỉ tăng tối đa 2 (bóng cùng một texture, gộp lô).
 *
 * Chuyển sang khuôn nightly Lô 28 (#1458 / #1577): launchChrome (#1432), dist tĩnh client/dist, 0 sleep còn lại, nhận --slow-frame, chạy cả hai khung nhìn (1280x720 và 844x390).
 */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import WebSocket from "ws";
import { freePort } from "./free-port.mjs";
import { launchChrome } from "./chrome-launch.mjs";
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
    const urlPath = (req.url || "/").split("?")[0];
    let f = path.join(DIST, urlPath === "/" ? "index.html" : urlPath.slice(1));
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
    name: "lod",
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

    const frames = (n = 1) =>
      evalJs(`new Promise((r) => {
        let c = 0;
        const step = () => (++c >= ${n} ? r(c) : requestAnimationFrame(step));
        requestAnimationFrame(step);
      })`);

    const until = async (probe, timeoutMs = 15000, label = "") => {
      const t0 = Date.now();
      while (Date.now() - t0 < timeoutMs) {
        try {
          const v = await probe();
          if (v) return v;
        } catch {
          // bỏ qua lỗi thăm dò tạm thời
        }
        await frames(1);
      }
      throw new Error(`Quá hạn ${timeoutMs}ms chờ: ${label}`);
    };

    await send("Runtime.enable");
    await send("Page.enable");
    if (slowMs > 0) {
      await send("Page.addScriptToEvaluateOnNewDocument", {
        source: slowFrameSource(slowMs),
      });
      console.log(`[lod] bật giả lập khung chậm: ${slowMs} ms / khung`);
    }

    const check = (ok, msg) => {
      console.log(`  ${ok ? "✓" : "✗"} ${msg}`);
      if (!ok) totalFailures++;
    };

    const viewportsToTest = onlyVp ? VIEWPORTS.filter((v) => v.name === onlyVp) : VIEWPORTS;
    if (viewportsToTest.length === 0)
      throw new Error(`Không tìm thấy viewport "${onlyVp}". Chọn: 1280x720, 844x390`);

    for (const vp of viewportsToTest) {
      console.log(`\n--- Kiểm tra khung nhìn ${vp.name} (${vp.w}x${vp.h}, DPR ${vp.dpr}) ---`);
      const checkVp = (ok, msg) => check(ok, `[${vp.name}] ${msg}`);

      await send("Emulation.setDeviceMetricsOverride", {
        width: vp.w,
        height: vp.h,
        deviceScaleFactor: vp.dpr,
        mobile: vp.mobile,
      });

      await send("Page.addScriptToEvaluateOnNewDocument", {
        // Chất lượng Cao ban đầu, bỏ hướng dẫn tân thủ
        source:
          "try{localStorage.setItem('tg_newbie_guide_dismissed','1');localStorage.setItem('tg_quality','high');localStorage.removeItem('tg_reduced_motion')}catch(e){}",
      });

      await send("Page.navigate", { url: `${BASE_URL}/?duel=mock&debug=1&crowd=6` });

      await until(
        async () =>
          Boolean(
            await evalJs("Boolean(window.__scene && window.__scene.me && window.__scene.me())"),
          ),
        15000,
        "scene ready",
      );
      await frames(5);

      // Chế độ mock không chạy đối chiếu máy chủ: đặt vị trí đoán trước tại chỗ nhân vật và đưa camera về đó
      await evalJs(`(() => {
        const sc = window.__scene, me = sc.me();
        sc.predX = me.x; sc.predY = me.y;
        sc.cameras.main.centerOn(me.x, me.y);
        return 0;
      })()`);
      await frames(3);

      const setQuality = async (v) => {
        await evalJs(
          `(() => { const c = document.getElementById("set-quality"); c.value = ${JSON.stringify(v)}; c.dispatchEvent(new Event("change")); return 1; })()`,
        );
        await frames(5);
      };

      const place = async (id, dx) => {
        await evalJs(`(() => {
          const sc = window.__scene, me = sc.me(), p = sc.state.players.get(${JSON.stringify(id)});
          if (p) { p.x = p.px = me.x + ${dx}; p.y = p.py = me.y; }
          return 1;
        })()`);
        await frames(3);
      };

      /**
       * Đếm số lần cập nhật hoạt ảnh THẬT của từng thực thể trong `ms` ms đồng hồ ẢO: chạy ĐÚNG vòng cập nhật của cảnh (`sc.update`, qua `syncPlayers` / `syncMonsters` và cổng `animDue`:
       * hồ sơ chất lượng `farAnimHz` + khoảng cách tới mình) đồng bộ trong MỘT lượt chạy trong trang với giờ ảo 60 Hz (đặt `sc.time.now`, 16,67 ms mỗi khung), rồi đếm số lần
       * `updatePlayerAnim` / `updateMonsterAnim` được gọi cho thực thể đó. Tất định và KHÔNG phụ thuộc tốc độ khung thật (đo theo giờ tường thì khung chậm hơn chu kỳ 1/8 giây làm thực thể ở xa
       * cũng được cập nhật mỗi khung và ca kiểm đỏ oan: 8 / 12 lượt ở máy tải 35-45). Bản trước chỉ gọi RIÊNG `sc.animDue(e)` nên bỏ cổng đó khỏi `syncPlayers` / `syncMonsters` (mọi thực thể cập
       * nhật mỗi khung) vẫn XANH: đột biến của A cho cả hai chỗ gọi đều xanh; đếm qua `sc.update` thật thì đỏ.
       */
      const countAnim = (botIds, ms) =>
        evalJs(`(() => {
          const sc = window.__scene, real = sc.time.now, out = {}, step = 1000 / 60;
          const ents = new Map(); // thực thể -> [id, số lần cập nhật hoạt ảnh thật]
          const savedAt = new Map();
          for (const id of ${JSON.stringify(botIds)}) {
            const e = sc.players.get(id) || sc.monsters.get(id);
            if (!e) { out[id] = -1; continue; }
            savedAt.set(id, e.lastAnimAt);
            e.lastAnimAt = -1e9; // lần đầu luôn được phép, như thực thể mới
            ents.set(e, [id, 0]);
          }
          const wrap = (orig) => function (e, ...rest) { const r = ents.get(e); if (r) r[1]++; return orig.call(this, e, ...rest); };
          const origP = sc.updatePlayerAnim, origM = sc.updateMonsterAnim;
          sc.updatePlayerAnim = wrap(origP);
          sc.updateMonsterAnim = wrap(origM);
          let frames = 0;
          try {
            for (let t = 0; t < ${ms}; t += step) {
              sc.time.now = real + t;
              frames++;
              sc.update(real + t, step);
            }
          } finally {
            delete sc.updatePlayerAnim; // trả về phương thức của lớp (bản bọc nằm trên thực thể cảnh)
            delete sc.updateMonsterAnim;
            sc.time.now = real;
            for (const [e, [id]] of ents) e.lastAnimAt = savedAt.get(id);
          }
          for (const [, [id, n]] of ents) out[id] = n;
          out.__frames = frames;
          return JSON.stringify(out);
        })()`).then((v) => JSON.parse(v));

      const snap = (name) =>
        evalJs(`new Promise((resolve) => {
          const s = window.__scene;
          s.game.renderer.snapshot((img) => {
            const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
            const x = c.getContext("2d"); x.drawImage(img, 0, 0);
            window[${JSON.stringify(name)}] = x.getImageData(0, 0, c.width, c.height).data;
            const wv = s.cameras.main.worldView, me = s.players.get(s.sid);
            resolve(JSON.stringify({
              w: img.width,
              h: img.height,
              wvx: wv.x,
              wvy: wv.y,
              wvw: wv.width,
              wvh: wv.height,
              mx: me ? me.root.x : 0,
              my: me ? me.root.y : 0,
            }));
          });
        })`).then((v) => JSON.parse(v));

      /** Độ sáng trung bình (0..255) của hình chữ nhật trong ảnh chụp window[name]. */
      const luma = (name, imgW, x0, y0, w, h) =>
        evalJs(`(() => {
          const D = window[${JSON.stringify(name)}], W = ${imgW};
          let s = 0, n = 0;
          for (let y = ${y0}; y < ${y0 + h}; y++) {
            for (let x = ${x0}; x < ${x0 + w}; x++) {
              const i = (y * W + x) * 4;
              s += 0.2126 * D[i] + 0.7152 * D[i + 1] + 0.0722 * D[i + 2];
              n++;
            }
          }
          return s / n;
        })()`);

      // Bố trí: bot-1 ở xa 440 px (xa hơn FAR_ANIM_DIST 420, ngoài nhãn bậc Vừa 420, trong nhãn bậc Cao 640), bot-2 cách 300 px
      // (gần cho hoạt ảnh, ngoài nhãn bậc Thấp 260, trong nhãn bậc Vừa 420); cả hai nằm trong khung camera
      await place("mock-bot-1", 440);
      await place("mock-bot-2", 300);
      await frames(5);

      const FAR = "mock-bot-1";
      const NEAR = "mock-bot-2";

      // 1) Hoạt ảnh thực thể Ở XA theo farAnimHz: bậc Thấp 8 Hz; gần thì mỗi khung
      await setQuality("low");
      let c = await countAnim([FAR, NEAR], 2000);
      checkVp(
        c[FAR] > 0 && c[FAR] <= 8 * 2 + 3,
        `bậc Thấp (8 Hz): thực thể xa cập nhật ${c[FAR]} lần / 2 s (<= 19)`,
      );
      checkVp(
        c[NEAR] >= 2.5 * c[FAR],
        `bậc Thấp: thực thể gần cập nhật ${c[NEAR]} lần / 2 s (đồng hồ ảo 60 Hz), gấp >= 2,5 lần thực thể xa (${c[FAR]})`,
      );
      // 1b) Quái cũng đi qua cổng hoạt ảnh (`syncMonsters` -> `animDue`): một con ở xa 440 px, một con gần; bỏ cổng ở `syncMonsters` thì quái xa cập nhật mỗi khung (bản trước chỉ đếm người chơi)
      await evalJs(`(() => { const sc = window.__scene, me = sc.me();
        sc.state.monsters.set("m-anim-far", { kind: "tho", x: me.x + 440, y: me.y, hp: 40, maxHp: 40, angle: 0 });
        sc.state.monsters.set("m-anim-near", { kind: "tho", x: me.x + 100, y: me.y + 60, hp: 40, maxHp: 40, angle: 0 }); return 1; })()`);
      await until(
        async () =>
          Boolean(
            await evalJs(
              "Boolean(window.__scene.monsters.get('m-anim-far') && window.__scene.monsters.get('m-anim-near'))",
            ),
          ),
        5000,
        "quái đo hoạt ảnh đã hiện",
      );
      await frames(3);
      const cm = await countAnim(["m-anim-far", "m-anim-near"], 2000);
      checkVp(
        cm["m-anim-far"] > 0 && cm["m-anim-far"] <= 8 * 2 + 3,
        `bậc Thấp (8 Hz): QUÁI xa cập nhật ${cm["m-anim-far"]} lần / 2 s (<= 19)`,
      );
      checkVp(
        cm["m-anim-near"] >= 2.5 * cm["m-anim-far"],
        `bậc Thấp: QUÁI gần cập nhật ${cm["m-anim-near"]} lần / 2 s, gấp >= 2,5 lần quái xa (${cm["m-anim-far"]})`,
      );
      await evalJs(
        `(() => { const m = window.__scene.state.monsters; m.delete("m-anim-far"); m.delete("m-anim-near"); return 1; })()`,
      );
      await frames(3);
      await setQuality("mid");
      c = await countAnim([FAR, NEAR], 2000);
      checkVp(
        c[FAR] > 0 && c[FAR] <= 15 * 2 + 3,
        `bậc Vừa (15 Hz): thực thể xa cập nhật ${c[FAR]} lần / 2 s (<= 33)`,
      );

      // 2) Bóng đốm theo cờ blobShadows: Thấp tắt; Vừa / Cao bật; người chơi và quái đều có
      await evalJs(`(() => { const sc = window.__scene, me = sc.me();
        sc.state.monsters.set("m-lod", { kind: "tho", x: me.x - 120, y: me.y, hp: 40, maxHp: 40, angle: 0 }); return 1; })()`);
      await until(
        async () => Boolean(await evalJs("Boolean(window.__scene.monsters.get('m-lod'))")),
        5000,
        "m-lod monster spawned",
      );
      await frames(3);

      const shadowState = () =>
        evalJs(`(() => { const sc = window.__scene; const me = sc.players.get(sc.sid), bot = sc.players.get("${NEAR}"), mon = sc.monsters.get("m-lod");
          return JSON.stringify({ me: me.shadow.visible, bot: bot.shadow.visible, mon: mon.shadow.visible, monW: Math.round(mon.shadow.displayWidth) }); })()`).then(
          (v) => JSON.parse(v),
        );

      await setQuality("low");
      let sh = await shadowState();
      checkVp(
        !sh.me && !sh.bot && !sh.mon,
        `bậc Thấp: không bóng đốm (mình ${sh.me}, người khác ${sh.bot}, quái ${sh.mon})`,
      );
      await setQuality("mid");
      sh = await shadowState();
      checkVp(
        sh.me && sh.bot && sh.mon,
        `bậc Vừa: bóng đốm hiện cho mình / người khác / quái (${sh.me} / ${sh.bot} / ${sh.mon})`,
      );
      checkVp(sh.monW >= 16, `bóng quái theo bán kính thân (rộng ${sh.monW} px)`);
      await setQuality("high");
      sh = await shadowState();
      checkVp(sh.me && sh.bot && sh.mon, "bậc Cao: bóng đốm hiện cho cả ba");

      // 3) Bóng được VẼ thật: ở bậc Cao, bật / tắt riêng bóng của mình rồi đo độ sáng ngay dưới chân trên canvas WebGL
      const setMyShadow = async (on) => {
        await evalJs(
          // chỉ đo cái bóng: hình thân (vạt áo, giày) đè lên nó đổi theo đợt đồ hoạ nên làm trong suốt lúc đo
          `(() => { const sc = window.__scene; const me = sc.players.get(sc.sid); me.shadowOn = true; me.shadow.setVisible(${on});
            for (const o of me.root.list) if (o !== me.shadow) o.setAlpha?.(0);
            return 1; })()`,
        );
        await frames(3);
      };
      // hai lần đo phải cùng một điểm trên nền: camera còn trôi về nhân vật thì điểm đo lệch sang bụi cây bên cạnh (844x390)
      let camTruoc = "";
      let camYen = 0;
      await until(
        async () => {
          const cam = await evalJs(
            `(() => { const sc = window.__scene, v = sc.cameras.main.worldView, r = sc.players.get(sc.sid).root; return [sc.scenery?.state === "running", v.x, v.y, r.x, r.y].map((n) => (typeof n === "number" ? Math.round(n * 4) : n)).join(); })()`,
          );
          camYen = cam === camTruoc && !cam.startsWith("true") ? camYen + 1 : 0;
          camTruoc = cam;
          return camYen >= 10;
        },
        45000, // cảnh rải theo ngân sách mỗi khung: máy đông thì lâu
        "camera đứng yên, cảnh rải xong",
      ).catch((e) => {
        throw new Error(`${e.message} (cuối: ${camTruoc})`);
      });
      await setMyShadow(false);
      const info0 = await snap("sh0");
      await setMyShadow(true);
      const info1 = await snap("sh1");

      const cx = Math.round(((info1.mx - info1.wvx) * info1.w) / info1.wvw);
      const cy = Math.round(((info1.my + 9 - info1.wvy) * info1.h) / info1.wvh);
      const boxW = Math.max(4, Math.round((14 * info1.w) / info1.wvw));
      const boxH = Math.max(2, Math.round((3 * info1.h) / info1.wvh));
      const x0 = Math.round(cx - boxW / 2);
      const y0 = Math.round(cy - boxH / 2);

      const l0 = await luma("sh0", info0.w, x0, y0, boxW, boxH);
      const l1 = await luma("sh1", info1.w, x0, y0, boxW, boxH);
      checkVp(
        l1 < l0 * 0.93,
        `bóng đốm được vẽ dưới chân: độ sáng ${l0.toFixed(0)} -> ${l1.toFixed(0)} (< 93 %)`,
      );

      await evalJs(
        `(() => { const sc = window.__scene; const me = sc.players.get(sc.sid); for (const o of me.root.list) if (o !== me.shadow) o.setAlpha?.(1); return 1; })()`,
      );

      // 4) Bán kính nhãn tên theo hồ sơ: bot gần 300 px, bot xa 440 px
      const labels = () =>
        evalJs(
          `(() => { const sc = window.__scene; return JSON.stringify({ near: sc.players.get("${NEAR}").label.visible, far: sc.players.get("${FAR}").label.visible }); })()`,
        ).then((v) => JSON.parse(v));

      await setQuality("low");
      let lb = await labels();
      checkVp(
        !lb.near && !lb.far,
        `bậc Thấp (bán kính 260): nhãn bot 300 px và 440 px đều ẩn (${lb.near} / ${lb.far})`,
      );
      await setQuality("mid");
      lb = await labels();
      checkVp(
        lb.near && !lb.far,
        `bậc Vừa (bán kính 420): nhãn bot 300 px hiện, bot 440 px ẩn (${lb.near} / ${lb.far})`,
      );
      await setQuality("high");
      lb = await labels();
      checkVp(lb.near && lb.far, `bậc Cao (bán kính 640): cả hai hiện (${lb.near} / ${lb.far})`);

      // 4b) Hai người đứng sát nhau (#3998): tên bạn trượt lên trên tên mình, rời ra thì về chỗ cũ. Chờ trạng thái cuối của vòng cập nhật thật
      const tenHai = () =>
        evalJs(`(() => { const sc = window.__scene, a = sc.players.get(sc.sid), b = sc.players.get("${NEAR}"), A = a.label.getBounds(), B = b.label.getBounds();
          return JSON.stringify({ gan: Math.hypot(a.root.x - b.root.x, a.root.y - b.root.y), hien: a.label.visible && b.label.visible, minh: a.label.y, ban: b.label.y,
            chong: Math.round(Math.min(A.right, B.right) - Math.max(A.left, B.left)) > 6 ? Math.round(Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top)) : 0 }); })()`).then(
          (v) => JSON.parse(v),
        );
      const truoc = await tenHai();
      await evalJs(
        `(() => { const sc = window.__scene, b = sc.state.players.get("${NEAR}"); window.__cho = [b.px, b.py]; b.px = Math.round(sc.predX + 30); b.py = Math.round(sc.predY + 4); return 1; })()`,
      );
      let hai = null;
      await until(
        async () => {
          hai = await tenHai();
          return hai.gan < 40 && hai.hien && hai.chong <= 4;
        },
        15000,
        "tên hai người tách nhau",
      ).catch(() => {});
      checkVp(
        hai.gan < 40 &&
          hai.hien &&
          hai.chong <= 4 &&
          hai.minh === truoc.minh &&
          hai.ban < truoc.ban - 15,
        `đứng sát nhau: tên không chồng, tên mình giữ chỗ (${JSON.stringify(hai)}, lúc xa ${truoc.ban})`,
      );
      await evalJs(
        `(() => { const b = window.__scene.state.players.get("${NEAR}"); [b.px, b.py] = window.__cho; return 1; })()`,
      );
      await until(
        async () => {
          hai = await tenHai();
          return hai.gan > 200 && hai.ban === truoc.ban;
        },
        15000,
        "tên về chỗ cũ",
      ).catch(() => {});
      checkVp(
        hai.gan > 200 && hai.ban === truoc.ban,
        `rời ra: tên bạn về chỗ cũ (${hai.ban}, cần ${truoc.ban})`,
      );

      // 5) Chi phí: bật / tắt MỌI bóng cùng bậc, cùng cảnh: draw call mỗi khung (WebGL thật) chỉ tăng tối đa 2 (bóng cùng một texture, gộp lô)
      const drawsWithShadows = (on) =>
        evalJs(`new Promise((resolve) => { const s = window.__scene, g = s.game, gl = g.renderer.gl;
          if (!gl) return resolve(-1);
          for (const e of [...s.players.values(), ...s.monsters.values()]) { e.shadowOn = true; e.shadow.setVisible(${on}); }
          let draws = 0, f = 0; const de = gl.drawElements, da = gl.drawArrays;
          gl.drawElements = function () { draws++; return de.apply(this, arguments); };
          gl.drawArrays = function () { draws++; return da.apply(this, arguments); };
          const on2 = () => { if (++f > 30) { g.events.off('postrender', on2); gl.drawElements = de; gl.drawArrays = da; resolve(draws / 30); } };
          g.events.on('postrender', on2); })`);
      const dOff = Number(await drawsWithShadows(false));
      const dOn = Number(await drawsWithShadows(true));
      checkVp(dOff >= 0, "renderer là WebGL");
      checkVp(
        dOn - dOff <= 2.01,
        `bóng đốm của ${await evalJs("window.__scene.players.size + window.__scene.monsters.size")} thực thể thêm <= 2 draw call mỗi khung (tắt ${dOff.toFixed(1)}, bật ${dOn.toFixed(1)})`,
      );
    }

    check(pageErrors === 0, `không ngoại lệ trong trang (${pageErrors})`);
    ws.close();
  } finally {
    await launched.close();
    server.close();
  }

  if (totalFailures > 0) {
    console.log(`\n❌ [lod] CÓ ${totalFailures} KHẲNG ĐỊNH THẤT BẠI!`);
    process.exit(1);
  }
  console.log("\n✅ [lod] Mọi khẳng định ĐẠT trên các khung nhìn!");
  process.exit(0);
}

main().catch((err) => {
  console.error("Lỗi không bắt được trong check-lod:", err);
  process.exit(1);
});
