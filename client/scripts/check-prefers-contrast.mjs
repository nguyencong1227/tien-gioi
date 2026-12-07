/* global console, process */
// Kiểm chế độ "TĂNG TƯƠNG PHẢN" của hệ điều hành (`prefers-contrast: more`; B, 07/12, A đồng ý làm ở thư 08:50)
// Luật CSS nằm CHỈ trong `@media (prefers-contrast: more)` ở `style.css`: nền các bảng chính ĐẶC (alpha 1), `--panel` đặc, `--line` (viền) rõ hơn; màu sẵn có, không màu mới.
// Chrome thật (Vite của cây này, không cần máy chủ, `?skills=mock&n=4&realm=4&debug=1`), giả lập bằng CDP `Emulation.setEmulatedMedia`. Mỗi khung đo:
//  (a) BẢN MẶC ĐỊNH (chưa bật): `matchMedia("(prefers-contrast: more)")` sai, >= 6 bảng còn TRONG SUỐT (alpha < 0,99), viền `--line` mờ (alpha < 0,5): ghi lại để so sau;
//  (b) BẬT `prefers-contrast: more`: tự kiểm `matchMedia` đúng; mọi bảng chính (`SOLID_SELECTOR`) và chat đặc (alpha >= 0,99), viền `.panel` / `.set-row` alpha >= 0,7; Kho đồ mở thật: ảnh dải lề trái trong bảng GIỐNG HỆT khi ẩn bản đồ (bản đồ không lộ sau bảng);
//  (c) BẬT CẢ `forced-colors: active`: không đụng nhau, nền bảng ra ĐÚNG màu hệ thống `Canvas` (luật ép màu của `forced-colors` vẫn thắng);
//  (d) TẮT lại: mọi số đo về ĐÚNG bản mặc định đã ghi ở (a) (không dính trạng thái).
// Khung: 1280x720 (máy tính), 390x844 (điện thoại, chạm).
//   node client/scripts/check-prefers-contrast.mjs [--url <client đang chạy sẵn, tuỳ chọn>] [--frames '[[390,844,true]]']
import WebSocket from "ws";
import { resolveClientUrl } from "./client-url.mjs";
import { launchChrome } from "./chrome-launch.mjs";
import { waitUntilTrue } from "./chrome-wait.mjs";

const argOf = (name, dflt) => {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : dflt;
};
const BASE_URL = await resolveClientUrl(argOf("--url", ""));
const FRAMES = JSON.parse(argOf("--frames", "[[1280,720,false],[390,844,true]]"));
// Cùng danh sách với `SOLID_SELECTOR` của `check-forced-colors.mjs` (các bảng có nền rgba ở bản mặc định); `#chat` đi theo `--panel`
const SOLID_SELECTOR =
  ".panel.modal-box, #settings-modal, #dungeon-end-modal, #dialog-modal, .player-menu, .party-invite-box, .dungeon-invite-box, .duel-invite-box, .sect-invite-box, #chat";
