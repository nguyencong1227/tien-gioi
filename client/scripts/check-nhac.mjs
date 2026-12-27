/* global console, process */
/**
 * Kiểm HỆ THỐNG PHÁT NHẠC (QUYET_DINH_M3 mục 111) trong Chrome THẬT trên `client/dist`, máy chủ giả `?skills=mock`: đang tắt tiếng thì không tải tệp nào; bật tiếng thì tải ĐÚNG bản của chỗ đứng và
 * `<audio>` chạy thật; có trùm thì sang nhạc giao chiến; kéo gần hết bài thì vòng lại; âm lượng nhạc 0 thì im; xuống nền thì dừng; trang `?nghe=1` tải và giải mã được MỌI tệp (#3248).
 * Chờ theo trạng thái, không ngưỡng thời gian. Cờ `--slow-frame <ms>`.
 */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import WebSocket from "ws";
import { freePort } from "./free-port.mjs";
import { launchChrome } from "./chrome-launch.mjs";
import { waitUntilTrue } from "./chrome-wait.mjs";
import { slowFrameMs, slowFrameSource } from "./slow-frame.mjs";

const DIST = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../dist");
const MIMES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".png": "image/png",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
};

/** Bảng âm thanh trong mã nguồn: danh sách tệp phải có */
const docBang = (f) => JSON.parse(fs.readFileSync(path.join(DIST, "../src/am-thanh", f), "utf8"));

let failures = 0;
const check = (ok, name) => {
  console.log(`${ok ? "  ✓" : "  ✗"} ${name}`);
  if (!ok) failures++;
};

