/**
 * Hai tab nặng của bảng Tông môn: KHO ĐỒ (mục 27, K4, #788) và NỘI VỤ (M8.6, #843), NẠP LƯỜI (#1702 P2 PR 2; xem `panels-loader.ts`).
 *
 * Trước đây nằm trong `ui.ts`. Module này SỞ HỮU cả trạng thái giao diện của hai tab (ô đang chọn, ô số lượng, hẹn giờ, cờ chờ máy chủ) lẫn ảnh chụp từ máy chủ (`sectHall`, `sectVault`),
 * nên ba module chỉ hai tab này dùng (`sect-vault.ts`, `sect-hall.ts`, `sect-hall-ui.ts`) cũng nằm trong chunk lười thay vì gói khởi động. `ui.ts` giữ khung bảng, tab Tổng quan / Thành viên / Quỹ,
 * `currentSect`, cờ mở bảng `sectModalOpen` / `sectTab`, và chuyển tin nhận được vào đây (`setHall`, `setVault`, ...). Mã ngoài hai tab cần số liệu thì hỏi qua `hallView()` / `leaveWarning()` /
 * `depositPreview()`, và có giá trị thay thế khi chunk chưa về.
 *
 * Chỉ import module LÁ (không import `ui.ts`); thứ cần từ `ui.ts` nhận qua `SectTabsDeps` lúc `init` (gọi một lần, trước mọi lệnh khác).
 */
import {
  INVENTORY_SLOTS,
  ITEM_BY_ID,
  SECT_VAULT_SLOTS,
  canSect,
  type ItemDef,
  type SectVaultView,
  type SectView,
} from "@tien-gioi/shared";
import { applyRarityBadge, clearRarityBadge, itemAria, rarityStyle } from "../rarity";
import { createQtyStepper, type QtyStepper } from "../qty-stepper";
import type { ConfirmSpec } from "../act-confirm";
import {
  clampQty,
  depositBlock,
  drawPerDayOptions,
  drawSummary,
  maxDepositQty,
  maxWithdrawQty,
  planDeposit,
  planStillValid,
  planWithdraw,
  sanitizeVaultView,
  vaultBlockText,
  vaultLogLine,
  withdrawBlock,
  type VaultPlan,
  vaultLockedNote,
} from "../sect-vault";
import {
  depositPreviewText,
  hallLeaveWarning,
  hallRefreshDelayMs,
  hallShopRows,
  sanitizeHallView,
  shopBuyPreviewText,
} from "../sect-hall";
import { renderHall, updateHallCountdown, type HallUiState } from "../sect-hall-ui";
import { $ } from "../ui-util";

/** Thứ module cần từ `ui.ts` (đọc lúc dùng, không chép: trạng thái luôn là của `ui.ts`). */
export interface SectTabsDeps {
  /** Bảng Tông môn đang mở VÀ đang ở tab `tab`. */
  isTabActive: (tab: "vault" | "hall") => boolean;
  sect: () => SectView | null;
  invSlots: () => ReadonlyArray<{ itemId: string; qty: number } | null>;
  callbacks: () => SectTabsCallbacks | null;
  toast: (m: { text: string; tone?: "good" | "bad" | "info" }) => void;
  /** Hộp xác nhận dùng chung của `ui.ts` (`askActConfirm`). */
  askActConfirm: (spec: ConfirmSpec, onOk: () => void, opener: HTMLElement | null) => void;
  /** Chặn click ma sau khi hộp xác nhận đóng (`ghostClick` của `ui.ts`). */
  ghostClick: (e: MouseEvent) => boolean;
  /** Vẽ biểu tượng món vào ô (`applyItemVisual` của `ui.ts`). */
  applyItemVisual: (el: HTMLElement, def: ItemDef | undefined) => void;
}

/** Các hàm gọi lên máy chủ mà hai tab dùng (tập con của `UiCallbacks`). */
export interface SectTabsCallbacks {
  onSectVaultDeposit?: (m: { slot: number; qty: number }) => void;
  onSectVaultWithdraw?: (m: { slot: number; itemId: string; qty: number }) => void;
  onSectVaultPolicy?: (drawPerDay: number) => void;
  onSectQuestAccept?: (id: string) => void;
  onSectQuestTurnIn?: (id: string) => void;
  onSectShopBuy?: (itemId: string, qty?: number) => void;
  onSectHallGet?: () => void;
  isSectDown?: () => boolean;
}

