// E2E THẬT chuyển cảnh qua cổng truyền tống (M5.2, #329 + M5.3, #332): server Colyseus thật + Chrome headless + client đã build, vào game thật.
// Kiểm LUỒNG THẬT qua cổng (client `travelTo` của main.ts + màn chuyển cảnh + dựng lại bản đồ): đi bộ tới Bắc Môn Quan bằng
// joystick ảo (BFS trên ô), qua cổng sang Hắc Phong Cốc; màn chuyển cảnh THẬT SỰ chạy mống mắt (bán kính lỗ tròn ở giữa 0 và
// đầy), bản đồ đích có lớp trang trí / ánh sáng / sương, màn chuyển cảnh ẩn lại, 0 lỗi console.
// Chặng hai (M6, #408): nhân vật lưu sẵn cạnh Vọng Trạch Quan đi Hắc Phong Cốc -> Âm Sương Trạch -> Hắc Phong Cốc bằng cổng THẬT (vào nhầm
// phòng thì `wrong_map` đưa về đúng phòng): kiểu trang trí / ánh sáng / sương / dấu cổng / tên vùng của bản đồ thứ ba, 0 lỗi console.
// Chặng ba (M7.5, #506, M7.8 #509): nhân vật lưu sẵn cạnh Lăng Hàn Quan đi Âm Sương Trạch -> Hàn Vân Lĩnh -> Âm Sương Trạch bằng cổng THẬT: bản đồ thứ tư dựng đủ lớp
// (kiểu `han_van`), chỗ xuất hiện đúng cạnh Hồi Sương Quan (cổng nam, trong khu an toàn), quay về đúng cổng bắc Âm Sương.
// Chạy: `npm run build && npm run e2e:chuyen-canh -w server` (cần google-chrome).
import { spawnSync, execSync, type ChildProcess } from "node:child_process";
import { mkdtempSync } from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import { Server, matchMaker } from "colyseus";
import { WebSocketTransport } from "@colyseus/ws-transport";
import { Tab, sleep, listenWithRetry, removeTmpDirs, ensureClientDist } from "./e2e-kit";
import { launchChrome } from "./e2e-chrome";
import { freePort } from "../src/test-port.js";
import { getMap, DEFAULT_MAP_ID } from "@tien-gioi/shared";
import { ALL_ATLAS_PACKS, packsOfMap } from "../../client/src/gfx/atlas-overlay";

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, "../..");
const clientDist = path.resolve(repoRoot, "client/dist");
const pickPort = () => 38000 + Math.floor(Math.random() * 2000);
let PORT = pickPort();
const out = (m: string) => console.log(m);
// Hạn chờ và bán kính "tới sát tâm cổng" khi đi bộ (đổi bằng biến môi trường chỉ để THỬ ĐỘT BIẾN chứng minh chẩn đoán in ra; mặc định như cũ: 90 s, 40 px)
const WALK_WAIT_MS = Number(process.env.E2E_WALK_WAIT_MS) || 90000;
const WALK_NEAR_PX = Number(process.env.E2E_WALK_NEAR_PX ?? 40);

