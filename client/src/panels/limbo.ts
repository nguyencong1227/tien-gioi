/**
 * Màn hình HOÀNG TUYỀN · Bến Vong Xuyên (M3.2, luân hồi), NẠP LƯỜI (#1702 P2 PR 3; xem `panels-loader.ts`).
 *
 * Trước đây nằm trong `ui.ts`. Module này SỞ HỮU trạng thái của màn (tin `LimboMsg` đang xem, chân linh, xuất thân / di vật / chiêu khắc đang chọn, cờ chờ máy chủ) và toàn bộ phần vẽ
 * (đá, xuất thân, di vật, bộ chọn khắc), cùng hai module chỉ màn này dùng (`rebirth-choice.ts`, `engrave.ts`) và các bảng dữ liệu luân hồi của `shared/` (xuất thân, nấc mở khoá).
 * `ui.ts` giữ phần DOM đồng bộ (đóng bảng khác, hiện lớp phủ, `in-limbo`, `modalStack`, focus) để `isLimboOpen()` và phím Esc đúng NGAY lúc gục kể cả khi chunk chưa về, rồi chuyển tin vào đây
 * qua `createPanelRunner` (đã nạp thì chạy đồng bộ, chưa thì xếp hàng đúng thứ tự: `show` -> `update` -> `hide`).
 *
 * Chỉ import module LÁ (không import `ui.ts`); thứ cần từ `ui.ts` nhận qua `LimboDeps` lúc `init`.
 */
import {
  DEFAULT_ORIGIN,
  ITEM_BY_ID,
  ORIGINS,
  ORIGIN_BUY_PREFIX,
  UNLOCKS,
  engraveSlotsOf,
  keepSlotsOf,
  levelOf,
  limboDreamOf,
  nextCost,
  realmLabel,
  type LimboMsg,
  type RebirthChoice,
  type SoulView,
} from "@tien-gioi/shared";
import { rebirthPlan, unlockPlan, unlockStillValid, type ConfirmSpec } from "../act-confirm";
import { readableOn } from "../contrast";
import { setGdText } from "../gd-icon";
import {
  ENGRAVE_CHECKED_BG,
  clampEngrave,
  effectiveEngrave,
  engraveEmptyText,
  engraveHint,
  engraveItem,
  engraveToSend,
  toggleEngrave,
} from "../engrave";
import { withFocusKept } from "../panel-nav";
import { applyRarityText } from "../rarity";
import { isRebirthRefusal, safeRebirthChoice } from "../rebirth-choice";
import { elementColor } from "../skill-bar";
import { $ } from "../ui-util";

/** Thứ module cần từ `ui.ts` (hộp xác nhận dùng chung, chặn click ma, toast). */
export interface LimboDeps {
  askActConfirm: (spec: ConfirmSpec, onOk: () => void, opener: HTMLElement | null) => void;
  ghostClick: (e: MouseEvent) => boolean;
  toast: (m: { text: string; tone?: "good" | "bad" | "info" }) => void;
}

/** Hai lời gọi lên máy chủ của màn (tập con của tham số `showLimbo`). */
export interface LimboCallbacks {
  onBuy?: (id: string) => void;
  onRebirth?: (choice: RebirthChoice) => void;
}

let d!: LimboDeps;

// ---------- Luân hồi (M3.2) ----------
let activeLimboMsg: LimboMsg | null = null;
let activeSoulView: SoulView | null = null;
let selectedOrigin = DEFAULT_ORIGIN;
let selectedRelics: string[] = [];
/** Tập chiêu khắc chân linh người chơi đã chọn; `null` = chưa đụng tới bộ chọn (hiện chiêu đã khắc, KHÔNG gửi `engrave` khi đầu thai) */
let selectedEngrave: string[] | null = null;
/** Đã bấm "đầu thai" (đang chờ máy chủ): bỏ qua lần bấm thứ hai trong lúc chờ, máy chủ cũng bỏ tin thứ hai */
let rebirthBusy = false;
let rebirthBusyTimer: ReturnType<typeof setTimeout> | null = null;
const REBIRTH_BUSY_MS = 3000;

