// Chống "click ma" khi nút `bindTap` (ui.ts) TỰ ẨN HỘP CỦA NÓ ở `pointerdown` (lời mời đội / tông môn / quyết đấu / bí cảnh: Nhận, Từ chối; xác nhận qua cổng: Đi, Huỷ).
//
// Lỗi (B đo bằng cú chạm CDP thật, 07/12): `bindTap` chạy `fn` ở `pointerdown`, hộp biến mất NGAY, rồi `click` của CHÍNH cú chạm đó (cảm ứng: gửi tới phần tử dưới ngón LÚC NHẢ) rơi xuống
// nút HUD nằm dưới hộp. 320x568: Từ chối lời mời đội mở BẢN ĐỒ (`#minimap`); 844x390: Từ chối lời mời bí cảnh mở bảng CHIÊU THỨC (`#btn-skills`); lời mời khác rơi vào vùng cần điều khiển / khung vẽ.
//
// Sửa chung cho mọi nút `bindTap` (không vá từng hộp): sau khi `fn` chạy, nếu nút đã biến mất (không còn hộp nào dưới ngón để nhận `click` "của nó") thì cú chạm "nợ" đúng MỘT `click`:
// `click` đầu tiên sau lần NHẢ đó bị nuốt ở pha bắt của `window`. Dùng lại cơ chế GHÉP CẶP của `confirm-guard.ts` (không cửa sổ thời gian: `windowMs` = 0), nên `click` tới trễ bao lâu cũng
// bị nuốt (trong hạn `CONFIRM_GUARD_MAX_WAIT_MS`), còn một lần chạm MỚI sau đó xoá nợ và qua ngay. Chỉ chuột / chạm (`detail` > 0): Enter / Cách bằng bàn phím (`detail` 0) không bị chặn.

import { createConfirmGuard } from "./confirm-guard";

export interface HideGhostClick {
  /** Gọi NGAY SAU `fn` của một nút `bindTap` khi nút không còn hiện: cú chạm đang nhấn (nếu có) nợ một `click`. */
  buttonHidden(): void;
}

/** Gắn bộ nghe pha bắt vào `win` (thường là `window`; test truyền một `EventTarget`). `now` là đồng hồ (mặc định `performance.now`). */
export function installHideGhostClick(
  win: EventTarget,
  now: () => number = () => performance.now(),
): HideGhostClick {
  // `windowMs` = 0: chỉ ghép cặp với cú chạm, KHÔNG nuốt mọi click trong N ms sau khi hộp đóng (người chơi bấm nút khác ngay sau đó phải qua)
  const guard = createConfirmGuard(0);
  // pha bắt, đăng ký TRƯỚC mọi bộ nghe của phần tử: hộp ẩn bởi chính cú nhấn này thấy con trỏ đang nhấn
  win.addEventListener("pointerdown", () => guard.pointerDown(now()), true);
  for (const type of ["pointerup", "pointercancel"])
    win.addEventListener(type, () => guard.pointerUp(now()), true);
  win.addEventListener(
    "click",
    (e) => {
      if ((e as MouseEvent).detail > 0 && guard.ignoreAfterClose(now())) {
        e.stopImmediatePropagation();
        e.preventDefault();
      }
    },
    true,
  );
  return { buttonHidden: () => guard.closed(now()) };
}
