// E2E THẬT bảng LINH THÚ (mục 121 B4, #3637): server Colyseus thật (trong tiến trình, thư mục dữ liệu tạm,
// KHÔNG cổng 2567) + Chrome headless (`launchChrome`) + client đã build.
// Kiểm toàn chuỗi máy chủ -> mạng -> DOM:
//  1. Cờ `LINH_THU` tắt (mặc định): vào phòng, rào chắn `ping/pong` sau tin `state` đầu tiên -> nút "Linh thú"
//     KHÔNG hiện trong menu; gửi thẳng `{ op: "state" }` cũng bị bỏ qua (máy chủ không trả lời, không mọc nút, không lỗi).
//  2. Cờ `LINH_THU=on`: vào phòng mới, nút "Linh thú" HIỆN (máy chủ trả view lúc vào phòng -> client gắn nút).
//  3. Túi đã bỏ sẵn trứng (qua `savePlayer.inventory`): mở bảng -> bấm "Ấp (N giờ)" -> máy chủ trừ trứng, ghi trứng ấp.
//  4. Giả nở bằng cách dịch `world.linhThu.now` (KHÔNG `sleep` thật) -> mở lại bảng -> hiện "Đón" -> đón -> pet hiện,
//     con đầu tự đi theo (chứng minh client đếm ngược theo giờ máy chủ `view.now`, không lệ thuộc đồng hồ máy người chơi).
//  5. Cho ăn (trừ đúng thức ăn) -> exp +1; SỐ trên bảng (cấp / exp / lượt cho ăn / con đang theo) KHỚP máy chủ.
//  6. Cất (không cho theo) rồi Cho theo lại -> `active` đổi đúng trên máy chủ + DOM.
//  7. Bố cục ĐIỆN THOẠI DỌC (360x640, 320x568; B, mục 134): bảng Linh thú lúc đủ bảy loài (mọi trứng trong túi) không tràn khung / không che nút,
//     và hộp Kỳ ngộ dọc đường (`.ky-ngo-box`, máy chủ gửi `kyNgoOffer` thật với sự kiện DÀI NHẤT của bảng) nằm gọn trong khung, KHÔNG đè nút chiêu /
//     Mục tiêu (hộp không khoá di chuyển), "Để sau" đóng hộp, máy chủ gửi `null` cũng đóng hộp. Bộ đo: `panel-layout-kit.ts`.
// Phạm vi: KHÔNG đo FPS/animation, KHÔNG nhận cờ `--slow-frame` (khác e2e:dong-phu); chỉ kiểm chuỗi máy chủ -> DOM và bố cục tĩnh.
// Trứng ở CỬA HÀNG (quầy duoc_su/lai_buon) khi cờ tắt bị ẩn là bộ lọc client `the-cuc-state.shopEntries` -> `linhThuEggHidden`
// (đã có test đơn vị); e2e này chưa đi tới NPC mở quầy (tránh rủi ro timing di chuyển); bổ sung sau khi có client build mới (#3648).
// Hình linh thú đi theo trong cảnh KHÔNG kiểm (chờ người dùng duyệt hình).
// Chạy: `npm run build -w client && npm run e2e:linh-thu -w server` (cần google-chrome).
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
  KY_NGO_EVENTS,
  LINH_THU,
  LINH_THU_LEVEL_EXP,
  LINH_THU_MSG,
  countItem,
  type Inventory,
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
import { applyViewport, viewportOf, type Viewport } from "./layout-kit";
import { findPanelLayoutIssues, measurePanelExpr, type PanelSample } from "./panel-layout-kit";
import { freePort } from "../src/test-port.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, "../..");
const clientDist = path.resolve(repoRoot, "client/dist");
const pickPort = () => 40000 + Math.floor(Math.random() * 2000);
const out = (m: string) => console.log(m);

