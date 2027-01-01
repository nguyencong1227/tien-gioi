// Số đo hệ ngoại hình theo lớp cho `measure-mobile-perf.mjs` (#2004 L7): hàm THUẦN (không Chrome, không CDP), có test (`avatar-perf.test.ts`).
import fs from "node:fs";
import path from "node:path";

/** Địa chỉ gói hình ngoại hình theo lớp mà client xin (`AVATAR_PACK_BASE_URL` ở `gfx/avatar/shared-store.ts`). */
export const AVATAR_PACK_URL = "/assets/avatar/";
/** Địa chỉ gói hình ngoại hình v2 tám hướng (`AVATAR_V2_BASE_URL` ở `gfx/avatar/v2-pack.ts`). */
export const AVATAR_V2_PACK_URL = "/assets/avatar-v2/";

/**
 * Đường dẫn tệp thật của một yêu cầu `<prefix><...>` (mặc định `/assets/avatar/`, hoặc `/assets/avatar-v2/`) trong thư mục gói `packDir` (mặc định là bản dựng thật `client/dist/assets/avatar`), hoặc `null` nếu địa chỉ không thuộc gói,
 * thoát khỏi thư mục (`..`, kể cả `%2e%2e`), là thư mục, hoặc không có. Dùng chung cho `measure-mobile-perf.mjs` và `leak-test.mjs`; KHÔNG ghi gì.
 */
export function avatarPackFile(urlPath, packDir, prefix = AVATAR_PACK_URL) {
  if (typeof urlPath !== "string" || !urlPath.startsWith(prefix)) return null;
  let rel;
  try {
    rel = path.normalize(decodeURIComponent(urlPath.slice(prefix.length)));
  } catch {
    return null; // %-mã hỏng
  }
  const file = path.join(packDir, rel);
  if (!file.startsWith(packDir + path.sep)) return null;
  try {
    return fs.statSync(file).isFile() ? file : null;
  } catch {
    return null;
  }
}

// Nguồn số liệu: `window.__scene.avatar.controller.stats()` (`client/src/gfx/avatar/avatar-controller.ts`, `AvatarStats`).

/** Các trường của `AvatarStats` (`avatar-controller.ts`); thiếu một trường là bỏ cả số đo. */
export const AVATAR_STAT_KEYS = [
  "rowsReady",
  "rowsWaiting",
  "rowsPending",
  "pages",
  "pageCap",
  "composed",
  "uploads",
  "evicted",
  "composeMs",
  "composeMaxMs",
  "composeP95Ms",
  "pagesCreated",
  "pageCreateMaxMs",
  "uploadsMaxPerTick",
  "rowsHeld",
  "holdTimeouts",
  "seated",
  "seatCap",
  "seatSwaps",
];

/** Đọc `JSON.stringify(controller.stats())` (không tin: rác / null thì `null`). */
export function parseAvatarStats(raw) {
  try {
    const o = JSON.parse(String(raw ?? "null"));
    if (!o || typeof o !== "object") return null;
    const n = (k) => (Number.isFinite(o[k]) ? o[k] : null);
    const out = {};
    for (const k of AVATAR_STAT_KEYS) {
      out[k] = n(k);
      if (out[k] === null) return null;
    }
    // Số đo về hàng niệm chiêu (#2458): tuỳ chọn, trang cũ không có thì bỏ qua (không làm `null` cả bản đo)
    for (const k of ["castDenied", "castGranted"]) if (n(k) !== null) out[k] = n(k);
    return out;
  } catch {
    return null;
  }
}

/** Các trường của `LayerStoreStats` (`layer-store.ts`, #2564): RAM thực giữ của kho tờ lớp. */
export const STORE_STAT_KEYS = ["sheets", "bytes", "capBytes", "evicted"];

