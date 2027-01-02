// E2E THẬT cảnh quan đa dạng, lát L2 (#2146 mục 84): Chrome headless + client đã build, cảnh giả `?crowd=`, bản đồ `kiem_trach` (2325 ô cây, nhiều nhất), lớp hình Tiled BẬT (`visual=1`), CPU giảm 4x.
// Chạy: `npm run build -w client && npm run e2e:canh-quan -w server [-- --slow-frame <ms>]` (cần google-chrome; `--slow-frame` / `TG_SLOW_FRAME_MS` giả khung chậm của runner WebGL phần mềm, xanh ở dải 25-50 ms).
// Khẳng định, trên Chrome thật:
//   0. KHÔNG có `?scenery=1` (mặc định): không có số liệu cảnh quan, mọi cây là sprite mặc định (không nhuộm, cùng cỡ), không bộ mờ che người;
//   1. CÓ `?scenery=1`: việc rải CHIA LÁT (nhiều lát, mỗi khung <= ngân sách), không dựng trong một khung (khung dài nhất trong lúc rải dưới ngưỡng); xong thì thay cây MỘT lần;
//   2. các khuôn phủ ĐÚNG số ô `T.Tree` (không thiếu: ô chặn không trống hình; không thừa), có nhiều loài (>= 4 màu nhuộm), có cổ thụ (cây cao >= 3 ô);
//   3. VA CHẠM KHÔNG ĐỔI: `map.tiles` y hệt trước và sau (đồ hoạ không đổi ô logic);
//   4. cổ thụ vào bộ mờ che người (L3): người chơi của mình đứng sau cổ thụ thì cổ thụ mờ;
//   5. mọi bản đồ có `scenery.json` THẬT trong gói (md của B / D / G; hiện `lac_ha`, `hac_phong`) rải bằng GÓI (`source` `pack`), phủ đúng ô cây;
//   6. L1b: gói `map:<id>` CÓ `scenery.json` (dựng từ md mẫu bằng bộ dựng thật) thì rải bằng catalog của gói (`source` `pack`, màu nhuộm riêng của gói, phủ đúng ô cây,
//      va chạm không đổi); tệp rỗng / không phải JSON thì dùng catalog tạm (`temp-fallback`) và vẫn thay cây; gói không có tệp thì KHÔNG tải gì (`temp`).
//   7. L4 (#2141 lát 2 + 3a): gói có KHUNG THẬT của tờ cảnh quan (bảng khung của Dev I -> `scenery.json`): mọi cây VÀ đá (cảnh chặn) vẽ bằng đúng khung của biến thể (toạ độ cắt, cỡ, điểm neo
//      `ax` / `ay` có bù khi lật, không nhuộm), đá thay đúng số ô T.Rock và gỡ hết ô đá mặc định; khung tràn ra ngoài ảnh thì GIỮ cây + ô đá mặc định kèm lý do, không lỗi trang.
// BA PHẦN (`--phan`, nightly 27/12: một kịch bản quá sàn 600 s và bị cắt khi số bản đồ tăng): `loi` (mặc định, `e2e:canh-quan`: ca 0-4, 6-8),
// `goi1` / `goi2` (`e2e:canh-quan-goi-1` / `-2`: ca 5 chia đôi danh sách bản đồ có gói thật theo vị trí chẵn / lẻ, nên bản đồ mới tự vào; `goi2` thêm ca "không cờ").
// Đột biến: bỏ `stepScenery` khỏi `update` thì ca 1 đỏ; thay cây không kiểm phủ thì ca 2 đỏ khi catalog thiếu; bỏ kiểm khung trong ảnh (`frameInsideImage`) thì ca 7b đỏ; `treeSpriteOf` luôn trả hình tạm thì ca 7a đỏ.
// Chạy: `npm run build -w client && npm run e2e:canh-quan -w server` (cần google-chrome).
import { type ChildProcess } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync } from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import express from "express";
import {
  Tab,
  killChrome,
  listenWithRetry,
  removeTmpDirs,
  sleep,
  ensureClientDist,
} from "./e2e-kit";
import { launchChrome } from "./e2e-chrome";
import { CLOSED_MAPS, getMap, SKY_ISLAND_BLOCKED, SKY_ISLAND_TILES } from "@tien-gioi/shared";
import { slowFrameMs, slowFrameSource } from "./chrome-slow-frame";

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, "../..");
const clientDist = path.resolve(repoRoot, "client/dist");
const pickPort = () => 38000 + Math.floor(Math.random() * 2000);
let PORT = pickPort();
const CDP = 9800 + Math.floor(Math.random() * 300);
const out = (m: string) => console.log(m);
/** Khung dài nhất cho phép TRÊN MÁY KHÔNG TẢI (ms, CPU 4x): ngân sách 1,5 ms mỗi khung + khung thường ~16 ms. Khi máy tải / ghim một lõi, nhịp khung của CẢ TRANG dài ra (đo 133-150 ms ngay cả khi cảnh quan chỉ tốn ~60 ms tổng), nên ngưỡng thật = max(giá trị này, 2 x khung dài nhất của trang đứng yên cùng lượt + giá trị này). */
const MAX_FRAME_MS = 60;
/**
 * Lần gọi bộ rải LÂU NHẤT trong một khung (đo TRONG trang bằng `scenery.maxStepMs`): phần việc riêng của cảnh quan, không lẫn nhịp khung của trang. Đo ở CPU 4x:
 * chia lát thường 8-12 ms (đo 40 ms MỘT lần khi bị hệ điều hành lấy lõi giữa chừng, ghim một lõi); dựng một lần (không chia lát) thì lần gọi lâu nhất = TOÀN BỘ việc (>= 49 ms).
 * Nên kiểm theo TỈ LỆ với tổng (chia lát thật: một lát <= nửa tổng; không chia: = tổng) cùng trần tuyệt đối rộng, thay cho một ngưỡng mili giây cố định (phụ thuộc tốc độ máy).
 */
const MAX_STEP_SHARE = 0.5;
const MAX_STEP_MS = 120;

const PHAN_HOP_LE = ["loi", "goi1", "goi2"] as const;
const phanIdx = process.argv.indexOf("--phan");
const PHAN = (phanIdx < 0 ? "loi" : process.argv[phanIdx + 1]) as (typeof PHAN_HOP_LE)[number];

