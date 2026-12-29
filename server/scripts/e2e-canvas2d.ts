// E2E THẬT đường lùi Canvas2D (không WebGL, #2149 & #3392): Chrome headless KHÔNG CÓ WebGL (`--disable-gpu --disable-3d-apis`: `getContext("webgl") === null` ở mọi bản Chrome,
// kể cả những bản còn giữ SwiftShader khi chỉ có `--disable-gpu`) mở `client/dist` thật. Phaser.AUTO rơi sang Canvas2D (`renderer.type === 1`).
//
// Phần 1 (#2149, cảnh giả `?crowd=` bậc Cao, 390x844, không cần máy chủ):
//   - Xác nhận `renderer.type === Phaser.CANVAS` (1) và `getContext("webgl") === null`.
//   - Ở bản đồ tối / sương dày (Hắc Phong Cốc, Âm Sương Trạch) với sương + thời tiết + nước BẬT: ba lớp phủ `setTint` KHÔNG được dựng;
//     màn hình KHÔNG trắng xoá (chói TB 4 góc <= 180, toàn khung <= 176) và KHÔNG trống.
//
// Phần 2 (#3392, máy chủ Colyseus THẬT, 1280x720, sau khi thu hẹp Phaser chọn lọc #3389):
//   - Đăng nhập vào thế giới thật trên Canvas2D, xác nhận `renderer.type === 1`, `fx-atlas` / `fx-font` dựng đủ, khung hình KHÔNG trống.
//   - Đánh quái thật bằng phím (J chém, K kiếm khí) sinh hiệu ứng + chữ bay, VÀ phát đủ 4 dáng báo trước đòn `warn` (circle, vành khuyên r0, cone, line) + đạn `bolt`
//     (Canvas2D lùi từ shader `BaoTruocPipeline` sang vẽ `Graphics`), 0 lỗi console, khung hình KHÔNG trống.
//   - Mở và đóng các bảng UI chính (Nhân vật, Túi đồ, Nhiệm vụ, Công pháp nạp lười `ui-panels`, Cài đặt, Bản đồ lớn có canvas 2D riêng không trống).
//   - Đổi bản đồ thật qua cổng truyền tống (`lac_ha -> hac_phong`): màn chuyển cảnh chạy, sang phòng đích, `renderer.type === 1`, lớp phủ `setTint` vẫn tắt, khung hình KHÔNG trống.
//   - Xuyên suốt cả hai phần: 0 lỗi console / exception (`T.errors.length === 0`).
//
// Chạy: `npm run build -w client && npm run e2e:canvas2d -w server` (cần google-chrome). Tuỳ chọn: `--measure-only` (chỉ in số đo phần 1).
import { type ChildProcess } from "node:child_process";
import { mkdtempSync } from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import express from "express";
import { Server, matchMaker } from "colyseus";
import { WebSocketTransport } from "@colyseus/ws-transport";
import { DEFAULT_MAP_ID, getMap, roomNameOf } from "@tien-gioi/shared";
import {
  Tab,
  ensureClientDist,
  killChrome,
  listenWithRetry,
  removeTmpDirs,
  shown,
  sleep,
} from "./e2e-kit";
import { launchChrome } from "./e2e-chrome";
import { freePort } from "../src/test-port.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, "../..");
const clientDist = path.resolve(repoRoot, "client/dist");
const pickPort = () => 38000 + Math.floor(Math.random() * 2000);
const out = (m: string) => console.log(m);
const MEASURE_ONLY = process.argv.includes("--measure-only");

/** Ngưỡng "không trắng xoá" (xem phần hiệu chuẩn ở `docs/HIEU_NANG_DI_DONG.md` mục 8). */
export const MAX_CORNER_LUMA = 180;
export const MAX_MEAN_LUMA = 176;
/** Ngưỡng "khung hình không trống" (#3392): canvas 1 màu trơn (đen/trắng/nền rỗng) có stddev = 0 và 1 nhóm màu. */
export const MIN_FRAME_STDDEV = 5;
export const MIN_COLOR_BUCKETS = 8;

export interface CanvasFrameStats {
  w: number;
  h: number;
  mean: number;
  corners: number;
  nearWhite: number;
  stddev: number;
  distinctBuckets: number;
  isBlank: boolean;
}

