// E2E THẬT ngoại hình nhân vật THEO LỚP (mục 81, L2 / #1999): máy chủ Colyseus thật + Chrome headless + client đã build, điều khiển bằng PHÍM THẬT (mũi tên, J).
// Gói hình L0 của Dev I (`docs/art/ngoai-hinh/l0/`) CHƯA nằm trong `client/public/` (cỡ khung đã chốt 40x52, mục 86 + 89; gói vào `client/public` là lát sau của #2365), nên kịch bản phục vụ nó tạm qua một route
// `/assets/avatar/` của CHÍNH máy chủ thử (không ghi gì vào repo). Kiểm:
//   (Từ khi tám hướng BẬT MẶC ĐỊNH, #2987: kịch bản này kiểm hệ BẢN 1 (khung 40x52, gói `/assets/avatar/` do route thử phục vụ) nên ca A / C ghim `avatar8=0`; tám hướng có kịch bản riêng `e2e-avatar8.ts`.)
//   A. Cờ `?avatar=lop` BẬT: người chơi hiện bằng hàng ghép (texture `avatar-page-*`, hoạt ảnh `av|...`), chân khớp mặt đất theo bảng neo (sprite.y = baseY khi đứng yên,
//      nhãn tên dời lên `labelY`); đi trái = LẬT hàng `right`; đi phải không lật; đánh phát `slash-*` rồi về `idle`; người thứ hai mặc pháp bào khác có khoá ngoại hình KHÁC;
//      gục (chưa có hình `die`) lùi về bản dựng sẵn và trả nhãn / độ lệch về cũ.
//   B. Cờ TẮT (`?avatar=cu`): không dựng hệ, không trang `avatar-page-*`, hoạt ảnh vẫn là `me-*` trong atlas, và KHÔNG có yêu cầu mạng nào tới `/assets/avatar/`.
// 0 lỗi console là điều kiện đạt. Ảnh: đặt `E2E_SHOTS=<thư mục>`. Thoát 0 khi đạt, 1 khi sai. Dữ liệu dùng thư mục tạm, không đụng `server/data/players` thật.
//
// Chạy: `npm run build -w client && npm run e2e:ngoai-hinh-lop -w server [-- --slow-frame <ms>]` (cần google-chrome). Đã nối `e2e:all` (nightly, #2115). Mọi chờ là chờ ĐIỀU KIỆN / KHUNG,
// không `sleep` cố định; `--slow-frame <ms>` (hoặc `TG_SLOW_FRAME_MS`) giả lập khung chậm của runner WebGL phần mềm (`chrome-slow-frame.ts`).
import { type ChildProcess } from "node:child_process";
import { mkdtempSync } from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import { Server, matchMaker } from "colyseus";
import { WebSocketTransport } from "@colyseus/ws-transport";
import { Client } from "colyseus.js";
import {
  CAST_POSES,
  COSMETICS,
  DEFAULT_MAP_ID,
  LEARNABLE_SKILLS,
  PROTOCOL_VERSION,
  castStateOf,
  decodeLook,
  encodeLook,
  type CastPose,
  type SkillDef,
} from "@tien-gioi/shared";
import { castPoseOf } from "../../client/src/gfx/avatar/cast-pose";
import {
  Tab,
  sleep,
  listenWithRetry,
  removeTmpDirs,
  killChrome,
  waitVulnerable,
  ensureClientDist,
} from "./e2e-kit";
import { launchChrome } from "./e2e-chrome";
import { slowFrameMs, slowFrameSource } from "./chrome-slow-frame";
import { freePort } from "../src/test-port.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, "../..");
const out = (m: string) => console.log(m);

