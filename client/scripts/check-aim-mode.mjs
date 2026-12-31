/* global console */
/**
 * Kiểm CHẾ ĐỘ NHẮM (QUYET_DINH_M3 mục 26, `client/src/auto-target.ts`) trong Chrome THẬT, chế độ mock (không cần máy chủ / Vite):
 *
 *   npm run build -w client && node client/scripts/check-aim-mode.mjs [--vp <khung>]
 *
 * Máy tính (phím thật `Input.dispatchKeyEvent`, chọn chế độ qua Cài đặt thật): mặc định Tự động, tự nhắm quái gần nhất (vòng + tên / khí huyết nhỏ); chống nhảy (hơn 10 px thì giữ,
 * hơn 90 px thì đổi; hai quái dao động ±10 px trong 3 giây không đổi lần nào); mục tiêu chết thì chọn lại ngay; Tab chọn tay TẠM THỜI (ghim) và Esc quay lại tự động; J không chuột
 * đánh theo mục tiêu tự động; Thủ công (không tự chọn, Tab / Esc như cũ, J tự khoá); phím tắt ` đổi chế độ + thông báo + lưu theo thiết bị; đổi chế độ giữa chừng; PK thách đấu chỉ nhắm
 * đối thủ. Cảm ứng (4 khung): nút Mục tiêu chọn tay tạm thời.
 *
 * Nightly (#1458, lô 25): chờ THEO ĐIỀU KIỆN, không `sleep` cố định. Mục tiêu tự động chọn lại mỗi ~100 ms ĐỒNG HỒ CẢNH nên các cửa sổ "không đổi / đổi kịp" (`watch`) và ca dao động
 * ±10 px đều chạy TRONG TRANG, lấy mẫu mỗi khung hình theo đồng hồ cảnh (`sc.time.now`), không theo giờ tường: ở khung chậm vẫn đủ số tick tự động. Phím J được GIỮ cho tới khi có tin
 * đánh đầu tiên. `--slow-frame <ms>` (hoặc `TG_SLOW_FRAME_MS`) giả lập runner khung chậm.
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

/** Năm khung nhìn như `check-forge-shop.mjs`; máy tính đứng đầu (Chrome headless không tắt được giả lập cảm ứng trong cùng phiên). */
export const VIEWPORTS = [
  { name: "1280x720", w: 1280, h: 720, dpr: 1, mobile: false },
  { name: "768x1024", w: 768, h: 1024, dpr: 2, mobile: true },
  { name: "844x390", w: 844, h: 390, dpr: 2, mobile: true },
  { name: "390x844", w: 390, h: 844, dpr: 2, mobile: true },
  { name: "360x640", w: 360, h: 640, dpr: 2, mobile: true },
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
  let failures = 0;
  const check = (ok, msg) => {
    console.log(`  ${ok ? "✓" : "✗"} ${msg}`);
    if (!ok) failures++;
  };
  let launched = null;
  try {
    launched = await launchChrome({ name: "aim-mode", extraArgs: [] });
    const ws = new WebSocket(launched.page.webSocketDebuggerUrl);
    await new Promise((res, rej) => {
      ws.onopen = res;
      ws.onerror = rej;
    });
    let nextId = 1;
    const pending = new Map();
    ws.onmessage = (e) => {
      const msg = JSON.parse(e.data);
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
    /** Chờ `n` khung hình của trang (rAF liên tiếp): ở khung chậm mỗi khung dài hơn nên chờ tự co giãn theo (thay `sleep` cố định). */
    const frames = (n) =>
      evalJs(
        `new Promise((r) => { let k = ${n}; const f = () => (--k <= 0 ? r(1) : requestAnimationFrame(f)); requestAnimationFrame(f); })`,
      );
    /** Chờ tới khi `probe()` trả đúng (tối đa `ms`); trả có đạt không. */
    const until = (probe, ms = 30000) => waitUntilTrue(async () => Boolean(await probe()), ms, 60);
    await send("Page.enable");
    await send("Runtime.enable");
    await send("Page.addScriptToEvaluateOnNewDocument", {
      source: `try { localStorage.setItem('tg_newbie_guide_dismissed','1'); localStorage.setItem('tg_quality','low'); } catch (e) {}${slowFrameSource(slowFrameMs())}`,
    });

    for (const vp of VIEWPORTS) {
      if (onlyVp && vp.name !== onlyVp) continue;
      console.log(`\n=== ${vp.name} (${vp.mobile ? "cảm ứng" : "chuột"}) ===`);
      await send("Emulation.setDeviceMetricsOverride", {
        width: vp.w,
        height: vp.h,
        deviceScaleFactor: vp.dpr,
        mobile: vp.mobile,
      });
      if (vp.mobile)
        await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
      await evalJs("window.__isOldPage = true");
      await send("Page.navigate", {
        url: `http://127.0.0.1:${HTTP_PORT}/?dungeon=mock&debug=1&map=am_suong`,
      });
      const ready = await until(
        () =>
          evalJs(
            `Boolean(!window.__isOldPage && window.__getMap && window.__scene && window.__ui && !document.getElementById("ui")?.hidden)`,
          ),
        60000,
      );
      if (!ready) {
        console.log("  ✗ cảnh không sẵn sàng (cần ?debug)");
        failures++;
        continue;
      }
      await frames(10);
      await evalJs(
        `["dungeon-mock-badge", "duel-mock-badge"].forEach((id) => { const el = document.getElementById(id); if (el) el.hidden = true; })`,
      );

      // ---- dữ liệu: người chơi ở trấn, camera canh giữa, tin gửi đi bị chặn lại để đọc ----
      await evalJs(`(() => {
        const sc = window.__scene;
        window.__sent = [];
        sc.room.send = (t, m) => { window.__sent.push([t, m]); };
        const me = sc.me(), t = sc.map.townPx;
        me.x = t.x; me.y = t.y; sc.predX = me.x; sc.predY = me.y; sc.pending.length = 0; sc.hasMe = true;
        me.realm = 6; me.tier = 0; me.mp = 99999; me.maxMp = 99999; me.dead = false;
        sc.cameras.main.stopFollow(); sc.cameras.main.centerOn(me.x, me.y);
        return 1;
      })()`);
      const BOOK = `{ learned: { hoa_van_kiem: 1 }, slots: ["hoa_van_kiem", "", "", ""], cd: [0, 0, 0, 0], cdMax: [0, 0, 0, 0] }`;
      /** Dựng quái `id` cách nhân vật (dx, dy); đã có thì dời. Trả khi thực thể quái ĐÃ tới chỗ mới (cảnh đã đồng bộ), để mục tiêu tự động thấy đúng vị trí. */
      const put = async (id, dx, dy) => {
        await evalJs(`(() => {
          const sc = window.__scene, t = sc.map.townPx;
          const cur = sc.state.monsters.get(${JSON.stringify(id)});
          if (cur) { cur.x = t.x + ${dx}; cur.y = t.y + ${dy}; }
          else sc.state.monsters.set(${JSON.stringify(id)}, { kind: "lang", x: t.x + ${dx}, y: t.y + ${dy}, angle: 0, hp: 100, maxHp: 100, fx: 0, elite: 0 });
          return 1;
        })()`);
        await until(() =>
          evalJs(
            `(() => { const sc = window.__scene, t = sc.map.townPx, e = sc.monsters.get(${JSON.stringify(id)}); return !!e && Math.abs(e.tx - (t.x + ${dx})) < 0.5 && Math.abs(e.ty - (t.y + ${dy})) < 0.5; })()`,
          ),
        );
      };
      /** Xoá quái `id` khỏi state rồi chờ thực thể của nó biến mất */
      const drop = async (id) => {
        await evalJs(`window.__scene.state.monsters.delete(${JSON.stringify(id)})`);
        await until(() => evalJs(`!window.__scene.monsters.has(${JSON.stringify(id)})`));
      };
      const dropAll = () =>
        evalJs(
          `(() => { const sc = window.__scene; for (const id of [...sc.state.monsters.keys()]) sc.state.monsters.delete(id); sc.setLockedTarget(null); return 1; })()`,
        );
      const tgt = () => evalJs(`window.__scene.lockedTargetId`);
      const pinned = () => evalJs(`window.__scene.targetPinned`);
      const mode = () => evalJs(`window.__ui.getAimMode()`);
      const setMode = (m) =>
        evalJs(
          `(() => { const s = document.getElementById("set-aim-mode"); s.value = ${JSON.stringify(m)}; s.dispatchEvent(new Event("change")); return window.__ui.getAimMode(); })()`,
        );
      const VK = { Tab: 9, Escape: 27, Backquote: 192, KeyJ: 74 };
      const KEY = { Tab: "Tab", Escape: "Escape", Backquote: "`", KeyJ: "j" };
      const keyDown = (code, extra = {}) =>
        send("Input.dispatchKeyEvent", {
          type: "rawKeyDown",
          key: KEY[code],
          code,
          windowsVirtualKeyCode: VK[code],
          ...extra,
        });
      const keyUp = (code) =>
        send("Input.dispatchKeyEvent", {
          type: "keyUp",
          key: KEY[code],
          code,
          windowsVirtualKeyCode: VK[code],
        });
      /** Bấm rồi nhả phím điều khiển (Tab / Esc / `): xử lý ở sự kiện bàn phím của trang, rồi chờ vài khung để mọi cập nhật theo sau (vòng, thông báo) xong */
      const press = async (code, extra = {}) => {
        await keyDown(code, extra);
        await keyUp(code);
        await frames(3);
      };
      const attackCount = () => evalJs(`window.__sent.filter((s) => s[0] === "attack").length`);
      /** GIỮ J cho tới khi có tin đánh đầu tiên (chờ theo điều kiện, tối đa 15 s) rồi nhả; trả góc đã gửi (null nếu không có) */
      const pressJ = async () => {
        await evalJs(`window.__sent.length = 0; window.__scene.nextSlash = 0; 1`);
        await keyDown("KeyJ");
        await until(async () => (await attackCount()) > 0, 15000);
        await keyUp("KeyJ");
        await frames(2);
        return evalJs(
          `(() => { const m = window.__sent.filter((s) => s[0] === "attack").pop(); return m ? m[1].angle : null; })()`,
        );
      };
      /**
       * Theo dõi mọi lần `lockedTargetId` đổi giá trị trong `ms` ms ĐỒNG HỒ CẢNH (mỗi khung hình một mẫu, và ít nhất `minFrames` khung), trả danh sách giá trị liên tiếp khác nhau.
       * Mục tiêu tự động chọn lại mỗi ~100 ms đồng hồ cảnh nên cửa sổ tính theo đồng hồ cảnh luôn chứa đủ số lần chọn dù khung chậm. `pre` = lệnh JS chạy NGAY trước khi bắt đầu đo
       * (cùng một lượt chạy trong trang, để đồng hồ đo bắt đầu đúng lúc xảy ra biến cố, vd quái chết).
       */
      const watch = (ms, minFrames = 6, pre = "") =>
        evalJs(`new Promise((resolve) => {
          const sc = window.__scene, t0 = sc.time.now, seen = []; let n = 0;
          ${pre};
          const f = () => {
            const v = sc.lockedTargetId; n++;
            if (seen.length === 0 || seen[seen.length - 1] !== v) seen.push(v);
            if (sc.time.now - t0 >= ${ms} && n >= ${minFrames}) resolve(JSON.stringify(seen));
            else requestAnimationFrame(f);
          };
          requestAnimationFrame(f);
        })`).then((r) => JSON.parse(r));
      const barOf = (id) =>
        evalJs(
          `(() => { const e = window.__scene.targetEntity(${JSON.stringify(id)}); return Boolean(e && e.bar.visible && e.bar.commandBuffer.length); })()`,
        );
      /** Nhãn mục tiêu + thanh máu của `id` sau vài khung: chữ, có thanh không, khoảng từ đáy chữ tới mép trên thanh (px thế giới). */
      const targetLabel = async (id) => {
        await until(() => barOf(id));
        await frames(3);
        return JSON.parse(
          await evalJs(`(() => {
            const sc = window.__scene, id = ${JSON.stringify(id)}, e = sc.targetEntity(id), t = sc.targetInfo;
            const st = id.startsWith("p:") ? sc.state.players.get(id.slice(2)) : sc.state.monsters.get(id);
            const cmd = e.bar.commandBuffer; // [tô, màu, độ đục, chữ nhật, x, y, rộng, cao, ...]: y thật của thanh vừa vẽ
            return JSON.stringify({ text: t?.visible ? t.text : "", full: st.hp === st.maxHp, bar: e.bar.visible && cmd.length > 0,
              gap: Math.round((e.root.y + cmd[5] - t.y) * 10) / 10 });
          })()`),
        );
      };
      const resetAll = async () => {
        await setMode("auto");
        await dropAll();
        await evalJs(
          `(() => { const sc = window.__scene; sc.targetPinned = false; sc.nextSlash = 0; sc.onSkills(${BOOK}); window.__sent.length = 0; return 1; })()`,
        );
        await until(() => evalJs(`window.__scene.monsters.size === 0`));
        await frames(4);
      };
      /** Chờ tới khi mục tiêu hiện tại là `want` (null = không có) */
      const waitTgt = (want) => until(async () => (await tgt()) === want);

      if (!vp.mobile) {
        console.log("  [1] mặc định là Tự động: tự nhắm quái gần nhất, không cần bấm gì");
        check((await mode()) === "auto", "chế độ nhắm mặc định = auto (chưa lưu gì)");
        await put("a", 150, 0);
        await put("b", 300, 0);
        await waitTgt("a");
        check((await tgt()) === "a", `mục tiêu tự động = quái gần nhất a (${await tgt()})`);
        await until(() => evalJs(`window.__scene.targetRing?.visible === true`));
        check(await evalJs(`window.__scene.targetRing?.visible === true`), "vòng dưới chân hiện");
        // mục 124: nhãn chỉ có TÊN; máu xem ở thanh, hiện cả khi đầy; nhãn không đè thanh
        const label = await targetLabel("a");
        check(
          label.text !== "" && !/%|·/.test(label.text) && label.full,
          `nhãn trên vòng chỉ ghi tên: "${label.text}" (quái đầy máu)`,
        );
        check(label.bar, "quái đang nhắm có thanh máu dù đầy máu");
        check(label.gap >= 0, `nhãn nằm trên thanh máu, cách ${label.gap} px`);
        check(!(await barOf("b")), "quái đầy máu KHÔNG bị nhắm thì vẫn ẩn thanh");

        console.log(
          "  [2] chống nhảy: con kia chỉ nhỉnh hơn chút thì KHÔNG đổi, hơn rõ rệt thì đổi",
        );
        await put("b", 140, 0); // a = 150, b = 140: hơn 10 px < 24
        let seen = await watch(600);
        check(seen.length === 1 && seen[0] === "a", `b hơn 10 px: giữ a (${JSON.stringify(seen)})`);
        await put("b", 60, 0); // hơn 90 px
        seen = await watch(500);
        check(seen[seen.length - 1] === "b", `b hơn 90 px: đổi sang b (${JSON.stringify(seen)})`);

        console.log("  [3] hai quái đi qua lại sát nhau (±10 px): vòng KHÔNG nhấp nháy");
        await dropAll();
        await put("a", 200, 0);
        await put("b", 200, 20);
        await until(async () => (await tgt()) !== null);
        await frames(6);
        // 3 giây ĐỒNG HỒ CẢNH, MỖI KHUNG dời hai quái (a: 200 + w, b: 200 - w, w = 10 sin(t / 160) px, chu kỳ ~1 s như bản cũ) rồi đọc mục tiêu: không phụ thuộc tốc độ khung
        const osc = await evalJs(`new Promise((resolve) => {
          const sc = window.__scene, t = sc.map.townPx, t0 = sc.time.now, first = sc.lockedTargetId;
          let last = first, n = 0; const changes = [];
          const f = () => {
            const el = sc.time.now - t0, w = 10 * Math.sin(el / 160);
            const a = sc.state.monsters.get("a"), b = sc.state.monsters.get("b");
            a.x = t.x + 200 + w; b.x = t.x + 200 - w; n++;
            const v = sc.lockedTargetId;
            if (v !== last) { changes.push(v); last = v; }
            if (el >= 3000 && n >= 10) resolve(JSON.stringify({ first, changes, n })); else requestAnimationFrame(f);
          };
          requestAnimationFrame(f);
        })`).then((r) => JSON.parse(r));
        check(
          osc.first !== null && osc.changes.length === 0,
          `3 giây dao động (${osc.n} khung): ${osc.changes.length} lần đổi mục tiêu (cần 0)`,
        );

        console.log("  [4] mục tiêu chết / mất: chọn lại NGAY con còn lại");
        await dropAll();
        await put("a", 100, 0);
        await put("b", 250, 0);
        await waitTgt("a");
        check((await tgt()) === "a", "đang nhắm a");
        // quái a chết RỒI đo trong CÙNG một lượt trong trang: cửa sổ 400 ms đồng hồ cảnh bắt đầu đúng lúc a biến mất (nếu chờ a biến mất xong mới đo thì tự động đã kịp chọn b trước khi đo)
        seen = await watch(400, 6, `sc.state.monsters.delete("a")`);
        check(
          seen[seen.length - 1] === "b",
          `a chết: sang b trong 400 ms (${JSON.stringify(seen)})`,
        );
        await drop("b");
        await waitTgt(null);
        check((await tgt()) === null, "hết quái: không còn mục tiêu, vòng ẩn");
        await until(() => evalJs(`window.__scene.targetRing?.visible !== true`));
        check(await evalJs(`window.__scene.targetRing?.visible !== true`), "vòng đã ẩn");

        console.log("  [5] Tab chọn tay TẠM THỜI trong chế độ Tự động; Esc quay lại tự động");
        await dropAll();
        await put("a", 100, 0);
        await put("b", 200, 0);
        await waitTgt("a");
        check((await tgt()) === "a", "tự động: a");
        await press("Tab");
        check(
          (await tgt()) === "b" && (await pinned()) === true,
          `Tab: chọn tay b, đang ghim (${await tgt()}, ghim=${await pinned()})`,
        );
        await put("a", 30, 0); // a sát người nhưng b đã được chọn tay
        seen = await watch(700);
        check(
          seen.length === 1 && seen[0] === "b",
          `đã ghim b: a lại gần cũng không giành (${JSON.stringify(seen)})`,
        );
        await press("Escape");
        await until(async () => (await pinned()) === false && (await tgt()) === "a");
        check(
          (await pinned()) === false && (await tgt()) === "a",
          `Esc: bỏ ghim, quay lại tự động -> a (${await tgt()}, ghim=${await pinned()})`,
        );
        await press("Escape");
        seen = await watch(300); // phủ định: Esc khi không ghim không làm mất mục tiêu tự động
        check(
          seen.length === 1 && seen[0] === "a",
          `Esc lần nữa (không ghim): giữ mục tiêu tự động (${JSON.stringify(seen)})`,
        );
        await press("Tab");
        check((await pinned()) === true, "Tab lại: ghim");
        await drop("b");
        await until(async () => (await pinned()) === false && (await tgt()) === "a");
        check(
          (await pinned()) === false && (await tgt()) === "a",
          "mục tiêu ghim chết: quay lại tự động",
        );

        console.log("  [6] J không chuột: đánh theo mục tiêu tự động ngay cả khi chưa bấm Tab");
        await dropAll();
        await put("a", 0, 150); // phía NAM (góc ~ +pi/2)
        await waitTgt("a");
        const aJ = await pressJ();
        check(
          aJ !== null && Math.abs(aJ - Math.PI / 2) < 0.3,
          `J -> ${aJ === null ? "không gửi" : aJ.toFixed(2)} rad (về quái phía nam, cần ${(Math.PI / 2).toFixed(2)})`,
        );

        console.log("  [7] Thủ công: không tự chọn; Tab khoá gần nhất; Esc bỏ khoá");
        await resetAll();
        check((await setMode("manual")) === "manual", "đổi sang Thủ công qua Cài đặt");
        await put("a", 100, 0);
        await put("b", 200, 0);
        seen = await watch(600);
        check(
          seen.length === 1 && seen[0] === null,
          `Thủ công: có quái mà không tự khoá (${JSON.stringify(seen)})`,
        );
        await press("Tab");
        await waitTgt("a");
        check((await tgt()) === "a", `Tab: khoá con gần nhất (${await tgt()})`);
        await put("b", 20, 0); // gần hơn hẳn nhưng khoá tay phải giữ
        seen = await watch(500);
        check(
          seen.length === 1 && seen[0] === "a",
          `khoá tay: con khác lại gần cũng không đổi (${JSON.stringify(seen)})`,
        );
        await press("Escape");
        check((await tgt()) === null, "Esc: bỏ khoá");
        seen = await watch(400); // phủ định: Thủ công không tự chọn lại sau khi bỏ khoá
        check(
          seen.length === 1 && seen[0] === null,
          `Thủ công: bỏ khoá xong không tự chọn lại (${JSON.stringify(seen)})`,
        );
        await pressJ();
        check((await tgt()) !== null, "Thủ công: bấm J thì tự khoá quái gần nhất (như cũ)");

        console.log("  [8] phím tắt ` đổi chế độ, có thông báo; lưu theo thiết bị");
        await resetAll();
        await press("Backquote");
        check((await mode()) === "manual", "bấm ` : sang Thủ công");
        await until(async () =>
          (
            await evalJs(`[...document.querySelectorAll("#toast p")].map((p) => p.textContent)`)
          ).some((t) => t.includes("Chế độ nhắm") && t.includes("Thủ công")),
        );
        const toastsM = await evalJs(
          `[...document.querySelectorAll("#toast p")].map((p) => p.textContent)`,
        );
        check(
          toastsM.some((t) => t.includes("Chế độ nhắm") && t.includes("Thủ công")),
          `thông báo: ${JSON.stringify(toastsM)}`,
        );
        check(
          (await evalJs(`localStorage.getItem("tg_aim_mode")`)) === "manual",
          "đã lưu theo thiết bị (tg_aim_mode)",
        );
        check(
          (await evalJs(`document.getElementById("set-aim-mode").value`)) === "manual",
          "ô chọn trong Cài đặt đồng bộ",
        );
        await press("Backquote");
        check((await mode()) === "auto", "bấm ` lần nữa: về Tự động");

        console.log("  [9] đổi chế độ giữa chừng: Tự động -> Thủ công giữ nguyên mục tiêu đang có");
        await resetAll();
        await put("a", 100, 0);
        await waitTgt("a");
        check((await tgt()) === "a", "tự động: a");
        await setMode("manual");
        seen = await watch(300); // đổi chế độ giữa chừng giữ nguyên mục tiêu đang có, không nhả
        check(
          seen.length === 1 && seen[0] === "a" && (await pinned()) === false,
          `sang Thủ công: vẫn khoá a (${JSON.stringify(seen)})`,
        );

        console.log("  [10] PK thách đấu: chỉ nhắm ĐỐI THỦ");
        await resetAll();
        await put("a", 60, 0); // quái sát người: không được chọn trong trận
        await evalJs(`(() => {
          const sc = window.__scene, me = sc.state.players.get(sc.sid);
          const opp = Object.assign({}, me, { name: "Dau Si Ha", x: me.x - 140, y: me.y, px: me.x - 140, py: me.y, hp: 50, maxHp: 100, dead: false });
          sc.state.players.set("opp1", opp);
          window.__ui.onDuelState({ phase: "fight", opponent: "Dau Si Ha", startsInMs: 0, endsInMs: 100000 });
          return 1;
        })()`);
        await until(
          async () => (await evalJs(`window.__ui.isDuelActive()`)) && (await tgt()) === "p:opp1",
        );
        check(await evalJs(`window.__ui.isDuelActive()`), "đang trong trận (HUD quyết đấu hiện)");
        check(
          (await tgt()) === "p:opp1",
          `mục tiêu = đối thủ, không phải quái sát người (${await tgt()})`,
        );
        await until(async () =>
          /Dau Si Ha/.test(await evalJs(`window.__scene.targetInfo?.text ?? ""`)),
        );
        const infoP = await evalJs(`window.__scene.targetInfo?.text ?? ""`);
        check(infoP === "Dau Si Ha", `nhãn đối thủ chỉ ghi tên: "${infoP}"`);
        await evalJs(`(() => { window.__scene.state.players.get("opp1").hp = 100; return 1; })()`);
        const oppo = await targetLabel("p:opp1");
        check(
          oppo.full && oppo.bar && oppo.gap >= 0,
          `đối thủ đầy máu vẫn có thanh, nhãn không đè thanh (cách ${oppo.gap} px)`,
        );
        const aP = await pressJ();
        check(
          aP !== null && Math.abs(Math.abs(aP) - Math.PI) < 0.3,
          `J trong trận -> ${aP === null ? "không gửi" : aP.toFixed(2)} rad (về đối thủ phía tây)`,
        );
        await evalJs(`document.getElementById("duel-hud").hidden = true`);
        await waitTgt("a");
        check((await tgt()) === "a", `hết trận: nhả đối thủ, quay về quái (${await tgt()})`);
      } else {
        console.log("  [11] cảm ứng: nút Mục tiêu chọn tay tạm thời trong chế độ Tự động");
        await resetAll();
        await put("a", 100, 0);
        await put("b", 200, 0);
        await waitTgt("a");
        check((await tgt()) === "a", "tự động: a");
        const bc = await evalJs(
          `(() => { const e = document.getElementById("btn-target"); const r = e.getBoundingClientRect(); const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { x: r.left + r.width / 2, y: r.top + r.height / 2, ok: !!top && (top === e || e.contains(top)), w: r.width, h: r.height }; })()`,
        );
        check(
          bc.ok && bc.w >= 44 && bc.h >= 44,
          `nút Mục tiêu bấm được (${Math.round(bc.w)}x${Math.round(bc.h)})`,
        );
        await send("Input.dispatchTouchEvent", {
          type: "touchStart",
          touchPoints: [{ x: bc.x, y: bc.y }],
        });
        await send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
        await until(async () => (await tgt()) === "b" && (await pinned()) === true);
        check(
          (await tgt()) === "b" && (await pinned()) === true,
          `chạm: chọn tay b, ghim (${await tgt()}, ghim=${await pinned()})`,
        );
        await evalJs(`window.__scene.runAction("target.next")`);
        await until(async () => (await tgt()) === "a" && (await pinned()) === true);
        check(
          (await tgt()) === "a" && (await pinned()) === true,
          "chạm lần nữa: xoay vòng về a (vẫn chọn tay)",
        );
        await drop("b");
        await frames(3);
        await evalJs(`window.__scene.runAction("target.next")`);
        await until(async () => (await pinned()) === false && (await tgt()) === "a");
        check(
          (await pinned()) === false && (await tgt()) === "a",
          "chỉ còn đúng con đang chọn: Tab bỏ ghim, quay lại tự động",
        );
      }
    }
  } finally {
    await launched?.close();
    server.close();
  }
  console.log(failures === 0 ? "\nTẤT CẢ ĐẠT" : `\n${failures} LỖI`);
  process.exit(failures === 0 ? 0 : 1);
}

if (process.argv[1] === __filename) {
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
