/* global console */
/**
 * Kiểm ba NPC từng đè THÂN GÓI RIÊNG Wuxia RTS Pixel Lite (NPC-02 Hà lão / NPC-05 Mạc Thông / NPC-08 Phó Quang; `client/src/gfx/private-npc.ts`) NAY ĐÃ GỠ (QUYET_DINH_M3 mục 81, issue #2016) trong Chrome THẬT,
 * chế độ mock (?duel=mock&debug=1&map=<id>) trên dist tĩnh, với gói riêng ĐƯỢC PHỤC VỤ ĐẦY ĐỦ qua đường tải thật (`/assets-private/manifest.json` + `wuxia_npc/<id>.png`), như máy chạy thật có gói gắn vào:
 *
 *   npm run build -w client && node client/scripts/check-npc-wuxia.mjs [--dist <thư mục gói riêng>] [--shots <thư mục>]
 *
 * Gói riêng KHÔNG nằm trong repo: kịch bản đọc từ `--dist` (mặc định `/mnt/data/assets-private/dist`, rồi `.../work/b-npc-thu/dist-test`); KHÔNG có gói thì IN "bỏ qua" và thoát 0 (CI / máy khác: không có gì để chứng minh).
 * Có gói, ở MỖI cỡ màn hình (1366x768 máy tính, 360x640 điện thoại) và mỗi bản đồ có NPC cũ của gói:
 *   [1] sprite NPC là khung `npc-<id>` của ATLAS CHÍNH (bản tự làm đã duyệt), đúng 36 x 42, cùng vị trí / tên; KHÔNG có texture `npc-private-<id>`;
 *   [2] máy khách KHÔNG xin một tệp nào dưới `wuxia_npc/` (không tải thân Wuxia dù gói sẵn có);
 *   [3] NPC khác (thợ rèn) vẫn chibi; không ngoại lệ trong trang.
 * Ảnh chụp (`--shots`) chỉ lưu ở thư mục người chạy chỉ định, KHÔNG BAO GIỜ trong repo.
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
const arg = (name) =>
  process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : null;
const CANDIDATES = [
  arg("--dist"),
  "/mnt/data/assets-private/dist",
  "/mnt/data/assets-private/work/b-npc-thu/dist-test",
].filter(Boolean);
const PRIV = CANDIDATES.find((d) => {
  try {
    const m = JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf8"));
    return m.packs?.some((p) => p.id === "wuxia_npc");
  } catch {
    return false;
  }
});
const SHOTS = arg("--shots");
/** Hai cỡ màn hình cần chụp (issue #2016): máy tính 1366x768 và điện thoại 360x640. */
const VIEWPORTS = [
  { name: "1366x768", w: 1366, h: 768, dsf: 1, mobile: false },
  { name: "360x640", w: 360, h: 640, dsf: 2, mobile: true },
];
/** NPC cũ của gói -> bản đồ chứa NPC đó (`shared/src/npcs.ts`). */
const CASES = [
  { npc: "duoc_su", map: "lac_ha" },
  { npc: "lai_buon", map: "hac_phong" },
  { npc: "lai_buon_suong", map: "am_suong" },
];