let d!: SectTabsDeps;
let wired = false;

// ---- Nội vụ tông môn (M8.6, #843) ----
/** Ảnh chụp "Nội vụ" MỚI NHẤT đã làm sạch + đồng hồ máy khách lúc nhận (để đếm ngược theo giờ máy chủ); `null` = chưa có. */
let sectHall: { view: NonNullable<ReturnType<typeof sanitizeHallView>>; at: number } | null = null;
/** Thao tác đang chờ máy chủ trả lời (khoá nút): `quest:<id>` / `shop:<itemId>`; mở khoá khi có ảnh chụp mới / toast / hết `HALL_BUSY_MS`. */
const hallBusy = new Set<string>();
/** Trạng thái mở / thu của các nhóm cửa hàng tông môn do người chơi đổi (khác mặc định); xoá khi rời / hết tông môn */
const hallGroupOpen = new Map<string, boolean>();
/** Khung "mua nhiều" của cửa hàng tông (ô số lượng dùng chung): hàng đang mở và MỘT ô số lượng dùng lại cho mọi hàng (`setQty` / `setMax` mỗi lần mở) */
let hallBuyOpen: string | null = null;
let hallBuyStepper: QtyStepper | null = null;
let hallBusyTimer: ReturnType<typeof setTimeout> | null = null;
const HALL_BUSY_MS = 5000;
/** Đồng hồ đếm ngược của tab Nội vụ (mỗi giây, chỉ chạy khi tab đang xem) và mốc đặt lại đã xin ảnh chụp mới (mỗi mốc xin MỘT lần). */
let hallClock: ReturnType<typeof setInterval> | null = null;
let hallRefreshedFor = 0;
/** Hẹn giờ NỀN (một lần, kể cả khi tab Nội vụ đóng): qua mốc đặt lại thì xin ảnh chụp mới để máy chủ gỡ nhiệm vụ tông quá ngày (`hallRefreshDelayMs`). */
let hallResetTimer: ReturnType<typeof setTimeout> | null = null;
// ---- Kho đồ tông môn (mục 27, K4, #788) ----
/** Ảnh chụp kho đồ MỚI NHẤT máy chủ gửi (đã làm sạch); `null` = chưa có / không còn tông môn. */
let sectVault: SectVaultView | null = null;
/** Ô đang chọn: từ kho (rút) hoặc từ túi (góp). Chỉ bấm / chạm / bàn phím mới chọn, rê chuột KHÔNG chọn (mục 24, `inv-select.test.ts`). */
let vaultSel: { from: "vault" | "bag"; index: number } | null = null;
let vaultQty = 1;
/** Ô nhập số lượng dùng chung (qty-stepper.ts, mục 47) của kho đồ tông môn; gắn một lần ở `init` của module */
let vaultStepper: QtyStepper | null = null;
/** Đang vẽ lại tab Kho đồ: `onChange` của ô số lượng bắn trong lúc `setMax` thì không vẽ lại lồng nhau */
let vaultRendering = false;
/** Đang chờ máy chủ trả lời một thao tác kho đồ (mỗi người một thao tác tại một thời điểm): khoá nút tới khi có ảnh chụp mới / toast / hết `VAULT_BUSY_MS`. */
let vaultBusy = false;
let vaultBusyTimer: ReturnType<typeof setTimeout> | null = null;
const VAULT_BUSY_MS = 5000;
const vaultSlotEls: HTMLButtonElement[] = [];
const vaultBagEls: HTMLButtonElement[] = [];

// ---------- Kho đồ tông môn (mục 27, K4, #788) ----------

