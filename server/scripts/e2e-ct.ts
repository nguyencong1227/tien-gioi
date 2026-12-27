// E2E THẬT hình chiêu TRÙM CT (#2987, CT lát 3): server Colyseus thật + Chrome headless + client đã build. Máy chủ thật dựng cảnh (một quái đứng cạnh người chơi, các quái khác cất đi); các tin `fx` `bossCast` /
// `warn` được ĐƯA THẲNG vào bộ xử lý thật của cảnh (`scene.onFx`, như `e2e-nhip-tim`) để điều khiển được hướng, tâm, thời điểm; tờ CT nạp THẬT qua mạng từ `client/dist/assets/fx-ct/`, ghép thành texture Phaser
// thật (có `cat`: chỉ đưa phần có hình lên GPU) và `CtLayer` vẽ sprite thật. Kiểm theo đúng cách người chơi thấy:
//   1. Nón (`mang/quat_duoi`): sprite hiện ĐÚNG lúc đòn nổ (không sớm), ở thân trùm, XOAY theo hướng đòn, phát hết khung rồi gỡ.
//   2. Rơi tại chỗ (`yeu_vuong/truy_kich`): có `warn` khớp thì vẽ ở TÂM của `warn`; KHÔNG có `warn` thì KHÔNG vẽ (không vẽ sai chỗ); `warn` sai bán kính cũng không vẽ.
//   3. Vành (`yeu_vuong/vong_no`): tâm là thân trùm, phóng x2 (tờ vẽ nửa cỡ), nằm trên mặt đất dưới thực thể.
//   4. Lao (`mang/cuon_minh`, bám thân): sprite đi theo trùm khi trùm dời chỗ giữa lúc phát.
//   5. Mưa (`thien_han_vuong/mua_bang`): mỗi `warn` tròn khớp là MỘT sprite ở đúng tâm vòng.
//   6. Bộ nhớ: số texture CT sống <= trần của bậc (Cao 12); hết giờ thì sprite gỡ hết; 0 lỗi console.
// Ảnh chụp lúc đòn nổ: đặt `E2E_SHOTS=<thư mục>` (mỗi ca một ảnh để đọc bằng mắt). Thoát 0 khi đạt, 1 khi sai. Không ghi vào `server/data/players` thật.
//
// Chạy: `npm run build -w client && cd server && npx tsx scripts/e2e-ct.ts` (cần google-chrome; client/dist phải là bản build mới). Mất ~1 phút. `--slow-frame <ms>` (hoặc `TG_SLOW_FRAME_MS`) giả khung chậm của runner; lệnh: `npm run e2e:ct -w server`.
import { execSync, type ChildProcess } from "node:child_process";
import { existsSync, mkdtempSync } from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import { Server, matchMaker } from "colyseus";
import { WebSocketTransport } from "@colyseus/ws-transport";
import { BOSS_BY_KIND, DEFAULT_MAP_ID } from "@tien-gioi/shared";
import { Tab, sleep, listenWithRetry, removeTmpDirs, killChrome } from "./e2e-kit";
import { launchChrome } from "./e2e-chrome";
import { slowFrameMs, slowFrameSource } from "./chrome-slow-frame";
import { freePort } from "../src/test-port.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, "../..");
const clientDist = path.resolve(repoRoot, "client/dist");
const out = (m: string) => console.log(m);
const abil = (boss: string, id: string) => BOSS_BY_KIND[boss]!.abilities.find((a) => a.id === id)!;

