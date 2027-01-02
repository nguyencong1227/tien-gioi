// E2E THẬT đảo bay Thiên Môn Hạ (#2964 / #2989, QUYET_DINH_M3 mục 105, 107): máy chủ Colyseus thật + Chrome + phím thật.
//  1. Kỳ cảnh hiện MẶC ĐỊNH (đã duyệt); nhân vật đi bộ bằng WASD từ bờ đông: cầu xích -> đảo B -> cầu mây -> đảo A -> cầu mây -> đảo C. Mỗi bước máy chủ và client khớp vị trí.
//  2. Không bước ra khỏi mép đảo: giữ phím ở mép thì đứng yên trên ô của đảo.
//  3. Hạ xuống bậc Thấp giữa chừng (đang đứng trên đảo): ảnh gỡ hết, mặt đảo vẽ phẳng, vẫn đi tiếp được; lên lại thì ảnh trở lại.
//  4. Khung điện thoại 390x844: ảnh hiện, nhân vật nằm trong màn hình.
// Chạy: `npm run build -w client && npm run e2e:dao-bay -w server [-- --slow-frame <ms>]` (cần google-chrome). `E2E_SHOTS=<thư mục>` để lấy ảnh.
import { type ChildProcess } from "node:child_process";
import { mkdtempSync } from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import { matchMaker, Server } from "colyseus";
import { WebSocketTransport } from "@colyseus/ws-transport";
import { onSkyIsland, THIEN_MON_HA_ID, TILE } from "@tien-gioi/shared";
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
let PORT = pickPort();
const out = (m: string) => console.log(m);

/** Điểm mốc (ô) của lối lên: tâm cầu, tâm đảo. */
const DUONG: readonly (readonly [string, number, number])[] = [
  ["giữa cầu xích", 43.6, 25], // tới sớm 24 px vẫn đã ở trên cầu
  ["đảo B", 40.5, 24.6],
  ["chân cầu mây B", 39, 23.6],
  ["cầu mây B", 39, 21.6],
  ["đảo A (góc đông)", 38.6, 20.2],
  ["sân trước cổng trời", 35.5, 19],
  ["đảo A (góc tây)", 33, 20.4],
  ["cầu mây C", 33, 22],
  ["đảo C", 29.5, 21.6],
];