/**
 * Dòng trạng thái ngay trên nút "Đầu thai" (lỗi gấp mục 58): hiện phần bị bỏ khỏi lựa chọn, "đang chờ", và LÝ DO khi máy chủ từ chối; ở lại tới lần bấm kế
 * (toast chỉ 3 giây nên người chơi chưa kịp đọc đã thấy "tắt luôn"). `kind` "bad" = tô đỏ.
 */
function setLimboRebirthStatus(text: string | null, kind: "info" | "bad" = "info") {
  const el = document.getElementById("limbo-rebirth-status");
  if (!el) return;
  el.hidden = text === null || text === "";
  el.textContent = text ?? "";
  el.classList.toggle("bad", kind === "bad");
}

/** Máy chủ chưa đầu thai được (toast từ chối / hết giờ chờ): mở khoá nút, ở lại Hoàng Tuyền, hiện lý do. */
function limboRebirthFailed(reason: string) {
  if (!activeLimboMsg || !rebirthBusy) return;
  rebirthBusy = false;
  if (rebirthBusyTimer) clearTimeout(rebirthBusyTimer);
  rebirthBusyTimer = null;
  document.getElementById("limbo-btn-rebirth")?.removeAttribute("aria-disabled");
  setLimboRebirthStatus(`Chưa đầu thai được: ${reason}`, "bad");
}
let limboBuyCb: ((id: string) => void) | null = null;
let limboRebirthCb: ((choice: RebirthChoice) => void) | null = null;

function renderLimboStoneList() {
  withFocusKept($("limbo-overlay"), renderLimboStoneListImpl);
}

function renderLimboStoneListImpl() {
  const container = $("limbo-stone-list");
  if (!container || !activeSoulView) return;
  container.replaceChildren();

  // 1. Duyệt các mục nâng cấp chính trong UNLOCKS
  for (const def of UNLOCKS) {
    const item = document.createElement("div");
    item.className = "stone-item";

    const info = document.createElement("div");
    info.className = "stone-item-info";

    const nameRow = document.createElement("div");
    nameRow.className = "stone-item-name";
    nameRow.textContent = def.name;

    const currentLv = levelOf(activeSoulView.unlocks, def.id);
    const maxLv = def.costs.length;

    const lvBadge = document.createElement("span");
    lvBadge.className = "stone-item-level";
    lvBadge.textContent = `Nấc ${currentLv}/${maxLv}`;
    nameRow.append(lvBadge);
    info.append(nameRow);

    const desc = document.createElement("div");
    desc.className = "stone-item-desc";
    desc.textContent = def.desc;
    info.append(desc);

    const effect = document.createElement("div");
    effect.className = "stone-item-effect";
    if (currentLv > 0) {
      effect.textContent = `Hiện tại: ${def.effects[currentLv - 1]}`;
    } else {
      effect.textContent = "Chưa mở khóa";
    }
    info.append(effect);

    item.append(info);

    // Nút mua
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "stone-buy-btn";
    btn.dataset.nav = `stone:${def.id}`;

    const cost = nextCost(activeSoulView, def.id);
    if (cost === null) {
      btn.disabled = true;
      btn.textContent = "Đã tối đa";
    } else {
      btn.textContent = `Mở · ${cost} Duyên`;
      if (activeSoulView.duyen < cost) {
        btn.disabled = true;
        btn.title = `Thiếu ${cost - activeSoulView.duyen} Duyên`;
      } else {
        btn.disabled = false;
        btn.addEventListener("click", (e) => {
          // click "ma" sau khi vừa đóng hộp xác nhận (cảm ứng: hộp đóng ở pointerdown, click rơi xuống nút bên dưới): bỏ qua
          if (d.ghostClick(e)) return;
          const duyen = activeSoulView?.duyen ?? 0;
          const plan = unlockPlan(`${def.name} nấc ${currentLv + 1}`, cost, duyen);
          if (!plan) return;
          d.askActConfirm(
            plan.spec,
            () => {
              // chân linh có thể đổi trong lúc hộp mở: kiểm lại giá + Duyên, không trừ Duyên theo lời hỏi cũ
              const now = activeSoulView ? nextCost(activeSoulView, def.id) : null;
              if (!unlockStillValid(plan, now, activeSoulView?.duyen ?? 0)) {
                d.toast({ text: "Chân linh vừa đổi, chưa mở gì. Hãy xem lại.", tone: "info" });
                renderLimboAll();
                return;
              }
              limboBuyCb?.(def.id);
            },
            btn,
          );
        });
      }
    }
    item.append(btn);
    container.append(item);
  }

  // 2. Các xuất thân mở bằng Duyên (ORIGINS khác phàm gia)
  for (const o of ORIGINS) {
    if (o.cost <= 0) continue;
    const item = document.createElement("div");
    item.className = "stone-item";

    const info = document.createElement("div");
    info.className = "stone-item-info";

    const nameRow = document.createElement("div");
    nameRow.className = "stone-item-name";
    nameRow.textContent = `Xuất thân: ${o.name}`;

    const isUnlocked = activeSoulView.origins.includes(o.id);
    const lvBadge = document.createElement("span");
    lvBadge.className = "stone-item-level";
    lvBadge.textContent = isUnlocked ? "Đã mở" : "Chưa mở";
    nameRow.append(lvBadge);
    info.append(nameRow);

    const desc = document.createElement("div");
    desc.className = "stone-item-desc";
    desc.textContent = o.desc;
    info.append(desc);

    item.append(info);

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "stone-buy-btn";
    btn.dataset.nav = `origin-buy:${o.id}`;
    if (isUnlocked) {
      btn.disabled = true;
      btn.textContent = "Đã sở hữu";
    } else {
      btn.textContent = `Mở · ${o.cost} Duyên`;
      if (activeSoulView.duyen < o.cost) {
        btn.disabled = true;
        btn.title = `Thiếu ${o.cost - activeSoulView.duyen} Duyên`;
      } else {
        btn.disabled = false;
        btn.addEventListener("click", (e) => {
          if (d.ghostClick(e)) return; // click ma sau khi đóng hộp
          const duyen = activeSoulView?.duyen ?? 0;
          const plan = unlockPlan(`xuất thân ${o.name}`, o.cost, duyen);
          if (!plan) return;
          d.askActConfirm(
            plan.spec,
            () => {
              const owned = activeSoulView?.origins.includes(o.id) ?? false;
              if (!unlockStillValid(plan, owned ? null : o.cost, activeSoulView?.duyen ?? 0)) {
                d.toast({ text: "Chân linh vừa đổi, chưa mở gì. Hãy xem lại.", tone: "info" });
                renderLimboAll();
                return;
              }
              limboBuyCb?.(`${ORIGIN_BUY_PREFIX}${o.id}`);
            },
            btn,
          );
        });
      }
    }
    item.append(btn);
    container.append(item);
  }
}

