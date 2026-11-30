/**
 * Hộp "Ba lựa chọn cuối" của truyện (chương 10, #1703 lát 10-E; hợp đồng `shared/src/final-choice.ts`, `docs/THIET_KE_LUA_CHON_CUOI.md` mục 4), NẠP LƯỜI (xem `panels-loader.ts`).
 *
 * Vỏ HTML (`#final-choice-modal`) nằm sẵn trong `index.html`; module này vẽ ba nút từ `FINAL_CHOICE_DEFS` (chữ nút + một câu tả), gắn sự kiện và giữ cờ "đang chờ máy chủ". Chỉ import module LÁ (không
 * import `ui.ts`); thứ cần từ `ui.ts` nhận qua `FinalChoicePanelDeps` lúc `init`. Hộp ĐÓNG ĐƯỢC mà không chọn (nút ✕ / "Để sau" / Esc): "Đứng nhìn" là một lựa chọn thật, còn đóng hộp thì không ghi gì.
 * Máy chủ quyết định mọi thứ (kiểm đã trả nhiệm vụ, mỗi kiếp một lần): client chỉ gửi ý định và đóng hộp khi `finalChoiceState` mới báo `canChoose = false`.
 */
import {
  FINAL_CHOICES,
  FINAL_CHOICE_DEFS,
  isFinalChoice,
  type FinalChoiceId,
} from "@tien-gioi/shared";
import { focusModal, modalStack, returnFocus } from "../a11y";
import { $ } from "../ui-util";

export interface FinalChoicePanelDeps {
  /** Gắn nút chạm / chuột / phím (cùng `bindTap` của `UI.init`: chống click ma sau lần chạm). */
  bindTap: (id: string, fn: () => void) => void;
  /** Gửi lựa chọn lên máy chủ (`finalChoice {choice}`); trả `false` nếu không gửi được (mất kết nối). */
  send: (choice: FinalChoiceId) => boolean;
  /** Nút ✕ / "Để sau": đi qua `ui.toggleFinalChoice(false)` để cờ ý định mở của `ui.ts` cũng tắt. */
  requestClose: () => void;
}

export const MODAL_ID = "final-choice-modal";
/** Chờ máy chủ trả lời tối đa chừng này rồi cho bấm lại (tin từ chối chỉ là toast, không có tin trạng thái). */
export const BUSY_MS = 3000;

let shown = false;
let wired = false;
let busy = false;
let busyTimer: ReturnType<typeof setTimeout> | null = null;
let deps: FinalChoicePanelDeps | null = null;

function setBusy(b: boolean) {
  busy = b;
  if (busyTimer !== null) {
    clearTimeout(busyTimer);
    busyTimer = null;
  }
  if (b) {
    busyTimer = setTimeout(() => {
      busyTimer = null;
      busy = false;
      applyBusy();
    }, BUSY_MS);
  }
  applyBusy();
}

function applyBusy() {
  const list = $("final-choice-list");
  list.setAttribute("aria-busy", busy ? "true" : "false");
  for (const b of list.querySelectorAll<HTMLButtonElement>("button.fc-choice")) b.disabled = busy;
}

/** Vẽ ba nút một lần (dữ liệu tĩnh trong `shared`); vẽ lại chỉ khi danh sách còn trống để giữ focus đang đặt. */
function renderChoices() {
  const list = $("final-choice-list");
  if (list.childElementCount === FINAL_CHOICES.length) return;
  list.replaceChildren();
  for (const id of FINAL_CHOICES) {
    const def = FINAL_CHOICE_DEFS[id];
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "fc-choice";
    btn.dataset.choice = id;
    btn.dataset.nav = `fc:${id}`;
    btn.setAttribute("aria-label", `${def.label}. ${def.blurb}`);
    const label = document.createElement("b");
    label.className = "fc-label";
    label.textContent = def.label;
    const blurb = document.createElement("span");
    blurb.className = "fc-blurb";
    blurb.textContent = def.blurb;
    btn.append(label, blurb);
    list.append(btn);
  }
}

/** Gắn sự kiện của hộp (nút ✕ / Để sau / ba lựa chọn). Gọi nhiều lần cũng chỉ gắn MỘT lần. */
export function init(d: FinalChoicePanelDeps): void {
  deps = d;
  if (wired) return;
  wired = true;
  d.bindTap("final-choice-close", () => deps?.requestClose());
  d.bindTap("final-choice-later", () => deps?.requestClose());
  $("final-choice-list").addEventListener("click", (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>("button.fc-choice");
    const id = btn?.dataset.choice;
    if (!btn || busy || !isFinalChoice(id)) return;
    if (deps?.send(id) === true) setBusy(true);
  });
}

/** Hiện hộp. `trigger` = nút đã mở nó (nút HUD), để trả focus lại đúng chỗ khi đóng; tự mở thì `null`. */
export function show(trigger: HTMLElement | null): void {
  if (shown) return;
  shown = true;
  renderChoices(); // vẽ TRƯỚC khi đặt focus (bài học màn Hoàng Tuyền: focus lên khung rồi mới vẽ thì focus bị đẩy sang nút đầu)
  setBusy(false);
  $(MODAL_ID).hidden = false;
  modalStack.push(MODAL_ID, trigger);
  // focus vào nút ✕ (`focusModal` ưu tiên `.modal-close`), KHÔNG vào một lựa chọn: người vừa đang bấm Enter / Cách ở hộp thoại NPC không được chọn nhầm
  focusModal($(MODAL_ID));
}

/**
 * Máy chủ vừa trả lời bằng một tin `finalChoiceState` mà hộp vẫn còn mở (`canChoose` vẫn true: máy chủ TỪ CHỐI lựa chọn, toast kèm gửi lại trạng thái): mở khoá ba nút ngay, khỏi chờ hết `BUSY_MS`.
 * Khi `canChoose` về false hộp đã bị đóng ở `ui.ts` nên không tới đây.
 */
export function onState(): void {
  if (shown && busy) setBusy(false);
}

/** Ẩn hộp và trả focus. Chưa hiện thì không làm gì (lúc chunk còn đang tải, hộp đã bị đóng). */
export function hide(): void {
  if (!shown) return;
  shown = false;
  setBusy(false);
  $(MODAL_ID).hidden = true;
  const top = modalStack.peek();
  const back = top?.id === MODAL_ID ? top.triggerEl : null;
  modalStack.remove(MODAL_ID);
  returnFocus(back);
}
