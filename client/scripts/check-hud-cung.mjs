/* global console, process, Buffer */
// Kiểm BỐ CỤC NÚT VÒNG CUNG (`?hud=cung`, #3868, QUYET_DINH_M3 mục 149.3) bằng Chrome THẬT giả lập cảm ứng, không cần máy chủ (`?skills=mock`).
// Ở mỗi khung điện thoại và mỗi kiểu điều khiển, với MỌI nút ngữ cảnh ép hiện cùng lúc: nút nằm trọn trong màn, đích chạm >= 44 (ô chiêu >= 56),
// khe giữa hai nút tròn >= 8 px (đo theo hình tròn), không nút nào đè bảng / bản đồ nhỏ / D-pad, chạm giữa nút trúng chính nó.
//   node client/scripts/check-hud-cung.mjs [--url <client đang chạy>] [--only 390x844] [--scheme joystick|dpad] [--shots <thư mục>] [--hud cu]
import fs from "node:fs";
import path from "node:path";
import WebSocket from "ws";
import { resolveClientUrl } from "./client-url.mjs";
import { launchChrome } from "./chrome-launch.mjs";
import { waitUntilTrue } from "./chrome-wait.mjs";
import { slowFrameMs, slowFrameSource } from "./slow-frame.mjs";

const argOf = (name, dflt) => {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : dflt;
};
const ONLY = argOf("--only", "");
const SHOTS = argOf("--shots", "");
const HUD = argOf("--hud", "cung");
const VIEWPORTS = [
  [360, 640],
  [390, 844],
  [412, 915],
  [568, 320],
  [640, 360],
  [740, 360],
  [844, 390],
].filter(([w, h]) => !ONLY || ONLY === `${w}x${h}`);
const SCHEMES = ["joystick", "dpad"].filter((s) => argOf("--scheme", s) === s);
/** Nút tròn của cụm (đo khe theo hình tròn) và cỡ tối thiểu. */
const ROUND = {
  "sk-slash": 56,
  "sk-sword": 56,
  "sk-slot2": 56,
  "sk-slot3": 56,
  "sk-slot4": 56,
  "sk-slot5": 56,
  "btn-target": 44,
  "sk-med": 44,
  "sk-fly": 44,
  "btn-pickup": 44,
  "btn-talk": 44,
  "btn-portal": 44,
};
const SQUARE = { "quick-1": 44, "quick-2": 44 };

/** Khoảng trống giữa hai nút (âm = đè nhau): tròn - tròn theo tâm, còn lại theo hộp. */
const gapOf = (a, b) => {
  const box = Math.hypot(
    Math.max(0, a.x - (b.x + b.w), b.x - (a.x + a.w)),
    Math.max(0, a.y - (b.y + b.h), b.y - (a.y + a.h)),
  );
  if (!a.round || !b.round) return box;
  const d = Math.hypot(a.x + a.w / 2 - b.x - b.w / 2, a.y + a.h / 2 - b.y - b.h / 2);
  return Math.max(box, d - (a.w + b.w) / 2);
};

