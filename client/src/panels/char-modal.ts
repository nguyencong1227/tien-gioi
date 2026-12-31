/**
 * Bảng Nhân vật & Trang bị (phím C, #31), NẠP LƯỜI (#3030; xem `panels-loader.ts`). Chuyển nguyên văn phần vẽ khỏi `ui.ts`; cờ mở, món đang xem trước và nút ở lại `ui.ts`.
 * Module này chỉ import module LÁ (không import `ui.ts`); thứ cần từ `ui.ts` nhận qua `CharPanelDeps` lúc `init`.
 */
import {
  EQUIP_SLOT_NAMES,
  INVENTORY_SLOTS,
  ITEM_BY_ID,
  canEquip,
  equipBonus,
  realmLabel,
  statsFor,
  type EquipSlot,
  type InvSlot,
  type ItemDef,
  type LifeInfo,
  type ThanThucSyncMsg,
} from "@tien-gioi/shared";
import { sound } from "../audio";
import { tapVerb } from "../dialog-opt";
import {
  NO_STATS_TEXT,
  deltaText,
  describeEquipStats,
  pctRows,
  slotLockText,
  slotViews,
  statDeltas,
  type FullEquip,
} from "../equip-panel";
import { withFocusKept } from "../panel-nav";
import { applyRarityBadge, applyRarityText, rarityStyle } from "../rarity";
import { lockIconSvg } from "../skill-icon";
import { thanThucLines } from "../than-thuc-view";
import { lifeLines } from "../tho-nguyen-view";
import { $, onPress } from "../ui-util";

export interface CharPanelDeps {
  equip: () => FullEquip;
  realm: () => number;
  tier: () => number;
  name: () => string;
  /** Thọ nguyên (#3350 lát 3): tuổi / thọ tối đa đã dọn sẵn, hoặc `null` khi cờ off / chưa có tin → panel không hiện gì. */
  life: () => LifeInfo | null;
  /** Đoạt xá X6: phần cộng hai chỉ số, `null` khi chưa có tin. */
  thanThuc: () => ThanThucSyncMsg | null;
  invSlots: () => readonly (InvSlot | null)[];
  previewId: () => string | null;
  setPreviewId: (id: string | null) => void;
  callbacks: () =>
    { onUnequip: (slot: EquipSlot) => void; onEquip: (index: number) => void } | null | undefined;
  toast: (m: { text: string; tone: "info" }) => void;
  applyItemVisual: (el: HTMLElement, def: ItemDef | undefined) => void;
}

let deps: CharPanelDeps;

export function init(d: CharPanelDeps) {
  deps = d;
}

export function render() {
  withFocusKept($("char-modal"), renderCharModalImpl);
}

/** Bấm ô TRỐNG: nhảy tới món hợp ô đó trong danh sách túi (cuộn + focus nút Mặc), không có thì nói rõ để khỏi mò. */
function focusBagItemFor(slot: EquipSlot) {
  const btn = $("char-bag-equips").querySelector<HTMLElement>(
    `.char-bag-item[data-slot="${slot}"] .char-equip-btn`,
  );
  if (btn) {
    btn.scrollIntoView({ block: "nearest" });
    btn.focus();
    return;
  }
  deps.toast({ text: `Trong túi chưa có đồ cho ô ${EQUIP_SLOT_NAMES[slot]}`, tone: "info" });
}

/** Đổ từng dòng chữ vào khung; không có dòng nào thì ẩn khung. */
function fillLines(box: HTMLElement, texts: readonly string[]) {
  box.replaceChildren();
  box.hidden = texts.length === 0;
  for (const text of texts) {
    const p = document.createElement("p");
    p.className = "char-life-line";
    p.textContent = text;
    box.append(p);
  }
}

