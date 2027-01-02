/* global console, process, Buffer, setTimeout */
// Kiểm BỐ CỤC NÚT VÒNG CUNG (`?hud=cung`, #3868, QUYET_DINH_M3 mục 149.3) bằng Chrome THẬT giả lập cảm ứng, không cần máy chủ (`?skills=mock`).
// Ở mỗi khung điện thoại và mỗi kiểu điều khiển, với MỌI nút ngữ cảnh ép hiện cùng lúc: nút nằm trọn trong màn, đích chạm >= 44 (ô chiêu >= 56),
// khe giữa hai nút tròn >= 8 px (đo theo hình tròn), không nút nào đè bảng / bản đồ nhỏ / D-pad, chạm giữa nút trúng chính nó.
//   node client/scripts/check-hud-cung.mjs [--url <client đang chạy>] [--only 390x844] [--scheme joystick|dpad] [--shots <thư mục>] [--hud cu] [--co nho|lon: chạy trọn bài ở cỡ nút đó]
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
const CO = argOf("--co", "");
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
const SQUARE = { "quick-1": 44, "quick-2": 44, "btn-menu": 44 };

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
const bad = (xs) => (xs.length ? `: ${xs.join("; ")}` : "");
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
          source: `try{localStorage.setItem('tg_newbie_guide_dismissed','1');localStorage.setItem('tg_quality','high');localStorage.setItem('tg_touch_scheme','${scheme}');localStorage.setItem('tg_co_nut','${CO || "vua"}')}catch(e){}${slowFrameSource(slowFrameMs())}`,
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
        const panels = ['hud','party-panel','quest-tracker','minimap-wrap','chat','dpad'].map((id) => document.getElementById(id)).filter(seen).map((e) => ({ id: e.id, ...box(e) }));
        const d = document.documentElement;
        return JSON.stringify({ btn, panels, cung: d.classList.contains('hud-cung'), form: d.dataset.form, vw: innerWidth, vh: innerHeight, brk: document.getElementById('sk-break').parentElement.id });
      })()`);
      // Đo cụm nút + thông báo nhận đồ ở một cỡ nút (Cài đặt, mục 151.7); "" = cỡ Vừa mặc định
      const doNut = async (co) => {
        let last = co === CO ? "" : await read();
        let same = 0;
        // chỉ lượt đầu mới phải chờ khung hình đổi cỡ xong; đổi cỡ nút thì đọc ngay (CSS không có chuyển động, `read` tự ép tính lại bố cục)
        if (!last)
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
        const list = m.btn.map((b) => ({ ...b, round: b.id in ROUND }));
        const small = list.filter(
          (b) => Math.min(b.w, b.h) < (co === "nho" ? 44 : (ROUND[b.id] ?? SQUARE[b.id])) - 0.01,
        );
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
        if (HUD === "cung") {
          // Thông báo nhận đồ (#3919): năm món tên dài một lúc, không dòng nào đè nút, bảng hay người
          const readFeed = (tay) =>
            js(`(() => {
            document.documentElement.dataset.tay = '${tay}';
            const feed = document.getElementById('gain-feed'); feed.replaceChildren();
            window.__ui.onInv({ slots: [], cd: {}, gained: ['nanh_soi', 'xich_mang_kiem', 'phu_hoa_dan', 'thuong_hoi_huyet_dan', 'kinh_bich_thuy_hoi_xuan'].map((itemId) => ({ itemId, qty: 1 })) });
            const out = [...feed.children].map((e) => { e.style.animation = 'none'; const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
            document.documentElement.dataset.tay = 'phai';
            return JSON.stringify(out);
          })()`).then(JSON.parse);
          const feedL = await readFeed("trai");
          const feed = await readFeed("phai");
          check(
            feed.length === feedL.length &&
              feed.every((f, i) => Math.abs(w - f.x - f.w - feedL[i].x) <= 1 && f.y === feedL[i].y),
            `thông báo nhận đồ lật gương khi đổi bên nút (${feedL.map((f) => Math.round(f.x))})`,
          );
          const hitFeed = [
            ...list.map((b) => ({ ...b, round: false })),
            ...m.panels,
            { id: "người chơi", ...me },
          ].filter((t) => feed.some((f) => gapOf(f, t) <= 0));
          const offFeed = feed.filter((f) => f.x < 0 || f.y < 0 || f.x + f.w > w || f.y + f.h > h);
          check(
            feed.length >= 1 && feed.length <= 3 && hitFeed.length === 0 && offFeed.length === 0,
            `thông báo nhận đồ (${feed.length} dòng) không đè gì${bad(hitFeed.map((t) => t.id))}`,
          );
          // `CAO_DONG_HEP` ở nhan-do-cho.ts tính tối đa hai hàng chữ
          const cao = Math.max(...feed.map((f) => f.h));
          check(cao <= 46, `dòng nhận đồ tối đa hai hàng chữ (cao ${Math.round(cao)} px)`);
          await shot(`${name}-nhan-do${co}`);
        }
        return m;
      };
      const m = await doNut(CO);
      check(m.cung === (HUD === "cung"), `lớp hud-cung = ${m.cung}, form = ${m.form}`);
      if (HUD === "cung" && !CO) {
        const rong = [m.btn[0].w];
        const kin = h < (w < h ? 665 : 340); // mức chặn ở `hud-cung.css`
        for (const co of ["nho", "lon"]) {
          console.log(`  cỡ nút ${co}:`);
          await js(
            `{ const e = document.getElementById('set-co-nut'); e.value = '${co}'; e.onchange(); } 1`,
          );
          const c = await doNut(co);
          rong.push(c.btn[0].w);
          check(
            (await js("localStorage.getItem('tg_co_nut')")) === co,
            `nhớ cỡ nút ${co}, nút Chém rộng ${c.btn[0].w.toFixed(1)}`,
          );
          await shot(`${name}-co-${co}`);
        }
        await js(
          "{ const e = document.getElementById('set-co-nut'); e.value = 'vua'; e.onchange(); } 1",
        );
        check(
          rong[1] < rong[0] && (kin ? rong[2] === rong[0] : rong[2] > rong[0]),
          `Nhỏ nhỏ hơn Vừa, Lớn lớn hơn (màn hết chỗ thì bằng): ${rong.map((x) => x.toFixed(1))}`,
        );
      }
      if (HUD === "cung") check(m.brk !== "skills", `nút Đột phá nằm ở ${m.brk}`);
      for (let i = 0; i < m.panels.length; i++)
        for (let j = i + 1; j < m.panels.length; j++)
          if (gapOf(m.panels[i], m.panels[j]) <= 0)
            check(false, `${m.panels[i].id} đè ${m.panels[j].id}`);
      console.log(
        "    " + m.panels.map((p) => `${p.id} ${[p.x, p.y, p.w, p.h].map(Math.round)}`).join(" | "),
      );
      await shot(name);
      // Người ở bốn góc + giữa bốn cạnh bản đồ: camera chừa lề nên TÊN trên đầu không nằm dưới bảng hay nút nào (mục 150.1)
      const spots = JSON.parse(
        await js(`(async () => {
        const sc = window.__scene, me = sc.me(), out = [];
        const raf = () => new Promise((r) => requestAnimationFrame(r));
        const keep = { x: sc.predX, y: sc.predY };
        const go = async (x, y) => {
          me.x = me.px = sc.predX = x; me.y = me.py = sc.predY = y; sc.pending.length = 0;
          let last = '', same = 0;
          for (let i = 0; i < 240 && same < 6; i++) {
            await raf();
            const e = sc.players.get(sc.sid);
            if (Math.hypot(e.root.x - x, e.root.y - y) > 2) { e.root.setPosition(x, y); sc.cameras.main.centerOn(x, y); same = 0; continue; }
            const v = sc.cameras.main.worldView, cur = [v.x, v.y].map(Math.round).join();
            same = cur === last ? same + 1 : 0; last = cur;
          }
        };
        const seen = (e) => e.checkVisibility({ opacityProperty: true, visibilityProperty: true });
        const W = sc.map.worldW, H = sc.map.worldH, m = 40;
        for (const [ten, x, y] of [['trên trái', m, m], ['trên', W / 2, m], ['trên phải', W - m, m], ['phải', W - m, H / 2], ['dưới phải', W - m, H - m], ['dưới', W / 2, H - m], ['dưới trái', m, H - m], ['trái', m, H / 2]]) {
          await go(x, y);
          const b = sc.players.get(sc.sid).label.getBounds(), cam = sc.cameras.main, v = cam.worldView, ds = sc.scale.displayScale;
          const at = (wx, wy) => [(wx - v.x) * cam.zoom / ds.x, (wy - v.y) * cam.zoom / ds.y];
          const [l, t] = at(b.left, b.top), [r, d] = at(b.right, b.bottom);
          const hit = [...document.querySelectorAll('#ui .panel, #ui button, #minimap-wrap, #dpad')]
            .filter((e) => !e.closest('[role="dialog"], dialog, .modal') && seen(e))
            .filter((e) => { const q = e.getBoundingClientRect(); return q.width > 0 && Math.min(r, q.right) - Math.max(l, q.left) > 2 && Math.min(d, q.bottom) - Math.max(t, q.top) > 2; })
            .map((e) => e.id || e.className);
          // Mũi tên Dẫn đường (mục 152.2) về tám phía, chỉ tính đích nằm trong bản đồ: không nút / bảng nào che đầu mũi tên
          const kin = [], cu = sc.resolveQuestTarget, cuId = window.__ui.getTrackingQuestId;
          window.__ui.getTrackingQuestId = () => 'nhap_the';
          for (let i = 0; i < 8; i++) {
            const tx = x + Math.cos(i * Math.PI / 4) * 300, ty = y + Math.sin(i * Math.PI / 4) * 300;
            if (tx < 0 || ty < 0 || tx > W || ty > H) continue;
            sc.resolveQuestTarget = () => ({ x: tx, y: ty });
            sc.syncQuestNav();
            const [ax, ay] = at(sc.navArrow.x, sc.navArrow.y);
            const tron = ${JSON.stringify(Object.keys(ROUND))};
            const de = [...document.querySelectorAll('#ui .panel, #ui button, #minimap-wrap, #dpad')]
              .filter((e) => !e.closest('[role="dialog"], dialog, .modal') && seen(e))
              .filter((e) => {
                const q = e.getBoundingClientRect();
                if (!q.width) return false;
                // nút tròn đo theo hình tròn, còn lại theo hộp; đầu mũi tên coi là hình tròn bán kính 8
                if (tron.includes(e.id)) return Math.hypot(ax - q.left - q.width / 2, ay - q.top - q.height / 2) < q.width / 2 + 8;
                return Math.hypot(Math.max(0, q.left - ax, ax - q.right), Math.max(0, q.top - ay, ay - q.bottom)) < 8;
              });
            if (!sc.navArrow.visible) kin.push(i * 45 + ' độ không hiện');
            else if (de.length) kin.push(i * 45 + ' độ cách ' + Math.round(Math.hypot(sc.navArrow.x - x, sc.navArrow.y - y + 8)) + ' dưới ' + de.map((e) => e.id || e.className).join('+'));
          }
          sc.resolveQuestTarget = cu; window.__ui.getTrackingQuestId = cuId;
          out.push({ ten, kin, hop: [l, t, r, d].map(Math.round), hit, ngoai: l < 0 || t < 0 || r > innerWidth || d > innerHeight });
        }
        await go(keep.x, keep.y);
        return JSON.stringify(out);
      })()`),
      );
      const covered = spots.filter((s) => s.hit.length || s.ngoai);
      check(
        covered.length === 0,
        `tên người không bị che ở góc / mép bản đồ${bad(covered.map((s) => `${s.ten} [${s.hop}] ${s.hit.join("+") || "ngoài màn"}`))}`,
      );
      const arrows = spots.filter((s) => s.kin.length);
      check(
        arrows.length === 0,
        `mũi tên Dẫn đường không bị nút / bảng che${bad(arrows.map((s) => `${s.ten}: ${s.kin.join(", ")}`))}`,
      );
      // Mục tiêu đang khoá nằm dưới bảng chỉ số: bảng mờ; mục tiêu đi chỗ khác: rõ lại (mục 149.4)
      const dim = JSON.parse(
        await js(`(async () => {
        const sc = window.__scene, hud = document.getElementById('hud');
        const until = async (f) => { const end = performance.now() + 8000; while (performance.now() < end) { if (f()) return true; await new Promise((r) => setTimeout(r, 50)); } return f(); };
        const put = (cx, cy) => { const cam = sc.cameras.main, v = cam.worldView, ds = sc.scale.displayScale; return { x: v.x + cx * ds.x / cam.zoom, y: v.y + cy * ds.y / cam.zoom }; };
        const q = hud.getBoundingClientRect();
        const a = put(q.left + q.width / 2, q.top + q.height / 2);
        const mon = { kind: 'lang', x: a.x, y: a.y, angle: 0, hp: 100, maxHp: 100, fx: 0, elite: 0 };
        sc.state.monsters.set('che1', mon);
        await until(() => sc.monsters.has('che1'));
        sc.setLockedTarget('che1'); sc.targetPinned = true;
        const mo = await until(() => hud.classList.contains('mo-vi-che') && parseFloat(getComputedStyle(hud).opacity) < 0.5);
        const b = put(innerWidth / 2 + 30, innerHeight / 2);
        mon.x = b.x; mon.y = b.y;
        const ro = await until(() => !hud.classList.contains('mo-vi-che') && parseFloat(getComputedStyle(hud).opacity) > 0.95);
        sc.setLockedTarget(null); sc.state.monsters.delete('che1');
        return JSON.stringify({ mo, ro });
      })()`),
      );
      check(
        dim.mo && dim.ro,
        `bảng chỉ số mờ khi che mục tiêu rồi rõ lại (${JSON.stringify(dim)})`,
      );
      // Các bảng ít gặp (đội bốn người + nhiệm vụ mở, bí cảnh, quyết đấu, thanh trùm): không bảng nào đè lên nút / D-pad, bảng nằm trong màn
      const rare = JSON.parse(
        await js(`(async () => {
        const ui = window.__ui, $ = (id) => document.getElementById(id), out = [];
        const wait = () => new Promise((r) => setTimeout(r, 150));
        const keys = [...${JSON.stringify(ids)}, 'dpad'];
        // cột trái tự cuộn khi dài: chỉ tính phần nhìn thấy
        const boxOf = (e) => {
          const p = e.getBoundingClientRect(), col = e.closest('#hud-col-left');
          if (!col || getComputedStyle(col).overflowY === 'visible') return p;
          const c = col.getBoundingClientRect();
          return new DOMRect(p.x, p.y, Math.max(0, Math.min(p.right, c.right) - p.x), Math.max(0, Math.min(p.bottom, c.bottom) - p.y));
        };
        const look = (ten, panels) => {
          lat(ten, panels);
          const vis = panels.map($).filter((e) => e && e.checkVisibility() && e.getBoundingClientRect().width > 0);
          const loi = [];
          for (const e of vis) {
            const p = boxOf(e);
            if (p.left < 0 || p.top < 0 || p.right > innerWidth + 1 || p.bottom > innerHeight + 1) loi.push(e.id + ' ra ngoài màn');
            for (const k of keys) {
              const b = $(k), q = b.getBoundingClientRect();
              if (b.checkVisibility() && q.width > 0 && Math.min(p.right, q.right) - Math.max(p.left, q.left) > 2 && Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > 2) loi.push(e.id + ' đè ' + k);
            }
          }
          out.push({ ten, hop: vis.map((e) => { const p = boxOf(e); return e.id + ' ' + [p.x, p.y, p.width, p.height].map(Math.round); }), loi });
        };
        // "Đổi bên nút" (#3884): bật lên thì mỗi hộp phải nằm đúng chỗ ảnh gương của nó qua trục dọc, nên mọi kiểm khe / đè ở trên đúng cho cả hai bên
        const root = document.documentElement;
        const lat = (ten, them) => {
          const list = [...new Set([...keys, ...them, 'hud', 'minimap-wrap', 'chat', 'btn-menu', 'joyzone'])].map($).filter((e) => e && e.checkVisibility() && e.getBoundingClientRect().width > 0);
          const at = () => list.map((e) => { const r = e.getBoundingClientRect(); const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return [r.left, r.right, r.top, r.width, r.height, e.tagName !== 'BUTTON' || e.contains(t)]; });
          root.dataset.tay = 'phai'; const a = at();
          root.dataset.tay = 'trai'; const b = at();
          root.dataset.tay = 'phai';
          const loi = list.flatMap((e, i) => Math.abs(innerWidth - a[i][1] - b[i][0]) > 1 || [2, 3, 4].some((k) => Math.abs(a[i][k] - b[i][k]) > 1) || a[i][5] !== b[i][5] ? [e.id + ' ' + b[i].map(Number).map(Math.round) + ' thay vì ' + [innerWidth - a[i][1], innerWidth - a[i][0], ...a[i].slice(2)].map(Number).map(Math.round)] : []);
          out.push({ ten: 'đổi bên: ' + ten, hop: [list.length + ' hộp lật gương'], loi });
        };
        const name = window.__scene.me().name;
        const mem = (n, hp) => ({ name: n, realm: 1, tier: 1, hp, maxHp: 100, online: true, map: 'lac_ha' });
        ui.onParty({ leader: name, members: [mem(name, 90), mem('Dao Huu Hai Nguyet', 70), mem('Dau Si Ha', 50), mem('Tieu Van', 20)] });
        ui.onQuests({ active: [{ id: 'nhap_the', step: 0, count: 0 }, { id: 'tru_tho', step: 0, count: 2 }], done: [], dailyDone: [] });
        const gap = ['quest-tracker', 'party-panel'].filter((id) => $(id).classList.contains('collapsed'));
        const bam = () => gap.forEach((id) => $(id === 'quest-tracker' ? 'qt-toggle' : 'party-btn-toggle').click());
        await wait(); look('đội + nhiệm vụ thu gọn', ['party-panel', 'quest-tracker', 'hud']);
        {
          // khung chat vừa có tin (rộng nhất lúc thu gọn) không đè cột trái; ép trạng thái, không chờ hẹn giờ
          const chat = $('chat'), nghi = chat.classList.contains('idle');
          chat.classList.remove('idle');
          const c = chat.getBoundingClientRect();
          const de = ['hud', 'party-panel', 'quest-tracker'].filter((id) => { const r = boxOf($(id)); return Math.min(c.right, r.right) - Math.max(c.left, r.left) > -4 && Math.min(c.bottom, r.bottom) - Math.max(c.top, r.top) > -4; });
          out.push({ ten: 'chat vừa có tin', hop: [[c.left, c.top, c.width, c.height].map(Math.round).join()], loi: de.map((id) => 'đè ' + id) });
          chat.classList.toggle('idle', nghi);
        }
        if (innerHeight > innerWidth && ${HUD === "cung"}) {
          // Dòng báo (#3998): thường thì nằm dưới chat và nhãn Nhiệm vụ; có thanh trùm / chữ gục / bí cảnh thì về chỗ cũ, không đè thanh trùm và chữ gục. Đo đồng bộ: vòng cập nhật tự ẩn lại thanh trùm
          const t = $('toast');
          t.style.top = ''; t.innerHTML = '<p class="bad">Túi đồ đã đầy, không nhặt được</p>';
          const cham = (ids) => ids.filter((id) => { const e = typeof id === 'string' ? $(id) : id, r = e.getBoundingClientRect(), b = t.firstElementChild.getBoundingClientRect(); return e.checkVisibility() && r.width > 0 && Math.min(b.right, r.right) > Math.max(b.left, r.left) && Math.min(b.bottom, r.bottom) > Math.max(b.top, r.top); }).map((id) => 'đè ' + (id.id || id));
          const do1 = (ten, ids) => { const b = t.firstElementChild.getBoundingClientRect(); out.push({ ten: 'dòng báo: ' + ten, hop: [[b.left, b.top, b.width, b.height].map(Math.round).join()], loi: cham(ids) }); return b.top; };
          $('party-panel').hidden = true;
          const duoi = do1('ngoài cảnh', ['hud', 'minimap-wrap', 'chat', 'qt-toggle']);
          $('party-panel').hidden = false;
          const ve = (ten, lam, tra, ids) => { lam(); const y = do1(ten, ids); if (y >= duoi) out.at(-1).loi.push('không về chỗ cũ'); tra(); };
          ve('có thanh trùm', () => { $('boss-bar').hidden = false; }, () => { $('boss-bar').hidden = true; }, ['boss-bar']);
          ve('đang gục', () => { $('death').hidden = false; }, () => { $('death').hidden = true; }, [$('death').firstElementChild]);
          ve('bí cảnh', () => document.body.classList.add('in-dungeon'), () => document.body.classList.remove('in-dungeon'), []);
          ve('quyết đấu', () => document.body.classList.add('in-duel'), () => document.body.classList.remove('in-duel'), []);
          {
            // biểu ngữ trùm thế giới lúc báo trước (chưa có thanh trùm): dòng báo xuống dưới nó; --wb-h do ResizeObserver của ui.ts ghi sau khi vẽ
            const wb = $('wb-banner');
            $('wb-title').textContent = 'Trùm thế giới: Hàn Phách Cổ Long'; $('wb-timer-label').textContent = 'Xuất hiện sau'; $('wb-timer').textContent = '05:00';
            wb.hidden = false; await wait();
            if (!wb.checkVisibility()) out.push({ ten: 'biểu ngữ trùm thế giới', hop: [], loi: ['không hiện'] });
            do1('có biểu ngữ trùm thế giới', ['wb-banner', 'hud', 'minimap-wrap', 'chat', 'qt-toggle']);
            wb.hidden = true; await wait();
            const y = do1('biểu ngữ đã tắt', ['chat']);
            if (Math.abs(y - duoi) > 1) out.at(-1).loi.push('không về dưới chat');
          }
          t.innerHTML = '';
        }
        bam(); await wait(); look('đội + nhiệm vụ mở', ['party-panel', 'quest-tracker', 'hud']);
        bam();
        ui.onDungeonState({ phase: 'running', deadlineInMs: 300000, mobsLeft: 7, boss: { hp: 800, maxHp: 1000 }, members: [1, 2, 3, 4].map((i) => ({ name: 'Dao Huu So ' + i, hp: 50, maxHp: 100, alive: true })) });
        $('dungeon-hud').hidden = false; await wait(); look('bí cảnh', ['dungeon-hud']); $('dungeon-hud').hidden = true; document.body.classList.remove('in-dungeon');
        ui.onParty({ leader: '', members: [] });
        ui.onDuelState({ phase: 'fight', opponent: 'Dao Huu Hai Nguyet', startsInMs: 0, endsInMs: 90000 });
        await wait(); look('quyết đấu', ['duel-hud']); $('duel-hud').hidden = true; document.body.classList.remove('in-duel');
        $('boss-bar').hidden = false; look('trùm', ['boss-bar']); $('boss-bar').hidden = true;
        // khung chat lâu không có tin thì nghỉ (chỉ còn nút mở): ép trạng thái đó, không chờ hẹn giờ
        for (const nghi of [true, false]) { $('chat').classList.toggle('idle', nghi); lat(nghi ? 'chat nghỉ' : 'chat vừa có tin', []); }
        return JSON.stringify(out);
      })()`),
      );
      for (const r of rare)
        check(
          r.hop.length > 0 && r.loi.length === 0,
          `${r.ten}: ${r.hop.join(" | ")}${bad(r.loi)}`,
        );
      if (HUD === "cung") {
        // Nhãn Nhiệm vụ (#3884): hình + tiến độ; chạm thật = mũi tên, không mở bảng; giữ thật = mở bảng
        const label = () =>
          js(`(() => {
          const e = document.getElementById('qt-toggle'), q = e.getBoundingClientRect(), c = document.getElementById('qt-hinh');
          const px = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
          return JSON.stringify({ x: q.x + q.width / 2, y: q.y + q.height / 2, w: q.width, h: q.height, chu: document.getElementById('qt-tien-do').textContent,
            hinh: c.checkVisibility() && px.some((v, i) => i % 4 === 3 && v > 200), thu: e.getAttribute('aria-expanded'), hit: e.contains(document.elementFromPoint(q.x + q.width / 2, q.y + q.height / 2)) });
        })()`).then(JSON.parse);
        await js(
          `window.__dan = 0; { const sc = window.__scene; sc.__goc ??= sc.showQuestNav; sc.showQuestNav = function (id) { window.__dan++; return sc.__goc.call(this, id); }; } window.__ui.onQuests({ active: [{ id: 'tru_tho', step: 0, count: 2 }], done: [], dailyDone: [] }); 1`,
        );
        await new Promise((r) => setTimeout(r, 200));
        const a = await label();
        check(
          a.hinh && /^2\/\d+$/.test(a.chu) && a.h >= 44 && a.hit,
          `nhãn Nhiệm vụ có hình và tiến độ (${JSON.stringify(a)})`,
        );
        await shot(`${name}-nhan`);
        await js(
          "window.__ui.onQuests({ active: [{ id: 'nhap_the', step: 0, count: 0 }], done: [], dailyDone: [] }); 1",
        );
        const npc = await label();
        check(
          npc.hinh && npc.chu === "Tới gặp",
          `bước nói chuyện: hình NPC (${npc.chu}, rộng ${Math.round(npc.w)})`,
        );
        await js(
          "window.__ui.onQuests({ active: [{ id: 'tru_tho', step: 0, count: 2 }], done: [], dailyDone: [] }); 1",
        );
        const touch = (type) =>
          send("Input.dispatchTouchEvent", {
            type,
            touchPoints: type === "touchStart" ? [{ id: 1, x: a.x, y: a.y }] : [],
          });
        const open = () => js("window.__ui.isQuestModalOpen()");
        await touch("touchStart");
        await touch("touchEnd");
        const led = await waitUntilTrue(() => js("window.__dan === 1"), 5000, 50);
        const b = await label();
        check(
          led &&
            !(await open()) &&
            b.thu === a.thu &&
            (await js("window.__scene.navArrow.visible")),
          "chạm nhãn: hiện mũi tên, không mở bảng",
        );
        await touch("touchStart");
        const held = await waitUntilTrue(open, 5000, 50);
        await touch("touchEnd");
        await new Promise((r) => setTimeout(r, 300));
        check(
          held && (await open()) && (await js("window.__dan === 1")),
          "giữ nhãn: mở bảng Nhiệm vụ, nhả ra bảng vẫn mở",
        );
        await js("window.__ui.toggleQuestModal(false); 1");
        // Phản hồi khi chạm (#3884): chạm thật = sáng + rung ngay khi còn giữ, nhả thì tắt; đan đang hồi = số giây + rung hai nhịp, không gửi
        await js(`(() => {
          window.__rung = []; Object.defineProperty(navigator, 'vibrate', { configurable: true, value: (p) => { window.__rung.push(p); return true; } });
          const ui = window.__ui, sc = window.__scene, id = document.getElementById('quick-1').dataset.itemId;
          window.__gui = []; sc.room.__gui ??= sc.room.send.bind(sc.room); sc.room.send = (t, m) => { window.__gui.push(t); return sc.room.__gui(t, m); };
          ui.onInv({ slots: [{ itemId: id, qty: 5 }, ...Array(23).fill(null)], cd: { [id]: 30000 } });
          return 1;
        })()`);
        const pressed = async (id) => {
          const q = JSON.parse(
            await js(
              `(() => { const r = document.getElementById('${id}').getBoundingClientRect(); window.__rung.length = window.__gui.length = 0; window.__scene.recordCombat(); return JSON.stringify([r.x + r.width / 2, r.y + r.height / 2]); })()`,
            ),
          );
          const at = (type, touchPoints) => send("Input.dispatchTouchEvent", { type, touchPoints });
          const look = `(() => { const e = document.getElementById('${id}'); return e.classList.contains('dang-an') && getComputedStyle(e).filter.includes('1.5'); })()`;
          await at("touchStart", [{ id: 1, x: q[0], y: q[1] }]);
          const on = await waitUntilTrue(() => js(look), 5000, 30);
          await at("touchEnd", []);
          const off = await waitUntilTrue(() => js(`!(${look})`), 5000, 30);
          return {
            on,
            off,
            ...JSON.parse(await js("JSON.stringify({ rung: window.__rung, gui: window.__gui })")),
          };
        };
        const med = await pressed("btn-target");
        check(
          med.on && med.off && med.rung[0] === 10,
          `chạm nút: sáng ngay, nhả thì tắt, rung (${JSON.stringify(med)})`,
        );
        const cdText = await waitUntilTrue(
          () => js("/^(30|2\\d)$/.test(document.querySelector('#quick-1 .cdn').textContent)"),
          5000,
          50,
        );
        const pill = await pressed("quick-1");
        check(
          cdText &&
            pill.on &&
            pill.rung.length === 2 &&
            pill.rung[1].length === 3 &&
            !pill.gui.includes("useItem"),
          `đan đang hồi: có số giây, rung hai nhịp, không gửi (${JSON.stringify(pill)})`,
        );
        // Giữ ô để đổi (#3884): giữ thật, trượt tới một ô rồi thả = gửi đổi; thả chỗ khác = huỷ; chạm nhanh = tung như cũ
        const holdSlot = async (id, where) => {
          const q = JSON.parse(
            await js(
              `(() => { const sc = window.__scene; sc.lastCombatAt = 0; sc.setLockedTarget(null); window.__tin = []; sc.room.__tin ??= sc.room.send; sc.room.send = function (t, m) { window.__tin.push([t, m]); if (t !== 'skillSlot') return sc.room.__tin.call(this, t, m); }; const r = document.getElementById('${id}').getBoundingClientRect(); return JSON.stringify([r.x + r.width / 2, r.y + r.height / 2]); })()`,
            ),
          );
          const at = (type, x, y) =>
            send("Input.dispatchTouchEvent", {
              type,
              touchPoints: type === "touchEnd" ? [] : [{ id: 1, x, y }],
            });
          let box = null;
          // gửi liền nhau, không chờ từng lệnh: máy chậm mà chờ thì cú chạm nhanh thành cú giữ
          if (where === "chạm") await Promise.all([at("touchStart", q[0], q[1]), at("touchEnd")]);
          else {
            await at("touchStart", q[0], q[1]);
            await waitUntilTrue(() => js("Boolean(document.getElementById('giu-o'))"), 5000, 40);
            box = JSON.parse(
              await js(
                `(() => { const g = document.getElementById('giu-o'); if (!g) return 'null'; const r = g.getBoundingClientRect(); return JSON.stringify({ r: [r.left, r.top, r.right, r.bottom], o: [...g.children].map((e) => { const c = e.getBoundingClientRect(); return [c.x + c.width / 2, c.y + c.height / 2, e.textContent, e.scrollWidth > e.clientWidth || e.scrollHeight > e.clientHeight || e.querySelector('small').scrollWidth > e.querySelector('small').clientWidth || e.querySelector('small').scrollHeight > e.querySelector('small').clientHeight + 3]; }) }); })()`,
              ),
            );
            if (SHOTS) await shot(`${name}-giu-${id}`);
            const to = where === "chọn" && box ? box.o.at(-1) : [w / 2, 4];
            await at("touchMove", to[0], to[1]);
            await at("touchEnd");
          }
          await waitUntilTrue(() => js("!document.getElementById('giu-o')"), 5000, 40);
          const gui = JSON.parse(
            await js(
              "JSON.stringify(window.__tin.filter(([t]) => t === 'skillSlot' || t === 'cast' || t === 'useItem'))",
            ),
          );
          return { box, gui };
        };
        const inView = (b) => b && b.r[0] >= 0 && b.r[1] >= 0 && b.r[2] <= w && b.r[3] <= h;
        // ngưỡng 3 px: tên ba dòng đủ chỗ vẫn dư 2 px (làm tròn + đệm của phông), thiếu chỗ thì dư 13 px
        // sổ thêm tám chiêu chưa gắn, hai chiêu vừa dùng (một chiêu tên ba dòng): bảng đủ sáu ô, chiêu vừa dùng đứng đầu
        await js(`(() => {
          const sc = window.__scene, slots = [2, 3, 4, 5].map((n) => sc.skills.skillAt(n));
          const them = ['liet_dia_nhat_quyen', 'bang_tien_vu', 'bon_thach_quyen', 'han_quang_tien', 'cuong_phong_vu', 'han_phach_chu', 'bang_hoa_loan', 'chu_canh_dao_hong'];
          localStorage.setItem('tg_chieu_gan_day', JSON.stringify(['han_quang_tien', 'liet_dia_nhat_quyen']));
          // giữ cả chiêu đã học: bỏ bớt rồi trả lại thì sổ sau bị coi là vừa học, hộp hỏi gắn ô bật lên
          const cu = sc.skills.learnedList().map((x) => x.def.id);
          sc.onSkills({ learned: Object.fromEntries([...cu, ...slots, ...them].map((id) => [id, 1])), slots, cd: [0, 0, 0, 0], cdMax: [0, 0, 0, 0] });
        })()`);
        const swap = await holdSlot("sk-slot3", "chọn");
        check(
          inView(swap.box) &&
            swap.box.o.length === 6 &&
            !swap.box.o.some((o) => o[3]) &&
            swap.gui.length === 1 &&
            swap.gui[0][0] === "skillSlot" &&
            swap.gui[0][1].slot === 3,
          `giữ ô chiêu rồi thả vào một chiêu: đủ sáu ô, không cắt chữ, đổi, không tung (${JSON.stringify(swap)})`,
        );
        const drop = await holdSlot("sk-slot3", "huỷ");
        await js("window.__mockSkills.emit(); 1");
        check(drop.box && drop.gui.length === 0, `thả ra ngoài: huỷ (${JSON.stringify(drop.gui)})`);
        await js(`(() => {
          localStorage.removeItem('tg_o_dan_1'); localStorage.removeItem('tg_o_dan_2');
          const s = ['hoi_huyet_dan', 'hoi_linh_dan', 'tu_khi_dan'].map((itemId) => ({ itemId, qty: 3 }));
          window.__ui.onInv({ slots: [...s, ...Array(21).fill(null)], cd: {} });
        })()`);
        const pillOf = () => js("document.getElementById('quick-1').dataset.itemId");
        const before = await pillOf();
        const dan = await holdSlot("quick-1", "chọn");
        const after = await pillOf();
        check(
          inView(dan.box) &&
            dan.gui.length === 0 &&
            before === "hoi_huyet_dan" &&
            after === "tu_khi_dan",
          `giữ ô đan: đổi loại, không dùng (${before} -> ${after}, ${JSON.stringify(dan)})`,
        );
        const use = await holdSlot("quick-1", "chạm");
        check(
          use.gui.length === 1 && use.gui[0][0] === "useItem",
          `chạm nhanh ô đan: dùng đúng một lần (${JSON.stringify(use.gui)})`,
        );
        // Thẻ mặc nhanh (#3884): nhận món tốt hơn hẳn thì mời mặc; máy chủ giả đổi đồ khi nhận `equip` / `unequip`
        await js(`(() => {
          const sc = window.__scene, ui = window.__ui, me = sc.me();
          sc.setLockedTarget(null); sc.lastCombatAt = Date.now();
          me.weapon = ''; window.__mac = []; sc.room.__mac ??= sc.room.send;
          const bag = Array(24).fill(null); bag[5] = { itemId: 'lang_nha_kiem', qty: 1 };
          const tin = (gained) => ui.onInv({ slots: [...bag], cd: {}, ...(gained ? { gained } : {}) });
          sc.room.send = function (t, m) {
            if (t !== 'equip' && t !== 'unequip') return sc.room.__mac.call(this, t, m);
            window.__mac.push([t, m.slot]);
            const cu = me.weapon;
            if (t === 'equip') { me.weapon = bag[m.slot].itemId; bag[m.slot] = cu ? { itemId: cu, qty: 1 } : null; }
            else { me.weapon = ''; bag[0] = { itemId: cu, qty: 1 }; }
            tin();
          };
          window.__nhan = (i, itemId) => { bag.fill(null); bag[i] = { itemId, qty: 1 }; tin([{ itemId, qty: 1 }]); };
          window.__nhan(5, 'lang_nha_kiem');
        })()`);
        const cardUp = (ms) =>
          waitUntilTrue(() => js("Boolean(document.querySelector('#mac-nhanh button'))"), ms, 50);
        const cardGone = (ms) =>
          waitUntilTrue(() => js("!document.getElementById('mac-nhanh')"), ms, 50);
        // chỗ đứng kiểm ở mọi khung; luồng đợi / mặc / hoàn tác không phụ thuộc khung nên chỉ chạy ở một khung dọc và một khung ngang
        const full = scheme === SCHEMES[0] && (w === 390 || w === 844);
        const inFight = full && (await cardUp(1200));
        await js("window.__scene.lastCombatAt = 0; 1");
        const offered = await cardUp(8000);
        // chờ thẻ được đặt chỗ rồi mới đo
        await waitUntilTrue(
          () => js("Boolean(document.getElementById('mac-nhanh')?.style.left)"),
          5000,
          50,
        );
        const the = JSON.parse(
          await js(`(() => {
          const c = document.getElementById('mac-nhanh'); if (!c) return 'null';
          const r = c.getBoundingClientRect(), b = c.querySelector('button').getBoundingClientRect();
          const de = [...document.querySelectorAll('#ui button, #dpad, #minimap-wrap')].filter((e) => !c.contains(e) && !e.closest('[role="dialog"], dialog, .modal') && e.checkVisibility())
            .filter((e) => { const q = e.getBoundingClientRect(); return q.width > 0 && Math.min(r.right, q.right) > Math.max(r.left, q.left) && Math.min(r.bottom, q.bottom) > Math.max(r.top, q.top); }).map((e) => e.id || e.className);
          const nguoi = Math.min(r.right, innerWidth / 2 + 60) - Math.max(r.left, innerWidth / 2 - 60) > 0 && Math.min(r.bottom, innerHeight / 2 + 25) - Math.max(r.top, innerHeight / 2 - 65) > 0;
          return JSON.stringify({ r: [r.left, r.top, r.right, r.bottom].map(Math.round), nut: [b.width, b.height].map(Math.round), de, nguoi, chu: c.innerText.split('\\n').filter(Boolean) });
        })()`),
        );
        await shot(`${name}-mac-nhanh`);
        check(
          !inFight &&
            offered &&
            the &&
            the.r[0] >= 0 &&
            the.r[1] >= 0 &&
            the.r[2] <= w &&
            the.r[3] <= h &&
            the.nut[0] >= 48 &&
            the.nut[1] >= 48 &&
            the.de.length === 0 &&
            !the.nguoi &&
            the.chu.join().includes("▲"),
          `thẻ mặc nhanh: đợi đánh xong, trong màn, không đè nút / người (${JSON.stringify({ inFight, offered, the })})`,
        );
        const tapCard = async () => {
          await waitUntilTrue(
            () => js("document.querySelector('#mac-nhanh button')?.disabled === false"),
            5000,
            50,
          );
          await new Promise((r) => setTimeout(r, 450)); // qua khoảng chặn cú chạm theo đà
          const q = JSON.parse(
            await js(
              "(() => { const r = document.querySelector('#mac-nhanh button')?.getBoundingClientRect(); return JSON.stringify(r ? [r.x + r.width / 2, r.y + r.height / 2] : null); })()",
            ),
          );
          if (!q) return;
          await Promise.all([
            send("Input.dispatchTouchEvent", {
              type: "touchStart",
              touchPoints: [{ id: 1, x: q[0], y: q[1] }],
            }),
            send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }),
          ]);
        };
        const undoUp = () =>
          waitUntilTrue(
            () => js("document.querySelector('#mac-nhanh button')?.textContent === 'Hoàn tác'"),
            5000,
            50,
          );
        const macOf = () => js("JSON.stringify([window.__mac, window.__scene.me().weapon])");
        if (full) {
          // ô trống -> mặc -> hoàn tác = tháo; đang mặc món kém -> mặc -> hoàn tác = mặc lại món cũ
          await tapCard();
          const undo1 = await undoUp();
          await tapCard();
          const gone1 = await cardGone(5000);
          const mac1 = await macOf();
          check(
            undo1 && gone1 && mac1 === '[[["equip",5],["unequip","weapon"]],""]',
            `mặc rồi hoàn tác khi ô trống: tháo ra (${mac1})`,
          );
          await js(
            "window.__mac.length = 0; window.__scene.me().weapon = 'lang_nha_kiem'; window.__scene.me().realm = Math.max(3, window.__scene.me().realm); 1",
          );
          await js(
            "new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => { window.__nhan(7, 'hac_ho_kiem'); r(1); })))",
          );
          const up2 = await cardUp(8000);
          await tapCard();
          const undo2 = await undoUp();
          await tapCard();
          const gone2 = await cardGone(5000);
          const mac2 = await macOf();
          check(
            up2 && undo2 && gone2 && mac2 === '[[["equip",7],["equip",7]],"lang_nha_kiem"]',
            `mặc rồi hoàn tác khi đang mặc món khác: mặc lại món cũ (${mac2})`,
          );
          // không chạm thì 8 giây sau tự mất, không gửi gì (một khung là đủ)
          if (w === 844) {
            const song = JSON.parse(
              await js(`(async () => {
            const until = async (f, ms) => { const end = performance.now() + ms; while (performance.now() < end && !f()) await new Promise((r) => setTimeout(r, 30)); return f(); };
            window.__mac.length = 0; window.__nhan(7, 'hac_ho_kiem');
            const the = () => document.getElementById('mac-nhanh');
            const len = await until(() => Boolean(the()), 8000), t = performance.now();
            const mat = await until(() => !the(), 15000);
            return JSON.stringify({ len, mat, ms: Math.round(performance.now() - t), gui: window.__mac.length });
          })()`),
            );
            check(
              song.len && song.mat && song.ms > 7000 && song.gui === 0,
              `thẻ không ai chạm: khoảng 8 giây tự mất (${JSON.stringify(song)})`,
            );
          }
        } else {
          await js("window.__ui.onInv({ slots: Array(24).fill(null), cd: {} }); 1"); // món rời túi: thẻ tự đóng
          check(await cardGone(5000), "món rời túi: thẻ tự đóng");
        }
        await js(
          "window.__scene.room.send = window.__scene.room.__mac; window.__scene.room.__mac = undefined; 1",
        );
        // Ô "Đổi bên nút" ở Cài đặt: bấm là đổi ngay và nhớ; chạm vào nửa phải thì cần nổi chạy, chạm nửa trái thì không
        if (w === 844 && scheme === "joystick") {
          const tay = () =>
            js(
              "JSON.stringify([document.documentElement.dataset.tay, localStorage.getItem('tg_tay')])",
            );
          const stick = async (x) => {
            await send("Input.dispatchTouchEvent", {
              type: "touchStart",
              touchPoints: [{ id: 1, x, y: h - 30 }],
            });
            await send("Input.dispatchTouchEvent", {
              type: "touchMove",
              touchPoints: [{ id: 1, x: x - 40, y: h - 30 }],
            });
            const on = await js("window.__joystick.active && window.__joystick.x < -0.5");
            await send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
            return on;
          };
          const right0 = await stick(w - 300);
          await js("document.getElementById('set-tay-trai').click(); 1");
          const on = await tay();
          const right = await stick(w - 300);
          await shot(`${name}-tay-trai`);
          await js("document.getElementById('set-tay-trai').click(); 1");
          const off = await tay();
          check(
            on === '["trai","trai"]' && off === '["phai","phai"]' && right && !right0,
            `ô Đổi bên nút: đổi ngay, nhớ, cần nổi sang nửa phải (${on} ${off} ${right0} ${right})`,
          );
        }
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
          // ☰ mở tấm Menu kiểu mới (chunk nạp lúc bấm); ô và nút Đóng đủ cỡ chạm
          document.getElementById('btn-menu').click();
          const tam = () => document.querySelector('#menu-moi:not([hidden]) .mmoi-sheet');
          for (const end = performance.now() + 15000; !tam() && performance.now() < end; ) await wait();
          await Promise.all((tam()?.getAnimations() ?? []).map((a) => a.finished)); // tấm trượt lên 24 px
          const nut = [...(tam()?.querySelectorAll('button') ?? [])].map(box);
          const root = document.documentElement;
          root.dataset.tay = 'trai'; const trai = tam() && box(tam()); root.dataset.tay = 'phai';
          const o = { up, trai, menu: tam() && box(tam()), nut: nut.length, be: nut.filter((n) => n.w < 44 || n.h < 44).length };
          return JSON.stringify(o);
        })()`),
        );
        check(
          r.up.btn.h >= 44 && r.up.btn.y >= r.up.exp.y + r.up.exp.h && r.up.btn.y - r.up.exp.y < 30,
          `đủ tu vi: Đột phá dưới thanh tu vi, cao ${r.up.btn.h}`,
        );
        check(
          r.menu?.w > 0 && r.menu.x >= 0 && r.menu.x + r.menu.w <= w && r.menu.y + r.menu.h <= h,
          `menu mở nằm trong màn (${r.menu && Object.values(r.menu).map(Math.round)})`,
        );
        check(
          r.menu && Math.abs(w - r.menu.x - r.menu.w - r.trai.x) <= 1 && r.trai.y === r.menu.y,
          `đổi bên: tấm Menu lật gương (${r.trai && Object.values(r.trai).map(Math.round)})`,
        );
        check(r.nut >= 6 && r.be === 0, `tấm Menu: ${r.nut} nút, ${r.be} nút dưới 44 px`);
        await shot(`${name}-menu`);
        const dong = await js(
          "document.querySelector('#menu-moi .mmoi-close')?.click(); Boolean(document.querySelector('#menu-moi')?.hidden)",
        );
        check(dong, "nút Đóng của tấm Menu");
      }
    }
  }
} finally {
  await chrome?.close();
}
console.log(failures ? `HỎNG: ${failures} chỗ` : "ĐẠT");
process.exit(failures ? 1 : 0);
