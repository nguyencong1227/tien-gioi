/**
 * Tấm "Bán đồ thừa" của cửa hàng (#3883, QUYET_DINH_M3 mục 151.5; mô hình thuần ở `ban-do-thua-model.ts`): từ tab Bán bấm "Bán đồ thừa"
 * (chạm 2 sau khi mở cửa hàng), xem danh sách nguyên liệu dư + đồ thường kém hơn đã CHỌN SẴN, bỏ chọn món muốn giữ, bấm "Bán N món" (chạm 3).
 * Tin bán là `sell {npcId, slot, qty}` SẴN CÓ, mỗi món một tin cách nhau `SELL_GAP_MS` (giới hạn mặc định 8 tin / giây, gộp tối đa 16): máy chủ
 * vẫn kiểm giá, món khoá, tầm NPC, ví đầy cho TỪNG tin; túi đổi giữa chừng thì món đó bị bỏ qua (`rowStillValid`), không bán nhầm món khác.
 *
 * Nằm ở chunk NẠP THEO NHU CẦU `menu-moi-dao-the` (cùng `equip-better`), chỉ nạp khi người chơi bấm nút; KHÔNG phụ thuộc cờ `?menu=moi`
 * (cửa hàng cũ vẫn là cửa hàng hiện tại). Không import thứ gì gói khởi động không có sẵn (tránh chunk chung vô danh tính vào tổng JS).
 */
import "../ban-do-thua.css";
import { ITEM_BY_ID, type Inventory, type ItemDef, type QuestProgress } from "@tien-gioi/shared";
import { focusModal, modalStack, returnFocus } from "../a11y";
import { rowStillValid, surplusRows, surplusTotals, type SurplusRow } from "../ban-do-thua-model";
import type { FullEquip } from "../equip-panel";

/** Cách nhau giữa hai tin bán (ms): 8 tin / giây là mức hồi của máy chủ, nên chậm hơn một chút để không bao giờ chạm trần. */
export const SELL_GAP_MS = 140;

export interface BanDoThuaDeps {
  invSlots: () => Inventory;
  equip: () => FullEquip;
  realm: () => number;
  tier: () => number;
  locked: () => ReadonlySet<string>;
  active: () => readonly QuestProgress[];
  /** Gửi tin `sell` (đã có sẵn ở `UiCallbacks.onSell`). */
  sell: (npcId: string, slot: number, qty: number) => void;
  toast: (m: { text: string; tone?: "good" | "bad" | "info" }) => void;
  /** Vẽ biểu tượng món vào ô (`applyItemVisual` của `ui.ts`). */
  applyItemVisual: (el: HTMLElement, def: ItemDef | undefined) => void;
}

const ID = "ban-do-thua";
let deps: BanDoThuaDeps | null = null;
let root: HTMLElement | null = null;
let box: HTMLElement | null = null;
let listEl: HTMLElement | null = null;
let sumEl: HTMLElement | null = null;
let okBtn: HTMLButtonElement | null = null;
let laterBtn: HTMLButtonElement | null = null;
let emptyEl: HTMLElement | null = null;
let rows: SurplusRow[] = [];
let picked = new Set<number>();
let npcId = "";
let opener: HTMLElement | null = null;

/** Gắn deps (idempotent, rẻ). */
export function init(d: BanDoThuaDeps): void {
  deps = d;
}

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text?: string) => {
  const e = document.createElement(tag);
  e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
};

const vn = (n: number) => n.toLocaleString("vi-VN");

export function isOpen(): boolean {
  return !!root && !root.hidden;
}

function build(): void {
  if (root) return;
  root = el("div", "bdt");
  root.id = ID;
  root.hidden = true;
  box = el("section", "bdt-box");
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-modal", "true");
  box.setAttribute("aria-labelledby", "bdt-title");
  box.tabIndex = -1;
  const title = el("h2", "bdt-title", "Bán đồ thừa");
  title.id = "bdt-title";
  const help = el(
    "p",
    "bdt-help",
    "Đã chọn sẵn nguyên liệu dư (giữ đủ một lần rèn và nhiệm vụ đang làm) và đồ thường kém hơn đồ đang mặc. Bỏ chọn món nào muốn giữ.",
  );
  listEl = el("ul", "bdt-list");
  emptyEl = el(
    "p",
    "bdt-empty",
    "Túi không có đồ thừa: nguyên liệu đều còn cần, trang bị chưa có món nào kém hơn đồ đang mặc. Đồ đang khoá, bảo phẩm trở lên và đan dược không bao giờ được chọn sẵn.",
  );
  sumEl = el("p", "bdt-sum");
  sumEl.setAttribute("aria-live", "polite");
  const foot = el("div", "bdt-foot");
  okBtn = el("button", "bdt-ok");
  okBtn.type = "button";
  okBtn.dataset.nav = "bdt-ok";
  okBtn.addEventListener("click", sellPicked);
  laterBtn = el("button", "bdt-later", "Để sau");
  laterBtn.type = "button";
  laterBtn.dataset.nav = "bdt-later";
  laterBtn.addEventListener("click", () => close());
  foot.append(okBtn, laterBtn);
  box.append(title, help, listEl, emptyEl, sumEl, foot);
  root.append(box);
  root.addEventListener("click", (e) => {
    if (e.target === root) close(); // chạm ra ngoài hộp
  });
  (document.getElementById("ui") ?? document.body).append(root);
}

