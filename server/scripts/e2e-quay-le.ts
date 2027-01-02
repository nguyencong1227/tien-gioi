// E2E THẬT quầy lễ hội (mục 121 B2.3, #3596): server Colyseus thật (`THE_CUC=on`, trong tiến trình,
// thư mục dữ liệu tạm, KHÔNG cổng 2567) + Chrome headless (`launchChrome`) + client đã build.
// Kiểm toàn chuỗi máy chủ -> mạng -> DOM:
//  1. Khởi động đồng hồ máy chủ ở pha `bao_truoc` của `hoi_ruoc_than` (Lạc Hà, NPC `truong_tran` — chỉ có quầy lễ,
//     không phải cửa hàng thường): vào phòng -> nói chuyện với `truong_tran` KHÔNG có lựa chọn "Quầy lễ".
//  2. Dịch đồng hồ sang pha `dang_dien` (phòng chứng kiến lễ BẮT ĐẦU -> mở `rt.leHoi`, phát tin `theCuc` kèm `quay: true`):
//     nói chuyện với `truong_tran` HIỆN nút "Quầy lễ"; bấm mở `#shop-modal`.
//  3. Kiểm giao diện Quầy lễ: tab Bán `#tab-shop-sell` BỊ ẨN (NPC chỉ có quầy lễ), tab Mua đang bật;
//     `#shop-buy-list` hiện đúng 3 món của `LE_HOI_SHOPS` (`hoi_ruoc_than` / `truong_tran`) với đúng giá lễ,
//     dòng "Món lễ, tối đa N mỗi người" và nút `Tối đa` kẹp đúng theo hạn mức `limit`.
//  4. Mua tới hạn mức (`da_ho`, giá 50, hạn mức 2): ví trừ đúng 100 Linh thạch (`#shop-coin` & máy chủ),
//     túi nhận đúng 2 Da hổ (máy chủ & `#inv-grid`); bấm mua thêm 1 bị từ chối với toast báo còn 0,
//     ví và túi giữ nguyên. Mua thêm 1 `nanh_soi` (hạn mức riêng) thành công; gửi `sell` trực tiếp tới `truong_tran` bị bỏ qua.
//  5. Giữ `#shop-modal` ĐANG MỞ, dịch đồng hồ qua mốc hết lễ: mọi thẻ món biến mất khỏi cửa hàng đang mở (`.shop-empty`),
//     tin `buy` tới muộn bị máy chủ từ chối, đóng bằng `Esc` và nói chuyện lại thì mất lựa chọn "Quầy lễ".
// Chạy: `npm run build -w client && npm run e2e:quay-le -w server` (cần google-chrome).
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
  HEARTBEAT_MSG,
  ITEM_BY_ID,
  LE_HOI_SHOPS,
  NPC_BY_ID,
  THE_CUC_EVENTS,
  THE_CUC_NOTICE_MS,
  THE_CUC_SLOT_MS,
  countItem,
  leHoiShopOf,
  theCucAt,
  theCucOfSlot,
  type LeHoiWare,
  type TheCucDef,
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

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, "../..");
const clientDist = path.resolve(repoRoot, "client/dist");
const pickPort = () => 42000 + Math.floor(Math.random() * 2000);
const out = (m: string) => console.log(m);

export interface FestivalSlot {
  slot: number;
  startMs: number;
  openMs: number;
  endMs: number;
  event: TheCucDef;
}

/** Tìm lượt xác định đầu tiên của sự kiện lễ hội `eventId` từ `fromSlot` trở đi. */
export function findFestivalSlot(
  eventId: string,
  events: readonly TheCucDef[] = THE_CUC_EVENTS,
  fromSlot = 1000,
): FestivalSlot {
  for (let slot = fromSlot; slot < fromSlot + 500; slot++) {
    const ev = theCucOfSlot(slot, events);
    if (ev?.id === eventId) {
      const startMs = slot * THE_CUC_SLOT_MS;
      const openMs = startMs + THE_CUC_NOTICE_MS;
      const endMs = openMs + ev.durationMin * 60_000;
      return { slot, startMs, openMs, endMs, event: ev };
    }
  }
  throw new Error(`Không tìm thấy lượt nào cho sự kiện lễ "${eventId}"`);
}

