/* global console, process, setTimeout */
// Kiểm "click ma" của các hộp TỰ ẨN ở `pointerdown` (lời mời đội / tông môn / quyết đấu / bí cảnh: Nhận, Từ chối) bằng CÚ CHẠM THẬT (CDP `Input.dispatchTouchEvent`), không phải `.click()` giả
// (B, rà click ma 07/12; tiếp việc của `check-sect-confirm-touch.mjs`).
// Lỗi cũ: nút `bindTap` chạy ở `pointerdown` và ẩn hộp NGAY; `click` do trình duyệt tạo sau khi nhả ngón (chạm: gửi tới phần tử dưới ngón LÚC NHẢ) rơi xuống nút HUD nằm dưới hộp.
// Đo ở main: 320x568 Từ chối lời mời đội mở BẢN ĐỒ (`#minimap`), 844x390 Từ chối lời mời bí cảnh mở bảng CHIÊU THỨC (`#btn-skills`); các ca khác rơi vào vùng cần điều khiển / khung vẽ.
// Nay `hide-ghost-click.ts` nuốt đúng MỘT click của cú chạm đã ẩn nút ở pha bắt của `window`.
// Mỗi (khung x hộp x nút x thời gian giữ ngón 60 / 700 ms): chạm nút -> hộp ẩn, hành động chạy ĐÚNG MỘT lần (tin gửi đi), KHÔNG click nào tới được trang (bộ ghi click ở `document` pha bắt đứng SAU bộ nuốt
// của `window`), KHÔNG bảng nào mở oan; đối chứng chống nuốt quá tay: ngay sau đó chạm một nút HUD khác BẰNG CÚ CHẠM THẬT (Túi đồ, hoặc Menu ở điện thoại) thì nó PHẢI ăn.
// Chrome thật (Vite của cây này, không cần máy chủ, `?dungeon=mock&debug=1&map=am_suong`), lời mời dựng bằng `window.__ui.on*Invite*`, tin gửi đi bắt ở `__scene.room.send`.
// CHIA ĐÔI cho nightly (A quyết ở #1977, 07/12: một lượt ~300 s ở runner, sát trần): `--part a` = hộp đội + tông môn, `--part b` = quyết đấu + bí cảnh (`e2e:hide-ghost-click-a` / `-b`);
// không cờ = chạy CẢ HAI nửa (dùng tay). Mỗi hộp thuộc ĐÚNG MỘT nửa: thêm ca mới vào `CASES` mà quên gán nửa thì kịch bản NÉM LỖI ngay lúc khởi động (không lặng lẽ rơi khỏi nightly).
//   node client/scripts/check-hide-ghost-click.mjs [--part a|b] [--url <client đang chạy sẵn, tuỳ chọn>] [--frames '[[568,320]]']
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
const FRAMES = JSON.parse(argOf("--frames", "[[390,844],[320,568],[844,390],[568,320]]"));
const HOLDS = [60, 700]; // ms giữ ngón: chạm nhanh và nhấn giữ lâu (click tới SAU cửa sổ thời gian cố định)
const PART = argOf("--part", "");
// hộp -> nửa; hai nửa gần bằng nhau (4 ca mỗi nửa) để mỗi nửa ~150 s ở runner CI
const PART_OF_BOX = {
  "party-invite-box": "a",
  "sect-invite-box": "a",
  "duel-invite-box": "b",
  "dungeon-invite-box": "b",
};
if (PART !== "" && PART !== "a" && PART !== "b")
  throw new Error(`--part chỉ nhận a hoặc b (nhận: ${PART})`);