function fillVaultSlot(
  btn: HTMLButtonElement,
  slot: { itemId: string; qty: number } | null,
  selected: boolean,
) {
  const icon = btn.querySelector<HTMLElement>(".slot-icon");
  const nameEl = btn.querySelector<HTMLElement>(".slot-name");
  const qtyEl = btn.querySelector<HTMLElement>(".slot-qty");
  btn.classList.toggle("selected", selected);
  btn.setAttribute("aria-selected", String(selected));
  const def = slot ? ITEM_BY_ID[slot.itemId] : undefined;
  // Lớp `empty` cho ô không có món, cùng tên với ô túi đồ (`.inv-slot` dùng chung; G4, #1919)
  btn.classList.toggle("empty", !(slot && def));
  if (slot && def) {
    btn.style.borderColor = rarityStyle(def.rarity).color;
    if (icon) d.applyItemVisual(icon, def);
    if (nameEl) nameEl.textContent = def.name;
    btn.setAttribute("aria-label", itemAria(def, slot.qty));
    btn.title = slot.qty > 1 ? `${def.name} ×${slot.qty}` : def.name; // rê chuột chỉ hiện chú thích, KHÔNG chọn ô
    applyRarityBadge(btn, def.rarity);
    if (qtyEl) qtyEl.textContent = slot.qty > 1 ? `${slot.qty}` : "";
  } else {
    btn.style.borderColor = "rgba(243, 220, 160, 0.22)";
    if (icon) d.applyItemVisual(icon, undefined);
    if (nameEl) nameEl.textContent = "";
    btn.setAttribute("aria-label", "Ô trống");
    btn.removeAttribute("title");
    clearRarityBadge(btn);
    if (qtyEl) qtyEl.textContent = "";
  }
}

/** Số lượng tối đa chọn được cho ô đang chọn (0 nếu chưa chọn / ô trống). */
function vaultSelMax(): number {
  if (!vaultSel) return 0;
  const rank = d.sect()?.myRank ?? null;
  if (vaultSel.from === "vault")
    return sectVault ? maxWithdrawQty(sectVault, rank, vaultSel.index) : 0;
  return maxDepositQty(d.invSlots(), vaultSel.index);
}

/** Bỏ lựa chọn nếu ô đã chọn không còn gì (bị rút hết, đã góp hết) và kẹp số lượng vào [1, tối đa]. */
function reconcileVaultSelection() {
  if (!vaultSel) return;
  const max = vaultSelMax();
  if (max < 1) {
    vaultSel = null;
    resetVaultQty();
    return;
  }
  vaultStepper?.setMax(max); // kẹp số đang chọn theo giới hạn mới (kho / túi / hạn mức đổi)
  vaultQty = clampQty(vaultStepper?.getQty() ?? vaultQty, max) || 1;
}

/** Về số lượng 1 (đổi ô chọn, hết tông môn...): cả biến lẫn ô nhập. */
function resetVaultQty() {
  vaultQty = 1;
  vaultStepper?.setQty(1);
}

function renderSectVaultTab() {
  if (!d.sect()) return;
  if (vaultRendering) return;
  vaultRendering = true;
  try {
    renderSectVaultTabImpl();
  } finally {
    vaultRendering = false;
  }
}

