/* global console, process, Buffer */
// Kiểm HÌNH CHIÊU VẼ RIÊNG (HU, #2869 lát 2a) trong Chrome THẬT (`?skills=mock`, không cần máy chủ): phát tin `fx` kiểu `cast` qua ĐÚNG đường tin nhắn của cảnh (mock room `emit`)
// rồi đọc SPRITE THẬT của `scene.hu` (`HuLayer`) và kho tờ `scene.huTex`. Khẳng định, ở bậc Cao VÀ bậc Thấp:
//   - tờ nạp lười thật từ `client/dist/assets/fx-hu/` (bậc Thấp nạp NỬA độ phân giải, khoá texture `hu-<id>-h-<n>`; bậc Cao nguyên);
//   - chiêu của mình có tờ: phát ĐÚNG MỘT sprite (hiện, tỉ lệ dương, đúng texture, quanh người dùng) và hạt VẪN phát; sprite được trả về pool khi hết khung;
//   - hình `ground` nằm DƯỚI hình khác và dưới 0 (dưới lớp báo trước đòn);
//   - chiêu hình tức thời KHÔNG có tờ (`thanh_minh_phong_kinh`): không sprite nào, hạt vẫn phát;
//   - đông người: 14 người khác cùng tung chiêu chỉ phát tối đa `HU_OTHERS_MAX[bậc]` hình (Thấp 2, Cao 10), phần còn lại tính `limited` và vẫn có hạt; chiêu của MÌNH sau đó vẫn phát;
//   - bậc Thấp: kho giữ tối đa 2 tờ dù xin 3 tờ khác nhau, và tờ của người khác KHÔNG gỡ / không đòi nạp khi kho đã đầy tờ ưu tiên của mình;
//   - vùng (`fx zone`, L2b-3a): MỘT sprite ở tâm vùng đúng tờ, khung vào -> vòng 2..5, `fxEnd gone` mờ tắt rồi trả pool;
//   - bẫy (`fx trap`, L2b-3b): sprite ở tâm bẫy giữ khung CHỜ 0, `fxEnd pop` phát cảnh nổ (khung >= 1) rồi trả pool; tượng (`fx totem`): cỡ cố định ở chân, độ sâu y + 1, vòng 2..7, `fxEnd gone` trả pool;
//   - hào quang (`fx aura`, #3848): sprite bám người dùng (chỗ + độ sâu theo chân), vòng 2..5, người dùng chết thì tắt dù không có `fxEnd`;
//   - chuỗi sét (`fx chain`, L2b-3c): MỘT sprite mỗi đoạn, đoạn nảy sau ẩn tới giờ rồi hiện (xoay theo đoạn), hết khung trả về pool, hạt vẫn phát;
//   - giảm chuyển động (`tg_reduced_motion=1`, #3984): vẫn có hình nhưng MỘT khung đứng yên rồi mờ đi, không dư ảnh, hạt vẫn phát; vùng cũng đứng một khung;
//   - tờ VẬT ĐỨNG (cờ `dung`, #3332): tám hướng không xoay, lật ngang khi đánh sang trái, đánh ngang trùng chỗ với cách vẽ cũ;
//   - không lỗi JS trên trang. Có thể chụp ảnh: `--shots <thư mục>`.
// Phục vụ `client/dist` bằng máy chủ tĩnh của script: chạy `npm run build -w client` trước.
//   node client/scripts/check-hu-fx.mjs [--shots /tmp/tg-b-shots] [--slow-frame <ms>]
// ĐO TRONG TRANG, MỘT LƯỢT CHẠY cho mỗi ca (phát tin + đọc `hu.stats()` / sprite / `__fx.stats()` đồng bộ trong CÙNG một `Runtime.evaluate`): máy tải cao làm trang đứng hình giữa hai lệnh CDP,
// ghép nhiều lệnh rời nhau cho kết quả sai. Chờ THEO ĐIỀU KIỆN (`waitUntilTrue`, `frames(n)`), không `sleep` cố định; `--slow-frame <ms>` (hoặc `TG_SLOW_FRAME_MS`) giả lập khung chậm.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import WebSocket from "ws";
import { freePort } from "./free-port.mjs";
import { launchChrome } from "./chrome-launch.mjs";
import { waitUntilTrue } from "./chrome-wait.mjs";
import { slowFrameMs, slowFrameSource } from "./slow-frame.mjs";

const __filename = fileURLToPath(import.meta.url);
const DIST = path.join(path.resolve(path.dirname(__filename), "../.."), "client/dist");
const argOf = (name, dflt) => {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : dflt;
};
if (!fs.existsSync(path.join(DIST, "assets/fx-hu/manifest.json")))
  throw new Error(
    "Chưa có client/dist (hoặc thiếu assets/fx-hu): chạy `npm run build -w client` trước.",
  );
const MIMES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".png": "image/png",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
};
const server = http.createServer((req, res) => {
  const urlPath = req.url.split("?")[0];
  let filePath = path.join(DIST, urlPath === "/" ? "index.html" : urlPath);
  if (!fs.existsSync(filePath)) filePath = path.join(DIST, "index.html");
  try {
    res.writeHead(200, {
      "Content-Type": MIMES[path.extname(filePath)] || "application/octet-stream",
    });
    res.end(fs.readFileSync(filePath));
  } catch {
    res.writeHead(404);
    res.end();
  }
});
const HTTP_PORT = await freePort();
await new Promise((r) => server.listen(HTTP_PORT, "127.0.0.1", r));
const BASE_URL = `http://127.0.0.1:${HTTP_PORT}`;
const SHOTS = argOf("--shots", "");