/** Đọc `JSON.stringify(store.stats())` (không tin: rác / null / thiếu trường thì `null`). */
export function parseLayerStoreStats(raw) {
  try {
    const o = JSON.parse(String(raw ?? "null"));
    if (!o || typeof o !== "object") return null;
    const out = {};
    for (const k of STORE_STAT_KEYS) {
      if (!Number.isFinite(o[k])) return null;
      out[k] = o[k];
    }
    return out;
  } catch {
    return null;
  }
}

/** Tóm tắt RAM kho lớp ngoại hình trong MỘT cửa sổ lấy mẫu: số tờ + RAM (MB) ở cuối, trần kho (MB), số lần bỏ tờ trong cửa sổ và tổng từ lúc dựng. */
export function summarizeLayerStoreWindow(start, end) {
  if (!start || !end) return null;
  const MB = 1024 * 1024;
  return {
    sheets: end.sheets,
    ramMb: Number((end.bytes / MB).toFixed(2)),
    capMb: Number((end.capBytes / MB).toFixed(2)),
    evicted: Math.max(0, end.evicted - start.evicted),
    totalEvicted: end.evicted,
  };
}

/**
 * Biểu thức đọc số liệu kho lớp bản 2 (`window.__scene.avatar.v2Stats()`, `avatar-system.ts`) dạng JSON; trả `"null"` khi cờ v2 tắt hoặc bảng kê chưa tải xong (#3570).
 */
export const AVATAR_V2_STORE_STATS_JS = `JSON.stringify(window.__scene && window.__scene.avatar && window.__scene.avatar.v2Stats ? window.__scene.avatar.v2Stats() : null)`;

/**
 * Trần gộp thực tế (byte) của kho bản 1 và bản 2 dùng chung trần động (#3569): kho v2 đặt trần `max(nửa trần, trần - v1.bytes)`,
 * nên trần gộp tại thời điểm đo là `max(v1.capBytes, v1.bytes + v2.capBytes)` (tránh cộng thành 48 MiB khi v1 = 0; giữ đúng 24 MiB khi v1 <= 12 MiB và tới 36 MiB ở ca xấu nhất v1 = 24 MiB).
 */
export function combinedStoreCapBytes(v1, v2) {
  if (!v1 && !v2) return 0;
  if (!v2) return v1.capBytes;
  if (!v1) return v2.capBytes;
  return Math.max(v1.capBytes, v1.bytes + v2.capBytes);
}

/**
 * Gộp số đo kho lớp bản 1 (`avatar.store`) và bản 2 (`avatar.v2Stats()`) trong cùng MỘT cửa sổ lấy mẫu (#3570):
 * - Chỉ có bản 1 (`v2End` là `null`): giữ nguyên kết quả `summarizeLayerStoreWindow(v1Start, v1End)` (tương thích ngược với bảng / JSON v1).
 * - Có bản 2 (`v2End` khác `null`, kể cả khi bản 2 mới nạp xong giữa cửa sổ nên `v2Start` là `null`): cộng RAM từ byte gốc, tính trần gộp thực qua `combinedStoreCapBytes`,
 *   cộng số tờ và số lần bỏ của cả hai kho, đồng thời giữ chi tiết `v1` / `v2` để không bỏ lọt tình trạng giữ thừa kho v1 hay kho v2 tự evict (#3568, #3569).
 */
export function summarizeLayerStoresWindow(v1Start, v1End, v2Start = null, v2End = null) {
  const v1 = summarizeLayerStoreWindow(v1Start, v1End);
  const v2 = v2End ? summarizeLayerStoreWindow(v2Start ?? { ...v2End, evicted: 0 }, v2End) : null;
  if (!v1 && !v2) return null;
  if (!v2) return v1;
  const MB = 1024 * 1024;
  const totalBytes = (v1 ? v1End.bytes : 0) + v2End.bytes;
  const totalCapBytes = combinedStoreCapBytes(v1 ? v1End : null, v2End);
  return {
    sheets: (v1?.sheets ?? 0) + v2.sheets,
    ramMb: Number((totalBytes / MB).toFixed(2)),
    capMb: Number((totalCapBytes / MB).toFixed(2)),
    evicted: (v1?.evicted ?? 0) + v2.evicted,
    totalEvicted: (v1?.totalEvicted ?? 0) + v2.totalEvicted,
    v1,
    v2,
  };
}

