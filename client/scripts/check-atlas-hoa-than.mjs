/* global console, Buffer */
/**
 * Kiểm ATLAS HÓA THẦN (gói tải theo nhu cầu `atlas:hoa_than`, `client/src/gfx/atlas-overlay.ts`, `WorldScene.wantMonsterPack`) trong Chrome THẬT, chế độ mock (không cần máy chủ / Vite),
 * qua ĐƯỜNG TẢI THẬT của gói (manifest -> tải hai tệp -> URL có băm -> nạp texture -> dựng lại hoạt ảnh -> đổi sprite đang sống).
 *
 *   npm run build -w client && node client/scripts/check-atlas-hoa-than.mjs [--slow-frame <ms>]
 *
 * Năm ca (máy chủ tĩnh của script phục vụ `client/dist`, chỉ đổi cách trả gói theo `packMode`):
 *   1. bản đồ Hóa Thần (`?map=lang_hoang`) + gói tải OK: gói được xin NGAY khi vào bản đồ (chưa có quái nào), quái thuộc gói (Lang Vương, Thiên Lang Vương) dùng khung RIÊNG
 *      (texture `atlas-hoa-than`, đúng cỡ 64x58 / 88x80, hoạt ảnh dựng từ khung riêng), quái ngoài gói (Hàn Lang) vẫn ở atlas chính;
 *   2. bản đồ thường (`?map=am_suong`): KHÔNG xin gói khi chưa có quái thuộc gói (tải lười); quái thuộc gói xuất hiện thì xin gói rồi đổi sang khung riêng;
 *   2b. bản đồ thường: quái Luyện Hư (Triều Khư) xin gói RIÊNG `atlas:luyen_hu`, không kéo gói Hóa Thần / Hợp Thể;
 *   2c. bản đồ thường: quái Hạt tộc (U Hồn Điện, 8 loài) xin gói thứ ba RIÊNG `atlas:hop_the`, không kéo gói Hóa Thần / Luyện Hư;
 *   3. không có gói (manifest 404): quái giữ khung BÍ DANH ở atlas chính (hiện đủ, không ô trống), không texture gói;
 *   4. tệp gói lỗi (atlas.png 404): như ca 3, không treo;
 *   5. gói về MUỘN (máy chủ giữ atlas.png): quái hiện bằng khung bí danh TRƯỚC, thả phản hồi thì sprite đổi sang khung riêng và hoạt ảnh phát lại từ khung riêng.
 *   6. gỡ theo bản đồ: sang bản đồ dùng chung gói thì giữ, sang bản đồ không cần thì texture mất và hoạt ảnh về atlas chính, quái thuộc gói sinh sau đó xin lại được; rời bản đồ lúc gói
 *      còn đang tải thì gói không nằm lại, quay về vẫn tải được.
 * `--shots <thư mục>`: lưu ảnh ba quái (Thiên Lang Vương, Lang Vương, Hàn Lang) ở ca 1 và ảnh Lang Vương bằng khung bí danh ở ca 3, để so trước / sau.
 * Chờ THEO ĐIỀU KIỆN (không `sleep` cố định): máy chủ giả ghi lại từng yêu cầu để biết khi nào client đã thử xong. Hồ sơ Chrome được xoá (Service Worker, Cache Storage, bộ nhớ đệm HTTP)
 * trước MỖI ca vì Service Worker lưu tệp gói có `?v=` kiểu cache-first (ca sau sẽ lấy bản đã lưu của ca trước). `--slow-frame <ms>` (hoặc `TG_SLOW_FRAME_MS`): giả lập runner khung chậm.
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
const PACK_DIR = "/packs/atlas-hoa_than/";
const POOL_KEY = "atlas-hoa-than";
/** Gói quái Luyện Hư (Triều Khư, chương 7): gói RIÊNG, không lẫn với gói Hóa Thần (`gfx/atlas-overlay.ts`, bảng `MONSTER_ATLAS_PACKS`). */
const LUYEN_HU_DIR = "/packs/atlas-luyen_hu/";
const LUYEN_HU_KEY = "atlas-luyen-hu";
/** Loài của gói Luyện Hư và cỡ khung đi, đọc từ `atlas.json` THẬT của bản dựng. */
function luyenHuKinds() {
  const j = JSON.parse(fs.readFileSync(path.join(DIST, "packs/atlas-luyen_hu/atlas.json"), "utf8"));
  return Object.entries(j.frames)
    .map(([name, f]) => [/^mon-([a-z_]+)-0$/.exec(name)?.[1], f.frame])
    .filter(([kind]) => kind)
    .map(([kind, f]) => ({ kind, w: f.w, h: f.h }));
}
/** Gói quái Hạt tộc Hợp Thể (U Hồn Điện, chương 8): gói thứ ba, cũng RIÊNG (bảng `MONSTER_ATLAS_PACKS`). */
const HOP_THE_DIR = "/packs/atlas-hop_the/";
const HOP_THE_KEY = "atlas-hop-the";
/** Loài của gói Hợp Thể và cỡ khung đi, đọc từ `atlas.json` THẬT của bản dựng. */
function hopTheKinds() {
  const j = JSON.parse(fs.readFileSync(path.join(DIST, "packs/atlas-hop_the/atlas.json"), "utf8"));
  return Object.entries(j.frames)
    .map(([name, f]) => [/^mon-([a-z_]+)-0$/.exec(name)?.[1], f.frame])
    .filter(([kind]) => kind)
    .map(([kind, f]) => ({ kind, w: f.w, h: f.h }));
}
/** Gói quái Đại Thừa (Kiếm Trạch, chương 9, #1701 / #1717): gói thứ tư, cũng RIÊNG (bảng `MONSTER_ATLAS_PACKS`). */
const DAI_THUA_DIR = "/packs/atlas-dai_thua/";
const DAI_THUA_KEY = "atlas-dai-thua";
/** Gói quái Độ Kiếp (Thiên Môn Hạ, chương 10, #1703 lát 10-A1): gói thứ NĂM, cũng RIÊNG. */
const DO_KIEP_DIR = "/packs/atlas-do_kiep/";
const DO_KIEP_KEY = "atlas-do-kiep";
/** Loài của gói Đại Thừa và cỡ khung đi, đọc từ `atlas.json` THẬT của bản dựng. */
function daiThuaKinds() {
  const j = JSON.parse(fs.readFileSync(path.join(DIST, "packs/atlas-dai_thua/atlas.json"), "utf8"));
  return Object.entries(j.frames)
    .map(([name, f]) => [/^mon-([a-z_]+)-0$/.exec(name)?.[1], f.frame])
    .filter(([kind]) => kind)
    .map(([kind, f]) => ({ kind, w: f.w, h: f.h }));
}
/** Loài của gói Độ Kiếp và cỡ khung đi, đọc từ `atlas.json` THẬT của bản dựng. */
function doKiepKinds() {
  const j = JSON.parse(fs.readFileSync(path.join(DIST, "packs/atlas-do_kiep/atlas.json"), "utf8"));
  return Object.entries(j.frames)
    .map(([name, f]) => [/^mon-([a-z_]+)-0$/.exec(name)?.[1], f.frame])
    .filter(([kind]) => kind)
    .map(([kind, f]) => ({ kind, w: f.w, h: f.h }));
}
/** Mọi loài trong gói và cỡ khung đi, đọc từ `atlas.json` THẬT của bản dựng (không chép tay): `[{ kind, w, h }]`. */
function packKinds() {
  const j = JSON.parse(fs.readFileSync(path.join(DIST, "packs/atlas-hoa_than/atlas.json"), "utf8"));
  return Object.entries(j.frames)
    .map(([name, f]) => [/^mon-([a-z_]+)-0$/.exec(name)?.[1], f.frame])
    .filter(([kind]) => kind)
    .map(([kind, f]) => ({ kind, w: f.w, h: f.h }));
}

