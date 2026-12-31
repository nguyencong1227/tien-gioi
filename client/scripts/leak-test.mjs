/* global console, setTimeout, fetch */
/**
 * Script kiểm tra rò rỉ tài nguyên client (Leak Checker)
 * M5.1, Issue #330, THIET_KE_GIAO_DIEN_DO_HOA.md mục 10 & 12.
 *
 * Kiểm tra:
 * - Ra / vào bí cảnh / bản đồ và mở / đóng modal (kể cả bảng Công pháp nhận sổ chiêu mới mỗi chu kỳ) 20 lần liên tục
 * - Đo lường các chỉ số:
 *   1. Số lượng textures trong Scene Textures Cache
 *   2. Số lượng GameObjects trong Scene Children List
 *   3. Số lượng listeners và tweens
 *   4. Tăng trưởng bộ nhớ JS Heap <= 10% (theo perf-budget.json)
 *
 * Chạy:
 *   node client/scripts/leak-test.mjs [--iterations=20] [--quick]
 *   TG_LEAK_EXTRA="crowd=30&looks=many&avatar=lop" node client/scripts/leak-test.mjs   (nối tham số URL: kiểm rò rỉ với cờ ngoại hình theo lớp bật)
 */

import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URLSearchParams } from "node:url";
import WebSocket from "ws";
import { freePort } from "./free-port.mjs";
import { launchChrome } from "./chrome-launch.mjs";
import { slowFrameMs, slowFrameSource } from "./slow-frame.mjs";
import {
  AVATAR_PACK_URL,
  AVATAR_V2_PACK_URL,
  AVATAR_V2_STORE_STATS_JS,
  avatarPackFile,
  formatLeakStoreLine,
  parseAvatarStats,
  parseLayerStoreStats,
} from "./avatar-perf.mjs";
import { AVATAR_DRIVER_SOURCE, parseAvatarDriverReport } from "./avatar-driver.mjs";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO = path.resolve(__dirname, "../..");
const DIST = path.join(REPO, "client/dist");
const BUDGET_PATH = path.join(REPO, "client/perf-budget.json");
// `TG_LEAK_EXTRA` (vd `crowd=30&looks=many&avatar=lop`): nối tham số URL vào kịch bản để kiểm rò rỉ với một tính năng đang bật (ngoại hình theo lớp: trang canvas, hoạt ảnh `av|...`)

/** Hằng `AVATAR_LAYERS_DEFAULT` đọc từ mã nguồn cờ (Node không nạp thẳng được tệp TS): không tìm thấy thì ném, không đoán. */
export function readAvatarDefault(
  src = fs.readFileSync(path.join(REPO, "client/src/gfx/avatar/avatar-flag.ts"), "utf8"),
) {
  const m = /AVATAR_LAYERS_DEFAULT: boolean = (true|false);/.exec(src);
  if (!m) throw new Error("Không đọc được AVATAR_LAYERS_DEFAULT trong avatar-flag.ts");
  return m[1] === "true";
}

/**
 * Chuỗi nối vào URL và chế độ ngoại hình, theo đúng luật `parseAvatarLayers` (`lop` bật, `cu` tắt, còn lại theo hằng). Bật mà không nêu `crowd`
 * (lượt nightly chạy không biến môi trường khi hằng đã `true`) thì thêm đám bot: không có người thì không có gì ra / vào để đo rò rỉ.
 */
export function leakPlan(raw, def) {
  let extra = String(raw ?? "").replace(/^[?&]/, "");
  const params = new URLSearchParams(extra);
  const value = params.get("avatar");
  const avatarMode = value === "lop" ? true : value === "cu" ? false : def;
  if (avatarMode && !params.has("crowd"))
    extra = [extra, "crowd=30&looks=many"].filter(Boolean).join("&");
  return { avatarMode, query: extra ? `&${extra}` : "" };
}

/**
 * Pha đo chỉ dài vài giây (~20 chu kỳ x 120 ms; `--quick` chỉ 5 chu kỳ, ~0,7 s), ngắn hơn `churnEveryMs` mặc định (4000): không rút ngắn thì không bot nào ra / vào, đường GỠ hàng không được đo.
 * Cùng lý do với nhịp CHÉM (`slashEveryMs` mặc định 1000): `--quick` kết thúc trước nhát chém đầu tiên nên `avatarLoadError` báo "không có tải" dù bot đi lại bình thường (đỏ sẵn ở `main`, #2715).
 */
export const LEAK_CHURN_PLAN = { churnEveryMs: 400, churnAwayMs: 200, slashEveryMs: 200 };

/**
 * Chờ texture CÓ TÊN (không tính texture tạm khoá UUID) ngừng tăng trước mốc "ban đầu" (#2715). Một số texture của ngoại hình theo lớp được tạo LƯỜI ở lần dùng đầu (vd `avatar-fx-slash`
 * ở nhát chém đầu tiên có bot trong khung nhìn): khởi động theo chu kỳ đổi bản đồ liên tục nên nhát chém đầu lúc rơi vào khởi động, lúc rơi vào pha đo, và pha đo báo "+1 texture"
 * dù không rò (đỏ ~25 % lượt cả ở chế độ đầy đủ). Chờ THEO ĐIỀU KIỆN (không đoán số chu kỳ): ở bản đồ gốc, bộ điều khiển bot đang chém, tới khi số texture có tên không đổi `stableMs`.
 */
