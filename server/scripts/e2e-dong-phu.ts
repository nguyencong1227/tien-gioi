// E2E THẬT bảng ĐỘNG PHỦ (mục 121 B3, #3580): server Colyseus thật (trong tiến trình, thư mục dữ liệu tạm,
// KHÔNG cổng 2567) + Chrome headless (`launchChrome`) + client đã build.
// Kiểm toàn chuỗi máy chủ -> mạng -> DOM -> bố cục:
//  1. Cờ `DONG_PHU` tắt (mặc định): vào phòng với nhân vật Trúc Cơ ở trấn, rào chắn `ping/pong` sau tin `state` đầu tiên ->
//     nút "Động phủ" KHÔNG hiện trong menu; gửi thẳng `{ op: "open" }` cũng bị bỏ qua, không trừ tiền; mở Lò đan (`lao_dan`)
//     KHÔNG hiện 4 công thức thảo dược Động phủ (`DONG_PHU_HERB_RECIPES`).
//  2. Cờ `DONG_PHU=on`: vào phòng mới, nút "Động phủ" HIỆN trong `#hud-menu-items`.
//  3. Mở bảng -> bấm "Mở động phủ" (trừ đúng `DONG_PHU_PRICE` Linh thạch, hiện 4 luống + lượt thu ngày).
//  4. Gieo một luống linh dược (`LINH_DUOC[0]`): trừ đúng `seedCost`, hiện đếm ngược (`còn ...`), chưa có nút "Thu".
//  5. Đo bố cục & khả năng bấm (`elementFromPoint`) + chụp ảnh (khi có `E2E_SHOTS`) ở 3 khung hình:
//     desktop `1366x768`, điện thoại dọc `360x640` (kèm luồng mở menu `☰` -> bấm "Động phủ" -> menu đóng), điện thoại ngang `915x412`.
//  6. Giả chín bằng cách dịch `world.dongPhu.now` qua `ripeAt`, mở lại bảng để nhận `DongPhuView.now` mới -> hiện "đã chín" + nút "Thu"
//     (chứng minh client dùng giờ máy chủ `view.now`, không lệ thuộc đồng hồ máy người chơi); bấm "Thu" -> đồ vào túi (máy chủ + `#inv-grid`),
//     giảm lượt thu ngày, Esc đóng bảng; mở Lò đan (`lao_dan`) thấy đủ 4 công thức thảo dược và công thức Nấm Chi Đỏ báo đủ `4/4`.
// Chạy: `npm run build -w client && npm run e2e:dong-phu -w server` (cần google-chrome). Ảnh (tuỳ chọn): `E2E_SHOTS=<thư mục>`.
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
  DONG_PHU_HARVEST_DAY_CAP,
  DONG_PHU_HERB_RECIPES,
  DONG_PHU_MSG,
  DONG_PHU_PLOTS,
  DONG_PHU_PRICE,
  HEARTBEAT_MSG,
  ITEM_BY_ID,
  LINH_DUOC,
  RECIPES,
  countItem,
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
import { applyViewport, viewportOf } from "./layout-kit";
import { freePort } from "../src/test-port.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, "../..");
const clientDist = path.resolve(repoRoot, "client/dist");
const pickPort = () => 40000 + Math.floor(Math.random() * 2000);
const out = (m: string) => console.log(m);

export interface BoxRect {
  l: number;
  t: number;
  r: number;
  b: number;
  w: number;
  h: number;
}

export interface ButtonProbe {
  label: string;
  rect: BoxRect;
  inViewport: boolean;
  inBox: boolean;
  hitOk: boolean;
  hitTag: string;
}

export interface DongPhuLayoutSample {
  viewport: { w: number; h: number };
  box: BoxRect | null;
  bodyOverflowX: number;
  bodyScrollableY: boolean;
  buttons: ButtonProbe[];
  menuButton: { visible: boolean; rect: BoxRect | null; overflow: boolean };
}

