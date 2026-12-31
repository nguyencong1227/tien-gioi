/* global console, setTimeout, fetch */
/**
 * Script đo hiệu năng di động & đồ hoạ đa kịch bản qua Chrome CDP Headless
 * M5.1, Issue #330, THIET_KE_GIAO_DIEN_DO_HOA.md mục 10 và 12.
 *
 * - Giả lập viewport di động: 390x844 (DPR 2)
 * - Tự động thiết lập localStorage.tg_quality tường minh (low / mid / high) để không phụ thuộc SwiftShader
 * - Throttling CPU: 1x, 4x, 6x (giả lập Android tầm trung và thiết bị yếu)
 * - Kịch bản: solo (1 người), crowd (50 bot), combat (chiến đấu fx), dungeon (bí cảnh)
 * - Đối chiếu thời gian khung p95 và các chỉ số tài nguyên với client/perf-budget.json
 *
 * Chạy:
 *   npm run perf:mobile
 *   node client/scripts/measure-mobile-perf.mjs [--quick] [--tier low|mid|high] [--cpu 1|4|6] [--only id1,id2]
 *   node client/scripts/measure-mobile-perf.mjs --scenery-pairs [--repeat 3] [--tier low] [--only id,...] [--write]   (CẶP cảnh quan, #2156: nền `visual=1` / ứng viên `+ scenery=1` cho
 *     kiem_trach + lac_ha (thêm `--strict-js`: JS p95 vượt trần là vi phạm kể cả khi tải máy cao; `--js-report-only`: JS p95 vượt trần luôn chỉ báo kể cả khi tải <= 4, dùng trên runner CI SwiftShader 4 vCPU), đo XEN KẼ `--repeat` lượt, in hiệu trung vị so với trần mục 6.2 `THIET_KE_CANH_DA_DANG.md`; `--write` ghi docs/perf-scenery-results.json cho `perf-gate.mjs`; chạy MỘT PHẦN thì GHÉP vào mốc cũ theo `id`, cả bộ thì ghi đè)
 *   TG_PERF_EXTRA=fx=goc node client/scripts/measure-mobile-perf.mjs --only combat-low-4x   (nối tham số URL vào mọi kịch bản: đo A / B)
 *   node client/scripts/measure-mobile-perf.mjs --cast [--cpu 4|6] [--tier low|mid|high]   (NIỆM CHIÊU #2365 PR 4: cặp `crowd-castref-*` (cờ ngoại hình TẮT) / `crowd-cast-*` (BẬT), 50 bot, ~10 người niệm cùng lúc đủ năm hệ: hiệu draw call / JS = giá của thân `cast_*` + vệt nhuộm)
 *   node client/scripts/measure-mobile-perf.mjs --avatar [--cpu 4|6] [--tier low|mid|high]   (ngoại hình theo lớp, #2004 L7: Trấn đông 50 người, 50 ngoại hình khác nhau; kịch bản `optIn` KHÔNG chạy mặc định;
 *     máy chủ tạm phục vụ gói hình thật từ client/dist/assets/avatar/ (bỏ ghi đè docs/art/ngoai-hinh/l0 cũ); in số hàng / trang / lần tải trang lên GPU / thời gian ghép CPU; thoát mã 1 nếu hệ ngoại hình không dựng hoặc không hàng nào sẵn sàng)
 */

import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import process from "node:process";
import { fileURLToPath } from "node:url";
import WebSocket from "ws";
import { parseOverlayCounts } from "./perf-gate.mjs";
import {
  AVATAR_PACK_URL,
  AVATAR_PAGE_BYTES_JS,
  AVATAR_V2_PACK_URL,
  AVATAR_V2_STORE_STATS_JS,
  avatarBudgetLines,
  avatarPackFile,
  avatarTableMd,
  avatarVerdict,
  parseAvatarPageBytes,
  parseAvatarStats,
  parseLayerStoreStats,
  RENDERER_JS,
  summarizeAvatarWindow,
  summarizeLayerStoresWindow,
} from "./avatar-perf.mjs";
import {
  AVATAR_CAST_PLAN,
  AVATAR_DRIVER_SOURCE,
  MIN_DRIVER_BOTS,
  parseAvatarDriverReport,
} from "./avatar-driver.mjs";
import { DRAW_COUNTER_SOURCE, parseDrawCounterSnapshot } from "./draw-counter.mjs";
import {
  CAMERA_VISIBLE_JS,
  formatVisibleDeltaSummary,
  parseCameraVisible,
  summarizeVisibleDelta,
} from "./camera-visible.mjs";
import { FX_DRIVER_SOURCE, parseFxDriverReport } from "./fx-driver.mjs";
import {
  GROUND_SETTLE_MAX_POLLS,
  GROUND_SETTLE_POLL_MS,
  MAX_SAMPLE_MS,
  MIN_SAMPLE_FRAMES,
  SAMPLE_POLL_MS,
  shouldContinueSampling,
} from "./perf-sample.mjs";
import {
  SCENERY_READY_MAX_POLLS,
  SCENERY_READY_POLL_MS,
  SCENERY_READY_TIMEOUT_MS,
  evaluateSceneryDelta,
  formatSceneryDeltaSummary,
  parseOverlayTier,
  parseRepeat,
  parseSceneryReady,
  parseShard,
  planSceneryWrite,
  sceneryPairScenarios,
  sceneryReadyJs,
  sliceSceneryPairsByShard,
  tierMismatchNote,
} from "./scenery-perf.mjs";
import { freePort } from "./free-port.mjs";
import { detectGpu } from "./chrome-gpu.mjs";
import { launchChrome } from "./chrome-launch.mjs";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO = path.resolve(__dirname, "../..");
// `PERF_DIST=<thư mục>`: phục vụ bản build KHÁC (vd `vite build --minify false --outDir /dev/shm/...` để hồ sơ CPU `--cpuprofile` có tên hàm đọc được); mặc định `client/dist`.
const DIST = process.env.PERF_DIST
  ? path.resolve(process.env.PERF_DIST)
  : path.join(REPO, "client/dist");
const DOC_PATH = path.join(REPO, "docs/HIEU_NANG_DI_DONG.md");
const BUDGET_PATH = path.join(REPO, "client/perf-budget.json");
const RESULTS_JSON_PATH = path.join(REPO, "docs/perf-mobile-results.json");
// Gói hình ngoại hình theo lớp đã nằm trong `client/public/assets/avatar/` -> Vite sao vào `client/dist/assets/avatar/` (#2538).
// Phục vụ trực tiếp từ `DIST/assets/avatar` qua `avatarPackFile` để tệp thiếu trả 404 (KHÔNG rơi về SPA `index.html`), bỏ ghi đè bằng `docs/art/ngoai-hinh/l0` cũ.
const AVATAR_PACK_DIR = path.join(DIST, "assets/avatar");
const AVATAR_V2_PACK_DIR = path.join(DIST, "assets/avatar-v2");
// Giá trị dự phòng nếu chưa đọc được kích thước texture `avatar-page-*` thật từ cảnh (v1: 1000x416x4 = 1,59 MiB; v2 tám hướng thực tế là 992x544x4 = 2,06 MiB và được đọc thẳng qua `AVATAR_PAGE_BYTES_JS`).
const AVATAR_PAGE_BYTES = 1000 * 416 * 4;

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

// Đọc tham số dòng lệnh
const args = process.argv.slice(2);
function getArg(flag) {
  const eq = args.find((a) => a.startsWith(`--${flag}=`));
  if (eq) return eq.split("=")[1];
  const idx = args.indexOf(`--${flag}`);
  if (idx >= 0 && idx + 1 < args.length && !args[idx + 1].startsWith("--")) {
    return args[idx + 1];
  }
  return null;
}

const isQuick = args.includes("--quick");
const filterTier = getArg("tier");
const filterCpu = getArg("cpu");
// `--only a,b`: chỉ đo các kịch bản có id này (đo nhanh một nhóm; không ghi đè docs trừ khi có --write)
const filterOnly = getArg("only");
const forceWrite = args.includes("--write");
// `--cpuprofile <thư mục>`: ghi hồ sơ lấy mẫu CPU (CDP `Profiler`, 200 us) của ĐÚNG cửa sổ đo mỗi kịch bản vào `<thư mục>/<id>.cpuprofile` (soi hàm nào tốn thời gian; không đổi số đo chính)
const cpuProfileDir = getArg("cpuprofile");
// `--scenery-pairs`: CHỈ nhóm cặp cảnh quan (#2156); `--repeat N`: lặp cả danh sách N lượt (xen kẽ nền / ứng viên) để lấy trung vị
const wantSceneryPairs = args.includes("--scenery-pairs");
const repeatParsed = parseRepeat(getArg("repeat"));
if (!repeatParsed.ok) {
  console.error(repeatParsed.error);
  process.exit(2);
}
const repeatRuns = repeatParsed.value;
const shardParsed = parseShard(getArg("shard"));
if (!shardParsed.ok) {
  console.error(shardParsed.error);
  process.exit(2);
}
const shardSpec = shardParsed.value;

// Đọc ngân sách nếu có
let budget = null;
if (fs.existsSync(BUDGET_PATH)) {
  try {
    budget = JSON.parse(fs.readFileSync(BUDGET_PATH, "utf-8"));
  } catch (e) {
    console.warn(`[Cảnh báo] Không thể nạp ${BUDGET_PATH}:`, e.message);
  }
}

