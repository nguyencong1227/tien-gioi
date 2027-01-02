/**
 * Cửa hàng NPC + Lò Rèn / Lò Đan / Bàn Phù (#32, #100, #514), NẠP LƯỜI (#1702 P2, #2383 ứng viên 2; xem `panels-loader.ts`): chỉ cần khi người chơi nói chuyện với NPC bán hàng / thợ,
 * nên không nằm trong gói khởi động (kéo `forge-fee.ts`, `shop-qty.ts`, `shop-filter.ts` ra khỏi `index-*.js`; `craft-ui.ts` VẪN ở gói khởi động vì `dialog-opt.ts` dùng nó; móc `?debug=1` `__craftData` / `__catalog` của `main.ts` đọc `RECIPES` / `SHOPS` qua `export` cuối tệp này (#2516; trước đó qua `debug-samples`, #2488); `recipes.ts` đã rời `index-*.js` nhờ `shared/` khai `sideEffects: false`, đo ở `docs/BAO_CAO_SHARED_JS_23_12.md`). Chunk `ui-panels-*.js` được tải SẴN lúc rảnh nên lần mở đầu thường không chờ.
 *
 * `ui.ts` giữ cờ ý định mở (`shopModalOpen`, `forgeModalOpen`), ví, túi đồ, `lastForgedItemId` và vỏ mỏng `toggleShopModal` / `toggleForgeModal` (hiện / ẩn hộp, `modalStack`, trả focus);
 * phần VẼ danh sách, ô số lượng, bộ lọc và trạng thái riêng của cửa hàng (NPC đang mở, tab Mua / Bán, chuỗi tìm, số lượng nhớ) ở đây. Module này chỉ import module LÁ (không import `ui.ts`);
 * thứ cần từ `ui.ts` nhận qua `ShopForgeDeps` lúc `init` (gọi trước MỌI lời gọi, chỉ gắn ô tìm MỘT lần).
 *
 * Luật thật nằm ở máy chủ (giá, phí, trần số lượng, kiểm túi): client chỉ dựng ý định bằng CHÍNH các hàm dùng chung (`buyPrice`, `sellPlan`...) rồi gửi `onCraft` / `onBuy` / `onSell`.
 */
import { type ConfirmSpec, sellPlan, sellStillValid } from "../act-confirm";
import { sound } from "../audio";
import { craftButtonText, craftFeeHint, craftSubtitle, craftTitle } from "../craft-ui";
import { describeEquipStats } from "../equip-panel";
import { canAffordFee, feeChipText, recipeFee } from "../forge-fee";
import { setGdText } from "../gd-icon";
import "../cua-hang-luoi.css";
import { withFocusKept } from "../panel-nav";
import { createQtyStepper, type QtyStepper } from "../qty-stepper";
import { recipeKeepOf } from "../recipe-keep";
import { applyRarityText, rarityStyle } from "../rarity";
import {
  SHOP_FILTER_MIN,
  cleanShopQuery,
  filterShopIds,
  shopFilterActive,
  shopFilterSummary,
} from "../shop-filter";
import { buyQtyMax, sellQtyMax } from "../shop-qty";
import {
  type Inventory,
  type ItemDef,
  CURRENCY_NAME,
  EQUIP_SLOT_NAMES,
  ITEM_BY_ID,
  NPC_BY_ID,
  RECIPES,
  SHOP_BY_NPC,
  canEquip,
  countItem,
  realmLabel,
  sellPrice,
} from "@tien-gioi/shared";
import { dongPhuRecipeHidden } from "../dong-phu-ui";
import { tranRecipeHidden } from "../tran-phap-state";
import { shopEntries } from "../the-cuc-state";
import { $ } from "../ui-util";

/** Các hàm gọi lên máy chủ mà cửa hàng / lò rèn dùng (tập con của `UiCallbacks`). */
export interface ShopForgeCallbacks {
  onCraft: (recipeId: string) => void;
  onBuy?: (npcId: string, itemId: string, qty: number) => void;
  onSell?: (npcId: string, slot: number, qty: number) => void;
}