export const LEAK_TEXTURE_SETTLE = { stableMs: 1500, maxMs: 10000, pollMs: 150 };
/**
 * Texture tạo LƯỜI mà phải CÓ MẶT trước mốc đầu (chờ ở khởi động, tối đa `maxMs`): chỉ riêng "số texture có tên ổn định 1,5 s" vẫn để lọt ~5 % lượt (tờ vệt chém `avatar-fx-slash` tạo khi tờ fx tải
 * xong VÀ có nhát chém đầu trước mắt, máy tải thì trễ hơn 1,5 s) và pha đo báo "+1 texture". Thêm khoá vào đây khi gặp texture lười khác.
 */
export const LEAK_LAZY_TEXTURES = ["avatar-fx-slash"];
/** Biểu thức đếm texture có tên (bỏ khoá UUID của texture tạm) trong cảnh. */
export const NAMED_TEXTURES_JS =
  "Object.keys(window.__scene.textures.list).filter((k) => !/^[0-9a-f]{8}-[0-9a-f]{4}-/.test(k)).length";
/** Biểu thức: các khoá trong `keys` CHƯA có texture trong cảnh. */
export const missingTexturesJs = (keys) =>
  `JSON.stringify(${JSON.stringify(keys)}.filter((k) => !window.__scene.textures.exists(k)))`;

/** Lỗi của báo cáo bot ở pha đo (chuỗi), hoặc null. Báo cáo không có tải thì "không rò" là xanh giả. */
export function avatarLoadError({ ticks, turns, slashes, left }) {
  if (ticks === 0 || turns === 0 || slashes === 0)
    return "Bộ điều khiển bot không đi lại / chém: phép đo rò rỉ không có tải.";
  if (left === 0) return "Không bot nào ra / vào trong pha đo: đường gỡ hàng không được đo.";
  return null;
}

const MIMES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".png": "image/png",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".webmanifest": "application/manifest+json",
};

/**
 * Các bản đồ ngoài mà mỗi chu kỳ dựng lại hình ảnh lần lượt (#408 bước 4): lớp ô, trang trí, nước, sương, thời tiết, ánh sáng của MỖI bản đồ
 * đều phải dỡ sạch khi rời đi (trước đây chỉ Lạc Hà). Phần tử đầu là bản đồ "gốc": hai lần đọc chỉ số (đầu / cuối) đều đọc khi đang ở đó,
 * nếu không số đối tượng khác nhau giữa các bản đồ bị tính nhầm là rò rỉ.
 */
export const LEAK_MAP_IDS = [
  "lac_ha",
  "hac_phong",
  "am_suong",
  "han_van",
  "lang_hoang",
  "uy_van",
  "trieu_khu",
  "u_hon_dien",
  "kiem_trach",
  "thien_mon_ha",
  "ho_lam_hai",
  "ma_xa_hoang",
  "u_hung_linh",
  "liet_ho_hoang",
  "linh_vien_son",
];

/**
 * Số chu kỳ KHỞI ĐỘNG trước khi đọc mốc "ban đầu". Phải >= số bản đồ của `LEAK_MAP_IDS`: chu kỳ thứ `i` dựng bản đồ `i % số bản đồ`, nên khởi động ngắn
 * hơn danh sách thì các bản đồ cuối chỉ được dựng LẦN ĐẦU trong pha đo và texture trang trí `decor-<id>` của chúng (tạo một lần rồi giữ) bị tính nhầm là rò rỉ
 * (19/12: 12 chu kỳ < 15 bản đồ, nightly đỏ `+3 texture`, bão hoà ở +3 dù 20 hay 40 vòng). Tối thiểu 12 vì cùng đợt khởi động còn làm V8 / Phaser nạp bộ
 * nhớ đệm và mỗi chu kỳ phát một chiêu khác trong 12 chiêu.
 */
export const LEAK_WARMUP_CYCLES = Math.max(12, LEAK_MAP_IDS.length);

/** Biểu thức chạy trong trang: đổi `scene.map` sang bản đồ `id` (qua `window.__getMap`) và dựng lại hình ảnh; ném lỗi nếu id không tra được. */
export function rebuildMapExpr(id) {
  return `
    (() => {
      const sc = window.__scene;
      const m = window.__getMap && window.__getMap(${JSON.stringify(id)});
      if (!sc || !m) throw new Error("không tra được bản đồ " + ${JSON.stringify(id)});
      sc.map = m;
      sc.buildMapVisuals();
    })()
  `;
}

/**
 * Trần của hai kho tạo LƯỜI rồi giữ lại (test canh bằng hằng thật `HU_POOL_MAX`, `FX_MAX_EMITTERS`): sprite hình chiêu trong `HuLayer`, emitter của `FxSystem`. Số lượng lớn dần tới
 * đỉnh phát cùng lúc rồi đứng (25/12: +3 ở cả 20 lẫn 40 chu kỳ, #3010), nên cái kho CÒN GIỮ không tính vào đối tượng cơ sở; cái đã rơi khỏi kho mà chưa huỷ thì vẫn tính.
 */