// `sent`: số tin gửi đi mong đợi (null = hộp này không gửi tin trong cảnh giả, chỉ kiểm hộp ẩn)
const MSG = { from: "Mộc Thanh", ttlMs: 30000 };
const CASES = [
  {
    k: "đội: Nhận lời",
    box: "party-invite-box",
    btn: "pib-btn-accept",
    sent: 1,
    show: `onPartyInvited(${JSON.stringify(MSG)})`,
  },
  {
    k: "đội: Từ chối",
    box: "party-invite-box",
    btn: "pib-btn-decline",
    sent: 1,
    show: `onPartyInvited(${JSON.stringify(MSG)})`,
  },
  {
    k: "tông môn: Nhận lời",
    box: "sect-invite-box",
    btn: "sib-btn-accept",
    sent: 1,
    show: `onSectInvited(${JSON.stringify({ ...MSG, sect: "Thanh Vân", tag: "TV" })})`,
  },
  {
    k: "tông môn: Từ chối",
    box: "sect-invite-box",
    btn: "sib-btn-decline",
    sent: 1,
    show: `onSectInvited(${JSON.stringify({ ...MSG, sect: "Thanh Vân", tag: "TV" })})`,
  },
  {
    k: "quyết đấu: Nhận lời",
    box: "duel-invite-box",
    btn: "duib-btn-accept",
    sent: 1,
    show: `onDuelInvited(${JSON.stringify(MSG)})`,
  },
  {
    k: "quyết đấu: Từ chối",
    box: "duel-invite-box",
    btn: "duib-btn-decline",
    sent: 1,
    show: `onDuelInvited(${JSON.stringify(MSG)})`,
  },
  {
    k: "bí cảnh: Vào",
    box: "dungeon-invite-box",
    btn: "dib-btn-enter",
    sent: null,
    show: `onDungeonInvite(${JSON.stringify({ runId: "r1", dungeonId: "linh_hu", from: "Mộc Thanh", expiresInMs: 30000, rewardsLeft: 3 })})`,
  },
  {
    k: "bí cảnh: Từ chối",
    box: "dungeon-invite-box",
    btn: "dib-btn-decline",
    sent: null,
    show: `onDungeonInvite(${JSON.stringify({ runId: "r1", dungeonId: "linh_hu", from: "Mộc Thanh", expiresInMs: 30000, rewardsLeft: 3 })})`,
  },
];
const BOXES = ["party-invite-box", "sect-invite-box", "duel-invite-box", "dungeon-invite-box"];
for (const c of CASES)
  if (!PART_OF_BOX[c.box])
    throw new Error(`hộp ${c.box} (ca "${c.k}") chưa được gán nửa a / b ở PART_OF_BOX`);
