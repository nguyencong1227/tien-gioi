// E2E THẬT ngoại hình nhân vật (#2004 F/H phần E2E Chrome; mục 81 L7): server Colyseus thật (trong tiến trình, dữ liệu tạm, KHÔNG cổng 2567) phục vụ client/dist,
// HAI tab Chrome headless (CDP, hai host 127.0.0.1 / localhost để khác localStorage) điều khiển thật. Kiểm client rendering + flow đầy (KHÔNG lặp server-state đã có
// WorldRoom.ngoai-hinh.test.ts):
//   [1] TẠO NV chọn ngoại hình -> NGƯỜI THỨ HAI THẤY ĐÚNG: NV1 chọn ngoại hình khác mặc định (da tone 3) lúc tạo (localStorage `tg.pendingLook` -> JoinOptions.look),
//       NV2 vào cùng phòng -> state công khai `Player.look` của NV1 đúng chuỗi đã chọn VÀ entity của NV2 vẽ NV1 bằng hệ ngoại hình theo lớp.
//   [2] GIỮ ngoại hình qua lần vào lại (có RĂNG): NV1 tải lại trang (không reload NV2) -> hồ sơ giữ ngoại hình -> NV2 vẫn thấy ĐÚNG (không về mặc định).
//       ĐỂ CÓ RĂNG: gỡ script `addScriptToEvaluateOnNewDocument` đã ghi `tg.pendingLook` ở ca [1] TRƯỚC khi tải lại, nên client KHÔNG gửi lại look
//       (nếu để cộng dồn, client gửi lại look -> ca này chỉ kiểm cái client tự gửi, hỏng tính bền từ hồ sơ). Đọc look theo sessionId MỚI của NV1,
//       tránh đọc nhầm thực thể cũ đang chờ nối lại. Đột biến răng: bỏ `look` khi nạp hồ sơ (`player-store.load`) -> ca [2] phải ĐỎ (đã xác nhận).
//   [3] Đổi tủ đồ lookSet -> NV2 thấy LIVE (có RĂNG): inject server-side `soul.wardrobe.owned` một mục ngoại trang (outfit_hac_phong) cho NV1, NV1 mở bảng Ngoại trang
//       (`?avatar=lop` + `#btn-wardrobe`) chọn ô y phục áp mục code 3 -> lookSet -> server `applyLook` ghi `p.look` -> NV2 (KHÔNG reload) thấy `Player.look` NV1 đổi LIVE.
//       ĐỘT BIẾN răng: làm `applyLook` KHÔNG ghi `p.look` (server KHÔNG áp lookSet) -> NV2 KHÔNG thấy đổi -> ca [3] ĐỎ; ca [1]/[2] KHÔNG phụ thuộc lookSet nên vẫn XANH.
//       (Ca [3] RĂNG vào server áp lookSet: assertion `look === L3_STR` chỉ đạt nếu applyLook ghi `p.look`. ĐỘT BIẾN HÌNH THỨC ĐÃ CHẠY (l233, qua hàng đợi kiểm tra): bỏ ghi `r.p.look` -> ca [3] ĐỎ
//       ("NV2 KHÔNG thấy Player.look đổi LIVE, thực tế null"), ca [1]/[2] vẫn XANH (biệt lập: chỉ lookSet->applyLook dùng dòng ghi p.look, ca [1]/[2] tạo/reload KHÔNG qua). nightly 5x xác nhận ca XANH với mã thật.)
// Thoát 0 khi đạt, 1 khi sai. Không lỗi console. Không đụng `server/data/players` thật.
//
// Chạy: `npm run build -w client && npm run e2e:look -w server` (cần google-chrome; client/dist phải là bản build mới). MUST import launchChrome (e2e-cdp-wait.test.ts canh).
import { execSync, type ChildProcess } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import { Server, matchMaker } from "colyseus";
import { WebSocketTransport } from "@colyseus/ws-transport";
import {
  DEFAULT_GENDER,
  DEFAULT_MAP_ID,
  roomNameOf,
  encodeLook,
  defaultLook,
} from "@tien-gioi/shared";
import { Tab, sleep, listenWithRetry, removeTmpDirs, killChrome } from "./e2e-kit";
import { launchChrome } from "./e2e-chrome";

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, "../..");
const clientDist = path.resolve(repoRoot, "client/dist");
const avatarL0 = path.resolve(repoRoot, "docs/art/ngoai-hinh/l0"); // gói hình L0 (avatar theo lớp) — như e2e-ngoai-hinh-lop
const out = (m: string) => console.log(m);
const ok = (m: string) => out(`  ✓ ${m}`);