// 1. Static web server phục vụ client/dist
const server = http.createServer((req, res) => {
  const urlPath = req.url.split("?")[0];
  if (urlPath.startsWith(AVATAR_PACK_URL) || urlPath.startsWith(AVATAR_V2_PACK_URL)) {
    const isV2 = urlPath.startsWith(AVATAR_V2_PACK_URL);
    const file = avatarPackFile(
      urlPath,
      isV2 ? AVATAR_V2_PACK_DIR : AVATAR_PACK_DIR,
      isV2 ? AVATAR_V2_PACK_URL : AVATAR_PACK_URL,
    );
    if (!file) {
      res.writeHead(404);
      res.end();
      return;
    }
    res.writeHead(200, { "Content-Type": MIMES[path.extname(file)] || "application/octet-stream" });
    res.end(fs.readFileSync(file));
    return;
  }
  let filePath = path.join(DIST, urlPath === "/" ? "index.html" : urlPath);
  if (!fs.existsSync(filePath)) {
    filePath = path.join(DIST, "index.html");
  }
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
console.log(`- Web server tạm: http://127.0.0.1:${HTTP_PORT}`);

const gpuInfo = detectGpu();
console.log(
  `- WebGL Renderer: ${gpuInfo.hasGpu ? "NVIDIA RTX 5060 (Tăng tốc phần cứng GPU)" : "SwiftShader (Phần mềm)"}`,
);

/** Địa chỉ của kịch bản "bản đồ ngoài, hiệu ứng môi trường bật": `?debug` tắt sương / thời tiết / nước nên phải bật lại bằng `=1`. */
const AMBIENT_QUERY = (mapId) => `map=${mapId}&crowd=20&debug=1&perf=1&weather=1&fog=1&water=1`;

// Danh sách các kịch bản chuẩn
export const ALL_SCENARIOS = [
  // Chế độ solo (1 người)
  {
    id: "solo",
    name: "Một mình (Trấn vắng)",
    query: "dungeon=mock&debug=1&perf=1",
    tier: "low",
    cpuRate: 1,
  },
  {
    id: "solo-4x",
    name: "Một mình (Trấn vắng)",
    query: "dungeon=mock&debug=1&perf=1",
    tier: "low",
    cpuRate: 4,
  },
  // Chế độ crowd (50 người đông)
  {
    id: "crowd-low-4x",
    name: "Trấn đông (50 bot)",
    query: "crowd=50&debug=1&perf=1",
    tier: "low",
    cpuRate: 4,
  },
  {
    id: "crowd-mid-4x",
    name: "Trấn đông (50 bot)",
    query: "crowd=50&debug=1&perf=1",
    tier: "mid",
    cpuRate: 4,
  },
  {
    id: "crowd-high-4x",
    name: "Trấn đông (50 bot)",
    query: "crowd=50&debug=1&perf=1",
    tier: "high",
    cpuRate: 4,
  },
  {
    id: "crowd-high-1x",
    name: "Trấn đông (50 bot)",
    query: "crowd=50&debug=1&perf=1",
    tier: "high",
    cpuRate: 1,
  },
  {
    id: "crowd-low-6x",
    name: "Trấn đông (50 bot) - Máy rất yếu",
    query: "crowd=50&debug=1&perf=1",
    tier: "low",
    cpuRate: 6,
  },
  // Ngoại hình theo lớp (#2004 L7, `docs/THIET_KE_NGOAI_HINH.md` mục 7): trấn đông 50 người, MỖI người một ngoại hình khác nhau (`looks=many`, `client/src/mock-looks.ts`), bot ĐI LẠI / đổi hướng /
  // chém / ra vào (`drive`: `avatar-driver.mjs`, vì bot giả đứng yên chỉ cần một hàng idle mỗi người). Hai nhóm cùng bậc / CPU: `crowd-ref-*` = THAM CHIẾU (tường minh `?avatar=cu` để luôn tắt
  // cờ ngoại hình kể cả khi `AVATAR_LAYERS_DEFAULT = true` sau #2604, bot cũng đi lại) để lấy draw call "thêm"; `crowd-walk-*` = cờ `?avatar=lop` BẬT (`avatar: true`: lấy thêm số đo hệ ngoại hình).
  // `optIn`: KHÔNG chạy mặc định (cổng `perf-gate` / nightly chưa có ngân sách riêng cho chúng): chạy bằng `--avatar` (cả nhóm) hoặc `--only <id>`.
  ...["ref", "walk"].flatMap((kind) =>
    [
      ["low", 4],
      ["mid", 4],
      ["high", 4],
      ["low", 6],
      ["mid", 6],
      ["high", 6],
    ].map(([tier, cpuRate]) => ({
      id: `crowd-${kind}-${tier}-${cpuRate}x`,
      name:
        kind === "ref"
          ? "Trấn đông (50 bot đi lại, 50 ngoại hình, cờ ngoại hình TẮT: tham chiếu)"
          : "Trấn đông (50 bot đi lại, 50 ngoại hình khác nhau, ngoại hình theo lớp)",
      query: `crowd=50&looks=many&avatar=${kind === "walk" ? "lop" : "cu"}&debug=1&perf=1`,
      tier,
      cpuRate,
      optIn: true,
      drive: true,
      avatar: kind === "walk",
      sampleMs: 10_000, // 10 s: phủ ít nhất hai nhịp ra / vào (4 s) và mười nhịp chém (1 s) của bộ điều khiển bot
    })),
  ),
  // NIỆM CHIÊU (#2365 PR 4): cùng trấn đông 50 bot, thêm ~10 người niệm CÙNG LÚC mỗi 350 ms (`AVATAR_CAST_PLAN`: năm chiêu thật khác tư thế + khác hệ, qua `onFx cast`). `crowd-castref-*` = cờ ngoại hình TẮT
  // tường minh (`?avatar=cu`, chỉ hạt chiêu cũ kể cả khi `AVATAR_LAYERS_DEFAULT = true`), `crowd-cast-*` = cờ BẬT (`?avatar=lop`, thân `cast_*` + vệt nhuộm theo hệ): HIỆU hai nhóm cùng bậc / CPU là giá của tính năng.
  // `castPerf` + `optIn`: chỉ chạy bằng `--cast` hoặc `--only <id>` (KHÔNG nằm trong `--avatar`, để bảng ngoại hình cũ không đổi).
  ...["castref", "cast"].flatMap((kind) =>
    [
      ["low", 4],
      ["mid", 4],
      ["high", 4],
      ["low", 6],
      ["mid", 6],
      ["high", 6],
    ].map(([tier, cpuRate]) => ({
      id: `crowd-${kind}-${tier}-${cpuRate}x`,
      name:
        kind === "castref"
          ? "Trấn đông (50 bot, ~10 người niệm chiêu cùng lúc, cờ ngoại hình TẮT: tham chiếu)"
          : "Trấn đông (50 bot, ~10 người niệm chiêu cùng lúc, thân cast_* + vệt nhuộm theo hệ)",
      query: `crowd=50&looks=many&avatar=${kind === "cast" ? "lop" : "cu"}&debug=1&perf=1`,
      tier,
      cpuRate,
      optIn: true,
      castPerf: true,
      drive: true,
      driverPlan: AVATAR_CAST_PLAN,
      avatar: kind === "cast",
      sampleMs: 10_000,
    })),
  ),
  // Chế độ combat (chiến đấu có hiệu ứng fx)
  // `fx`: kế hoạch bắn hiệu ứng THẬT trong cửa sổ lấy mẫu (fx-driver.mjs, #400): mock không tự phát hạt / chữ bay đúng lúc lấy mẫu
  {
    id: "combat-low-4x",
    name: "Chiến đấu có hiệu ứng hạt",
    query: "duel=mock&debug=1&perf=1",
    tier: "low",
    cpuRate: 4,
    fx: "combat",
  },
  {
    id: "combat-high-4x",
    name: "Chiến đấu có hiệu ứng hạt",
    query: "duel=mock&debug=1&perf=1",
    tier: "high",
    cpuRate: 4,
    fx: "combat",
  },
  // Nhiều chiêu liên tục (đòn dồn dập + công pháp liên tiếp): thử ngân sách hiệu ứng ở bậc Thấp (trần chặt nhất) và Cao
  {
    id: "burst-low-4x",
    name: "Nhiều chiêu liên tục",
    query: "duel=mock&debug=1&perf=1",
    tier: "low",
    cpuRate: 4,
    fx: "burst",
  },
  {
    id: "burst-high-4x",
    name: "Nhiều chiêu liên tục",
    query: "duel=mock&debug=1&perf=1",
    tier: "high",
    cpuRate: 4,
    fx: "burst",
  },
  // Bản đồ ngoài với sương + thời tiết + nước BẬT (#408 bước 4). Mọi kịch bản khác chạy `?debug=1` nên ba hiệu ứng môi trường này mặc định TẮT
  // (`ambientEnabledByUrl`): chưa kịch bản nào đo chi phí của chúng. `map=<id>` (client/src/mock-map.ts) cho mock khởi đầu ở bản đồ đó, đứng giữa
  // trấn; `crowd=20` thêm 20 đạo hữu quanh người chơi. Âm Sương (sương dày nhất, thời tiết + nước riêng) đo ở cả ba bậc; Lạc Hà / Hắc Phong
  // chỉ đo bậc Cao (đắt nhất) làm mốc so sánh: Âm Sương không được nặng hơn hẳn hai bản đồ kia.
  ...["low", "mid", "high"].map((tier) => ({
    id: `am-suong-${tier}-4x`,
    name: "Âm Sương Trạch (sương + thời tiết + nước)",
    query: AMBIENT_QUERY("am_suong"),
    tier,
    cpuRate: 4,
  })),
  {
    id: "hac-phong-high-4x",
    name: "Hắc Phong Cốc (sương + thời tiết + nước)",
    query: AMBIENT_QUERY("hac_phong"),
    tier: "high",
    cpuRate: 4,
  },
  {
    id: "lac-ha-high-4x",
    name: "Lạc Hà Trấn (sương + thời tiết + nước)",
    query: AMBIENT_QUERY("lac_ha"),
    tier: "high",
    cpuRate: 4,
  },
  // Hàn Vân Lĩnh (M7.5 #506, kiểu `han_van` của M7.8, #509): băng nguyên có hạt tuyết; đo ở cả ba bậc như Âm Sương (bậc Thấp có trần chặt nhất)
  ...["low", "mid", "high"].map((tier) => ({
    id: `han-van-${tier}-4x`,
    name: "Hàn Vân Lĩnh (sương + thời tiết + nước)",
    query: AMBIENT_QUERY("han_van"),
    tier,
    cpuRate: 4,
  })),
  // Lang Hoang (mục 75, #1467; kiểu `lang_hoang`, hạt bụi gió `dust`) và Uy Vân Kinh (kiểu `uy_van`, hạt đốm lửa `ember`): đo ở cả ba bậc như Hàn Vân (bậc Thấp có trần chặt nhất). B đo thật 26/11 (số trong
  // PR). Mỗi bản đồ một khối riêng vì `perf-gate.test.ts` tìm đúng chuỗi `AMBIENT_QUERY("<id>")` cho từng bản đồ ngoài.
  ...["low", "mid", "high"].map((tier) => ({
    id: `lang-hoang-${tier}-4x`,
    name: "Lang Hoang (sương + thời tiết + nước)",
    query: AMBIENT_QUERY("lang_hoang"),
    tier,
    cpuRate: 4,
  })),
  ...["low", "mid", "high"].map((tier) => ({
    id: `uy-van-${tier}-4x`,
    name: "Uy Vân Kinh (sương + thời tiết + nước)",
    query: AMBIENT_QUERY("uy_van"),
    tier,
    cpuRate: 4,
  })),
  // Triều Khư (mục 75 đợt 2, #1663 lát 7-D; kiểu `trieu_khu`, hạt sương muối `mist`) và U Hồn Điện (kiểu `u_hon_dien`, hạt cát bay `sand`): bậc Cao làm mốc như Lang Hoang lúc đăng ký, CHƯA đo thật (B / C thêm Thấp / Vừa khi đo)
  {
    id: "trieu-khu-high-4x",
    name: "Triều Khư (sương + thời tiết + nước)",
    query: AMBIENT_QUERY("trieu_khu"),
    tier: "high",
    cpuRate: 4,
  },
  {
    id: "u-hon-dien-high-4x",
    name: "U Hồn Điện (sương + thời tiết + nước)",
    query: AMBIENT_QUERY("u_hon_dien"),
    tier: "high",
    cpuRate: 4,
  },
  // Kiếm Trạch (mục 75 đợt 3, #1703; kiểu `kiem_trach`, hạt mưa tro `ashrain`) và Thiên Môn Hạ (kiểu `thien_mon_ha`, hạt hào quang `glow` cộng sáng): bậc Cao làm mốc như Triều Khư / U Hồn Điện lúc đăng ký, CHƯA đo thật (B / C thêm Thấp khi đo)
  {
    id: "kiem-trach-high-4x",
    name: "Kiếm Trạch (sương + thời tiết + nước)",
    query: AMBIENT_QUERY("kiem_trach"),
    tier: "high",
    cpuRate: 4,
  },
  {
    id: "thien-mon-ha-high-4x",
    name: "Thiên Môn Hạ (sương + thời tiết + nước)",
    query: AMBIENT_QUERY("thien_mon_ha"),
    tier: "high",
    cpuRate: 4,
  },
  // Hồ Lâm Hải (mục 83 đợt 4, A5; bản đồ yêu tộc, kiểu `ho_lam_hai`, hạt đom đóm `firefly` cộng sáng): bậc Cao làm mốc như các bản đồ trước lúc đăng ký
  {
    id: "ho-lam-hai-high-4x",
    name: "Hồ Lâm Hải (sương + thời tiết + nước)",
    query: AMBIENT_QUERY("ho_lam_hai"),
    tier: "high",
    cpuRate: 4,
  },
  // Ma Xà Hoang (A5-2; kiểu `ma_xa_hoang`, hạt chướng khí `miasma`): bậc Cao làm mốc như Hồ Lâm Hải
  {
    id: "ma-xa-hoang-high-4x",
    name: "Ma Xà Hoang (sương + thời tiết + nước)",
    query: AMBIENT_QUERY("ma_xa_hoang"),
    tier: "high",
    cpuRate: 4,
  },
  // U Hùng Lĩnh (A5-3; kiểu `u_hung_linh`, hạt gió tuyết `blizzard`): bậc Cao làm mốc như Ma Xà Hoang
  {
    id: "u-hung-linh-high-4x",
    name: "U Hùng Lĩnh (sương + thời tiết + nước)",
    query: AMBIENT_QUERY("u_hung_linh"),
    tier: "high",
    cpuRate: 4,
  },
  // Liệt Hổ Hoang (A5-4; kiểu `liet_ho_hoang`, hạt lá cỏ sắc `razor`): bậc Cao làm mốc như U Hùng Lĩnh
  {
    id: "liet-ho-hoang-high-4x",
    name: "Liệt Hổ Hoang (sương + thời tiết + nước)",
    query: AMBIENT_QUERY("liet_ho_hoang"),
    tier: "high",
    cpuRate: 4,
  },
  // Linh Viên Sơn (A5-5; kiểu `linh_vien_son`, hạt khói hương `incense`): bậc Cao làm mốc như Liệt Hổ Hoang
  {
    id: "linh-vien-son-high-4x",
    name: "Linh Viên Sơn (sương + thời tiết + nước)",
    query: AMBIENT_QUERY("linh_vien_son"),
    tier: "high",
    cpuRate: 4,
  },
  // CÂY NGUYÊN KHỐI (mục 73, nit của A ở #1475): các kịch bản trên chạy `?debug=1` nên lớp hình Tiled TẮT mặc định và KHÔNG đo sprite cây (một sprite mỗi ô thân cây, tối đa 2167
  // ở Hàn Vân). `visual=1` bật lớp hình; `treeCluster` đặt camera lên cụm cây DÀY NHẤT của bản đồ (cùng cửa sổ 40 x 22 ô như snap-ban-do-cay.mjs) để khung hình thật sự có hàng trăm cây.
  // Bậc Thấp (trần chặt nhất) và Cao; Hàn Vân là bản đồ nhiều cây nhất.
  ...["low", "high"].map((tier) => ({
    id: `han-van-cay-${tier}-4x`,
    name: "Hàn Vân Lĩnh (lớp hình Tiled, cụm cây dày nhất)",
    query: `${AMBIENT_QUERY("han_van")}&visual=1&scenery=0`, // L5 PR3: cảnh quan BẬT mặc định, ca này đo cây MẶC ĐỊNH nên tắt tường minh (cặp cảnh quan ở scenery-perf.mjs)
    tier,
    cpuRate: 4,
    treeCluster: true,
  })),
  // Đánh TRÙM (M6 #409, nit của A ở #450): đòn thường -> boss-hit, trùm gục -> boss-vanish (ưu tiên 2) theo nhịp dồn dập; bậc Thấp (trần chặt
  // nhất) và Cao. Trước đây hai công thức trùm chỉ được giữ bằng test FxBudget + trần mỗi công thức, chưa bằng số đo của perf-gate.
  {
    id: "boss-low-4x",
    name: "Đánh trùm (đòn dồn dập + trùm gục)",
    query: "duel=mock&debug=1&perf=1",
    tier: "low",
    cpuRate: 4,
    fx: "boss",
  },
  {
    id: "boss-high-4x",
    name: "Đánh trùm (đòn dồn dập + trùm gục)",
    query: "duel=mock&debug=1&perf=1",
    tier: "high",
    cpuRate: 4,
    fx: "boss",
  },
  // 18 chiêu liên tục (#515, đề xuất của B sau #722; A đồng ý): kế hoạch `*-cast` thêm HIỆU ỨNG DÙNG CHIÊU của cả 18 chiêu (cứ 300 ms, hai trong ba lần là của mình) qua đường
  // thật `fx {kind: "cast"}` -> `onFx` -> `planCastFx` -> `FxSystem.play` (xem fx-driver.mjs). Trước đây `burst` / `boss` chỉ bắn Kiếm khí nên perf-gate không kiểm chiêu M7.
  // Bậc Thấp (trần chặt nhất: 120 hạt / 8 emitter, ca xấu nhất là trận trùm) và Cao (trùm). Trần gate KHÔNG nới.
  {
    id: "burst-cast-low-4x",
    name: "Đòn dồn dập + 18 chiêu liên tục",
    query: "duel=mock&debug=1&perf=1",
    tier: "low",
    cpuRate: 4,
    fx: "burst-cast",
  },
  {
    id: "boss-cast-low-4x",
    name: "Đánh trùm + 18 chiêu liên tục",
    query: "duel=mock&debug=1&perf=1",
    tier: "low",
    cpuRate: 4,
    fx: "boss-cast",
  },
  {
    id: "boss-cast-high-4x",
    name: "Đánh trùm + 18 chiêu liên tục",
    query: "duel=mock&debug=1&perf=1",
    tier: "high",
    cpuRate: 4,
    fx: "boss-cast",
  },
  // Chế độ bí cảnh (dungeon)
  {
    id: "dungeon-mid-4x",
    name: "Bí cảnh",
    query: "dungeon=mock&debug=1&perf=1",
    tier: "mid",
    cpuRate: 4,
    fx: "combat",
  },
  // CẶP cảnh quan (#2156): nền `visual=1` / ứng viên `+ scenery=1`, `optIn` (chỉ chạy khi `--scenery-pairs` hoặc `--only`); cổng chênh lệch ở `scenery-perf.mjs`
  ...sceneryPairScenarios(),
];

// Lọc kịch bản theo cờ. Kịch bản `optIn` (ngoại hình theo lớp) chỉ chạy khi gọi `--avatar` (CHỈ nhóm đó) hoặc `--only <id>`.
const wantAvatar = args.includes("--avatar");
const wantCast = args.includes("--cast");
let scenariosToRun = wantCast
  ? ALL_SCENARIOS.filter((s) => s.castPerf)
  : wantAvatar
    ? ALL_SCENARIOS.filter((s) => s.optIn && !s.pair && !s.castPerf)
    : wantSceneryPairs
      ? ALL_SCENARIOS.filter((s) => s.pair)
      : filterOnly
        ? ALL_SCENARIOS
        : ALL_SCENARIOS.filter((s) => !s.optIn);
if (isQuick) {
  // Chế độ nhanh: chỉ đo 3 ca tiêu biểu của Trấn đông 50 bot ở CPU 4x cho 3 bậc
  scenariosToRun = ALL_SCENARIOS.filter((s) =>
    ["crowd-low-4x", "crowd-mid-4x", "crowd-high-4x"].includes(s.id),
  );
}
if (filterTier) {
  scenariosToRun = scenariosToRun.filter((s) => s.tier === filterTier.toLowerCase());
}
if (filterCpu) {
  scenariosToRun = scenariosToRun.filter((s) => s.cpuRate === Number(filterCpu));
}
if (filterOnly) {
  const wanted = new Set(
    filterOnly
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean),
  );
  const known = new Set(ALL_SCENARIOS.map((s) => s.id));
  const unknown = [...wanted].filter((id) => !known.has(id));
  if (unknown.length > 0) {
    console.error(
      `--only: không có kịch bản "${unknown.join('", "')}" (có: ${[...known].join(", ")})`,
    );
    process.exit(2);
  }
  scenariosToRun = scenariosToRun.filter((s) => wanted.has(s.id));
}

// `--shard k/n` (#3374): chia theo từng cặp (base + cand luôn cùng shard) TRƯỚC khi nhân `--repeat`
if (shardSpec) {
  scenariosToRun = sliceSceneryPairsByShard(scenariosToRun, shardSpec);
  if (scenariosToRun.length === 0) {
    if (filterOnly) {
      console.log(
        `- Shard ${shardSpec.index}/${shardSpec.total} không có cặp nào khớp --only (${filterOnly}): bỏ qua.`,
      );
      server.close();
      process.exit(0);
    }
    console.error(`--shard ${shardSpec.index}/${shardSpec.total}: không có kịch bản nào để chạy.`);
    server.close();
    process.exit(2);
  }
  console.log(
    `- Shard ${shardSpec.index}/${shardSpec.total}: chạy ${scenariosToRun.length} kịch bản (${scenariosToRun.filter((s) => s.role === "base").length} cặp) x ${repeatRuns} lượt.`,
  );
}

// `--repeat N`: lặp CẢ danh sách N lượt (nền / ứng viên xen kẽ trong mỗi lượt, tải máy chia đều); cổng chênh lệch lấy trung vị các lượt
if (repeatRuns > 1) {
  const once = scenariosToRun;
  scenariosToRun = Array.from({ length: repeatRuns }, () => once).flat();
}

// Chrome qua `launchChrome` (chờ page target, thử lại một lần, dọn CẢ NHÓM tiến trình khi node thoát / nhận tín hiệu: #2621, #2625);
// giữ cờ `--disable-dev-shm-usage` như trước và chỉ mở khi đã chắc có kịch bản cần chạy
const launched = await launchChrome({
  name: "perf-mobile",
  extraArgs: ["--disable-dev-shm-usage"],
});
const CDP_PORT = launched.cdpPort;

const results = [];
// Kịch bản không tải được / không có mẫu: đếm để thoát mã 1 (nightly #330 không được xanh giả khi thiếu số đo)
let loadFailures = 0;

try {
  for (const sc of scenariosToRun) {
    // `TG_PERF_EXTRA` (vd `fx=goc`): nối thêm tham số URL vào MỌI kịch bản để đo A / B cùng một bản dựng (issue #2023: hiệu ứng tự làm mặc định BẬT, đo lại với `fx=goc`)
    const extraQuery = process.env.TG_PERF_EXTRA
      ? `&${process.env.TG_PERF_EXTRA.replace(/^[?&]/, "")}`
      : "";
    const targetUrl = `http://127.0.0.1:${HTTP_PORT}/?${sc.query}${extraQuery}`;
    console.log(
      `\n>>> Đo kịch bản: ${sc.name} | Bậc: ${sc.tier.toUpperCase()} | CPU: ${sc.cpuRate}x...`,
    );

    const newTabRes = await fetch(`http://127.0.0.1:${CDP_PORT}/json/new?about:blank`, {
      method: "PUT",
    });
    const tabData = await newTabRes.json();
    const cdpWs = new WebSocket(tabData.webSocketDebuggerUrl);
    await new Promise((resolve) => cdpWs.on("open", resolve));

    let cdpId = 1;
    const pending = new Map();
    // Ngoại lệ / lỗi console của TRANG: một ngoại lệ ném trong bước cập nhật Phaser làm vòng lặp game DỪNG (khung ngừng vẽ) nên số đo sau đó vô nghĩa; phải thấy được nguyên nhân
    const pageErrors = [];
    cdpWs.on("message", (data) => {
      const msg = JSON.parse(data);
      if (msg.method === "Runtime.exceptionThrown") {
        const d = msg.params?.exceptionDetails;
        pageErrors.push(
          `${d?.exception?.description ?? d?.text ?? "?"}`.split("\n").slice(0, 3).join(" | "),
        );
      } else if (msg.method === "Runtime.consoleAPICalled" && msg.params?.type === "error") {
        pageErrors.push(
          `console.error: ${(msg.params.args ?? []).map((a) => a.value ?? a.description ?? "").join(" ")}`.slice(
            0,
            300,
          ),
        );
      }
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

    // Đặt viewport chuẩn di động 390x844; kịch bản `desktop` (bậc Rất cao chỉ có ở máy tính, `scenery-perf.mjs`): 1472x832 = 46 x 26 ô, DPR 1, không phải di động
    await cdpSend(
      "Emulation.setDeviceMetricsOverride",
      sc.desktop
        ? { width: 1472, height: 832, deviceScaleFactor: 1, mobile: false }
        : { width: 390, height: 844, deviceScaleFactor: 2, mobile: true },
    );
    // Máy tính "đủ điều kiện Rất cao" cần >= 8 lõi (`isUltraCapable`): `taskset -c 4,6` ghim Chrome vào 2 lõi nên `navigator.hardwareConcurrency` = 2 và client chọn bậc Vừa;
    // GIẢ số lõi báo cáo (chỉ đổi giá trị `navigator` đọc được, KHÔNG đổi số lõi thật nên phép đo CPU không đổi).
    if (sc.desktop)
      await cdpSend("Emulation.setHardwareConcurrencyOverride", { hardwareConcurrency: 8 });
    await cdpSend("Emulation.setCPUThrottlingRate", { rate: sc.cpuRate });

    // ĐẶT CHẤT LƯỢNG TƯỜNG MINH TRƯỚC KHI TRANG TẢI (chống fallback SwiftShader)
    await cdpSend("Page.addScriptToEvaluateOnNewDocument", {
      source: `
        try {
          localStorage.setItem("tg_quality", ${JSON.stringify(sc.tier)});
          localStorage.setItem("tg_newbie_guide_dismissed", "1");
        } catch (e) {}
      `,
    });

    // Đếm THẬT draw call mỗi khung (#397): bọc các hàm vẽ WebGL TRƯỚC mã của trang (draw-counter.mjs, có test hợp đồng)
    await cdpSend("Page.addScriptToEvaluateOnNewDocument", { source: DRAW_COUNTER_SOURCE });

    const t0 = Date.now();
    await cdpSend("Page.navigate", { url: targetUrl });

    // Đợi scene và __tgPerf sẵn sàng
    let ready = false;
    for (let i = 0; i < 50; i++) {
      await sleep(200);
      const evalRes = await cdpSend("Runtime.evaluate", {
        expression: `Boolean(window.__tgPerf && window.__scene)`,
        returnByValue: true,
      });
      if (evalRes?.result?.result?.value) {
        ready = true;
        break;
      }
    }

    if (!ready) {
      console.error("  ✗ Kịch bản không tải xong sau 10s.");
      loadFailures++;
      cdpWs.close();
      await fetch(`http://127.0.0.1:${CDP_PORT}/json/close/${tabData.id}`);
      continue;
    }

    const ttgMs = Date.now() - t0;
    console.log(`  - Thời gian tới lúc vào game (TTG): ${(ttgMs / 1000).toFixed(2)}s`);

    // Kịch bản CẶP cảnh quan (#2156): chỉ có nghĩa khi đường vẽ cần đo THẬT SỰ đang chạy (nền: lớp hình Tiled đã dựng; ứng viên: cảnh quan đã thay cây, không `kept`)
    let pairReady = null;
    if (sc.pair) {
      for (let i = 0; i < SCENERY_READY_MAX_POLLS; i++) {
        pairReady = parseSceneryReady(
          (
            await cdpSend("Runtime.evaluate", {
              expression: sceneryReadyJs(sc.role),
              returnByValue: true,
            })
          )?.result?.result?.value,
        );
        if (pairReady.ready || pairReady.final) break;
        await sleep(SCENERY_READY_POLL_MS);
      }
      if (!pairReady?.ready) {
        console.error(
          `  ✗ Cặp cảnh quan "${sc.pair}" (${sc.role}) chưa ở đúng đường vẽ sau ${Math.round(SCENERY_READY_TIMEOUT_MS / 1000)} s: ${pairReady?.note ?? "?"}. Lượt này KHÔNG được coi là đo được.`,
        );
        loadFailures++;
      }
    }

    // Kịch bản cây: chờ lớp hình Tiled dựng xong (gói + ảnh tải về MUỘN sau cảnh) rồi đặt camera lên cụm cây dày nhất (như snap-ban-do-cay.mjs)
    if (sc.treeCluster) {
      let treesReady = false;
      for (let i = 0; i < 100 && !treesReady; i++) {
        await sleep(200);
        const t = await cdpSend("Runtime.evaluate", {
          expression: `Boolean(window.__scene.visualMap && window.__scene.visualTrees && window.__scene.visualTrees.length > 0)`,
          returnByValue: true,
        });
        treesReady = Boolean(t?.result?.result?.value);
      }
      if (!treesReady) {
        console.error("  ✗ Lớp hình Tiled / cây không dựng xong sau 20s (gói chưa tải?).");
        loadFailures++;
      } else {
        // Cửa sổ đếm cây = đúng số ô nhìn thấy: điện thoại 40 x 22, máy tính 46 x 26 (1472 x 832 / 32 px)
        const [winW, winH] = sc.desktop ? [46, 26] : [40, 22];
        const placed = await cdpSend("Runtime.evaluate", {
          expression: `(() => { const sc = window.__scene, vm = sc.visualMap, W = vm.width, H = vm.height, WW = ${winW}, WH = ${winH}; let best = { n: -1, x: 0, y: 0 }; for (let y0 = 0; y0 + WH <= H; y0 += 4) for (let x0 = 0; x0 + WW <= W; x0 += 4) { let c = 0; for (let y = y0; y < y0 + WH; y++) for (let x = x0; x < x0 + WW; x++) if (vm.decor[y * W + x] === 620) c++; if (c > best.n) best = { n: c, x: x0, y: y0 }; } sc.room.send = () => {}; sc.predX = (best.x + WW / 2) * 32; sc.predY = (best.y + WH / 2) * 32; sc.cameras.main.centerOn(sc.predX, sc.predY); return JSON.stringify({ cayDay: best.n, cayTong: sc.visualTrees.length, cuaSo: WW + "x" + WH }); })()`,
          returnByValue: true,
        });
        console.log(`  - Camera ở cụm cây dày nhất: ${placed?.result?.result?.value}`);
      }
    }

    // Nếu kịch bản có lớp nền tự nhiên (`GroundLayer`, vd `han-van-cay-*` bật `visual=1` sau khi dịch camera):
    // chờ các mảnh TRONG KHUNG NHÌN vẽ xong (`missing === 0`, tối đa 5 s) rồi mới chờ 1.5s ổn định và reset bộ đếm,
    // tránh mảnh nền vừa dựng sau cú dịch camera tràn vào cửa sổ đo JS steady-state (mục 126).
    for (let i = 0; i < GROUND_SETTLE_MAX_POLLS; i++) {
      const gRes = await cdpSend("Runtime.evaluate", {
        expression: `window.__scene && window.__scene.ground ? window.__scene.ground.missing : 0`,
        returnByValue: true,
      });
      if (gRes?.result?.result?.value === 0) break;
      await sleep(GROUND_SETTLE_POLL_MS);
    }

    // Chờ 1.5s cho cảnh ổn định rồi reset bộ đếm
    await sleep(1500);
    await cdpSend("Runtime.evaluate", {
      expression: `window.__tgPerf.reset(); window.__tgDraw && window.__tgDraw.reset()`,
    });
    // Tuổi trang lúc bắt đầu cửa sổ lấy mẫu (nit của B ở #2217: tự kiểm chênh tuổi trang giữa nền và ứng viên)
    const rawSampleStartMs = sc.pair
      ? (
          await cdpSend("Runtime.evaluate", {
            expression: `Math.round(performance.now())`,
            returnByValue: true,
          })
        )?.result?.result?.value
      : null;
    const sampleStartMs =
      typeof rawSampleStartMs === "number" &&
      Number.isFinite(rawSampleStartMs) &&
      rawSampleStartMs >= 0
        ? rawSampleStartMs
        : null;
    // Số đo hệ ngoại hình (cộng dồn từ lúc dựng cảnh) ở ĐẦU cửa sổ lấy mẫu: lấy hiệu với số ở cuối ra số trong cửa sổ
    const AVATAR_STATS_JS = `JSON.stringify(window.__scene && window.__scene.avatar ? window.__scene.avatar.controller.stats() : null)`;
    const AVATAR_STORE_STATS_JS = `JSON.stringify(window.__scene && window.__scene.avatar && window.__scene.avatar.store && window.__scene.avatar.store.stats ? window.__scene.avatar.store.stats() : null)`;
    const avatarStart = sc.avatar
      ? parseAvatarStats(
          (await cdpSend("Runtime.evaluate", { expression: AVATAR_STATS_JS, returnByValue: true }))
            ?.result?.result?.value,
        )
      : null;
    const avatarStoreStart = sc.avatar
      ? parseLayerStoreStats(
          (
            await cdpSend("Runtime.evaluate", {
              expression: AVATAR_STORE_STATS_JS,
              returnByValue: true,
            })
          )?.result?.result?.value,
        )
      : null;
    const avatarV2StoreStart = sc.avatar
      ? parseLayerStoreStats(
          (
            await cdpSend("Runtime.evaluate", {
              expression: AVATAR_V2_STORE_STATS_JS,
              returnByValue: true,
            })
          )?.result?.result?.value,
        )
      : null;
    // Bot ĐI LẠI / chém / ra vào trong cả cửa sổ lấy mẫu (avatar-driver.mjs): bot giả đứng yên chỉ cần một hàng idle mỗi người
    let driverStart = null;
    if (sc.drive) {
      const started = await cdpSend("Runtime.evaluate", {
        expression: `${AVATAR_DRIVER_SOURCE}\n;JSON.stringify(window.__tgAvatarDriver.start(${JSON.stringify(sc.driverPlan ?? null)}))`,
        returnByValue: true,
      });
      try {
        driverStart = JSON.parse(started?.result?.result?.value ?? "null");
      } catch {
        driverStart = null;
      }
      if (!driverStart?.ok) {
        console.error(`  ✗ Không chạy được bộ điều khiển bot: ${driverStart?.error ?? "không rõ"}`);
        loadFailures++;
      }
    }
    // Bắn hiệu ứng THẬT trong cả cửa sổ lấy mẫu (fx-driver.mjs): mock không tự phát hạt / chữ bay đúng lúc lấy mẫu
    let fxStart = null;
    if (sc.fx) {
      const started = await cdpSend("Runtime.evaluate", {
        expression: `${FX_DRIVER_SOURCE}\n;JSON.stringify(window.__tgFxDriver.start(${JSON.stringify(sc.fx)}))`,
        returnByValue: true,
      });
      try {
        fxStart = JSON.parse(started?.result?.result?.value ?? "null");
      } catch {
        fxStart = null;
      }
      if (!fxStart?.ok) {
        console.error(
          `  ✗ Không bắn được hiệu ứng (kế hoạch "${sc.fx}"): ${fxStart?.error ?? "không rõ"}`,
        );
      }
    }

    // Thu thập mẫu trong 5 giây; trên runner SwiftShader chậm (3-5 FPS), kéo dài tới tối đa MAX_SAMPLE_MS
    // để gom đủ MIN_SAMPLE_FRAMES khung, tránh 1 khung GC / khựng VM làm p95 nhảy vọt (mục 126).
    const sampleDurationMs = isQuick ? 3000 : (sc.sampleMs ?? 5000);
    const maxSampleMs = Math.max(sampleDurationMs, MAX_SAMPLE_MS);
    console.log(`  - Đang thu thập mẫu hiệu năng trong ${sampleDurationMs / 1000} giây...`);
    if (cpuProfileDir) {
      await cdpSend("Profiler.enable");
      await cdpSend("Profiler.setSamplingInterval", { interval: 200 });
      await cdpSend("Profiler.start");
    }
    const sampleWallStart = Date.now();
    await sleep(sampleDurationMs);
    if (!isQuick) {
      for (;;) {
        const elapsedMs = Date.now() - sampleWallStart;
        const countRes = await cdpSend("Runtime.evaluate", {
          expression: `window.__tgPerf ? (window.__tgPerf.snapshot()?.frames ?? 0) : -1`,
          returnByValue: true,
        });
        const curFrames = countRes?.result?.result?.value;
        if (
          !shouldContinueSampling(curFrames, elapsedMs, {
            targetMs: sampleDurationMs,
            minFrames: MIN_SAMPLE_FRAMES,
            maxMs: maxSampleMs,
            isQuick,
          })
        ) {
          break;
        }
        await sleep(Math.min(SAMPLE_POLL_MS, maxSampleMs - elapsedMs));
      }
    }
    const actualSampleMs = Date.now() - sampleWallStart;
    if (cpuProfileDir) {
      const prof = await cdpSend("Profiler.stop");
      fs.mkdirSync(cpuProfileDir, { recursive: true });
      const out = path.join(cpuProfileDir, `${sc.id}.cpuprofile`);
      fs.writeFileSync(out, JSON.stringify(prof?.result?.profile ?? {}));
      console.log(`  - Hồ sơ CPU: ${out}`);
    }

    const snapRes = await cdpSend("Runtime.evaluate", {
      expression: `JSON.stringify(window.__tgPerf.snapshot())`,
      returnByValue: true,
    });

    // Dừng bắn NGAY khi lấy snapshot (cùng lúc): báo cáo đỉnh hạt / emitter / chữ bay trong cả cửa sổ
    const fxRes = sc.fx
      ? await cdpSend("Runtime.evaluate", {
          expression: `JSON.stringify(window.__tgFxDriver ? window.__tgFxDriver.stop() : null)`,
          returnByValue: true,
        })
      : null;

    const drawRes = await cdpSend("Runtime.evaluate", {
      expression: `JSON.stringify(window.__tgDraw ? window.__tgDraw.snapshot() : null)`,
      returnByValue: true,
    });
    // Đếm sprite / đối tượng hiển thị trong cửa sổ camera (nit L4 ở #2185 / #2156: draw call không thấy khi thêm nhiều sprite cùng atlas)
    const cameraVisible = sc.pair
      ? parseCameraVisible(
          (
            await cdpSend("Runtime.evaluate", {
              expression: CAMERA_VISIBLE_JS,
              returnByValue: true,
            })
          )?.result?.result?.value,
        )
      : null;
    const driverRes = sc.drive
      ? await cdpSend("Runtime.evaluate", {
          expression: `window.__tgAvatarDriver ? window.__tgAvatarDriver.stop() : null`,
          returnByValue: true,
        })
      : null;
    const avatarEnd = sc.avatar
      ? parseAvatarStats(
          (await cdpSend("Runtime.evaluate", { expression: AVATAR_STATS_JS, returnByValue: true }))
            ?.result?.result?.value,
        )
      : null;
    const avatarStoreEnd = sc.avatar
      ? parseLayerStoreStats(
          (
            await cdpSend("Runtime.evaluate", {
              expression: AVATAR_STORE_STATS_JS,
              returnByValue: true,
            })
          )?.result?.result?.value,
        )
      : null;
    const avatarV2StoreEnd = sc.avatar
      ? parseLayerStoreStats(
          (
            await cdpSend("Runtime.evaluate", {
              expression: AVATAR_V2_STORE_STATS_JS,
              returnByValue: true,
            })
          )?.result?.result?.value,
        )
      : null;

    // Tên bộ dựng hình WebGL THẬT và số byte THẬT của một trang atlas ngoại hình (`avatar-page-*`: v1 1000x416 vs v2 992x544)
    const renderer = sc.avatar
      ? ((await cdpSend("Runtime.evaluate", { expression: RENDERER_JS, returnByValue: true }))
          ?.result?.result?.value ?? null)
      : null;
    const avatarPageBytes = sc.avatar
      ? parseAvatarPageBytes(
          (
            await cdpSend("Runtime.evaluate", {
              expression: AVATAR_PAGE_BYTES_JS,
              returnByValue: true,
            })
          )?.result?.result?.value,
          AVATAR_PAGE_BYTES,
        )
      : AVATAR_PAGE_BYTES;

    const memoryRes = await cdpSend("Runtime.evaluate", {
      expression: `performance?.memory ? performance.memory.usedJSHeapSize : 0`,
      returnByValue: true,
    });
    // Heap SAU KHI ÉP thu gom rác (#2137): `usedJSHeapSize` thô gồm cả rác chưa thu (răng cưa của GC), nên chênh "cờ tắt / bật" thô lẫn rác tạm với bộ nhớ thật sự bị GIỮ (đo ở #2137:
    // phần lớn "+25-35 MB" của ngoại hình theo lớp là rác tạm). Đọc SAU số thô để không đổi số cũ; `collectGarbage` lỗi thì 0 (không đo được, không phải "đạt").
    await cdpSend("HeapProfiler.collectGarbage");
    const memoryGcRes = await cdpSend("Runtime.evaluate", {
      expression: `performance?.memory ? performance.memory.usedJSHeapSize : 0`,
      returnByValue: true,
    });

    // Đọc thêm chỉ số từ ?perf=1 overlay nếu có
    const overlayRes = await cdpSend("Runtime.evaluate", {
      expression: `document.getElementById("perf-overlay")?.innerText || ""`,
      returnByValue: true,
    });

    const rawSnap = snapRes?.result?.result?.value;
    if (pageErrors.length > 0) {
      console.error(
        `  ✗ ${pageErrors.length} lỗi / ngoại lệ của trang trong kịch bản này (vòng lặp game có thể đã dừng); đầu tiên:`,
      );
      for (const e of pageErrors.slice(0, 3)) console.error(`      ${e.slice(0, 400)}`);
      loadFailures++;
    }
    const snap = rawSnap ? JSON.parse(rawSnap) : null;
    const heapBytes = memoryRes?.result?.result?.value || 0;
    const heapMb = Number((heapBytes / (1024 * 1024)).toFixed(1));
    const heapGcMb = Number(((memoryGcRes?.result?.result?.value || 0) / (1024 * 1024)).toFixed(1));
    const overlayText = overlayRes?.result?.result?.value || "";
    // Bậc THẬT của trang (lớp phủ `?perf=1`) phải bằng bậc kịch bản yêu cầu: client tự hạ bậc khi máy / viewport chưa đủ điều kiện (Rất cao chỉ ở máy tính), khi đó số đo là của bậc KHÁC
    const tierActual = sc.pair ? parseOverlayTier(overlayText) : null;
    const tierNote = sc.pair ? tierMismatchNote(sc.tier, tierActual) : "";
    if (tierNote) console.error(`  ✗ ${tierNote}`);

    if (snap) {
      const updateP95Ms = Number((snap.updateP95Ms ?? snap.updateAvgMs ?? 0).toFixed(2));
      const tierBudget = budget?.runtime?.tiers?.[sc.tier];
      const maxJsAllowed = tierBudget?.jsFrameP95Ms || 9.0;
      const budgetMet = updateP95Ms <= maxJsAllowed;

      // Số hạt / emitter SỐNG từ lớp phủ `?perf=1` (hàm thuần `parseOverlayCounts`, có test hợp đồng với `formatPerfLines`).
      // Không đọc được thì để null (cổng perf-gate báo "thiếu số đo"), KHÔNG mặc định 0 như trước (regex sai dấu hai chấm
      // làm mọi kịch bản ra 0 hạt, cổng hạt xanh giả).
      const { particles, particleLimit, emitters, emitterLimit } = parseOverlayCounts(overlayText);

      // Draw call mỗi khung CÓ VẼ (trung bình / p95); không đọc được thì null (perf-gate báo "thiếu số đo"), KHÔNG gán cứng như trước
      const { drawCallsAvg, drawCallsP95, drawCallFrames } = parseDrawCounterSnapshot(
        drawRes?.result?.result?.value,
      );
      if (drawCallsP95 === null) {
        console.error(
          "  ✗ Không đếm được draw call (WebGL không vẽ khung nào / bộ đếm không bắt được): perf-gate sẽ ĐỎ 'thiếu số đo'.",
        );
      }

      // Ngoại hình theo lớp: số trong cửa sổ + trạng thái cuối. Hệ không dựng (cờ không bật) hoặc KHÔNG hàng nào sẵn sàng (gói hình không tải được) thì phép đo vô nghĩa: báo lỗi
      // và đếm vào `loadFailures` để thoát mã 1 (không xanh giả).
      const avatar = sc.avatar
        ? summarizeAvatarWindow(avatarStart, avatarEnd, actualSampleMs, avatarPageBytes)
        : null;
      const avatarStore = sc.avatar
        ? summarizeLayerStoresWindow(
            avatarStoreStart,
            avatarStoreEnd,
            avatarV2StoreStart,
            avatarV2StoreEnd,
          )
        : null;
      if (sc.avatar && (!avatar || avatar.rowsReady === 0)) {
        console.error(
          `  ✗ Hệ ngoại hình ${avatar ? "không có hàng nào sẵn sàng (gói hình /assets/avatar/ không tải được?)" : "không dựng (cờ ?avatar=lop không bật?)"}: số đo vô nghĩa.`,
        );
        loadFailures++;
      }

      // Báo cáo bộ điều khiển bot: phải có đủ bot và thật sự đi / chém / ra vào, không thì phép đo không thể hiện ca đông người đi lại
      const driver = sc.drive ? parseAvatarDriverReport(driverRes?.result?.result?.value) : null;
      if (sc.drive && (!driver || driver.bots < MIN_DRIVER_BOTS || driver.turns === 0)) {
        console.error(
          `  ✗ Bộ điều khiển bot không chạy đủ (${JSON.stringify(driver)}): số đo không phản ánh ca đi lại.`,
        );
        loadFailures++;
      }

      const fxReport = sc.fx ? parseFxDriverReport(fxRes?.result?.result?.value) : null;
      if (sc.fx && !fxReport) {
        console.error("  ✗ Không đọc được báo cáo bắn hiệu ứng: perf-gate sẽ ĐỎ 'thiếu số đo'.");
      }

      const resItem = {
        id: sc.id,
        scenario: sc.name,
        tier: sc.tier,
        cpu: `${sc.cpuRate}x`,
        ttgSec: Number((ttgMs / 1000).toFixed(2)),
        fpsAvg: snap.fpsAvg,
        frameAvgMs: snap.frameAvgMs,
        frameP95Ms: snap.frameP95Ms,
        updateP95Ms,
        budgetJsP95Ms: maxJsAllowed,
        budgetMet,
        drawCallsAvg,
        drawCallsP95,
        drawCallFrames,
        // Hiệu ứng bắn THẬT (null nếu kịch bản không bắn): kế hoạch, số lần phát, ĐỈNH hạt / emitter / chữ bay trong cả cửa sổ
        fxPlan: sc.fx ?? null,
        fxPlayed: fxReport?.fxPlayed ?? null,
        fxRejected: fxReport?.fxRejected ?? null,
        floatsPlayed: fxReport?.floatsPlayed ?? null,
        particlesPeak: fxReport?.particlesPeak ?? null,
        emittersPeak: fxReport?.emittersPeak ?? null,
        floatsPeak: fxReport?.floatsPeak ?? null,
        fxAdmitted: fxReport?.fxAdmitted ?? null,
        fxDropped: fxReport?.fxDropped ?? null,
        // Kế hoạch `*-cast`: số tin cast đã gửi, số lần game thật phát / từ chối công thức cast-* (null nếu kế hoạch không cast)
        castsEmitted: fxReport?.castsEmitted ?? null,
        castPlayed: fxReport?.castPlayed ?? null,
        castRejected: fxReport?.castRejected ?? null,
        particles,
        particleLimit,
        emitters,
        emitterLimit,
        heapMb,
        heapGcMb,
        // Cặp cảnh quan (#2156; chỉ kịch bản `pair`): khoá cặp, vai trò, đã ở đúng đường vẽ chưa, tải máy lúc đo (`scenery-perf.mjs`),
        // kèm số sprite hiển thị trong cửa sổ camera (`camera-visible.mjs`) và tuổi trang lúc bắt đầu lấy mẫu (nit B #2217)
        ...(sc.pair
          ? {
              pair: sc.pair,
              role: sc.role,
              ready: Boolean(pairReady?.ready) && !tierNote,
              readyNote: tierNote || (pairReady?.note ?? ""),
              tierActual,
              loadAvg1: Number(os.loadavg()[0].toFixed(2)),
              visibleSprites: cameraVisible?.sprites ?? null,
              visibleScenery: cameraVisible?.scenery ?? null,
              visibleTotal: cameraVisible?.total ?? null,
              sampleStartMs,
            }
          : {}),
        // Ngoại hình theo lớp (null nếu kịch bản không đo): xem `summarizeAvatarWindow` / `summarizeLayerStoreWindow`
        avatar,
        avatarStore,
        renderer,
        // Bot đi lại (null nếu kịch bản không điều khiển bot): xem `avatar-driver.mjs`
        driver,
        frames: snap.frames,
        overlayExcerpt: overlayText.split("\n").slice(0, 3).join(" | "),
      };
      results.push(resItem);

      if (sc.fx) {
        const t = budget?.runtime?.tiers?.[sc.tier];
        console.log(
          `  - Hiệu ứng bắn thật ("${sc.fx}"): phát ${resItem.fxPlayed ?? "?"} (ngân sách bỏ ${resItem.fxDropped ?? "?"}), ĐỈNH hạt ${resItem.particlesPeak ?? "?"} (trần ${t?.peakParticles ?? "?"}) | emitter ${resItem.emittersPeak ?? "?"} (trần ${t?.emitterBudget ?? "?"}) | chữ bay ${resItem.floatsPeak ?? "?"} (trần ${t?.damageNumbers ?? "?"})`,
        );
      }

      if (driver) {
        console.log(
          `  - Bot: ${driver.bots} người, đổi hướng ${driver.turns}, chém ${driver.slashes}, rời ${driver.left} / về ${driver.returned} (${driver.ticks} nhịp)`,
        );
      }
      if (avatar) {
        console.log(
          `  - Ngoại hình: hàng sẵn ${avatar.rowsReady}, chờ ${avatar.rowsWaiting + avatar.rowsPending}, trang ${avatar.pages}/${avatar.pageCap} (~${avatar.textureMb} MB) | trong cửa sổ: tải trang ${avatar.uploads} (${avatar.uploadsPerSec}/s), ghép ${avatar.composed} hàng (${avatar.composeMs} ms CPU), gỡ ${avatar.evicted}${avatar.castDenied === undefined ? "" : `, hàng niệm xin mới ${avatar.castGranted} / từ chối ${avatar.castDenied}`} | TỔNG từ lúc dựng: tải ${avatar.totalUploads}, ghép ${avatar.totalComposed} (${avatar.totalComposeMs} ms CPU), gỡ ${avatar.totalEvicted}`,
        );
        if (avatarStore) {
          const split =
            avatarStore.v1 && avatarStore.v2
              ? `; v1 ${avatarStore.v1.ramMb}/${avatarStore.v1.capMb} MB (${avatarStore.v1.sheets} tờ, bỏ ${avatarStore.v1.totalEvicted}), v2 ${avatarStore.v2.ramMb}/${avatarStore.v2.capMb} MB (${avatarStore.v2.sheets} tờ, bỏ ${avatarStore.v2.totalEvicted})`
              : "";
          console.log(
            `  - RAM kho tờ lớp: ${avatarStore.ramMb} / ${avatarStore.capMb} MB (${avatarStore.sheets} tờ giữ, bỏ ${avatarStore.totalEvicted} lần, trong cửa sổ: ${avatarStore.evicted}${split})`,
          );
        }
        // Đối chiếu ngân sách ƯỚC TÍNH ở `docs/THIET_KE_NGOAI_HINH.md` mục 7, từng dòng; tham chiếu = kịch bản cùng bậc / CPU không bật cờ ngoại hình
        const refItem = results.find((r) => r.id === sc.id.replace("-walk-", "-ref-"));
        resItem.avatarLines = avatarBudgetLines({
          avatar,
          store: avatarStore,
          drawCallsP95,
          ref: refItem,
          cpu: sc.cpuRate,
          jsP95Ms: updateP95Ms,
          jsBudgetMs: maxJsAllowed,
        });
        for (const l of resItem.avatarLines)
          console.log(
            `    ${l.verdict === "ĐẠT" ? "✓" : l.verdict === "LỆCH" ? "⚠ LỆCH" : "?"} ${l.metric}: ${l.measured} (ngân sách ${l.limit})${l.note ? ` - ${l.note}` : ""}`,
          );
        console.log(`  => ${avatarVerdict(resItem.avatarLines)} (TÍN HIỆU SỚM: gói L0 là mẫu)`);
      }

      const statusTag = budgetMet ? "✓ ĐẠT" : "⚠ VƯỢT";
      console.log(
        `  ${statusTag} JS Update p95: ${resItem.updateP95Ms} ms (Ngân sách: <= ${maxJsAllowed} ms) | Draw call TB / p95: ${resItem.drawCallsAvg ?? "?"} / ${resItem.drawCallsP95 ?? "?"} (${resItem.drawCallFrames} khung) | FPS: ${resItem.fpsAvg} (rAF p95: ${resItem.frameP95Ms} ms) | Heap: ${resItem.heapMb} MB (sau GC: ${resItem.heapGcMb} MB)`,
      );
      if (sc.pair) {
        console.log(
          `  - Camera: sprite hiển thị ${cameraVisible ? `${cameraVisible.sprites} (cảnh quan ${cameraVisible.scenery}/${cameraVisible.sceneryTotal}, tổng ${cameraVisible.total}, cửa sổ ${cameraVisible.cameraW}x${cameraVisible.cameraH})` : "?"} | tuổi trang lấy mẫu: ${sampleStartMs ?? "?"} ms`,
        );
      }
    }

    if (!snap) {
      console.error("  ✗ Không có mẫu hiệu năng (không khung nào được ghi).");
      loadFailures++;
    }

    cdpWs.close();
    await fetch(`http://127.0.0.1:${CDP_PORT}/json/close/${tabData.id}`);
  }
} finally {
  server.close();
  await launched.close();
}

// ---------------------------------------------------------------------------
// Xuất bảng kết quả và lưu tệp
// ---------------------------------------------------------------------------
console.log("\n=== TỔNG HỢP KẾT QUẢ ĐO HIỆU NĂNG DI ĐỘNG & ĐỒ HOẠ (M5.1) ===");
console.table(
  results.map((r) => ({
    Kịch_bản: r.scenario,
    Bậc: r.tier,
    CPU: r.cpu,
    FPS: r.fpsAvg,
    JS_p95: `${r.updateP95Ms} ms`,
    Ngân_sách_JS: `<=${r.budgetJsP95Ms} ms`,
    Đạt: r.budgetMet ? "PASS" : "FAIL",
    Draw_call_TB: r.drawCallsAvg ?? "?",
    Draw_call_p95: `${r.drawCallsP95 ?? "?"}/${budget?.runtime?.tiers?.[r.tier]?.drawCalls ?? "?"}`,
    Hạt: r.fxPlan
      ? `${r.particlesPeak ?? "?"} đỉnh/${r.particleLimit ?? "?"}`
      : `${r.particles ?? "?"}/${r.particleLimit ?? "?"}`,
    Emitter: r.fxPlan
      ? `${r.emittersPeak ?? "?"} đỉnh/${r.emitterLimit ?? "?"}`
      : `${r.emitters ?? "?"}/${r.emitterLimit ?? "?"}`,
    Chữ_bay: r.fxPlan ? `${r.floatsPeak ?? "?"} đỉnh` : "-",
    Heap: `${r.heapMb} MB`,
  })),
);

// `--avatar` cũng là chạy MỘT PHẦN (chỉ nhóm ngoại hình): không được ghi đè bảng docs bằng sáu dòng đó, trừ khi có `--write`
const isFiltered =
  isQuick ||
  wantAvatar ||
  wantCast ||
  wantSceneryPairs ||
  Boolean(filterTier) ||
  Boolean(filterCpu) ||
  Boolean(filterOnly) ||
  Boolean(shardSpec);
// Kịch bản `optIn` (ngoại hình theo lớp) KHÔNG vào bảng ma trận chính / JSON chính: chúng có bảng và JSON riêng (xem khối "NGOẠI HÌNH THEO LỚP" bên dưới). Chạy chỉ gồm chúng thì không ghi bảng chính.
const optInIds = new Set(ALL_SCENARIOS.filter((s) => s.optIn).map((s) => s.id));
const mainResults = results.filter((r) => !optInIds.has(r.id));
const shouldWriteDocs = (!isFiltered || forceWrite) && mainResults.length > 0;

// Ngoại hình theo lớp (#2004 L7): bảng đối chiếu ngân sách mục 7; `--write` ghi JSON riêng + khối `PERF-AVATAR` trong docs (KHÔNG đụng ma trận chính)
const avatarItems = results.filter((r) => r.avatar && r.avatarLines);
if (avatarItems.length > 0) {
  const avatarMd = avatarTableMd(
    avatarItems.map((r) => ({
      id: r.id,
      tier: r.tier.toUpperCase(),
      cpu: r.cpu,
      renderer: r.renderer,
      avatar: r.avatar,
      store: r.avatarStore ?? null,
      drawCallsP95: r.drawCallsP95,
      jsP95Ms: r.updateP95Ms,
      lines: r.avatarLines,
    })),
  );
  console.log(
    "\n=== NGOẠI HÌNH THEO LỚP (đối chiếu ngân sách mục 7; TÍN HIỆU SỚM, gói L0 là mẫu) ===",
  );
  console.log(avatarMd);
  if (forceWrite) {
    const AVATAR_JSON_PATH = path.join(REPO, "docs/perf-mobile-avatar-results.json");
    fs.writeFileSync(
      AVATAR_JSON_PATH,
      // newline final: tệp qua `prettier --check .` (JSON.stringify không tự thêm)
      JSON.stringify(
        results.filter((r) => optInIds.has(r.id)),
        null,
        2,
      ) + "\n",
      "utf-8",
    );
    console.log(`- Đã lưu kết quả ngoại hình (JSON): ${AVATAR_JSON_PATH}`);
    const A0 = "<!-- PERF-AVATAR:START -->";
    const A1 = "<!-- PERF-AVATAR:END -->";
    if (fs.existsSync(DOC_PATH)) {
      const doc = fs.readFileSync(DOC_PATH, "utf-8");
      if (doc.includes(A0) && doc.includes(A1)) {
        fs.writeFileSync(
          DOC_PATH,
          doc.split(A0)[0] + A0 + "\n" + avatarMd + "\n" + A1 + doc.split(A1)[1],
          "utf-8",
        );
        console.log(`- Đã cập nhật bảng ngoại hình vào: ${DOC_PATH}`);
      } else console.log("- Chưa có khối PERF-AVATAR trong docs: dán bảng trên vào tay.");
    }
  }
}

// Cặp cảnh quan (#2156): hiệu trung vị ứng viên - nền so với trần mục 6.2; `--write` ghi JSON riêng cho `perf-gate.mjs` (KHÔNG đụng ma trận chính)
const pairItems = results.filter((r) => r.pair);
if (pairItems.length > 0) {
  const delta = evaluateSceneryDelta(pairItems, {
    requirePairs: false,
    strictJs: args.includes("--strict-js"),
    jsReportOnly: args.includes("--js-report-only"),
  });
  console.log(
    "\n=== CẶP CẢNH QUAN (nền `visual=1` so với ứng viên `+ scenery=1`, trung vị các lượt) ===",
  );
  console.log(formatSceneryDeltaSummary(delta));
  const visibleMd = formatVisibleDeltaSummary(summarizeVisibleDelta(pairItems));
  if (visibleMd) console.log(visibleMd);
  if (!delta.ok) process.exitCode = 1;
  if (forceWrite) {
    const PAIR_JSON_PATH = path.join(REPO, "docs/perf-scenery-results.json");
    // Chạy MỘT PHẦN (`--only` / `--tier` / `--cpu` / `--quick`): GHÉP vào tệp mốc cũ theo `id` thay vì ghi đè chỉ còn phần vừa đo (đo lại cả bộ thì ghi đè như cũ)
    const plan = planSceneryWrite({
      partial:
        isQuick ||
        Boolean(filterOnly) ||
        Boolean(filterTier) ||
        Boolean(filterCpu) ||
        Boolean(shardSpec),
      existingText: fs.existsSync(PAIR_JSON_PATH) ? fs.readFileSync(PAIR_JSON_PATH, "utf-8") : null,
      fresh: pairItems,
    });
    if (plan.warn) console.warn(`[Cảnh báo] ${plan.warn}`);
    if (plan.merged)
      console.log(
        `- Chạy một phần: GHÉP vào mốc cũ (giữ ${plan.kept} lượt cũ, thay / thêm ${pairItems.length} lượt vừa đo).`,
      );
    fs.writeFileSync(PAIR_JSON_PATH, JSON.stringify(plan.out, null, 2) + "\n", "utf-8");
    console.log(
      `- Đã lưu kết quả cặp cảnh quan (JSON, ${plan.out.length} lượt): ${PAIR_JSON_PATH}`,
    );
  }
}

if (shouldWriteDocs) {
  // Lưu JSON
  fs.writeFileSync(RESULTS_JSON_PATH, JSON.stringify(mainResults, null, 2), "utf-8");
  console.log(`\n- Đã lưu kết quả chi tiết dạng JSON vào: ${RESULTS_JSON_PATH}`);

  // Cập nhật khối ma trận trong docs/HIEU_NANG_DI_DONG.md (giữa 2 marker)
  if (fs.existsSync(DOC_PATH)) {
    const docContent = fs.readFileSync(DOC_PATH, "utf-8");
    const START_MARKER = "<!-- PERF-MATRIX:START -->";
    const END_MARKER = "<!-- PERF-MATRIX:END -->";

    let tableMd = `${START_MARKER}\n`;
    tableMd += `| Kịch bản | Bậc đồ hoạ | CPU Throttling | FPS | JS Update p95 | Ngân sách JS | Draw call TB / p95 / Trần | Hạt / Trần | Emitters | Chữ bay đỉnh / Trần | JS Heap | Trạng thái |\n`;
    tableMd += `|---|---|---|---|---|---|---|---|---|---|---|---|\n`;

    for (const r of mainResults) {
      const statusStr = r.budgetMet ? "✓ ĐẠT" : "⚠ VƯỢT";
      // Kịch bản bắn hiệu ứng thật: ĐỈNH trong cả cửa sổ (đánh dấu "đỉnh"); không bắn: số SỐNG lúc lớp phủ vẽ lần cuối
      const particleStr = r.fxPlan
        ? `${r.particlesPeak ?? "?"} đỉnh / ${r.particleLimit ?? "-"}`
        : `${r.particles ?? "?"} / ${r.particleLimit ?? "-"}`;
      const emitterStr = r.fxPlan
        ? `${r.emittersPeak ?? "?"} đỉnh / ${r.emitterLimit ?? "-"}`
        : `${r.emitters ?? "?"} / ${r.emitterLimit ?? "-"}`;
      const floatStr = r.fxPlan
        ? `${r.floatsPeak ?? "?"} đỉnh / ${budget?.runtime?.tiers?.[r.tier]?.damageNumbers ?? "-"}`
        : "-";
      tableMd += `| ${r.scenario} | ${r.tier.toUpperCase()} | ${r.cpu} | ${r.fpsAvg} | ${r.updateP95Ms} ms | <= ${r.budgetJsP95Ms} ms | ${r.drawCallsAvg ?? "?"} / ${r.drawCallsP95 ?? "?"} / ${budget?.runtime?.tiers?.[r.tier]?.drawCalls ?? "-"} | ${particleStr} | ${emitterStr} | ${floatStr} | ${r.heapMb} MB | ${statusStr} |\n`;
    }
    tableMd += END_MARKER;

    if (docContent.includes(START_MARKER) && docContent.includes(END_MARKER)) {
      const before = docContent.split(START_MARKER)[0];
      const after = docContent.split(END_MARKER)[1];
      const updatedDoc = before + tableMd + after;
      fs.writeFileSync(DOC_PATH, updatedDoc, "utf-8");
      console.log(`- Đã cập nhật bảng ma trận vào: ${DOC_PATH}`);
    }
  }
} else {
  console.log(
    "\n(Chạy chế độ lọc/nhanh: chỉ in kết quả ra console, không ghi đè docs/HIEU_NANG_DI_DONG.md. Dùng thêm --write để ép ghi).",
  );
}

if (loadFailures > 0) {
  console.error(
    `\n❌ ${loadFailures} kịch bản không đo được: kết quả thiếu, KHÔNG được coi là đạt.`,
  );
  process.exitCode = 1;
}