/** Thứ module cần từ `ui.ts`: đọc lúc dùng nên luôn thấy trạng thái mới nhất. */
export interface ShopForgeDeps {
  invSlots: () => Inventory;
  /** Linh thạch đang có (`WalletMsg.coin`). */
  coin: () => number;
  realm: () => number;
  tier: () => number;
  /** Món vừa rèn xong (chớp sáng thẻ 900 ms), `null` nếu không có. */
  lastForgedItemId: () => string | null;
  callbacks: () => ShopForgeCallbacks | null;
  toast: (m: { text: string; tone?: "good" | "bad" | "info" }) => void;
  /** Hộp xác nhận dùng chung của `ui.ts` (`askActConfirm`). */
  askActConfirm: (spec: ConfirmSpec, onOk: () => void, opener: HTMLElement | null) => void;
  /** Chặn click ma sau khi hộp xác nhận đóng (`ghostClick` của `ui.ts`). */
  ghostClick: (e: MouseEvent) => boolean;
  /** Vẽ biểu tượng món vào ô (`applyItemVisual` của `ui.ts`). */
  applyItemVisual: (el: HTMLElement, def: ItemDef | undefined) => void;
  /** Hộp xác nhận vừa mở do nút Bán ở cửa hàng: cửa hàng đóng thì hộp đóng theo (`actConfirmFromShop` của `ui.ts`). */
  markConfirmFromShop: () => void;
  /** Mở tấm "Bán đồ thừa" (chunk lười `menu-moi-dao-the`, #3883) cho cửa hàng của NPC `npcId`. */
  openSurplus: (npcId: string, recipeKeep: (itemId: string) => number) => void;
}

/** Mức nguyên liệu giữ lại cho "Bán đồ thừa" (tính từ `RECIPES` ở chunk này, không để chunk kia import lại `RECIPES`). */
const recipeKeep = recipeKeepOf(RECIPES);
let deps: ShopForgeDeps | null = null;
let wired = false;
function d(): ShopForgeDeps {
  if (!deps) throw new Error("shop-forge-modal: chưa init");
  return deps;
}
const coin = () => d().coin();

/** NPC thợ đang mở Lò Rèn / Lò Đan / Bàn Phù. */
let forgeNpcId = "tho_ren";

// ---------- Giao diện rèn đồ ở Thợ rèn (#32) ----------

function renderForgeModal() {
  withFocusKept($("forge-modal"), renderForgeModalImpl);
}