/** Định dạng phần log kho lớp cho `leak-test.mjs` (hỗ trợ cả bản 1 lẫn bản 1 + bản 2; trả `""` nếu cả hai đều `null`). */
export function formatLeakStoreLine(v1, v2 = null) {
  if (!v1 && !v2) return "";
  const MB = 1024 * 1024;
  if (!v2) {
    return ` | kho lớp ${(v1.bytes / MB).toFixed(2)}/${(v1.capBytes / MB).toFixed(0)} MB (${v1.sheets} tờ, bỏ ${v1.evicted})`;
  }
  const totalBytes = (v1?.bytes ?? 0) + v2.bytes;
  const totalCap = combinedStoreCapBytes(v1, v2);
  const totalSheets = (v1?.sheets ?? 0) + v2.sheets;
  const totalEvicted = (v1?.evicted ?? 0) + v2.evicted;
  const detail = v1
    ? `; v1 ${(v1.bytes / MB).toFixed(2)} bỏ ${v1.evicted}, v2 ${(v2.bytes / MB).toFixed(2)}/${(v2.capBytes / MB).toFixed(0)} bỏ ${v2.evicted}`
    : `; v2 ${(v2.bytes / MB).toFixed(2)}/${(v2.capBytes / MB).toFixed(0)} bỏ ${v2.evicted}`;
  return ` | kho lớp ${(totalBytes / MB).toFixed(2)}/${(totalCap / MB).toFixed(0)} MB (${totalSheets} tờ, bỏ ${totalEvicted}${detail})`;
}

/**
 * Số đo hệ ngoại hình trong MỘT cửa sổ lấy mẫu: các số CỘNG DỒN (`composed`, `uploads`, `evicted`, `composeMs`) lấy hiệu cuối - đầu, `uploadsPerSec` chia theo cửa sổ; trạng thái (`rowsReady`...,
 * `pages`) lấy ở cuối; các số `total*` là CỘNG DỒN từ lúc dựng cảnh (lấy ở cuối); `textureMb` = số trang x bytes một trang RGBA. Thiếu số đầu hoặc cuối thì `null`.
 */
