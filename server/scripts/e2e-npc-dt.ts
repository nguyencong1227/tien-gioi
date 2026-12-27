// E2E THẬT NPC nhiều khung (#3114): server Colyseus thật + Chrome headless + client đã build; người chơi đứng giữa trấn Lạc Hà (sáu NPC có dải: NPC-01, 02, 03, 13, 14, 15). Kiểm đúng cách người chơi thấy:
//   1. Bậc Cao: manifest + dải của NPC trong bản đồ được nạp LƯỜI qua mạng; sprite NPC đổi sang texture `npcdt-<id>-<n>`, gốc theo `neo`; theo thời gian KHUNG ĐỔI (đứng thở / động tác nghề), nhãn tên và dấu nhiệm vụ không đổi.
//   2. Đổi sang bậc Thấp: sprite NPC trở về hình đứng `npc-<id>` (gốc 0,5) và mọi texture `npcdt-` bị gỡ khỏi bộ nhớ; về Cao thì nạp lại.
//   3. Giảm chuyển động: giữ hình đứng, không xin tải.
//   4. Bộ nhớ: số texture NPC sống <= số NPC có dải của bản đồ; 0 lỗi console.
// Ảnh: đặt `E2E_SHOTS=<thư mục>`. Thoát 0 khi đạt, 1 khi sai.
// Chạy: `npm run build -w client && cd server && npx tsx scripts/e2e-npc-dt.ts` (cần google-chrome). `--slow-frame <ms>` (hoặc `TG_SLOW_FRAME_MS`) giả khung chậm của runner; lệnh: `npm run e2e:npc-dt -w server`.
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
import { slowFrameMs, slowFrameSource } from "./chrome-slow-frame";
import { freePort } from "../src/test-port.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, "../..");
const clientDist = path.resolve(repoRoot, "client/dist");
const out = (m: string) => console.log(m);

