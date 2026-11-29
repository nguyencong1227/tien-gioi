/* global console */
/**
 * Kiểm CHIÊU VẬN (`SkillDef.windupMs`, mục 51, CT5 lát 2 + CT11b bước 3) trong Chrome THẬT
 * (`?skills=mock&crowd=3`, không cần máy chủ): phát tin `fx cast` qua ĐÚNG đường nhận tin của
 * cảnh, đo vòng tụ khí (`scene.windups`) và HẠT thật (`__fx.stats()`).
 * Chưa chiêu thật nào khai `windupMs` nên script gán tạm `windupMs` lên chiêu mẫu trong trang.
 *
 * Khẳng định:
 * - Chiêu vận vẽ vòng tụ khí NGAY và HOÃN hiệu ứng đáp tới hết `windupMs` (không hạt trước đó),
 *   đáp đúng MỘT lần;
 * - Chiêu tức thời vẽ ngay như cũ;
 * - Người vận chết / rời vùng nhìn thì tắt vòng và KHÔNG đáp;
 * - Lần vận mới của cùng người thay lần cũ;
 * - Tin hỏng không vẽ gì, không lỗi JS;
 * - Trần số vòng theo bậc chất lượng (Cao <= 12, Thấp <= 4);
 * - 0 lỗi JS trên trang ở cả hai khung nhìn (1280x720 và 844x390).
 *
 * Chuẩn hoá khuôn nightly Lô 30 (#1432 / #1577):
 *   launchChrome (#1432), phục vụ dist tĩnh client/dist, sạch 0 sleep còn lại bằng until + frames,
 *   nhận cờ --slow-frame và --vp, chạy cả desktop (1280x720) và mobile (844x390 DPR 2).
 *
 * Chạy:
 *   npm run build -w client && node client/scripts/check-windup-fx.mjs [--vp <khung>] [--slow-frame <ms>] [--shots <thư mục>]
 */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { Buffer } from "node:buffer";
import { fileURLToPath } from "node:url";
import WebSocket from "ws";
import { freePort } from "./free-port.mjs";
import { launchChrome } from "./chrome-launch.mjs";
import { slowFrameMs, slowFrameSource } from "./slow-frame.mjs";

const __filename = fileURLToPath(import.meta.url);
const REPO = path.resolve(path.dirname(__filename), "../..");
const DIST = path.join(REPO, "client/dist");

const argOf = (name, dflt) => {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : dflt;
};

const SHOTS = argOf("--shots", "");
const BUDGET_TOTAL = { low: 4, high: 12 };

const VIEWPORTS = [
  { name: "1280x720", w: 1280, h: 720, dpr: 1, mobile: false },
  { name: "844x390", w: 844, h: 390, dpr: 2, mobile: true },
];

