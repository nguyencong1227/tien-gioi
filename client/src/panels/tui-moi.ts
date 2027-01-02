/**
 * Bảng TÚI ĐỒ kiểu mới (QUYET_DINH_M3 mục 150 / 151.5, `docs/THIET_KE_MENU_TRUC_QUAN.md` mục 3), chỉ khi bật `?menu=moi`. KHÔNG dựng lưới khác: lưới ô, chi tiết, Dùng / Mặc / Vứt và hộp xác nhận vứt giữ NGUYÊN
 * ở `ui.ts` (phím tắt, E2E, trình đọc màn hình dựa vào đó); chunk này chỉ GẮN THÊM lên lưới có sẵn:
 *   - dấu "▲" ở ô có món tốt hơn hẳn món đang mặc (cùng MỘT hàm so `equip-better.ts` với nút "Mặc N món tốt hơn" của Đạo thể; nhãn đọc có thêm "tốt hơn món đang mặc", không chỉ dấu);
 *   - thanh công cụ: nút "Sắp xếp" (Theo ô / Theo phẩm / Theo loại) và chip lọc theo loại (Tất cả, ▲ Tốt hơn, Trang bị, Đan dược, Kinh quyển, Nguyên liệu) kèm số món, nút >= 48 px.
 * Lọc và sắp xếp chỉ đổi cách HIỆN: ô thật (chỉ số máy chủ dùng cho `use` / `equip` / `drop`) không đổi, nên mọi hành động cũ giữ nguyên; DOM được đổi thứ tự thật (không dùng CSS `order`) để thứ tự phím Tab
 * khớp thứ tự nhìn thấy. Mô hình thuần ở `tui-model.ts`. Khoá món cần máy chủ lưu: KHÔNG làm ở client (PR `shared/` + server riêng).
 *
 * Mã nằm ở chunk NẠP THEO NHU CẦU `menu-moi-tui` (`menu-moi-tui.ts`, trần riêng `static.lazyOnDemand`), KHÔNG ở `ui-panels`. Chỉ import module LÁ đã nằm trong gói khởi động hoặc chỉ chunk này dùng
 * (`equip-better`, `equip-panel`, `ui-util`); không import thứ `ui-panels` dùng mà gói khởi động không có (Rollup sẽ tách chunk chung vô danh tính vào tổng JS).
 */
import "../tui-moi.css";
import { INVENTORY_SLOTS, type InvSlot } from "@tien-gioi/shared";
import type { FullEquip } from "../equip-panel";
import { lockIconSvg } from "../skill-icon";
import {
  TUI_FILTERS,
  TUI_SORTS,
  betterSlots,
  effectiveFilter,
  fallbackSelection,
  filterCounts,
  lockUi,
  slotAria,
  tuiView,
  type TuiFilter,
  type TuiSort,
} from "../tui-model";
import { $ } from "../ui-util";

export interface TuiDeps {
  equip: () => FullEquip;
  realm: () => number;
  tier: () => number;
  invSlots: () => readonly (InvSlot | null)[];
  /** Ô đang chọn (chi tiết đang hiện món của ô này) */
  selected: () => number;
  /** Các LOẠI món đang khoá (`InvMsg.locked` của máy chủ) */
  locked: () => ReadonlySet<string>;
  /** Gửi ý định khoá / mở khoá (`invLock`); KHÔNG đoán trước kết quả */
  onLock: (itemId: string, locked: boolean) => void;
  /** Đổi ô chọn: bộ lọc ẩn mất ô đang chọn thì chuyển tới ô hiện đầu tiên, để chi tiết (kèm Vứt / Dùng) không nói về món đã ẩn */
  select: (i: number) => void;
}

let deps: TuiDeps | null = null;
/** Khoá xem (bộ lọc + cách sắp xếp) của lần `refresh` trước: đổi thì mới chọn lại ô khi ô đang chọn bị ẩn. */
let lastViewKey = "all|slot";
let filter: TuiFilter = "all";
let sort: TuiSort = "slot";
let dom: {
  bar: HTMLElement;
  sortBtn: HTMLButtonElement;
  chips: Map<TuiFilter, HTMLButtonElement>;
} | null = null;

