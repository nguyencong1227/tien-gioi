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
import {
  BETTER_ARIA,
  TUI_FILTERS,
  TUI_SORTS,
  betterSlots,
  effectiveFilter,
  fallbackSelection,
  filterCounts,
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
  /** Ô đang chọn (chi tiết đang hiện món của ô này) và đổi ô chọn: bộ lọc ẩn mất ô đang chọn thì chuyển tới ô hiện đầu tiên, để chi tiết (kèm Vứt / Dùng) không nói về món đã ẩn */
  selected: () => number;
  select: (i: number) => void;
}

let deps: TuiDeps | null = null;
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

const ARIA_SUFFIX = `, ${BETTER_ARIA}`;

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

function setBadge(btn: HTMLButtonElement, on: boolean): void {
  let mark = btn.querySelector<HTMLElement>(":scope > .tui-up");
  if (on && !mark) {
    mark = document.createElement("span");
    mark.className = "tui-up";
    mark.setAttribute("aria-hidden", "true");
    mark.textContent = "▲";
    btn.append(mark);
  }
  if (mark) mark.hidden = !on;
  // `ui.ts` ghi lại `aria-label` mỗi lần vẽ túi; ở đây chỉ thêm / bỏ câu "tốt hơn" đúng một lần
  const label = btn.getAttribute("aria-label") ?? "";
  const base = label.endsWith(ARIA_SUFFIX) ? label.slice(0, -ARIA_SUFFIX.length) : label;
  btn.setAttribute("aria-label", on ? `${base}${ARIA_SUFFIX}` : base);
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
  const btns = slotButtons();
  btns.forEach((b, i) => {
    if (!b) return;
    b.hidden = !view.visible.has(i);
    setBadge(b, better.has(i));
  });
  // đổi thứ tự DOM CHỈ khi khác (mỗi lần gắn lại nút là mất focus bàn phím)
  const grid = $("inv-grid");
  const want = view.order.map((i) => btns[i]).filter((b): b is HTMLButtonElement => !!b);
  const have = [...grid.children];
  if (want.length === have.length && want.some((b, k) => b !== have[k])) grid.append(...want);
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
  // Ở CUỐI (sau khi lưới và thanh đã đúng): `select` vẽ lại túi và gọi `refresh` lồng, lần đó ô đang chọn đã hiện nên không chọn nữa
  const next = fallbackSelection(view, inv, deps.selected());
  if (next !== null) deps.select(next);
}

/** Đóng bảng: lần mở sau về đủ món, thứ tự theo ô (trả lưới về nguyên trạng). */
export function reset(): void {
  filter = "all";
  sort = "slot";
  if (dom) refresh();
}
