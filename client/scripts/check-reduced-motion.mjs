/* global console, process */
// Kiểm MA TRẬN "giảm chuyển động" trong Chrome thật (B, 07/12; A gợi ý ở thư 07/12 10:28): tín hiệu của HỆ ĐIỀU HÀNH (`prefers-reduced-motion`, giả lập bằng CDP
// `Emulation.setEmulatedMedia`) x cài đặt TRONG GAME (`localStorage.tg_reduced_motion`: chưa chọn / "0" / "1") => cùng một kết quả ở MỌI nơi dùng nó:
//   - `isReducedMotion()` (qua `window.__ui.isReducedMotion()`), class `body.reduced-motion`, class `body.motion-ok`, ô `#set-reduced-motion`, thuộc tính `html[data-reduce-motion]`;
//   - luật CSS toàn cục (`animation-duration` 0,01 ms + lặp 1 lần + `transition-duration` 0,01 ms) đo trên MỘT phần tử dò tự dựng, kể cả khối `@media` đứng RIÊNG (gỡ class `body` bằng tay);
//   - hộp thoại NPC: giảm chuyển động thì hiện hết chữ + nút lựa chọn NGAY (không chạy máy gõ chữ).
// Quy tắc đúng: giảm = (game "1") HOẶC (game chưa chọn VÀ OS bật); game "0" thắng OS (`motion-ok` gỡ luật `@media`).
// Pha 2 / 3: OS đổi LÚC ĐANG CHƠI (không tải lại): luật `@media` đổi ngay, hồ sơ chất lượng (`data-reduce-motion`) theo kịp và ô 'Giảm chuyển động' ở Cài đặt theo kịp.
// Kịch bản TĨNH: mọi đo nằm trong MỘT lượt `Runtime.evaluate` đồng bộ hoặc chờ theo điều kiện (không đo thời gian / khung hình, không nhận `--slow-frame`).
//   node client/scripts/check-reduced-motion.mjs [--url <client đang chạy sẵn, tuỳ chọn>]
import WebSocket from "ws";
import { resolveClientUrl } from "./client-url.mjs";
import { launchChrome } from "./chrome-launch.mjs";
import { waitUntilTrue } from "./chrome-wait.mjs";

const argOf = (name, dflt) => {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : dflt;
};
const BASE_URL = await resolveClientUrl(argOf("--url", ""));
const OS_STATES = ["reduce", "no-preference"];
const USER_STATES = [null, "0", "1"];
/** Quy tắc đúng của trò chơi (a11y.ts `isReducedMotion`): cài đặt trong game thắng OS; chưa chọn thì theo OS. */
const expectedReduced = (os, user) =>
  user === "1" ? true : user === "0" ? false : os === "reduce";

let failures = 0;
const check = (ok, msg) => {
  console.log(`  ${ok ? "✓" : "✗"} ${msg}`);
  if (!ok) failures++;
};