function renderCharModalImpl() {
  const currentEquip = deps.equip();
  const currentRealm = deps.realm();
  const currentTier = deps.tier();
  const currentName = deps.name();
  const previewEquipItemId = deps.previewId();
  const invSlots = deps.invSlots();
  const slotsBox = $("char-equip-slots");
  slotsBox.replaceChildren();

  for (const v of slotViews(currentEquip, currentRealm)) {
    const { slot, def } = v;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `equip-slot-card${def ? " filled" : v.locked ? " locked" : " empty"}`;
    btn.setAttribute("aria-label", v.aria);
    if (def) {
      btn.style.borderColor = rarityStyle(def.rarity).color;
      applyRarityBadge(btn, def.rarity);
    }

    const slotLabel = document.createElement("span");
    slotLabel.className = "slot-label";
    slotLabel.textContent = v.label;

    const icon = document.createElement("i");
    icon.className = "slot-icon";
    if (v.locked)
      icon.innerHTML = lockIconSvg(); // SVG tĩnh của mình (không có dữ liệu người dùng)
    else deps.applyItemVisual(icon, def);

    const itemName = document.createElement("span");
    itemName.className = "slot-item-name";
    if (def) {
      itemName.textContent = def.name;
      itemName.style.color = rarityStyle(def.rarity).color;
    } else {
      itemName.textContent = v.locked ? "Đã khoá" : "Trống";
      itemName.style.opacity = "0.5";
    }

    const hint = document.createElement("span");
    hint.className = "slot-hint";
    if (def?.equip) {
      const statsText = describeEquipStats(def.equip.stats);
      // Pháp bảo không có chỉ số: thẻ nhỏ không chứa nổi câu nội tại, đặt đầy đủ ở `title` / aria
      hint.textContent = `${def.equip.treasure && statsText === NO_STATS_TEXT ? "Có nội tại" : statsText} · ${tapVerb(document.documentElement.dataset.input)} tháo`;
      const full = describeEquipStats(def.equip.stats, def.equip.treasure);
      btn.title = `${def.name}: ${full}`;
      btn.setAttribute("aria-label", `${v.aria}. ${full}`);
    } else {
      hint.textContent = v.lockText ?? "Chưa trang bị";
    }

    btn.append(slotLabel, icon, itemName, hint);
    // Khoá: vẫn focus được (là <button>, không `disabled`) để người dùng bàn phím / đọc màn hình nghe lý do; `aria-disabled` báo rõ chưa dùng được
    if (v.locked) btn.setAttribute("aria-disabled", "true");
    btn.dataset.nav = `eq:${slot}`;
    onPress(btn, () => {
      if (def) {
        sound.equip();
        deps.callbacks()?.onUnequip(slot);
      } else if (v.locked) {
        deps.toast({ text: v.lockText ?? "Ô này chưa mở", tone: "info" });
      } else {
        focusBagItemFor(slot);
      }
    });
    slotsBox.append(btn);
  }

  // Bảng chỉ số tổng hợp tính từ statsFor(realm, tier, equipment)
  const statsBox = $("char-stats");
  statsBox.replaceChildren();

  const curStats = statsFor(currentRealm, currentTier, currentEquip);
  const bonus = equipBonus(currentEquip, currentRealm); // ô chưa mở không cộng (khớp statsFor)

  const previewDef = previewEquipItemId ? ITEM_BY_ID[previewEquipItemId] : undefined;
  const previewStats = previewDef?.equip
    ? statsFor(currentRealm, currentTier, {
        ...currentEquip,
        [previewDef.equip.slot]: previewDef.id,
      })
    : null;

  const headerRow = document.createElement("div");
  headerRow.className = "stat-row full";
  const hLeft = document.createElement("b");
  hLeft.textContent = currentName || "Đạo hữu";
  hLeft.style.color = "#ffe08a";
  const hRight = document.createElement("span");
  hRight.textContent = realmLabel(currentRealm, currentTier);
  headerRow.append(hLeft, hRight);
  statsBox.append(headerRow);

  const statItems: Array<{
    label: string;
    val: number;
    add: number;
    nextVal: number | null;
    unit?: string;
  }> = [
    {
      label: "Khí huyết tối đa",
      val: curStats.maxHp,
      add: bonus.hp,
      nextVal: previewStats ? previewStats.maxHp : null,
    },
    {
      label: "Linh lực tối đa",
      val: curStats.maxMp,
      add: bonus.mp,
      nextVal: previewStats ? previewStats.maxMp : null,
    },
    {
      label: "Công kích",
      val: curStats.atk,
      add: bonus.atk,
      nextVal: previewStats ? previewStats.atk : null,
    },
    {
      label: "Tốc độ di chuyển",
      val: curStats.speed,
      add: bonus.speed,
      nextVal: previewStats ? previewStats.speed : null,
      unit: " px/s",
    },
  ];

  for (const st of statItems) {
    const row = document.createElement("div");
    row.className = "stat-row";

    const lbl = document.createElement("span");
    lbl.className = "stat-label";
    lbl.textContent = st.label;

    const valWrap = document.createElement("span");
    valWrap.className = "stat-val";
    valWrap.textContent = `${st.val}${st.unit ?? ""}`;

    if (st.add > 0) {
      const bSpan = document.createElement("small");
      bSpan.className = "stat-bonus";
      bSpan.textContent = `(+${st.add})`;
      valWrap.append(bSpan);
    }

    if (st.nextVal !== null) {
      const diff = st.nextVal - st.val;
      if (diff !== 0) {
        const dSpan = document.createElement("span");
        dSpan.className = `stat-diff ${diff > 0 ? "up" : "down"}`;
        dSpan.textContent = diff > 0 ? `▲+${diff}` : `▼${diff}`;
        valWrap.append(dSpan);
      }
    }

    row.append(lbl, valWrap);
    statsBox.append(row);
  }

  // Ba chỉ số % mới (M7.4): số lấy từ statsFor (đã kẹp), trần từ STAT_CAPS; mũi tên ▲ / ▼ kèm số, không chỉ màu
  for (const r of pctRows(curStats, previewStats, previewDef?.equip?.stats)) {
    const row = document.createElement("div");
    row.className = "stat-row pct";
    row.dataset.stat = r.key;
    row.setAttribute("aria-label", r.aria);
    const lbl = document.createElement("span");
    lbl.className = "stat-label";
    lbl.textContent = r.label;
    const valWrap = document.createElement("span");
    valWrap.className = `stat-val${r.atCap ? " at-cap" : ""}`;
    valWrap.textContent = r.valueText;
    if (r.diffText) {
      const d = document.createElement("span");
      d.className = `stat-diff ${r.maxed ? "maxed" : (r.diff ?? 0) > 0 ? "up" : "down"}`;
      d.textContent = r.diffText;
      valWrap.append(d);
    }
    row.append(lbl, valWrap);
    statsBox.append(row);
  }

  // Thọ nguyên (#3350 lát 3): tuổi / thọ tối đa + ghi chú mechanic, hiện dưới bảng chỉ số.
  // Chỉ hiện khi có tin (cờ `show` / `full`, `deps.life()` ≠ null); cờ off / chưa có tin → ẩn (`lifeLines` về mảng rỗng).
  fillLines($("char-life"), lifeLines(deps.life()));
  fillLines($("char-thuc-hai"), thanThucLines(deps.thanThuc(), currentRealm));

  // Danh sách trang bị trong túi để so sánh & mặc một chạm
  const bagList = $("char-bag-equips");
  bagList.replaceChildren();

  let countEquips = 0;
  for (let i = 0; i < INVENTORY_SLOTS; i++) {
    const s = invSlots[i];
    if (!s) continue;
    const def = ITEM_BY_ID[s.itemId];
    if (!def || def.type !== "equip" || !def.equip) continue;
    countEquips++;

    const eq = def.equip;
    const row = document.createElement("div");
    row.className = `char-bag-item${previewEquipItemId === def.id ? " previewing" : ""}`;
    row.dataset.slot = eq.slot;

    const left = document.createElement("div");
    left.className = "char-bag-left";

    const icon = document.createElement("i");
    icon.className = "slot-icon";
    deps.applyItemVisual(icon, def);

    const meta = document.createElement("div");
    meta.className = "char-bag-meta";

    const nameEl = document.createElement("b");
    nameEl.textContent = `${def.name} · ${EQUIP_SLOT_NAMES[eq.slot]}`;
    applyRarityText(nameEl, def.rarity);

    const cmpLine = document.createElement("small");
    const nextStats = statsFor(currentRealm, currentTier, {
      ...currentEquip,
      [eq.slot]: def.id,
    });
    const deltas = statDeltas(curStats, nextStats);
    const slotLock = slotLockText(eq.slot, currentRealm);
    for (const x of deltas) {
      if (cmpLine.childNodes.length > 0) cmpLine.append(document.createTextNode(" · "));
      const sp = document.createElement("span");
      sp.className = x.d > 0 ? "cmp-up" : "cmp-down";
      sp.textContent = `${x.d > 0 ? "▲" : "▼"} ${deltaText(x)}`;
      cmpLine.append(sp);
    }
    if (deltas.length === 0 && !slotLock) {
      const sp = document.createElement("span");
      sp.className = "cmp-eq";
      sp.textContent = "Ngang bằng món đang mặc";
      cmpLine.append(sp);
    }

    const ok = canEquip(def.id, currentRealm, currentTier) && !slotLock;
    const reqText = slotLock ?? `Cần ${realmLabel(eq.reqRealm, eq.reqTier)}`;
    if (!ok) {
      if (cmpLine.childNodes.length > 0) cmpLine.append(document.createTextNode(" · "));
      const reqWarn = document.createElement("span");
      reqWarn.className = "req-warn";
      reqWarn.textContent = reqText;
      cmpLine.append(reqWarn);
    }

    meta.append(nameEl, cmpLine);
    left.append(icon, meta);

    const equipBtn = document.createElement("button");
    equipBtn.type = "button";
    equipBtn.className = "char-equip-btn";
    equipBtn.disabled = !ok;
    equipBtn.textContent = ok ? "Mặc" : reqText;
    equipBtn.dataset.nav = `bag:${i}`;
    onPress(
      equipBtn,
      () => {
        if (!ok) return;
        sound.equip();
        deps.callbacks()?.onEquip(i);
      },
      true,
    );

    // Xem so sánh trang bị: bấm / chạm hàng (bấm lần nữa để tắt). KHÔNG đổi theo rê chuột (cùng lỗi túi đồ, QUYET_DINH_M3 mục 24: hover chỉ làm sáng).
    row.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      deps.setPreviewId(deps.previewId() === def.id ? null : def.id);
      render();
    });

    row.append(left, equipBtn);
    bagList.append(row);
  }

  if (countEquips === 0) {
    const p = document.createElement("p");
    p.style.opacity = "0.72";
    p.style.fontSize = "var(--fs-12)";
    p.style.margin = "6px 0";
    p.style.textAlign = "center";
    p.textContent =
      "Trong túi chưa có trang bị nào. Hãy gặp Thợ rèn Thiết Ngưu ở phía đông Lạc Hà Trấn để rèn bảo khí.";
    bagList.append(p);
  }
}
