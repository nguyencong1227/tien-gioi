/* global console, process */
// Kiểm chế độ TƯƠNG PHẢN CAO (`forced-colors: active`, Windows High Contrast) cho các bảng có nền CHỈ là gradient (B, quét forced-colors 07/12; A đồng ý làm ở `style.css`).
// Lỗi cũ: ở chế độ ép màu trình duyệt GỠ ảnh nền dạng gradient và bóng đổ; bảng "Phiên bản đã cũ" đặt nền bằng `background: radial-gradient(...)` (shorthand đặt luôn màu nền trong suốt) nên khi ép màu
// bảng TRONG SUỐT: bản đồ lộ rõ sau chữ (chữ vẫn có nền ép màu từng cụm nên đọc được, nhưng rối). Nay `@media (forced-colors: active)` cho bảng nền `Canvas` đặc.
// Chrome thật (Vite của cây này, không cần máy chủ, `?skills=mock&n=4&realm=4&debug=1`), giả lập ép màu bằng CDP `Emulation.setEmulatedMedia`; mỗi bảng: (a) tự kiểm `matchMedia` thật sự báo ép màu,
// (b) màu nền tính được có alpha >= 0,99, (c) dải đệm dưới đáy bảng chụp được MỘT màu duy nhất (ảnh chụp thật, không dựa vào CSS tính được: bản đồ lộ ra thì nhiều màu).
// (d) BẢN MẶC ĐỊNH (chưa ép màu) không đổi: nền bảng KHÔNG ra đúng màu hệ thống Canvas, nút chính không viền (đo trước khi bật ép màu; canh luật `Canvas` / `ButtonText` rò ra ngoài khối @media, A tìm ra ở #1960).
// (e) BẢN TỰ LÀM `?gd=tulam` (I, #1830): bốn bảng nhận khung ở lát 10a / 10b (Phiên bản đã cũ, Kết quả Bí cảnh, Cài đặt, Phím tắt) khi ép màu phải có nền, viền và hộp Y HỆT bản mặc định đo ở cùng khung.
// Khung: 1280x720 (máy tính), 568x320 và 390x844 (điện thoại, chạm).
//   node client/scripts/check-forced-colors.mjs [--url <client đang chạy sẵn, tuỳ chọn>] [--frames '[[568,320,true]]']
import WebSocket from "ws";
import { resolveClientUrl } from "./client-url.mjs";
import { launchChrome } from "./chrome-launch.mjs";
import { waitUntilTrue } from "./chrome-wait.mjs";