export const LEAK_POOL_LIMITS = { huSprites: 24, fxEmitters: 96 };

/** Số đối tượng của cảnh, không kể những gì các kho tái dùng còn giữ. */
export const baseObjects = (m) =>
  m.gameObjects - (m.bitmapTexts || 0) - (m.huSprites || 0) - (m.fxEmitters || 0);

/**
 * Đánh giá kết quả rò rỉ (hàm thuần logic, dễ test)
 * @param {{ initial: any, final: any, maxHeapGrowthPercent: number, maxDamageNumbers?: number }} params
 * @returns {{ ok: boolean, heapGrowthPercent: number, errors: string[] }}
 */
export function evaluateLeakResults({
  initial,
  final,
  maxHeapGrowthPercent = 10.0,
  maxDamageNumbers = 28,
}) {
  const errors = [];

  // 1. Kiểm tra texture rò rỉ
  if (final.textures > initial.textures) {
    errors.push(
      `Rò rỉ Texture: số texture tăng từ ${initial.textures} lên ${final.textures} (+${final.textures - initial.textures})`,
    );
  }

  // 2. Kiểm tra GameObjects rò rỉ (phân biệt giữa đối tượng cơ sở và pool BitmapText tái dùng)
  const initialBase = baseObjects(initial);
  const finalBase = baseObjects(final);
  const diffBase = finalBase - initialBase;
  if (diffBase > 1) {
    errors.push(
      `Rò rỉ GameObjects cơ sở: số đối tượng tăng từ ${initialBase} lên ${finalBase} (+${diffBase})`,
    );
  }

  for (const [k, limit] of Object.entries(LEAK_POOL_LIMITS)) {
    if ((final[k] || 0) > limit)
      errors.push(`Rò rỉ kho ${k}: đang giữ ${final[k]} đối tượng, vượt trần ${limit}`);
  }

  // Pool BitmapText không được vượt trần damageNumbers
  if (final.bitmapTexts > maxDamageNumbers) {
    errors.push(
      `Rò rỉ Pool chữ bay: số BitmapText (${final.bitmapTexts}) vượt trần ngân sách (${maxDamageNumbers})`,
    );
  }

  // 3. Kiểm tra JS Heap tăng trưởng
  let heapGrowthPercent = 0;
  if (initial.heapBytes > 0) {
    heapGrowthPercent = Number(
      (((final.heapBytes - initial.heapBytes) / initial.heapBytes) * 100).toFixed(2),
    );
    if (heapGrowthPercent > maxHeapGrowthPercent) {
      errors.push(
        `Tăng trưởng JS Heap ${heapGrowthPercent}% vượt ngưỡng cho phép <= ${maxHeapGrowthPercent}% (Ban đầu: ${(initial.heapBytes / 1048576).toFixed(1)} MB, Sau cùng: ${(final.heapBytes / 1048576).toFixed(1)} MB)`,
      );
    }
  }

  return {
    ok: errors.length === 0,
    heapGrowthPercent,
    errors,
  };
}