function renderForgeModalImpl() {
  const npc = NPC_BY_ID[forgeNpcId];
  // Tiêu đề, dòng phụ và nút theo TRẠM của NPC (#514): Lò Rèn / Lò Đan / Bàn Phù, chữ từ `CRAFT_STATIONS` (shared); NPC cũ không có `station` = Lò Rèn
  $("forge-title").textContent = craftTitle(npc);
  $("forge-sub").textContent = craftSubtitle(npc);
  const list = $("forge-list");
  list.replaceChildren();

  const recipes = RECIPES.filter(
    (r) =>
      r.npcId === forgeNpcId &&
      !dongPhuRecipeHidden(r.inputs) &&
      !tranRecipeHidden(r.output.itemId),
  );
  for (const rec of recipes) {
    const outDef = ITEM_BY_ID[rec.output.itemId];
    if (!outDef) continue;

    const card = document.createElement("div");
    card.className = `forge-card${d().lastForgedItemId() === outDef.id ? " forged-flash" : ""}`;

    const top = document.createElement("div");
    top.className = "forge-top";

    const info = document.createElement("div");
    info.className = "forge-item-info";

    const icon = document.createElement("i");
    icon.className = "slot-icon";
    d().applyItemVisual(icon, outDef);

    const titleCol = document.createElement("div");
    titleCol.className = "forge-title-col";

    const nameEl = document.createElement("b");
    nameEl.textContent = outDef.name;
    applyRarityText(nameEl, outDef.rarity);

    const statLine = document.createElement("small");
    if (outDef.equip) {
      const slotName = EQUIP_SLOT_NAMES[outDef.equip.slot];
      const statsStr = describeEquipStats(outDef.equip.stats, outDef.equip.treasure);
      const reqStr = realmLabel(outDef.equip.reqRealm, outDef.equip.reqTier);
      const okRealm = canEquip(outDef.id, d().realm(), d().tier());
      statLine.textContent = `${slotName} · ${statsStr} · `;
      const reqSpan = document.createElement("span");
      reqSpan.className = okRealm ? "req-ok" : "req-warn";
      reqSpan.textContent = okRealm ? `Đủ cảnh giới (${reqStr})` : `Cần ${reqStr} mới mặc được`;
      statLine.append(reqSpan);
    } else {
      statLine.textContent = outDef.desc;
    }

    titleCol.append(nameEl, statLine);
    info.append(icon, titleCol);

    let canCraft = true;
    const matsRow = document.createElement("div");
    matsRow.className = "forge-mats";

    for (const inp of rec.inputs) {
      const matDef = ITEM_BY_ID[inp.itemId];
      const have = countItem(d().invSlots(), inp.itemId);
      const enough = have >= inp.qty;
      if (!enough) canCraft = false;

      const chip = document.createElement("span");
      chip.className = `forge-mat ${enough ? "ok" : "missing"}`;
      chip.textContent = `${matDef?.name ?? inp.itemId} ${have}/${inp.qty}`;
      matsRow.append(chip);
    }

    // Phí Linh thạch (M6): chip "Linh thạch có/cần" như nguyên liệu; thiếu tiền thì nút Rèn tắt (server cũng từ chối)
    const fee = recipeFee(rec.coin);
    if (fee > 0) {
      const enoughCoin = canAffordFee(fee, coin());
      if (!enoughCoin) canCraft = false;
      const feeChip = document.createElement("span");
      feeChip.className = `forge-mat forge-fee ${enoughCoin ? "ok" : "missing"}`;
      feeChip.textContent = feeChipText(fee, coin());
      feeChip.title = `Phí rèn: ${fee.toLocaleString("vi-VN")} ${CURRENCY_NAME}`;
      matsRow.append(feeChip);
    }

    const forgeBtn = document.createElement("button");
    forgeBtn.type = "button";
    forgeBtn.className = "forge-btn";
    forgeBtn.disabled = !canCraft;
    forgeBtn.textContent = craftButtonText(npc);
    if (fee > 0)
      forgeBtn.title = craftFeeHint(npc, `${fee.toLocaleString("vi-VN")} ${CURRENCY_NAME}`);
    forgeBtn.addEventListener("click", (e) => {
      e.preventDefault();
      if (!canCraft) return;
      d().callbacks()?.onCraft(rec.id);
    });

    top.append(info, forgeBtn);
    card.append(top, matsRow);
    list.append(card);
  }
}

let shopNpcId = "duoc_su";
let shopTab: "buy" | "sell" = "buy";
/** Chuỗi tìm ở tab Mua (rà giao diện 25/11: cửa hàng 22 món); trống = không lọc. Về trống mỗi lần mở cửa hàng. */
let shopQuery = "";
const shopBuyQuantities: Record<string, number> = {};
/** Món đang chọn ở tab Mua (id món); `null` = chưa chọn, vẽ lại thì lấy món đầu. Về `null` mỗi lần mở cửa hàng. */
let buySel: string | null = null;
/** Ô đang chọn ở tab Bán (`ô:món`, cùng khoá với `shopSellQuantities`); `null` = vẽ lại thì lấy món bán được đầu tiên. Về `null` mỗi lần mở cửa hàng. */
let sellSel: string | null = null;
/** Số lượng định bán theo `ô:món` (không chỉ theo ô: ô đổi sang món khác thì không thừa kế số lượng của món cũ) */
const shopSellQuantities: Record<string, number> = {};

/**
 * Ô SỐ LƯỢNG của một thẻ cửa hàng NPC (mục 47): ô gõ số dùng chung (− / +, ×10 / ×100, Tối đa, giữ nút tăng nhanh dần, Enter xác nhận).
 * Cả danh sách vẽ lại khi ví / túi đổi nên số chọn nhớ trong `store[key]` (chỉ ghi số HỢP LỆ: đang gõ dở / ô trống thì giữ số cũ); vẽ lại xong, ô dựng lại từ số đó.
 * Đổi số chỉ cập nhật nút Mua / Bán tại chỗ (`onQty`), KHÔNG vẽ lại cả danh sách: vẽ lại sẽ làm mất con trỏ đang gõ. `nav` giữ `data-nav` cho điều hướng bằng mũi tên và
 * `withFocusKept`; `onConfirm` = Enter trong ô (gọi nút Mua / Bán của chính thẻ).
 */