const BASE = await resolveClientUrl(argOf("--url", ""));
let failures = 0;
const check = (ok, msg) => {
  console.log(`  ${ok ? "✓" : "✗"} ${msg}`);
  if (!ok) failures++;
};
let chrome = null;
try {
  chrome = await launchChrome({ name: "hud-cung" });
  const ws = new WebSocket(chrome.page.webSocketDebuggerUrl);
  await new Promise((res, rej) => {
    ws.onopen = res;
    ws.onerror = rej;
  });
  let nextId = 1;
  const pending = new Map();
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id) pending.get(m.id)?.(m);
    pending.delete(m.id);
  };
  const send = (method, params = {}) =>
    new Promise((resolve) => {
      pending.set(nextId, resolve);
      ws.send(JSON.stringify({ id: nextId++, method, params }));
    });
  const js = async (expression) => {
    const r = await send("Runtime.evaluate", {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails));
    return r.result?.result?.value;
  };
  const shot = async (name) => {
    if (!SHOTS) return;
    const png = await send("Page.captureScreenshot", { format: "png" });
    fs.mkdirSync(SHOTS, { recursive: true });
    fs.writeFileSync(path.join(SHOTS, `${name}.png`), Buffer.from(png.result.data, "base64"));
  };
  await send("Runtime.enable");
  await send("Page.enable");
  await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
  let preload = null;
  // Mỗi kiểu điều khiển tải trang MỘT lần rồi chỉ đổi cỡ khung: nhanh, và kiểm luôn việc xoay máy giữa chừng.
  for (const scheme of SCHEMES) {
    let loaded = false;
    for (const [w, h] of VIEWPORTS) {
      const name = `${w}x${h}-${scheme}`;
      console.log(`--- ${name} (?hud=${HUD}) ---`);
      await send("Emulation.setDeviceMetricsOverride", {
        width: w,
        height: h,
        deviceScaleFactor: 1,
        mobile: true,
      });
      if (!loaded) {
        if (preload)
          await send("Page.removeScriptToEvaluateOnNewDocument", { identifier: preload });
        const added = await send("Page.addScriptToEvaluateOnNewDocument", {
          source: `try{localStorage.setItem('tg_newbie_guide_dismissed','1');localStorage.setItem('tg_quality','high');localStorage.setItem('tg_touch_scheme','${scheme}')}catch(e){}${slowFrameSource(slowFrameMs())}`,
        });
        preload = added.result.identifier;
        await js("window.__old = true");
        await send("Page.navigate", {
          url: `${BASE}/?skills=mock&n=4&map=lac_ha&visual=1&debug=1&hud=${HUD}`,
        });
        const ready = await waitUntilTrue(
          () =>
            js(
              "Boolean(!window.__old && window.__scene?.me?.() && document.fonts.status === 'loaded' && document.querySelectorAll('#skill-slots .sk.slot:not(.k-empty)').length >= 4)",
            ),
          60000,
          200,
        );
        if (!ready) throw new Error("cảnh mock không sẵn sàng sau 60 s");
        await js(
          `document.querySelectorAll('#btn-pickup,#btn-talk,#btn-portal,#sk-fly').forEach((e) => e.removeAttribute('hidden')); document.head.insertAdjacentHTML('beforeend', '<style>#btn-pickup[hidden],#btn-talk[hidden],#btn-portal[hidden],#sk-fly[hidden]{display:grid !important}</style>'); 1`,
        );
        loaded = true;
      }
      const ids = [...Object.keys(ROUND), ...Object.keys(SQUARE)];
      const read = () =>
        js(`(() => {
        const box = (e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; };
        const seen = (e) => e && e.checkVisibility() && e.getBoundingClientRect().width > 0;
        const btn = ${JSON.stringify(ids)}.map((id) => { const e = document.getElementById(id); const b = box(e);
          const t = document.elementFromPoint(b.x + b.w / 2, b.y + b.h / 2);
          return { id, ...b, hit: e.contains(t) ? id : (t?.id || t?.className || t?.tagName) }; });
        const panels = ['hud','party-panel','quest-tracker','minimap-wrap','btn-menu','chat','dpad'].map((id) => document.getElementById(id)).filter(seen).map((e) => ({ id: e.id, ...box(e) }));
        const d = document.documentElement;
        return JSON.stringify({ btn, panels, cung: d.classList.contains('hud-cung'), form: d.dataset.form, vw: innerWidth, vh: innerHeight, brk: document.getElementById('sk-break').parentElement.id });
      })()`);
      let last = "";
      let same = 0;
      await waitUntilTrue(
        async () => {
          const cur = await read();
          same = cur === last ? same + 1 : 0;
          last = cur;
          return same >= 5 && JSON.parse(cur).vw === w && JSON.parse(cur).vh === h;
        },
        30000,
        100,
      );
      const m = JSON.parse(last);
      check(m.cung === (HUD === "cung"), `lớp hud-cung = ${m.cung}, form = ${m.form}`);
      const list = m.btn.map((b) => ({ ...b, round: b.id in ROUND }));
      const bad = (xs) => (xs.length ? `: ${xs.join("; ")}` : "");
      const small = list.filter((b) => Math.min(b.w, b.h) < (ROUND[b.id] ?? SQUARE[b.id]) - 0.01);
      check(small.length === 0, `đủ cỡ chạm${bad(small.map((b) => `${b.id} ${b.w}x${b.h}`))}`);
      const off = list.filter((b) => b.x < 0 || b.y < 0 || b.x + b.w > w || b.y + b.h > h);
      check(off.length === 0, `nằm trọn trong màn${bad(off.map((b) => b.id))}`);
      const near = [];
      for (let i = 0; i < list.length; i++)
        for (let j = i + 1; j < list.length; j++) {
          const g = gapOf(list[i], list[j]);
          if (g < 7.9) near.push(`${list[i].id} ~ ${list[j].id} ${g.toFixed(1)}`);
        }
      check(near.length === 0, `khe giữa các nút >= 8${bad(near)}`);
      const over = [];
      for (const b of list)
        for (const p of m.panels) {
          const g = gapOf(
            { ...b, round: b.round && p.id === "dpad" },
            { ...p, round: p.id === "dpad" },
          );
          if (g < 4) over.push(`${b.id} ~ ${p.id} ${g.toFixed(1)}`);
        }
      check(over.length === 0, `không đè bảng / bản đồ / D-pad${bad(over)}`);
      // người đứng giữa màn (rộng 120, cao 65 trên / 25 dưới điểm chân như `hudInsets`): không nút nào che
      const me = { x: w / 2 - 60, y: h / 2 - 65, w: 120, h: 90 };
      // màn cao dưới 340 px: cho phép nút chạm phần CHÂN tới 14 px (không còn chỗ nào khác cho hàng nút thứ hai)
      const slackY = h < 340 ? 14 : 5;
      const hide = list.filter(
        (b) =>
          Math.min(b.x + b.w, me.x + me.w) - Math.max(b.x, me.x) > 5 &&
          Math.min(b.y + b.h, me.y + me.h) - Math.max(b.y, me.y) > slackY,
      );
      check(hide.length === 0, `không che người đứng giữa màn${bad(hide.map((b) => b.id))}`);
      const miss = list.filter((b) => b.hit !== b.id);
      check(miss.length === 0, `chạm trúng nút${bad(miss.map((b) => `${b.id} -> ${b.hit}`))}`);
      if (HUD === "cung") check(m.brk !== "skills", `nút Đột phá nằm ở ${m.brk}`);
      for (let i = 0; i < m.panels.length; i++)
        for (let j = i + 1; j < m.panels.length; j++)
          if (gapOf(m.panels[i], m.panels[j]) <= 0)
            check(false, `${m.panels[i].id} đè ${m.panels[j].id}`);
      console.log(
        "    " + m.panels.map((p) => `${p.id} ${[p.x, p.y, p.w, p.h].map(Math.round)}`).join(" | "),
      );
      await shot(name);
      if (HUD === "cung") {
        // đủ tu vi: nút Đột phá lên ngay dưới thanh tu vi; mở menu: hộp nằm trong màn
        const r = JSON.parse(
          await js(`(async () => {
          const wait = () => new Promise((r) => setTimeout(r, 120));
          const b = document.getElementById('sk-break');
          const box = (e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; };
          const home = b.parentElement;
          const had = b.classList.contains('ready');
          b.classList.add('ready'); document.querySelector('.bar.exp').after(b); await wait();
          const up = { btn: box(b), exp: box(document.querySelector('.bar.exp')), dpad: box(document.getElementById('dpad')) };
          b.classList.toggle('ready', had); home.append(b);
          document.getElementById('btn-menu').click(); await wait();
          const menu = box(document.getElementById('hud-menu-items'));
          const inMenu = home.id === 'hud-menu-items' ? box(b) : null;
          return JSON.stringify({ up, menu, inMenu });
        })()`),
        );
        check(
          r.up.btn.h >= 44 && r.up.btn.y >= r.up.exp.y + r.up.exp.h && r.up.btn.y - r.up.exp.y < 30,
          `đủ tu vi: Đột phá dưới thanh tu vi, cao ${r.up.btn.h}`,
        );
        check(
          r.menu.w > 0 && r.menu.x >= 0 && r.menu.x + r.menu.w <= w && r.menu.y + r.menu.h <= h,
          `menu mở nằm trong màn (${[r.menu.x, r.menu.y, r.menu.w, r.menu.h].map(Math.round)})`,
        );
        check(!r.inMenu || (r.inMenu.w >= 44 && r.inMenu.h >= 44), "mục Đột phá trong menu >= 44");
        await shot(`${name}-menu`);
        await js("document.getElementById('btn-menu').click(); 1");
      }
    }
  }
} finally {
  await chrome?.close();
}
console.log(failures ? `HỎNG: ${failures} chỗ` : "ĐẠT");
process.exit(failures ? 1 : 0);
