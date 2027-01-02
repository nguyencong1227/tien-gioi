// Túi đồ: nhận đồ, dùng đan dược, đồng bộ túi cho chủ túi.
// Túi nằm trong PlayerCtrl (dữ liệu riêng), chỉ gửi cho chủ qua tin nhắn `inv`.
import {
  INVENTORY_SLOTS,
  ITEM_BY_ID,
  MAX_LOCKED_ITEMS,
  REALMS,
  addToInventory,
  canAttemptBreakthrough,
  clampStatusEffect,
  emptyInventory,
  expPillGain,
  type Inventory,
  type InvSlot,
} from "@tien-gioi/shared";
import type { World } from "../world";
import { gainExp } from "./progression";
import { refreshQuests } from "./quests";
import { learnFromBook } from "./skills";
import { applyPlayerStatus } from "./status";
import { byId } from "./lookup";

/** Đọc túi từ file lưu: bỏ món không còn tồn tại, ép số lượng về [1, stack], đúng 24 ô. */
export function sanitizeInventory(raw: unknown): Inventory {
  const inv = emptyInventory();
  if (!Array.isArray(raw)) return inv;
  for (let i = 0; i < INVENTORY_SLOTS; i++) {
    const s = raw[i] as Partial<InvSlot> | null | undefined;
    const def = byId(ITEM_BY_ID, s?.itemId);
    const qty = Math.floor(Number(s?.qty));
    if (def && qty >= 1) inv[i] = { itemId: def.id, qty: Math.min(qty, def.stack) };
  }
  return inv;
}

/** Gửi lại toàn bộ túi + hồi chiêu còn lại cho chủ túi. */
export function sendInv(w: World, sid: string, gained?: InvSlot[]) {
  const c = w.ctrl.get(sid);
  if (!c) return;
  const cd: Record<string, number> = {};
  for (const [id, until] of c.itemCd) if (until > w.now) cd[id] = until - w.now;
  w.events.inv(sid, {
    slots: c.inv.map((s) => (s ? { ...s } : null)),
    cd,
    locked: [...c.locked],
    ...(gained?.length ? { gained } : {}),
  });
  refreshQuests(w, sid); // bước "collect" phụ thuộc túi đồ
}

/** Khoá / mở khoá một loại món (`invLock`). Luôn trả lại túi kèm cả danh sách để client khớp với máy chủ. */
export function setItemLock(w: World, sid: string, itemId: unknown, locked: unknown) {
  const c = w.ctrl.get(sid);
  const def = byId(ITEM_BY_ID, itemId);
  if (!c || !def || typeof locked !== "boolean") return;
  const has = c.locked.includes(def.id);
  if (locked && !has) {
    if (c.locked.length >= MAX_LOCKED_ITEMS)
      w.events.toast(sid, { text: "Đã khoá tối đa số loại món.", tone: "bad" });
    else c.locked.push(def.id);
  } else if (!locked && has) c.locked.splice(c.locked.indexOf(def.id), 1);
  sendInv(w, sid);
}

/** Thao tác sắp làm MẤT các món `ids`: có món đã khoá thì báo và trả true (bên gọi dừng, không trừ gì). */
export function refuseLocked(w: World, sid: string, ids: readonly string[]): boolean {
  const locked = w.ctrl.get(sid)?.locked;
  const id = ids.find((x) => locked?.includes(x));
  if (id === undefined) return false;
  const name = byId(ITEM_BY_ID, id)?.name ?? id;
  w.events.toast(sid, { text: `${name} đang khoá, mở khoá trong Túi đồ trước.`, tone: "bad" });
  return true;
}

/** Cho vật phẩm vào túi người chơi. Trả về số còn thừa (túi đầy). */
export function giveItem(w: World, sid: string, itemId: string, qty: number): number {
  const c = w.ctrl.get(sid);
  if (!c || !byId(ITEM_BY_ID, itemId)) return qty;
  const left = addToInventory(c.inv, itemId, qty);
  const got = Math.floor(qty) - left;
  if (got > 0) sendInv(w, sid, [{ itemId, qty: got }]);
  return left;
}

/**
 * Đổi đồ nguyên khối: trừ `remove` rồi thêm `add` trên một bản sao của túi.
 * Thiếu đồ hoặc túi không đủ chỗ thì không đổi gì và trả về false.
 */
export function exchangeItems(
  inv: Inventory,
  remove: { itemId: string; qty: number }[],
  add: { itemId: string; qty: number }[],
): boolean {
  const next = inv.map((s) => (s ? { ...s } : null));
  for (const r of remove) {
    let left = r.qty;
    for (let i = next.length - 1; i >= 0 && left > 0; i--) {
      const s = next[i];
      if (s?.itemId !== r.itemId) continue;
      const n = Math.min(left, s.qty);
      takeFromSlot(next, i, n);
      left -= n;
    }
    if (left > 0) return false;
  }
  for (const a of add) if (addToInventory(next, a.itemId, a.qty) > 0) return false;
  next.forEach((s, i) => (inv[i] = s));
  return true;
}

/** Số thứ tự ô hợp lệ (0..23) hoặc -1. */
export function slotIndex(slot: unknown): number {
  return typeof slot === "number" && Number.isInteger(slot) && slot >= 0 && slot < INVENTORY_SLOTS
    ? slot
    : -1;
}

/** Bớt qty món ở một ô, hết thì ô thành trống. */
export function takeFromSlot(inv: Inventory, i: number, qty: number) {
  const s = inv[i]!;
  s.qty -= qty;
  if (s.qty <= 0) inv[i] = null;
}

