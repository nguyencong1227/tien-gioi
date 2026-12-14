/**
 * Nút loa của HUD (`#btn-mute`) là nút BẬT / TẮT: nhãn nói VIỆC nút làm ("Tắt âm thanh", không đổi khi bấm; dựng ở `keybinds-dom.ts` kèm phím) còn trạng thái nằm ở
 * `aria-pressed` = âm thanh đang TẮT (đọc "Tắt âm thanh, nút bật tắt, đã bấm" = đang tắt). Trước đây `aria-pressed="false"` cố định ở `index.html` nên trình đọc màn hình luôn
 * đọc "chưa bấm" dù đã tắt tiếng, còn nhãn "Bật hoặc tắt âm thanh" kèm `aria-pressed` thì bị đọc hai lần (cùng lỗi A đã sửa cho nút mắt mật khẩu ở #1936).
 * Lấy trạng thái từ NGUỒN THẬT (`sound.isMuted()` / `sound.onChange`), không tự đảo cờ ở chỗ bấm: tắt tiếng bằng phím 0 hay hộp "Tắt âm thanh" ở Cài đặt cũng phải đúng.
 */
export function syncMuteButtonPressed(
  btn: { setAttribute(name: string, value: string): void } | null,
  muted: boolean,
): void {
  btn?.setAttribute("aria-pressed", String(muted));
}
