/* global console, process, setTimeout, Buffer */
// Kiểm nút THU GỌN của HUD Bí cảnh trên điện thoại (B, chơi thử người mới 06/12: bảng 218 x 288 px = 19 % màn 390 x 844, 34 % màn 320 x 568 che màn chơi giữa trận).
// Chrome thật, giả lập CHẠM (390x844 và 320x568, DPR 2) + chạm thật qua CDP (`Input.dispatchTouchEvent`) vào nút; HUD dựng bằng `window.__ui.onDungeonState` (cảnh `?skills=mock`).
//   Điện thoại: mặc định THU GỌN (#4001), chạm -> mở (nút >= 40 px); chạm -> thu gọn (cao <= 55 % bảng mở, còn thanh máu trùm + đồng hồ + số yêu thú, ẩn đồng đội / nút Rời), `aria-expanded`, lưu `tg_dhud_open=0`;
//   tải lại vẫn thu gọn; chạm lại -> mở; đang chờ xác nhận rời thì hộp xác nhận vẫn hiện dù thu gọn.
//   Máy tính (chuột 1280x720): KHÔNG có nút, và lựa chọn "thu gọn" lưu từ điện thoại không làm bảng mất nội dung.
//   node client/scripts/check-dhud-thu-gon.mjs [--url <client đang chạy sẵn, tuỳ chọn>] [--shots <thư mục ảnh>]
import fs from "node:fs";
import path from "node:path";
import WebSocket from "ws";
import { resolveClientUrl } from "./client-url.mjs";
import { launchChrome } from "./chrome-launch.mjs";
import { waitUntilTrue } from "./chrome-wait.mjs";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const argOf = (name, dflt) => {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : dflt;
};
const BASE_URL = await resolveClientUrl(argOf("--url", ""));
const SHOTS = argOf("--shots", "");
const MOUSE_FLAGS = [
  "--blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4",
];
const STATE = {
  phase: "running",
  deadlineInMs: 600000,
  mobsLeft: 7,
  boss: { hp: 15000, maxHp: 20000 },
  members: [
    { name: "Cong Thu 1", alive: true },
    { name: "Dao Huu Hai", alive: true },
    { name: "Nguyet Ha", alive: false },
  ],
};
let failures = 0;
const check = (ok, msg) => {
  console.log(`  ${ok ? "✓" : "✗"} ${msg}`);
  if (!ok) failures++;
};
let launched = null;
try {
  launched = await launchChrome({ name: "dhud-thu-gon", extraArgs: MOUSE_FLAGS });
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
  await send("Runtime.enable");
  await send("Page.enable");
  await send("Page.addScriptToEvaluateOnNewDocument", {
    source:
      "try{localStorage.setItem('tg_newbie_guide_dismissed','1');localStorage.setItem('tg_quality','high');if(!sessionStorage.getItem('dhud_init')){localStorage.removeItem('tg_dhud_open');sessionStorage.setItem('dhud_init','1')}}catch(e){}",
  });
  const load = async (reset) => {
    await evalJs(
      `window.__isOldPage = true; try { ${reset ? "sessionStorage.removeItem('dhud_init'); localStorage.removeItem('tg_dhud_open');" : ""} } catch (e) { /* about:blank chưa có kho lưu */ } 0`,
    );
    await send("Page.navigate", { url: `${BASE_URL}/?skills=mock&n=4&realm=4&debug=1` });
    const ready = await waitUntilTrue(
      () =>
        evalJs(
          "Boolean(!window.__isOldPage && window.__ui && window.__scene && window.__scene.me && window.__scene.me())",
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
    // Vite lạnh có thể nạp lại trang sau lần nạp đầu (tối ưu phụ thuộc): bơm trạng thái bí cảnh LẶP LẠI tới khi bảng hiện thật
    const shown = await waitUntilTrue(
      async () => {
        try {
          return await evalJs(
            `(() => { if (!window.__ui) return false; window.__ui.onDungeonState(${JSON.stringify(STATE)}); const h = document.getElementById('dungeon-hud'); return Boolean(h) && !h.hidden && h.getBoundingClientRect().height > 0; })()`,
          );
        } catch {
          return false; // trang đang nạp lại giữa chừng
        }
      },
      30000,
      400,
    );
    if (!shown) throw new Error("HUD Bí cảnh không hiện sau 30 s");
    await sleep(300);
  };
  const probe = () =>
    J(`(() => {
      const vis = (e) => { if (!e || e.hidden) return false; const st = getComputedStyle(e); if (st.display === 'none' || st.visibility === 'hidden') return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
      const rect = (id) => { const e = document.getElementById(id); if (!e || !vis(e)) return null; const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; };
      const hud = document.getElementById('dungeon-hud');
      const tg = document.getElementById('dhud-btn-toggle');
      const bar = document.querySelector('.dhud-boss-bar');
      return {
        input: document.documentElement.dataset.input, vw: innerWidth, vh: innerHeight,
        hud: rect('dungeon-hud'), hudScrollH: hud.scrollHeight, toggle: vis(tg) ? rect('dhud-btn-toggle') : null,
        collapsedClass: hud.classList.contains('collapsed'), expanded: tg ? tg.getAttribute('aria-expanded') : null,
        timer: rect('dhud-timer'), mobs: rect('dhud-mobs'), bossBar: vis(bar) ? bar.getBoundingClientRect().height : 0,
        bossHead: vis(document.querySelector('.dhud-boss-head')), members: vis(document.getElementById('dhud-members')),
        leave: rect('dhud-btn-leave'), confirm: rect('dhud-leave-confirm'),
        pref: localStorage.getItem('tg_dhud_open'),
      };
    })()`);
  const tap = async (id) => {
    const c = await J(
      `(() => { const b = document.getElementById(${JSON.stringify(id)}).getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; })()`,
    );
    await send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ x: c.x, y: c.y }],
    });
    await send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await sleep(350);
  };
  const shot = async (name) => {
    if (!SHOTS) return;
    const png = await send("Page.captureScreenshot", { format: "png" });
    fs.mkdirSync(SHOTS, { recursive: true });
    fs.writeFileSync(path.join(SHOTS, name), Buffer.from(png.result.data, "base64"));
  };

  // Dòng báo (`#toast p`) phải nằm TRÊN bảng (B 06/12, Dev I thấy ở ?dungeon=fallen): ở điện thoại dọc bảng chiếm cột trái đúng chỗ dòng báo hiện (16 % chiều cao) và có z-index CAO HƠN `#toast`,
  // nên che tới 60-70 % điểm trên các dòng "Túi đồ đã đầy" / lỗi / thưởng. Đo bằng `elementFromPoint` tại các điểm của dòng báo nằm TRONG hộp bảng: không điểm nào được rơi vào bảng. `#toast` có `pointer-events: none` (elementFromPoint bỏ qua nó dù nằm trên) nên BẬT `auto` lúc đo rồi trả lại.
  const toastHiddenByHud = (hudId) =>
    J(`(() => {
      const box = document.getElementById('toast'); box.innerHTML = ''; box.style.pointerEvents = 'auto';
      for (const t of [{ text: 'Túi đồ đã đầy, không nhặt được', tone: 'bad' }, { text: 'Hộ đạo: cộng 15% xác suất đột phá lần kế trong 15 phút', tone: 'good' }, { text: 'Đã nhận nhiệm vụ: Diệt Hôi Lang', tone: 'info' }]) window.__ui.toast(t);
      const hr = document.getElementById(${JSON.stringify(hudId)}).getBoundingClientRect();
      let overlap = 0, hidden = 0;
      for (const p of document.querySelectorAll('#toast p')) {
        const b = p.getBoundingClientRect();
        for (let fx = 0.05; fx <= 0.96; fx += 0.1) for (let fy = 0.3; fy <= 0.71; fy += 0.2) {
          const x = b.x + b.width * fx, y = b.y + b.height * fy;
          if (x < hr.left || x > hr.right || y < hr.top || y > hr.bottom) continue;
          overlap++; const el = document.elementFromPoint(x, y); if (!(el && box.contains(el))) hidden++;
        }
      }
      box.innerHTML = ''; box.style.pointerEvents = '';
      return { overlap, hidden };
    })()`);
  // Click ma (B 06/12; hộp giải tán tông môn từng dính, #1933): nút kích hoạt mở hộp ở `pointerdown` rồi ẨN, hộp THẾ CHỖ ngay dưới ngón, và `click` của cú chạm đó rơi vào phần tử vừa hiện.
  // Hai nút xác nhận phải nằm HẲN dưới đáy nút kích hoạt (không chồng lên vùng nó vừa chiếm): đo ở điện thoại thật thấy khoảng cách chỉ 3-5 px NHỜ nhãn hộp xuống hai dòng, nhãn một dòng là hết an toàn.
  const gapBelowTrigger = (hudId, triggerId, confirmId, yesId, noId) =>
    J(`(() => {
      const hud = document.getElementById(${JSON.stringify(hudId)}); hud.scrollTop = 0;
      const trigger = document.getElementById(${JSON.stringify(triggerId)}); const box = document.getElementById(${JSON.stringify(confirmId)});
      const wasHidden = box.hidden; box.hidden = true; trigger.hidden = false;
      const t = trigger.getBoundingClientRect();
      trigger.hidden = true; box.hidden = false;
      const y = document.getElementById(${JSON.stringify(yesId)}).getBoundingClientRect(); const n = document.getElementById(${JSON.stringify(noId)}).getBoundingClientRect();
      const out = { triggerBottom: t.bottom, yesTop: y.top, noTop: n.top, labelLines: Math.round(document.querySelector('#' + ${JSON.stringify(confirmId)} + ' > span').getBoundingClientRect().height) };
      box.hidden = wasHidden; trigger.hidden = !wasHidden;
      return out;
    })()`);
  const FRAMES = JSON.parse(argOf("--frames", "[[390,844],[320,568],[844,390],[568,320]]"));
  for (const [w, h] of FRAMES) {
    console.log(`\n--- điện thoại ${w}x${h} (chạm) ---`);
    await send("Emulation.setDeviceMetricsOverride", {
      width: w,
      height: h,
      deviceScaleFactor: 2,
      mobile: true,
    });
    await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
    await load(true);
    const first = await probe();
    check(first.input === "touch", `data-input = touch (${first.input})`);
    check(
      Boolean(first.hud) && first.collapsedClass && first.expanded === "false",
      "mặc định THU GỌN (#4001: bảng mở che trùm)",
    );
    check(first.pref === null, `chưa lưu lựa chọn (pref = ${first.pref})`);
    await tap("dhud-btn-toggle");
    const open = await probe();
    check(!open.collapsedClass && open.pref === "1", "chạm -> mở");
    check(
      Boolean(open.toggle) && open.toggle.w >= 39.5 && open.toggle.h >= 39.5,
      `có nút thu gọn >= 40 px (${open.toggle ? `${Math.round(open.toggle.w)}x${Math.round(open.toggle.h)}` : "không hiện"})`,
    );
    check(open.expanded === "true", `aria-expanded = true (${open.expanded})`);
    check(
      Boolean(open.leave) && open.members && open.bossHead,
      "mở: có nút Rời, đồng đội, tên trùm",
    );
    // click ma: hai nút xác nhận không chồng lên vùng nút "Rời Bí Cảnh" mà hộp thế chỗ
    const gapD = await gapBelowTrigger(
      "dungeon-hud",
      "dhud-btn-leave",
      "dhud-leave-confirm",
      "dhud-btn-leave-yes",
      "dhud-btn-leave-no",
    );
    check(
      gapD.yesTop >= gapD.triggerBottom - 0.5 && gapD.noTop >= gapD.triggerBottom - 0.5,
      `hộp rời bí cảnh: nút xác nhận nằm DƯỚI nút Rời, không chồng (khoảng cách ${Math.round(Math.min(gapD.yesTop, gapD.noTop) - gapD.triggerBottom)} px, nhãn cao ${gapD.labelLines} px)`,
    );
    const tOpen = await toastHiddenByHud("dungeon-hud");
    check(
      tOpen.hidden === 0,
      `bảng MỞ: dòng báo nằm TRÊN bảng (${tOpen.overlap} điểm mẫu của dòng báo chồng lên hộp bảng, ${tOpen.hidden} bị bảng che)`,
    );
    check(
      open.toggle &&
        open.toggle.x >= open.hud.x &&
        open.toggle.x + open.toggle.w <= open.hud.x + open.hud.w + 0.5,
      "nút nằm TRONG bảng (không tràn ngang)",
    );
    // bảng MỞ phải nằm gọn trong màn; điện thoại NẰM NGANG thấp hơn bảng thì bảng tự cuộn và nút Rời Bí Cảnh cuộn tới được (trước đây tràn dưới màn, nút Rời ngoài tầm với)
    check(
      open.hud.y + open.hud.h <= h + 0.5,
      `bảng mở nằm gọn trong màn (y ${Math.round(open.hud.y)} .. ${Math.round(open.hud.y + open.hud.h)} / cao màn ${h})`,
    );
    const reach = await J(`(() => {
      const hud = document.getElementById('dungeon-hud'); const btn = document.getElementById('dhud-btn-leave');
      hud.scrollTop = hud.scrollHeight; const b = btn.getBoundingClientRect(); const r = hud.getBoundingClientRect();
      const out = { scrolls: hud.scrollHeight > hud.clientHeight + 1, top: b.top, bottom: b.bottom, hudTop: r.top, hudBottom: r.bottom, vh: innerHeight };
      hud.scrollTop = 0; return out;
    })()`);
    check(
      reach.bottom <= reach.vh + 0.5 &&
        reach.bottom <= reach.hudBottom + 0.5 &&
        reach.top >= reach.hudTop - 0.5,
      `nút Rời Bí Cảnh tới được (cuộn trong bảng: ${reach.scrolls ? "có" : "không cần"}; đáy nút ${Math.round(reach.bottom)} <= ${Math.round(Math.min(reach.vh, reach.hudBottom))})`,
    );
    await shot(`dhud-${w}x${h}-mo.png`);

    await tap("dhud-btn-toggle");
    const shut = await probe();
    check(
      shut.collapsedClass && shut.expanded === "false",
      "chạm thật -> thu gọn, aria-expanded = false",
    );
    check(shut.pref === "0", `lưu lựa chọn tg_dhud_open = 0 (${shut.pref})`);
    check(
      shut.hud.h <= open.hudScrollH * 0.55,
      `thu gọn cao ${Math.round(shut.hud.h)} px <= 55 % của ${Math.round(open.hudScrollH)} px (nội dung bảng mở) (còn ${Math.round(((100 * shut.hud.w * shut.hud.h) / (w * h)) * 10) / 10} % màn, trước đây ${Math.round((1000 * 218 * 288) / (w * h)) / 10} %)`,
    );
    check(
      shut.hud.y + shut.hud.h <= h + 0.5,
      `thu gọn nằm gọn trong màn (đáy ${Math.round(shut.hud.y + shut.hud.h)} <= ${h})`,
    );
    check(Boolean(shut.timer) && Boolean(shut.mobs), "giữ đồng hồ + số yêu thú");
    check(shut.bossBar > 0, `giữ thanh máu trùm (cao ${Math.round(shut.bossBar)} px)`);
    check(
      !shut.leave && !shut.members && !shut.bossHead,
      "ẩn nút Rời, đồng đội, dòng tên / số máu trùm",
    );
    check(Boolean(shut.toggle), "nút thu gọn vẫn còn để mở lại");
    const tShut = await toastHiddenByHud("dungeon-hud");
    check(
      tShut.hidden === 0,
      `bảng THU GỌN: dòng báo nằm TRÊN bảng (${tShut.overlap} điểm mẫu chồng, ${tShut.hidden} bị bảng che)`,
    );
    await shot(`dhud-${w}x${h}-thu.png`);

    // có trùm (#4001): thanh trùm không chồng lên bảng đã thu gọn, máu trùm chỉ hiện một nơi
    const trum = await evalJs(`(async () => {
      const sc = window.__scene, $ = (id) => document.getElementById(id);
      sc.state.monsters.set("trum-thu", { kind: "mang", x: sc.predX + 80, y: sc.predY, hp: 64, maxHp: 100, angle: 0, fx: 0, elite: 0 });
      for (let i = 0; i < 100 && $("boss-bar").hidden; i++) await new Promise((r) => setTimeout(r, 50));
      const a = $("boss-bar").getBoundingClientRect(), b = $("dungeon-hud").getBoundingClientRect();
      const ra = { hien: a.height > 0, chong: a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom, khung: $("dhud-boss-wrap").getBoundingClientRect().height, tren: a.top, day: b.bottom };
      sc.state.monsters.delete("trum-thu");
      for (let i = 0; i < 100 && !$("boss-bar").hidden; i++) await new Promise((r) => setTimeout(r, 50));
      return ra;
    })()`);
    check(
      trum.hien && !trum.chong,
      `có trùm: thanh trùm (đỉnh ${Math.round(trum.tren)}) không chồng bảng thu gọn (đáy ${Math.round(trum.day)})`,
    );
    check(trum.hien && trum.khung === 0, "có trùm: bảng bí cảnh bỏ khung trùm trùng lặp");

    // màn gục (#4001): bảng bí cảnh cất đi để không che câu báo, hết màn gục thì hiện lại
    const guc = await evalJs(`(() => {
      const thay = () => getComputedStyle(document.getElementById("dungeon-hud")).visibility;
      window.__ui.death(3, "Ngươi đã gục!");
      const luc = thay();
      window.__ui.death(null);
      return { luc, sau: thay() };
    })()`);
    check(
      guc.luc === "hidden" && guc.sau === "visible",
      "màn gục: bảng bí cảnh cất đi, xong thì hiện lại",
    );

    // đang chờ xác nhận rời (phím R / bàn phím vật lý): hộp xác nhận vẫn hiện dù thu gọn
    await evalJs(
      "document.getElementById('dhud-btn-leave').hidden = true; document.getElementById('dhud-leave-confirm').hidden = false; 0",
    );
    await sleep(150);
    const conf = await probe();
    check(Boolean(conf.confirm), "thu gọn mà đang chờ xác nhận rời -> hộp xác nhận VẪN hiện");
    await evalJs(
      "document.getElementById('dhud-leave-confirm').hidden = true; document.getElementById('dhud-btn-leave').hidden = false; 0",
    );

    await load(false); // tải lại, KHÔNG xoá lựa chọn
    const again = await probe();
    check(again.collapsedClass && again.pref === "0", "tải lại vẫn thu gọn (lựa chọn được nhớ)");

    await tap("dhud-btn-toggle");
    const back = await probe();
    check(
      !back.collapsedClass && back.pref === "1" && Boolean(back.leave) && back.members,
      "chạm lại -> mở đủ, lưu tg_dhud_open = 1",
    );
  }

  console.log("\n--- máy tính 1280x720 (chuột) ---");
  await send("Emulation.setDeviceMetricsOverride", {
    width: 1280,
    height: 720,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await send("Emulation.setTouchEmulationEnabled", { enabled: false });
  await load(true);
  await evalJs("localStorage.setItem('tg_dhud_open', '0'); 0"); // lựa chọn lưu từ điện thoại
  await load(false);
  const desk = await probe();
  check(desk.input === "mouse", `data-input = mouse (${desk.input})`);
  check(desk.toggle === null, "máy tính KHÔNG có nút thu gọn");
  check(
    Boolean(desk.leave) && desk.members && desk.bossHead,
    "máy tính: bảng vẫn đủ nội dung dù lựa chọn lưu là thu gọn (collapsed chỉ có hiệu lực ở bố cục điện thoại)",
  );

  check(pageErrors === 0, `không có lỗi JS trên trang (${pageErrors})`);
  ws.close();
} catch (err) {
  console.error(err);
  failures++;
} finally {
  if (launched) await launched.close();
}
console.log(failures === 0 ? "\nTẤT CẢ ĐẠT" : `\n${failures} LỖI`);
process.exit(failures === 0 ? 0 : 1);
