/* global console, process, Buffer */
// Kiểm HUD Vô Nhai Uyên (T5 lát 2, #2056) trong Chrome thật: tháp dùng CHUNG khung `#dungeon-hud` của bí cảnh, `towerState` đi ĐÚNG đường tin nhắn của cảnh (`room.emit` của phòng giả).
//   Máy tính (chuột 1280x720): tiêu đề "Tầng 7 / 40", mục tiêu còn / tổng, thanh tiến độ, hệ + tên tầng, dòng phụ, đội, nhãn "Rời Tháp";
//     Rời -> xác nhận -> gửi `towerLeave` (KHÔNG `dungeonLeave`); `cleared` + `canNext` -> nút "Lên tầng kế" -> gửi `towerNext`; `cleared` không `canNext` -> không có nút;
//     `failed` -> không Rời / không Lên tầng kế; tin hỏng bị bỏ (HUD giữ nguyên); rời tháp (`hideDungeonHud`) trả khung về dạng bí cảnh (nhãn, câu xác nhận, dòng phụ, nút) và bí cảnh sau đó gửi `dungeonLeave`.
//   Điện thoại (390x844 và 320x568, chạm thật qua CDP): thu gọn mà đang `cleared` + `canNext` thì nút Lên tầng kế VẪN hiện và chạm được, dòng phụ / đội / nút Rời ẩn, bảng nằm gọn trong màn.
//   npm run e2e:thap-hud -w server   (hoặc: node client/scripts/check-thap-hud.mjs [--url <client đang chạy sẵn, tuỳ chọn>] [--shots <thư mục ảnh>] [--slow-frame <ms>])
//   Phục vụ `client/dist` bằng máy chủ tĩnh của chính script (`dist-url.mjs`): chạy `npm run build -w client` trước (hoặc truyền --url).
import fs from "node:fs";
import path from "node:path";
import WebSocket from "ws";
import { resolveDistUrl } from "./dist-url.mjs";
import { launchChrome } from "./chrome-launch.mjs";
import { waitUntilTrue } from "./chrome-wait.mjs";
import { slowFrameMs, slowFrameSource } from "./slow-frame.mjs";

