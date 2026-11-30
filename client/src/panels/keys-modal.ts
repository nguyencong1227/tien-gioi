/**
 * Bảng Phím tắt trong Cài đặt (QUYET_DINH_M3 mục 13, #463), NẠP LƯỜI (#1702 P2; xem `panels-loader.ts`).
 *
 * Trước đây nằm trong `ui.ts`. Chuyển nguyên phần vẽ danh sách phím, chờ bấm phím mới và áp dụng kết quả; `ui.ts` còn cờ ý định mở (`keysModalOpen`) và vỏ mỏng `toggleKeysModal`.
 * Module này chỉ import module LÁ (không import `ui.ts`); thứ cần từ `ui.ts` (`bindTap`, yêu cầu đóng) nhận qua `KeysPanelDeps` lúc `init` (gọi một lần, trước lần `show` đầu).
 */
import { focusModal, modalStack, returnFocus } from "../a11y";
import {
  ACTION_BY_ID,
  FIXED_KEYS,
  getKeymap,
  onKeymapChange,
  rebind,
  resetKeymap,
  type ActionId,
} from "../keybinds";
import { captureOutcome, keysScreenModel } from "../keys-screen";
import { withFocusKept } from "../panel-nav";
import { $ } from "../ui-util";

export interface KeysPanelDeps {
  /** Gắn nút chạm / chuột / phím (cùng `bindTap` của `UI.init`: chống click ma sau lần chạm). */
  bindTap: (id: string, fn: () => void) => void;
  /** Nút Đóng của bảng: đi qua `ui.toggleKeysModal(false)` để cờ ý định mở của `ui.ts` cũng tắt. */
  requestClose: () => void;
}

const MODAL_ID = "keys-modal";

/** Bảng đang hiện (khác cờ ý định `keysModalOpen` của `ui.ts`: cờ đó bật ngay lúc bấm, kể cả khi chunk chưa về). */
let shown = false;
let wired = false;

/** Hành động đang chờ người chơi bấm phím mới; `null` = không chờ. */
let keyCaptureFor: ActionId | null = null;

function setKeysStatus(msg: string) {
  $("keys-status").textContent = msg;
}

function renderKeysModal() {
  withFocusKept($(MODAL_ID), renderKeysModalImpl);
}

/** Vẽ danh sách phím từ bảng phím (`keysScreenModel`): mỗi hành động một dòng "tên / các phím / nút Đổi phím". */
function renderKeysModalImpl() {
  const list = $("keys-list");
  list.replaceChildren();
  for (const g of keysScreenModel(getKeymap())) {
    const sec = document.createElement("section");
    sec.className = "keys-group";
    const h = document.createElement("h3");
    h.textContent = g.title;
    sec.append(h);
    for (const r of g.rows) {
      const row = document.createElement("div");
      row.className = r.custom ? "keys-row custom" : "keys-row";
      const name = document.createElement("span");
      name.className = "keys-name";
      name.textContent = r.label;
      const caps = document.createElement("span");
      caps.className = "keys-caps";
      for (const k of r.keys) {
        const kbd = document.createElement("kbd");
        kbd.className = "key-chip";
        kbd.textContent = k;
        caps.append(kbd);
      }
      if (r.unbound) {
        // phím mặc định của hành động này đã thuộc phím người chơi tự đổi: không im lặng, báo rõ và để người chơi gán lại
        const none = document.createElement("span");
        none.className = "keys-unbound";
        none.textContent = "chưa gán phím";
        caps.append(none);
      }
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "keys-change";
      btn.dataset.action = r.id;
      btn.dataset.nav = `key:${r.id}`;
      const waiting = keyCaptureFor === r.id;
      btn.classList.toggle("waiting", waiting);
      btn.textContent = waiting ? "Bấm phím mới..." : "Đổi phím";
      btn.setAttribute(
        "aria-label",
        waiting
          ? `${r.label}: đang chờ phím mới, bấm phím muốn gán hoặc Esc để huỷ`
          : r.unbound
            ? `Đổi phím ${r.label} (hiện chưa gán phím)`
            : `Đổi phím ${r.label} (hiện là ${r.keys.join(" hoặc ")})`,
      );
      row.append(name, caps, btn);
      sec.append(row);
    }
    list.append(sec);
  }
  const fixed = $("keys-fixed-list");
  fixed.replaceChildren();
  for (const f of FIXED_KEYS) {
    const li = document.createElement("li");
    const kbd = document.createElement("kbd");
    kbd.className = "key-chip";
    kbd.textContent = f.keys;
    li.append(kbd, ` ${f.what}`);
    fixed.append(li);
  }
}

