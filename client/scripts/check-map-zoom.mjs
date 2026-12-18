/* global console, setTimeout, process */
// Kiểm phóng to / kéo bản đồ lớn (QUYET_DINH_M3 mục 17.2, #496 bước 3) bằng sự kiện THẬT qua CDP (`Input.dispatch*`): lăn chuột, kéo chuột,
// nút +/-/"Về chỗ mình", phím +/-/mũi tên/Home, chụm hai ngón (cảm ứng), mở lại thì về mặc định, mũi tên không làm nhân vật đi. Mặc định tự dựng Vite của cây này trên cổng trống (tự tắt khi xong); `--url` để dùng client đang chạy sẵn. Dùng chế độ mock (?duel=mock&debug=1) nên KHÔNG cần server.
//   node client/scripts/check-map-zoom.mjs [--url <client đang chạy sẵn, tuỳ chọn>] [--slow-frame <ms>]
import WebSocket from "ws";
import { resolveClientUrl } from "./client-url.mjs";
import { launchChrome } from "./chrome-launch.mjs";
import { waitUntilTrue } from "./chrome-wait.mjs";
import { slowFrameMs, slowFrameSource } from "./slow-frame.mjs";

// Bản đồ ngoài của game (thêm bản đồ mới: thêm id ở đây; test `client/scripts/*.test.ts` canh các danh sách khác). Sáu bản đồ từ mục 75 (Lang Hoang, Uy Vân Kinh).
const OUTDOOR_MAPS = [
  "lac_ha",
  "hac_phong",
  "am_suong",
  "han_van",
  "lang_hoang",
  "uy_van",
  "trieu_khu",
  "u_hon_dien",
  "kiem_trach",
  "thien_mon_ha",
  "ho_lam_hai",
  "ma_xa_hoang",
  "u_hung_linh",
  "liet_ho_hoang",
  "linh_vien_son",
];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const i = process.argv.indexOf("--url");
const BASE_URL = await resolveClientUrl(i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : "");
let failures = 0;
const check = (ok, msg) => {
  console.log(`  ${ok ? "✓" : "✗"} ${msg}`);
  if (!ok) failures++;
};
// Chuột / cảm ứng GIẢ LẬP kiểu máy tính (con trỏ tinh, hover) để bố cục cột trái (`(pointer: fine) and (min-width: 900px)`) áp dụng ở khung 1280 x 720
const POINTER_FLAGS = [
  "--blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4",
];
let launched = null;
try {
  launched = await launchChrome({ name: "map-zoom", extraArgs: POINTER_FLAGS });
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

  await send("Runtime.enable");
  await send("Page.enable");
  await send("Page.addScriptToEvaluateOnNewDocument", {
    // `--slow-frame <ms>` (hoặc `TG_SLOW_FRAME_MS`): giả lập runner khung chậm (luồng chính bận `ms` mỗi khung), xem `slow-frame.mjs`
    source: `try{localStorage.setItem('tg_newbie_guide_dismissed','1')}catch(e){}${slowFrameSource(slowFrameMs())}`,
  });
  await send("Emulation.setDeviceMetricsOverride", {
    width: 1280,
    height: 720,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await send("Page.navigate", { url: `${BASE_URL}/?duel=mock&debug=1` });
  const sceneReady = await waitUntilTrue(
    () => evalJs("Boolean(window.__scene && window.__scene.me && window.__scene.me())"),
    60000,
    300,
  );
  if (!sceneReady) throw new Error("Cảnh mock không sẵn sàng sau 60 s.");
  await sleep(600);
  await evalJs(`(() => {
    const sc = window.__scene, me = sc.me();
    sc.predX = me.x; sc.predY = me.y;
    return 0;
  })()`);

  const cam = () =>
    evalJs(
      `JSON.stringify((() => { const c = window.__scene.mapCtl; return { zoom: +c.cam.zoom.toFixed(4), cx: Math.round(c.cam.cx), cy: Math.round(c.cam.cy), follow: c.follow }; })())`,
    ).then((s) => JSON.parse(s));
  const rectOf = (sel) =>
    evalJs(
      `JSON.stringify((() => { const r = document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; })())`,
    ).then((s) => JSON.parse(s));
  const canvasHash = () =>
    evalJs(`(() => {
      const c = document.getElementById("worldmap"); const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
      let h = 0; for (let i = 0; i < d.length; i += 37) h = (h * 31 + d[i]) | 0; return h;
    })()`);
  const mouse = (type, x, y, extra = {}) =>
    send("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount: 1, ...extra });
  const click = async (sel) => {
    const r = await rectOf(sel);
    const x = r.x + r.w / 2;
    const y = r.y + r.h / 2;
    await mouse("mouseMoved", x, y, { button: "none" });
    await mouse("mousePressed", x, y, { buttons: 1 });
    await mouse("mouseReleased", x, y, { buttons: 0 });
    await sleep(160);
  };
  const key = async (code, k, vk) => {
    await send("Input.dispatchKeyEvent", {
      type: "rawKeyDown",
      code,
      key: k,
      windowsVirtualKeyCode: vk,
      nativeVirtualKeyCode: vk,
    });
    await send("Input.dispatchKeyEvent", {
      type: "keyUp",
      code,
      key: k,
      windowsVirtualKeyCode: vk,
      nativeVirtualKeyCode: vk,
    });
    await sleep(160);
  };
  const shown = () => evalJs("window.__ui.isMapModalOpen()");
  // Mở / đóng chờ THEO ĐIỀU KIỆN (hộp mở và khung bản đồ có kích thước thật / hộp đã đóng), không ngủ cố định: runner khung chậm vẽ hộp lâu hơn 700 ms
  const open = async () => {
    await evalJs("window.__ui.toggleMapModal(true); 1");
    const ok = await waitUntilTrue(
      () =>
        evalJs(
          `window.__ui.isMapModalOpen() && (() => { const r = document.getElementById("worldmap").getBoundingClientRect(); return r.width > 50 && r.height > 50; })()`,
        ),
      20000,
      100,
    );
    if (!ok) throw new Error("Bản đồ lớn không mở / khung vẽ không có kích thước sau 20 s.");
    // Hộp mở bằng hoạt ảnh CSS (trượt / phóng): `getBoundingClientRect` đo CẢ phép biến hình giữa chừng, nên ở khung chậm (`--slow-frame 25-36`) cạnh phải của nút vượt màn hình.
    // Chờ mọi hoạt ảnh HỮU HẠN trong hộp xong rồi mới đo (hoạt ảnh vô hạn, vd nhịp sáng, bị bỏ qua).
    const settled = await waitUntilTrue(
      () =>
        evalJs(
          `(() => { const m = document.getElementById("map-modal"); return m.getAnimations({ subtree: true }).every((a) => !(a.effect && Number.isFinite(a.effect.getComputedTiming().endTime)) || a.playState === "finished" || a.playState === "idle"); })()`,
        ),
      20000,
      100,
    );
    if (!settled) throw new Error("Hoạt ảnh mở bản đồ lớn chưa xong sau 20 s.");
    await sleep(100);
  };
  const close = async () => {
    await key("Escape", "Escape", 27);
    await waitUntilTrue(async () => !(await shown()), 10000, 100);
  };

  console.log("\n--- Mở bản đồ lớn ---");
  await open();
  let c = await cam();
  check(c.zoom === 1 && c.follow, `mở lần đầu: zoom 1 và bám theo mình (${JSON.stringify(c)})`);
  check(
    (await evalJs("document.activeElement && document.activeElement.id")) === "worldmap",
    "focus nằm ở bản đồ (mũi tên / +/- / Home dùng được ngay)",
  );
  const hash1 = await canvasHash();
  const cv = await rectOf("#worldmap");
  const mx = cv.x + cv.w / 2;
  const my = cv.y + cv.h / 2;

  console.log("\n--- Chuột: lăn, nút, kéo ---");
  await mouse("mouseMoved", mx, my, { button: "none" });
  await send("Input.dispatchMouseEvent", {
    type: "mouseWheel",
    x: mx,
    y: my,
    deltaX: 0,
    deltaY: -300,
  });
  await sleep(200);
  c = await cam();
  check(c.zoom > 1, `lăn chuột lên: phóng to (zoom ${c.zoom})`);
  check(
    (await canvasHash()) !== hash1,
    "ảnh bản đồ ĐỔI sau khi phóng (vẽ lại ngay, không đợi 250 ms)",
  );
  const zAfterWheel = c.zoom;
  await send("Input.dispatchMouseEvent", {
    type: "mouseWheel",
    x: mx,
    y: my,
    deltaX: 0,
    deltaY: 300,
  });
  await sleep(200);
  c = await cam();
  check(c.zoom < zAfterWheel, `lăn chuột xuống: thu nhỏ (zoom ${c.zoom})`);

  await click("#map-zoom-in");
  await click("#map-zoom-in");
  c = await cam();
  const zIn = c.zoom;
  check(zIn > 1.5, `bấm nút + hai lần: phóng to (zoom ${zIn})`);
  await click("#map-zoom-out");
  c = await cam();
  check(c.zoom < zIn, `bấm nút − : thu nhỏ (zoom ${c.zoom})`);

  // người chơi mock đứng sát biên TÂY bản đồ nên tâm nhìn đang ở giới hạn trái: kéo sang TRÁI (tâm nhìn đi sang phải) mới có chỗ đi
  const before = await cam();
  await mouse("mousePressed", mx, my, { buttons: 1 });
  for (let s = 1; s <= 6; s++) await mouse("mouseMoved", mx - s * 15, my - s * 5, { buttons: 1 });
  await mouse("mouseReleased", mx - 90, my - 30, { buttons: 0 });
  await sleep(200);
  c = await cam();
  check(!c.follow, "kéo chuột: thôi bám theo mình");
  check(
    c.cx > before.cx && c.cy > before.cy,
    `kéo chuột sang trái / lên: tâm nhìn đi sang phải / xuống (${before.cx},${before.cy}) -> (${c.cx},${c.cy})`,
  );
  // kéo ngược lại về phía biên (không còn chỗ đi): tâm nhìn bị kẹp, không trượt ra ngoài bản đồ
  const edge = await cam();
  await mouse("mousePressed", mx, my, { buttons: 1 });
  for (let s = 1; s <= 8; s++) await mouse("mouseMoved", mx + s * 60, my + s * 60, { buttons: 1 });
  await mouse("mouseReleased", mx + 480, my + 480, { buttons: 0 });
  await sleep(200);
  c = await cam();
  check(
    c.cx <= edge.cx && c.cx >= 0 && c.cy >= 0,
    `kéo quá xa về phía biên: tâm nhìn bị kẹp trong bản đồ (cx ${c.cx}, cy ${c.cy})`,
  );

  // chuột PHẢI không phải thao tác kéo (menu ngữ cảnh có thể nuốt pointerup và để con trỏ ma)
  const beforeRight = await cam();
  await mouse("mousePressed", mx, my, { button: "right", buttons: 2 });
  for (let s = 1; s <= 4; s++)
    await mouse("mouseMoved", mx + s * 20, my, { button: "right", buttons: 2 });
  await mouse("mouseReleased", mx + 80, my, { button: "right", buttons: 0 });
  await sleep(200);
  c = await cam();
  check(
    c.cx === beforeRight.cx && c.cy === beforeRight.cy && c.zoom === beforeRight.zoom,
    "chuột phải + di chuyển: KHÔNG kéo bản đồ",
  );
  await click("#map-recenter");
  c = await cam();
  check(c.follow, "nút 'Về chỗ mình': bám lại, giữ mức phóng");

  console.log("\n--- Bàn phím trên bản đồ ---");
  await evalJs("document.getElementById('worldmap').focus(); 1");
  const meBefore = await evalJs(
    "JSON.stringify({ x: window.__scene.predX, y: window.__scene.predY })",
  );
  const z0 = (await cam()).zoom;
  await key("Equal", "=", 187);
  check((await cam()).zoom > z0, "phím + (Equal): phóng to");
  await key("Minus", "-", 189);
  check(Math.abs((await cam()).zoom - z0) < 1e-6, "phím − (Minus): thu nhỏ về mức cũ");
  const kb = await cam();
  await key("ArrowRight", "ArrowRight", 39);
  c = await cam();
  check(
    !c.follow && c.cx > kb.cx,
    `mũi tên phải: kéo khung nhìn sang phải, thôi bám (cx ${kb.cx} -> ${c.cx})`,
  );
  await key("ArrowDown", "ArrowDown", 40);
  check((await cam()).cy > kb.cy, "mũi tên xuống: kéo khung nhìn xuống");
  const meAfter = await evalJs(
    "JSON.stringify({ x: window.__scene.predX, y: window.__scene.predY })",
  );
  check(
    meBefore === meAfter,
    "mũi tên trên bản đồ KHÔNG làm nhân vật đi (vị trí đoán trước không đổi)",
  );
  await key("Home", "Home", 36);
  check((await cam()).follow, "phím Home: về chỗ mình");

  console.log("\n--- Sơ đồ nối các bản đồ ngoài, chú giải, xem bản đồ khác ---");
  const nodes = JSON.parse(
    await evalJs(
      `JSON.stringify([...document.querySelectorAll("#map-graph .mg-node")].map((b) => ({ id: b.dataset.mapId, cur: b.getAttribute("aria-current"), pressed: b.getAttribute("aria-pressed"), h: Math.round(b.getBoundingClientRect().height) })))`,
    ),
  );
  check(
    nodes.length === OUTDOOR_MAPS.length &&
      OUTDOOR_MAPS.every((id) => nodes.some((n) => n.id === id)),
    `sơ đồ nối có ${OUTDOOR_MAPS.length} nút bản đồ, kể cả Hàn Vân (M7.5), Lang Hoang và Uy Vân Kinh (mục 75) (${nodes.map((n) => n.id).join(", ")})`,
  );
  const hereNode = nodes.find((n) => n.id === "lac_ha");
  check(
    hereNode?.cur === "location" && hereNode?.pressed === "true",
    "nút bản đồ mình đứng (lac_ha): aria-current='location' và đang được xem",
  );
  check(
    nodes.every((n) => n.h >= 44),
    "mọi nút sơ đồ cao >= 44 px (mục bấm)",
  );
  const legendState = () =>
    evalJs(
      `JSON.stringify({ exp: document.getElementById("map-legend-toggle").getAttribute("aria-expanded"), hidden: document.getElementById("map-legend").hidden })`,
    ).then((x) => JSON.parse(x));
  let lg = await legendState();
  check(lg.exp === "true" && !lg.hidden, "chú giải mặc định MỞ ở màn rộng");
  await click("#map-legend-toggle");
  lg = await legendState();
  check(lg.exp === "false" && lg.hidden, "bấm 'Chú giải': đóng (aria-expanded=false, ẩn)");
  await click("#map-legend-toggle");
  lg = await legendState();
  check(lg.exp === "true" && !lg.hidden, "bấm lần nữa: mở lại");

  const hashHere = await canvasHash();
  await click('#map-graph .mg-node[data-map-id="hac_phong"]');
  const view = JSON.parse(
    await evalJs(
      `JSON.stringify({ id: window.__scene.mapViewId, title: document.getElementById("map-title").textContent, sub: document.getElementById("map-coords").textContent, pressed: document.querySelector('#map-graph .mg-node[data-map-id="hac_phong"]').getAttribute("aria-pressed"), herePressed: document.querySelector('#map-graph .mg-node[data-map-id="lac_ha"]').getAttribute("aria-pressed") })`,
    ),
  );
  check(view.id === "hac_phong", `bấm nút Hắc Phong: đang xem hac_phong (${view.id})`);
  check(view.title.includes("Hắc Phong Cốc"), `tiêu đề đổi theo bản đồ đang xem (${view.title})`);
  check(
    view.sub.includes("Đang xem bản đồ khác"),
    "phụ đề nói rõ đang xem bản đồ KHÁC bản đồ mình đứng",
  );
  check(
    view.pressed === "true" && view.herePressed === "false",
    "nút đang xem được đánh dấu (aria-pressed)",
  );
  check((await canvasHash()) !== hashHere, "ảnh bản đồ ĐỔI sang bản đồ Hắc Phong");
  c = await cam();
  check(
    c.zoom === 1 && !c.follow,
    `đổi bản đồ xem: zoom 1, không bám (không có 'mình' ở bản đồ đó) (${JSON.stringify(c)})`,
  );
  await click("#map-zoom-in");
  await click("#map-zoom-in");
  c = await cam();
  check(c.zoom > 1.5 && !c.follow, `phóng được ở bản đồ đang xem khác (zoom ${c.zoom})`);
  await click("#map-recenter");
  const back = JSON.parse(
    await evalJs(
      `JSON.stringify({ id: window.__scene.mapViewId, title: document.getElementById("map-title").textContent })`,
    ),
  );
  check(
    back.id === null && back.title.includes("Lạc Hà"),
    `'Về chỗ mình' khi xem bản đồ khác: quay về bản đồ mình đứng (${back.title})`,
  );
  c = await cam();
  check(c.follow && c.zoom === 1, "về bản đồ mình: zoom 1, bám theo mình");
  // Bản đồ thứ tư (M7.5): bấm nút Hàn Vân thì xem được, tiêu đề + ảnh đổi, rồi 'Về chỗ mình'
  const hashLac = await canvasHash();
  await click('#map-graph .mg-node[data-map-id="han_van"]');
  const hv = JSON.parse(
    await evalJs(
      `JSON.stringify({ id: window.__scene.mapViewId, title: document.getElementById("map-title").textContent })`,
    ),
  );
  check(
    hv.id === "han_van" && hv.title.includes("Hàn Vân Lĩnh"),
    `bấm nút Hàn Vân: đang xem han_van, tiêu đề đổi (${hv.id}, ${hv.title})`,
  );
  check((await canvasHash()) !== hashLac, "ảnh bản đồ ĐỔI sang Hàn Vân Lĩnh");
  await click("#map-recenter");
  check((await evalJs("window.__scene.mapViewId")) === null, "'Về chỗ mình' sau khi xem Hàn Vân");
  await click('#map-graph .mg-node[data-map-id="am_suong"]');
  await close();
  await open();
  check(
    (await evalJs("window.__scene.mapViewId")) === null,
    "đang xem Âm Sương rồi đóng / mở lại: về xem bản đồ mình đứng",
  );

  console.log("\n--- Cảm ứng: chụm hai ngón ---");
  await close();
  check(!(await shown()), "Esc đóng bản đồ lớn");
  await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
  await open();
  c = await cam();
  check(
    c.zoom === 1 && c.follow,
    `mở lại: về mặc định zoom 1, bám theo mình (${JSON.stringify(c)})`,
  );
  const cv2 = await rectOf("#worldmap");
  const tx = cv2.x + cv2.w / 2;
  const ty = cv2.y + cv2.h / 2;
  const touch = (type, pts) =>
    send("Input.dispatchTouchEvent", {
      type,
      touchPoints: pts.map((p, idx) => ({ x: p.x, y: p.y, id: idx + 1 })),
    });
  await touch("touchStart", [
    { x: tx - 40, y: ty },
    { x: tx + 40, y: ty },
  ]);
  for (let s = 1; s <= 6; s++)
    await touch("touchMove", [
      { x: tx - 40 - s * 12, y: ty },
      { x: tx + 40 + s * 12, y: ty },
    ]);
  await touch("touchEnd", []);
  await sleep(250);
  c = await cam();
  check(c.zoom > 2, `chụm hai ngón ra xa: phóng to (zoom ${c.zoom})`);
  check(!c.follow, "chụm hai ngón: thôi bám theo mình");
  await touch("touchStart", [{ x: tx, y: ty }]);
  for (let s = 1; s <= 6; s++) await touch("touchMove", [{ x: tx + s * 12, y: ty }]);
  await touch("touchEnd", []);
  await sleep(250);
  const dragged = await cam();
  check(
    dragged.cx < c.cx,
    `kéo một ngón sang phải: tâm nhìn đi sang trái (cx ${c.cx} -> ${dragged.cx})`,
  );

  console.log("\n--- Qua cổng (changeMap trên CÙNG scene) cập nhật sơ đồ nối ---");
  // main.ts khi qua cổng gọi activeScene.changeMap(newRoom, finalMap) chứ không tạo lại scene; mock dùng lại chính room hiện tại
  const graphState = () =>
    evalJs(`JSON.stringify({
      hidden: document.getElementById("map-graph").hidden,
      current: [...document.querySelectorAll("#map-graph .mg-node[aria-current]")].map((b) => b.dataset.mapId),
      pressed: [...document.querySelectorAll("#map-graph .mg-node[aria-pressed=true]")].map((b) => b.dataset.mapId),
      title: document.getElementById("map-title").textContent,
      view: window.__scene.mapViewId })`).then(JSON.parse);
  const goMap = async (id) => {
    await evalJs(
      `(() => { const sc = window.__scene; sc.changeMap(sc.room, window.__getMap(${JSON.stringify(id)})); return 1; })()`,
    );
    await sleep(500);
  };
  // đang xem Âm Sương rồi ĐÓNG bản đồ lớn và qua cổng: chưa mở lại mà trạng thái đã về bản đồ mình vừa tới (không còn dấu "đang xem" cũ)
  await click('#map-graph .mg-node[data-map-id="am_suong"]');
  let gs = await graphState();
  check(gs.view === "am_suong", `tiền điều kiện: đang xem Âm Sương (${gs.view})`);
  await close();
  await goMap("hac_phong");
  gs = await graphState();
  check(
    gs.view === null && gs.pressed.length === 1 && gs.pressed[0] === "hac_phong",
    `đóng khi đang xem Âm Sương rồi qua cổng: chưa mở lại đã xem bản đồ mình (${gs.view}, ${JSON.stringify(gs.pressed)})`,
  );
  await open();
  gs = await graphState();
  check(
    !gs.hidden && gs.current.length === 1 && gs.current[0] === "hac_phong",
    `sau khi qua cổng sang Hắc Phong: 'đang đứng' (aria-current) ở hac_phong (${JSON.stringify(gs.current)})`,
  );
  check(
    gs.pressed.length === 1 && gs.pressed[0] === "hac_phong" && gs.title.includes("Hắc Phong Cốc"),
    `đang xem bản đồ mình vừa tới (${JSON.stringify(gs.pressed)}, ${gs.title})`,
  );
  // đang xem bản đồ khác (Âm Sương) với bản đồ lớn MỞ rồi qua cổng: về xem bản đồ mình đứng, camera / tiêu đề theo bản đồ mới
  await click('#map-graph .mg-node[data-map-id="am_suong"]');
  check(
    (await graphState()).view === "am_suong",
    "tiền điều kiện: đang xem Âm Sương, bản đồ lớn mở",
  );
  await goMap("lac_ha");
  gs = await graphState();
  check(
    gs.view === null && gs.title.includes("Lạc Hà") && gs.current[0] === "lac_ha",
    `qua cổng khi đang xem Âm Sương (bản đồ lớn mở): về xem Lạc Hà (${gs.view}, ${gs.title}, ${JSON.stringify(gs.current)})`,
  );
  c = await cam();
  check(
    c.follow && c.zoom === 1,
    `camera bản đồ lớn đặt lại sau khi qua cổng (${JSON.stringify(c)})`,
  );
  // Qua cổng bắc Âm Sương sang bản đồ thứ tư: sơ đồ 'đang đứng' ở Hàn Vân
  await close();
  await goMap("am_suong");
  await goMap("han_van");
  await open();
  gs = await graphState();
  check(
    !gs.hidden &&
      gs.current.length === 1 &&
      gs.current[0] === "han_van" &&
      gs.title.includes("Hàn Vân Lĩnh"),
    `qua cổng Âm Sương -> Hàn Vân: 'đang đứng' ở han_van, đang xem bản đồ mình vừa tới (${JSON.stringify(gs.current)}, ${gs.title})`,
  );
  await close();
  await goMap("bi_canh_linh_hu");
  await open();
  gs = await graphState();
  check(gs.hidden === true, `vào bí cảnh (không thuộc sơ đồ): sơ đồ nối ẨN (hidden=${gs.hidden})`);
  await close();
  await goMap("lac_ha");
  await open();
  gs = await graphState();
  check(
    !gs.hidden && gs.current.length === 1 && gs.current[0] === "lac_ha",
    `ra khỏi bí cảnh về Lạc Hà: sơ đồ hiện lại, 'đang đứng' ở lac_ha (${gs.hidden}, ${JSON.stringify(gs.current)})`,
  );

  console.log(
    "\n--- Điện thoại ngang 844 x 390: mọi nút sơ đồ nằm trên MỘT hàng (không chiếm thêm chiều cao của bản đồ) ---",
  );
  await close();
  await send("Emulation.setDeviceMetricsOverride", {
    width: 844,
    height: 390,
    deviceScaleFactor: 1,
    mobile: true,
  });
  await waitUntilTrue(() => evalJs("innerWidth === 844 && innerHeight === 390"), 10000, 100);
  await open();
  const row = JSON.parse(
    await evalJs(`JSON.stringify((() => {
      const g = document.getElementById("map-graph").getBoundingClientRect();
      const ns = [...document.querySelectorAll("#map-graph .mg-node")].map((b) => { const r = b.getBoundingClientRect(); return { id: b.dataset.mapId, y: Math.round(r.y), h: Math.round(r.height), right: Math.round(r.right) }; });
      const modal = document.querySelector("#map-modal .modal-box, #map-modal").getBoundingClientRect();
      return { gh: Math.round(g.height), ns, modalRight: Math.round(modal.right), vw: innerWidth };
    })())`),
  );
  check(
    row.ns.length === OUTDOOR_MAPS.length &&
      new Set(row.ns.map((n) => n.y)).size === 1 &&
      row.gh <= 52,
    `${OUTDOOR_MAPS.length} nút cùng MỘT hàng (cao ${row.gh} px; y ${row.ns.map((n) => n.y).join(", ")})`,
  );
  check(
    row.ns.every((n) => n.h >= 44 && n.right <= row.vw),
    `mọi nút >= 44 px cao và nằm trong màn hình (${row.ns.map((n) => `${n.id}: h ${n.h}, phải ${n.right}`).join("; ")}; vw ${row.vw})`,
  );
  await close();

  check(pageErrors === 0, `0 lỗi console / exception (${pageErrors})`);
  ws.close();
} catch (e) {
  console.log(`  ✗ lỗi không mong đợi: ${e && e.message ? e.message : e}`);
  failures++;
} finally {
  if (launched) await launched.close();
}
if (failures > 0) {
  console.log(`\n✗ ${failures} kiểm tra ĐỎ`);
  process.exit(1);
}
console.log("\n🎉 KIỂM PHÓNG TO / KÉO BẢN ĐỒ LỚN PASS 100%!");