const argOf = (name, dflt) => {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : dflt;
};
const BASE_URL = await resolveDistUrl(argOf("--url", ""));
const SHOTS = argOf("--shots", "");
const MOUSE_FLAGS = [
  "--blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4",
];
const DUNGEON_STATE = {
  phase: "running",
  deadlineInMs: 600000,
  mobsLeft: 7,
  boss: { hp: 15000, maxHp: 20000 },
  members: [{ name: "Cong Thu 1", alive: true }],
};
let failures = 0;
const check = (ok, msg) => {
  console.log(`  ${ok ? "✓" : "✗"} ${msg}`);
  if (!ok) failures++;
};
let launched = null;
try {
  launched = await launchChrome({ name: "thap-hud", extraArgs: MOUSE_FLAGS });
  const ws = new WebSocket(launched.page.webSocketDebuggerUrl);
  await new Promise((res, rej) => {
    ws.onopen = res;
    ws.onerror = rej;
  });
  let nextId = 1;
  const pending = new Map();
  let pageErrors = 0;
  ws.onmessage = (e) => {
    const msg = JSON.parse(e.data);
    if (msg.method === "Runtime.exceptionThrown") pageErrors++;
    if (msg.id && pending.has(msg.id)) {
      pending.get(msg.id)(msg);
      pending.delete(msg.id);
    }
  };
  const send = (method, params = {}) =>
    new Promise((resolve) => {
      const id = nextId++;
      pending.set(id, resolve);
      ws.send(JSON.stringify({ id, method, params }));
    });
  const evalJs = async (expression) => {
    const r = await send("Runtime.evaluate", {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails));
    return r.result?.result?.value;
  };
  const J = async (js) => JSON.parse(await evalJs(`JSON.stringify(${js})`));
  /** Chờ `n` khung hình ĐÃ VẼ trong trang (không phải thời gian tường: runner khung chậm / `--slow-frame` vẫn đủ n khung). */
  const frames = (n) =>
    evalJs(
      `new Promise((r) => { let k = ${n}; const f = () => (--k <= 0 ? r(1) : requestAnimationFrame(f)); requestAnimationFrame(f); })`,
    );
  await send("Runtime.enable");
  await send("Page.enable");
  // Gói đã build có service worker: bỏ qua để mọi lượt chạy đều nạp từ mạng như nhau (không phụ thuộc lúc nó kịp cài)
  await send("Network.enable");
  await send("Network.setBypassServiceWorker", { bypass: true });
  await send("Page.addScriptToEvaluateOnNewDocument", {
    source:
      "try{localStorage.setItem('tg_newbie_guide_dismissed','1');localStorage.setItem('tg_quality','high');if(!sessionStorage.getItem('thud_init')){localStorage.removeItem('tg_dhud_open');sessionStorage.setItem('thud_init','1')}}catch(e){}" +
      slowFrameSource(slowFrameMs()),
  });
  const load = async (resetPref) => {
    await evalJs(
      `window.__isOldPage = true; try { ${resetPref ? "sessionStorage.removeItem('thud_init'); localStorage.removeItem('tg_dhud_open');" : ""} } catch (e) { /* about:blank */ } 0`,
    );
    await send("Page.navigate", { url: `${BASE_URL}/?skills=mock&n=4&realm=4&debug=1` });
    const ready = await waitUntilTrue(
      () =>
        evalJs(
          "Boolean(!window.__isOldPage && window.__ui && window.__scene && window.__scene.me && window.__scene.me() && window.__mockTower)",
        ),
      60000,
      300,
    );
    if (!ready) throw new Error("cảnh mock không sẵn sàng sau 60 s");
    const settled = await waitUntilTrue(
      () =>
        evalJs(
          `document.fonts.status === "loaded" && Boolean(document.documentElement.dataset.input)`,
        ),
      30000,
      100,
    );
    if (!settled) throw new Error("phông chưa tải xong / thiếu data-input sau 30 s");
    // Ghi lại mọi tin cảnh GỬI đi (phòng giả chỉ ghi nhật ký khi DEV)
    await evalJs(
      "window.__sent = []; { const r = window.__scene.room; const orig = r.send; r.send = (t, d) => { window.__sent.push([t, d]); return orig && orig.call(r, t, d); }; } 0",
    );
  };
  /** Bơm `towerState` mẫu qua `room.emit` cho tới khi HUD hiện thật (Vite lạnh có thể nạp lại trang giữa chừng). */
  const showTower = async (name) => {
    const ok = await waitUntilTrue(
      async () => {
        try {
          return await evalJs(
            `(() => { window.__mockTower.show(${JSON.stringify(name)}); const h = document.getElementById('dungeon-hud'); return document.body.classList.contains('in-tower') && !h.hidden && h.getBoundingClientRect().height > 0; })()`,
          );
        } catch {
          return false;
        }
      },
      30000,
      300,
    );
    if (!ok) throw new Error(`HUD tháp không hiện sau 30 s (${name})`);
    await frames(3);
  };
  const probe = () =>
    J(`(() => {
      const vis = (e) => { if (!e || e.hidden) return false; const st = getComputedStyle(e); if (st.display === 'none' || st.visibility === 'hidden') return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
      const rect = (id) => { const e = document.getElementById(id); if (!e || !vis(e)) return null; const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; };
      const txt = (id) => { const e = document.getElementById(id); return e ? e.textContent.trim() : null; };
      const hud = document.getElementById('dungeon-hud');
      return {
        vw: innerWidth, vh: innerHeight, hud: rect('dungeon-hud'), inTower: document.body.classList.contains('in-tower'),
        title: txt('dhud-map-name'), phase: txt('dhud-phase'), phaseClass: document.getElementById('dhud-phase').className,
        goal: txt('dhud-mobs'), bossName: txt('dhud-boss-name'), bossText: txt('dhud-boss-text'),
        bossFill: document.getElementById('dhud-boss-fill').style.width, bossVisible: vis(document.getElementById('dhud-boss-wrap')),
        timer: txt('dhud-timer'),
        extra: vis(document.getElementById('dhud-extra')) ? [...document.getElementById('dhud-extra').children].map((c) => c.textContent.trim()) : null,
        members: vis(document.getElementById('dhud-members')) ? [...document.getElementById('dhud-members').children].map((c) => c.textContent.trim() + (c.classList.contains('dead') ? '|dead' : '')) : null,
        next: rect('dhud-btn-next'), nextText: txt('dhud-btn-next'),
        leave: rect('dhud-btn-leave'), leaveLabel: txt('dhud-leave-label'),
        confirm: rect('dhud-leave-confirm'), confirmLabel: txt('dhud-confirm-label'),
        collapsed: hud.classList.contains('collapsed'),
        sent: window.__sent.map((s) => s[0]),
      };
    })()`);
  const click = async (id) => {
    const c = await J(
      `(() => { const b = document.getElementById(${JSON.stringify(id)}); b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`,
    );
    await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: c.x, y: c.y });
    await send("Input.dispatchMouseEvent", {
      type: "mousePressed",
      x: c.x,
      y: c.y,
      button: "left",
      clickCount: 1,
    });
    await send("Input.dispatchMouseEvent", {
      type: "mouseReleased",
      x: c.x,
      y: c.y,
      button: "left",
      clickCount: 1,
    });
    await frames(3);
  };
  const tap = async (id) => {
    const c = await J(
      `(() => { const b = document.getElementById(${JSON.stringify(id)}); b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`,
    );
    await send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ x: c.x, y: c.y }],
    });
    await send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await frames(5);
  };
  const shot = async (name) => {
    if (!SHOTS) return;
    const png = await send("Page.captureScreenshot", { format: "png" });
    fs.mkdirSync(SHOTS, { recursive: true });
    fs.writeFileSync(path.join(SHOTS, name), Buffer.from(png.result.data, "base64"));
  };

  // ---------------- Máy tính ----------------
  console.log("\n--- máy tính 1280x720 (chuột) ---");
  await send("Emulation.setDeviceMetricsOverride", {
    width: 1280,
    height: 720,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await send("Emulation.setTouchEmulationEnabled", { enabled: false });
  await load(true);
  await showTower("fighting");
  let p = await probe();
  check(p.inTower, "body có lớp in-tower");
  check(p.title === "Tầng 7 / 40", `tiêu đề "Tầng 7 / 40" (${p.title})`);
  check(p.goal === "Hạ Tinh anh: còn 2 / 5", `mục tiêu còn / tổng (${p.goal})`);
  check(
    p.phase === "Đang chiến đấu" && p.phaseClass.includes("warn"),
    `pha "Đang chiến đấu" tông warn (${p.phase} / ${p.phaseClass})`,
  );
  check(
    p.bossVisible && p.bossFill === "60%" && p.bossText === "60%",
    `thanh tiến độ 60 % (${p.bossFill} / ${p.bossText})`,
  );
  check(/Hệ Kim$/.test(p.bossName ?? ""), `tên tầng + hệ (${p.bossName})`);
  check(/^0[23]:\d\d$/.test(p.timer ?? ""), `đồng hồ MM:SS quanh 03:20 (${p.timer})`);
  check(
    JSON.stringify(p.extra) ===
      JSON.stringify([
        "Lần mở này: 3 / 10 tầng",
        "Kỷ lục: tầng 12",
        "Hôm nay còn 7 / 10 tầng có thưởng.",
      ]),
    `dòng phụ lần mở + kỷ lục + lượt thưởng còn lại của ngày (${JSON.stringify(p.extra)})`,
  );
  check(
    JSON.stringify(p.members) ===
      JSON.stringify(["● Tô Vân Hạc", "● Hạ Thanh Linh", "✕ Mạc Khinh Trần (Đã gục)|dead"]),
    `đội: 2 còn đứng + 1 gục (${JSON.stringify(p.members)})`,
  );
  check(p.next === null, "đang đánh: KHÔNG có nút Lên tầng kế");
  check(Boolean(p.leave) && p.leaveLabel === "Rời Tháp", `nút "Rời Tháp" (${p.leaveLabel})`);
  check(Boolean(p.hud) && p.hud.y >= 0 && p.hud.y + p.hud.h <= p.vh, "bảng nằm gọn trong màn");
  await shot("thap-fighting.png");

  // đồng hồ tự đếm giữa hai tin (chờ THEO ĐIỀU KIỆN, không ngủ cố định: máy tải nặng làm bộ hẹn giờ trễ)
  const t0 = p.timer;
  const ticked = await waitUntilTrue(
    () =>
      evalJs(`document.getElementById('dhud-timer').textContent.trim() !== ${JSON.stringify(t0)}`),
    20000,
    200,
  );
  p = await probe();
  check(ticked && p.timer !== t0, `đồng hồ tự đếm giữa hai tin (${t0} -> ${p.timer})`);

  // Rời: xác nhận rồi gửi towerLeave
  await click("dhud-btn-leave");
  p = await probe();
  check(Boolean(p.confirm) && !p.leave, "bấm Rời -> hộp xác nhận, nút Rời ẩn");
  check(
    (p.confirmLabel ?? "").includes("Vô Nhai Uyên"),
    `câu xác nhận nhắc Vô Nhai Uyên (${p.confirmLabel})`,
  );
  await click("dhud-btn-leave-no");
  p = await probe();
  check(
    !p.confirm && Boolean(p.leave) && p.sent.length === 0,
    "Ở lại -> nút Rời hiện lại, CHƯA gửi gì",
  );
  await click("dhud-btn-leave");
  await click("dhud-btn-leave-yes");
  p = await probe();
  check(
    JSON.stringify(p.sent) === JSON.stringify(["towerLeave"]),
    `xác nhận rời gửi đúng MỘT tin towerLeave, không dungeonLeave (${JSON.stringify(p.sent)})`,
  );

  // Qua tầng, đội trưởng: có nút Lên tầng kế
  await evalJs("window.__sent.length = 0; 0");
  await showTower("cleared");
  p = await probe();
  check(
    p.phase.startsWith("Qua tầng") && p.phaseClass.includes("good"),
    `pha qua tầng tông good (${p.phase})`,
  );
  check(
    p.goal === "Đã hạ đủ mục tiêu" && p.bossFill === "100%",
    `mục tiêu đã đủ, thanh đầy (${p.goal} / ${p.bossFill})`,
  );
  check(Boolean(p.next) && p.nextText === "Lên tầng kế", `có nút "Lên tầng kế" (${p.nextText})`);
  check(
    (p.extra ?? []).at(-1) === "Đã nhận thưởng · hôm nay còn 6 / 10.",
    `dòng thưởng ở cuối: đã nhận + số lượt còn lại (${JSON.stringify(p.extra)})`,
  );
  await shot("thap-cleared.png");
  await click("dhud-btn-next");
  p = await probe();
  check(
    JSON.stringify(p.sent) === JSON.stringify(["towerNext"]),
    `bấm Lên tầng kế gửi towerNext (${JSON.stringify(p.sent)})`,
  );

  // Qua tầng nhưng KHÔNG phải đội trưởng
  await evalJs(
    "window.__mockTower.raw({ ...JSON.parse(JSON.stringify({ floor: 7, name: 'x', element: 'kim', kind: 'tinh_anh', phase: 'cleared', goalRole: 'tinh_anh', goalLeft: 0, goalTotal: 5, deadlineInMs: 20000, runFloors: 3, best: 12, rewarded: false, rewardsLeft: 7, canNext: false, members: [] })) }); 0",
  );
  await frames(3);
  p = await probe();
  check(p.next === null, "qua tầng mà canNext = false -> KHÔNG có nút Lên tầng kế");
  check(
    (p.extra ?? []).at(-1) === "Không có thưởng: chưa mở tới tầng này hoặc chưa ra đòn.",
    `còn lượt ngày mà không thưởng: nói đúng lý do (${JSON.stringify(p.extra)})`,
  );
  // hết lượt ngày (rewardsLeft = 0): lý do khác hẳn
  await evalJs(
    "window.__mockTower.raw({ floor: 7, name: 'x', element: 'kim', kind: 'tinh_anh', phase: 'cleared', goalRole: 'tinh_anh', goalLeft: 0, goalTotal: 5, deadlineInMs: 20000, runFloors: 3, best: 12, rewarded: false, rewardsLeft: 0, canNext: false, members: [] }); 0",
  );
  await frames(3);
  p = await probe();
  check(
    (p.extra ?? []).at(-1) === "Hôm nay đã đủ 10 tầng tính thưởng.",
    `hết lượt ngày: nói đúng lý do (${JSON.stringify(p.extra)})`,
  );
  check(Boolean(p.leave), "vẫn có nút Rời");

  // Thua
  await showTower("failed");
  p = await probe();
  check(
    p.phaseClass.includes("bad") && p.next === null && p.leave === null,
    `thua: tông bad, không Rời, không Lên tầng kế (${p.phase})`,
  );
  await shot("thap-failed.png");

  // Tin hỏng bị bỏ: HUD giữ nguyên bản thua
  const before = await probe();
  for (const bad of [
    "null",
    "'x'",
    "{ floor: 999 }",
    "{ floor: 7, phase: 'constructor' }",
    "[]",
    "{ ...{ floor: 7 }, element: 'lua' }",
  ])
    await evalJs(`window.__mockTower.raw(${bad}); 0`);
  await frames(3);
  p = await probe();
  check(
    p.title === before.title &&
      p.phase === before.phase &&
      p.goal === before.goal &&
      pageErrors === 0,
    `6 tin hỏng bị bỏ, HUD giữ nguyên, 0 lỗi trang (lỗi: ${pageErrors})`,
  );

  // Gục trong tháp (không mất kiếp): lớp phủ + toast bằng chữ của THÁP, mất quyền Lên tầng kế / Rời trong lúc bị đưa ra, tin kế tiếp của máy chủ không làm chúng hiện lại
  const homeMap = await evalJs("window.__scene.map.def.id");
  await evalJs("window.__ui.hideDungeonHud(); 0");
  check(
    (await evalJs("window.__ui.isTowerActive()")) === false,
    "rời tháp: isTowerActive() = false",
  );
  await showTower("cleared");
  check(
    (await evalJs("window.__ui.isTowerActive()")) === true,
    "đang ở tháp: isTowerActive() = true",
  );
  await evalJs(`window.__ui.setCurrentMapId(${JSON.stringify("bi_canh_linh_hu")}); 0`);
  p = await probe();
  check(p.title === "Tầng 7 / 40", `vào bản đồ bí cảnh KHÔNG ghi đè tiêu đề tháp (${p.title})`);
  await evalJs(`window.__scene.room.emit("dungeonFallen", { exitInMs: 3000, rewardsLeft: 7 }); 0`);
  // chờ ĐIỀU KIỆN (lớp phủ gục đã mang chữ của tháp), không chờ thời gian cố định
  await waitUntilTrue(
    () =>
      evalJs(
        "(() => { const d = document.getElementById('death'); return !d.hidden && document.getElementById('death-t').textContent.includes('Vô Nhai Uyên'); })()",
      ),
    15000,
    100,
  );
  p = await probe();
  const death = await J(
    "({ hidden: document.getElementById('death').hidden, text: document.getElementById('death-t').textContent })",
  );
  check(
    !death.hidden &&
      death.text.includes("Vô Nhai Uyên") &&
      death.text.includes("7/10") &&
      !death.text.includes("bí cảnh"),
    `lớp phủ gục nói chữ của tháp (${death.text})`,
  );
  check(p.next === null && p.leave === null, "gục: không còn nút Lên tầng kế / Rời");
  check(
    JSON.stringify(p.members) === JSON.stringify(["✕ Đã gục, đang được đưa ra...|dead"]),
    `gục: đội báo đang được đưa ra (${JSON.stringify(p.members)})`,
  );
  await showTower("cleared");
  p = await probe();
  check(
    p.next === null && p.leave === null,
    "tin towerState kế tiếp KHÔNG làm nút hiện lại khi đang bị đưa ra",
  );
  check(
    JSON.stringify(p.members) === JSON.stringify(["✕ Đã gục, đang được đưa ra...|dead"]),
    `tin towerState kế tiếp KHÔNG ghi đè dòng đội đang báo gục (${JSON.stringify(p.members)})`,
  );
  await evalJs(`window.__ui.setCurrentMapId(${JSON.stringify(homeMap)}); 0`);
  await frames(3);
  const toast = await evalJs(
    "[...document.querySelectorAll('#toast p')].map((e) => e.textContent).join(' | ')",
  );
  check(
    toast.includes("khỏi Vô Nhai Uyên") &&
      toast.includes("7/10") &&
      !toast.includes("mất một lượt"),
    `ra khỏi phòng: toast của tháp, không "mất một lượt" (${toast})`,
  );
  check(
    (await evalJs("window.__ui.isTowerActive()")) === false,
    "ra khỏi phòng: isTowerActive() = false",
  );

  // Rời tháp: khung về dạng bí cảnh, bí cảnh sau đó gửi dungeonLeave (đang `cleared` + `canNext` để nút Lên tầng kế phải thật sự bị ẩn bởi `hideDungeonHud`)
  await showTower("cleared");
  check(Boolean((await probe()).next), "trước khi rời: nút Lên tầng kế đang hiện");
  await evalJs("window.__ui.hideDungeonHud(); 0");
  await evalJs(
    "window.__sent.length = 0; window.__ui.onDungeonState(" +
      JSON.stringify(DUNGEON_STATE) +
      "); 0",
  );
  await frames(3);
  p = await probe();
  check(!p.inTower, "rời tháp: bỏ lớp in-tower");
  check(p.leaveLabel === "Rời Bí Cảnh", `nhãn trở lại "Rời Bí Cảnh" (${p.leaveLabel})`);
  check(p.extra === null && p.next === null, "dòng phụ và nút Lên tầng kế của tháp đã ẩn");
  check(p.goal === "Yêu thú hộ vệ còn lại: 7", `dòng số yêu thú của bí cảnh (${p.goal})`);
  await click("dhud-btn-leave");
  p = await probe();
  check(
    p.confirmLabel === "Xác nhận rời bí cảnh về Lạc Hà?",
    `câu xác nhận của bí cảnh (${p.confirmLabel})`,
  );
  await click("dhud-btn-leave-yes");
  p = await probe();
  check(
    JSON.stringify(p.sent) === JSON.stringify(["dungeonLeave"]),
    `bí cảnh gửi dungeonLeave (${JSON.stringify(p.sent)})`,
  );
  check(pageErrors === 0, `0 lỗi trang (${pageErrors})`);

  // ---------------- Điện thoại ----------------
  for (const [w, h] of [
    [390, 844],
    [320, 568],
    [844, 390],
    [568, 320],
  ]) {
    console.log(`\n--- điện thoại ${w}x${h} (chạm) ---`);
    await send("Emulation.setDeviceMetricsOverride", {
      width: w,
      height: h,
      deviceScaleFactor: 2,
      mobile: true,
    });
    await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
    await load(true);
    await showTower("cleared");
    p = await probe();
    check(Boolean(p.hud) && !p.collapsed, "mặc định MỞ");
    check(
      Boolean(p.next) && p.next.h >= 44 && p.next.w >= 44,
      `nút Lên tầng kế >= 44 px khi mở (${p.next ? `${Math.round(p.next.w)}x${Math.round(p.next.h)}` : "không hiện"})`,
    );
    check(
      p.hud.y + p.hud.h <= h + 0.5,
      `bảng mở nằm gọn trong màn (đáy ${Math.round(p.hud.y + p.hud.h)} <= ${h})`,
    );
    await shot(`thap-${w}x${h}-mo.png`);
    await tap("dhud-btn-toggle");
    p = await probe();
    check(p.collapsed, "chạm thật -> thu gọn");
    check(Boolean(p.next), "thu gọn mà `cleared` + `canNext`: nút Lên tầng kế VẪN hiện");
    check(
      p.extra === null && p.members === null && p.leave === null,
      "thu gọn: ẩn dòng phụ, đội, nút Rời",
    );
    check(
      Boolean(p.hud) && p.hud.y + p.hud.h <= h + 0.5,
      `thu gọn nằm gọn trong màn (đáy ${Math.round(p.hud.y + p.hud.h)} <= ${h})`,
    );
    await shot(`thap-${w}x${h}-thu.png`);
    await evalJs("window.__sent.length = 0; 0");
    await tap("dhud-btn-next");
    p = await probe();
    check(
      JSON.stringify(p.sent) === JSON.stringify(["towerNext"]),
      `chạm thật vào nút khi thu gọn gửi towerNext (${JSON.stringify(p.sent)})`,
    );
    await showTower("fighting");
    p = await probe();
    check(p.collapsed && p.next === null, "thu gọn, đang đánh: không còn nút Lên tầng kế");
  }
  check(pageErrors === 0, `0 lỗi trang tổng cộng (${pageErrors})`);
  console.log(failures === 0 ? "\nXANH" : `\nĐỎ: ${failures} ca`);
} catch (err) {
  console.error("LỖI:", err?.message ?? err);
  failures++;
} finally {
  if (launched) await launched.close();
}
process.exit(failures === 0 ? 0 : 1);
