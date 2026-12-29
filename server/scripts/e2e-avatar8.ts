// E2E THẬT nhân vật TÁM HƯỚNG (#2987, gói v2 của N + ô có lề #3119): server Colyseus thật + Chrome headless + client đã build. Từ khi tám hướng BẬT MẶC ĐỊNH (`AVATAR8_DEFAULT`), có BA chế độ qua tham số `--avatar8=`:
//   `none` (mặc định): vào game KHÔNG cờ, đúng điều người chơi gặp: phải ra tám hướng (chạy đủ ca 1-6 dưới đây);
//   `1`: cờ bật tường minh (cùng các ca như `none`); `0`: `?avatar8=0` tắt: ở lại bản 1 (không tải gói v2, trang ghép 1000x416, không lỗi console).
// Kiểm đúng cách người chơi thấy:
//   1. Cờ bật (chế độ `none` / `1`): bảng kê v2 tải về, kho ảnh v2 có tờ đã giải mã (nhân vật của mình được nâng lên v2), KHÔNG tờ nào lỗi (404).
//   2. Trang ghép dùng ô CÓ LỀ: canvas trang 992x544 (16 cột x 8 dòng ô 62x68), không phải 1000x416.
//   3. Đi chéo (giữ hai phím): tờ nhóm `co_ban` của v2 được xin; ra đòn (J): tờ nhóm `chieu` được xin, hàng ghép của đòn lên được trang (số hàng đã ghép tăng).
//      Nhịp phát của đi và đứng đúng `ms` của gói v2 (mục 122).
//   4. Đòn đánh theo TÁM hướng (#2987 mục 4): ra đòn chéo / lên / ngang / sang trái; hình ghép nhận hướng tám phía (`e.dir8`) và vệt lấy ĐÚNG tờ theo `vet` của khung (`slash-len` cho
//      hướng chéo và lên, `slash` cho hướng ngang; lật khi quay trái), đo trong MỘT lượt chạy trong trang (gọi `slash(góc)` rồi lấy mẫu từng khung hình).
//   5. Dời hình theo khung (`doi`: chém lao tới, bóng ở lại, vệt bám sprite, về chỗ cũ sau đòn) và giảm chuyển động tắt độ dời + vệt kể cả giữa đòn.
//   6. Không có lỗi console / exception; ảnh chụp lúc đi chéo và lúc ra đòn (E2E_SHOTS) để đọc bằng mắt.
// Thoát 0 khi đạt, 1 khi sai.
// Chạy: `npm run build -w client && npm run e2e:avatar8 -w server [-- --avatar8=none|1|0] [--slow-frame <ms>]` (cần google-chrome; hoặc `cd server && npx tsx scripts/e2e-avatar8.ts ...`). `--slow-frame <ms>` (hoặc `TG_SLOW_FRAME_MS`) giả khung chậm của runner.
import { type ChildProcess } from "node:child_process";
import { existsSync, mkdtempSync } from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import { Server } from "colyseus";
import { WebSocketTransport } from "@colyseus/ws-transport";
import { DEFAULT_MAP_ID } from "@tien-gioi/shared";
import {
  Tab,
  sleep,
  listenWithRetry,
  removeTmpDirs,
  killChrome,
  ensureClientDist,
} from "./e2e-kit";
import { launchChrome } from "./e2e-chrome";
import { slowFrameMs, slowFrameSource } from "./chrome-slow-frame";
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

/** Chế độ cờ: `none` = không cờ (mặc định mới), `1` = bật tường minh, `0` = tắt. */
const MODES = ["none", "1", "0"] as const;
type Mode = (typeof MODES)[number];
const MODE: Mode = (() => {
  const a = process.argv.find((x) => x.startsWith("--avatar8="));
  const v = a ? a.slice("--avatar8=".length) : "none";
  if (!(MODES as readonly string[]).includes(v))
    throw new Error(`--avatar8= chỉ nhận ${MODES.join(" | ")}, nhận được "${v}"`);
  return v as Mode;
})();
/** Chuỗi truy vấn cờ nối sau `?debug=1`. */
const FLAG_QUERY = MODE === "none" ? "" : `&avatar8=${MODE}`;
/** Ném khi chế độ `0` đã kiểm xong phần của mình (các ca 1-6 chỉ áp dụng khi tám hướng bật). */
class OffCaseDone extends Error {}

