/* global console, process */
/**
 * Kiểm ÂM THANH HIỆU ỨNG chiến đấu M7 (#508 (a); A chốt: tổng hợp bằng mã, không gói âm thanh) trong Chrome THẬT, `?skills=mock`, không cần máy chủ:
 * bọc `AudioContext` (tiêm TRƯỚC khi tải trang) để ĐẾM dao động / nguồn nhiễu được tạo, rồi bơm đúng các tin của máy chủ qua `window.__scene` (như leak-test):
 * fx `cast` của mình (hệ + hình khác nhau cho số thành phần khác nhau: vòng nổ nhiều hơn tia),
 * fx `cast` của người khác ngoài tầm nhìn (im) / trong tầm nhìn (có tiếng), fx `bolt` của quái, tin `status` (trạng thái MỚI có tiếng, làm mới trạng thái đã có thì im, loại lợi cũng có),
 * chống dồn (hai chiêu cùng lúc chỉ kêu một lần), và ổn định (không lỗi JS). Mở khoá âm bằng PHÍM THẬT (chính sách autoplay: Audio chỉ mở sau cử chỉ người dùng).
 * Có thể chạy trên máy không loa: Web Audio vẫn chạy (không cần thiết bị ra).
 *
 * Nightly (#1458, lô 27): phục vụ client/dist tĩnh, launchChrome (#1432), sạch 100% sleep cố định bằng waitUntilTrue + frames(n) rAF tự co giãn.
 * Hỗ trợ --slow-frame <ms> và --vp <khung>.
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

const __filename = fileURLToPath(import.meta.url);
const REPO = path.resolve(path.dirname(__filename), "../..");
const DIST = path.join(REPO, "client/dist");

const VIEWPORTS = [
  { name: "1280x720", w: 1280, h: 720, dpr: 1, mobile: false },
  { name: "844x390", w: 844, h: 390, dpr: 2, mobile: true },
];

async function main() {
  const onlyVp = process.argv.includes("--vp")
    ? process.argv[process.argv.indexOf("--vp") + 1]
    : null;
  const vps = onlyVp ? VIEWPORTS.filter((v) => v.name === onlyVp) : VIEWPORTS;
  if (!vps.length) throw new Error(`Không tìm thấy viewport phù hợp: ${onlyVp}`);

  if (!fs.existsSync(path.join(DIST, "index.html"))) {
    throw new Error("Chưa có client/dist: chạy `npm run build -w client` trước.");
  }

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
    const urlPath = (req.url || "/").split("?")[0];
    let filePath = path.join(DIST, urlPath === "/" ? "index.html" : urlPath.slice(1));
    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      filePath = path.join(DIST, "index.html");
    }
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

  let launched = null;
  let failures = 0;
  const check = (ok, msg) => {
    console.log(`  ${ok ? "✓" : "✗"} ${msg}`);
    if (!ok) failures++;
  };

  try {
    launched = await launchChrome({
      name: "sfx",
      extraArgs: ["--autoplay-policy=no-user-gesture-required"],
    });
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

    /** Chờ `n` khung hình của trang (rAF liên tiếp): tự co giãn theo tải / khung chậm */
    const frames = (n) =>
      evalJs(
        `new Promise((r) => { let k = ${n}; const f = () => (--k <= 0 ? r(1) : requestAnimationFrame(f)); requestAnimationFrame(f); })`,
      );

    await send("Runtime.enable");
    await send("Page.enable");
    await send("Page.addScriptToEvaluateOnNewDocument", {
      source: `try {
        localStorage.setItem('tg_newbie_guide_dismissed', '1');
        localStorage.setItem('tg_quality', 'high');
        localStorage.removeItem('tg_muted');
        window.__sfx = { osc: 0, noise: 0, own: [] };
        const C = window.AudioContext || window.webkitAudioContext;
        if (C) {
          const co = C.prototype.createOscillator, cb = C.prototype.createBufferSource;
          C.prototype.createOscillator = function () {
            window.__audioCtx = this;
            if (new Error().stack.includes('playSfx')) window.__sfx.osc++;
            return co.apply(this, arguments);
          };
          C.prototype.createBufferSource = function () {
            window.__audioCtx = this;
            const st = new Error().stack;
            const src = cb.apply(this, arguments);
            if (st.includes('playSfx')) window.__sfx.noise++;
            else if (/\\bsample\\b/.test(st)) window.__sfx.osc++; // tiếng dạng tệp (mục 111): choáng, khiên
            else if (/\\bcast\\b/.test(st)) {
              // tiếng RIÊNG của chiêu (#3171): một nguồn, ghi độ dài để phân biệt chiêu
              window.__sfx.osc++;
              const start = src.start;
              src.start = function () {
                window.__sfx.own.push(Math.round(src.buffer.duration * 1000));
                return start.apply(src, arguments);
              };
            }
            return src;
          };
        }
      } catch (e) {}${slowFrameSource(slowFrameMs())}`,
    });

    for (const vp of vps) {
      console.log(`\n=== Khung nhìn ${vp.name} ===`);
      await send("Emulation.setDeviceMetricsOverride", {
        width: vp.w,
        height: vp.h,
        deviceScaleFactor: vp.dpr,
        mobile: vp.mobile,
      });

      await send("Page.navigate", {
        url: `http://127.0.0.1:${HTTP_PORT}/?skills=mock&n=4&realm=4&debug=1`,
      });

      // 1. Chờ scene và người chơi sẵn sàng
      await waitUntilTrue(
        async () =>
          Boolean(
            await evalJs("Boolean(window.__scene && window.__scene.me && window.__scene.me())"),
          ),
        30000,
        60,
      );
      await frames(5);

      // 2. Mở khoá âm thanh bằng phím Cách (Space)
      await send("Input.dispatchKeyEvent", {
        type: "keyDown",
        key: " ",
        code: "Space",
        text: " ",
        windowsVirtualKeyCode: 32,
        nativeVirtualKeyCode: 32,
      });
      await send("Input.dispatchKeyEvent", {
        type: "keyUp",
        key: " ",
        code: "Space",
        windowsVirtualKeyCode: 32,
        nativeVirtualKeyCode: 32,
      });

      // Kích hoạt unlock chủ động nếu trình duyệt chưa kích hoạt
      await evalJs(
        `(() => {
          if (window.__scene?.sound) {
            window.__scene.sound.unlock?.();
            window.__scene.sound.resume?.();
          }
        })()`,
      );
      await frames(5);

      const count = async () => JSON.parse(await evalJs("JSON.stringify(window.__sfx)"));

      // Bơm tin fx máy chủ; đặt vị trí = chỗ người chơi (trong tầm nhìn) hoặc rất xa (ngoài tầm nhìn)
      const fx = (msg, far = false) =>
        evalJs(
          `(() => {
            const sc = window.__scene;
            const x = sc.predX + ${far ? 99999 : 0}, y = sc.predY;
            sc.room.emit('fx', Object.assign({ x, y, angle: 0, range: 150 }, ${JSON.stringify(msg)}, { by: sc.sid }));
            return 1;
          })()`,
        );

      const deltaOf = async (fn) => {
        // Chờ qua khoảng chống dồn SFX_MIN_GAP_S (50 ms theo đồng hồ Web Audio)
        await evalJs(`new Promise((r) => {
          const ctx = window.__audioCtx || window.__scene?.sound?.ctx;
          if (!ctx) return setTimeout(r, 60);
          const t0 = ctx.currentTime;
          const chk = () => {
            if (ctx.currentTime - t0 >= 0.06) r(1);
            else requestAnimationFrame(chk);
          };
          requestAnimationFrame(chk);
        })`);
        const a = await count();
        await fn();
        await frames(2);
        const b = await count();
        return { osc: b.osc - a.osc, noise: b.noise - a.noise };
      };

      const base = await count();
      check(typeof base.osc === "number", "đã bọc AudioContext để đếm nguồn âm");

      // Tiếng RIÊNG từng chiêu (#3171): lần đầu có thể còn là tiếng chung theo hệ, dựng xong thì đúng MỘT nguồn dài bằng công thức của chiêu đó
      const own = async (skill) => {
        let seen = [];
        const first = await deltaOf(() => fx({ kind: "cast", skill }));
        check(first.osc >= 1, `${skill}: lần đầu có tiếng ngay (${first.osc} nguồn)`);
        await waitUntilTrue(
          async () => {
            await evalJs("window.__sfx.own.length = 0");
            await fx({ kind: "cast", skill });
            await frames(2);
            seen = JSON.parse(await evalJs("JSON.stringify(window.__sfx.own)"));
            return seen.length > 0;
          },
          30000, // dựng 4 ms mỗi nhịp: runner khung rất chậm cần nhiều giây cho tiếng dài
          80,
        ).catch(() => {});
        check(seen.length === 1, `${skill}: phát tiếng riêng, một nguồn (${seen.join(", ")} ms)`);
        return seen[0];
      };
      const lens = [];
      for (const id of [
        "hoa_van_kiem",
        "kim_chung_trao",
        "cuu_cung_khon_sat",
        "loi_kiep_giang_the",
      ])
        lens.push(await own(id));
      check(new Set(lens).size === 4, `bốn chiêu ra bốn tiếng khác nhau (${lens.join(", ")} ms)`);
      check(lens[3] > 3 * lens[0], "chiêu Độ Kiếp dài hơn hẳn chiêu Luyện Khí");

      const farOther = await deltaOf(() =>
        evalJs(
          `(() => {
            const sc = window.__scene;
            sc.room.emit('fx', { kind: 'cast', by: 'nguoi-la', skill: 'hoa_van_kiem', x: sc.predX + 99999, y: sc.predY, angle: 0, range: 150 });
            return 1;
          })()`,
        ),
      );
      check(
        farOther.osc === 0,
        `chiêu của người KHÁC ở rất xa (ngoài tầm nhìn): IM (${farOther.osc})`,
      );

      const nearOther = await deltaOf(() =>
        evalJs(
          `(() => {
            const sc = window.__scene;
            sc.room.emit('fx', { kind: 'cast', by: 'nguoi-la', skill: 'hoa_van_kiem', x: sc.predX + 40, y: sc.predY, angle: 0, range: 150 });
            return 1;
          })()`,
        ),
      );
      check(
        nearOther.osc >= 1,
        `chiêu của người khác TRONG tầm nhìn có tiếng (nhỏ hơn) (${nearOther.osc})`,
      );

      const burst = await deltaOf(() =>
        evalJs(
          `(() => {
            const sc = window.__scene;
            sc.room.emit('fx', { kind: 'cast', by: sc.sid, skill: 'hoa_van_kiem', x: sc.predX, y: sc.predY, angle: 0, range: 150 });
            sc.room.emit('fx', { kind: 'cast', by: sc.sid, skill: 'hoa_van_kiem', x: sc.predX, y: sc.predY, angle: 0, range: 150 });
            return 1;
          })()`,
        ),
      );
      check(burst.osc === 1, `hai chiêu liền nhau chỉ kêu MỘT lần (${burst.osc})`);

      // chiêu của NGƯỜI KHÁC (trong tầm nhìn) rồi chiêu của MÌNH cách nhau < 50 ms (cùng một lần bơm): tiếng của mình KHÔNG được mất vì khoá chống dồn chung (A, review #699)
      const crowd = await deltaOf(() =>
        evalJs(
          `(() => {
            const sc = window.__scene;
            sc.room.emit('fx', { kind: 'cast', by: 'nguoi-la', skill: 'hoa_van_kiem', x: sc.predX + 40, y: sc.predY, angle: 0, range: 150 });
            sc.room.emit('fx', { kind: 'cast', by: sc.sid, skill: 'hoa_van_kiem', x: sc.predX, y: sc.predY, angle: 0, range: 150 });
            return 1;
          })()`,
        ),
      );
      check(
        crowd.osc >= 2,
        `chiêu người khác ngay trước chiêu của MÌNH: cả hai đều kêu, tiếng của mình không bị nuốt (${crowd.osc} nguồn)`,
      );

      const bolt = await deltaOf(() =>
        fx({ kind: "bolt", speed: 300, range: 280, element: "bang" }),
      );
      check(bolt.osc >= 1, `đạn tầm xa của quái có tiếng (${bolt.osc})`);

      const boltFar = await deltaOf(() =>
        evalJs(
          `(() => {
            const sc = window.__scene;
            sc.room.emit('fx', { kind: 'bolt', x: sc.predX + 99999, y: sc.predY, angle: 0, speed: 300, range: 280 });
            return 1;
          })()`,
        ),
      );
      check(boltFar.osc === 0, `đạn ở rất xa: im (${boltFar.osc})`);

      // trạng thái của chính mình: mới có tiếng, làm mới thì im, đổi sang loại khác thì lại có
      const statusTest = await evalJs(`(async () => {
        const sc = window.__scene;
        const ctx = window.__audioCtx || sc?.sound?.ctx;

        // 1. Dính choáng lần đầu (trạng thái MỚI):
        const a1 = Object.assign({}, window.__sfx);
        sc.onStatus({ list: [['stun', 1200]] });
        const b1 = Object.assign({}, window.__sfx);
        const stunOsc = b1.osc - a1.osc;

        // 2. Chờ qua khoảng chống dồn SFX_MIN_GAP_S (50 ms theo Web Audio), nhưng CHẮC CHẮN < 1200 ms (khoảng ~500 ms)
        if (ctx) {
          const t0 = ctx.currentTime;
          while (ctx.currentTime - t0 < 0.06) {
            await new Promise((r) => requestAnimationFrame(r));
          }
        }

        // 3. Làm mới choáng khi choáng VẪN ĐANG ACTIVE (activeCount >= 1):
        const now = performance.now();
        const activeBefore = sc.status.active(now);
        const a2 = Object.assign({}, window.__sfx);
        sc.onStatus({ list: [['stun', 1200]] });
        const b2 = Object.assign({}, window.__sfx);
        const refreshOsc = b2.osc - a2.osc;

        return {
          stunOsc,
          refreshOsc,
          activeCount: activeBefore.length,
        };
      })()`);

      check(
        statusTest.stunOsc >= 1,
        `dính choáng (trạng thái MỚI): có tiếng (${statusTest.stunOsc})`,
      );
      check(
        statusTest.refreshOsc === 0 && statusTest.activeCount >= 1,
        `làm mới choáng (đã có): IM (${statusTest.refreshOsc})`,
      );

      const buff = await deltaOf(() =>
        evalJs("window.__scene.onStatus({ list: [['stun', 1200], ['shield', 5000, 0.2]] }); 1"),
      );
      check(buff.osc >= 1, `thêm khiên (có lợi, MỚI): có tiếng (${buff.osc})`);

      const clear = await deltaOf(() => evalJs("window.__scene.onStatus({ list: [] }); 1"));
      check(clear.osc === 0, `hết trạng thái (xoá): im (${clear.osc})`);

      // tin rác không làm hỏng
      await deltaOf(() =>
        evalJs(
          "window.__scene.room.emit('fx', { kind: 'cast', by: 'x', skill: 'constructor', x: 0, y: 0, angle: 0, range: 1 }); window.__scene.onStatus({ list: 'rác' }); 1",
        ),
      );
      check(pageErrors === 0, `không có lỗi JS trên trang (${pageErrors})`);
    }

    ws.close();
  } catch (err) {
    console.error(err);
    failures++;
  } finally {
    try {
      await launched?.close();
    } catch {
      // bỏ qua lỗi đóng chrome
    }
    server.close();
  }

  console.log(failures === 0 ? "\nTẤT CẢ ĐẠT" : `\n${failures} LỖI`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