function createShopQty(args: {
  idKey: string;
  nav: string;
  store: Record<string, number>;
  key: string;
  max: number;
  label: string;
  preview: (q: number) => string;
  onQty: () => void;
  onConfirm: () => void;
}): QtyStepper {
  const max = Math.max(1, Math.floor(args.max));
  // `createQtyStepper` báo `onChange` ngay lúc dựng (số khởi đầu): chỉ chuyển tiếp cho nơi dùng SAU khi dựng xong (nơi dùng còn chưa có ô để đọc)
  let ready = false;
  const stepper = createQtyStepper({
    label: args.label,
    max,
    initial: Math.min(max, Math.max(1, args.store[args.key] ?? 1)),
    ids: { input: `shop-qty-${args.idKey}` },
    preview: args.preview,
    onChange: (q) => {
      if (q !== null) args.store[args.key] = q;
      if (ready) args.onQty();
    },
    onConfirm: args.onConfirm,
  });
  ready = true;
  const q0 = stepper.getQty();
  if (q0 !== null) args.store[args.key] = q0; // đã kẹp theo giới hạn hiện tại (ví / số đang có đổi)
  const btns = stepper.el.querySelectorAll("button"); // thứ tự của `qty-stepper`: − + ×10 ×100 Tối đa
  btns[0]!.dataset.nav = `${args.nav}:minus`;
  btns[1]!.dataset.nav = `${args.nav}:plus`;
  stepper.el.querySelector("input")!.dataset.nav = `${args.nav}:input`;
  return stepper;
}

function renderShopModal() {
  const npc = NPC_BY_ID[shopNpcId];
  $("shop-title").textContent = npc ? `Cửa Hàng · ${npc.name}` : "Cửa Hàng Lão Dược Sư";
  $("shop-coin").textContent = coin().toLocaleString("vi-VN");

  const tabBuy = $("tab-shop-buy");
  const tabSell = $("tab-shop-sell");
  const listBuy = $("shop-buy-list");
  const listSell = $("shop-sell-list");
  // NPC chỉ có quầy lễ không thu mua (máy chủ từ chối `sell`)
  tabSell.hidden = !SHOP_BY_NPC[shopNpcId];
  if (tabSell.hidden) shopTab = "buy";

  if (shopTab === "buy") {
    tabBuy.classList.add("active");
    tabSell.classList.remove("active");
    listBuy.hidden = false;
    listSell.hidden = true;
    renderShopBuy();
  } else {
    tabBuy.classList.remove("active");
    tabSell.classList.add("active");
    listBuy.hidden = true;
    listSell.hidden = false;
    $("shop-filter").hidden = true;
    $("shop-nomatch").hidden = true;
    renderShopSell();
  }
  $("shop-surplus-bar").hidden = shopTab !== "sell";
}

/** Thanh tìm món (không đụng danh sách, để ô tìm giữ nguyên con trỏ khi gõ): hiện / ẩn, dòng đếm "Hiện X / Y món", nút Bỏ lọc, dòng "không khớp". */
function renderShopFilterBar(show: boolean, shown: number, total: number) {
  const active = show && shopFilterActive(shopQuery);
  $("shop-filter").hidden = !show;
  $("shop-count").textContent = shopFilterSummary(shown, total, active);
  $("shop-filter-clear").hidden = !active;
  $("shop-nomatch").hidden = !(show && total > 0 && shown === 0);
}

/** Nối ô tìm món (một lần lúc dựng giao diện). Chuỗi gõ vào đi qua `cleanShopQuery` trước khi dùng. */
function bindShopFilter() {
  const input = document.getElementById("shop-q") as HTMLInputElement | null;
  if (!input) return;
  input.addEventListener("input", () => {
    shopQuery = cleanShopQuery(input.value);
    renderShopBuy();
  });
  input.addEventListener("keydown", (e) => {
    // Esc trong ô tìm: có chữ thì xoá chữ (không đóng bảng); hết chữ thì bỏ focus để Esc đóng bảng như thường (như ô tìm chiêu)
    if (e.key !== "Escape") return;
    if (shopQuery !== "") {
      e.preventDefault();
      e.stopPropagation();
      input.value = "";
      shopQuery = "";
      renderShopBuy();
    } else {
      input.blur();
    }
  });
  document.getElementById("shop-filter-clear")?.addEventListener("click", () => {
    shopQuery = "";
    input.value = "";
    renderShopBuy();
    input.focus();
  });
}

