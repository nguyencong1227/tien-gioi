// Số đo hệ ngoại hình theo lớp cho `measure-mobile-perf.mjs` (#2004 L7): hàm THUẦN (không Chrome, không CDP), có test (`avatar-perf.test.ts`).
// Nguồn số liệu: `window.__scene.avatar.controller.stats()` (`client/src/gfx/avatar/avatar-controller.ts`, `AvatarStats`).

/** Đọc `JSON.stringify(controller.stats())` (không tin: rác / null thì `null`). */
export function parseAvatarStats(raw) {
  try {
    const o = JSON.parse(String(raw ?? "null"));
    if (!o || typeof o !== "object") return null;
    const n = (k) => (Number.isFinite(o[k]) ? o[k] : null);
    const out = {};
    for (const k of [
      "rowsReady",
      "rowsWaiting",
      "rowsPending",
      "pages",
      "pageCap",
      "composed",
      "uploads",
      "evicted",
      "composeMs",
    ]) {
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
  };
}
