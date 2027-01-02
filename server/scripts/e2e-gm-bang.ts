// E2E THẬT bảng nút GM (QUYET_DINH_M3 mục 141, #3707): server Colyseus thật (trong tiến trình, thư mục dữ liệu tạm, KHÔNG cổng 2567) + Chrome headless (`launchChrome`) + client đã build.
// Phần MÁY CHỦ của GM (K, #3706) không cần có: kịch bản tự đóng vai máy chủ ở hai đầu: gửi `gmState` / `gmResult` tới đúng client, và bắt lệnh `gm` của client bằng `room.onMessage`
// (chỉ để xem client GỬI GÌ; quyền và tác dụng của lệnh là việc của máy chủ + test của F). Không ghi ID / tên đăng nhập thật nào (repo PUBLIC).
// Kiểm:
//  1. Phiên THƯỜNG (chưa nhận `gmState`): không có chip `.gm-chip`, không có bảng `.gm-box`, KHÔNG tải chunk mã GM (client không tự suy ra quyền).
//  2. Nhận `gmState`: chip "GM · Bất tử TẮT" hiện trong cột HUD trái; bấm chip mở bảng.
//  3. Lệnh đi đúng dạng tới máy chủ: bất tử (bật rồi, sau `gmState` mới, tắt), hồi đầy, chụp lại; nhãn bất tử + chip + màu theo `gmState`; `gmResult` hiện xanh / đỏ;
//     "Trả về bản chụp" khoá tới khi `gmState.snapshot`, rồi cần BẤM HAI LẦN (lần đầu không có tin nào tới máy chủ); cho đồ: ô trống -> báo lỗi, không gửi; ô đúng -> gửi `give`.
//  3b. Vùng GIỮ PHÍM: gõ phím tắt Túi đồ (B) khi tiêu điểm ở một ô chọn của bảng KHÔNG mở túi.
//  4. Bố cục ĐIỆN THOẠI (dọc 360x640 và 320x568, ngang 915x412) với HUD đông: mọi nhóm mở hết, bảng nằm gọn trong khung, nút bấm trúng được, mọi điều khiển cao >= 40 px,
//     bảng KHÔNG đè nút chiêu / Mục tiêu; ở điện thoại ngang còn không đè cột HUD trái / phải và thanh nhanh.
// (Gỡ bảng khi vào phòng mới / đóng cảnh đã có test đơn vị `gm-panel-ui.test.ts`; không lặp ở đây vì vào lại cùng tên trong thời gian chờ nối lại dễ chập chờn.)
// Phạm vi: KHÔNG đo FPS / animation, KHÔNG nhận cờ `--slow-frame`; chỉ chuỗi tin + bố cục tĩnh.
// Chạy: `npm run build -w client && npm run e2e:gm-bang -w server` (cần google-chrome). Ảnh (tuỳ chọn): `E2E_SHOTS=<thư mục>`.
import { type ChildProcess } from "node:child_process";
import { mkdtempSync } from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import { Server, matchMaker } from "colyseus";
import { WebSocketTransport } from "@colyseus/ws-transport";
import { GM_MSG, HEARTBEAT_MSG, ITEMS, type GmCommand } from "@tien-gioi/shared";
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
import {
  TOUCH_CONTROL_IDS,
  findPanelLayoutIssues,
  measurePanelExpr,
  type PanelSample,
} from "./panel-layout-kit";
import { freePort } from "../src/test-port.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, "../..");
const clientDist = path.resolve(repoRoot, "client/dist");
const pickPort = () => 42000 + Math.floor(Math.random() * 2000);
const out = (m: string) => console.log(m);

