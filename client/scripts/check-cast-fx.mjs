/* global console, process, Buffer */
// Kiểm hiệu ứng DÙNG CHIÊU (M7.7, #508) trong Chrome THẬT (`?skills=mock`, không cần máy chủ): phát tin `fx` kiểu `cast` qua ĐÚNG đường tin nhắn của cảnh (mock room `emit`)
// cho cả 12 chiêu và đo HẠT / EMITTER SỐNG THẬT của Phaser: mỗi chiêu có hạt, số emitter không vượt ngân sách của bậc chất lượng (Thấp 4 -> <= 1 điểm, Cao 24 -> <= 6),
// bậc Thấp ít hơn bậc Cao ở chiêu nhiều điểm; id lạ không ném lỗi; chiêu của mình đặt `lastAttack` (số sát thương tô như đòn của mình) và hoạt ảnh đánh;
// chiêu ngoài tầm nhìn không phát hạt. Có thể chụp ảnh: `--shots <thư mục>`.
// Phục vụ `client/dist` bằng máy chủ tĩnh của script (nightly #1458, lô 29: không còn dựng Vite): chạy `npm run build -w client` trước.
//   node client/scripts/check-cast-fx.mjs [--shots /tmp/tg-b-shots] [--slow-frame <ms>]
// Chờ THEO ĐIỀU KIỆN (không `sleep` cố định): chờ cảnh / hạt bằng `waitUntilTrue`, chờ N KHUNG HÌNH của trang (`frames(n)`); đỉnh hạt / emitter lấy mẫu NGAY lúc phát (cùng lượt, trước khung nào)
// rồi MỖI KHUNG trong một cửa sổ tính theo ĐỒNG HỒ CẢNH (không theo `setInterval` giờ tường); `--slow-frame <ms>` (hoặc `TG_SLOW_FRAME_MS`) giả lập runner khung chậm.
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
if (!fs.existsSync(path.join(DIST, "index.html")))
  throw new Error("Chưa có client/dist: chạy `npm run build -w client` trước.");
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
/** 12 chiêu của `SKILLS_M7`: id + kiểu hiệu ứng (`SkillDef.fx`) + hình, để báo kết quả dễ đọc (số liệu hình học nằm ở test đơn vị `cast-fx.test.ts`) */
const SKILLS = [
  ["hoa_van_kiem", "slash_fire", "cone"],
  ["bon_thach_quyen", "punch_earth", "cone"],
  ["ung_trao", "claw_metal", "cone"],
  ["trong_nhac_tram", "slash_earth", "cone"],
  ["huyen_bang_chi", "bolt_ice", "line"],
  ["kim_chung_trao", "aura_metal", "self"],
  ["bich_thuy_hoi_xuan", "aura_water", "self"],
  ["phieu_phong_bo", "dash_wind", "dash"],
  ["thanh_tung_phi_cham", "needle_wood", "line"],
  ["lac_tuyet_phan_phi", "fan_ice", "fan"],
  ["cuu_cung_khon_sat", "ground_earth", "ground"],
  ["me_tung_bo", "aura_wind", "self"],
];
const BUDGET = { low: 4, high: 24 };
const POINTS = { low: 1, high: 6 }; // castPointsFor
let launched = null;
let failures = 0;
const check = (ok, msg) => {
  console.log(`  ${ok ? "✓" : "✗"} ${msg}`);
  if (!ok) failures++;
};
try {
  launched = await launchChrome({ name: "cast-fx", extraArgs: [] });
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
  /** Chờ `n` khung hình của trang (rAF liên tiếp): ở khung chậm mỗi khung dài hơn nên chờ tự co giãn theo (thay `sleep` cố định). */
  const frames = (n) =>
    evalJs(
      `new Promise((r) => { let k = ${n}; const f = () => (--k <= 0 ? r(1) : requestAnimationFrame(f)); requestAnimationFrame(f); })`,
    );
  /** Chờ tới khi `probe()` trả đúng (tối đa `ms`); trả có đạt không. */
  const until = (probe, ms = 30000) => waitUntilTrue(async () => Boolean(await probe()), ms, 60);
  await send("Runtime.enable");
  await send("Page.enable");
  let scriptId = null;
  const open = async (quality) => {
    if (scriptId) await send("Page.removeScriptToEvaluateOnNewDocument", { identifier: scriptId });
    const r = await send("Page.addScriptToEvaluateOnNewDocument", {
      source: `try{localStorage.setItem('tg_newbie_guide_dismissed','1');localStorage.setItem('tg_quality','${quality}');localStorage.removeItem('tg_reduced_motion')}catch(e){}${slowFrameSource(slowFrameMs())}`,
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
            "Boolean(window.__scene && window.__scene.me && window.__scene.me() && window.__fx)",
          ),
        60000,
      ),
      "cảnh mock sẵn sàng (người chơi + bộ hiệu ứng)",
    );
    await frames(10);
    // Chế độ mock không chạy đối chiếu (predX / predY = 0): đặt người chơi (và đoán trước) vào giữa trấn thoáng, camera nhìn vào đó
    await evalJs(`(() => { const sc = window.__scene, me = sc.me(), t = sc.map.townPx;
      me.x = t.x; me.y = t.y; sc.predX = me.x; sc.predY = me.y; sc.pending.length = 0; sc.cameras.main.centerOn(me.x, me.y); return 1; })()`);
    await frames(8);
  };
  /**
   * Phát tin `fx` cast và lấy đỉnh hạt / emitter sống. Mẫu đầu lấy NGAY sau khi phát (cùng lượt chạy, trước mọi khung hình: hạt do `explode` đã có), rồi MỖI KHUNG HÌNH cho tới khi
   * một `time.delayedCall(ms)` CỦA CHÍNH CẢNH nổ (và đã qua ít nhất 6 khung). Các điểm hạt có độ trễ theo vị trí (tia, bộ pháp: `CAST_TRAVEL_MS`) cũng được hẹn bằng `this.time.delayedCall`,
   * mà đồng hồ hẹn giờ của Phaser tiến theo delta ĐÃ KẸP của từng khung nên ở khung chậm đi CHẬM hơn giờ tường và cả `sc.time.now`: cửa sổ phải đo bằng đúng đồng hồ đó (đo theo giờ tường
   * hay `time.now` thì cú đánh chậm rơi vào cửa sổ của chiêu kế tiếp: 'nhận 0 điểm' rồi 'nhận 2 điểm').
   */
  const castPeak = (skill, by, ms = 350, extra = {}) =>
    evalJs(`new Promise((res) => {
      const sc = window.__scene; sc.cameras.main.centerOn(sc.predX, sc.predY);
      window.__fx.clear();
      const x = ${extra.x ?? "sc.predX"}, y = ${extra.y ?? "sc.predY"};
      const msg = { kind: "cast", by: ${by === "me" ? "sc.sid" : JSON.stringify(by)}, skill: ${JSON.stringify(skill)}, x, y, angle: 0, range: 150 };
      const a0 = window.__fx.stats().admitted;
      sc.room.emit("fx", msg);
      let peakP = 0, peakE = 0, n = 0, over = false;
      const sample = () => { const s = window.__fx.stats(); peakP = Math.max(peakP, s.liveParticles); peakE = Math.max(peakE, s.liveEmitters); };
      sample();
      sc.time.delayedCall(${ms}, () => { over = true; });
      const f = () => {
        sample(); n++;
        if (over && n >= 6) res({ peakP, peakE, admitted: window.__fx.stats().admitted - a0 });
        else requestAnimationFrame(f);
      };
      requestAnimationFrame(f);
    })`);
  const settle = async () => {
    await evalJs("window.__fx.clear(); 0");
    await frames(3); // vài khung cho Phaser dọn hạt cũ
    await until(async () => (await evalJs("window.__fx.stats().liveParticles")) === 0);
  };
  const results = {};
  for (const q of ["high", "low"]) {
    console.log(`--- bậc ${q === "high" ? "Cao" : "Thấp"} (ngân sách emitter ${BUDGET[q]}) ---`);
    await open(q);
    const prof = await evalJs(
      "JSON.stringify({ tier: window.__fx && window.__scene && (document.documentElement.dataset.quality) })",
    );
    check(
      JSON.parse(prof).tier === q,
      `đã ghim bậc chất lượng ${q} (data-quality=${JSON.parse(prof).tier})`,
    );
    results[q] = {};
    for (const [id, fx, shape] of SKILLS) {
      await settle();
      const r = await castPeak(id, "mock-bot-1");
      results[q][id] = r;
      check(
        r.peakP > 0 && r.admitted >= 1 && r.admitted <= POINTS[q],
        `${id} (${fx}, ${shape}): đỉnh ${r.peakP} hạt, ${r.peakE} emitter, nhận ${r.admitted} điểm (<= ${POINTS[q]})`,
      );
    }
    if (q === "high" && SHOTS) {
      for (const id of ["cuu_cung_khon_sat", "lac_tuyet_phan_phi", "hoa_van_kiem"]) {
        await settle();
        await evalJs(
          `(() => { const sc = window.__scene; sc.cameras.main.centerOn(sc.predX, sc.predY); window.__fx.clear(); sc.room.emit("fx", { kind: "cast", by: "mock-bot-1", skill: ${JSON.stringify(id)}, x: sc.predX, y: sc.predY, angle: 0, range: 150 }); })()`,
        );
        await frames(3);
        const png = await send("Page.captureScreenshot", {
          format: "png",
          clip: { x: 490, y: 260, width: 300, height: 200, scale: 3 },
        });
        fs.mkdirSync(SHOTS, { recursive: true });
        fs.writeFileSync(
          path.join(SHOTS, `fx-chieu-${id}.png`),
          Buffer.from(png.result.data, "base64"),
        );
      }
    }
  }
  console.log(
    "--- VỊ TRÍ hạt thật của Phaser ngay lúc phát (bậc Thấp đang mở: 1 điểm / chiêu) ---",
  );
  // Bậc Thấp = 1 điểm phát nên toạ độ dễ khẳng định: self = ngay người dùng (y - 10); ground = ĐÚNG tâm vùng (không nâng, mục 128) cách mình `reach` (140 px) theo hướng đánh; cone = điểm GIỮA
  // ở 70 % tầm (tầm trong tin = 150 -> 105 px) trước mặt. Đọc các hạt đang sống của emitter ngay lúc `explode` vừa chạy (hạt còn ở đúng chỗ phát).
  await evalJs(
    "(() => { const sc = window.__scene; sc.cameras.main.stopFollow(); sc.cameras.main.centerOn(sc.predX, sc.predY); return 1; })()",
  );
  await frames(8);
  const spawnAt = (id, angle) =>
    evalJs(`(() => {
      const sc = window.__scene; window.__fx.clear();
      // Giết MỌI hạt còn sống của các chiêu trước: hạt Phaser sống theo delta ĐÃ KẸP của khung nên ở khung chậm còn sống lâu sau khi ngân sách (giờ tường) đã trả, và lẫn vào trung bình vị trí
      // ("hạt ở lệch (97.8, -10.6), 17 hạt" thay vì tâm vùng 140 px của MỘT điểm phát); đo chỉ hạt của đúng cú phát này
      for (const e of sc.children.list) if (e.type === "ParticleEmitter") e.killAll();
      sc.room.emit("fx", { kind: "cast", by: "mock-bot-1", skill: ${JSON.stringify(id)}, x: sc.predX, y: sc.predY, angle: ${angle}, range: 150 });
      const ps = [];
      for (const e of sc.children.list) if (e.type === "ParticleEmitter") for (const p of e.alive ?? []) ps.push([p.x, p.y]);
      const n = ps.length || 1;
      return { n: ps.length, cx: ps.reduce((a, p) => a + p[0], 0) / n - sc.predX, cy: ps.reduce((a, p) => a + p[1], 0) / n - sc.predY };
    })()`);
  for (const [id, angle, ex, ey, label] of [
    ["kim_chung_trao", 0, 0, -10, "hộ thể: ngay người dùng"],
    ["cuu_cung_khon_sat", 0, 140, 0, "vùng đặt đất hướng phải: tâm cách mình reach 140 px"],
    [
      "cuu_cung_khon_sat",
      Math.PI / 2,
      0,
      140,
      "vùng đặt đất hướng xuống: tâm cách mình 140 px phía dưới",
    ],
    ["hoa_van_kiem", 0, 105, -8, "quạt hướng phải: điểm giữa ở 70 % tầm (105 px)"],
    ["hoa_van_kiem", Math.PI, -105, -8, "quạt hướng trái: đối xứng"],
  ]) {
    await settle();
    const r = await spawnAt(id, angle);
    check(
      r.n > 0 && Math.abs(r.cx - ex) <= 6 && Math.abs(r.cy - ey) <= 6,
      `${id}: ${label} (hạt ở lệch (${r.cx.toFixed(1)}, ${r.cy.toFixed(1)}), mong (${ex}, ${ey}), ${r.n} hạt)`,
    );
  }
  console.log("--- so sánh bậc / trường hợp đặc biệt (bậc Thấp đang mở) ---");
  const multi = ["hoa_van_kiem", "cuu_cung_khon_sat", "phieu_phong_bo", "lac_tuyet_phan_phi"];
  check(
    multi.every((id) => results.low[id].admitted < results.high[id].admitted),
    `chiêu nhiều điểm: bậc Thấp ít điểm hơn bậc Cao (${multi.map((id) => `${id} ${results.low[id].admitted}/${results.high[id].admitted}`).join(", ")})`,
  );
  check(
    SKILLS.every(([id]) => results.low[id].peakE <= results.high[id].peakE + 1),
    "bậc Thấp không bao giờ nhiều emitter hơn bậc Cao",
  );
  await settle();
  const unknown = await castPeak("khong_co_chieu_nay", "mock-bot-1", 300);
  check(unknown.admitted === 0 && unknown.peakP === 0, "id chiêu lạ: bỏ qua, không hạt, không lỗi");
  const proto = await castPeak("constructor", "mock-bot-1", 300);
  check(proto.admitted === 0, "id độc ('constructor'): bỏ qua");
  await settle();
  const far = await castPeak("hoa_van_kiem", "mock-bot-1", 300, {
    x: "sc.predX + 5000",
    y: "sc.predY",
  });
  check(far.admitted === 0, "chiêu ngoài tầm nhìn (cách 5000 px): không phát hạt");
  await settle();
  const mine = await castPeak("hoa_van_kiem", "me", 300);
  const own = JSON.parse(
    await evalJs(
      "JSON.stringify({ last: !!window.__scene.lastAttack, range: window.__scene.lastAttack && window.__scene.lastAttack.range, slash: (window.__scene.players.get(window.__scene.sid)?.slashUntil ?? 0) > 0 })",
    ),
  );
  check(
    mine.admitted >= 1 && own.last && own.range === 150 && own.slash,
    `chiêu của mình: có hạt, lastAttack.range = 150, hoạt ảnh đánh (${JSON.stringify(own)})`,
  );
  // --- THANG HÀO NHOÁNG (#2842 lát 2): cỡ hạt theo tầng `lv` của tin (bậc Thấp đang mở); thiếu / hỏng coi là tầng 1, kẹp vào 1..6 ---
  console.log("--- thang hào nhoáng: cỡ hạt theo tầng `lv` (bậc Thấp đang mở) ---");
  const scaleOf = async (skill, lvExpr) => {
    await settle();
    return evalJs(`(() => { const sc = window.__scene; window.__fx.clear();
      for (const e of sc.children.list) if (e.type === "ParticleEmitter") e.killAll();
      sc.room.emit("fx", { kind: "cast", by: "mock-bot-1", skill: ${JSON.stringify(skill)}, x: sc.predX, y: sc.predY, angle: 0, range: 150${lvExpr} });
      const ps = [];
      for (const e of sc.children.list) if (e.type === "ParticleEmitter") for (const p of e.alive ?? []) ps.push(p.scaleX);
      return ps.length ? ps.reduce((a, b) => a + b, 0) / ps.length : 0; })()`);
  };
  const gan = (a, b, tol = 0.02) => b > 0 && Math.abs(a / b - 1) <= tol;
  for (const skill of ["hoa_van_kiem", "cuu_cung_khon_sat"]) {
    const s1 = await scaleOf(skill, ", lv: 1");
    const s6 = await scaleOf(skill, ", lv: 6");
    check(
      s1 > 0 && gan(s6 / s1, 1.2, 0.03),
      `${skill}: tầng 6 lớn hơn tầng 1 đúng 1 + 0,04 x 5 = 1,2 lần (${s6.toFixed(3)} / ${s1.toFixed(3)} = ${(s6 / s1).toFixed(3)})`,
    );
    for (const [nhan, expr, mong] of [
      ["thiếu lv", "", s1],
      ["lv chuỗi", ', lv: "abc"', s1],
      ["lv số lẻ 2,5", ", lv: 2.5", s1],
      ["lv null", ", lv: null", s1],
      ["lv 99 (kẹp về 6)", ", lv: 99", s6],
      ["lv 0 (kẹp về 1)", ", lv: 0", s1],
    ]) {
      const v = await scaleOf(skill, expr);
      check(
        gan(v, mong),
        `${skill}: ${nhan} cho cỡ như tầng ${mong === s6 ? 6 : 1} (${v.toFixed(3)} so với ${mong.toFixed(3)})`,
      );
    }
  }
  // chiêu cảnh giới cao to hơn chiêu Luyện Khí CÙNG công thức hạt: cùng `fx`, khác `reqRealm`; so ở tầng 1
  console.log("--- thang hào nhoáng: rung màn (bậc Cao) ---");
  await open("high");
  await evalJs(`(() => { const sc = window.__scene; window.__rungGoi = []; const g = sc.cameras.main.shake.bind(sc.cameras.main);
    sc.cameras.main.shake = (...a) => { window.__rungGoi.push(a.slice(0, 2)); return g(...a); }; return 1; })()`);
  const rung = async (skill, by) => {
    await settle();
    // cổng rung (`shakeCamera`) bỏ lệnh yếu hơn khi camera còn đang rung: chờ rung trước tắt hẳn (khung chậm thì 200 ms kéo dài hơn lúc hạt tắt)
    await until(
      async () => (await evalJs("window.__scene.cameras.main.shakeEffect.isRunning")) === false,
    );
    return JSON.parse(
      await evalJs(`(() => { const sc = window.__scene; window.__rungGoi.length = 0;
        sc.room.emit("fx", { kind: "cast", by: ${by === "me" ? "sc.sid" : JSON.stringify(by)}, skill: ${JSON.stringify(skill)}, x: sc.predX, y: sc.predY, angle: 0, range: 150, lv: 1 });
        return JSON.stringify(window.__rungGoi.filter(([ms, bien]) => (ms === 120 && bien === 0.002) || (ms === 200 && bien === 0.004))); })()`),
    );
  };
  const r5 = await rung("van_kiem_quy_phong", "me");
  check(
    r5.length === 1 && r5[0][0] === 200 && r5[0][1] === 0.004,
    `chiêu của mình bậc 5 (Hợp Thể): rung 200 ms / 0,004 (${JSON.stringify(r5)})`,
  );
  const r4 = await rung("thanh_minh_phong_kinh", "me");
  check(
    r4.length === 1 && r4[0][0] === 120 && r4[0][1] === 0.002,
    `chiêu của mình bậc 4 (Hóa Thần): rung 120 ms / 0,002 (${JSON.stringify(r4)})`,
  );
  const r1 = await rung("hoa_van_kiem", "me");
  check(
    r1.length === 0,
    `chiêu của mình bậc 1 (Luyện Khí): KHÔNG rung thang bậc (${JSON.stringify(r1)})`,
  );
  const rk = await rung("van_kiem_quy_phong", "mock-bot-1");
  check(rk.length === 0, `chiêu bậc 5 của NGƯỜI KHÁC: không rung (${JSON.stringify(rk)})`);

  // --- QUẦNG CHÂN + VÀNH (#2842 lát 3a): đếm trong CÙNG lượt chạy với tin, rồi chờ vòng cập nhật thật của cảnh tự tắt (dây nối `auras.update`) ---
  console.log("--- thang hào nhoáng: quầng chân + vành ---");
  const quang = async (skill) => {
    await settle();
    await until(async () => (await evalJs("window.__scene.auras.alive")) === 0);
    return evalJs(`(() => { const sc = window.__scene;
      sc.room.emit("fx", { kind: "cast", by: sc.sid, skill: ${JSON.stringify(skill)}, x: sc.predX, y: sc.predY, angle: 0, range: 150, lv: 1 });
      return sc.auras.alive; })()`);
  };
  check((await quang("hoa_van_kiem")) === 0, "chiêu bậc 1: không có quầng");
  check((await quang("van_kiem_quy_phong")) === 1, "chiêu bậc 5 của mình: có quầng dưới chân");
  if (process.env.AURA_SHOT) {
    const png = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(process.env.AURA_SHOT, Buffer.from(png.result.data, "base64"));
  }
  await until(async () => (await evalJs("window.__scene.auras.alive")) === 0);
  check(true, "vòng cập nhật của cảnh tự tắt quầng khi hết giờ");

  // hoa văn trận (lát 3d): tờ tải thật qua bộ nạp của cảnh; lần dùng sau khi tờ đã về phải hiện ảnh ngay trong cùng lượt chạy
  await until(
    async () =>
      await evalJs(`window.__scene.textures.getTextureKeys().some((k) => k.startsWith("tran-"))`),
  );
  await settle();
  await until(async () => (await evalJs("window.__scene.auras.alive")) === 0);
  // phát và đọc trong CÙNG lượt chạy: quầng chỉ sống 420 ms
  const tran = await evalJs(`(() => { const sc = window.__scene;
    sc.room.emit("fx", { kind: "cast", by: sc.sid, skill: "van_kiem_quy_phong", x: sc.predX, y: sc.predY, angle: 0, range: 150, lv: 1 });
    return sc.auras.items.filter((i) => i.tran?.visible && i.tran.texture.key.startsWith("tran-") && i.tran.width === 96).length; })()`);
  check(tran === 1, `chiêu bậc 5 ở hồ sơ Cao: hoa văn trận 96 px hiện dưới chân (${tran})`);
  await until(async () => (await evalJs("window.__scene.auras.alive")) === 0);
  check(
    (await evalJs(`window.__scene.auras.items.every((i) => !i.tran?.visible)`)) === true,
    "hết giờ thì hoa văn trận ẩn",
  );

  // đáp đòn thứ hai (lát 3e): bậc 5, tờ 5 khung 100 px bung ở chỗ trúng sau khung trúng rồi tự ẩn
  await until(
    async () =>
      await evalJs(`window.__scene.textures.getTextureKeys().some((k) => k.startsWith("dap-"))`),
  );
  await settle();
  await quang("van_kiem_quy_phong");
  await until(
    async () =>
      await evalJs(`window.__scene.auras.daps.some((d) => d.img?.visible && d.img.width === 100)`),
  );
  check(true, "chiêu bậc 5 ở hồ sơ Cao: vòng đáp đòn 100 px hiện ở chỗ trúng");
  await until(async () => (await evalJs("window.__scene.auras.dapping")) === 0);
  check(
    (await evalJs(`window.__scene.auras.daps.every((d) => !d.img?.visible)`)) === true,
    "hết giờ thì vòng đáp đòn ẩn",
  );

  const chop = async (skill, by) => {
    await settle();
    await until(async () => (await evalJs("window.__scene.auras.flashing")) === false);
    return evalJs(`(() => { const sc = window.__scene;
      sc.room.emit("fx", { kind: "cast", by: ${by === "me" ? "sc.sid" : JSON.stringify(by)}, skill: ${JSON.stringify(skill)}, x: sc.predX, y: sc.predY, angle: 0, range: 150, lv: 1 });
      return sc.auras.flashing; })()`);
  };
  check(
    (await chop("van_kiem_quy_phong", "me")) === true,
    "chiêu bậc 5 của mình: chớp tại chỗ trúng",
  );
  check((await chop("van_kiem_quy_phong", "mock-bot-1")) === false, "của người khác: không chớp");
  check((await chop("hoa_van_kiem", "me")) === false, "chiêu bậc 1: không chớp");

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
