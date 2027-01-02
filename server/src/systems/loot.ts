// Đồ rơi: quái chết rơi đồ, nhặt đồ, vứt đồ, hết quyền nhặt trước / biến mất theo thời gian.
import {
  LOOT_OWNER_MS,
  LOOT_DESPAWN_MS,
  PICKUP_RANGE,
  ITEM_BY_ID,
  rollDrops,
} from "@tien-gioi/shared";
import { Loot } from "../schema";
import { rand, type World, type MonsterCtrl } from "../world";
import { giveItem, refuseLocked, sendInv, slotIndex, takeFromSlot } from "./inventory";
import { eggLocked, petMult } from "./linh-thu";
import { lootOwner, sameParty } from "./party";
import { theCucDrop } from "./the-cuc";
import { gmBlocked, gmTouched, isGmSid } from "./gm-guard";

/**
 * Tạo một món đồ rơi. owner = "" thì ai cũng nhặt được ngay.
 * Chủ là nhân vật GM (đồ tràn túi khi nhận thưởng) thì đồ không bao giờ thành của chung (mục 141), nơi gọi không phải nhớ.
 */
export function spawnLoot(
  w: World,
  itemId: string,
  qty: number,
  x: number,
  y: number,
  owner: string,
): string {
  const id = `l${++w.lootSeq}`;
  const l = new Loot();
  l.itemId = itemId;
  l.qty = qty;
  l.x = x;
  l.y = y;
  l.owner = owner;
  w.state.loot.set(id, l);
  w.lctrl.set(id, { ownerUntil: w.now + LOOT_OWNER_MS, expiresAt: w.now + LOOT_DESPAWN_MS });
  if (owner && isGmSid(w, owner)) w.lctrl.get(id)!.keep = true;
  return id;
}

/**
 * Quái chết: tung bảng rơi đồ, đồ nằm rải quanh xác.
 * Nhóm (đội hoặc người lẻ) gây sát thương nhiều nhất được quyền nhặt trước: chủ đồ là người đánh nhiều nhất
 * trong nhóm đó, đồng đội của họ nhặt được nhờ cùng đội (xem pickup).
 */
export function dropLoot(w: World, mc: MonsterCtrl, x: number, y: number) {
  const owner = lootOwner(w, mc.damageBy);
  // Quái GM đã đánh: đồ chỉ GM được nhặt, không bao giờ thành của chung; không có GM đứng tên thì không rơi
  const keep = gmTouched(mc);
  if (keep && !owner) return;
  // Buff tông môn (M8.3b, mục 12.5): cơ hội rơi nhân hệ số của CHỦ ĐỒ (đang trực tuyến, cấp tông >= 2); không có buff thì 1 = y hệt trước M8 (kết quả và số lần gọi rng không đổi)
  const oc = w.ctrl.get(owner);
  const mult = (oc?.sectBuff?.drop ?? 1) * petMult(oc, "roi_do") * theCucDrop(w, mc.def.id);
  // Tinh anh (`elite.ts`): tung bảng rơi đồ thêm MỘT lần
  const drops = mc.elite
    ? [...rollDrops(mc.def.id, Math.random, mult), ...rollDrops(mc.def.id, Math.random, mult)]
    : rollDrops(mc.def.id, Math.random, mult);
  for (const d of drops) {
    if (eggLocked(w, d.itemId, oc)) continue;
    const a = rand(0, Math.PI * 2),
      r = rand(0, 16);
    const id = spawnLoot(w, d.itemId, d.qty, x + Math.cos(a) * r, y + Math.sin(a) * r, owner);
    if (keep) w.lctrl.get(id)!.keep = true;
  }
}

/** Nhặt đồ: phải đứng gần, đồ phải của mình hoặc hết quyền nhặt trước. Túi chỉ đủ một phần thì nhặt phần đó. */
export function pickup(w: World, sid: string, lootId: unknown) {
  const r = w.ready(sid);
  if (!r || typeof lootId !== "string") return;
  const l = w.state.loot.get(lootId);
  if (!l) return;
  const { p } = r;
  if (Math.hypot(l.x - p.x, l.y - p.y) > PICKUP_RANGE) return;
  if (l.owner && l.owner !== sid && !sameParty(w, l.owner, sid))
    return w.events.toast(sid, { text: "Vật phẩm này chưa thuộc về ngươi.", tone: "bad" });
  const left = giveItem(w, sid, l.itemId, l.qty);
  if (left === l.qty) return w.events.toast(sid, { text: "Túi đồ đã đầy.", tone: "bad" });
  if (left > 0) {
    l.qty = left;
    w.events.toast(sid, { text: "Túi đồ đã đầy.", tone: "bad" });
  } else {
    removeLoot(w, lootId);
  }
}

/** Vứt đồ ra đất dưới chân. Đồ vứt ra ai cũng nhặt được (để đưa đồ cho bạn). */
export function dropItem(w: World, sid: string, slot: unknown, qty?: unknown) {
  const r = w.ready(sid);
  const i = slotIndex(slot);
  if (!r || i < 0 || gmBlocked(w, sid)) return;
  const s = r.c.inv[i];
  if (!s || !ITEM_BY_ID[s.itemId]) return;
  const n = qty === undefined ? s.qty : typeof qty === "number" && Number.isInteger(qty) ? qty : 0;
  if (n < 1 || n > s.qty) return;
  if (refuseLocked(w, sid, [s.itemId])) return;
  const itemId = s.itemId;
  takeFromSlot(r.c.inv, i, n);
  spawnLoot(w, itemId, n, r.p.x, r.p.y, "");
  sendInv(w, sid);
}

export function removeLoot(w: World, id: string) {
  w.state.loot.delete(id);
  w.lctrl.delete(id);
}

/** Mỗi tick: hết hạn quyền nhặt trước thì mở cho mọi người; hết thời gian thì đồ biến mất. */
export function tickLoot(w: World) {
  for (const [id, lc] of w.lctrl) {
    if (w.now >= lc.expiresAt) {
      removeLoot(w, id);
      continue;
    }
    const l = w.state.loot.get(id);
    if (l?.owner && !lc.keep && w.now >= lc.ownerUntil) l.owner = "";
  }
}

/** Người chơi rời phòng: đồ đang giữ quyền nhặt trước được mở cho mọi người. */
export function releaseLootOwner(w: World, sid: string) {
  w.state.loot.forEach((l, id) => {
    if (l.owner !== sid) return;
    if (w.lctrl.get(id)?.keep) removeLoot(w, id);
    else l.owner = "";
  });
}