/** Chiêu có tờ HU: nón (depth theo y), vùng đặt đất (depth cố định dưới lớp báo trước), ba chiêu để thử trần kho. */
const CONE = ["hoa_van_kiem", "cone"];
const AURA = "phong_huyen_hao";
const GROUND = ["cuu_cung_khon_sat", "ground"];
/** Nón có tờ VẬT ĐỨNG (chuông, #3332). */
const DUNG = ["chuong_vu_phong_lam", "cone"];
const THREE = ["hoa_van_kiem", "ung_trao", "bon_thach_quyen"];
/** Ứng viên cho ca "người khác dùng chiêu CHƯA nạp" (có tờ HU; lọc động những chiêu thanh chiêu mock đã tải sẵn). */
const CHUA_NAP = [
  "huyen_bang_chi",
  "kim_chung_trao",
  "bich_thuy_hoi_xuan",
  "phieu_phong_bo",
  "thanh_tung_phi_cham",
  "lac_tuyet_phan_phi",
  "me_tung_bo",
  "ung_trao",
  "bon_thach_quyen",
  "trong_nhac_tram",
];
/** Nón loé tắt giữa chừng: manifest khai khung đứng yên riêng `yen` cho lúc giảm chuyển động. */
const YEN = ["chuong_tam_loi_bao", "cone"];
/** Chiêu hình tức thời KHÔNG có tờ HU (đối chứng: chỉ hạt). */
// Từ 27/12 mọi chiêu tức thời đều có tờ: bỏ mục này khỏi manifest ĐÃ NẠP của trang để giả một chiêu chưa có hình
const NO_SHEET = "trien_xa_thu";
/** Vùng (vật bền `zone`) có tờ HU: 8 khung, vào 0-1, vòng 2-5, ra 6-7 (L2b-3a). Bẫy (L2b-3b): khung 0 chờ, khung sau là cảnh nổ lúc `fxEnd pop`. */
const ZONE = ["am_hoa_thieu_cot", "zone"];
const TRAP_SKILL = "doc_dang_phuc";
/** Tượng có tờ HU: 9 khung, vào 0-1, vòng 2-7, ra 8 (mặc định client khi tờ không khai `pha`). */
const TOTEM = "hon_phien_tuong";
/** Chuỗi sét có tờ HU: 7 khung, chuỗi mọc dài rồi tan, MỘT sprite mỗi đoạn (L2b-3c). */
const CHAIN = "loi_lien_chau";
/** Khớp `CHAIN_SEG_MS` (ct2-fx.ts, test đơn vị canh số gốc). */
const CHAIN_SEG_MS = 70;
/** Khớp `HU_PERSIST_DEPTH` (hu-layer.ts = `PERSIST_GROUND_DEPTH` của persist-layer.ts; test đơn vị canh). */
const HU_PERSIST_DEPTH = -4.2;
/**
 * Hàm dùng TRONG trang (cần `sc` đã khai): `until(pred)` chờ THEO ĐIỀU KIỆN bằng đồng hồ tường (tới 30 s), `watch(fn)` ghi `fn()` mỗi khung (sự kiện `postupdate`) để biết đã TỪNG thấy khung / hình nào.
 * Vật thể dựng với `ms` rất dài (60 000) và kết thúc bằng `fxEnd`: giờ hết hạn tính theo `time.now` thật còn `sc.time.delayedCall` chạy theo delta đã kẹp, nên ở một lõi / khung chậm
 * ca chờ cố định (`wait(900)`) từng đo sau khi vật hết hạn (L, review #2972; AGENTS: bài học lô nối nightly).
 */
const PAGE_HELPERS = `
        const until = (pred, ms = 30000) => new Promise((res) => {
          const t0 = performance.now();
          const tick = () => {
            let ok = false;
            try { ok = Boolean(pred()); } catch (e) { ok = false; }
            if (ok || performance.now() - t0 > ms) res(ok); else setTimeout(tick, 25);
          };
          tick();
        });
        const watch = (fn) => {
          const seen = [];
          const f = () => { const v = fn(); if (v !== undefined) seen.push(v); };
          sc.events.on("postupdate", f);
          return { seen, stop: () => sc.events.off("postupdate", f) };
        };`;
/** Khớp `HU_OTHERS_MAX` (hu-fx.ts) và `HU_STORE_CAP_BY_TIER` (hu-store.ts); test đơn vị của hai tệp đó canh số gốc. */
const OTHERS_MAX = { low: 2, high: 10 };
const STORE_CAP = { low: 2, high: 24 };
const HU_GROUND_DEPTH = -4.5;
/** Khớp `ATTACK_LIFT` và `HEAD_CLEAR_MAX` (`shared/src/hit-shape.ts`); test đơn vị của hai tệp đó canh số gốc. */
const ATTACK_LIFT = 8;
const HEAD_CLEAR_MAX = 18;