function renderSectVaultTabImpl() {
  const sect = d.sect();
  if (!sect) return;
  const v = sectVault;
  const rank = sect.myRank;
  // số ô kho theo cấp tông (M8, `SectVaultView.unlocked`): lưới vẽ lại khi số ô đổi (lên cấp), chỉ vẽ ô ĐÃ MỞ + ghi chú ô còn khoá
  const wantCells = Math.max(SECT_VAULT_SLOTS, v?.slots.length ?? SECT_VAULT_SLOTS);
  if (vaultSlotEls.length !== wantCells) buildSectVaultGrids(wantCells);
  $("sect-vault-locked").textContent = v ? vaultLockedNote(v.slots.length) : "";
  reconcileVaultSelection();
  $("sect-vault-draw").textContent = v ? drawSummary(v, rank) : "Đang tải kho đồ…";
  const used = v ? v.slots.filter((x) => x !== null).length : 0;
  $("sect-vault-count").textContent = v ? `(${used} / ${v.slots.length} ô)` : "";
  for (let i = 0; i < vaultSlotEls.length; i++) {
    fillVaultSlot(
      vaultSlotEls[i],
      v?.slots[i] ?? null,
      vaultSel?.from === "vault" && vaultSel.index === i,
    );
  }
  for (let i = 0; i < vaultBagEls.length; i++) {
    fillVaultSlot(
      vaultBagEls[i],
      d.invSlots()[i] ?? null,
      vaultSel?.from === "bag" && vaultSel.index === i,
    );
  }

  // thanh hành động: món đang chọn, số lượng, nút Góp / Rút, lý do không bấm được (bằng chữ)
  const selEl = $("sect-vault-sel");
  const qtyBox = $("sect-vault-qty-box");
  const act = $("sect-vault-act") as HTMLButtonElement;
  const why = $("sect-vault-why");
  if (!v || !vaultSel) {
    selEl.textContent = "Chưa chọn món nào.";
    qtyBox.hidden = true;
    act.textContent = "Chọn món";
    act.disabled = true;
    why.textContent = v ? vaultBlockText("no_selection") : "";
  } else {
    const isVault = vaultSel.from === "vault";
    const slot = isVault ? v.slots[vaultSel.index] : d.invSlots()[vaultSel.index];
    const def = slot ? ITEM_BY_ID[slot.itemId] : undefined;
    const reason = isVault
      ? withdrawBlock(v, rank, vaultSel.index)
      : depositBlock(v, d.invSlots(), vaultSel.index);
    const max = vaultSelMax();
    selEl.textContent = `${isVault ? "Trong kho" : "Trong túi"}: ${def?.name ?? "?"}${slot && slot.qty > 1 ? ` (có ${slot.qty})` : ""}`;
    qtyBox.hidden = max <= 1 || reason !== null;
    const typed = vaultStepper?.getQty() ?? null;
    act.textContent = vaultBusy ? "Đang xử lý…" : isVault ? "Rút" : "Góp";
    // ô số lượng đang trống / hỏng (và hiện ra) thì chưa bấm Góp / Rút được: nói rõ lý do bằng chữ
    const needQty = !qtyBox.hidden && typed === null;
    act.disabled = reason !== null || vaultBusy || needQty;
    why.textContent =
      reason !== null ? vaultBlockText(reason) : needQty ? "Nhập số lượng từ 1 trở lên." : "";
  }

  // chỉnh hạn mức: CHỈ Tông chủ (`canSect`); chọn sẵn giá trị hiện tại
  const policy = $("sect-vault-policy");
  const canPolicy = canSect("vaultPolicy", rank);
  policy.hidden = !canPolicy || !v;
  if (canPolicy && v) {
    const sel = $("sect-vault-policy-sel") as HTMLSelectElement;
    if (sel.options.length === 0) {
      for (const n of drawPerDayOptions()) {
        const o = document.createElement("option");
        o.value = String(n);
        o.textContent = n === 0 ? "0 (Đệ tử không rút được)" : `${n} lượt / ngày`;
        sel.append(o);
      }
    }
    if (document.activeElement !== sel) sel.value = String(v.drawPerDay);
  }

  // sổ kho đồ: mới nhất đứng đầu
  const logEl = $("sect-vault-log");
  logEl.replaceChildren();
  const log = v?.log ?? [];
  if (log.length === 0) {
    const empty = document.createElement("div");
    empty.className = "sect-empty-log";
    empty.textContent = "Chưa có ai góp hay rút đồ.";
    logEl.append(empty);
  } else {
    for (const e of log) {
      const item = document.createElement("div");
      item.className = `sect-log-item ${e.kind}`;
      item.textContent = vaultLogLine(e);
      logEl.append(item);
    }
  }
}

function endVaultBusy() {
  if (vaultBusyTimer) clearTimeout(vaultBusyTimer);
  vaultBusyTimer = null;
  if (!vaultBusy) return;
  vaultBusy = false;
  if (d.isTabActive("vault")) renderSectVaultTab();
}

function selectVaultSlot(from: "vault" | "bag", index: number) {
  if (vaultSel?.from === from && vaultSel.index === index) return;
  vaultSel = { from, index };
  resetVaultQty();
  if (d.isTabActive("vault")) renderSectVaultTab();
}