/** Gắn một lần (idempotent). */
export function init(d: TuiDeps): void {
  if (!deps) deps = d;
}

function ensureDom(): NonNullable<typeof dom> {
  if (dom && dom.bar.isConnected) return dom;
  const sheet = $("inv-modal");
  sheet.classList.add("tui-moi");
  const bar = document.createElement("div");
  bar.className = "tui-bar";
  bar.id = "tui-bar";
  const sortBtn = document.createElement("button");
  sortBtn.type = "button";
  sortBtn.className = "tui-sort";
  sortBtn.dataset.nav = "tui-sort";
  sortBtn.addEventListener("click", () => {
    const at = TUI_SORTS.findIndex((s) => s.id === sort);
    sort = TUI_SORTS[(at + 1) % TUI_SORTS.length].id;
    refresh();
  });
  const chipsBox = document.createElement("div");
  chipsBox.className = "tui-chips";
  chipsBox.setAttribute("role", "group");
  chipsBox.setAttribute("aria-label", "Lọc theo loại");
  const chips = new Map<TuiFilter, HTMLButtonElement>();
  for (const f of TUI_FILTERS) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = `tui-chip f-${f.id}`;
    b.dataset.nav = `tui-chip:${f.id}`;
    b.dataset.filter = f.id;
    b.addEventListener("click", () => {
      filter = f.id;
      refresh();
    });
    chips.set(f.id, b);
    chipsBox.append(b);
  }
  bar.append(sortBtn, chipsBox);
  $("inv-grid").before(bar);
  dom = { bar, sortBtn, chips };
  return dom;
}

/** Nút của từng ô theo CHỈ SỐ Ô THẬT (`data-slot` do `ui.ts` gắn lúc dựng lưới), bất kể lưới đang sắp thế nào. */
function slotButtons(): (HTMLButtonElement | undefined)[] {
  const out: (HTMLButtonElement | undefined)[] = new Array(INVENTORY_SLOTS).fill(undefined);
  for (const el of $("inv-grid").children) {
    const i = Number((el as HTMLElement).dataset.slot);
    if (Number.isInteger(i) && i >= 0 && i < INVENTORY_SLOTS) out[i] = el as HTMLButtonElement;
  }
  return out;
}

/** Dấu phụ của ô: ▲ (có món tốt hơn hẳn) ở góc trái trên, khoá ở góc phải trên; nhãn đọc có thêm câu tương ứng (dấu không phải cách báo duy nhất). */
function setMarks(btn: HTMLButtonElement, better: boolean, locked: boolean): void {
  const mark = (cls: string, on: boolean, fill: (e: HTMLElement) => void): void => {
    let m = btn.querySelector<HTMLElement>(`:scope > .${cls}`);
    if (on && !m) {
      m = document.createElement("span");
      m.className = cls;
      m.setAttribute("aria-hidden", "true");
      fill(m);
      btn.append(m);
    }
    if (m) m.hidden = !on;
  };
  mark("tui-up", better, (m) => (m.textContent = "▲"));
  mark("tui-lock", locked, (m) => (m.innerHTML = lockIconSvg())); // SVG tĩnh của mình (không có dữ liệu người dùng)
  // `ui.ts` ghi lại `aria-label` gốc mỗi lần vẽ túi; ở đây gắn lại các câu đuôi đúng một lần
  btn.setAttribute("aria-label", slotAria(btn.getAttribute("aria-label") ?? "", better, locked));
}

