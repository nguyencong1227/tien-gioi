// Hàm so đồ MỘT NƠI cho menu kiểu mới (mục 151.5, docs/THIET_KE_MENU_TRUC_QUAN.md mục 3): mũi tên ▲ ở ô túi, nút "Mặc N món tốt hơn" của bảng Đạo thể và thẻ "mặc nhanh" ở màn
// chơi (#3884, Dev C) cùng gọi `compareGear`, không ai viết bản thứ hai. THUẦN (không DOM / Phaser), nên test được và đứng được ở gói chính.
//
// "TỐT HƠN HẲN" (QUYET_DINH_M3 mục 151.5) = ĐỦ CẢNH GIỚI, KHÔNG chỉ số nào giảm và có ÍT NHẤT MỘT chỉ số tăng. Món được cái này mất cái kia chỉ hiện ▲▼ (verdict `mixed`), KHÔNG tự
// gợi ý mặc. Mọi con số đi qua `statsFor` THẬT của `shared/` (có kẹp `STAT_CAPS`, bỏ ô chưa mở): so chỉ số TỔNG trước và sau khi đổi, nên món "tăng bạo kích" khi đã chạm trần
// không bị coi là tốt hơn. Pháp bảo (nội tại bằng chữ, không có số để trừ): chỉ so được khi hai bên CÙNG nội tại hoặc ô đang trống; hai nội tại khác nhau là `mixed`.
import {
  EQUIP_SLOTS,
  canEquip,
  equipSlotOpen,
  realmLabel,
  statsFor,
  type EquipSlot,
  type ItemDef,
} from "@tien-gioi/shared";
import { itemOf, slotLockText, statDeltas, type FullEquip, type StatDelta } from "./equip-panel";

/**
 * - `better`: tốt hơn hẳn (được gợi ý mặc);
 * - `worse`: chỉ giảm;
 * - `mixed`: có tăng có giảm (chỉ hiện ▲▼, không gợi ý);
 * - `same`: không đổi gì (hoặc chính món đang mặc);
 * - `locked`: chưa đủ cảnh giới hoặc ô chưa mở (`lockText` nói rõ);
 * - `none`: không phải trang bị / id lạ.
 */
export type GearVerdict = "better" | "worse" | "mixed" | "same" | "locked" | "none";

export interface GearCompare {
  verdict: GearVerdict;
  /** Ô của món (`null` khi `none`) */
  slot: EquipSlot | null;
  /** Chỉ số TĂNG khi mặc (đã kẹp trần), theo thứ tự cố định của `statDeltas` */
  up: StatDelta[];
  /** Chỉ số GIẢM khi mặc */
  down: StatDelta[];
  /** Nội tại pháp bảo: `gain` (ô trống / món cũ không có), `loss`, `swap` (hai nội tại khác nhau), hoặc `null` */
  treasure: "gain" | "loss" | "swap" | null;
  /** "Mở ở Kim Đan" / "Cần Trúc Cơ tầng 2" khi `locked`; còn lại `null` */
  lockText: string | null;
}

const NONE: GearCompare = {
  verdict: "none",
  slot: null,
  up: [],
  down: [],
  treasure: null,
  lockText: null,
};

/** Nội tại pháp bảo đổi thế nào khi thay món cũ bằng món mới (cùng nội tại hoặc cả hai không có: `null`). */
function treasureChange(
  cur: ItemDef | undefined,
  cand: ItemDef,
  slot: EquipSlot,
): GearCompare["treasure"] {
  const a = cur?.equip?.slot === slot ? cur.equip.treasure : undefined;
  const b = cand.equip?.treasure;
  if (a === b) return null;
  if (a === undefined) return "gain";
  if (b === undefined) return "loss";
  return "swap";
}

/**
 * So món `candId` (trong túi) với món đang mặc ở ĐÚNG ô của nó, cho người đang ở `realm` / `tier`. `eq` là đồ đang mặc (`equipmentOf(player)`). Id lạ / không phải trang bị: `none`.
 * Không đổi `eq`.
 */
