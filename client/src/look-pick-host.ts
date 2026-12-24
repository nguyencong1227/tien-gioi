// Giữ chỗ cho bảng chọn ngoại hình ở màn tạo nhân vật (#2658): phần NHỎ ở gói khởi động. Bảng THẬT (`look-pick-ui.ts`, cùng `look-pick-view.ts`, `look-preview.ts`...) nạp LƯỜI ở chunk `ui-panels`
// (`panels/look-pick-panel.ts`) nên không tính vào gói khởi động / tổng mã. Khung giữ chỗ được chèn ĐỒNG BỘ (cao sẵn) để lúc chunk về, các ô Nam / Nữ và nút "Nhập thế" KHÔNG nhảy xuống đúng lúc người
// chơi sắp bấm (cùng lý do `min-height` của `.gender-opt`), và thẻ đăng nhập nới rộng ngay (`syncLoginWide` thấy `.look-pick`).

/** Chèn khung giữ chỗ ngay SAU `anchor` (ô chọn Nam / Nữ) và trả về nó; `mountLookPick(host, groupId)` điền nội dung sau. */
export function reserveLookPick(anchor: HTMLElement, groupId: string): HTMLElement {
  const host = document.createElement("div");
  host.className = "look-pick look-pick-pending";
  host.dataset.lookPick = groupId;
  host.setAttribute("aria-busy", "true");
  anchor.insertAdjacentElement("afterend", host);
  return host;
}

/** Tải chunk lỗi (mất mạng): bỏ khung giữ chỗ, màn trở về như khi cờ tắt (vẫn chọn giới và vào game được, ngoại hình theo bộ khởi đầu). */
export function dropLookPick(host: HTMLElement): void {
  host.remove();
}