/** Gửi một kế hoạch góp / rút (sau hộp xác nhận nếu có). Khoá nút tới khi máy chủ trả lời (ảnh chụp kho mới hoặc toast từ chối). */
function sendVaultPlan(plan: VaultPlan) {
  vaultBusy = true;
  if (vaultBusyTimer) clearTimeout(vaultBusyTimer);
  vaultBusyTimer = setTimeout(endVaultBusy, VAULT_BUSY_MS);
  if (plan.type === "deposit")
    d.callbacks()?.onSectVaultDeposit?.({ slot: plan.msg.slot, qty: plan.qty });
  else
    d.callbacks()?.onSectVaultWithdraw?.({
      slot: plan.msg.slot,
      itemId: plan.itemId,
      qty: plan.qty,
    });
  renderSectVaultTab();
}

function runVaultAction() {
  const sect = d.sect();
  if (vaultBusy || !vaultSel || !sectVault || !sect) return;
  const rank = sect.myRank;
  const plan =
    vaultSel.from === "vault"
      ? planWithdraw(sectVault, rank, vaultSel.index, vaultQty)
      : planDeposit(sectVault, d.invSlots(), vaultSel.index, vaultQty);
  if (!plan) return;
  if (!plan.confirm) return sendVaultPlan(plan);
  d.askActConfirm(
    plan.confirm,
    () => {
      // ảnh chụp kho / túi có thể đổi trong lúc hộp mở: kiểm lại ĐÚNG món + số lượng, không gửi theo lời hỏi cũ
      if (!planStillValid(sectVault, d.invSlots(), plan)) {
        d.toast({ text: "Kho hoặc túi vừa đổi, chưa làm gì. Hãy chọn lại.", tone: "info" });
        renderSectVaultTab();
        return;
      }
      sendVaultPlan(plan);
    },
    $("sect-vault-act"),
  );
}

function buildSectVaultGrids(vaultCount: number = SECT_VAULT_SLOTS) {
  const make = (
    host: HTMLElement,
    count: number,
    from: "vault" | "bag",
    els: HTMLButtonElement[],
  ) => {
    host.replaceChildren();
    els.length = 0;
    for (let i = 0; i < count; i++) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "inv-slot";
      btn.setAttribute("role", "gridcell");
      const icon = document.createElement("i");
      icon.className = "slot-icon";
      const name = document.createElement("span");
      name.className = "slot-name";
      const qty = document.createElement("b");
      qty.className = "slot-qty";
      btn.append(icon, name, qty);
      // CHỈ bấm chuột / chạm (`pointerdown`, nút chính) hoặc bàn phím (focus bằng mũi tên / Tab) mới CHỌN ô; rê chuột chỉ sáng ô bằng CSS và hiện chú thích (mục 24).
      btn.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        if (e.button !== 0) return;
        selectVaultSlot(from, i);
        // `preventDefault` ở trên chặn trình duyệt tự chuyển focus: tự chuyển, để ô được CHỌN và ô đang FOCUS (Enter chạy trên ô này) luôn là MỘT
        btn.focus({ preventScroll: true });
      });
      btn.addEventListener("focus", () => selectVaultSlot(from, i));
      btn.addEventListener("keydown", (e) => {
        if (e.key !== "Enter") return;
        e.preventDefault();
        if (e.repeat) return;
        selectVaultSlot(from, i);
        runVaultAction();
      });
      els.push(btn);
      host.append(btn);
    }
  };
  make($("sect-vault-grid"), vaultCount, "vault", vaultSlotEls);
  make($("sect-vault-bag"), INVENTORY_SLOTS, "bag", vaultBagEls);
}

function endHallBusy() {
  if (hallBusyTimer) clearTimeout(hallBusyTimer);
  hallBusyTimer = null;
  if (!hallBusy.size) return;
  hallBusy.clear();
  if (d.isTabActive("hall")) renderSectHallTab();
}

function beginHallBusy(key: string) {
  hallBusy.add(key);
  if (hallBusyTimer) clearTimeout(hallBusyTimer);
  hallBusyTimer = setTimeout(endHallBusy, HALL_BUSY_MS);
  if (d.isTabActive("hall")) renderSectHallTab();
}

function hallUiState(): HallUiState {
  return {
    view: sectHall?.view ?? null,
    receivedAt: sectHall?.at ?? 0,
    nowClient: Date.now(),
    down: d.callbacks()?.isSectDown?.() ?? false,
    busy: hallBusy,
    groupOpen: hallGroupOpen,
    buy:
      hallBuyOpen && hallBuyStepper ? { itemId: hallBuyOpen, stepperEl: hallBuyStepper.el } : null,
  };
}

