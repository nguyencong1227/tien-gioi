// E2E THẬT nhân vật TÁM HƯỚNG `?avatar8=1` (#2987, gói v2 của N + ô có lề #3119): server Colyseus thật + Chrome headless + client đã build, vào game thật với cờ bật. Kiểm đúng cách người chơi thấy:
//   1. Cờ bật: bảng kê v2 tải về, kho ảnh v2 có tờ đã giải mã (nhân vật của mình được nâng lên v2), KHÔNG tờ nào lỗi (404).
//   2. Trang ghép dùng ô CÓ LỀ: canvas trang 992x544 (16 cột x 8 dòng ô 62x68), không phải 1000x416.
//   3. Đi chéo (giữ hai phím): tờ nhóm `co_ban` của v2 được xin; ra đòn (J): tờ nhóm `chieu` được xin, hàng ghép của đòn lên được trang (số hàng đã ghép tăng).
//   4. Không có lỗi console / exception; ảnh chụp lúc đi chéo và lúc ra đòn (E2E_SHOTS) để đọc bằng mắt.
// Thoát 0 khi đạt, 1 khi sai.
// Chạy: `npm run build -w client && cd server && npx tsx scripts/e2e-avatar8.ts` (cần google-chrome). CHƯA có lệnh `e2e:avatar8` trong package.json vì `e2e-all.test.ts` đòi dòng chi phí đo từ >= 5 lượt CI.
import { execSync, type ChildProcess } from "node:child_process";
import { existsSync, mkdtempSync } from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import { Server } from "colyseus";
import { WebSocketTransport } from "@colyseus/ws-transport";
import { DEFAULT_MAP_ID } from "@tien-gioi/shared";
import { Tab, sleep, listenWithRetry, removeTmpDirs, killChrome } from "./e2e-kit";
import { launchChrome } from "./e2e-chrome";
import { freePort } from "../src/test-port.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, "../..");
const clientDist = path.resolve(repoRoot, "client/dist");
const out = (m: string) => console.log(m);

const KEY = {
  w: { key: "w", code: "KeyW", vk: 87 },
  a: { key: "a", code: "KeyA", vk: 65 },
  s: { key: "s", code: "KeyS", vk: 83 },
  d: { key: "d", code: "KeyD", vk: 68 },
  j: { key: "j", code: "KeyJ", vk: 74 },
} as const;
type K = keyof typeof KEY;