export interface RenderedStallCard {
  itemId: string;
  name: string;
  priceText: string;
  descText: string;
  maxAfterClick: string;
  plusDisabledAtMax: boolean;
}

/**
 * Cửa hàng dạng LƯỚI (#3883): mỗi món một ô `.shop-tile[data-item]`, chỉ MỘT thẻ `.shop-card` (của ô đang chọn) nên muốn thao tác thẻ của món nào thì chọn ô đó trước
 * (đã chọn thì thôi, không vẽ lại). Chuỗi này chèn vào đầu mỗi đoạn mã chạy trong trang.
 */
const PICK_TILE_JS = `const pickTile = (id) => {
  const t = document.querySelector('#shop-buy-list .shop-tile[data-item="' + id + '"]');
  if (t && t.getAttribute('aria-pressed') !== 'true') t.click();
};`;

/** Kiểm thuần danh sách thẻ món lễ đã vẽ trong `#shop-buy-list` khớp với bảng `expectedWares`. */
export function findStallCardIssues(
  cards: readonly RenderedStallCard[],
  expectedWares: readonly LeHoiWare[],
): string[] {
  const issues: string[] = [];
  if (cards.length !== expectedWares.length) {
    issues.push(`số thẻ món lễ là ${cards.length}, kỳ vọng ${expectedWares.length}`);
  }
  for (const w of expectedWares) {
    const def = ITEM_BY_ID[w.itemId];
    const name = def?.name ?? w.itemId;
    const card = cards.find((c) => c.itemId === w.itemId);
    if (!card) {
      issues.push(`thiếu thẻ món lễ ${w.itemId} (${name})`);
      continue;
    }
    if (card.name !== name) issues.push(`${w.itemId}: tên hiện "${card.name}", kỳ vọng "${name}"`);
    const priceRe = new RegExp(`^${w.price}\\b`);
    if (!priceRe.test(card.priceText.trim())) {
      issues.push(`${w.itemId}: giá hiện "${card.priceText}", kỳ vọng bắt đầu bằng "${w.price}"`);
    }
    const wantLimit = `Món lễ, tối đa ${w.limit} mỗi người.`;
    if (!card.descText.includes(wantLimit)) {
      issues.push(`${w.itemId}: mô tả "${card.descText}" thiếu "${wantLimit}"`);
    }
    if (card.maxAfterClick !== String(w.limit)) {
      issues.push(
        `${w.itemId}: bấm Tối đa ra "${card.maxAfterClick}", kỳ vọng kẹp theo hạn mức "${w.limit}"`,
      );
    }
    if (!card.plusDisabledAtMax) {
      issues.push(`${w.itemId}: nút + phải tắt khi đã chạm hạn mức ${w.limit}`);
    }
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
  out("=== E2E THẬT quầy lễ hội: server Colyseus thật (THE_CUC=on) + Chrome headless ===");
  ensureClientDist(repoRoot);

  const EVENT_ID = "hoi_ruoc_than";
  const NPC_ID = "truong_tran";
  const SHOP_DEF = leHoiShopOf(EVENT_ID, NPC_ID, LE_HOI_SHOPS);
  if (!SHOP_DEF || SHOP_DEF.wares.length < 2) {
    throw new Error(`Thiếu dữ liệu quầy lễ ${EVENT_ID}/${NPC_ID} trong LE_HOI_SHOPS`);
  }
  const slotInfo = findFestivalSlot(EVENT_ID);
  if (
    theCucAt(slotInfo.openMs - 5 * 60_000, THE_CUC_EVENTS)?.phase !== "bao_truoc" ||
    theCucAt(slotInfo.openMs + 200, THE_CUC_EVENTS)?.phase !== "dang_dien" ||
    theCucAt(slotInfo.endMs + 2_000, THE_CUC_EVENTS) !== null
  ) {
    throw new Error(`Lịch thế cục cho slot ${slotInfo.slot} không khớp ba pha dự kiến`);
  }

  // Kiểm soát đồng hồ máy chủ bằng offset cục bộ: dùng `realDateNow` cho các vòng `until` của chính kịch bản
  const realDateNow = Date.now.bind(Date);
  let clockVirtual = slotInfo.openMs - 5 * 60_000;
  let clockReal = realDateNow();
  const setClock = (ms: number) => {
    clockVirtual = ms;
    clockReal = realDateNow();
  };
  Date.now = () => clockVirtual + (realDateNow() - clockReal);

  const dataDir = mkdtempSync(path.join(os.tmpdir(), "tien-gioi-e2e-ql-data-"));
  const chromeDir = mkdtempSync(path.join(os.tmpdir(), "tien-gioi-e2e-ql-chrome-"));
  process.env.DATA_DIR = dataDir;
  const prevTheCuc = process.env.THE_CUC;
  process.env.THE_CUC = "on";

  const { defineRooms } = await import("../src/rooms/WorldRoom.js");
  const { savePlayer, hashSecret } = await import("../src/store.js");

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
    Date.now = realDateNow;
    if (prevTheCuc === undefined) delete process.env.THE_CUC;
    else process.env.THE_CUC = prevTheCuc;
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

  const SECRET = "e2e_secret_quay_le_222222222222";
  const NAME = "Quay Le E2E";
  const START_COIN = 500;
  // Chọn món hạn mức nhỏ nhất để kiểm mua tới trần + từ chối vượt trần, và món thứ hai để kiểm mua độc lập + mua muộn
  const sortedByLimit = [...SHOP_DEF.wares].sort((a, b) => a.limit - b.limit);
  const TARGET_WARE = sortedByLimit[0]!;
  const OTHER_WARE = sortedByLimit[1]!;
  const TARGET_NAME = ITEM_BY_ID[TARGET_WARE.itemId]?.name ?? TARGET_WARE.itemId;
  const OTHER_NAME = ITEM_BY_ID[OTHER_WARE.itemId]?.name ?? OTHER_WARE.itemId;

  const until = async <T>(
    fn: () => T | undefined | false,
    label: string,
    ms = 10000,
  ): Promise<T> => {
    const end = realDateNow() + ms;
    while (realDateNow() < end) {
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

  const jumpClock = (targetMs: number, room: any, world: import("../src/world.js").World) => {
    // Giữ đồng hồ phòng và dấu `lastHeardAt` đồng bộ để không kích hoạt hồn lìa xác giả khi nhảy giờ
    if (room?.clock && typeof room.clock.currentTime === "number") {
      room.clock.currentTime = targetMs;
    }
    for (const c of world.ctrl.values()) {
      if (c.lastHeardAt !== undefined) c.lastHeardAt = targetMs;
    }
    setClock(targetMs);
  };

  try {
    const nowIso = new Date(realDateNow()).toISOString();
    await savePlayer({
      name: NAME,
      secretHash: hashSecret(SECRET),
      mapId: "lac_ha",
      x: npc.x,
      y: npc.y,
      realm: 1,
      tier: 1,
      exp: 0,
      coin: START_COIN,
      createdAt: nowIso,
      updatedAt: nowIso,
    });

    const launched = await launchChrome({ cdpPort: CDP, userDataDir: chromeDir, log: out });
    chrome = launched.chrome;
    tab = await Tab.open("QL", launched.webSocketDebuggerUrl);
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

    // === 1. VÀO PHÒNG TRONG PHA BÁO TRƯỚC ===
    out("\n--- 1. Pha bao_truoc: NPC chỉ có quầy lễ CHƯA hiện 'Quầy lễ' ---");
    await T.send("Page.navigate", { url: `http://127.0.0.1:${PORT}/?debug=1` });
    await T.waitFor(
      `typeof window.__switchAuthView === 'function' && !!document.getElementById('login-form')`,
      "form đăng nhập",
    );
    await ev(
      `const inp = document.getElementById('login-name'); if (inp) inp.value = ${JSON.stringify(NAME)}; document.getElementById('login-form').requestSubmit(); 1`,
    );
    await T.waitFor(
      `!document.getElementById('ui')?.hidden && !!window.__scene?.room`,
      "vào game",
      30000,
    );
    const sid = (await ev(`window.__scene.room.sessionId`)) as string;
    const roomId = (await ev(`window.__scene.room.roomId`)) as string;
    const room = matchMaker.getLocalRoomById(roomId) as any;
    must(!!room?.world, "lấy được World của phòng");
    const world = room.world as import("../src/world.js").World;

    await barrier();
    await until(
      () => world.theCuc?.key === `${slotInfo.slot}:bao_truoc`,
      `phòng vào pha bao_truoc của slot ${slotInfo.slot}`,
    );
    must(!world.theCuc?.leHoi, "pha bao_truoc chưa được mở quầy lễ");

    // Nói chuyện với Trưởng trấn lúc báo trước: không được có lựa chọn Quầy lễ / Cửa hàng
    await ev(`window.__scene.room.send("talk", { npcId: ${JSON.stringify(NPC_ID)} }); 1`);
    await T.waitFor(
      `!document.getElementById('dialog-modal')?.hidden && document.querySelectorAll('#dlg-options .dlg-opt-btn').length > 0`,
      "hộp thoại Trưởng trấn (bao_truoc)",
    );
    const optsBefore = (await ev(
      `[...document.querySelectorAll('#dlg-options .dlg-opt-btn span')].map((s) => s.textContent?.trim() || '')`,
    )) as string[];
    must(
      !optsBefore.includes("Quầy lễ") && !optsBefore.includes("Cửa hàng"),
      `pha bao_truoc không được hiện Quầy lễ / Cửa hàng, thấy: ${JSON.stringify(optsBefore)}`,
    );
    await pressKey(T, ESC);
    await T.waitFor(
      `!!document.getElementById('dialog-modal')?.hidden`,
      "đóng hộp thoại (bao_truoc)",
    );
    ok(`pha bao_truoc (slot ${slotInfo.slot}): ${npc.name} chưa hiện 'Quầy lễ'`);

    // === 2. BẮT ĐẦU LỄ -> HIỆN 'QUẦY LỄ' VÀ MỞ CỬA HÀNG ===
    out("\n--- 2. Chuyển sang pha dang_dien: hiện 'Quầy lễ' & mở bảng cửa hàng ---");
    jumpClock(slotInfo.openMs + 200, room, world);
    await until(
      () => world.theCuc?.leHoi?.slot === slotInfo.slot,
      "máy chủ mở rt.leHoi khi lễ bắt đầu",
    );
    await barrier();

    await ev(`window.__scene.room.send("talk", { npcId: ${JSON.stringify(NPC_ID)} }); 1`);
    await T.waitFor(
      `!document.getElementById('dialog-modal')?.hidden && [...document.querySelectorAll('#dlg-options .dlg-opt-btn span')].some((s) => s.textContent?.trim() === 'Quầy lễ')`,
      "nút 'Quầy lễ' trong hộp thoại",
    );
    await ev(
      `const btn = [...document.querySelectorAll('#dlg-options .dlg-opt-btn')].find((b) => b.querySelector('span')?.textContent?.trim() === 'Quầy lễ'); btn.click(); 1`,
    );
    await T.waitFor(
      `!document.getElementById('shop-modal')?.hidden && document.querySelectorAll('#shop-buy-list .shop-card').length > 0`,
      "mở bảng cửa hàng Quầy lễ",
    );
    ok("chuyển sang dang_dien: hiện lựa chọn 'Quầy lễ' và bấm mở #shop-modal");

    // === 3. KIỂM TAB BÁN BỊ ẨN, GIÁ LỄ, HẠN MỨC & KẸP STEPPER ===
    out("\n--- 3. Kiểm không có tab Bán, đúng giá lễ, hạn mức & kẹp Tối đa ---");
    const modalMeta = (await ev(`({
      title: document.getElementById('shop-title')?.textContent?.trim() || '',
      coin: document.getElementById('shop-coin')?.textContent?.trim() || '',
      buyActive: document.getElementById('tab-shop-buy')?.classList.contains('active') || false,
      sellTabHidden: !!document.getElementById('tab-shop-sell')?.hidden,
      sellListHidden: !!document.getElementById('shop-sell-list')?.hidden,
    })`)) as {
      title: string;
      coin: string;
      buyActive: boolean;
      sellTabHidden: boolean;
      sellListHidden: boolean;
    };
    must(
      modalMeta.title.includes(npc.name),
      `tiêu đề cửa hàng phải có "${npc.name}", thấy "${modalMeta.title}"`,
    );
    must(modalMeta.buyActive, "tab Mua phải đang active");
    must(
      modalMeta.sellTabHidden && modalMeta.sellListHidden,
      `NPC chỉ có quầy lễ không được hiện tab Bán (sellTabHidden=${modalMeta.sellTabHidden}, sellListHidden=${modalMeta.sellListHidden})`,
    );

    const renderedCards = (await ev(`(() => {
      const count = document.querySelectorAll('#shop-buy-list .shop-tile').length;
      return Array.from({ length: count }, (_, i) => {
        // chọn ô thứ i: thẻ chi tiết được vẽ lại (DOM mới), nên hỏi lại thẻ SAU khi chọn
        const tile = document.querySelectorAll('#shop-buy-list .shop-tile')[i];
        if (tile.getAttribute('aria-pressed') !== 'true') tile.click();
        const card = document.querySelector('#shop-buy-list .shop-card');
        const input = card.querySelector('input.qty-input');
        const nav = input?.dataset.nav || '';
        const itemId = nav.replace(/^buy:/, '').replace(/:input$/, '');
        const btns = [...card.querySelectorAll('.qty-row button')];
        const maxBtn = btns.find((b) => b.textContent?.trim() === 'Tối đa');
        const plusBtn = card.querySelector('button[data-nav$=":plus"]');
        if (maxBtn && !maxBtn.disabled) maxBtn.click();
        const maxAfterClick = input?.value || '';
        const plusDisabledAtMax = !!plusBtn?.disabled;
        // Đưa lại về 1 bằng cách bấm − tới khi tắt để không ảnh hưởng bước sau
        const minusBtn = card.querySelector('button[data-nav$=":minus"]');
        let guard = 10;
        while (minusBtn && !minusBtn.disabled && guard-- > 0) minusBtn.click();
        return {
          itemId,
          name: card.querySelector('.shop-item-name')?.textContent?.trim() || '',
          priceText: card.querySelector('.shop-price-tag')?.textContent?.trim() || '',
          descText: card.querySelector('.shop-item-desc')?.textContent?.trim() || '',
          maxAfterClick,
          plusDisabledAtMax,
        };
      });
    })()`)) as RenderedStallCard[];
    const cardIssues = findStallCardIssues(renderedCards, SHOP_DEF.wares);
    must(cardIssues.length === 0, `lỗi thẻ món lễ: ${cardIssues.join("; ")}`);
    ok(
      `tab Bán đã ẩn; ${renderedCards.length} món lễ khớp giá, hạn mức và kẹp Tối đa (${SHOP_DEF.wares.map((w) => `${w.itemId}:${w.price}/${w.limit}`).join(", ")})`,
    );

    // === 4. MUA TỚI HẠN MỨC, TỪ CHỐI VƯỢT HẠN MỨC, VÍ & TÚI ĐÚNG ===
    out(
      `\n--- 4. Mua tới hạn mức (${TARGET_NAME}, giá ${TARGET_WARE.price}, hạn mức ${TARGET_WARE.limit}) & từ chối mua thêm ---`,
    );
    const ctrl = world.ctrl.get(sid)!;
    const targetCost = TARGET_WARE.price * TARGET_WARE.limit;
    const coinAfterTarget = START_COIN - targetCost;

    // Bấm Tối đa trên thẻ TARGET_WARE rồi bấm nút Mua thật
    await ev(`(() => {
      ${PICK_TILE_JS}
      pickTile('${TARGET_WARE.itemId}');
      const inp = document.querySelector('input[data-nav="buy:${TARGET_WARE.itemId}:input"]');
      const card = inp.closest('.shop-card');
      const maxBtn = [...card.querySelectorAll('.qty-row button')].find((b) => b.textContent?.trim() === 'Tối đa');
      if (maxBtn && !maxBtn.disabled) maxBtn.click();
      card.querySelector('.shop-act-btn.buy').click();
      return 1;
    })()`);
    await until(
      () =>
        countItem(ctrl.inv, TARGET_WARE.itemId) === TARGET_WARE.limit &&
        ctrl.coin === coinAfterTarget,
      `mua đủ ${TARGET_WARE.limit} ${TARGET_NAME} và trừ ${targetCost} Linh thạch`,
    );
    await T.waitFor(
      `document.getElementById('shop-coin')?.textContent?.replace(/[^0-9]/g, '') === ${JSON.stringify(String(coinAfterTarget))}`,
      `ví trên bảng cửa hàng cập nhật về ${coinAfterTarget}`,
    );
    await T.waitFor(
      `[...document.querySelectorAll('#inv-grid .inv-slot')].some((el) => {
        const title = el.getAttribute('title') || el.getAttribute('aria-label') || el.textContent || '';
        const qty = el.querySelector('.slot-qty')?.textContent?.trim() || '';
        return title.includes(${JSON.stringify(TARGET_NAME)}) && qty === ${JSON.stringify(String(TARGET_WARE.limit))};
      })`,
      `túi #inv-grid trên client hiện ${TARGET_NAME} x${TARGET_WARE.limit}`,
    );
    ok(
      `mua đủ ${TARGET_WARE.limit} ${TARGET_NAME}: ví còn ${coinAfterTarget}, máy chủ và #inv-grid đều có ${TARGET_WARE.limit}`,
    );

    // Xoá toast cũ, đưa số lượng về 1 và bấm Mua thêm -> PHẢI bị từ chối
    await ev(`(() => {
      document.getElementById('toast')?.replaceChildren();
      ${PICK_TILE_JS}
      pickTile('${TARGET_WARE.itemId}');
      const inp = document.querySelector('input[data-nav="buy:${TARGET_WARE.itemId}:input"]');
      const card = inp.closest('.shop-card');
      const minusBtn = card.querySelector('button[data-nav$=":minus"]');
      let guard = 10;
      while (minusBtn && !minusBtn.disabled && guard-- > 0) minusBtn.click();
      card.querySelector('.shop-act-btn.buy').click();
      return 1;
    })()`);
    const wantReject = `Quầy lễ chỉ còn bán cho đạo hữu 0 ${TARGET_NAME}.`;
    await T.waitFor(
      `[...document.querySelectorAll('#toast p')].some((p) => (p.textContent || '').includes(${JSON.stringify(wantReject)}))`,
      `toast từ chối vượt hạn mức (${wantReject})`,
    );
    await barrier();
    must(ctrl.coin === coinAfterTarget, `bị từ chối không được trừ thêm tiền (còn ${ctrl.coin})`);
    must(
      countItem(ctrl.inv, TARGET_WARE.itemId) === TARGET_WARE.limit,
      `bị từ chối không được thêm đồ (đang có ${countItem(ctrl.inv, TARGET_WARE.itemId)})`,
    );
    ok(`mua vượt hạn mức bị từ chối đúng câu ("${wantReject}"), ví và túi không đổi`);

    // Mua 1 món khác (hạn mức độc lập) và thử gửi sell trực tiếp tới NPC chỉ có quầy lễ
    const coinAfterOther = coinAfterTarget - OTHER_WARE.price;
    await ev(`(() => {
      ${PICK_TILE_JS}
      pickTile('${OTHER_WARE.itemId}');
      const inp = document.querySelector('input[data-nav="buy:${OTHER_WARE.itemId}:input"]');
      const card = inp.closest('.shop-card');
      card.querySelector('.shop-act-btn.buy').click();
      return 1;
    })()`);
    await until(
      () => countItem(ctrl.inv, OTHER_WARE.itemId) === 1 && ctrl.coin === coinAfterOther,
      `mua 1 ${OTHER_NAME} (-${OTHER_WARE.price} LT)`,
    );
    const targetSlot = ctrl.inv.findIndex((s) => s?.itemId === TARGET_WARE.itemId);
    must(targetSlot >= 0, "tìm thấy ô túi chứa món vừa mua");
    await ev(
      `window.__scene.room.send("sell", { npcId: ${JSON.stringify(NPC_ID)}, slot: ${targetSlot}, qty: 1 }); 1`,
    );
    await barrier();
    must(ctrl.coin === coinAfterOther, "gửi sell tới NPC chỉ có quầy lễ không được cộng tiền");
    must(
      countItem(ctrl.inv, TARGET_WARE.itemId) === TARGET_WARE.limit,
      "gửi sell tới NPC chỉ có quầy lễ không được trừ đồ",
    );
    ok(`mua món thứ hai (${OTHER_NAME}) độc lập đạt; máy chủ từ chối tin sell tới ${npc.name}`);

    // === 5. HẾT LỄ TRONG LÚC CỬA HÀNG ĐANG MỞ ===
    out("\n--- 5. Hết lễ khi cửa hàng ĐANG MỞ: món lễ biến mất ngay ---");
    must(
      (await ev(`!document.getElementById('shop-modal')?.hidden`)) as boolean,
      "cửa hàng phải đang mở trước khi lễ tan",
    );
    jumpClock(slotInfo.endMs + 2_000, room, world);
    await until(() => world.theCuc?.leHoi === undefined, "máy chủ đóng rt.leHoi khi hết lễ");
    await T.waitFor(
      `!document.getElementById('shop-modal')?.hidden && document.querySelectorAll('#shop-buy-list .shop-card').length === 0 && (document.querySelector('#shop-buy-list .shop-empty')?.textContent || '').includes('chưa có mặt hàng')`,
      "món lễ biến mất khỏi cửa hàng đang mở",
    );
    ok("hết lễ: mọi món biến mất ngay khỏi #shop-modal đang mở, hiện dòng trống");

    // Tin mua tới muộn sau khi lễ tan (dù món thứ hai vẫn còn hạn mức trước đó) PHẢI bị từ chối
    await ev(
      `window.__scene.room.send("buy", { npcId: ${JSON.stringify(NPC_ID)}, itemId: ${JSON.stringify(OTHER_WARE.itemId)}, qty: 1 }); 1`,
    );
    await barrier();
    must(ctrl.coin === coinAfterOther, "mua sau khi hết lễ không được trừ tiền");
    must(
      countItem(ctrl.inv, OTHER_WARE.itemId) === 1,
      "mua sau khi hết lễ không được thêm vật phẩm",
    );

    // Đóng cửa hàng bằng Esc và nói chuyện lại -> không còn 'Quầy lễ'
    await pressKey(T, ESC);
    await T.waitFor(`!!document.getElementById('shop-modal')?.hidden`, "Esc đóng cửa hàng");
    await ev(`window.__scene.room.send("talk", { npcId: ${JSON.stringify(NPC_ID)} }); 1`);
    await T.waitFor(
      `!document.getElementById('dialog-modal')?.hidden && document.querySelectorAll('#dlg-options .dlg-opt-btn').length > 0`,
      "hộp thoại Trưởng trấn sau khi hết lễ",
    );
    const optsAfter = (await ev(
      `[...document.querySelectorAll('#dlg-options .dlg-opt-btn span')].map((s) => s.textContent?.trim() || '')`,
    )) as string[];
    must(
      !optsAfter.includes("Quầy lễ"),
      `sau khi hết lễ không được còn 'Quầy lễ', thấy: ${JSON.stringify(optsAfter)}`,
    );
    ok("hết lễ: tin buy muộn bị từ chối; Esc đóng cửa hàng; hộp thoại không còn 'Quầy lễ'");

    noErrors("kết thúc kịch bản");
  } catch (err) {
    failed = err instanceof Error ? err.message : String(err);
    console.error(`\n✗ THẤT BẠI: ${failed}`);
    if (tab) await tab.shot("fail", { onFailure: true });
    if (tab?.errors.length) console.error(`  lỗi console: ${JSON.stringify(tab.errors)}`);
    if (tab?.consoleTail.length)
      console.error(`  đuôi console: ${JSON.stringify(tab.consoleTail.slice(-8))}`);
  } finally {
    Date.now = realDateNow;
    if (prevTheCuc === undefined) delete process.env.THE_CUC;
    else process.env.THE_CUC = prevTheCuc;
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
  out("\n=== E2E QUẦY LỄ HỘI ĐẠT ===");
  process.exit(0);
}

const isEntry = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isEntry) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
