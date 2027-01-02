/**
 * Thanh thẻ DƯỚI ĐÁY của bốn bảng chính (Đạo thể, Công pháp, Túi đồ, Nhiệm vụ) + nút Đóng: đổi bảng bằng MỘT chạm, nhớ thẻ và chỗ cuộn lần trước
 * (QUYET_DINH_M3 mục 151.5, `docs/THIET_KE_MENU_TRUC_QUAN.md`). Chỉ chạy khi bật `?menu=moi` (`menu-moi-flag.ts`); NẠP LƯỜI (chunk `ui-panels`, xem `panels-loader.ts`).
 *
 * Vì sao nằm TRONG từng tấm (không phải một thanh nổi riêng): thanh là con cuối của `.sheet`, dính đáy (`position: sticky`, `sheet.css`), nên chung khung `role="dialog"` (focus
 * bàn phím / trình đọc màn hình không ra ngoài bảng), chung vùng an toàn, và mũi tên đi giữa các nút theo hình học (`panel-nav.ts`) mà không viết thêm gì.
 * Chỉ là cách HIỂN THỊ + chuyển bảng: không tin nhắn mới, không trường state mới; đổi bảng = đóng bảng này rồi mở bảng kia bằng chính `toggle...` của `ui.ts` (`PanelTabsDeps`),
 * nên phím tắt, `modalStack`, Esc và id nút cũ giữ nguyên.
 *
 * Phần THUẦN (mô hình thẻ, số báo, kế hoạch đổi bảng, bộ nhớ thẻ / chỗ cuộn) tách riêng để test ở môi trường node; phần DOM kiểm bằng Chrome thật
 * (`client/scripts/check-panel-tabs.mjs`). Chỉ import module LÁ, KHÔNG import `ui.ts`.
 */
import "../panel-tabs.css";

export type TabId = "char" | "skills" | "bag" | "quest";

export interface TabDef {
  id: TabId;
  /** id của tấm (`<section class="sheet">`) mà thẻ này mở */
  panel: string;
  /** Nhãn chữ ngắn (biểu tượng nào cũng có nhãn, mục 151.3) */
  label: string;
  /** id `<symbol>` trong sprite của `index.html` (cùng biểu tượng nút HUD) */
  icon: string;
  /** Phím tắt, chỉ để nêu ở `title` */
  key: string;
  /** Vùng cuộn nhớ lại: "" là chính tấm, còn lại là bộ chọn CSS của vùng cuộn riêng bên trong */
  scrollers: readonly string[];
}

/** Thứ tự thẻ từ trái sang phải (đúng thứ tự mục 151.5: Đạo thể, Công pháp, Túi đồ, Nhiệm vụ, Đóng). */
export const PANEL_TABS: readonly TabDef[] = [
  {
    id: "char",
    panel: "char-modal",
    label: "Đạo thể",
    icon: "i-char",
    key: "C",
    scrollers: ["", ".dtm", ".dtm-a", ".dtm-b"],
  },
  {
    id: "skills",
    panel: "skills-modal",
    label: "Công pháp",
    icon: "i-skills",
    key: "Shift+K",
    scrollers: ["", "#skills-list", ".skm-grid"],
  },
  {
    id: "bag",
    panel: "inv-modal",
    label: "Túi đồ",
    icon: "i-bag",
    key: "B",
    scrollers: ["", "#inv-grid"],
  },
  {
    id: "quest",
    panel: "quest-modal",
    label: "Nhiệm vụ",
    icon: "i-quest",
    key: "N",
    scrollers: ["", "#quest-list"],
  },
];

/** Nút Đóng ở cuối thanh (việc hay làm nhất nằm nửa dưới màn hình, mục 151.3). */
export const CLOSE_TAB = { label: "Đóng", key: "Esc", aria: "Đóng bảng (Esc)" } as const;

/** Thẻ của tấm `panel`, hoặc `null` (không phải một trong bốn bảng chính). */
export function tabOfPanel(panel: string): TabDef | null {
  return PANEL_TABS.find((t) => t.panel === panel) ?? null;
}

export function tabById(id: string): TabDef | null {
  return PANEL_TABS.find((t) => t.id === id) ?? null;
}

/** Chữ trên huy hiệu số: rỗng khi 0 / rác (KHÔNG báo đỏ khi không có việc làm được ngay, mục 151.3), "9+" từ 10 trở lên. */
export function badgeText(n: unknown): string {
  if (typeof n !== "number" || !Number.isFinite(n)) return "";
  const v = Math.floor(n);
  if (v <= 0) return "";
  return v > 9 ? "9+" : String(v);
}