let launched = null;
let failures = 0;
const check = (ok, msg) => {
  console.log(`  ${ok ? "✓" : "✗"} ${msg}`);
  if (!ok) failures++;
};
try {
  launched = await launchChrome({ name: "hu-fx", extraArgs: [] });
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
  const frames = (n) =>
    evalJs(
      `new Promise((r) => { let k = ${n}; const f = () => (--k <= 0 ? r(1) : requestAnimationFrame(f)); requestAnimationFrame(f); })`,
    );
  const until = (probe, ms = 30000) => waitUntilTrue(async () => Boolean(await probe()), ms, 60);
  await send("Runtime.enable");
  await send("Page.enable");
  let scriptId = null;
  const open = async (quality, reduced) => {
    if (scriptId) await send("Page.removeScriptToEvaluateOnNewDocument", { identifier: scriptId });
    const r = await send("Page.addScriptToEvaluateOnNewDocument", {
      source: `try{localStorage.setItem('tg_newbie_guide_dismissed','1');localStorage.setItem('tg_quality','${quality}');${
        reduced
          ? "localStorage.setItem('tg_reduced_motion','1')"
          : "localStorage.setItem('tg_reduced_motion','0')"
      }}catch(e){}${slowFrameSource(slowFrameMs())}`,
    });
    scriptId = String(r.result?.identifier ?? "");
    await send("Emulation.setDeviceMetricsOverride", {
      width: 1280,
      height: 720,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await send("Page.navigate", { url: `${BASE_URL}/?skills=mock&n=4&debug=1` });
    check(
      await until(
        () =>
          evalJs(
            "Boolean(window.__scene && window.__scene.me && window.__scene.me() && window.__fx && window.__scene.hu && window.__scene.huTex)",
          ),
        60000,
      ),
      `cảnh mock sẵn sàng (bậc ${quality}${reduced ? ", giảm chuyển động" : ""}): có HuLayer + kho tờ`,
    );
    await frames(10);
    await evalJs(`(() => { const sc = window.__scene, me = sc.me(), t = sc.map.townPx;
      me.x = t.x; me.y = t.y; sc.predX = me.x; sc.predY = me.y; sc.pending.length = 0; sc.cameras.main.centerOn(me.x, me.y); return 1; })()`);
    await frames(8);
  };
  /**
   * Xin nạp `skills` (ưu tiên của mình, như lần dùng chiêu đầu) rồi chờ tới khi MỌI tờ đã nạp xong. Dùng `request` chứ không phải `hu.prefetch`: thanh chiêu của người chơi mock
   * đã tự tải sẵn đủ trần kho của bậc (Thấp 2 tờ) nên `prefetch` thêm bị bỏ qua theo thiết kế (không gỡ tờ của thanh để nạp tờ khác).
   */
  const preload = async (skills) => {
    await evalJs(
      `(() => { for (const [id] of ${JSON.stringify(skills)}) window.__scene.huTex.request(id, 2); return 1; })()`,
    );
    return until(
      () =>
        evalJs(
          `${JSON.stringify(skills.map(([id]) => id))}.every((id) => Boolean(window.__scene.huTex.get(id)))`,
        ),
      30000,
    );
  };
  /**
   * Phát MỘT lô tin `fx` cast trong CÙNG lượt chạy rồi đọc: số tăng của `hu.stats()`, hạt nhận (`__fx.stats().admitted`) và các sprite HU đang hiện.
   * `casts`: [{ skill, by: "me" | chuỗi, dx?, dy?, angle? }]. Trả số liệu TỨC THÌ ngay sau phát (trước mọi khung hình).
   */
  const burst = (casts) =>
    evalJs(`(() => {
      const sc = window.__scene; sc.cameras.main.centerOn(sc.predX, sc.predY);
      window.__fx.clear();
      const h0 = sc.hu.stats(), a0 = window.__fx.stats().admitted;
      for (const c of ${JSON.stringify(casts)}) {
        sc.room.emit("fx", { kind: "cast", by: c.by === "me" ? sc.sid : c.by, skill: c.skill,
          x: sc.predX + (c.dx ?? 0), y: sc.predY + (c.dy ?? 0), angle: c.angle ?? 0, range: c.range ?? 150 });
      }
      const h1 = sc.hu.stats(), a1 = window.__fx.stats().admitted;
      const sprites = sc.children.list
        .filter((o) => o.type === "Sprite" && o.visible && typeof o.texture?.key === "string" && o.texture.key.startsWith("hu-"))
        .map((o) => ({ key: o.texture.key, depth: o.depth, scale: o.scaleX, sy: o.scaleY, x: o.x, y: o.y, dx: o.x - sc.predX, dy: o.y - sc.predY,
          rot: o.rotation, ...(() => { const g = Math.cos(o.rotation), h = Math.sin(o.rotation);
            const ox = (0.5 - o.originX) * o.width * o.scaleX, oy = (0.5 - o.originY) * o.height * o.scaleY;
            return { cx: o.x + ox * g - oy * h - sc.predX, cy: o.y + ox * h + oy * g - sc.predY }; })() }));
      return { played: h1.played - h0.played, limited: h1.limited - h0.limited, notReady: h1.notReady - h0.notReady,
        active: h1.active, admitted: a1 - a0, sprites, px: sc.predX, py: sc.predY };
    })()`);
  /** Chờ tới khi mọi hình HU đã trả về pool (`active === 0`) và dọn hạt cũ. */
  const settle = async () => {
    await until(() => evalJs("window.__scene.hu.stats().active === 0"), 20000);
    await evalJs("window.__fx.clear(); 0");
    await frames(3);
    await until(async () => (await evalJs("window.__fx.stats().liveParticles")) === 0);
  };
  const shot = async (name) => {
    if (!SHOTS) return;
    const png = await send("Page.captureScreenshot", {
      format: "png",
      clip: { x: 390, y: 210, width: 500, height: 300, scale: 2 },
    });
    fs.mkdirSync(SHOTS, { recursive: true });
    fs.writeFileSync(path.join(SHOTS, `hu-${name}.png`), Buffer.from(png.result.data, "base64"));
  };

  for (const q of ["high", "low"]) {
    console.log(`--- bậc ${q === "high" ? "Cao" : "Thấp"} ---`);
    await open(q, false);
    const tier = await evalJs("document.documentElement.dataset.quality");
    check(tier === q, `đã ghim bậc chất lượng ${q} (data-quality=${tier})`);
    check(
      await preload([CONE, GROUND]),
      "tờ HU nạp lười thật từ máy chủ tĩnh: hoa_van_kiem + cuu_cung_khon_sat",
    );
    const tex = JSON.parse(
      await evalJs(`JSON.stringify((() => { const t = window.__scene.huTex.get("hoa_van_kiem");
        return { key: t.key, half: t.half, fw: t.frameW, fh: t.frameH, w: t.info.w, h: t.info.h, frames: t.info.frames,
          alive: window.__scene.textures.exists(t.key) }; })())`),
    );
    check(tex.alive, `texture ${tex.key} có trong bộ nhớ ảnh của cảnh`);
    if (q === "low") {
      check(
        tex.half && /^hu-hoa_van_kiem-h-\d+$/.test(tex.key) && tex.fw === Math.round(tex.w / 2),
        `bậc Thấp nạp NỬA độ phân giải (${tex.fw}x${tex.fh} so với ${tex.w}x${tex.h}, khoá ${tex.key})`,
      );
    } else {
      check(
        !tex.half && /^hu-hoa_van_kiem-\d+$/.test(tex.key) && tex.fw === tex.w && tex.fh === tex.h,
        `bậc Cao nạp nguyên độ phân giải (${tex.fw}x${tex.fh}, khoá ${tex.key})`,
      );
    }

    await settle();
    const c1 = await burst([{ skill: CONE[0], by: "me" }]);
    check(
      c1.played === 1 && c1.sprites.length === 1 && c1.sprites[0].key === tex.key,
      `chiêu của mình có tờ: phát ĐÚNG 1 sprite đúng texture (played ${c1.played}, ${c1.sprites.length} sprite)`,
    );
    const sp = c1.sprites[0];
    check(
      sp && sp.scale > 0 && Math.hypot(sp.dx, sp.dy) < 400,
      `sprite hiện, tỉ lệ dương (${sp?.scale?.toFixed(2)}), quanh người dùng (lệch ${Math.round(Math.hypot(sp?.dx ?? 0, sp?.dy ?? 0))} px)`,
    );
    check(
      c1.admitted >= 1,
      `hạt VẪN phát cùng hình (nhận ${c1.admitted} điểm hạt, không bị sprite thay thế)`,
    );
    await frames(2);
    await shot(`${q}-non`);
    check(
      await until(() => evalJs("window.__scene.hu.stats().active === 0"), 20000),
      "hết khung thì sprite được trả về pool (active 0)",
    );
    const pooled = await evalJs("window.__scene.hu.stats().pooled");
    check(pooled >= 1, `sprite được giữ lại để dùng lại (pool ${pooled})`);

    // nhìn LÊN (mục 106.4): gốc hình có hướng nâng thêm HEAD_CLEAR_MAX để hình nằm trước mặt, trên đầu; nhìn ngang thì không (neo = chân - ATTACK_LIFT)
    await settle();
    const ngang = await burst([{ skill: CONE[0], by: "me", angle: 0 }]);
    await settle();
    const len = await burst([{ skill: CONE[0], by: "me", angle: -Math.PI / 2 }]);
    const dyNgang = ngang.sprites[0]?.dy;
    const dyLen = len.sprites[0]?.dy;
    check(
      dyNgang !== undefined &&
        dyLen !== undefined &&
        Math.abs(dyNgang + ATTACK_LIFT) <= 1.5 &&
        Math.abs(dyLen + ATTACK_LIFT + HEAD_CLEAR_MAX) <= 1.5,
      `nhìn lên nâng gốc hình nón khỏi đầu: neo cách người dùng ${dyLen?.toFixed(1)} px (mong đợi ${-ATTACK_LIFT - HEAD_CLEAR_MAX}), nhìn ngang ${dyNgang?.toFixed(1)} (mong đợi ${-ATTACK_LIFT})`,
    );

    // vật đứng (cờ `dung`, #3332): tám hướng không xoay, đánh sang trái lật ngang, hình nằm về phía đánh; đánh ngang trùng chỗ với cùng tờ khi bỏ cờ
    {
      check(await preload([DUNG]), `tờ vật đứng nạp xong: ${DUNG[0]}`);
      const datCo = (co) =>
        evalJs(
          `(() => { window.__scene.huTex.get("${DUNG[0]}").info.dung = ${co ? "true" : "undefined"}; return 1; })()`,
        );
      const phat = async (angle) => {
        await settle();
        return (await burst([{ skill: DUNG[0], by: "me", angle, range: 118 }])).sprites[0];
      };
      const gan = (a, b) => Math.abs(a - b) <= 1;
      const sai = [];
      await datCo(true);
      for (let k = 0; k < 8; k++) {
        const a = (k * Math.PI) / 4;
        const s = await phat(a);
        const trai = k >= 3 && k <= 5;
        const truoc = s ? s.cx * Math.cos(a) + (s.cy + ATTACK_LIFT) * Math.sin(a) : -1;
        // k = 6 (thẳng lên) đi ngay sau k = 5 (chéo trái): giữ bên trái, không lật lại
        const lat = trai || k === 6;
        // k = 2 (thẳng xuống) đi sau k = 1 (chéo phải): giữ bên phải
        if (!s || Math.abs(s.rot) > 1e-6 || s.sy <= 0 || s.scale < 0 !== lat || truoc <= 5)
          sai.push(`${k}: ${JSON.stringify(s)}`);
        if (k % 2 === 0) {
          await frames(3);
          await shot(`${q}-dung-${k}`);
        }
      }
      check(
        sai.length === 0,
        `vật đứng: 8/8 hướng đứng thẳng, lật đúng bên, về phía đánh ${sai.join(" ")}`,
      );
      const co = [await phat(0), await phat(Math.PI)];
      await datCo(false);
      const khong = [await phat(0), await phat(Math.PI)];
      const len = await phat(-Math.PI / 2);
      check(
        [0, 1].every((i) => gan(co[i].cx, khong[i].cx) && gan(co[i].cy, khong[i].cy)),
        `đánh ngang trái / phải: tâm hình trùng cách vẽ cũ (${co.map((s) => `${s.cx.toFixed(1)},${s.cy.toFixed(1)}`).join(" | ")})`,
      );
      check(
        Math.abs(Math.abs(len.rot) - Math.PI / 2) < 1e-3,
        `đối chứng: bỏ cờ thì đánh lên xoay hình như cũ (${len.rot.toFixed(2)} rad)`,
      );
      await datCo(true);
      // bậc Thấp kho chỉ giữ 2 tờ: tờ vừa thử đã đẩy một tờ ra, mở lại trang để các ca sau có kho sạch
      await open(q, false);
      check(await preload([CONE, GROUND]), "mở lại trang, nạp lại hai tờ của các ca sau");
    }

    await settle();
    const both = await burst([
      { skill: CONE[0], by: "me", angle: Math.PI },
      { skill: GROUND[0], by: "me" },
    ]);
    const gs = both.sprites.filter((s) => s.depth === HU_GROUND_DEPTH);
    const ns = both.sprites.filter((s) => s.depth !== HU_GROUND_DEPTH);
    check(
      both.played === 2 && gs.length === 1 && ns.length === 1,
      `nón + vùng đặt đất cùng lúc: 2 sprite (played ${both.played})`,
    );
    check(
      gs.length === 1 && gs[0].depth < 0 && ns.length === 1 && gs[0].depth < ns[0].depth,
      `hình ground nằm DƯỚI (độ sâu ${gs[0]?.depth}, dưới 0) và dưới hình nón (${ns[0]?.depth})`,
    );
    check(
      ns[0]?.sy < 0 && gs[0]?.sy > 0 && ns[0].scale > 0,
      `đánh sang trái: nón soi gương dọc (${ns[0]?.sy?.toFixed(2)}), không lộn ngược; vùng đất giữ nguyên (${gs[0]?.sy?.toFixed(2)})`,
    );
    await frames(2);
    await shot(`${q}-non-dat`);

    await settle();
    check(
      await evalJs(`(() => { const t = window.__scene.huTex; const co = t.hasSheet("${NO_SHEET}");
        delete t.manifest.sheets["${NO_SHEET}"]; return co && !t.hasSheet("${NO_SHEET}"); })()`),
      `giả chiêu tức thời chưa có tờ (${NO_SHEET})`,
    );
    const ns0 = await burst([{ skill: NO_SHEET, by: "me" }]);
    check(
      ns0.played === 0 && ns0.sprites.length === 0 && ns0.admitted >= 1,
      `chiêu hình tức thời KHÔNG có tờ (${NO_SHEET}): 0 sprite, hạt vẫn phát (nhận ${ns0.admitted})`,
    );

    await settle();
    const bots = Array.from({ length: 14 }, (_, i) => ({
      skill: CONE[0],
      by: `mock-bot-${i + 1}`,
    }));
    const crowd = await burst(bots);
    const max = OTHERS_MAX[q];
    check(
      crowd.played === max && crowd.limited === 14 - max && crowd.sprites.length === max,
      `14 người khác cùng tung chiêu: chỉ ${crowd.played} hình (trần ${max}), ${crowd.limited} bị cổng từ chối`,
    );
    const minPoints = q === "high" ? 14 : 1; // bậc Thấp: ngân sách emitter 4 nên chỉ cần còn hạt
    check(
      crowd.admitted >= minPoints,
      `đông người vẫn có hạt (nhận ${crowd.admitted} điểm hạt cho 14 chiêu, tối thiểu ${minPoints})`,
    );
    const mine2 = await burst([{ skill: CONE[0], by: "me" }]);
    check(
      mine2.played === 1,
      `chiêu của MÌNH vẫn phát khi hình của người khác đã đủ trần (played ${mine2.played})`,
    );
    await shot(`${q}-dong-nguoi`);
    await settle();

    {
      // người khác dùng ba chiêu CHƯA nạp: bậc Thấp (kho 2 tờ, đang đầy tờ ưu tiên của mình) TỪ CHỐI nạp, hai tờ của mình còn nguyên; bậc Cao còn chỗ nên nạp đủ (A góp ý ở #2918)
      const truoc = JSON.parse(
        await evalJs(`JSON.stringify({ loads: window.__scene.huTex.stats().loads,
          cone: Boolean(window.__scene.huTex.get("hoa_van_kiem")), ground: Boolean(window.__scene.huTex.get("cuu_cung_khon_sat")) })`),
      );
      // ba chiêu có tờ mà CHƯA nạp (thanh chiêu của người chơi mock đã tải sẵn một số chiêu nên chọn động)
      const chuaNap = JSON.parse(
        await evalJs(`JSON.stringify(${JSON.stringify(CHUA_NAP)}.filter((id) =>
          window.__scene.huTex.hasSheet(id) && !window.__scene.huTex.get(id)).slice(0, 3))`),
      );
      check(chuaNap.length === 3, `có đủ 3 chiêu có tờ mà chưa nạp để thử (${chuaNap.join(", ")})`);
      const la = await burst(
        chuaNap.map((skill, i) => ({
          skill,
          by: `mock-bot-${i + 1}`,
        })),
      );
      check(
        la.played === 0 && la.notReady === 3 && la.admitted >= 1,
        `người khác dùng 3 chiêu chưa nạp: lần đầu chỉ hạt (played ${la.played}, notReady ${la.notReady}, hạt ${la.admitted})`,
      );
      if (q === "low") {
        await frames(40);
        const sau = JSON.parse(
          await evalJs(`JSON.stringify({ loads: window.__scene.huTex.stats().loads,
            cone: Boolean(window.__scene.huTex.get("hoa_van_kiem")), ground: Boolean(window.__scene.huTex.get("cuu_cung_khon_sat")) })`),
        );
        check(
          sau.loads === truoc.loads && truoc.cone && truoc.ground && sau.cone && sau.ground,
          `bậc Thấp: kho đầy tờ của mình nên KHÔNG nạp tờ của người khác (nạp ${truoc.loads} -> ${sau.loads}), hai tờ của mình còn nguyên`,
        );
      } else {
        check(
          await until(
            () => evalJs(`window.__scene.huTex.stats().loads >= ${truoc.loads + 3}`),
            30000,
          ),
          "bậc Cao: còn chỗ nên tờ của người khác vẫn được nạp (3 tờ mới)",
        );
      }
      await settle();
    }

    if (q === "high") {
      // như đổi bản đồ: kho bị dọn, lần dùng ĐẦU chỉ có hạt (tờ chưa nạp), nạp xong thì lần SAU có hình với khoá texture MỚI
      const keyBefore = await evalJs("window.__scene.huTex.get('hoa_van_kiem').key");
      await evalJs("window.__scene.hu.clear(); window.__scene.huTex.clear(); 0");
      const first = await burst([{ skill: CONE[0], by: "me" }]);
      check(
        first.played === 0 &&
          first.sprites.length === 0 &&
          first.notReady === 1 &&
          first.admitted >= 1,
        `sau khi dọn kho: lần dùng đầu chưa có hình, chỉ hạt (played ${first.played}, notReady ${first.notReady}, hạt ${first.admitted})`,
      );
      check(await preload([CONE]), "tờ được nạp lại sau khi bị xin");
      await settle();
      const again = await burst([{ skill: CONE[0], by: "me" }]);
      const keyAfter = await evalJs("window.__scene.huTex.get('hoa_van_kiem').key");
      check(
        again.played === 1 && keyAfter !== keyBefore,
        `nạp xong thì lần sau có hình, khoá texture MỚI (${keyBefore} -> ${keyAfter})`,
      );
      await settle();
    }

    if (q === "low") {
      await evalJs(
        `(() => { for (const id of ${JSON.stringify(THREE)}) window.__scene.huTex.request(id, 2); return 1; })()`,
      );
      await until(() => evalJs("window.__scene.huTex.stats().loads >= 3"), 30000);
      await frames(6);
      const st = JSON.parse(await evalJs("JSON.stringify(window.__scene.huTex.stats())"));
      check(
        st.resident <= STORE_CAP[q],
        `bậc Thấp: xin 3 tờ khác nhau, kho vẫn giữ tối đa ${STORE_CAP[q]} (resident ${st.resident}, nạp ${st.loads}, bỏ ${st.evictions})`,
      );
    }
  }

  for (const q of ["high", "low"]) {
    console.log(`--- vùng (zone) bậc ${q === "high" ? "Cao" : "Thấp"} ---`);
    await open(q, false);
    await settle();
    check(
      await preload([ZONE, [TRAP_SKILL, "trap"]]),
      `tờ HU của vùng + bẫy nạp lười thật: ${ZONE[0]}, ${TRAP_SKILL}`,
    );
    // MỘT lượt chạy trong trang: dựng vùng qua đúng đường tin `fx`, đọc sprite lúc dựng, chờ bằng đồng hồ của CHÍNH cảnh (không `sleep` ngoài trang) rồi `fxEnd gone`, đọc lại
    const z = JSON.parse(
      await evalJs(`(async () => {
        const sc = window.__scene;
        const wait = (ms) => new Promise((r) => sc.time.delayedCall(ms, r));
        const sprs = (pre) => sc.children.list
          .filter((o) => o.type === "Sprite" && o.visible && typeof o.texture?.key === "string" && o.texture.key.startsWith("hu-" + pre) && o.depth === ${HU_PERSIST_DEPTH})
          .map((o) => ({ key: o.texture.key, scale: o.scaleX, dx: o.x - sc.predX, dy: o.y - sc.predY, frame: Number(o.frame.name), alpha: o.alpha }));
        const ZK = ${JSON.stringify(ZONE[0])}, TK = ${JSON.stringify(TRAP_SKILL)};
        sc.cameras.main.centerOn(sc.predX, sc.predY);
        window.__fx.clear();
        const id = 900001, tid = 900002, x = sc.predX + 120, y = sc.predY, tx = sc.predX - 120;
        sc.room.emit("fx", { kind: "zone", by: sc.sid, skill: ZK, id, x, y, r: 110, ms: 60000 });
        sc.room.emit("fx", { kind: "trap", by: sc.sid, skill: TK, id: tid, x: tx, y, r: 80, ms: 60000 });
        ${PAGE_HELPERS}
        const zw = watch(() => sprs(ZK)[0]?.frame), tw = watch(() => sprs(TK)[0]?.frame);
        const t0 = { on: sc.hu.persistActive(id), trapOn: sc.hu.persistActive(tid), sprites: sprs(ZK), trapSprites: sprs(TK), alive: sc.persists.stats().alive };
        const inLoop = await until(() => zw.seen.some((f) => f >= 2 && f <= 5));
        const t1 = { on: sc.hu.persistActive(id), sprites: sprs(ZK), trapSprites: sprs(TK), trapOn: sc.hu.persistActive(tid), inLoop, trapBefore: [...new Set(tw.seen)] };
        sc.room.emit("fx", { kind: "fxEnd", id, x, y, why: "gone" });
        sc.room.emit("fx", { kind: "fxEnd", id: tid, x: tx, y, why: "pop" });
        const blast = await until(() => tw.seen.some((f) => f >= 1));
        const t1b = { trapOn: sc.hu.persistActive(tid), trapSprites: sprs(TK), blast, trapMax: Math.max(...tw.seen) };
        const ended = await until(() => !sc.hu.persistActive(id) && !sc.hu.persistActive(tid) && sc.hu.stats().active === 0);
        zw.stop(); tw.stop();
        const t2 = { on: sc.hu.persistActive(id), trapOn: sc.hu.persistActive(tid), sprites: sprs(""), pooled: sc.hu.stats().pooled, active: sc.hu.stats().active, ended };
        return JSON.stringify({ t0, t1, t1b, t2 });
      })()`),
    );
    const key0 = z.t0.sprites[0]?.key ?? "";
    check(
      z.t0.on && z.t0.sprites.length === 1 && key0.startsWith(`hu-${ZONE[0]}`),
      `vùng dựng: ĐÚNG 1 sprite HU đúng tờ (khoá ${key0}), \`persistActive\` true, PersistLayer giữ ${z.t0.alive} vật`,
    );
    const s0 = z.t0.sprites[0];
    check(
      s0 && Math.abs(s0.dx - 120) <= 2 && Math.abs(s0.dy) <= 2 && s0.scale > 0,
      `sprite ở TÂM vùng (lệch ${Math.round(s0?.dx ?? 0)}, ${Math.round(s0?.dy ?? 0)} so với người dùng; mong đợi 120, 0), tỉ lệ ${s0?.scale?.toFixed(2)}`,
    );
    if (q === "low") check(/-h-\d+$/.test(key0), `bậc Thấp nạp NỬA độ phân giải (khoá ${key0})`);
    const tp0 = z.t0.trapSprites[0];
    check(
      z.t0.trapOn &&
        z.t0.trapSprites.length === 1 &&
        tp0.frame === 0 &&
        Math.abs(tp0.dx + 120) <= 2 &&
        Math.abs(tp0.dy) <= 2,
      `bẫy dựng: ĐÚNG 1 sprite ở tâm bẫy (lệch ${Math.round(tp0?.dx ?? 0)}, ${Math.round(tp0?.dy ?? 0)}; mong đợi -120, 0), khung CHỜ ${tp0?.frame}`,
    );
    check(
      z.t1.trapOn && z.t1.trapBefore.length === 1 && z.t1.trapBefore[0] === 0,
      `bẫy chưa kích hoạt: chỉ từng thấy khung CHỜ 0 trong lúc vùng đã chạy tới vòng lặp (khung từng thấy ${JSON.stringify(z.t1.trapBefore)})`,
    );
    check(
      z.t1b.blast && z.t1b.trapMax >= 1,
      `\`fxEnd pop\`: cảnh nổ phát (từng thấy khung ${z.t1b.trapMax} >= 1)`,
    );
    const s1 = z.t1.sprites[0];
    check(
      z.t1.inLoop &&
        z.t1.on &&
        z.t1.sprites.length === 1 &&
        s1.frame >= 2 &&
        s1.frame <= 5 &&
        s1.alpha > 0.9,
      `đang ở vòng lặp (khung ${s1?.frame} trong 2..5, độ đục ${s1?.alpha?.toFixed(2)})`,
    );
    check(
      z.t2.ended &&
        !z.t2.on &&
        !z.t2.trapOn &&
        z.t2.sprites.length === 0 &&
        z.t2.active === 0 &&
        z.t2.pooled >= 2,
      `sau \`fxEnd gone\` (vùng) + \`pop\` (bẫy) + mờ tắt / cảnh nổ xong: cả hai sprite trả về pool (vùng ${z.t2.on}, bẫy ${z.t2.trapOn}, ${z.t2.sprites.length} sprite, pool ${z.t2.pooled})`,
    );
    if (SHOTS) {
      // ảnh xem bằng mắt (chỉ khi `--shots`): vùng đứng ở giữa màn, chụp lúc đang vòng lặp
      await evalJs(`(() => { const sc = window.__scene; sc.cameras.main.centerOn(sc.predX, sc.predY);
        sc.room.emit("fx", { kind: "zone", by: sc.sid, skill: ${JSON.stringify(ZONE[0])}, id: 900003, x: sc.predX + 60, y: sc.predY, r: 110, ms: 6000 }); return 1; })()`);
      await frames(25);
      await shot(`${q}-vung`);
      await evalJs(
        `(() => { const sc = window.__scene; sc.room.emit("fx", { kind: "fxEnd", id: 900003, x: sc.predX + 60, y: sc.predY, why: "gone" }); return 1; })()`,
      );
    }
    await settle();
    // TƯỢNG (L2b-3b): cột phiên cỡ cố định ở CHÂN tượng, độ sâu theo hàng y, vào -> vòng 2..7 -> `fxEnd gone` sang khung ra
    // bậc Thấp kho chỉ giữ 2 tờ và hai tờ vừa dùng còn được ghim tới hết đời vật: dọn kho (như đổi bản đồ) để nhường chỗ cho tờ tượng
    await evalJs("window.__scene.hu.clear(); window.__scene.huTex.clear(); 0");
    check(await preload([[TOTEM, "totem"]]), `tờ HU của tượng nạp lười thật: ${TOTEM}`);
    const tt = JSON.parse(
      await evalJs(`(async () => {
        const sc = window.__scene;
        const wait = (ms) => new Promise((r) => sc.time.delayedCall(ms, r));
        const sprs = () => sc.children.list
          .filter((o) => o.type === "Sprite" && o.visible && typeof o.texture?.key === "string" && o.texture.key.startsWith("hu-${TOTEM}"))
          .map((o) => ({ key: o.texture.key, scale: o.scaleX, dx: o.x - sc.predX, dy: o.y - sc.predY, depth: o.depth, dep: o.depth - o.y, frame: Number(o.frame.name) }));
        sc.cameras.main.centerOn(sc.predX, sc.predY);
        window.__fx.clear();
        const id = 900010, x = sc.predX + 60, y = sc.predY;
        sc.room.emit("fx", { kind: "totem", by: sc.sid, skill: ${JSON.stringify(TOTEM)}, id, x, y, r: 220, ms: 60000 });
        ${PAGE_HELPERS}
        const w = watch(() => sprs()[0]?.frame);
        const t0 = { on: sc.hu.persistActive(id), sprites: sprs() };
        const inLoop = await until(() => w.seen.some((f) => f >= 2 && f <= 7));
        const t1 = { sprites: sprs(), inLoop };
        sc.room.emit("fx", { kind: "fxEnd", id, x, y, why: "gone" });
        const ended = await until(() => !sc.hu.persistActive(id) && sc.hu.stats().active === 0);
        w.stop();
        const t2 = { on: sc.hu.persistActive(id), sprites: sprs(), active: sc.hu.stats().active, ended };
        return JSON.stringify({ t0, t1, t2 });
      })()`),
    );
    const g0 = tt.t0.sprites[0];
    check(
      tt.t0.on &&
        tt.t0.sprites.length === 1 &&
        Math.abs(g0.dx - 60) <= 2 &&
        Math.abs(g0.dy) <= 2 &&
        g0.frame <= 1,
      `tượng dựng: 1 sprite ở chân tượng (lệch ${Math.round(g0?.dx ?? 0)}, ${Math.round(g0?.dy ?? 0)}; mong đợi 60, 0), khung vào ${g0?.frame}`,
    );
    check(
      Math.abs(g0.scale - (q === "low" ? 2 : 1)) < 0.01 && Math.abs(g0.dep - 1) < 0.01,
      `cỡ CỐ ĐỊNH (tỉ lệ ${g0?.scale?.toFixed(2)}, mong đợi ${q === "low" ? 2 : 1}: không theo tầm đánh 220) và độ sâu = y + 1 như thực thể (lệch ${g0?.dep?.toFixed(2)})`,
    );
    const g1 = tt.t1.sprites[0];
    check(
      tt.t1.inLoop && g1 && g1.frame >= 2 && g1.frame <= 7,
      `đang ở vòng lặp oan hồn (khung ${g1?.frame} trong 2..7)`,
    );
    check(
      tt.t2.ended && !tt.t2.on && tt.t2.sprites.length === 0 && tt.t2.active === 0,
      `sau \`fxEnd gone\`: sprite tượng trả về pool (persistActive ${tt.t2.on}, ${tt.t2.sprites.length} sprite)`,
    );
    if (SHOTS) {
      // ảnh xem bằng mắt (chỉ khi `--shots`): tượng đang vòng lặp; bẫy vừa nổ (cần tờ bẫy: nạp lại sau khi dọn kho)
      await evalJs(`(() => { const sc = window.__scene; sc.cameras.main.centerOn(sc.predX, sc.predY);
        sc.room.emit("fx", { kind: "totem", by: sc.sid, skill: ${JSON.stringify(TOTEM)}, id: 900011, x: sc.predX + 40, y: sc.predY, r: 220, ms: 6000 }); return 1; })()`);
      await frames(25);
      await shot(`${q}-tru`);
      await evalJs(
        `(() => { const sc = window.__scene; sc.room.emit("fx", { kind: "fxEnd", id: 900011, x: sc.predX + 40, y: sc.predY, why: "gone" }); return 1; })()`,
      );
      await evalJs("window.__scene.hu.clear(); window.__scene.huTex.clear(); 0");
      await preload([[TRAP_SKILL, "trap"]]);
      await evalJs(`(() => { const sc = window.__scene; sc.cameras.main.centerOn(sc.predX, sc.predY);
        sc.room.emit("fx", { kind: "trap", by: sc.sid, skill: ${JSON.stringify(TRAP_SKILL)}, id: 900012, x: sc.predX + 40, y: sc.predY, r: 80, ms: 6000 });
        sc.room.emit("fx", { kind: "fxEnd", id: 900012, x: sc.predX + 40, y: sc.predY, why: "pop" }); return 1; })()`);
      await frames(14);
      await shot(`${q}-bay-no`);
    }
    await settle();
  }

  for (const q of ["high", "low"]) {
    console.log(`--- hào quang (aura) bậc ${q === "high" ? "Cao" : "Thấp"} ---`);
    await open(q, false);
    await settle();
    await evalJs("window.__scene.hu.clear(); window.__scene.huTex.clear(); 0");
    check(await preload([[AURA, "aura"]]), `tờ HU của hào quang nạp lười thật: ${AURA}`);
    const hq = JSON.parse(
      await evalJs(`(async () => {
        const sc = window.__scene;
        const me = () => sc.state.players.get(sc.sid);
        const spr = () => {
          const o = sc.children.list.find((o) => o.type === "Sprite" && o.visible && String(o.texture?.key).startsWith("hu-${AURA}"));
          return o && { x: o.x, frame: Number(o.frame.name), dx: o.x - sc.predX, dy: o.y - sc.predY, sau: o.depth - sc.predY };
        };
        ${PAGE_HELPERS}
        const id = 900020;
        sc.room.emit("fx", { kind: "aura", by: sc.sid, skill: "${AURA}", id, x: sc.predX - 200, y: sc.predY, r: 50, ms: 60000 });
        const dau = spr();
        const w = watch(() => spr()?.frame);
        const lap = await until(() => w.seen.some((f) => f >= 2 && f <= 5));
        const x0 = sc.predX;
        // VÒNG THẬT: dời người rồi chờ chính vòng cập nhật của cảnh đưa sprite tới (cảnh giả không có \`hasMe\` nên lấy chỗ của thân nhân vật, tới sau một khung)
        sc.predX += 90;
        await until(() => Math.abs(spr().dx) <= 2 && Math.abs(spr().x - x0 - 90) <= 2);
        const di = spr();
        sc.predX = x0;
        const song = me().dead;
        me().dead = true;
        const tat = await until(() => !sc.hu.persistActive(id));
        me().dead = song;
        w.stop();
        return JSON.stringify({ dau, lap, di, tat, max: Math.max(...w.seen.filter(Number.isFinite)) });
      })()`),
    );
    const gan = (s) => s && Math.abs(s.dx) <= 2 && Math.abs(s.dy) <= 2;
    check(
      gan(hq.dau) && Math.abs(hq.dau.sau - 1) <= 2,
      `hào quang dựng ở CHỖ NGƯỜI DÙNG (không phải tâm cũ của tin), ngay trên thân: ${JSON.stringify(hq.dau)}`,
    );
    check(hq.lap, "hào quang vào vòng lặp 2..5");
    check(gan(hq.di), `người dùng dời 90 px: sprite theo tới nơi (${JSON.stringify(hq.di)})`);
    check(hq.tat, "người dùng chết: sprite tắt dù không có `fxEnd`");
    if (SHOTS) {
      await settle();
      await evalJs(`(() => { const sc = window.__scene; sc.cameras.main.centerOn(sc.predX, sc.predY);
        sc.room.emit("fx", { kind: "aura", by: sc.sid, skill: "${AURA}", id: 900021, x: sc.predX, y: sc.predY, r: 50, ms: 6000 }); return 1; })()`);
      await frames(25);
      await shot(`${q}-hao-quang`);
      await evalJs("window.__scene.hu.clear(); window.__scene.persists.clear(); 0");
    }
  }

  for (const q of ["high", "low"]) {
    console.log(`--- chuỗi sét (chain) bậc ${q === "high" ? "Cao" : "Thấp"} ---`);
    await open(q, false);
    await settle();
    check(await preload([[CHAIN, "chain"]]), `tờ HU của chuỗi sét nạp lười thật: ${CHAIN}`);
    // MỘT lượt chạy trong trang: phát tin `fx chain` ba điểm (hai đoạn) qua đúng đường tin, đọc sprite lúc phát, chờ bằng đồng hồ của CHÍNH cảnh tới đoạn hai rồi tới hết, đọc lại
    const c = JSON.parse(
      await evalJs(`(async () => {
        const sc = window.__scene;
        const wait = (ms) => new Promise((r) => sc.time.delayedCall(ms, r));
        const sprs = () => sc.children.list
          .filter((o) => o.type === "Sprite" && o.visible && typeof o.texture?.key === "string" && o.texture.key.startsWith("hu-${CHAIN}"))
          .map((o) => ({ x: o.x - sc.predX, y: o.y - sc.predY, rot: o.rotation, sx: o.scaleX, sy: o.scaleY, frame: Number(o.frame.name), depth: o.depth }));
        sc.cameras.main.centerOn(sc.predX, sc.predY);
        window.__fx.clear();
        const h0 = sc.hu.stats(), a0 = window.__fx.stats().admitted;
        const px = sc.predX, py = sc.predY;
        ${PAGE_HELPERS}
        const cw = watch(() => sprs());
        sc.room.emit("fx", { kind: "chain", by: sc.sid, skill: ${JSON.stringify(CHAIN)}, x: px, y: py, pts: [px, py, px + 130, py, px + 130, py + 90] });
        const h1 = sc.hu.stats(), a1 = window.__fx.stats().admitted;
        const t0 = { played: h1.played - h0.played, active: h1.active, admitted: a1 - a0, sprites: sprs() };
        // đoạn hai hiện khi tới giờ của nó (trễ ${CHAIN_SEG_MS} ms): chờ THEO ĐIỀU KIỆN tới khi từng thấy sprite xoay xuống, rồi tới khi hạt của đoạn đầu (cũng trễ) đã vào
        const hop2 = await until(() => cw.seen.some((a) => a.some((g) => Math.abs(g.rot - Math.PI / 2) < 0.01)));
        const hopSprite = cw.seen.flat().find((g) => Math.abs(g.rot - Math.PI / 2) < 0.01) ?? null;
        await until(() => window.__fx.stats().admitted - a0 >= 1);
        const t1 = { hop2, hopSprite, admitted: window.__fx.stats().admitted - a0 };
        const ended = await until(() => sc.hu.stats().active === 0);
        cw.stop();
        const t2 = { active: sc.hu.stats().active, pooled: sc.hu.stats().pooled, sprites: sprs(), ended };
        return JSON.stringify({ t0, t1, t2 });
      })()`),
    );
    check(
      c.t0.played === 1 && c.t0.active === 2 && c.t0.sprites.length === 1,
      `chuỗi 3 điểm: cả chuỗi MỘT hình (played ${c.t0.played}), 2 sprite (active ${c.t0.active}), chỉ đoạn đầu hiện lúc phát (${c.t0.sprites.length})`,
    );
    const g0 = c.t0.sprites[0];
    check(
      g0 &&
        Math.abs(g0.rot) < 0.01 &&
        Math.abs(g0.x) <= 2 &&
        g0.sx > 0.3 &&
        g0.sx < 1.3 &&
        g0.sy >= 0.5,
      `đoạn đầu: nút đầu ở người dùng (${Math.round(g0?.x ?? 0)}, ${Math.round(g0?.y ?? 0)}), hướng phải (xoay ${g0?.rot?.toFixed(2)}), dài theo đoạn (tỉ lệ X ${g0?.sx?.toFixed(2)}, Y ${g0?.sy?.toFixed(2)})`,
    );
    check(
      c.t1.admitted >= 1,
      `hạt VẪN phát cùng hình (điểm hạt của đoạn đầu trễ tới ${CHAIN_SEG_MS} ms nên đo sau đó: nhận ${c.t1.admitted})`,
    );
    const g1 = c.t1.hopSprite;
    check(
      c.t1.hop2 && g1 && Math.abs(g1.x - 130) <= 2,
      `tới giờ đoạn hai: từng thấy một sprite ở điểm nối (130, 0), xoay xuống (đoạn hai ${g1 ? `x ${Math.round(g1.x)}` : "chưa thấy"})`,
    );
    check(
      c.t2.ended && c.t2.active === 0 && c.t2.sprites.length === 0 && c.t2.pooled >= 2,
      `hết khung: cả hai sprite trả về pool (active ${c.t2.active}, pool ${c.t2.pooled})`,
    );
    if (SHOTS) {
      // ảnh xem bằng mắt (chỉ khi `--shots`): chuỗi ba đoạn nảy qua ba mục tiêu, chụp lúc chuỗi mọc gần đủ
      await evalJs(`(() => { const sc = window.__scene, x = sc.predX, y = sc.predY; sc.cameras.main.centerOn(x + 90, y);
        sc.room.emit("fx", { kind: "chain", by: sc.sid, skill: ${JSON.stringify(CHAIN)}, x, y, pts: [x, y, x + 150, y - 30, x + 230, y + 40, x + 300, y - 20] }); return 1; })()`);
      await frames(22);
      await shot(`${q}-chuoi-set`);
    }
    await settle();
  }

  console.log("--- giảm chuyển động (bậc Cao) ---");
  await open("high", true);
  check(await preload([CONE, ZONE, YEN]), "giảm chuyển động: tờ vẫn được nạp");
  await settle();
  // đọc khung và độ đục ở từng khung hình của vòng cập nhật THẬT, trong một lượt chạy trên trang, tới khi hình trả về pool
  for (const [chieu] of [CONE, YEN]) {
    const rm = JSON.parse(
      await evalJs(`new Promise((xong) => {
      const sc = window.__scene, h0 = sc.hu.stats(), a0 = window.__fx.stats().admitted;
      sc.room.emit("fx", { kind: "cast", by: sc.sid, skill: ${JSON.stringify(chieu)}, x: sc.predX, y: sc.predY, angle: 0, range: 150 });
      const played = sc.hu.stats().played - h0.played, admitted = window.__fx.stats().admitted - a0;
      const khung = new Set(), mo = []; let nhieu = 0;
      const t0 = performance.now();
      const doc = () => {
        const l = sc.children.list.filter((o) => o.type === "Sprite" && o.visible && String(o.texture?.key).startsWith("hu-"));
        nhieu = Math.max(nhieu, l.length);
        for (const o of l) { khung.add(String(o.frame.name)); mo.push(o.alpha); }
        if (sc.hu.stats().active === 0 || performance.now() - t0 > 20000)
          return xong(JSON.stringify({ played, admitted, nhieu, khung: [...khung], dau: mo[0], cuoi: mo.at(-1), yen: sc.huTex.get(${JSON.stringify(chieu)}).info.yen ?? null, giam: mo.every((m, i) => !i || m <= mo[i - 1]), con: sc.hu.stats().active }));
        requestAnimationFrame(doc);
      };
      doc();
    })`),
    );
    check(
      rm.played === 1 && rm.nhieu === 1 && rm.con === 0,
      `giảm chuyển động: chiêu của mình CÓ hình, đúng 1 sprite, hết giờ trả về pool (played ${rm.played}, nhiều nhất ${rm.nhieu})`,
    );
    check(
      rm.khung.length === 1 &&
        (chieu === YEN[0] ? rm.yen > 0 && rm.khung[0] === String(rm.yen) : rm.khung[0] !== "0"),
      `giảm chuyển động: ${chieu} đứng yên một khung (${rm.khung.join(", ")})`,
    );
    check(
      rm.dau === 1 && rm.cuoi < 1 && rm.giam,
      `giảm chuyển động: mờ dần, không nháy (${rm.dau} -> ${rm.cuoi?.toFixed(2)})`,
    );
    check(rm.admitted >= 1, `giảm chuyển động: hạt vẫn phát (nhận ${rm.admitted})`);
    await settle();
  }
  const rv = JSON.parse(
    await evalJs(`new Promise((xong) => {
      const sc = window.__scene, khung = new Set(); let n = 0;
      sc.room.emit("fx", { kind: "zone", by: sc.sid, skill: ${JSON.stringify(ZONE[0])}, id: 900777, x: sc.predX + 60, y: sc.predY, r: 110, ms: 60000 });
      const doc = () => {
        for (const o of sc.children.list) if (o.type === "Sprite" && o.visible && String(o.texture?.key).startsWith("hu-")) khung.add(String(o.frame.name));
        if (++n < 40) return requestAnimationFrame(doc);
        xong(JSON.stringify({ khung: [...khung], co: sc.hu.persistActive(900777) }));
      };
      doc();
    })`),
  );
  check(
    rv.co && rv.khung.length === 1,
    `giảm chuyển động: vùng có hình, đứng một khung (${rv.khung.join(", ")})`,
  );
  await shot("giam-vung");
  check(pageErrors === 0, `không có lỗi JS trên trang (${pageErrors})`);
  ws.close();
} catch (err) {
  console.error(err);
  failures++;
} finally {
  await launched?.close();
  server.close();
}
console.log(failures === 0 ? "\nTẤT CẢ ĐẠT" : `\n${failures} LỖI`);
process.exit(failures === 0 ? 0 : 1);