/** Hàng cửa hàng tông đang mở khung mua nhiều (theo ảnh chụp mới nhất), hoặc `null` nếu hàng không còn / đã khoá / hết lượt. */
function hallBuyRow() {
  const v = sectHall?.view;
  if (!v || !hallBuyOpen) return null;
  const row = hallShopRows(v, { down: d.callbacks()?.isSectDown?.() ?? false }).find(
    (r) => r.itemId === hallBuyOpen,
  );
  return row && row.maxBuy >= 1 ? row : null;
}

function closeHallBuy() {
  hallBuyOpen = null;
  if (d.isTabActive("hall")) renderSectHallTab();
}

/** Mở / gấp khung "mua nhiều" của một hàng: một ô số lượng dùng chung, đặt lại về 1 mỗi lần mở sang hàng khác. */
function toggleHallBuy(itemId: string) {
  if (hallBuyOpen === itemId) return closeHallBuy();
  hallBuyOpen = itemId;
  const row = hallBuyRow();
  if (!row) {
    hallBuyOpen = null;
    return;
  }
  if (!hallBuyStepper) {
    hallBuyStepper = createQtyStepper({
      label: "Số lượng đổi ở cửa hàng tông môn",
      max: row.maxBuy,
      initial: 1,
      ids: { input: "sect-shop-qty" },
      preview: (q) => {
        const r = hallBuyRow();
        return r ? shopBuyPreviewText(q, r.cost, sectHall?.view?.me.contrib ?? 0) : "";
      },
      onConfirm: () => runHallBuy(),
      onCancel: () => closeHallBuy(),
    });
  }
  hallBuyStepper.setMax(row.maxBuy);
  hallBuyStepper.setQty(1);
  renderSectHallTab();
  hallBuyStepper.focus();
}

/** Xác nhận khung mua nhiều: đọc lại chữ trong ô (không tin số cũ), rồi gửi MỘT tin với số lượng đó (máy chủ vẫn kiểm lại tất cả). */
function runHallBuy() {
  const row = hallBuyRow();
  if (!row) return closeHallBuy();
  const qty = hallBuyStepper?.read() ?? null;
  if (qty === null) {
    d.toast({ text: "Nhập số lượng từ 1 trở lên.", tone: "bad" });
    return;
  }
  beginHallBusy(`shop:${row.itemId}`);
  d.callbacks()?.onSectShopBuy?.(row.itemId, qty);
  hallBuyOpen = null; // đóng khung ngay; ảnh chụp mới về thì vẽ lại số lượt còn
  if (d.isTabActive("hall")) renderSectHallTab();
}

/**
 * Vẽ lại tab Nội vụ nhưng GIỮ focus và vùng chọn của ô số lượng mua nhiều: `renderHall` thay cả cây DOM nên phần tử ô bị gỡ ra rồi gắn lại, mà gỡ phần tử đang focus thì
 * mất focus (người chơi đang gõ dở sẽ bị ngắt mỗi khi ảnh chụp Nội vụ mới về).
 */
function renderSectHallTab() {
  const input = hallBuyOpen
    ? (document.getElementById("sect-shop-qty") as HTMLInputElement | null)
    : null;
  const keep = input !== null && document.activeElement === input;
  const from = keep ? input.selectionStart : null;
  const to = keep ? input.selectionEnd : null;
  renderSectHallTabImpl();
  if (keep && hallBuyOpen && input.isConnected) {
    input.focus();
    if (from !== null && to !== null) input.setSelectionRange(from, to);
  }
}

