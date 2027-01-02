/* global console, setTimeout, process */
// Kiểm "DẪN ĐƯỜNG CHỈ HIỆN MŨI TÊN" (QUYET_DINH_M3 mục 152.2) trong Chrome THẬT qua CDP, chế độ `?skills=mock` (KHÔNG cần máy chủ): theo dõi một nhiệm vụ thì (1) mũi tên chỉ hướng hiện kèm NHÃN
// KHOẢNG CÁCH theo ô ("12 ô"); (2) đích ở bản đồ khác thì nhãn nêu cổng phải qua ("Qua <cổng> · 12 ô"); (3) tới nơi (< 95 px) thì mũi tên và nhãn tự tắt; (4) DẤU ĐÍCH (vòng + vạch ngắm,
// màu vàng) hiện trên bản đồ NHỎ và bản đồ LỚN (đếm điểm ảnh vàng có đích so với không đích); (5) bỏ theo dõi thì dấu biến mất. Hai khung: 1280x720 và 390x844.
//   node client/scripts/check-dan-duong.mjs [--url <client đang chạy sẵn, tuỳ chọn>]
import WebSocket from "ws";
import { resolveClientUrl } from "./client-url.mjs";
import { launchChrome } from "./chrome-launch.mjs";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const argOf = (name, dflt) => {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : dflt;
};
const BASE_URL = await resolveClientUrl(argOf("--url", ""));
const CHROME_ARGS = [
  "--blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4",
];
let failures = 0;
const check = (ok, msg) => {
  console.log(`  ${ok ? "✓" : "✗"} ${msg}`);
  if (!ok) failures++;
};
const FRAMES = [
  { id: "desktop-hd", w: 1280, h: 720, mobile: false },
  { id: "mobile-p", w: 390, h: 844, mobile: true },
];
/** Ứng viên nhiệm vụ: cùng bản đồ (đích xa) và sang bản đồ khác (chỉ tới cổng); chọn cái đầu thoả điều kiện tại chỗ. */
const CANDIDATES = [
  "tru_tho",
  "nhap_the",
  "buoc_vao_tien_do",
  "nanh_soi_ren_kiem",
  "thanh_lo_tram", // nói chuyện với Mạc Thông ở Hắc Phong Cốc: đích ở bản đồ khác
];

