/* global console, process, setTimeout */
// Kiểm hộp xác nhận Rời tông môn / Nhường vị / Trục xuất (`#sect-action-confirm`) bằng CÚ CHẠM THẬT (CDP `Input.dispatchTouchEvent`), không phải `.click()` giả (B, quét "click ma" 07/12).
// Lỗi cũ: nút "Rời tông môn" mở hộp ở `pointerdown` (`bindTap`); hộp hiện NGAY CHỖ ngón vừa chạm nên `click` do trình duyệt tạo sau khi nhả ngón (chạm: gửi tới phần tử dưới ngón LÚC NHẢ) rơi vào
// phần tử mới của hộp: ở 568x320 rơi đúng nút Huỷ, hộp biến mất sau ~100 ms và người chơi cảm ứng không rời được tông môn (bố cục khác thì có thể rơi vào nút đồng ý và rời luôn).
// Nay nút mở bằng `click` (như Nhường / Trục xuất): không còn `click` nào đến sau cú chạm mở hộp.
// Mỗi (khung x nút x thời gian giữ ngón 60 ms / 700 ms): chạm nút -> hộp MỞ và vẫn mở sau khi chờ, chưa gửi tin nào; chạm "Đồng ý" -> hộp đóng, đúng MỘT tin gửi; mở lại, chạm "Huỷ" -> hộp đóng, không tin.
// Chrome thật (Vite của cây này, không cần máy chủ, `?skills=mock&n=4&realm=4&debug=1`), `window.__ui.onSect` dựng tông môn giả, tin gửi đi bắt ở `__scene.room.send`.
//   node client/scripts/check-sect-confirm-touch.mjs [--url <client đang chạy sẵn, tuỳ chọn>] [--frames '[[568,320]]']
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
const FRAMES = JSON.parse(argOf("--frames", "[[568,320],[844,390],[390,844],[360,640]]"));
const HOLDS = [60, 700]; // ms giữ ngón: chạm nhanh và nhấn giữ lâu (click tới SAU cửa sổ chống click ma 450 ms)
// [kind, tab, id nút mở hộp / chữ nút, regex tin gửi đi]
const KINDS = [
  { kind: "leave", tab: "sect-tab-btn-overview", rank: "de_tu", msg: /^sectLeave/ },
  { kind: "transfer", tab: "sect-tab-btn-members", rank: "chu", msg: /^sectTransfer/ },
  { kind: "kick", tab: "sect-tab-btn-members", rank: "chu", msg: /^sectKick/ },
];
let failures = 0;
const check = (ok, msg) => {
  console.log(`  ${ok ? "✓" : "✗"} ${msg}`);
  if (!ok) failures++;
};
let launched = null;
try {
  launched = await launchChrome({ name: "sect-confirm-touch", extraArgs: [] });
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
    await waitUntilTrue(
      () =>
        evalJs(
          `document.fonts.status === "loaded" && Boolean(document.documentElement.dataset.input)`,
        ),
      30000,
      100,
    );
    for (const { kind, tab, rank, msg } of KINDS) {
      for (const hold of HOLDS) {
        const label = `${kind}, giữ ngón ${hold} ms`;
        // dựng tông môn + bắt tin gửi đi (MỘT lệnh); mình là đệ tử (rời) hoặc Tông chủ (nhường / trục xuất)
        await evalJs(`(() => {
          window.__sent = [];
          window.__scene.room.send = (...a) => { window.__sent.push(a.map((x) => (typeof x === "string" ? x : JSON.stringify(x)))); };
          window.__ui.toggleSectModal(true);
          const NOW = Date.now(), me = window.__scene.me().name;
          const mem = (n, r) => ({ name: n, rank: r, joinedAt: NOW - 86400000, merit: 10 });
          const members = ${JSON.stringify(rank)} === "chu"
            ? [mem(me, "chu"), mem("Lão Nhất", "truong_lao"), mem("Đệ Tử Một", "de_tu")]
            : [mem("Mộc Thanh", "chu"), mem(me, "de_tu"), mem("Đệ Tử Một", "de_tu")];
          window.__ui.onSect({ sect: { name: "Thanh Vân", tag: "TV", motd: "", myRank: ${JSON.stringify(rank)}, members, coin: 0, log: [], createdAt: NOW - 86400000 } });
          document.getElementById(${JSON.stringify(tab)}).click();
          return 1;
        })()`);
        // toạ độ nút mở hộp (đọc lại sau khi cuộn vào tầm nhìn)
        const openerJs = `(() => {
          const kind = ${JSON.stringify(kind)};
          const btn = kind === "leave" ? document.getElementById("sect-btn-leave")
            : [...document.querySelectorAll("#sect-members-list button")].find((b) => b.textContent.includes(kind === "kick" ? "Trục" : "Nhường") && b.getBoundingClientRect().height > 0);
          if (!btn || btn.hidden) return null;
          const r = btn.getBoundingClientRect();
          return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2), top: r.top, bottom: r.bottom };
        })()`;
        const found = await waitUntilTrue(
          async () => (await evalJs(openerJs)) !== null,
          10000,
          100,
        );
        check(found, `[${label}] có nút mở hộp`);
        if (!found) continue;
        await evalJs(
          `(() => { const kind = ${JSON.stringify(kind)}; const btn = kind === "leave" ? document.getElementById("sect-btn-leave") : [...document.querySelectorAll("#sect-members-list button")].find((b) => b.textContent.includes(kind === "kick" ? "Trục" : "Nhường") && b.getBoundingClientRect().height > 0); btn.scrollIntoView({ block: "center" }); return 1; })()`,
        );
        await waitUntilTrue(
          async () => {
            const o = await J(openerJs);
            return o !== null && o.top >= 0 && o.bottom <= h;
          },
          5000,
          100,
        );
        // bảng trượt lên từ đáy ở điện thoại dọc (390x844): chờ toạ độ nút ĐỨNG YÊN (hai lần đọc cách 150 ms bằng nhau) rồi mới chạm, không thì cú chạm nhanh rơi vào chỗ nút đang trượt
        let prev = "";
        const settled = await waitUntilTrue(
          async () => {
            const cur = JSON.stringify(await J(openerJs));
            const same = cur === prev;
            prev = cur;
            await sleep(150);
            return same;
          },
          10000,
          50,
        );
        check(settled, `[${label}] nút mở hộp đã đứng yên (bảng xong hoạt ảnh trượt)`);
        const o = await J(openerJs);
        await tap(o.x, o.y, hold);
        const opened = await waitUntilTrue(
          () => evalJs(`!document.getElementById("sect-action-confirm").hidden`),
          5000,
          50,
        );
        // kiểm PHỦ ĐỊNH ("hộp VẪN mở"): chờ một khoảng thời gian THẬT để click ma (nếu có) kịp tới, rồi mới khẳng định
        await sleep(700);
        const st = await J(`(() => {
          const c = document.getElementById("sect-action-confirm");
          const q = (id) => { const r = document.getElementById(id).getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2), w: Math.round(r.width), h: Math.round(r.height) }; };
          return { open: !c.hidden, ok: q("sect-action-confirm-ok"), cancel: q("sect-action-confirm-cancel"), sent: window.__sent.length };
        })()`);
        check(
          opened && st.open && st.sent === 0,
          `[${label}] chạm nút: hộp MỞ và vẫn mở sau 700 ms, chưa gửi tin nào (mở ${opened}, còn mở ${st.open}, tin ${st.sent})`,
        );
        if (!st.open) continue;
        // chạm "Huỷ": đóng, không tin
        await tap(st.cancel.x, st.cancel.y, 60);
        const closed = await waitUntilTrue(
          () => evalJs(`document.getElementById("sect-action-confirm").hidden`),
          5000,
          50,
        );
        const afterCancel = await evalJs(`window.__sent.length`);
        check(
          closed && afterCancel === 0,
          `[${label}] chạm Huỷ: hộp đóng, không gửi tin (${afterCancel})`,
        );
        // mở lại (chạm nút lần hai), chạm "Đồng ý": đúng MỘT tin
        const o2 = await J(openerJs);
        if (o2 === null) {
          check(false, `[${label}] nút mở hộp biến mất sau khi Huỷ`);
          continue;
        }
        await tap(o2.x, o2.y, hold);
        const reopened = await waitUntilTrue(
          () => evalJs(`!document.getElementById("sect-action-confirm").hidden`),
          5000,
          50,
        );
        await sleep(700);
        const st2 = await J(`(() => {
          const c = document.getElementById("sect-action-confirm");
          const r = document.getElementById("sect-action-confirm-ok").getBoundingClientRect();
          return { open: !c.hidden, x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2), sent: window.__sent.length };
        })()`);
        check(
          reopened && st2.open && st2.sent === 0,
          `[${label}] mở lại: hộp mở, vẫn mở sau 700 ms, chưa gửi tin (${st2.sent})`,
        );
        if (!st2.open) continue;
        await tap(st2.x, st2.y, 60);
        const closed2 = await waitUntilTrue(
          () => evalJs(`document.getElementById("sect-action-confirm").hidden`),
          5000,
          50,
        );
        const sentMsgs = await J(`window.__sent.filter((m) => ${msg.toString()}.test(m[0]))`);
        check(
          closed2 && sentMsgs.length === 1,
          `[${label}] chạm Đồng ý: hộp đóng, đúng MỘT tin ${msg} (${sentMsgs.length}: ${JSON.stringify(sentMsgs.map((m) => m[0]))})`,
        );
        await evalJs(`window.__ui.closeSectConfirm?.(); window.__ui.toggleSectModal(false); 1`);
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
