// E2E THẬT "BA LỰA CHỌN CUỐI" của truyện (chương 10, #1703 lát 10-E; `shared/src/final-choice.ts`, `docs/THIET_KE_LUA_CHON_CUOI.md`): server Colyseus thật (trong tiến trình, thư mục dữ liệu tạm,
// KHÔNG cổng 2567) + Chrome headless + client đã build + PHÍM THẬT. Kịch bản `client/scripts/check-final-choice.mjs` (máy chủ GIẢ) đã kiểm hộp ở client; ca này nối nốt CẢ CHUỖI máy chủ -> mạng -> DOM:
//  1. Nhân vật Độ Kiếp Trung kỳ ở Bến Cuối (Thiên Môn Hạ), nhiệm vụ cuối chương 10 `thien_mon_ha_chan_tuong` đã làm xong hai trận trùm, còn bước nói chuyện với Lão Đò: CHƯA có nút "Cánh cửa", chưa hộp.
//  2. Nói chuyện + trả nhiệm vụ cho Lão Đò (F, phím số): máy chủ gửi `finalChoiceState { canChoose: true }`, nút HUD hiện, hộp lựa chọn CHƯA bật lúc hộp thoại NPC còn mở, rồi TỰ MỞ sau khi Esc đóng hộp thoại.
//  3. Esc đóng hộp KHÔNG chọn: máy chủ không ghi gì (chân linh chưa có `finalChoice`), nút HUD còn; bấm nút HUD mở lại.
//  4. Bấm "Mở ra": máy chủ ghi `finalChoice` + bộ đếm + danh hiệu (thành tựu `fc_mo_ra`) trong MỘT lần ghi, tệp chân linh trên đĩa có `finalChoice`; hộp đóng, nút HUD ẩn; toast xác nhận.
//  5. Nói chuyện lại với Lão Đò: dòng ĐẦU của hộp thoại là câu phản ứng theo lựa chọn `mo_ra` (`FINAL_CHOICE_NPC_LINES`).
//  6. Gửi thẳng tin `finalChoice` lần hai trong cùng kiếp (client không còn nút): máy chủ TỪ CHỐI (toast), lựa chọn vẫn `mo_ra`, hộp không bật lại.
// Mỗi bước kiểm KHÔNG có lỗi / cảnh báo console (kể cả "onMessage() not registered"). Chờ theo điều kiện (không `sleep` cố định, trừ nhịp cho DOM vẽ sau phím).
// Chạy: `npm run build -w client && npm run e2e:lua-chon-cuoi-that -w server` (cần google-chrome).
import { execSync, type ChildProcess } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync } from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import { Server, matchMaker } from "colyseus";
import { WebSocketTransport } from "@colyseus/ws-transport";
import {
  ITEM_BY_ID,
  countItem,
  FINAL_CHOICE_DEFS,
  FINAL_CHOICE_MSG,
  FINAL_CHOICE_NPC_LINES,
  FINAL_CHOICE_QUEST_ID,
  HEARTBEAT_MSG,
  NPC_BY_ID,
  QUEST_BY_ID,
  THIEN_MON_HA_ID,
} from "@tien-gioi/shared";
import { Tab, sleep, listenWithRetry, removeTmpDirs, killChrome, shown } from "./e2e-kit";
import { launchChrome } from "./e2e-chrome";
import { freePort } from "../src/test-port.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, "../..");
const clientDist = path.resolve(repoRoot, "client/dist");
const pickPort = () => 40000 + Math.floor(Math.random() * 2000);
let PORT = pickPort();
const out = (m: string) => console.log(m);

/** Phím thật qua CDP (nhấn rồi nhả). */
interface Key {
  key: string;
  code: string;
  vk: number;
  text?: string;
}
const ENTER: Key = { key: "Enter", code: "Enter", vk: 13, text: "\r" };
const ESC: Key = { key: "Escape", code: "Escape", vk: 27 };
const F_KEY: Key = { key: "f", code: "KeyF", vk: 70, text: "f" };
const digit = (n: number): Key => ({
  key: String(n),
  code: `Digit${n}`,
  vk: 48 + n,
  text: String(n),
});
async function press(tab: Tab, k: Key) {
  const base = {
    key: k.key,
    code: k.code,
    windowsVirtualKeyCode: k.vk,
    nativeVirtualKeyCode: k.vk,
  };
  await tab.send("Input.dispatchKeyEvent", {
    ...base,
    type: k.text ? "keyDown" : "rawKeyDown",
    ...(k.text ? { text: k.text, unmodifiedText: k.text } : {}),
  });
  await tab.send("Input.dispatchKeyEvent", { ...base, type: "keyUp" });
  await sleep(150); // cho DOM vẽ lại
}

