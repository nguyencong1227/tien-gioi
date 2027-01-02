/* global console, setTimeout, process, Buffer */
// Kiểm CỤM CHIÊU CẢM ỨNG (M7.6, #507, docs/THIET_KE_THANH_CHIEU.md mục 5 phương án A) bằng Chrome THẬT giả lập cảm ứng, chế độ `?skills=mock&n=1|2|4` (không cần máy chủ):
// ở 4 khung nhìn (360x640, 390x844, 844x390, 768x1024) và 3 số chiêu, mỗi nút chiêu: hiện (chỉ chiêu đã gắn), >= 56 px, nằm trọn trong màn hình, KHÔNG chồng và cách
// >= 8 px mọi nút / khung khác đang hiện (kể cả ba nút ngữ cảnh ép hiện cùng lúc, khung chat, bản đồ nhỏ, cột HUD); 1-2 chiêu nằm bên TRÁI nút Mục tiêu, 3-4 chiêu nằm
// TRÊN nút Mục tiêu; chạm thật vào nút -> đúng một tin `cast`; ô khoá / trống không có nút. Có thể chụp ảnh: `--shots <thư mục>`.
// Mặc định tự dựng Vite của cây này trên cổng trống (tự tắt khi xong); `--url` để dùng client đang chạy sẵn.
//   node client/scripts/check-skill-touch.mjs [--url <client đang chạy sẵn, tuỳ chọn>] [--slow-frame <ms>] [--shots /tmp/tg-b-shots]
import fs from "node:fs";
import path from "node:path";
import WebSocket from "ws";
import { resolveClientUrl } from "./client-url.mjs";
import { launchChrome } from "./chrome-launch.mjs";
import { waitUntilTrue } from "./chrome-wait.mjs";
import { slowFrameMs, slowFrameSource } from "./slow-frame.mjs";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const argOf = (name, dflt) => {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : dflt;
};
const BASE_URL = await resolveClientUrl(argOf("--url", ""));
const SHOTS = argOf("--shots", "");
const ALL_VIEWPORTS = [
  { name: "360x640", w: 360, h: 640 },
  { name: "390x844", w: 390, h: 844 },
  { name: "844x390", w: 844, h: 390 },
  { name: "768x1024", w: 768, h: 1024 },
];
// `--only 844x390`: chỉ một khung nhìn (chạy nhanh khi thử đột biến)
const ONLY = argOf("--only", "");
const VIEWPORTS = ALL_VIEWPORTS.filter((v) => !ONLY || v.name === ONLY);
const COUNTS = [1, 2, 4];
// `--scheme dpad`: kiểu điều khiển D-pad (Cài đặt -> Điều khiển di chuyển, khoá `tg_touch_scheme`); mặc định joystick nổi
const SCHEME = argOf("--scheme", "joystick");
let launched = null;
let failures = 0;
const check = (ok, msg) => {
  console.log(`  ${ok ? "✓" : "✗"} ${msg}`);
  if (!ok) failures++;
};
try {
  launched = await launchChrome({ name: "skill-touch" });
  const page = launched.page;
  if (!page) throw new Error("Không tìm thấy Chrome page target.");
  const ws = new WebSocket(page.webSocketDebuggerUrl);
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
  const J = async (expression) => JSON.parse(await evalJs(`JSON.stringify(${expression})`));
  /** Chờ một giá trị đọc được ĐỨNG YÊN (`samples` mẫu liên tiếp cách `gap` ms giống hệt nhau): ở khung chậm bố cục HUD áp dụng muộn sau khi tải, nên `sleep` cố định đo / chạm giữa chừng. */
  const calm = async (read, samples = 6, gap = 100) => {
    let last = "";
    let same = 0;
    const ok = await waitUntilTrue(
      async () => {
        const cur = JSON.stringify(await read());
        same = cur === last ? same + 1 : 0;
        last = cur;
        return same >= samples;
      },
      30000,
      gap,
    );
    if (!ok) throw new Error(`không đứng yên sau 30 s: ${last}`);
  };

  await send("Runtime.enable");
  await send("Page.enable");
  await send("Page.addScriptToEvaluateOnNewDocument", {
    // `--slow-frame <ms>` (hoặc `TG_SLOW_FRAME_MS`): giả lập runner khung chậm, xem `slow-frame.mjs`
    source: `try{localStorage.setItem('tg_newbie_guide_dismissed','1');localStorage.setItem('tg_quality','high');localStorage.setItem('tg_touch_scheme','${SCHEME}')}catch(e){}${slowFrameSource(slowFrameMs())}`,
  });
  // Bật giả lập cảm ứng TRƯỚC khi mở trang để (pointer: coarse) đúng ngay từ đầu (như điện thoại thật)
  await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });

  const open = async (query, vp) => {
    await send("Emulation.setDeviceMetricsOverride", {
      width: vp.w,
      height: vp.h,
      deviceScaleFactor: 1,
      mobile: true,
    });
    // Đánh dấu tài liệu CŨ rồi mới điều hướng: điều kiện sẵn sàng KHÔNG được đúng trên tài liệu cũ (chưa kịp đổi trang)
    await evalJs("window.__isOldPage = true");
    await send("Page.navigate", { url: `${BASE_URL}/?${query}&debug=1` });
    const ready = await waitUntilTrue(
      () =>
        evalJs(
          "Boolean(!window.__isOldPage && window.__scene && window.__scene.me && window.__scene.me())",
        ),
      60000,
      300,
    );
    if (!ready) throw new Error(`cảnh mock không sẵn sàng sau 60 s`);
    // Chờ THEO ĐIỀU KIỆN thay `sleep(1200)`: phông Noto Serif đã tải xong (đo chữ bằng phông dự phòng sẽ sai) và `data-input` đã đặt lên <html>
    const settled = await waitUntilTrue(
      () =>
        evalJs(
          `document.fonts.status === "loaded" && Boolean(document.documentElement.dataset.input)`,
        ),
      30000,
      100,
    );
    if (!settled) throw new Error(`phông chưa tải xong / thiếu data-input sau 30 s`);
    await evalJs(`(() => { const sc = window.__scene; window.__casts = [];
      const orig = sc.room.send.bind(sc.room);
      sc.room.send = (t, d) => { if (t === "cast") window.__casts.push(d); return orig(t, d); };
      const st = document.createElement('style'); st.textContent = '#btn-pickup[hidden],#btn-talk[hidden],#btn-portal[hidden]{display:grid !important}'; document.head.append(st);
      return 1; })()`);
    // bố cục HUD (cụm chiêu, nút Mục tiêu, thanh nhanh) áp dụng muộn ở khung chậm: chờ ĐỨNG YÊN thay `sleep(300)`
    await calm(() =>
      evalJs(
        `[...document.querySelectorAll('#skill-slots .sk.slot, #btn-target, #quickbar, #skill-slots')].map((e) => { const r = e.getBoundingClientRect(); return [e.id, r.x, r.y, r.width, r.height].join(","); }).join("|") + "|" + document.documentElement.dataset.form + document.documentElement.dataset.orient`,
      ),
    );
  };

  /** Mọi phần tử tương tác / khung đang hiện (trừ chính cụm chiêu): hộp để so chồng nhau */
  const others = `(() => {
    const slotsEl = document.getElementById('skill-slots');
    const vis = (el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.display !== 'none' && cs.visibility !== 'hidden' && cs.opacity !== '0'; };
    const out = [];
    for (const el of document.querySelectorAll('button, [role="button"], a[href], input, select, #chat, #minimap-wrap, #quickbar, #hud-col-left, #hud-col-right')) {
      if (slotsEl.contains(el) || el.contains(slotsEl) || !vis(el)) continue;
      const cs = getComputedStyle(el);
      if (cs.position !== 'fixed' && !el.closest('#hud-col-left, #hud-col-right, #chat, #skills, #quickbar')) continue;
      if (el.closest('.modal-box, .sheet, #joyzone, #game')) continue;
      const r = el.getBoundingClientRect();
      out.push({ id: el.id || el.className || el.tagName, x: r.x, y: r.y, w: r.width, h: r.height, round: cs.borderTopLeftRadius === '50%' });
    }
    return out;
  })()`;
  const slotsInfo = `(() => {
    const out = [];
    for (const el of document.querySelectorAll('#skill-slots .sk.slot')) {
      const cs = getComputedStyle(el); const r = el.getBoundingClientRect();
      out.push({ id: el.id, shown: cs.display !== 'none' && r.width > 0, cls: el.className, x: r.x, y: r.y, w: r.width, h: r.height, round: cs.borderTopLeftRadius === '50%' });
    }
    const t = document.getElementById('btn-target').getBoundingClientRect();
    const q = document.getElementById('quickbar').getBoundingClientRect();
    return { slots: out, target: { x: t.x, y: t.y, w: t.width, h: t.height }, quick: { x: q.x, y: q.y, w: q.width, h: q.height }, filled: document.getElementById('skill-slots').getAttribute('data-filled'),
      input: document.documentElement.dataset.input, cung: document.documentElement.classList.contains('hud-cung'), vw: innerWidth, vh: innerHeight };
  })()`;
  /** Khoảng trống giữa hai hộp (âm = đè nhau); hai nút TRÒN thì theo hình tròn (bố cục vòng cung, #3868). */
  const gap = (a, b) => {
    const box = Math.max(
      a.x - (b.x + b.w),
      b.x - (a.x + a.w),
      a.y - (b.y + b.h),
      b.y - (a.y + a.h),
    );
    if (!a.round || !b.round) return box;
    const d = Math.hypot(a.x + a.w / 2 - b.x - b.w / 2, a.y + a.h / 2 - b.y - b.h / 2);
    return Math.max(box, d - (a.w + b.w) / 2 + 0.1); // 0,1: sai số làm tròn điểm ảnh
  };
  const shot = async (name) => {
    if (!SHOTS) return;
    const png = await send("Page.captureScreenshot", { format: "png" });
    fs.mkdirSync(SHOTS, { recursive: true });
    fs.writeFileSync(path.join(SHOTS, `${name}.png`), Buffer.from(png.result.data, "base64"));
  };

  for (const vp of VIEWPORTS) {
    for (const n of COUNTS) {
      console.log(`--- ${vp.name}, ${n} chiêu (?skills=mock&n=${n}), điều khiển ${SCHEME} ---`);
      await open(`skills=mock&n=${n}`, vp);
      const info = await J(slotsInfo);
      const shown = info.slots.filter((s) => s.shown);
      check(info.input === "touch", `chế độ cảm ứng (data-input=${info.input})`);
      check(
        shown.length === n,
        `chỉ hiện chiêu đã gắn: ${shown.length} nút (mong ${n}; ô khoá / trống không có nút)`,
      );
      check(String(info.filled) === String(n), `data-filled = ${info.filled}`);
      check(
        shown.every((s) => s.w >= 56 && s.h >= 56),
        `mỗi nút >= 56 x 56 (${shown.map((s) => `${Math.round(s.w)}x${Math.round(s.h)}`).join(", ")})`,
      );
      check(
        shown.every((s) => s.x >= 0 && s.y >= 0 && s.x + s.w <= info.vw && s.y + s.h <= info.vh),
        "nằm trọn trong màn hình",
      );
      // vị trí: dọc / máy tính bảng = khối dính mép phải, ngay TRÊN nút Mục tiêu, ô 2 sát nút (dưới-phải); điện thoại NGANG (trên nút Mục tiêu là hàng nút menu +
      // bản đồ nhỏ) = bên trái nút Mục tiêu và cột nút ngữ cảnh, đáy ngang thanh đan dược (#727: nút Mục tiêu / ngữ cảnh nằm trên thanh đan dược, ô chiêu bên trái)
      const t = info.target;
      const phoneLandscape = vp.w > vp.h && vp.h < 520;
      if (info.cung) {
        // điện thoại: bố cục vòng cung, chỗ từng nút do `hud-cung.test.ts` và `check-hud-cung.mjs` kiểm; ở đây chỉ kiểm khe (bên dưới)
      } else if (phoneLandscape) {
        check(
          shown.every(
            (s) => s.x + s.w <= t.x - 8 + 0.5 && s.y + s.h <= info.quick.y + info.quick.h + 0.5,
          ),
          "điện thoại ngang: bên trái nút Mục tiêu (cách >= 8 px), đáy không thấp hơn thanh đan dược",
        );
      } else if (SCHEME === "dpad") {
        check(
          shown.every((s) => s.x + s.w <= t.x - 8 + 0.5 && s.y + s.h <= info.quick.y - 8 + 0.5),
          "D-pad dọc: bên trái cột nút ngữ cảnh (trên nút Mục tiêu) và TRÊN thanh đan dược (cách >= 8 px)",
        );
      } else {
        const bottomRight = shown.find((s) => s.id === "sk-slot2");
        check(
          shown.every((s) => s.y + s.h <= t.y - 8 + 0.5) &&
            (!bottomRight || Math.abs(bottomRight.x + bottomRight.w - (t.x + t.w)) <= 1),
          "khối nằm TRÊN nút Mục tiêu (cách >= 8 px), ô 2 ở góc dưới-phải thẳng cột với nút Mục tiêu",
        );
      }
      // không chồng + cách >= 8 px mọi thứ khác đang hiện
      const oth = await J(others);
      const bad = [];
      for (const s of shown)
        for (const o of oth)
          if (gap(s, o) < 8) bad.push(`${s.id} ~ ${o.id} (khoảng ${Math.round(gap(s, o))})`);
      // khe giữa các nút chiêu với nhau
      for (let i = 0; i < shown.length; i++)
        for (let j = i + 1; j < shown.length; j++)
          if (gap(shown[i], shown[j]) < 8) bad.push(`${shown[i].id} ~ ${shown[j].id}`);
      check(
        bad.length === 0,
        `không chồng, cách >= 8 px mọi nút / khung khác${bad.length ? ": " + bad.slice(0, 5).join("; ") : ""}`,
      );
      await shot(`cam-ung-${vp.name}-n${n}${SCHEME === "joystick" ? "" : "-" + SCHEME}`);
      // chạm thật vào nút đầu tiên -> một tin cast
      const first = shown[0];
      if (first) {
        // đo tâm nút SAU KHI vị trí đã đứng yên (cú chạm trúng chỗ cũ của nút nếu bố cục còn xê dịch), chạm, rồi chờ THEO ĐIỀU KIỆN có tin cast (thay `sleep(200)`)
        const rectOf = `(() => { const r = document.getElementById(${JSON.stringify(first.id)}).getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; })()`;
        const tapFirst = async (waitMs) => {
          await calm(() => J(rectOf));
          const r = await J(rectOf);
          await evalJs("window.__casts.length = 0; 1");
          await send("Input.dispatchTouchEvent", {
            type: "touchStart",
            touchPoints: [{ id: 1, x: r.x + r.w / 2, y: r.y + r.h / 2 }],
          });
          await send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
          await waitUntilTrue(async () => (await J("window.__casts.length")) >= 1, waitMs, 50);
          // có cast rồi thì chờ số tin ĐỨNG YÊN (một cú chạm không được sinh thêm cast thừa)
          await calm(() => J("window.__casts.length"), 4, 100);
          return J("window.__casts");
        };
        let got = await tapFirst(3000);
        // ô 2 của mock đang hồi chiêu 3 s lúc mở: chờ hết (đồng hồ thật, khung chậm chỉ làm trôi lâu hơn) rồi chạm lại nếu chưa có cast
        if (got.length === 0) {
          await sleep(3300);
          got = await tapFirst(10000);
        }
        check(
          got.length === 1 && got[0].slot >= 2 && got[0].slot <= 5,
          `chạm thật: đúng 1 tin cast ${JSON.stringify(got)}`,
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