export function summarizeAvatarWindow(start, end, windowMs, pageBytes) {
  if (!start || !end || !(windowMs > 0)) return null;
  const diff = (k) => Math.max(0, end[k] - start[k]);
  return {
    rowsReady: end.rowsReady,
    rowsWaiting: end.rowsWaiting,
    rowsPending: end.rowsPending,
    pages: end.pages,
    pageCap: end.pageCap,
    textureMb: Number(((end.pages * pageBytes) / (1024 * 1024)).toFixed(2)),
    uploads: diff("uploads"),
    uploadsPerSec: Number((diff("uploads") / (windowMs / 1000)).toFixed(2)),
    composed: diff("composed"),
    composeMs: Number(diff("composeMs").toFixed(1)),
    evicted: diff("evicted"),
    // TỔNG từ lúc dựng cảnh (đợt tải DỒN lúc đông người vào cùng lúc nằm ở đây, không ở cửa sổ lấy mẫu đã ổn định)
    totalUploads: end.uploads,
    totalComposed: end.composed,
    totalComposeMs: Number(end.composeMs.toFixed(1)),
    totalEvicted: end.evicted,
    // ĐỈNH một khung (từ lúc dựng): đối chiếu "ghép <= 4 ms / khung" và "tối đa MỘT trang tải / khung"
    composeMaxMs: Number(end.composeMaxMs.toFixed(2)),
    // p95 các khung CÓ ghép (ổn định hơn MAX: một khung ngoại lai / máy chung kéo MAX lên, A đo 33 ms so với 14,6 ms của B cùng kịch bản)
    composeP95Ms: Number(end.composeP95Ms.toFixed(2)),
    // Tạo trang canvas (việc đắt không chia nhỏ được, đo riêng; KHÔNG nằm trong p95): số lần từ lúc dựng và lần lâu nhất
    pagesCreated: end.pagesCreated,
    pageCreateMaxMs: Number(end.pageCreateMaxMs.toFixed(2)),
    uploadsMaxPerTick: end.uploadsMaxPerTick,
    // Hàng CŨ đang được giữ lúc hàng mới chưa sẵn sàng (#2135): số người giữ ở cuối cửa sổ, lần quá hạn phải thả trong cửa sổ và TỔNG từ lúc dựng
    rowsHeld: end.rowsHeld,
    holdTimeouts: diff("holdTimeouts"),
    totalHoldTimeouts: end.holdTimeouts,
    // Chỗ ngồi (#2137): số người đang dùng hình ghép / số chỗ tối đa của bậc (0 = không giới hạn), lần cướp chỗ trong cửa sổ và TỔNG từ lúc dựng
    seated: end.seated,
    seatCap: end.seatCap,
    seatSwaps: diff("seatSwaps"),
    totalSeatSwaps: end.seatSwaps,
    // Hàng niệm chiêu (#2458): lần được xin hàng MỚI / bị từ chối (thân lùi về `slash`) trong cửa sổ; chỉ có khi trang báo đủ hai số
    ...(Number.isFinite(end.castDenied) && Number.isFinite(start.castDenied)
      ? { castDenied: diff("castDenied"), castGranted: diff("castGranted") }
      : {}),
  };
}

/**
 * Biểu thức đọc số byte RGBA THẬT của MỘT trang atlas ngoại hình (`avatar-page-*`) đang dựng trong cảnh (`width * height * 4`): tự khớp cả v1 (`1000x416` = 1,59 MiB) lẫn v2 tám hướng (`992x544` = 2,06 MiB)
 * mà không bị lệch khi đổi cỡ trang trong `avatar-system.ts` (#2004). Trả `null` nếu chưa có trang nào.
 */
export const AVATAR_PAGE_BYTES_JS = `(() => { const list = window.__scene && window.__scene.textures && window.__scene.textures.list; if (!list) return null; for (const k of Object.keys(list)) { if (!k.startsWith("avatar-page-")) continue; const s = list[k] && list[k].source && list[k].source[0]; if (s && s.width > 0 && s.height > 0) return s.width * s.height * 4; } return null; })()`;

/** Kiểm số byte một trang đọc từ trang web; hợp lệ (số nguyên dương hữu hạn) thì dùng, không thì lùi về `fallback`. */
export function parseAvatarPageBytes(raw, fallback) {
  return typeof raw === "number" && Number.isInteger(raw) && raw > 0 ? raw : fallback;
}

/** Biểu thức đọc tên bộ dựng hình WebGL của trang (`WEBGL_debug_renderer_info`; không có thì `RENDERER`); `null` nếu cảnh chưa có WebGL. */
export const RENDERER_JS = `(() => { const g = window.__scene && window.__scene.game && window.__scene.game.renderer && window.__scene.game.renderer.gl; if (!g) return null; const e = g.getExtension("WEBGL_debug_renderer_info"); return String(e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER)); })()`;

/**
 * Nhãn bộ dựng hình cho bảng (điều kiện của A: số đo ngoại hình phụ thuộc GPU, bảng phải ghi rõ): "phần mềm" nếu tên có SwiftShader / llvmpipe / software, còn lại là "GPU thật".
 * Thiếu tên thì "không rõ". Đây là máy chủ đo, KHÔNG phải điện thoại: CPU giảm 4x / 6x chỉ mô phỏng phần JS.
 */
