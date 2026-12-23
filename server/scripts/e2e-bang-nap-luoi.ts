// E2E THẬT hợp đồng NẠP LƯỜI của các bảng UI (#1702 P2; `client/src/panels-loader.ts`, chunk `ui-panels-<băm>.js`): server Colyseus thật + Chrome headless + client đã build.
// Kiểm ba hành vi mà test đơn vị không với tới (cần trình duyệt thật, DOM thật, chặn mạng thật bằng CDP `Network.setBlockedURLs`):
//  A. Chunk BỊ CHẶN (mất mạng / tệp hỏng): mở bảng Phím tắt thì bảng KHÔNG hiện, cờ ý định mở tắt lại, có toast báo; vào tab Kho đồ của Tông môn thì báo 'Chưa tải được tab này', bảng Tông môn vẫn hiện, không văng lỗi.
//  B. Bỏ chặn, CÙNG tài liệu (Chrome không nhớ lỗi `import()` cũ nên thử lại có tác dụng): hàng đợi lời gọi giữ THỨ TỰ (hai ảnh chụp kho đồ gửi liền nhau rồi đổi tab: lưới vẽ bằng ảnh chụp MỚI NHẤT);
//     bảng Phím tắt mở được; mở rồi đóng ngay trong cùng một lượt thì KHÔNG hiện lại sau khi chunk về; chunk đã nạp thì mở / đóng ĐỒNG BỘ (hiện ngay trong cùng một lượt chạy).
//  C. Không còn tông môn (`onSect(null)`): kho đồ bị bỏ. Cả kịch bản: 0 lỗi trang chưa bắt.
//  D. Màn Hoàng Tuyền (PR 3): chunk chặn thì lớp phủ vẫn HIỆN ngay (DOM đồng bộ: `isLimboOpen()`, `in-limbo`, Esc đúng) + toast báo, đóng được; bỏ chặn thì nội dung được vẽ; đã nạp thì vẽ đồng bộ.
// Chạy: `npm run build -w client && npm run e2e:bang-nap-luoi -w server` (cần google-chrome). Mọi chờ đều theo ĐIỀU KIỆN (`waitFor`); chỗ duy nhất phải đợi một khoảng là kiểm 'KHÔNG hiện lại'
// (phủ định không có điều kiện để chờ), và chỉ bắt đầu sau khi chunk đã nạp xong.
import { execSync, type ChildProcess } from "node:child_process";
import { existsSync, mkdtempSync } from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import { Server } from "colyseus";
import { WebSocketTransport } from "@colyseus/ws-transport";
import { Tab, sleep, listenWithRetry, removeTmpDirs, killChrome } from "./e2e-kit";
import { launchChrome } from "./e2e-chrome";
import { freePort } from "../src/test-port.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, "../..");
const clientDist = path.resolve(repoRoot, "client/dist");
const out = (m: string) => console.log(m);

/** Tông môn giả (đủ trường cho `onSect`) và ảnh chụp kho đồ giả có MỘT ô số lượng `qty` (kẹp theo xếp chồng tối đa của vật phẩm: Hồi Huyết Đan 20). */
const SECT = `{ name: "Thu Luoi", tag: "TL", motd: "", myRank: "tong_chu", members: [], coin: 0, log: [], createdAt: 1 }`;
const VAULT = (qty: number) =>
  `{ slots: [{ itemId: "hoi_huyet_dan", qty: ${qty} }], log: [], drawPerDay: 3, myDrawsLeft: null, lockMs: 0 }`;

