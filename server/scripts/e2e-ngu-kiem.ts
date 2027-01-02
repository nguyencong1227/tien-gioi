// E2E THẬT ngự kiếm (mục 138.2, #3742): server Colyseus thật (trong tiến trình, dữ liệu tạm, KHÔNG cổng 2567) + Chrome headless + client đã build.
//  1. Cờ `NGU_KIEM` tắt: nút ngự kiếm ẩn, phím 5 không làm gì.
//  2. Cờ bật: nút hiện; phím 5 -> đứng yên trong lúc vận dù đang giữ phím đi (client đoán VÀ máy chủ) -> bay.
//  3. Bay qua nước, sai lệch đoán trước nhỏ suốt quãng; hình nhấc lên; giữa nước bấm đáp thì vẫn bay.
//  4. Bay về bờ rồi đáp: hình hạ xuống, đi bộ lại được.
// Chạy: `npm run build -w client && npm run e2e:ngu-kiem -w server` (cần google-chrome); nhận `--slow-frame <ms>`.
import { type ChildProcess } from "node:child_process";
import { mkdtempSync } from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import { Server, matchMaker } from "colyseus";
import { WebSocketTransport } from "@colyseus/ws-transport";
import { HEARTBEAT_MSG, PLAYER_RADIUS, T as O, TILE, canLandAt } from "@tien-gioi/shared";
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
const pickPort = () => 40000 + Math.floor(Math.random() * 2000);
const out = (m: string) => console.log(m);
const ok = (m: string) => out(`  ✓ ${m}`);
const must = (cond: boolean, msg: string) => {
  if (!cond) throw new Error(msg);
};
/** Lệch đoán trước lớn nhất chấp nhận khi đang bay (px). Hằng riêng của ca kiểm. */
const MAX_CORR_PX = 12; // bản đúng đo 0; client đoán bằng tốc độ / va chạm đi bộ đo ~39
/** Hình của mình không được giật lùi quá mức này khi bay thẳng (px). */
const MAX_BACK_PX = 4;

const KEY_5 = { key: "5", code: "Digit5", vk: 53 };
const KEY_D = { key: "d", code: "KeyD", vk: 68 };
const KEY_A = { key: "a", code: "KeyA", vk: 65 };
type Key = typeof KEY_5;

async function key(tab: Tab, k: Key, type: "rawKeyDown" | "keyUp") {
  await tab.send("Input.dispatchKeyEvent", {
    type,
    key: k.key,
    code: k.code,
    windowsVirtualKeyCode: k.vk,
    nativeVirtualKeyCode: k.vk,
  });
}
async function press(tab: Tab, k: Key) {
  await key(tab, k, "rawKeyDown");
  await key(tab, k, "keyUp");
}

async function until(fn: () => unknown, label: string, ms = 15000) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    if (await fn()) return;
    await sleep(60);
  }
  throw new Error(`Hết thời gian chờ (${ms} ms): ${label}`);
}

/** Hàng có 5 ô đất thoáng ngoài khu an toàn rồi tới dải nước về bên phải; lấy dải RỘNG nhất (tối đa 16 ô) để nhả phím trễ không bay qua mất. */
function findShore(map: import("@tien-gioi/shared").GameMap) {
  const mid = (t: number) => (t + 0.5) * TILE;
  let best: { x: number; y: number; water: number; width: number } | undefined;
  for (let ty = 4; ty < map.def.h - 4; ty++)
    for (let tx = 4; tx < map.def.w - 16; tx++) {
      const y = mid(ty);
      const land = [0, 1, 2, 3, 4].every(
        (k) =>
          canLandAt(map, mid(tx + k), y, PLAYER_RADIUS) && !map.inSafe(mid(tx + k), y, TILE * 3),
      );
      if (!land) continue;
      let width = 0;
      while (width < 16 && map.tileAt(tx + 5 + width, ty) === O.Water) width++;
      if (width >= 4 && width > (best?.width ?? 0))
        best = { x: mid(tx + 1), y, water: (tx + 5) * TILE, width };
    }
  if (!best) throw new Error("bản đồ mặc định không có bờ nước phù hợp");
  return best;
}