/** `aria-label` của một thẻ: nhãn + phím + trạng thái (đang xem) + việc làm được ngay. Màu / huy hiệu không phải kênh duy nhất. */
export function tabAria(tab: TabDef, active: boolean, badge: number): string {
  const parts = [tab.label];
  if (active) parts.push("đang xem");
  const b = badgeText(badge);
  if (b !== "") parts.push(`${b === "9+" ? "hơn 9" : b} việc làm được ngay`);
  return parts.join(", ");
}

/** Đổi từ tấm `fromPanel` sang thẻ `toId`: đóng cái nào, mở cái nào. `null` khi đổi sang chính nó hoặc id lạ (không làm gì). */
export function switchPlan(
  fromPanel: string,
  toId: string,
): { close: string; open: string } | null {
  const to = tabById(toId);
  if (!to || to.panel === fromPanel) return null;
  return { close: fromPanel, open: to.panel };
}

/**
 * Phím Trái / Phải / Home / End TRONG thanh: chỉ số nút kế (dừng ở mép, không vòng). `null` = không phải phím của thanh.
 * Thanh tự xử lý (không để `panel-nav.ts` chọn theo hình học) vì nội dung cuộn chạy DƯỚI thanh dính đáy: hàng nằm khuất dưới thanh có hình chữ nhật chồng lên nút,
 * nên mũi tên Phải từ một nút có thể nhảy vào hàng khuất thay vì nút bên cạnh.
 */
export function barKeyTarget(key: string, index: number, count: number): number | null {
  if (count <= 0 || !Number.isInteger(index) || index < 0 || index >= count) return null;
  switch (key) {
    case "ArrowLeft":
      return Math.max(0, index - 1);
    case "ArrowRight":
      return Math.min(count - 1, index + 1);
    case "Home":
      return 0;
    case "End":
      return count - 1;
    default:
      return null;
  }
}

/** Bộ nhớ thẻ + chỗ cuộn (trong một phiên chơi). Thuần: không biết DOM. Số rác (NaN, âm, vô cực) không bao giờ được lưu. */
export interface TabMemory {
  /** Thẻ vừa xem gần nhất, `null` khi chưa mở lần nào */
  last(): TabId | null;
  setLast(id: TabId): void;
  /** Lưu chỗ cuộn `top` của vùng `scroller` ("" = chính tấm) thuộc thẻ `id` */
  saveScroll(id: TabId, scroller: string, top: number): void;
  /** Chỗ cuộn đã lưu, 0 nếu chưa có */
  scrollOf(id: TabId, scroller: string): number;
}

export function createTabMemory(): TabMemory {
  let last: TabId | null = null;
  const scroll = new Map<string, number>();
  const key = (id: TabId, s: string) => `${id}\u0000${s}`;
  return {
    last: () => last,
    setLast: (id) => {
      if (tabById(id)) last = id;
    },
    saveScroll: (id, s, top) => {
      if (!Number.isFinite(top) || top < 0) return;
      scroll.set(key(id, s), Math.round(top));
    },
    scrollOf: (id, s) => scroll.get(key(id, s)) ?? 0,
  };
}

// ---------------------------------------------------------------- phần DOM

export interface PanelTabsDeps {
  /** Mở tấm `panel` (gọi `toggle...(true)` của `ui.ts`). */
  open: (panel: string) => void;
  /** Đóng tấm `panel` (gọi `toggle...(false)` của `ui.ts`). */
  close: (panel: string) => void;
  /**
   * Số việc làm được ngay của một thẻ (0 = không báo). `ui.ts` giữ số này (tính từ mô hình của từng bảng, vd `skillsBadgeCount`) để thanh dựng SAU khi số đã có vẫn hiện đúng:
   * chunk của thanh nạp lười nên không thể là nơi DUY NHẤT nhớ số.
   */
  badgeOf: (id: TabId) => number;
}

let deps: PanelTabsDeps | null = null;
const memory = createTabMemory();
/** Thanh đã dựng theo tấm (mỗi tấm một thanh, dựng MỘT lần rồi dùng lại). */
const bars = new Map<string, HTMLElement>();

/** Gắn một lần (idempotent). */
export function init(d: PanelTabsDeps): void {
  if (!deps) deps = d;
}

/** Thẻ vừa xem gần nhất (cho nút Menu mở lại đúng bảng, #3882). */
export function lastTab(): TabId | null {
  return memory.last();
}

/** Vẽ lại huy hiệu số của mọi thanh đã dựng (gọi khi số việc làm được ngay đổi; thanh chưa dựng thì lần `show` đầu đọc số mới). */
export function refreshBadges(): void {
  for (const [panel, bar] of bars) refreshBar(panel, bar);
}