let launched = null;
try {
  launched = await launchChrome({ name: "panel-tabs", extraArgs: CHROME_ARGS });
  const page = launched.page;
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

  await send("Runtime.enable");
  await send("Page.enable");
  await send("Page.addScriptToEvaluateOnNewDocument", {
    source:
      "try{localStorage.setItem('tg_newbie_guide_dismissed','1');localStorage.setItem('tg_quality','high')}catch(e){}",
  });

  const open = async (query, w, h, mobile) => {
    await send("Emulation.setDeviceMetricsOverride", {
      width: w,
      height: h,
      deviceScaleFactor: 1,
      mobile,
    });
    await send("Page.navigate", { url: `${BASE_URL}/?${query}&debug=1` });
    for (let k = 0; k < 50; k++) {
      await sleep(300);
      if (await evalJs("Boolean(window.__scene && window.__scene.me && window.__scene.me())"))
        break;
    }
    await sleep(800);
  };
  const state = () =>
    J(`(() => { const sc = window.__scene;
      return { arrow: sc.navArrow.visible, label: sc.navLabel.visible ? sc.navLabel.text : '', labelVisible: sc.navLabel.visible,
        px: sc.predX, py: sc.predY, mapId: sc.map.def.id }; })()`);
  /** Số điểm ảnh ĐÚNG màu dấu đích (#ffc02e = 255, 192, 46; khác vàng NPC #ffd74a của ghim và đường nét đứt) của một canvas bản đồ. */
  const goldPixels = (id) =>
    evalJs(`(() => { const c = document.getElementById(${JSON.stringify(id)}); if (!c || !c.width) return -1;
      const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0;
      for (let i = 0; i < d.length; i += 4) if (d[i] >= 249 && d[i + 1] >= 186 && d[i + 1] <= 198 && d[i + 2] >= 36 && d[i + 2] <= 56 && d[i + 3] > 200) n++;
      return n; })()`);
  const track = (id) =>
    evalJs(
      `window.__ui.onQuests({ active: [{ id: ${JSON.stringify(id)}, step: 0, count: 0 }], done: [], dailyDone: [] }); 1`,
    );
  const untrack = () => evalJs(`window.__ui.onQuests({ active: [], done: [], dailyDone: [] }); 1`);
  /** Đích mà cảnh tính cho nhiệm vụ `id` (hàm riêng tư, đọc qua JS), hoặc null. */
  const targetOf = (id) =>
    J(`(() => { const sc = window.__scene; const t = sc.resolveQuestTarget(${JSON.stringify(id)});
      return t ? { x: t.x, y: t.y, hop: t.hop ? t.hop.portal.name : null, d: Math.hypot(t.x - sc.predX, t.y - sc.predY) } : null; })()`);

  for (const f of FRAMES) {
    console.log(`--- ${f.w}x${f.h} (${f.id}) ---`);
    await open("skills=mock&n=2", f.w, f.h, f.mobile);
    // tìm hai nhiệm vụ: đích cùng bản đồ cách xa, và đích ở bản đồ khác (có cổng)
    let same = null;
    let cross = null;
    for (const id of CANDIDATES) {
      await track(id);
      await sleep(250);
      const t = await targetOf(id);
      if (!t) continue;
      if (!t.hop && t.d > 160 && !same) same = { id, ...t };
      if (t.hop && !cross) cross = { id, ...t };
    }
    check(
      same !== null,
      `có nhiệm vụ đích cùng bản đồ (${same?.id}, cách ${Math.round(same?.d ?? 0)} px)`,
    );
    check(cross !== null, `có nhiệm vụ đích ở bản đồ khác (${cross?.id}, cổng ${cross?.hop})`);
    if (!same || !cross) continue;

    // dấu đích ở bản đồ nhỏ: so số điểm ảnh vàng lúc theo dõi với lúc không
    await untrack();
    await sleep(700);
    const miniOff = await goldPixels("minimap");
    await track(same.id);
    await sleep(800);
    const st = await state();
    const miniOn = await goldPixels("minimap");
    check(st.arrow && st.labelVisible, "theo dõi nhiệm vụ đích cùng bản đồ: mũi tên và nhãn hiện");
    const m = /^(\d+) ô$/.exec(st.label);
    const want = Math.hypot(same.x - st.px, same.y - st.py) / 32;
    check(
      m !== null && Math.abs(Number(m[1]) - want) <= 1.5,
      `nhãn là khoảng cách theo ô: "${st.label}" (thực ~${want.toFixed(1)} ô)`,
    );
    check(
      miniOff >= 0 && miniOn >= miniOff + 12,
      `dấu đích hiện ở BẢN ĐỒ NHỎ (điểm ảnh vàng ${miniOff} -> ${miniOn})`,
    );

    // bản đồ lớn
    await evalJs("window.__ui.toggleMapModal(true); 1");
    await sleep(900);
    const bigOn = await goldPixels("worldmap");
    await untrack();
    await sleep(900);
    const bigOff = await goldPixels("worldmap");
    check(
      bigOff >= 0 && bigOn >= bigOff + 20,
      `dấu đích hiện ở BẢN ĐỒ LỚN (điểm ảnh vàng ${bigOff} -> ${bigOn})`,
    );
    await evalJs("window.__ui.toggleMapModal(false); 1");
    await sleep(400);
    const miniGone = await goldPixels("minimap");
    check(
      miniGone <= miniOff + 4,
      `bỏ theo dõi: dấu đích ở bản đồ nhỏ biến mất (${miniGone} so với ${miniOff})`,
    );

    // đích ở bản đồ khác: nhãn nêu cổng phải qua + khoảng cách
    await track(cross.id);
    await sleep(800);
    const sc = await state();
    check(
      sc.arrow && /^Qua .+ · \d+ ô$/.test(sc.label) && sc.label.includes(cross.hop),
      `đích ở bản đồ khác: nhãn nêu cổng phải qua kèm khoảng cách ("${sc.label}")`,
    );

    // tới nơi: mũi tên tự tắt (đặt vị trí dự đoán sát đích)
    await track(same.id);
    await sleep(500);
    await evalJs(
      `(() => { const sc = window.__scene; const t = sc.resolveQuestTarget(${JSON.stringify(same.id)}); sc.predX = t.x + 10; sc.predY = t.y + 10; return 1; })()`,
    );
    await sleep(500);
    const arrived = await state();
    check(!arrived.arrow && !arrived.labelVisible, "tới nơi (< 95 px): mũi tên và nhãn tự tắt");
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
