/**
 * Gói trò chơi (chunk `import()`) tải hỏng thì TẢI LẠI TRANG đúng một lần (#2674).
 *
 * Chrome đôi khi tự HUỶ yêu cầu chunk (`net::ERR_ABORTED`) ngay sau sự kiện `load` dù service worker đã trả tệp từ kho (thấy khi bật ngoại hình theo lớp; chưa rõ vì sao Chrome huỷ),
 * và trình duyệt nhớ lần `import()` hỏng trong suốt tài liệu, nên bấm Vào lại không chắc cứu được. Tài liệu mới thì tải lại được.
 */
export const CHUNK_RELOAD_KEY = "tg_chunk_reload_at";
/** Trong khoảng này không tải lại lần nữa: hỏng thật (máy chủ thiếu tệp) thì hiện câu báo lỗi thay vì lặp mãi. */
export const CHUNK_RELOAD_GAP_MS = 5 * 60_000;

export interface ReloadEnv {
  storage: () => Pick<Storage, "getItem" | "setItem">;
  online: boolean;
  now: number;
  reload: () => void;
}

/** Trả `true` nếu đã gọi tải lại trang. Không nhớ được lần trước (`sessionStorage` bị chặn) hoặc đang ngoại tuyến thì không tải lại. */
export function reloadOnceForChunkError(env: ReloadEnv): boolean {
  if (!env.online) return false;
  try {
    const store = env.storage();
    const last = Number(store.getItem(CHUNK_RELOAD_KEY));
    if (last > 0 && env.now - last < CHUNK_RELOAD_GAP_MS) return false;
    store.setItem(CHUNK_RELOAD_KEY, String(env.now));
  } catch {
    return false;
  }
  env.reload();
  return true;
}