async function main() {
  const CDP = await freePort();
  PORT = await freePort();
  out("=== E2E THẬT đảo bay Thiên Môn Hạ: máy chủ Colyseus thật + Chrome + phím thật ===");
  ensureClientDist(repoRoot);
  const dataDir = mkdtempSync(path.join(os.tmpdir(), "tien-gioi-e2e-daobay-data-"));
  const chromeDir = mkdtempSync(path.join(os.tmpdir(), "tien-gioi-e2e-daobay-chrome-"));
  process.env.DATA_DIR = dataDir;
  // `store.ts` đọc DATA_DIR LÚC NẠP MODULE: nạp SAU khi đặt biến môi trường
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
    PORT = await listenWithRetry(httpServer, PORT, { explicit: false, pick: pickPort });
  } catch (err) {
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
  const SECRET = "e2e_secret_dao_bay_111111111111";
  const NAME = "Nguoi Len Dao";

  try {
    const now = new Date().toISOString();
    await savePlayer({
      name: NAME,
      secretHash: hashSecret(SECRET),
      realm: 9,
      tier: 2,
      exp: 0,
      coin: 0,
      mapId: THIEN_MON_HA_ID,
      createdAt: now,
      updatedAt: now,
    });
    const launched = await launchChrome({ cdpPort: CDP, userDataDir: chromeDir, log: out });
    chrome = launched.chrome;
    tab = await Tab.open("A", launched.webSocketDebuggerUrl);
    const T = tab;
    const ev = (expr: string) => T.ev(expr) as Promise<any>;
    await T.send("Page.addScriptToEvaluateOnNewDocument", {
      source:
        `try { localStorage.setItem("tg_newbie_guide_dismissed", "1"); localStorage.setItem("tg_quality", "high"); localStorage.setItem("tien-gioi:name", ${JSON.stringify(NAME)});` +
        ` localStorage.setItem("tien-gioi:secret", ${JSON.stringify(SECRET)}); } catch {}` +
        slowFrameSource(slowFrameMs()),
    });
    await T.send("Page.navigate", { url: `http://127.0.0.1:${PORT}/?debug=1&visual=1` }); // `debug` mặc định tắt lớp hình
    await T.waitFor(
      `typeof window.__switchAuthView === 'function' && !!document.getElementById('login-form')`,
      "form đăng nhập",
    );
    await ev(
      `const inp = document.getElementById('login-name'); if (inp) inp.value = ${JSON.stringify(NAME)}; document.getElementById('login-form').requestSubmit(); 1`,
    );
    await T.waitFor(
      `!document.getElementById('ui')?.hidden && !!window.__scene?.room && window.__scene.map?.def?.id === ${JSON.stringify(THIEN_MON_HA_ID)}`,
      "vào game ở Thiên Môn Hạ",
      30000,
    );
    const sid = (await ev(`window.__scene.room.sessionId`)) as string;
    const room = matchMaker.getLocalRoomById(
      (await ev(`window.__scene.room.roomId`)) as string,
    ) as any;
    must(!!room?.world, "lấy được World của phòng Thiên Môn Hạ");
    const world = room.world as import("../src/world.js").World;
    const me = world.state.players.get(sid)!;
    // bài này kiểm đường đi, không kiểm chiến đấu: giữ nhân vật khỏi bị quái đánh gục giữa đường
    const giu = setInterval(() => (me.hp = me.maxHp), 100);

    /** Đặt nhân vật (máy chủ + dự đoán của client) ở ô (x, y). */
    const dat = async (x: number, y: number) => {
      me.x = x * TILE;
      me.y = y * TILE;
      syncPublicPos(me);
      await ev(
        `(() => { const s = window.__scene; s.predX = ${x * TILE}; s.predY = ${y * TILE}; return 1; })()`,
      );
      await sleep(300);
    };
    const PHIM = { w: 87, a: 65, s: 83, d: 68 } as const;
    type Phim = keyof typeof PHIM;
    const giuPhim = new Set<Phim>();
    const bam = async (can: ReadonlySet<Phim>) => {
      for (const k of Object.keys(PHIM) as Phim[]) {
        if (can.has(k) === giuPhim.has(k)) continue;
        await T.send("Input.dispatchKeyEvent", {
          type: can.has(k) ? "keyDown" : "keyUp",
          key: k,
          code: `Key${k.toUpperCase()}`,
          windowsVirtualKeyCode: PHIM[k],
          nativeVirtualKeyCode: PHIM[k],
        });
        if (can.has(k)) giuPhim.add(k);
        else giuPhim.delete(k);
      }
    };
    /**
     * Đi bằng phím tới gần (x, y) ô, lái theo vị trí MÁY CHỦ. Tính cả ĐOẠN đường giữa hai lần đọc: runner chậm nhả phím trễ vài trăm ms (~200 px/giây)
     * nên nhân vật vượt quá mốc; chỉ xét điểm dừng thì nó lắc qua lại quanh mốc tới hết giờ dù đường đi thông (đỏ oan 1 / 3 lượt CI).
     */
    const di = async (ten: string, x: number, y: number) => {
      const het = Date.now() + 20000;
      const vet: string[] = [];
      let [tx, ty] = [me.x, me.y];
      for (;;) {
        const o = `${(me.x / TILE).toFixed(2)},${(me.y / TILE).toFixed(2)}`;
        if (vet.at(-1) !== o) vet.push(o);
        const dx = x * TILE - me.x;
        const dy = y * TILE - me.y;
        // điểm gần mốc nhất trên đoạn vừa đi (cầu rộng 2 ô: 24 px vẫn nằm gọn trong lối)
        const [ax, ay] = [me.x - tx, me.y - ty];
        const k = Math.max(0, Math.min(1, 1 + (dx * ax + dy * ay) / (ax * ax + ay * ay || 1)));
        if (Math.hypot(dx + ax * (1 - k), dy + ay * (1 - k)) < 24) break;
        [tx, ty] = [me.x, me.y];
        if (Date.now() > het) {
          await bam(new Set());
          throw new Error(
            `không tới được ${ten} (${x}, ${y}): kẹt ở ô ${(me.x / TILE).toFixed(2)}, ${(me.y / TILE).toFixed(2)}; vết đi cuối: ${vet.slice(-14).join(" ")}`,
          );
        }
        const can = new Set<Phim>();
        if (Math.abs(dx) > 7) can.add(dx > 0 ? "d" : "a");
        if (Math.abs(dy) > 7) can.add(dy > 0 ? "s" : "w");
        await bam(can);
        await sleep(30);
      }
      await bam(new Set());
      await khop(ten);
    };
    /** Thả phím rồi thì vị trí vẽ ở client phải về đúng vị trí máy chủ. */
    const khop = async (ten: string) => {
      const het = Date.now() + 5000;
      for (;;) {
        const [x, y] = (await ev(`[window.__scene.predX, window.__scene.predY]`)) as [
          number,
          number,
        ];
        const lech = Math.hypot(x - me.x, y - me.y);
        if (lech < 2) return;
        if (Date.now() > het) throw new Error(`${ten}: client lệch máy chủ ${lech.toFixed(1)} px`);
        await sleep(100);
      }
    };
    const trenDao = () =>
      onSkyIsland(THIEN_MON_HA_ID, Math.floor(me.x / TILE), Math.floor(me.y / TILE));
    const lop = () =>
      ev(
        `(() => { const s = window.__scene, k = "ky-canh:${THIEN_MON_HA_ID}"; return [!!s.kyCanh, s.textures.exists(k)].join(); })()`,
      ) as Promise<string>;

    // ---------------- 1. hiện mặc định, đi bộ lên đủ ba đảo ----------------
    await dat(47.5, 25);
    must(!trenDao(), "điểm xuất phát ở trên bờ");
    await T.waitFor(
      `!!window.__scene.kyCanh && window.__scene.ground?.missing === 0`,
      "kỳ cảnh hiện mặc định",
      30000,
    );
    ok("kỳ cảnh hiện mặc định, không cần tham số địa chỉ");
    // luồng nền mở thẳng chunk `ground-core` của bản đã dựng (`ground-worker.ts`): hỏng thì lớp nền lùi về vẽ trên luồng chính, hình vẫn đúng mà máy giật
    must((await ev(`window.__scene.ground.threaded`)) === true, "nền vẽ ở luồng nền");
    ok("nền vẽ ở luồng nền (chunk ground-core)");
    for (const [ten, x, y] of DUONG) {
      await di(ten, x, y);
      // tới được mốc là đã đi qua các ô trước nó. Đứng yên thì chỉ kiểm từ đảo A trở đi: trên cầu xích, nhả phím trễ có thể trôi ngược về bờ
      if (ten.startsWith("đảo A") || ten.startsWith("đảo C"))
        must(
          trenDao(),
          `${ten}: nhân vật phải đứng trên ô đảo / cầu (đang ở ${(me.x / TILE).toFixed(2)}, ${(me.y / TILE).toFixed(2)})`,
        );
      if (ten === "sân trước cổng trời") await T.shot("dao-A-cong-troi");
      if (ten === "cầu mây B") await T.shot("cau-may");
    }
    ok(
      `đi bộ bằng phím qua ${DUONG.length} mốc, tới đảo C; client và máy chủ khớp vị trí ở mọi mốc`,
    );
    await T.shot("dao-C");

    // ---------------- 2. không bước ra khỏi mép ----------------
    for (const [ten, k, x, y] of [
      ["mép tây đảo C", "a", 27.6, 21.5],
      ["mép nam đảo A", "s", 36.5, 19.5],
      ["chân cổng trời", "w", 35.5, 18],
    ] as const) {
      await dat(x, y);
      await bam(new Set([k]));
      await sleep(1200);
      await bam(new Set());
      await khop(ten);
      must(
        trenDao(),
        `${ten}: giữ phím "${k}" thì bước ra ngoài mặt đảo (ô ${me.x / TILE}, ${me.y / TILE})`,
      );
    }
    ok("giữ phím ở mép đảo và chân cổng: không bước ra ngoài");

    // ---------------- 3. hạ xuống bậc Thấp khi đang ở trên đảo ----------------
    const bac = (b: string) =>
      ev(
        `(() => { const e = document.querySelector("#set-quality"); e.value = ${JSON.stringify(b)}; e.dispatchEvent(new Event("change", { bubbles: true })); return 1; })()`,
      );
    await dat(35.5, 19);
    /** Ô nền (lớp hình Tiled) dưới giữa sân đảo A: có ảnh đảo thì là nước, không có ảnh thì phải là mặt đảo. */
    const oNen = () =>
      ev(`window.__scene.visualLayers[0].getTileAt(35, 18)?.index`) as Promise<number>;
    const nuoc = await oNen();
    await bac("low");
    await T.waitFor(
      `!window.__scene.kyCanh && !window.__scene.textures.exists("ky-canh:${THIEN_MON_HA_ID}") && window.__scene.ground?.missing === 0`,
      "bậc Thấp: gỡ ảnh, nền vẽ lại",
      20000,
    );
    must((await oNen()) !== nuoc, "bậc Thấp: dưới chân phải vẽ mặt đảo phẳng, không phải nước");
    await T.shot("bac-thap");
    await di("đảo A (bậc Thấp)", 33.5, 19.5);
    ok("bậc Thấp: ảnh gỡ hết, nền vẽ lại, vẫn đi được trên đảo");
    await bac("high");
    await T.waitFor(
      `!!window.__scene.kyCanh && window.__scene.ground?.missing === 0`,
      "lên lại bậc Cao: ảnh trở lại",
      20000,
    );
    must((await lop()) === "true,true", "lên lại bậc Cao phải có lớp + texture");
    must((await oNen()) === nuoc, "lên lại bậc Cao: dưới ảnh đảo phải vẽ lại nước");
    ok("lên lại bậc Cao: ảnh trở lại");

    // ---------------- 4. điện thoại ----------------
    await T.send("Emulation.setDeviceMetricsOverride", {
      width: 390,
      height: 844,
      deviceScaleFactor: 2,
      mobile: true,
    });
    await dat(35.5, 19);
    await T.waitFor(
      `(() => { const s = window.__scene, v = s.cameras.main.worldView; return !!s.kyCanh && s.ground?.missing === 0 && v.contains(s.predX, s.predY); })()`,
      "khung điện thoại: đảo hiện, nhân vật trong màn hình",
      20000,
    );
    await sleep(500);
    await T.shot("dien-thoai");
    ok("khung điện thoại 390x844: đảo hiện, nhân vật nằm trong màn hình");
    clearInterval(giu);
    must(T.errors.length === 0, `lỗi console: ${JSON.stringify(T.errors)}`);
    ok("không lỗi console");
  } catch (err) {
    failed = err instanceof Error ? err.message : String(err);
    console.error(`\n✗ THẤT BẠI: ${failed}`);
    if (tab?.errors.length) console.error(`  lỗi console: ${JSON.stringify(tab.errors)}`);
    if (tab) {
      const diag = await tab
        .ev(
          `(() => { const s = window.__scene; return JSON.stringify({ kyCanh: !!s?.kyCanh, nen: s?.ground ? s.ground.missing : null, lopHinh: s?.visualLayers?.length, bac: localStorage.getItem("tg_quality"), pred: [s?.predX / 32, s?.predY / 32] }); })()`,
        )
        .catch(() => "?");
      console.error(`  trạng thái trang: ${String(diag)}`);
    }
    await tab?.shot("that-bai", { onFailure: true });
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
  out("\n=== E2E ĐẢO BAY ĐẠT ===");
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