const NAME_1 = "Look NV Mot";
const NAME_2 = "Look NV Hai";
const secretOf = (n: string) => `e2e_secret_${n.replace(/ /g, "_")}_1111111`;

/** Ngoại hình KHÁC mặc định cho ca 1: đổi tông da (ô bảng màu, hợp mọi giới, hợp luật `create`). */
const L1 = { ...defaultLook(DEFAULT_GENDER), skin: 3 };
const L1_STR = encodeLook(L1);
const DEF_STR = encodeLook(defaultLook(DEFAULT_GENDER));
/** Ngoại hình ca 3: L1 + mặc y phục `outfit_hac_phong` (code 3, ô outfit = index 5 trong LOOK_KEYS). Tính bằng hàm, KHÔNG hardcode chuỗi. */
const L3 = { ...L1, outfit: 3 };
const L3_STR = encodeLook(L3);

async function main() {
  out("=== E2E THẬT ngoại hình: 2 tab Chrome + server Colyseus thật (?avatar=lop) ===");
  if (!existsSync(path.join(clientDist, "index.html"))) {
    out("client/dist chưa có: đang build client...");
    execSync("npm run build -w client", { cwd: repoRoot, stdio: "inherit" });
  }
  const dataDir = mkdtempSync(path.join(os.tmpdir(), "tien-gioi-e2e-look-data-"));
  const chromeDir = mkdtempSync(path.join(os.tmpdir(), "tien-gioi-e2e-look-chrome-"));
  // `store.ts` đọc DATA_DIR LÚC NẠP MODULE: nạp WorldRoom (kéo theo store) SAU khi đặt biến môi trường
  process.env.DATA_DIR = dataDir;
  const { defineRooms } = await import("../src/rooms/WorldRoom.js");

  const app = express();
  app.get("/health", (_req, res) => res.json({ ok: true }));
  app.use("/assets/avatar", express.static(avatarL0)); // avatar theo lớp (texture avatar-page-*): KHÔNG có thì avatarShown luôn false
  app.use(express.static(clientDist));
  app.get("*", (_req, res) => res.sendFile(path.join(clientDist, "index.html")));
  const httpServer = http.createServer(app);
  const gameServer = new Server({ transport: new WebSocketTransport({ server: httpServer }) });
  defineRooms(gameServer);
  const pickPort = () => 36000 + Math.floor(Math.random() * 4000);
  let PORT = pickPort();
  const CDP = 9500 + Math.floor(Math.random() * 400);
  try {
    PORT = await listenWithRetry(httpServer, PORT, { explicit: false, pick: pickPort });
  } catch (err) {
    await removeTmpDirs(dataDir, chromeDir);
    throw err;
  }
  out(`- Server E2E: http://127.0.0.1:${PORT} (dữ liệu tạm ${dataDir})`);

  let chrome: ChildProcess | null = null;
  let ta: Tab | null = null;
  let tb: Tab | null = null;
  try {
    const launched = await launchChrome({ cdpPort: CDP, userDataDir: chromeDir, log: out });
    chrome = launched.chrome;
    // Tab B là target MỚI (khác localStorage theo host): fetch /json/new PUT rồi nối WS của nó (pattern e2e-pk)
    const second = await (
      await fetch(`http://127.0.0.1:${CDP}/json/new?about:blank`, { method: "PUT" })
    ).json();
    ta = await Tab.open("A", launched.webSocketDebuggerUrl);
    tb = await Tab.open("B", (second as any).webSocketDebuggerUrl);
    // Bản dựng có service worker (`sw.js`): có thể phục vụ ảnh avatar từ kho của nó mà máy chủ thử KHÔNG thấy, làm ca avatarShown mù. Bỏ qua SW.
    await ta.send("Network.enable");
    await ta.send("Network.setBypassServiceWorker", { bypass: true });
    await tb.send("Network.enable");
    await tb.send("Network.setBypassServiceWorker", { bypass: true });

    /**
     * Vào game bằng form thật legacy với `name`; `pending` ghi `tg.pendingLook` TRƯỚC navigate (chỉ NV1 ca 1). Trả về `identifier`
     * của script vừa đăng ký: `addScriptToEvaluateOnNewDocument` CỘNG ĐỒN theo tab, nên lần tải lại sẽ chạy LẠI script cũ (gửi lại
     * look) trừ khi gỡ nó bằng `removeScriptToEvaluateOnNewDocument` — ca [3] PHẢI gỡ để kiểm đúng tính bền từ hồ sơ máy chủ.
     */
    const login = async (
      tab: Tab,
      name: string,
      host: string,
      pending?: string,
    ): Promise<string> => {
      const { identifier } = await tab.send("Page.addScriptToEvaluateOnNewDocument", {
        source: `localStorage.setItem("tg_newbie_guide_dismissed","1"); localStorage.setItem("tg_quality","high"); localStorage.setItem("tien-gioi:name", ${JSON.stringify(name)}); localStorage.setItem("tien-gioi:secret", ${JSON.stringify(secretOf(name))}); ${pending ? `localStorage.setItem("tg.pendingLook", ${JSON.stringify(pending)});` : ""}`,
      });
      await tab.send("Page.navigate", { url: `http://${host}:${PORT}/?debug=1&avatar=lop` });
      await tab.waitFor(
        `typeof window.__switchAuthView === 'function' && !!document.getElementById('login-form')`,
        "form đăng nhập",
      );
      await tab.ev(`document.getElementById('login-form').requestSubmit(); 1`);
      await tab.waitFor(
        `typeof window.__scene !== 'undefined' && !!window.__scene.room && !!window.__scene.avatar`,
        "vào game + hệ ngoại hình theo lớp dựng",
        25000,
      );
      return identifier as string;
    };

    /** ánh xạ name -> state player / entity của tab. */
    const findPlayer = (tab: Tab, name: string) =>
      `(() => { const ps = window.__scene.state.players; for (const [sid, p] of ps) if (p.name === ${JSON.stringify(name)}) return { sid, look: p.look, gender: p.gender }; return null; })()`;
    const findEntity = (tab: Tab, name: string) =>
      `(() => { for (const [sid, e] of window.__scene.players) if (window.__scene.state.players.get(sid)?.name === ${JSON.stringify(name)}) return { shown: e.avatarShown === true, look: e.avatarLook ?? null, anim: (e.sprite.anims.currentAnim?.key ?? "") }; return null; })()`;

    // ============ [1/3] Tạo NV1 chọn ngoại hình -> NV2 thấy đúng ============
    out("[1/3] Tạo NV1 chọn ngoại hình khác mặc định; NV2 vào cùng phòng");
    // Ghi lại identifier script pendingLook: ca [3] phải gỡ nó TRƯỚC khi tải lại, kẻo script cộng dồn gửi lại look
    const nv1LookScript = await login(ta, NAME_1, "127.0.0.1", L1_STR);
    // Chờ server tạo hồ sơ NV1 với look = L1 (state công khai)
    let p1: { sid: string; look: string } | null = null;
    for (const end = Date.now() + 15000; Date.now() < end && !p1;) {
      p1 = (await ta.ev(findPlayer(ta, NAME_1))) as { sid: string; look: string } | null;
      if (p1 && p1.look !== L1_STR) p1 = null;
      if (!p1) await sleep(100);
    }
    if (!p1)
      throw new Error(`NV1 không có look = ${L1_STR} trên server (thực tế ${JSON.stringify(p1)})`);
    ok(`NV1 hồ sơ có look = ${L1_STR} (khác mặc định ${DEF_STR})`);
    // NV1 tự thấy mình bằng hệ lớp (chờ texture avatar-page-* tải; avatarShown)
    let self1: { shown: boolean; look: string } | null = null;
    for (const end = Date.now() + 15000; Date.now() < end && !self1?.shown;) {
      self1 = (await ta.ev(findEntity(ta, NAME_1))) as { shown: boolean; look: string } | null;
      await sleep(100);
    }
    if (!self1?.shown) throw new Error("NV1 không hiện bằng hệ ngoại hình theo lớp (avatarShown)");
    ok("NV1 tự thấy mình bằng hàng ghép ngoại hình theo lớp");

    // NV2 vào cùng phòng (KHÔNG pendingLook -> tạo hồ sơ mặc định)
    await login(tb, NAME_2, "localhost");
    // Chờ NV2 thấy NV1 trong state + entity
    let seen: { look: string } | null = null;
    for (const end = Date.now() + 15000; Date.now() < end;) {
      const ent = (await tb.ev(findEntity(tb, NAME_1))) as { shown: boolean; look: string } | null;
      const st = (await tb.ev(findPlayer(tb, NAME_1))) as { look: string } | null;
      if (st?.look === L1_STR && ent?.shown) {
        seen = st;
        break;
      }
      await sleep(100);
    }
    if (!seen) throw new Error("NV2 KHÔNG thấy ngoại hình đã chọn của NV1 (state hoặc entity)");
    ok(`NV2 thấy state Player.look của NV1 = ${L1_STR}`);
    const ent2 = (await tb.ev(findEntity(tb, NAME_1))) as { shown: boolean; look: string } | null;
    if (!ent2?.shown) throw new Error("NV2 KHÔNG vẽ lại entity NV1 bằng hệ ngoại hình theo lớp");
    ok("NV2 vẽ NV1 bằng hàng ghép ngoại hình theo lớp (avatarShown)");

    // ============ [2/3] Giữ ngoại hình qua lần vào lại (NV1 reload, KHÔNG reload NV2) ============
    out("[2/3] NV1 tải lại trang; NV2 vẫn thấy đúng (không về mặc định)");
    // Gỡ script pendingLook đã đăng ký ở ca [1]: nếu KHÔNG gỡ, `addScriptToEvaluateOnNewDocument` cộng dồn sẽ chạy LẠI
    // script cũ lúc tải lại -> client gửi lại `look: L1` (main.ts `pendingLook()`) -> ca này kiểm lại cái client tự gửi,
    // KHÔNG có răng với tính bền từ hồ sơ máy chủ. Gỡ rồi client KHÔNG gửi look -> look phải đến từ hồ sơ (resume -> loadLook).
    await ta.send("Page.removeScriptToEvaluateOnNewDocument", { identifier: nv1LookScript });
    await login(ta, NAME_1, "127.0.0.1"); // localStorage còn name/secret; KHÔNG pending -> KHÔNG gửi look
    // Xác nhận pendingLook THẬT sự đã clear (không còn script nào inject lại): bằng chứng client KHÔNG gửi lại look
    const pendingAfter = await ta.ev(`localStorage.getItem("tg.pendingLook")`);
    if (pendingAfter !== null)
      throw new Error(
        "pendingLook vẫn còn sau tải lại (client sẽ gửi lại look -> ca này hết răng): " +
          JSON.stringify(pendingAfter),
      );
    ok("pendingLook đã clear sau tải lại (client KHÔNG gửi lại look)");
    // NV1 sau reload có sessionId MỚI; đọc look của CHÍNH sessionId đó (tránh đọc nhầm thực thể cũ đang chờ nối lại theo tên)
    let p1b: { sid: string; look: string } | null = null;
    for (const end = Date.now() + 15000; Date.now() < end && !p1b;) {
      p1b = (await ta.ev(
        `(() => { const s = window.__scene.room.sessionId; const p = window.__scene.state.players.get(s); return p ? { sid: s, look: p.look } : null; })()`,
      )) as { sid: string; look: string } | null;
      if (p1b && p1b.look === L1_STR) break;
      p1b = null;
      await sleep(100);
    }
    if (!p1b)
      throw new Error(
        "NV1 sau tải lại KHÔNG giữ ngoại hình từ hồ sơ (client KHÔNG gửi look; thực tế " +
          JSON.stringify(p1b) +
          ")",
      );
    ok("NV1 sau tải lại vẫn có look = " + L1_STR + " (từ hồ sơ máy chủ, KHÔNG gửi look)");
    // NV2 KHÔNG reload: chờ thấy look của sessionId MỚI đó (đọc đúng sid, không đọc nhầm thực thể cũ theo tên)
    const nv1NewSid = p1b.sid;
    let seenB: { look: string } | null = null;
    for (const end = Date.now() + 12000; Date.now() < end;) {
      const st = (await tb.ev(
        `(() => { const p = window.__scene.state.players.get(${JSON.stringify(nv1NewSid)}); return p ? { look: p.look } : null; })()`,
      )) as { look: string } | null;
      if (st?.look === L1_STR) {
        seenB = st;
        break;
      }
      await sleep(100);
    }
    if (!seenB) throw new Error("NV2 KHÔNG còn thấy ngoại hình đã chọn của NV1 sau lần vào lại");
    ok("NV2 vẫn thấy ngoại hình đã chọn của NV1 (đọc đúng sid mới, không reload NV2)");

    // ============ [3/3] Đổi tủ đồ lookSet -> NV2 thấy LIVE (không reload) ============
    out("[3/3] NV1 mặc y phục từ tủ đồ; NV2 thấy Player.look đổi LIVE (không reload)");
    // Lấy server world THẬT (pattern e2e-pk): matchMaker tìm phòng Lạc Hà -> room.world là instance World trên server.
    const roomId3 = (await matchMaker.query({ name: roomNameOf(DEFAULT_MAP_ID) }))[0].roomId;
    const world3 = (matchMaker.getLocalRoomById(roomId3) as any).world;
    // NV1 (sau reload ở ca [2]) có sessionId hiện tại; inject sở hữu `outfit_hac_phong` vào kho chân linh server-side.
    const nv1Sid3 = (await ta.ev(`window.__scene.room.sessionId`)) as string;
    const c3 = world3.ctrl.get(nv1Sid3);
    if (!c3) throw new Error("Không lấy được điều khiển NV1 trên server cho ca tủ đồ");
    c3.soul.wardrobe ??= { owned: [] };
    if (!c3.soul.wardrobe.owned.includes("outfit_hac_phong"))
      c3.soul.wardrobe.owned.push("outfit_hac_phong");
    // Đẩy tủ đồ mới về client NV1 để bảng Ngoại trang hiện mục đã sở hữu (lookSet chỉ chấp nhận mục ĐÃ sở hữu).
    const { sendWardrobe } = await import("../src/systems/look.js");
    sendWardrobe(world3, nv1Sid3);
    await sleep(250); // cho tin `wardrobe` tới client NV1 rồi mới mở bảng
    // NV1 mở tủ đồ (nút hiện khi `?avatar=lop`), chọn ô y phục, mặc mục code 3 (outfit_hac_phong) -> gửi lookSet.
    await ta.ev(`document.getElementById('btn-wardrobe').click(); 1`);
    await ta.waitFor(`!document.getElementById('wardrobe-modal').hidden`, "tủ đồ mở");
    await ta.waitFor(`document.querySelector('#wd-tabs [data-slot="outfit"]')`, "tab y phục");
    await ta.ev(`document.querySelector('#wd-tabs [data-slot="outfit"]').click(); 1`);
    await ta.waitFor(`document.querySelector('#wd-items [data-code="3"]')`, "mục y phục code 3");
    await ta.ev(`document.querySelector('#wd-items [data-code="3"]').click(); 1`);
    // NV2 (KHÔNG reload) chờ thấy Player.look NV1 đổi sang L3_STR (có outfit) — bằng chứng lookSet server áp LIVE.
    let seen3: { look: string } | null = null;
    for (const end = Date.now() + 15000; Date.now() < end;) {
      const st = (await tb.ev(
        `(() => { const p = window.__scene.state.players.get(${JSON.stringify(nv1Sid3)}); return p ? { look: p.look } : null; })()`,
      )) as { look: string } | null;
      if (st?.look === L3_STR) {
        seen3 = st;
        break;
      }
      await sleep(100);
    }
    if (!seen3)
      throw new Error(
        `NV2 KHÔNG thấy Player.look NV1 đổi LIVE sau tủ đồ (cần ${L3_STR}, thực tế ${JSON.stringify(seen3)})`,
      );
    ok(`NV2 thấy Player.look NV1 đổi LIVE = ${L3_STR} (lookSet server áp, KHÔNG reload NV2)`);

    const errors = [ta, tb]
      .filter((t): t is Tab => !!t)
      .flatMap((t) => t.errors.map((e) => `[${t.label}] ${e}`));
    if (errors.length > 0) {
      console.error("\n❌ LỖI / CẢNH BÁO TRÌNH DUYỆT:");
      for (const e of errors) console.error("   " + e);
      throw new Error(`E2E thất bại: ${errors.length} lỗi console`);
    }
    out("  ✓ 0 lỗi console.");
    out("\n🎉 E2E NGOẠI HÌNH PASS!\n");
  } catch (e: any) {
    console.error(`\n❌ E2E NGOẠI HÌNH THẤT BẠI: ${e?.message || e}\n`);
    for (const t of [ta, tb])
      if (t) for (const err of t.errors) console.error(`   [${t.label}] ${err}`);
    process.exitCode = 1;
  } finally {
    for (const t of [ta, tb]) t?.close();
    killChrome(chrome);
    await gameServer.gracefullyShutdown(false).catch(() => {});
    await new Promise<void>((resolve) => httpServer.close(() => resolve()));
    await sleep(500);
    rmSync(dataDir, { recursive: true, force: true });
    rmSync(chromeDir, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 });
  }
}
main();