function renderLimboOrigins() {
  withFocusKept($("limbo-overlay"), renderLimboOriginsImpl);
}

function renderLimboOriginsImpl() {
  const container = $("limbo-origin-list");
  if (!container || !activeSoulView) return;
  container.replaceChildren();

  for (const o of ORIGINS) {
    const isAvailable = o.cost === 0 || activeSoulView.origins.includes(o.id);
    const card = document.createElement("div");
    card.className = `origin-card${isAvailable ? "" : " locked"}${selectedOrigin === o.id ? " selected" : ""}`;

    const nameRow = document.createElement("div");
    nameRow.className = "origin-card-name";
    nameRow.textContent = o.name;

    if (!isAvailable) {
      const lockTag = document.createElement("span");
      lockTag.className = "origin-card-cost";
      setGdText(lockTag, "🔒 Khóa", "o-khoa");
      nameRow.append(lockTag);
    }
    card.append(nameRow);

    const desc = document.createElement("div");
    desc.className = "origin-card-desc";
    desc.textContent = o.desc;
    card.append(desc);

    card.setAttribute("role", "radio");
    card.setAttribute("aria-checked", String(selectedOrigin === o.id));
    if (isAvailable) {
      // bàn phím (#463): thẻ là một ô chọn có tiêu điểm; Enter / Cách chọn, mũi tên đi giữa các thẻ (panel-nav)
      card.tabIndex = 0;
      card.dataset.nav = `origin:${o.id}`;
      card.addEventListener("click", () => {
        selectedOrigin = o.id;
        renderLimboOrigins();
      });
      card.addEventListener("keydown", (e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        if (!e.repeat) card.click();
      });
    } else {
      card.setAttribute("aria-disabled", "true");
    }

    container.append(card);
  }
}

function renderLimboRelics() {
  withFocusKept($("limbo-overlay"), renderLimboRelicsImpl);
}