async function main() {
  // Cổng do hệ điều hành cấp (không `Math.random`): cổng CDP trùng Chrome của dev khác thì ta điều khiển nhầm trình duyệt của họ (nit của A ở #549)
  const CDP = await freePort();
  PORT = await freePort();
  out("=== E2E THẬT chuyển cảnh qua cổng: server Colyseus thật + Chrome headless ===");
  ensureClientDist(repoRoot);
  const dataDir = mkdtempSync(path.join(os.tmpdir(), "tien-gioi-e2e-chuyen-canh-data-"));
  const chromeDir = mkdtempSync(path.join(os.tmpdir(), "tien-gioi-e2e-chuyen-canh-chrome-"));
  process.env.DATA_DIR = dataDir;
  const { defineRooms } = await import("../src/rooms/WorldRoom.js");
  const { savePlayer, hashSecret } = await import("../src/store.js");

  const app = express();
  app.get("/health", (_req, res) => res.json({ ok: true }));
  app.use(express.static(clientDist));
  app.get("*", (_req, res) => res.sendFile(path.join(clientDist, "index.html")));
  const httpServer = http.createServer(app);
  const gameServer = new Server({ transport: new WebSocketTransport({ server: httpServer }) });
  defineRooms(gameServer);
  // Lỗi listen (cổng bận) phải thành lỗi THẬT (e2e-kit.listenWithRetry): `new Promise((r) => server.listen(PORT, r))` không bao giờ resolve khi cổng bận
  // nên script thoát mã 0 không in gì (false green) và sót thư mục tạm. Cổng ngẫu nhiên bận thì thử cổng khác.
  try {
    PORT = await listenWithRetry(httpServer, PORT, { explicit: false, pick: pickPort });
  } catch (err) {
    await removeTmpDirs(dataDir, chromeDir);
    throw err;
  }

  let chrome: ChildProcess | null = null;
  let tab: Tab | null = null;
  let failed: string | null = null;
  const ok = (m: string) => out(`  ✓ ${m}`);
  const must = (cond: boolean, msg: string) => {
    if (!cond) throw new Error(msg);
  };

  try {
    const launched = await launchChrome({
      cdpPort: CDP,
      userDataDir: chromeDir,
      log: out,
    });
    chrome = launched.chrome;
    tab = await Tab.open("A", launched.webSocketDebuggerUrl);
    const T = tab;

    let currentName = "Chuyen Canh Cong";
    let currentSecret = "e2e_secret_cc_1111111111111";
    let scriptId: string | null = null;
    const setStorage = async (extra: string) => {
      if (scriptId)
        await T.send("Page.removeScriptToEvaluateOnNewDocument", { identifier: scriptId });
      const r = await T.send("Page.addScriptToEvaluateOnNewDocument", {
        source:
          `localStorage.setItem("tg_newbie_guide_dismissed", "1"); localStorage.setItem("tien-gioi:name", ${JSON.stringify(currentName)});` +
          ` localStorage.setItem("tien-gioi:secret", ${JSON.stringify(currentSecret)}); ${extra}`,
      });
      scriptId = String(r.result?.identifier ?? "");
    };
    const login = async (url: string) => {
      await T.send("Page.navigate", { url });
      await T.waitFor(
        `typeof window.__switchAuthView === 'function' && !!document.getElementById('login-form')`,
        "form đăng nhập",
      );
      await T.ev(
        `const inp = document.getElementById('login-name'); if (inp) inp.value = ${JSON.stringify(currentName)}; document.getElementById('login-form').requestSubmit(); 1`,
      );
      try {
        await T.waitFor(
          `!document.getElementById('ui')?.hidden && !!window.__scene?.room && !!document.getElementById('hud-name')?.textContent`,
          "vào game thành công",
        );
      } catch (err) {
        // Chẩn đoán: lỗi hiện trên màn đăng nhập + lỗi console (vd. wrong_map không được xử lý, mã bí mật sai)
        const info = await ev(
          `JSON.stringify({ err: document.getElementById('login-error')?.textContent || document.querySelector('.auth-error, #auth-msg, .login-msg')?.textContent || '', ui: !document.getElementById('ui')?.hidden, room: !!window.__scene?.room, url: location.href })`,
        );
        out(
          `  (chẩn đoán đăng nhập: ${info}; console: ${T.errors.slice(0, 6).join(" | ")}; trang: ${String(await ev(`document.body.innerText.slice(0, 300)`)).replace(/\s+/g, " ")})`,
        );
        throw err;
      }
    };
    // E2E_VISUAL=1: chạy cùng hành trình nhưng bật LỚP HÌNH Tiled (?visual=1; ?debug mặc định tắt) và kiểm lớp hình thay cho lớp trang trí cũ (S3b, #1206)
    const VISUAL = process.env.E2E_VISUAL !== "0";
    const url = `http://127.0.0.1:${PORT}/?debug=1${VISUAL ? "&visual=1" : ""}`;
    const ev = (expr: string) => T.ev(expr) as Promise<any>;

    // Lưu sẵn nhân vật 1 cạnh Bắc Môn Quan (như chặng 2 cạnh Vọng Trạch Quan và chặng 3 cạnh Lăng Hàn Quan)
    // để đi bộ tới cổng chỉ mất vài ô bằng joystick ảo, tránh lội bộ 80 ô từ giữa trấn Lạc Hà gây quá hạn 90s khi FPS thấp trên CI runner
    const lhBac = getMap(DEFAULT_MAP_ID)!.portals.find((p) => p.id === "lac_ha_bac")!;
    await savePlayer({
      name: currentName,
      secretHash: hashSecret(currentSecret),
      realm: 2,
      tier: 0,
      exp: 0,
      mapId: DEFAULT_MAP_ID,
      x: lhBac.spawn.x,
      y: lhBac.spawn.y,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    await setStorage("");
    await login(url);
    // Chrome headless không GPU tự rơi vào bậc Thấp (không sương, không ánh sáng): ép bậc Cao để các lớp M5.3 ở bản đồ đích thật sự có mặt
    await ev(
      `(() => { const s = document.getElementById('set-quality'); s.value = 'high'; s.dispatchEvent(new Event('change')); })(); 1`,
    );

    // Chẩn đoán khi đi bộ tới cổng hết giờ: vị trí đoán trước (client) VÀ vị trí thật trong World của phòng (cùng tiến trình), toạ độ cổng, cờ `nearPortal`,
    // joystick / bộ hẹn giờ đi bộ, khung hình / giây, tải máy + số Chrome đang chạy, lỗi console. Mỗi phần tự bắt lỗi để chẩn đoán không bao giờ che lỗi gốc.
    const walkDiag = async (id: string): Promise<string> => {
      const d: Record<string, unknown> = {};
      try {
        const page =
          await ev(`(() => { const s = window.__scene, J = window.__joystick, m = s.map, p = m.portals.find((q) => q.id === ${JSON.stringify(id)});
          return JSON.stringify({ sid: s.room.sessionId, roomId: s.room.roomId, map: m.def.id, pred: [Math.round(s.predX), Math.round(s.predY)],
            portal: p ? [Math.round(p.x), Math.round(p.y), p.r] : null, dist: p ? Math.round(Math.hypot(s.predX - p.x, s.predY - p.y)) : null,
            nearPortal: !!s.nearPortal, joy: J ? [J.x, J.y, J.active] : null, walkLen: window.__walkLen ?? null, walkErr: window.__walkErr ?? null,
            timer: !!window.__walkTimer, fps: Math.round(s.game?.loop?.actualFps ?? -1) }); })()`);
        Object.assign(d, JSON.parse(String(page)));
      } catch (e) {
        d.pageErr = String(e).slice(0, 120);
      }
      try {
        const room = matchMaker.getLocalRoomById(String(d.roomId)) as any;
        const me = room?.world?.state?.players?.get(String(d.sid));
        d.server = me
          ? {
              map: room.world.map?.def?.id,
              x: Math.round(me.x),
              y: Math.round(me.y),
              hp: me.hp,
              dead: me.dead,
            }
          : null;
      } catch (e) {
        d.serverErr = String(e).slice(0, 120);
      }
      // Máy chủ: tải 1 phút / số nhân, số trình duyệt Chrome ĐANG chạy (tiến trình chính có `--remote-debugging-port` và không có `--type=`; tiến trình con của Chrome cũng mang cờ cổng nên phải loại: > 1 nghĩa là còn sót Chrome của kịch bản trước hoặc của dev khác), 3 tiến trình ngốn CPU nhất
      try {
        const sh = (cmd: string, args: string[]) =>
          spawnSync(cmd, args, { encoding: "utf8", timeout: 3000 }).stdout?.trim() ?? "";
        d.host = {
          load1: Number(os.loadavg()[0].toFixed(1)),
          cpus: os.cpus().length,
          chromes: sh("ps", ["-eo", "args", "--no-headers"])
            .split("\n")
            .filter((l) => l.includes("--remote-debugging-port") && !l.includes("--type=")).length,
          topCpu: sh("ps", ["-eo", "pcpu,comm", "--sort=-pcpu", "--no-headers"])
            .split("\n")
            .slice(0, 3)
            .map((l) => l.trim().replace(/\s+/, " ")),
        };
      } catch (e) {
        d.hostErr = String(e).slice(0, 120);
      }
      d.console = T.errors.slice(0, 4);
      delete d.sid;
      delete d.roomId;
      return JSON.stringify(d);
    };

    // QUỸ ĐẠO khi đi bộ (E2E đêm 23/11, run 45134303573: `walkDiag` cho thấy nhân vật đứng yên ở (2020, 2830), cách cổng am_suong_nam ~640 px và cách điểm xuất hiện (1984, 3344)
    // ~510 px về phía bắc, FPS 4, Chrome ăn ~360% CPU, hai lần thử cùng một chỗ: một dòng cuối không nói được nó ĐI ĐẾN đó thế nào). Mỗi giây ghi vị trí đoán trước (client),
    // vị trí thật (World), khí huyết / chết, joystick, FPS; kèm sự kiện kiểm toán của phòng (tha chết, dời chỗ, ...). Chỉ in khi hết giờ; không đổi hành vi.
    const startTrace = async () => {
      const rows: string[] = [];
      const t0 = Date.now();
      const rel = () => `+${((Date.now() - t0) / 1000).toFixed(1)}s`;
      let world: any = null;
      let origAudit: any = null;
      let busy = false;
      const tick = async () => {
        if (busy) return;
        busy = true;
        try {
          const page = JSON.parse(
            String(
              await ev(`(() => { const s = window.__scene, J = window.__joystick;
                return JSON.stringify({ sid: s.room.sessionId, roomId: s.room.roomId, p: [Math.round(s.predX), Math.round(s.predY)],
                  j: J ? [Math.round(J.x * 100) / 100, Math.round(J.y * 100) / 100, J.active] : null, fps: Math.round(s.game?.loop?.actualFps ?? -1) }); })()`),
            ),
          );
          const room = matchMaker.getLocalRoomById(String(page.roomId)) as any;
          if (room?.world && room.world !== world) {
            world = room.world;
            origAudit = world.audit;
            world.audit = (evName: string, fields: unknown) => {
              rows.push(`${rel()} [kiểm toán] ${evName} ${JSON.stringify(fields).slice(0, 160)}`);
              origAudit?.(evName, fields);
            };
          }
          const me = room?.world?.state?.players?.get(String(page.sid));
          rows.push(
            `${rel()} khách=${page.p} máy chủ=${me ? `${Math.round(me.x)},${Math.round(me.y)}` : "?"} hp=${me ? Math.round(me.hp) : "?"}${me?.dead ? " CHẾT" : ""} joy=${JSON.stringify(page.j)} fps=${page.fps}`,
          );
          if (rows.length > 200) rows.splice(30, 1); // giữ 30 mẫu ĐẦU (nhân vật rời điểm xuất hiện thế nào) + mẫu mới nhất
        } catch {
          /* trang đang chuyển cảnh: bỏ mẫu này */
        } finally {
          busy = false;
        }
      };
      const timer = setInterval(() => void tick(), 1000);
      return {
        dump: () =>
          (rows.length > 45
            ? [
                ...rows.slice(0, 30),
                `... (${rows.length - 40} mẫu giữa bị lược)`,
                ...rows.slice(-10),
              ]
            : rows
          ).join("\n    "),
        stop: () => {
          clearInterval(timer);
          // trả `audit` của phòng về nguyên bản (chỉ khi chưa ai đổi sau ta)
          if (world) world.audit = origAudit;
        },
      };
    };

    // Đi bộ tới cổng `id` của bản đồ hiện tại bằng joystick ảo (BFS trên ô) rồi đứng sát tâm cổng
    const walkToPortal = async (id: string) => {
      const P = `window.__scene.map.portals.find((q) => q.id === ${JSON.stringify(id)})`;
      await ev(`(() => { const s = window.__scene, m = s.map, W = m.def.w, H = m.def.h, tiles = m.tiles, p = ${P}, J = window.__joystick;
        if (window.__walkTimer) { clearInterval(window.__walkTimer); window.__walkTimer = 0; }
        window.__walkErr = ''; if (!p) { window.__walkErr = 'bản đồ này không có cổng ' + ${JSON.stringify(id)}; return 0; }
        const bad = (i) => { const t = tiles[i]; return t === 3 || t === 4 || t === 5; };
        const sx = Math.floor(s.predX / 32), sy = Math.floor(s.predY / 32), gx = Math.floor(p.x / 32), gy = Math.floor(p.y / 32);
        const prev = new Int32Array(W * H).fill(-2); const q = [sy * W + sx]; prev[q[0]] = -1;
        for (let h = 0; h < q.length; h++) { const c = q[h], cx = c % W, cy = (c - cx) / W;
          for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) { const nx = cx + dx, ny = cy + dy;
            if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue; const n = ny * W + nx;
            if (prev[n] !== -2 || bad(n)) continue; prev[n] = c; q.push(n); } }
        const goal = gy * W + gx; if (prev[goal] === -2) { window.__walkErr = 'không có đường tới cổng'; return 0; }
        const path = []; for (let c = goal; c !== -1; c = prev[c]) path.push([(c % W) * 32 + 16, Math.floor(c / W) * 32 + 16]); path.reverse();
        let i = 1; window.__walkLen = path.length;
        const timerId = window.__walkTimer = setInterval(() => { if (Math.hypot(s.predX - p.x, s.predY - p.y) < 30) { J.x = 0; J.y = 0; J.active = false; clearInterval(timerId); if (window.__walkTimer === timerId) window.__walkTimer = 0; return; }
          // Waypoint ĐÃ QUA khi hình chiếu của nhân vật dọc đoạn đường tới nó vượt 1 (hoặc tới sát 8 px): khung chậm (~4-6 FPS, runner CI) nhảy
          // 27-45 px mỗi khung nên bán kính 8 px không bao giờ trúng, nhân vật quay quanh waypoint tới hết hạn chờ (đo: 90 s ở am_suong_nam khi ghim một nhân)
          // Bỏ MỌI waypoint đã qua trong một nhịp: nhịp hẹn giờ ở runner chậm dài hơn một ô đường, bỏ từng cái mà giữ hướng cũ thì chạy quá cổng
          // rồi hết danh sách (đo: đứng yên cách am_suong_nam 185 px tới hết 90 s). Hết danh sách thì nhắm thẳng tâm cổng.
          const qua = () => { const [tx, ty] = path[i], [bx, by] = path[i - 1], sx = tx - bx, sy = ty - by;
            return Math.hypot(tx - s.predX, ty - s.predY) < 8 || ((s.predX - bx) * sx + (s.predY - by) * sy) / (sx * sx + sy * sy || 1) >= 1; };
          while (i < path.length && qua()) i++;
          const [tx, ty] = i < path.length ? path[i] : [p.x, p.y], dx = tx - s.predX, dy = ty - s.predY, d = Math.hypot(dx, dy) || 1;
          J.x = dx / d; J.y = dy / d; J.active = true; }, 40); return 1; })()`);
      must(
        !(await ev(`window.__walkErr`)),
        `có đường đi bộ tới cổng ${id} (${await ev(`window.__walkErr`)})`,
      );
      const trace = await startTrace();
      try {
        await T.waitFor(
          `!!window.__scene.nearPortal && Math.hypot(window.__scene.predX - ${P}.x, window.__scene.predY - ${P}.y) < ${WALK_NEAR_PX}`,
          `tới sát tâm cổng ${id}`,
          WALK_WAIT_MS,
        );
      } catch (err) {
        // Chỉ chẩn đoán rồi ném lại đúng lỗi gốc: lần đỏ trên CI (22/11, 90 s ở am_suong_nam, 2/2 lần, không tái hiện được ở máy dev) chỉ để lại một dòng timeout
        out(`  (chẩn đoán đi bộ tới cổng ${id}: ${await walkDiag(id)})`);
        out(`  (quỹ đạo đi bộ, mỗi giây một mẫu:\n    ${trace.dump()})`);
        throw err;
      } finally {
        trace.stop();
      }
      ok(`đã tới gần cổng ${id} sau ${await ev(`window.__walkLen`)} ô`);
      // Dừng HẲN bộ hẹn giờ đi bộ (nó chỉ tự dừng khi cách tâm cổng < 30 px, còn đây đã đợi tới < WALK_NEAR_PX): để sống tiếp thì sau khi qua cổng nó vẫn bẻ joystick về waypoint của bản đồ CŨ,
      // chọi nhau với bộ hẹn giờ của lần đi bộ kế (E2E đêm 23/11, run 45134303573, 2 / 2 lần đỏ ở am_suong_nam: joystick đảo lên / xuống mỗi 40 ms, nhân vật trôi ~510 px về phía bắc rồi đứng yên hoặc chết)
      await ev(
        `(() => { if (window.__walkTimer) { clearInterval(window.__walkTimer); window.__walkTimer = 0; } const J = window.__joystick; J.x = 0; J.y = 0; J.active = false; return 1; })()`,
      );
      await sleep(700); // đợi vị trí THẬT của server đuổi kịp vị trí đoán trước (server kiểm khoảng cách tới cổng)
    };

    // Bản đồ đích đã dựng đủ lớp M5.3 + dấu cổng + tên vùng (dựng lại đúng khi đổi bản đồ thật)
    const checkDest = async (mapId: string) => {
      // Gói hình tải sau khi vào phòng, runner chậm mất hơn 800 ms: chờ theo điều kiện rồi mới kiểm
      if (VISUAL)
        await T.waitFor(
          `window.__scene.map.def.id === ${JSON.stringify(mapId)} && window.__scene.visualLayers.length === 3 && window.__scene.scenery?.state !== 'running'`,
          `lớp hình và cây của ${mapId} vào chỗ`,
          20000,
        );
      await sleep(800);
      const dest =
        await ev(`(() => { try { const s = window.__scene; return { decor: !!s.decorLayer, vis: s.visualLayers.length, visFades: s.visualFades, visTex: s.textures.exists('map-visual:' + s.map.def.id), staleTex: ['lac_ha', 'hac_phong', 'am_suong', 'han_van', 'lang_hoang', 'uy_van'].filter((m) => m !== s.map.def.id && s.textures.exists('map-visual:' + m)), fog: s.fogImages.length, light: s.lightVignette ? 1 : 0, mapId: s.map.def.id,
        decorKey: s.decorLayer ? s.decorLayer.tileset[0].image.key : '', portals: s.map.portals.length, portalVisuals: s.portalVisuals.length,
        zone: document.getElementById('minimap-zone')?.textContent || '', town: s.map.def.townName, wild: s.map.def.wildName }; } catch (e) { return { err: String((e && e.stack) || e) }; } })()`);
      must(!dest.err, `đọc trạng thái bản đồ đích (${dest.err})`);
      must(dest.mapId === mapId, `đang ở bản đồ ${mapId} (${dest.mapId})`);
      if (VISUAL) {
        // Lớp hình Tiled thay lớp trang trí cũ: đủ ba lớp của ĐÚNG bản đồ đích, texture của bản đồ đích có, texture các bản đồ đã rời đã xoá (không rò)
        must(dest.vis === 3, `bản đồ đích có ba lớp hình Tiled (${dest.vis})`);
        must(!dest.decor, "lớp hình thay lớp trang trí cũ (không còn decorLayer)");
        must(dest.visTex, `texture lớp hình của ${mapId} đã nạp`);
        must(
          dest.staleTex.length === 0,
          `texture lớp hình của bản đồ đã rời đã xoá (còn: ${dest.staleTex.join(",") || "không"})`,
        );
      } else {
        must(dest.decor, "bản đồ đích có lớp trang trí");
        must(
          dest.decorKey === `decor-${mapId}`,
          `lớp trang trí dùng kiểu của ${mapId} (${dest.decorKey})`,
        );
      }
      must(dest.light === 1, "bản đồ đích có ánh sáng / vignette");
      must(dest.fog > 0, `bản đồ đích có sương (${dest.fog} mảng)`);
      must(
        dest.portals > 0 && dest.portalVisuals > 0,
        `bản đồ đích có cổng và dấu cổng hiện (${dest.portals} cổng, ${dest.portalVisuals} hình)`,
      );
      must(
        dest.zone === dest.town || dest.zone === dest.wild,
        `tên vùng ở bản đồ nhỏ theo bản đồ đích: "${dest.zone}" (trấn "${dest.town}" / hoang "${dest.wild}")`,
      );
      ok(
        `bản đồ đích ${mapId}: trang trí ${dest.decorKey}, ánh sáng có, sương ${dest.fog} mảng, ${dest.portals} cổng, vùng "${dest.zone}"`,
      );
    };

    // Qua cổng `id`: màn chuyển cảnh hiện, bản đồ đích đúng, màn chuyển cảnh ẩn lại (trả về các mẫu bán kính mống mắt)
    // Atlas quái theo bản đồ (#3731): gói bản đồ hiện tại phải ĐÃ nạp, gói bản đồ khác phải đã gỡ texture. Chờ trạng thái cuối (gói tải nền), không đặt hạn theo khung hình
    const checkMonAtlas = async (mapId: string) => {
      const need = packsOfMap(mapId).filter((p) => !p.lowOnly).map((p) => p.key); // prettier-ignore
      const extra = ALL_ATLAS_PACKS.map((p) => p.key).filter((k) => !need.includes(k));
      await T.waitFor(
        `(() => { const t = window.__scene.textures; return ${JSON.stringify(need)}.every((k) => t.exists(k)) && !${JSON.stringify(extra)}.some((k) => t.exists(k)); })()`,
        `atlas quái ở ${mapId}: còn đúng [${need.join(", ")}], gói của bản đồ khác đã gỡ`,
        30000,
      );
      ok(`atlas quái ở ${mapId}: còn đúng [${need.join(", ") || "không gói nào"}]`);
    };
    const crossPortal = async (id: string, destMapId: string) => {
      await checkMonAtlas(String(await ev(`window.__scene.map.def.id`))); // gói bản đồ cũ có thật thì ca gỡ ở dưới mới có nghĩa
      // Ghi mống mắt TRONG TRANG: sự kiện `transitionrun` / `transitionend` của biến --iris-r (transition CSS 0,4 s, thuộc tính đã đăng ký bằng @property)
      // cộng mẫu mỗi khung vẽ (chỉ để báo cáo). KHÔNG đòi "có mẫu ở giữa": khi một khung đứng > 400 ms (máy tải, runner ~4-6 FPS) giá trị nhảy
      // thẳng từ đầy sang 0 giữa hai khung dù transition vẫn chạy đúng 0,4 s (đo: [1920, 1920, 1920, 0, 0, 0] khi ghim một nhân CPU)
      await ev(`(() => { const o = document.getElementById('transition-overlay');
        if (window.__irisRec) { o.removeEventListener('transitionrun', window.__irisRec); o.removeEventListener('transitionend', window.__irisRec); }
        if (window.__irisOff) window.__irisOff();
        const R = (window.__iris = { runs: [], ends: [], frames: [] }); let on = true; window.__irisOff = () => { on = false; };
        window.__irisRec = (e) => { if (e.propertyName !== '--iris-r') return;
          // Lúc transition BẮT ĐẦU chạy: đọc thời lượng cấu hình (ms) từ Web Animations (A đo ra 400 ở mọi lần qua cổng)
          const dur = e.type === 'transitionrun' ? ((o.getAnimations().find((a) => a.transitionProperty === '--iris-r') || {}).effect || { getTiming: () => ({}) }).getTiming().duration : undefined;
          (e.type === 'transitionrun' ? R.runs : R.ends).push({ t: performance.now(), el: e.elapsedTime, dur }); };
        o.addEventListener('transitionrun', window.__irisRec); o.addEventListener('transitionend', window.__irisRec);
        const tick = () => { if (!on) return; if (o.classList.contains('active')) R.frames.push(parseFloat(getComputedStyle(o).getPropertyValue('--iris-r')) || 0); requestAnimationFrame(tick); };
        requestAnimationFrame(tick); return 1; })()`);

      // Qua cổng là chủ động: banner "Mất kết nối" không được hiện dù chỉ thoáng qua, nhưng điều khiển phải bị chặn (`body.reconnecting`). Ghi mọi lần đổi bằng MutationObserver
      await ev(`(() => { const b = document.getElementById('reconnect-banner'); const R = (window.__bao = { banner: 0, chan: 0 });
        window.__baoMo?.disconnect(); window.__baoMo = new MutationObserver(() => {
          if (!b.hidden) R.banner++; if (document.body.classList.contains('reconnecting')) R.chan++; });
        window.__baoMo.observe(b, { attributes: true }); window.__baoMo.observe(document.body, { attributes: true, attributeFilter: ['class'] }); return 1; })()`);
      // Lúc màn BẮT ĐẦU mở, cây thật phải đã thay cây mặc định (#3998; chỉ kiểm khi `E2E_VISUAL=1`, cảnh kiểu cũ không có gì để chờ); runner chậm thì màn mở khi hết hạn chờ 800 ms, nên ghi cả quãng đã chờ
      await ev(`(() => { const o = document.getElementById('transition-overlay'), sc = window.__scene; window.__mo = null; let t = 0, che = false;
        const doi = Object.getPrototypeOf(sc).changeMap; sc.changeMap = function (...a) { const v = doi.apply(this, a); t = performance.now(); delete this.changeMap; return v; };
        const m = new MutationObserver(() => { const c = o.classList.contains('active'); if (c) che = true; else if (che) { m.disconnect();
          window.__mo = { cho: Math.round(performance.now() - t), lop: sc.visualLayers.length, cay: sc.scenery?.state ?? null, tham: sc.pendingGridTiles.length }; } });
        m.observe(o, { attributes: true, attributeFilter: ['class'] }); return 1; })()`);
      await ev(`window.__scene.travelPortal(${JSON.stringify(id)}); 1`);
      await T.waitFor(
        `document.getElementById('transition-overlay').classList.contains('active') && !document.getElementById('transition-overlay').hidden`,
        "màn chuyển cảnh hiện",
        5000,
      );
      ok(`màn chuyển cảnh hiện ngay khi qua cổng ${id}`);

      // Mống mắt phải CHUYỂN ĐỘNG thật: một transition CSS của --iris-r có thời lượng ~0,4 s BẮT ĐẦU chạy (không phải nhảy thẳng). KHÔNG đòi nó chạy
      // hết: khi khung đứng (máy tải, runner ~4-6 FPS) transition đóng bị đảo chiều giữa chừng bởi lần mở lại, và `transitionend` đầu tiên là của
      // transition NGƯỢC đã bị rút ngắn (đo: "kéo dài 0,228 s" khi ghim một nhân CPU)
      await T.waitFor(
        `window.__iris.runs.length >= 1`,
        "mống mắt khép: transition của --iris-r phải chạy (mống mắt nhảy thẳng, không có transition?)",
        15000,
      );
      const iris = (await ev(`window.__iris`)) as {
        runs: Array<{ t: number; el: number; dur?: number }>;
        ends: Array<{ t: number; el: number }>;
        frames: number[];
      };
      const mid = iris.frames.filter((r) => r > 20 && r < 1500).length;
      const longest = Math.max(0, ...iris.runs.map((r) => r.dur ?? 0));
      must(
        longest >= 350,
        `mống mắt THẬT SỰ chuyển động: ${iris.runs.length} transition chạy, thời lượng dài nhất ${longest} ms (cần >= 350 ms; ${mid} mẫu ở giữa trong ${iris.frames.length} khung vẽ)`,
      );
      ok(
        `mống mắt khép dần: transition --iris-r ${longest} ms, ${mid} mẫu ở giữa trong ${iris.frames.length} khung vẽ`,
      );
      await T.waitFor(
        `window.__scene && window.__scene.map && window.__scene.map.def.id === ${JSON.stringify(destMapId)}`,
        `sang bản đồ ${destMapId}`,
        30000,
      );
      ok(`đã sang bản đồ ${destMapId}`);
      await T.waitFor(
        `document.getElementById('transition-overlay').hidden === true`,
        "màn chuyển cảnh ẩn lại",
        8000,
      );
      ok("màn chuyển cảnh ẩn lại sau khi tới nơi");
      const mo = (await ev(`window.__mo`)) as {
        cho: number;
        lop: number;
        cay: string | null;
        tham: number;
      };
      must(
        !VISUAL || (mo.lop > 0 && mo.cay !== "running" && mo.tham === 0) || mo.cho >= 750,
        `màn mở khi cảnh đã vào chỗ hoặc đã hết hạn chờ: ${JSON.stringify(mo)}`,
      );
      if (VISUAL) ok(`lúc màn bắt đầu mở, cảnh: ${JSON.stringify(mo)}`);
      const bao = (await ev(
        `({ ...window.__bao, con: document.body.classList.contains('reconnecting') })`,
      )) as { banner: number; chan: number; con: boolean };
      must(bao.banner === 0, `qua cổng không báo mất kết nối (banner hiện ${bao.banner} lần)`);
      must(bao.chan > 0 && !bao.con, "điều khiển bị chặn trong lúc qua cổng và mở lại khi tới nơi");
      ok("qua cổng không báo mất kết nối; điều khiển chặn rồi mở lại");
      await checkDest(destMapId);
      await checkMonAtlas(destMapId);
    };

    // ---------------- Chặng một: Lạc Hà -> Hắc Phong Cốc ----------------
    out("\n--- Đi bộ tới cổng (joystick ảo + BFS trên ô) ---");
    const portalId = String(await ev(`window.__scene.map.portals[0].id`));
    must(portalId === "lac_ha_bac", `cổng đầu tiên của Lạc Hà là lac_ha_bac (${portalId})`);
    await walkToPortal(portalId);
    out("\n--- Qua cổng: mống mắt chạy thật, bản đồ đích dựng đủ lớp, màn chuyển cảnh ẩn lại ---");
    await crossPortal(portalId, "hac_phong");

    // ---------------- Chặng hai (M6, #408): Hắc Phong Cốc -> Âm Sương Trạch -> Hắc Phong Cốc ----------------
    // Nhân vật thứ hai lưu sẵn cạnh Vọng Trạch Quan (chỗ xuất hiện của cổng bắc Hắc Phong, trong khu an toàn): đi bộ từ cổng nam qua cả
    // bản đồ Hắc Phong dày quái là không cần thiết cho kiểm cổng. Client vào phòng Lạc Hà trước rồi `wrong_map` đưa về đúng phòng.
    out(
      "\n--- Ba bản đồ: Hắc Phong Cốc -> Âm Sương Trạch -> Hắc Phong Cốc (cổng thật, nhân vật lưu sẵn cạnh Vọng Trạch Quan) ---",
    );
    const north = getMap("hac_phong")!.portal("hac_phong_bac")!;
    const NAME2 = "Canh Am Suong"; // tên 2-16 ký tự (luật đạo hiệu)
    const SECRET2 = "e2e_secret_cc_2222222222222";
    await savePlayer({
      name: NAME2,
      secretHash: hashSecret(SECRET2),
      realm: 3,
      tier: 0,
      exp: 0,
      mapId: "hac_phong",
      x: north.spawn.x,
      y: north.spawn.y,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    currentName = NAME2;
    currentSecret = SECRET2;
    await setStorage("");
    await login(url);
    await ev(
      `(() => { const s = document.getElementById('set-quality'); s.value = 'high'; s.dispatchEvent(new Event('change')); })(); 1`,
    );
    await T.waitFor(
      `window.__scene && window.__scene.map && window.__scene.map.def.id === 'hac_phong'`,
      "vào đúng phòng Hắc Phong Cốc (wrong_map đưa về đúng phòng)",
      30000,
    );
    ok("nhân vật lưu ở Hắc Phong Cốc vào đúng phòng (qua wrong_map)");
    await checkDest("hac_phong");
    await walkToPortal("hac_phong_bac");
    await crossPortal("hac_phong_bac", "am_suong");
    await walkToPortal("am_suong_nam");
    await crossPortal("am_suong_nam", "hac_phong");

    // ---------------- Chặng ba (M7.5, #506): Âm Sương Trạch -> Hàn Vân Lĩnh -> Âm Sương Trạch ----------------
    // Nhân vật thứ ba lưu sẵn cạnh Lăng Hàn Quan (chỗ xuất hiện của cổng bắc Âm Sương, trong khu an toàn): bản đồ thứ tư là bản đồ Nguyên Anh, đi bộ từ cổng nam
    // qua cả Âm Sương dày quái là không cần thiết cho kiểm cổng.
    out(
      "\n--- Bốn bản đồ: Âm Sương Trạch -> Hàn Vân Lĩnh -> Âm Sương Trạch (cổng thật, nhân vật lưu sẵn cạnh Lăng Hàn Quan) ---",
    );
    const amBac = getMap("am_suong")!.portal("am_suong_bac")!;
    const hanNam = getMap("han_van")!.portal("han_van_nam")!;
    const NAME3 = "Canh Han Van";
    const SECRET3 = "e2e_secret_cc_3333333333333";
    await savePlayer({
      name: NAME3,
      secretHash: hashSecret(SECRET3),
      realm: 4,
      tier: 0,
      exp: 0,
      mapId: "am_suong",
      x: amBac.spawn.x,
      y: amBac.spawn.y,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    currentName = NAME3;
    currentSecret = SECRET3;
    await setStorage("");
    await login(url);
    await ev(
      `(() => { const s = document.getElementById('set-quality'); s.value = 'high'; s.dispatchEvent(new Event('change')); })(); 1`,
    );
    await T.waitFor(
      `window.__scene && window.__scene.map && window.__scene.map.def.id === 'am_suong'`,
      "vào đúng phòng Âm Sương Trạch (wrong_map đưa về đúng phòng)",
      30000,
    );
    ok("nhân vật lưu ở Âm Sương Trạch vào đúng phòng (qua wrong_map)");
    await checkDest("am_suong");
    await walkToPortal("am_suong_bac");
    await crossPortal("am_suong_bac", "han_van");
    // bản đồ thứ tư: đúng kích thước, chỗ xuất hiện cạnh Hồi Sương Quan (spawn của cổng nam), vẫn trong khu an toàn
    const hv = await ev(
      `JSON.stringify({ w: window.__scene.map.def.w, h: window.__scene.map.def.h, x: window.__scene.predX, y: window.__scene.predY, town: window.__scene.map.inTown(window.__scene.predX, window.__scene.predY) })`,
    );
    const hvInfo = JSON.parse(hv as string) as {
      w: number;
      h: number;
      x: number;
      y: number;
      town: boolean;
    };
    must(
      hvInfo.w === 128 && hvInfo.h === 128,
      `Hàn Vân Lĩnh 128 x 128 ô (${hvInfo.w} x ${hvInfo.h})`,
    );
    must(
      Math.hypot(hvInfo.x - hanNam.spawn.x, hvInfo.y - hanNam.spawn.y) < 80,
      `xuất hiện cạnh Hồi Sương Quan: (${hvInfo.x.toFixed(0)}, ${hvInfo.y.toFixed(0)}) cách chỗ xuất hiện (${hanNam.spawn.x}, ${hanNam.spawn.y}) < 80 px`,
    );
    ok(`bản đồ thứ tư: ${hvInfo.w} x ${hvInfo.h} ô, xuất hiện đúng cạnh Hồi Sương Quan`);
    await walkToPortal("han_van_nam");
    await crossPortal("han_van_nam", "am_suong");
    const back = await ev(`JSON.stringify({ x: window.__scene.predX, y: window.__scene.predY })`);
    const backXY = JSON.parse(back as string) as { x: number; y: number };
    must(
      Math.hypot(backXY.x - amBac.spawn.x, backXY.y - amBac.spawn.y) < 80,
      `về Âm Sương xuất hiện cạnh Lăng Hàn Quan: (${backXY.x.toFixed(0)}, ${backXY.y.toFixed(0)}) cách (${amBac.spawn.x}, ${amBac.spawn.y}) < 80 px`,
    );
    ok("về Âm Sương Trạch đúng cạnh Lăng Hàn Quan");

    // ---------------- Chặng bốn (Mục 75, #1470): Hàn Vân Lĩnh -> Lang Hoang -> Uy Vân Kinh và quay về ----------------
    // HAI nhân vật lưu sẵn cạnh cổng (như chặng hai / ba), KHÔNG đi bộ xuyên Lang Hoang: bản đồ 128 x 112 ô, từ cổng nam lên cổng bắc ~3000 px; runner CI
    // chạy ~4 FPS nên nhân vật đi ~14 px/s và 90 s không tới (run 45691664338 trên `main` 0001a87f: "tới sát tâm cổng lang_hoang_bac" hết 90 s, đỏ 2/2 lần,
    // máy dev 60 FPS thì xanh). Mỗi đoạn chỉ đi bộ một quãng ngắn từ chỗ xuất hiện của cổng tới tâm cổng.
    out(
      "\n--- Sáu bản đồ: Hàn Vân Lĩnh <-> Lang Hoang <-> Uy Vân Kinh (cổng thật, nhân vật lưu sẵn cạnh từng cổng) ---",
    );
    const hvBac = getMap("han_van")!.portal("han_van_bac")!;
    const lhBacPortal = getMap("lang_hoang")!.portal("lang_hoang_bac")!;
    // Lưu một nhân vật Hóa Thần đứng ở chỗ xuất hiện của cổng `portal` trên bản đồ `mapId`, đăng nhập và chờ vào đúng phòng (qua `wrong_map`)
    const enterSaved = async (
      name: string,
      secret: string,
      mapId: string,
      spawn: { x: number; y: number },
      roomLabel: string,
    ) => {
      await savePlayer({
        name,
        secretHash: hashSecret(secret),
        realm: 5,
        tier: 0,
        exp: 0,
        mapId,
        x: spawn.x,
        y: spawn.y,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      currentName = name;
      currentSecret = secret;
      await setStorage("");
      await login(url);
      await ev(
        `(() => { const s = document.getElementById('set-quality'); s.value = 'high'; s.dispatchEvent(new Event('change')); })(); 1`,
      );
      await T.waitFor(
        `window.__scene && window.__scene.map && window.__scene.map.def.id === ${JSON.stringify(mapId)}`,
        `vào đúng phòng ${roomLabel} (wrong_map đưa về đúng phòng)`,
        30000,
      );
      // Chờ vị trí THẬT của máy chủ (`me()`) về đúng chỗ xuất hiện rồi tới `predX` / `predY` (dự đoán của cảnh) khớp nó. Bản đồ trống (Lang Hoang, Uy Vân Kinh chưa quái) đứng yên không có patch state
      // nào sau lần đồng bộ đầu: trước #1500 `predX` kẹt (0, 0) và BFS của `walkToPortal` hết đường (đã lách bằng cách nhích joystick; gỡ sau khi #1500 sửa client, `e2e:ban-do-trong` canh lỗi này).
      // Hồi quy lại thì bước chờ pred dưới đây ĐỎ đúng chẩn đoán, không bị che.
      const near = (a: string, b: string) =>
        `Math.hypot(${a} - ${spawn.x}, ${b} - ${spawn.y}) < 120`;
      await T.waitFor(
        `(() => { const m = window.__scene.me && window.__scene.me(); return !!m && ${near("m.x", "m.y")}; })()`,
        `máy chủ đặt nhân vật đúng chỗ xuất hiện (${Math.round(spawn.x)}, ${Math.round(spawn.y)}) ở ${roomLabel}`,
        30000,
      );
      await T.waitFor(
        near("window.__scene.predX", "window.__scene.predY"),
        `dự đoán vị trí khớp chỗ xuất hiện ở ${roomLabel}`,
        30000,
      );
      ok(`nhân vật lưu ở ${roomLabel} vào đúng phòng (qua wrong_map)`);
    };
    // 4a: cổng bắc Hàn Vân Lĩnh <-> cổng nam Lang Hoang (đi và về)
    await enterSaved(
      "Canh Lang Hoang",
      "e2e_secret_cc_4444444444444",
      "han_van",
      hvBac.spawn,
      "Hàn Vân Lĩnh",
    );
    await walkToPortal("han_van_bac");
    await crossPortal("han_van_bac", "lang_hoang");
    await checkDest("lang_hoang");
    await walkToPortal("lang_hoang_nam");
    await crossPortal("lang_hoang_nam", "han_van");
    // 4b: cổng bắc Lang Hoang <-> cổng nam Uy Vân Kinh (đi và về)
    await enterSaved(
      "Canh Uy Van",
      "e2e_secret_cc_5555555555555",
      "lang_hoang",
      lhBacPortal.spawn,
      "Lang Hoang",
    );
    await walkToPortal("lang_hoang_bac");
    await crossPortal("lang_hoang_bac", "uy_van");
    await checkDest("uy_van");
    await walkToPortal("uy_van_nam");
    await crossPortal("uy_van_nam", "lang_hoang");
    ok("qua lại thông suốt Hàn Vân Lĩnh <-> Lang Hoang <-> Uy Vân Kinh");
    // 4c (mục 75 đợt 2, #1663 lát 7-D): chuỗi Uy Vân Kinh -> Triều Khư -> U Hồn Điện rồi quay về (đi và về). KHÔNG đi bộ xuyên cả bản đồ (Triều Khư dài ~3.300 px: ở khung chậm ~5-9 FPS của
    // runner CI vượt hạn 90 s, nightly 30/11 đỏ ở `u_hon_dien_nam`): mỗi chặng vào lại bằng nhân vật đã lưu ĐỨNG CẠNH cổng cần qua (như chặng 4b), chỉ đi bộ vài ô tới tâm cổng
    const uvBacPortal = getMap("uy_van")!.portal("uy_van_bac")!;
    const tkBacPortal = getMap("trieu_khu")!.portal("trieu_khu_bac")!;
    const tkNamPortal = getMap("trieu_khu")!.portal("trieu_khu_nam")!;
    await enterSaved(
      "Canh Trieu Khu",
      "e2e_secret_cc_6666666666666",
      "uy_van",
      uvBacPortal.spawn,
      "Uy Van",
    );
    await walkToPortal("uy_van_bac");
    await crossPortal("uy_van_bac", "trieu_khu");
    await checkDest("trieu_khu");
    await enterSaved(
      "Canh TK Bac",
      "e2e_secret_cc_7777777777777",
      "trieu_khu",
      tkBacPortal.spawn,
      "Trieu Khu",
    );
    await walkToPortal("trieu_khu_bac");
    await crossPortal("trieu_khu_bac", "u_hon_dien");
    await checkDest("u_hon_dien");
    await walkToPortal("u_hon_dien_nam");
    await crossPortal("u_hon_dien_nam", "trieu_khu");
    await enterSaved(
      "Canh TK Nam",
      "e2e_secret_cc_8888888888888",
      "trieu_khu",
      tkNamPortal.spawn,
      "Trieu Khu",
    );
    await walkToPortal("trieu_khu_nam");
    await crossPortal("trieu_khu_nam", "uy_van");
    ok("qua lại thông suốt Uy Vân Kinh <-> Triều Khư <-> U Hồn Điện");

    // 4d (mục 75 đợt 3, #1703): chuỗi U Hồn Điện -> Kiếm Trạch -> Thiên Môn Hạ rồi quay về (đi và về). Như 4c, KHÔNG đi bộ xuyên cả bản đồ: mỗi chặng vào lại bằng nhân vật đã lưu ĐỨNG CẠNH cổng cần qua,
    // chỉ đi bộ vài ô tới tâm cổng; mỗi bản đồ đích dựng đủ lớp hình + texture (`checkDest`)
    const uhBacPortal = getMap("u_hon_dien")!.portal("u_hon_dien_bac")!;
    const ktBacPortal = getMap("kiem_trach")!.portal("kiem_trach_bac")!;
    const ktNamPortal = getMap("kiem_trach")!.portal("kiem_trach_nam")!;
    await enterSaved(
      "Canh UH Bac",
      "e2e_secret_cc_9999999999999",
      "u_hon_dien",
      uhBacPortal.spawn,
      "U Hon Dien",
    );
    await walkToPortal("u_hon_dien_bac");
    await crossPortal("u_hon_dien_bac", "kiem_trach");
    await checkDest("kiem_trach");
    await enterSaved(
      "Canh KT Bac",
      "e2e_secret_cc_1010101010101",
      "kiem_trach",
      ktBacPortal.spawn,
      "Kiem Trach",
    );
    await walkToPortal("kiem_trach_bac");
    await crossPortal("kiem_trach_bac", "thien_mon_ha");
    await checkDest("thien_mon_ha");
    await walkToPortal("thien_mon_ha_nam");
    await crossPortal("thien_mon_ha_nam", "kiem_trach");
    await enterSaved(
      "Canh KT Nam",
      "e2e_secret_cc_1212121212121",
      "kiem_trach",
      ktNamPortal.spawn,
      "Kiem Trach",
    );
    await walkToPortal("kiem_trach_nam");
    await crossPortal("kiem_trach_nam", "u_hon_dien");
    ok("qua lại thông suốt U Hồn Điện <-> Kiếm Trạch <-> Thiên Môn Hạ");

    must(T.errors.length === 0, `0 lỗi console / exception (${T.errors.slice(0, 2).join(" | ")})`);
    ok("0 lỗi console / exception");
    out("\n=== E2E CHUYỂN CẢNH QUA CỔNG ĐẠT ===");
  } catch (err) {
    failed = err instanceof Error ? err.message : String(err);
    out(`\n  ✗ THẤT BẠI: ${failed}`);
  } finally {
    if (tab) {
      try {
        await tab.close();
      } catch {
        /* bỏ qua */
      }
    }
    // detached: Chrome là chủ một NHÓM tiến trình; giết cả nhóm (-pid) thì tiến trình con (gpu, renderer) không sống sót để ghi lại thư mục dữ liệu
    if (chrome?.pid) {
      try {
        process.kill(-chrome.pid, "SIGKILL");
      } catch {
        chrome.kill("SIGKILL");
      }
    }
    await new Promise<void>((r) => httpServer.close(() => r()));
    // false: mặc định Colyseus GỌI process.exit ngay trong gracefullyShutdown nên các dòng dọn dẹp phía sau không bao giờ chạy (sót thư mục /tmp/tien-gioi-e2e-*)
    await gameServer.gracefullyShutdown(false);
    try {
      // Chrome vừa bị SIGKILL: tiến trình con còn ghi thư mục dữ liệu một lúc, xoá ngay thì sót lại /tmp/tien-gioi-e2e-*-chrome-*: chờ rồi xoá hai lần
      await sleep(1200);
      execSync(`rm -rf "${dataDir}" "${chromeDir}"`);
      await sleep(600);
      execSync(`rm -rf "${chromeDir}"`);
    } catch {
      /* bỏ qua */
    }
  }
  if (failed) process.exit(1);
  process.exit(0);
}

main().catch((err) => {
  console.error("Lỗi thực thi main:", err);
  process.exit(1);
});