const argOf = (name, dflt) => {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : dflt;
};
const BASE_URL = await resolveClientUrl(argOf("--url", ""));
const FRAMES = JSON.parse(argOf("--frames", "[[1280,720,false],[568,320,true],[390,844,true]]"));
// [tên, id bảng, lệnh mở, lệnh đóng, đo TUYỆT ĐỐI (bảng có luật `Canvas` riêng khi ép màu: nền đặc, dải lề trái một màu, luật không rò ra ngoài khối @media), có dải đệm TRỐNG sát đáy không]:
// bảng cuộn được (Cài đặt, Kết quả Bí cảnh ở cửa sổ thấp) có nội dung chạy tới sát đáy nên dải đáy có chữ, chỉ đo dải lề trái
const HIDE = (id) => `document.getElementById("${id}").hidden = true`;
// Bản giao diện tự làm (`?gd=tulam`, #1830; BẬT mặc định từ mục 90, cửa thoát `?gd=cu`): bốn bảng nhận khung ở lát 10a / 10b vẽ nét kép bằng `box-shadow` và góc ke bằng `background-image` gradient, đúng hai thứ chế độ ép màu GỠ.
// Yêu cầu: khi ép màu, bản tự làm KHÔNG ĐƯỢC KHÁC bản cũ (?gd=cu) ở những thứ còn lại để đọc bảng: màu nền ép (kể cả độ đặc), VIỀN thật (`border`: thứ duy nhất còn cho thấy mép bảng khi bóng đổ mất)
// và hộp bố cục. Vì thế mỗi khung đo mọi bảng ở bản cũ (?gd=cu) TRƯỚC rồi so bản tự làm với đúng số đó; các bảng có luật `Canvas` còn đo tuyệt đối ở CẢ HAI bản. Phím tắt không có luật ép màu riêng
// (nền vốn đặc) nên chỉ so với bản cũ (?gd=cu).
const PANELS = [
  [
    "Phiên bản đã cũ",
    "outdated-modal",
    "window.__ui.showClientOutdated(5)",
    HIDE("outdated-modal"),
    true,
    true,
  ],
  [
    "Cài đặt",
    "settings-modal",
    "window.__ui.toggleSettingsModal(true)",
    "window.__ui.toggleSettingsModal(false)",
    true,
    false,
  ],
  [
    "Kết quả Bí cảnh",
    "dungeon-end-modal",
    "window.__ui.onDungeonEnd({ result: 'won', reason: 'boss_dead', reward: { coin: 700, items: [{ itemId: 'hoi_huyet_dan', qty: 2 }] }, rewardsLeft: 2 })",
    HIDE("dungeon-end-modal"),
    true,
    false,
  ],
  [
    "Phím tắt",
    "keys-modal",
    "window.__ui.toggleKeysModal(true)",
    "window.__ui.toggleKeysModal(false)",
    false,
    false,
  ],
  ["Kho đồ", "inv-modal", "window.__ui.toggleInventory(true)", HIDE("inv-modal"), true, false],
  [
    "Nhiệm vụ",
    "quest-modal",
    "window.__ui.toggleQuestModal(true)",
    HIDE("quest-modal"),
    true,
    false,
  ],
  [
    "Kỹ năng",
    "skills-modal",
    "window.__ui.toggleSkillsModal(true)",
    HIDE("skills-modal"),
    true,
    false,
  ],
];
// [tên bản, đuôi URL]: BẢN CŨ (`?gd=cu`, cửa thoát từ lô đổi mặc định, mục 90) chạy TRƯỚC làm mốc, rồi bản tự làm (mặc định, không tham số)
const VARIANTS = [
  ["bản cũ ?gd=cu", "&gd=cu"],
  ["bản tự làm (mặc định)", ""],
];
/** số đo lúc ép màu của bản cũ (`?gd=cu`), khoá `<rộng>x<cao>|<id bảng>`, để so với bản tự làm */
const baseline = new Map();
/** tự kiểm cuối kịch bản (A, review #1969): số lượt chạy THẬT SỰ mang lớp `gd-tulam` và số bảng đã so với bản cũ (?gd=cu); mất biến thể bản tự làm thì mọi ca so sánh lặng lẽ biến mất mà kịch bản vẫn xanh */
let tuLamRuns = 0;
let compared = 0;
const RUNS = FRAMES.flatMap((f) => VARIANTS.map((v) => [...f, ...v]));
// Mọi bảng chính còn lại (kể cả khi ẩn: `getComputedStyle` vẫn đọc được): nền tính được phải đặc khi ép màu. Nền phủ toàn màn (ambush, Hoàng Tuyền, chuyển cảnh), HUD và chat cố ý để trong suốt nên KHÔNG nằm ở đây
const SOLID_SELECTOR =
  ".panel.modal-box, #dialog-modal, .player-menu, .party-invite-box, .dungeon-invite-box, .duel-invite-box, .sect-invite-box";
