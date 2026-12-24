// Dựng URL cho `chup-duyet-canh-quan.mjs` (hàm THUẦN để test): hai chế độ chụp cặp TẮT | BẬT.
//   scenery (mặc định): nửa TẮT `&scenery=0`, nửa BẬT `&scenery=<onFlag>` (cây / đá / thảm của gói cảnh quan).
//   fx (#2628): CẢ HAI nửa `&scenery=1&weather=1` (`?debug=1` tắt thời tiết nên phải bật lại), nửa TẮT thêm `&sceneryfx=0` (cửa thoát; MẶC ĐỊNH của game đã BẬT từ mục 98, nên phải tắt tường minh), nửa BẬT `&sceneryfx=1` (tường minh, cùng nghĩa mặc định) (hiệu ứng `hieu_ung` thêm).
export const DUYET_MODES = ["scenery", "fx"];

/** `half` = "tat" | "bat". Chế độ lạ ném lỗi (không âm thầm chụp sai cặp). */
export function duyetUrl({ base, id, half, mode = "scenery", onFlag = "1" }) {
  if (!DUYET_MODES.includes(mode))
    throw new Error(`--mode phải là ${DUYET_MODES.join(" | ")} (nhận "${mode}")`);
  if (half !== "tat" && half !== "bat") throw new Error(`half phải là tat | bat (nhận "${half}")`);
  const common = `dungeon=mock&debug=1&visual=1&map=${id}`;
  if (mode === "fx")
    return `${base}/?${common}&scenery=1&weather=1&sceneryfx=${half === "bat" ? "1" : "0"}`;
  return `${base}/?${common}${half === "bat" ? `&scenery=${onFlag}` : "&scenery=0"}`;
}

/** Bậc chất lượng cho `tg_quality` của trang chụp. */
export const DUYET_TIERS = ["low", "mid", "high", "ultra"];
export function duyetTier(raw) {
  if (raw === undefined || raw === "") return "mid";
  if (!DUYET_TIERS.includes(raw))
    throw new Error(`--tier phải là ${DUYET_TIERS.join(" | ")} (nhận "${raw}")`);
  return raw;
}