function renderSectHallTabImpl() {
  // khung mua nhiều: giới hạn theo ảnh chụp MỚI (cống hiến / lượt còn đổi); hàng khoá hoặc hết thì đóng khung
  if (hallBuyOpen) {
    const row = hallBuyRow();
    if (!row) hallBuyOpen = null;
    else hallBuyStepper?.setMax(row.maxBuy);
  }
  renderHall($("sect-tab-hall"), hallUiState(), {
    onAccept: (id) => {
      beginHallBusy(`quest:${id}`);
      d.callbacks()?.onSectQuestAccept?.(id);
    },
    onTurnIn: (id) => {
      beginHallBusy(`quest:${id}`);
      d.callbacks()?.onSectQuestTurnIn?.(id);
    },
    onBuy: (itemId) => {
      beginHallBusy(`shop:${itemId}`);
      d.callbacks()?.onSectShopBuy?.(itemId);
    },
    onBuyMore: (itemId) => toggleHallBuy(itemId),
    onBuyConfirm: () => runHallBuy(),
    onBuyCancel: () => closeHallBuy(),
    onGroupToggle: (key, open, defaultOpen) => {
      // chỉ nhớ lựa chọn KHÁC mặc định (mặc định đổi theo cấp tông thì nhóm theo mặc định mới)
      if (open === defaultOpen) hallGroupOpen.delete(key);
      else hallGroupOpen.set(key, open);
    },
  });
}

/** Hẹn / bỏ hẹn giờ nền xin ảnh chụp Nội vụ mới khi qua mốc đặt lại (mỗi mốc MỘT lần, chung `hallRefreshedFor` với đồng hồ của tab nên không xin đôi). */
function scheduleHallRefresh() {
  if (hallResetTimer !== null) clearTimeout(hallResetTimer);
  hallResetTimer = null;
  if (!sectHall || !d.sect()) return;
  const view = sectHall.view;
  hallResetTimer = setTimeout(
    () => {
      hallResetTimer = null;
      if (!d.sect() || sectHall?.view.resetAt !== view.resetAt) return;
      if (hallRefreshedFor === view.resetAt) return;
      hallRefreshedFor = view.resetAt;
      d.callbacks()?.onSectHallGet?.();
    },
    hallRefreshDelayMs(view, Date.now() - sectHall.at),
  );
}

/** Đồng hồ tab Nội vụ: chạy khi tab đang xem; qua mốc đặt lại thì xin ảnh chụp mới (một lần cho mỗi mốc). */
function syncHallClock() {
  // `wired`: `ui.ts` có thể gọi hàm này khi chunk đã nạp (do bảng khác) mà `init` của module chưa chạy lần nào: chưa có deps nghĩa là chưa có tab nào để chạy đồng hồ
  const want = wired && d.isTabActive("hall") && d.sect() !== null;
  if (!want) {
    if (hallClock !== null) clearInterval(hallClock);
    hallClock = null;
    return;
  }
  if (hallClock !== null) return;
  hallClock = setInterval(() => {
    const view = sectHall?.view;
    if (!view) return;
    if (
      updateHallCountdown($("sect-tab-hall"), hallUiState()) &&
      hallRefreshedFor !== view.resetAt
    ) {
      hallRefreshedFor = view.resetAt;
      d.callbacks()?.onSectHallGet?.();
    }
  }, 1000);
}

// ---------- API cho `ui.ts` ----------

/** Dựng lưới và ô số lượng của tab Kho đồ, gắn nút Góp / Rút và biểu mẫu hạn mức. Chạy MỘT lần (gọi lại chỉ cập nhật `deps`). */
export function init(deps: SectTabsDeps): void {
  d = deps;
  if (wired) return;
  wired = true;
  buildSectVaultGrids();
  // Ô nhập SỐ LƯỢNG dùng chung (mục 47): gõ số, − / +, ×10 / ×100, Tối đa, giữ nút tăng nhanh dần, Enter xác nhận
  vaultStepper = createQtyStepper({
    label: "Số lượng góp hoặc rút",
    max: 1,
    ids: { input: "sect-vault-qty", minus: "sect-vault-minus", plus: "sect-vault-plus" },
    preview: (q) =>
      `${vaultSel?.from === "vault" ? "Rút" : "Góp"} ${q.toLocaleString("vi-VN")} trong tối đa ${vaultSelMax().toLocaleString("vi-VN")}.`,
    onChange: (q) => {
      if (q !== null) vaultQty = q;
      if (!vaultRendering && d.isTabActive("vault")) renderSectVaultTab();
    },
    onConfirm: () => runVaultAction(),
  });
  $("sect-vault-qty-box").append(vaultStepper.el);
  // Nút Góp / Rút dùng `click` (KHÔNG `bindTap`/pointerdown): hộp xác nhận đóng ở `pointerdown` của nút "Góp"/"Rút"/"Giữ lại" nằm ĐÚNG chỗ nút này, nên `click` ma sau khi nhả ngón
  // sẽ rơi xuống đây và mở lại hộp; chỉ chặn click của chuột / chạm (`detail > 0`) trong cửa sổ chống click ma, Enter / Space bằng bàn phím (`detail` = 0) vẫn bấm được ngay.
  $("sect-vault-act").addEventListener("click", (e) => {
    e.preventDefault();
    if (d.ghostClick(e)) return;
    runVaultAction();
  });
  $("sect-vault-policy").addEventListener("submit", (e) => {
    e.preventDefault();
    const sel = $("sect-vault-policy-sel") as HTMLSelectElement;
    d.callbacks()?.onSectVaultPolicy?.(Number(sel.value));
  });
}