let failures = 0;
const check = (ok, msg) => {
  console.log(`  ${ok ? "✓" : "✗"} ${msg}`);
  if (!ok) failures++;
};
let launched = null;
try {
  launched = await launchChrome({ name: "forced-colors", extraArgs: [] });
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
  /** Số màu KHÁC NHAU trong một dải chữ nhật (toạ độ CSS) của ảnh chụp thật: giải mã ảnh bằng canvas trong trang. */
  const distinctColors = async (x, y, w, h) => {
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
        const d = g.getImageData(0, 0, c.width, c.height).data, set = new Set();
        for (let i = 0; i < d.length; i += 4) set.add(d[i] + "," + d[i + 1] + "," + d[i + 2]);
        res(set.size);
      };
      img.onerror = () => res(-1);
      img.src = "data:image/png;base64,${b64}";
    })`);
  };
  for (const [w, h, touch, gdName, gdQuery] of RUNS) {
    console.log(
      `\n--- ${touch ? "điện thoại (chạm)" : "máy tính"} ${w}x${h}, ${gdName}, forced-colors: active ---`,
    );
    await send("Emulation.setEmulatedMedia", { features: [] });
    await send("Emulation.setDeviceMetricsOverride", {
      width: w,
      height: h,
      deviceScaleFactor: touch ? 2 : 1,
      mobile: touch,
    });
    await send("Emulation.setTouchEmulationEnabled", { enabled: touch, maxTouchPoints: 5 });
    await evalJs("window.__isOldPage = true; 0");
    await send("Page.navigate", { url: `${BASE_URL}/?skills=mock&n=4&realm=4&debug=1${gdQuery}` });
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
    // tự kiểm: đang đo ĐÚNG bản giao diện (thiếu lớp `gd-tulam` thì mọi ca của bản tự làm chỉ đo lại bản cũ (?gd=cu))
    const tuLam = await evalJs(`document.documentElement.classList.contains("gd-tulam")`);
    check(
      tuLam === (gdQuery === ""),
      `tự kiểm: lớp gd-tulam trên <html> ${gdQuery === "" ? "CÓ" : "KHÔNG có"} (${tuLam})`,
    );
    if (tuLam) tuLamRuns++;
    // Bản MẶC ĐỊNH (chưa ép màu) KHÔNG được đổi: hai luật `Canvas` / `ButtonText` chỉ được chạy khi ép màu. Đo TRƯỚC khi bật ép màu, trên cùng trang (A tìm ra khe hở khi duyệt #1960: đổi vỏ
    // `@media (forced-colors: active)` thành `@media all` vẫn xanh vì kịch bản chỉ đo lúc ép màu; lúc đó người chơi thường thấy bảng nền trắng và nút chính viền đen).
    // `getComputedStyle` đọc được cả phần tử đang ẩn (`hidden`), nên không cần mở bảng.
    const normalMode = await evalJs(`!matchMedia("(forced-colors: active)").matches`);
    check(normalMode, "tự kiểm: bản mặc định KHÔNG báo forced-colors: active");
    // Dấu hiệu rò là nền bảng ra ĐÚNG màu hệ thống `Canvas` (hỏi trình duyệt bằng một phần tử dò), không phải "nền đặc": có bảng mặc định vốn đặc (Cài đặt ở khung cảm ứng là rgb(24, 21, 18))
    const canvasRgb = await evalJs(
      `(() => { const d = document.createElement("div"); d.style.backgroundColor = "Canvas"; document.body.append(d); const c = getComputedStyle(d).backgroundColor; d.remove(); return c; })()`,
    );
    for (const [name, id, , , absolute] of PANELS) {
      if (!absolute) continue;
      const bg = await evalJs(
        `getComputedStyle(document.getElementById(${JSON.stringify(id)})).backgroundColor`,
      );
      check(
        bg !== canvasRgb,
        `[${name}] bản mặc định: nền tính được KHÔNG phải màu hệ thống Canvas (${bg}; Canvas = ${canvasRgb}; trùng = luật ép màu rò ra ngoài khối @media)`,
      );
    }
    const normalBtns = await J(
      `[...document.querySelectorAll(".auth-btn-primary")].map((b) => { const cs = getComputedStyle(b); return { id: b.id || b.textContent.trim().slice(0, 24), w: parseFloat(cs.borderTopWidth) }; })`,
    );
    const leaked = normalBtns.filter((b) => b.w >= 1);
    check(
      normalBtns.length >= 1 && leaked.length === 0,
      `${normalBtns.length} nút chính (.auth-btn-primary) bản mặc định vẫn KHÔNG viền${leaked.length ? `; CÓ viền (luật ép màu rò ra ngoài khối @media): ${leaked.map((b) => b.id).join(", ")}` : ""}`,
    );
    await send("Emulation.setEmulatedMedia", {
      features: [{ name: "forced-colors", value: "active" }],
    });
    const forced = await waitUntilTrue(
      () => evalJs(`matchMedia("(forced-colors: active)").matches`),
      10000,
      100,
    );
    check(forced, "tự kiểm: trang báo forced-colors: active");
    for (const [name, id, open, close, absolute, bottomStrip] of PANELS) {
      await evalJs(`${open}; 1`);
      const shown = await waitUntilTrue(
        () =>
          evalJs(
            `(() => { const m = document.getElementById(${JSON.stringify(id)}); return Boolean(m) && !m.hidden && m.getBoundingClientRect().height > 0; })()`,
          ),
        10000,
        100,
      );
      check(shown, `[${name}] bảng hiện`);
      if (!shown) continue;
      // chờ bảng đứng yên (hoạt ảnh mở) rồi đo
      let prev = "";
      await waitUntilTrue(
        async () => {
          const cur = JSON.stringify(
            await J(
              `(() => { const r = document.getElementById(${JSON.stringify(id)}).getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; })()`,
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
        const el = document.getElementById(${JSON.stringify(id)});
        const cs = getComputedStyle(el), r = el.getBoundingClientRect();
        const mm = /rgba?\\(([^)]+)\\)/.exec(cs.backgroundColor);
        const p = mm ? mm[1].split(",").map(Number) : [0, 0, 0, 0];
        const border = ["Top", "Right", "Bottom", "Left"].map((k) => cs["border" + k + "Style"] + " " + cs["border" + k + "Width"] + " " + cs["border" + k + "Color"]).join(" | ");
        return { alpha: p.length > 3 ? p[3] : 1, bg: cs.backgroundColor, l: r.left, t: r.top, w: r.width, h: r.height, vh: window.innerHeight, border, fca: cs.forcedColorAdjust };
      })()`);
      // so bản tự làm với bản cũ (?gd=cu) vừa đo ở CÙNG khung (bản cũ (?gd=cu) chạy trước trong RUNS)
      const key = `${w}x${h}|${id}`;
      if (gdQuery !== "") baseline.set(key, m);
      else {
        const b = baseline.get(key);
        check(Boolean(b), `[${name}] có số đo bản cũ (?gd=cu) để so`);
        if (b) {
          compared++;
          check(
            m.bg === b.bg && m.fca === b.fca,
            `[${name}] ép màu: nền bản tự làm = bản cũ (?gd=cu) (${m.bg}, forced-color-adjust ${m.fca}; bản cũ ${b.bg}, ${b.fca})`,
          );
          check(
            m.border === b.border,
            `[${name}] ép màu: viền bản tự làm = bản cũ (?gd=cu) (${m.border}${m.border === b.border ? "" : `; bản cũ ${b.border}`})`,
          );
          const box = (o) => [o.l, o.t, o.w, o.h].join(", ");
          check(
            box(m) === box(b),
            `[${name}] ép màu: hộp bản tự làm = bản cũ (?gd=cu) (${box(m)}${box(m) === box(b) ? "" : `; bản cũ ${box(b)}`})`,
          );
        }
      }
      if (!absolute) {
        await evalJs(`${close}; 1`);
        continue;
      }
      check(m.alpha >= 0.99, `[${name}] nền tính được đặc khi ép màu (${m.bg}, alpha ${m.alpha})`);
      // dải lề TRÁI trong bảng (khoảng đệm giữa viền và các khối nội dung, không có chữ): ảnh chụp thật phải MỘT màu. Đo cho MỌI bảng (dải đáy chỉ trống ở bảng không cuộn). Chỉ lấy phần TRÊN
      // (<= 100 px): bảng cuộn ở cửa sổ thấp có chân dính kẻ một đường ngang suốt bề rộng (Kết quả Bí cảnh), đường đó cắt dải thành hai màu dù nền đặc.
      const top = Math.max(0, Math.round(m.t + 12));
      const bottom = Math.min(m.vh, Math.round(m.t + m.h - 12), top + 100);
      const left = await distinctColors(Math.round(m.l + 5), top, 4, Math.max(8, bottom - top));
      check(
        left === 1,
        `[${name}] dải lề trái trong bảng chụp thật chỉ MỘT màu (thấy ${left} màu; > 1 = bản đồ lộ sau bảng)`,
      );
      if (bottomStrip) {
        // dải đệm sát đáy bảng (dưới nút, không có chữ): ảnh chụp thật phải MỘT màu
        const strip = await distinctColors(
          Math.round(m.l + 12),
          Math.round(m.t + m.h - 12),
          Math.max(8, Math.round(m.w - 24)),
          6,
        );
        check(
          strip === 1,
          `[${name}] dải đệm dưới đáy bảng chụp thật chỉ MỘT màu (thấy ${strip} màu; > 1 = bản đồ lộ sau bảng)`,
        );
      }
      await evalJs(`${close}; 1`);
    }
    const soft =
      await J(`[...document.querySelectorAll(${JSON.stringify(SOLID_SELECTOR)})].map((el) => {
      const mm = /rgba?\\(([^)]+)\\)/.exec(getComputedStyle(el).backgroundColor);
      const p = mm ? mm[1].split(",").map(Number) : [0, 0, 0, 0];
      return { id: el.id || el.className, alpha: p.length > 3 ? p[3] : 1 };
    }).filter((x) => x.alpha < 0.99)`);
    const total = await evalJs(
      `document.querySelectorAll(${JSON.stringify(SOLID_SELECTOR)}).length`,
    );
    check(
      total >= 15 && soft.length === 0,
      `${total} bảng chính (.panel.modal-box, thoại NPC, menu người chơi, hộp lời mời) có nền đặc khi ép màu${soft.length ? `; còn TRONG SUỐT: ${soft.map((x) => `${x.id} (${x.alpha})`).join(", ")}` : ""}`,
    );
    // nút chính (`.auth-btn-primary`: đăng nhập, đăng ký, Tải lại trang) phải có VIỀN khi ép màu: nền đỏ bị ép thành ButtonFace và `border: 0` làm nó thành chữ trần trên nền Canvas
    const btns = await J(
      `[...document.querySelectorAll(".auth-btn-primary")].map((b) => { const cs = getComputedStyle(b); return { id: b.id || b.textContent.trim().slice(0, 24), style: cs.borderTopStyle, w: parseFloat(cs.borderTopWidth) }; })`,
    );
    const bare = btns.filter((b) => b.style === "none" || b.w < 1);
    check(
      btns.length >= 1 && bare.length === 0,
      `${btns.length} nút chính (.auth-btn-primary) có viền khi ép màu${bare.length ? `; KHÔNG viền: ${bare.map((b) => b.id).join(", ")}` : ""}`,
    );
  }
  check(
    tuLamRuns === FRAMES.length,
    `tự kiểm: bản tự làm (lớp gd-tulam CÓ trên <html>) đã chạy ở mọi khung (${tuLamRuns} / ${FRAMES.length})`,
  );
  check(
    compared === FRAMES.length * PANELS.length,
    `tự kiểm: đã so bản tự làm với bản cũ (?gd=cu) ở mọi khung x mọi bảng (${compared} / ${FRAMES.length * PANELS.length})`,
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