const SVG_NS = "http://www.w3.org/2000/svg";

function iconEl(id: string): SVGElement {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  const use = document.createElementNS(SVG_NS, "use");
  use.setAttribute("href", `#${id}`);
  svg.append(use);
  return svg;
}

/** Rung nhẹ khi chạm nếu máy cho phép (mục 151.3); không có thì thôi. */
function haptic(): void {
  try {
    (navigator as { vibrate?: (ms: number) => boolean }).vibrate?.(8);
  } catch {
    /* máy không cho rung: bỏ qua */
  }
}

function buttonEl(cls: string, label: string, key: string): HTMLButtonElement {
  const b = document.createElement("button");
  b.type = "button";
  b.className = `ptab ${cls}`;
  b.title = `${label} (${key})`;
  const text = document.createElement("span");
  text.className = "ptab-label";
  text.textContent = label;
  b.append(text);
  // đổi trạng thái NGAY khi chạm (sáng / lún, mục 151.3) + rung nhẹ; `:active` của CSS lo phần nhìn, lớp `pressed` cho màn cảm ứng không có `:active` đáng tin
  b.addEventListener("pointerdown", () => {
    b.classList.add("pressed");
    haptic();
  });
  const release = () => b.classList.remove("pressed");
  b.addEventListener("pointerup", release);
  b.addEventListener("pointercancel", release);
  b.addEventListener("pointerleave", release);
  return b;
}

function buildBar(panel: string): HTMLElement {
  const nav = document.createElement("nav");
  nav.className = "ptabs";
  nav.id = `ptabs-${panel}`;
  nav.setAttribute("aria-label", "Chuyển bảng");
  for (const tab of PANEL_TABS) {
    const b = buttonEl("ptab-go", tab.label, tab.key);
    b.dataset.tab = tab.id;
    b.id = `ptab-${panel}-${tab.id}`;
    b.prepend(iconEl(tab.icon));
    const badge = document.createElement("span");
    badge.className = "ptab-badge";
    badge.hidden = true;
    badge.setAttribute("aria-hidden", "true"); // số đã nằm trong aria-label của nút
    b.append(badge);
    b.addEventListener("click", () => goTo(panel, tab.id));
    nav.append(b);
  }
  const close = buttonEl("ptab-close", CLOSE_TAB.label, CLOSE_TAB.key);
  close.id = `ptab-${panel}-close`;
  close.setAttribute("aria-label", CLOSE_TAB.aria);
  const x = document.createElement("span");
  x.className = "ptab-x";
  x.setAttribute("aria-hidden", "true");
  x.textContent = "✕";
  close.prepend(x);
  close.addEventListener("click", () => deps?.close(panel));
  nav.append(close);
  nav.addEventListener("keydown", (e) => {
    const btns = [...nav.querySelectorAll<HTMLElement>(".ptab")];
    const i = btns.indexOf(document.activeElement as HTMLElement);
    const to = barKeyTarget(e.key, i, btns.length);
    if (to === null || e.ctrlKey || e.altKey || e.metaKey) return;
    e.preventDefault(); // `ui.handlePanelKey` bỏ qua phím đã bị chặn: không để mũi tên nhảy ra hàng nội dung
    btns[to].focus({ preventScroll: true });
  });
  return nav;
}

/** Vẽ lại trạng thái của một thanh: thẻ đang xem (`aria-current`), huy hiệu, `aria-label`. Không dựng lại nút nên focus bàn phím giữ nguyên. */
function refreshBar(panel: string, bar: HTMLElement): void {
  const cur = tabOfPanel(panel);
  for (const b of bar.querySelectorAll<HTMLButtonElement>(".ptab-go")) {
    const tab = tabById(b.dataset.tab ?? "");
    if (!tab) continue;
    const active = cur?.id === tab.id;
    if (active) b.setAttribute("aria-current", "page");
    else b.removeAttribute("aria-current");
    b.classList.toggle("active", active);
    const n = deps?.badgeOf(tab.id) ?? 0;
    const text = badgeText(n);
    const badge = b.querySelector<HTMLElement>(".ptab-badge");
    if (badge) {
      badge.textContent = text;
      badge.hidden = text === "";
    }
    b.setAttribute("aria-label", tabAria(tab, active, n));
  }
}

function scrollerEls(sheet: HTMLElement, tab: TabDef): { sel: string; el: HTMLElement }[] {
  const out: { sel: string; el: HTMLElement }[] = [];
  for (const sel of tab.scrollers) {
    const el = sel === "" ? sheet : sheet.querySelector<HTMLElement>(sel);
    if (el) out.push({ sel, el });
  }
  return out;
}

const watched = new WeakSet<HTMLElement>();