async function main() {
  const shotsArg = process.argv.indexOf("--shots");
  const shotsDir = shotsArg >= 0 ? path.resolve(process.argv[shotsArg + 1]) : null;
  if (!fs.existsSync(path.join(DIST, "packs/atlas-hoa_than/atlas.png")))
    throw new Error(
      "Chưa có client/dist/packs/atlas-hoa_than: chạy `npm run build -w client` trước (và `npm run build:packs -w client` nếu quên sinh manifest).",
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
  // `packMode`: "ok" (gói thật của bản dựng), "none" (manifest 404), "badfile" (atlas.png 404), "slow" (giữ atlas.png tới khi script thả).
  // `packReqs`: mọi yêu cầu tới tệp của gói; `held`: phản hồi atlas.png đang GIỮ ở ca "slow" (chỉ giữ yêu cầu ĐẦU).
  const state = {
    packMode: "ok",
    manifestReq: 0,
    packReqs: [],
    luyenReqs: [],
    hopReqs: [],
    daiReqs: [],
    doReqs: [],
    held: null,
    slowSeen: false,
  };
  const releaseSlow = () => {
    const h = state.held;
    state.held = null;
    h?.();
  };
  const server = http.createServer((req, res) => {
    const urlPath = req.url.split("?")[0];
    if (urlPath === "/packs/manifest.json") {
      state.manifestReq++;
      if (state.packMode === "none") {
        // 404 RÕ RÀNG: bản dựng đã có `dist/packs/manifest.json` thật, để rơi xuống tệp tĩnh thì client nhận manifest thật (ca "không có gói" thành vô nghĩa)
        res.writeHead(404);
        res.end();
        return;
      }
    }
    if (urlPath.startsWith(LUYEN_HU_DIR)) state.luyenReqs.push(req.url);
    if (urlPath.startsWith(HOP_THE_DIR)) state.hopReqs.push(req.url);
    if (urlPath.startsWith(DAI_THUA_DIR)) state.daiReqs.push(req.url);
    if (urlPath.startsWith(DO_KIEP_DIR)) state.doReqs.push(req.url);
    if (urlPath.startsWith(PACK_DIR)) {
      state.packReqs.push(req.url);
      if (urlPath === `${PACK_DIR}atlas.png`) {
        if (state.packMode === "badfile") {
          res.writeHead(404);
          res.end();
          return;
        }
        if (state.packMode === "slow" && !state.slowSeen) {
          state.slowSeen = true;
          const filePath = path.join(DIST, urlPath);
          state.held = () => {
            res.writeHead(200, { "Content-Type": "image/png", "Cache-Control": "no-store" });
            res.end(fs.readFileSync(filePath));
          };
          return;
        }
      }
    }
    // Đường dẫn lạ trả index.html (text/html): đúng ca máy chủ tĩnh không có /packs/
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
  /** Đuôi console (cảnh báo / lỗi) của trang: chỉ để chẩn đoán khi kiểm đỏ. */
  const consoleTail = [];
  const check = (ok, msg) => {
    console.log(`  ${ok ? "✓" : "✗"} ${msg}`);
    if (!ok) failures++;
  };
  try {
    launched = await launchChrome({ name: "atlas-hoa-than", extraArgs: [] });
    const ws = new WebSocket(launched.page.webSocketDebuggerUrl);
    await new Promise((res, rej) => {
      ws.onopen = res;
      ws.onerror = rej;
    });
    let nextId = 1;
    const pending = new Map();
    const pageErrors = [];
    ws.onmessage = (e) => {
      const msg = JSON.parse(e.data);
      if (msg.method === "Runtime.exceptionThrown")
        pageErrors.push(JSON.stringify(msg.params).slice(0, 300));
      if (
        msg.method === "Runtime.consoleAPICalled" &&
        ["warning", "error"].includes(msg.params.type)
      ) {
        consoleTail.push(
          msg.params.args
            .map((a) => a.value ?? a.description ?? "")
            .join(" ")
            .slice(0, 160),
        );
        if (consoleTail.length > 8) consoleTail.shift();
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
      if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails));
      return r.result?.result?.value;
    };
    /** Chờ `n` khung hình của trang (rAF liên tiếp): ở khung chậm mỗi khung dài hơn nên chờ tự co giãn theo. */
    const frames = (n) =>
      evalJs(
        `new Promise((r) => { let k = ${n}; const f = () => (--k <= 0 ? r(1) : requestAnimationFrame(f)); requestAnimationFrame(f); })`,
      );
    await send("Page.enable");
    await send("Runtime.enable");
    await send("Network.enable");
    await send("Page.addScriptToEvaluateOnNewDocument", {
      source: `try { localStorage.setItem('tg_newbie_guide_dismissed','1'); localStorage.setItem('tg_quality','low'); } catch (e) {}${slowFrameSource(slowFrameMs())}`,
    });
    await send("Emulation.setDeviceMetricsOverride", {
      width: 1280,
      height: 720,
      deviceScaleFactor: 1,
      mobile: false,
    });
    /** Chụp vùng giữa màn hình (camera đặt đúng chỗ các quái đứng) phóng 2x vào `--shots`. */
    const shot = async (name) => {
      await frames(8);
      const r = await send("Page.captureScreenshot", {
        format: "png",
        clip: { x: 640 - 280, y: 360 - 150, width: 560, height: 300, scale: 2 },
      });
      fs.mkdirSync(shotsDir, { recursive: true });
      fs.writeFileSync(path.join(shotsDir, name), Buffer.from(r.result.data, "base64"));
    };
    const untilTrue = (fn, ms = 20000) => waitUntilTrue(async () => fn(), ms, 50);
    const untilJs = (expr, ms = 20000) =>
      waitUntilTrue(async () => Boolean(await evalJs(expr)), ms, 50);

    /** Mở trang mock ở bản đồ `mapId` với chế độ gói `mode`, từ hồ sơ SẠCH; trả về khi cảnh sẵn sàng. */
    const loadPage = async (mapId, mode) => {
      releaseSlow();
      await send("Page.navigate", { url: "about:blank" });
      await send("Network.clearBrowserCache");
      await send("Storage.clearDataForOrigin", {
        origin: `http://127.0.0.1:${HTTP_PORT}`,
        storageTypes: "all",
      });
      state.packMode = mode;
      state.manifestReq = 0;
      state.packReqs.length = 0;
      state.luyenReqs.length = 0;
      state.hopReqs.length = 0;
      state.daiReqs.length = 0;
      state.doReqs.length = 0;
      state.slowSeen = false;
      await evalJs("window.__isOldPage = true");
      await send("Page.navigate", {
        url: `http://127.0.0.1:${HTTP_PORT}/?dungeon=mock&debug=1&map=${mapId}`,
      });
      const ready = await untilJs(
        `Boolean(!window.__isOldPage && window.__scene?.me?.() && window.__ui && window.__craftData && !document.getElementById("ui")?.hidden)`,
        45000,
      );
      if (!ready) return false;
      await frames(5);
      await evalJs(
        `["dungeon-mock-badge", "duel-mock-badge"].forEach((id) => { const el = document.getElementById(id); if (el) el.hidden = true; })`,
      );
      await evalJs(`(() => {
        const sc = window.__scene;
        sc.room.send = () => {};
        // Chế độ giả lập KHÔNG chạy đối chiếu: predX / predY có thể còn (0, 0) ở khung đầu nên đặt chính xác giữa quảng trường rồi canh camera (quái sinh quanh điểm này,
        // nằm ngoài tầm camera thì bị ẩn: lỗi đỏ giả hiếm ở ma trận một lõi).
        const t = sc.map.townPx, me = sc.me();
        me.x = t.x; me.y = t.y; sc.predX = t.x; sc.predY = t.y; sc.pending.length = 0; sc.hasMe = true;
        sc.cameras.main.stopFollow(); sc.cameras.main.centerOn(t.x, t.y);
        window.__start = { x: t.x, y: t.y };
        return 1;
      })()`);
      return true;
    };
    const spawn = (id, kind, dx, dy = 0) =>
      evalJs(
        `(() => { const sc = window.__scene; sc.state.monsters.set(${JSON.stringify(id)}, { kind: ${JSON.stringify(kind)}, x: window.__start.x + ${dx}, y: window.__start.y + ${dy}, hp: 4000, maxHp: 4000, angle: 0, fx: 0, elite: 0 }); return 1; })()`,
      );
    /** Số đo sprite của quái `id`: texture, khung, cỡ khung, hiện không, khoá hoạt ảnh + khoá texture của khung đầu hoạt ảnh đang phát. */
    const sprite = (id) =>
      evalJs(`(() => {
        const e = window.__scene.monsters.get(${JSON.stringify(id)});
        if (!e) return null;
        const s = e.sprite;
        const a = s.anims && s.anims.currentAnim;
        return {
          key: s.texture.key, frame: s.frame.name, w: s.frame.cutWidth, h: s.frame.cutHeight,
          visible: s.visible && s.alpha > 0 && e.root.visible,
          anim: a ? a.key : null, animTex: a ? a.frames[0].textureKey : null, playing: s.anims ? s.anims.isPlaying : false,
        };
      })()`);
    /** Sinh MỌI loài trong gói thành hàng (hai hàng) quanh điểm đứng, rồi kiểm từng sprite: khung riêng ở atlas Hóa Thần, đúng cỡ, hiện. */
    const checkAllKinds = async (prefix) => {
      const kinds = packKinds();
      for (const [i, { kind }] of kinds.entries())
        await spawn(`${prefix}${kind}`, kind, ((i % 5) - 2) * 62, Math.floor(i / 5) * 70 - 35);
      check(
        await untilJs(
          `(() => { const m = window.__scene.monsters; return ${JSON.stringify(kinds.map((k) => prefix + k.kind))}.every((k) => m.has(k)); })()`,
        ),
        `${kinds.length} loài trong gói đã có sprite`,
      );
      await settled(kinds.map((k) => prefix + k.kind));
      const bad = [];
      for (const { kind, w, h } of kinds) {
        const sp = await sprite(`${prefix}${kind}`);
        if (!(sp?.key === POOL_KEY && sp.w === w && sp.h === h && sp.visible))
          bad.push(`${kind}: ${JSON.stringify(sp)} (cần ${w}x${h})`);
      }
      check(
        bad.length === 0,
        `mọi loài trong gói dùng khung riêng đúng cỡ, hiện: ${bad.join("; ")}`,
      );
    };
    /**
     * Chờ các sprite `ids` ỔN ĐỊNH: đã có hoạt ảnh đang phát và đang hiện. Sprite vừa tạo (`monsters.has`) chưa chắc đã qua lần cập nhật đầu (khung chậm: `visible` còn false, chưa có
     * hoạt ảnh) nên đo ngay sẽ đỏ giả. Gói vừa về thì texture đổi ngay, còn hoạt ảnh mới phát ở lần cập nhật kế (quái xa cập nhật thưa): chờ cả hai cùng một texture. Trước khi có hàm này từng đỏ giả (ma trận `--slow-frame 25`: 3 / 3 lượt đỏ ở chỗ này trước khi thêm hàm chờ này).
     */
    const settled = (ids) =>
      untilJs(
        `(() => { const m = window.__scene.monsters; return ${JSON.stringify(ids)}.every((k) => { const e = m.get(k); return Boolean(e && e.sprite.visible && e.sprite.alpha > 0 && e.root.visible && e.sprite.anims.currentAnim && e.sprite.anims.currentAnim.frames[0].textureKey === e.sprite.texture.key); }); })()`,
      );
    const packTex = () => evalJs(`window.__scene.textures.exists(${JSON.stringify(POOL_KEY)})`);
    const animTex = (key) =>
      evalJs(
        `(() => { const a = window.__scene.anims.get(${JSON.stringify(key)}); return a ? a.frames[0].textureKey : null; })()`,
      );

    // ---- 1. bản đồ Hóa Thần + gói OK ----
    console.log("\n=== 1. bản đồ Hóa Thần, gói tải OK ===");
    if (!(await loadPage("lang_hoang", "ok"))) {
      check(false, "cảnh không sẵn sàng (cần ?debug)");
    } else {
      check(
        await untilTrue(async () => (await packTex()) === true),
        "vào bản đồ Hóa Thần là xin gói: texture atlas-hoa-than có mặt khi CHƯA có quái nào",
      );
      check(
        state.packReqs.some((u) => u.startsWith(`${PACK_DIR}atlas.json?v=`)) &&
          state.packReqs.some((u) => u.startsWith(`${PACK_DIR}atlas.png?v=`)) &&
          state.packReqs.every((u) => /\?v=[0-9a-f]{12}$/.test(u)),
        `hai tệp gói tải bằng URL có băm (${state.packReqs.length} yêu cầu tới máy chủ)`,
      );
      check(
        // texture có mặt TRƯỚC lúc bộ nạp báo xong và dựng lại hoạt ảnh: chờ, không đọc ngay
        await untilTrue(
          async () =>
            (await animTex("mon-lang_vuong-move")) === POOL_KEY &&
            (await animTex("mon-thien_lang_vuong-die")) === POOL_KEY,
        ),
        "hoạt ảnh của loài trong gói đã dựng lại từ khung RIÊNG (đi, gục)",
      );
      check(
        (await animTex("mon-han_lang-move")) === "atlas",
        "hoạt ảnh loài ngoài gói (Hàn Lang) vẫn ở atlas chính",
      );
      await spawn("a1", "thien_lang_vuong", 80);
      await spawn("a2", "lang_vuong", -80);
      await spawn("a3", "han_lang", 0);
      check(
        await untilJs(
          `(() => { const m = window.__scene.monsters; return ["a1", "a2", "a3"].every((k) => m.has(k)); })()`,
        ),
        "cả ba quái đã có sprite",
      );
      await settled(["a1", "a2", "a3"]);
      const a1 = await sprite("a1");
      const a2 = await sprite("a2");
      const a3 = await sprite("a3");
      check(
        a1?.key === POOL_KEY && a1.w === 88 && a1.h === 80 && a1.visible,
        `Thiên Lang Vương: khung riêng 88x80 ở atlas Hóa Thần, hiện (${JSON.stringify(a1)})`,
      );
      check(
        a2?.key === POOL_KEY && a2.w === 64 && a2.h === 58 && a2.visible,
        `Lang Vương: khung riêng 64x58 ở atlas Hóa Thần, hiện (${JSON.stringify(a2)})`,
      );
      check(
        a3?.key === "atlas" && a3.w === 48 && a3.h === 44 && a3.visible,
        `Hàn Lang (ngoài gói): vẫn khung 48x44 của atlas chính (${JSON.stringify(a3)})`,
      );
      check(
        await untilJs(
          `(() => { const e = window.__scene.monsters.get("a1"); const a = e.sprite.anims.currentAnim; return Boolean(a && a.frames[0].textureKey === ${JSON.stringify(POOL_KEY)} && e.sprite.anims.isPlaying); })()`,
        ),
        "hoạt ảnh đang phát của Thiên Lang Vương lấy khung từ atlas Hóa Thần",
      );
      if (shotsDir) await shot("lang-hoang-co-goi.png");
      // MỌI loài trong gói (cả quái Uy Vân Kinh): sprite lấy khung riêng đúng cỡ trong `atlas.json`
      await checkAllKinds("a_");
      check(state.manifestReq === 1, `manifest tải đúng MỘT lần (${state.manifestReq})`);
      check(
        pageErrors.length === 0,
        `không có lỗi chưa bắt trong trang (${pageErrors.join(" | ")})`,
      );
    }

    // ---- 6. gỡ gói theo bản đồ (bộ nhớ hình không cộng dồn mọi bản đồ đã qua) ----
    console.log("\n=== 6. đổi bản đồ: gỡ gói không còn cần ===");
    /** Sang bản đồ `id` bằng đúng `changeMap` của game; phòng mới chưa có quái. */
    const sangBanDo = (id) =>
      evalJs(
        `(() => { const sc = window.__scene; sc.state.monsters.clear(); sc.changeMap(sc.room, window.__getMap(${JSON.stringify(id)})); return 1; })()`,
      );
    if (!(await loadPage("lang_hoang", "ok"))) {
      check(false, "cảnh không sẵn sàng");
    } else {
      await untilTrue(packTex);
      await spawn("g1", "lang_vuong", 80);
      await untilJs(`window.__scene.monsters.has("g1")`);
      await settled(["g1"]);
      await evalJs("window.__scene.releaseMonsterPacks()");
      check(await packTex(), "bản đồ còn khai gói: không gỡ");
      await sangBanDo("uy_van");
      await frames(5);
      check(await packTex(), "sang Uy Vân Kinh (dùng chung gói): giữ nguyên texture");
      await sangBanDo("am_suong");
      check((await packTex()) === false, "sang Âm Sương: texture gói đã gỡ");
      check(
        (await animTex("mon-lang_vuong-move")) === "atlas" &&
          (await animTex("mon-thien_lang_vuong-die")) === "atlas",
        "hoạt ảnh các loài trong gói trỏ về atlas chính, không còn trỏ vào texture đã gỡ",
      );
      await frames(20);
      await spawn("g2", "lang_vuong", -80);
      check(
        await untilJs(
          `(() => { const e = window.__scene.monsters.get("g2"); const a = e && e.sprite.anims.currentAnim; return Boolean(a && e.sprite.texture.key === ${JSON.stringify(POOL_KEY)} && a.frames[0].textureKey === ${JSON.stringify(POOL_KEY)}); })()`,
        ),
        "quái thuộc gói sinh ở bản đồ khác: xin lại gói và dùng khung riêng",
      );
      await evalJs("window.__scene.releaseMonsterPacks()");
      check(await packTex(), "đang có quái thuộc gói: không gỡ");
    }
    // gói chỉ của bậc Thấp (#3720): cùng đường gỡ; trang này chạy bậc Thấp
    if (!(await loadPage("linh_vien_son", "ok"))) {
      check(false, "cảnh không sẵn sàng");
    } else {
      const THAP = "atlas-thap_linh_vien_son";
      const coThap = () => evalJs(`window.__scene.textures.exists("${THAP}")`);
      check(await untilTrue(coThap), "Linh Viên Sơn ở bậc Thấp: xin gói khung tĩnh");
      await spawn("v1", "vien_tinh_anh", 60);
      check(
        await untilJs(
          `(() => { const e = window.__scene.monsters.get("v1"); return Boolean(e && e.sprite.texture.key === "${THAP}" && !e.sprite.isTinted); })()`,
        ),
        "Kim Cương Viên vẽ bằng hình của chính nó, không nhuộm",
      );
      await sangBanDo("am_suong");
      check(
        (await coThap()) === false && (await animTex("mon-vien_tinh_anh-move")) === "atlas",
        "sang Âm Sương: gói bậc Thấp đã gỡ, hoạt ảnh về atlas chính",
      );
    }
    if (!(await loadPage("lang_hoang", "slow"))) {
      check(false, "cảnh không sẵn sàng");
    } else {
      check(await untilTrue(() => Boolean(state.held)), "gói đang tải dở");
      await sangBanDo("am_suong");
      releaseSlow();
      await frames(40);
      check((await packTex()) === false, "gói về sau khi đã rời bản đồ: không nằm lại");
      await sangBanDo("lang_hoang");
      check(await untilTrue(packTex), "quay lại: gói tải được");
    }
    check(pageErrors.length === 0, `không lỗi trang khi đổi bản đồ (${pageErrors.join(" | ")})`);

    // ---- 1b. bản đồ Uy Vân Kinh: sáu quái + hai trùm Huyết Sát ----
    console.log("\n=== 1b. bản đồ Uy Vân Kinh, gói tải OK ===");
    if (!(await loadPage("uy_van", "ok"))) {
      check(false, "cảnh không sẵn sàng");
    } else {
      check(await untilTrue(async () => (await packTex()) === true), "vào Uy Vân Kinh là xin gói");
      await checkAllKinds("u_");
      if (shotsDir) await shot("uy-van-co-goi.png");
      check(
        pageErrors.length === 0,
        `không có lỗi chưa bắt trong trang (${pageErrors.join(" | ")})`,
      );
    }

    // ---- 2. bản đồ thường: tải lười ----
    console.log("\n=== 2. bản đồ thường: chỉ xin gói khi có quái thuộc gói ===");
    if (!(await loadPage("am_suong", "ok"))) {
      check(false, "cảnh không sẵn sàng");
    } else {
      await spawn("b0", "han_lang", 60);
      check(
        await untilJs(`window.__scene.monsters.has("b0")`),
        "quái thường (Hàn Lang) đã có sprite",
      );
      await frames(30);
      check(
        state.packReqs.length === 0 && (await packTex()) === false,
        `chưa có quái thuộc gói: KHÔNG tải gói (${state.packReqs.length} yêu cầu, texture ${await packTex()})`,
      );
      await spawn("b1", "lang_vuong", -60);
      check(
        await untilJs(
          `(() => { const e = window.__scene.monsters.get("b1"); return Boolean(e && e.sprite.texture.key === ${JSON.stringify(POOL_KEY)}); })()`,
        ),
        "quái thuộc gói xuất hiện: xin gói rồi đổi sang khung riêng",
      );
      await settled(["b1"]);
      const b1 = await sprite("b1");
      check(
        b1?.w === 64 && b1.h === 58 && b1.visible,
        `Lang Vương sau khi gói về: 64x58, hiện (${JSON.stringify(b1)})`,
      );
    }

    // ---- 2b. gói Luyện Hư (Triều Khư) là gói RIÊNG: quái Giao / hồn nước xin ĐÚNG gói đó, KHÔNG kéo gói Hóa Thần ----
    console.log(
      "\n=== 2b. quái Luyện Hư ở bản đồ thường: xin gói atlas:luyen_hu, không xin atlas:hoa_than ===",
    );
    if (!(await loadPage("am_suong", "ok"))) {
      check(false, "cảnh không sẵn sàng");
    } else {
      const lh = luyenHuKinds();
      check(lh.length >= 6, `gói Luyện Hư của bản dựng có ${lh.length} loài (>= 6)`);
      await frames(20);
      check(
        state.luyenReqs.length === 0 && state.packReqs.length === 0,
        `chưa có quái thuộc gói nào: KHÔNG tải gói nào (Luyện Hư ${state.luyenReqs.length}, Hóa Thần ${state.packReqs.length} yêu cầu)`,
      );
      for (const [i, { kind }] of lh.entries())
        await spawn(`l_${kind}`, kind, ((i % 5) - 2) * 62, Math.floor(i / 5) * 70 - 35);
      const ids = lh.map((k) => `l_${k.kind}`);
      check(
        await untilJs(
          `(() => { const m = window.__scene.monsters; return ${JSON.stringify(ids)}.every((k) => { const e = m.get(k); return Boolean(e && e.sprite.texture.key === ${JSON.stringify(LUYEN_HU_KEY)}); }); })()`,
        ),
        "quái Luyện Hư xuất hiện: xin gói atlas:luyen_hu rồi đổi sang khung riêng",
      );
      await settled(ids);
      const bad = [];
      for (const { kind, w, h } of lh) {
        const sp = await sprite(`l_${kind}`);
        if (!(
          sp?.key === LUYEN_HU_KEY &&
          sp.w === w &&
          sp.h === h &&
          sp.visible &&
          sp.animTex === LUYEN_HU_KEY
        ))
          bad.push(`${kind}: ${JSON.stringify(sp)} (cần ${w}x${h})`);
      }
      check(
        bad.length === 0,
        `mọi loài Luyện Hư dùng khung riêng của gói Luyện Hư đúng cỡ, hiện, hoạt ảnh từ gói: ${bad.join("; ")}`,
      );
      check(
        state.packReqs.length === 0 && (await packTex()) === false,
        `KHÔNG kéo gói Hóa Thần (${state.packReqs.length} yêu cầu, texture ${await packTex()})`,
      );
      check(
        state.luyenReqs.length > 0,
        `gói Luyện Hư đã được tải (${state.luyenReqs.length} yêu cầu)`,
      );
      check(state.hopReqs.length === 0, `KHÔNG kéo gói Hợp Thể (${state.hopReqs.length} yêu cầu)`);
      check(
        pageErrors.length === 0,
        `không có lỗi chưa bắt trong trang (${pageErrors.join(" | ")})`,
      );
    }

    // ---- 2c. gói Hợp Thể (U Hồn Điện, Hạt tộc) là gói thứ BA, RIÊNG: quái Hạt xin ĐÚNG gói đó, KHÔNG kéo gói Hóa Thần / Luyện Hư ----
    console.log(
      "\n=== 2c. quái Hạt tộc ở bản đồ thường: xin gói atlas:hop_the, không xin atlas:hoa_than / atlas:luyen_hu ===",
    );
    if (!(await loadPage("am_suong", "ok"))) {
      check(false, "cảnh không sẵn sàng");
    } else {
      const ht = hopTheKinds();
      check(
        ht.length === 8,
        `gói Hợp Thể của bản dựng có ${ht.length} loài (cần 8: 6 quái + 2 trùm)`,
      );
      await frames(20);
      check(
        state.hopReqs.length === 0 && state.luyenReqs.length === 0 && state.packReqs.length === 0,
        `chưa có quái thuộc gói nào: KHÔNG tải gói nào (Hợp Thể ${state.hopReqs.length}, Luyện Hư ${state.luyenReqs.length}, Hóa Thần ${state.packReqs.length} yêu cầu)`,
      );
      for (const [i, { kind }] of ht.entries())
        await spawn(`h_${kind}`, kind, ((i % 4) - 1.5) * 90, Math.floor(i / 4) * 80 - 40);
      const hids = ht.map((k) => `h_${k.kind}`);
      check(
        await untilJs(
          `(() => { const m = window.__scene.monsters; return ${JSON.stringify(hids)}.every((k) => { const e = m.get(k); return Boolean(e && e.sprite.texture.key === ${JSON.stringify(HOP_THE_KEY)}); }); })()`,
        ),
        "quái Hạt tộc xuất hiện: xin gói atlas:hop_the rồi đổi sang khung riêng",
      );
      await settled(hids);
      const badHat = [];
      for (const { kind, w, h } of ht) {
        const sp = await sprite(`h_${kind}`);
        if (!(
          sp?.key === HOP_THE_KEY &&
          sp.w === w &&
          sp.h === h &&
          sp.visible &&
          sp.animTex === HOP_THE_KEY
        ))
          badHat.push(`${kind}: ${JSON.stringify(sp)} (cần ${w}x${h})`);
      }
      check(
        badHat.length === 0,
        `mọi loài Hạt tộc dùng khung riêng của gói Hợp Thể đúng cỡ, hiện, hoạt ảnh từ gói: ${badHat.join("; ")}`,
      );
      check(
        state.packReqs.length === 0 && (await packTex()) === false && state.luyenReqs.length === 0,
        `KHÔNG kéo gói Hóa Thần / Luyện Hư (Hóa Thần ${state.packReqs.length}, Luyện Hư ${state.luyenReqs.length} yêu cầu, texture ${await packTex()})`,
      );
      check(state.hopReqs.length > 0, `gói Hợp Thể đã được tải (${state.hopReqs.length} yêu cầu)`);
      if (shotsDir) await shot("hat-toc-u-hon-dien.png");
      check(
        pageErrors.length === 0,
        `không có lỗi chưa bắt trong trang (${pageErrors.join(" | ")})`,
      );
    }

    // ---- 2d. gói Đại Thừa (Kiếm Trạch) là gói thứ TƯ, RIÊNG: quái Đại Thừa xin ĐÚNG gói đó, KHÔNG kéo ba gói kia ----
    console.log(
      "\n=== 2d. quái Đại Thừa ở bản đồ thường: xin gói atlas:dai_thua, không xin atlas:hoa_than / luyen_hu / hop_the ===",
    );
    if (!(await loadPage("am_suong", "ok"))) {
      check(false, "cảnh không sẵn sàng");
    } else {
      const dt = daiThuaKinds();
      // >= 6: sáu quái thường, cộng bốn trùm khi hình trùm vào gói (#1703 lát 9-A2): không đếm cứng để thêm loài không làm đỏ kịch bản
      check(
        dt.length >= 6,
        `gói Đại Thừa của bản dựng có ${dt.length} loài (cần >= 6: 6 quái thường + trùm)`,
      );
      await frames(20);
      check(
        state.daiReqs.length === 0,
        `chưa có quái thuộc gói nào: KHÔNG tải gói Đại Thừa (${state.daiReqs.length} yêu cầu)`,
      );
      for (const [i, { kind }] of dt.entries())
        await spawn(`d_${kind}`, kind, ((i % 4) - 1.5) * 130, Math.floor(i / 4) * 120 - 60);
      const dids = dt.map((k) => `d_${k.kind}`);
      check(
        await untilJs(
          `(() => { const m = window.__scene.monsters; return ${JSON.stringify(dids)}.every((k) => { const e = m.get(k); return Boolean(e && e.sprite.texture.key === ${JSON.stringify(DAI_THUA_KEY)}); }); })()`,
        ),
        "quái Đại Thừa xuất hiện: xin gói atlas:dai_thua rồi đổi sang khung riêng",
      );
      await settled(dids);
      const badDai = [];
      for (const { kind, w, h } of dt) {
        const sp = await sprite(`d_${kind}`);
        if (!(
          sp?.key === DAI_THUA_KEY &&
          sp.w === w &&
          sp.h === h &&
          sp.visible &&
          sp.animTex === DAI_THUA_KEY
        ))
          badDai.push(`${kind}: ${JSON.stringify(sp)} (cần ${w}x${h})`);
      }
      check(
        badDai.length === 0,
        `mọi loài Đại Thừa dùng khung riêng của gói Đại Thừa đúng cỡ, hiện, hoạt ảnh từ gói: ${badDai.join("; ")}`,
      );
      check(
        state.packReqs.length === 0 &&
          (await packTex()) === false &&
          state.luyenReqs.length === 0 &&
          state.hopReqs.length === 0,
        `KHÔNG kéo gói Hóa Thần / Luyện Hư / Hợp Thể (${state.packReqs.length} / ${state.luyenReqs.length} / ${state.hopReqs.length} yêu cầu, texture ${await packTex()})`,
      );
      check(state.daiReqs.length > 0, `gói Đại Thừa đã được tải (${state.daiReqs.length} yêu cầu)`);
      if (shotsDir) await shot("dai-thua-kiem-trach.png");
      check(
        pageErrors.length === 0,
        `không có lỗi chưa bắt trong trang (${pageErrors.join(" | ")})`,
      );
    }

    // ---- 2e. gói Độ Kiếp (Thiên Môn Hạ) là gói thứ NĂM, RIÊNG: quái Độ Kiếp xin ĐÚNG gói đó, KHÔNG kéo các gói kia ----
    console.log(
      "\n=== 2e. quái Độ Kiếp ở bản đồ thường: xin gói atlas:do_kiep, không xin atlas:hoa_than / luyen_hu / hop_the / dai_thua ===",
    );
    if (!(await loadPage("am_suong", "ok"))) {
      check(false, "cảnh không sẵn sàng");
    } else {
      const dk = doKiepKinds();
      // >= 6: sáu quái thường, cộng ba trùm khi hình trùm vào gói (#1703 lát 10-A2): không đếm cứng để thêm loài không làm đỏ kịch bản
      check(
        dk.length >= 6,
        `gói Độ Kiếp của bản dựng có ${dk.length} loài (cần >= 6: 6 quái thường + trùm)`,
      );
      await frames(20);
      check(
        state.doReqs.length === 0,
        `chưa có quái thuộc gói nào: KHÔNG tải gói Độ Kiếp (${state.doReqs.length} yêu cầu)`,
      );
      for (const [i, { kind }] of dk.entries())
        await spawn(`k_${kind}`, kind, ((i % 4) - 1.5) * 130, Math.floor(i / 4) * 120 - 60);
      const kids = dk.map((k) => `k_${k.kind}`);
      check(
        await untilJs(
          `(() => { const m = window.__scene.monsters; return ${JSON.stringify(kids)}.every((k) => { const e = m.get(k); return Boolean(e && e.sprite.texture.key === ${JSON.stringify(DO_KIEP_KEY)}); }); })()`,
        ),
        "quái Độ Kiếp xuất hiện: xin gói atlas:do_kiep rồi đổi sang khung riêng",
      );
      await settled(kids);
      const badDo = [];
      for (const { kind, w, h } of dk) {
        const sp = await sprite(`k_${kind}`);
        if (!(
          sp?.key === DO_KIEP_KEY &&
          sp.w === w &&
          sp.h === h &&
          sp.visible &&
          sp.animTex === DO_KIEP_KEY
        ))
          badDo.push(`${kind}: ${JSON.stringify(sp)} (cần ${w}x${h})`);
      }
      check(
        badDo.length === 0,
        `mọi loài Độ Kiếp dùng khung riêng của gói Độ Kiếp đúng cỡ, hiện, hoạt ảnh từ gói: ${badDo.join("; ")}`,
      );
      check(
        state.packReqs.length === 0 &&
          (await packTex()) === false &&
          state.luyenReqs.length === 0 &&
          state.hopReqs.length === 0 &&
          state.daiReqs.length === 0,
        `KHÔNG kéo gói Hóa Thần / Luyện Hư / Hợp Thể / Đại Thừa (${state.packReqs.length} / ${state.luyenReqs.length} / ${state.hopReqs.length} / ${state.daiReqs.length} yêu cầu, texture ${await packTex()})`,
      );
      check(state.doReqs.length > 0, `gói Độ Kiếp đã được tải (${state.doReqs.length} yêu cầu)`);
      if (shotsDir) await shot("do-kiep-thien-mon-ha.png");
      check(
        pageErrors.length === 0,
        `không có lỗi chưa bắt trong trang (${pageErrors.join(" | ")})`,
      );
    }

    // ---- 3 + 4. không có gói / tệp gói lỗi: giữ khung bí danh ----
    for (const [label, mode, ready] of [
      ["3. không có gói (manifest 404)", "none", () => state.manifestReq >= 1],
      [
        "4. tệp gói lỗi (atlas.png 404)",
        "badfile",
        () => state.packReqs.some((u) => u.startsWith(`${PACK_DIR}atlas.png`)),
      ],
    ]) {
      console.log(`\n=== ${label} ===`);
      if (!(await loadPage("lang_hoang", mode))) {
        check(false, "cảnh không sẵn sàng");
        continue;
      }
      await spawn("c1", "lang_vuong", 60);
      await spawn("c2", "thien_lang_vuong", -60);
      check(await untilTrue(ready), "client đã thử xin gói (máy chủ giả đã trả lời)");
      await settled(["c1", "c2"]);
      const c1 = await sprite("c1");
      const c2 = await sprite("c2");
      check(
        c1?.key === "atlas" &&
          c1.frame.startsWith("mon-lang_vuong") &&
          c1.w === 48 &&
          c1.h === 44 &&
          c1.visible,
        `Lang Vương giữ khung BÍ DANH ở atlas chính (mượn Hàn Lang 48x44), hiện đủ (${JSON.stringify(c1)})`,
      );
      check(
        c2?.key === "atlas" && c2.frame.startsWith("mon-thien_lang_vuong") && c2.visible,
        `Thiên Lang Vương giữ khung bí danh ở atlas chính, hiện đủ (${JSON.stringify(c2)})`,
      );
      check((await packTex()) === false, "KHÔNG có texture gói (không nạp nửa vời)");
      if (shotsDir && mode === "none") await shot("lang-hoang-khong-goi.png");
      check(
        (await animTex("mon-lang_vuong-move")) === "atlas",
        "hoạt ảnh vẫn dựng từ atlas chính (quái vẫn cử động)",
      );
      check(
        pageErrors.length === 0,
        `không có lỗi chưa bắt trong trang (${pageErrors.join(" | ")})`,
      );
    }

    // ---- 5. gói về MUỘN ----
    console.log("\n=== 5. gói về muộn (máy chủ giữ atlas.png) ===");
    if (!(await loadPage("lang_hoang", "slow"))) {
      check(false, "cảnh không sẵn sàng");
    } else {
      await spawn("d1", "lang_vuong", 60);
      check(
        await untilTrue(() => state.held !== null),
        "máy chủ giả đã nhận yêu cầu atlas.png và đang giữ phản hồi",
      );
      await settled(["d1"]);
      let d1 = await sprite("d1");
      check(
        d1?.key === "atlas" &&
          d1.w === 48 &&
          d1.h === 44 &&
          d1.visible &&
          (await packTex()) === false,
        `gói chưa về: quái hiện bằng khung bí danh, không ô trống (${JSON.stringify(d1)})`,
      );
      releaseSlow();
      check(
        await untilJs(
          `(() => { const e = window.__scene.monsters.get("d1"); return Boolean(e && e.sprite.texture.key === ${JSON.stringify(POOL_KEY)}); })()`,
        ),
        "thả phản hồi: sprite đang sống ĐỔI sang khung riêng",
      );
      await settled(["d1"]);
      d1 = await sprite("d1");
      check(
        d1?.w === 64 && d1.h === 58 && d1.visible,
        `khung riêng 64x58, hiện (${JSON.stringify(d1)})`,
      );
      check(
        await untilJs(
          `(() => { const e = window.__scene.monsters.get("d1"); const a = e.sprite.anims.currentAnim; return Boolean(a && a.frames[0].textureKey === ${JSON.stringify(POOL_KEY)} && e.sprite.anims.isPlaying); })()`,
        ),
        "hoạt ảnh phát lại từ khung riêng sau khi đổi sprite",
      );
    }
  } finally {
    releaseSlow();
    await launched?.close();
    server.close();
  }
  if (failures > 0) console.log(`  (đuôi console: ${JSON.stringify(consoleTail)})`);
  console.log(failures === 0 ? "\nTẤT CẢ ĐẠT" : `\n${failures} LỖI`);
  process.exit(failures === 0 ? 0 : 1);
}

if (process.argv[1] === __filename) {
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