function renderLimboRelicsImpl() {
  const container = $("limbo-relic-list");
  const emptyEl = $("limbo-relic-empty");
  const hintEl = $("limbo-relic-hint");
  if (!container || !activeSoulView || !activeLimboMsg) return;

  const cap = keepSlotsOf(activeSoulView.unlocks);
  if (hintEl) hintEl.textContent = `Tối đa ${cap} món (đã chọn ${selectedRelics.length}/${cap})`;

  const keepable = activeLimboMsg.keepable || [];
  if (cap === 0 || keepable.length === 0) {
    container.replaceChildren();
    if (emptyEl) {
      emptyEl.hidden = false;
      emptyEl.textContent =
        cap === 0
          ? 'Chưa mở khóa "Ký vật" ở Tam Sinh Thạch.'
          : "Không có trang bị nào để mang theo.";
    }
    return;
  }

  if (emptyEl) emptyEl.hidden = true;
  container.replaceChildren();

  keepable.forEach((itemId) => {
    const itemDef = ITEM_BY_ID[itemId];
    const itemName = itemDef?.name || itemId;
    const isChecked = selectedRelics.includes(itemId);
    const canCheck = isChecked || selectedRelics.length < cap;

    const item = document.createElement("div");
    item.className = `relic-item${isChecked ? " checked" : ""}${canCheck ? "" : " disabled"}`;

    const cb = document.createElement("input");
    cb.type = "checkbox";
    cb.checked = isChecked;
    cb.disabled = !canCheck && !isChecked;
    cb.dataset.nav = `relic:${itemId}`;
    cb.setAttribute("aria-label", itemName);
    // Cách đã bật / tắt ô tích sẵn; thêm Enter cho thống nhất với các thẻ khác (#463)
    cb.addEventListener("keydown", (e) => {
      if (e.key !== "Enter") return;
      e.preventDefault();
      if (!e.repeat) cb.click();
    });
    item.append(cb);

    const nameSpan = document.createElement("span");
    nameSpan.textContent = itemName;
    if (itemDef?.rarity) {
      applyRarityText(nameSpan, itemDef.rarity);
    }
    item.append(nameSpan);

    item.addEventListener("click", (e) => {
      e.preventDefault();
      const pos = selectedRelics.indexOf(itemId);
      if (pos >= 0) {
        selectedRelics.splice(pos, 1);
      } else if (selectedRelics.length < cap) {
        selectedRelics.push(itemId);
      }
      renderLimboRelics();
    });

    container.append(item);
  });
}

function renderLimboEngrave() {
  withFocusKept($("limbo-overlay"), renderLimboEngraveImpl);
}

/** Bộ chọn khắc chân linh: tối đa `engraveSlotsOf` chiêu từ `LimboMsg.engravable`; mặc định hiện chiêu ĐÃ khắc (chưa đụng thì không gửi gì). */
function renderLimboEngraveImpl() {
  const container = $("limbo-engrave-list");
  const emptyEl = $("limbo-engrave-empty");
  const hintEl = $("limbo-engrave-hint");
  if (!container || !activeSoulView || !activeLimboMsg) return;

  const cap = engraveSlotsOf(activeSoulView.unlocks);
  const engravable = activeLimboMsg.engravable ?? [];
  const picked = effectiveEngrave(activeSoulView.engraved, selectedEngrave, engravable, cap);
  if (hintEl) hintEl.textContent = engraveHint(cap, picked.length);

  const emptyText = engraveEmptyText(cap, engravable.length);
  container.replaceChildren();
  if (emptyEl) {
    emptyEl.hidden = emptyText === null;
    if (emptyText !== null) emptyEl.textContent = emptyText;
  }
  if (emptyText !== null) return;

  for (const id of engravable) {
    const info = engraveItem(id);
    const isChecked = picked.includes(id);
    const canCheck = isChecked || picked.length < cap;

    const item = document.createElement("div");
    item.className = `relic-item engrave-item${isChecked ? " checked" : ""}${canCheck ? "" : " disabled"}`;

    const cb = document.createElement("input");
    cb.type = "checkbox";
    cb.checked = isChecked;
    cb.disabled = !canCheck;
    cb.dataset.nav = `engrave:${id}`;
    cb.setAttribute("aria-label", info.element ? `${info.name}, hệ ${info.element}` : info.name);
    // Cách đã bật / tắt ô tích sẵn; thêm Enter cho thống nhất với các thẻ khác (#463)
    cb.addEventListener("keydown", (e) => {
      if (e.key !== "Enter") return;
      e.preventDefault();
      if (!e.repeat) cb.click();
    });
    item.append(cb);

    const nameSpan = document.createElement("span");
    nameSpan.className = "engrave-name";
    nameSpan.textContent = info.name;
    // màu theo hệ như biểu tượng ở thanh chiêu, sáng thêm tới khi đủ 4,5:1 trên nền mục đã chọn (Âm / Hỏa / Thủy / Thổ gốc chỉ 3,0-4,0; a11y, nit của A ở #550)
    nameSpan.style.color = readableOn(elementColor(info.def?.element), ENGRAVE_CHECKED_BG);
    item.append(nameSpan);
    if (info.element) {
      const tag = document.createElement("small");
      tag.className = "engrave-elem";
      tag.textContent = info.element;
      item.append(tag);
    }

    item.addEventListener("click", (e) => {
      e.preventDefault();
      if (!canCheck) return;
      selectedEngrave = toggleEngrave(picked, id, engravable, cap);
      renderLimboEngrave();
    });
    container.append(item);
  }
}