export function compareGear(
  eq: FullEquip,
  candId: unknown,
  realm: number,
  tier: number,
): GearCompare {
  const cand = itemOf(candId);
  const e = cand?.equip;
  if (!cand || !e) return NONE;
  const slot = e.slot;
  if (!Number.isFinite(realm) || !Number.isFinite(tier)) return NONE; // số hỏng: không gợi ý gì
  if (!equipSlotOpen(slot, realm)) {
    return { ...NONE, verdict: "locked", slot, lockText: slotLockText(slot, realm) };
  }
  if (!canEquip(cand.id, realm, tier)) {
    return {
      ...NONE,
      verdict: "locked",
      slot,
      lockText: `Cần ${realmLabel(e.reqRealm, e.reqTier)}`,
    };
  }
  if (eq[slot] === cand.id) return { ...NONE, verdict: "same", slot };

  const now = statsFor(realm, tier, eq);
  const next = statsFor(realm, tier, { ...eq, [slot]: cand.id });
  const deltas = statDeltas(now, next);
  const up = deltas.filter((x) => x.d > 0);
  const down = deltas.filter((x) => x.d < 0);
  const treasure = treasureChange(itemOf(eq[slot]), cand, slot);
  const gain = up.length > 0 || treasure === "gain" || treasure === "swap";
  const loss = down.length > 0 || treasure === "loss" || treasure === "swap";
  const verdict: GearVerdict = gain && loss ? "mixed" : gain ? "better" : loss ? "worse" : "same";
  return { verdict, slot, up, down, treasure, lockText: null };
}

/** Món `candId` có TỐT HƠN HẲN món đang mặc không (đúng định nghĩa 151.5)? Thẻ "mặc nhanh" và nút "Mặc món tốt hơn" dùng hàm này. */
export function isStrictlyBetter(
  eq: FullEquip,
  candId: unknown,
  realm: number,
  tier: number,
): boolean {
  return compareGear(eq, candId, realm, tier).verdict === "better";
}

export interface BetterPick {
  slot: EquipSlot;
  /** Id món nên mặc (lấy từ `bagIds`) */
  itemId: string;
  cmp: GearCompare;
}

/**
 * Với mỗi ô: món TỐT HƠN HẲN nhất trong `bagIds` (thứ tự túi), để nút "Mặc N món tốt hơn" (N = độ dài kết quả). Hai món cùng tốt hơn hẳn thì giữ món TỐT HƠN HẲN món kia;
 * hai món không hơn nhau (mỗi món có một chỉ số trội) thì giữ món ĐẦU trong túi (kết quả ổn định, không nhảy khi túi sắp lại). Mỗi ô tối đa một món; thứ tự kết quả theo ô.
 * Mỗi món được so với đồ đang mặc NGUYÊN TRẠNG (`eq`); mặc lần lượt từng ô sau đó có thể làm một món chạm trần `STAT_CAPS`: máy chủ vẫn là bên quyết, nút chỉ gửi ý định.
 */
export function betterPicks(
  eq: FullEquip,
  bagIds: Iterable<unknown>,
  realm: number,
  tier: number,
): BetterPick[] {
  const best = new Map<EquipSlot, BetterPick>();
  for (const id of bagIds) {
    const cmp = compareGear(eq, id, realm, tier);
    if (cmp.verdict !== "better" || !cmp.slot) continue;
    const cur = best.get(cmp.slot);
    // `id` chắc chắn là chuỗi hợp lệ vì `compareGear` không trả `better` cho id lạ.
    if (!cur) {
      best.set(cmp.slot, { slot: cmp.slot, itemId: id as string, cmp });
    } else if (
      cur.itemId !== id &&
      isStrictlyBetter({ ...eq, [cmp.slot]: cur.itemId }, id, realm, tier)
    ) {
      best.set(cmp.slot, { slot: cmp.slot, itemId: id as string, cmp });
    }
  }
  return [...best.values()].sort(
    (a, b) => EQUIP_SLOTS.indexOf(a.slot) - EQUIP_SLOTS.indexOf(b.slot),
  );
}
