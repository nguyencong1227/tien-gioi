/* global console */
/**
 * Kiểm CHÂN DUNG NPC thật của Xianxia (NPC-01 / 02 / 03 / 05 / 06 / 07 / 08 phương án A; `client/src/npc-portrait.ts` `NPC_PORTRAITS_XIANXIA`, gói `atlas:chan_dung_xianxia`) trong Chrome THẬT, chế độ mock
 * (?dungeon=mock&debug=1) trên dist tĩnh, KHÔNG ghi đè và KHÔNG gói giả: manifest + tệp ảnh là của bản dựng thật.
 *
 *   npm run build -w client && node client/scripts/check-chan-dung-xianxia.mjs [--shots <thư mục>]
 *
 *   bảy NPC có chân dung: hộp thoại mở, ảnh HIỆN sau khi gói tải xong, URL có băm trỏ ĐÚNG tệp trong atlas-chan_dung_xianxia/, giải mã 128x128, hiển thị vuông, nằm TRỌN trong đầu hộp thoại,
 *   tên NPC không bị đè, nút Đóng vẫn hiện; NPC KHÔNG có chân dung (cao_thi) thì ảnh ẩn ngay; manifest tải MỘT lần; chặn gói => ảnh ẩn, hộp thoại vẫn đủ chữ.
 * Chạy ở hai khung (1280x720 và 360x640 mật độ 2, nơi 64 px CSS = 128 px thật, 1:1).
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

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const DIST = path.join(REPO, "client/dist");
const SHOTS = process.argv.includes("--shots")
  ? process.argv[process.argv.indexOf("--shots") + 1]
  : null;
const VIEWPORTS = [
  { name: "1280x720", w: 1280, h: 720, dpr: 1, mobile: false },
  { name: "360x640", w: 360, h: 640, dpr: 2, mobile: true },
];
/** NPC -> tệp (khớp `NPC_PORTRAITS_XIANXIA`; test `npc-portrait.test.ts` giữ khớp bảng và tên NPC). */
const EXPECT = {
  truong_tran: "elder.png",
  duoc_su: "herbalist.png",
  tho_ren: "blacksmith.png",
  lai_buon: "peddler.png",
  tran_uy: "constable.png",
  tram_truong: "general.png",
  lai_buon_suong: "peddler.png",
};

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
  const hits = { manifest: 0, portraitFiles: [] };
  let block = false;
  const server = http.createServer((req, res) => {
    const urlPath = req.url.split("?")[0];
    if (urlPath === "/packs/manifest.json") hits.manifest++;
    if (urlPath.startsWith("/packs/atlas-chan_dung_xianxia/")) {
      hits.portraitFiles.push(req.url);
      if (block) {
        res.writeHead(404);
        res.end();
        return;
      }
    }
    let filePath = path.join(DIST, urlPath === "/" ? "index.html" : urlPath);
    if (!fs.existsSync(filePath)) filePath = path.join(DIST, "index.html");
    try {
      res.writeHead(200, {
        "Content-Type": MIMES[path.extname(filePath)] || "application/octet-stream",
        "Cache-Control": "no-store",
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
    launched = await launchChrome({ name: "chan-dung-xianxia", extraArgs: [] });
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
    await send("Runtime.enable");
    await send("Page.enable");
    // Bỏ qua Service Worker: nó giữ ảnh của khung nhìn trước trong bộ nhớ đệm nên các ca sau không thấy yêu cầu mạng (và ca "gói 404" vẫn hiện ảnh cũ)
    await send("Network.enable");
    await send("Network.setBypassServiceWorker", { bypass: true });
    await send("Page.addScriptToEvaluateOnNewDocument", {
      source: `try { localStorage.setItem('tg_newbie_guide_dismissed','1'); localStorage.setItem('tg_quality','low'); } catch (e) {}`,
    });

    const DIALOG = (npcId) => ({
      npcId,
      lines: ["Đạo hữu đến thật đúng lúc."],
      options: [{ label: "Rời đi", action: { kind: "close" } }],
    });
    const open = async (vp) => {
      await send("Emulation.setDeviceMetricsOverride", {
        width: vp.w,
        height: vp.h,
        deviceScaleFactor: vp.dpr,
        mobile: vp.mobile,
      });
      await evalJs("window.__isOldPage = true");
      await send("Page.navigate", {
        url: `http://127.0.0.1:${HTTP_PORT}/?dungeon=mock&debug=1&map=am_suong`,
      });
      const ready = await waitUntilTrue(
        async () =>
          Boolean(
            await evalJs(
              `Boolean(!window.__isOldPage && window.__scene && window.__ui && !document.getElementById("ui")?.hidden)`,
            ),
          ),
        60000,
        200,
      );
      if (!ready) return false;
      await waitUntilTrue(
        async () => Boolean(await evalJs(`document.fonts.status === "loaded"`)),
        30000,
        100,
      );
      await evalJs(`window.__scene.room.send = () => {}; 1`);
      return true;
    };
    const show = (npcId) => evalJs(`window.__ui.onDialog(${JSON.stringify(DIALOG(npcId))}); 1`);
    const measure = () =>
      evalJs(`(() => {
        const R = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
        const art = document.getElementById("dlg-npc-art");
        const head = document.querySelector("#dialog-modal .dlg-head");
        const name = document.getElementById("dlg-npc-name");
        const close = document.getElementById("dlg-close");
        return JSON.stringify({ hidden: art.hidden, src: art.getAttribute("src"), nw: art.naturalWidth, nh: art.naturalHeight, art: R(art), head: R(head), name: R(name), close: R(close), nameText: name.textContent, closeShown: close.getClientRects().length > 0 });
      })()`).then((v) => JSON.parse(v));
    const shot = async (name) => {
      if (!SHOTS) return;
      fs.mkdirSync(SHOTS, { recursive: true });
      const modal = await evalJs(
        `(() => { const r = document.getElementById("dialog-modal").getBoundingClientRect(); return JSON.stringify({ x: r.left, y: r.top, width: r.width, height: Math.min(r.height, 220) }); })()`,
      ).then((v) => JSON.parse(v));
      const r = await send("Page.captureScreenshot", {
        format: "png",
        clip: { ...modal, scale: 1 },
      });
      fs.writeFileSync(path.join(SHOTS, name), Buffer.from(r.result.data, "base64"));
    };

    for (const vp of VIEWPORTS) {
      console.log(`\n=== ${vp.name} (gói thật) ===`);
      block = false;
      hits.manifest = 0;
      hits.portraitFiles.length = 0;
      if (!(await open(vp))) {
        console.log("  ✗ không dựng được màn mock");
        failures++;
        continue;
      }
      for (const [npcId, file] of Object.entries(EXPECT)) {
        await show(npcId);
        const ok = await waitUntilTrue(
          async () => {
            const m = await measure();
            return !m.hidden && m.nw === 128;
          },
          15000,
          100,
        );
        const m = await measure();
        check(ok, `${npcId}: chân dung HIỆN sau khi gói tải xong (${m.nameText})`);
        check(
          typeof m.src === "string" && m.src.includes(`/packs/atlas-chan_dung_xianxia/${file}?v=`),
          `${npcId}: URL có băm trỏ ${file} (${m.src})`,
        );
        check(m.nw === 128 && m.nh === 128, `${npcId}: giải mã 128x128 (${m.nw}x${m.nh})`);
        check(
          Math.abs(m.art.w - m.art.h) < 0.5 && m.art.w >= 40,
          `${npcId}: hiển thị vuông ${m.art.w}x${m.art.h}`,
        );
        check(
          m.art.l >= m.head.l - 0.5 &&
            m.art.r <= m.head.r + 0.5 &&
            m.art.t >= m.head.t - 0.5 &&
            m.art.b <= m.head.b + 0.5,
          `${npcId}: ảnh nằm TRỌN trong đầu hộp thoại`,
        );
        check(m.name.l >= m.art.r - 0.5, `${npcId}: tên NPC không bị ảnh đè`);
        check(
          m.closeShown && m.close.l >= m.art.r - 0.5,
          `${npcId}: nút Đóng vẫn hiện, không đè ảnh`,
        );
        if (npcId === "truong_tran" || npcId === "lai_buon" || npcId === "tram_truong")
          await shot(`${vp.name}-${npcId}.png`);
      }
      check(hits.manifest === 1, `manifest tải đúng MỘT lần (${hits.manifest})`);
      const files = new Set(hits.portraitFiles.map((u) => u.split("?")[0]));
      check(
        files.size === new Set(Object.values(EXPECT)).size,
        `mỗi ảnh tải MỘT lần, ảnh lái buôn dùng chung (${files.size} tệp)`,
      );

      // NPC KHÔNG có chân dung (bảng cáo thị NPC-04 GIỮ; Cao thị chưa có): ảnh ẩn NGAY, hộp thoại vẫn đủ chữ
      await show("cao_thi");
      const none = await measure();
      check(
        none.hidden === true && !none.src,
        `NPC không chân dung: ảnh ẩn, bỏ src (${none.nameText})`,
      );
    }

    // Gói bị chặn (404): ảnh ẩn, hộp thoại vẫn mở với tên, không ngoại lệ
    console.log("\n=== gói chân dung bị chặn (404) ===");
    block = true;
    if (await open(VIEWPORTS[0])) {
      await show("truong_tran");
      await waitUntilTrue(async () => hits.portraitFiles.length >= 1, 15000, 100);
      await evalJs(`new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))`);
      const m = await measure();
      check(m.hidden === true, "gói 404: ảnh vẫn ẩn (không ảnh vỡ)");
      // `<img hidden>` vốn ẩn sẵn nên một mình `hidden` xanh cả khi xử lý thất bại hỏng (A nit ở #1796): gói `failed` thì KHÔNG được đặt `src` (không xin ảnh vỡ), ảnh chưa giải mã gì
      check(m.src === null, `gói 404: KHÔNG đặt src (không xin ảnh từ gói hỏng; src = ${m.src})`);
      check(m.nw === 0, `gói 404: ảnh chưa giải mã gì (naturalWidth ${m.nw})`);
      check(m.nameText.length > 0, `gói 404: hộp thoại vẫn có tên (${m.nameText})`);
    } else {
      console.log("  ✗ không dựng được màn mock (gói chặn)");
      failures++;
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
