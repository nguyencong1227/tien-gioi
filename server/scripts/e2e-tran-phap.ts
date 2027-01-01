// E2E THẬT trận pháp (mục 121 B5, #3633): server Colyseus thật (trong tiến trình, thư mục dữ liệu tạm,
// KHÔNG cổng 2567) + Chrome headless (`launchChrome`) + client đã build.
// Kiểm toàn chuỗi máy chủ -> mạng -> DOM:
//  1. Cờ `TRAN_PHAP` tắt (mặc định): vào phòng -> `world.tranPhap` trống; mở Bàn phù (`lao_phu`) thấy các công thức
//     phù thường nhưng KHÔNG thấy 3 công thức trận bàn (`TRAN_BAN_RECIPES`); gửi thẳng `craft` công thức trận bàn
//     bị máy chủ từ chối (không trừ tiền / nguyên liệu, không tạo trận bàn).
//  2. Cờ `TRAN_PHAP=on`: vào phòng mới gần `lao_phu` (Bàn phù, Lạc Hà Trấn) mang đủ nguyên liệu & Linh thạch:
//     - Nói chuyện với `lao_phu` -> bấm "Bàn phù" mở `#forge-modal` -> thấy đủ 3 công thức trận bàn (`TRAN_BAN_RECIPES`).
//     - Bấm chế `che_tran_tu_linh` (`tran_ban_tu_linh`): trừ đúng phí Linh thạch + nguyên liệu, nhận 1 trận bàn vào túi.
//     - Mở túi (`#btn-bag`), chọn ô chứa trận bàn -> nút `#inv-btn-use` hiện chữ `"Đặt trận"`.
//     - Đứng TRONG trấn bấm `"Đặt trận"` -> bị từ chối với toast `"Trong trấn không đặt được trận."`, KHÔNG mất trận bàn,
//       `world.tranPhap.zones.size === 0`.
//     - Dời nhân vật ra NGOÀI trấn (`findOpenTranSpot`: không trong trấn, không kẹt, cách mọi cổng >= `TRAN_PORTAL_PX`),
//       bấm `"Đặt trận"` -> mất 1 trận bàn trong túi (máy chủ & `#inv-grid`), máy chủ có đúng trận `tu_linh` của người chơi
//       tại toạ độ đứng, toast `"Đã đặt Tụ Linh Trận."`, `0` lỗi console.
//  5. CLIENT THẤY TRẬN (B, mục 134): chip `.tran-chip` "Tụ Linh Trận, còn N phút" hiện trong cột HUD trái, vòng bán kính `TRAN_RADIUS_PX` được vẽ (Graphics
//     độ sâu -6, đúng toạ độ đặt); bố cục ĐIỆN THOẠI DỌC 360x640 / 320x568 với HUD đông: chip nằm gọn, bấm trúng được, không đè nút chiêu / Mục tiêu;
//     trận của NGƯỜI KHÁC chỉ có vòng, không có chip; bấm "Thu" -> máy chủ bỏ trận, toast "Đã thu trận.", chip + vòng biến mất.
// Chạy: `npm run build -w client && npm run e2e:tran-phap -w server` (cần google-chrome).
import { type ChildProcess } from "node:child_process";
import { mkdtempSync } from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import { Server, matchMaker } from "colyseus";
import { WebSocketTransport } from "@colyseus/ws-transport";
import {
  CRAFT_STATIONS,
  HEARTBEAT_MSG,
  ITEM_BY_ID,
  NPC_BY_ID,
  TRAN_BAN_RECIPES,
  TRAN_PHAP,
  TRAN_PORTAL_PX,
  countItem,
  craftStationOf,
  emptyInventory,
  addToInventory,
  type GameMap,
  type RecipeDef,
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
import { applyViewport, crowdHud, viewportOf, type Viewport } from "./layout-kit";
import { findPanelLayoutIssues, measurePanelExpr, type PanelSample } from "./panel-layout-kit";
import { freePort } from "../src/test-port.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, "../..");
const clientDist = path.resolve(repoRoot, "client/dist");
const pickPort = () => 44000 + Math.floor(Math.random() * 2000);
const out = (m: string) => console.log(m);

/** Tìm một điểm hợp lệ NGOÀI trấn để đặt trận: không trong trấn, không kẹt va chạm, cách mọi cổng >= `TRAN_PORTAL_PX + 32`. */
export function findOpenTranSpot(map: GameMap): { x: number; y: number } {
  const margin = 64;
  const minPortalDist = TRAN_PORTAL_PX + 32;
  const cx = map.townPx.x;
  const cy = map.townPx.y;
  // Quét từ rìa trấn mở rộng dần để chọn điểm gần và xác định
  for (let ring = 200; ring < Math.max(map.worldW, map.worldH); ring += 48) {
    for (let deg = 0; deg < 360; deg += 15) {
      const rad = (deg * Math.PI) / 180;
      const x = Math.round(cx + Math.cos(rad) * ring);
      const y = Math.round(cy + Math.sin(rad) * ring);
      if (x < margin || x > map.worldW - margin || y < margin || y > map.worldH - margin) continue;
      if (map.inTown(x, y)) continue;
      if (map.circleBlocked(x, y, 16)) continue;
      if (map.portals.some((pt) => Math.hypot(x - pt.x, y - pt.y) < minPortalDist)) continue;
      return { x, y };
    }
  }
  throw new Error(`Không tìm được vị trí đặt trận ngoài trấn trên bản đồ ${map.def.id}`);
}

/** Kiểm thuần danh sách tên công thức trong `#forge-list` có chứa (hoặc ẩn) đúng các công thức trận bàn. */
export function findTranRecipeIssues(
  renderedNames: readonly string[],
  recipes: readonly RecipeDef[],
  expectPresent: boolean,
): string[] {
  const issues: string[] = [];
  for (const r of recipes) {
    const name = ITEM_BY_ID[r.output.itemId]?.name ?? r.output.itemId;
    const has = renderedNames.includes(name);
    if (expectPresent && !has) issues.push(`thiếu công thức trận bàn "${name}"`);
    if (!expectPresent && has) issues.push(`cờ tắt vẫn lộ công thức trận bàn "${name}"`);
  }
  return issues;
}

const ESC = { key: "Escape", code: "Escape", vk: 27 };
async function pressKey(tab: Tab, k: { key: string; code: string; vk: number }) {
  const base = {
    key: k.key,
    code: k.code,
    windowsVirtualKeyCode: k.vk,
    nativeVirtualKeyCode: k.vk,
  };
  await tab.send("Input.dispatchKeyEvent", { ...base, type: "rawKeyDown" });
  await tab.send("Input.dispatchKeyEvent", { ...base, type: "keyUp" });
  await sleep(150);
}

async function main() {
  const CDP = await freePort();
  let PORT = await freePort();
  out("=== E2E THẬT trận pháp: server Colyseus thật + Chrome headless ===");
  ensureClientDist(repoRoot);

  const TARGET_RECIPE = TRAN_BAN_RECIPES[0];
  if (!TARGET_RECIPE) throw new Error("TRAN_BAN_RECIPES rỗng");
  const TARGET_DEF = TRAN_PHAP.find((d) => d.itemId === TARGET_RECIPE.output.itemId);
  if (!TARGET_DEF) throw new Error(`Không thấy TRAN_PHAP cho ${TARGET_RECIPE.output.itemId}`);
  const TARGET_ITEM_NAME = ITEM_BY_ID[TARGET_DEF.itemId]?.name ?? TARGET_DEF.itemId;
  const NPC_ID = TARGET_RECIPE.npcId; // "lao_phu"

  const dataDir = mkdtempSync(path.join(os.tmpdir(), "tien-gioi-e2e-tp-data-"));
  const chromeDir = mkdtempSync(path.join(os.tmpdir(), "tien-gioi-e2e-tp-chrome-"));
  process.env.DATA_DIR = dataDir;
  const prevTranPhap = process.env.TRAN_PHAP;
  // Giai đoạn 1: cờ TRAN_PHAP tắt (mặc định)
  delete process.env.TRAN_PHAP;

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

  const npc = NPC_BY_ID[NPC_ID];
  if (!npc) throw new Error(`Không tìm thấy NPC ${NPC_ID}`);

  try {
    PORT = await listenWithRetry(httpServer, PORT, { explicit: false, pick: pickPort });
  } catch (err) {
    if (prevTranPhap === undefined) delete process.env.TRAN_PHAP;
    else process.env.TRAN_PHAP = prevTranPhap;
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

  const SECRET = "e2e_secret_tran_phap_333333333333";
  const NAME = "Tran Phap E2E";
  const RECIPE_COIN = TARGET_RECIPE.coin ?? 0;
  const START_COIN = RECIPE_COIN + 500;

  const until = async <T>(
    fn: () => T | undefined | false,
    label: string,
    ms = 10000,
  ): Promise<T> => {
    const end = Date.now() + ms;
    while (Date.now() < end) {
      try {
        const v = fn();
        if (v) return v as T;
      } catch {
        /* chưa sẵn sàng */
      }
      await sleep(80);
    }
    throw new Error(`Hết thời gian chờ (${ms} ms): ${label}`);
  };

  try {
    const inv = emptyInventory();
    for (const inp of TARGET_RECIPE.inputs) addToInventory(inv, inp.itemId, inp.qty);
    const nowIso = new Date().toISOString();
    await savePlayer({
      name: NAME,
      secretHash: hashSecret(SECRET),
      mapId: "lac_ha",
      x: npc.x,
      y: npc.y,
      realm: 2,
      tier: 1,
      exp: 0,
      coin: START_COIN,
      inventory: inv,
      createdAt: nowIso,
      updatedAt: nowIso,
    });

    const launched = await launchChrome({ cdpPort: CDP, userDataDir: chromeDir, log: out });
    chrome = launched.chrome;
    tab = await Tab.open("TP", launched.webSocketDebuggerUrl);
    const T = tab;
    const ev = (expr: string) => T.ev(expr) as Promise<any>;

    const noErrors = (when: string) =>
      must(T.errors.length === 0, `lỗi console ${when}: ${JSON.stringify(T.errors)}`);

    const barrier = () =>
      ev(
        `new Promise((resolve) => { const r = window.__scene.room;
          const off = r.onMessage(${JSON.stringify(HEARTBEAT_MSG.pong)}, () => { off?.(); resolve(1); });
          r.send(${JSON.stringify(HEARTBEAT_MSG.ping)}, { t: Date.now() }); })`,
      );

    await T.send("Page.addScriptToEvaluateOnNewDocument", {
      source:
        `if (location.protocol.startsWith("http")) {` +
        `localStorage.setItem("tg_newbie_guide_dismissed", "1");` +
        `localStorage.setItem("tien-gioi:name", ${JSON.stringify(NAME)});` +
        `localStorage.setItem("tien-gioi:secret", ${JSON.stringify(SECRET)});` +
        `}`,
    });

    const loginAndEnter = async (phase: string) => {
      await T.send("Page.navigate", { url: `http://127.0.0.1:${PORT}/?debug=1` });
      await T.waitFor(
        `typeof window.__switchAuthView === 'function' && !!document.getElementById('login-form')`,
        `form đăng nhập (${phase})`,
      );
      await ev(
        `const inp = document.getElementById('login-name'); if (inp) inp.value = ${JSON.stringify(NAME)}; document.getElementById('login-form').requestSubmit(); 1`,
      );
      await T.waitFor(
        `!document.getElementById('ui')?.hidden && !!window.__scene?.room`,
        `vào game (${phase})`,
        30000,
      );
      const sid = (await ev(`window.__scene.room.sessionId`)) as string;
      const roomId = (await ev(`window.__scene.room.roomId`)) as string;
      const room = matchMaker.getLocalRoomById(roomId) as any;
      must(!!room?.world, `lấy được World của phòng (${phase})`);
      return {
        sid,
        roomId,
        room,
        world: room.world as import("../src/world.js").World,
      };
    };

    const npcNow = NPC_BY_ID[NPC_ID]!;
    const stationLabel = CRAFT_STATIONS[craftStationOf(npcNow)].label;
    const openForgeAndGetNames = async (phase: string): Promise<string[]> => {
      await ev(`window.__scene.room.send("talk", { npcId: ${JSON.stringify(NPC_ID)} }); 1`);
      await T.waitFor(
        `!document.getElementById('dialog-modal')?.hidden && [...document.querySelectorAll('#dlg-options .dlg-opt-btn span')].some((s) => s.textContent?.trim() === ${JSON.stringify(stationLabel)})`,
        `nút '${stationLabel}' trong hộp thoại Tô Linh Ấn (${phase})`,
      );
      await ev(
        `const btn = [...document.querySelectorAll('#dlg-options .dlg-opt-btn')].find((b) => b.querySelector('span')?.textContent?.trim() === ${JSON.stringify(stationLabel)}); btn.click(); 1`,
      );
      await T.waitFor(
        `!document.getElementById('forge-modal')?.hidden && document.querySelectorAll('#forge-list .forge-card').length > 0`,
        `mở bảng Bàn phù (${phase})`,
      );
      return (await ev(
        `[...document.querySelectorAll('#forge-list .forge-card b')].map((el) => el.textContent?.trim() || '')`,
      )) as string[];
    };

    // === 1. CỜ TRAN_PHAP TẮT ===
    out("\n--- 1. Cờ TRAN_PHAP tắt: ẩn 3 công thức trận bàn ở Bàn phù & máy chủ từ chối chế ---");
    const p1 = await loginAndEnter("cờ tắt");
    const p1Player = p1.world.state.players.get(p1.sid)!;
    // Đứng sát Tô Linh Ấn (tránh phụ thuộc ngẫu nhiên của safeSpot quanh tâm trấn)
    p1Player.x = npcNow.x;
    p1Player.y = npcNow.y;
    syncPublicPos(p1Player);
    await barrier();
    must(!p1.world.tranPhap, "cờ tắt: world.tranPhap phải trống");
    const offForgeNames = await openForgeAndGetNames("cờ tắt");
    const offIssues = findTranRecipeIssues(offForgeNames, TRAN_BAN_RECIPES, false);
    must(offIssues.length === 0, `cờ tắt ở Bàn phù vẫn lộ công thức trận: ${offIssues.join("; ")}`);
    await pressKey(T, ESC);
    await T.waitFor(
      `!!document.getElementById('forge-modal')?.hidden`,
      "Esc đóng Bàn phù (cờ tắt)",
    );
    ok(
      `cờ TRAN_PHAP tắt: Bàn phù hiện ${offForgeNames.length} công thức phù thường và ẩn sạch ${TRAN_BAN_RECIPES.length} công thức trận bàn`,
    );

    await ev(
      `window.__scene.room.send("craft", { recipeId: ${JSON.stringify(TARGET_RECIPE.id)} }); 1`,
    );
    await barrier();
    const ctrlOff = p1.world.ctrl.get(p1.sid)!;
    must(ctrlOff.coin === START_COIN, `cờ tắt: không được trừ tiền (còn ${ctrlOff.coin})`);
    must(
      countItem(ctrlOff.inv, TARGET_DEF.itemId) === 0,
      "cờ tắt: không được tạo trận bàn khi gửi craft thẳng",
    );
    ok("cờ TRAN_PHAP tắt: máy chủ từ chối chế trận bàn, không trừ tiền hay nguyên liệu");

    // Rời trang sạch rồi huỷ phòng cũ để phòng mới dựng với cờ TRAN_PHAP=on
    await T.send("Page.navigate", { url: "about:blank" });
    await sleep(200);
    await p1.room.disconnect();

    // === 2. CỜ TRAN_PHAP=on: BÀN PHÙ HIỆN ĐỦ 3 CÔNG THỨC & CHẾ ĐƯỢC 1 CÁI ===
    out("\n--- 2. Cờ TRAN_PHAP=on: mở Bàn phù, kiểm 3 công thức & chế 1 trận bàn ---");
    process.env.TRAN_PHAP = "on";
    const p2 = await loginAndEnter("cờ bật");
    must(p2.roomId !== p1.roomId, "đã vào phòng mới tạo sau khi bật TRAN_PHAP=on");
    must(!!p2.world.tranPhap, "cờ bật: world.tranPhap phải được khởi tạo");
    const ctrl = p2.world.ctrl.get(p2.sid)!;
    const player = p2.world.state.players.get(p2.sid)!;
    player.x = npcNow.x;
    player.y = npcNow.y;
    syncPublicPos(player);
    await barrier();

    const forgeNames = await openForgeAndGetNames("cờ bật");
    const recipeIssues = findTranRecipeIssues(forgeNames, TRAN_BAN_RECIPES, true);
    must(recipeIssues.length === 0, `lỗi công thức Bàn phù: ${recipeIssues.join("; ")}`);
    ok(
      `cờ TRAN_PHAP=on: Bàn phù hiện đủ ${TRAN_BAN_RECIPES.length} công thức trận bàn (${TRAN_BAN_RECIPES.map((r) => ITEM_BY_ID[r.output.itemId]?.name).join(", ")})`,
    );

    // Bấm nút chế trận bàn mục tiêu (`Trận Bàn Tụ Linh`)
    await ev(`(() => {
      const card = [...document.querySelectorAll('#forge-list .forge-card')].find((c) => c.querySelector('b')?.textContent?.trim() === ${JSON.stringify(TARGET_ITEM_NAME)});
      if (!card) throw new Error('không thấy thẻ ' + ${JSON.stringify(TARGET_ITEM_NAME)});
      const btn = card.querySelector('.forge-btn');
      if (!btn || btn.disabled) throw new Error('nút chế đang bị khoá');
      btn.click();
      return 1;
    })()`);
    const coinAfterCraft = START_COIN - RECIPE_COIN;
    await until(
      () => countItem(ctrl.inv, TARGET_DEF.itemId) === 1 && ctrl.coin === coinAfterCraft,
      `chế xong 1 ${TARGET_ITEM_NAME} (-${RECIPE_COIN} Linh thạch)`,
    );
    await pressKey(T, ESC);
    await T.waitFor(`!!document.getElementById('forge-modal')?.hidden`, "Esc đóng Bàn phù");
    ok(`chế thành công 1 ${TARGET_ITEM_NAME} (ví còn ${coinAfterCraft})`);

    // === 3. MỞ TÚI -> CHỌN TRẬN BÀN -> NÚT 'ĐẶT TRẬN' TRONG TRẤN BỊ TỪ CHỐI ===
    out("\n--- 3. Đứng TRONG trấn: mở túi, bấm 'Đặt trận' -> bị từ chối, không mất đồ ---");
    must(p2.world.map.inTown(player.x, player.y), "nhân vật phải đang đứng trong trấn");
    await ev(`document.getElementById('btn-bag').click(); 1`);
    await T.waitFor(`!document.getElementById('inv-modal')?.hidden`, "mở túi đồ");
    await T.waitFor(
      `[...document.querySelectorAll('#inv-grid .inv-slot')].some((el) => (el.querySelector('.slot-name')?.textContent || el.title || '').includes(${JSON.stringify(TARGET_ITEM_NAME)}))`,
      `thấy ${TARGET_ITEM_NAME} trong #inv-grid`,
    );
    await ev(`(() => {
      document.getElementById('toast')?.replaceChildren();
      const slot = [...document.querySelectorAll('#inv-grid .inv-slot')].find((el) => (el.querySelector('.slot-name')?.textContent || el.title || '').includes(${JSON.stringify(TARGET_ITEM_NAME)}));
      slot.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0 }));
      return 1;
    })()`);
    await T.waitFor(
      `!document.getElementById('inv-btn-use')?.hidden && document.getElementById('inv-btn-use')?.textContent?.trim() === 'Đặt trận'`,
      "nút #inv-btn-use hiện 'Đặt trận'",
    );
    await ev(`document.getElementById('inv-btn-use').click(); 1`);
    const wantTownDeny = "Trong trấn không đặt được trận.";
    await T.waitFor(
      `[...document.querySelectorAll('#toast p')].some((p) => (p.textContent || '').includes(${JSON.stringify(wantTownDeny)}))`,
      `toast từ chối trong trấn (${wantTownDeny})`,
    );
    await barrier();
    must(
      countItem(ctrl.inv, TARGET_DEF.itemId) === 1,
      `trong trấn từ chối không được mất trận bàn (còn ${countItem(ctrl.inv, TARGET_DEF.itemId)})`,
    );
    must(p2.world.tranPhap!.zones.size === 0, "trong trấn từ chối không được sinh vùng trận");
    ok(`trong trấn bấm 'Đặt trận': bị từ chối ("${wantTownDeny}"), không mất trận bàn`);

    // === 4. RA NGOÀI TRẤN -> BẤM 'ĐẶT TRẬN' -> MẤT 1 TRẬN BÀN & MÁY CHỦ CÓ TRẬN ===
    out("\n--- 4. Dời ra NGOÀI trấn: bấm 'Đặt trận' -> mất 1 trận bàn, máy chủ có vùng trận ---");
    const spot = findOpenTranSpot(p2.world.map);
    player.x = spot.x;
    player.y = spot.y;
    syncPublicPos(player);
    await barrier();

    await ev(`(() => {
      document.getElementById('toast')?.replaceChildren();
      const slot = [...document.querySelectorAll('#inv-grid .inv-slot')].find((el) => (el.querySelector('.slot-name')?.textContent || el.title || '').includes(${JSON.stringify(TARGET_ITEM_NAME)}));
      slot.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0 }));
      document.getElementById('inv-btn-use').click();
      return 1;
    })()`);
    const ownerKey = NAME.toLowerCase();
    await until(
      () => countItem(ctrl.inv, TARGET_DEF.itemId) === 0 && p2.world.tranPhap!.zones.has(ownerKey),
      "mất 1 trận bàn và máy chủ có trận của người chơi",
    );
    const zone = p2.world.tranPhap!.zones.get(ownerKey)!;
    must(zone.defId === TARGET_DEF.id, `defId trận phải là ${TARGET_DEF.id}, thấy ${zone.defId}`);
    must(
      Math.hypot(zone.x - spot.x, zone.y - spot.y) < 1,
      `vị trí trận (${zone.x},${zone.y}) phải khớp vị trí đặt (${spot.x},${spot.y})`,
    );
    must(zone.until > p2.world.now, "trận vừa đặt phải còn hạn");
    const wantPlaced = `Đã đặt ${TARGET_DEF.name}.`;
    await T.waitFor(
      `[...document.querySelectorAll('#toast p')].some((p) => (p.textContent || '').includes(${JSON.stringify(wantPlaced)}))`,
      `toast xác nhận đặt trận (${wantPlaced})`,
    );
    await T.waitFor(
      `![...document.querySelectorAll('#inv-grid .inv-slot')].some((el) => (el.querySelector('.slot-name')?.textContent || el.title || '').includes(${JSON.stringify(TARGET_ITEM_NAME)}))`,
      `túi #inv-grid trên client đã mất ${TARGET_ITEM_NAME}`,
    );
    ok(
      `ngoài trấn (${spot.x},${spot.y}) bấm 'Đặt trận': mất 1 ${TARGET_ITEM_NAME}, máy chủ có trận ${zone.defId}, toast "${wantPlaced}"`,
    );

    // === 5. CLIENT THẤY TRẬN: chip + vòng; điện thoại dọc; trận người khác; THU TRẬN ===
    out(
      "\n--- 5. Client thấy trận: chip + vòng; điện thoại dọc; trận người khác không có chip; bấm Thu ---",
    );
    // Túi đồ (mở ở giai đoạn 4 để bấm "Đặt trận") là hộp chiếm màn: đóng lại để đo HUD như người chơi đang đi săn
    await ev(`document.getElementById('inv-close')?.click(); 1`);
    await T.waitFor(
      `(() => { const m = document.getElementById('inv-grid'); return !m || m.getClientRects().length === 0; })()`,
      "túi đồ đã đóng",
    );
    await T.waitFor(`!!document.querySelector('.tran-chip')`, "chip trận của mình hiện");
    const chipText = (await ev(
      `document.querySelector('.tran-chip-text')?.textContent || ''`,
    )) as string;
    must(
      chipText.includes(TARGET_DEF.name) && chipText.includes("còn"),
      `chip ghi tên trận và thời gian còn lại, thấy "${chipText}"`,
    );
    const ringState = () =>
      ev(`(() => {
        const sc = window.__scene;
        const g = sc.tranRing?.g;
        const live = sc.tranBook.live(performance.now());
        return { has: !!g, depth: g?.depth, drawn: (g?.commandBuffer?.length ?? 0) > 0,
          dirty: sc.tranRing?.dirty ?? false, n: live.length, x: live[0]?.zone.x, y: live[0]?.zone.y, loai: live[0]?.zone.loai };
      })()`) as Promise<{
        has: boolean;
        depth?: number;
        drawn: boolean;
        dirty: boolean;
        n: number;
        x?: number;
        y?: number;
        loai?: string;
      }>;
    await T.waitFor(
      `(() => { const g = window.__scene.tranRing?.g; return !!g && (g.commandBuffer?.length ?? 0) > 0; })()`,
      "vòng trận được vẽ (Graphics có lệnh)",
    );
    const rs = await ringState();
    must(
      rs.n === 1 && Math.hypot(rs.x! - spot.x, rs.y! - spot.y) <= 1 && rs.loai === TARGET_DEF.loai,
      `sổ trận client có đúng 1 trận tại chỗ đặt, thấy ${JSON.stringify(rs)}`,
    );
    must(rs.depth === -6, `vòng nằm trên nền, dưới thực thể (độ sâu -6), thấy ${rs.depth}`);
    ok(
      `client thấy trận: chip "${chipText}", vòng ${TARGET_DEF.loai} tại (${rs.x},${rs.y}), độ sâu -6`,
    );

    // Điện thoại dọc, HUD đông (tổ đội + nhiệm vụ + chat): chip nằm gọn, bấm trúng, không đè nút chiêu / Mục tiêu
    const phones: Viewport[] = [viewportOf(360), { w: 320, h: 568, touch: true, note: "320x568" }];
    const layoutIssues: string[] = [];
    for (const vp of phones) {
      const tag = `mobile-doc ${vp.w}x${vp.h}`;
      await applyViewport(T, vp);
      await crowdHud(T, NAME);
      const s5 = (await ev(measurePanelExpr(".tran-chip", ".tran-chip-text"))) as PanelSample;
      const issues = findPanelLayoutIssues(s5, `${tag} chip trận`, { controlsFree: true });
      layoutIssues.push(...issues);
      must(s5.controls.length > 0, `${tag}: thấy nút điều khiển cảm ứng để đối chiếu`);
      await T.shot(`chip-tran-${vp.w}x${vp.h}`);
      out(
        `  ${issues.length === 0 ? "✓" : "✗"} ${tag}: chip ${Math.round(s5.box?.w ?? 0)}x${Math.round(s5.box?.h ?? 0)}px tại (${Math.round(s5.box?.l ?? 0)},${Math.round(s5.box?.t ?? 0)}), ${s5.buttons.length} nút đo`,
      );
    }
    must(layoutIssues.length === 0, `lỗi bố cục:\n  - ${layoutIssues.join("\n  - ")}`);
    await applyViewport(T, viewportOf(1366));

    // Trận của NGƯỜI KHÁC (máy chủ thêm thẳng, báo bằng tranPhapDelta như thật): chỉ thêm vòng, KHÔNG có chip thứ hai
    const other = "nguoi la";
    const rt = p2.world.tranPhap!;
    const otherZone = {
      defId: TARGET_DEF.id,
      owner: other,
      x: spot.x + 40,
      y: spot.y,
      until: p2.world.now + 120_000,
      sect: "",
    };
    rt.zones.set(other, otherZone);
    p2.world.events.tranDelta({
      add: [{ loai: TARGET_DEF.loai, owner: other, x: otherZone.x, y: otherZone.y, ms: 120_000 }],
      remove: [],
    });
    await T.waitFor(`window.__scene.tranBook.live(performance.now()).length === 2`, "sổ có 2 trận");
    must(
      ((await ev(`document.querySelectorAll('.tran-chip').length`)) as number) === 1,
      "chỉ MỘT chip (của mình), trận người khác không có chip",
    );
    rt.zones.delete(other);
    p2.world.events.tranDelta({ add: [], remove: [other] });
    await T.waitFor(
      `window.__scene.tranBook.live(performance.now()).length === 1`,
      "trận người khác biến mất",
    );
    ok("trận của người khác: có vòng, không chip; hết trận thì vòng biến mất");

    // Bấm Thu: máy chủ bỏ trận, client bỏ chip + vòng
    await ev(
      `document.getElementById('toast')?.replaceChildren(); document.querySelector('.tran-chip-btn').click(); 1`,
    );
    await until(() => !p2.world.tranPhap!.zones.has(ownerKey), "máy chủ bỏ trận sau khi bấm Thu");
    await T.waitFor(
      `[...document.querySelectorAll('#toast p')].some((p) => (p.textContent || '').includes('Đã thu trận.'))`,
      'toast "Đã thu trận."',
    );
    await T.waitFor(`!document.querySelector('.tran-chip')`, "chip biến mất sau khi thu");
    await T.waitFor(
      `window.__scene.tranBook.isEmpty() && window.__scene.tranRing.dirty === false`,
      "sổ trống và vòng đã xoá",
    );
    ok('bấm "Thu": máy chủ bỏ trận, toast "Đã thu trận.", chip + vòng biến mất');

    noErrors("kết thúc kịch bản");
  } catch (err) {
    failed = err instanceof Error ? err.message : String(err);
    console.error(`\n✗ THẤT BẠI: ${failed}`);
    if (tab) await tab.shot("fail", { onFailure: true });
    if (tab?.errors.length) console.error(`  lỗi console: ${JSON.stringify(tab.errors)}`);
    if (tab?.consoleTail.length)
      console.error(`  đuôi console: ${JSON.stringify(tab.consoleTail.slice(-8))}`);
  } finally {
    if (prevTranPhap === undefined) delete process.env.TRAN_PHAP;
    else process.env.TRAN_PHAP = prevTranPhap;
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
  out("\n=== E2E TRẬN PHÁP ĐẠT ===");
  process.exit(0);
}

const isEntry = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isEntry) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