/** Nút Khoá / Mở khoá trong phần chi tiết (`#inv-actions`) cho ô đang chọn; nút Vứt / Vứt hết mờ đi kèm lý do khi món đang khoá (máy chủ vẫn từ chối nếu ai đó bỏ qua nút). */
function syncLockControls(inv: readonly (InvSlot | null)[], locked: ReadonlySet<string>): void {
  let btn = document.getElementById("tui-lock-btn") as HTMLButtonElement | null;
  if (!btn) {
    btn = document.createElement("button");
    btn.type = "button";
    btn.id = "tui-lock-btn";
    btn.className = "act-btn tui-lock-btn";
    btn.dataset.nav = "tui-lock";
    btn.addEventListener("click", () => {
      const u = lockUi(deps!.locked(), deps!.invSlots()[deps!.selected()]);
      if (u.itemId !== null) deps!.onLock(u.itemId, !u.locked);
    });
    document.getElementById("inv-actions")?.append(btn);
  }
  const u = lockUi(locked, inv[deps!.selected()]);
  btn.textContent = u.label;
  btn.disabled = u.disabled;
  btn.setAttribute("aria-label", u.aria);
  btn.setAttribute("aria-pressed", String(u.locked));
  for (const id of ["inv-btn-drop1", "inv-btn-dropall"]) {
    const drop = document.getElementById(id) as HTMLButtonElement | null;
    if (!drop) continue;
    drop.disabled = u.locked;
    if (u.locked) drop.title = u.dropNote;
    else drop.removeAttribute("title");
  }
}

/** Gắn dấu ▲, bộ lọc và thứ tự xem lên lưới túi hiện tại. Gọi sau mỗi lần `ui.ts` vẽ lại túi và mỗi lần đổi bộ lọc / cách sắp xếp. */
export function refresh(): void {
  if (!deps) return;
  const d = ensureDom();
  const inv = deps.invSlots();
  const better = betterSlots(deps.equip(), inv, deps.realm(), deps.tier());
  const counts = filterCounts(inv, better);
  filter = effectiveFilter(filter, counts);
  const view = tuiView(inv, filter, sort, better);
  const locked = deps.locked();
  const btns = slotButtons();
  btns.forEach((b, i) => {
    if (!b) return;
    b.hidden = !view.visible.has(i);
    const slot = inv[i];
    setMarks(b, better.has(i), !!slot && locked.has(slot.itemId));
  });
  // đổi thứ tự DOM CHỈ khi khác (mỗi lần gắn lại nút là mất focus bàn phím)
  const grid = $("inv-grid");
  const want = view.order.map((i) => btns[i]).filter((b): b is HTMLButtonElement => !!b);
  const have = [...grid.children];
  if (want.length === have.length && want.some((b, k) => b !== have[k])) grid.append(...want);
  syncLockControls(inv, locked);
  // thanh công cụ
  const sortDef = TUI_SORTS.find((s) => s.id === sort)!;
  d.sortBtn.textContent = `⇅ ${sortDef.label}`;
  d.sortBtn.setAttribute("aria-label", `Sắp xếp: ${sortDef.label}. Chạm để đổi cách sắp xếp`);
  for (const f of TUI_FILTERS) {
    const b = d.chips.get(f.id)!;
    const n = counts[f.id];
    b.hidden = f.id !== "all" && n === 0;
    b.textContent = `${f.label} ${n}`;
    b.setAttribute("aria-pressed", String(filter === f.id));
    b.setAttribute(
      "aria-label",
      `${f.label.replace("▲ ", "")}: ${n} món${filter === f.id ? ", đang lọc" : ""}`,
    );
  }
  // Chỉ chọn lại khi NGƯỜI CHƠI đổi bộ lọc / cách sắp xếp (A, nit ở #3951): túi đổi vì lý do khác (vừa vứt món đang chọn, nhặt đồ) thì KHÔNG nhảy sang món khác.
  // Ở CUỐI (sau khi lưới và thanh đã đúng): `select` vẽ lại túi và gọi `refresh` lồng, lần đó khoá xem không đổi nên không chọn nữa.
  const viewKey = `${filter}|${sort}`;
  const changed = viewKey !== lastViewKey;
  lastViewKey = viewKey;
  if (!changed) return;
  const next = fallbackSelection(view, inv, deps.selected());
  if (next !== null) deps.select(next);
}

/** Đóng bảng: lần mở sau về đủ món, thứ tự theo ô (trả lưới về nguyên trạng). */
export function reset(): void {
  filter = "all";
  sort = "slot";
  if (dom) refresh();
}
