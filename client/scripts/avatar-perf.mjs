// Số đo hệ ngoại hình theo lớp cho `measure-mobile-perf.mjs` (#2004 L7): hàm THUẦN (không Chrome, không CDP), có test (`avatar-perf.test.ts`).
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
  "uploadsMaxPerTick",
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
    return out;
  } catch {
    return null;
  }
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
    uploadsMaxPerTick: end.uploadsMaxPerTick,
  };
}

/**
 * Ngân sách ƯỚC TÍNH ở `docs/THIET_KE_NGOAI_HINH.md` mục 7 (số trên giấy, CHƯA đo tới #2004): `textureMb` 50 người ~6-18 MB; ghép <= 4 ms mỗi khung ở CPU 4x;
 * tối đa MỘT trang tải mỗi khung; draw call thêm <= số trang + 2.
 */
export const AVATAR_BUDGET = {
  textureMbRange: [6, 18],
  composeMsPerFrame: 4,
  uploadsPerFrame: 1,
  extraDrawCalls: (pages) => pages + 2,
};

/**
 * Đối chiếu MỘT kết quả đo ngoại hình (`avatar` = `summarizeAvatarWindow`) với ngân sách mục 7, từng dòng `{ metric, measured, limit, verdict, note }`: `verdict` là "ĐẠT" / "LỆCH" / "?".
 * `ref` = kết quả của kịch bản THAM CHIẾU cùng bậc / cùng CPU không bật cờ ngoại hình (để lấy draw call thêm); thiếu thì dòng draw call là "?". `cpu` là hệ số giảm CPU (4, 6): ngân sách ghép
 * 4 ms chỉ định nghĩa ở 4x (ở 6x chỉ in để tham khảo, `verdict` "?").
 */
export function avatarBudgetLines({ avatar, drawCallsP95, ref, cpu, jsP95Ms, jsBudgetMs }) {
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
  add(
    "Ghép CPU, khung lâu nhất (ms)",
    avatar.composeMaxMs,
    `<= ${AVATAR_BUDGET.composeMsPerFrame} (ở CPU 4x)`,
    cpu === 4 ? avatar.composeMaxMs <= AVATAR_BUDGET.composeMsPerFrame : null,
    cpu === 4 ? "" : "ngân sách chỉ định nghĩa ở CPU 4x (tham khảo)",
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

/** Kết luận một kịch bản: "đạt" nếu KHÔNG dòng nào LỆCH (dòng "?" không tính), "không đạt" nếu có LỆCH; luôn là TÍN HIỆU SỚM (gói L0 là mẫu). */
export function avatarVerdict(lines) {
  return lines.some((l) => l.verdict === "LỆCH") ? "không đạt" : "đạt";
}

/** Bảng Markdown cho `docs/HIEU_NANG_DI_DONG.md`: mỗi kịch bản một hàng (`items`: `{ id, tier, cpu, avatar, drawCallsP95, jsP95Ms, lines }`). */
export function avatarTableMd(items) {
  const f = (v) => (v === null || v === undefined ? "?" : String(v));
  const rows = items.map((r) => {
    const a = r.avatar;
    const draw = r.lines.find((l) => l.metric.startsWith("Draw call thêm"));
    return `| \`${r.id}\` | ${r.tier} | ${r.cpu} | ${f(a?.rowsReady)} | ${f(a?.pages)}/${f(a?.pageCap)} (${f(a?.textureMb)} MB) | ${f(a?.totalUploads)} (đỉnh ${f(a?.uploadsMaxPerTick)}/khung) | ${f(a?.totalComposed)} hàng, ${f(a?.totalComposeMs)} ms (đỉnh ${f(a?.composeMaxMs)} ms/khung) | ${f(a?.totalEvicted)} | ${f(r.drawCallsP95)} (thêm ${f(draw?.measured)}) | ${f(r.jsP95Ms)} | ${avatarVerdict(r.lines)} |`;
  });
  return [
    "| Kịch bản | Bậc | CPU | Hàng sẵn | Trang / trần (bộ nhớ) | Tải trang (tổng) | Ghép (tổng) | Hàng bị gỡ | Draw call p95 | JS p95 (ms) | Kết luận (tín hiệu sớm) |",
    "|---|---|---|---:|---|---|---|---:|---|---:|---|",
    ...rows,
  ].join("\n");
}