/** Thẻ CHI TIẾT của món đang chọn ở tab Mua: hình, tên, giá, mô tả, ô số lượng và nút Mua (#3883: chọn ô trong lưới rồi bấm Mua). */
function buildBuyCard(
  itemId: string,
  def: ItemDef,
  unitPrice: number,
  limit: number | undefined,
): HTMLElement {
  // giới hạn = trần một lần của máy chủ, kẹp theo ví (tối thiểu 1: ví không đủ cả một cái thì nút Mua báo "Thiếu N")
  const maxBuyQty = Math.min(buyQtyMax(coin(), unitPrice), limit ?? Infinity);

  const card = document.createElement("div");
  card.className = "shop-card";

  // Cột trái: Icon + Thông tin
  const left = document.createElement("div");
  left.className = "shop-card-left";

  const icon = document.createElement("i");
  icon.className = "slot-icon";
  d().applyItemVisual(icon, def);

  const info = document.createElement("div");
  info.className = "shop-item-info";

  const nameRow = document.createElement("div");
  nameRow.className = "shop-item-name-row";

  const name = document.createElement("b");
  name.className = "shop-item-name";
  name.textContent = def.name;
  applyRarityText(name, def.rarity);

  const priceTag = document.createElement("span");
  priceTag.className = "shop-price-tag";
  setGdText(priceTag, `${unitPrice} 💎 / cái`, "linh-thach");

  nameRow.append(name, priceTag);

  const desc = document.createElement("div");
  desc.className = "shop-item-desc";
  desc.textContent = limit ? `Món lễ, tối đa ${limit} mỗi người. ${def.desc}` : def.desc;

  info.append(nameRow, desc);
  left.append(icon, info);

  // Cột phải: ô số lượng + nút mua
  const right = document.createElement("div");
  right.className = "shop-card-right";

  const buyBtn = document.createElement("button");
  buyBtn.type = "button";
  buyBtn.className = "shop-act-btn buy";
  const buyBtnText = document.createElement("span");
  buyBtn.append(buyBtnText);

  const qtyStepper = createShopQty({
    idKey: `mua-${itemId}`,
    nav: `buy:${itemId}`,
    store: shopBuyQuantities,
    key: itemId,
    max: maxBuyQty,
    label: `Số lượng ${def.name} muốn mua`,
    preview: (q) =>
      `Tổng ${(unitPrice * q).toLocaleString("vi-VN")} 💎, ví còn ${Math.max(0, coin() - unitPrice * q).toLocaleString("vi-VN")}.`,
    onQty: () => refreshBuyBtn(),
    onConfirm: () => buyBtn.click(),
  });
  /** Nút Mua theo số đang chọn: ô đang trống / sai thì mờ ("Nhập số lượng"), ví không đủ thì mờ kèm "Thiếu N 💎" */
  const refreshBuyBtn = () => {
    const q = qtyStepper.getQty();
    if (q === null) {
      buyBtn.disabled = true;
      buyBtnText.textContent = "Nhập số lượng";
      return;
    }
    const total = unitPrice * q;
    const canAfford = coin() >= total;
    buyBtn.disabled = !canAfford;
    setGdText(
      buyBtnText,
      canAfford ? `Mua (${total} 💎)` : `Thiếu ${total - coin()} 💎`,
      "linh-thach",
    );
  };
  refreshBuyBtn();

  buyBtn.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    // đọc lại chữ ĐANG có trong ô (không tin số cũ); trống / sai thì không mua, đưa focus về ô
    const qty = qtyStepper.read();
    if (qty === null) {
      d().toast({ text: "Nhập số lượng từ 1 trở lên.", tone: "bad" });
      qtyStepper.focus();
      return;
    }
    if (coin() < unitPrice * qty) return;
    sound.pickup();
    d().callbacks()?.onBuy?.(shopNpcId, itemId, qty);
  });

  right.append(qtyStepper.el, buyBtn);
  card.append(left, right);
  return card;
}