function renderLimboAll() {
  if (!activeLimboMsg || !activeSoulView) return;
  const summary = activeLimboMsg.summary;

  const sub = $("limbo-kiep-sub");
  if (sub) sub.textContent = `Kiếp thứ ${summary.kiep} khép lại`;
  // Giấc mơ bến sông (#1464): chỉ lần chết đầu (kiếp 1); kiếp sau ẩn và xoá chữ (màn dùng lại giữa các lần vào)
  const dreamEl = document.getElementById("limbo-dream");
  if (dreamEl) {
    const dream = limboDreamOf(summary.kiep); // `undefined` khi kiếp đó chưa có lời (shared/src/limbo-dream.ts)
    dreamEl.textContent = dream ?? "";
    dreamEl.hidden = dream === undefined;
  }

  const realmEl = $("limbo-sum-realm");
  if (realmEl) realmEl.textContent = realmLabel(summary.realm, summary.tier);

  const timeEl = $("limbo-sum-time");
  if (timeEl) {
    const hrs = Math.floor(summary.minutes / 60);
    const mins = summary.minutes % 60;
    timeEl.textContent = hrs > 0 ? `${hrs} giờ ${mins} phút` : `${mins} phút`;
  }

  const killsEl = $("limbo-sum-kills");
  if (killsEl) killsEl.textContent = `${summary.kills} quái · ${summary.bossKills} trùm`;

  const gainEl = $("limbo-duyen-gain");
  if (gainEl) gainEl.textContent = `+${summary.gain}`;

  const duyenEl = $("limbo-duyen-total");
  if (duyenEl) duyenEl.textContent = `${activeSoulView.duyen}`;

  renderLimboStoneList();
  renderLimboOrigins();
  renderLimboRelics();
  renderLimboEngrave();
}

// ---------- API cho `ui.ts` ----------

/** Nhận deps từ `ui.ts` (gọi trước mọi lệnh khác; gọi lại chỉ cập nhật). */
export function init(deps: LimboDeps): void {
  d = deps;
}