async function main() {
  if (!PHAN_HOP_LE.includes(PHAN)) throw new Error(`--phan phải là ${PHAN_HOP_LE.join(" | ")}`);
  out(`=== E2E THẬT cảnh quan đa dạng (L2): Chrome headless, CPU 4x, phần "${PHAN}" ===`);
  ensureClientDist(repoRoot);
  const chromeDir = mkdtempSync(path.join(os.tmpdir(), "tien-gioi-e2e-canh-quan-chrome-"));
  const app = express();
  // L1b: gói `map:kiem_trach` giả có / không `scenery.json` (manifest sửa theo chế độ; tệp phục vụ từ bộ nhớ, KHÔNG ghi vào client/dist).
  // `kiem_trach` CÓ gói thật từ #2145 (md của B): các chế độ GIẢ (`none` / `good` / `empty` / `badjson`) gỡ mục `scenery.json` THẬT khỏi manifest trước, rồi mới chèn mục giả
  // (nếu không, manifest vẫn liệt kê tệp thật mà ca `none` trả 404 => cả gói hỏng, cây không dựng); chế độ `real` để nguyên manifest và tệp thật (ca 5 kiểm gói thật của `kiem_trach`).
  const mod = async (f: string) =>
    (await import(pathToFileURL(path.join(repoRoot, f)).href)) as any;
  const builder = await mod("client/scripts/canh-quan-md.mjs");
  const fixture = await mod("client/scripts/canh-quan-fixture.ts");
  const { placeScenery, npcSpotsOf } = await mod("client/src/gfx/scenery/scenery-place.ts");
  const { sceneryFromPackJson } = await mod("client/src/gfx/scenery/scenery-pack.ts");
  (await mod("shared/src/map-files.ts")).adoptTiledMapFiles();
  let sceneryMode: "none" | "good" | "empty" | "badjson" | "real" | "frames" | "badframes" = "none";
  let sceneryHits = 0;
  /**
   * Gói GIẢ mô phỏng đầu ra của bộ dựng khi có bảng khung tờ của Dev I (L4, #2141): md mẫu, mỗi biến thể của mỗi CÂY một khung thật (kích thước khác nhau theo thứ tự, neo ở gốc thân),
   * bỏ `looks` của cây. `frameY` = hàng của khung trong ảnh tileset: 300 nằm TRỌN trong ảnh (396 x 504 hiện nay), 4000 thì không bao giờ nằm trong (khung tràn ra ngoài ảnh).
   */
  const REAL_FRAME_W = 32;
  const realFramesJson = (frameY: number) => {
    const j = JSON.parse(
      builder.stringifySceneryJson(
        builder.buildSceneryJson(
          "kiem_trach",
          builder.parseCanhQuanMd(fixture.fixtureMd("kiem_trach")),
        ),
      ),
    );
    let n = 0;
    for (const k of j.kinds as { id: string; blocks: boolean; frames: string[] }[]) {
      const rock = k.id.includes(".canh.") && k.blocks; // lát 3a: cảnh CHẶN (đá) cũng có khung thật, 16 x 16 neo (8, 16) như tờ của I
      if (!k.id.includes(".cay.") && !rock) continue;
      k.frames = k.frames.map((_, v) => {
        const name = `${k.id.replace(/\./g, "_")}_${v}`;
        const h = rock ? 16 : 32 + 8 * (n % 3);
        j.frames[name] = rock
          ? { x: 2 + 34 * n, y: frameY, w: 16, h: 16, ax: 8, ay: 16 }
          : {
              x: 2 + 34 * n,
              y: frameY,
              w: REAL_FRAME_W,
              h,
              ax: 16 + 4 * ((n % 3) - 1),
              ay: h - 4 * (n % 2),
            };
        n++;
        return name;
      });
      delete j.looks[k.id];
    }
    return j;
  };
  const sceneryBody = (): string | null =>
    sceneryMode === "frames" || sceneryMode === "badframes"
      ? builder.stringifySceneryJson(realFramesJson(sceneryMode === "frames" ? 300 : 4000))
      : sceneryMode === "good"
        ? builder.stringifySceneryJson(
            builder.buildSceneryJson(
              "kiem_trach",
              builder.parseCanhQuanMd(fixture.fixtureMd("kiem_trach")),
            ),
          )
        : sceneryMode === "empty"
          ? '{"version":1,"mapId":"kiem_trach","frames":{},"kinds":[]}'
          : sceneryMode === "badjson"
            ? "not json {"
            : null;
  app.get("/packs/manifest.json", (_req, res) => {
    const manifest = JSON.parse(readFileSync(path.join(clientDist, "packs/manifest.json"), "utf8"));
    if (sceneryMode !== "real") {
      const pk = manifest.packs.find((x: { id: string }) => x.id === "map:kiem_trach");
      pk.files = pk.files.filter((f: { path: string }) => f.path !== "map-kiem_trach/scenery.json");
      const body = sceneryBody();
      if (body !== null) {
        pk.files.push({
          path: "map-kiem_trach/scenery.json",
          bytes: Buffer.byteLength(body),
          sha256: createHash("sha256").update(body).digest("hex"),
        });
      }
    }
    res.set("Cache-Control", "no-store").json(manifest);
  });
  app.get("/packs/map-kiem_trach/scenery.json", (_req, res, next) => {
    if (sceneryMode === "real") return void next(); // gói thật: để `express.static` phục vụ tệp trong client/dist
    sceneryHits++;
    const body = sceneryBody();
    if (body === null) return void res.status(404).end();
    res.set("Cache-Control", "no-store").type("application/json").send(body);
  });
  app.use(express.static(clientDist));
  const httpServer = http.createServer(app);
  try {
    PORT = await listenWithRetry(httpServer, PORT, { explicit: false, pick: pickPort });
  } catch (err) {
    await removeTmpDirs(chromeDir);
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
    const launched = await launchChrome({ cdpPort: CDP, userDataDir: chromeDir, log: out });
    chrome = launched.chrome;
    tab = await Tab.open("A", launched.webSocketDebuggerUrl);
    const T = tab;
    const ev = (expr: string) => T.ev(expr) as Promise<any>;
    await T.send("Page.enable");
    await T.send("Runtime.enable");
    await T.send("Emulation.setDeviceMetricsOverride", {
      width: 390,
      height: 844,
      deviceScaleFactor: 1,
      mobile: true,
    });
    await T.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    // `--slow-frame <ms>` (hoặc `TG_SLOW_FRAME_MS`): giả khung chậm của runner WebGL phần mềm (`chrome-slow-frame.ts`; AGENTS.md mục Test: kịch bản có kiểm thời gian / khung hình phải xanh ở dải 25-50 ms)
    const SLOW_MS = slowFrameMs();
    if (SLOW_MS) out(`  giả khung chậm: mỗi khung bận thêm ${SLOW_MS} ms`);
    await T.send("Page.addScriptToEvaluateOnNewDocument", {
      source: `try { localStorage.setItem("tg_quality", "mid"); localStorage.setItem("tg_newbie_guide_dismissed", "1"); } catch (e) { /* about:blank: không có localStorage, KHÔNG được ném lỗi (ở một lõi sự kiện này kịp vào T.errors và làm đỏ oan) */ }
        window.__frames = []; window.__stepLog = []; (() => { let last = performance.now(); const f = (t) => { window.__frames.push(Math.round(t - last)); last = t; const sc = window.__scene; window.__stepLog.push(sc && sc.scenery ? sc.scenery.steps : -1); requestAnimationFrame(f); }; requestAnimationFrame(f); })();${slowFrameSource(SLOW_MS)}`,
    });
    // Các ca đếm cây ở Kiếm Trạch tắt kỳ cảnh: kỳ cảnh (bật mặc định, mục 108) ẩn vài cây ở chân kiếm khổng lồ nên số cây hiện khác số ô cây. Vòng "gói thật" vẫn chạy với kỳ cảnh.
    const KHONG_KY_CANH = "&kycanh=0&khudancu=0";
    const open = async (query: string) => {
      await T.send("Page.navigate", { url: `http://127.0.0.1:${PORT}/?${query}${KHONG_KY_CANH}` });
      await T.waitFor(
        `!!window.__scene && !!window.__scene.state?.players`,
        "cảnh dựng xong",
        60000,
      );
      await T.waitFor(
        `(window.__scene.visualTrees || []).length > 100`,
        "cây sprite dựng xong",
        60000,
      );
    };
    // ô đá mặc định còn trong lớp `decor` (visualLayers[1]; GID 622, `getTilesWithin` bỏ qua ô null do `removeTileAt` để lại) và số ô T.Rock của bản đồ (T.Rock = 5)
    // Đảo bay (#2989) vẽ lại lớp \`decor\` ở ô đảo (cả ô bị vật chiếm), ngoài phần việc của cảnh quan: hai phép đọc dưới đây bỏ các ô đó (\`skip\`, khoá \`mapId:x,y\`)
    const DAO = JSON.stringify(
      [SKY_ISLAND_TILES, SKY_ISLAND_BLOCKED].flatMap((bang) =>
        Object.entries(bang).flatMap(([id, ds]) => ds.map((o) => `${id}:${o.x},${o.y}`)),
      ),
    );
    const DECOR_ROCK_TILES = `(() => { const sc = window.__scene; const skip = new Set(${DAO}); const l = sc.visualLayers[1]; return l.getTilesWithin(0, 0, l.tilemap.width, l.tilemap.height).filter((t) => t.index === 622 && !skip.has(sc.map.def.id + ':' + t.x + ',' + t.y)).length; })()`;
    const ROCK_CELLS = `window.__scene.map.tiles.reduce((n, t) => n + (t === 5 ? 1 : 0), 0)`;
    // lát 3b: đá 1x1 vẽ bằng Ô gid của tờ cảnh quan (hàng >= 28 của ảnh đã nối: gid >= firstgid 10 + 28 x 22 = 626) thay GID 622 trong lớp \`decor\`. Trả [số ô, số ô lật ngang, số ô KHÔNG nằm trên ô T.Rock]
    // A (#2261, c): bật `?scenery=1` thì lớp `decor` CHỈ đổi đúng các ô thay thế (đá, thảm). Trả danh sách MỌI ô mà gid của lớp KHÁC dữ liệu `visual.json` (đã bỏ ô thân / tán cây: 0 = ô trống, trong lớp là `null` nên đọc ra -1):
    // [x, y, gid đang vẽ (-1 = đã gỡ), gid nguồn, loại ô logic T, lật ngang]. Lát 3b: đá 1x1 thành ô gid tờ cảnh quan (hàng >= 28 của ảnh đã nối: gid >= firstgid 10 + 28 x 22 = 626) thay GID 622; đá tảng bị gỡ (-1); lát 3b-2: thảm vào ô nguồn trống.
    const DECOR_CHANGES = `(() => { const sc = window.__scene; const l = sc.visualLayers[1]; const vm = sc.visualMap; const w = vm.width; const out = []; const skip = new Set(${DAO}); for (let y = 0; y < vm.height; y++) for (let x = 0; x < w; x++) { const t = l.getTileAt(x, y, true); const idx = t ? t.index : -1; const src = vm.decor[y * w + x]; const want = src === 620 || src === 621 ? 0 : src; if (idx !== (want || -1) && (idx >= 626 || !skip.has(sc.map.def.id + ':' + x + ',' + y))) out.push([x, y, idx, src, sc.map.tiles[y * sc.map.def.w + x], t && t.flipX ? 1 : 0]); } return out; })()`;
    /** Gid đầu tiên của tờ cảnh quan: hàng 28 (số hàng của tileset gốc 396 x 504) của ảnh đã nối, \`firstgid\` 10, 22 cột. */
    const SCENERY_GID_BASE = 10 + 28 * 22;
    const T_TALL = 1; // T.TallGrass (shared/src/map.ts)
    const tilesHash = `(() => { const t = window.__scene.map.tiles; let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t[i]; h = Math.imul(h, 16777619); } return h >>> 0; })()`;
    // Bản đồ đang CHẠY thật phải đúng bản đồ xin bằng `?map=`: `mockStartMapId` âm thầm lùi về `lac_ha` với id lạ, nên mọi số "gói thật"
    // in ra sẽ là của `lac_ha` (xanh GIẢ, #2162). Gọi sau MỖI lần mở `?map=<id>`, trước khi đọc bất kỳ số đo nào.
    const mustBeOnMap = async (mapId: string) => {
      const actual = await ev(`window.__scene.map.def.id`);
      must(
        actual === mapId,
        `xin ?map=${mapId} nhưng cảnh đang chạy bản đồ ${JSON.stringify(actual)} (mockStartMapId lùi về lac_ha?): mọi số đo sau đó là của bản đồ khác`,
      );
    };

    if (PHAN === "loi") {
      // ---------------------------------------------------------------- 0. mặc định: không đổi gì
      await open("map=kiem_trach&crowd=3&debug=1&visual=1&scenery=0"); // L5 PR3: mặc định BẬT nên ca "không đổi gì" phải TẮT tường minh
      await mustBeOnMap("kiem_trach");
      await sleep(2500);
      const d0 = JSON.parse(
        String(
          await ev(
            `JSON.stringify({ sc: !!window.__scene.scenery, occ: !!window.__scene.occ, n: window.__scene.visualTrees.length, tinted: window.__scene.visualTrees.filter((t) => t.tintTopLeft !== 0xffffff).length, scales: [...new Set(window.__scene.visualTrees.map((t) => t.scaleX))] })`,
          ),
        ),
      );
      out(`  mặc định: ${JSON.stringify(d0)}`);
      must(d0.sc === false && d0.occ === false, "mặc định phải không có cảnh quan / bộ mờ");
      must(
        d0.tinted === 0 && d0.scales.length === 1,
        "mặc định mọi cây phải cùng cỡ và không nhuộm",
      );
      // A (#2261, c): cờ TẮT thì lưới decor hôm nay không đổi MỘT ô nào so với dữ liệu visual.json (đã bỏ ô thân cây)
      const d0Changes = (await ev(DECOR_CHANGES)) as number[][];
      must(
        d0Changes.length === 0,
        `mặc định (không ?scenery=1): lớp decor lệch dữ liệu visual.json ở ${d0Changes.length} ô`,
      );
      ok(
        `mặc định (không ?scenery=1): ${d0.n} cây mặc định, không nhuộm, cùng cỡ, không cảnh quan, lớp decor không đổi một ô`,
      );

      // ---------------------------------------------------------------- 1. ?scenery=1: chia lát
      await T.send("Page.navigate", { url: "about:blank" });
      await T.send("Page.navigate", {
        url: `http://127.0.0.1:${PORT}/?map=kiem_trach&crowd=3&debug=1&visual=1&scenery=1${KHONG_KY_CANH}`,
      });
      await T.waitFor(
        `!!window.__scene && !!window.__scene.state?.players`,
        "cảnh dựng xong",
        60000,
      );
      await mustBeOnMap("kiem_trach");
      await T.waitFor(
        `(window.__scene.visualTrees || []).length > 100`,
        "cây sprite dựng xong",
        60000,
      );
      const hashBefore = Number(await ev(tilesHash));
      const f0 = Number(await ev(`window.__frames.length`)); // chỉ tính khung TỪ LÚC cây mặc định đã dựng (loại khung tải trang)
      const t0 = Date.now();
      await T.waitFor(
        `!!window.__scene.scenery && window.__scene.scenery.state !== "running" && !window.__scene.scenery.thamPending`,
        "cảnh quan rải xong",
        45000,
      );
      const wall = Date.now() - t0;
      const st = JSON.parse(String(await ev(`JSON.stringify(window.__scene.scenery)`)));
      out(`  cảnh quan: ${JSON.stringify(st)} (chờ ${wall} ms)`);
      must(
        st.state === "done",
        `cảnh quan phải thay cây (state ${st.state}; phủ ${st.covered} / ${st.treeCells})`,
      );
      must(
        st.source === "temp" && sceneryHits === 0,
        `gói không có scenery.json thì dùng catalog tạm và KHÔNG tải tệp (source ${st.source}, ${sceneryHits} lần xin)`,
      );
      must(st.steps >= 100, `việc rải phải chia NHIỀU lát (>= 100), thấy ${st.steps}`);
      // tiến độ TRẢI QUA nhiều khung (ngân sách mỗi khung), không xong trong một khung: đếm số giá trị `steps` khác nhau thấy ở các khung liên tiếp
      const progress = (
        JSON.parse(String(await ev(`JSON.stringify(window.__stepLog)`))) as number[]
      ).filter((v) => v > 0);
      const distinct = new Set(progress).size;
      out(`  tiến độ rải thấy ở ${distinct} khung khác nhau (tối đa ${Math.max(...progress)} lát)`);
      must(
        distinct >= 3,
        `việc rải phải trải qua >= 3 khung (ngân sách mỗi khung), thấy ${distinct}`,
      );
      ok(`việc rải trải qua ${distinct} khung (không dựng một lần trong một khung)`);
      ok(
        `việc rải chia ${st.steps} lát, tổng ${st.ms.toFixed(0)} ms CPU (CPU 4x), thay cây trong ${st.applyMs.toFixed(0)} ms`,
      );
      // phần việc riêng của bộ rải trong MỘT khung (đo trong trang): KHÔNG phụ thuộc nhịp khung của cả trang nên xanh được ở mọi tốc độ máy
      must(
        st.maxStepMs <= MAX_STEP_SHARE * st.ms && st.maxStepMs <= MAX_STEP_MS,
        `một lần gọi bộ rải mất ${st.maxStepMs.toFixed(1)} ms trên tổng ${st.ms.toFixed(1)} ms (> ${MAX_STEP_SHARE * 100} % hoặc > ${MAX_STEP_MS} ms): việc rải không được chia lát`,
      );
      ok(
        `lần gọi bộ rải lâu nhất trong một khung ${st.maxStepMs.toFixed(1)} ms = ${((100 * st.maxStepMs) / st.ms).toFixed(0)} % của tổng ${st.ms.toFixed(0)} ms (chia ${st.steps} lát; <= ${MAX_STEP_SHARE * 100} %)`,
      );
      const jobFrames: number[] = JSON.parse(
        String(await ev(`JSON.stringify(window.__frames.slice(${f0}))`)),
      );
      must(jobFrames.length >= 3, `quá ít khung lấy mẫu (${jobFrames.length})`);
      must(
        st.applyMs < 250,
        `thay cây mất ${st.applyMs.toFixed(0)} ms trong MỘT khung (CPU 4x): quá lâu, cần chia lát`,
      );
      ok("thay cây trong một khung dưới 250 ms ở CPU 4x");
      // cây mặc định đã thay được huỷ DẦN rồi hết (không rò sprite)
      await T.waitFor(
        `window.__scene.retiringTrees.length === 0`,
        "huỷ hết cây mặc định đã thay",
        15000,
      );
      ok("cây mặc định đã thay được huỷ hết (không rò sprite)");
      // khung dài nhất trong lúc rải + thay cây so với trang ĐỨNG YÊN cùng lượt chạy (cùng tốc độ máy, cùng tải): cảnh quan không được tạo khung dài hơn hẳn mức nền
      const f1 = Number(await ev(`window.__frames.length`));
      await sleep(1500);
      const idleFrames: number[] = JSON.parse(
        String(await ev(`JSON.stringify(window.__frames.slice(${f1}))`)),
      );
      const worst = Math.max(...jobFrames);
      const idleWorst = Math.max(...idleFrames, 0);
      const limit = Math.max(MAX_FRAME_MS, 2 * idleWorst + MAX_FRAME_MS);
      out(
        `  khung dài nhất trong lúc rải + thay cây: ${worst} ms (${jobFrames.length} khung); trang đứng yên: ${idleWorst} ms (${idleFrames.length} khung); ngưỡng ${limit} ms`,
      );
      must(idleFrames.length >= 3, `trang đứng yên quá ít khung (${idleFrames.length})`);
      must(
        worst <= limit,
        `khung dài nhất ${worst} ms > ${limit} ms (2 x nền ${idleWorst} ms + ${MAX_FRAME_MS}): việc rải / thay cây chiếm khung quá lâu`,
      );
      ok(
        `khung dài nhất khi rải + thay cây ${worst} ms <= ${limit} ms (nền đứng yên ${idleWorst} ms)`,
      );

      // ---------------------------------------------------------------- 2. phủ đúng, nhiều loài, có cổ thụ
      must(
        st.covered === st.treeCells,
        `khuôn phủ ${st.covered} ô, bản đồ có ${st.treeCells} ô cây`,
      );
      ok(`khuôn phủ ĐÚNG ${st.treeCells} ô cây (không thiếu, không thừa)`);
      const look = JSON.parse(
        String(
          await ev(
            `JSON.stringify({ n: window.__scene.visualTrees.length, tints: [...new Set(window.__scene.visualTrees.map((t) => t.tintTopLeft))].length, tall: window.__scene.visualTrees.filter((t) => t.displayHeight >= 96).length, huge: window.__scene.visualTrees.filter((t) => t.displayHeight >= 128).length, destroyed: window.__scene.visualTrees.filter((t) => !t.scene).length })`,
          ),
        ),
      );
      out(`  cây sau khi thay: ${JSON.stringify(look)}`);
      must(look.destroyed === 0, "không được còn sprite đã huỷ trong danh sách cây");
      must(look.tints >= 5, `cần nhiều màu / loài (>= 5), thấy ${look.tints}`);
      must(
        look.tall >= 10 && look.huge >= 1,
        `cần cổ thụ (>= 10 cây cao >= 96 px, >= 1 cây 128 px), thấy ${look.tall} / ${look.huge}`,
      );
      ok(
        `nhiều loài (${look.tints} màu nhuộm), ${look.tall} cổ thụ cao >= 3 ô (${look.huge} cây 3x3)`,
      );

      // ---------------------------------------------------------------- 3. va chạm không đổi
      const hashAfter = Number(await ev(tilesHash));
      must(hashAfter === hashBefore, "map.tiles đã đổi: đồ hoạ KHÔNG được đổi va chạm");
      ok("va chạm KHÔNG đổi: map.tiles y hệt trước và sau khi thay cây");

      // ---------------------------------------------------------------- 4. cổ thụ vào bộ mờ che người
      must(
        Boolean(await ev(`!!window.__scene.occ`)),
        "có cổ thụ cao >= 3 ô thì phải có bộ mờ che người",
      );
      const pick = JSON.parse(
        String(
          await ev(`(() => {
          const ts = window.__scene.visualTrees;
          for (let i = 0; i < ts.length; i++) {
            const t = ts[i];
            if (t.displayHeight < 96 || t.x < 300 || t.y < 400) continue;
            if (ts.some((o, j) => j !== i && o.displayHeight >= 96 && Math.abs(o.x - t.x) < 160 && Math.abs(o.y - t.y) < 220)) continue;
            return JSON.stringify({ i, x: t.x, y: t.y });
          }
          return JSON.stringify(null);
        })()`),
        ),
      );
      must(pick !== null, "không tìm được cổ thụ đứng riêng");
      await ev(
        `(() => { const sc = window.__scene; const me = sc.me(); me.x = ${pick.x}; me.y = ${pick.y - 30}; if ('px' in me) { me.px = ${pick.x}; me.py = ${pick.y - 30}; } sc.predX = ${pick.x}; sc.predY = ${pick.y - 30}; sc.corrX = 0; sc.corrY = 0; sc.pending && (sc.pending.length = 0); })()`,
      );
      // chờ theo ĐIỀU KIỆN (khung ghim một lõi dài tới ~150 ms nên cửa sổ 4 s cố định đỏ oan 1 / 8 lượt)
      await T.waitFor(
        `window.__scene.visualTrees[${pick.i}].alpha <= 0.5`,
        "cổ thụ mờ khi người chơi đứng sau",
        30000,
      );
      const a = Number(await ev(`window.__scene.visualTrees[${pick.i}].alpha`));
      must(a <= 0.5 && a >= 0.35, `cổ thụ phải mờ khi người chơi đứng sau (alpha ${a})`);
      ok(`cổ thụ mờ về ${a.toFixed(2)} khi người chơi đứng sau (L3 chạy với cổ thụ thật)`);
    }

    if (PHAN !== "loi") {
      // ---------------------------------------------------------------- 5. bản đồ khác: MỌI bản đồ có `scenery.json` THẬT trong gói
      // Danh sách lấy từ manifest gói đã build (md thật của B / D / G sinh ra ở `client/public/packs/map-<id>/`): thêm bản đồ mới thì tự vào, không phải sửa kịch bản.
      // `kiem_trach` cũng có gói thật: ca này đặt chế độ `real` (manifest + tệp thật), ca 6 sau đó đổi sang gói GIẢ (đặt chế độ riêng mỗi lần).
      const distManifest = JSON.parse(
        readFileSync(path.join(clientDist, "packs/manifest.json"), "utf8"),
      ) as {
        packs: { mapId?: string; files: { path: string }[] }[];
      };
      // Bản đồ chưa mở cổng: client không tải tệp địa hình (`map-files-closed.ts`), `?map=` dựng địa hình tạm theo `seed` dưới hình vẽ tay nên số đo vô nghĩa (#3835).
      // `dung-canh-quan-to.test.ts` kiểm chúng trên tệp thật; chuyển khỏi `CLOSED_MAPS` là tự vào lại đây.
      const dong = new Set(CLOSED_MAPS.map((m) => m.id));
      const realPackMaps = distManifest.packs
        .filter((p) => p.mapId && p.files.some((f) => f.path.endsWith("/scenery.json")))
        .map((p) => p.mapId!)
        .filter((id) => !dong.has(id));
      must(
        realPackMaps.includes("lac_ha"),
        `manifest gói không có scenery.json của lac_ha (có: ${realPackMaps.join(", ")})`,
      );
      sceneryMode = "real";
      const nua = PHAN === "goi1" ? 0 : 1;
      const nuaNay = realPackMaps.filter((_, i) => i % 2 === nua);
      must(nuaNay.length > 0, "nửa danh sách bản đồ rỗng");
      for (const mapId of nuaNay) {
        await T.send("Page.navigate", {
          url: `http://127.0.0.1:${PORT}/?map=${mapId}&crowd=3&debug=1&visual=1&scenery=1`,
        });
        await T.waitFor(
          `!!window.__scene && !!window.__scene.state?.players`,
          "cảnh dựng xong",
          60000,
        );
        await mustBeOnMap(mapId);
        await T.waitFor(
          `!!window.__scene.scenery && window.__scene.scenery.state !== "running" && !window.__scene.scenery.thamPending`,
          "cảnh quan rải xong",
          45000,
        );
        const st2 = JSON.parse(String(await ev(`JSON.stringify(window.__scene.scenery)`)));
        must(
          st2.state === "done" && st2.covered === st2.treeCells,
          `${mapId}: ${JSON.stringify(st2)}`,
        );
        // Bản đồ CÓ `scenery.json` thật (sinh từ docs/canh-quan/<id>.md): phải rải bằng catalog của GÓI, không lùi về catalog tạm; md hỏng kiểu nào làm cả bản đồ
        // giữ cây mặc định ("kept": vd cây Cao 1 làm số ô phủ lệch số ô cây) thì đỏ ở dòng trên, gói không tải được thì đỏ ở dòng này
        must(st2.source === "pack", `${mapId} phải rải bằng gói thật, đang source "${st2.source}"`);
        // L4 (#2141): gói có KHUNG THẬT của tờ cảnh quan (khung khác `tg_tree`) thì cây của loại đó phải vẽ bằng khung thật (`realFrames`, và đúng từng ấy sprite `sc:` trong cảnh); gói chưa có tờ thì
        // không cây nào dùng khung thật. LÁT 3a: cảnh CHẶN (đá) có khung thật thì đá phải thay ĐÚNG số ô `T.Rock` bằng sprite và ô đá mặc định (GID 622 ở lớp `decor`) bị gỡ hết; chưa có khung thật
        // thì không sprite đá nào và ô đá mặc định còn nguyên. Đọc tệp gói trong client/dist để kịch bản tự theo khi I thêm tờ cho bản đồ khác (không phải sửa danh sách ở đây).
        const packJson = JSON.parse(
          readFileSync(path.join(clientDist, "packs", `map-${mapId}`, "scenery.json"), "utf8"),
        ) as {
          kinds: {
            id: string;
            blocks: boolean;
            w: number;
            d: number;
            frames: string[];
            free?: boolean;
          }[];
          frames: Record<string, { x: number; y: number; w: number; h: number; cells?: number[] }>;
          tall?: string[];
        };
        const isReal = (k: { frames: string[] }) => k.frames.every((f) => f !== "tg_tree");
        const treeKinds = packJson.kinds.filter((k) => k.id.includes(".cay."));
        const realKinds = treeKinds.filter(isReal).length;
        const rockKinds = packJson.kinds.filter((k) => k.id.includes(".canh.") && k.blocks);
        const realRockKinds = rockKinds.filter(isReal).length;
        // lát 3b: loại đá 1x1 mà MỌI khung là ô lưới tileset (16 x 16, x = 1 + 18 col, y = 1 + 18 hàng) thì đá của loại đó là Ô của lớp \`decor\`, không sprite
        const onGrid = (f: { x: number; y: number; w: number; h: number } | undefined) =>
          !!f && f.w === 16 && f.h === 16 && (f.x - 1) % 18 === 0 && (f.y - 1) % 18 === 0;
        // lát 3b-3: loại đá NHIỀU ô (đá tảng) mà MỌI khung có `cells` đúng (rộng / 16) x (cao / 16) = chân w x d cũng là Ô (mọi ô khuôn chân của đá là T.Rock nên luôn là ô chặn)
        const cellsOk = (k: (typeof rockKinds)[number]) =>
          k.frames.every((f) => {
            const r = packJson.frames[f];
            return (
              !!r &&
              r.w === 16 * k.w &&
              r.h === 16 * k.d &&
              Array.isArray(r.cells) &&
              r.cells.length === k.w * k.d
            );
          });
        const tileableRock = (k: (typeof rockKinds)[number]) =>
          k.w === 1 && k.d === 1 ? k.frames.every((f) => onGrid(packJson.frames[f])) : cellsOk(k);
        const tileRockKinds = rockKinds.filter(tileableRock).length;
        const scSprites = Number(
          await ev(
            `window.__scene.visualTrees.filter((t) => String(t.frame.name).startsWith("sc:")).length`,
          ),
        );
        must(
          scSprites === st2.realFrames,
          `${mapId}: ${scSprites} sprite khung thật trong cảnh != realFrames ${st2.realFrames}`,
        );
        // ô đá mặc định còn lại ở lớp `decor` (GID 622 = ô đá của gói hình, một ô nhìn mỗi ô `T.Rock`)
        const rockTilesLeft = Number(await ev(DECOR_ROCK_TILES));
        const rockTiles = (st2.rockTiles ?? 0) as number;
        const rockImages = st2.rocks - rockTiles; // đá vẽ bằng sprite (đá tảng, khung ngoài lưới): các sprite \`sc:\` ngoài cây
        /** Cây vẽ bằng KHUNG THẬT: `realFrames` còn gồm cả các đá vẽ bằng sprite (`rockImages`), nên trừ đúng số đó (KHÔNG trừ `st2.rocks`: phần đá là ô lớp decor không nằm trong `realFrames`). */
        // mục 96: cảnh ĐIỂM NHẤN không chặn (`free`: miếu, đèn, cầu...) cũng là sprite khung thật, không phải cây
        const freeImages = (st2.free ?? 0) as number;
        const freeKinds = packJson.kinds.filter((k) => k.free === true).length;
        // so với đúng số bộ rải tính ra ở bậc "mid": khu dân cư (mục 114) không rải gì trong trấn nên Lạc Hà ở bậc này là 0 (loại ngoài trấn chỉ có từ bậc Cao)
        const freeMong = placeScenery(
          getMap(mapId)!,
          sceneryFromPackJson(packJson, mapId).catalog,
          "mid",
          npcSpotsOf(mapId),
        ).floor.filter((p: { kind: { free?: boolean } }) => p.kind.free === true).length as number;
        must(
          freeImages === freeMong && (freeKinds > 0 || freeImages === 0),
          `${mapId}: gói có ${freeKinds} loại cảnh điểm nhấn, bộ rải đặt ${freeMong} mà vẽ ${freeImages} cái`,
        );
        const realTrees = st2.realFrames - rockImages - freeImages;
        must(
          st2.rockCells > 0 && st2.rockCells === Number(await ev(ROCK_CELLS)),
          `${mapId}: rockCells ${st2.rockCells} lệch số ô T.Rock của bản đồ`,
        );
        if (realKinds === 0) {
          must(realTrees === 0, `${mapId}: gói chưa có tờ mà ${realTrees} cây dùng khung thật`);
        } else {
          must(
            realTrees > 0,
            `${mapId}: gói có khung thật cho ${realKinds}/${treeKinds.length} loài cây mà không cây nào vẽ bằng khung thật (${JSON.stringify(st2)})`,
          );
          if (realKinds === treeKinds.length)
            must(
              realTrees === st2.objects,
              `${mapId}: mọi loài cây có khung thật mà chỉ ${realTrees}/${st2.objects} cây vẽ bằng khung thật`,
            );
        }
        if (realRockKinds === 0) {
          must(
            st2.rocks === 0 && st2.rockState === "none" && rockTilesLeft === st2.rockCells,
            `${mapId}: gói chưa có khung thật cho cảnh chặn mà đá bị đổi: ${JSON.stringify(st2)} (ô đá còn ${rockTilesLeft})`,
          );
        } else {
          must(
            st2.rockState === "done" && st2.rocks > 0 && st2.rockCovered === st2.rockCells,
            `${mapId}: gói có khung thật cho ${realRockKinds}/${rockKinds.length} loại cảnh chặn mà đá chưa thay đủ: ${JSON.stringify(st2)}`,
          );
          must(
            rockTilesLeft === 0,
            `${mapId}: đá đã thay bằng sprite / ô mà còn ${rockTilesLeft} ô đá mặc định (đá vẽ chồng hai lớp)`,
          );
        }
        // ---- lát 3b / 3b-2: đọc LỚP DECOR tại các ô đã đổi (A, #2261: gid khớp bảng khung, chỉ đổi đúng ô thay thế)
        const gidOf = (f: string): number | null => {
          const r = packJson.frames[f];
          return onGrid(r) ? 10 + ((r!.y - 1) / 18) * 22 + (r!.x - 1) / 18 : null;
        };
        const gidsOf = (kinds: typeof rockKinds): Set<number> => {
          const set = new Set<number>();
          for (const k of kinds)
            if (k.w === 1 && k.d === 1)
              for (const f of k.frames) {
                const g = gidOf(f);
                if (g !== null) set.add(g);
              }
            else if (cellsOk(k))
              for (const f of k.frames) for (const c of packJson.frames[f]!.cells!) set.add(10 + c);
          return set;
        };
        const thamKinds = packJson.kinds.filter((k) => k.id.includes(".tham."));
        // thảm vẽ được = chân 1x1 và MỌI khung là khung thật trên lưới (gói chưa có tờ: khung tạm, bộ chuyển đổi bỏ cả loại)
        const tileThamKinds = thamKinds.filter(
          (k) => k.w === 1 && k.d === 1 && k.frames.every((f) => onGrid(packJson.frames[f])),
        );
        const changes = (await ev(DECOR_CHANGES)) as number[][];
        const sceneChanges = changes.filter((c) => c[2]! >= SCENERY_GID_BASE);
        const rockCh = sceneChanges.filter((c) => c[4] === 5); // ô đá 1x1 (ô logic T.Rock)
        // mục 96: khóm cỏ cao riêng thay HÌNH bụi mặc định, chỉ ở ô T.TallGrass đã có hình (thảm thì chỉ vào ô nguồn trống)
        const isTallCh = (c: number[]) =>
          c[4] === T_TALL && c[3] !== 0 && c[2]! >= SCENERY_GID_BASE;
        const tallCh = sceneChanges.filter(isTallCh);
        const tallTiles = (st2.tallTiles ?? 0) as number;
        const tallGids = new Set((packJson.tall ?? []).map((f) => gidOf(f)));
        must(
          tallCh.length === tallTiles &&
            tallCh.every((c) => tallGids.has(c[2]!)) &&
            (tallGids.size > 0 ? tallTiles > 0 : tallTiles === 0),
          `${mapId}: ${tallCh.length} ô cỏ cao gid tờ != tallTiles ${tallTiles}, hoặc gid lạ (gói có ${tallGids.size} khóm)`,
        );
        const thamCh = sceneChanges.filter((c) => c[4] !== 5 && !isTallCh(c)); // thảm
        const thamTiles = (st2.thamTiles ?? 0) as number;
        const thamOcc = (st2.thamOccupied ?? 0) as number;
        // (c) lớp decor chỉ đổi đúng ô thay thế: đá (mọi ô T.Rock: đổi gid hoặc gỡ cho đá tảng) + thảm (ô nguồn TRỐNG); không ô nào khác
        const stray = changes.filter(
          (c) => !(c[4] === 5 || isTallCh(c) || (c[3] === 0 && c[2]! >= SCENERY_GID_BASE)),
        );
        const wantRockCells = realRockKinds > 0 ? st2.rockCells : 0;
        must(
          stray.length === 0 && changes.length === wantRockCells + thamTiles + tallTiles,
          `${mapId}: lớp decor lệch dữ liệu ở ${changes.length} ô (${stray.length} ô ngoài đá / thảm), cần đúng ${wantRockCells} ô đá + ${thamTiles} thảm + ${tallTiles} cỏ cao`,
        );
        // đá: ô gid tờ nằm trên ô T.Rock, thay GID 622, đúng số Ô `rockTileCells`, gid thuộc tập tính từ KHUNG của đá 1x1 (firstgid + hàng * 22 + cột) và từ `cells` của đá nhiều ô (firstgid + cells[i])
        const rockGids = gidsOf(rockKinds);
        const rockTileCells = (st2.rockTileCells ?? 0) as number;
        must(
          rockCh.length === rockTileCells &&
            rockCh.every((c) => c[3] === 622 && rockGids.has(c[2]!)),
          `${mapId}: ${rockCh.length} ô đá gid tờ trong lớp decor != rockTileCells ${rockTileCells}, hoặc gid không khớp bảng khung / cells [${[...rockGids].join(",")}]`,
        );
        must(
          tileRockKinds > 0 ? rockTiles > 0 && rockTileCells >= rockTiles : rockTiles === 0,
          `${mapId}: ${tileRockKinds} loại đá vẽ được bằng ô mà rockTiles = ${rockTiles}: ${JSON.stringify(st2)}`,
        );
        // mọi loại đá của gói vẽ được bằng ô (1x1 trên lưới / nhiều ô có `cells`) thì KHÔNG đá nào còn là sprite (đá tảng 2x2 cũng là ô khi mọi ô khuôn chân chặn)
        if (rockKinds.length > 0 && tileRockKinds === rockKinds.length)
          must(
            rockImages === 0,
            `${mapId}: mọi loại đá đều vẽ được bằng ô mà còn ${rockImages} đá là sprite: ${JSON.stringify(st2)}`,
          );
        // thảm: đúng số `thamTiles`, vào ô nguồn TRỐNG (không đè cỏ cao / đá / thân cây), ô logic không chặn (nước / cây / đá), gid thuộc tập tính từ khung của các loại thảm; không thảm nào bỏ vì ngoài lưới
        const thamGids = gidsOf(thamKinds);
        must(
          thamCh.length === thamTiles &&
            thamCh.every((c) => c[3] === 0 && ![3, 4, 5].includes(c[4]!) && thamGids.has(c[2]!)),
          `${mapId}: ${thamCh.length} ô thảm trong lớp decor != thamTiles ${thamTiles}, hoặc có thảm đè ô đã có gì / ô chặn / gid lạ (gid khung [${[...thamGids].join(",")}])`,
        );
        must(
          tileThamKinds.length > 0 ? thamTiles > 0 : thamTiles === 0,
          `${mapId}: ${tileThamKinds.length} loại thảm 1x1 trên lưới mà thamTiles = ${thamTiles}: ${JSON.stringify(st2)}`,
        );
        must(
          (st2.thamUndrawable ?? 0) === 0 && thamOcc <= Math.ceil(0.1 * (thamTiles + thamOcc)),
          `${mapId}: thảm bỏ vì ngoài lưới ${st2.thamUndrawable} hoặc vì ô nguồn không trống ${thamOcc}/${thamTiles + thamOcc} (> 10 %)`,
        );
        // vùng gió (`noFlip`): cây, cỏ, đá ngả cùng một hướng nên KHÔNG ô nào được lật
        const noFlip =
          JSON.parse(readFileSync(path.join(clientDist, `packs/map-${mapId}/scenery.json`), "utf8"))
            .noFlip === true;
        for (const [name, list] of [
          ["đá", rockCh],
          ["thảm", thamCh],
          ["cỏ cao", tallCh],
        ] as const)
          if (list.length >= 40) {
            const flipped = list.filter((c) => c[5] === 1).length;
            must(
              noFlip ? flipped === 0 : flipped > 0 && flipped < list.length,
              `${mapId}: ô ${name} ${noFlip ? "bị lật dù gói đặt noFlip" : "không lật xen kẽ"} (${flipped}/${list.length})`,
            );
          }
        ok(
          `${mapId} cũng chạy bằng GÓI THẬT: ${st2.objects} vật, phủ ${st2.treeCells} ô cây${realKinds > 0 ? `, ${realTrees} cây vẽ bằng KHUNG THẬT (${realKinds}/${treeKinds.length} loài)` : ""}${st2.rocks > 0 ? `; ${st2.rocks} đá (${rockTiles} là Ô lớp decor chiếm ${rockTileCells} ô, ${rockImages} sprite) thay ${st2.rockCells} ô đá (${realRockKinds}/${rockKinds.length} loại), ô đá mặc định còn ${rockTilesLeft}, ghi ô ${Number(st2.putMs ?? 0).toFixed(1)} ms / áp dụng ${Number(st2.applyMs).toFixed(1)} ms` : ""}${thamTiles > 0 ? `; ${thamTiles} thảm là Ô lớp decor (bỏ ${thamOcc} vì ô nguồn không trống)` : ""}${tallTiles > 0 ? `; ${tallTiles} khóm cỏ cao riêng` : ""}${freeImages > 0 ? `; ${freeImages} cảnh điểm nhấn` : ""}`,
        );
      }

      // Mục 104: mọi bản đồ đã duyệt nên KHÔNG cờ vẫn rải bằng gói THẬT (ba bản đồ đất yêu tộc từng chờ duyệt ở #2612; danh sách chờ: `scenery-approval.ts`)
      for (const mapId of PHAN === "goi2"
        ? ["u_hung_linh", "liet_ho_hoang", "linh_vien_son", "lac_ha"]
        : []) {
        await T.send("Page.navigate", { url: "about:blank" });
        await T.send("Page.navigate", {
          url: `http://127.0.0.1:${PORT}/?map=${mapId}&crowd=3&debug=1&visual=1`,
        });
        await T.waitFor(
          `!!window.__scene && !!window.__scene.state?.players`,
          "cảnh dựng xong",
          60000,
        );
        await mustBeOnMap(mapId);
        await T.waitFor(
          `!!window.__scene.scenery && window.__scene.scenery.state !== "running"`,
          "cảnh quan quyết xong",
          45000,
        );
        const st3 = JSON.parse(String(await ev(`JSON.stringify(window.__scene.scenery)`)));
        must(
          st3.state === "done" && st3.source === "pack",
          `${mapId} không cờ: muốn rải bằng gói, đang ${JSON.stringify(st3)}`,
        );
        ok(`${mapId} không cờ: ${st3.state} (${st3.source})`);
      }
    }

    if (PHAN === "loi") {
      // ---------------------------------------------------------------- 6. L1b: gói có `scenery.json`
      const runPack = async (mode: typeof sceneryMode, flag = "1") => {
        sceneryMode = mode;
        sceneryHits = 0;
        await T.send("Page.navigate", { url: "about:blank" });
        await T.send("Page.navigate", {
          url: `http://127.0.0.1:${PORT}/?map=kiem_trach&crowd=3&debug=1&visual=1${flag === "" ? "" : `&scenery=${flag}`}${KHONG_KY_CANH}`,
        });
        await T.waitFor(
          `!!window.__scene && !!window.__scene.state?.players`,
          "cảnh dựng xong",
          60000,
        );
        await mustBeOnMap("kiem_trach");
        await T.waitFor(
          `!!window.__scene.scenery && window.__scene.scenery.state !== "running" && !window.__scene.scenery.thamPending`,
          `cảnh quan rải xong (${mode})`,
          60000,
        );
        const hashB = Number(await ev(tilesHash));
        const s6 = JSON.parse(String(await ev(`JSON.stringify(window.__scene.scenery)`)));
        const tints: number[] = JSON.parse(
          String(
            await ev(
              `JSON.stringify([...new Set(window.__scene.visualTrees.map((t) => t.tintTopLeft))])`,
            ),
          ),
        );
        const hashA = Number(await ev(tilesHash));
        return { s: s6, tints, hashSame: hashA === hashB, hits: sceneryHits };
      };
      // 6a. gói CÓ scenery.json (md mẫu: tùng, ĐÀO hồng, cây khô, cổ thụ 2x2, đại thụ 3x3; thảm + đá bị bỏ vì chưa có hình)
      const good = await runPack("good");
      out(
        `  gói có scenery.json: ${JSON.stringify(good.s)} tints=${good.tints.length} xin=${good.hits}`,
      );
      must(good.hits >= 1, "gói có scenery.json mà client không xin tệp");
      must(
        good.s.source === "pack",
        `phải rải bằng catalog của gói (source ${good.s.source}, lỗi ${good.s.error})`,
      );
      must(
        good.s.state === "done" && good.s.covered === good.s.treeCells,
        `gói: ${JSON.stringify(good.s)}`,
      );
      must(
        good.tints.includes(0xffc0d0),
        "thiếu màu hồng của cây đào (chỉ có trong gói), catalog của gói chưa được dùng",
      );
      must(
        !good.tints.includes(0xffb890),
        "còn màu của catalog tạm (phong): phải dùng catalog của gói thay hẳn",
      );
      must(good.hashSame, "map.tiles đổi: đồ hoạ KHÔNG được đổi va chạm");
      ok(
        `gói có scenery.json: rải bằng catalog của gói (${good.tints.length} màu, có hồng đào), phủ đúng ${good.s.treeCells} ô cây, va chạm không đổi`,
      );
      // 6b. tệp rỗng (kinds []) và 6c. không phải JSON: catalog tạm, vẫn thay cây
      for (const mode of ["empty", "badjson"] as const) {
        const r = await runPack(mode);
        must(r.hits >= 1, `${mode}: client không xin tệp`);
        must(
          r.s.source === "temp-fallback" && r.s.state === "done" && r.s.covered === r.s.treeCells,
          `${mode}: phải dùng catalog tạm và vẫn thay cây: ${JSON.stringify(r.s)}`,
        );
        must(
          r.tints.includes(0xffb890) && !r.tints.includes(0xffc0d0),
          `${mode}: màu phải là của catalog tạm`,
        );
        ok(
          `gói có scenery.json ${mode === "empty" ? "RỖNG" : "KHÔNG phải JSON"}: dùng catalog tạm, vẫn thay cây, không lỗi`,
        );
      }
      // 6d. gỡ tệp khỏi gói: lại như cũ (không xin tệp)
      const gone = await runPack("none");
      must(
        gone.hits === 0 && gone.s.source === "temp",
        `gói không có tệp: ${JSON.stringify(gone.s)} xin=${gone.hits}`,
      );
      ok("gói không có scenery.json: catalog tạm và KHÔNG tải tệp");

      // 6e. PR1 của L5 (A, 19/12; `docs/THIET_KE_CANH_DA_DANG.md` mục "L5" điều kiện 5): chế độ `?scenery=auto` = đường người chơi sẽ thấy khi bật mặc định: CHỈ gói THẬT (mọi cây có khung thật),
      // thiếu / hỏng / rỗng / còn cây hình tạm thì BỎ HẲN (state "kept", source "none"), giữ cây mặc định, KHÔNG hình tạm, không lỗi trang; `?scenery=0` và không cờ: \`scenery\` giữ undefined (cổng perf-scenery của C dựa vào đó).
      const defaultsOf = async () =>
        Number(
          await ev(
            `window.__scene.visualTrees.filter((t) => t.frame.name === "tg-tree" && t.visible).length`,
          ),
        );
      const scSpritesOf = async () =>
        Number(
          await ev(
            `window.__scene.visualTrees.filter((t) => String(t.frame.name).startsWith("sc:")).length`,
          ),
        );
      const treeCellsOf = Number(
        await ev(`window.__scene.map.tiles.reduce((n, t) => n + (t === 4 ? 1 : 0), 0)`),
      );
      // gói chưa đủ khung thật (md mẫu: cây còn hình tạm có `looks`), tệp rỗng, hỏng, không có: bỏ hẳn
      for (const mode of ["good", "empty", "badjson", "none"] as const) {
        const r = await runPack(mode, "auto");
        must(
          r.s.state === "kept" && r.s.source === "none" && typeof r.s.error === "string",
          `auto + gói "${mode}": phải bỏ hẳn (kept / none) kèm lý do: ${JSON.stringify(r.s)}`,
        );
        must(
          r.s.objects === 0 && r.s.rocks === undefined && r.s.thamTiles === undefined,
          `auto + "${mode}": không được rải gì: ${JSON.stringify(r.s)}`,
        );
        must(
          r.tints.every((t) => t === 0xffffff),
          `auto + gói "${mode}": cây không được nhuộm (hình tạm): ${JSON.stringify(r.tints)}`,
        );
        must(
          (await defaultsOf()) === treeCellsOf && (await scSpritesOf()) === 0,
          `auto + gói "${mode}": phải giữ ${treeCellsOf} cây mặc định, không sprite khung thật`,
        );
        must(r.hashSame, `auto + gói "${mode}": map.tiles đổi`);
        ok(
          `?scenery=auto + gói "${mode}": bỏ hẳn (${r.s.error}), giữ ${treeCellsOf} cây mặc định, không hình tạm`,
        );
      }
      // gói đủ khung thật cho MỌI cây (bảng khung giả): auto nhận như `?scenery=1`
      const autoReal = await runPack("frames", "auto");
      must(
        autoReal.s.state === "done" &&
          autoReal.s.source === "pack" &&
          autoReal.s.covered === autoReal.s.treeCells,
        `auto + gói đủ khung thật: phải rải bằng gói: ${JSON.stringify(autoReal.s)}`,
      );
      ok(
        `?scenery=auto + gói đủ khung thật: rải bằng gói (${autoReal.s.objects} cây), như ?scenery=1`,
      );
      // tệp thật của kiem_trach: theo CHÍNH tệp (còn cây hình tạm thì bỏ hẳn; khi I nối tờ thì tự thành "done")
      const realPack = JSON.parse(
        readFileSync(path.join(clientDist, "packs", "map-kiem_trach", "scenery.json"), "utf8"),
      ) as { looks?: Record<string, unknown> };
      const hasTempTrees = Object.keys(realPack.looks ?? {}).length > 0;
      const autoFile = await runPack("real", "auto");
      must(
        hasTempTrees
          ? autoFile.s.state === "kept" && autoFile.s.source === "none"
          : autoFile.s.state === "done" && autoFile.s.source === "pack",
        `auto + tệp THẬT của kiem_trach (cây hình tạm: ${hasTempTrees}): ${JSON.stringify(autoFile.s)}`,
      );
      ok(
        `?scenery=auto + tệp thật của kiem_trach (${hasTempTrees ? "còn cây hình tạm" : "đủ khung thật"}): ${autoFile.s.state} / ${autoFile.s.source}`,
      );
      // cờ TẮT `?scenery=0`: `scenery` giữ undefined, không sprite cảnh quan, đúng cây mặc định (cổng `perf-scenery` của C dựa vào đó)
      {
        sceneryMode = "good";
        await T.send("Page.navigate", { url: "about:blank" });
        await T.send("Page.navigate", {
          url: `http://127.0.0.1:${PORT}/?map=kiem_trach&crowd=3&debug=1&visual=1&scenery=0${KHONG_KY_CANH}`,
        });
        await T.waitFor(
          `!!window.__scene && !!window.__scene.state?.players && window.__scene.visualTrees.length > 0`,
          "cảnh dựng xong",
          60000,
        );
        await sleep(2500);
        must(
          (await ev(`window.__scene.scenery === undefined`)) === true &&
            (await scSpritesOf()) === 0 &&
            (await defaultsOf()) === treeCellsOf,
          "?scenery=0: window.__scene.scenery phải undefined và giữ cây mặc định",
        );
        ok(`cờ tắt (?scenery=0): scenery = undefined, ${treeCellsOf} cây mặc định`);
      }
      // L5 PR3 (đảo mặc định, CÓ CHỦ Ý đổi ca "không cờ": trước PR3 giữ `undefined`): KHÔNG cờ = chế độ `auto`, y hệt `?scenery=auto`: gói THẬT thì rải, thiếu / còn hình tạm thì bỏ hẳn
      for (const mode of ["good", "frames", "none"] as const) {
        const r = await runPack(mode, "");
        const keep = mode !== "frames";
        must(
          keep
            ? r.s.state === "kept" && r.s.source === "none" && (await scSpritesOf()) === 0
            : r.s.state === "done" && r.s.source === "pack" && r.s.covered === r.s.treeCells,
          `không cờ + gói "${mode}": phải như ?scenery=auto (${keep ? "bỏ hẳn" : "rải bằng gói"}): ${JSON.stringify(r.s)}`,
        );
        ok(`không cờ + gói "${mode}": như ?scenery=auto (${r.s.state} / ${r.s.source})`);
      }

      // ---------------------------------------------------------------- 7. L4 (#2141): gói có KHUNG THẬT của tờ cảnh quan
      // 7a. khung nằm trong ảnh: mọi cây vẽ bằng ĐÚNG khung của biến thể (toạ độ cắt, cỡ, điểm neo theo `ax` / `ay`), không nhuộm, không phóng thêm; vẫn phủ đúng ô cây, va chạm không đổi
      const rf = await runPack("frames");
      out(`  gói có khung thật: ${JSON.stringify(rf.s)}`);
      // khung tạm `tg_tree` vẫn nằm trong `frames` của gói (lớp xa còn dùng) nhưng không cây nào vẽ bằng nó
      const expectFrames = Object.fromEntries(
        Object.entries(realFramesJson(300).frames).filter(([nm]) => nm !== "tg_tree"),
      ) as Record<string, { x: number; y: number; w: number; h: number; ax: number; ay: number }>;
      // mỗi tên khung: [cắt x, cắt y, rộng, cao, originY, rộng hiển thị, màu nhuộm (0 / 1)] + MỌI cặp (originX, flipX) đã thấy (cây lật có originX bù `1 - ax / w`)
      const seen: Record<string, { f: number[]; o: [number, boolean][]; ym: number[] }> =
        JSON.parse(
          String(
            await ev(`(() => {
          const out = {};
          for (const t of window.__scene.visualTrees) {
            const e = (out[t.frame.name] ??= { f: [t.frame.cutX, t.frame.cutY, t.frame.width, t.frame.height,
              t.originY, t.displayWidth, t.isTinted ? 1 : 0], o: [], ym: [] });
            if (!e.o.some((p) => p[0] === t.originX && p[1] === t.flipX)) e.o.push([t.originX, t.flipX]);
            if (!e.ym.includes(t.y % 32)) e.ym.push(t.y % 32);
          }
          return JSON.stringify(out);
        })()`),
          ),
        );
      must(
        rf.s.source === "pack" && rf.s.state === "done" && rf.s.covered === rf.s.treeCells,
        `khung thật: phải rải bằng gói và thay cây (${JSON.stringify(rf.s)})`,
      );
      must(
        (rf.s.thamTiles ?? 0) === 0,
        `khung giả chỉ cho cây và đá (thảm còn khung tạm): không thảm nào được vẽ bằng ô (thamTiles ${rf.s.thamTiles})`,
      );
      must(
        (rf.s.rockTiles ?? 0) === 0,
        `khung giả nằm NGOÀI lưới tileset thì đá phải là sprite, không phải ô (rockTiles ${rf.s.rockTiles})`,
      );
      must(
        rf.s.realFrames === rf.s.objects + rf.s.rocks && rf.s.objects > 0,
        `mọi cây và đá phải dùng khung thật (realFrames ${rf.s.realFrames} / objects ${rf.s.objects} + rocks ${rf.s.rocks})`,
      );
      must(
        !Object.keys(seen).includes("tg-tree"),
        `còn cây vẽ bằng khung tạm: ${Object.keys(seen).join(", ")}`,
      );
      const names = Object.keys(seen).sort();
      must(
        names.length === Object.keys(expectFrames).length &&
          names.every((nm) => nm.startsWith("sc:") && expectFrames[nm.slice(3)] !== undefined),
        `khung đã đăng ký ${names.join(", ")} khác khung của gói ${Object.keys(expectFrames).join(", ")}`,
      );
      let flipped = 0;
      for (const nm of names) {
        const e = expectFrames[nm.slice(3)]!;
        const [cx, cy, w, h, oy, dw, tinted] = seen[nm]!.f;
        must(
          cx === e.x && cy === e.y && w === e.w && h === e.h,
          `${nm}: khung cắt (${cx},${cy},${w},${h}) khác khung gói (${e.x},${e.y},${e.w},${e.h})`,
        );
        must(Math.abs(oy - e.ay / e.h) < 1e-6, `${nm}: gốc dọc ${oy} khác ay / h của khung`);
        // vị trí gốc: cây lùi 3 px khỏi đáy ô (y % 32 = 29), cảnh chặn neo ĐÚNG đáy ô (y % 32 = 0)
        const wantYm = nm.includes("_canh_") ? 0 : 29;
        must(
          seen[nm]!.ym.length === 1 && seen[nm]!.ym[0] === wantYm,
          `${nm}: gốc sprite lệch đáy ô (y % 32 = ${seen[nm]!.ym.join(",")}, cần ${wantYm})`,
        );
        // gốc ngang theo `ax / w`; sprite LẬT phải bù `1 - ax / w` (nit của A ở #2245) để gốc thân vẫn đứng đúng ô chân
        for (const [ox, flip] of seen[nm]!.o) {
          if (flip) flipped++;
          const want = flip ? 1 - e.ax / e.w : e.ax / e.w;
          must(
            Math.abs(ox - want) < 1e-6,
            `${nm}: gốc ngang ${ox} (lật ${flip}) khác ${want} theo ax / w của khung`,
          );
        }
        must(
          dw === e.w * 2 && !tinted,
          `${nm}: phải vẽ cỡ gốc x2 (TILE / VISUAL_TILE), không nhuộm (rộng ${dw}, nhuộm ${tinted})`,
        );
      }
      must(flipped > 0, "không có sprite lật nào để kiểm bù gốc ngang (bố cục không có cây lật?)");
      // đá (lát 3a): các khuôn cảnh chặn phủ đúng số ô T.Rock, mọi ô đá mặc định bị gỡ
      must(
        rf.s.rockState === "done" &&
          rf.s.rocks > 0 &&
          rf.s.rockCovered === rf.s.rockCells &&
          rf.s.rockCells === Number(await ev(ROCK_CELLS)),
        `khung thật cho cảnh chặn: đá phải thay đủ (${JSON.stringify(rf.s)})`,
      );
      const rockLeft = Number(await ev(DECOR_ROCK_TILES));
      must(rockLeft === 0, `đá đã thay bằng sprite mà còn ${rockLeft} ô đá mặc định`);
      must(rf.hashSame, "khung thật: map.tiles đổi (đồ hoạ KHÔNG được đổi va chạm)");
      ok(
        `gói có KHUNG THẬT: ${rf.s.objects} cây + ${rf.s.rocks} đá vẽ bằng ${names.length} khung đúng toạ độ / neo (${flipped} cặp lật đã bù), không nhuộm, phủ đúng ${rf.s.treeCells} ô cây và thay ${rf.s.rockCells} ô đá, va chạm không đổi`,
      );
      // 7b. khung TRÀN ra ngoài ảnh (tệp mới mà ảnh tileset cũ trong bộ nhớ đệm): không vẽ ô trống, GIỮ cây mặc định, ghi lý do, không lỗi trang
      const bf = await runPack("badframes");
      out(`  gói có khung ngoài ảnh: ${JSON.stringify(bf.s)}`);
      must(
        bf.s.state === "kept" && typeof bf.s.error === "string" && /ngoài ảnh/.test(bf.s.error),
        `khung ngoài ảnh phải giữ cây mặc định kèm lý do: ${JSON.stringify(bf.s)}`,
      );
      const scLeft = Number(
        await ev(
          `window.__scene.visualTrees.filter((t) => String(t.frame.name).startsWith("sc:")).length`,
        ),
      );
      const defaults = Number(
        await ev(
          `window.__scene.visualTrees.filter((t) => t.frame.name === "tg-tree" && t.visible).length`,
        ),
      );
      must(scLeft === 0, `còn ${scLeft} sprite khung thật dù tệp bị từ chối`);
      must(defaults > 0, "cây mặc định bị mất khi khung thật bị từ chối");
      // đá cũng không bị đổi: sprite dựng lỗi thì ô đá mặc định còn NGUYÊN (gỡ ô đá chỉ sau khi sprite dựng xong)
      const rockKept = Number(await ev(DECOR_ROCK_TILES));
      must(
        bf.s.rockState === "kept" && bf.s.rocks === 0 && rockKept === bf.s.rockCells,
        `khung ngoài ảnh: đá phải giữ ô mặc định (rockState ${bf.s.rockState}, rocks ${bf.s.rocks}, ô đá còn ${rockKept} / ${bf.s.rockCells})`,
      );
      must(bf.hashSame, "khung ngoài ảnh: map.tiles đổi");
      ok(
        `gói có khung ngoài ảnh: giữ ${defaults} cây mặc định, lý do "${bf.s.error}", va chạm không đổi`,
      );

      // ---------------------------------------------------------------- 8. #2628: hiệu ứng thêm của gói (`fx`), cờ riêng `?sceneryfx`, MẶC ĐỊNH BẬT (mục 98), `=0` tắt
      // Bậc của kịch bản là "mid" (`tg_quality`): `TIER_MAX_FX.mid` = 1 nên `lac_ha` (gói thật, dòng `fx` đầu `canh_dao_roi` = `petals`) có ĐÚNG một bộ hạt thêm, 6 hạt / giây
      // (nhịp 12 hạt / 6 = 2 s). `weather=1` vì `debug=1` tắt thời tiết (cờ `weatherPaused` chung cho thời tiết gốc và hiệu ứng thêm).
      sceneryMode = "real";
      const openFx = async (flag: string) => {
        await T.send("Page.navigate", {
          url: `http://127.0.0.1:${PORT}/?map=lac_ha&crowd=3&debug=1&visual=1&scenery=1&weather=1${flag}`,
        });
        await T.waitFor(
          `!!window.__scene && !!window.__scene.state?.players`,
          "cảnh dựng xong",
          60000,
        );
        await T.waitFor(
          `!!window.__scene.scenery && window.__scene.scenery.state !== "running"`,
          "cảnh quan rải xong",
          60000,
        );
        await mustBeOnMap("lac_ha");
      };
      await openFx("&sceneryfx=0");
      const fx0 = JSON.parse(
        String(
          await ev(
            `JSON.stringify({ fx: window.__scene.scenery.fx ?? null, run: window.__scene.sceneryFx ?? null, src: window.__scene.scenery.source })`,
          ),
        ),
      ) as { fx: unknown; run: unknown; src: string };
      must(fx0.src === "pack", `lac_ha phải rải bằng gói thật (source ${fx0.src})`);
      must(
        fx0.fx === null && fx0.run === null,
        `?sceneryfx=0 phải KHÔNG có hiệu ứng thêm: ${JSON.stringify(fx0)}`,
      );
      ok("?sceneryfx=0: không có hiệu ứng thêm (scenery.fx vắng, sceneryFx null)");

      // MẶC ĐỊNH (không cờ): hiệu ứng thêm BẬT
      await openFx("");
      const FX_STATE = `JSON.stringify({ fx: window.__scene.scenery.fx, admitted: window.__scene.fx.stats().admitted })`;
      type FxState = {
        fx: { emitters: { id: string; kind: string; rate: number }[]; played: number };
        admitted: number;
      };
      await T.waitFor(
        `!!window.__scene.scenery.fx && window.__scene.scenery.fx.played >= 1`,
        "bộ hạt thêm phát lần đầu",
        30000,
      );
      const fxa = JSON.parse(String(await ev(FX_STATE))) as FxState;
      must(
        fxa.fx.emitters.length === 1 &&
          fxa.fx.emitters[0]!.kind === "petals" &&
          fxa.fx.emitters[0]!.rate === 6 &&
          fxa.fx.emitters[0]!.id === "lac_ha.fx.canh_dao_roi",
        `bậc Vừa phải có ĐÚNG một bộ hạt thêm (petals, 6 hạt / giây): ${JSON.stringify(fxa.fx.emitters)}`,
      );
      // lần phát THỨ HAI theo đồng hồ thật (nhịp riêng ~2 s): bộ hạt thêm phát LẶP, không chỉ một lần; ngân sách hạt của hệ hiệu ứng thật sự nhận thêm
      await T.waitFor(
        `window.__scene.scenery.fx.played >= ${fxa.fx.played + 1}`,
        "bộ hạt thêm phát lần hai",
        30000,
      );
      const fxb = JSON.parse(String(await ev(FX_STATE))) as FxState;
      must(
        fxb.admitted > fxa.admitted,
        `hệ hiệu ứng không nhận thêm hạt giữa hai lần phát (admitted ${fxa.admitted} -> ${fxb.admitted})`,
      );
      ok(
        `mặc định (không cờ) ở bậc Vừa: 1 bộ hạt thêm (${fxa.fx.emitters[0]!.kind}, ${fxa.fx.emitters[0]!.rate} hạt / giây), phát ${fxb.fx.played} lần, ngân sách nhận thêm ${fxb.admitted - fxa.admitted} lượt`,
      );
    }

    must(T.errors.length === 0, `lỗi trang: ${T.errors.slice(0, 3).join(" | ")}`);
    ok("không có lỗi / ngoại lệ của trang");
  } catch (err) {
    failed = (err as Error).message;
  } finally {
    tab?.close();
    if (chrome) killChrome(chrome);
    await new Promise<void>((r) => httpServer.close(() => r()));
    await removeTmpDirs(chromeDir);
  }
  if (failed) {
    out(`\n✗ ĐỎ: ${failed}`);
    process.exit(1);
  }
  out("\n✓ XANH: cảnh quan đa dạng (L2).");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