/** Một ô của lưới cửa hàng: hình món (khung phẩm), giá nhỏ bên dưới; bấm là CHỌN (nút chung `aria-pressed`, `data-nav` giữ focus khi vẽ lại). */
function buildTile(a: {
  key: string;
  def: ItemDef;
  selected: boolean;
  price: string;
  aria: string;
  dim?: boolean;
  count?: number;
  onPick: () => void;
}): HTMLButtonElement {
  const b = document.createElement("button");
  b.type = "button";
  b.className = `shop-tile${a.selected ? " chon" : ""}${a.dim ? " dim" : ""}`;
  b.dataset.nav = `tile:${a.key}`;
  b.dataset.item = a.def.id;
  b.setAttribute("aria-pressed", a.selected ? "true" : "false");
  b.setAttribute("aria-label", a.aria);
  const icon = document.createElement("i");
  icon.className = "slot-icon";
  d().applyItemVisual(icon, a.def);
  const price = document.createElement("small");
  price.className = "shop-tile-price";
  price.textContent = a.price;
  b.append(icon, price);
  if (a.count !== undefined && a.count > 1) {
    const n = document.createElement("span");
    n.className = "shop-tile-n";
    n.textContent = `×${a.count}`;
    b.append(n);
  }
  b.addEventListener("click", (e) => {
    e.preventDefault();
    a.onPick();
  });
  return b;
}

function renderShopBuy() {
  withFocusKept($("shop-modal"), renderShopBuyImpl);
}

function renderShopBuyImpl() {
  const list = $("shop-buy-list");
  list.replaceChildren();

  const entries = new Map(shopEntries(shopNpcId).map((e) => [e.itemId, e]));
  const ids = [...entries.keys()];
  if (ids.length === 0) {
    renderShopFilterBar(false, 0, 0);
    const emptyP = document.createElement("p");
    emptyP.className = "shop-empty";
    emptyP.textContent = "Cửa hàng hiện chưa có mặt hàng nào.";
    list.append(emptyP);
    return;
  }

  // ô tìm chỉ hiện khi cửa hàng bán nhiều món (rà giao diện 25/11); dưới ngưỡng thì luôn hiện đủ, bất kể chuỗi tìm cũ
  const showBar = ids.length >= SHOP_FILTER_MIN;
  const shownIds = showBar ? filterShopIds(ids, shopQuery, (id) => ITEM_BY_ID[id]) : ids;
  renderShopFilterBar(showBar, shownIds.length, ids.length);

  // ô chọn: giữ món đang chọn nếu còn hiện, không thì món đầu tiên (lưới ô + MỘT thẻ chi tiết, #3883)
  if (buySel === null || !shownIds.includes(buySel))
    buySel = shownIds.find((id) => ITEM_BY_ID[id]) ?? null;
  const grid = document.createElement("div");
  grid.className = "shop-grid";
  grid.setAttribute("role", "group");
  grid.setAttribute("aria-label", "Món cửa hàng đang bán");
  for (const itemId of shownIds) {
    const def = ITEM_BY_ID[itemId];
    if (!def) continue;
    const { price: unitPrice } = entries.get(itemId)!;
    grid.append(
      buildTile({
        key: itemId,
        def,
        selected: itemId === buySel,
        dim: coin() < unitPrice,
        price: `${unitPrice.toLocaleString("vi-VN")} 💎`,
        aria: `${def.name}, giá ${unitPrice} linh thạch`,
        onPick: () => {
          buySel = itemId;
          renderShopBuy();
        },
      }),
    );
  }
  const detail = document.createElement("div");
  detail.className = "shop-detail";
  const cur = buySel ? ITEM_BY_ID[buySel] : undefined;
  if (buySel && cur) {
    const { price, limit } = entries.get(buySel)!;
    detail.append(buildBuyCard(buySel, cur, price, limit));
  }
  list.append(grid, detail);
}

