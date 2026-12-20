// Khi nhân vật chết, `WorldScene.reconcile()` (chạy ở MỖI `onStateChange`, tức mỗi lần có đổi state bất kỳ trong vùng nhìn) đóng mọi bảng đang mở. Đóng LẶP LẠI là cố ý
// cho chết thường (đấu, bí cảnh, hồi sinh tại chỗ): bảng nào mở lại do phím / tin máy chủ lúc đã gục cũng bị đóng.
//
// KHÔNG áp cho màn Hoàng Tuyền: `beginLimbo` giữ `dead = true` suốt thời gian ở đó, nên đóng lặp lại sẽ đóng cả HỘP XÁC NHẬN ĐẦU THAI (`#act-confirm`, không nằm trong
// `modalStack`) chỉ ~100-200 ms sau khi hiện, bất cứ khi nào quanh nhân vật còn đổi state (quái đi lại, người khác): bấm "Có" vào hộp đã biến mất là thao tác rỗng,
// không gửi `rebirth`, người chơi kẹt ở Hoàng Tuyền (#2328; đo ~21 % lượt `e2e:ai-playtest-rebirth` đỏ ở một lõi). `showLimbo` đã tự đóng mọi bảng ĐÚNG MỘT LẦN lúc gục
// (`closeActConfirm`, `closeAllModals`, `closeDialog`...) nên không cần `reconcile` đóng lại.

/** `reconcile()` có phải gọi `ui.closeAllModals()` trong lần này không: chỉ khi đã chết VÀ màn Hoàng Tuyền chưa mở. */
export function shouldCloseModalsWhileDead(dead: boolean, limboOpen: boolean): boolean {
  return dead && !limboOpen;
}