// Loài dễ kiểm nhất: nở nhanh (6 giờ), thức ăn là thảo dược ĐÃ CÓ (nam_chi_do).
const KIND = LINH_THU.find((d) => d.id === "kim_mao_thu")!;
const HOUR_MS = 3_600_000;

export interface LinhThuServerRec {
  pets: { id: string; exp: number }[];
  active: string | null;
  egg: { id: string; startedAt: number } | null;
  fed: number;
}

async function main() {
  const CDP = await freePort();
  let PORT = await freePort();
  out("=== E2E THẬT bảng Linh thú: server Colyseus thật + Chrome headless ===");
  ensureClientDist(repoRoot);
  const dataDir = mkdtempSync(path.join(os.tmpdir(), "tien-gioi-e2e-linhthu-data-"));
  const chromeDir = mkdtempSync(path.join(os.tmpdir(), "tien-gioi-e2e-linhthu-chrome-"));
  process.env.DATA_DIR = dataDir;
  const prevLinhThu = process.env.LINH_THU;
  // Giai đoạn 1: cờ LINH_THU tắt (mặc định)
  delete process.env.LINH_THU;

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
  const ok = (m: string) => out(`  ✓ ${m}`);
  const must = (cond: boolean, msg: string) => {
    if (!cond) throw new Error(msg);
  };

  const SECRET = "e2e_secret_linh_thu_222222222222";
  const NAME = "Linh Thu E2E";
  const START_COIN = 100;
  // Túi: ô 0 = trứng linh thú, ô 1 = thức ăn (sam/nam_chi_do). sanitizeInventory đặt theo chỉ số.
  const EGG_QTY = 1;
  const FOOD_QTY = 5;
  const inventory: Inventory = [
    { itemId: KIND.eggItemId, qty: EGG_QTY },
    { itemId: KIND.feedItemId, qty: FOOD_QTY },
  ];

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
      inventory,
      createdAt: nowIso,
      updatedAt: nowIso,
    });

    const launched = await launchChrome({ cdpPort: CDP, userDataDir: chromeDir, log: out });
    chrome = launched.chrome;
    tab = await Tab.open("LT", launched.webSocketDebuggerUrl);
    const T = tab;
    const ev = (expr: string) => T.ev(expr) as Promise<any>;

    const noErrors = (when: string) =>
      must(T.errors.length === 0, `lỗi console ${when}: ${JSON.stringify(T.errors)}`);

    // Rào chắn: gửi ping, chờ pong về -> đảm bảo máy chủ đã xử lý hết tin trước đó (patch đã flush)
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
      return { sid, roomId, room, world: room.world as import("../src/world.js").World };
    };

    // Nút Linh thú hiện/không hiện trong menu
    const btnVisible = () =>
      `(() => { const b = document.getElementById('btn-linh-thu'); return !!b && !b.hidden && b.getBoundingClientRect().width > 0; })()`;

    // === GIAI ĐOẠN 1: Cờ LINH_THU TẮT ===
    out("\n--- 1. Cờ LINH_THU tắt: nút Linh thú KHÔNG hiện, gửi thẳng state bị bỏ qua ---");
    const p1 = await loginAndEnter("cờ tắt");
    await barrier();
    must(!p1.world.linhThu, "máy chủ không bật world.linhThu khi cờ tắt");
    const btnWhenOff = (await ev(btnVisible())) as boolean;
    must(!btnWhenOff, "nút #btn-linh-thu KHÔNG được hiện khi cờ LINH_THU tắt");
    // Gửi thẳng { op: "state" } khi cờ tắt: máy chủ im lặng, không mọc nút, không lỗi
    await ev(`window.__scene.room.send(${JSON.stringify(LINH_THU_MSG)}, { op: "state" }); 1`);
    await barrier();
    const btnAfterStateOff = (await ev(btnVisible())) as boolean;
    must(!btnAfterStateOff, "gửi thẳng state khi cờ tắt vẫn KHÔNG hiện nút Linh thú");
    ok("cờ LINH_THU tắt: không hiện nút, bỏ qua tin state (không mọc nút, không lỗi)");
    noErrors("ở giai đoạn cờ tắt");

    // Rời trang sạch rồi đóng phòng cũ để tạo phòng mới với LINH_THU=on
    await T.send("Page.navigate", { url: "about:blank" });
    await sleep(200);
    await p1.room.disconnect();

    // === GIAI ĐOẠN 2: Cờ LINH_THU=on ===
    out("\n--- 2. Cờ LINH_THU=on: nút hiện, mở bảng, ấp trứng ---");
    process.env.LINH_THU = "on";
    const p2 = await loginAndEnter("cờ bật");
    must(p2.roomId !== p1.roomId, "đã vào phòng mới tạo sau khi bật LINH_THU=on");
    must(!!p2.world.linhThu, "world.linhThu bật khi cờ LINH_THU=on");
    const sid = p2.sid;
    const ctrl = p2.world.ctrl.get(sid)!;
    const me = p2.world.state.players.get(sid)!;
    must(me.realm === 2, `nhân vật Trúc Cơ (realm=${me.realm})`);

    // Nút hiện sau khi máy chủ trả view lúc vào phòng
    await T.waitFor(btnVisible(), "nút Linh thú hiện trong menu khi cờ bật", 15000);
    const btnText = (await ev(
      `document.getElementById('btn-linh-thu')?.textContent || ''`,
    )) as string;
    must(btnText.includes("Linh thú"), `nhãn nút có chữ "Linh thú" (thấy "${btnText}")`);
    ok("cờ LINH_THU=on: nút Linh thú hiện trong #hud-menu-items");

    // Mở bảng: gửi state, nhận view -> thấy dòng ấp trứng (trứng trong túi)
    await ev(`document.getElementById('btn-linh-thu').click(); 1`);
    await T.waitFor(`!!document.querySelector('.linh-thu-box')`, "bảng Linh thú mở");
    await T.waitFor(
      `[...document.querySelectorAll('.dong-phu-plot')].some((r) => (r.textContent||'').includes(${JSON.stringify("Ấp (" + KIND.hatchHours + " giờ)")}))`,
      "dòng ấp trứng hiện (trứng trong túi)",
    );
    // Trứng chưa bị trừ trước khi ấp
    must(countItem(ctrl.inv, KIND.eggItemId) === EGG_QTY, "trứng còn trong túi trước khi ấp");
    ok("mở bảng: thấy dòng «Ấp (N giờ)» cho loài có trứng trong túi");

    // Bấm "Ấp (N giờ)" -> máy chủ trừ trứng, ghi trứng ấp
    await ev(`(() => {
      const b = [...document.querySelectorAll('.dong-phu-act')].find((x) => (x.textContent||'').includes('Ấp ('));
      if (!b) throw new Error('Thiếu nút Ấp');
      b.click();
      return 1;
    })()`);
    await until(() => countItem(ctrl.inv, KIND.eggItemId) === 0, "máy chủ trừ trứng khi ấp");
    await barrier();
    const rec1 = ctrl.save.linhThu as LinhThuServerRec;
    must(
      !!rec1.egg && rec1.egg.id === KIND.id,
      `máy chủ ghi trứng ấp (${KIND.id}), thấy ${JSON.stringify(rec1.egg)}`,
    );
    must(rec1.pets.length === 0, "chưa có pet nào trước khi đón");
    ok(
      `Ấp: trừ trứng (còn ${countItem(ctrl.inv, KIND.eggItemId)}), máy chủ ghi trứng startedAt=${rec1.egg!.startedAt}`,
    );
    noErrors("sau khi mở & ấp");

    // === GIAI ĐOẠN 3: Giả nở bằng w.linhThu.now (KHÔNG sleep thật) -> Đón ===
    out("\n--- 3. Giả nở (w.linhThu.now) -> Đón -> pet hiện, con đầu tự theo ---");
    const startedAt = rec1.egg!.startedAt;
    const hatchAt = startedAt + KIND.hatchHours * HOUR_MS;
    const fakeNow = hatchAt + 60_000; // vượt mốc nở 1 phút
    p2.world.linhThu!.now = () => fakeNow;

    // Đóng rồi mở lại bảng: client gửi state, nhận view.now = fakeNow -> «đã nở» + nút Đón
    await ev(`document.querySelector('.dong-phu-close')?.click(); 1`);
    await T.waitFor(`!document.querySelector('.linh-thu-box')`, "đóng bảng trước khi giả nở");
    await ev(`document.getElementById('btn-linh-thu').click(); 1`);
    await T.waitFor(
      `[...document.querySelectorAll('.dong-phu-plot')].some((r) => (r.textContent||'').includes('đã nở'))`,
      "dòng trứng báo «đã nở» sau khi giả giờ máy chủ",
    );
    // Nút Đón hiện (chứng minh client dùng giờ máy chủ view.now, không lệ thuộc đồng hồ Chrome)
    const hatchText = (await ev(
      `document.querySelector('.dong-phu-plot')?.textContent || ''`,
    )) as string;
    must(hatchText.includes("đã nở"), `trứng báo đã nở ("${hatchText}")`);
    must(!hatchText.includes(`Ấp (${KIND.hatchHours} giờ)`), "không còn dòng Ấp khi trứng đã nở");
    await ev(`(() => {
      const b = [...document.querySelectorAll('.dong-phu-act')].find((x) => (x.textContent||'').includes('Đón'));
      if (!b) throw new Error('Thiếu nút Đón');
      b.click();
      return 1;
    })()`);
    await until(
      () => (ctrl.save.linhThu as LinhThuServerRec).pets.length === 1,
      "máy chủ thêm pet khi đón",
    );
    await barrier();
    const rec2 = ctrl.save.linhThu as LinhThuServerRec;
    must(
      rec2.pets.length === 1 && rec2.pets[0]!.id === KIND.id,
      `máy chủ ghi pet ${KIND.id} (thấy ${JSON.stringify(rec2.pets)})`,
    );
    must(rec2.active === KIND.id, `con đầu tự đi theo (active=${rec2.active})`);
    must(rec2.egg === null, "trứng hết sau khi đón");
    // Vừa đón: exp=0 nhưng linhThuLevel(0)=1 (ngưỡng [0,6,18]) -> là cấp 1, KHÔNG phải «cấp 0». In exp riêng, tránh nhầm.
    ok(
      `Đón: pet ${KIND.id} (exp=${rec2.pets[0]!.exp}, vừa nở = cấp 1), con đầu tự theo (active=${rec2.active})`,
    );
    noErrors("sau khi đón");

    // === GIAI ĐOẠN 4: Cho ăn -> exp+1; số trên bảng KHỚP máy chủ ===
    out("\n--- 4. Cho ăn: trừ đúng thức ăn, exp+1; số DOM khớp máy chủ ---");
    const foodName = ITEM_BY_ID[KIND.feedItemId]?.name ?? "thức ăn";
    must(countItem(ctrl.inv, KIND.feedItemId) === FOOD_QTY, "thức ăn còn đủ trước khi cho ăn");
    // Mở lại bảng (đảm bảo có view mới + nút cho ăn hiện)
    await ev(`document.querySelector('.dong-phu-close')?.click(); 1`);
    await T.waitFor(`!document.querySelector('.linh-thu-box')`, "đóng bảng trước khi cho ăn");
    await ev(`document.getElementById('btn-linh-thu').click(); 1`);
    await T.waitFor(
      `[...document.querySelectorAll('.dong-phu-plot')].some((r) => (r.textContent||'').includes(${JSON.stringify("Cho ăn " + foodName)}))`,
      "nút cho ăn hiện",
    );
    const feedBefore = countItem(ctrl.inv, KIND.feedItemId);
    const feedLeftBefore = (await ev(
      `document.querySelector('.dong-phu-box')?.textContent || ''`,
    )) as string;
    must(feedLeftBefore.includes("Còn cho ăn được"), "bảng báo lượt cho ăn còn lại");
    await ev(`(() => {
      const b = [...document.querySelectorAll('.dong-phu-act')].find((x) => (x.textContent||'').includes('Cho ăn'));
      if (!b || b.disabled) throw new Error('Thiếu/hết thức ăn nút Cho ăn');
      b.click();
      return 1;
    })()`);
    await until(
      () =>
        countItem(ctrl.inv, KIND.feedItemId) === feedBefore - 1 &&
        (ctrl.save.linhThu as LinhThuServerRec).pets[0]!.exp === 1,
      "máy chủ trừ thức ăn + exp+1 khi cho ăn",
    );
    await barrier();
    const rec3 = ctrl.save.linhThu as LinhThuServerRec;
    must(rec3.pets[0]!.exp === 1, `exp = 1 sau 1 lần cho ăn (thấy ${rec3.pets[0]!.exp})`);
    must(
      countItem(ctrl.inv, KIND.feedItemId) === FOOD_QTY - 1,
      `trừ đúng 1 thức ăn (còn ${countItem(ctrl.inv, KIND.feedItemId)})`,
    );
    must(rec3.active === KIND.id, "vẫn đang theo sau khi cho ăn");
    // SỐ trên DOM khớp máy chủ: cấp + exp + lượt cho ăn
    const petText = (await ev(
      `([...document.querySelectorAll('.dong-phu-plot')][0]?.querySelector('.dong-phu-name')?.textContent || '')`,
    )) as string;
    // exp=1 -> linhThuLevel(1)=1 (ngưỡng [0,6,18]: 1>=0 đạt, nên con vừa cho ăn đã ở cấp 1) -> DOM "cấp 1 (1/6 lần ăn)"
    must(
      petText.includes(`cấp 1 (1/${LINH_THU_LEVEL_EXP[1]} lần ăn)`),
      `DOM pet khớp exp=1 level=1 ("${petText}")`,
    );
    const feedLeftDom = (await ev(
      `document.querySelector('.dong-phu-box')?.textContent || ''`,
    )) as string;
    must(
      feedLeftDom.includes("Còn cho ăn được 1 lần hôm nay."),
      `DOM lượt cho ăn khớp máy chủ (feedLeft=${rec3.fed}) ("${feedLeftDom}")`,
    );
    ok(
      `Cho ăn: trừ 1 ${foodName} (còn ${countItem(ctrl.inv, KIND.feedItemId)}), exp=1; DOM khớp máy chủ`,
    );
    noErrors("sau khi cho ăn");

    // === GIAI ĐOẠN 5: Cất / Cho theo ===
    out("\n--- 5. Cất rồi Cho theo: active đổi đúng trên máy chủ + DOM ---");
    // Nút hiện "Cất" (vì đang theo); bấm -> active = null
    await ev(`(() => {
      const b = [...document.querySelectorAll('.dong-phu-act')].find((x) => (x.textContent||'').trim() === 'Cất');
      if (!b) throw new Error('Thiếu nút Cất');
      b.click();
      return 1;
    })()`);
    await until(
      () => (ctrl.save.linhThu as LinhThuServerRec).active === null,
      "máy chủ cất (active=null)",
    );
    await barrier();
    const rec4 = ctrl.save.linhThu as LinhThuServerRec;
    must(rec4.active === null, "active = null sau khi cất");
    const afterStore = (await ev(
      `([...document.querySelectorAll('.dong-phu-plot')][0]?.querySelector('.dong-phu-name')?.textContent || '')`,
    )) as string;
    must(
      !afterStore.includes("đang theo"),
      `DOM không còn «đang theo» sau khi cất ("${afterStore}")`,
    );
    // Bấm "Cho theo" -> active = KIND.id
    await ev(`(() => {
      const b = [...document.querySelectorAll('.dong-phu-act')].find((x) => (x.textContent||'').includes('Cho theo'));
      if (!b) throw new Error('Thiếu nút Cho theo');
      b.click();
      return 1;
    })()`);
    await until(
      () => (ctrl.save.linhThu as LinhThuServerRec).active === KIND.id,
      "máy chủ cho theo lại",
    );
    await barrier();
    const rec5 = ctrl.save.linhThu as LinhThuServerRec;
    // DOM phải hiện «đang theo» (khớp máy chủ active=KIND.id) — kiểm cả hai phía như lúc cất.
    const afterFollow = (await ev(
      `([...document.querySelectorAll('.dong-phu-plot')][0]?.querySelector('.dong-phu-name')?.textContent || '')`,
    )) as string;
    must(
      afterFollow.includes("đang theo"),
      `DOM hiện «đang theo» sau khi cho theo ("${afterFollow}")`,
    );
    must(rec5.active === KIND.id, `active = ${KIND.id} sau khi cho theo lại`);
    ok(
      "Cất -> active=null (DOM hết «đang theo»); Cho theo -> active trở lại + DOM «đang theo»; máy chủ khớp",
    );
    noErrors("cuối buổi");

    // === GIAI ĐOẠN 6: Bố cục điện thoại dọc (bảng Linh thú đủ bảy loài + hộp Kỳ ngộ) ===
    out(
      "\n--- 6. Bố cục điện thoại dọc: bảng Linh thú (7 loài) + hộp Kỳ ngộ, không tràn / không che ---",
    );
    const { giveItem } = await import("../src/systems/inventory.js");
    const { kyNgoOfferMsg } = await import("../src/systems/ky-ngo.js");
    // Bảy loài đều có trứng trong túi (kim_mao_thu đã là pet): bảng dài nhất mà người chơi có thể thấy
    for (const k of LINH_THU) if (k.id !== KIND.id) giveItem(p2.world, sid, k.eggItemId, 1);
    await barrier();
    // Sự kiện kỳ ngộ DÀI NHẤT (chữ + lựa chọn), đủ chỉ số để hiện mọi gợi ý / lựa chọn có điều kiện
    const allStats = { thanThuc: 999, daoTam: 999 };
    const offerLen = (e: (typeof KY_NGO_EVENTS)[number]) => {
      const m = kyNgoOfferMsg(e, allStats);
      return m.lines.join("").length + m.choices.map((c) => c.label).join("").length;
    };
    const longest = [...KY_NGO_EVENTS].sort((a, b) => offerLen(b) - offerLen(a))[0]!;
    const offer = kyNgoOfferMsg(longest, allStats);
    const phones: Viewport[] = [viewportOf(360), { w: 320, h: 568, touch: true, note: "320x568" }];
    const layoutIssues: string[] = [];
    await ev(`document.querySelector('.dong-phu-close')?.click(); 1`);
    for (const vp of phones) {
      const tag = `mobile-doc ${vp.w}x${vp.h}`;
      await applyViewport(T, vp);
      // a. Bảng Linh thú (mở lại để vẽ với túi mới: đủ bảy hàng trứng / pet)
      await ev(`document.getElementById('btn-linh-thu').click(); 1`);
      await T.waitFor(
        `document.querySelectorAll('.linh-thu-box .dong-phu-plot').length >= ${LINH_THU.length}`,
        `${tag}: bảng Linh thú đủ ${LINH_THU.length} hàng`,
      );
      const lt = (await ev(measurePanelExpr(".linh-thu-box", ".dong-phu-body"))) as PanelSample;
      const ltIssues = findPanelLayoutIssues(lt, `${tag} Linh thú`);
      layoutIssues.push(...ltIssues);
      await T.shot(`linh-thu-${vp.w}x${vp.h}`);
      out(
        `  ${ltIssues.length === 0 ? "✓" : "✗"} ${tag}: bảng Linh thú ${Math.round(lt.box?.w ?? 0)}x${Math.round(lt.box?.h ?? 0)}px, ${lt.buttons.length} nút đo`,
      );
      await ev(`document.querySelector('.dong-phu-close')?.click(); 1`);
      await T.waitFor(`!document.querySelector('.linh-thu-box')`, `${tag}: đóng bảng Linh thú`);

      // b. Hộp Kỳ ngộ: máy chủ gửi offer thật; hộp không được đè nút chiêu / Mục tiêu
      p2.world.events.kyNgoOffer(sid, offer);
      await T.waitFor(`!!document.querySelector('.ky-ngo-box')`, `${tag}: hộp Kỳ ngộ hiện`);
      const kn = (await ev(measurePanelExpr(".ky-ngo-box", ".ky-ngo-body"))) as PanelSample;
      const knIssues = findPanelLayoutIssues(kn, `${tag} Kỳ ngộ`, { controlsFree: true });
      layoutIssues.push(...knIssues);
      must(kn.controls.length > 0, `${tag}: thấy nút điều khiển cảm ứng để đối chiếu (#skills...)`);
      await T.shot(`ky-ngo-${vp.w}x${vp.h}`);
      out(
        `  ${knIssues.length === 0 ? "✓" : "✗"} ${tag}: hộp Kỳ ngộ "${longest.id}" ${Math.round(kn.box?.w ?? 0)}x${Math.round(kn.box?.h ?? 0)}px, ${kn.buttons.length} nút đo, ${kn.controls.length} nút điều khiển đối chiếu`,
      );
      // "Để sau" chỉ ẩn ở máy mình; máy chủ gửi null cũng đóng hộp
      await ev(`document.querySelector('.ky-ngo-later')?.click(); 1`);
      await T.waitFor(`!document.querySelector('.ky-ngo-box')`, `${tag}: "Để sau" đóng hộp`);
      p2.world.events.kyNgoOffer(sid, offer);
      await T.waitFor(`!!document.querySelector('.ky-ngo-box')`, `${tag}: hộp hiện lại`);
      p2.world.events.kyNgoOffer(sid, null);
      await T.waitFor(
        `!document.querySelector('.ky-ngo-box')`,
        `${tag}: máy chủ gửi null đóng hộp`,
      );
    }
    must(layoutIssues.length === 0, `lỗi bố cục:\n  - ${layoutIssues.join("\n  - ")}`);
    await applyViewport(T, viewportOf(1366));
    ok(
      "điện thoại dọc 360x640 / 320x568: bảng Linh thú + hộp Kỳ ngộ gọn trong khung, không che nút",
    );
    noErrors("sau khi đo bố cục điện thoại dọc");

    out(
      "\n=== E2E Linh thú qua: cờ tắt ẩn nút, cờ bật ấp -> đón -> cho ăn -> theo/cất, số khớp máy chủ ===",
    );
  } finally {
    if (chrome) await killChrome(chrome);
    if (tab) await tab.close?.();
    await removeTmpDirs(dataDir, chromeDir);
    if (prevLinhThu === undefined) delete process.env.LINH_THU;
    else process.env.LINH_THU = prevLinhThu;
    // Đóng server: dừng phòng + ngắt kết nối WebSocket, rồi đóng httpServer -> giải phóng cổng.
    // KHÔNG bỏ qua bước này: socket đang nghe giữ event loop -> tiến trình treo tới hết --timeout (bài học #1577).
    try {
      await gameServer.gracefullyShutdown(false);
    } catch {
      /* bỏ qua */
    }
    await new Promise<void>((r) => httpServer.close(() => r()));
  }
  process.exit(0); // thoát rõ ràng, đừng để lại handle nào giữ tiến trình
}

main().catch((err) => {
  console.error("E2E Linh thú THẤT BẠI:", err);
  process.exit(1);
});