let failures = 0;
const check = (ok, msg) => {
  console.log(`  ${ok ? "✓" : "✗"} ${msg}`);
  if (!ok) failures++;
};
let launched = null;
try {
  launched = await launchChrome({ name: "prefers-contrast", extraArgs: [] });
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
      "try{localStorage.setItem('tg_newbie_guide_dismissed','1');localStorage.setItem('tg_quality','high')}catch(e){}",
  });
  /** Băm (FNV-1a) toàn bộ điểm ảnh của một dải chữ nhật (toạ độ CSS) trong ảnh chụp thật: hai ảnh giống hệt điểm ảnh cho cùng băm. */
  const stripHash = async (x, y, w, h) => {
    const shot = await send("Page.captureScreenshot", {
      format: "png",
      clip: { x, y, width: w, height: h, scale: 1 },
    });
    const b64 = shot.result.data;
    return await evalJs(`new Promise((res) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
        const g = c.getContext("2d"); g.drawImage(img, 0, 0);
        const d = g.getImageData(0, 0, c.width, c.height).data;
        let hash = 2166136261;
        for (let i = 0; i < d.length; i++) hash = Math.imul(hash ^ d[i], 16777619) >>> 0;
        res(hash);
      };
      img.onerror = () => res(-1);
      img.src = "data:image/png;base64,${b64}";
    })`);
  };
  /** Đo nền + viền của mọi bảng theo `SOLID_SELECTOR` và viền của `.set-row` đầu tiên (`getComputedStyle` đọc được cả phần tử đang ẩn). */
  const measure = () =>
    J(`(() => {
      const alpha = (c) => { const m = /rgba?\\(([^)]+)\\)/.exec(c); if (!m) return 1; const p = m[1].split(",").map(Number); return p.length > 3 ? p[3] : 1; };
      const panels = [...document.querySelectorAll(${JSON.stringify(SOLID_SELECTOR)})].map((el) => {
        const cs = getComputedStyle(el);
        return { id: el.id || el.className, bg: cs.backgroundColor, a: alpha(cs.backgroundColor) };
      });
      const chat = document.getElementById("chat");
      const row = document.querySelector(".set-row");
      const bc = (el) => (el ? getComputedStyle(el).borderTopColor : "");
      const probe = document.createElement("div");
      probe.style.backgroundColor = "Canvas";
      document.body.append(probe);
      const canvas = getComputedStyle(probe).backgroundColor;
      probe.remove();
      return {
        matches: matchMedia("(prefers-contrast: more)").matches,
        forced: matchMedia("(forced-colors: active)").matches,
        canvas,
        panels,
        chatBorder: bc(chat), chatBorderA: alpha(bc(chat)),
        rowBorder: bc(row), rowBorderA: alpha(bc(row)),
      };
    })()`);
  const names = (arr) => arr.map((p) => `${p.id} (${p.a})`).join(", ");
  for (const [w, h, touch] of FRAMES) {
    console.log(`\n--- ${touch ? "điện thoại (chạm)" : "máy tính"} ${w}x${h} ---`);
    await send("Emulation.setEmulatedMedia", { features: [] });
    await send("Emulation.setDeviceMetricsOverride", {
      width: w,
      height: h,
      deviceScaleFactor: touch ? 2 : 1,
      mobile: touch,
    });
    await send("Emulation.setTouchEmulationEnabled", { enabled: touch, maxTouchPoints: 5 });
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
    const setMedia = async (features) => {
      await send("Emulation.setEmulatedMedia", { features });
      await waitUntilTrue(
        () =>
          evalJs(
            `matchMedia("(prefers-contrast: more)").matches === ${features.some((f) => f.name === "prefers-contrast")}`,
          ),
        10000,
        100,
      );
    };

    // (a) bản mặc định
    const base = await measure();
    check(!base.matches, "(a) tự kiểm: bản mặc định KHÔNG báo prefers-contrast: more");
    // Ở khung cảm ứng nhiều bảng vốn đặc (tấm trượt), nên chỉ đòi MỘT SỐ bảng còn trong suốt (thoại NPC, menu người chơi, 4 hộp lời mời, chat): luật rò ra ngoài khối @media làm hết bảng này đặc
    const baseSoft = base.panels.filter((p) => p.a < 0.99);
    check(
      base.panels.length >= 15 && baseSoft.length >= 6,
      `(a) ${baseSoft.length} / ${base.panels.length} bảng bản mặc định còn TRONG SUỐT (rgba alpha < 0,99; cần >= 6, ít hơn = luật tăng tương phản rò ra ngoài khối @media): ${names(baseSoft)}`,
    );
    check(
      base.rowBorderA < 0.5 && base.chatBorderA < 0.5,
      `(a) viền bản mặc định còn mờ (chat ${base.chatBorderA}, hàng Cài đặt ${base.rowBorderA}; < 0,5)`,
    );

    // (b) bật tăng tương phản
    await setMedia([{ name: "prefers-contrast", value: "more" }]);
    const on = await measure();
    check(
      on.matches && !on.forced,
      "(b) tự kiểm: trang báo prefers-contrast: more (và KHÔNG ép màu)",
    );
    const soft = on.panels.filter((p) => p.a < 0.99);
    check(
      on.panels.length === base.panels.length && soft.length === 0,
      `(b) ${on.panels.length} bảng (kể cả chat) đặc khi tăng tương phản${soft.length ? `; còn TRONG SUỐT: ${names(soft)}` : ""}`,
    );
    check(
      on.rowBorderA >= 0.7 && on.chatBorderA >= 0.7,
      `(b) viền rõ hơn (chat ${on.chatBorderA}, hàng Cài đặt ${on.rowBorderA}; >= 0,7)`,
    );
    // Kho đồ mở thật: dải lề trái trong bảng chụp thật chỉ MỘT màu (bản đồ không lộ sau bảng)
    await evalJs("window.__ui.toggleInventory(true); 1");
    const shown = await waitUntilTrue(
      () =>
        evalJs(
          `(() => { const m = document.getElementById("inv-modal"); return Boolean(m) && !m.hidden && m.getBoundingClientRect().height > 0; })()`,
        ),
      10000,
      100,
    );
    check(shown, "(b) Kho đồ hiện");
    if (shown) {
      let prev = "";
      await waitUntilTrue(
        async () => {
          const cur = JSON.stringify(
            await J(
              `(() => { const r = document.getElementById("inv-modal").getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; })()`,
            ),
          );
          const same = cur === prev;
          prev = cur;
          return same;
        },
        10000,
        200,
      );
      const m = await J(`(() => {
        const r = document.getElementById("inv-modal").getBoundingClientRect();
        return { l: r.left, t: r.top, h: r.height, vh: window.innerHeight };
      })()`);
      const top = Math.max(0, Math.round(m.t + 12));
      const bottom = Math.min(m.vh, Math.round(m.t + m.h - 12), top + 100);
      const x = Math.round(m.l + 5);
      const hh = Math.max(8, bottom - top);
      // Không đếm màu (nền đặc vẫn có bóng đổ / viền tối nên nhiều màu): so ảnh dải lề trái khi bản đồ HIỆN với khi bản đồ bị ẩn; bảng đặc thì hai ảnh GIỐNG HỆT, bảng alpha 0,95 thì lộ bản đồ mờ nên khác
      const withMap = await stripHash(x, top, 4, hh);
      await evalJs("document.getElementById('game').style.visibility = 'hidden'; 1");
      const noMap = await stripHash(x, top, 4, hh);
      await evalJs("document.getElementById('game').style.visibility = ''; 1");
      check(
        withMap !== -1 && withMap === noMap,
        `(b) Kho đồ: dải lề trái trong bảng chụp thật GIỐNG HỆT khi ẩn bản đồ (băm ${withMap} / ${noMap}; khác = bản đồ lộ sau bảng)`,
      );
      await evalJs("window.__ui.toggleInventory(false); 1");
    }

    // (c) bật CẢ ép màu: không đụng nhau, `Canvas` thắng
    await send("Emulation.setEmulatedMedia", {
      features: [
        { name: "prefers-contrast", value: "more" },
        { name: "forced-colors", value: "active" },
      ],
    });
    await waitUntilTrue(() => evalJs(`matchMedia("(forced-colors: active)").matches`), 10000, 100);
    const both = await measure();
    check(both.forced, "(c) tự kiểm: trang báo forced-colors: active");
    const notCanvas = both.panels.filter((p) => p.bg !== both.canvas);
    check(
      both.panels.length === base.panels.length && both.canvas !== "" && notCanvas.length === 0,
      `(c) ép màu + tăng tương phản: mọi bảng ra ĐÚNG màu Canvas ${both.canvas}${notCanvas.length ? `; KHÁC Canvas: ${notCanvas.map((p) => `${p.id} ${p.bg}`).join(", ")}` : ""}`,
    );

    // (d) tắt lại: về đúng bản mặc định
    await setMedia([]);
    const off = await measure();
    const same =
      !off.matches &&
      !off.forced &&
      JSON.stringify(off.panels) === JSON.stringify(base.panels) &&
      off.chatBorder === base.chatBorder &&
      off.rowBorder === base.rowBorder;
    check(
      same,
      "(d) tắt lại: nền các bảng và viền về ĐÚNG số đo bản mặc định (không dính trạng thái)",
    );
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