/** Kiểm bố cục thuần cho một mẫu đo DOM của bảng Động phủ: trả danh sách vi phạm (rỗng = đạt). */
export function findDongPhuLayoutIssues(
  sample: DongPhuLayoutSample,
  label: string,
  opts: { expectMenuButtonVisible?: boolean } = {},
): string[] {
  const issues: string[] = [];
  const { w: W, h: H } = sample.viewport;
  const b = sample.box;
  if (!b || b.w <= 0 || b.h <= 0) {
    issues.push(`${label}: không thấy .dong-phu-box`);
    return issues;
  }
  if (b.l < -1 || b.r > W + 1)
    issues.push(`${label}: bảng tràn ngang [${Math.round(b.l)}, ${Math.round(b.r)}] ngoài 0..${W}`);
  if (b.t < -1 || b.b > H + 1)
    issues.push(`${label}: bảng tràn dọc [${Math.round(b.t)}, ${Math.round(b.b)}] ngoài 0..${H}`);
  if (sample.bodyOverflowX > 2)
    issues.push(`${label}: .dong-phu-body tràn ngang +${Math.round(sample.bodyOverflowX)}px`);
  if (sample.buttons.length === 0) issues.push(`${label}: không đo được nút nào trong bảng`);
  for (const btn of sample.buttons) {
    if (btn.rect.w < 24 || btn.rect.h < 36)
      issues.push(
        `${label}: nút "${btn.label}" quá nhỏ (${Math.round(btn.rect.w)}x${Math.round(btn.rect.h)}px)`,
      );
    if (!btn.inViewport)
      issues.push(
        `${label}: nút "${btn.label}" nằm ngoài khung nhìn [${Math.round(btn.rect.l)},${Math.round(btn.rect.t)}..${Math.round(btn.rect.r)},${Math.round(btn.rect.b)}]`,
      );
    if (!btn.inBox) issues.push(`${label}: nút "${btn.label}" tràn ra khỏi hộp .dong-phu-box`);
    if (!btn.hitOk) issues.push(`${label}: nút "${btn.label}" bị phần tử khác che (${btn.hitTag})`);
  }
  if (opts.expectMenuButtonVisible) {
    if (!sample.menuButton.visible)
      issues.push(`${label}: không thấy nút #btn-dong-phu trên thanh menu`);
    else if (sample.menuButton.overflow)
      issues.push(
        `${label}: nút #btn-dong-phu tràn khỏi khung nhìn (${JSON.stringify(sample.menuButton.rect)})`,
      );
  }
  return issues;
}