async function main() {
  const CDP = await freePort();
  let PORT = await freePort();
  out("=== E2E THẬT bảng nút GM: server Colyseus thật + Chrome headless ===");
  ensureClientDist(repoRoot);
  const dataDir = mkdtempSync(path.join(os.tmpdir(), "tien-gioi-e2e-gm-data-"));
  const chromeDir = mkdtempSync(path.join(os.tmpdir(), "tien-gioi-e2e-gm-chrome-"));
  process.env.DATA_DIR = dataDir;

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

  const SECRET = "e2e_secret_gm_bang_4444444444444";
  const NAME = "Gm Bang E2E";
  const ITEM_ID = ITEMS[0]!.id;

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
      coin: 100,
      createdAt: nowIso,
      updatedAt: nowIso,
    });

    const launched = await launchChrome({ cdpPort: CDP, userDataDir: chromeDir, log: out });
    chrome = launched.chrome;
    tab = await Tab.open("GM", launched.webSocketDebuggerUrl);
    const T = tab;
    const ev = (expr: string) => T.ev(expr) as Promise<any>;
    const noErrors = (when: string) =>
      must(T.errors.length === 0, `lỗi console ${when}: ${JSON.stringify(T.errors)}`);

    // Rào chắn: gửi ping, chờ pong về -> máy chủ đã xử lý hết tin trước đó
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
    must(!!room, "lấy được phòng");
    await barrier();

    // Đóng vai máy chủ: bắt lệnh `gm` của client; gửi tin riêng tới đúng client
    const got: GmCommand[] = [];
    room.onMessage(GM_MSG.cmd, (client: any, msg: GmCommand) => {
      if (client.sessionId === sid) got.push(msg);
    });
    const toClient = (type: string, payload: unknown) => {
      const c = room.clients.find((x: any) => x.sessionId === sid);
      must(!!c, "tìm được client của phiên");
      c.send(type, payload);
    };

    // === 1. PHIÊN THƯỜNG ===
    out("\n--- 1. Phiên thường (chưa nhận gmState): không chip, không bảng ---");
    must(
      ((await ev(`document.querySelectorAll('.gm-chip, .gm-box').length`)) as number) === 0,
      "không có .gm-chip / .gm-box khi máy chủ chưa báo GM",
    );
    // Người thường KHÔNG BAO GIỜ tải mã GM (chunk nạp theo nhu cầu, chỉ kéo về khi có gmState)
    const gmChunkLoads = () =>
      ev(
        `performance.getEntriesByType('resource').filter((e) => e.name.includes('gm-panel-ui')).length`,
      ) as Promise<number>;
    must((await gmChunkLoads()) === 0, "phiên thường KHÔNG tải chunk gm-panel-ui");
    ok("chưa nhận gmState: không chip, không bảng, không tải mã GM (client không tự suy ra quyền)");

    // === 2. NHẬN gmState ===
    out("\n--- 2. Nhận gmState: chip 'GM · Bất tử TẮT', bấm mở bảng ---");
    toClient(GM_MSG.state, { god: false, snapshot: false });
    await T.waitFor(`!!document.querySelector('.gm-chip')`, "chip GM hiện");
    must((await gmChunkLoads()) >= 1, "nhận gmState thì chunk gm-panel-ui được nạp");
    const chipText = (await ev(`document.querySelector('.gm-chip').textContent`)) as string;
    must(chipText === "GM · Bất tử TẮT", `chữ chip, thấy "${chipText}"`);
    await ev(`document.querySelector('.gm-chip').click(); 1`);
    await T.waitFor(
      `!!document.querySelector('.gm-box') && !document.querySelector('.gm-box').hidden`,
      "bảng GM mở",
    );
    ok('chip "GM · Bất tử TẮT" hiện; bấm chip mở bảng');

    // === 3. LỆNH ĐI ĐÚNG DẠNG, TRẠNG THÁI THEO gmState ===
    out(
      "\n--- 3. Lệnh tới máy chủ đúng dạng; nhãn / chip / kết quả theo tin máy chủ; trả về cần bấm hai lần ---",
    );
    const clickBtn = (label: string) =>
      ev(`(() => {
        const b = [...document.querySelectorAll('.gm-box button')].find((x) => (x.textContent || '').trim() === ${JSON.stringify(label)});
        if (!b) throw new Error('Thiếu nút ${label}');
        b.click();
        return 1;
      })()`);
    await clickBtn("Bất tử: TẮT");
    await until(() => got.length === 1, "máy chủ nhận lệnh bất tử");
    must(
      got[0]!.op === "god" && (got[0] as any).on === true,
      `lệnh bất tử bật, thấy ${JSON.stringify(got[0])}`,
    );
    toClient(GM_MSG.state, { god: true, snapshot: false });
    await T.waitFor(
      `document.querySelector('.gm-chip').textContent === 'GM · Bất tử BẬT' && document.querySelector('.gm-chip').classList.contains('gm-god-on')`,
      "chip báo bất tử BẬT",
    );
    await T.waitFor(
      `[...document.querySelectorAll('.gm-box button')].some((b) => b.textContent === 'Bất tử: BẬT' && b.getAttribute('aria-pressed') === 'true')`,
      "nút bất tử báo BẬT",
    );
    toClient(GM_MSG.result, { ok: true, text: "Đã bật bất tử." });
    await T.waitFor(
      `(() => { const r = document.querySelector('.gm-result'); return r.textContent === 'Đã bật bất tử.' && r.classList.contains('gm-ok'); })()`,
      "kết quả xanh",
    );
    toClient(GM_MSG.result, { ok: false, text: "Không làm được." });
    await T.waitFor(
      `(() => { const r = document.querySelector('.gm-result'); return r.textContent === 'Không làm được.' && r.classList.contains('gm-bad') && !r.classList.contains('gm-ok'); })()`,
      "kết quả đỏ",
    );
    await clickBtn("Bất tử: BẬT");
    await until(() => got.length === 2, "máy chủ nhận lệnh tắt bất tử");
    must(
      (got[1] as any).op === "god" && (got[1] as any).on === false,
      `lệnh tắt bất tử, thấy ${JSON.stringify(got[1])}`,
    );
    await clickBtn("Hồi đầy");
    await until(() => got.length === 3, "máy chủ nhận lệnh hồi đầy");
    must(got[2]!.op === "heal", `lệnh hồi đầy, thấy ${JSON.stringify(got[2])}`);
    await clickBtn("Chụp lại");
    await until(() => got.length === 4, "máy chủ nhận lệnh chụp lại");
    must(got[3]!.op === "snapshot", `lệnh chụp lại, thấy ${JSON.stringify(got[3])}`);

    // Trả về bản chụp: khoá tới khi máy chủ báo có bản chụp, rồi bấm hai lần
    must(
      ((await ev(
        `[...document.querySelectorAll('.gm-box button')].find((b) => b.textContent === 'Trả về bản chụp').disabled`,
      )) as boolean) === true,
      "nút trả về bị khoá khi chưa có bản chụp",
    );
    toClient(GM_MSG.state, { god: false, snapshot: true });
    await T.waitFor(
      `![...document.querySelectorAll('.gm-box button')].find((b) => b.textContent === 'Trả về bản chụp').disabled`,
      "nút trả về mở khoá khi có bản chụp",
    );
    await clickBtn("Trả về bản chụp");
    await barrier();
    must(got.length === 4, "bấm trả về lần đầu KHÔNG gửi lệnh nào (chỉ hỏi lại)");
    must(
      ((await ev(`document.querySelector('.gm-armed')?.textContent`)) as string) ===
        "Bấm lại để xác nhận",
      "nút đổi chữ hỏi lại",
    );
    await clickBtn("Bấm lại để xác nhận");
    await until(() => got.length === 5, "máy chủ nhận lệnh trả về sau lần bấm thứ hai");
    must(got[4]!.op === "restore", `lệnh trả về, thấy ${JSON.stringify(got[4])}`);

    // Cho đồ: ô trống -> báo lỗi, không gửi; ô đúng -> gửi `give`
    await clickBtn("Cho đồ");
    await barrier();
    must(got.length === 5, "cho đồ với ô trống KHÔNG gửi lệnh");
    must(
      ((await ev(`document.querySelector('.gm-result').textContent`)) as string) ===
        "Nhập thiếu hoặc sai giá trị.",
      "báo nhập thiếu",
    );
    await ev(`(() => {
      const box = document.querySelector('.gm-box');
      const item = box.querySelector('input[aria-label="Mã vật phẩm"]');
      const qty = box.querySelector('input[aria-label="Số lượng"]');
      item.value = ${JSON.stringify(ITEM_ID.toUpperCase())};
      qty.value = '3';
      return 1;
    })()`);
    await clickBtn("Cho đồ");
    await until(() => got.length === 6, "máy chủ nhận lệnh cho đồ");
    const give = got[5] as any;
    must(
      give.op === "give" && give.itemId === ITEM_ID && give.qty === 3,
      `lệnh cho đồ (mã về chữ thường), thấy ${JSON.stringify(give)}`,
    );
    ok(
      "bất tử bật / tắt, hồi đầy, chụp lại, trả về (hai lần bấm), cho đồ: đúng dạng; nhãn + chip + kết quả theo tin máy chủ",
    );
    // Bảng là vùng GIỮ PHÍM: tiêu điểm ở một ô chọn của bảng, gõ `B` (phím tắt Túi đồ) không được mở túi (ô chọn không tính là "đang gõ" nếu ngoài vùng)
    await ev(`(() => {
      const box = document.querySelector('.gm-box');
      box.querySelectorAll('.gm-group').forEach((d) => { d.open = true; });
      const sel = box.querySelector('select');
      sel.focus();
      sel.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyB', key: 'b', bubbles: true, cancelable: true }));
      sel.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyB', key: 'b', bubbles: true, cancelable: true }));
      return 1;
    })()`);
    await sleep(300);
    must(
      ((await ev(`document.getElementById('inv-modal').hidden`)) as boolean) === true,
      "gõ B trong ô chọn của bảng GM KHÔNG được mở Túi đồ (vùng giữ phím)",
    );
    ok("bảng GM là vùng giữ phím: phím tắt game không chạy khi tiêu điểm ở trong bảng");
    noErrors("sau khi thử lệnh");

    // === 4. BỐ CỤC ĐIỆN THOẠI ===
    out(
      "\n--- 4. Bố cục điện thoại dọc / ngang: gọn trong khung, bấm được, >= 40 px, không đè điều khiển ---",
    );
    const phones: { vp: Viewport; controls: string[]; tag: string }[] = [
      { vp: viewportOf(360), controls: [...TOUCH_CONTROL_IDS], tag: "mobile-doc 360x640" },
      {
        vp: { w: 320, h: 568, touch: true, note: "320x568" },
        controls: [...TOUCH_CONTROL_IDS],
        tag: "mobile-doc 320x568",
      },
      {
        vp: viewportOf(915),
        controls: [...TOUCH_CONTROL_IDS, "hud-col-left", "hud-col-right", "quick-1", "quick-2"],
        tag: "mobile-ngang 915x412",
      },
    ];
    const layoutIssues: string[] = [];
    for (const { vp, controls, tag } of phones) {
      await applyViewport(T, vp);
      await crowdHud(T, NAME);
      // mở hết các nhóm: ca nặng nhất
      await ev(`document.querySelectorAll('.gm-group').forEach((d) => { d.open = true; }); 1`);
      await T.waitFor(
        `!!document.querySelector('.gm-box') && !document.querySelector('.gm-box').hidden`,
        `${tag}: bảng còn mở`,
      );
      const s = (await ev(measurePanelExpr(".gm-box", ".gm-body", controls))) as PanelSample;
      const issues = findPanelLayoutIssues(s, `${tag} bảng GM`, { controlsFree: true });
      must(s.controls.length > 0, `${tag}: thấy điều khiển để đối chiếu`);
      // mọi điều khiển hiện ra cao >= 40 px (chạm được)
      const small = (await ev(`(() => {
        const box = document.querySelector('.gm-box');
        const bad = [];
        for (const el of box.querySelectorAll('button, select, input, summary')) {
          if (el.getClientRects().length === 0) continue;
          const h = el.getBoundingClientRect().height;
          if (h < 39.5) bad.push((el.getAttribute('aria-label') || el.textContent || el.tagName).trim().slice(0, 24) + ' ' + Math.round(h));
        }
        return bad;
      })()`)) as string[];
      if (small.length) issues.push(`${tag}: điều khiển thấp hơn 40 px: ${small.join(", ")}`);
      layoutIssues.push(...issues);
      await T.shot(`gm-${vp.w}x${vp.h}`);
      out(
        `  ${issues.length === 0 ? "✓" : "✗"} ${tag}: bảng ${Math.round(s.box?.w ?? 0)}x${Math.round(s.box?.h ?? 0)}px tại (${Math.round(s.box?.l ?? 0)},${Math.round(s.box?.t ?? 0)}), ${s.buttons.length} nút đo, ${s.controls.length} điều khiển đối chiếu`,
      );
    }
    must(layoutIssues.length === 0, `lỗi bố cục:\n  - ${layoutIssues.join("\n  - ")}`);
    await applyViewport(T, viewportOf(1366));
    ok(
      "bảng GM bấm được và gọn trên điện thoại dọc (360x640, 320x568) và ngang (915x412), không đè nút chiêu / Mục tiêu / cột HUD (ngang)",
    );
    noErrors("sau khi đo bố cục");
  } catch (err) {
    failed = err instanceof Error ? err.message : String(err);
    console.error(`\n✗ THẤT BẠI: ${failed}`);
    if (tab) await tab.shot("fail", { onFailure: true });
    if (tab?.errors.length) console.error(`  lỗi console: ${JSON.stringify(tab.errors)}`);
    if (tab?.consoleTail.length)
      console.error(`  đuôi console: ${JSON.stringify(tab.consoleTail.slice(-8))}`);
  } finally {
    tab?.close();
    killChrome(chrome);
    // Đóng server: dừng phòng + ngắt WebSocket, rồi đóng httpServer (socket đang nghe giữ event loop: bài học #1577)
    try {
      await gameServer.gracefullyShutdown(false);
    } catch {
      /* bỏ qua */
    }
    await new Promise<void>((r) => httpServer.close(() => r()));
    await removeTmpDirs(dataDir, chromeDir);
  }
  if (failed) process.exit(1);
  out("\n=== E2E BẢNG GM ĐẠT ===");
  process.exit(0);
}

main().catch((err) => {
  console.error("E2E bảng GM THẤT BẠI:", err);
  process.exit(1);
});