function startKeyCapture(id: ActionId) {
  keyCaptureFor = id;
  setKeysStatus(`Đang đổi phím "${ACTION_BY_ID[id].label}": bấm phím muốn gán (Esc để huỷ).`);
  renderKeysModal();
}

/**
 * Bắt phím lúc đang chờ gán. `ui.ts` gắn bộ nghe ở pha CAPTURE của `window` NGAY LÚC KHỞI TẠO (trước cả `WorldScene`, nó cũng nghe ở pha capture) rồi chuyển vào đây khi bảng đã nạp, nên vẫn
 * chạy TRƯỚC mọi bộ lắng nghe khác (Esc đóng bảng, phím hành động của thế giới, Phaser): phím bấm để gán không được làm gì khác. Quyết định ở `captureOutcome` (thuần, có test);
 * chỗ này chỉ áp dụng kết quả.
 */
export function onKeyCaptureKeydown(e: KeyboardEvent): void {
  const id = keyCaptureFor;
  if (id === null) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  const out = captureOutcome(id, e, getKeymap());
  switch (out.kind) {
    case "ignore":
      return;
    case "reject":
      setKeysStatus(out.message);
      return;
    case "cancel":
      keyCaptureFor = null;
      setKeysStatus(out.message);
      renderKeysModal();
      return;
    case "bind":
      keyCaptureFor = null; // trước rebind: rebind báo `onKeymapChange` để vẽ lại
      rebind(id, out.token);
      setKeysStatus(out.message);
      return;
  }
}

/** Gắn sự kiện của bảng (nút Đóng / Khôi phục / Đổi phím, vẽ lại khi bảng phím đổi). Gọi nhiều lần cũng chỉ gắn MỘT lần. */
export function init(deps: KeysPanelDeps): void {
  if (wired) return;
  wired = true;
  deps.bindTap("keys-close", () => deps.requestClose());
  deps.bindTap("keys-reset", () => {
    keyCaptureFor = null;
    resetKeymap();
    setKeysStatus("Đã khôi phục phím mặc định.");
  });
  $("keys-list").addEventListener("click", (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>("button.keys-change");
    const id = btn?.dataset.action as ActionId | undefined;
    if (!id || !Object.prototype.hasOwnProperty.call(ACTION_BY_ID, id)) return;
    if (keyCaptureFor === id) {
      keyCaptureFor = null; // bấm lại nút đang chờ = huỷ
      setKeysStatus("Đã huỷ, giữ nguyên phím cũ.");
      renderKeysModal();
    } else startKeyCapture(id);
  });
  onKeymapChange(() => {
    if (shown) renderKeysModal();
  });
}

/** Hiện bảng. `trigger` = nút đã mở nó, để trả focus lại đúng chỗ khi đóng. */
export function show(trigger: HTMLElement | null): void {
  if (shown) return;
  shown = true;
  keyCaptureFor = null; // đóng / mở đều thôi chờ phím
  $(MODAL_ID).hidden = false;
  setKeysStatus("");
  renderKeysModal();
  modalStack.push(MODAL_ID, trigger);
  focusModal($(MODAL_ID));
}

/** Ẩn bảng và trả focus. Chưa hiện thì không làm gì (lúc chunk còn đang tải, người chơi đã đổi ý đóng). */
export function hide(): void {
  if (!shown) return;
  shown = false;
  keyCaptureFor = null;
  $(MODAL_ID).hidden = true;
  const top = modalStack.peek();
  const back = top?.id === MODAL_ID ? top.triggerEl : null;
  modalStack.remove(MODAL_ID);
  returnFocus(back);
}
