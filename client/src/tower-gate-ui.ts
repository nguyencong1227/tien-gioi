// Phần DOM của hộp chọn tầng Vô Nhai Uyên (T5 lát 3, #2056). Tách khỏi `ui.ts` vì `ui.ts` không dùng `innerHTML`; HTML ở đây do `towerGateGridHtml` dựng và ĐÃ thoát mọi chuỗi.
import { towerGateGridHtml, type TowerGateView } from "./tower-gate";

/** Vẽ lưới tầng của `view` vào `host` (thay toàn bộ nội dung cũ). */
export function fillTowerGateGrid(host: HTMLElement, view: TowerGateView): void {
  host.innerHTML = towerGateGridHtml(view);
}