async function main() {
  const CDP = await freePort();
  let PORT = await freePort();
  out("=== E2E THẬT NPC nhiều khung: server Colyseus thật + Chrome headless ===");
  if (!existsSync(path.join(clientDist, "index.html"))) {
    execSync("npm run build -w client", { cwd: repoRoot, stdio: "inherit" });
  }
  if (!existsSync(path.join(clientDist, "assets/npc-dt/manifest.json")))
    throw new Error("client/dist thiếu assets/npc-dt (cần bản build có gói NPC #3127)");
  const dataDir = mkdtempSync(path.join(os.tmpdir(), "tien-gioi-e2e-npcdt-data-"));
  const chromeDir = mkdtempSync(path.join(os.tmpdir(), "tien-gioi-e2e-npcdt-chrome-"));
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
  const NAME = "Npc Nhieu Khung";
  const SECRET = "e2e_secret_npcdt_11111111111111";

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
    tab = await Tab.open("NPC", launched.webSocketDebuggerUrl);
    const T = tab;
    const ev = (e: string) => T.ev(e);
    await T.send("Page.addScriptToEvaluateOnNewDocument", {
      source: `localStorage.setItem("tg_newbie_guide_dismissed", "1"); localStorage.setItem("tg_quality", "high"); localStorage.setItem("tien-gioi:name", ${JSON.stringify(NAME)}); localStorage.setItem("tien-gioi:secret", ${JSON.stringify(SECRET)});${slowFrameSource(slowFrameMs())}`,
    });
    await T.send("Page.navigate", { url: `http://127.0.0.1:${PORT}/?debug=1` });
    await T.waitFor(
      `typeof window.__switchAuthView === 'function' && !!document.getElementById('login-form')`,
      "form đăng nhập",
    );
    await ev(
      `const inp = document.getElementById('login-name'); if (inp) inp.value = ${JSON.stringify(NAME)}; document.getElementById('login-form').requestSubmit(); 1`,
    );
    await T.waitFor(
      `!document.getElementById('ui')?.hidden && !!window.__scene?.room && !!window.__scene?.npcDt && window.__scene.npcs.size > 0`,
      "vào game thành công và cảnh có NPC + lớp NPC nhiều khung",
      45000,
    );

    /** Trạng thái các NPC của cảnh: khoá texture đang dùng, khung, gốc xoay. */
    const npcs = async () =>
      (await ev(
        `[...window.__scene.npcs.values()].map((e) => ({ id: e.id, key: e.sprite.texture.key, frame: String(e.sprite.frame.name), ox: e.sprite.originX, oy: e.sprite.originY, label: e.nameLabel.text, x: e.x, y: e.y }))`,
      )) as {
        id: string;
        key: string;
        frame: string;
        ox: number;
        oy: number;
        label: string;
        x: number;
        y: number;
      }[];
    const stats = async () =>
      (await ev(`window.__scene.npcDt.stats()`)) as {
        bound: number;
        ready: number;
        loading: number;
        failed: number;
        frameSets: number;
      };
    const dtKeys = async () =>
      (await ev(
        `window.__scene.textures.getTextureKeys().filter((k) => k.startsWith('npcdt-'))`,
      )) as string[];
    const setQuality = (v: string) =>
      ev(
        `(() => { const s = document.getElementById('set-quality'); s.value = ${JSON.stringify(v)}; s.dispatchEvent(new Event('change')); })(); 1`,
      );

    // ---------------- Ca 1: bậc Cao nạp và phát ----------------
    out("\n--- Ca 1: bậc Cao: dải nạp lười, sprite đổi sang dải, khung đổi theo giờ ---");
    await T.waitFor(
      `window.__scene.npcDt.stats().ready > 0 && window.__scene.npcDt.stats().loading === 0`,
      "các dải NPC đã nạp xong",
      30000,
    );
    const s1 = await stats();
    must(s1.bound >= 4, `Lạc Hà có >= 4 NPC dùng hình đứng của atlas: ${s1.bound}`);
    must(s1.ready === s1.bound - s1.failed && s1.ready >= 4, `dải đã nạp ${s1.ready}/${s1.bound}`);
    const a = await npcs();
    const dt = a.filter((n) => n.key.startsWith("npcdt-"));
    must(dt.length === s1.ready, `${dt.length} sprite NPC đã đổi sang dải (khớp ${s1.ready})`);
    for (const n of dt) {
      const m = (await ev(
        `fetch('/assets/npc-dt/manifest.json').then((r) => r.json()).then((j) => j.sheets[${JSON.stringify(n.id)}])`,
      )) as { w: number; h: number; neo: [number, number] };
      must(
        Math.abs(n.ox - m.neo[0] / m.w) < 1e-6 && Math.abs(n.oy - m.neo[1] / m.h) < 1e-6,
        `${n.id}: gốc theo neo (${n.ox.toFixed(3)}, ${n.oy.toFixed(3)})`,
      );
    }
    ok(`${dt.length} NPC trong Lạc Hà đã đổi sang dải; gốc xoay theo \`neo\``);
    // khung đổi theo giờ: lấy mẫu 6 s, mỗi NPC TRONG TẦM NHÌN phải thấy >= 3 khung khác nhau. Trấn rộng hơn màn hình (mục 114) nên có NPC ở ngoài: chúng đứng yên cho đỡ tốn máy
    const trongTam = (await ev(
      `[...window.__scene.npcs.values()].filter((e) => window.__scene.inView(e.x, e.y, 80)).map((e) => e.id)`,
    )) as string[];
    const seen = new Map<string, Set<string>>();
    const t0 = Date.now();
    while (Date.now() - t0 < 6000) {
      for (const n of await npcs()) {
        if (!n.key.startsWith("npcdt-")) continue;
        const set = seen.get(n.id) ?? new Set<string>();
        set.add(n.frame);
        seen.set(n.id, set);
      }
      await sleep(60);
    }
    const thay = [...seen].filter(([id]) => trongTam.includes(id));
    must(thay.length >= 3, `có >= 3 NPC nhiều khung trong tầm nhìn từ giữa trấn: ${thay.length}`);
    for (const [id, set] of thay)
      must(set.size >= 3, `${id}: thấy ${set.size} khung khác nhau trong 6 s`);
    for (const [id, set] of seen)
      if (!trongTam.includes(id))
        must(set.size === 1, `${id} ở ngoài tầm nhìn mà vẫn đổi ${set.size} khung`);
    const s1b = await stats();
    must(s1b.frameSets > 20, `đã đổi khung ${s1b.frameSets} lần`);
    ok(
      `khung đổi theo giờ: ${thay.length} NPC trong tầm nhìn, mỗi NPC >= 3 khung khác nhau trong 6 s (tổng ${s1b.frameSets} lần đổi)`,
    );
    must(
      a.every((n) => n.label.length > 0),
      "nhãn tên NPC vẫn còn",
    );
    must((await dtKeys()).length === dt.length, "mỗi NPC một texture dải");
    await T.shot("npc-1-cao");

    // ---------------- Ca 2: bậc Thấp ----------------
    out("\n--- Ca 2: đổi sang bậc Thấp: về hình đứng, gỡ texture ---");
    await setQuality("low");
    await T.waitFor(
      `window.__scene.npcDt.stats().ready === 0 && window.__scene.textures.getTextureKeys().filter((k) => k.startsWith('npcdt-')).length === 0`,
      "bậc Thấp: gỡ hết dải",
      15000,
    );
    const b = await npcs();
    must(
      b.every(
        (n) =>
          n.key === `npc-${n.id}` && Math.abs(n.ox - 0.5) < 1e-6 && Math.abs(n.oy - 0.5) < 1e-6,
      ),
      `mọi NPC về hình đứng npc-<id>, gốc 0,5: ${JSON.stringify(b.map((n) => n.key))}`,
    );
    ok("bậc Thấp: NPC về hình đứng, 0 texture dải");
    await sleep(800);
    must((await dtKeys()).length === 0, "bậc Thấp không nạp lại");
    await setQuality("high");
    await T.waitFor(
      `window.__scene.npcDt.stats().ready > 0 && window.__scene.npcDt.stats().loading === 0`,
      "về bậc Cao: nạp lại dải",
      30000,
    );
    ok("về bậc Cao: nạp lại dải");

    // ---------------- Ca 3: giảm chuyển động ----------------
    out("\n--- Ca 3: bật giảm chuyển động: giữ hình đứng ---");
    await ev(
      `(() => { const c = document.getElementById('set-reduced-motion'); if (!c) return 0; c.checked = true; c.dispatchEvent(new Event('change')); return 1; })()`,
    );
    const hasToggle = (await ev(`!!document.getElementById('set-reduced-motion')`)) as boolean;
    if (hasToggle) {
      await T.waitFor(
        `window.__scene.npcDt.stats().ready === 0 && window.__scene.textures.getTextureKeys().filter((k) => k.startsWith('npcdt-')).length === 0`,
        "giảm chuyển động: gỡ hết dải",
        15000,
      );
      ok("giảm chuyển động: NPC về hình đứng, 0 texture dải");
    } else out("  (bỏ qua: giao diện không có công tắc giảm chuyển động)");

    must(T.errors.length === 0, `lỗi console: ${JSON.stringify(T.errors)}`);
    ok("0 lỗi console / exception");
  } catch (err) {
    failed = err instanceof Error ? err.message : String(err);
    console.error(`\n✗ THẤT BẠI: ${failed}`);
    if (tab?.errors.length) console.error(`  lỗi console: ${JSON.stringify(tab.errors)}`);
    try {
      console.error(
        `  chẩn đoán: ${await tab?.ev(`JSON.stringify({ st: window.__scene.npcDt.stats(), npcs: [...window.__scene.npcs.values()].map((e) => [e.id, e.sprite.texture.key]) })`)}`,
      );
    } catch {
      /* tab đã đóng */
    }
    await tab?.shot("npc-that-bai", { onFailure: true });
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
  out("\n=== E2E NPC NHIỀU KHUNG ĐẠT ===");
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