/** Dùng vật phẩm ở ô `slot` (hiện tại chỉ có đan dược). */
export function useItem(w: World, sid: string, slot: unknown) {
  const r = w.ready(sid); // đã trọng thương thì không dùng được
  const i = slotIndex(slot);
  if (!r || i < 0) return;
  const { p, c } = r;
  const s = c.inv[i];
  const def = s ? ITEM_BY_ID[s.itemId] : undefined;
  // Kinh quyển (M7.2): học chiêu rồi mới trừ quyển (lỗi thì quyển còn nguyên)
  if (def?.type === "book") {
    if (learnFromBook(w, sid, def)) {
      takeFromSlot(c.inv, i, 1);
      sendInv(w, sid);
    }
    return;
  }
  if (!def?.effect) return;
  const ready = c.itemCd.get(def.id) ?? 0;
  if (w.now < ready) {
    return w.events.toast(sid, {
      text: `${def.name} đang hồi, chờ ${Math.ceil((ready - w.now) / 1000)} giây.`,
      tone: "info",
    });
  }

  const e = def.effect;
  switch (e.kind) {
    case "healHp":
      if (w.duels.has(sid))
        return w.events.toast(sid, {
          text: "Đang thách đấu, không uống đan hồi huyết được.",
          tone: "bad",
        });
      if (p.hp >= p.maxHp)
        return w.events.toast(sid, { text: "Khí huyết đang đầy.", tone: "info" });
      p.hp = Math.min(p.maxHp, p.hp + Math.round(p.maxHp * e.pct));
      break;
    case "healMp":
      if (p.mp >= p.maxMp) return w.events.toast(sid, { text: "Linh lực đang đầy.", tone: "info" });
      p.mp = Math.min(p.maxMp, p.mp + Math.round(p.maxMp * e.pct));
      break;
    case "exp":
      if (p.exp >= p.expMax)
        return w.events.toast(sid, { text: "Tu vi đã đầy, hãy đột phá trước.", tone: "info" });
      // Có trần tuyệt đối (`maxExp`, M6): thanh tu vi lớn dần theo cảnh giới nên "5% thanh" không thể cứ nhân lên (shared/items.ts `expPillGain`)
      gainExp(w, sid, p, expPillGain(e, p.expMax));
      break;
    case "status": {
      // Nghề nhỏ (#514): gắn trạng thái CÓ LỢI lên người dùng. Từ chối thì KHÔNG trừ vật phẩm (mọi nhánh `return` trước `takeFromSlot`).
      const eff = clampStatusEffect(e);
      if (!eff) return w.events.toast(sid, { text: `${def.name} không dùng được.`, tone: "bad" });
      if (w.duels.has(sid))
        return w.events.toast(sid, {
          text: `Đang thách đấu, không dùng ${def.name} được.`,
          tone: "bad",
        });
      if (e.forRealm !== undefined) {
        // Đan hộ đạo: chỉ dùng khi đang ở đỉnh cảnh giới `forRealm` với đầy tu vi (cùng điều kiện với nút Đột phá)
        const forRealm = Math.trunc(e.forRealm);
        if (p.realm !== forRealm || !canAttemptBreakthrough(p.realm, p.tier, p.exp, p.expMax)) {
          const name = REALMS[forRealm]?.name ?? "cảnh giới";
          return w.events.toast(sid, {
            text: `${def.name} chỉ dùng khi đã đạt đỉnh ${name} với đầy tu vi.`,
            tone: "info",
          });
        }
      }
      // Cùng hiệu lực còn hạn: TỪ CHỐI, KHÔNG trừ (uống thêm chỉ làm mới và mất trọn một viên để kéo dài vài giây; review #761 của B, quyết định A)
      const active = c.st?.list.find((s) => s.id === eff.id && s.until > w.now);
      if (active) {
        const left = Math.ceil((active.until - w.now) / 1000);
        return w.events.toast(sid, {
          text: `${def.name} đang còn hiệu lực (còn ${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}), chưa cần dùng thêm.`,
          tone: "info",
        });
      }
      const res = applyPlayerStatus(
        w,
        sid,
        { status: eff.id, ms: eff.ms, ratio: eff.ratio, chance: 1 },
        0,
        `item:${def.id}`,
      );
      if (res !== "added" && res !== "refreshed")
        return w.events.toast(sid, {
          text: `Chưa dùng ${def.name} được lúc này (quá nhiều trạng thái).`,
          tone: "info",
        });
      break;
    }
    default: {
      // Kiểu hiệu ứng chưa biết (dữ liệu mới thêm mà quên nhánh ở đây): KHÔNG trừ vật phẩm. `never` làm typecheck đỏ nếu thiếu nhánh.
      const unknownEffect: never = e;
      void unknownEffect;
      return;
    }
  }
  takeFromSlot(c.inv, i, 1);
  if (def.cooldown) c.itemCd.set(def.id, w.now + def.cooldown);
  sendInv(w, sid);
}

/** Lệnh thử nghiệm `/give <itemId> [qty]`: chỉ bật khi không chạy production. */
export function giveCommand(w: World, sid: string, args: string[]): void {
  if (process.env.NODE_ENV === "production") return;
  const [itemId, rawQty] = args;
  const def = byId(ITEM_BY_ID, itemId);
  if (!def) {
    return w.events.toast(sid, {
      text: `Không có vật phẩm "${itemId ?? ""}". Có: ${Object.keys(ITEM_BY_ID).join(", ")}`,
      tone: "bad",
    });
  }
  const qty = Math.min(999, Math.max(1, Math.floor(Number(rawQty ?? 1)) || 1));
  const left = giveItem(w, sid, def.id, qty);
  if (left > 0) w.events.toast(sid, { text: "Túi đồ đã đầy.", tone: "bad" });
}
