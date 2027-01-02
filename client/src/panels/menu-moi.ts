/**
 * MENU kiểu mới (QUYET_DINH_M3 mục 150 / 151.5, `docs/THIET_KE_MENU_TRUC_QUAN.md` mục 3, #3882), chỉ khi bật `?menu=moi` VÀ ở điện thoại (câu hỏi 2 của thiết kế: chưa trả lời thì chỉ điện thoại):
 * nút ☰ mở MỘT tấm từ dưới lên (không che cả màn: tối đa ~60% chiều cao, phần trên vẫn thấy màn chơi và chạm ra ngoài là đóng) với các ô hình LỚN có nhãn chữ. Số báo đỏ chỉ khi có việc làm được ngay
 * và câu đọc nói rõ là việc gì (Đạo thể: món mặc được ngay, Công pháp: chiêu gắn được ngay, Nhiệm vụ: đã đủ, về trả). Nút Đóng ở dưới (cao 52 px); vuốt xuống, Esc, chạm ra ngoài cũng đóng.
 * Ô KHÔNG có logic riêng: bấm ô là bấm NÚT HUD THẬT (`#btn-char`, ... id cũ giữ nguyên) nên luật mở bảng chỉ có một nơi; ô Âm thanh giữ tấm mở để thấy trạng thái đổi.
 * Phần thuần (danh sách ô, số báo, vuốt) ở `menu-moi-model.ts`.
 *
 * Mã nằm ở chunk NẠP THEO NHU CẦU `menu-moi-dao-the` (cùng `equip-better` để đếm "món mặc được ngay": đặt chunk khác thì Rollup tách chunk chung vô danh tính vào tổng JS), KHÔNG ở `ui-panels`.
 * Chỉ import module LÁ đã nằm trong gói khởi động (`a11y`, `quest-log`, `ui-util`).
 */
import "../menu-moi.css";
import type { InvSlot, QuestCtx, QuestProgress } from "@tien-gioi/shared";
import { focusModal, modalStack, returnFocus } from "../a11y";
import { bagPicks } from "../dao-the-model";
import type { FullEquip } from "../equip-panel";
import { isSwipeDown, menuTiles, type MenuTile } from "../menu-moi-model";
import { readyQuestIds } from "../quest-log";

export interface MenuMoiDeps {
  equip: () => FullEquip;
  realm: () => number;
  tier: () => number;
  invSlots: () => readonly (InvSlot | null)[];
  active: () => readonly QuestProgress[];
  ctx: () => QuestCtx;
  /** Số chiêu gắn được ngay (`ui.ts` giữ, cùng số với thẻ Công pháp của thanh thẻ) */
  skillsBadge: () => number;
}

let deps: MenuMoiDeps | null = null;
let root: HTMLElement | null = null;
let sheet: HTMLElement | null = null;
let grid: HTMLElement | null = null;
let opener: HTMLElement | null = null;

const ID = "menu-moi";

/** Gắn một lần (idempotent). */
export function init(d: MenuMoiDeps): void {
  if (!deps) deps = d;
}

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text?: string) => {
  const e = document.createElement(tag);
  e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
};

const byId = (id: string): HTMLElement | null => document.getElementById(id);

/** Nút HUD thật có đang dùng được không: có trong trang, không bị `hidden` (tính năng tắt / chưa mở). */
function shown(btnId: string): boolean {
  const b = byId(btnId);
  return !!b && b.closest("[hidden]") === null;
}

function isOpen(): boolean {
  return !!root && !root.hidden;
}

function setToggle(open: boolean): void {
  const btn = byId("btn-menu");
  btn?.setAttribute("aria-expanded", String(open));
  btn?.setAttribute("aria-label", open ? "Đóng menu" : "Mở menu");
}