async function main() {
  if (!PRIV) {
    console.log(
      "Không có gói riêng Wuxia trên máy này (đã thử: " +
        CANDIDATES.join(", ") +
        "): BỎ QUA (CI / máy khác; client dùng chibi).",
    );
    return;
  }
  if (!fs.existsSync(path.join(DIST, "index.html")))
    throw new Error("Chưa có client/dist: chạy `npm run build -w client` trước.");
  const manifest = JSON.parse(fs.readFileSync(path.join(PRIV, "manifest.json"), "utf8"));
  const listed = new Set(manifest.packs.flatMap((p) => p.files.map((f) => `${p.id}/${f.path}`)));
  const MIMES = {
    ".html": "text/html; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".json": "application/json",
    ".png": "image/png",
    ".webp": "image/webp",
  };
  const sent = { manifest: 0, files: [] };
  const server = http.createServer((req, res) => {
    const urlPath = decodeURIComponent(req.url.split("?")[0]);
    if (urlPath === "/assets-private/manifest.json") {
      sent.manifest++;
      res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      res.end(fs.readFileSync(path.join(PRIV, "manifest.json")));
      return;
    }
    if (urlPath.startsWith("/assets-private/")) {
      const rel = urlPath.slice("/assets-private/".length);
      sent.files.push(rel);
      if (!listed.has(rel)) {
        res.writeHead(404);
        res.end();
        return;
      }
      res.writeHead(200, { "Content-Type": "image/png", "Cache-Control": "no-store" });
      res.end(fs.readFileSync(path.join(PRIV, rel)));
      return;
    }
    let f = path.join(DIST, urlPath === "/" ? "index.html" : urlPath);
    if (!fs.existsSync(f)) f = path.join(DIST, "index.html");
    try {
      res.writeHead(200, {
        "Content-Type": MIMES[path.extname(f)] || "application/octet-stream",
        "Cache-Control": "no-store",
      });
      res.end(fs.readFileSync(f));
    } catch {
      res.writeHead(404);
      res.end();
    }
  });
  const PORT = await freePort();
  await new Promise((r) => server.listen(PORT, "127.0.0.1", r));

  let launched = null;
  let failures = 0;
  const check = (ok, msg) => {
    console.log(`  ${ok ? "✓" : "✗"} ${msg}`);
    if (!ok) failures++;
  };
  try {
    launched = await launchChrome({ name: "npc-wuxia", extraArgs: [] });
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
    await send("Network.enable");
    await send("Network.setBypassServiceWorker", { bypass: true });
    await send("Page.addScriptToEvaluateOnNewDocument", {
      source: `try { localStorage.setItem('tg_newbie_guide_dismissed','1'); localStorage.setItem('tg_quality','low'); } catch (e) {}`,
    });
    await send("Emulation.setDeviceMetricsOverride", {
      width: 1280,
      height: 720,
      deviceScaleFactor: 1,
      mobile: false,
    });

    const open = async (map) => {
      sent.manifest = 0;
      sent.files.length = 0;
      await evalJs("window.__isOldPage = true");
      await send("Page.navigate", {
        url: `http://127.0.0.1:${PORT}/?duel=mock&debug=1&map=${map}`,
      });
      return waitUntilTrue(
        async () =>
          Boolean(
            await evalJs(
              `Boolean(!window.__isOldPage && window.__scene && window.__scene.npcs && window.__scene.npcs.size > 0)`,
            ),
          ),
        60000,
        200,
      );
    };
    const npcInfo = (id) =>
      evalJs(
        `(() => { const n = window.__scene.npcs.get(${JSON.stringify(id)}); if (!n) return null; const t = n.sprite.texture; const img = t.getSourceImage(); return JSON.stringify({ key: t.key, w: img.width, h: img.height, y: n.sprite.y, name: n.nameLabel.text, nameY: n.nameLabel.y }); })()`,
      ).then((v) => (v ? JSON.parse(v) : null));
    const shot = async (name, npcId) => {
      if (!SHOTS) return;
      fs.mkdirSync(SHOTS, { recursive: true });
      const box = await evalJs(
        `(() => { const sc = window.__scene; const ne = sc.npcs.get(${JSON.stringify(npcId)}); const cam = sc.cameras.main, r = sc.game.canvas.getBoundingClientRect(); const k = r.width / sc.scale.width; const ui = document.getElementById("ui"); if (ui) ui.style.visibility = "hidden"; cam.stopFollow(); cam.setBounds(-2000,-2000,9000,9000); cam.centerOn(ne.root.x, ne.root.y); sc.game.step(performance.now(), 16); sc.game.step(performance.now() + 16, 16); return JSON.stringify({ x: r.left + (ne.root.x - cam.worldView.x) * cam.zoom * k, y: r.top + (ne.root.y - cam.worldView.y) * cam.zoom * k }); })()`,
      ).then((v) => JSON.parse(v));
      const r = await send("Page.captureScreenshot", {
        format: "png",
        clip: {
          x: Math.max(0, box.x - 60),
          y: Math.max(0, box.y - 80),
          width: 120,
          height: 110,
          scale: 4,
        },
      });
      fs.writeFileSync(path.join(SHOTS, name), Buffer.from(r.result.data, "base64"));
    };

    console.log(`Gói riêng (được phục vụ đủ, nhưng KHÔNG được dùng): ${PRIV}`);
    for (const vp of VIEWPORTS) {
      await send("Emulation.setDeviceMetricsOverride", {
        width: vp.w,
        height: vp.h,
        deviceScaleFactor: vp.dsf,
        mobile: vp.mobile,
      });
      for (const c of CASES) {
        console.log(`\n=== ${vp.name}: ${c.npc} @ ${c.map} (gói riêng CÓ mặt) ===`);
        if (!(await open(c.map))) {
          check(false, "màn mock không dựng được");
          continue;
        }
        // chờ đủ lâu để nếu còn đường tải thân riêng thì nó đã kịp chạy (cảnh dựng xong + gói riêng có thể xin + ảnh giải mã)
        await evalJs(
          `new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 2500))))`,
        );
        const i = await npcInfo(c.npc);
        check(i?.key === `npc-${c.npc}`, `${c.npc}: vẽ khung atlas chính npc-${c.npc} (${i?.key})`);
        check(i?.w === 36 && i?.h === 42, `${c.npc}: khung 36 x 42 (${i?.w}x${i?.h})`);
        check(
          i?.y === -12 && i?.nameY === -42,
          `${c.npc}: vị trí sprite / tên không dời (sprite ${i?.y}, tên ${i?.nameY}, ${i?.name})`,
        );
        check(
          await evalJs(`!window.__scene.textures.exists("npc-private-${c.npc}")`),
          `${c.npc}: không có texture thân riêng`,
        );
        const wuxia = sent.files.filter((f) => f.startsWith("wuxia_npc/"));
        check(
          wuxia.length === 0,
          `${c.npc}: không xin tệp nào của gói wuxia_npc (${wuxia.join(", ") || "không"})`,
        );
        await shot(`${vp.name}-${c.npc}.png`, c.npc);
      }
    }

    // NPC thường (không từng thuộc gói) vẫn chibi
    console.log("\n=== NPC khác (tho_ren @ lac_ha) ===");
    if (await open("lac_ha")) {
      const t = await npcInfo("tho_ren");
      check(t?.key === "npc-tho_ren", `tho_ren vẫn chibi (${t?.key})`);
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
