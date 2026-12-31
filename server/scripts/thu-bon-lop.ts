// Thử bốn lớp hình đợt 5 (linh thú, trận pháp, thế cục, trụ dịch chuyển) với máy chủ Colyseus THẬT + Chrome + phím thật. Chỉ ở nhánh ghép thử, chạy tay:
// `npm run build -w client && (cd server && npx tsx scripts/thu-bon-lop.ts)` (~30 giây). Ảnh: `E2E_SHOTS=<thư mục>`, bậc: `E2E_QUALITY=low|mid|high`.
import { type ChildProcess } from "node:child_process";
import { mkdtempSync } from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import { Server, matchMaker } from "colyseus";
import { Client } from "colyseus.js";
import { WebSocketTransport } from "@colyseus/ws-transport";
import {
  DEFAULT_MAP_ID,
  emptyInventory,
  getMap,
  PROTOCOL_VERSION,
  TRAN_PHAP,
} from "@tien-gioi/shared";
import {
  Tab,
  sleep,
  listenWithRetry,
  removeTmpDirs,
  killChrome,
  ensureClientDist,
} from "./e2e-kit";
import { launchChrome } from "./e2e-chrome";
import { freePort } from "../src/test-port.js";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const clientDist = path.resolve(repoRoot, "client/dist");
const QUALITY = process.env.E2E_QUALITY ?? "high";
const must = (cond: unknown, msg: string) => {
  if (!cond) throw new Error(msg);
  console.log(`  ✓ ${msg}`);
};