/** Thẻ CHI TIẾT của ô túi đang chọn ở tab Bán: hình, tên ×số lượng, giá thu mua, ô số lượng và nút Bán (hoặc "Đồ khóa"). */
function buildSellCard(
  i: number,
  slot: { itemId: string; qty: number },
  def: ItemDef,
): HTMLElement {
  const unitPrice = sellPrice(slot.itemId);
  const canSell = unitPrice > 0;
  // trần một lần của máy chủ (`SHOP_MAX_QTY`): ngăn xếp lớn hơn thì bán từng đợt
  const maxQty = sellQtyMax(slot.qty);
  const sellKey = `${i}:${slot.itemId}`;

  const card = document.createElement("div");
  card.className = `shop-card${canSell ? "" : " unsellable"}`;

  // Cột trái: Icon + Thông tin
  const left = document.createElement("div");
  left.className = "shop-card-left";

  const icon = document.createElement("i");
  icon.className = "slot-icon";
  d().applyItemVisual(icon, def);

  const info = document.createElement("div");
  info.className = "shop-item-info";

  const nameRow = document.createElement("div");
  nameRow.className = "shop-item-name-row";

  const name = document.createElement("b");
  name.className = "shop-item-name";
  name.textContent = `${def.name} ×${slot.qty}`;
  applyRarityText(name, def.rarity);

  const priceTag = document.createElement("span");
  priceTag.className = "shop-price-tag";
  setGdText(priceTag, canSell ? `Thu mua: ${unitPrice} 💎 / cái` : "Không thể bán", "linh-thach");

  nameRow.append(name, priceTag);

  const desc = document.createElement("div");
  desc.className = "shop-item-desc";
  desc.textContent = canSell
    ? def.desc
    : "Vật phẩm đặc biệt hoặc đồ nhiệm vụ không thể bán cho NPC.";

  info.append(nameRow, desc);
  left.append(icon, info);

  // Cột phải: ô số lượng + nút bán
  const right = document.createElement("div");
  right.className = "shop-card-right";

  if (canSell) {
    const sellBtn = document.createElement("button");
    sellBtn.type = "button";
    sellBtn.className = "shop-act-btn sell";
    const sellBtnText = document.createElement("span");
    sellBtn.append(sellBtnText);

    const qtyStepper = createShopQty({
      idKey: `ban-${i}`,
      nav: `sell:${i}`,
      store: shopSellQuantities,
      key: sellKey,
      max: maxQty,
      label: `Số lượng ${def.name} muốn bán`,
      preview: (q) =>
        `Nhận ${(unitPrice * q).toLocaleString("vi-VN")} 💎, ví lên ${(coin() + unitPrice * q).toLocaleString("vi-VN")}.`,
      onQty: () => refreshSellBtn(),
      onConfirm: () => sellBtn.click(),
    });
    /** Nút Bán theo số đang chọn: ô đang trống / sai thì mờ ("Nhập số lượng") */
    const refreshSellBtn = () => {
      const q = qtyStepper.getQty();
      sellBtn.disabled = q === null;
      setGdText(
        sellBtnText,
        q === null ? "Nhập số lượng" : `Bán (+${unitPrice * q} 💎)`,
        "linh-thach",
      );
    };
    refreshSellBtn();

    sellBtn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      // click "ma" sau khi vừa xác nhận / giữ lại ở hộp (cảm ứng): không mở lại hộp, không bán lần nữa
      if (d().ghostClick(e)) return;
      // đọc lại chữ ĐANG có trong ô (không tin số cũ); trống / sai thì không bán, đưa focus về ô
      const qty = qtyStepper.read();
      if (qty === null) {
        d().toast({ text: "Nhập số lượng từ 1 trở lên.", tone: "bad" });
        qtyStepper.focus();
        return;
      }
      // Đồ quý / trang bị: hộp xác nhận (issue #779); đồ thường bán thẳng
      const plan = sellPlan(d().invSlots(), i, qty, unitPrice, {
        name: def.name,
        type: def.type,
        rarity: def.rarity,
        rarityName: rarityStyle(def.rarity).name,
      });
      if (!plan) {
        sound.pickup();
        d().callbacks()?.onSell?.(shopNpcId, i, qty);
        return;
      }
      const npc = shopNpcId;
      d().askActConfirm(
        plan.spec,
        () => {
          // túi có thể đổi trong lúc hộp mở (nhặt, dùng, máy chủ gửi lại): kiểm lại ĐÚNG món + số lượng, không bán món khác
          if (!sellStillValid(d().invSlots(), plan)) {
            d().toast({ text: "Túi vừa đổi, chưa bán gì. Hãy chọn lại món.", tone: "info" });
            renderShopSell();
            return;
          }
          sound.pickup();
          d().callbacks()?.onSell?.(npc, plan.index, plan.qty);
        },
        sellBtn,
      );
      d().markConfirmFromShop();
    });

    right.append(qtyStepper.el, sellBtn);
  } else {
    const lockLabel = document.createElement("span");
    lockLabel.className = "shop-lock-label";
    lockLabel.textContent = "Đồ khóa";
    right.append(lockLabel);
  }

  card.append(left, right);
  return card;
}