async function main() {
  if (!fs.existsSync(path.join(DIST, "index.html")))
    throw new Error("Chưa có client/dist: chạy `npm run build -w client` trước.");
  const port = await freePort();
  /** Đường dẫn âm thanh trang đã xin, theo thứ tự */
  const asked = [];
  /** Danh mục nhạc (`tep-*.json`): số lần xin, và có đang trả lỗi không */
  const bang = { xin: 0, hong: true };
  /** Yêu cầu vào phòng đang bị giữ */
  const joins = [];
  const server = http.createServer((req, res) => {
    const p = decodeURIComponent((req.url || "/").split("?")[0]);
    const m = /^\/packs\/((?:nhac|moi-truong|tieng)\/.+)$/.exec(p);
    if (m) asked.push(m[1]);
    if (/^\/assets\/tep-[^/]+\.json$/.test(p)) {
      // service worker cũng nạp trước tệp này: chỉ đếm yêu cầu của trang
      if (!/\/sw\.js$/.test(req.headers.referer || "")) bang.xin++;
      if (bang.hong) {
        res.writeHead(503).end();
        return;
      }
    }
    // vào phòng: giữ yêu cầu tới khi ca kiểm cho trả lời (luôn từ chối)
    if (p.startsWith("/matchmake/") && req.method === "POST") {
      joins.push(() =>
        res.writeHead(500, { "Content-Type": "application/json" }).end('{"error":"kiểm"}'),
      );
      return;
    }
    let file = path.join(DIST, p);
    if (!file.startsWith(DIST) || !fs.existsSync(file) || fs.statSync(file).isDirectory())
      file = path.join(DIST, "index.html");
    res.writeHead(200, {
      "Content-Type": MIMES[path.extname(file)] || "application/octet-stream",
    });
    fs.createReadStream(file).pipe(res);
  });
  await new Promise((r) => server.listen(port, "127.0.0.1", r));

  let launched;
  try {
    launched = await launchChrome({
      name: "nhac",
      extraArgs: ["--autoplay-policy=no-user-gesture-required"],
    });
    const ws = new WebSocket(launched.page.webSocketDebuggerUrl);
    await new Promise((res, rej) => {
      ws.onopen = res;
      ws.onerror = rej;
    });
    let nextId = 1;
    let pageErrors = 0;
    const pending = new Map();
    ws.onmessage = (e) => {
      const msg = JSON.parse(e.data);
      if (msg.method === "Runtime.exceptionThrown") pageErrors++;
      pending.get(msg.id)?.(msg);
      pending.delete(msg.id);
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
    const until = async (expr, what) => {
      // `waitUntilTrue` hết giờ thì TRẢ false, không ném lỗi
      check(await waitUntilTrue(async () => Boolean(await evalJs(expr)), 15000, 60), what);
    };
    const key = async () => {
      for (const type of ["keyDown", "keyUp"])
        await send("Input.dispatchKeyEvent", {
          type,
          key: "Shift",
          code: "ShiftLeft",
          windowsVirtualKeyCode: 16,
        });
    };
    /** Có `<audio>` đang chạy thật (vị trí nhích) */
    const ADVANCING = `(() => { const n = window.__els.filter((e) => !e.paused && e.src.startsWith("blob:") && e.currentTime > 0.2); return n.length > 0; })()`;

    await send("Runtime.enable");
    await send("Page.enable");
    await send("Page.addScriptToEvaluateOnNewDocument", {
      source: `try {
        localStorage.setItem("tg_newbie_guide_dismissed", "1");
        if (!sessionStorage.getItem("daDat")) { sessionStorage.setItem("daDat", "1"); localStorage.setItem("tg_muted", "1"); }
        window.__els = [];
        const A = window.Audio;
        window.Audio = function (...a) { const e = new A(...a); window.__els.push(e); return e; };
        const C = window.AudioContext;
        // tệp \`/packs/\` nào đã giải mã được (tiếng ngắn), \`blob:\` nào là của tệp nào (nhạc)
        window.__giaiMa = {};
        window.__blob = {};
        const nguon = new WeakMap(), F = window.fetch, O = URL.createObjectURL;
        window.fetch = async (...a) => {
          const r = await F.apply(window, a), p = new URL(r.url, location.href).pathname;
          if (p.startsWith("/packs/"))
            for (const k of ["arrayBuffer", "blob"]) {
              const doc = r[k].bind(r);
              r[k] = async () => { const b = await doc(); nguon.set(b, p.slice(7)); return b; };
            }
          return r;
        };
        URL.createObjectURL = (b) => { const u = O.call(URL, b); window.__blob[u] = nguon.get(b); return u; };
        window.AudioContext = class extends C {
          constructor(...a) { super(...a); window.__ctx = this; }
          async decodeAudioData(b) {
            const p = nguon.get(b), x = await super.decodeAudioData(b);
            if (p) window.__giaiMa[p] = { giay: x.duration, dinh: x.getChannelData(0).reduce((m, v) => Math.max(m, Math.abs(v)), 0) };
            return x;
          }
        };
      } catch (e) {}${slowFrameSource(slowFrameMs())}`,
    });

    console.log("\n=== Màn đăng nhập ===");
    await send("Page.navigate", { url: `http://127.0.0.1:${port}/` });
    await until("document.getElementById('login') && !window.__scene", "ở màn đăng nhập");
    await evalJs("localStorage.setItem('tg_muted', '0')");
    // HTML hiện trước khi mã trang chạy: gõ phím lúc đó thì tiếng chưa có bộ nghe để mở khoá. Chờ biểu mẫu đã nối, ở trang MỚI
    const napLai = async (what) => {
      await evalJs("(window.__cu = 1)");
      await send("Page.reload");
      await until(
        "!window.__cu && window.__els && document.getElementById('login-form')?.onsubmit && !window.__scene",
        what,
      );
    };
    await napLai("dựng xong");
    await evalJs(
      "(window.addEventListener('keydown', () => (window.__moc ??= performance.now())), 1)",
    );
    await key();
    await until("performance.now() - window.__moc > 2500", "chờ 2,5 giây");
    check(asked.length + bang.xin === 0, `vừa mở tiếng: chưa tải nhạc (${asked})`);
    // danh mục tải hỏng: im, trang vẫn chạy; máy chủ sống lại thì tự thử lại sau 30 giây (chờ thật, đồng hồ của trang)
    check(await waitUntilTrue(() => bang.xin > 0, 15000, 60), "đã xin danh mục (máy chủ trả lỗi)");
    await until("performance.now() - window.__moc > 8000", "chờ thêm vài giây");
    check(
      bang.xin === 1 && asked.length === 0 && pageErrors === 0,
      `danh mục hỏng: không xin dồn dập, không tải nhạc, không lỗi JS (${bang.xin}, ${asked}, ${pageErrors})`,
    );
    check(
      await evalJs(
        "!!document.getElementById('login-form').onsubmit && window.__els.every((e) => !e.src.startsWith('blob:'))",
      ),
      "danh mục hỏng: im, màn đăng nhập vẫn dùng được",
    );
    bang.hong = false;
    check(await waitUntilTrue(() => bang.xin > 1, 45000, 200), "tự xin lại danh mục");
    await until(ADVANCING, "sau đó nhạc màn đăng nhập chạy");
    check(asked.join() === "nhac/ai/title.mp3", `chỉ tải bản của màn đăng nhập (${asked})`);

    // đang vào thế giới: nhường mạng, quá hạn 4 giây vẫn không tải nhạc; vào hỏng thì nhạc màn đăng nhập trở lại
    await napLai("nạp lại màn đăng nhập");
    asked.length = 0;
    await evalJs(
      "(document.getElementById('login-name').value = 'Kiem Nhac', document.getElementById('login-form').requestSubmit(), 1)",
    );
    check(await waitUntilTrue(() => joins.length > 0, 15000, 30), "đã gửi yêu cầu vào phòng");
    await key();
    // theo đồng hồ của chính bộ phát: quá mốc 4 giây mà không nhường mạng thì đã xin tệp rồi
    await until("window.__ctx && window.__ctx.currentTime > 7", "bộ phát đã chạy 7 giây");
    // nhìn `<audio>`, không đếm yêu cầu: bản nhạc đã nằm trong bộ nhớ đệm từ lần nạp trước
    check(
      await evalJs("window.__els.every((e) => !e.src || e.paused)"),
      "đang vào thế giới: không phát nhạc màn đăng nhập",
    );
    joins.shift()();
    await until(ADVANCING, "vào hỏng: nhạc màn đăng nhập trở lại");
    asked.length = 0;
    await evalJs("localStorage.setItem('tg_muted', '1')");

    console.log("\n=== Trong thế giới ===");
    await send("Page.navigate", {
      url: `http://127.0.0.1:${port}/?skills=mock&n=4&realm=4&debug=1`,
    });
    await until(
      "window.__scene && window.__scene.me && window.__scene.me() && window.__sound",
      "vào được cảnh",
    );
    await key();
    await until("window.__sound.ctx && window.__sound.ctx.state === 'running'", "âm thanh đã mở");
    // qua vài nhịp chọn nhạc mà vẫn không xin tệp nào
    await evalJs(
      "new Promise((r) => { const t0 = window.__sound.stepIdx, c0 = window.__sound.ctx.currentTime; const f = () => (window.__sound.ctx.currentTime - c0 > 1.2 ? r(1) : requestAnimationFrame(f)); f(); })",
    );
    check(asked.length === 0, `đang tắt tiếng: không tải tệp nào (${asked.length})`);
    check(
      await evalJs(
        "(() => { const s = window.__sound; s.enteredAt = 1; s.refreshMusic(); return s.catalog.nextTry === 0 && !s.catalog.ready; })()",
      ),
      "đang tắt tiếng, quá 4 giây: không xin cả danh mục",
    );

    // giả vừa vào thế giới: 4 giây đầu nhường mạng cho hình bản đồ, chưa xin tệp âm thanh nào
    await evalJs(
      "(() => { const s = window.__sound; s.enteredAt = performance.now(); s.setMuted(false); s.__moc = s.enteredAt; })()",
    );
    await until("performance.now() - window.__sound.__moc > 2500", "chờ 2,5 giây");
    check(asked.length === 0, `4 giây đầu chưa tải tệp nào (${asked.length})`);
    const base = await evalJs(
      "(() => { const s = window.__scene; return s.map.inTown(s.predX, s.predY) ? 'town' : 'wild'; })()",
    );
    const code = base === "town" ? "NH-11" : "NH-12";
    await until(`window.__sound.playingCode() === ${JSON.stringify(code)}`, `phát ${code}`);
    await until(ADVANCING, "`<audio>` chạy thật");
    await waitUntilTrue(
      async () => asked.filter((f) => f.startsWith("tieng/vktt/")).length >= 10,
      20000,
      60,
    );
    check(
      asked.filter((f) => f.startsWith("tieng/vktt/")).length === 10,
      "tải đủ 10 tiếng dạng tệp",
    );
    const tracks = asked.filter((f) => f.startsWith("nhac/"));
    check(
      tracks.length === 1 && tracks[0] === `nhac/ai/${base === "town" ? "town" : "map"}_lac_ha.mp3`,
      `chỉ tải bản của chỗ đứng (${tracks})`,
    );
    await until("window.__sound.sample('win')", "phát được tiếng dạng tệp");

    // vòng lặp: kéo tới gần hết bài, bàn kia phải phát từ đầu
    await evalJs(
      `(() => { const e = window.__els.find((x) => !x.paused && x.src.startsWith("blob:")); window.__old = e; e.currentTime = e.duration - 2; })()`,
    );
    await until(
      `window.__els.some((e) => e !== window.__old && e.src === window.__old.src && !e.paused && e.currentTime > 0.2 && e.currentTime < 60)`,
      "gần hết bài: bàn kia phát lại từ đầu",
    );
    await until("window.__old.paused", "bàn cũ dừng sau khi nối chéo");

    // mép trấn: chạy đúng `syncAudioZone` của cảnh ở ba chỗ đứng trong MỘT lượt; tên khu đổi ngay ở mép, nhạc thì ra xa mới đổi
    const mep = await evalJs(`(() => {
      const s = window.__scene, m = s.map, { x: ox, y: oy } = { x: s.predX, y: s.predY };
      const cu = s.townHeard, ra = [];
      let y = m.townPx.y;
      while (m.inTown(m.townPx.x, y)) y -= 4;
      s.predX = m.townPx.x;
      try {
        for (const py of [m.townPx.y, y - 8, y - 400]) {
          s.predY = py;
          s.syncAudioZone();
          ra.push(window.__sound.scene.inTown);
        }
      } finally { s.predX = ox; s.predY = oy; s.townHeard = cu; s.syncAudioZone(); }
      return ra.join();
    })()`);
    check(mep === "true,true,false", `mép trấn: vừa bước ra vẫn nhạc trấn, ra xa mới đổi (${mep})`);

    // giai đoạn cuối tính từ máu trùm, chạy đúng `syncBossBar` của cảnh trong MỘT lượt
    const late = (hp) =>
      evalJs(
        `(() => { const s = window.__scene; const m = { kind: "hac_giao", x: s.predX, y: s.predY, hp: ${hp}, maxHp: 100 }; Object.defineProperty(s, "state", { value: { monsters: new Map([["b", m]]) }, configurable: true }); s.nextBossBarAt = 0; try { s.syncBossBar(s.time.now); } finally { delete s.state; } return [s.bossNear, s.bossLate].join(); })()`,
      );
    const full = await late(100);
    const low = await late(1);
    check(
      full === "true,false" && low === "true,true",
      `giai đoạn cuối theo máu (${full} | ${low})`,
    );

    // nối dây với cảnh: cờ trùm của cảnh -> nhạc giao chiến
    await evalJs(
      "(() => { const s = window.__scene; s.syncBossBar = () => {}; s.bossLate = false; s.bossNear = true; })()",
    );
    await until("window.__sound.playingCode() === 'NH-31'", "có trùm: nhạc giao chiến");
    await evalJs("window.__scene.bossLate = true");
    await until("window.__sound.playingCode() === 'NH-32'", "trùm sang giai đoạn cuối: đổi nhạc");
    await evalJs("window.__scene.bossNear = false");
    await until(
      `window.__sound.playingCode() === ${JSON.stringify(code)}`,
      "hết trùm: về nhạc vùng",
    );

    // đột phá (NH-34): đi đúng đường thật của cảnh: nút hỏi -> hộp mở -> nhạc; giữ lại thì về nhạc vùng; xác nhận + thành công thì giữ nhạc; thất bại thì thôi
    await evalJs(`(() => {
      const s = window.__scene, me = s.me();
      s.__me = s.me;
      s.me = () => new Proxy(me, { get: (o, k) => (k === "realm" ? 1 : k === "tier" ? 9 : k === "exp" || k === "expMax" ? 100 : Reflect.get(o, k)) });
    })()`);
    const nhacDotPha = "window.__sound.playingCode() === 'NH-34'";
    const veVung = `window.__sound.playingCode() === ${JSON.stringify(code)}`;
    const hopMo = "!document.getElementById('act-confirm').hidden";
    await evalJs("window.__scene.requestBreakthrough(null)");
    await until(hopMo, "hộp hỏi đột phá mở");
    await until(nhacDotPha, "đang hỏi đột phá: nhạc đột phá");
    // hộp bỏ qua cú bấm quá sớm sau khi mở: bấm lại tới khi đóng
    await until(
      "(document.getElementById('act-btn-no').click(), document.getElementById('act-confirm').hidden)",
      "bấm Chưa: hộp đóng",
    );
    await until(veVung, "giữ lại: về nhạc vùng");
    const ketQua = (kind) =>
      evalJs(
        `window.__scene.room.emit("fx", { kind: ${JSON.stringify(kind)}, by: window.__scene.sid, x: window.__scene.predX, y: window.__scene.predY, major: true })`,
      );
    await ketQua("levelup");
    await until(nhacDotPha, "đột phá thành công: nhạc đột phá");
    await ketQua("breakfail");
    await until(veVung, "đột phá thất bại: về nhạc vùng");
    await evalJs("window.__scene.me = window.__scene.__me");

    // tiếng quái (#3173): dựng một con quái THẬT của cảnh không có trong state, cảnh sẽ coi là vừa gục ở khung kế tiếp
    await evalJs(`(() => {
      const c0 = window.__sound.ctx, make = c0.createBufferSource;
      window.__phat = [];
      // đọc trên NGUỒN ÂM THẬT lúc phát, không đọc tham số của hàm gọi
      c0.createBufferSource = function () {
        const src = make.apply(c0, arguments), start = src.start;
        const connect = src.connect;
        let nut;
        src.connect = function (n) { nut = n; return connect.apply(src, arguments); };
        src.start = function () {
          window.__phat.push({ to: nut?.gain ? Math.round(nut.gain.value * 100) / 100 : 1, giay: Math.round(src.buffer.duration * 100), r: Math.round(src.playbackRate.value * 100) / 100 });
          return start.apply(src, arguments);
        };
        return src;
      };
      window.__quai = (kind, tin, xa = 0) => {
        const c = window.__scene;
        const e = c.makeEntity("mon-" + kind, c.predX + xa, c.predY, false, 1, kind);
        e.monKind = kind;
        c.monsters.set("gia", e);
        if (tin) c.room.emit("fx", { kind: tin, by: "gia", x: c.predX + xa, y: c.predY, angle: 0, range: 60, phase: 1 });
      };
    })()`);
    const phat = () => evalJs("window.__phat.length");
    /** Lần đầu chỉ tải tệp (có thể nghe tiếng lùi); lặp tới khi MỘT lần bơm cho ra đúng các tiếng cần có */
    const quai = async (kind, tin, du) => {
      let got = [];
      await waitUntilTrue(
        async () => {
          await evalJs("window.__phat.length = 0");
          await evalJs(`window.__quai(${JSON.stringify(kind)}, ${JSON.stringify(tin)})`);
          await waitUntilTrue(
            async () => !(await evalJs("window.__scene.monsters.has('gia')")),
            3000,
            30,
          );
          got = JSON.parse(await evalJs("JSON.stringify(window.__phat)"));
          return du(got);
        },
        15000,
        200,
      );
      return got;
    };
    const laLang = (g) => g.length === 2 && g.every((x) => x.r === 1.08) && g[0].giay !== g[1].giay;
    const lang = await quai("lang", "mslash", laLang);
    check(
      laLang(lang),
      `sói cắn rồi gục: hai tiếng khác nhau, đúng cao độ của loài (${JSON.stringify(lang)})`,
    );
    const laGam = (g) => g.some((x) => x.r === 0.78 && x.giay > 200);
    const vuong = await quai("lang_vuong", "bossPhase", laGam);
    check(
      laGam(vuong),
      `Lang Vương sang giai đoạn mới: tiếng gầm dài, trầm (${JSON.stringify(vuong)})`,
    );
    await evalJs("window.__phat.length = 0");
    await evalJs("window.__quai('lang', 'mslash', 99999)");
    await until("!window.__scene.monsters.has('gia')", "quái ở xa đã gỡ");
    check((await phat()) === 0, "quái ở rất xa: im");
    // gầm: to hơn tiếng cắn / gục (0,9) và mang cao độ của loài; tiếng "kill" đi kèm thì không
    const laGamCuong = (g) => g.some((x) => x.to === 0.9 && x.r !== 1);
    const cuong = await quai("hac_giao", "bossEnrage", laGamCuong);
    check(laGamCuong(cuong), `trùm cuồng nộ: có tiếng gầm (${JSON.stringify(cuong)})`);
    await until("window.__sound.playWorld('dan_xong')", "tiếng luyện đan phát được");

    // tiếng nghề đi đúng đường thật: tin túi đồ của máy chủ lúc lò đang mở
    await until("window.__ui && window.__sound.world.get('phu_xong')", "có `__ui` và tiếng nghề");
    const nhan = async (itemId, moLo) =>
      JSON.parse(
        await evalJs(`(() => {
          window.__ui.toggleForgeModal(${moLo});
          window.__phat.length = 0;
          window.__scene.room.emit("inv", { slots: [], gained: [{ itemId: ${JSON.stringify(itemId)}, qty: 1 }] });
          window.__ui.toggleForgeModal(false);
          return JSON.stringify(window.__phat);
        })()`),
      );
    const giayCua = (id) =>
      evalJs(`Math.round(window.__sound.world.get(${JSON.stringify(id)}).duration * 100)`);
    const [dan, phu, nhat] = [
      await nhan("hoi_huyet_dan", true),
      await nhan("phu_hoa_dan", true),
      await nhan("hoi_huyet_dan", false),
    ];
    const [gDan, gPhu] = [await giayCua("dan_xong"), await giayCua("phu_xong")];
    check(
      gDan !== gPhu && dan.length === 1 && dan[0].giay === gDan,
      `luyện đan xong: đúng tiếng (${JSON.stringify(dan)}, cần ${gDan})`,
    );
    check(
      phu.length === 1 && phu[0].giay === gPhu,
      `chế phù xong: đúng tiếng (${JSON.stringify(phu)}, cần ${gPhu})`,
    );
    check(nhat.length === 0, `nhặt đan khi lò đóng: không phải tiếng nghề (${nhat.length})`);

    // bước chân (#3243): chạy đúng `fixedStep` của cảnh trong MỘT lượt, 30 nhịp mỗi ca; xoá mốc chống dồn vì đồng hồ âm thanh đứng yên trong lượt
    const buoc = await evalJs(`(() => {
      const s = window.__scene, m = s.map, a = window.__sound, { moveDir, predX, predY } = s;
      const di = (chan, tat, dx = 1) => {
        s.moveDir = () => ({ dx, dy: 0 });
        m.moveWithCollision = (x, y, vx, vy) => (chan ? { x, y } : { x: x + vx, y: y + vy });
        m.tileAt = () => 0;
        a.muted = tat;
        window.__phat.length = 0;
        for (let i = 0; i < 30; i++) { a.lastSfxAt = {}; a.voices.ends = []; s.fixedStep(); }
        return window.__phat.length;
      };
      try { return [di(false, false), di(true, false), di(false, true, -1), di(false, false, 0)].join(); }
      finally { delete m.moveWithCollision; delete m.tileAt; a.muted = false; Object.assign(s, { moveDir, predX, predY, moving: false }); delete s.moveDir; }
    })()`);
    check(
      /^[3-6],0,0,0$/.test(buoc),
      `bước chân: đi thì có, bị chặn / tắt tiếng / đứng yên thì im (${buoc})`,
    );

    // đột phá hỏng: của mình nghe đủ to, của người khác ở xa hơn thì nhỏ hơn
    await until("window.__sound.world.get('lo_no')", "có tiếng đột phá hỏng");
    const hong = (by, xa) =>
      evalJs(
        `(() => { window.__phat.length = 0; const s = window.__scene; s.room.emit("fx", { kind: "breakfail", by: ${by}, x: s.predX + ${xa}, y: s.predY }); return window.__phat[0]?.to ?? null; })()`,
      );
    const [cuaMinh, cuaHo] = [await hong("s.sid", 0), await hong("'nguoi-la'", 500)];
    check(
      cuaMinh > 0 && cuaHo > 0 && cuaHo < cuaMinh,
      `đột phá hỏng của người khác nhỏ hơn của mình (${cuaHo} < ${cuaMinh})`,
    );
    check(
      asked.some((f) => /^moi-truong\/ai\/(rung|cho)\.mp3$/.test(f)),
      `có lớp môi trường của chỗ đứng (${asked.filter((f) => f.startsWith("moi-truong/"))})`,
    );

    // danh mục chưa có: im hẳn (không chen giai điệu tổng hợp), chưa ghi là đã xin tiếng; tiết kiệm dữ liệu thì giai điệu tổng hợp thay nhạc tệp. Một lượt đồng bộ
    const thieu = JSON.parse(
      await evalJs(`(() => {
        const s = window.__sound, c = s.catalog, { music } = c, daXin = s.samplesAsked;
        const r = {};
        s.refreshMusic();
        r.coBang = s.synthOn;
        Object.assign(c, { music: new Map(), ready: false, nextTry: Infinity });
        s.samplesAsked = null;
        s.refreshMusic();
        r.thieuBang = s.synthOn;
        r.xinTieng = s.samplesAsked !== null;
        Object.assign(c, { music, ready: true });
        s.samplesAsked = daXin;
        Object.defineProperty(navigator, "connection", { value: { saveData: true }, configurable: true });
        s.refreshMusic();
        r.tietKiem = s.synthOn;
        delete navigator.connection;
        s.refreshMusic();
        return JSON.stringify(r);
      })()`),
    );
    check(!thieu.coBang && !thieu.thieuBang, "chưa có danh mục: im, không phát giai điệu tổng hợp");
    check(!thieu.xinTieng, "chưa có danh mục: chưa ghi là đã xin tiếng");
    check(thieu.tietKiem, "tiết kiệm dữ liệu: giai điệu tổng hợp thay nhạc tệp");
    await until(veVung, "có lại danh mục: nhạc vùng");

    await evalJs("window.__sound.setBgmVolume(0)");
    await until("window.__sound.playingCode() === null", "âm lượng nhạc 0: im");
    await evalJs("window.__sound.setBgmVolume(0.7)");
    await until(`window.__sound.playingCode() === ${JSON.stringify(code)}`, "kéo lên: phát lại");
    await evalJs("window.__sound.suspend()");
    await until("window.__els.every((e) => e.paused)", "xuống nền: mọi `<audio>` dừng");
    await evalJs("window.__sound.resume()");
    await until(ADVANCING, "về tiền cảnh: phát tiếp");

    console.log("\n=== Trang nghe thử ===");
    await send("Page.navigate", { url: `http://127.0.0.1:${port}/?nghe=1` });
    await until("document.querySelectorAll('#nghe-thu button').length > 30", "hiện danh sách");
    await key();
    // MỌI tệp âm thanh trong gói (#3248): bấm nút theo mã, tệp phải tải được và giải mã được. Nhạc / môi trường nghe trên `<audio>` thật và đúng độ dài, tiếng ngắn qua `decodeAudioData`
    const { nhac, tieng } = docBang("tep.json");
    const { mt, tep } = docBang("tieng-quai.json");
    const dai = [...Object.values(nhac), ...Object.values(mt)];
    const ngan = [
      ...Object.values(tieng),
      ...Object.entries(tep).map(([id, t]) => ({ ...t, path: `tieng/ai/${id}.mp3` })),
    ];
    const trenDia = ["nhac", "moi-truong", "tieng"].flatMap((d) =>
      fs
        .readdirSync(path.join(DIST, "packs", d), { recursive: true, withFileTypes: true })
        .filter((e) => e.isFile())
        .map((e) => path.relative(path.join(DIST, "packs"), path.join(e.parentPath, e.name))),
    );
    const coMa = new Set([...dai, ...ngan].map((t) => t.path));
    const thua = trenDia.filter((f) => !coMa.has(f));
    check(thua.length === 0, `mọi tệp trên đĩa đều có mã (${trenDia.length} tệp, thiếu: ${thua})`);
    const tepHong = [];
    for (const [nhom, xong] of [
      [
        dai,
        (t) =>
          // độ dài đọc từ đầu tệp MP3 nên tệp cụt vẫn báo đủ: phải tua tới gần cuối và chạy tiếp được ở đó
          `(() => {
            const e = window.__els.find((x) => window.__blob[x.src] === ${JSON.stringify(t.path)} && !x.paused && x.currentTime > 0.05);
            if (!e || Math.abs(e.duration - ${t.dur}) > 0.5) return false;
            if (e.currentTime > ${t.dur} - 1.95) return true;
            if (!e.seeking && e.__tua !== e.src) { e.__tua = e.src; e.currentTime = ${t.dur} - 2; }
            return false;
          })()`,
      ],
      [
        ngan,
        (t) =>
          `(() => { const g = window.__giaiMa[${JSON.stringify(t.path)}]; return !!g && g.giay > 0.005 && g.dinh > 0.05; })()`,
      ],
    ]) {
      for (const t of nhom) {
        const bam = await evalJs(
          `(() => { const b = [...document.querySelectorAll('#nghe-thu button')].find((x) => x.textContent.startsWith(${JSON.stringify(`${t.ma} `)})); b?.click(); return !!b; })()`,
        );
        if (!bam || !(await waitUntilTrue(() => evalJs(xong(t)), 8000, 30)))
          tepHong.push(`${t.ma} ${t.path}${bam ? "" : " (không có nút)"}`);
      }
      check(
        tepHong.length === 0,
        `${nhom.length} tệp ${nhom === dai ? "nhạc, môi trường phát được tới cuối, đúng độ dài" : "tiếng giải mã được, không im lặng"} (hỏng: ${tepHong.splice(0).join(", ") || "không"})`,
      );
    }
    check(pageErrors === 0, `không có lỗi JS trên trang (${pageErrors})`);
    ws.close();
  } catch (err) {
    console.error(err);
    failures++;
  } finally {
    await launched?.close?.();
    server.close();
  }
  console.log(failures === 0 ? "\nTẤT CẢ ĐẠT" : `\n${failures} LỖI`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