/** Vào màn Hoàng Tuyền với tin `msg`: đặt lại trạng thái, vẽ, gắn nút Đầu thai. Phần DOM đồng bộ (lớp phủ, `in-limbo`, `modalStack`, focus) do `ui.ts` làm TRƯỚC. */
export function show(msg: LimboMsg, callbacks?: LimboCallbacks): void {
  activeLimboMsg = msg;
  activeSoulView = msg.soul;
  selectedOrigin =
    msg.soul.origins && msg.soul.origins.length > 0 ? msg.soul.origins[0] : DEFAULT_ORIGIN;
  selectedRelics = [];
  selectedEngrave = null;
  rebirthBusy = false;
  if (rebirthBusyTimer) clearTimeout(rebirthBusyTimer);
  rebirthBusyTimer = null;
  setLimboRebirthStatus(null);
  limboBuyCb = callbacks?.onBuy ?? null;
  limboRebirthCb = callbacks?.onRebirth ?? null;
  renderLimboAll();
  const rebirthBtn = $("limbo-btn-rebirth");
  if (rebirthBtn) {
    rebirthBtn.removeAttribute("aria-disabled");
    rebirthBtn.onclick = (e) => {
      if (rebirthBusy) return; // đã gửi, đang chờ máy chủ: máy chủ cũng bỏ tin `rebirth` thứ hai
      if (d.ghostClick(e)) return; // click ma sau khi đóng hộp xác nhận (cảm ứng)
      const soul = activeSoulView;
      // `engrave` CHỈ khi người chơi đã đổi tập chiêu khắc (vắng = giữ nguyên chiêu đã khắc); kẹp lại theo danh sách / nấc hiện hành
      let engraveWish: string[] | undefined;
      if (soul && activeLimboMsg) {
        const cap = engraveSlotsOf(soul.unlocks);
        const sel =
          selectedEngrave === null
            ? null
            : clampEngrave(selectedEngrave, activeLimboMsg.engravable, cap);
        engraveWish = engraveToSend(soul.engraved, sel);
      }
      // CHỈ GỬI phần máy chủ chấp nhận (lỗi gấp mục 58: một chỗ sai là máy chủ từ chối cả yêu cầu, người chơi kẹt): bỏ phần vượt ô / không có rồi báo
      const { choice, dropped } = safeRebirthChoice(soul, activeLimboMsg, {
        origin: selectedOrigin,
        keep: selectedRelics,
        engrave: engraveWish,
      });
      setLimboRebirthStatus(
        dropped.length > 0 ? `Đã bỏ khỏi lựa chọn (không hợp lệ): ${dropped.join("; ")}.` : null,
      );
      // Tóm tắt trước khi đầu thai (issue #779): xuất thân, số di vật giữ, số chiêu khắc. Đường DUY NHẤT ra khỏi Hoàng Tuyền nên chỉ để bắt lỗi chọn nhầm ("Xem lại" quay về màn chọn)
      const originName = ORIGINS.find((o) => o.id === choice.origin)?.name ?? choice.origin;
      const engraveCount = (choice.engrave ?? soul?.engraved ?? []).length;
      d.askActConfirm(
        rebirthPlan(originName, choice.keep.length, engraveCount),
        () => {
          if (rebirthBusy) return;
          rebirthBusy = true;
          rebirthBtn.setAttribute("aria-disabled", "true");
          // máy chủ từ chối (toast, vẫn ở Hoàng Tuyền) thì cho bấm lại sau một lát
          if (dropped.length === 0) setLimboRebirthStatus("Đang uống canh Mạnh Bà...");
          // máy chủ im lặng (không đầu thai, không toast): cho bấm lại và nói rõ, KHÔNG để người chơi nhìn nút khoá không lý do
          rebirthBusyTimer = setTimeout(() => {
            limboRebirthFailed("máy chủ chưa phản hồi, bấm lại để thử.");
            rebirthBusy = false;
            rebirthBusyTimer = null;
            rebirthBtn.removeAttribute("aria-disabled");
          }, REBIRTH_BUSY_MS);
          limboRebirthCb?.(choice);
        },
        rebirthBtn,
      );
    };
  }
}

/** Server cập nhật chân linh sau khi mua. */
export function update(soul: SoulView): void {
  activeSoulView = soul;
  if (activeLimboMsg) {
    activeLimboMsg.soul = soul;
  }
  renderLimboAll();
}

/** Đóng màn: bỏ trạng thái và hẹn giờ (phần DOM đồng bộ do `ui.ts` làm). */
export function hide(): void {
  activeLimboMsg = null;
  activeSoulView = null;
  limboBuyCb = null;
  limboRebirthCb = null;
  selectedEngrave = null;
  rebirthBusy = false;
  if (rebirthBusyTimer) clearTimeout(rebirthBusyTimer);
  rebirthBusyTimer = null;
  setLimboRebirthStatus(null);
}

/** Có toast từ máy chủ tới: nếu đang chờ "đầu thai" và là lời TỪ CHỐI thì mở khoá nút, giữ lý do trên màn (toast chỉ 3 giây). */
export function onToast(m: { text: string; tone?: "good" | "bad" | "info" }): void {
  if (rebirthBusy && activeLimboMsg && isRebirthRefusal(m)) limboRebirthFailed(m.text);
}