/** Biểu thức đo DOM thật cho bảng Động phủ (cuộn từng nút vào vùng nhìn của `.dong-phu-body` rồi `elementFromPoint`). */
const MEASURE_DONG_PHU_LAYOUT = `(() => {
  const rect = (el) => {
    const r = el.getBoundingClientRect();
    return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height };
  };
  const visible = (el) =>
    !!el && !el.hidden && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
  const W = window.innerWidth;
  const H = window.innerHeight;
  const box = document.querySelector('.dong-phu-box');
  const menuBtn = document.getElementById('btn-dong-phu');
  const menuVis = visible(menuBtn);
  const menuRect = menuVis ? rect(menuBtn) : null;
  const menuOverflow = !!menuRect && (menuRect.l < -1 || menuRect.r > W + 1 || menuRect.t < -1 || menuRect.b > H + 1);
  if (!box || !visible(box)) {
    return {
      viewport: { w: W, h: H },
      box: null,
      bodyOverflowX: 0,
      bodyScrollableY: false,
      buttons: [],
      menuButton: { visible: menuVis, rect: menuRect, overflow: menuOverflow },
    };
  }
  const boxRect = rect(box);
  const body = box.querySelector('.dong-phu-body');
  const bodyOverflowX = body ? body.scrollWidth - body.clientWidth : 0;
  const bodyScrollableY = body ? body.scrollHeight > body.clientHeight + 2 : false;
  const btns = [...box.querySelectorAll('button')].filter(visible);
  // Kiểm nút đóng + các nút hành động tiêu biểu (đầu, giữa, cuối) sau khi cuộn vào vùng thấy
  const pick = [];
  for (const el of btns) {
    if (el.classList.contains('dong-phu-close') || pick.length < 5 || el === btns[btns.length - 1]) {
      if (!pick.includes(el)) pick.push(el);
    }
  }
  const buttons = pick.map((el) => {
    el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    const r = rect(el);
    const cx = r.l + r.w / 2;
    const cy = r.t + r.h / 2;
    const hit = document.elementFromPoint(cx, cy);
    const hitOk = !!hit && (hit === el || el.contains(hit));
    const hitTag = hit ? (hit.tagName.toLowerCase() + (hit.id ? '#' + hit.id : '') + (hit.className ? '.' + String(hit.className).trim().replace(/\\s+/g, '.') : '')) : 'null';
    return {
      label: (el.getAttribute('aria-label') || el.textContent || '').trim(),
      rect: r,
      inViewport: r.l >= -1 && r.r <= W + 1 && r.t >= -1 && r.b <= H + 1,
      inBox: r.l >= boxRect.l - 1 && r.r <= boxRect.r + 1 && r.t >= boxRect.t - 1 && r.b <= boxRect.b + 1,
      hitOk,
      hitTag,
    };
  });
  if (body) body.scrollTop = 0;
  return {
    viewport: { w: W, h: H },
    box: boxRect,
    bodyOverflowX,
    bodyScrollableY,
    buttons,
    menuButton: { visible: menuVis, rect: menuRect, overflow: menuOverflow },
  };
})()`;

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
  out("=== E2E THẬT bảng Động phủ: server Colyseus thật + Chrome headless ===");
  ensureClientDist(repoRoot);
  const dataDir = mkdtempSync(path.join(os.tmpdir(), "tien-gioi-e2e-dp-data-"));
  const chromeDir = mkdtempSync(path.join(os.tmpdir(), "tien-gioi-e2e-dp-chrome-"));
  process.env.DATA_DIR = dataDir;
  const prevDongPhu = process.env.DONG_PHU;
  // Giai đoạn 1: cờ DONG_PHU tắt (mặc định)
  delete process.env.DONG_PHU;

  // `store.ts` đọc DATA_DIR lúc nạp module: nạp SAU khi đặt biến môi trường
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

  const SECRET = "e2e_secret_dong_phu_111111111111";
  const NAME = "Dong Phu E2E";
  const START_COIN = DONG_PHU_PRICE + 200;
  const HERB = LINH_DUOC[0];
  const HERB_NAME = ITEM_BY_ID[HERB.itemId]?.name ?? "Nấm Chi Đỏ";
  const LAO_DAN_NPC = DONG_PHU_HERB_RECIPES[0].npcId;
  const LAO_DAN_ALL_COUNT = RECIPES.filter((r) => r.npcId === LAO_DAN_NPC).length;
  const LAO_DAN_NON_HERB_COUNT = LAO_DAN_ALL_COUNT - DONG_PHU_HERB_RECIPES.length;
  const HERB_NAMES = LINH_DUOC.map((h) => ITEM_BY_ID[h.itemId]?.name ?? h.itemId);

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
    const nowIso = new Date().toISOString();
    await savePlayer({
      name: NAME,
      secretHash: hashSecret(SECRET),
      realm: 2,
      tier: 1,
      exp: 0,
      coin: START_COIN,
      createdAt: nowIso,
      updatedAt: nowIso,
    });

    const launched = await launchChrome({ cdpPort: CDP, userDataDir: chromeDir, log: out });
    chrome = launched.chrome;
    tab = await Tab.open("DP", launched.webSocketDebuggerUrl);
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

    // === GIAI ĐOẠN 1: Cờ DONG_PHU TẮT ===
    out("\n--- 1. Cờ DONG_PHU tắt: nút Động phủ KHÔNG hiện ---");
    const p1 = await loginAndEnter("cờ tắt");
    await barrier();
    must(!p1.world.dongPhu, "máy chủ không bật world.dongPhu khi cờ tắt");
    const btnWhenOff = (await ev(`!!document.getElementById('btn-dong-phu')`)) as boolean;
    must(!btnWhenOff, "nút #btn-dong-phu KHÔNG được hiện khi cờ DONG_PHU tắt");
    // Thử gửi thẳng { op: "open" } khi cờ tắt: máy chủ im lặng, không trừ tiền, không mọc nút
    await ev(`window.__scene.room.send(${JSON.stringify(DONG_PHU_MSG)}, { op: "open" }); 1`);
    await barrier();
    const btnAfterOpenOff = (await ev(`!!document.getElementById('btn-dong-phu')`)) as boolean;
    must(!btnAfterOpenOff, "gửi thẳng open khi cờ tắt vẫn KHÔNG hiện nút Động phủ");
    const coinOff = p1.world.ctrl.get(p1.sid)?.coin;
    must(coinOff === START_COIN, `cờ tắt không trừ Linh thạch (còn ${coinOff})`);
    ok("cờ DONG_PHU tắt: không hiện nút trong menu, bỏ qua tin open");

    // Cờ tắt: mở Lò đan (`lao_dan`), 4 công thức thảo dược Động phủ PHẢI bị ẩn
    await ev(`window.__ui.openForgeModal(${JSON.stringify(LAO_DAN_NPC)}); 1`);
    await T.waitFor(
      `document.querySelectorAll('#forge-list .forge-card').length > 0`,
      "mở Lò đan khi cờ DONG_PHU tắt",
    );
    const forgeOff = (await ev(`(() => {
      const cards = document.querySelectorAll('#forge-list .forge-card').length;
      const mats = [...document.querySelectorAll('#forge-list .forge-mat')].map((e) => (e.textContent || '').trim());
      return { cards, mats };
    })()`)) as { cards: number; mats: string[] };
    must(
      forgeOff.cards === LAO_DAN_NON_HERB_COUNT,
      `cờ tắt: Lò đan phải có ${LAO_DAN_NON_HERB_COUNT} công thức (ẩn ${DONG_PHU_HERB_RECIPES.length} công thức thảo dược), thấy ${forgeOff.cards}`,
    );
    const leakedHerbs = HERB_NAMES.filter((name) =>
      forgeOff.mats.some((m) => m.startsWith(`${name} `)),
    );
    must(
      leakedHerbs.length === 0,
      `cờ tắt: Lò đan vẫn lộ công thức thảo dược (${leakedHerbs.join(", ")})`,
    );
    await ev(`window.__ui.toggleForgeModal(false); 1`);
    ok(
      `cờ DONG_PHU tắt: Lò đan ẩn đủ ${DONG_PHU_HERB_RECIPES.length} công thức thảo dược (${forgeOff.cards}/${LAO_DAN_ALL_COUNT} công thức)`,
    );
    noErrors("ở giai đoạn cờ tắt");

    // Rời trang sạch rồi đóng phòng cũ để tạo phòng mới với DONG_PHU=on
    await T.send("Page.navigate", { url: "about:blank" });
    await sleep(200);
    await p1.room.disconnect();

    // === GIAI ĐOẠN 2: Cờ DONG_PHU=on ===
    out("\n--- 2. Cờ DONG_PHU=on: nút hiện, mở động phủ, gieo & đếm ngược ---");
    process.env.DONG_PHU = "on";
    const p2 = await loginAndEnter("cờ bật");
    must(p2.roomId !== p1.roomId, "đã vào phòng mới tạo sau khi bật DONG_PHU=on");
    must(p2.world.dongPhu?.herbs === LINH_DUOC, "world.dongPhu nối đúng bảng LINH_DUOC");
    const me = p2.world.state.players.get(p2.sid)!;
    const ctrl = p2.world.ctrl.get(p2.sid)!;
    must(me.realm === 2, `nhân vật Trúc Cơ (realm=${me.realm})`);
    must(p2.world.map.inTown(me.x, me.y), "nhân vật đang ở trong trấn");

    await T.waitFor(
      `(() => { const b = document.getElementById('btn-dong-phu'); return !!b && !b.hidden && b.getBoundingClientRect().width > 0; })()`,
      "nút Động phủ hiện trong menu khi cờ bật",
    );
    const btnText = (await ev(
      `document.getElementById('btn-dong-phu')?.textContent || ''`,
    )) as string;
    must(btnText.includes("Động phủ"), `nhãn nút có chữ "Động phủ" (thấy "${btnText}")`);
    ok("cờ DONG_PHU=on: nút Động phủ hiện trong #hud-menu-items");

    // Bấm nút mở bảng
    await ev(`document.getElementById('btn-dong-phu').click(); 1`);
    await T.waitFor(
      `!!document.querySelector('.dong-phu-box .dong-phu-act')`,
      "bảng Động phủ mở (chưa sở hữu)",
    );
    const preOpenText = (await ev(
      `document.querySelector('.dong-phu-box')?.textContent || ''`,
    )) as string;
    must(
      preOpenText.includes(String(DONG_PHU_PRICE)) && preOpenText.includes("Mở động phủ"),
      `bảng chưa mở báo phí ${DONG_PHU_PRICE} LT và nút Mở động phủ`,
    );

    // Bấm "Mở động phủ"
    await ev(`(() => {
      const b = [...document.querySelectorAll('.dong-phu-box button')].find((x) => x.textContent?.includes('Mở động phủ'));
      if (!b) throw new Error('Thiếu nút Mở động phủ');
      b.click();
      return 1;
    })()`);
    await until(() => ctrl.coin === START_COIN - DONG_PHU_PRICE, "trừ đúng phí mở động phủ");
    await T.waitFor(
      `document.querySelectorAll('.dong-phu-box .dong-phu-plot').length === ${DONG_PHU_PLOTS}`,
      `hiện đủ ${DONG_PHU_PLOTS} luống sau khi mở`,
    );
    const openedText = (await ev(
      `document.querySelector('.dong-phu-box')?.textContent || ''`,
    )) as string;
    must(
      openedText.includes(`Còn thu được ${DONG_PHU_HARVEST_DAY_CAP} luống hôm nay.`),
      `hiện lượt thu ngày (${DONG_PHU_HARVEST_DAY_CAP})`,
    );
    ok(
      `mở động phủ thành công: trừ đúng ${DONG_PHU_PRICE} LT (còn ${ctrl.coin} LT), hiện ${DONG_PHU_PLOTS} luống`,
    );

    // Gieo luống 1 bằng linh dược đầu bảng (Nấm Chi Đỏ)
    await ev(`(() => {
      const plot0 = document.querySelectorAll('.dong-phu-box .dong-phu-plot')[0];
      const b = [...plot0.querySelectorAll('button')].find((x) => x.textContent?.includes(${JSON.stringify(HERB_NAME)}));
      if (!b) throw new Error('Thiếu nút gieo ' + ${JSON.stringify(HERB_NAME)});
      b.click();
      return 1;
    })()`);
    await until(
      () =>
        ctrl.coin === START_COIN - DONG_PHU_PRICE - HERB.seedCost &&
        ctrl.save.dongPhu?.plots[0]?.herbId === HERB.id,
      `gieo ${HERB.id} ở luống 1 và trừ ${HERB.seedCost} LT`,
    );
    await T.waitFor(
      `(() => {
        const plot0 = document.querySelectorAll('.dong-phu-box .dong-phu-plot')[0];
        const t = plot0?.querySelector('.dong-phu-name')?.textContent || '';
        return t.includes(${JSON.stringify(HERB_NAME)}) && t.includes('còn ');
      })()`,
      "luống 1 hiện đếm ngược sau khi gieo",
    );
    const plot0State = (await ev(`(() => {
      const plot0 = document.querySelectorAll('.dong-phu-box .dong-phu-plot')[0];
      return {
        text: plot0?.querySelector('.dong-phu-name')?.textContent || '',
        hasHarvestBtn: [...(plot0?.querySelectorAll('button') || [])].some((b) => b.textContent?.trim() === 'Thu'),
      };
    })()`)) as { text: string; hasHarvestBtn: boolean };
    must(
      !plot0State.text.includes("đã chín"),
      `vừa gieo chưa được báo đã chín ("${plot0State.text}")`,
    );
    must(!plot0State.hasHarvestBtn, "vừa gieo chưa được hiện nút Thu");
    ok(`gieo luống 1 (${HERB_NAME}, -${HERB.seedCost} LT): "${plot0State.text}"`);
    noErrors("sau khi mở & gieo");

    // === GIAI ĐOẠN 3: Bố cục & ảnh chụp trên 3 khung hình ===
    out("\n--- 3. Kiểm bố cục & chụp ảnh (desktop, điện thoại dọc, điện thoại ngang) ---");
    const layoutIssues: string[] = [];

    // 3a. Desktop 1366x768
    await applyViewport(T, viewportOf(1366));
    const deskSample = (await ev(MEASURE_DONG_PHU_LAYOUT)) as DongPhuLayoutSample;
    const deskIssues = findDongPhuLayoutIssues(deskSample, "desktop 1366x768", {
      expectMenuButtonVisible: true,
    });
    layoutIssues.push(...deskIssues);
    await T.shot("desktop-trong");
    out(
      `  ${deskIssues.length === 0 ? "✓" : "✗"} desktop 1366x768: hộp ${Math.round(deskSample.box?.w ?? 0)}x${Math.round(deskSample.box?.h ?? 0)}px tại (${Math.round(deskSample.box?.l ?? 0)},${Math.round(deskSample.box?.t ?? 0)}), ${deskSample.buttons.length} nút đo`,
    );

    // 3b. Điện thoại dọc 360x640 (kèm kiểm mở menu ☰ -> bấm Động phủ -> menu đóng)
    await applyViewport(T, viewportOf(360));
    await ev(`document.querySelector('.dong-phu-close')?.click(); 1`);
    await T.waitFor(`!document.querySelector('.dong-phu-box')`, "đóng bảng ở màn dọc");
    await T.waitFor(
      `(() => { const b = document.getElementById('btn-menu'); return !!b && b.getBoundingClientRect().width > 0; })()`,
      "nút ☰ hiện ở 360x640",
    );
    await ev(`document.getElementById('btn-menu').click(); 1`);
    await T.waitFor(
      `document.getElementById('hud-menu')?.classList.contains('open') && document.getElementById('btn-dong-phu')?.getBoundingClientRect().width > 0`,
      "mở menu ☰ thấy nút Động phủ",
    );
    const mobileMenuCheck = (await ev(`(() => {
      const b = document.getElementById('btn-dong-phu');
      const r = b.getBoundingClientRect();
      return { l: r.left, t: r.top, r: r.right, b: r.bottom, W: window.innerWidth, H: window.innerHeight };
    })()`)) as { l: number; t: number; r: number; b: number; W: number; H: number };
    if (
      mobileMenuCheck.l < -1 ||
      mobileMenuCheck.r > mobileMenuCheck.W + 1 ||
      mobileMenuCheck.t < -1 ||
      mobileMenuCheck.b > mobileMenuCheck.H + 1
    ) {
      layoutIssues.push(
        `mobile-doc 360x640: nút #btn-dong-phu trong menu ☰ tràn khung [${Math.round(mobileMenuCheck.l)},${Math.round(mobileMenuCheck.t)}..${Math.round(mobileMenuCheck.r)},${Math.round(mobileMenuCheck.b)}]`,
      );
    }
    await ev(`document.getElementById('btn-dong-phu').click(); 1`);
    await T.waitFor(
      `!!document.querySelector('.dong-phu-box') && !document.getElementById('hud-menu')?.classList.contains('open')`,
      "bấm Động phủ trong ☰ mở bảng và đóng menu",
    );
    const portSample = (await ev(MEASURE_DONG_PHU_LAYOUT)) as DongPhuLayoutSample;
    const portIssues = findDongPhuLayoutIssues(portSample, "mobile-doc 360x640");
    layoutIssues.push(...portIssues);
    await T.shot("mobile-doc-trong");
    out(
      `  ${portIssues.length === 0 ? "✓" : "✗"} mobile-doc 360x640: hộp ${Math.round(portSample.box?.w ?? 0)}x${Math.round(portSample.box?.h ?? 0)}px tại (${Math.round(portSample.box?.l ?? 0)},${Math.round(portSample.box?.t ?? 0)}), ${portSample.buttons.length} nút đo`,
    );

    // 3c. Điện thoại ngang 915x412
    await applyViewport(T, viewportOf(915));
    const landSample = (await ev(MEASURE_DONG_PHU_LAYOUT)) as DongPhuLayoutSample;
    const landIssues = findDongPhuLayoutIssues(landSample, "mobile-ngang 915x412", {
      expectMenuButtonVisible: false, // màn ngang cũng gộp thanh nút vào ☰ (#3868)
    });
    layoutIssues.push(...landIssues);
    await T.shot("mobile-ngang-trong");
    out(
      `  ${landIssues.length === 0 ? "✓" : "✗"} mobile-ngang 915x412: hộp ${Math.round(landSample.box?.w ?? 0)}x${Math.round(landSample.box?.h ?? 0)}px tại (${Math.round(landSample.box?.l ?? 0)},${Math.round(landSample.box?.t ?? 0)}), ${landSample.buttons.length} nút đo`,
    );

    must(layoutIssues.length === 0, `lỗi bố cục:\n  - ${layoutIssues.join("\n  - ")}`);
    noErrors("sau khi đo bố cục 3 khung hình");

    // === GIAI ĐOẠN 4: Giả chín bằng w.dongPhu.now -> Thu -> đồ vào túi ===
    out("\n--- 4. Giả chín (w.dongPhu.now) -> Thu -> kiểm túi đồ ---");
    await applyViewport(T, viewportOf(1366));
    const plantedAt = ctrl.save.dongPhu?.plots[0]?.plantedAt;
    must(typeof plantedAt === "number", "lưu plantedAt ở luống 1");
    const ripeNow = plantedAt! + HERB.growHours * 3_600_000 + 1000;
    p2.world.dongPhu!.now = () => ripeNow;

    // Đóng rồi mở lại bảng: client gửi { op: "state" } và nhận view.now = ripeNow (đồng hồ Chrome vẫn là giờ thật)
    await ev(`document.querySelector('.dong-phu-close')?.click(); 1`);
    await T.waitFor(`!document.querySelector('.dong-phu-box')`, "đóng bảng trước khi giả chín");
    await ev(`document.getElementById('btn-dong-phu').click(); 1`);
    await T.waitFor(
      `(() => {
        const plot0 = document.querySelectorAll('.dong-phu-box .dong-phu-plot')[0];
        const t = plot0?.querySelector('.dong-phu-name')?.textContent || '';
        const hasThu = [...(plot0?.querySelectorAll('button') || [])].some((b) => b.textContent?.trim() === 'Thu');
        return t.includes('đã chín') && hasThu;
      })()`,
      "luống 1 chuyển sang đã chín và hiện nút Thu theo view.now máy chủ",
    );
    await T.shot("desktop-chin");
    ok("giả chín qua w.dongPhu.now: bảng nhận view.now máy chủ, hiện 'đã chín' + nút Thu");

    // Bấm "Thu"
    await ev(`(() => {
      const plot0 = document.querySelectorAll('.dong-phu-box .dong-phu-plot')[0];
      const b = [...plot0.querySelectorAll('button')].find((x) => x.textContent?.trim() === 'Thu');
      if (!b) throw new Error('Thiếu nút Thu ở luống 1');
      b.click();
      return 1;
    })()`);
    await until(
      () => countItem(ctrl.inv, HERB.itemId) === HERB.qty && ctrl.save.dongPhu?.plots[0] === null,
      `thu ${HERB.qty} ${HERB.itemId} vào túi và dọn luống 1`,
    );
    await T.waitFor(
      `(() => {
        const box = document.querySelector('.dong-phu-box');
        const plot0 = box?.querySelectorAll('.dong-phu-plot')[0];
        return !!box &&
          (box.textContent || '').includes(${JSON.stringify(`Còn thu được ${DONG_PHU_HARVEST_DAY_CAP - 1} luống hôm nay.`)}) &&
          (plot0?.querySelector('.dong-phu-name')?.textContent || '').includes('Luống 1: trống');
      })()`,
      "bảng cập nhật lượt thu giảm 1 và luống 1 trở về trống",
    );
    ok(
      `bấm Thu: nhận đúng ${HERB.qty} ${HERB_NAME} vào túi máy chủ, luống 1 về trống, còn ${DONG_PHU_HARVEST_DAY_CAP - 1} lượt`,
    );

    // Nhấn phím Esc thật để đóng bảng Động phủ
    await pressKey(T, ESC);
    await T.waitFor(`!document.querySelector('.dong-phu-box')`, "Esc đóng bảng Động phủ");
    ok("phím Esc đóng bảng Động phủ");

    // Mở túi đồ trên client xác nhận vật phẩm đã lên giao diện túi
    await ev(`document.getElementById('btn-bag').click(); 1`);
    await T.waitFor(
      `(() => {
        const grid = document.getElementById('inv-grid');
        if (!grid) return false;
        const t = grid.textContent || '';
        return t.includes(${JSON.stringify(HERB_NAME)}) && t.includes(${JSON.stringify(String(HERB.qty))});
      })()`,
      `túi đồ client hiện ${HERB_NAME} x${HERB.qty}`,
    );
    ok(`túi đồ client (#inv-grid) hiện ${HERB_NAME} x${HERB.qty}`);
    await ev(`document.getElementById('btn-bag').click(); 1`);

    // Cờ bật: mở Lò đan (`lao_dan`), đủ cả 4 công thức thảo dược Động phủ HIỆN lại (và Nấm Chi Đỏ đã đủ 4/4)
    await ev(`window.__ui.openForgeModal(${JSON.stringify(LAO_DAN_NPC)}); 1`);
    await T.waitFor(
      `document.querySelectorAll('#forge-list .forge-card').length === ${LAO_DAN_ALL_COUNT}`,
      `Lò đan hiện đủ ${LAO_DAN_ALL_COUNT} công thức (gồm ${DONG_PHU_HERB_RECIPES.length} công thức thảo dược) khi cờ bật`,
    );
    const forgeOn = (await ev(`(() => {
      const mats = [...document.querySelectorAll('#forge-list .forge-mat')].map((e) => ({
        text: (e.textContent || '').trim(),
        ok: e.classList.contains('ok'),
      }));
      return mats;
    })()`)) as Array<{ text: string; ok: boolean }>;
    const missingHerbs = HERB_NAMES.filter(
      (name) => !forgeOn.some((m) => m.text.startsWith(`${name} `)),
    );
    must(
      missingHerbs.length === 0,
      `cờ bật: Lò đan thiếu công thức thảo dược (${missingHerbs.join(", ")})`,
    );
    must(
      forgeOn.some((m) => m.text === `${HERB_NAME} ${HERB.qty}/4` && m.ok),
      `cờ bật: công thức ${HERB_NAME} phải báo đủ nguyên liệu ${HERB.qty}/4`,
    );
    await ev(`window.__ui.toggleForgeModal(false); 1`);
    ok(
      `cờ DONG_PHU=on: Lò đan hiện đủ ${DONG_PHU_HERB_RECIPES.length} công thức thảo dược (${LAO_DAN_ALL_COUNT}/${LAO_DAN_ALL_COUNT}) và báo ${HERB_NAME} ${HERB.qty}/4`,
    );
    noErrors("kết thúc kịch bản");
  } catch (err) {
    failed = err instanceof Error ? err.message : String(err);
    console.error(`\n✗ THẤT BẠI: ${failed}`);
    if (tab) await tab.shot("fail", { onFailure: true });
    if (tab?.errors.length) console.error(`  lỗi console: ${JSON.stringify(tab.errors)}`);
    if (tab?.consoleTail.length)
      console.error(`  đuôi console: ${JSON.stringify(tab.consoleTail.slice(-8))}`);
  } finally {
    if (prevDongPhu === undefined) delete process.env.DONG_PHU;
    else process.env.DONG_PHU = prevDongPhu;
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
  out("\n=== E2E ĐỘNG PHỦ ĐẠT ===");
  process.exit(0);
}

const isEntry = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isEntry) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