function renderShopSell() {
  withFocusKept($("shop-modal"), renderShopSellImpl);
}

function renderShopSellImpl() {
  const list = $("shop-sell-list");
  list.replaceChildren();

  const inv = d().invSlots();
  const rows: { i: number; slot: { itemId: string; qty: number }; def: ItemDef; unit: number }[] =
    [];
  for (let i = 0; i < inv.length; i++) {
    const slot = inv[i];
    if (!slot) continue;
    const def = ITEM_BY_ID[slot.itemId];
    if (!def) continue;
    rows.push({ i, slot, def, unit: sellPrice(slot.itemId) });
  }
  const sellableCount = rows.filter((r) => r.unit > 0).length;
  const keyOf = (r: (typeof rows)[number]) => `${r.i}:${r.slot.itemId}`;

  if (sellableCount === 0) {
    const emptyP = document.createElement("p");
    emptyP.className = "shop-empty";
    emptyP.textContent = "Túi đồ hiện không có vật phẩm nào có thể bán.";
    list.append(emptyP);
  }

  // ô chọn: giữ ô đang chọn nếu còn đúng món đó ở đúng ô, không thì món BÁN ĐƯỢC đầu tiên (rồi tới ô đầu tiên)
  if (sellSel === null || !rows.some((r) => keyOf(r) === sellSel)) {
    const first = rows.find((r) => r.unit > 0) ?? rows[0];
    sellSel = first ? keyOf(first) : null;
  }
  const grid = document.createElement("div");
  grid.className = "shop-grid";
  grid.setAttribute("role", "group");
  grid.setAttribute("aria-label", "Vật phẩm trong túi");
  for (const r of rows) {
    const key = keyOf(r);
    grid.append(
      buildTile({
        key: `b${key}`,
        def: r.def,
        selected: key === sellSel,
        dim: r.unit <= 0,
        count: r.slot.qty,
        price: r.unit > 0 ? `+${r.unit.toLocaleString("vi-VN")} 💎` : "Đồ khóa",
        aria:
          r.unit > 0
            ? `${r.def.name}, có ${r.slot.qty}, thu mua ${r.unit} linh thạch một cái`
            : `${r.def.name}, có ${r.slot.qty}, không thể bán`,
        onPick: () => {
          sellSel = key;
          renderShopSell();
        },
      }),
    );
  }
  const detail = document.createElement("div");
  detail.className = "shop-detail";
  const cur = rows.find((r) => keyOf(r) === sellSel);
  if (cur) detail.append(buildSellCard(cur.i, cur.slot, cur.def));
  list.append(grid, detail);
}

// ---------- Cửa vào cho `ui.ts` (qua `createPanelRunner`) ----------

/** Gắn deps (mỗi lần, rẻ) và nối ô tìm món MỘT lần (ô nằm sẵn trong `index.html`). */
export function init(next: ShopForgeDeps): void {
  deps = next;
  if (wired) return;
  wired = true;
  bindShopFilter();
  $("shop-surplus").addEventListener("click", () => d().openSurplus(shopNpcId, recipeKeep));
}

export function setForgeNpc(npcId: string): void {
  forgeNpcId = npcId;
}

export function renderForge(): void {
  renderForgeModal();
}

export function setShopNpc(npcId: string): void {
  shopNpcId = npcId;
}

/** Mở cửa hàng nào cũng bắt đầu không lọc (chuỗi tìm của lần trước không được giấu món của cửa hàng này). */
export function resetShopQuery(): void {
  shopQuery = "";
  buySel = null;
  sellSel = null;
  const q = document.getElementById("shop-q") as HTMLInputElement | null;
  if (q) q.value = "";
}

export function renderShop(): void {
  renderShopModal();
}

export function setShopTab(tab: "buy" | "sell"): void {
  shopTab = tab;
  renderShopModal();
}

/** Túi đổi: chỉ tab Bán phụ thuộc túi, tab Mua không vẽ lại. */
export function renderShopIfSell(): void {
  if (shopTab === "sell") renderShopSell();
}

/** Bảng công thức / cửa hàng THẬT cho móc gỡ lỗi của `main.ts` (`window.__craftData`, `window.__catalog`; `check-forge-shop.mjs`, `check-craft-ui.mjs`). Cùng tham chiếu mảng thật của `shared/`. */
export { RECIPES, SHOPS } from "@tien-gioi/shared";