async function main() {
  const CDP = await freePort();
  let PORT = await freePort();
  out("=== E2E THẬT hình chiêu trùm CT: server Colyseus thật + Chrome headless ===");
  if (!existsSync(path.join(clientDist, "index.html"))) {
    execSync("npm run build -w client", { cwd: repoRoot, stdio: "inherit" });
  }
  if (!existsSync(path.join(clientDist, "assets/fx-ct/manifest.json")))
    throw new Error("client/dist thiếu assets/fx-ct (cần bản build có CT lát 1)");
  const dataDir = mkdtempSync(path.join(os.tmpdir(), "tien-gioi-e2e-ct-data-"));
  const chromeDir = mkdtempSync(path.join(os.tmpdir(), "tien-gioi-e2e-ct-chrome-"));
  process.env.DATA_DIR = dataDir; // `store.ts` đọc DATA_DIR lúc nạp module: nạp SAU khi đặt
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
  const NAME = "Hinh Chieu Trum";
  const SECRET = "e2e_secret_ct_1111111111111111";

  try {
    const now = new Date().toISOString();
    await savePlayer({
      name: NAME,
      secretHash: hashSecret(SECRET),
      realm: 4,
      tier: 0,
      exp: 0,
      coin: 0,
      mapId: DEFAULT_MAP_ID,
      createdAt: now,
      updatedAt: now,
    });
    const launched = await launchChrome({ cdpPort: CDP, userDataDir: chromeDir, log: out });
    chrome = launched.chrome;
    tab = await Tab.open("CT", launched.webSocketDebuggerUrl);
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
      `!document.getElementById('ui')?.hidden && !!window.__scene?.room && !!window.__scene?.ctLayer`,
      "vào game thành công và cảnh có lớp CT",
      45000,
    );

    // ---- dựng cảnh: một quái ngoài trấn làm "trùm" (đổi `monKind` ở phía cảnh), mọi quái khác cất đi, người chơi đứng cạnh ----
    const roomId = (await ev(`window.__scene.room.roomId`)) as string;
    const world = (matchMaker.getLocalRoomById(roomId) as any)
      .world as import("../src/world.js").World;
    must(!!world, "lấy được World của phòng thật");
    const sid = (await ev(`window.__scene.room.sessionId`)) as string;
    const me = world.state.players.get(sid)!;
    let monId = "";
    let best = -1;
    world.state.monsters.forEach((m, id) => {
      const free = (dx: number, dy: number) => !world.map.circleBlocked(m.x + dx, m.y + dy, 24);
      if (world.map.inTown(m.x, m.y) || !free(-200, 0)) return;
      const score = [free(200, 0), free(0, 200), free(0, -200), free(-120, -120)].filter(
        Boolean,
      ).length;
      if (score > best) {
        best = score;
        monId = id;
      }
    });
    must(monId !== "", "có một quái ngoài trấn ở chỗ thoáng");
    const mon = world.state.monsters.get(monId)!;
    const home = { x: mon.x, y: mon.y };
    world.state.monsters.forEach((m, id) => {
      if (id === monId) return;
      m.x = world.map.worldW - 150;
      m.y = world.map.worldH - 150;
    });
    // Giữ quái đứng yên suốt kịch bản bằng tốc độ 0. KHÔNG dùng choáng: luật kẹp thời gian choáng ở `maxMs`, quái tỉnh lại rồi đi tiếp giữa lúc đo.
    const mc = world.mctrl.get(monId)!;
    mc.def = { ...mc.def, speed: 0 };
    mon.hp = 1_000_000;
    me.x = home.x - 200;
    me.y = home.y;
    syncPublicPos(me);
    await ev(
      `(() => { const s = window.__scene; s.predX = ${me.x}; s.predY = ${me.y}; s.facing = 0; return 1; })()`,
    );
    await T.waitFor(
      `!!window.__scene.monsters.get(${JSON.stringify(monId)})?.root`,
      "quái hiện trong cảnh",
      20000,
    );
    const ID = JSON.stringify(monId);
    // đổi loài ở PHÍA CẢNH thành loài trùm đang thử (CT tra theo `monKind`); máy chủ vẫn coi là quái thường nên không tự vận chiêu
    // (cảnh có thể ghi đè `monKind` từ trạng thái máy chủ ở khung kế: nên đặt LẠI ngay trong lượt chạy phát tin, không bằng một lệnh CDP riêng)
    let asKind = "mang";
    const asBoss = async (kind: string) => {
      asKind = kind;
      // như `syncBossBar` làm khi trùm tới gần: tải sẵn tờ của trùm rồi CHỜ nạp xong (máy chậm: tờ về sau lúc đòn nổ thì chiêu đó không có hình CT)
      await ev(`window.__scene.ctLayer.prefetch(${JSON.stringify(kind)}); 1`);
      await T.waitFor(
        `(() => { const s = window.__scene.ctTex.stats(); return s.loading === 0 && s.queued === 0 && s.resident > 0; })()`,
        `tờ CT của trùm ${kind} đã nạp`,
        30000,
      );
    };
    const bossPos = async () =>
      (await ev(
        `(() => { const r = window.__scene.monsters.get(${ID}).root; return { x: r.x, y: r.y }; })()`,
      )) as { x: number; y: number };
    /** Trạng thái các sprite CT đang sống: toạ độ, xoay, phóng, khung, hiện, độ sâu, khoá texture. */
    const sprites = async () =>
      (await ev(
        `window.__scene.ctLayer.active.map((it) => ({ x: it.s.x, y: it.s.y, rot: it.s.rotation, scale: it.s.scaleX, frame: it.frame, visible: it.s.visible, depth: it.s.depth, key: it.key, id: it.id }))`,
      )) as {
        x: number;
        y: number;
        rot: number;
        scale: number;
        frame: number;
        visible: boolean;
        depth: number;
        key: string;
        id: string;
      }[];
    const stats = async () =>
      (await ev(`window.__scene.ctLayer.stats()`)) as {
        active: number;
        pooled: number;
        pending: number;
        played: number;
        dropped: number;
      };
    /** Phát một hay nhiều tin `fx` trong CÙNG MỘT lượt chạy của trang (như máy chủ gửi `bossCast` + `warn` cùng một tick): tách thành hai lệnh CDP là đua với độ trễ máy tải. */
    const sendFx = (...ms: object[]) =>
      ev(
        `(() => { window.__scene.monsters.get(${ID}).monKind = ${JSON.stringify(asKind)}; for (const m of ${JSON.stringify(ms)}) window.__scene.onFx(m); return 1; })()`,
      );
    /** Chờ lớp CT trống hẳn (cả hàng chờ) trước ca kế. */
    const idle = () =>
      T.waitFor(
        `window.__scene.ctLayer.stats().active === 0 && window.__scene.ctLayer.stats().pending === 0`,
        "lớp CT rảnh",
        20000,
      );
    /**
     * Chờ đủ `n` sprite HIỆN (qua giờ trễ) rồi NGỪNG vòng lặp Phaser ngay trong khung đó: hình chiêu chỉ sống vài trăm ms, máy chậm (một lõi) thì phát xong trước khi lệnh CDP kế
     * (đọc trạng thái, chụp ảnh) tới. Đọc xong gọi `wake()`.
     */
    const visibleSprites = async (n: number) => {
      const got = await ev(`new Promise((res) => { const t0 = performance.now(); const f = () => {
        if (window.__scene.ctLayer.active.filter((it) => it.s.visible).length >= ${n}) { window.__scene.game.loop.sleep(); res(true); }
        else if (performance.now() - t0 > 15000) res(false); else requestAnimationFrame(f);
      }; requestAnimationFrame(f); })`);
      must(got === true, `chờ có ${n} sprite CT đang hiện`);
    };
    const wake = () => ev(`window.__scene.game.loop.wake(); 1`);
    // ghi lại mọi lệnh gọi vào lớp CT (chẩn đoán khi đỏ)
    await ev(`(() => { const l = window.__scene.ctLayer; window.__ctlog = [];
      for (const n of ['onCast', 'onWarn']) { const o = l[n].bind(l); l[n] = (a) => { window.__ctlog.push([n, JSON.stringify(a)]); return o(a); }; }
      return 1; })()`);
    // Quái chọn ngẫu nhiên có thể đứng sau cây: cảnh nâng độ sâu theo bề rộng thân đang co giãn, số đo nhảy vài px. Ở đây giữ đúng hàng y;
    // phần nâng độ sâu có `ct-layer.test.ts` canh.
    await ev(`window.__scene.monsterDepth = (e) => e.root.y; 1`);
    // Quái vừa bị choáng nhưng hình trên cảnh còn trượt nốt tới chỗ máy chủ (tới hơn chục px, máy chậm thì lâu hơn): chờ hình đứng yên rồi mới đọc vị trí để so
    await T.waitFor(
      `(() => { const r = window.__scene.monsters.get(${ID}).root; return Math.hypot(r.x - ${mon.x}, r.y - ${mon.y}) < 0.3; })()`,
      "hình trùm đứng yên ở chỗ máy chủ",
      20000,
    );
    // ---------------- Ca 1: nón ----------------
    out("\n--- Ca 1: nón (mang / quat_duoi): đúng giờ, đúng chỗ, xoay theo hướng ---");
    await asBoss("mang");
    const A1 = abil("mang", "quat_duoi");
    const p1 = await bossPos();
    const ANG = 0.9;
    const t0 = Date.now();
    await sendFx({
      kind: "bossCast",
      by: monId,
      x: p1.x,
      y: p1.y,
      ability: "quat_duoi",
      ms: 1500,
      angle: ANG,
    });
    ok(`xin tải tờ + dựng kế hoạch (chiêu ${A1.name}, báo trước ${A1.telegraphMs} ms)`);
    await sleep(300);
    const early = await sprites();
    must(early.length === 0 || early.every((s) => !s.visible), "chưa tới giờ nổ: sprite chưa hiện");
    await visibleSprites(1);
    const waited = Date.now() - t0;
    // thời điểm nổ PHÍA CẢNH = `shownMs` (1500 ms trừ bù RTT, đổi theo máy chậm): đọc từ tin đã ghi, chừa 100 ms cho `time.now` cũ một khung
    const shown = (await ev(
      `JSON.parse(window.__ctlog.find((l) => l[0] === 'onCast')[1]).shownMs`,
    )) as number;
    must(shown >= 1000, `bù RTT không nuốt hết báo trước: nổ sau ${shown} ms`);
    must(
      waited >= shown - 100,
      `sprite chỉ hiện từ lúc đòn nổ (sau ${waited} ms, đòn nổ ở ${shown} ms)`,
    );
    await T.shot("ct-1-non");
    const s1 = (await sprites())[0]!;
    must(
      Math.abs(s1.x - p1.x) < 1.5 && Math.abs(s1.y - p1.y) < 1.5,
      `đặt ở thân trùm (${s1.x},${s1.y}) ~ (${p1.x},${p1.y})`,
    );
    must(Math.abs(s1.rot - ANG) < 1e-6, `xoay theo hướng đòn: ${s1.rot} = ${ANG}`);
    must(
      Math.abs(s1.depth - (p1.y + 1)) < 1.5,
      `độ sâu theo hàng y của trùm: ${s1.depth} (hàng y ${p1.y})`,
    );
    must(s1.key.startsWith("ct-ct_01"), `đúng tờ ct_01: ${s1.key}`);
    await wake();
    ok(
      `hiện sau ${waited} ms, ở thân trùm, xoay ${s1.rot.toFixed(2)} rad, khung ${s1.frame}, độ sâu ${s1.depth.toFixed(1)}`,
    );
    await idle();
    ok("hết khung thì sprite được gỡ (vào pool)");

    // ---------------- Ca 2: rơi tại chỗ cần warn ----------------
    out(
      "\n--- Ca 2: rơi tại chỗ (yeu_vuong / truy_kich): tâm lấy từ warn; thiếu / sai warn thì KHÔNG vẽ ---",
    );
    await asBoss("yeu_vuong");
    const A2 = abil("yeu_vuong", "truy_kich");
    const R2 = (A2.shape as { r: number }).r;
    const p2 = await bossPos();
    const target = { x: p2.x + 130, y: p2.y + 40 };
    // 2a. có warn khớp
    await sendFx(
      {
        kind: "bossCast",
        by: monId,
        x: p2.x,
        y: p2.y,
        ability: "truy_kich",
        ms: A2.telegraphMs,
        angle: 0,
      },
      {
        kind: "warn",
        shape: "circle",
        x: target.x,
        y: target.y,
        r: R2,
        ms: A2.telegraphMs,
      },
    );
    await visibleSprites(1);
    await T.shot("ct-2a-roi-tai-cho");
    const s2 = (await sprites())[0]!;
    must(
      Math.abs(s2.x - target.x) < 1.5 && Math.abs(s2.y - target.y) < 1.5,
      `vẽ ở tâm của warn (${s2.x},${s2.y}) ~ (${target.x},${target.y})`,
    );
    must(s2.rot === 0, "hình đối xứng tâm: không xoay");
    must(
      s2.depth === -3.5,
      `nằm trên mặt đất (độ sâu ${s2.depth} = -3,5, trên vùng báo -4, dưới mọi thực thể)`,
    );
    await wake();
    ok(`vẽ ở tâm warn (${Math.round(s2.x)}, ${Math.round(s2.y)}), độ sâu mặt đất`);
    await idle();
    // 2b. KHÔNG có warn (người ở mép tầm chỉ nhận bossCast)
    const d0 = (await stats()).dropped;
    await sendFx({
      kind: "bossCast",
      by: monId,
      x: p2.x,
      y: p2.y,
      ability: "truy_kich",
      ms: A2.telegraphMs,
      angle: 0,
    });
    await sleep(A2.telegraphMs + 700);
    must((await sprites()).length === 0, "thiếu warn: KHÔNG vẽ ở thân trùm");
    must((await stats()).dropped === d0 + 1, "thiếu warn: lớp CT ghi nhận bỏ một chiêu");
    ok("thiếu warn: không vẽ, không vẽ sai chỗ");
    // 2c. warn sai bán kính
    const d1 = (await stats()).dropped;
    await sendFx(
      {
        kind: "bossCast",
        by: monId,
        x: p2.x,
        y: p2.y,
        ability: "truy_kich",
        ms: A2.telegraphMs,
        angle: 0,
      },
      {
        kind: "warn",
        shape: "circle",
        x: target.x,
        y: target.y,
        r: R2 + 40,
        ms: A2.telegraphMs,
      },
    );
    await sleep(A2.telegraphMs + 700);
    must((await sprites()).length === 0, "warn sai bán kính: không vẽ");
    must((await stats()).dropped === d1 + 1, "warn sai bán kính: bỏ một chiêu");
    ok("warn không khớp bán kính: bỏ qua");
    await idle();

    // ---------------- Ca 3: vành ----------------
    out("\n--- Ca 3: vành (yeu_vuong / vong_no): tâm thân trùm, phóng x2 ---");
    const A3 = abil("yeu_vuong", "vong_no");
    const p3 = await bossPos();
    await sendFx({
      kind: "bossCast",
      by: monId,
      x: p3.x,
      y: p3.y,
      ability: "vong_no",
      ms: A3.telegraphMs,
      angle: 0,
    });
    await visibleSprites(1);
    await T.shot("ct-3-vanh");
    const s3 = (await sprites())[0]!;
    must(Math.abs(s3.x - p3.x) < 1.5 && Math.abs(s3.y - p3.y) < 1.5, "tâm vành = thân trùm");
    must(s3.scale === 2, `tờ vẽ nửa cỡ phóng x2: ${s3.scale}`);
    must(s3.depth === -3.5, "vành nằm trên mặt đất");
    await wake();
    ok(`vành ở thân trùm, phóng x${s3.scale}`);
    await idle();

    /** Toạ độ thân trùm và sprite CT ĐỌC TRONG CÙNG MỘT lượt chạy của trang (cùng một khung, không lệch). */
    const snap = () =>
      ev(
        `(() => { const r = window.__scene.monsters.get(${ID}).root; const it = window.__scene.ctLayer.active[0]; return it ? { rx: r.x, ry: r.y, sx: it.s.x, sy: it.s.y, f: it.frame } : null; })()`,
      ) as Promise<{ rx: number; ry: number; sx: number; sy: number; f: number } | null>;
    // ---------------- Ca 4: lao + giáp, đều BÁM thân ----------------
    out(
      "\n--- Ca 4: lao (mang / cuon_minh) rồi giáp (hac_giao / vay_giap): sprite bám thân trùm ---",
    );
    await asBoss("mang");
    const A4 = abil("mang", "cuon_minh");
    const p4 = await bossPos();
    await sendFx({
      kind: "bossCast",
      by: monId,
      x: p4.x,
      y: p4.y,
      ability: "cuon_minh",
      ms: A4.telegraphMs,
      angle: 0.3,
    });
    await visibleSprites(1);
    const s4 = (await sprites())[0]!;
    const n4 = (await snap())!;
    // lao BÁM thân: sprite ở chỗ thân trùm ĐANG đứng (thân có thể trôi vài px giữa lúc báo và lúc nổ), không phải chỗ lúc bắt đầu vận
    must(
      Math.abs(n4.sx - n4.rx) < 25 && Math.abs(n4.sy - n4.ry) < 25,
      `lao: sprite ở thân trùm: sprite (${n4.sx.toFixed(1)}, ${n4.sy.toFixed(1)}) so với thân (${n4.rx.toFixed(1)}, ${n4.ry.toFixed(1)})`,
    );
    must(Math.abs(s4.rot - 0.3) < 1e-6, `lao: xoay theo hướng đòn ${s4.rot}`);
    must(s4.id === "ct_03", `lao: đúng tờ ct_03 (${s4.id})`);
    await wake();
    ok("lao: hiện ở thân trùm, xoay theo hướng đòn");
    await idle();

    // giáp kéo dài 4 s (đoạn lặp): đủ thời gian để dời trùm giữa lúc phát
    await asBoss("hac_giao");
    const A4b = abil("hac_giao", "vay_giap");
    const p4b = await bossPos();
    await sendFx({
      kind: "bossCast",
      by: monId,
      x: p4b.x,
      y: p4b.y,
      ability: "vay_giap",
      ms: A4b.telegraphMs,
      angle: 0,
    });
    await visibleSprites(1);
    const a4 = (await snap())!;
    must(!!a4, "có sprite giáp đang phát");
    await wake();
    // dời trùm ở MÁY CHỦ (cảnh nội suy theo máy chủ; sửa root phía cảnh sẽ bị đồng bộ ghi đè) giữa lúc phát: sprite phải theo
    mon.x = home.x + 90;
    mon.y = home.y - 20;
    // chờ thân trùm dời trong CẢNH (nội suy theo máy chủ); tối đa 2 s (giáp kéo dài 4 s): hết giờ mà chưa dời thì chỉ kiểm độ lệch giữ nguyên
    const t4 = Date.now();
    while (Date.now() - t4 < 2000) {
      const c = await snap();
      // dời xong VÀ đã vào đoạn lặp: máy nhanh dời xong khi giáp còn ở khung mở đầu
      if (c && Math.abs(c.rx - a4.rx) > 60 && c.f >= 3) break;
      await sleep(100);
    }
    const b4 = await snap();
    must(!!b4, "sprite giáp còn sống sau khi trùm dời chỗ (giáp kéo dài 4 s)");
    const off0 = { x: a4.sx - a4.rx, y: a4.sy - a4.ry };
    const off1 = { x: b4!.sx - b4!.rx, y: b4!.sy - b4!.ry };
    must(
      Math.abs(off1.x - off0.x) < 1.5 && Math.abs(off1.y - off0.y) < 1.5,
      `bám thân: độ lệch sprite - trùm giữ nguyên (${off0.x.toFixed(1)}, ${off0.y.toFixed(1)}) -> (${off1.x.toFixed(1)}, ${off1.y.toFixed(1)}) khi trùm dời ${(b4!.rx - a4.rx).toFixed(0)} px`,
    );
    must(b4!.f >= 3 && b4!.f <= 6, `đang ở đoạn LẶP của giáp (khung ${b4!.f} trong 3..6)`);
    await T.shot("ct-4-giap-bam");
    const moved = Math.hypot(b4!.rx - a4.rx, b4!.ry - a4.ry);
    ok(
      `giáp bám thân (trùm dời ${moved.toFixed(0)} px${moved < 5 ? ", chưa dời được: chỉ kiểm độ lệch giữ nguyên" : ""}), đang lặp khung ${b4!.f}`,
    );
    await idle();
    mon.x = home.x;
    mon.y = home.y;
    await T.waitFor(
      `Math.abs(window.__scene.monsters.get(${ID}).root.x - ${home.x}) < 4`,
      "trùm về chỗ cũ trong cảnh",
      30000,
    );

    // ---------------- Ca 5: mưa ----------------
    out("\n--- Ca 5: mưa (thien_han_vuong / mua_bang): mỗi warn khớp là một vòng ---");
    await asBoss("thien_han_vuong");
    const A5 = abil("thien_han_vuong", "mua_bang");
    const R5 = (A5.shape as { r: number }).r;
    const p5 = await bossPos();
    const rings = [
      { x: p5.x + 100, y: p5.y + 20 },
      { x: p5.x - 90, y: p5.y + 70 },
      { x: p5.x + 20, y: p5.y - 110 },
    ];
    await sendFx(
      {
        kind: "bossCast",
        by: monId,
        x: p5.x,
        y: p5.y,
        ability: "mua_bang",
        ms: A5.telegraphMs + 800,
        angle: 0,
      },
      ...rings.map((r) => ({
        kind: "warn",
        shape: "circle",
        x: r.x,
        y: r.y,
        r: R5,
        ms: A5.telegraphMs,
      })),
      // sai bán kính: bỏ
      { kind: "warn", shape: "circle", x: p5.x, y: p5.y, r: R5 + 50, ms: A5.telegraphMs },
    );
    await visibleSprites(3);
    await T.shot("ct-5-mua");
    const s5 = await sprites();
    must(s5.length === 3, `đúng 3 sprite (mỗi warn khớp một vòng): ${s5.length}`);
    for (const r of rings)
      must(
        s5.some((s) => Math.abs(s.x - r.x) < 1.5 && Math.abs(s.y - r.y) < 1.5),
        `có vòng ở (${r.x},${r.y})`,
      );
    await wake();
    ok("ba vòng mưa ở đúng ba tâm; warn sai bán kính bị bỏ");
    await idle();

    // ---------------- Ca 5b: chiêu bị huỷ (bossPhase) thì KHÔNG nổ hình ----------------
    out("\n--- Ca 5b: trùm sang giai đoạn mới giữa lúc vận chiêu: hình chiêu chưa nổ bị huỷ ---");
    await asBoss("mang");
    const A7 = abil("mang", "quat_duoi");
    const p7 = await bossPos();
    await sendFx({
      kind: "bossCast",
      by: monId,
      x: p7.x,
      y: p7.y,
      ability: "quat_duoi",
      ms: A7.telegraphMs + 500,
      angle: 0.2,
    });
    await sleep(250);
    await sendFx({ kind: "bossPhase", by: monId, x: p7.x, y: p7.y, phase: 1 });
    await sleep(A7.telegraphMs + 900); // quá giờ nổ
    must((await sprites()).length === 0, "chiêu bị huỷ: không có sprite CT");
    must((await stats()).pending === 0, "chiêu bị huỷ: không còn mục chờ");
    ok("bossPhase giữa lúc vận: hình chiêu không nổ");

    // ---------------- Ca 6: bộ nhớ + lỗi ----------------
    out("\n--- Ca 6: bộ nhớ texture CT và lỗi console ---");
    const ctTex = (await ev(
      `window.__scene.textures.getTextureKeys().filter((k) => k.startsWith('ct-ct_'))`,
    )) as string[];
    must(ctTex.length >= 4, `tờ CT đã nạp thành texture Phaser (${ctTex.length})`);
    must(ctTex.length <= 12, `số tờ CT sống <= trần bậc Cao (12): ${ctTex.length}`);
    ok(`${ctTex.length} tờ CT trong bộ nhớ (trần Cao 12)`);
    const cat = (await ev(
      `window.__scene.textures.getTextureKeys().filter((k) => k.startsWith('ct-ct_')).map((k) => { const t = window.__scene.textures.get(k); const f = t.getFrameNames().filter((n) => n !== '__BASE'); const fr = t.get(f[0] ?? 0); return { k, w: t.source[0].width, h: t.source[0].height, frames: f.length, trimmed: !!fr?.customPivot || fr?.realWidth !== fr?.width || fr?.realHeight !== fr?.height }; })`,
    )) as { k: string; w: number; h: number; frames: number; trimmed: boolean }[];
    must(
      cat.every((c) => c.frames >= 5),
      "mọi tờ CT có >= 5 khung",
    );
    must(
      cat.some((c) => c.trimmed),
      "tờ CT đi qua bảng cắt (khung khai setTrim)",
    );
    ok("tờ CT nạp qua bảng cắt khoảng trống (khung có setTrim)");
    must(T.errors.length === 0, `lỗi console: ${JSON.stringify(T.errors)}`);
    ok("0 lỗi console / exception");
  } catch (err) {
    failed = err instanceof Error ? err.message : String(err);
    console.error(`\n✗ THẤT BẠI: ${failed}`);
    if (tab?.errors.length) console.error(`  lỗi console: ${JSON.stringify(tab.errors)}`);
    try {
      console.error(
        `  chẩn đoán CT: ${await tab?.ev(`JSON.stringify({ stats: window.__scene.ctLayer.stats(), pending: window.__scene.ctLayer.pending.map((p) => [p.ability, p.castAt, !!p.centre]), kinds: [...window.__scene.monsters.values()].map((e) => e.monKind).slice(0, 3), log: window.__ctlog, tex: window.__scene.ctTex.stats(), keys: window.__scene.textures.getTextureKeys().filter((k) => k.startsWith("ct-")) })`)}`,
      );
    } catch {
      /* tab đã đóng */
    }
    await tab?.shot("ct-that-bai", { onFailure: true });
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
  out("\n=== E2E HÌNH CHIÊU TRÙM CT ĐẠT ===");
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