/**
 * Hàm thuần cốt lõi phân tích bộ đệm RGBA từ `ctx.getImageData(0, 0, w, h).data`:
 * KHÔNG tham chiếu biến ngoài phạm vi để dùng chung một nguồn chân lý duy nhất cho cả Node (`analyzeCanvasFrame`)
 * lẫn trình duyệt (`measureCanvasExpr` tuần tự hoá trực tiếp qua `.toString()`).
 */
function analyzeCanvasFrameCore(
  data: Uint8ClampedArray | Uint8Array | readonly number[],
  w: number,
  h: number,
  minStddev: number,
  minBuckets: number,
): CanvasFrameStats {
  const n = w * h;
  if (n <= 0 || data.length < n * 4) {
    return {
      w,
      h,
      mean: 0,
      corners: 0,
      nearWhite: 0,
      stddev: 0,
      distinctBuckets: 0,
      isBlank: true,
    };
  }
  let sum = 0;
  let sumSq = 0;
  let white = 0;
  const buckets = new Set<number>();
  // Lấy mẫu nhóm màu theo bước nhỏ để nhanh trên 1280x720 mà vẫn quét đều toàn khung
  const step = Math.max(1, Math.floor(Math.sqrt(n / 16000)));
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const r = data[i]!;
      const g = data[i + 1]!;
      const b = data[i + 2]!;
      const yv = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      sum += yv;
      sumSq += yv * yv;
      if (r >= 235 && g >= 235 && b >= 235) white++;
      if (x % step === 0 && y % step === 0) {
        const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
        buckets.add(key);
      }
    }
  }
  const mean = sum / n;
  const variance = Math.max(0, sumSq / n - mean * mean);
  const stddev = Math.sqrt(variance);

  const cw = Math.max(1, Math.floor(w * 0.12));
  const ch = Math.max(1, Math.floor(h * 0.12));
  const cornerOrigins = [
    [0, 0],
    [w - cw, 0],
    [0, h - ch],
    [w - cw, h - ch],
  ];
  let cs = 0;
  let cn = 0;
  for (let k = 0; k < cornerOrigins.length; k++) {
    const x0 = cornerOrigins[k]![0]!;
    const y0 = cornerOrigins[k]![1]!;
    for (let y = y0; y < y0 + ch; y++) {
      for (let x = x0; x < x0 + cw; x++) {
        const ci = (y * w + x) * 4;
        cs += 0.2126 * data[ci]! + 0.7152 * data[ci + 1]! + 0.0722 * data[ci + 2]!;
        cn++;
      }
    }
  }
  const distinctBuckets = buckets.size;
  return {
    w,
    h,
    mean,
    corners: cn > 0 ? cs / cn : 0,
    nearWhite: white / n,
    stddev,
    distinctBuckets,
    isBlank: stddev < minStddev || distinctBuckets < minBuckets,
  };
}

/**
 * Phân tích bộ đệm RGBA từ `ctx.getImageData(0, 0, w, h).data` của canvas 2D thật:
 * tính độ chói trung bình, độ chói 4 góc (12 % x 12 %), tỉ lệ điểm gần trắng, độ lệch chuẩn độ chói và số nhóm màu (lượng tử 4 bit/kênh) để nhận diện khung trống.
 */
export function analyzeCanvasFrame(
  data: Uint8ClampedArray | Uint8Array | readonly number[],
  w: number,
  h: number,
): CanvasFrameStats {
  return analyzeCanvasFrameCore(data, w, h, MIN_FRAME_STDDEV, MIN_COLOR_BUCKETS);
}

/**
 * Sinh biểu thức đo khung hình canvas 2D chạy ngay trong trình duyệt (dùng chính `analyzeCanvasFrameCore` để không nhân bản công thức và tránh tuần tự hoá hàng triệu byte RGBA qua CDP).
 * Nhận biểu thức JS trả về `HTMLCanvasElement | null`.
 */
export function measureCanvasExpr(canvasExpr: string): string {
  return `(() => {
    const c = ${canvasExpr};
    if (!c || !c.width || !c.height) return JSON.stringify({ ok: false, why: "không thấy canvas hoặc kích thước 0" });
    const ctx = c.getContext("2d");
    if (!ctx) return JSON.stringify({ ok: false, why: "không đọc được canvas 2D" });
    const w = c.width, h = c.height;
    const d = ctx.getImageData(0, 0, w, h).data;
    const analyze = ${analyzeCanvasFrameCore.toString()};
    return JSON.stringify({ ok: true, ...analyze(d, w, h, ${MIN_FRAME_STDDEV}, ${MIN_COLOR_BUCKETS}) });
  })()`;
}