async function main() {
  const CDP = await freePort();
  let PORT = await freePort();
  out("=== E2E THẬT ngự kiếm ===");
  ensureClientDist(repoRoot);
  const dataDir = mkdtempSync(path.join(os.tmpdir(), "tien-gioi-e2e-nk-data-"));
  const chromeDir = mkdtempSync(path.join(os.tmpdir(), "tien-gioi-e2e-nk-chrome-"));
  process.env.DATA_DIR = dataDir;
  delete process.env.NGU_KIEM;

  // `store.ts` đọc DATA_DIR lúc nạp module: nạp SAU khi đặt biến môi trường
  const { defineRooms } = await import("../src/rooms/WorldRoom.js");
  const { savePlayer, hashSecret } = await import("../src/store.js");
  const { syncPublicPos } = await import("../src/systems/movement.js");

  const app = express();
  app.get("/health", (_req, res) => res.json({ ok: true }));
  app.use(express.static(clientDist));
  app.get("*", (_req, res) => res.sendFile(path.join(clientDist, "index.html")));
  const httpServer = http.createServer(app);
  const gameServer = new Server({ transport: new WebSocketTransport({ server: httpServer }) });
  defineRooms(gameServer);
  PORT = await listenWithRetry(httpServer, PORT, { explicit: false, pick: pickPort });

  let chrome: ChildProcess | null = null;
  let tab: Tab | null = null;
  let failed = false;
  const NAME = "Ngu Kiem E2E";
  const SECRET = "e2e_secret_ngu_kiem_1111111111111";

  try {
    const now = new Date().toISOString();
    await savePlayer({
      name: NAME,
      secretHash: hashSecret(SECRET),
      realm: 4,
      tier: 1,
      exp: 0,
      coin: 0,
      createdAt: now,
      updatedAt: now,
    });
    const launched = await launchChrome({ cdpPort: CDP, userDataDir: chromeDir, log: out });
    chrome = launched.chrome;
    tab = await Tab.open("NK", launched.webSocketDebuggerUrl);
    const T = tab;
    const ev = (expr: string) => T.ev(expr) as Promise<any>;
    await T.send("Page.addScriptToEvaluateOnNewDocument", {
      source:
        `if (location.protocol.startsWith("http")) {` +
        `localStorage.setItem("tg_newbie_guide_dismissed", "1");` +
        `localStorage.setItem("tien-gioi:name", ${JSON.stringify(NAME)});` +
        `localStorage.setItem("tien-gioi:secret", ${JSON.stringify(SECRET)});}` +
        slowFrameSource(slowFrameMs()),
    });

    const enter = async (phase: string) => {
      await T.send("Page.navigate", { url: `http://127.0.0.1:${PORT}/?debug=1` });
      await T.waitFor(
        `typeof window.__switchAuthView === 'function' && !!document.getElementById('login-form')`,
        `form đăng nhập (${phase})`,
      );
      await ev(
        `const i = document.getElementById('login-name'); if (i) i.value = ${JSON.stringify(NAME)}; document.getElementById('login-form').requestSubmit(); 1`,
      );
      await T.waitFor(
        `!document.getElementById('ui')?.hidden && !!window.__scene?.room`,
        `vào game (${phase})`,
        30000,
      );
      const sid = (await ev(`window.__scene.room.sessionId`)) as string;
      const room = matchMaker.getLocalRoomById(await ev(`window.__scene.room.roomId`)) as any;
      // rào chắn: mọi tin gửi lúc vào phòng đã được máy chủ trả lời
      await ev(
        `new Promise((done) => { const r = window.__scene.room;
          const off = r.onMessage(${JSON.stringify(HEARTBEAT_MSG.pong)}, () => { off?.(); done(1); });
          r.send(${JSON.stringify(HEARTBEAT_MSG.ping)}, { t: Date.now() }); })`,
      );
      return { sid, world: room.world as import("../src/world.js").World };
    };
    const hidden = () => ev(`document.getElementById('sk-fly').hidden`) as Promise<boolean>;

    out("\n--- 1. Cờ tắt ---");
    const off = await enter("cờ tắt");
    must(await hidden(), "cờ tắt: nút ngự kiếm phải ẩn");
    await press(T, KEY_5);
    await sleep(1500);
    must(!off.world.state.players.get(off.sid)!.fly, "cờ tắt: phím 5 không được cất cánh");
    ok("cờ tắt: không có nút, phím 5 không làm gì");

    out("\n--- 2. Cờ bật ---");
    process.env.NGU_KIEM = "on";
    await matchMaker.getLocalRoomById(await ev(`window.__scene.room.roomId`))?.disconnect();
    const { sid, world } = await enter("cờ bật");
    await until(async () => !(await hidden()), "nút ngự kiếm hiện");
    const p = world.state.players.get(sid)!;
    const calm = () => {
      world.state.monsters.clear();
      world.mctrl.clear();
    };
    const shore = findShore(world.map);
    calm();
    p.x = shore.x;
    p.y = shore.y;
    syncPublicPos(p);
    /** Độ cao hình đang vẽ (px, âm là lên: độ nhấc cố định hoặc độ dời khung của gói hình) và phi kiếm: "" = không có; "bay <hướng>" khi có vệt gió, không thì "đứng <hướng>"; thêm " lật" nếu tờ kiếm đang lật gương. */
    const me = () =>
      ev(
        `(() => { const e = window.__scene.players.get(window.__scene.sid), k = e.flySword;
          return { lift: (e.flyLift ?? 0) + (e.doiY ?? 0), sword: !k?.visible ? "" : (e.flyWind?.visible ? "bay " : "đứng ") + e.dir8 + (k.flipX ? " lật" : "") }; })()`,
      ) as Promise<{ lift: number; sword: string }>;
    const pred = () => ev(`window.__scene.predX`) as Promise<number>;
    await until(async () => Math.abs((await pred()) - shore.x) < 2, "client tới bờ nước");
    ok("nút hiện; đã đứng ở bờ nước");

    const holding = () => ev(`window.__scene.flight.holding(performance.now())`);
    await press(T, KEY_5);
    await until(holding, "nhận tin vận kiếm");
    await press(T, KEY_5);
    await until(async () => !(await holding()), "bấm lại thì huỷ vận");
    await sleep(1300);
    must(!p.fly, "đã huỷ mà vẫn cất cánh");
    ok("bấm lại lúc đang vận thì huỷ");
    // Đo TRONG trang, mỗi khung, chỉ khi còn đang vận: đọc rời bằng hai lệnh CDP thì trang đứng hình giữa chừng là hết vận và đỏ oan.
    // Lượt nào không kịp đủ mẫu (trang đứng hình) thì đáp, về bờ và đo lại.
    let measured = false;
    for (let attempt = 1; attempt <= 3 && !measured; attempt++) {
      await press(T, KEY_5);
      await until(holding, `nhận tin vận kiếm (lượt đo ${attempt})`);
      const x0 = p.x;
      await ev(
        `(() => { const s = window.__scene; const m = (window.__hold = { n: 0, max: 0 }); let down = false, x0;
          addEventListener("keydown", (e) => { if (e.code === "KeyD") down = true; }, { once: true });
          const f = () => { if (!s.flight.holding(performance.now())) return;
            if (down) { x0 ??= s.predX; m.n++; m.max = Math.max(m.max, Math.abs(s.predX - x0)); }
            requestAnimationFrame(f); }; f(); })(); 1`,
      );
      await key(T, KEY_D, "rawKeyDown");
      let server = 0;
      await until(() => {
        if (p.fly) return true;
        server = Math.max(server, Math.abs(p.x - x0));
        return false;
      }, "cất cánh");
      await until(async () => !(await holding()), "client hết vận");
      await key(T, KEY_D, "keyUp");
      const m = (await ev(`window.__hold`)) as { n: number; max: number };
      must(server < 1 && m.max < 1, `đang vận mà vẫn đi: máy chủ ${server}, client ${m.max}`);
      measured = m.n >= 3;
      if (!measured) {
        out(`  (lượt đo ${attempt}: chỉ ${m.n} khung có giữ phím lúc vận, đo lại)`);
        calm();
        p.x = shore.x;
        syncPublicPos(p);
        await until(async () => Math.abs((await pred()) - shore.x) < 2, "client về bờ");
        await press(T, KEY_5);
        await until(() => !p.fly, "đáp để đo lại");
        await sleep(700);
      }
    }
    must(measured, "ba lượt đều không đo được lúc đang vận");
    await until(async () => (await me()).lift < -8, "hình nhấc lên");
    await until(async () => (await me()).sword !== "", "phi kiếm dưới chân");
    ok("đứng yên khi vận, rồi bay, hình nhấc lên, kiếm dưới chân");

    out("\n--- 3. Bay qua nước ---");
    // mỗi khung: giữ độ lệch đoán trước lớn nhất
    await ev(
      `(() => { const s = window.__scene; window.__corr = 0; window.__back = 0; let last; const f = () => { window.__corr = Math.max(window.__corr, Math.hypot(s.corrX, s.corrY)); const x = s.players.get(s.sid).root.x; if (last !== undefined) window.__back = Math.max(window.__back, last - x); last = x; window.__corrRaf = requestAnimationFrame(f); }; f(); })(); 1`,
    );
    calm();
    await key(T, KEY_D, "rawKeyDown");
    await until(async () => (await me()).sword === "bay right", "mũi kiếm sang phải, có vệt gió");
    await T.shot("bay-phai");
    await until(() => p.x > shore.water + TILE, "bay ra giữa nước");
    await key(T, KEY_D, "keyUp");
    const back = (await ev(`window.__back`)) as number;
    must(back < MAX_BACK_PX, `hình giật lùi ${back.toFixed(1)} px khi bay thẳng`);
    await sleep(500);
    must(p.x > shore.water + TILE / 2, `máy chủ không ở trên nước (x=${p.x})`);
    const drift = Math.abs((await pred()) - p.x);
    must(drift < 2, `client và máy chủ lệch ${drift.toFixed(1)} px sau khi dừng`);
    const corr = (await ev(`window.__corr`)) as number;
    must(corr < MAX_CORR_PX, `đoán trước lệch tới ${corr.toFixed(1)} px khi bay`);
    // nhả phím trễ có thể đã bay qua hết dải nước (lên đất thì đáp được là đúng): đặt lại giữa dải trước khi bấm đáp
    const onWater = () =>
      world.map.tileAt(Math.floor(p.x / TILE), Math.floor(p.y / TILE)) === O.Water;
    if (!onWater()) {
      p.x = shore.water + TILE * 2;
      syncPublicPos(p);
      await until(async () => Math.abs((await pred()) - p.x) < 2, "client về giữa nước");
    }
    must(onWater(), `không đứng trên nước trước khi thử đáp (x=${p.x})`);
    await press(T, KEY_5);
    await sleep(800);
    must(p.fly, "giữa nước mà đáp được");
    ok(`qua nước, lệch tối đa ${corr.toFixed(1)} px; không đáp được giữa nước`);

    out("\n--- 4. Về bờ và đáp ---");
    calm();
    await key(T, KEY_A, "rawKeyDown");
    await until(
      async () => (await me()).sword === "bay left lật",
      "mũi kiếm sang trái, có vệt gió",
    );
    await T.shot("bay-trai");
    await until(() => p.x < shore.x + TILE, "bay về bờ");
    await key(T, KEY_A, "keyUp");
    await sleep(300);
    await press(T, KEY_5);
    await until(() => !p.fly, "đáp");
    await until(async () => {
      const m = await me();
      return m.lift === 0 && m.sword === "";
    }, "hình hạ xuống, kiếm cất đi");
    await T.shot("da-dap");
    await sleep(700);
    const x1 = p.x;
    await key(T, KEY_A, "rawKeyDown");
    await until(() => p.x < x1 - TILE / 2, "đi bộ lại sau khi đáp");
    await key(T, KEY_A, "keyUp");
    await key(T, KEY_D, "rawKeyDown");
    await sleep(2500);
    await key(T, KEY_D, "keyUp");
    await sleep(300);
    must(p.x < shore.water, `đáp rồi mà vẫn đi xuống nước (x=${p.x})`);
    must(Math.abs((await pred()) - p.x) < 2, "đoán trước lệch sau khi đáp");
    must(T.errors.length === 0, `lỗi console: ${JSON.stringify(T.errors)}`);
    ok("đáp rồi đi bộ lại, nước lại chặn, không lỗi console");
    out("\n=== E2E NGỰ KIẾM ĐẠT ===");
  } catch (err) {
    failed = true;
    console.error(`THẤT BẠI: ${err instanceof Error ? err.message : String(err)}`);
    await tab?.shot("that-bai", { onFailure: true });
    if (tab) console.error(tab.consoleTail.join("\n"));
  } finally {
    tab?.close();
    killChrome(chrome);
    await gameServer.gracefullyShutdown(false).catch(() => {});
    await new Promise<void>((r) => httpServer.close(() => r()));
    await removeTmpDirs(dataDir, chromeDir);
  }
  process.exit(failed ? 1 : 0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
