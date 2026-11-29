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
    const layer = () =>
      evalJs(
        `(() => { const sc = window.__scene, w = sc.windups; return JSON.stringify({ s: w.stats(), snap: w.snapshot(sc.time.now) }); })()`,
      ).then((s) => JSON.parse(s));
    const admitted = () => evalJs("window.__fx ? window.__fx.stats().admitted : 0");
    const emitCast = (by, skill = "hoa_van_kiem", extra = "") =>
      evalJs(`(() => { const sc = window.__scene; sc.cameras.main.centerOn(sc.predX, sc.predY);
        sc.room.emit("fx", { kind: "cast", by: ${JSON.stringify(by)}, skill: ${JSON.stringify(skill)}, x: sc.predX, y: sc.predY, angle: 0, range: 150${extra} }); return 1; })()`);
    /** Phát tin và snapshot NGAY trong cùng một microtask: đảm bảo đo đúng trạng thái khởi tạo, không bị trễ khung. */
    const emitAndSnap = (by, skill = "hoa_van_kiem", extra = "") =>
      evalJs(`(() => {
        const sc = window.__scene;
        sc.cameras.main.centerOn(sc.predX, sc.predY);
        sc.room.emit("fx", { kind: "cast", by: ${JSON.stringify(by)}, skill: ${JSON.stringify(skill)}, x: sc.predX, y: sc.predY, angle: 0, range: 150${extra} });
        const w = sc.windups;
        return JSON.stringify({ s: w.stats(), snap: w.snapshot(sc.time.now) });
      })()`).then((s) => JSON.parse(s));
    /** Kích hoạt hành động và chụp số liệu NGAY trong frame đạt minProgress: miễn nhiễm trễ CDP WebSocket. */
    const inPageTrigger = (minP, actionJs = "() => 1") =>
      evalJs(`new Promise((resolve, reject) => {
        const t0 = performance.now();
        const step = () => {
          const sc = window.__scene;
          const snap = sc?.windups?.snapshot(sc.time.now);
          if (snap && snap[0] && snap[0].progress >= ${minP}) {
            let res = null;
            try {
              res = (${actionJs})(sc, snap[0]);
            } catch (e) {
              return reject(e);
            }
            return resolve(JSON.stringify({ s: sc.windups.stats(), snap, admitted: window.__fx?.stats()?.admitted ?? 0, res }));
          }
          if (performance.now() - t0 > 30000) return reject(new Error("Hết hạn chờ progress >= " + ${minP}));
          requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      })`).then((s) => JSON.parse(s));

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

        // 1. Chiêu vận của người khác: vòng ngay, hoãn hạt đáp, đáp đúng một lần
        const a0 = await admitted();
        let r = await emitAndSnap("mock-bot-1");
        check(
          r.s.alive === 1 && r.snap[0]?.phase === "charge",
          `${tag} chiêu vận: vòng tụ khí hiện ngay (giữ ${r.s.alive}, pha ${r.snap[0]?.phase})`,
        );
        check(r.snap[0]?.mine === false, `${tag} vận của người khác không bị coi là của mình`);

        // Chờ giữa chặng tiến độ và chụp số liệu NGAY trong frame đạt >= 0.35
        const midData = await inPageTrigger(0.35, "() => 1");
        const mid = midData.snap[0]?.progress ?? -1;
        check(mid > 0.3 && mid < 0.85, `${tag} giữa chặng tiến độ ~0,5 (${mid.toFixed(2)})`);
        check(
          midData.admitted === a0,
          `${tag} CHƯA có hạt đáp trước khi hết windupMs (nhận thêm ${midData.admitted - a0})`,
        );

        // Chờ hết windupMs: đáp đúng 1 lần và hạt đáp xuất hiện
        await until(
          "(() => { const s = window.__scene.windups.stats(); return s.released >= 1; })()",
        );
        r = await layer();
        const rel1 = r.s.released;
        check(rel1 === 1, `${tag} hết windupMs: đáp đúng MỘT lần (released ${rel1})`);
        check(
          (await admitted()) - a0 >= 1,
          `${tag} hạt đáp có thật sau khi vận xong (nhận ${(await admitted()) - a0} điểm)`,
        );

        // Chờ chớp xong thì gỡ vòng
        await until("(() => window.__scene.windups.stats().alive === 0)()");
        r = await layer();
        check(r.s.alive === 0, `${tag} chớp xong thì gỡ vòng (giữ ${r.s.alive})`);
        check(r.s.released === rel1, `${tag} không đáp lần hai`);
        await reset();

        // 2. Chiêu tức thời đi đường cũ: vẽ ngay, không vòng
        const a1 = await admitted();
        await emitCast("mock-bot-1", "bon_thach_quyen");
        await until("(() => (window.__fx ? window.__fx.stats().admitted : 0) > " + a1 + ")()");
        r = await layer();
        check(r.s.alive === 0, `${tag} chiêu tức thời KHÔNG có vòng tụ khí (giữ ${r.s.alive})`);
        check(
          (await admitted()) - a1 >= 1,
          `${tag} chiêu tức thời vẽ hạt ngay như cũ (nhận ${(await admitted()) - a1} điểm)`,
        );
        await reset();

        // 3. Chiêu vận của MÌNH: nhận ra mine; choáng thì huỷ, KHÔNG đáp
        const a2 = await admitted();
        const rel2 = (await layer()).s.released;
        const fiz2 = (await layer()).s.fizzled;
        r = await emitAndSnap(await evalJs("window.__scene.sid"));
        check(r.snap[0]?.mine === true, `${tag} vận của chính mình được nhận ra (mine)`);

        // Kích hoạt choáng NGAY trong frame đạt progress >= 0.15
        await inPageTrigger(0.15, "(sc) => { sc.onStatus({ list: [['stun', 600]] }); return 1; }");

        await until(
          `(() => { const s = window.__scene?.windups?.stats(); return s && s.fizzled > ${fiz2}; })()`,
        );
        r = await layer();
        check(
          r.s.fizzled > fiz2,
          `${tag} mình bị choáng giữa lúc vận: vòng tắt (fizzled ${r.s.fizzled})`,
        );

        // Chờ qua thời gian vòng tắt
        await until("(() => window.__scene.windups.stats().alive === 0)()");
        r = await layer();
        check(
          r.s.released === rel2 && (await admitted()) === a2,
          `${tag} bị huỷ thì KHÔNG đáp, không hạt (đáp thêm ${r.s.released - rel2}, nhận ${(await admitted()) - a2})`,
        );
        check(r.s.alive === 0, `${tag} vòng đã gỡ sau khi tắt (giữ ${r.s.alive})`);
        await evalJs(`window.__scene.onStatus({ list: [] }); 1`);
        await reset();

        // 4. Người khác chết giữa lúc vận: huỷ; rời khỏi state: huỷ
        const a3 = await admitted();
        const rel3 = (await layer()).s.released;
        const fiz3 = (await layer()).s.fizzled;
        await emitCast("mock-bot-1");
        await inPageTrigger(
          0.15,
          "(sc) => { const p = sc.state.players.get('mock-bot-1'); if (p) p.dead = true; return 1; }",
        );
        await until(
          `(() => { const s = window.__scene?.windups?.stats(); return s && s.fizzled > ${fiz3}; })()`,
        );
        r = await layer();
        check(r.s.fizzled > fiz3, `${tag} người vận chết: vòng tắt (fizzled ${r.s.fizzled})`);

        await until("(() => window.__scene.windups.stats().alive === 0)()");
        r = await layer();
        check(
          r.s.released === rel3 && (await admitted()) === a3,
          `${tag} người vận chết thì không đáp (đáp thêm ${r.s.released - rel3})`,
        );
        await evalJs(
          `(() => { const p = window.__scene.state.players.get("mock-bot-1"); if (p) p.dead = false; return 1; })()`,
        );
        await reset();

        const fiz4 = (await layer()).s.fizzled;
        await emitCast("mock-bot-2");
        await inPageTrigger(0.15, "(sc) => { sc.state.players.delete('mock-bot-2'); return 1; }");
        await until(
          `(() => { const s = window.__scene?.windups?.stats(); return s && s.fizzled > ${fiz4}; })()`,
        );
        r = await layer();
        check(
          r.s.fizzled > fiz4,
          `${tag} người vận biến khỏi state: vòng tắt (fizzled ${r.s.fizzled})`,
        );
        await reset();

        // 5. Vận lần mới của cùng người thay lần cũ (mỗi người một vòng)
        await emitCast("mock-bot-3");
        await inPageTrigger(
          0.15,
          "(sc) => { sc.room.emit('fx', { kind: 'cast', by: 'mock-bot-3', skill: 'hoa_van_kiem', x: sc.predX, y: sc.predY, angle: 0, range: 150 }); return 1; }",
        );
        await frames(2);
        r = await layer();
        check(
          r.s.alive === 1 && r.s.replaced >= 1,
          `${tag} cùng người vận lần mới thì THAY lần cũ (giữ ${r.s.alive}, thay ${r.s.replaced})`,
        );
        check(
          r.snap[0]?.progress < 0.35,
          `${tag} lần mới tính lại từ đầu (tiến độ ${r.snap[0]?.progress?.toFixed(2)})`,
        );
        await reset();

        // 6. Tin hỏng / chiêu lạ: không vòng, không lỗi
        for (const [name, extra] of [
          ["x NaN", ", x: NaN"],
          ["range chuỗi", ', range: "150"'],
          ["by rỗng", ', by: ""'],
          ["toạ độ quá biên", ", x: 1e9"],
        ]) {
          r = await emitAndSnap("mock-bot-1", "hoa_van_kiem", extra);
          check(r.s.alive === 0, `${tag} tin hỏng (${name}): không vòng (giữ ${r.s.alive})`);
        }
        r = await emitAndSnap("mock-bot-1", "khong_co_chieu_nay");
        check(r.s.alive === 0, `${tag} chiêu lạ: không vòng`);
        await reset();

        // 7. Trần theo bậc: nhiều người cùng vận
        await evalJs(`(() => { const sc = window.__scene; for (let i = 0; i < 30; i++) {
          const id = "fake-" + i; sc.state.players.set(id, { name: id, dead: false, px: sc.predX, py: sc.predY, x: sc.predX, y: sc.predY, hp: 10, maxHp: 10, realm: 1, tier: 0 }); } return 1; })()`);
        await frames(5);
        for (let i = 0; i < 30; i++) await emitCast(`fake-${i}`);
        await frames(2);
        r = await layer();
        const cap = BUDGET_TOTAL[q];
        check(
          r.s.alive <= cap,
          `${tag} 30 người cùng vận: giữ ${r.s.alive} vòng (<= ${cap} theo bậc)`,
        );
        await evalJs(
          `(() => { const sc = window.__scene; for (let i = 0; i < 30; i++) sc.state.players.delete("fake-" + i); return 1; })()`,
        );
        await reset();

        if (q === "high" && SHOTS) {
          await evalJs(
            `(() => { const sc = window.__scene; sc.cameras.main.centerOn(sc.predX, sc.predY); return 1; })()`,
          );
          await emitCast("mock-bot-1");
          await emitCast(await evalJs("window.__scene.sid"));
          await until(
            "(() => { const snap = window.__scene.windups.snapshot(window.__scene.time.now); return snap[0] && snap[0].progress >= 0.5; })()",
          );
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
      await launched.kill();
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