export function describeRenderer(raw) {
  const s = typeof raw === "string" ? raw.replace(/\s+/g, " ").trim() : "";
  if (!s) return "không rõ";
  // Chuỗi ANGLE ("ANGLE (NVIDIA, Vulkan 1.4 (NVIDIA NVIDIA GeForce RTX 5060 (0x2F06)), NVIDIA)"): chỉ giữ tên thiết bị, gộp từ lặp liền nhau ("NVIDIA NVIDIA")
  const m = s.match(/^ANGLE \(([^,]+), (?:Vulkan [\d.]+ \()?([^,()]+)/);
  const name = m
    ? m[2].trim().replace(/\b(\S+) \1\b/g, "$1")
    : s.length > 80
      ? `${s.slice(0, 77)}...`
      : s;
  return /swiftshader|llvmpipe|software|softpipe/i.test(s)
    ? `phần mềm: ${name}`
    : `GPU thật: ${name}`;
}

/**
 * Ngân sách ƯỚC TÍNH ở `docs/THIET_KE_NGOAI_HINH.md` mục 7 (số trên giấy, CHƯA đo tới #2004): `textureMb` 50 người ~6-18 MB; ghép <= 4 ms mỗi khung ở CPU 4x;
 * tối đa MỘT trang tải mỗi khung; draw call thêm <= số trang + 2.
 */
export const AVATAR_BUDGET = {
  textureMbRange: [6, 18],
  storeRamMaxMb: 32,
  composeMsPerFrame: 4,
  uploadsPerFrame: 1,
  extraDrawCalls: (pages) => pages + 2,
};

/**
 * Đối chiếu MỘT kết quả đo ngoại hình (`avatar` = `summarizeAvatarWindow`, `store` = `summarizeLayerStoreWindow` tuỳ chọn) với ngân sách mục 7 + trần RAM kho 32 MB (#2542), từng dòng `{ metric, measured, limit, verdict, note }`: `verdict` là "ĐẠT" / "LỆCH" / "?".
 * `ref` = kết quả của kịch bản THAM CHIẾU cùng bậc / cùng CPU không bật cờ ngoại hình (để lấy draw call thêm); thiếu thì dòng draw call là "?". `cpu` là hệ số giảm CPU (4, 6): ngân sách ghép
 * 4 ms chỉ định nghĩa ở 4x (ở 6x chỉ in để tham khảo, `verdict` "?").
 */
export function avatarBudgetLines({
  avatar,
  store = null,
  drawCallsP95,
  ref,
  cpu,
  jsP95Ms,
  jsBudgetMs,
}) {
  const lines = [];
  const add = (metric, measured, limit, ok, note = "") =>
    lines.push({ metric, measured, limit, verdict: ok === null ? "?" : ok ? "ĐẠT" : "LỆCH", note });
  if (!avatar) return lines;
  const [lo, hi] = AVATAR_BUDGET.textureMbRange;
  add(
    "Bộ nhớ trang ngoại hình (MB)",
    avatar.textureMb,
    `ước tính ${lo}-${hi}`,
    avatar.textureMb <= hi,
    avatar.textureMb < lo ? "dưới ước tính (ít trang hơn dự kiến)" : "",
  );
  if (store) {
    const splitNote =
      store.v1 && store.v2
        ? `; v1 ${store.v1.ramMb}/${store.v1.capMb} MB bỏ ${store.v1.totalEvicted}, v2 ${store.v2.ramMb}/${store.v2.capMb} MB bỏ ${store.v2.totalEvicted}`
        : "";
    add(
      "RAM kho tờ lớp (MB)",
      store.ramMb,
      `<= ${AVATAR_BUDGET.storeRamMaxMb} (trần kho ${store.capMb} MB)`,
      store.ramMb <= AVATAR_BUDGET.storeRamMaxMb && store.ramMb <= store.capMb,
      `${store.sheets} tờ, bỏ ${store.totalEvicted} lần (cửa sổ: ${store.evicted}${splitNote})`,
    );
  }
  add("Số trang", avatar.pages, `<= ${avatar.pageCap} (trần bậc)`, avatar.pages <= avatar.pageCap);
  const refDraw = ref?.drawCallsP95;
  if (Number.isFinite(drawCallsP95) && Number.isFinite(refDraw)) {
    const extra = drawCallsP95 - refDraw;
    add(
      "Draw call thêm (p95, so kịch bản tham chiếu)",
      extra,
      `<= ${AVATAR_BUDGET.extraDrawCalls(avatar.pages)} (số trang + 2)`,
      extra <= AVATAR_BUDGET.extraDrawCalls(avatar.pages),
    );
  } else
    add("Draw call thêm (p95, so kịch bản tham chiếu)", "?", "số trang + 2", null, "thiếu số đo");
  // Ngân sách ghép định nghĩa ở CPU giảm 4x: số đo ở hệ số khác CHUẨN HOÁ về 4x (nhân 4 / cpu, thời gian CPU tỉ lệ tuyến tính với hệ số giảm) rồi mới so, không để "đạt" oan ở 6x
  const to4x = (ms) => (cpu > 0 ? Number(((ms * 4) / cpu).toFixed(2)) : ms);
  const composeAt4x = to4x(avatar.composeMaxMs);
  const composeP95At4x = to4x(avatar.composeP95Ms);
  add(
    "Ghép CPU, khung lâu nhất (ms, quy về CPU 4x)",
    composeAt4x,
    `<= ${AVATAR_BUDGET.composeMsPerFrame}`,
    composeAt4x <= AVATAR_BUDGET.composeMsPerFrame,
    cpu === 4 ? "" : `đo thô ${avatar.composeMaxMs} ms ở CPU ${cpu}x, quy về 4x`,
  );
  // Cùng ngân sách nhưng theo p95 các khung CÓ ghép: không dính khung ngoại lai (GC / máy chung); bản sửa #2136 so bằng số ổn định này
  add(
    "Ghép CPU, p95 các khung có ghép (ms, quy về CPU 4x)",
    composeP95At4x,
    `<= ${AVATAR_BUDGET.composeMsPerFrame}`,
    composeP95At4x <= AVATAR_BUDGET.composeMsPerFrame,
    cpu === 4 ? "" : `đo thô ${avatar.composeP95Ms} ms ở CPU ${cpu}x, quy về 4x`,
  );
  // Thông tin (mục 7 không có ngân sách riêng, nên "?" và không tính vào kết luận): tạo trang canvas chỉ xảy ra khi trang mới được dùng lần đầu, tối đa số trang mỗi lượt lấp đầy
  add(
    "Tạo trang canvas, lần lâu nhất (ms, quy về CPU 4x; thông tin)",
    to4x(avatar.pageCreateMaxMs),
    `không có ngân sách; ${avatar.pagesCreated} lần`,
    null,
    cpu === 4 ? "" : `đo thô ${avatar.pageCreateMaxMs} ms ở CPU ${cpu}x, quy về 4x`,
  );
  add(
    "Trang tải lên GPU trong một khung (đỉnh)",
    avatar.uploadsMaxPerTick,
    `<= ${AVATAR_BUDGET.uploadsPerFrame}`,
    avatar.uploadsMaxPerTick <= AVATAR_BUDGET.uploadsPerFrame,
  );
  if (Number.isFinite(jsP95Ms) && Number.isFinite(jsBudgetMs))
    add("JS update p95 (ms)", jsP95Ms, `<= ${jsBudgetMs} (bậc)`, jsP95Ms <= jsBudgetMs);
  return lines;
}

/**
 * Kết luận một kịch bản: "không đạt" nếu có dòng LỆCH, "đạt" nếu có dòng ĐẠT và KHÔNG dòng nào LỆCH (dòng "?" không làm hỏng kết luận), "không đo được" nếu chẳng có dòng nào ĐẠT / LỆCH
 * (không có số đo thì không được ghi "đạt"). Luôn là TÍN HIỆU SỚM (gói L0 là mẫu).
 */
export function avatarVerdict(lines) {
  if (lines.some((l) => l.verdict === "LỆCH")) return "không đạt";
  return lines.some((l) => l.verdict === "ĐẠT") ? "đạt" : "không đo được";
}

/** Bảng Markdown cho `docs/HIEU_NANG_DI_DONG.md`: mỗi kịch bản một hàng (`items`: `{ id, tier, cpu, renderer, avatar, store?, drawCallsP95, jsP95Ms, lines }`; `renderer` là chuỗi thô của trang, nhãn qua `describeRenderer`). */
export function avatarTableMd(items) {
  const f = (v) => (v === null || v === undefined ? "?" : String(v));
  const withStore = items.some((r) => Boolean(r.store));
  // Cột "LỆCH ngân sách": từng dòng LỆCH ghi số đo và trần (điều kiện của A: báo lệch TỪNG dòng, không chỉ một chữ "không đạt")
  const lech = (lines) => {
    const bad = lines.filter((l) => l.verdict === "LỆCH");
    return bad.length === 0
      ? "-"
      : bad.map((l) => `${l.metric}: ${l.measured} (${l.limit})`).join("; ");
  };
  const rows = items.map((r) => {
    const a = r.avatar;
    const s = r.store;
    const draw = r.lines.find((l) => l.metric.startsWith("Draw call thêm"));
    const storeDetail =
      s && s.v1 && s.v2
        ? `; v1 ${s.v1.ramMb} bỏ ${s.v1.totalEvicted}, v2 ${s.v2.ramMb}/${s.v2.capMb} bỏ ${s.v2.totalEvicted}`
        : "";
    const storeCol = withStore
      ? ` ${s ? `${s.ramMb}/${s.capMb} MB (${s.sheets} tờ, bỏ ${s.totalEvicted}${storeDetail})` : "?"} |`
      : "";
    return `| \`${r.id}\` | ${r.tier} | ${r.cpu} | ${describeRenderer(r.renderer)} | ${f(a?.rowsReady)} (giữ ${f(a?.rowsHeld)}, quá hạn ${f(a?.totalHoldTimeouts)}, ngồi ${f(a?.seated)}/${f(a?.seatCap)}, đổi chỗ ${f(a?.totalSeatSwaps)}) | ${f(a?.pages)}/${f(a?.pageCap)} (${f(a?.textureMb)} MB, tạo ${f(a?.pagesCreated)} lần, lâu nhất ${f(a?.pageCreateMaxMs)} ms) |${storeCol} ${f(a?.totalUploads)} (đỉnh ${f(a?.uploadsMaxPerTick)}/khung) | ${f(a?.totalComposed)} hàng, ${f(a?.totalComposeMs)} ms (đỉnh ${f(a?.composeMaxMs)}, p95 ${f(a?.composeP95Ms)} ms/khung) | ${f(a?.totalEvicted)} | ${f(r.drawCallsP95)} (thêm ${f(draw?.measured)}) | ${f(r.jsP95Ms)} | ${avatarVerdict(r.lines)} | ${lech(r.lines)} |`;
  });
  return [
    `| Kịch bản | Bậc | CPU | Bộ dựng hình | Hàng sẵn (giữ cũ, quá hạn, ngồi / chỗ, đổi chỗ) | Trang / trần (bộ nhớ) |${withStore ? " RAM kho lớp |" : ""} Tải trang (tổng) | Ghép (tổng) | Hàng bị gỡ | Draw call p95 | JS p95 (ms) | Kết luận (tín hiệu sớm) | Dòng LỆCH ngân sách mục 7 |`,
    `|---|---|---|---|---|---|${withStore ? "---|" : ""}---|---|---:|---|---:|---|---|`,
    ...rows,
  ].join("\n");
}