/** Nhớ chỗ cuộn LIÊN TỤC bằng bộ nghe bắt ở tấm (sự kiện `scroll` không nổi bọt nhưng bắt được): đóng bảng là đặt `hidden` nên lúc đó đọc `scrollTop` đã về 0. */
function watchScroll(sheet: HTMLElement, tab: TabDef): void {
  if (watched.has(sheet)) return;
  watched.add(sheet);
  sheet.addEventListener(
    "scroll",
    (e) => {
      const t = e.target as HTMLElement | null;
      if (!t || sheet.hidden) return;
      for (const { sel, el } of scrollerEls(sheet, tab)) {
        if (el === t) memory.saveScroll(tab.id, sel, el.scrollTop);
      }
    },
    { capture: true, passive: true },
  );
}

/** Đặt lại chỗ cuộn đã nhớ. Nội dung bảng vẽ sau khi mở (có thể chờ chunk / tin máy chủ) nên thử lại vài khung cho tới khi đủ dài để cuộn tới đó. */
function restoreScroll(sheet: HTMLElement, tab: TabDef, tries = 6): void {
  let pending = false;
  for (const { sel, el } of scrollerEls(sheet, tab)) {
    const want = memory.scrollOf(tab.id, sel);
    if (want <= 0) continue;
    el.scrollTop = want;
    if (Math.abs(el.scrollTop - want) > 1) pending = true;
  }
  if (pending && tries > 0 && typeof requestAnimationFrame === "function") {
    requestAnimationFrame(() => {
      if (!sheet.hidden) restoreScroll(sheet, tab, tries - 1);
    });
  }
}

/** Tấm `panel` vừa MỞ: dựng (lần đầu) và cập nhật thanh thẻ, nhớ thẻ, trả chỗ cuộn. Tấm lạ thì bỏ qua. */
export function show(panel: string): void {
  const tab = tabOfPanel(panel);
  const sheet = document.getElementById(panel);
  if (!tab || !sheet) return;
  let bar = bars.get(panel);
  if (!bar || !sheet.contains(bar)) {
    bar = buildBar(panel);
    bars.set(panel, bar);
    sheet.append(bar);
  }
  sheet.classList.add("has-ptabs");
  if (switching === panel) sheet.setAttribute("data-ptab-switch", "1");
  else sheet.removeAttribute("data-ptab-switch");
  refreshBar(panel, bar);
  memory.setLast(tab.id);
  watchScroll(sheet, tab);
  restoreScroll(sheet, tab);
  // điện thoại ẩn ✕ đầu bảng (`has-ptabs`): `focusModal` đã đặt focus vào chính ✕ đó (lần mở đầu chunk về SAU nên lúc ấy ✕ còn hiện) và nó sắp mất focus vì thành `display: none`.
  // `getClientRects()` ép tính lại bố cục nên thấy ngay; rỗng = nút đang ẩn. Đưa focus vào thẻ đang xem để bàn phím / trình đọc màn hình ở TRONG bảng.
  const at = document.activeElement as HTMLElement | null;
  if (!at || !sheet.contains(at) || at.getClientRects().length === 0) {
    bar.querySelector<HTMLElement>(".ptab-go.active")?.focus({ preventScroll: true });
  }
}

/**
 * Tấm vừa được MỞ BẰNG THANH THẺ (đang đổi bảng): `show` giữ cờ tắt hoạt ảnh. Mọi lần mở khác (nút HUD, phím tắt) gỡ cờ TRƯỚC khi tấm hiện để trượt từ đáy như thường.
 * Cờ ở lại suốt lúc tấm còn mở: gỡ nó giữa chừng làm `animation-name` đổi từ `none` về `sheet-in-up` và hoạt ảnh CHẠY LẠI từ đáy (thấy tấm trượt lên lần hai).
 */
let switching: string | null = null;

/** Chạm thẻ `toId` ở tấm `panel`: đổi bảng bằng một chạm (thẻ đang xem thì không làm gì). */
function goTo(panel: string, toId: TabId): void {
  const plan = switchPlan(panel, toId);
  if (!plan || !deps) return;
  switching = plan.open;
  try {
    deps.close(plan.close);
    deps.open(plan.open); // `ui.ts` gọi `show` ĐỒNG BỘ khi chunk đã về (luôn đúng ở đây: đang chạy trong chunk)
  } finally {
    switching = null;
  }
  // focus bàn phím ở lại trên thanh (thẻ mới) để người dùng bàn phím đổi tiếp bằng Trái / Phải
  const target = bars.get(plan.open)?.querySelector<HTMLElement>(`.ptab-go[data-tab="${toId}"]`);
  target?.focus({ preventScroll: true });
}