async function main() {
  const CDP = await freePort();
  let PORT = await freePort();
  out("=== E2E THẬT ngoại hình theo lớp (?avatar=lop): server Colyseus thật + Chrome headless ===");
  ensureClientDist(repoRoot, { log: out });
  const dataDir = mkdtempSync(path.join(os.tmpdir(), "tien-gioi-e2e-av-data-"));
  const chromeDir = mkdtempSync(path.join(os.tmpdir(), "tien-gioi-e2e-av-chrome-"));
  process.env.DATA_DIR = dataDir; // `store.ts` đọc DATA_DIR lúc nạp module: nạp SAU khi đặt
  const { defineRooms } = await import("../src/rooms/WorldRoom.js");
  const { savePlayer, hashSecret } = await import("../src/store.js");
  const { syncPublicPos } = await import("../src/systems/movement.js");
  const { hurtPlayer } = await import("../src/systems/combat.js");

  let avatarHits = 0; // số yêu cầu tới /assets/avatar/ (cờ tắt thì phải đứng yên)
  const avatarFiles = new Set<string>(); // tên tệp (không thư mục) đã được xin từ /assets/avatar/: kiểm client xin ĐÚNG tờ khi đổi y phục / vũ khí / ngoại hình
  let fxHits = 0; // số yêu cầu tới /assets/avatar-fx/ (tờ vệt chiêu, #2365 PR 3; phục vụ từ client/dist; cờ tắt thì phải đứng yên)
  const app = express();
  app.get("/health", (_req, res) => res.json({ ok: true }));
  app.use("/assets/avatar-fx", (_req, _res, next) => {
    fxHits++;
    next();
  });
  app.use(
    "/assets/avatar",
    (req, _res, next) => {
      avatarHits++;
      avatarFiles.add(req.path.slice(req.path.lastIndexOf("/") + 1));
      next();
    },
    express.static(path.resolve(repoRoot, "docs/art/ngoai-hinh/l0")),
  );
  app.use(express.static(path.resolve(repoRoot, "client/dist")));
  app.get("*", (_req, res) => res.sendFile(path.resolve(repoRoot, "client/dist/index.html")));
  const httpServer = http.createServer(app);
  const gameServer = new Server({ transport: new WebSocketTransport({ server: httpServer }) });
  defineRooms(gameServer);
  try {
    PORT = await listenWithRetry(httpServer, PORT, {
      explicit: false,
      pick: () => 40000 + Math.floor(Math.random() * 2000),
    });
  } catch (err) {
    await removeTmpDirs(dataDir, chromeDir);
    throw err;
  }
  out(`- Server E2E: http://127.0.0.1:${PORT} (dữ liệu tạm ${dataDir})`);

  let chrome: ChildProcess | null = null;
  let tab: Tab | null = null;
  let failed: string | null = null;
  const ok = (m: string) => out(`  ✓ ${m}`);
  const must = (cond: boolean, msg: string) => {
    if (!cond) throw new Error(msg);
  };
  const NAME_A = "Ngoai Hinh Lop A";
  const NAME_B = "Ngoai Hinh Lop B";
  const NAME_2 = "Ngoai Hinh Lop C";
  const NAME_GOC = "Ngoai Hinh Lop D";
  const secretOf = (n: string) => `e2e_secret_${n.replace(/ /g, "_")}_1111111`;

  try {
    const now = new Date().toISOString();
    for (const n of [NAME_A, NAME_B, NAME_2, NAME_GOC])
      await savePlayer({
        name: n,
        secretHash: hashSecret(secretOf(n)),
        realm: 1,
        tier: 0,
        exp: 0,
        coin: 0,
        mapId: DEFAULT_MAP_ID,
        createdAt: now,
        updatedAt: now,
      } as never);

    const launched = await launchChrome({ cdpPort: CDP, userDataDir: chromeDir, log: out });
    chrome = launched.chrome;
    tab = await Tab.open("T", launched.webSocketDebuggerUrl);
    const T = tab;
    const ev = (e: string) => T.ev(e);
    await T.send("Emulation.setDeviceMetricsOverride", {
      width: 960,
      height: 600,
      deviceScaleFactor: 1,
      mobile: false,
    });
    // Bản dựng có service worker (`sw.js`): nó có thể phục vụ ảnh từ kho của nó mà máy chủ thử KHÔNG thấy, làm ca "cờ tắt không tải gì từ /assets/avatar/" mù. Bỏ qua service worker.
    await T.send("Network.enable");
    await T.send("Network.setBypassServiceWorker", { bypass: true });
    const SLOW_MS = slowFrameMs();
    if (SLOW_MS) out(`- Giả lập khung chậm: ${SLOW_MS} ms mỗi khung`);

    /** Vào game bằng form thật với `name`; `flag` là chuỗi truy vấn thêm (vd `avatar=lop`). */
    let preload: string | undefined;
    const login = async (name: string, flag: string) => {
      if (preload)
        await T.send("Page.removeScriptToEvaluateOnNewDocument", { identifier: preload });
      const r = await T.send("Page.addScriptToEvaluateOnNewDocument", {
        source: `localStorage.setItem("tg_newbie_guide_dismissed","1"); localStorage.setItem("tg_quality","high"); localStorage.setItem("tien-gioi:name", ${JSON.stringify(name)}); localStorage.setItem("tien-gioi:secret", ${JSON.stringify(secretOf(name))}); ${slowFrameSource(SLOW_MS)}`,
      });
      preload = r.result.identifier as string;
      await T.send("Page.navigate", {
        url: `http://127.0.0.1:${PORT}/?debug=1${flag ? "&" + flag : ""}`,
      });
      await T.waitFor(
        `typeof window.__switchAuthView === 'function' && !!document.getElementById('login-form')`,
        "form đăng nhập",
      );
      await ev(
        `const inp = document.getElementById('login-name'); if (inp) inp.value = ${JSON.stringify(name)}; document.getElementById('login-form').requestSubmit(); 1`,
      );
      await T.waitFor(
        `!document.getElementById('ui')?.hidden && !!window.__scene?.room && !!window.__scene.players.get(window.__scene.room.sessionId)`,
        "vào game thành công",
        20000,
      );
    };
    /** Ảnh chụp thực thể của MÌNH hoặc của `sid`. */
    const ent = (sid?: string) =>
      `(() => { const sc = window.__scene; const e = sc.players.get(${sid ? JSON.stringify(sid) : "sc.room.sessionId"}); if (!e) return null;
        return { shown: e.avatarShown === true, look: e.avatarLook ?? null, anim: e.sprite.anims.currentAnim?.key ?? "", tex: e.sprite.texture.key, flipX: e.sprite.flipX,
          y: e.sprite.y, baseY: e.spriteBaseY, extraH: e.bodyExtraH ?? 0, labelY: e.label ? e.label.y : null, w: e.sprite.width, h: e.sprite.height }; })()`;
    const whenEnt = (cond: string, label: string, ms = 15000, sid?: string) =>
      T.waitFor(`(() => { const s = ${ent(sid)}; return !!s && (${cond}); })()`, label, ms);
    const key = async (type: "keyDown" | "keyUp", k: string, code: string, vk: number) =>
      T.send("Input.dispatchKeyEvent", {
        type,
        key: k,
        code,
        windowsVirtualKeyCode: vk,
        nativeVirtualKeyCode: vk,
      });
    const screenshot = async (name: string) => {
      await T.shot(name);
    };
    /** Chờ `n` KHUNG ĐÃ VẼ trong trang (một lượt chạy trong trang): cửa sổ "không có gì xảy ra" đo theo khung, không theo giờ tường (khung chậm thì cửa sổ dài ra theo). */
    const frames = (n: number) =>
      ev(
        `new Promise((res) => { let k = 0; const f = () => (++k >= ${n} ? res(k) : requestAnimationFrame(f)); requestAnimationFrame(f); })`,
      );
    /** Chờ điều kiện PHÍA MÁY CHỦ thử (không phải trang): thăm dò mỗi 50 ms tới hạn `ms`, hết hạn thì ném lỗi có nhãn. */
    const until = async (cond: () => boolean, label: string, ms = 5000) => {
      for (const t0 = Date.now(); !cond();) {
        if (Date.now() - t0 > ms) throw new Error(`Hết thời gian chờ (${ms}ms): ${label}`);
        await sleep(50);
      }
    };

    // ============ A. Cờ BẬT ============
    out("A. Cờ ?avatar=lop BẬT");
    await login(NAME_A, "avatar=lop&avatar8=0");
    await T.waitFor(`!!window.__scene.avatar`, "hệ ngoại hình được dựng khi cờ bật");
    ok("cờ bật: cảnh dựng hệ ngoại hình");
    // Đếm lời gọi `texSubImage2D` của ngữ cảnh GL (tải TỪNG HÌNH CHỮ NHẬT của hàng vừa ghép, #2004) và `texImage2D` (cả trang): ca đọc ngược GPU bên dưới cần biết đường tải từng phần ĐÃ chạy thật
    await ev(
      `(() => { const gl = window.__scene.game.renderer.gl; window.__glUp = { sub: 0, full: 0 }; const sub = gl.texSubImage2D.bind(gl); gl.texSubImage2D = (...a) => { window.__glUp.sub++; return sub(...a); }; const full = gl.texImage2D.bind(gl); gl.texImage2D = (...a) => { window.__glUp.full++; return full(...a); }; return 1; })()`,
    );
    await whenEnt(
      `s.shown`,
      "người chơi hiện bằng hàng ghép (bảng neo + ảnh lớp đã tải, hàng đã ghép và tải lên)",
    );
    let s = (await ev(ent())) as {
      shown: boolean;
      anim: string;
      tex: string;
      baseY: number;
      extraH: number;
      labelY: number;
      y: number;
      w: number;
      h: number;
      look: string;
      flipX: boolean;
    };
    must(s.tex.startsWith("avatar-page-"), `texture là trang ghép (${s.tex})`);
    must(
      s.anim.startsWith("av|") && s.anim.endsWith("|idle-down"),
      `hoạt ảnh đứng yên theo lớp (${s.anim})`,
    );
    must(s.w === 40 && s.h === 52, `khung 40x52 (${s.w}x${s.h})`);
    ok(`hiện bằng hàng ghép: ${s.tex}, ${s.anim.split("|").pop()}`);
    const off = (await ev(`window.__scene.avatar.offsets()`)) as {
      baseY: number;
      extraH: number;
      labelY: number;
    } | null;
    must(!!off, "đã có độ lệch từ bảng neo");
    must(
      s.baseY === off!.baseY && s.extraH === off!.extraH,
      "độ lệch sprite / thanh máu lấy từ bảng neo",
    );
    must(
      Math.abs(s.y - off!.baseY) < 0.01,
      `đứng yên: sprite.y = baseY (${s.y} vs ${off!.baseY}), chân chạm mặt đất`,
    );
    must(
      s.labelY === off!.labelY && off!.labelY < -54,
      `nhãn tên dời lên theo phần cao thêm (${s.labelY})`,
    );
    ok(`chân khớp mặt đất, nhãn dời lên ${s.labelY}`);
    await screenshot("A-idle");

    await key("keyDown", "ArrowLeft", "ArrowLeft", 37);
    try {
      await whenEnt(`s.anim.endsWith("|walk-right") && s.flipX`, "đi trái = LẬT hàng walk-right");
    } finally {
      await key("keyUp", "ArrowLeft", "ArrowLeft", 37);
    }
    ok("đi trái: hàng `walk-right` + lật ngang");
    await screenshot("A-trai");
    await whenEnt(
      `s.anim.endsWith("|idle-right") || s.anim.endsWith("|idle-down")`,
      "dừng thì về đứng yên",
      8000,
    );
    await key("keyDown", "ArrowRight", "ArrowRight", 39);
    try {
      await whenEnt(`s.anim.endsWith("|walk-right") && !s.flipX`, "đi phải KHÔNG lật");
    } finally {
      await key("keyUp", "ArrowRight", "ArrowRight", 39);
    }
    ok("đi phải: hàng `walk-right`, không lật");
    await whenEnt(`s.anim.includes("|idle-")`, "dừng thì về đứng yên", 8000);
    // GPU == canvas (#2004): đọc ngược MỌI trang `avatar-page-*` từ texture GPU (framebuffer + `readPixels`) và so với bản canvas (`getImageData`, nhân alpha). Tải từng hình chữ nhật mà
    // sai chỗ / sai cỡ / sai nhân alpha / bỏ sót hàng thì có điểm lệch; chỉ so khi không còn trang chờ tải (hàng ghép xong đã lên GPU).
    const gpuCheck = `(() => { const sc = window.__scene, av = sc.avatar; if (!av || av.controller.surface.pendingPages > 0) return { settled: false };
      const gl = sc.game.renderer.gl, prevFb = gl.getParameter(gl.FRAMEBUFFER_BINDING), prevTex = gl.getParameter(gl.TEXTURE_BINDING_2D);
      const res = { settled: true, pages: 0, solid: 0, bad: 0, first: null, sub: window.__glUp.sub, full: window.__glUp.full };
      for (const k of sc.textures.getTextureKeys().filter((k) => k.startsWith("avatar-page-"))) {
        const src = sc.textures.get(k).source[0], W = src.width, H = src.height, fb = gl.createFramebuffer();
        gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, src.glTexture.webGLTexture, 0);
        if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) { res.bad = -1; res.first = "framebuffer không đủ: " + k; gl.bindFramebuffer(gl.FRAMEBUFFER, prevFb); gl.deleteFramebuffer(fb); return res; }
        const gpu = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, gpu);
        gl.bindFramebuffer(gl.FRAMEBUFFER, prevFb); gl.deleteFramebuffer(fb);
        const cpu = src.image.getContext("2d").getImageData(0, 0, W, H).data; res.pages++;
        for (let i = 0; i < gpu.length; i += 4) {
          const a = cpu[i + 3]; if (a) res.solid++;
          // GPU giữ dạng đã nhân alpha: đặc thì khớp đúng từng byte, trong suốt hẳn thì rgb = 0, nửa trong suốt cho sai số 2
          const tol = a === 255 || a === 0 ? 0 : 2; let diff = Math.abs(gpu[i + 3] - a);
          for (let c = 0; c < 3; c++) diff = Math.max(diff, Math.abs(gpu[i + c] - Math.round(cpu[i + c] * a / 255)));
          if (diff > tol) { res.bad++; if (!res.first) res.first = k + " @" + ((i / 4) % W) + "," + Math.floor(i / 4 / W) + " gpu=" + [...gpu.subarray(i, i + 4)] + " cpu=" + [...cpu.subarray(i, i + 4)]; }
        }
      }
      gl.bindTexture(gl.TEXTURE_2D, prevTex); return res; })()`;
    let gpu: {
      settled: boolean;
      pages?: number;
      solid?: number;
      bad?: number;
      first?: string | null;
      sub?: number;
      full?: number;
    } = { settled: false };
    // chờ ĐIỀU KIỆN (không `sleep` cố định): không còn trang chờ tải; hàng mới ghép chen vào giữa lệnh chờ và lệnh đọc thì ca đọc trả `settled: false` và chờ lại
    for (let i = 0; i < 20 && !gpu.settled; i++) {
      await T.waitFor(
        `!!window.__scene.avatar && window.__scene.avatar.controller.surface.pendingPages === 0`,
        "không còn trang ghép chờ tải lên GPU",
      );
      gpu = (await ev(gpuCheck)) as typeof gpu;
    }
    must(gpu.settled, "mọi trang ghép đã tải lên GPU (không còn trang chờ)");
    must(
      (gpu.pages ?? 0) >= 1 && (gpu.solid ?? 0) > 500,
      `có trang ghép với điểm ảnh đặc để so (${gpu.pages} trang, ${gpu.solid} điểm)`,
    );
    must(
      gpu.bad === 0,
      `texture GPU khớp từng điểm ảnh với canvas trang (${gpu.bad} điểm lệch; đầu tiên: ${gpu.first})`,
    );
    must(
      (gpu.sub ?? 0) >= 1,
      `đường tải từng hình chữ nhật (texSubImage2D) đã chạy thật (${gpu.sub} lần; tải cả trang ${gpu.full} lần)`,
    );
    ok(
      `GPU == canvas: ${gpu.pages} trang, ${gpu.solid} điểm đặc, ${gpu.sub} lần tải từng hình chữ nhật`,
    );
    // Lấy mẫu MỖI KHUNG (trong trang, sau bước cập nhật của Phaser) từ trước đòn đánh ĐẦU TIÊN: hàng `slash` chưa ghép ở khung đó (bước `keep`), người chơi KHÔNG được nhảy về
    // bản dựng sẵn giữa đòn (thiết kế mục 7); đột biến `keep` -> `fallback` làm một khung có `me-slash-*` trong atlas.
    await ev(
      `(() => { const sc = window.__scene; window.__shownLog = []; const tick = () => { const e = sc.players.get(sc.room.sessionId); window.__shownLog.push({ ok: !!e && e.avatarShown === true && e.sprite.texture.key.startsWith("avatar-page-"), anim: e ? (e.sprite.anims.currentAnim?.key ?? "").split("|").pop() : "", tex: e ? e.sprite.texture.key : "", shown: e ? e.avatarShown : null, st: e ? e.playerAnimState : null, fxv: !!(e && e.fxTrail && e.fxTrail.visible), fxf: e && e.fxTrail ? e.fxTrail.frame.name : "", fxflip: e && e.fxTrail ? e.fxTrail.flipX : null, flip: e ? e.sprite.flipX : null }); window.__shownRaf = requestAnimationFrame(tick); }; tick(); return 1; })()`,
    );
    // Tờ vệt của đòn đánh thường được tải SẴN lúc dựng hệ (hai tệp nhỏ): chờ nạp xong để đòn đầu tiên đã có vệt (ca vệt bên dưới không phụ thuộc tốc độ mạng của runner)
    await T.waitFor(
      `!!window.__scene.fxStore && window.__scene.fxStore.slots.get("slash")?.state === "ready"`, // KHÔNG gọi `get` (sẽ tự kích hoạt tải): chỉ đúng nếu cảnh đã TẢI SẴN lúc dựng
      "tờ vệt slash đã nạp",
      20000,
    );
    ok("tờ vệt `slash` tải sẵn (json + png) và đọc được");
    // Bấm J như người chơi (phím CDP thật) và GIỮ tới khi bộ lấy mẫu từng khung TRONG TRANG (cộng dồn, nên thấy đòn dù lệnh CDP đến muộn khi máy tải cao) thấy hàng `slash-*`, rồi thả;
    // hết hạn (2,5 s) mà chưa thấy thì thả và bấm lại, tối đa 10 lần. Không `sleep` cố định: khung chậm thì chờ lâu hơn chứ không bấm hụt / thả sớm (#2115, AGENTS.md bài học (1)-(2)).
    let slashed = false;
    for (let i = 0; i < 10 && !slashed; i++) {
      await key("keyDown", "j", "KeyJ", 74);
      try {
        await T.waitFor(
          `window.__shownLog.some((x) => x.anim.startsWith("slash-"))`,
          "thấy hàng slash",
          2500,
        );
        slashed = true;
        await screenshot("A-chem"); // phím J còn giữ: cung chém cũ (`fxSlash`) + vệt bám neo cùng hiện (chỉ khi đặt `E2E_SHOTS`; quyết định "vẽ hai lần" của #2365)
      } catch {
        /* chưa thấy đòn: thả phím rồi bấm lại */
      } finally {
        await key("keyUp", "j", "KeyJ", 74);
      }
    }
    must(slashed, "đánh phát hàng slash");
    ok("đánh: hàng `slash-*`");
    // Vệt chém chỉ có ở các khung 2-4 của hàng (khung 0-1 trống) tức từ ~100 ms sau lúc bắt đầu đòn, mà trạng thái `slash` chỉ giữ SLASH_MS = 220 ms: ở khung chậm của runner
    // (SwiftShader, một lõi) bộ lấy mẫu mỗi khung chỉ trúng khung 0. Nên KÉO DÀI trạng thái đánh (đặt lại `slashUntil` mỗi 50 ms trong trang) để hàng `slash` chạy hết 5 khung,
    // rồi thả: kết quả không phụ thuộc tốc độ khung (đòn thật ở 60 fps đã kiểm bằng tay / ảnh).
    const holdSlash = async (cond: string, label: string) => {
      await ev(
        `(() => { const sc = window.__scene; const e = sc.players.get(sc.room.sessionId); window.__holdSlash = setInterval(() => { e.slashUntil = sc.time.now + 600; }, 50); return 1; })()`,
      );
      try {
        await T.waitFor(cond, label, 30000);
      } finally {
        await ev(
          `(() => { clearInterval(window.__holdSlash); const sc = window.__scene; sc.players.get(sc.room.sessionId).slashUntil = 0; return 1; })()`,
        );
      }
    };
    // quay sang PHẢI (phím thật) trước: đòn thường tự nhắm nên hướng nhìn sau các lần bấm J không chắc là phải
    await key("keyDown", "ArrowRight", "ArrowRight", 39);
    try {
      await whenEnt(`!s.flipX && s.anim.includes("|walk-right")`, "quay sang phải (không lật)");
    } finally {
      await key("keyUp", "ArrowRight", "ArrowRight", 39);
    }
    await holdSlash(
      `window.__shownLog.some((x) => x.fxv && x.flip === false) && new Set(window.__shownLog.filter((x) => x.fxv).map((x) => x.fxf)).size >= 2`,
      "thấy vệt chém quay phải, ở ít nhất hai khung khác nhau",
    );
    // quay sang TRÁI (phím thật) rồi kéo dài đòn lần nữa: hướng `left` dùng hàng `right` LẬT ngang, vệt phải lật theo thân
    await key("keyDown", "ArrowLeft", "ArrowLeft", 37);
    try {
      await whenEnt(`s.flipX`, "quay sang trái (lật)");
    } finally {
      await key("keyUp", "ArrowLeft", "ArrowLeft", 37);
    }
    await holdSlash(
      `window.__shownLog.some((x) => x.fxv && x.flip === true)`,
      "thấy vệt chém khi quay trái",
    );
    await whenEnt(
      `s.anim.includes("|idle-") && s.shown`,
      "xong đòn về đứng yên (vẫn hình ghép)",
      8000,
    );
    ok("hết đòn: về `idle`, vẫn hiện bằng hình ghép");
    const shownLog = (await ev(
      `(() => { cancelAnimationFrame(window.__shownRaf); return window.__shownLog; })()`,
    )) as {
      ok: boolean;
      anim: string;
      tex: string;
      shown: boolean | null;
      st: string | null;
      fxv: boolean;
      fxf: string;
      fxflip: boolean | null;
      flip: boolean | null;
    }[];
    must(shownLog.length > 5, `đã lấy mẫu nhiều khung (${shownLog.length})`);
    must(
      shownLog.every((x) => x.ok),
      `đánh lần đầu: KHÔNG khung nào nhảy về bản dựng sẵn (${shownLog.filter((x) => !x.ok).length}/${shownLog.length} khung sai: ${JSON.stringify(shownLog.filter((x) => !x.ok).slice(0, 3))})`,
    );
    ok(`đòn đầu tiên (hàng chưa ghép): giữ hình ghép ở cả ${shownLog.length} khung lấy mẫu`);
    // Vệt chiêu bám neo (#2365 PR 3): hiện TRONG đòn (hàng `slash-*`) và CHỈ trong đòn; ô cắt khác nhau theo khung; ảnh vệt nằm trên thân (chỉ số con của `root`)
    const fxSamples = shownLog.filter((x) => x.fxv);
    must(
      fxSamples.some((x) => x.anim.startsWith("slash-")),
      `vệt chém HIỆN trong đòn (${fxSamples.length} khung lấy mẫu có vệt)`,
    );
    must(
      fxSamples.every((x) => x.anim.startsWith("slash-")),
      `vệt KHÔNG hiện ngoài đòn: mọi khung có vệt đều ở hàng slash (${JSON.stringify(fxSamples.filter((x) => !x.anim.startsWith("slash-")).slice(0, 3))})`,
    );
    must(
      fxSamples.every((x) => x.fxflip === x.flip),
      "vệt lật ngang ĐÚNG như thân ở mọi khung có vệt (hướng left = lật hàng right)",
    );
    must(
      fxSamples.some((x) => x.flip === true) && fxSamples.some((x) => x.flip === false),
      "đã kiểm vệt ở cả hướng trái (lật) lẫn phải (không lật)",
    );
    must(
      new Set(fxSamples.map((x) => x.fxf)).size >= 2,
      `vệt đổi ô cắt theo khung thân (${[...new Set(fxSamples.map((x) => x.fxf))].join(" ; ")})`,
    );
    const fxState = (await ev(
      `(() => { const sc = window.__scene; const e = sc.players.get(sc.room.sessionId); const i = e.root.getIndex(e.fxTrail); return { vis: e.fxTrail.visible, above: i === e.root.getIndex(e.sprite) + 1, tex: e.fxTrail.texture.key }; })()`,
    )) as { vis: boolean; above: boolean; tex: string };
    must(!fxState.vis, "hết đòn: vệt ẩn");
    must(fxState.above, "ảnh vệt nằm NGAY TRÊN thân trong `root`");
    must(
      fxState.tex === "avatar-fx-slash",
      `ảnh vệt dùng texture \`avatar-fx-slash\` (${fxState.tex})`,
    );
    must(fxHits >= 2, `đã tải tờ vệt từ /assets/avatar-fx/ (${fxHits} yêu cầu)`);
    ok("vệt chém: hiện đúng trong đòn, ẩn ngoài đòn, nằm trên thân, tải lười tờ slash");

    // Tư thế niệm chiêu + vệt nhuộm theo hệ (#2365 PR 4). Phát `fx cast` GIỐNG tin máy chủ vào ĐÚNG đường nhận tin của cảnh (`onFx` -> `castVisuals` -> `markCast`), mỗi tư thế một chiêu thật
    // (không chiêu vận: `castVisuals` chạy ngay), ưu tiên hệ KHÁC NHAU. Hoạt ảnh niệm chỉ ~333 ms nên (như `holdSlash`) giữ trạng thái niệm bằng cách đặt lại `cast.until` mỗi 50 ms trong
    // trang để hàng `cast_*` chạy đủ khung ở khung chậm; thả ra thì thân phải về `idle` và vệt phải tắt.
    const pickCastSkill = (pose: CastPose, usedEl: Set<string>): SkillDef => {
      const cand = LEARNABLE_SKILLS.filter(
        (d) => castPoseOf(d) === pose && d.windupMs === undefined && d.element !== "none",
      );
      const def = cand.find((d) => !usedEl.has(d.element)) ?? cand[0];
      if (!def) throw new Error(`không có chiêu nào cho tư thế ${pose}`);
      usedEl.add(def.element);
      return def;
    };
    const usedElements = new Set<string>();
    await ev(
      `(() => { const sc = window.__scene; window.__castLog = []; const tick = () => { const e = sc.players.get(sc.room.sessionId); window.__castLog.push({ anim: e ? (e.sprite.anims.currentAnim?.key ?? "").split("|").pop() : "", fxv: !!(e && e.fxTrail && e.fxTrail.visible), fxk: e && e.fxTrail ? e.fxTrail.texture.key : "", fxf: e && e.fxTrail ? e.fxTrail.frame.name : "", flip: e ? e.sprite.flipX : null, fxflip: e && e.fxTrail ? e.fxTrail.flipX : null }); window.__castRaf = requestAnimationFrame(tick); }; tick(); return 1; })()`,
    );
    for (const pose of CAST_POSES) {
      const state = castStateOf(pose);
      const def = pickCastSkill(pose, usedElements);
      await T.waitFor(
        `!!window.__scene.fxStore && window.__scene.fxStore.slots.get(${JSON.stringify(state)})?.state === "ready"`,
        `tờ vệt ${state} đã nạp (tải sẵn lúc dựng)`,
        20000,
      );
      await ev(`window.__castLog.length = 0; 1`);
      await ev(
        `(() => { const sc = window.__scene; const e = sc.players.get(sc.room.sessionId); sc.onFx({ kind: "cast", by: sc.room.sessionId, skill: ${JSON.stringify(def.id)}, x: e.root.x, y: e.root.y, angle: 0, range: ${def.range} }); window.__holdCast = setInterval(() => { if (e.cast) e.cast.until = sc.time.now + 600; }, 50); return 1; })()`,
      );
      try {
        await T.waitFor(
          `window.__castLog.some((x) => x.anim.startsWith(${JSON.stringify(state + "-")})) && window.__castLog.some((x) => x.fxv && x.anim.startsWith(${JSON.stringify(state + "-")}))`,
          `thân phát ${state} và vệt hiện trong tư thế đó`,
          30000,
        );
        await screenshot(`A-niem-${pose}`); // ảnh SAU (cờ bật): thân `cast_*` + vệt nhuộm theo hệ (chỉ khi đặt `E2E_SHOTS`)
      } finally {
        await ev(`(() => { clearInterval(window.__holdCast); return 1; })()`);
      }
      const log = (await ev(`window.__castLog`)) as {
        anim: string;
        fxv: boolean;
        fxk: string;
        fxf: string;
      }[];
      const vet = log.filter((x) => x.fxv && x.anim.startsWith(`${state}-`));
      must(vet.length > 0, `${state} (${def.id}, hệ ${def.element}): có khung vệt`);
      const want = `avatar-fx-${state}-${def.element}`;
      must(
        vet.every((x) => x.fxk === want),
        `${state}: vệt nhuộm theo hệ ${def.element}, texture ${want} (${[...new Set(vet.map((x) => x.fxk))].join(" ; ")})`,
      );
      must(
        log.filter((x) => x.fxv).every((x) => x.anim.startsWith(`${state}-`)),
        `${state}: vệt KHÔNG hiện ngoài tư thế niệm (${JSON.stringify(log.filter((x) => x.fxv && !x.anim.startsWith(`${state}-`)).slice(0, 2))})`,
      );
      // thả giữ: hết niệm thì thân về đứng yên và vệt tắt
      await whenEnt(
        `s.anim.includes("|idle-") && s.shown`,
        `${state}: xong niệm về đứng yên`,
        8000,
      );
      const after = (await ev(
        `(() => { const sc = window.__scene; const e = sc.players.get(sc.room.sessionId); return { vis: !!(e.fxTrail && e.fxTrail.visible), cast: !!e.cast && sc.time.now < e.cast.until }; })()`,
      )) as { vis: boolean; cast: boolean };
      must(
        !after.vis && !after.cast,
        `${state}: hết niệm thì vệt tắt và không còn trạng thái niệm`,
      );
      ok(`niệm ${pose}: thân ${state} + vệt nhuộm hệ ${def.element} (${def.id}), tắt khi xong`);
    }
    // mỗi tư thế đã dựng đúng một texture vệt nhuộm theo hệ (khoá `avatar-fx-cast_<tư thế>-<hệ>`)
    const castTex = (await ev(
      `window.__scene.textures.getTextureKeys().filter((k) => k.startsWith("avatar-fx-cast_"))`,
    )) as string[];
    must(
      castTex.length >= CAST_POSES.length,
      `đã dựng texture vệt nhuộm cho cả ${CAST_POSES.length} tư thế (${castTex.join(" ; ")})`,
    );
    ok(`vệt niệm chiêu: ${castTex.length} texture nhuộm theo hệ`);
    await ev(`(() => { cancelAnimationFrame(window.__castRaf); return 1; })()`);

    // người thứ hai (qua colyseus.js) mặc pháp bào khác: khoá ngoại hình KHÁC, cùng hiện bằng hàng ghép
    const roomId = (await ev(`window.__scene.room.roomId`)) as string;
    const world = (
      matchMaker.getLocalRoomById(roomId) as unknown as { world: import("../src/world.js").World }
    ).world;
    const sid1 = (await ev(`window.__scene.room.sessionId`)) as string;
    const me1 = world.state.players.get(sid1)!;
    const client2 = new Client(`ws://127.0.0.1:${PORT}`);
    const room2 = await client2.joinOrCreate("world", {
      name: NAME_2,
      secret: secretOf(NAME_2),
      v: PROTOCOL_VERSION,
    });
    try {
      await until(() => !!world.state.players.get(room2.sessionId), "người thứ hai vào phòng");
      const p2 = world.state.players.get(room2.sessionId);
      must(!!p2, "người thứ hai đã vào phòng");
      p2!.robe = "hac_ho_bao";
      p2!.x = me1.x + 60;
      p2!.y = me1.y + 10;
      syncPublicPos(p2!);
      await whenEnt(
        `s.shown && s.look !== ${JSON.stringify(s.look)}`,
        "người 2 hiện bằng hàng ghép với khoá ngoại hình KHÁC (áo khác)",
        15000,
        room2.sessionId,
      );
      ok("người khác: cũng hàng ghép, khoá ngoại hình khác (pháp bào khác màu)");
      await screenshot("A-hai-nguoi");
      // người 2 rời: thực thể bị gỡ và các hàng họ giữ được THẢ (rút khỏi bộ nhớ đệm khi cắt tỉa; hàng còn người giữ thì không bị rút)
      const look2 = ((await ev(ent(room2.sessionId))) as { look: string }).look;
      // giả lúc người 2 đang giữa đòn (đã được đếm vào `fxShown`): gỡ thực thể phải rút nó khỏi tập, không giữ tham chiếu tới thực thể đã huỷ (nit của A ở #2401)
      // (`hideFxTrail` bị chặn tới khi kiểm xong: nếu không, khung kế tiếp tự rút người 2 khỏi tập vì họ không đánh, và kiểm không còn đo ĐƯỜNG GỠ thực thể)
      await ev(
        `(() => { const sc = window.__scene; const e2 = sc.players.get(${JSON.stringify(room2.sessionId)}); window.__fxProbe = e2; sc.fxShown.add(e2); sc.hideFxTrail = () => {}; return sc.fxShown.has(e2); })()`,
      );
      room2.leave();
      await T.waitFor(
        `!window.__scene.players.has(${JSON.stringify(room2.sessionId)})`,
        "người 2 rời: thực thể bị gỡ",
      );
      must(
        (await ev(
          `(() => { const sc = window.__scene; const held = sc.fxShown.has(window.__fxProbe); delete sc.hideFxTrail; return held; })()`,
        )) === false,
        "người 2 rời: `fxShown` không còn giữ thực thể đã huỷ",
      );
      const evicted = (await ev(
        `(() => { const sc = window.__scene; return sc.avatar.controller.cache.trim(sc.time.now + 1e7, 1000).evicted.filter((k) => k.startsWith(${JSON.stringify(look2)})).length; })()`,
      )) as number;
      must(evicted > 0, "người 2 rời: hàng của họ được thả (cắt tỉa rút được)");
      ok(`người rời: thả ${evicted} hàng đã giữ`);
    } finally {
      try {
        room2.leave();
      } catch {
        /* đã rời */
      }
    }

    // đổi ngoại hình (chỉ đổi `look`, trang bị giữ nguyên): khoá ngoại hình đổi theo, người chơi VẪN hiện bằng hàng ghép (không rơi về bản dựng sẵn)
    const lookBefore = ((await ev(ent())) as { look: string }).look;
    const l = decodeLook(me1.look, "nam");
    me1.look = encodeLook({ ...l, dyeA: l.dyeA === 3 ? 4 : 3 });
    await whenEnt(
      `s.shown && s.look !== ${JSON.stringify(lookBefore)}`,
      "đổi nhuộm: khoá ngoại hình đổi, vẫn hàng ghép",
    );
    ok("chỉ đổi `look` (nhuộm A) cũng dựng lại ngoại hình, vẫn hiện bằng hàng ghép");

    // đổi y phục theo bậc áo bào (#2542), vũ khí trang bị và ngoại trang kiếm / áo choàng / tóc / mặt / hài (#2001): mỗi lần khoá ngoại hình đổi, người chơi VẪN hiện bằng hàng ghép, và client XIN
    // đúng tờ mới (tờ nào chưa từng được xin thì không thể hiện ra: kiểm bằng danh sách tệp mà máy chủ thử thấy)
    const doiVaCho = async (nhan: string, doi: () => void, tep: string[]) => {
      const truoc = ((await ev(ent())) as { look: string }).look;
      for (const f of tep) must(!avatarFiles.has(f), `${nhan}: tờ ${f} CHƯA bị xin trước khi đổi`);
      doi();
      await whenEnt(`s.look !== ${JSON.stringify(truoc)}`, `${nhan}: khoá ngoại hình đổi`);
      await until(
        () => tep.every((f) => avatarFiles.has(f)),
        `${nhan}: client xin ${tep.join(", ")}`,
        15000,
      );
      await whenEnt(
        `s.shown && s.tex.startsWith("avatar-page-")`,
        `${nhan}: dựng xong, hiện bằng hàng ghép`,
        20000,
      );
      ok(`${nhan}: xin ${tep.join(" + ")}, vẫn hiện bằng hàng ghép`);
    };
    // cả 12 pháp bào đã có tờ áo vẽ riêng được duyệt (`robe-items.json`, #2378) nên client xin tờ theo TÊN MÓN, không còn tờ theo bậc
    await doiVaCho("pháp bào -> áo theo tên món", () => (me1.robe = "suong_ho_bao"), [
      "outfit-suong_ho_bao-nam.png",
    ]);
    await doiVaCho("vũ khí han_vu_kiem -> kiếm theo trang bị", () => (me1.weapon = "han_vu_kiem"), [
      "weapon-han_vu_kiem.png",
    ]);
    await doiVaCho(
      "ngoại trang kiếm 4",
      () => {
        me1.look = encodeLook({ ...decodeLook(me1.look, "nam"), weaponSkin: 4 });
      },
      ["weapon-4.png"],
    );
    await doiVaCho(
      "áo choàng 2",
      () => {
        me1.look = encodeLook({ ...decodeLook(me1.look, "nam"), cloak: 2 });
      },
      ["cloak-2-nam.png"],
    );
    await doiVaCho(
      "tóc 3 + mặt 2 + hài 3",
      () => {
        me1.look = encodeLook({ ...decodeLook(me1.look, "nam"), hair: 3, face: 2, boots: 3 });
      },
      ["hair-3-back.png", "hair-3-front.png", "face-2.png", "boots-3-nam.png"],
    );

    // ba y phục NGOẠI TRANG trong gói (mã 3-5, #2001): mặc bộ nào thì nạp đúng tờ `outfit-<mã>-<giới>.png`, vẫn hiện bằng hàng ghép
    for (const outfit of [3, 4, 5]) {
      me1.look = encodeLook({ ...l, dyeA: 0, dyeB: 0, outfit });
      await whenEnt(
        `s.shown && s.look.includes("|outfit-${outfit}-nam.png|")`,
        `y phục ngoại trang mã ${outfit}: nạp đúng tờ, vẫn hàng ghép`,
      );
      await screenshot(`A-y-phuc-${outfit}`);
    }
    ok("ba y phục ngoại trang (mã 3-5) hiện bằng đúng tờ trong gói");
    // MŨ và PHỤ KIỆN (#2581, #2582): món nào có trong `COSMETICS` thì mặc vào phải nạp đúng tờ. `displayLook` đưa mã KHÔNG có trong bảng về 0, nên khi bảng chưa có món
    // của ô đó thì kiểm điều ngược lại: mã 1 bị bỏ qua, người vẫn hiện (đổi y phục cùng lúc để biết ngoại hình mới đã được đọc)
    for (const [slot, ten, outfitThu, fileOf] of [
      ["hat", "mũ", 3, (c: number) => `hat-${c}.png`],
      ["accessory", "phụ kiện", 4, (c: number) => `accessory-${c}-nam.png`],
    ] as const) {
      const codes = COSMETICS.filter((c) => c.slot === slot).map((c) => c.code);
      for (const code of codes) {
        me1.look = encodeLook({ ...l, dyeA: 0, dyeB: 0, [slot]: code });
        await whenEnt(
          `s.shown && s.look.includes("|${fileOf(code)}|")`,
          `${ten} mã ${code}: nạp đúng tờ, vẫn hàng ghép`,
        );
        await screenshot(`A-${slot}-${code}`);
      }
      if (codes.length === 0) {
        me1.look = encodeLook({ ...l, dyeA: 0, dyeB: 0, outfit: outfitThu, [slot]: 1 });
        await whenEnt(
          `s.shown && s.look.includes("|outfit-${outfitThu}-nam.png|") && !s.look.includes("|${slot}-")`,
          `${ten} chưa có trong bảng ngoại trang: bỏ qua, người vẫn hiện`,
        );
      }
      ok(
        codes.length > 0
          ? `${ten} (mã ${codes.join(", ")}) hiện bằng đúng tờ trong gói`
          : `chưa có ${ten} trong bảng ngoại trang: mã lạ bị bỏ qua`,
      );
    }

    // đả tọa (#2002): đứng yên + `meditating` công khai => thân `meditate` (hàng không hướng); tắt thì về `idle`. Máy chủ đặt cờ, client tự chọn hàng
    await ev(`window.__scene.room.send("meditate", { on: true }); 1`);
    await whenEnt(`s.shown && s.anim.includes("meditate")`, "đả tọa: hàng ghép `meditate`");
    ok("đả tọa: hiện bằng hàng ghép `meditate` (không rơi về bản dựng sẵn)");
    await ev(`window.__scene.room.send("meditate", { on: false }); 1`);
    await whenEnt(`s.shown && s.anim.includes("idle")`, "hết đả tọa: về `idle`");
    ok("hết đả tọa: về hàng `idle`");

    // gục: gói L0 có hình `die` (#2002) -> VẪN hiện bằng hàng ghép `die` (hàng không hướng); nhãn theo hình ghép như lúc sống
    // chờ hết hộ thể mạng / hồn lìa xác rồi ra đòn ĐỒNG BỘ, và KIỂM đòn được nhận (trước đây đòn bị nuốt thì chờ `me-die` tới hết hạn: đỏ muộn, chẩn đoán mù; #2360)
    await waitVulnerable(world, sid1);
    const hurt = hurtPlayer(world, sid1, me1, 1_000_000, { kind: "tho" });
    must(hurt === true, "đòn của quái được nhận (không bị hộ thể mạng / hồn lìa xác nuốt)");
    await whenEnt(`s.shown && s.anim.includes("die")`, "gục: hàng ghép `die`");
    s = (await ev(ent())) as typeof s;
    must(s.tex.startsWith("avatar-page-"), `texture là trang ghép (${s.tex})`);
    must(s.labelY === -65, `nhãn theo hình ghép như lúc sống (${s.labelY})`);
    ok("gục: hiện bằng hàng ghép `die`, nhãn -65");
    await screenshot("A-guc");
    must(avatarHits > 0, "đã tải ảnh lớp từ /assets/avatar/");
    must(T.errors.length === 0, `0 lỗi console ở phần A (${T.errors.join(" | ").slice(0, 300)})`);
    ok(`0 lỗi console; ${avatarHits} yêu cầu tới /assets/avatar/`);

    // ============ B. Cờ TẮT ============
    out("B. Cờ TẮT (?avatar=cu)");
    const hitsBefore = avatarHits;
    const fxBefore = fxHits;
    await login(NAME_B, "avatar=cu");
    // Cửa sổ "không có gì xảy ra" đo theo KHUNG (90 khung, ~1,5 s ở 60 fps; khung chậm thì dài ra): hệ ngoại hình mà dựng muộn / tải muộn vẫn bị bắt trước khi khẳng định
    await frames(90);
    // ảnh TRƯỚC (cờ tắt): cùng chiêu `hoa_van_kiem` (thrust / hoa) niệm bằng đường cũ, để so với `A-niem-thrust` (chỉ khi đặt `E2E_SHOTS`)
    await ev(
      `(() => { const sc = window.__scene; const e = sc.players.get(sc.room.sessionId); sc.onFx({ kind: "cast", by: sc.room.sessionId, skill: "hoa_van_kiem", x: e.root.x, y: e.root.y, angle: 0, range: 160 }); return 1; })()`,
    );
    await frames(4);
    await screenshot("B-niem-thrust");
    s = (await ev(ent())) as typeof s;
    must(
      (await ev(`window.__scene.avatar === undefined`)) === true,
      "cờ tắt: không dựng hệ ngoại hình",
    );
    must(
      !s.shown && s.tex === "atlas" && s.anim.startsWith("me-"),
      `vẫn hoạt ảnh cũ trong atlas (${s.tex}, ${s.anim})`,
    );
    must(s.baseY === -12 && s.labelY === -54, "độ lệch và nhãn như cũ");
    must(
      (await ev(
        `window.__scene.textures.getTextureKeys().filter((k) => k.startsWith("avatar-page-")).length`,
      )) === 0,
      "không có trang ghép nào",
    );
    must(
      (await ev(`window.__scene.fxStore === undefined`)) === true &&
        (await ev(
          `window.__scene.textures.getTextureKeys().filter((k) => k.startsWith("avatar-fx-")).length`,
        )) === 0,
      "cờ tắt: không dựng kho vệt, không có texture vệt",
    );
    must(
      fxHits === fxBefore,
      `cờ tắt: không tải gì từ /assets/avatar-fx/ (${fxHits - fxBefore} yêu cầu)`,
    );
    must(
      avatarHits === hitsBefore,
      `cờ tắt: không tải gì từ /assets/avatar/ (${avatarHits - hitsBefore} yêu cầu)`,
    );
    must(T.errors.length === 0, `0 lỗi console ở phần B (${T.errors.join(" | ").slice(0, 300)})`);
    ok("cờ tắt: đường cũ nguyên vẹn, không tải ảnh lớp, 0 lỗi console");

    // ============ C. Ngoại hình theo lớp BẬT, hiệu ứng cũ (`?fx=goc`, mục 94.4) ============
    out("C. ?avatar=lop&fx=goc");
    const fxBeforeGoc = fxHits;
    await login(NAME_GOC, "avatar=lop&avatar8=0&fx=goc");
    await whenEnt(`s.shown`, "fx=goc: người chơi vẫn hiện bằng hàng ghép");
    // ép một đòn chém (đúng đường `slashUntil` của cảnh), chờ tới khi thân phát hàng `slash` rồi mới kiểm là không có vệt
    await T.waitFor(
      `(() => { const sc = window.__scene; const e = sc.players.get(sc.room.sessionId); if (!e) return false; e.slashUntil = sc.time.now + 500; return (e.sprite.anims.currentAnim?.key ?? "").includes("|slash-"); })()`,
      "fx=goc: thân phát hàng `slash`",
    );
    await frames(10);
    must(
      (await ev(
        `(() => { const sc = window.__scene; const e = sc.players.get(sc.room.sessionId); return sc.fxStore === undefined && !e.fxTrail; })()`,
      )) === true,
      "fx=goc: không dựng kho vệt, không có ảnh vệt",
    );
    must(
      fxHits === fxBeforeGoc,
      `fx=goc: không tải gì từ /assets/avatar-fx/ (${fxHits - fxBeforeGoc})`,
    );
    must(T.errors.length === 0, `0 lỗi console ở phần C (${T.errors.join(" | ").slice(0, 300)})`);
    ok("fx=goc: thân theo lớp vẫn chạy, không vệt, không tải, 0 lỗi console");
  } catch (e) {
    failed = String((e as Error).stack ?? e);
    out(`LỖI: ${failed}`);
    if (tab) for (const l of tab.consoleTail.slice(-12)) out(`  | ${l}`);
    await tab?.shot("failure", { onFailure: true });
  } finally {
    tab?.close();
    killChrome(chrome);
    try {
      await gameServer.gracefullyShutdown(false);
    } catch {
      /* bỏ qua */
    }
    await new Promise<void>((r) => httpServer.close(() => r()));
    await removeTmpDirs(dataDir, chromeDir);
  }
  if (failed) process.exit(1);
  out("\n=== E2E NGOẠI HÌNH THEO LỚP ĐẠT ===");
  process.exit(0);
}
main();
