// E2E THẬT nhân vật TÁM HƯỚNG `?avatar8=1` (#2987, gói v2 của N + ô có lề #3119): server Colyseus thật + Chrome headless + client đã build, vào game thật với cờ bật. Kiểm đúng cách người chơi thấy:
//   1. Cờ bật: bảng kê v2 tải về, kho ảnh v2 có tờ đã giải mã (nhân vật của mình được nâng lên v2), KHÔNG tờ nào lỗi (404).
//   2. Trang ghép dùng ô CÓ LỀ: canvas trang 992x544 (16 cột x 8 dòng ô 62x68), không phải 1000x416.
//   3. Đi chéo (giữ hai phím): tờ nhóm `co_ban` của v2 được xin; ra đòn (J): tờ nhóm `chieu` được xin, hàng ghép của đòn lên được trang (số hàng đã ghép tăng).
//   4. Đòn đánh theo TÁM hướng (#2987 mục 4): ra đòn chéo / lên / ngang / sang trái; hình ghép nhận hướng tám phía (`e.dir8`) và vệt lấy ĐÚNG tờ theo `vet` của khung (`slash-len` cho
//      hướng chéo và lên, `slash` cho hướng ngang; lật khi quay trái), đo trong MỘT lượt chạy trong trang (gọi `slash(góc)` rồi lấy mẫu từng khung hình).
//   5. Không có lỗi console / exception; ảnh chụp lúc đi chéo và lúc ra đòn (E2E_SHOTS) để đọc bằng mắt.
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
    // Tư thế đòn đánh chỉ giữ SLASH_MS = 220 ms: máy chậm (một khung > 220 ms) thì hết hạn trước lần cập nhật kế và không hàng đòn nào được ghép. Chờ tới khi phím J THẬT đã ra đòn
    // (`lastAttack` đổi), rồi giữ tư thế trong CÙNG lượt đó.
    const atk0 = (await ev(`window.__scene.lastAttack?.at ?? -1`)) as number;
    await key("j", "keyDown");
    await T.waitFor(
      `(() => { const sc = window.__scene; if (!((sc.lastAttack?.at ?? -1) > ${atk0})) return false; sc.players.get(sc.sid).slashUntil = sc.time.now + 5000; return true; })()`,
      "phím J ra đòn",
      15000,
    );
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

    // ---------------- Ca 4: đòn tám hướng + vệt theo `vet` ----------------
    out(
      "\n--- Ca 4: đòn đánh theo tám hướng: hướng của hình ghép + tờ vệt đúng theo `vet` của khung ---",
    );
    // Gọi `slash(góc)` ĐỒNG BỘ rồi lấy mẫu từng khung hình trong CÙNG lượt chạy trong trang (máy tải cao làm trang đứng hình giữa hai lệnh CDP). Hàng ghép của đòn ở hướng mới có thể chưa
    // xong lúc đầu (khi đó thân là bản dựng sẵn, chưa có vệt): lặp lại đòn cho tới khi thấy >= 3 mẫu có vệt hoặc hết hạn.
    type Sample = {
      dir8: string | null;
      vis: boolean;
      key: string | null;
      flip: boolean | null;
      st: string | null;
      d: number;
    };
    const strike = async (angle: number, freeze = false): Promise<Sample[]> =>
      (await ev(`(async () => {
        const sc = window.__scene; const out = [];
        const t00 = performance.now();
        // vệt của hướng TRƯỚC còn đứng trên màn hình (tư thế đang được giữ): bỏ tư thế rồi chờ vệt tắt, để mẫu đầu không phải của ca cũ
        const hero = sc.players.get(sc.sid); hero.slashUntil = 0;
        while (hero.fxTrail && hero.fxTrail.visible && performance.now() - t00 < 12000) await new Promise((res) => requestAnimationFrame(res));
        while (performance.now() - t00 < 12000) {
          sc.slash(${angle});
          // giữ tư thế đòn (xem ca 3): hoạt ảnh đánh chạy một lượt rồi đứng ở khung cuối (khung cuối có vệt), nên không phụ thuộc tốc độ khung. \`slash()\` còn hồi chiêu thì không đổi gì.
          const me = sc.players.get(sc.sid); if (me && sc.facing === ${angle}) me.slashUntil = sc.time.now + 5000;
          const t0 = performance.now();
          await new Promise((res) => { const f = () => {
            const e = sc.players.get(sc.sid); const tr = e && e.fxTrail;
            // đòn chạy xong thì đứng ở khung cuối, mà khung cuối của vài hướng (lên) không khai vệt: phát lại để vệt lặp lại, không phụ thuộc tốc độ khung
            if (e && e.playerAnimState === 'slash' && !e.sprite.anims.isPlaying) e.sprite.anims.restart();
            out.push({ dir8: (e && e.dir8) || null, vis: !!(tr && tr.visible), key: tr && tr.texture ? tr.texture.key : null, flip: tr ? tr.flipX : null, st: (e && e.playerAnimState) || null, d: Math.round(sc.game.loop.delta) });
            // freeze: ngừng vòng lặp Phaser ngay khi đã thấy vệt để chụp ảnh đọc bằng mắt (khung vẽ cuối giữ nguyên trên canvas); người gọi bật lại bằng wake()
            if (${freeze} && out.filter((x) => x.vis).length >= 3) { sc.game.loop.sleep(); res(); }
            else if (performance.now() - t0 > 700) res(); else requestAnimationFrame(f);
          }; requestAnimationFrame(f); });
          if (out.filter((x) => x.vis).length >= 3) break;
        }
        return out;
      })()`)) as Sample[];
    const cases: { name: string; angle: number; dir8: string; key: string; flip: boolean }[] = [
      {
        name: "xuống-phải",
        angle: Math.PI / 4,
        dir8: "down_right",
        key: "avatar-fx-slash-len",
        flip: false,
      },
      {
        name: "lên-trái",
        angle: (-3 * Math.PI) / 4,
        dir8: "up_left",
        key: "avatar-fx-slash-len",
        flip: true,
      },
      {
        name: "lên-phải",
        angle: -Math.PI / 4,
        dir8: "up_right",
        key: "avatar-fx-slash-len",
        flip: false,
      },
      { name: "lên", angle: -Math.PI / 2, dir8: "up", key: "avatar-fx-slash-len", flip: false },
      { name: "sang phải", angle: 0, dir8: "right", key: "avatar-fx-slash", flip: false },
      { name: "sang trái", angle: Math.PI, dir8: "left", key: "avatar-fx-slash", flip: true },
    ];
    for (const c of cases) {
      const shotName =
        c.dir8 === "down_right"
          ? "av8-4-don-cheo"
          : c.dir8 === "up_left"
            ? "av8-5-don-len-trai"
            : null;
      const seen = await strike(c.angle, shotName !== null);
      const vis = seen.filter((x) => x.vis);
      if (vis.length < 3) out(`  [chẩn đoán] ${JSON.stringify(seen.slice(0, 16))}`);
      must(
        vis.length >= 3,
        `đòn ${c.name}: chỉ ${vis.length} mẫu có vệt / ${seen.length} mẫu (hàng ghép của đòn chưa lên?)`,
      );
      must(
        seen.some((x) => x.dir8 === c.dir8),
        `đòn ${c.name}: hình ghép nhận hướng tám phía ${c.dir8}: ${JSON.stringify([...new Set(seen.map((x) => x.dir8))])}`,
      );
      must(
        vis.every((x) => x.key === c.key),
        `đòn ${c.name}: vệt phải là tờ ${c.key}: ${JSON.stringify([...new Set(vis.map((x) => x.key))])}`,
      );
      must(
        vis.every((x) => x.flip === c.flip),
        `đòn ${c.name}: vệt ${c.flip ? "phải" : "không"} lật: ${JSON.stringify([...new Set(vis.map((x) => x.flip))])}`,
      );
      ok(`đòn ${c.name}: hướng ${c.dir8}, ${vis.length} mẫu vệt ${c.key}${c.flip ? " (lật)" : ""}`);
      if (shotName) {
        await T.shot(shotName); // vòng lặp đang ngừng: ảnh có đúng khung có vệt
        await ev(`window.__scene.game.loop.wake(); 1`);
      }
    }
    must(
      (await tab.ev(`!!window.__scene.textures.exists('avatar-fx-slash-len')`)) === true,
      "texture vệt `avatar-fx-slash-len` đã dựng",
    );
    const badFx = (await ev(
      `performance.getEntriesByType('resource').filter((r) => r.name.includes('/assets/avatar-v2-fx/') && r.responseStatus >= 400).map((r) => r.name)`,
    )) as string[];
    must(badFx.length === 0, `không tờ vệt mới nào lỗi tải: ${JSON.stringify(badFx)}`);
    ok("đòn tám hướng: hình ghép đúng hướng, vệt đúng tờ, không lỗi tải tờ vệt mới");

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