async function main() {
  const CDP = await freePort();
  let PORT = await freePort();
  out(
    `=== E2E THẬT nhân vật tám hướng (chế độ cờ: ${MODE}): server Colyseus thật + Chrome headless ===`,
  );
  ensureClientDist(repoRoot);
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
      source: `localStorage.setItem("tg_newbie_guide_dismissed", "1"); localStorage.setItem("tg_quality", "high"); localStorage.setItem("tien-gioi:name", ${JSON.stringify(NAME)}); localStorage.setItem("tien-gioi:secret", ${JSON.stringify(SECRET)});${slowFrameSource(slowFrameMs())}`,
    });
    await T.send("Page.navigate", { url: `http://127.0.0.1:${PORT}/?debug=1${FLAG_QUERY}` });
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

    // ---------------- Chế độ 0 (`?avatar8=0`): ở lại bản 1 ----------------
    if (MODE === "0") {
      out(
        "\n--- Chế độ 0 (?avatar8=0): ở lại bản 1: không tải gói v2, trang ghép 1000x416, không lỗi ---",
      );
      await T.waitFor(
        `window.__scene.textures.getTextureKeys().some((k) => k.startsWith('avatar-page-'))`,
        "bản 1 dựng trang ghép đầu tiên",
        30000,
      );
      await sleep(1500); // chờ yên: nếu mã vẫn xin gói v2 thì lúc này đã có yêu cầu tải
      const r0 = await resources();
      must(
        r0.length === 0,
        `cờ tắt: không được tải gì từ avatar-v2: ${JSON.stringify(r0.slice(0, 5))}`,
      );
      must(
        (await ev(`window.__scene.avatar.v2Stats()`)) === null,
        "cờ tắt: kho ảnh v2 phải là null (v2Stats)",
      );
      const pages0 = (await ev(
        `window.__scene.textures.getTextureKeys().filter((k) => k.startsWith('avatar-page-')).map((k) => { const s = window.__scene.textures.get(k).getSourceImage(); return [k, s.width, s.height]; })`,
      )) as [string, number, number][];
      must(
        pages0.length > 0 && pages0.every(([, w, h]) => w === 1000 && h === 416),
        `cờ tắt: mọi trang ghép phải là 1000x416 (bản 1): ${JSON.stringify(pages0)}`,
      );
      must(T.errors.length === 0, `lỗi console: ${JSON.stringify(T.errors)}`);
      ok(
        `cờ tắt: 0 tải avatar-v2, v2Stats null, ${pages0.length} trang ghép 1000x416, 0 lỗi console`,
      );
      throw new OffCaseDone();
    }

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
    // Nhịp của gói v2 (mục 122): chờ tới khi thân phát đúng hàng rồi đọc số khung và ms mỗi khung của hoạt ảnh Phaser đang phát
    const pace = async (row: string) => {
      const cur = `window.__scene.players.get(window.__scene.sid)?.sprite.anims.currentAnim`;
      await T.waitFor(`!!${cur}?.key.includes("|${row}")`, `thân phát hàng ${row}`, 15000);
      return (await ev(
        `(() => { const a = ${cur}; return [a.key.slice(a.key.lastIndexOf("|") + 1), a.frames.length, Math.round(a.msPerFrame)]; })()`,
      )) as [string, number, number];
    };
    for (const k of ["d", "s"] as const) await key(k, "keyDown");
    const di = await pace("walk-down_right");
    for (const k of ["d", "s"] as const) await key(k, "keyUp");
    must(
      JSON.stringify(di) === '["walk-down_right",8,65]',
      `đi: 8 khung x 65 ms theo gói v2: ${JSON.stringify(di)}`,
    );
    const dung = await pace("idle-"); // hai phím nhả lệch nhau một khung nên hướng đứng có thể là xuống, phải hoặc chéo
    must(
      dung[1] === 8 && dung[2] === 170,
      `đứng: 8 khung x 170 ms theo gói v2: ${JSON.stringify(dung)}`,
    );
    ok("nhịp theo gói v2: đi 8 x 65 ms, đứng 8 x 170 ms");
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
    await ev(`(() => { const sc = window.__scene; sc.players.get(sc.sid).slashUntil = 0; })(); 1`); // bỏ tư thế đang giữ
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
      dx: number; // độ dời hình đang áp (doi): `e.doiX`, `e.doiY`
      dy: number;
      sx: number | null; // vị trí sprite / bóng / vệt thật trong root
      sy: number | null;
      shx: number | null;
      tx: number | null;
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
            out.push({ dir8: (e && e.dir8) || null, vis: !!(tr && tr.visible), key: tr && tr.texture ? tr.texture.key : null, flip: tr ? tr.flipX : null, dx: (e && e.doiX) || 0, dy: (e && e.doiY) || 0, sx: e ? e.sprite.x : null, sy: e ? e.sprite.y : null, shx: e && e.shadow ? e.shadow.x : null, tx: tr ? tr.x : null });
            // freeze: ngừng vòng lặp Phaser ngay khi đã thấy vệt để chụp ảnh đọc bằng mắt (khung vẽ cuối giữ nguyên trên canvas); người gọi bật lại bằng wake()
            if (${freeze} && out.filter((x) => x.vis).length >= 3) { sc.game.loop.sleep(); res(); }
            else if (performance.now() - t0 > 700) res(); else requestAnimationFrame(f);
          }; requestAnimationFrame(f); });
          if (out.filter((x) => x.vis).length >= 3) break;
        }
        hero.slashUntil = 0; // bỏ tư thế đang giữ: phần sau kiểm độ dời về 0 khi hết đòn
        return out;
      })()`)) as Sample[];
    const cases: {
      name: string;
      angle: number;
      dir8: string;
      key: string;
      flip: boolean;
      /** Độ dời hình tối thiểu phải thấy (dấu = chiều: chém lao tới theo hướng nhìn; bảng `doi` của gói v2). 0 = trục đó không dời. */
      lunge: { x: number; y: number };
    }[] = [
      {
        name: "xuống-phải",
        angle: Math.PI / 4,
        dir8: "down_right",
        key: "avatar-fx-slash-len",
        flip: false,
        lunge: { x: 4, y: 4 },
      },
      {
        name: "lên-trái",
        angle: (-3 * Math.PI) / 4,
        dir8: "up_left",
        key: "avatar-fx-slash-len",
        flip: true,
        lunge: { x: -4, y: -4 },
      },
      {
        name: "lên-phải",
        angle: -Math.PI / 4,
        dir8: "up_right",
        key: "avatar-fx-slash-len",
        flip: false,
        lunge: { x: 4, y: -4 },
      },
      {
        name: "lên",
        angle: -Math.PI / 2,
        dir8: "up",
        key: "avatar-fx-slash-len",
        flip: false,
        lunge: { x: 0, y: -6 },
      },
      {
        name: "sang phải",
        angle: 0,
        dir8: "right",
        key: "avatar-fx-slash",
        flip: false,
        lunge: { x: 6, y: 0 },
      },
      {
        name: "sang trái",
        angle: Math.PI,
        dir8: "left",
        key: "avatar-fx-slash",
        flip: true,
        lunge: { x: -6, y: 0 },
      },
    ];
    /** Đứng yên thật: hết tư thế đòn, hết độ dời, rồi qua thêm 12 khung cho tween co giãn trả về chỗ cũ (đếm khung, không đếm giờ). */
    const settled = (when: string) =>
      T.waitFor(
        `(() => { const sc = window.__scene; const e = sc.players.get(sc.sid); if (e.playerAnimState === 'slash' || e.doiX || e.doiY) { window.__calm = null; return false; } window.__calm ??= sc.game.loop.frame; if (sc.game.loop.frame - window.__calm < 12) return false; window.__calm = null; return true; })()`,
        `nhân vật đứng yên ${when}`,
        15000,
      );
    const isDiag = (d: string) => d.includes("_");
    for (const c of cases) {
      const shotName =
        c.dir8 === "down_right"
          ? "av8-4-don-cheo"
          : c.dir8 === "up_left"
            ? "av8-5-don-len-trai"
            : null;
      const restAt = async () =>
        (await ev(
          `(() => { const sc = window.__scene; const e = sc.players.get(sc.sid); return { sx: e.sprite.x, sy: e.sprite.y, shx: e.shadow.x, shy: e.shadow.y, dx: e.doiX || 0, dy: e.doiY || 0 }; })()`,
        )) as {
          sx: number;
          sy: number;
          shx: number;
          shy: number;
          dx: number;
          dy: number;
        };
      await settled("trước đòn");
      const rest = await restAt();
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
      // dời hình theo khung (doi): đúng chiều và đủ lớn ở trục có dời, trục kia không lệch; sprite thật dời đúng bằng `doi`; vệt dời CÙNG sprite
      const peak = (f: (x: Sample) => number, sign: number) =>
        Math.max(...seen.map((x) => sign * f(x)));
      if (c.lunge.x !== 0)
        must(
          peak((x) => x.dx, Math.sign(c.lunge.x)) >= Math.abs(c.lunge.x),
          `đòn ${c.name}: hình phải lao tới >= ${Math.abs(c.lunge.x)} điểm theo trục x (chiều ${Math.sign(c.lunge.x)}): đỉnh thấy ${peak((x) => x.dx, Math.sign(c.lunge.x))}`,
        );
      else
        must(
          seen.every((x) => x.dx === 0),
          `đòn ${c.name}: trục x không được dời`,
        );
      if (c.lunge.y !== 0)
        must(
          peak((x) => x.dy, Math.sign(c.lunge.y)) >= Math.abs(c.lunge.y),
          `đòn ${c.name}: hình phải lao tới >= ${Math.abs(c.lunge.y)} điểm theo trục y (chiều ${Math.sign(c.lunge.y)}): đỉnh thấy ${peak((x) => x.dy, Math.sign(c.lunge.y))}`,
        );
      else
        must(
          seen.every((x) => x.dy === 0),
          `đòn ${c.name}: trục y không được dời`,
        );
      must(
        seen.every((x) => x.sx !== null && Math.abs(x.sx - x.dx) < 1e-6),
        `đòn ${c.name}: sprite.x phải bằng độ dời đang áp`,
      );
      must(
        seen.every((x) => x.shx !== null && Math.abs(x.shx - x.dx) < 1e-6),
        `đòn ${c.name}: bóng dời theo x cùng hình (can = 0 ở đòn chém)`,
      );
      must(
        vis.every(
          (x) =>
            x.tx !== null &&
            x.sx !== null &&
            Math.abs(x.tx - x.sx) <= (isDiag(c.dir8) ? 2.5 : 0.01),
        ),
        `đòn ${c.name}: vệt bám ĐÚNG sprite đã dời (vệt dời thêm dx của bảng neo: <= 2 ở hướng chéo, 0 ở hướng thẳng; lệch hơn là đặt vệt TRƯỚC khi dời hình): ${JSON.stringify(vis.map((x) => [x.tx, x.sx]).slice(0, 6))}`,
      );
      ok(
        `đòn ${c.name}: hình lao tới đỉnh x=${peak((x) => x.dx, Math.sign(c.lunge.x) || 1)}, y=${peak((x) => x.dy, Math.sign(c.lunge.y) || 1)}; vệt bám theo`,
      );
      if (shotName) {
        await T.shot(shotName); // vòng lặp đang ngừng: ảnh có đúng khung có vệt
        await ev(`window.__scene.game.loop.wake(); 1`);
      }
      // hết đòn: độ dời về 0 và sprite / bóng về đúng chỗ cũ (không trôi dần sau nhiều đòn)
      await T.waitFor(
        `(() => { const sc = window.__scene; const e = sc.players.get(sc.sid); return !e.doiX && !e.doiY && !e.doiBX && !e.doiBY; })()`,
        `đòn ${c.name}: độ dời về 0 sau khi hết đòn`,
        8000,
      );
      await settled("sau đòn");
      const after = await restAt();
      must(
        after.sx === rest.sx && after.shx === rest.shx && after.shy === rest.shy,
        `đòn ${c.name}: sprite / bóng không về chỗ cũ: trước ${JSON.stringify(rest)}, sau ${JSON.stringify(after)}`,
      );
      must(
        Math.abs(after.sy - rest.sy) < 1e-6,
        `đòn ${c.name}: sprite.y không về chỗ cũ (trôi): trước ${rest.sy}, sau ${after.sy}`,
      );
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

    // ---------------- Ca 5: giảm chuyển động tắt độ dời + vệt, kể cả GIỮA đòn ----------------
    out(
      "\n--- Ca 5: bật giảm chuyển động giữa lúc hình đang lao tới: độ dời về 0 và vệt tắt; đòn sau không dời ---",
    );
    const r5 = (await ev(`(async () => {
      const sc = window.__scene; const me = () => sc.players.get(sc.sid);
      const setRm = (on) => { const c = document.getElementById('set-reduced-motion'); c.checked = on; c.dispatchEvent(new Event('change')); };
      const frame = () => new Promise((r) => requestAnimationFrame(() => r()));
      const nap = (ms) => new Promise((r) => setTimeout(r, ms));
      const read = () => { const e = me(); const tr = e.fxTrail; return { dx: e.doiX || 0, dy: e.doiY || 0, sx: e.sprite.x, shx: e.shadow ? e.shadow.x : 0, vis: !!(tr && tr.visible) }; };
      // giữ tư thế đòn và phát lại (như Ca 4): tư thế thật chỉ 220 ms, máy chậm thì không thấy độ dời, và "đòn mới không dời" thành xanh rỗng
      const hold = () => { if (sc.facing === 0) me().slashUntil = sc.time.now + 5000; };
      const replay = () => { const e = me(); if (e.playerAnimState === 'slash' && !e.sprite.anims.isPlaying) e.sprite.anims.restart(); };
      const t00 = performance.now(); let peaked = false;
      while (performance.now() - t00 < 12000 && !peaked) {
        sc.slash(0);
        hold();
        const t0 = performance.now();
        while (performance.now() - t0 < 700) { await frame(); replay(); if (read().dx >= 6) { peaked = true; break; } }
        if (!peaked) await nap(400);
      }
      if (!peaked) { return { peaked: false }; }
      setRm(true); // ĐỒNG BỘ ngay lúc đang lao tới
      const mid = [];
      for (let i = 0; i < 12; i++) { await frame(); replay(); mid.push(read()); }
      await nap(900); // hết hồi chiêu
      me().slashUntil = 0; sc.nextSlash = 0;
      sc.slash(0);
      hold();
      const fresh = [];
      for (let i = 0; i < 20; i++) { await frame(); replay(); fresh.push(read()); }
      me().slashUntil = 0;
      setRm(false);
      return { peaked: true, mid, fresh };
    })()`)) as {
      peaked: boolean;
      mid?: { dx: number; dy: number; sx: number; shx: number; vis: boolean }[];
      fresh?: { dx: number; dy: number; sx: number; shx: number; vis: boolean }[];
    };
    must(r5.peaked, "Ca 5: không thấy hình lao tới (dx >= 6) để thử bật giảm chuyển động giữa đòn");
    const zero = (x: { dx: number; dy: number; sx: number; shx: number; vis: boolean }) =>
      x.dx === 0 && x.dy === 0 && x.sx === 0 && x.shx === 0 && !x.vis;
    must(
      r5.mid!.slice(1).every(zero),
      `Ca 5: bật giảm chuyển động giữa đòn: từ khung thứ 2 độ dời phải về 0, sprite / bóng về chỗ cũ, vệt tắt: ${JSON.stringify(r5.mid!.slice(0, 5))}`,
    );
    must(
      r5.fresh!.length === 20 && r5.fresh!.every(zero),
      `Ca 5: đòn mới khi đang giảm chuyển động KHÔNG dời hình / không vệt: ${JSON.stringify(r5.fresh!.filter((x) => !zero(x)).slice(0, 3))}`,
    );
    ok("giảm chuyển động: độ dời và vệt tắt ngay giữa đòn, đòn sau đứng yên tại chỗ");

    must(T.errors.length === 0, `lỗi console: ${JSON.stringify(T.errors)}`);
    ok("0 lỗi console / exception");
  } catch (err) {
    if (!(err instanceof OffCaseDone)) {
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
    }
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