function refreshSummary(): void {
  if (!sumEl || !okBtn) return;
  const t = surplusTotals(rows, picked);
  sumEl.textContent =
    t.count === 0 ? "Chưa chọn món nào." : `Bán ${t.count} món, nhận +${vn(t.coin)} Linh thạch.`;
  okBtn.disabled = t.count === 0;
  okBtn.textContent = t.count === 0 ? "Bán" : `Bán ${t.count} món (+${vn(t.coin)})`;
}

function rowEl(r: SurplusRow): HTMLElement {
  const li = el("li", "bdt-row");
  const label = el("label", "bdt-pick");
  const cb = document.createElement("input");
  cb.type = "checkbox";
  cb.checked = true;
  cb.dataset.nav = `bdt-row:${r.slot}`;
  cb.addEventListener("change", () => {
    if (cb.checked) picked.add(r.slot);
    else picked.delete(r.slot);
    li.classList.toggle("off", !cb.checked);
    refreshSummary();
  });
  const ico = el("span", "bdt-ico");
  const icon = document.createElement("i");
  icon.className = "slot-icon";
  deps?.applyItemVisual(icon, ITEM_BY_ID[r.itemId]);
  ico.append(icon);
  ico.setAttribute("aria-hidden", "true");
  const text = el("span", "bdt-text");
  text.append(el("b", "bdt-name", `${r.name} ×${vn(r.qty)}`), el("small", "bdt-why", r.whyText));
  const price = el("span", "bdt-price", `+${vn(r.total)}`);
  price.title = `${vn(r.unit)} Linh thạch mỗi cái`;
  label.append(cb, ico, text, price);
  li.append(label);
  return li;
}

/** Mở tấm cho cửa hàng của NPC `npc`: dựng lại danh sách từ túi HIỆN TẠI, chọn sẵn hết. `recipeKeep` do cửa hàng đưa (xem `recipe-keep.ts`). */
export function open(npc: string, recipeKeep: (itemId: string) => number): void {
  if (!deps) return;
  build();
  npcId = npc;
  rows = surplusRows({
    inv: deps.invSlots(),
    eq: deps.equip(),
    realm: deps.realm(),
    tier: deps.tier(),
    locked: deps.locked(),
    active: deps.active(),
    recipeKeep,
  });
  picked = new Set(rows.map((r) => r.slot));
  listEl!.replaceChildren(...rows.map(rowEl));
  const none = rows.length === 0;
  listEl!.hidden = none;
  emptyEl!.hidden = !none;
  sumEl!.hidden = none;
  okBtn!.hidden = none;
  laterBtn!.textContent = none ? "Đóng" : "Để sau";
  refreshSummary();
  if (isOpen()) return;
  opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  root!.hidden = false;
  modalStack.push(ID, opener);
  focusModal(box!);
}

/** Đóng tấm; `giveFocus = false` khi cửa hàng cũng đang đóng. */
export function close(giveFocus = true): void {
  if (!root || root.hidden) return;
  root.hidden = true;
  modalStack.remove(ID);
  if (giveFocus) returnFocus(opener);
}

/** Bán các món đang chọn: đóng tấm rồi gửi từng tin cách `SELL_GAP_MS`; món nào túi đã đổi thì bỏ qua và báo một lần. */
function sellPicked(): void {
  if (!deps) return;
  const d = deps;
  const list = rows.filter((r) => picked.has(r.slot));
  const npc = npcId;
  close();
  if (list.length === 0) return;
  let i = 0;
  let skipped = 0;
  const step = () => {
    const r = list[i++];
    if (!r) {
      if (skipped > 0) {
        d.toast({
          text: `Bỏ qua ${skipped} món vì túi vừa đổi. Mở lại "Bán đồ thừa" để xem danh sách mới.`,
          tone: "info",
        });
      }
      return;
    }
    if (rowStillValid(d.invSlots(), r)) d.sell(npc, r.slot, r.qty);
    else skipped++;
    window.setTimeout(step, SELL_GAP_MS);
  };
  step();
}