/** Vẽ tab Kho đồ (bảng đang mở ở tab này). */
export function renderVault(): void {
  renderSectVaultTab();
}

/** Vẽ tab Nội vụ (bảng đang mở ở tab này); khởi động đồng hồ đếm ngược của tab. */
export function renderHallTab(): void {
  syncHallClock();
  renderSectHallTab();
}

export { syncHallClock };

/** Có toast từ máy chủ tới: coi là lời đáp (từ chối / báo) cho thao tác Kho đồ hoặc Nội vụ đang chờ, mở khoá nút. */
export function endBusy(): void {
  if (vaultBusy) endVaultBusy();
  if (hallBusy.size) endHallBusy();
}

/** Ảnh chụp "Nội vụ" mới (thô, từ tin `sectHall`): làm sạch, thay bản cũ, mở khoá nút, hẹn giờ nền; `at` = giờ máy khách lúc NHẬN tin (đếm ngược theo giờ máy chủ). `null` = không còn tông môn. */
export function setHall(raw: unknown, at: number): void {
  const view = sanitizeHallView(raw);
  sectHall = view ? { view, at } : null;
  hallRefreshedFor = 0;
  scheduleHallRefresh();
  endHallBusy();
  if (d.isTabActive("hall")) renderSectHallTab();
}

/** Ảnh chụp kho đồ mới (thô, từ tin `sectVault`): làm sạch, thay bản cũ, mở khoá nút (máy chủ đã trả lời), vẽ lại nếu đang xem tab Kho đồ. */
export function setVault(raw: unknown): void {
  sectVault = sanitizeVaultView(raw);
  if (!sectVault) {
    vaultSel = null;
    resetVaultQty();
  }
  if (vaultBusyTimer) clearTimeout(vaultBusyTimer);
  vaultBusyTimer = null;
  vaultBusy = false;
  if (d.isTabActive("vault")) renderSectVaultTab();
}

/** Không còn tông môn (bị trục xuất / giải tán / rời): bỏ kho đồ, Nội vụ, lựa chọn đang dở và hẹn giờ nền. */
export function onSectGone(): void {
  sectVault = null;
  vaultSel = null;
  resetVaultQty();
  endVaultBusy();
  sectHall = null;
  hallGroupOpen.clear();
  hallBuyOpen = null;
  scheduleHallRefresh(); // bỏ hẹn giờ: không còn tông môn thì không xin gì
  endHallBusy();
}

/** Ảnh chụp "Nội vụ" hiện tại (đã làm sạch) hoặc `null`. */
export function hallView() {
  return sectHall?.view ?? null;
}

/** Ảnh chụp kho đồ hiện tại (đã làm sạch) hoặc `null`. */
export function vaultView(): SectVaultView | null {
  return sectVault;
}

/** Cảnh báo thêm trong hộp xác nhận RỜI tông môn (mất cống hiến, nhiệm vụ đang dở...), rỗng nếu không có. */
export function leaveWarning(): string {
  return hallLeaveWarning(sectHall?.view ?? null);
}

/** Dòng xem trước của ô nhập Linh thạch góp vào quỹ (cần cống hiến / hạn mức ở ảnh chụp Nội vụ). */
export function depositPreview(q: number, coin: number): string {
  return depositPreviewText(q, coin, sectHall?.view?.me ?? null);
}