async function main() {
  const CDP = await freePort();
  ensureClientDist(repoRoot);
  const dataDir = mkdtempSync(path.join(os.tmpdir(), "tien-gioi-bon-lop-data-"));
  const chromeDir = mkdtempSync(path.join(os.tmpdir(), "tien-gioi-bon-lop-chrome-"));
  process.env.DATA_DIR = dataDir;
  process.env.LINH_THU = "on";
  process.env.TRAN_PHAP = "on";
  const { defineRooms } = await import("../src/rooms/WorldRoom.js");
  const { savePlayer, hashSecret } = await import("../src/store.js");
  const { syncPublicPos } = await import("../src/systems/movement.js");
  const app = express();
  app.get("/health", (_q, r) => r.json({ ok: true }));
  app.use(express.static(clientDist));
  app.get("*", (_q, r) => r.sendFile(path.join(clientDist, "index.html")));
  const httpServer = http.createServer(app);
  const game = new Server({ transport: new WebSocketTransport({ server: httpServer }) });
  defineRooms(game);
  const PORT = await listenWithRetry(httpServer, await freePort(), {
    explicit: false,
    pick: () => 40000 + Math.floor(Math.random() * 2000),
  });
  let chrome: ChildProcess | null = null;
  let tab: Tab | null = null;
  let failed = "";
  try {
    const now = new Date().toISOString();
    const ho = (name: string, ids: string[]) => ({
      name,
      secretHash: hashSecret(`bi-mat-${name}-0123456789abcdef`),
      realm: 1,
      tier: 5,
      exp: 0,
      coin: 0,
      mapId: DEFAULT_MAP_ID,
      linhThu: {
        pets: ids.map((id) => ({ id, exp: 0 })),
        active: ids[0]!,
        egg: null,
        day: "",
        fed: 0,
      },
      createdAt: now,
      updatedAt: now,
    });
    const inv = emptyInventory();
    TRAN_PHAP.forEach((t, i) => (inv[i] = { itemId: t.itemId, qty: 2 }));
    const [A, B] = ["Chu Thu Mot", "Chu Thu Hai"];
    await savePlayer({ ...ho(A, ["bach_linh_ho", "kim_mao_thu"]), inventory: inv });
    await savePlayer(ho(B, ["bach_hac_linh"]));

    const launched = await launchChrome({
      cdpPort: CDP,
      userDataDir: chromeDir,
      extraFlags: ["--window-size=1280,720"],
      log: console.log,
    });
    chrome = launched.chrome;
    const T = (tab = await Tab.open("bon-lop", launched.webSocketDebuggerUrl));
    await T.send("Page.addScriptToEvaluateOnNewDocument", {
      source: `localStorage.setItem("tg_newbie_guide_dismissed","1");localStorage.setItem("tg_quality",${JSON.stringify(QUALITY)});localStorage.setItem("tien-gioi:name",${JSON.stringify(A)});localStorage.setItem("tien-gioi:secret",${JSON.stringify(`bi-mat-${A}-0123456789abcdef`)});`,
    });
    const vao = async () => {
      await T.send("Page.navigate", { url: `http://127.0.0.1:${PORT}/?debug=1` });
      await T.waitFor(
        `typeof window.__switchAuthView==='function'&&!!document.getElementById('login-form')`,
        "form đăng nhập",
      );
      await T.ev(
        `document.getElementById('login-name').value=${JSON.stringify(A)};document.getElementById('login-form').requestSubmit();1`,
      );
      await T.waitFor(
        `!document.getElementById('ui')?.hidden&&!!window.__scene?.room&&!!window.__scene.me?.()`,
        "vào game",
        20000,
      );
      const sid = (await T.ev(`window.__scene.room.sessionId`)) as string;
      const roomId = (await T.ev(`window.__scene.room.roomId`)) as string;
      const world = (matchMaker.getLocalRoomById(roomId) as any)
        .world as import("../src/world.js").World;
      return { sid, roomId, world, p: world.state.players.get(sid)! };
    };
    let { sid, world, p, roomId } = await vao();
    // chỗ thoáng ngoài trấn, xa cổng, đi được sang phải
    const m = world.map;
    let cho: { x: number; y: number } | null = null;
    for (let y = 400; y < m.worldH - 400 && !cho; y += 32)
      for (let x = 400; x < m.worldW - 800 && !cho; x += 32) {
        let thoang = !m.inTown(x, y) && m.portals.every((q) => Math.hypot(q.x - x, q.y - y) > 300);
        for (let a = -3; thoang && a <= 12; a++)
          for (let b = -2; thoang && b <= 2; b++)
            thoang = !m.circleBlocked(x + a * 32, y + b * 32, 16);
        if (thoang) cho = { x, y };
      }
    must(cho, "có bãi thoáng ngoài trấn");
    const cat = () =>
      world.state.monsters.forEach((q) => {
        q.x = m.worldW - 150;
        q.y = m.worldH - 150;
      });
    const dat = async (id: string, x: number, y: number) => {
      cat();
      const q = world.state.players.get(id)!;
      q.x = x;
      q.y = y;
      syncPublicPos(q);
      if (id === sid)
        await T.ev(`(()=>{const s=window.__scene;s.predX=${x};s.predY=${y};return 1})()`);
    };
    await dat(sid, cho!.x, cho!.y);

    // 1. linh thú: của mình và của người khác, qua state thật
    const khach = await new Client(`ws://127.0.0.1:${PORT}`).joinById(roomId, {
      name: B,
      secret: `bi-mat-${B}-0123456789abcdef`,
      v: PROTOCOL_VERSION,
    });
    khach.onMessage("*", () => {});
    const sidB = khach.sessionId;
    await dat(sidB, cho!.x + 60, cho!.y + 40);
    const con = (id: string) => `window.__scene.linhThuCanh.con.get(${JSON.stringify(id)})`;
    await T.waitFor(`${con(sid)}?.loai==='bach_linh_ho'`, "thú của mình");
    await T.waitFor(`${con(sidB)}?.loai==='bach_hac_linh'`, "thú của người khác");
    must(
      p.pet === "bach_linh_ho",
      "máy chủ báo loài đang theo qua Player.pet, trình duyệt vẽ cả hai con",
    );
    await T.shot(`${QUALITY}-thu`);
    // đi thật bằng phím D: thú phải theo kịp
    const x0 = p.x;
    const phim = { key: "d", code: "KeyD", windowsVirtualKeyCode: 68, nativeVirtualKeyCode: 68 };
    await T.send("Input.dispatchKeyEvent", { ...phim, type: "keyDown", text: "d" });
    for (let i = 0; i < 100 && p.x < x0 + 200; i++) await sleep(50);
    const xa = (await T.ev(
      `(()=>{const c=${con(sid)},r=window.__scene.players.get(${JSON.stringify(sid)}).root;return Math.hypot(c.thu.x-r.x,c.thu.y-r.y)})()`,
    )) as number;
    await T.send("Input.dispatchKeyEvent", { ...phim, type: "keyUp" });
    must(p.x >= x0 + 200, `đi thật ${Math.round(p.x - x0)} px`);
    must(xa > 0 && xa < 120, `thú theo sát lúc đang chạy (cách ${Math.round(xa)} px)`);
    const gui = (msg: string, x: unknown) =>
      T.ev(`window.__scene.room.send(${JSON.stringify(msg)},${JSON.stringify(x)});1`);
    await gui("linhThu", { op: "follow", id: "kim_mao_thu" });
    await T.waitFor(`${con(sid)}?.loai==='kim_mao_thu'`, "đổi con");
    await gui("linhThu", { op: "follow", id: null });
    await T.waitFor(`!${con(sid)}`, "cất con");
    must(true, "đổi con đi theo rồi cất: hình đổi và mất theo");
    await gui("linhThu", { op: "follow", id: "bach_linh_ho" });
    await T.waitFor(`!!${con(sid)}`, "gọi lại");

    // 2. trận pháp: đặt bằng tin thật, tải lại trang vẫn thấy, hết giờ tự mất
    const veTran = `(window.__scene.tranLayer?.thongKe().to ?? 0)>=1`;
    const rt = world.tranPhap;
    if (!rt) throw new Error("cờ TRAN_PHAP chưa bật được trận pháp");
    must(
      !(await T.ev(`!!window.__scene.tranLayer`)),
      "cờ bật mà phòng chưa có trận: chưa tải lớp vẽ trận",
    );
    // mỗi người một trận: đặt cái sau thì cái trước nhường chỗ
    for (const t of [...TRAN_PHAP].reverse()) {
      await gui("tranPhap", { op: "place", itemId: t.itemId });
      for (let i = 0; i < 60 && [...rt.zones.values()][0]?.defId !== t.id; i++) await sleep(50);
      const [z, ...du] = [...rt.zones.values()];
      must(
        z?.defId === t.id && du.length === 0 && Math.hypot(z.x - p.x, z.y - p.y) < 2,
        `đặt ${t.name} bằng trận bàn thật: máy chủ nhận, đúng một trận dưới chân`,
      );
      await T.waitFor(veTran, `vẽ ${t.name}`);
      await sleep(1200);
      await T.shot(`${QUALITY}-tran-${t.id}`);
    }
    khach.leave();
    await T.waitFor(`!${con(sidB)}`, "gỡ thú của người đã rời");
    must(true, "người khác rời phòng thì thú của họ mất");
    ({ sid, world, p, roomId } = await vao());
    await T.waitFor(veTran, "vẽ lại trận sau khi tải trang");
    must(true, "tải lại trang vẫn thấy trận đang đứng");
    await T.waitFor(`!!${con(sid)}`, "thú sau khi tải trang");

    // 3. thế cục: phát qua phòng thật
    const [tx, ty] = [m.townPx.x, m.townPx.y];
    const tin = (loai: string, phase: string) =>
      world.events.theCuc(null, {
        id: loai,
        loai,
        title: "Thử",
        bao: "Thử",
        mapId: DEFAULT_MAP_ID,
        phase,
        leftMs: 60_000,
      } as never);
    await dat(sid, tx - 320, ty + 470);
    tin("thu_trieu", "bao_truoc");
    await T.waitFor(`window.__scene.theCucCanh?.doBay.vats.length>0`, "dấu báo thú triều");
    await sleep(700);
    await T.shot(`${QUALITY}-thu-trieu`);
    tin("le_hoi", "dang_dien");
    await sleep(1500);
    await T.shot(`${QUALITY}-le-hoi`);
    world.events.theCuc(null, null);
    await T.waitFor(`window.__scene.theCucCanh.doBay.vats.length===0`, "gỡ đồ");
    must(true, "thế cục: đồ dựng theo tin của phòng, hết thì gỡ");

    // 4. trụ: chưa bản đồ nào có điểm, nên chỉ thử được là không tải gì
    must(
      getMap(DEFAULT_MAP_ID)!.waypoints.length > 0 || !(await T.ev(`!!window.__scene.truLayer`)),
      "bản đồ không có điểm dịch chuyển thì không dựng trụ",
    );

    for (const z of world.tranPhap!.zones.values()) z.until = world.now + 1000;
    await T.waitFor(`!(window.__scene.tranLayer?.thongKe().to)`, "trận hết giờ", 30000);
    must(true, "trận hết giờ thì hình tự mất");
    must(T.errors.length === 0, `0 lỗi console ${JSON.stringify(T.errors).slice(0, 400)}`);
  } catch (e) {
    failed = e instanceof Error ? e.message : String(e);
    console.error(`✗ ${failed}`, tab?.errors ?? "", tab?.consoleTail.slice(-5) ?? "");
    await tab?.shot("that-bai", { onFailure: true });
  } finally {
    tab?.close();
    killChrome(chrome);
    await game.gracefullyShutdown(false).catch(() => {});
    await new Promise<void>((r) => httpServer.close(() => r()));
    await removeTmpDirs(dataDir, chromeDir);
  }
  process.exit(failed ? 1 : 0);
}
void main();