function tileEl(t: MenuTile): HTMLElement {
  const b = el("button", `mmoi-tile${t.keepOpen ? " keep" : ""}`);
  b.type = "button";
  b.dataset.nav = `mmoi:${t.btn}`;
  b.dataset.btn = t.btn;
  b.setAttribute("aria-label", t.aria);
  const ico = el("span", "mmoi-ico");
  ico.setAttribute("aria-hidden", "true");
  if (t.icon) {
    // dùng lại bộ hình của trang (`<symbol id="i-...">`), không thêm hình nào
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("focusable", "false");
    const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
    use.setAttribute("href", `#${t.icon}`);
    svg.append(use);
    ico.append(svg);
  } else {
    ico.textContent = t.glyph ?? "";
  }
  b.append(ico, el("span", "mmoi-label", t.label));
  if (t.badge) {
    const n = el("span", "mmoi-badge", t.badge);
    n.setAttribute("aria-hidden", "true"); // câu đọc đã nằm ở `aria-label` của ô
    b.append(n);
  }
  b.addEventListener("click", () => {
    const real = byId(t.btn);
    if (!t.keepOpen) close(false);
    real?.click(); // NÚT THẬT: cùng đường với bàn phím / chuột
    if (t.keepOpen) render();
  });
  return b;
}

/** Vẽ lại các ô từ trạng thái hiện tại (số báo tính lúc mở: tấm sống ngắn nên không cần theo dõi liên tục). */
function render(): void {
  if (!deps || !grid) return;
  const eq = deps.equip();
  const picks = bagPicks(eq, deps.invSlots(), deps.realm(), deps.tier()).length;
  const tiles = menuTiles({
    shown,
    counts: {
      char: picks,
      skills: deps.skillsBadge(),
      quest: readyQuestIds(deps.active(), deps.ctx()).size,
    },
    muted: byId("btn-mute")?.getAttribute("aria-pressed") === "true",
  });
  const focused = (document.activeElement as HTMLElement | null)?.dataset?.btn;
  grid.replaceChildren(...tiles.map(tileEl));
  if (focused) grid.querySelector<HTMLElement>(`[data-btn="${focused}"]`)?.focus();
}

function build(): void {
  if (root) return;
  root = el("div", "mmoi");
  root.id = ID;
  root.hidden = true;
  const back = el("div", "mmoi-back");
  back.addEventListener("click", () => close());
  sheet = el("section", "mmoi-sheet");
  sheet.setAttribute("role", "dialog");
  sheet.setAttribute("aria-modal", "true");
  sheet.setAttribute("aria-label", "Menu");
  sheet.tabIndex = -1;
  grid = el("div", "mmoi-grid");
  const x = el("button", "mmoi-close", "Đóng");
  x.type = "button";
  x.dataset.nav = "mmoi-close";
  x.addEventListener("click", () => close());
  sheet.append(el("span", "mmoi-grip"), el("h2", "mmoi-title", "Menu"), grid, x);
  // vuốt xuống để đóng (chạm vào tấm, không phải vào chỗ cuộn của ô)
  let at: { x: number; y: number } | null = null;
  sheet.addEventListener("touchstart", (e) => {
    const t = e.touches[0];
    at = t ? { x: t.clientX, y: t.clientY } : null;
  });
  sheet.addEventListener("touchend", (e) => {
    const t = e.changedTouches[0];
    if (at && t && isSwipeDown(t.clientX - at.x, t.clientY - at.y)) close();
    at = null;
  });
  root.append(back, sheet);
  (byId("ui") ?? document.body).append(root);
}

/** Mở tấm (idempotent). */
export function open(): void {
  if (!deps) return;
  build();
  if (isOpen()) return;
  opener = byId("btn-menu");
  root!.hidden = false;
  render();
  setToggle(true);
  modalStack.push(ID, opener);
  focusModal(sheet);
}

/** Đóng tấm; `giveFocus = false` khi ô vừa bấm sắp mở một bảng khác (bảng đó tự giữ focus). */
export function close(giveFocus = true): void {
  if (!root || root.hidden) return;
  root.hidden = true;
  setToggle(false);
  modalStack.remove(ID);
  if (giveFocus) returnFocus(opener);
}

export function toggle(): void {
  if (isOpen()) close();
  else open();
}