const MEASURE_GAME_CANVAS_JS = measureCanvasExpr(`window.__scene?.game?.canvas`);

async function pressKey(
  t: Tab,
  key: string,
  code: string,
  keyCode: number,
  holdMs = 40,
): Promise<void> {
  await t.send("Input.dispatchKeyEvent", {
    type: "keyDown",
    key,
    code,
    windowsVirtualKeyCode: keyCode,
    nativeVirtualKeyCode: keyCode,
  });
  await sleep(holdMs);
  await t.send("Input.dispatchKeyEvent", {
    type: "keyUp",
    key,
    code,
    windowsVirtualKeyCode: keyCode,
    nativeVirtualKeyCode: keyCode,
  });
}

async function waitFrames(t: Tab, frames = 3): Promise<void> {
  await t.ev(
    `new Promise((resolve) => { let left = ${frames}; const tick = () => (--left <= 0 ? resolve(1) : requestAnimationFrame(tick)); requestAnimationFrame(tick); })`,
  );
}

async function main() {
  out(
    "=== E2E THẬT đường lùi Canvas2D (không WebGL, #2149 & #3392): Chrome headless + máy chủ thật + client đã build ===",
  );
  ensureClientDist(repoRoot);
  const dataDir = mkdtempSync(path.join(os.tmpdir(), "tien-gioi-e2e-canvas2d-data-"));
  const chromeDir = mkdtempSync(path.join(os.tmpdir(), "tien-gioi-e2e-canvas2d-chrome-"));
  process.env.DATA_DIR = dataDir;
  const { defineRooms } = await import("../src/rooms/WorldRoom.js");
  const { addMonster } = await import("../src/systems/test-helpers.js");
  const { syncPublicPos } = await import("../src/systems/movement.js");

  let PORT = await freePort();
  const CDP = await freePort();

  const app = express();
  app.get("/health", (_req, res) => res.json({ ok: true }));
  app.use(express.static(clientDist));
  app.get("*", (_req, res) => res.sendFile(path.join(clientDist, "index.html")));
  const httpServer = http.createServer(app);
  const gameServer = new Server({ transport: new WebSocketTransport({ server: httpServer }) });
  defineRooms(gameServer);
  try {
    PORT = await listenWithRetry(httpServer, PORT, { explicit: false, pick: pickPort });
  } catch (err) {
    await gameServer.gracefullyShutdown(false).catch(() => {});
    await removeTmpDirs(dataDir, chromeDir);
    throw err;
  }

  let chrome: ChildProcess | null = null;
  let tab: Tab | null = null;
  let failed: string | null = null;
  const ok = (m: string) => out(`  ✓ ${m}`);
  const must = (cond: boolean, msg: string) => {
    if (!cond) throw new Error(msg);
  };

  try {
    const launched = await launchChrome({
      cdpPort: CDP,
      userDataDir: chromeDir,
      log: out,
      // KHÔNG dùng cờ GPU mặc định (`getChromeGpuFlags` bật WebGL phần cứng / SwiftShader): ca này cần trình duyệt KHÔNG có WebGL
      customArgs: (port, dir) => [
        "--headless=new",
        "--no-sandbox",
        "--password-store=basic",
        "--disable-gpu",
        "--disable-3d-apis",
        `--remote-debugging-port=${port}`,
        `--user-data-dir=${dir}`,
        "--window-size=1280,720",
        "about:blank",
      ],
    });
    chrome = launched.chrome;
    tab = await Tab.open("A", launched.webSocketDebuggerUrl);
    const T = tab;
    const ev = (expr: string) => T.ev(expr) as Promise<any>;

    const assertCanvas2D = async (where: string) => {
      const gl = await ev(
        `(() => { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl") || c.getContext("experimental-webgl")); })()`,
      );
      must(
        gl === false,
        `${where}: Chrome vẫn có WebGL (cần tắt hoàn toàn bằng --disable-3d-apis)`,
      );
      const type = await ev(`window.__scene.game.renderer.type`);
      must(type === 1, `${where}: renderer.type phải là Phaser.CANVAS (1), nhận ${type}`);
      return type;
    };

    const measureFrame = async (expr = MEASURE_GAME_CANVAS_JS) => {
      const m = JSON.parse(String(await ev(expr))) as {
        ok: boolean;
        why?: string;
      } & CanvasFrameStats;
      must(m.ok === true, `đo canvas lỗi: ${m.why}`);
      return m;
    };

    // ==================== PHẦN 1 (#2149): Chống trắng xoá ở bản đồ tối / sương (390x844) ====================
    out("\n=== PHẦN 1 (#2149): Canvas2D không trắng xoá trên bản đồ tối / sương (390x844) ===");
    await T.send("Emulation.setDeviceMetricsOverride", {
      width: 390,
      height: 844,
      deviceScaleFactor: 1,
      mobile: true,
    });
    // bậc Cao: ánh sáng + vignette + sương đủ (bậc Thấp đã tắt cả ba nên không thấy lỗi)
    const initMock = await T.send("Page.addScriptToEvaluateOnNewDocument", {
      source: `localStorage.setItem("tg_quality", "high"); localStorage.setItem("tg_newbie_guide_dismissed", "1");`,
    });
    const mockScriptId = String(initMock.result?.identifier ?? "");

    const results: Record<string, { corners: number; nearWhite: number; mean: number }> = {};
    for (const mapId of ["hac_phong", "am_suong"]) {
      out(`\n--- bản đồ ${mapId} ---`);
      await T.send("Page.navigate", {
        url: `http://127.0.0.1:${PORT}/?map=${mapId}&crowd=5&debug=1&weather=1&fog=1&water=1`,
      });
      await T.waitFor(
        `!!window.__scene && !!window.__scene.game && !!window.__scene.game.canvas`,
        "cảnh dựng xong",
      );
      const type = await assertCanvas2D(`phần 1 (${mapId})`);
      ok(`renderer.type = ${type} (1 = Canvas2D)`);
      await sleep(1500); // cho vài khung vẽ (cảnh giả, thời tiết, bot)
      const info = JSON.parse(
        String(
          await ev(
            `JSON.stringify({ ambient: !!(window.__scene.lightAmbient && window.__scene.lightAmbient.visible), vignette: !!(window.__scene.lightVignette && window.__scene.lightVignette.visible), fog: (window.__scene.fogImages || []).length })`,
          ),
        ),
      );
      out(
        `  lớp phủ dựng: ánh sáng=${info.ambient} vignette=${info.vignette} sương=${info.fog} mảng`,
      );
      const m = await measureFrame();
      out(
        `  số đo canvas ${m.w}x${m.h}: chói TB ${m.mean.toFixed(1)}, góc ${m.corners.toFixed(1)}, stddev ${m.stddev.toFixed(1)}, nhóm màu ${m.distinctBuckets}, gần trắng ${(m.nearWhite * 100).toFixed(2)} %`,
      );
      results[mapId] = { corners: m.corners, nearWhite: m.nearWhite, mean: m.mean };
      if (MEASURE_ONLY) continue;
      must(
        !info.ambient && !info.vignette && info.fog === 0,
        `Canvas2D vẫn dựng lớp phủ nhuộm bằng setTint (ánh sáng=${info.ambient}, vignette=${info.vignette}, sương=${info.fog})`,
      );
      ok("ba lớp phủ nhuộm bằng setTint KHÔNG được dựng ở Canvas2D");
      must(
        !m.isBlank,
        `khung hình trống ở ${mapId} (stddev=${m.stddev.toFixed(1)}, buckets=${m.distinctBuckets})`,
      );
      must(
        m.corners <= MAX_CORNER_LUMA,
        `bốn góc trắng xoá: chói TB ${m.corners.toFixed(1)} > ${MAX_CORNER_LUMA}`,
      );
      must(
        m.mean <= MAX_MEAN_LUMA,
        `màn hình sáng trắng: chói TB ${m.mean.toFixed(1)} > ${MAX_MEAN_LUMA}`,
      );
      ok(
        `màn hình không trắng xoá và không trống (góc <= ${MAX_CORNER_LUMA}, TB <= ${MAX_MEAN_LUMA}, stddev ${m.stddev.toFixed(1)})`,
      );
    }

    if (!MEASURE_ONLY) {
      // ==================== PHẦN 2 (#3392): Luồng chơi thật trên Canvas2D (1280x720) ====================
      out(
        "\n=== PHẦN 2 (#3392): Luồng chơi thật Canvas2D (vào game, đánh quái + hiệu ứng + báo trước, mở bảng, đổi bản đồ) ===",
      );
      if (mockScriptId) {
        await T.send("Page.removeScriptToEvaluateOnNewDocument", { identifier: mockScriptId });
      }
      await T.send("Emulation.setDeviceMetricsOverride", {
        width: 1280,
        height: 720,
        deviceScaleFactor: 1,
        mobile: false,
      });
      const NAME = "Luu Tinh Canvas";
      const SECRET = "e2e_secret_canvas2d_1111111111";
      await T.send("Page.addScriptToEvaluateOnNewDocument", {
        source:
          `localStorage.setItem("tg_quality", "high"); localStorage.setItem("tg_newbie_guide_dismissed", "1");` +
          ` localStorage.setItem("tien-gioi:name", ${JSON.stringify(NAME)});` +
          ` localStorage.setItem("tien-gioi:secret", ${JSON.stringify(SECRET)});`,
      });

      // 2.1 Đăng nhập vào thế giới thật
      await T.send("Page.navigate", { url: `http://127.0.0.1:${PORT}/?debug=1` });
      await T.waitFor(
        `typeof window.__switchAuthView === 'function' && !!document.getElementById('login-form')`,
        "form đăng nhập",
      );
      await ev(
        `const inp = document.getElementById('login-name'); if (inp) inp.value = ${JSON.stringify(NAME)}; document.getElementById('login-form').requestSubmit(); 1`,
      );
      await T.waitFor(
        `!document.getElementById('ui')?.hidden && !!window.__scene?.room && !!window.__fx && !!document.getElementById('hud-name')?.textContent && (window.__scene?.predX > 0 || window.__scene?.hasMe)`,
        "vào game thật thành công trên Canvas2D",
        45000,
      );
      await assertCanvas2D("vào game thật");
      const fxAssets = JSON.parse(
        String(
          await ev(
            `JSON.stringify({ atlas: !!window.__scene.textures.exists("fx-atlas"), font: !!window.__scene.cache.bitmapFont.exists("fx-font") })`,
          ),
        ),
      );
      must(
        fxAssets.atlas && fxAssets.font,
        `thiếu tài nguyên hiệu ứng trên Canvas2D: ${JSON.stringify(fxAssets)}`,
      );
      await waitFrames(T, 4);
      const startFrame = await measureFrame();
      must(
        !startFrame.isBlank,
        `khung hình vào game trống (stddev=${startFrame.stddev.toFixed(1)}, buckets=${startFrame.distinctBuckets})`,
      );
      ok(
        `vào game thật trên Canvas2D (${startFrame.w}x${startFrame.h}, fx-atlas/fx-font đủ, stddev ${startFrame.stddev.toFixed(1)}, ${startFrame.distinctBuckets} nhóm màu)`,
      );

      // 2.2 Đánh quái thật + hiệu ứng + báo trước đòn 4 dáng (đường lùi Graphics thay shader WebGL)
      const roomId = (await matchMaker.query({ name: roomNameOf(DEFAULT_MAP_ID) }))[0]!.roomId;
      const world = (matchMaker.getLocalRoomById(roomId) as any).world;
      let sid = "";
      world.state.players.forEach((p: any, id: string) => {
        if (p.name === NAME) sid = id;
      });
      must(!!sid, "không tìm thấy người chơi trên máy chủ");
      const me = world.state.players.get(sid);
      me.realm = 2; // có sẵn kiếm khí + đòn đánh mạnh để tạo hiệu ứng rõ
      me.mp = me.maxMp;
      world.map = Object.create(world.map, { monsterCapOf: { value: () => 0 } });
      world.state.monsters.clear();
      world.mctrl.clear();
      const wildX = Math.round(
        getMap(DEFAULT_MAP_ID)!.townPx.x + getMap(DEFAULT_MAP_ID)!.townPx.r + 480,
      );
      const wildY = Math.round(getMap(DEFAULT_MAP_ID)!.townPx.y);
      me.x = wildX;
      me.y = wildY;
      syncPublicPos(me);
      const mob = addMonster(world, "tho", me.x + 42, me.y);
      // Giữ đủ máu để cả 2 đòn J (chém) và K (kiếm khí) đều trúng quái sống, xác nhận rõ từng hiệu ứng và chữ sát thương bay
      mob.m.maxHp = 5000;
      mob.m.hp = 5000;
      const mobMaxHp = mob.m.hp;
      world.mctrl.get(mob.id).nextWander = Infinity;
      world.ctrl.get(sid).lastHitAt = 0;

      await T.waitFor(
        `(() => { const s = window.__scene; const sm = s.state.players.get(s.sid); const ms = s.state.monsters.get(${JSON.stringify(mob.id)}); return s.monsters.size === 1 && s.monsters.has(${JSON.stringify(mob.id)}) && !!ms && ms.hp === ${mobMaxHp} && !!sm && Math.abs(sm.px - ${wildX}) <= 2 && Math.abs(sm.py - ${wildY}) <= 2; })()`,
        "người chơi và quái xuất hiện ngoài trấn",
      );
      await waitFrames(T, 3);

      const fxBefore = JSON.parse(String(await ev(`JSON.stringify(window.__fx.stats())`))) as {
        admitted: number;
        floatsCreated: number;
        emitters: number;
      };

      // Bấm J (đánh thường): khẳng định quái mất máu + dựng vệt chém + phát hạt hiệu ứng + hiện đúng chữ sát thương BitmapText của đòn J
      await pressKey(T, "j", "KeyJ", 74);
      await T.waitFor(
        `(() => {
          const s = window.__scene, st = window.__fx.stats();
          const ms = s.state.monsters.get(${JSON.stringify(mob.id)});
          if (!ms || ms.hp >= ${mobMaxHp}) return false;
          const dmgJ = ${mobMaxHp} - ms.hp;
          const slashBuilt = (s.activeSlashes?.length || 0) + (s.slashPool?.length || 0) >= 1;
          const dmgTextShown = s.children.list.some((c) => c.type === "BitmapText" && c.visible && c.text.includes(String(dmgJ)));
          return slashBuilt && st.admitted > ${fxBefore.admitted} && st.emitters >= 1 && st.floatsCreated > ${fxBefore.floatsCreated} && st.floatsActive >= 1 && dmgTextShown;
        })()`,
        "phím J trúng quái và vẽ vệt chém + hạt + đúng chữ sát thương trên Canvas2D",
      );
      const afterJ = JSON.parse(
        String(
          await ev(
            `JSON.stringify({
              hp: window.__scene.state.monsters.get(${JSON.stringify(mob.id)})?.hp ?? 0,
              st: window.__fx.stats(),
              texts: window.__scene.children.list.filter((c) => c.type === "BitmapText" && c.visible && /\\d/.test(c.text)).map((c) => c.text),
            })`,
          ),
        ),
      ) as {
        hp: number;
        st: { admitted: number; floatsCreated: number; emitters: number };
        texts: string[];
      };

      // Bấm K (kiếm khí): khẳng định quái mất thêm máu + dựng luồng kiếm khí + phát thêm hạt + hiện đúng chữ sát thương của đòn K
      await sleep(150);
      await pressKey(T, "k", "KeyK", 75);
      await T.waitFor(
        `(() => {
          const s = window.__scene, st = window.__fx.stats();
          const ms = s.state.monsters.get(${JSON.stringify(mob.id)});
          if (!ms || ms.hp >= ${afterJ.hp}) return false;
          const dmgK = ${afterJ.hp} - ms.hp;
          const swordBuilt = (s.activeSwords?.length || 0) + (s.swordPool?.length || 0) >= 1;
          const dmgTextShown = s.children.list.some((c) => c.type === "BitmapText" && c.visible && c.text.includes(String(dmgK)));
          return swordBuilt && st.admitted > ${afterJ.st.admitted} && st.floatsActive >= 1 && dmgTextShown;
        })()`,
        "phím K trúng quái và vẽ kiếm khí + hạt + đúng chữ sát thương trên Canvas2D",
      );
      const afterK = JSON.parse(
        String(
          await ev(
            `JSON.stringify({
              hp: window.__scene.state.monsters.get(${JSON.stringify(mob.id)})?.hp ?? 0,
              st: window.__fx.stats(),
              texts: window.__scene.children.list.filter((c) => c.type === "BitmapText" && c.visible && /\\d/.test(c.text)).map((c) => c.text),
            })`,
          ),
        ),
      ) as {
        hp: number;
        st: { admitted: number; floatsCreated: number; emitters: number };
        texts: string[];
      };
      ok(
        `phím J/K trên Canvas2D: HP quái ${mobMaxHp} -> ${afterJ.hp} -> ${afterK.hp}, hạt admitted ${fxBefore.admitted} -> ${afterJ.st.admitted} -> ${afterK.st.admitted} (${afterK.st.emitters} emitter), chữ sát thương [${afterJ.texts.join(",")}] / [${afterK.texts.join(",")}]`,
      );

      // Phát đủ 4 dáng báo trước đòn (`circle`, vành khuyên `r0`, `cone`, `line`) + 1 đạn `bolt` qua đúng kênh máy chủ
      const warnMsgs = [
        { kind: "warn", shape: "circle", x: wildX + 70, y: wildY, r: 80, ms: 2500 },
        { kind: "warn", shape: "circle", x: wildX - 70, y: wildY, r: 95, r0: 45, ms: 2500 },
        {
          kind: "warn",
          shape: "cone",
          x: wildX,
          y: wildY - 50,
          r: 140,
          angle: 0.4,
          arc: 1.1,
          ms: 2500,
        },
        {
          kind: "warn",
          shape: "line",
          x: wildX - 100,
          y: wildY + 60,
          r: 220,
          w: 36,
          angle: 0,
          ms: 2500,
        },
        {
          kind: "bolt",
          x: wildX + 160,
          y: wildY - 20,
          angle: Math.PI,
          speed: 320,
          range: 260,
          element: "hoa",
        },
      ];
      for (const msg of warnMsgs) world.events.fx(msg);
      await T.waitFor(
        `(() => { const st = window.__scene.telegraphs.stats(); return st.warns >= 4 && st.drawnWarns >= 4 && st.spawnedBolts >= 1; })()`,
        "nhận và vẽ đủ 4 dáng báo trước đòn + đạn trên Canvas2D",
      );
      await waitFrames(T, 4);
      const combatFrame = await measureFrame();
      must(
        !combatFrame.isBlank,
        `khung hình giao chiến + báo trước đòn trống (stddev=${combatFrame.stddev.toFixed(1)})`,
      );
      ok(
        `vẽ đủ 4 dáng báo trước đòn + đạn bằng đường lùi Canvas2D (stddev ${combatFrame.stddev.toFixed(1)}, ${combatFrame.distinctBuckets} nhóm màu)`,
      );

      // 2.3 Mở và đóng các bảng UI chính (gồm cả bảng nạp lười `ui-panels` và Bản đồ lớn có canvas 2D)
      const buttonModals: readonly [string, string, string][] = [
        ["btn-char", "char-modal", "Nhân vật"],
        ["btn-bag", "inv-modal", "Túi đồ"],
        ["btn-quest", "quest-modal", "Nhiệm vụ"],
        ["btn-skills", "skills-modal", "Công pháp (ui-panels)"],
        ["btn-settings", "settings-modal", "Cài đặt"],
      ];
      for (const [btnId, modalId, label] of buttonModals) {
        await ev(`document.getElementById(${JSON.stringify(btnId)}).click(); 1`);
        await T.waitFor(shown(modalId), `mở bảng ${label}`);
        await waitFrames(T, 2);
        await pressKey(T, "Escape", "Escape", 27);
        await T.waitFor(`!(${shown(modalId)})`, `đóng bảng ${label}`);
      }
      // Bản đồ lớn (phím M): chờ theo điều kiện canvas 2D vẽ bản đồ lớn hoàn tất (thay vì đếm vài khung cố định dễ lệch nhịp vẽ lại)
      await pressKey(T, "m", "KeyM", 77);
      await T.waitFor(shown("map-modal"), "mở bảng Bản đồ lớn");
      const mapCanvasExpr = measureCanvasExpr(`document.querySelector("#map-modal canvas")`);
      await T.waitFor(
        `(() => { const m = JSON.parse(${mapCanvasExpr}); return m.ok === true && !m.isBlank; })()`,
        "canvas Bản đồ lớn vẽ xong và không trống",
        5000,
      );
      const mapCanvasFrame = await measureFrame(mapCanvasExpr);
      must(
        !mapCanvasFrame.isBlank,
        `canvas Bản đồ lớn trống (stddev=${mapCanvasFrame.stddev.toFixed(1)}, buckets=${mapCanvasFrame.distinctBuckets})`,
      );
      await pressKey(T, "Escape", "Escape", 27);
      await T.waitFor(`!(${shown("map-modal")})`, "đóng bảng Bản đồ lớn");
      ok(
        `mở/đóng 6 bảng UI (Nhân vật, Túi, Nhiệm vụ, Công pháp, Cài đặt, Bản đồ lớn ${mapCanvasFrame.w}x${mapCanvasFrame.h} không trống)`,
      );

      // 2.4 Đổi bản đồ thật qua cổng truyền tống (`lac_ha -> hac_phong`)
      const portal = getMap(DEFAULT_MAP_ID)!.portals[0]!;
      const portalX = Math.round(portal.x);
      const portalY = Math.round(portal.y + 30);
      me.x = portalX;
      me.y = portalY;
      syncPublicPos(me);
      world.ctrl.get(sid).lastHitAt = 0;
      await T.waitFor(
        `(() => { const s = window.__scene; const sm = s.state.players.get(s.sid); return !!s.nearPortal && !!sm && Math.abs(sm.px - ${portalX}) <= 2 && Math.abs(sm.py - ${portalY}) <= 2 && Math.hypot(s.predX - ${portal.x}, s.predY - ${portal.y}) < 80; })()`,
        "đứng trong vùng cổng truyền tống",
      );
      await sleep(700);
      await pressKey(T, "f", "KeyF", 70);
      await T.waitFor(
        `window.__scene?.map?.def?.id === ${JSON.stringify(portal.toMap)} && !!window.__scene?.room`,
        `đổi bản đồ thật sang ${portal.toMap}`,
        30000,
      );
      // Chờ màn chuyển cảnh kết thúc và cảnh mới vẽ xong vài khung
      await T.waitFor(
        `!document.getElementById('scene-transition')?.classList.contains('show')`,
        "màn chuyển cảnh ẩn lại sau khi sang bản đồ mới",
        15000,
      );
      await assertCanvas2D(`sau đổi bản đồ (${portal.toMap})`);
      await waitFrames(T, 5);
      const destOverlay = JSON.parse(
        String(
          await ev(
            `JSON.stringify({ ambient: !!(window.__scene.lightAmbient && window.__scene.lightAmbient.visible), vignette: !!(window.__scene.lightVignette && window.__scene.lightVignette.visible), fog: (window.__scene.fogImages || []).length })`,
          ),
        ),
      );
      must(
        !destOverlay.ambient && !destOverlay.vignette && destOverlay.fog === 0,
        `sau đổi bản đồ sang ${portal.toMap}, Canvas2D vẫn dựng lớp phủ setTint: ${JSON.stringify(destOverlay)}`,
      );
      const destFrame = await measureFrame();
      must(
        !destFrame.isBlank,
        `khung hình bản đồ đích ${portal.toMap} trống (stddev=${destFrame.stddev.toFixed(1)}, buckets=${destFrame.distinctBuckets})`,
      );
      must(
        destFrame.corners <= MAX_CORNER_LUMA && destFrame.mean <= MAX_MEAN_LUMA,
        `bản đồ đích ${portal.toMap} trắng xoá (góc=${destFrame.corners.toFixed(1)}, TB=${destFrame.mean.toFixed(1)})`,
      );
      ok(
        `đổi bản đồ thật ${DEFAULT_MAP_ID} -> ${portal.toMap} trên Canvas2D (stddev ${destFrame.stddev.toFixed(1)}, ${destFrame.distinctBuckets} nhóm màu, góc ${destFrame.corners.toFixed(1)}, TB ${destFrame.mean.toFixed(1)})`,
      );
    }

    must(T.errors.length === 0, `lỗi trang / console: ${T.errors.slice(0, 5).join(" | ")}`);
    ok("0 lỗi console / ngoại lệ xuyên suốt toàn bộ hành trình Canvas2D");
    out(`\nTóm tắt số đo phần 1: ${JSON.stringify(results)}`);
  } catch (err) {
    failed = (err as Error).message;
  } finally {
    tab?.close();
    if (chrome) killChrome(chrome);
    await gameServer.gracefullyShutdown(false).catch(() => {});
    await new Promise<void>((r) => httpServer.close(() => r()));
    await removeTmpDirs(dataDir, chromeDir);
  }
  if (failed) {
    out(`\n✗ ĐỎ: ${failed}`);
    process.exit(1);
  }
  out(
    MEASURE_ONLY
      ? "\n(--measure-only: chỉ in số đo)"
      : "\n✓ XANH: Đường lùi Canvas2D (chống trắng xoá + luồng chơi thật) đạt 100%.",
  );
  process.exit(0);
}

const isMain =
  typeof process.argv[1] === "string" &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isMain) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
