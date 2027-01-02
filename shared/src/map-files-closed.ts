// Tệp Tiled của bản đồ CHƯA mở cổng (`CLOSED_MAPS`). Tách khỏi `map-files.ts` để client KHÔNG tải dữ liệu bản đồ không ai vào được (ngân sách chunk `map-files`, `client/perf-budget.json`).
// Mở bản đồ: chuyển dòng sang `map-files.ts` (và đo lại ngân sách), sinh `visual.json` bằng `map:build`.
import { HAN_GIAO_LINH_ID, ME_HAT_HOANG_ID } from "./map";
import hanGiaoLinhTiled from "../maps/han_giao_linh.logic.json";
import meHatHoangTiled from "../maps/me_hat_hoang.logic.json";

export const CLOSED_TILED_MAP_FILES: Readonly<Record<string, unknown>> = {
  [HAN_GIAO_LINH_ID]: hanGiaoLinhTiled,
  [ME_HAT_HOANG_ID]: meHatHoangTiled,
};