async function main() {
  const onlyVp = process.argv.includes("--vp") ? argOf("--vp", "") : null;
  if (!fs.existsSync(path.join(DIST, "index.html")))
    throw new Error("Chưa có client/dist: chạy `npm run build -w client` trước.");

  const MIMES = {
    ".html": "text/html; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".wasm": "application/wasm",
    ".webp": "image/webp",
  };
  const server = http.createServer((req, res) => {
    const urlPath = (req.url || "/").split("?")[0];
    let f = path.join(DIST, urlPath === "/" ? "index.html" : urlPath.slice(1));
    if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
    const ext = path.extname(f);
    res.setHeader("Content-Type", MIMES[ext] || "application/octet-stream");
    res.setHeader("Cache-Control", "no-cache");
    fs.createReadStream(f).pipe(res);
  });
  const port = await freePort();
  await new Promise((r) => server.listen(port, "127.0.0.1", r));
  const BASE_URL = `http://127.0.0.1:${port}`;

  const slowMs = slowFrameMs();
  const launched = await launchChrome({
    name: "windup-fx",
    extraArgs: ["--window-size=1400,900"],
  });

  let totalFailures = 0;
  const check = (ok, msg) => {
    console.log(`  ${ok ? "✓" : "✗"} ${msg}`);
    if (!ok) totalFailures++;
  };

  try {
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

    const frames = (n = 1) =>
      evalJs(`new Promise((r) => {
        let c = 0;
        const step = () => (++c >= ${n} ? r(c) : requestAnimationFrame(step));
        requestAnimationFrame(step);
      })`);

    const until = async (predJs, maxWaitMs = 30000) => {
      const t0 = Date.now();
      while (Date.now() - t0 < maxWaitMs) {
        if (await evalJs(predJs)) return;
        await frames(2);
      }
      throw new Error(`Hết hạn chờ (${maxWaitMs} ms): ${predJs}`);
    };

    await send("Runtime.enable");
    await send("Page.enable");
    if (slowMs > 0) {
      await send("Page.addScriptToEvaluateOnNewDocument", {
        source: slowFrameSource(slowMs),
      });
    }

    const viewports = onlyVp ? VIEWPORTS.filter((v) => v.name === onlyVp) : VIEWPORTS;
    if (viewports.length === 0)
      throw new Error(`Không tìm thấy khung nhìn hợp lệ với --vp ${onlyVp}`);

    let scriptId = null;
    const open = async (vp, quality) => {
      if (scriptId)
        await send("Page.removeScriptToEvaluateOnNewDocument", { identifier: scriptId });
      const r = await send("Page.addScriptToEvaluateOnNewDocument", {
        source: `try{localStorage.setItem('tg_newbie_guide_dismissed','1');localStorage.setItem('tg_quality','${quality}');localStorage.removeItem('tg_reduced_motion')}catch(e){}`,
      });
      scriptId = String(r.result?.identifier ?? "");
      await send("Emulation.setDeviceMetricsOverride", {
        width: vp.w,
        height: vp.h,
        deviceScaleFactor: vp.dpr,
        mobile: vp.mobile,
      });
      await send("Page.navigate", { url: `${BASE_URL}/?skills=mock&n=4&debug=1&crowd=3` });
      await until(
        "Boolean(window.__scene && window.__scene.me && window.__scene.me() && window.__fx)",
      );
      await frames(10);
      // Chế độ mock không chạy đối chiếu (predX / predY = 0): đặt người chơi vào giữa trấn thoáng, camera nhìn vào đó
      await evalJs(`(() => { const sc = window.__scene, me = sc.me(), t = sc.map.townPx;
        me.x = t.x; me.y = t.y; sc.predX = me.x; sc.predY = me.y; sc.pending.length = 0; sc.cameras.main.centerOn(me.x, me.y); return 1; })()`);
      await frames(5);
    };

    const settle = async () => {
      await evalJs("window.__fx ? window.__fx.clear() : 0");
      await until("(window.__fx ? window.__fx.stats().liveParticles === 0 : true)");
      await frames(3);
    };

    const W = 3000; // windupMs giả gán cho chiêu mẫu (3000 ms để cửa sổ an toàn rộng, tuyệt đối không trượt ở khung chậm / 1 lõi)
    /** Gán `windupMs` cho chiêu mẫu ngay trong trang: `hoa_van_kiem` vận W ms, `bon_thach_quyen` tức thời. */
    const arm = () =>
      evalJs(`(() => { const L = window.__scene.skills.learnedList(); const by = (id) => L.find((x) => x.def.id === id)?.def;
        const a = by("hoa_van_kiem"), b = by("bon_thach_quyen"); if (!a || !b) return 0; a.windupMs = ${W}; b.windupMs = undefined; return 1; })()`);
    const disarm = () =>
      evalJs(
        `(() => { const L = window.__scene?.skills?.learnedList?.() ?? []; const a = L.find((x) => x.def.id === "hoa_van_kiem")?.def; if (a) a.windupMs = undefined; return 1; })()`,
      );
    /** Phát tin và snapshot NGAY trong cùng một microtask: đảm bảo đo đúng trạng thái khởi tạo, không bị trễ khung. */
    const emitAndSnap = (by, skill = "hoa_van_kiem", extra = "") =>
      evalJs(`(() => {
        const sc = window.__scene;
        sc.cameras.main.centerOn(sc.predX, sc.predY);
        sc.room.emit("fx", { kind: "cast", by: ${JSON.stringify(by)}, skill: ${JSON.stringify(skill)}, x: sc.predX, y: sc.predY, angle: 0, range: 150${extra} });
        const w = sc.windups;
        return JSON.stringify({ s: w.stats(), snap: w.snapshot(sc.time.now) });
      })()`).then((s) => JSON.parse(s));

    const reset = async () => {
      await evalJs("window.__scene.windups.clear(); window.__fx.clear(); 0");
      await settle();
    };

    for (const vp of viewports) {
      console.log(`\n=== Khung nhìn ${vp.name} (DPR: ${vp.dpr}) ===`);
      for (const q of ["high", "low"]) {
        const tag = `[${vp.name}-${q}]`;
        console.log(
          `--- bậc ${q === "high" ? "Cao" : "Thấp"} (ngân sách emitter ${BUDGET_TOTAL[q]}) ---`,
        );
        await open(vp, q);
        check(
          (await arm()) === 1,
          `${tag} gán windupMs cho chiêu mẫu (hoa_van_kiem vận, bon_thach_quyen tức thời)`,
        );

        // ba đạo hữu giả đứng sát người chơi (để hiệu ứng đáp nằm trong tầm nhìn); chờ thực thể tới chỗ mới
        await evalJs(`(() => { const sc = window.__scene; for (let i = 1; i <= 3; i++) { const p = sc.state.players.get("mock-bot-" + i);
          if (p) { p.px = p.x = sc.predX + 30 * i; p.py = p.y = sc.predY + 10; p.dead = false; } } return 1; })()`);
        await frames(10);
        await reset();

        // 1. Chiêu vận của người khác: vòng ngay, hoãn hạt đáp, đáp đúng một lần (đo trên đồng hồ ảo tất định)
        const step1 = await evalJs(`(() => {
          const sc = window.__scene;
          const real = sc.time.now;
          const a0 = window.__fx ? window.__fx.stats().admitted : 0;

          const t0 = real;
          sc.time.now = t0;
          sc.room.emit("fx", { kind: "cast", by: "mock-bot-1", skill: "hoa_van_kiem", x: sc.predX, y: sc.predY, angle: 0, range: 150 });
          const snap0 = sc.windups.snapshot(t0);
          const s0 = sc.windups.stats();

          const tMid = t0 + ${W} * 0.5;
          sc.time.now = tMid;
          sc.windups.update(tMid);
          const snapMid = sc.windups.snapshot(tMid);
          const aMid = window.__fx ? window.__fx.stats().admitted : 0;

          const tRel = t0 + ${W} + 1;
          sc.time.now = tRel;
          sc.windups.update(tRel);
          const sRel = sc.windups.stats();
          const aRel = window.__fx ? window.__fx.stats().admitted : 0;

          // 1.4 Chớp xong: gỡ vòng tại tRel + 250ms (WINDUP_RELEASE_MS = 170ms)
          const tDone = tRel + 250;
          sc.time.now = tDone;
          sc.windups.update(tDone);
          const sDone = sc.windups.stats();

          sc.time.now = real;
          return JSON.stringify({ a0, snap0, s0, snapMid, aMid, sRel, aRel, sDone });
        })()`).then((v) => JSON.parse(v));

        check(
          step1.s0.alive === 1 && step1.snap0[0]?.phase === "charge",
          `${tag} chiêu vận: vòng tụ khí hiện ngay (giữ ${step1.s0.alive}, pha ${step1.snap0[0]?.phase})`,
        );
        check(step1.snap0[0]?.mine === false, `${tag} vận của người khác không bị coi là của mình`);
        const mid = step1.snapMid[0]?.progress ?? -1;
        check(mid > 0.3 && mid < 0.85, `${tag} giữa chặng tiến độ ~0,5 (${mid.toFixed(2)})`);
        check(
          step1.aMid === step1.a0,
          `${tag} CHƯA có hạt đáp trước khi hết windupMs (nhận thêm ${step1.aMid - step1.a0})`,
        );
        check(
          step1.sRel.released === 1,
          `${tag} hết windupMs: đáp đúng MỘT lần (released ${step1.sRel.released})`,
        );
        check(
          step1.aRel - step1.a0 >= 1,
          `${tag} hạt đáp có thật sau khi vận xong (nhận ${step1.aRel - step1.a0} điểm)`,
        );
        check(step1.sDone.alive === 0, `${tag} chớp xong thì gỡ vòng (giữ ${step1.sDone.alive})`);
        check(step1.sDone.released === step1.sRel.released, `${tag} không đáp lần hai`);
        await reset();

        // 2. Chiêu tức thời đi đường cũ: vẽ ngay, không vòng
        const step2 = await evalJs(`(() => {
          const sc = window.__scene;
          const a1 = window.__fx ? window.__fx.stats().admitted : 0;
          sc.room.emit("fx", { kind: "cast", by: "mock-bot-1", skill: "bon_thach_quyen", x: sc.predX, y: sc.predY, angle: 0, range: 150 });
          const a2 = window.__fx ? window.__fx.stats().admitted : 0;
          const s = sc.windups.stats();
          return JSON.stringify({ a1, a2, alive: s.alive });
        })()`).then((v) => JSON.parse(v));

        check(step2.alive === 0, `${tag} chiêu tức thời KHÔNG có vòng tụ khí (giữ ${step2.alive})`);
        check(
          step2.a2 - step2.a1 >= 1,
          `${tag} chiêu tức thời vẽ hạt ngay như cũ (nhận ${step2.a2 - step2.a1} điểm)`,
        );
        await reset();

        // 3. Chiêu vận của MÌNH: nhận ra mine; choáng thì huỷ, KHÔNG đáp (đồng hồ ảo)
        const step3 = await evalJs(`(() => {
          const sc = window.__scene;
          const real = sc.time.now;
          const a0 = window.__fx ? window.__fx.stats().admitted : 0;
          const sBefore = sc.windups.stats();

          const t0 = real;
          sc.time.now = t0;
          sc.room.emit("fx", { kind: "cast", by: sc.sid, skill: "hoa_van_kiem", x: sc.predX, y: sc.predY, angle: 0, range: 150 });
          const snap0 = sc.windups.snapshot(t0);

          const tStun = t0 + 400;
          sc.time.now = tStun;
          sc.windups.update(tStun);
          sc.onStatus({ list: [["stun", 2000]] });

          sc.windups.update(tStun);
          const sFiz = sc.windups.stats();

          const tDone = tStun + 300;
          sc.time.now = tDone;
          sc.windups.update(tDone);
          const sDone = sc.windups.stats();
          const aDone = window.__fx ? window.__fx.stats().admitted : 0;

          sc.onStatus({ list: [] });
          sc.time.now = real;
          return JSON.stringify({ a0, sBefore, snap0, sFiz, sDone, aDone });
        })()`).then((v) => JSON.parse(v));

        check(step3.snap0[0]?.mine === true, `${tag} vận của chính mình được nhận ra (mine)`);
        check(
          step3.sFiz.fizzled > step3.sBefore.fizzled,
          `${tag} mình bị choáng giữa lúc vận: vòng tắt (fizzled ${step3.sFiz.fizzled})`,
        );
        check(
          step3.sDone.released === step3.sBefore.released && step3.aDone === step3.a0,
          `${tag} bị huỷ thì KHÔNG đáp, không hạt (đáp thêm ${step3.sDone.released - step3.sBefore.released}, nhận ${step3.aDone - step3.a0})`,
        );
        check(step3.sDone.alive === 0, `${tag} vòng đã gỡ sau khi tắt (giữ ${step3.sDone.alive})`);
        await reset();

        // 4. Người khác chết giữa lúc vận: huỷ; rời khỏi state: huỷ (đồng hồ ảo)
        const step4a = await evalJs(`(() => {
          const sc = window.__scene;
          const real = sc.time.now;
          const a0 = window.__fx ? window.__fx.stats().admitted : 0;
          const sBefore = sc.windups.stats();

          const t0 = real;
          sc.time.now = t0;
          sc.room.emit("fx", { kind: "cast", by: "mock-bot-1", skill: "hoa_van_kiem", x: sc.predX, y: sc.predY, angle: 0, range: 150 });

          const tDead = t0 + 400;
          sc.time.now = tDead;
          sc.windups.update(tDead);
          const p = sc.state.players.get("mock-bot-1");
          if (p) p.dead = true;

          sc.windups.update(tDead);
          const sFiz = sc.windups.stats();

          const tDone = tDead + 300;
          sc.time.now = tDone;
          sc.windups.update(tDone);
          const sDone = sc.windups.stats();
          const aDone = window.__fx ? window.__fx.stats().admitted : 0;

          if (p) p.dead = false;
          sc.time.now = real;
          return JSON.stringify({ a0, sBefore, sFiz, sDone, aDone });
        })()`).then((v) => JSON.parse(v));

        check(
          step4a.sFiz.fizzled > step4a.sBefore.fizzled,
          `${tag} người vận chết: vòng tắt (fizzled ${step4a.sFiz.fizzled})`,
        );
        check(
          step4a.sDone.released === step4a.sBefore.released && step4a.aDone === step4a.a0,
          `${tag} người vận chết thì không đáp (đáp thêm ${step4a.sDone.released - step4a.sBefore.released})`,
        );
        await reset();

        const step4b = await evalJs(`(() => {
          const sc = window.__scene;
          const real = sc.time.now;
          const sBefore = sc.windups.stats();

          const t0 = real;
          sc.time.now = t0;
          sc.room.emit("fx", { kind: "cast", by: "mock-bot-2", skill: "hoa_van_kiem", x: sc.predX, y: sc.predY, angle: 0, range: 150 });

          const tGone = t0 + 400;
          sc.time.now = tGone;
          sc.windups.update(tGone);
          sc.state.players.delete("mock-bot-2");

          sc.windups.update(tGone);
          const sFiz = sc.windups.stats();

          const tDone = tGone + 300;
          sc.time.now = tDone;
          sc.windups.update(tDone);
          const sDone = sc.windups.stats();

          sc.state.players.set("mock-bot-2", { name: "mock-bot-2", dead: false, px: sc.predX + 60, py: sc.predY + 10, x: sc.predX + 60, y: sc.predY + 10, hp: 10, maxHp: 10, realm: 1, tier: 0 });
          sc.time.now = real;
          return JSON.stringify({ sBefore, sFiz, sDone });
        })()`).then((v) => JSON.parse(v));

        check(
          step4b.sFiz.fizzled > step4b.sBefore.fizzled,
          `${tag} người vận biến khỏi state: vòng tắt (fizzled ${step4b.sFiz.fizzled})`,
        );
        await reset();

        // 5. Vận lần mới của cùng người thay lần cũ (mỗi người một vòng, đồng hồ ảo)
        const step5 = await evalJs(`(() => {
          const sc = window.__scene;
          const real = sc.time.now;

          const t0 = real;
          sc.time.now = t0;
          sc.room.emit("fx", { kind: "cast", by: "mock-bot-3", skill: "hoa_van_kiem", x: sc.predX, y: sc.predY, angle: 0, range: 150 });

          const t1 = t0 + 450;
          sc.time.now = t1;
          sc.windups.update(t1);

          sc.room.emit("fx", { kind: "cast", by: "mock-bot-3", skill: "hoa_van_kiem", x: sc.predX, y: sc.predY, angle: 0, range: 150 });
          const sAfter = sc.windups.stats();
          const snapAfter = sc.windups.snapshot(t1);

          sc.time.now = real;
          return JSON.stringify({ sAfter, snapAfter });
        })()`).then((v) => JSON.parse(v));

        check(
          step5.sAfter.alive === 1 && step5.sAfter.replaced >= 1,
          `${tag} cùng người vận lần mới thì THAY lần cũ (giữ ${step5.sAfter.alive}, thay ${step5.sAfter.replaced})`,
        );
        check(
          step5.snapAfter[0]?.progress < 0.35,
          `${tag} lần mới tính lại từ đầu (tiến độ ${step5.snapAfter[0]?.progress?.toFixed(2)})`,
        );
        await reset();

        // 6. Tin hỏng / chiêu lạ: không vòng, không lỗi
        for (const [name, extra] of [
          ["x NaN", ", x: NaN"],
          ["range chuỗi", ', range: "150"'],
          ["by rỗng", ', by: ""'],
          ["toạ độ quá biên", ", x: 1e9"],
        ]) {
          const r = await emitAndSnap("mock-bot-1", "hoa_van_kiem", extra);
          check(r.s.alive === 0, `${tag} tin hỏng (${name}): không vòng (giữ ${r.s.alive})`);
        }
        const rChieuLa = await emitAndSnap("mock-bot-1", "khong_co_chieu_nay");
        check(rChieuLa.s.alive === 0, `${tag} chiêu lạ: không vòng`);
        await reset();

        // 7. Trần theo bậc: 30 người cùng vận (đo đồng bộ)
        const step7 = await evalJs(`(() => {
          const sc = window.__scene;
          for (let i = 0; i < 30; i++) {
            const id = "fake-" + i;
            sc.state.players.set(id, { name: id, dead: false, px: sc.predX, py: sc.predY, x: sc.predX, y: sc.predY, hp: 10, maxHp: 10, realm: 1, tier: 0 });
            sc.room.emit("fx", { kind: "cast", by: id, skill: "hoa_van_kiem", x: sc.predX, y: sc.predY, angle: 0, range: 150 });
          }
          const s = sc.windups.stats();
          for (let i = 0; i < 30; i++) sc.state.players.delete("fake-" + i);
          return JSON.stringify(s);
        })()`).then((v) => JSON.parse(v));

        const cap = BUDGET_TOTAL[q];
        check(
          step7.alive <= cap,
          `${tag} 30 người cùng vận: giữ ${step7.alive} vòng (<= ${cap} theo bậc)`,
        );
        await reset();

        // 8. Ca vòng thật của cảnh: cập nhật tự nhiên qua WorldScene.stepTransientFx -> this.windups.update(now)
        const sRealBefore = await evalJs("JSON.stringify(window.__scene.windups.stats())").then(
          JSON.parse,
        );
        await evalJs(`(() => {
          const sc = window.__scene;
          const a = sc.skills.learnedList().find((x) => x.def.id === "hoa_van_kiem")?.def;
          if (a) a.windupMs = 500;
          sc.room.emit("fx", { kind: "cast", by: "mock-bot-1", skill: "hoa_van_kiem", x: sc.predX, y: sc.predY, angle: 0, range: 150 });
          return 1;
        })()`);

        const sRealInit = await evalJs("JSON.stringify(window.__scene.windups.stats())").then(
          JSON.parse,
        );
        check(sRealInit.alive >= 1, `${tag} vòng thật: vòng tụ khí được khởi tạo qua room.emit fx`);

        let realOk = false;
        try {
          await until(
            `(() => {
              const s = window.__scene.windups.stats();
              return s.released > ${sRealBefore.released} && s.alive === 0;
            })()`,
            30000,
          );
          realOk = true;
        } catch {
          realOk = false;
        }
        check(
          realOk,
          `${tag} vòng thật: cảnh tự cập nhật giải phóng vòng (released tăng, alive về 0)`,
        );

        await evalJs(`(() => {
          const sc = window.__scene;
          const a = sc.skills.learnedList().find((x) => x.def.id === "hoa_van_kiem")?.def;
          if (a) a.windupMs = ${W};
          return 1;
        })()`);
        await reset();

        if (q === "high" && SHOTS) {
          await evalJs(`(() => {
            const sc = window.__scene;
            const t0 = sc.time.now;
            sc.cameras.main.centerOn(sc.predX, sc.predY);
            sc.room.emit("fx", { kind: "cast", by: "mock-bot-1", skill: "hoa_van_kiem", x: sc.predX, y: sc.predY, angle: 0, range: 150 });
            sc.room.emit("fx", { kind: "cast", by: sc.sid, skill: "hoa_van_kiem", x: sc.predX, y: sc.predY, angle: 0, range: 150 });
            sc.time.now = t0 + ${W} * 0.5;
            sc.windups.update(sc.time.now);
            return 1;
          })()`);
          const png = await send("Page.captureScreenshot", {
            format: "png",
            clip: { x: 480, y: 250, width: 320, height: 200, scale: 2 },
          });
          fs.mkdirSync(SHOTS, { recursive: true });
          fs.writeFileSync(
            path.join(SHOTS, "chieu-van-tu-khi.png"),
            Buffer.from(png.result.data, "base64"),
          );
          await reset();
        }

        await disarm();
      }
    }
    check(pageErrors === 0, `không có lỗi JS trên trang (${pageErrors})`);
  } finally {
    try {
      if (launched?.close) await launched.close();
      else if (launched?.kill) await launched.kill();
    } catch {
      /* ignore */
    }
    await new Promise((r) => server.close(r));
  }

  console.log(totalFailures === 0 ? "\nTẤT CẢ ĐẠT" : `\n${totalFailures} LỖI`);
  process.exit(totalFailures === 0 ? 0 : 1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