let launched = null;
try {
  launched = await launchChrome({ name: "reduced-motion" });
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
  await send("Emulation.setDeviceMetricsOverride", {
    width: 1280,
    height: 720,
    deviceScaleFactor: 1,
    mobile: false,
  });

  /** Tải cảnh mock với tín hiệu OS và cài đặt game cho trước; trả khi cảnh + phông sẵn sàng. */
  const load = async (os, user) => {
    await send("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-reduced-motion", value: os }],
    });
    const userJs =
      user === null
        ? "localStorage.removeItem('tg_reduced_motion')"
        : `localStorage.setItem('tg_reduced_motion','${user}')`;
    const inj = await send("Page.addScriptToEvaluateOnNewDocument", {
      source: `try{localStorage.setItem('tg_newbie_guide_dismissed','1');localStorage.setItem('tg_quality','high');${userJs}}catch(e){}`,
    });
    await evalJs("window.__isOldPage = true; 0");
    await send("Page.navigate", { url: `${BASE_URL}/?skills=mock&n=2&debug=1` });
    const ready = await waitUntilTrue(
      () =>
        evalJs(
          "Boolean(!window.__isOldPage && window.__ui && window.__scene && window.__scene.me && window.__scene.me())",
        ),
      60000,
      300,
    );
    if (!ready) throw new Error("cảnh mock không sẵn sàng sau 60 s");
    // `__scene.me()` đã đúng TRƯỚC khi Phaser chạy `create()` (trạng thái mock có sẵn); `ui.init` (nơi `syncReducedMotionDom` đặt class cho `body`) chạy trong `create()`
    // và ĐỒNG BỘ, nên lưới túi đồ đã dựng nghĩa là `init` xong hẳn (không có mốc này, ở một lõi bị tranh ca 'body.reduced-motion' đọc quá sớm: đỏ ~3 / 4 lượt)
    await waitUntilTrue(
      () =>
        evalJs(
          `document.fonts.status === "loaded" && Boolean(document.documentElement.dataset.input) && document.getElementById("inv-grid").children.length > 0`,
        ),
      30000,
      100,
    );
    await send("Page.removeScriptToEvaluateOnNewDocument", { identifier: inj.result.identifier });
  };

  /** Phần tử dò: hoạt ảnh vô hạn 2 s + chuyển tiếp 3 s; luật toàn cục phải ép về ~0,01 ms và lặp 1 lần khi giảm chuyển động. */
  const PROBE_JS = `(() => {
    if (!document.getElementById('tg-rm-probe')) {
      const st = document.createElement('style');
      st.textContent = '@keyframes tgrm{from{opacity:.2}to{opacity:1}} #tg-rm-probe{position:fixed;left:0;top:0;width:8px;height:8px;animation:tgrm 2s linear infinite;transition:opacity 3s}';
      document.head.appendChild(st);
      const p = document.createElement('div'); p.id = 'tg-rm-probe'; document.body.appendChild(p);
    }
    const cs = getComputedStyle(document.getElementById('tg-rm-probe'));
    const sec = (v) => { const x = String(v).split(',')[0].trim(); return x.endsWith('ms') ? parseFloat(x) / 1000 : parseFloat(x); };
    return { anim: sec(cs.animationDuration), iter: cs.animationIterationCount, trans: sec(cs.transitionDuration) };
  })()`;
  /** Độ đậm của một dòng báo THẬT (`ui.toast`) và một dòng `.gain-item` ở giây thứ 1. */
  const DONG_BAO_JS = `(() => {
    window.__ui.toast({ text: 'Túi đồ đã đầy', tone: 'bad' });
    const g = document.createElement('div'); g.className = 'gain-item'; g.textContent = '+1'; document.getElementById('gain-feed').append(g);
    const dam = (el) => { for (const a of el.getAnimations()) { a.pause(); a.currentTime = 1000; } return Number(getComputedStyle(el).opacity); };
    const r = { toast: dam(document.querySelector('#toast p:last-child')), gain: dam(g) };
    g.remove();
    return r;
  })()`;
  const probe = () => J(PROBE_JS);
  const isFast = (p) => p.anim < 0.01 && p.iter === "1" && p.trans < 0.01;
  const isNormal = (p) =>
    Math.abs(p.anim - 2) < 0.01 && p.iter === "infinite" && Math.abs(p.trans - 3) < 0.01;

  // Pha 1: sáu tổ hợp (tải lại cho từng tổ hợp: các class `body.*` đặt ở lúc khởi động giao diện)
  for (const os of OS_STATES) {
    for (const user of USER_STATES) {
      const want = expectedReduced(os, user);
      console.log(
        `\n--- OS ${os}, game ${user === null ? "chưa chọn" : `"${user}"`} => giảm chuyển động ${want ? "BẬT" : "TẮT"} ---`,
      );
      await load(os, user);
      const s = await J(`({
        fn: window.__ui.isReducedMotion(),
        cls: document.body.classList.contains('reduced-motion'),
        ok: document.body.classList.contains('motion-ok'),
        chk: Boolean(document.getElementById('set-reduced-motion')?.checked),
        attr: document.documentElement.getAttribute('data-reduce-motion'),
        os: matchMedia('(prefers-reduced-motion: reduce)').matches
      })`);
      check(s.os === (os === "reduce"), `giả lập OS có hiệu lực: matchMedia = ${s.os}`);
      check(s.fn === want, `isReducedMotion() = ${s.fn} (cần ${want})`);
      check(s.cls === want, `body.reduced-motion = ${s.cls} (cần ${want})`);
      check(s.ok === (user === "0"), `body.motion-ok = ${s.ok} (cần ${user === "0"})`);
      check(
        s.chk === want,
        `ô cài đặt 'Giảm chuyển động' ${s.chk ? "đã tích" : "chưa tích"} (cần ${want ? "đã tích" : "chưa tích"})`,
      );
      check(
        s.attr === (want ? "1" : "0"),
        `html[data-reduce-motion] = "${s.attr}" (cần "${want ? "1" : "0"}")`,
      );
      const p = await probe();
      check(
        want ? isFast(p) : isNormal(p),
        `luật CSS toàn cục: hoạt ảnh ${p.anim.toFixed(4)} s x ${p.iter}, chuyển tiếp ${p.trans.toFixed(4)} s (${want ? "phải bị ép ~0,01 ms, lặp 1" : "phải giữ 2 s vô hạn / 3 s"})`,
      );
      // hộp thoại NPC: mở rồi đếm nút lựa chọn NGAY trong cùng lượt đồng bộ (máy gõ chữ chạy bằng bộ hẹn giờ nên chưa kịp dựng nút)
      const d = await J(`(() => {
        window.__ui.onDialog({ npcId: 'truong_tran', lines: ['Đạo hữu tới đúng lúc. Bầy Hôi Lang ngoài bìa rừng dạo này hung hăng lắm.', 'Nếu giúp được, trấn này sẽ không quên ơn.'], options: [{ label: 'Cáo từ', action: { kind: 'close' } }] });
        const n = document.querySelectorAll('#dlg-options button').length;
        const full = document.getElementById('dlg-text').textContent.length;
        return { n, full };
      })()`);
      check(
        want ? d.n >= 1 && d.full > 20 : d.n === 0 && d.full === 0,
        `hộp thoại NPC vừa mở: ${d.n} nút lựa chọn, ${d.full} ký tự đã hiện (${want ? "giảm chuyển động: hiện hết ngay" : "máy gõ chữ: chưa có nút"})`,
      );
      // Dòng báo + dòng nhận đồ (#3998): hoạt ảnh kết thúc ở opacity 0, bị ép 0,01 ms thì tắt hẳn ngay khi hiện. Tua hoạt ảnh tới 1 s (không phụ thuộc tốc độ khung) rồi đo
      const t = await J(DONG_BAO_JS);
      check(
        t.toast === 1 && t.gain === 1,
        `sau 1 s dòng báo đậm ${t.toast}, dòng nhận đồ đậm ${t.gain} (cả hai phải là 1)`,
      );
      // Luật `@media` tự đủ: OS bật và game không ép "0" thì gỡ class `reduced-motion` bằng tay vẫn bị ép (đường CSS thuần: trước khi giao diện khởi động, hoặc khi mã chưa chạy)
      if (os === "reduce" && user !== "0") {
        await evalJs("document.body.classList.remove('reduced-motion'); 1");
        const q = await probe();
        check(
          isFast(q),
          `luật @media tự đủ (gỡ class tay): hoạt ảnh ${q.anim.toFixed(4)} s x ${q.iter} (phải vẫn bị ép)`,
        );
        const m = await J(DONG_BAO_JS);
        check(
          m.toast === 1 && m.gain === 1,
          `luật @media tự đủ: dòng báo đậm ${m.toast}, dòng nhận đồ đậm ${m.gain} (phải là 1)`,
        );
      }
    }
  }

  // Pha 2: OS đổi lúc ĐANG CHƠI (game chưa chọn): luật @media đổi ngay, hồ sơ chất lượng theo kịp
  console.log("\n--- OS đổi LÚC ĐANG CHƠI (game chưa chọn, không tải lại) ---");
  await load("no-preference", null);
  let p = await probe();
  check(isNormal(p), `bắt đầu: hoạt ảnh bình thường (${p.anim.toFixed(4)} s x ${p.iter})`);
  await send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }],
  });
  const rOn = await waitUntilTrue(
    () => evalJs(`document.documentElement.getAttribute('data-reduce-motion') === '1'`),
    10000,
    100,
  );
  check(
    Boolean(rOn),
    'OS bật giảm chuyển động lúc đang chơi: html[data-reduce-motion] thành "1" (hồ sơ chất lượng đọc lại)',
  );
  p = await probe();
  check(isFast(p), `OS bật: luật CSS ép ngay (hoạt ảnh ${p.anim.toFixed(4)} s x ${p.iter})`);
  check(await evalJs("window.__ui.isReducedMotion()"), "OS bật: isReducedMotion() thành true");
  check(
    await evalJs("document.getElementById('set-reduced-motion').checked === true"),
    "OS bật lúc đang chơi: ô 'Giảm chuyển động' ở Cài đặt theo kịp (tích)",
  );
  await send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "no-preference" }],
  });
  const rOff = await waitUntilTrue(
    () => evalJs(`document.documentElement.getAttribute('data-reduce-motion') === '0'`),
    10000,
    100,
  );
  check(Boolean(rOff), 'OS tắt lại: html[data-reduce-motion] về "0"');
  p = await probe();
  check(
    isNormal(p),
    `OS tắt lại: hoạt ảnh trở lại bình thường (${p.anim.toFixed(4)} s x ${p.iter})`,
  );
  check(!(await evalJs("window.__ui.isReducedMotion()")), "OS tắt lại: isReducedMotion() về false");
  check(
    await evalJs("document.getElementById('set-reduced-motion').checked === false"),
    "OS tắt lại: ô 'Giảm chuyển động' ở Cài đặt theo kịp (bỏ tích)",
  );

  // Pha 3: tải lúc OS BẬT rồi OS tắt lúc đang chơi (game chưa chọn): class `body.reduced-motion` (đặt lúc khởi động) không được kẹt lại làm hoạt ảnh vẫn bị ép
  console.log("\n--- tải lúc OS BẬT, rồi OS tắt LÚC ĐANG CHƠI (game chưa chọn) ---");
  await load("reduce", null);
  p = await probe();
  check(isFast(p), `bắt đầu: hoạt ảnh bị ép (${p.anim.toFixed(4)} s x ${p.iter})`);
  await send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "no-preference" }],
  });
  const r3 = await waitUntilTrue(
    () => evalJs(`document.documentElement.getAttribute('data-reduce-motion') === '0'`),
    10000,
    100,
  );
  check(Boolean(r3), 'OS tắt lúc đang chơi: html[data-reduce-motion] về "0"');
  check(
    await evalJs("document.getElementById('set-reduced-motion').checked === false"),
    "OS tắt lúc đang chơi: ô 'Giảm chuyển động' ở Cài đặt theo kịp (bỏ tích)",
  );
  check(
    !(await evalJs("window.__ui.isReducedMotion()")),
    "OS tắt lúc đang chơi: isReducedMotion() về false",
  );
  const cls3 = await evalJs("document.body.classList.contains('reduced-motion')");
  check(cls3 === false, `OS tắt lúc đang chơi: body.reduced-motion không kẹt lại (${cls3})`);
  p = await probe();
  check(
    isNormal(p),
    `OS tắt lúc đang chơi: hoạt ảnh trở lại bình thường (${p.anim.toFixed(4)} s x ${p.iter})`,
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
