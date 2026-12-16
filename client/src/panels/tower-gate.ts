/**
 * Hộp chọn tầng ở Thủ Môn Vô Nhai Uyên (T5 lát 3, #2056), NẠP LƯỜI (#1702 P2; xem `panels-loader.ts`): dùng ít (một lần bấm vào Thủ Môn mỗi lần vào tháp) nên không nằm trong gói khởi động.
 * `ui.ts` giữ cờ ý định mở (`towerGateOpen`), id NPC, tầng cao nhất từ tin `soul` và vỏ mỏng `toggleTowerGate`; phần vẽ lưới, chọn tầng và gửi `towerEnter` ở đây.
 * Module này chỉ import module LÁ (không import `ui.ts`); thứ cần từ `ui.ts` nhận qua `TowerGateDeps` lúc `init`.
 */
import type { TowerEnterMsg } from "@tien-gioi/shared";
import { focusModal, modalStack, returnFocus } from "../a11y";
import {
  TOWER_GATE_GREETING,
  clampGateSelection,
  gateFloorDetail,
  gateOpenFloor,
  towerEnterPayload,
  towerGateView,
} from "../tower-gate";
import { fillTowerGateGrid } from "../tower-gate-ui";
import { $ } from "../ui-util";

export interface TowerGateDeps {
  /** Gắn nút chạm / chuột (cùng `bindTap` của `UI.init`: chống click ma sau lần chạm). */
  bindTap: (id: string, fn: () => void) => void;
  /** Nút Đóng: đi qua `ui.toggleTowerGate(false)` để cờ ý định của `ui.ts` cũng tắt. */
  requestClose: () => void;
  /** Id Thủ Môn đang mở hộp. */
  getNpc: () => string;
  /** Tầng cao nhất đã thắng (tin `soul`). */
  getBest: () => number;
  /** Gửi `towerEnter` (tin đã qua `towerEnterPayload`). */
  onEnter: (msg: TowerEnterMsg) => void;
}

const MODAL_ID = "tower-gate-modal";

/** Hộp đang hiện (khác cờ ý định của `ui.ts`: cờ đó bật ngay lúc bấm, kể cả khi chunk chưa về). */
let shown = false;
let wired = false;
let deps: TowerGateDeps | null = null;
/** Tầng đang chọn; 0 = chưa chọn (lấy tầng mới nhất mở được). */
let selected = 0;

/** Vẽ lại hộp theo tầng cao nhất hiện có (giữ tầng đang chọn nếu còn mở được). */
function render(): void {
  if (!deps) return;
  const view = towerGateView(deps.getBest(), selected > 0 ? selected : undefined);
  selected = view.selected;
  $("tg-progress").textContent = view.progressText;
  $("tg-req").textContent = view.requirementText;
  fillTowerGateGrid($("tg-grid"), view);
  updateDetail();
}

/** Chữ tả tầng đang chọn + nhãn nút vào. */
function updateDetail(): void {
  $("tg-detail").textContent = gateFloorDetail(selected) ?? "";
  $("tg-enter").textContent = `Vào tầng ${selected}`;
}

/** Gắn sự kiện (nút ✕, chọn ô radio, Enter, "Vào tầng N"). Gọi nhiều lần cũng chỉ gắn MỘT lần. */
export function init(d: TowerGateDeps): void {
  deps = d;
  if (wired) return;
  wired = true;
  d.bindTap("tg-close", () => d.requestClose());
  $("tg-grid").addEventListener("change", (e) => {
    const el = e.target as HTMLInputElement | null;
    if (!el || el.type !== "radio") return;
    selected = clampGateSelection(Number(el.value), gateOpenFloor(d.getBest()));
    updateDetail();
  });
  $("tg-grid").addEventListener("keydown", (e) => {
    if ((e as KeyboardEvent).key === "Enter") {
      e.preventDefault();
      ($("tg-enter") as HTMLButtonElement).click();
    }
  });
  d.bindTap("tg-enter", () => {
    const msg = towerEnterPayload(d.getNpc(), selected, d.getBest());
    if (!msg) return; // tầng chưa mở / id NPC lạ: không gửi
    d.requestClose();
    d.onEnter(msg);
  });
}

/** Hiện hộp, chọn sẵn tầng mới nhất mở được. */
export function show(): void {
  if (shown) return;
  shown = true;
  selected = 0;
  $(MODAL_ID).hidden = false;
  $("tg-greeting").textContent = TOWER_GATE_GREETING; // chữ của client (lời thoại NPC chỉ máy chủ dùng, bản dựng client cắt bỏ)
  modalStack.push(MODAL_ID);
  render();
  focusModal($(MODAL_ID));
}

/** Ẩn hộp và trả focus. Chưa hiện thì không làm gì (lúc chunk còn đang tải, người chơi đã đổi ý đóng). */
export function hide(): void {
  if (!shown) return;
  shown = false;
  $(MODAL_ID).hidden = true;
  modalStack.remove(MODAL_ID);
  returnFocus();
}

/** Tầng cao nhất đổi lúc hộp còn mở (vừa thắng thêm tầng): vẽ lại, mở thêm tầng ngay. */
export function refresh(): void {
  if (shown) render();
}