const GIVER = "lao_do_ben_cuoi";
const CHOICE = "mo_ra" as const;

async function main() {
  const CDP = await freePort();
  PORT = await freePort();
  out("=== E2E THẬT ba lựa chọn cuối: server Colyseus thật + Chrome headless + phím thật ===");
  if (!existsSync(path.join(clientDist, "index.html"))) {
    execSync("npm run build -w client", { cwd: repoRoot, stdio: "inherit" });
  }
  const dataDir = mkdtempSync(path.join(os.tmpdir(), "tien-gioi-e2e-lcc-data-"));
  const chromeDir = mkdtempSync(path.join(os.tmpdir(), "tien-gioi-e2e-lcc-chrome-"));
  process.env.DATA_DIR = dataDir;
  // `store.ts` đọc DATA_DIR LÚC NẠP MODULE: nạp SAU khi đặt biến môi trường
  const { defineRooms, WorldRoom } = await import("../src/rooms/WorldRoom.js");
  WorldRoom.achievements = true; // M9.5: cấp thành tựu + danh hiệu (mặc định TẮT ở máy chủ cho tới khi phát hành); danh hiệu của lựa chọn đi qua đường này
  const { savePlayer, hashSecret } = await import("../src/store.js");
  const { sendQuests } = await import("../src/systems/quests.js");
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
  const SECRET = "e2e_secret_lua_chon_cuoi_1111111";
  const NAME = "Lua Chon Cuoi";

  /** Chờ `fn()` trả giá trị thật (trạng thái máy chủ) trong `ms`. */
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
      await sleep(100);
    }
    throw new Error(`Hết thời gian chờ (${ms} ms): ${label}`);
  };

  try {
    // NHÂN VẬT Độ Kiếp Trung kỳ ở Thiên Môn Hạ (nhiệm vụ cuối chương 10 cần `minRealm` {9, 2})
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
        `localStorage.setItem("tg_newbie_guide_dismissed", "1"); localStorage.setItem("tien-gioi:name", ${JSON.stringify(NAME)});` +
        ` localStorage.setItem("tien-gioi:secret", ${JSON.stringify(SECRET)});`,
    });
    await T.send("Page.navigate", { url: `http://127.0.0.1:${PORT}/?debug=1` });
    await T.waitFor(
      `typeof window.__switchAuthView === 'function' && !!document.getElementById('login-form')`,
      "form đăng nhập",
    );
    await ev(
      `const inp = document.getElementById('login-name'); if (inp) inp.value = ${JSON.stringify(NAME)}; document.getElementById('login-form').requestSubmit(); 1`,
    );
    // vào `world` thì bị đẩy sang phòng Thiên Môn Hạ (JOIN_WRONG_MAP): chờ tới khi cảnh đã ở đúng bản đồ
    await T.waitFor(
      `!document.getElementById('ui')?.hidden && !!window.__scene?.room && window.__scene.map?.def?.id === ${JSON.stringify(THIEN_MON_HA_ID)}`,
      "vào game ở Thiên Môn Hạ",
      30000,
    );

    const sid = (await ev(`window.__scene.room.sessionId`)) as string;
    const roomId = (await ev(`window.__scene.room.roomId`)) as string;
    const room = matchMaker.getLocalRoomById(roomId) as any;
    must(!!room?.world, "lấy được World của phòng Thiên Môn Hạ qua matchMaker");
    const world = room.world as import("../src/world.js").World;
    const me = world.state.players.get(sid)!;
    const ctrl = world.ctrl.get(sid)!;
    must(me.realm === 9 && me.tier === 2, "nhân vật Độ Kiếp Trung kỳ");

    const noErrors = (when: string) =>
      must(T.errors.length === 0, `lỗi console ${when}: ${JSON.stringify(T.errors)}`);
    /** Rào chắn thứ tự: pong về nghĩa là MỌI tin client gửi trước đó đã được máy chủ xử lý xong. */
    const barrier = () =>
      ev(
        `new Promise((resolve) => { const r = window.__scene.room;
          const off = r.onMessage(${JSON.stringify(HEARTBEAT_MSG.pong)}, () => { off?.(); resolve(1); });
          r.send(${JSON.stringify(HEARTBEAT_MSG.ping)}, { t: Date.now() }); })`,
      );
    const hud = () => ev(`!document.getElementById('btn-final-choice').hidden`) as Promise<boolean>;
    const boxOpen = () => ev(`!!(${shown("final-choice-modal")})`) as Promise<boolean>;
    const dialogOpen = () => ev(`!!(${shown("dialog-modal")})`) as Promise<boolean>;
    /** Ghi lại mọi dòng toast mới (kể cả đã tắt) để kiểm chữ báo của máy chủ. */
    await ev(`(() => {
      window.__toasts = [];
      new MutationObserver(() => {
        for (const el of document.getElementById('toast').querySelectorAll('*')) {
          const t = (el.textContent || '').trim();
          if (t && !window.__toasts.includes(t)) window.__toasts.push(t);
        }
      }).observe(document.getElementById('toast'), { childList: true, subtree: true, characterData: true });
      return 1; })()`);
    const toasts = () =>
      ev(`JSON.stringify(window.__toasts)`).then((v) => JSON.parse(String(v)) as string[]);

    /** Dời nhân vật (máy chủ và dự đoán của client) tới cạnh NPC rồi chờ nút Nói chuyện hiện */
    const goToNpc = async (npcId: string) => {
      const npc = NPC_BY_ID[npcId];
      me.x = npc.x;
      me.y = npc.y + 20;
      syncPublicPos(me);
      ctrl.lastHitAt = 0;
      await ev(
        `(() => { const s = window.__scene; s.predX = ${Math.round(npc.x)}; s.predY = ${Math.round(npc.y + 20)}; return 1; })()`,
      );
      await T.waitFor(
        `window.__scene.closestNpcId === ${JSON.stringify(npcId)} && !document.getElementById('btn-talk').hidden`,
        `đứng cạnh ${npcId}`,
      );
    };
    const dlgOptions = () =>
      ev(
        `JSON.stringify([...document.querySelectorAll('#dlg-options .dlg-opt-btn')].map((b) => b.textContent))`,
      ).then((v) => JSON.parse(String(v)) as string[]);
    /** F mở hộp thoại, Enter tua chữ, rồi chờ các dòng lựa chọn; trả nhãn các lựa chọn */
    const openTalk = async (npcId: string) => {
      await goToNpc(npcId);
      await press(T, F_KEY);
      await T.waitFor(`${shown("dialog-modal")}`, `hộp thoại ${npcId} mở bằng F`);
      await press(T, ENTER);
      await T.waitFor(
        `document.querySelectorAll('#dlg-options .dlg-opt-btn').length > 0`,
        "lựa chọn hội thoại hiện sau khi tua chữ",
      );
      return dlgOptions();
    };
    const chooseKey = async (labels: string[], part: string) => {
      const i = labels.findIndex((l) => l.includes(part));
      must(i >= 0, `thiếu lựa chọn "${part}" trong ${JSON.stringify(labels)}`);
      await press(T, digit(i + 1));
    };
    const closeDialog = async () => {
      if (await dialogOpen()) {
        await press(T, ESC);
        await T.waitFor(`!(${shown("dialog-modal")})`, "Esc đóng hộp thoại");
      }
    };

    // ---------------------------------------------------------------------------------------------------------------
    out("\n--- 1. Chưa trả nhiệm vụ cuối: không nút HUD, không hộp ---");
    const def = QUEST_BY_ID[FINAL_CHOICE_QUEST_ID];
    must(!!def && def.giver === GIVER, `nhiệm vụ cuối do ${GIVER} giao`);
    // hai trận trùm đã xong (bước 0, 1): còn bước nói chuyện với Lão Đò (bước 2)
    ctrl.quests.active = [{ id: FINAL_CHOICE_QUEST_ID, step: 2, count: 0 }];
    sendQuests(world, sid);
    await barrier();
    must(!(await hud()) && !(await boxOpen()), "chưa trả: không nút 'Cánh cửa', không hộp");
    must(ctrl.soul.finalChoice === undefined, "chân linh chưa có lựa chọn");
    ok("nhiệm vụ cuối còn dở: không nút HUD, không hộp, chân linh trống");
    noErrors("ở bước 1");

    // ---------------------------------------------------------------------------------------------------------------
    out("\n--- 2. Trả nhiệm vụ cho Lão Đò: nút HUD hiện, hộp chờ hộp thoại đóng rồi TỰ MỞ ---");
    const opts = await openTalk(GIVER);
    await chooseKey(opts, `Trả nhiệm vụ: ${def.title}`);
    await until(
      () => ctrl.quests.done.includes(FINAL_CHOICE_QUEST_ID),
      "máy chủ ghi xong nhiệm vụ cuối",
    );
    await T.waitFor(
      `!document.getElementById('btn-final-choice').hidden`,
      "nút HUD 'Cánh cửa' hiện",
    );
    // lời trả nhiệm vụ còn đang hiện: hộp lựa chọn KHÔNG chen lên
    const dialogStillOpen = await dialogOpen();
    if (dialogStillOpen) {
      must(!(await boxOpen()), "hộp thoại lời trả còn mở: hộp lựa chọn CHƯA bật");
      await closeDialog();
    }
    await T.waitFor(
      `${shown("final-choice-modal")}`,
      "hộp lựa chọn tự mở sau khi đóng hộp thoại",
      8000,
    );
    must(
      ctrl.soul.finalChoice === undefined && (await hud()),
      "hộp đã mở nhưng chưa ghi gì; nút HUD còn",
    );
    const names = JSON.parse(
      String(
        await ev(
          `JSON.stringify([...document.querySelectorAll('#final-choice-list .fc-label')].map((e) => e.textContent))`,
        ),
      ),
    ) as string[];
    must(
      JSON.stringify(names) ===
        JSON.stringify(Object.values(FINAL_CHOICE_DEFS).map((d) => d.label)),
      `ba nút đúng thứ tự: ${names.join(" / ")}`,
    );
    ok("trả nhiệm vụ: nút HUD hiện, hộp tự mở (sau khi đóng lời trả), ba nút đúng");
    noErrors("ở bước 2");

    // ---------------------------------------------------------------------------------------------------------------
    out("\n--- 3. Esc đóng hộp KHÔNG chọn: máy chủ không ghi gì, nút HUD còn, bấm nút mở lại ---");
    await press(T, ESC);
    await T.waitFor(`!(${shown("final-choice-modal")})`, "Esc đóng hộp lựa chọn");
    await barrier();
    must(
      ctrl.soul.finalChoice === undefined,
      "đóng hộp không chọn: chân linh vẫn chưa có lựa chọn",
    );
    must(await hud(), "nút HUD còn sau khi đóng hộp");
    await ev(`document.getElementById('btn-final-choice').click(); 1`);
    await T.waitFor(`${shown("final-choice-modal")}`, "nút HUD mở lại hộp");
    ok("Esc đóng không ghi gì, nút HUD mở lại hộp");
    noErrors("ở bước 3");

    // ---------------------------------------------------------------------------------------------------------------
    out(
      `\n--- 4. Bấm "${FINAL_CHOICE_DEFS[CHOICE].label}": ghi chân linh + danh hiệu, hộp đóng, nút ẩn ---`,
    );
    await ev(
      `document.querySelector('#final-choice-list button.fc-choice[data-choice=${JSON.stringify(CHOICE)}]').click(); 1`,
    );
    await until(
      () => ctrl.soul.finalChoice?.choice === CHOICE,
      "máy chủ ghi lựa chọn vào chân linh",
    );
    const fc = ctrl.soul.finalChoice!;
    must(
      fc.kiep === ctrl.soul.kiep && fc.at.length > 0,
      `lựa chọn ghi kèm kiếp (${fc.kiep}) và thời điểm`,
    );
    must(
      (ctrl.soul.social?.counters?.[FINAL_CHOICE_DEFS[CHOICE].counter] ?? 0) >= 1,
      `bộ đếm ${FINAL_CHOICE_DEFS[CHOICE].counter} = 1`,
    );
    must(
      !!ctrl.soul.social?.ach?.[FINAL_CHOICE_DEFS[CHOICE].achievementId],
      `thành tựu ${FINAL_CHOICE_DEFS[CHOICE].achievementId} đã cấp (danh hiệu ${FINAL_CHOICE_DEFS[CHOICE].titleId})`,
    );
    await T.waitFor(
      `!(${shown("final-choice-modal")}) && document.getElementById('btn-final-choice').hidden`,
      "chọn xong: hộp đóng, nút HUD ẩn",
    );
    await T.waitFor(
      `window.__toasts.some((t) => t.includes('Lựa chọn của ngươi đã được ghi lại'))`,
      "toast xác nhận",
    );
    // vật phẩm kỷ niệm (#1753): trao ĐÚNG MỘT cái vào túi, báo bằng toast; lưu ngay ra tệp nhân vật
    const keepsakeId = FINAL_CHOICE_DEFS[CHOICE].keepsakeId;
    const keepsakeName = ITEM_BY_ID[keepsakeId].name;
    must(
      countItem(ctrl.inv, keepsakeId) === 1,
      `túi có đúng 1 ${keepsakeId} sau lần chọn đầu (có ${countItem(ctrl.inv, keepsakeId)})`,
    );
    await T.waitFor(
      `window.__toasts.some((t) => t.includes(${JSON.stringify(`Nhận được: ${keepsakeName}`)}))`,
      "toast nhận vật phẩm kỷ niệm",
    );
    // hồ sơ nhân vật nằm ở gốc DATA_DIR (`store.ts` `fileFor`), chân linh ở `souls/`
    await until(
      () =>
        readdirSync(dataDir)
          .filter((f) => f.endsWith(".json"))
          .map((f) => JSON.parse(readFileSync(path.join(dataDir, f), "utf8")))
          .find((pl) => (pl?.inventory ?? []).some((sl: any) => sl?.itemId === keepsakeId)),
      "tệp nhân vật trên đĩa đã có vật phẩm kỷ niệm (lưu ngay sau khi trao)",
    );
    // tệp chân linh trên đĩa có `finalChoice` (ghi nguyên tử, không chỉ ở bộ nhớ)
    const soulDir = path.join(dataDir, "souls");
    const onDisk = await until(
      () =>
        existsSync(soulDir) &&
        readdirSync(soulDir)
          .filter((f) => f.endsWith(".json"))
          .map((f) => JSON.parse(readFileSync(path.join(soulDir, f), "utf8")))
          .find((s) => s?.finalChoice?.choice === CHOICE),
      "tệp chân linh trên đĩa có finalChoice",
    );
    must(onDisk.finalChoice.kiep === fc.kiep, "tệp chân linh ghi đúng kiếp");
    ok(
      `đã chọn ${CHOICE}: chân linh + bộ đếm + thành tựu + tệp trên đĩa; hộp đóng, nút HUD ẩn, có toast`,
    );
    noErrors("ở bước 4");

    // ---------------------------------------------------------------------------------------------------------------
    out("\n--- 5. Nói chuyện lại với Lão Đò: dòng đầu là câu phản ứng theo lựa chọn ---");
    await openTalk(GIVER);
    const expectLine = FINAL_CHOICE_NPC_LINES[GIVER][CHOICE];
    const firstText = String(await ev(`document.getElementById('dlg-text').textContent`));
    must(
      firstText.startsWith(expectLine),
      `dòng đầu của hộp thoại là câu phản ứng: "${firstText.slice(0, 80)}..."`,
    );
    await closeDialog();
    ok("hộp thoại mở bằng câu phản ứng của lựa chọn đã chọn");
    noErrors("ở bước 5");

    // ---------------------------------------------------------------------------------------------------------------
    out(
      "\n--- 6. Gửi thẳng finalChoice lần hai trong cùng kiếp: máy chủ từ chối, hộp không bật lại ---",
    );
    await ev(
      `window.__scene.room.send(${JSON.stringify(FINAL_CHOICE_MSG.choose)}, { choice: "phong_tiep" }); 1`,
    );
    await barrier();
    await T.waitFor(
      `window.__toasts.some((t) => t.includes('Kiếp này ngươi đã chọn rồi'))`,
      "toast từ chối",
    );
    must(ctrl.soul.finalChoice?.choice === CHOICE, "lựa chọn vẫn là mo_ra (không bị ghi đè)");
    must(
      countItem(ctrl.inv, keepsakeId) === 1,
      `bị từ chối: không trao thêm vật phẩm kỷ niệm (có ${countItem(ctrl.inv, keepsakeId)})`,
    );
    must(!(await boxOpen()) && !(await hud()), "bị từ chối: hộp không bật lại, nút HUD vẫn ẩn");
    ok("lần chọn thứ hai trong kiếp bị máy chủ từ chối, không ghi đè");
    must((await toasts()).length > 0, "có toast");
    noErrors("ở bước 6");
  } catch (err) {
    failed = err instanceof Error ? err.message : String(err);
    console.error(`\n✗ THẤT BẠI: ${failed}`);
    if (tab?.errors.length) console.error(`  lỗi console: ${JSON.stringify(tab.errors)}`);
    if (tab?.consoleTail.length)
      console.error(`  đuôi console: ${JSON.stringify(tab.consoleTail.slice(-8))}`);
    if (tab) {
      const diag = await tab
        .ev(
          `JSON.stringify({ ui: !document.getElementById('ui')?.hidden, room: window.__scene?.room?.name ?? null, map: window.__scene?.map?.def?.id ?? null, err: document.getElementById('login-error')?.textContent ?? '' })`,
        )
        .catch(() => "?");
      console.error(`  trạng thái trang: ${String(diag)}`);
    }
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
  out("\n=== E2E BA LỰA CHỌN CUỐI ĐẠT ===");
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