const RUN_CASES = PART === "" ? CASES : CASES.filter((c) => PART_OF_BOX[c.box] === PART);
if (RUN_CASES.length === 0) throw new Error(`nửa ${PART} không có ca nào`);
let failures = 0;
const check = (ok, msg) => {
  console.log(`  ${ok ? "✓" : "✗"} ${msg}`);
  if (!ok) failures++;
};
let launched = null;
try {
  launched = await launchChrome({ name: "hide-ghost-click", extraArgs: [] });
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
  /** Cú chạm THẬT: touchStart, giữ `hold` ms, touchEnd (trình duyệt tự tạo pointerdown / pointerup / click như ngón thật). */
  const tap = async (x, y, hold) => {
    await send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
    await sleep(hold);
    await send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  };
  const centerOf = (id) =>
    `(() => { const b = document.getElementById(${JSON.stringify(id)}); if (!b || b.closest("[hidden]")) return null; const r = b.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2), inView: r.top >= 0 && r.bottom <= innerHeight && r.height > 0 }; })()`;
  /** id các bảng đang mở (`.modal` / `.sheet` không `hidden`). */
  const OPEN_MODALS = `[...document.querySelectorAll(".modal:not([hidden]), .sheet:not([hidden])")].map((m) => m.id).filter(Boolean)`;
  await send("Runtime.enable");
  await send("Page.enable");
  await send("Page.addScriptToEvaluateOnNewDocument", {
    source:
      "try{localStorage.setItem('tg_newbie_guide_dismissed','1');localStorage.setItem('tg_quality','high')}catch(e){}",
  });
  for (const [w, h] of FRAMES) {
    console.log(`\n--- điện thoại (chạm) ${w}x${h} ---`);
    await send("Emulation.setDeviceMetricsOverride", {
      width: w,
      height: h,
      deviceScaleFactor: 2,
      mobile: true,
    });
    await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
    await evalJs("window.__isOldPage = true; 0");
    await send("Page.navigate", { url: `${BASE_URL}/?dungeon=mock&debug=1&map=am_suong` });
    const ready = await waitUntilTrue(
      () =>
        evalJs(
          "Boolean(!window.__isOldPage && window.__ui && window.__scene && window.__scene.me && window.__scene.me() && !document.getElementById('ui')?.hidden)",
        ),
      60000,
      300,
    );
    if (!ready) throw new Error("cảnh mock không sẵn sàng sau 60 s");
    await waitUntilTrue(
      () =>
        evalJs(
          `document.fonts.status === "loaded" && Boolean(document.documentElement.dataset.input)`,
        ),
      30000,
      100,
    );
    // bộ ghi click ở `document` pha bắt (SAU bộ nuốt ở `window`): chỉ click CÒN SỐNG mới tới đây
    await evalJs(`(() => {
      window.__clicks = [];
      document.addEventListener("click", (e) => window.__clicks.push((e.target.id || e.target.tagName) + "/" + e.detail), true);
      window.__sent = [];
      window.__scene.room.send = (...a) => { window.__sent.push(a.map((x) => (typeof x === "string" ? x : JSON.stringify(x)))); };
      return 1;
    })()`);
    for (const c of RUN_CASES) {
      for (const hold of HOLDS) {
        const label = `${c.k}, giữ ngón ${hold} ms`;
        // dọn: ẩn mọi hộp mời + đóng bảng còn sót, xoá nhật ký; rồi hiện hộp cần thử
        await evalJs(`(() => {
          for (const m of ${OPEN_MODALS.replace(/\n/g, " ")}) { const e = document.getElementById(m); if (e) e.hidden = true; }
          for (const b of ${JSON.stringify(BOXES)}) document.getElementById(b).hidden = true;
          window.__clicks.length = 0; window.__sent.length = 0;
          window.__ui.${c.show};
          return 1;
        })()`);
        // hộp có hoạt ảnh vào: chờ nút ĐỨNG YÊN (hai lần đọc cách 150 ms bằng nhau) rồi mới chạm
        let prev = "";
        const settled = await waitUntilTrue(
          async () => {
            const cur = JSON.stringify(await J(centerOf(c.btn)));
            const same = cur !== "null" && cur === prev;
            prev = cur;
            await sleep(150);
            return same;
          },
          10000,
          50,
        );
        const o = await J(centerOf(c.btn));
        if (!settled || !o || !o.inView) {
          check(false, `[${label}] nút hiện, nằm trong màn và đứng yên (${JSON.stringify(o)})`);
          continue;
        }
        const modalsBefore = await J(OPEN_MODALS);
        await tap(o.x, o.y, hold);
        const hidden = await waitUntilTrue(
          () => evalJs(`document.getElementById(${JSON.stringify(c.box)}).hidden`),
          5000,
          50,
        );
        // kiểm PHỦ ĐỊNH ("không click nào tới", "không bảng nào mở"): chờ một khoảng thời gian THẬT để click ma (nếu có) kịp tới, rồi mới khẳng định
        await sleep(700);
        const st = await J(
          `({ clicks: window.__clicks.slice(), sent: window.__sent.length, modals: ${OPEN_MODALS.replace(/\n/g, " ")} })`,
        );
        const opened = st.modals.filter((m) => !modalsBefore.includes(m));
        check(hidden, `[${label}] chạm nút: hộp ẩn`);
        check(
          st.clicks.length === 0,
          `[${label}] không click ma nào rơi xuống phần tử khác (${JSON.stringify(st.clicks)})`,
        );
        check(opened.length === 0, `[${label}] không bảng nào mở oan (${JSON.stringify(opened)})`);
        if (c.sent !== null)
          check(st.sent === c.sent, `[${label}] hành động chạy đúng ${c.sent} lần (${st.sent})`);
        // đối chứng chống nuốt quá tay: chạm THẬT một nút HUD khác ngay sau đó phải ăn (guard chỉ nuốt click của cú chạm vừa rồi). Túi đồ nếu hiện; điện thoại thì Túi nằm trong menu gập: dùng nút Menu
        let ctl = "btn-bag";
        let target = await J(centerOf(ctl));
        if (!target || !target.inView) {
          ctl = "btn-menu";
          target = await J(centerOf(ctl));
        }
        if (!target || !target.inView) {
          check(
            false,
            `[${label}] đối chứng: thấy nút Túi đồ hoặc Menu (${JSON.stringify(target)})`,
          );
          continue;
        }
        const ctlState = `ctl === "btn-bag" ? !document.getElementById("inv-modal").hidden : document.getElementById("btn-menu").getAttribute("aria-expanded")`;
        const beforeCtl = await J(
          `(() => { const ctl = ${JSON.stringify(ctl)}; return ${ctlState}; })()`,
        );
        await tap(target.x, target.y, 60);
        const ctlChanged = await waitUntilTrue(
          async () =>
            (await J(`(() => { const ctl = ${JSON.stringify(ctl)}; return ${ctlState}; })()`)) !==
            beforeCtl,
          5000,
          50,
        );
        check(
          ctlChanged,
          `[${label}] đối chứng: chạm ${ctl} ngay sau đó vẫn ăn (trước ${JSON.stringify(beforeCtl)})`,
        );
        // trả về như cũ cho ca sau (không qua cú chạm)
        await evalJs(
          ctl === "btn-bag"
            ? `window.__ui.toggleInventory(false); 1`
            : `(() => { const m = document.getElementById("btn-menu"); if (m.getAttribute("aria-expanded") !== ${JSON.stringify(beforeCtl)}) m.click(); return 1; })()`,
        );
      }
    }
  }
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