async function runLeakTest() {
  const args = process.argv.slice(2);
  const isQuick = args.includes("--quick");
  const iterArg = args.find((a) => a.startsWith("--iterations="))?.split("=")[1];
  const iterations = iterArg ? parseInt(iterArg, 10) : isQuick ? 5 : 20;

  let maxHeapGrowthPercent = 10.0;
  if (fs.existsSync(BUDGET_PATH)) {
    try {
      const budget = JSON.parse(fs.readFileSync(BUDGET_PATH, "utf-8"));
      if (budget.runtime?.leak?.maxHeapGrowthPercent) {
        maxHeapGrowthPercent = budget.runtime.leak.maxHeapGrowthPercent;
      }
    } catch {
      // Dùng mặc định
    }
  }

  console.log(`=== KIỂM TRA RÒ RỈ TÀI NGUYÊN CLIENT (LEAK TEST: ${iterations} LẦN LẶP) ===`);

  const { avatarMode, query: LEAK_QUERY } = leakPlan(
    process.env.TG_LEAK_EXTRA,
    readAvatarDefault(),
  );

  // Web server tĩnh
  const server = http.createServer((req, res) => {
    const urlPath = req.url.split("?")[0];
    // Gói hình ngoại hình theo lớp (bản 1 và v2 tám hướng) phục vụ từ bản dựng thật `client/dist/assets/avatar*` (#2538); đi qua `avatarPackFile` để tệp thiếu trả 404 (không rơi về `index.html`)
    if (urlPath.startsWith(AVATAR_PACK_URL) || urlPath.startsWith(AVATAR_V2_PACK_URL)) {
      const isV2 = urlPath.startsWith(AVATAR_V2_PACK_URL);
      const file = avatarPackFile(
        urlPath,
        isV2 ? path.join(DIST, "assets/avatar-v2") : path.join(DIST, "assets/avatar"),
        isV2 ? AVATAR_V2_PACK_URL : AVATAR_PACK_URL,
      );
      if (!file) {
        res.writeHead(404);
        res.end();
        return;
      }
      res.writeHead(200, {
        "Content-Type": MIMES[path.extname(file)] || "application/octet-stream",
      });
      res.end(fs.readFileSync(file));
      return;
    }
    let filePath = path.join(DIST, urlPath === "/" ? "index.html" : urlPath);
    if (!fs.existsSync(filePath)) filePath = path.join(DIST, "index.html");
    const ext = path.extname(filePath);
    const mime = MIMES[ext] || "application/octet-stream";
    try {
      const data = fs.readFileSync(filePath);
      res.writeHead(200, { "Content-Type": mime });
      res.end(data);
    } catch {
      res.writeHead(404);
      res.end();
    }
  });

  const HTTP_PORT = await freePort();
  await new Promise((resolve) => server.listen(HTTP_PORT, "127.0.0.1", resolve));

  // Chrome qua `launchChrome` (chờ page target, thử lại một lần, dọn CẢ NHÓM tiến trình khi node thoát / nhận tín hiệu: #2621, #2625); giữ cờ như trước.
  // `--enable-precise-memory-info`: không có cờ này performance.memory bị làm nhiễu / lượng tử hoá (±2 MB), phép đo heap dao động
  const launched = await launchChrome({
    name: "leak-test",
    extraArgs: ["--enable-precise-memory-info", "--disable-dev-shm-usage"],
  });
  const CDP_PORT = launched.cdpPort;

  try {
    const newTabRes = await fetch(`http://127.0.0.1:${CDP_PORT}/json/new?about:blank`, {
      method: "PUT",
    });
    const tabData = await newTabRes.json();
    const cdpWs = new WebSocket(tabData.webSocketDebuggerUrl);
    await new Promise((resolve) => cdpWs.on("open", resolve));

    let cdpId = 1;
    const pending = new Map();
    cdpWs.on("message", (data) => {
      const msg = JSON.parse(data);
      if (msg.id && pending.has(msg.id)) {
        pending.get(msg.id)(msg);
        pending.delete(msg.id);
      }
    });

    const cdpSend = (method, params = {}) =>
      new Promise((resolve) => {
        const id = cdpId++;
        pending.set(id, resolve);
        cdpWs.send(JSON.stringify({ id, method, params }));
      });

    await cdpSend("Page.enable");
    await cdpSend("Runtime.enable");
    await cdpSend("HeapProfiler.enable");

    // `--slow-frame <ms>`: giả runner chậm (#2740)
    const slowFrame = slowFrameMs();
    if (slowFrame)
      await cdpSend("Page.addScriptToEvaluateOnNewDocument", {
        source: slowFrameSource(slowFrame),
      });

    // Đánh dấu bỏ qua bảng chỉ dẫn người mới và đặt chất lượng cao
    await cdpSend("Page.addScriptToEvaluateOnNewDocument", {
      source: `
        try {
          localStorage.setItem('tg_newbie_guide_dismissed', '1');
          localStorage.setItem('tg_quality', 'high');
        } catch(e) {}
      `,
    });

    await cdpSend("Page.navigate", {
      // Sương + thời tiết + nước BẬT (`?debug` mặc định tắt cả ba): cũng là thứ cần kiểm có rò rỉ khi chạy liên tục
      url: `http://127.0.0.1:${HTTP_PORT}/?dungeon=mock&debug=1&perf=1&weather=1&fog=1&water=1${LEAK_QUERY}`,
    });

    // Chờ Scene sẵn sàng
    for (let i = 0; i < 50; i++) {
      await sleep(200);
      const res = await cdpSend("Runtime.evaluate", {
        expression: `Boolean(window.__scene && window.__ui)`,
        returnByValue: true,
      });
      if (res?.result?.result?.value) break;
    }

    await sleep(1000);

    // Ngoại hình theo lớp bật (`avatar=lop` trong `TG_LEAK_EXTRA`, hoặc hằng mặc định): phép đo rò rỉ chỉ có nghĩa khi hệ ngoại hình THẬT SỰ chạy và có người ra / vào / đổi hướng (ghép, gỡ hàng, tải trang), nên
    // bắt buộc có hệ + bot, và cho bot đi lại / chém / ra vào trong cả khởi động lẫn các chu kỳ (`avatar-driver.mjs`). Thiếu thì ĐỎ rõ, không xanh giả.
    const AVATAR_STATS_JS = `JSON.stringify(window.__scene && window.__scene.avatar ? window.__scene.avatar.controller.stats() : null)`;
    const AVATAR_STORE_JS = `JSON.stringify(window.__scene && window.__scene.avatar && window.__scene.avatar.store ? window.__scene.avatar.store.stats() : null)`;
    if (avatarMode) {
      const started = await cdpSend("Runtime.evaluate", {
        expression: `${AVATAR_DRIVER_SOURCE}\n;JSON.stringify(window.__tgAvatarDriver.start(${JSON.stringify({ slashEveryMs: LEAK_CHURN_PLAN.slashEveryMs })}))`,
        returnByValue: true,
      });
      const st = JSON.parse(started?.result?.result?.value ?? "null");
      if (!st?.ok)
        throw new Error(
          `Cờ ngoại hình bật mà không chạy được bộ điều khiển bot: ${st?.error ?? "không rõ"} (cần crowd=N trong TG_LEAK_EXTRA).`,
        );
      console.log(
        `- Ngoại hình theo lớp: bật, ${st.bots} bot đi lại / chém / ra vào trong cả phép đo`,
      );
    }

    // Mọi bản đồ trong LEAK_MAP_IDS phải tra được ngay trong trang, nếu không cả phép lặp bản đồ là vô nghĩa (đỏ rõ, không xanh giả)
    for (const id of LEAK_MAP_IDS) {
      const probe = await cdpSend("Runtime.evaluate", {
        expression: `Boolean(window.__getMap && window.__getMap(${JSON.stringify(id)}))`,
        returnByValue: true,
      });
      if (probe?.result?.result?.value !== true) {
        throw new Error(`Trang không tra được bản đồ "${id}" bằng window.__getMap (cần ?debug).`);
      }
    }

    // Thu thập trạng thái ban đầu
    const readMetrics = async () => {
      const r = await cdpSend("Runtime.evaluate", {
        expression: `
          (() => {
            const sc = window.__scene;
            // Texture lười khoá CỐ ĐỊNH (LEAK_LAZY_TEXTURES) không tính: nó tạo đúng một lần nên không thể rò dần, mà máy một lõi có khi tới pha đo mới tạo (#2740)
            const textures = sc ? Object.keys(sc.textures.list || {}).filter((k) => !${JSON.stringify(LEAK_LAZY_TEXTURES)}.includes(k)).length : 0;
            let vramBytes = 0;
            if (sc && sc.textures?.list) {
              for (const tex of Object.values(sc.textures.list)) {
                const src = tex.source?.[0] || tex.frames?.__BASE__?.source;
                if (src && src.width > 0 && src.height > 0) {
                  vramBytes += src.width * src.height * 4;
                }
              }
            }
            const gameObjects = sc ? (sc.children?.list?.length || 0) : 0;
            const tweens = sc ? ((sc.tweens?.tweens?.length) ?? (sc.tweens?.getTweens?.().length || 0)) : 0;
            const heapBytes = performance?.memory ? performance.memory.usedJSHeapSize : 0;
            const bitmapTexts = sc ? sc.children.list.filter(c => c.type === 'BitmapText' || c.constructor.name === 'BitmapText').length : 0;
            const hu = sc.hu.stats();
            const huSprites = hu.active + hu.pooled;
            const fxEmitters = sc.fx.stats().emitters;
            return { textures, vramBytes, gameObjects, tweens, heapBytes, bitmapTexts, huSprites, fxEmitters };
          })()
        `,
        returnByValue: true,
      });
      return r?.result?.result?.value;
    };

    // Dọn rác 3 lần liên tiếp rồi mới đọc heap: một lần GC thường để sót các đối tượng thế hệ già, đọc lệch +-1,5 MB giữa các lần chạy
    const settleHeap = async () => {
      for (let g = 0; g < 3; g++) {
        try {
          await cdpSend("HeapProfiler.collectGarbage");
        } catch {
          // Bỏ qua nếu trình duyệt không hỗ trợ HeapProfiler
        }
        await sleep(150);
      }
    };
    // Một chu kỳ của phép đo (modal + hiệu ứng + dựng lại bản đồ). Dùng chung cho giai đoạn khởi động và giai đoạn đo.
    const cycleExpr = (i) => `
          if (window.__ui) {
            window.__ui.toggleCharModal(true);
            window.__ui.toggleInventory(true);
            window.__ui.toggleSettingsModal(true);
            // Bản đồ lớn (#496 bước 3): mở, xem ba bản đồ khác qua sơ đồ nối, phóng + kéo, vẽ NGAY (không chờ nhịp 250 ms), rồi đóng
            window.__ui.toggleMapModal(true);
            const sc = window.__scene;
            if (sc && sc.setMapView && sc.mapCtl) {
              for (const mid of ["hac_phong", "am_suong", "han_van", null]) {
                sc.setMapView(mid, false);
                sc.mapCtl.zoomBy(2);
                sc.mapCtl.pan(-30, -30);
                sc.lastMapDraw = 0;
                sc.syncMaps();
              }
            }
            // Bảng Công pháp (#507 bước 3): mở rồi nhận sổ chiêu MỚI mỗi chu kỳ (đổi ô gắn + hồi chiêu) để dựng lại hàng chiêu, biểu tượng SVG và thanh chiêu
            if (sc && sc.onSkills) {
              window.__ui.toggleSkillsModal(true);
              const ids = ["hoa_van_kiem", "bon_thach_quyen", "ung_trao", "trong_nhac_tram", "huyen_bang_chi"];
              const slots = ["", "", "", ""];
              slots[0] = ids[${i} % ids.length];
              slots[1] = ids[(${i} + 2) % ids.length];
              sc.onSkills({
                learned: { hoa_van_kiem: 2, bon_thach_quyen: 1, ung_trao: 3, trong_nhac_tram: 1, huyen_bang_chi: 2 },
                slots,
                cd: [(${i} % 3) * 500, 0, 0, 0],
                cdMax: [3000, 3000, 0, 0],
              });
              // Bảng gọn (#668): mở chi tiết một hàng xoay vòng rồi gập lại, và để lần vẽ lại sau (sổ chiêu mới) dựng cả danh sách khi đang có hàng mở
              const lines = document.querySelectorAll('#skills-list .sk-line');
              if (lines.length > 0) {
                lines[${i} % lines.length].click();
                lines[(${i} + 1) % lines.length].click();
              }
            }
            window.__ui.closeAllModals();
          }
          // Hiệu ứng dùng chiêu (#508): phát tin fx cast qua đúng đường tin nhắn của cảnh, xoay qua cả 12 chiêu (mọi hình: quạt, tia, toả, vòng nổ, vùng đất, bộ pháp, hộ thể). Lưu ý: nằm TRONG chuỗi mẫu, không dùng dấu huyền.
          if (window.__scene && window.__scene.room && window.__scene.room.emit) {
            const castIds = ["hoa_van_kiem", "bon_thach_quyen", "ung_trao", "trong_nhac_tram", "huyen_bang_chi", "kim_chung_trao", "bich_thuy_hoi_xuan", "phieu_phong_bo", "thanh_tung_phi_cham", "lac_tuyet_phan_phi", "cuu_cung_khon_sat", "me_tung_bo"];
            const sc2 = window.__scene;
            sc2.room.emit("fx", { kind: "cast", by: "leak-bot", skill: castIds[${i} % castIds.length], x: sc2.predX, y: sc2.predY, angle: (${i} % 8) * 0.785, range: 150 });
          }
          // Báo trước đòn + đạn của quái (#508 bước 2): mỗi chu kỳ một vùng (xoay tròn / quạt / dải) và một đạn (xoay hệ) qua đúng đường tin nhắn; chúng tự hết hạn (ms + mờ) và Graphics về pool, nên cả vòng pool nằm trong chuỗi kiểm rò. Không dùng dấu huyền.
          if (window.__scene && window.__scene.room && window.__scene.room.emit && window.__scene.telegraphs) {
            const sc3 = window.__scene;
            const shapes = ["circle", "cone", "line"];
            const elems = [undefined, "hoa", "thuy", "moc", "bang"];
            // Chu kỳ đầu (nằm trong khởi động): dội 40 vùng + 80 đạn để Graphics của pool lên TỚI TRẦN của bậc chất lượng ngay (vượt trần thì tái dùng); từ đó số đối tượng cơ sở không thể tăng thêm dù nhịp chu kỳ nhanh chậm khác nhau.
            if (${i} === 0)
              for (let k = 0; k < 80; k++) {
                if (k < 40) sc3.room.emit("fx", { kind: "warn", shape: shapes[k % 3], x: sc3.predX, y: sc3.predY, r: 80, ms: 200 });
                sc3.room.emit("fx", { kind: "bolt", x: sc3.predX, y: sc3.predY, angle: k * 0.3, speed: 800, range: 150 });
              }
            sc3.room.emit("fx", { kind: "warn", shape: shapes[${i} % 3], x: sc3.predX + 60, y: sc3.predY, r: 120, angle: (${i} % 8) * 0.785, arc: 1.2, w: 40, ms: 300 });
            sc3.room.emit("fx", { kind: "bolt", x: sc3.predX, y: sc3.predY, angle: (${i} % 8) * 0.785, speed: 500, range: 250, element: elems[${i} % elems.length] });
          }
          if (window.__scene) {
            if (window.__scene.fx) {
              window.__scene.fx.play("hit-spark", 100, 100, { priority: 2 });
              window.__scene.fx.floatNumber("+99", 100, 100, { color: 0x44ff44, size: 16 });
            }
          }
          ${rebuildMapExpr(LEAK_MAP_IDS[i % LEAK_MAP_IDS.length])};
        `;
    // Về bản đồ gốc rồi mới đọc chỉ số (xem LEAK_MAP_IDS)
    const settleMap = () =>
      cdpSend("Runtime.evaluate", { expression: rebuildMapExpr(LEAK_MAP_IDS[0]) });
    // Khởi động: vài chu kỳ ĐẦY ĐỦ (cả dựng lại bản đồ) trước khi đọc chỉ số ban đầu. Lần dựng lại đầu tiên làm V8 / Phaser
    // nạp bộ nhớ đệm một lần (~2 MB heap, đo bằng 150 chu kỳ riêng: sau đó chỉ ~20 KB mỗi lần), không phải rò rỉ; không khởi
    // động thì ngưỡng 10 % trên 20 chu kỳ dao động quanh 9-11 % tuỳ lần chạy.
    // 12 chu kỳ: đủ để V8 / Phaser nạp bộ nhớ đệm và mỗi chu kỳ phát một chiêu khác trong 12 chiêu; việc BẢO ĐẢM mọi emitter đã tạo do khối phát công thức ở trên làm
    // BẢO ĐẢM (không đoán số chu kỳ): trước khi khởi động theo chu kỳ, phát MỖI công thức hạt đã đăng ký ít nhất một lần (ưu tiên 2: hiếm khi bị ngân sách từ chối; bị từ chối thì
    // phát lại ở vòng sau) để emitter của mọi công thức đã được tạo TRƯỚC khi đọc mốc đầu. Trước đây mốc "ban đầu" lúc 13 lúc 15 emitter (tạo lười ngay trong pha đo) nên leak-test
    // đỏ giả ~1/4 số lần (+2 GameObjects cơ sở).
    {
      const idsRes = await cdpSend("Runtime.evaluate", {
        expression: "JSON.stringify(window.__fxRecipeIds ? window.__fxRecipeIds() : [])",
        returnByValue: true,
      });
      const recipeIdList = JSON.parse(idsRes.result?.result?.value ?? "[]");
      if (recipeIdList.length === 0)
        throw new Error(
          "Thiếu window.__fxRecipeIds (khối ?debug của WorldScene): không bảo đảm được emitter đã tạo hết.",
        );
      const left = new Set(recipeIdList);
      for (let round = 0; round < 40 && left.size > 0; round++) {
        const batch = [...left].slice(0, 6);
        const played = await cdpSend("Runtime.evaluate", {
          expression: `JSON.stringify(${JSON.stringify(batch)}.filter((id) => window.__fx.play(id, 100 + Math.random() * 40, 100, { priority: 2 })))`,
          returnByValue: true,
        });
        for (const id of JSON.parse(played.result?.result?.value ?? "[]")) left.delete(id);
        await sleep(120);
      }
      if (left.size > 0)
        throw new Error(
          `Không phát được ${left.size} công thức hạt trong khởi động: ${[...left].join(", ")}`,
        );
      console.log(
        `- Khởi động: đã phát đủ ${recipeIdList.length} công thức hạt (mọi emitter đã tạo)`,
      );
    }
    for (let w = 0; w < LEAK_WARMUP_CYCLES; w++) {
      await cdpSend("Runtime.evaluate", { expression: cycleExpr(w) });
      await sleep(80);
    }
    // Ngoại hình theo lớp: về bản đồ gốc (bot hiện trong khung nhìn) và chờ texture có tên ngừng tăng khi bot đang chém (xem LEAK_TEXTURE_SETTLE)
    if (avatarMode) {
      await settleMap();
      const t0 = Date.now();
      let last = -1;
      let lastChange = t0;
      let missing = LEAK_LAZY_TEXTURES;
      for (;;) {
        const r = await cdpSend("Runtime.evaluate", {
          expression: NAMED_TEXTURES_JS,
          returnByValue: true,
        });
        const m = await cdpSend("Runtime.evaluate", {
          expression: missingTexturesJs(LEAK_LAZY_TEXTURES),
          returnByValue: true,
        });
        missing = JSON.parse(m.result?.result?.value ?? "[]");
        const n = Number(r.result?.result?.value ?? -1);
        const now = Date.now();
        if (n !== last) {
          last = n;
          lastChange = now;
        }
        if (now - lastChange >= LEAK_TEXTURE_SETTLE.stableMs && missing.length === 0) break;
        if (now - t0 >= LEAK_TEXTURE_SETTLE.maxMs) {
          console.log(
            `- Khởi động: hết ${LEAK_TEXTURE_SETTLE.maxMs} ms mà còn thiếu texture lười [${missing.join(", ")}] (texture có tên: ${n}); đo tiếp.`,
          );
          break;
        }
        await sleep(LEAK_TEXTURE_SETTLE.pollMs);
      }
      console.log(`- Khởi động: texture có tên ổn định ở ${last} (chờ ${Date.now() - t0} ms)`);
    }
    // Ngoại hình theo lớp: tạm dừng bộ điều khiển trước mốc đầu để trả hết bot đang tạm rời (`churnCount`) về cảnh (giống lúc đọc mốc cuối), tránh đếm nhầm bot quay lại thành rò rỉ.
    if (avatarMode) {
      await cdpSend("Runtime.evaluate", {
        expression: `window.__tgAvatarDriver ? window.__tgAvatarDriver.stop() : null`,
        returnByValue: true,
      });
      await sleep(300);
    }
    // Ép buộc dọn rác (GC) trước khi đọc chỉ số ban đầu để kết quả đo heap chính xác
    await settleMap();
    await settleHeap();
    await sleep(300);

    const initial = await readMetrics();
    console.log(
      `- Ban đầu: Textures=${initial.textures} (VRAM ${(initial.vramBytes / 1048576).toFixed(2)} MB) | GameObjects=${initial.gameObjects} (Base=${baseObjects(initial)}, BitmapTexts=${initial.bitmapTexts}, HU=${initial.huSprites}, Emitter=${initial.fxEmitters}) | Heap=${(initial.heapBytes / 1048576).toFixed(1)} MB`,
    );

    if (avatarMode) {
      const restarted = await cdpSend("Runtime.evaluate", {
        expression: `JSON.stringify(window.__tgAvatarDriver ? window.__tgAvatarDriver.start(${JSON.stringify(LEAK_CHURN_PLAN)}) : null)`,
        returnByValue: true,
      });
      const st = JSON.parse(restarted?.result?.result?.value ?? "null");
      if (!st?.ok)
        throw new Error(
          `Không bật lại được bộ điều khiển bot cho pha đo: ${st?.error ?? "không rõ"}.`,
        );
    }

    console.log(
      `- Đang thực hiện ${iterations} chu kỳ mở/đóng modal, tương tác hiệu ứng & dựng lại bản đồ...`,
    );
    for (let cycle = 1; cycle <= iterations; cycle++) {
      await cdpSend("Runtime.evaluate", { expression: cycleExpr(LEAK_WARMUP_CYCLES + cycle) });
      await sleep(120);
    }

    // Ngoại hình theo lớp: dừng bộ điều khiển (trả mọi bot về chỗ), đọc số đo hệ ngoại hình. Đỏ nếu hệ không thật sự làm việc: một lượt "không rò" khi không hàng nào được ghép là xanh giả.
    if (avatarMode) {
      const stopped = await cdpSend("Runtime.evaluate", {
        expression: `window.__tgAvatarDriver ? window.__tgAvatarDriver.stop() : null`, // stop() đã trả chuỗi JSON
        returnByValue: true,
      });
      const report = parseAvatarDriverReport(stopped?.result?.result?.value);
      const statsRes = await cdpSend("Runtime.evaluate", {
        expression: AVATAR_STATS_JS,
        returnByValue: true,
      });
      const storeRes = await cdpSend("Runtime.evaluate", {
        expression: AVATAR_STORE_JS,
        returnByValue: true,
      });
      const v2StoreRes = await cdpSend("Runtime.evaluate", {
        expression: AVATAR_V2_STORE_STATS_JS,
        returnByValue: true,
      });
      const av = parseAvatarStats(statsRes?.result?.result?.value);
      const stStore = parseLayerStoreStats(storeRes?.result?.result?.value);
      const stV2Store = parseLayerStoreStats(v2StoreRes?.result?.result?.value);
      if (!report || !av)
        throw new Error(
          `Không đọc được báo cáo bộ điều khiển bot hoặc số đo hệ ngoại hình (báo cáo: ${stopped?.result?.result?.value ?? "?"}; số đo: ${statsRes?.result?.result?.value ?? "?"}).`,
        );
      const storeLine = formatLeakStoreLine(stStore, stV2Store);
      console.log(
        `- Ngoại hình theo lớp: bot ${report.bots} (${report.ticks} nhịp, ${report.turns} lần đổi hướng, ${report.slashes} cú chém, ${report.left} lần ra / ${report.returned} lần vào) | ghép ${av.composed} hàng, tải trang ${av.uploads} lần, gỡ ${av.evicted} hàng, ${av.pages} trang, ${av.rowsReady} hàng sẵn${storeLine}`,
      );
      if (av.composed === 0 || av.rowsReady === 0)
        throw new Error(
          `Hệ ngoại hình không làm việc (ghép ${av.composed}, hàng sẵn ${av.rowsReady}): phép đo rò rỉ vô nghĩa.`,
        );
      const loadError = avatarLoadError(report);
      if (loadError) throw new Error(loadError);
    }

    // Đợi dọn dẹp các hiệu ứng hoàn tất và ép buộc dọn rác (GC)
    await sleep(500);
    await settleMap();
    await settleHeap();
    await sleep(300);

    const final = await readMetrics();
    console.log(
      `- Sau cùng: Textures=${final.textures} (VRAM ${(final.vramBytes / 1048576).toFixed(2)} MB) | GameObjects=${final.gameObjects} (Base=${baseObjects(final)}, BitmapTexts=${final.bitmapTexts}, HU=${final.huSprites}, Emitter=${final.fxEmitters}) | Heap=${(final.heapBytes / 1048576).toFixed(1)} MB`,
    );

    const evaluation = evaluateLeakResults({ initial, final, maxHeapGrowthPercent });

    console.log(
      `\n- Tăng trưởng Heap: ${evaluation.heapGrowthPercent}% (Ngân sách: <= ${maxHeapGrowthPercent}%)`,
    );
    if (!evaluation.ok) {
      console.error("❌ PHÁT HIỆN RÒ RỈ TÀI NGUYÊN:");
      for (const err of evaluation.errors) {
        console.error(`  - ${err}`);
      }
      // KHÔNG gọi process.exit(1) ở đây: nó bỏ qua `finally` nên Chrome mồ côi chạy mãi (mỗi con ~250 % CPU, đã làm tải máy lên 75)
      process.exitCode = 1;
      return;
    }

    console.log("🎉 KHÔNG CÓ RÒ RỈ TÀI NGUYÊN! TẤT CẢ CHỈ SỐ ỔN ĐỊNH.");
    cdpWs.close();
  } finally {
    server.close();
    await launched.close();
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  runLeakTest().catch((err) => {
    console.error("Lỗi khi chạy leak test:", err);
    process.exit(1);
  });
}