async function main() {
  const CDP = await freePort();
  let PORT = await freePort();
  out("=== E2E THẬT nạp lười bảng UI: server Colyseus thật + Chrome headless ===");
  if (!existsSync(path.join(clientDist, "index.html"))) {
    execSync("npm run build -w client", { cwd: repoRoot, stdio: "inherit" });
  }
  const dataDir = mkdtempSync(path.join(os.tmpdir(), "tien-gioi-e2e-nap-luoi-data-"));
  const chromeDir = mkdtempSync(path.join(os.tmpdir(), "tien-gioi-e2e-nap-luoi-chrome-"));
  process.env.DATA_DIR = dataDir;
  const { defineRooms } = await import("../src/rooms/WorldRoom.js");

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
      pick: () => 38000 + Math.floor(Math.random() * 2000),
    });
  } catch (err) {
    await removeTmpDirs(dataDir, chromeDir);
    throw err;
  }

  let chrome: ChildProcess | null = null;
  let tab: Tab | null = null;
  const failures: string[] = [];
  const check = (name: string, ok: boolean, detail = "") => {
    out(`  ${ok ? "✓" : "✗"} ${name}${ok ? "" : ` (${detail})`}`);
    if (!ok) failures.push(`${name}: ${detail}`);
  };
  let fatal: string | null = null;
  try {
    const launched = await launchChrome({ cdpPort: CDP, userDataDir: chromeDir, log: out });
    chrome = launched.chrome;
    tab = await Tab.open("A", launched.webSocketDebuggerUrl);
    const T = tab;
    await T.send("Page.addScriptToEvaluateOnNewDocument", {
      source: `localStorage.setItem("tg_newbie_guide_dismissed", "1"); localStorage.setItem("tien-gioi:name", "Nap Luoi Anh"); localStorage.setItem("tien-gioi:secret", "e2e_secret_nap_luoi_abcdefg"); window.__pageErrors = 0; window.addEventListener("error", () => { window.__pageErrors++; }); window.addEventListener("unhandledrejection", () => { window.__pageErrors++; });`,
    });
    await T.send("Network.enable", {});
    /** Mở trang mới và vào game (form đăng nhập thật). */
    const enterGame = async () => {
      await T.send("Page.navigate", { url: `http://127.0.0.1:${PORT}/?debug` });
      await T.waitFor(
        `typeof window.__switchAuthView === 'function' && !!document.getElementById('login-form')`,
        "form đăng nhập",
      );
      await T.ev(`document.getElementById('login-form').requestSubmit(); 1`);
      await T.waitFor(
        `!document.getElementById('ui')?.hidden && !!window.__scene?.room && !!document.getElementById('hud-name')?.textContent`,
        "vào game",
      );
    };
    /** Số lần trang đã yêu cầu chunk có tên bắt đầu bằng `name` (bảng tài nguyên của trình duyệt; `import()` động cũng được ghi). */
    const chunkRequests = async (name: string) =>
      Number(
        await T.ev(
          `performance.getEntriesByType("resource").filter((e) => new RegExp("/assets/${name}-[\\\\w-]+\\\\.js").test(e.name)).length`,
        ),
      );
    const idleFrames = (n: number) =>
      T.ev(
        `new Promise((res) => { let k = 0; const f = () => (++k >= ${n} ? res(k) : requestAnimationFrame(f)); requestAnimationFrame(f); })`,
      );

    out(
      "[0] chunk Tông môn THEO NHU CẦU (#2576): người chưa vào tông môn KHÔNG tải, có tông môn thì hẹn tải sẵn",
    );
    await T.send("Network.setBlockedURLs", { urls: [] });
    await enterGame();
    await T.waitFor(
      `performance.getEntriesByType("resource").some((e) => /\\/assets\\/ui-panels-[\\w-]+\\.js/.test(e.name))`,
      "chunk ui-panels được tải sẵn lúc rảnh (mọi người)",
    );
    await T.ev(`window.__ui.onSect({ sect: null }); 1`); // máy chủ báo "chưa có tông môn" (tin này đến khi vào phòng)
    await idleFrames(90); // mọi hẹn lúc rảnh còn lại đã có cơ hội chạy
    check(
      "chưa vào tông môn (kể cả khi đã nhận tin `sect` rỗng): chunk ui-sect-panel KHÔNG được tải",
      (await chunkRequests("ui-sect-panel")) === 0,
      String(await chunkRequests("ui-sect-panel")),
    );
    await T.ev(`window.__ui.onSect({ sect: ${SECT} }); 1`);
    await T.waitFor(
      `performance.getEntriesByType("resource").some((e) => /\\/assets\\/ui-sect-panel-[\\w-]+\\.js/.test(e.name))`,
      "có tông môn: chunk ui-sect-panel được hẹn tải sẵn",
    );
    await T.ev(`window.__ui.onSect({ sect: ${SECT} }); window.__ui.onSect({ sect: ${SECT} }); 1`);
    await idleFrames(30);
    check(
      "tin tông môn đến nhiều lần: chunk chỉ được yêu cầu MỘT lần",
      (await chunkRequests("ui-sect-panel")) === 1,
      String(await chunkRequests("ui-sect-panel")),
    );
    check(
      "chunk ui-sect-panel đã về thì mở tab Kho đồ hiện lưới ĐỒNG BỘ (không chờ tải)",
      (await T.ev(
        `(() => { window.__ui.toggleSectModal(true); window.__ui.onSectVault({ vault: ${VAULT(7)} }); window.__ui.switchSectTab("vault"); const n = document.querySelectorAll("#sect-vault-grid button").length; window.__ui.toggleSectModal(false); return n >= 40; })()`,
      )) === true,
    );

    // chặn chunk TRƯỚC khi mở trang: tải sẵn lúc rảnh và lần mở đầu đều lỗi (cả hai chunk: ui-panels cho bảng Phím tắt / Hoàng Tuyền, ui-sect-panel cho tab Kho đồ)
    await T.send("Network.setBlockedURLs", { urls: ["*ui-panels*", "*ui-sect-panel*"] });
    await enterGame();
    const keysHidden = `document.getElementById("keys-modal").hidden === true`;
    const keysShown = `document.getElementById("keys-modal").hidden === false`;
    const intent = `window.__ui.isKeysModalOpen()`;

    out("[A] chunk BỊ CHẶN: báo lỗi, không vỡ");
    await T.ev(`window.__ui.toggleKeysModal(true); 1`);
    await T.waitFor(
      `/Chưa tải được bảng Phím tắt/.test(document.getElementById("toast").innerText)`,
      "toast báo không tải được bảng Phím tắt",
    );
    check("bảng Phím tắt KHÔNG hiện khi chunk lỗi", (await T.ev(keysHidden)) === true);
    check("cờ ý định mở tắt lại (lần bấm sau thử tải lại được)", (await T.ev(intent)) === false);
    await T.ev(
      `window.__ui.onSect({ sect: ${SECT} }); window.__ui.toggleSectModal(true); window.__ui.switchSectTab("vault"); 1`,
    );
    await T.waitFor(
      `/Chưa tải được tab này/.test(document.getElementById("toast").innerText)`,
      "toast báo không tải được tab Kho đồ",
    );
    check(
      "bảng Tông môn vẫn hiện (tab không tải được không làm vỡ cả bảng)",
      (await T.ev(`!document.getElementById("sect-modal").hidden`)) === true,
    );

    out("[A2] chunk BỊ CHẶN: màn Hoàng Tuyền vẫn hiện ngay (phần DOM đồng bộ), báo lỗi nội dung");
    await T.ev(`window.__debugLimbo(); 1`);
    check(
      "lớp phủ Hoàng Tuyền hiện NGAY, isLimboOpen() đúng, body có in-limbo (Esc / phím thế giới đúng dù chunk chưa về)",
      (await T.ev(
        `!document.getElementById("limbo-overlay").hidden && window.__ui.isLimboOpen() === true && document.body.classList.contains("in-limbo")`,
      )) === true,
    );
    await T.waitFor(
      `/Chưa tải được màn Hoàng Tuyền/.test(document.getElementById("toast").innerText)`,
      "toast báo không tải được màn Hoàng Tuyền",
    );
    await T.ev(`window.__ui.hideLimbo(); 1`);
    check(
      "đóng màn Hoàng Tuyền khi chunk lỗi: lớp phủ ẩn, in-limbo gỡ, isLimboOpen() sai",
      (await T.ev(
        `document.getElementById("limbo-overlay").hidden && !document.body.classList.contains("in-limbo") && window.__ui.isLimboOpen() === false`,
      )) === true,
    );

    out("[B] bỏ chặn, cùng tài liệu: hàng đợi giữ thứ tự, mở / đóng đúng");
    await T.send("Network.setBlockedURLs", { urls: [] });
    // cùng MỘT lượt: hai ảnh chụp kho đồ (10 rồi 25, mới hơn) rồi đổi tab Tổng quan -> Kho đồ; chunk chưa nạp nên mọi lời gọi xếp hàng
    // màn Hoàng Tuyền ở [A2] đã đóng mọi bảng (như khi gục thật): mở lại bảng Tông môn cho bước này
    await T.ev(
      `window.__ui.toggleSectModal(true); window.__ui.onSectVault({ vault: ${VAULT(10)} }); window.__ui.onSectVault({ vault: ${VAULT(25)} }); window.__ui.switchSectTab("overview"); window.__ui.switchSectTab("vault"); 1`,
    );
    await T.waitFor(
      `document.querySelectorAll("#sect-vault-grid button").length >= 40`,
      "lưới kho đồ dựng đủ sau khi chunk về",
    );
    const slot0 = String(
      await T.ev(
        `(document.querySelector("#sect-vault-grid button .slot-qty")?.textContent ?? "") + "|" + (document.querySelector("#sect-vault-grid button .slot-name")?.textContent ?? "")`,
      ),
    );
    // 25 bị kẹp theo xếp chồng tối đa (20): chỉ ảnh chụp MỚI cho ra 20; ảnh chụp cũ cho ra 10
    check(
      "ô đầu của kho hiện ảnh chụp MỚI NHẤT (không phải bản cũ x10 đứng sau)",
      slot0.startsWith("20|"),
      slot0,
    );
    check(
      "getSectVault() trả ảnh chụp mới nhất",
      (await T.ev(`window.__ui.getSectVault()?.slots[0]?.qty === 20`)) === true,
    );
    // chunk `ui-panels` (Phím tắt, Hoàng Tuyền) chưa nạp: từ #2576 hai tab Tông môn nằm ở chunk RIÊNG nên các bước trên không kéo nó về; mở bảng Phím tắt một lần và chờ hiện (đường chờ chunk)
    await T.ev(`window.__ui.toggleKeysModal(true); 1`);
    await T.waitFor(keysShown, "bảng Phím tắt hiện sau khi chunk ui-panels về");
    await T.ev(`window.__ui.toggleKeysModal(false); 1`);
    // chunk đã nạp: mở / đóng bảng Phím tắt ĐỒNG BỘ (cùng một lượt chạy, không qua microtask)
    const syncOpen = String(
      await T.ev(
        `(() => { window.__ui.toggleKeysModal(true); const shown = document.getElementById("keys-modal").hidden === false; const open = window.__ui.isKeysModalOpen(); window.__ui.toggleKeysModal(false); return JSON.stringify({ shown, open, closed: document.getElementById("keys-modal").hidden, open2: window.__ui.isKeysModalOpen() }); })()`,
      ),
    );
    const so = JSON.parse(syncOpen) as {
      shown: boolean;
      open: boolean;
      closed: boolean;
      open2: boolean;
    };
    check(
      "chunk đã nạp: mở bảng Phím tắt hiện NGAY trong cùng lượt (đồng bộ)",
      so.shown && so.open,
      syncOpen,
    );
    check("đóng xong ẩn NGAY và cờ ý định tắt", so.closed && !so.open2, syncOpen);
    check(
      "bảng Phím tắt có đủ dòng phím",
      (await T.ev(
        `(() => { window.__ui.toggleKeysModal(true); const n = document.querySelectorAll("#keys-list .keys-row").length; window.__ui.toggleKeysModal(false); return n >= 15; })()`,
      )) === true,
    );
    // mở rồi đóng ngay rồi đợi một khoảng: không được hiện lại (phủ định: không có điều kiện để chờ, nên chỉ chờ ngắn sau khi chunk đã nạp)
    await T.ev(`window.__ui.toggleKeysModal(true); window.__ui.toggleKeysModal(false); 1`);
    await sleep(300);
    check(
      "mở rồi đóng ngay: bảng KHÔNG hiện lại, cờ ý định tắt",
      (await T.ev(`${keysHidden} && ${intent} === false`)) === true,
    );

    // màn Hoàng Tuyền: chunk đã nạp (do bước trên) nên vẽ ĐỒNG BỘ; chạy cả đường chờ ở lần đầu (chunk vừa về)
    await T.ev(`window.__debugLimbo(); 1`);
    await T.waitFor(
      `document.getElementById("limbo-sum-kills")?.textContent === "68 quái · 1 trùm"`,
      "nội dung Hoàng Tuyền được vẽ sau khi chunk về",
    );
    check(
      "Hoàng Tuyền (đường chờ chunk): focus ở KHUNG màn, KHÔNG ở nút nào (người vừa gục còn nhấn Cách / Enter không được bấm nhầm nút) và phím thế giới bị giữ",
      (await T.ev(
        `document.activeElement && document.activeElement.id === "limbo-overlay" && window.__ui.isKeyboardCaptured() === true`,
      )) === true,
      String(
        await T.ev(
          `document.activeElement && (document.activeElement.id || document.activeElement.tagName)`,
        ),
      ),
    );
    check(
      "Hoàng Tuyền có danh sách đá, xuất thân, chiêu khắc (di vật chỉ hiện món có trong túi nên không đếm)",
      (await T.ev(
        `["limbo-stone-list", "limbo-origin-list", "limbo-engrave-list"].every((id) => (document.getElementById(id)?.children.length ?? 0) > 0)`,
      )) === true,
      String(
        await T.ev(
          `["limbo-stone-list", "limbo-origin-list", "limbo-engrave-list"].map((id) => id + "=" + (document.getElementById(id)?.children.length ?? -1)).join(" ")`,
        ),
      ),
    );
    const limboSync = String(
      await T.ev(
        `(() => { window.__ui.hideLimbo(); window.__debugLimbo(); const drawn = document.getElementById("limbo-sum-kills").textContent === "68 quái · 1 trùm" && document.activeElement && document.activeElement.id === "limbo-overlay"; const open = window.__ui.isLimboOpen(); window.__ui.hideLimbo(); return JSON.stringify({ drawn, open, closed: document.getElementById("limbo-overlay").hidden, open2: window.__ui.isLimboOpen() }); })()`,
      ),
    );
    const lb = JSON.parse(limboSync) as {
      drawn: boolean;
      open: boolean;
      closed: boolean;
      open2: boolean;
    };
    check(
      "chunk đã nạp: mở Hoàng Tuyền vẽ nội dung NGAY trong cùng lượt (đồng bộ) và focus ở khung màn",
      lb.drawn && lb.open,
      limboSync,
    );
    check("đóng xong ẩn NGAY và isLimboOpen() sai", lb.closed && !lb.open2, limboSync);

    out("[C] không còn tông môn: dọn sạch");
    await T.ev(`window.__ui.onSect({ sect: null }); 1`);
    await T.waitFor(`window.__ui.getSectVault() === null`, "kho đồ bị bỏ khi không còn tông môn");
    check(
      "0 lỗi trang chưa bắt",
      (await T.ev(`window.__pageErrors`)) === 0,
      String(await T.ev(`window.__pageErrors`)),
    );
    void keysShown;
  } catch (e) {
    fatal = e instanceof Error ? e.message : String(e);
  } finally {
    tab?.close();
    killChrome(chrome);
    await gameServer.gracefullyShutdown(false).catch(() => {});
    httpServer.close();
    await sleep(600);
    await removeTmpDirs(dataDir, chromeDir);
  }
  if (fatal || failures.length) {
    out(`\n❌ E2E NẠP LƯỜI THẤT BẠI: ${fatal ?? `${failures.length} kiểm đỏ`}`);
    for (const f of failures) out(`   - ${f}`);
    process.exit(1);
  }
  out("\n🎉 E2E THẬT NẠP LƯỜI PASS 100%!");
  process.exit(0);
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