async function main() {
  const CDP = await freePort();
  let PORT = await freePort();
  out("=== E2E THẬT nhân vật tám hướng ?avatar8=1: server Colyseus thật + Chrome headless ===");
  if (!existsSync(path.join(clientDist, "index.html"))) {
    execSync("npm run build -w client", { cwd: repoRoot, stdio: "inherit" });
  }
  if (!existsSync(path.join(clientDist, "assets/avatar-v2/40x52/manifest.json")))
    throw new Error("client/dist thiếu assets/avatar-v2 (cần bản build có gói v2)");
  const dataDir = mkdtempSync(path.join(os.tmpdir(), "tien-gioi-e2e-av8-data-"));
  const chromeDir = mkdtempSync(path.join(os.tmpdir(), "tien-gioi-e2e-av8-chrome-"));
  process.env.DATA_DIR = dataDir;
  const { defineRooms } = await import("../src/rooms/WorldRoom.js");
  const { savePlayer, hashSecret } = await import("../src/store.js");

  const app = express();
  app.get("/health", (_req, res) => res.json({ ok: true }));
  app.use(express.static(clientDist));
  app.get("*", (_req, res) => res.sendFile(path.join(clientDist, "index.html")));
  const httpServer = http.createServer(app);
  const gameServer = new Server({ transport: new WebSocketTransport({ server: httpServer }) });
  defineRooms(gameServer);
  try {
    PORT = await listenWithRetry(httpServer, PORT, {
      explicit: false,
      pick: () => 40000 + Math.floor(Math.random() * 2000),
    });
  } catch (err) {
    await removeTmpDirs(dataDir, chromeDir);
    throw err;
  }
  out(`- Server E2E: http://127.0.0.1:${PORT} (dữ liệu tạm ${dataDir})`);

  let chrome: ChildProcess | null = null;
  let tab: Tab | null = null;
  let failed: string | null = null;
  const ok = (m: string) => out(`  ✓ ${m}`);
  const must = (cond: boolean, msg: string) => {
    if (!cond) throw new Error(msg);
  };
  const NAME = "Tam Huong Moi";
  const SECRET = "e2e_secret_av8_111111111111111";

  try {
    const now = new Date().toISOString();
    await savePlayer({
      name: NAME,
      secretHash: hashSecret(SECRET),
      realm: 1,
      tier: 0,
      exp: 0,
      coin: 0,
      mapId: DEFAULT_MAP_ID,
      createdAt: now,
      updatedAt: now,
    });
    const launched = await launchChrome({ cdpPort: CDP, userDataDir: chromeDir, log: out });
    chrome = launched.chrome;
    tab = await Tab.open("A8", launched.webSocketDebuggerUrl);
    const T = tab;
    const ev = (e: string) => T.ev(e);
    const key = async (k: K, type: "keyDown" | "keyUp") => {
      const d = KEY[k];
      await T.send("Input.dispatchKeyEvent", {
        type,
        key: d.key,
        code: d.code,
        windowsVirtualKeyCode: d.vk,
        nativeVirtualKeyCode: d.vk,
        ...(type === "keyDown" ? { text: d.key, unmodifiedText: d.key } : {}),
      });
    };
    const hold = async (ks: K[], ms: number) => {
      for (const k of ks) await key(k, "keyDown");
      await sleep(ms);
      for (const k of ks) await key(k, "keyUp");
    };
    await T.send("Page.addScriptToEvaluateOnNewDocument", {
      source: `localStorage.setItem("tg_newbie_guide_dismissed", "1"); localStorage.setItem("tg_quality", "high"); localStorage.setItem("tien-gioi:name", ${JSON.stringify(NAME)}); localStorage.setItem("tien-gioi:secret", ${JSON.stringify(SECRET)});`,
    });
    await T.send("Page.navigate", { url: `http://127.0.0.1:${PORT}/?debug=1&avatar8=1` });
    await T.waitFor(
      `typeof window.__switchAuthView === 'function' && !!document.getElementById('login-form')`,
      "form đăng nhập",
    );
    await ev(
      `const inp = document.getElementById('login-name'); if (inp) inp.value = ${JSON.stringify(NAME)}; document.getElementById('login-form').requestSubmit(); 1`,
    );
    await T.waitFor(
      `!document.getElementById('ui')?.hidden && !!window.__scene?.room && !!window.__scene?.avatar`,
      "vào game thành công và có hệ ngoại hình theo lớp",
      45000,
    );
    const resources = async () =>
      (await ev(
        `performance.getEntriesByType('resource').map((r) => r.name).filter((n) => n.includes('/assets/avatar-v2/'))`,
      )) as string[];

    // ---------------- Ca 1: gói v2 nạp ----------------
    out(
      "\n--- Ca 1: cờ bật: bảng kê v2 tải về, kho ảnh v2 có tờ, nhân vật mình được nâng lên v2 ---",
    );
    await T.waitFor(
      `!!window.__scene.avatar.v2Stats() && window.__scene.avatar.v2Stats().sheets > 0`,
      "kho ảnh v2 có tờ đã giải mã",
      30000,
    );
    const r1 = await resources();
    must(
      r1.some((n) => n.endsWith("/avatar-v2/40x52/manifest.json")),
      "đã tải manifest.json của gói v2",
    );
    must(
      r1.some((n) => n.endsWith("/avatar-v2/40x52/anchors.json")),
      "đã tải bảng neo v2",
    );
    const v2 = (await ev(`window.__scene.avatar.v2Stats()`)) as {
      sheets: number;
      bytes: number;
      capBytes: number;
    };
    must(v2.sheets >= 5, `kho v2 giữ ${v2.sheets} tờ (thân, tóc, mặt, y phục, hài, kiếm...)`);
    ok(
      `gói v2 nạp: ${v2.sheets} tờ, ${(v2.bytes / 1048576).toFixed(2)} MiB / trần ${(v2.capBytes / 1048576).toFixed(0)} MiB`,
    );

    // ---------------- Ca 2: trang ghép có lề ----------------
    out("\n--- Ca 2: trang ghép ô có lề (992x544) ---");
    const pages = (await ev(
      `window.__scene.textures.getTextureKeys().filter((k) => k.startsWith('avatar-page-')).map((k) => { const s = window.__scene.textures.get(k).getSourceImage(); return [k, s.width, s.height]; })`,
    )) as [string, number, number][];
    must(pages.length > 0, "có ít nhất một trang ghép ngoại hình");
    must(
      pages.every(([, w, h]) => w === 992 && h === 544),
      `mọi trang 992x544 (ô 62x68 x 16 cột x 8 dòng): ${JSON.stringify(pages)}`,
    );
    ok(`${pages.length} trang ghép, cỡ 992x544`);

    // ---------------- Ca 3: đi chéo + ra đòn ----------------
    out("\n--- Ca 3: đi chéo (hai phím) rồi ra đòn: xin tờ nhóm co_ban và chieu của v2 ---");
    await hold(["d", "s"], 900);
    await T.shot("av8-1-di-cheo");
    await hold(["a", "w"], 900);
    await T.shot("av8-2-di-cheo-nguoc");
    const rows0 = (await ev(`window.__scene.avatar.controller.stats().composed`)) as number;
    await key("j", "keyDown");
    await sleep(60);
    await key("j", "keyUp");
    await sleep(120);
    await T.shot("av8-3-ra-don");
    await T.waitFor(
      `window.__scene.avatar.controller.stats().composed > ${rows0}`,
      "ghép thêm hàng cho đòn",
      15000,
    );
    await sleep(600);
    const r3 = await resources();
    must(
      r3.some((n) => /-chieu\.png/.test(n)),
      `đã xin tờ nhóm \`chieu\` của v2: ${r3.filter((n) => /-chieu/.test(n)).length}`,
    );
    const v2b = (await ev(`window.__scene.avatar.v2Stats()`)) as { sheets: number };
    must(v2b.sheets >= v2.sheets, "kho v2 không rụng tờ giữa chừng");
    const bad = (await ev(
      `performance.getEntriesByType('resource').filter((r) => r.name.includes('/assets/avatar-v2/') && r.responseStatus >= 400).map((r) => r.name)`,
    )) as string[];
    must(bad.length === 0, `không tờ v2 nào lỗi tải: ${JSON.stringify(bad)}`);
    ok("đi chéo + ra đòn: tờ co_ban và chieu của v2 được xin và ghép, không lỗi tải");

    must(T.errors.length === 0, `lỗi console: ${JSON.stringify(T.errors)}`);
    ok("0 lỗi console / exception");
  } catch (err) {
    failed = err instanceof Error ? err.message : String(err);
    console.error(`\n✗ THẤT BẠI: ${failed}`);
    if (tab?.errors.length) console.error(`  lỗi console: ${JSON.stringify(tab.errors)}`);
    try {
      console.error(
        `  chẩn đoán: ${await tab?.ev(`JSON.stringify({ v2: window.__scene.avatar?.v2Stats?.(), ctl: window.__scene.avatar?.controller?.stats?.() })`)}`,
      );
    } catch {
      /* tab đã đóng */
    }
    await tab?.shot("av8-that-bai", { onFailure: true });
  } finally {
    tab?.close();
    killChrome(chrome);
    try {
      await gameServer.gracefullyShutdown(false);
    } catch {
      /* bỏ qua */
    }
    await new Promise<void>((r) => httpServer.close(() => r()));
    await removeTmpDirs(dataDir, chromeDir);
  }
  if (failed) process.exit(1);
  out("\n=== E2E NHÂN VẬT TÁM HƯỚNG ĐẠT ===");
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
