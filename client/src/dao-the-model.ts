// Mô hình THUẦN của bảng Đạo thể kiểu mới (`?menu=moi`, QUYET_DINH_M3 mục 151.5, `docs/THIET_KE_MENU_TRUC_QUAN.md` mục 3): sáu ô hai bên nhân vật (ô nào có món trong túi tốt hơn thì
// mang dấu ▲), chỉ số thành thanh, nút "Mặc N món tốt hơn". Không DOM / Phaser nên test được và đứng được ở gói chính; phần vẽ ở `panels/dao-the-moi.ts` (chunk nạp theo nhu cầu).
//
// KHÔNG viết bản so đồ thứ hai: mũi tên và nút mặc cùng gọi `betterPicks` / `compareGear` của `equip-better.ts` (đủ cảnh giới, không chỉ số nào giảm, ít nhất một chỉ số tăng). Mọi con số
// đi qua `statsFor` / `equipBonus` của `shared/` (có kẹp trần, bỏ ô chưa mở): client không tự cộng.
import {
  REALMS,
  equipBonus,
  statsFor,
  type EquipSlot,
  type InvSlot,
  type LifeInfo,
  type Stats,
  type ThanThucSyncMsg,
} from "@tien-gioi/shared";
import { betterPicks } from "./equip-better";
import { thanThucLines } from "./than-thuc-view";
import { lifeLines } from "./tho-nguyen-view";
import { itemOf, slotViews, type FullEquip, type SlotView } from "./equip-panel";

/** Một món trong túi sẽ được mặc khi bấm "Mặc N món tốt hơn": `index` là ô của túi (tin `equip {slot}` đi theo chỉ số này). */
export interface BagPick {
  slot: EquipSlot;
  itemId: string;
  /** Chỉ số ô túi (ô ĐẦU TIÊN có món này) */
  index: number;
  name: string;
}

/**
 * Với mỗi ô trang bị: món tốt hơn hẳn nhất trong túi (`betterPicks`), kèm chỉ số ô túi. Máy chủ `equip` đổi chỗ ngay tại ô túi (`inv[i] = món cũ`), nên các chỉ số ô túi của những món khác
 * không đổi sau mỗi lần mặc: gửi lần lượt từng `index` là đúng. Máy chủ vẫn là bên quyết (có thể từ chối: cảnh giới, trần `STAT_CAPS`), nút chỉ gửi ý định.
 */
export function bagPicks(
  eq: FullEquip,
  inv: readonly (InvSlot | null | undefined)[],
  realm: number,
  tier: number,
): BagPick[] {
  const ids = inv.map((s) => s?.itemId ?? null);
  const out: BagPick[] = [];
  for (const p of betterPicks(eq, ids, realm, tier)) {
    const index = ids.indexOf(p.itemId);
    if (index >= 0)
      out.push({ slot: p.slot, itemId: p.itemId, index, name: itemOf(p.itemId)?.name ?? "" });
  }
  return out;
}

export interface SlotCard extends SlotView {
  /** Món trong túi tốt hơn hẳn món đang mặc ở ô này; `null` nếu không có (ô khoá luôn `null`) */
  better: BagPick | null;
}

/** Sáu thẻ đúng thứ tự `EQUIP_SLOTS`; `aria` có thêm câu về món tốt hơn (mũi tên không phải cách báo DUY NHẤT). */
export function slotCards(
  eq: FullEquip,
  inv: readonly (InvSlot | null | undefined)[],
  realm: number,
  tier: number,
): SlotCard[] {
  const picks = new Map(bagPicks(eq, inv, realm, tier).map((p) => [p.slot, p]));
  return slotViews(eq, realm).map((v) => {
    const better = v.locked ? null : (picks.get(v.slot) ?? null);
    return {
      ...v,
      better,
      aria: better ? `${v.aria}. Trong túi có ${better.name} tốt hơn` : v.aria,
    };
  });
}

/** Hai bên nhân vật: ba ô đầu bên trái, ba ô sau bên phải (lưới 3 x 2 cũ của `slotViews` xếp dọc hai bên). */
export function splitSides<T>(cards: readonly T[]): { left: T[]; right: T[] } {
  const half = Math.ceil(cards.length / 2);
  return { left: cards.slice(0, half), right: cards.slice(half) };
}

export type StatBarKey = "hp" | "mp" | "atk" | "speed";

export interface StatBar {
  key: StatBarKey;
  label: string;
  value: number;
  /** Phần do trang bị cộng (0 nếu không có) */
  bonus: number;
  unit: string;
  /** Độ dài thanh 0..1 (cả phần gốc + trang bị) */
  fill: number;
  /** Phần trang bị trong thanh 0..1 (nằm cuối thanh, <= fill) */
  bonusFill: number;
  /** Câu cho trình đọc màn hình */
  aria: string;
}

const BARS: ReadonlyArray<{ key: StatBarKey; stat: keyof Stats; label: string; unit: string }> = [
  { key: "hp", stat: "maxHp", label: "Khí huyết", unit: "" },
  { key: "mp", stat: "maxMp", label: "Linh lực", unit: "" },
  { key: "atk", stat: "atk", label: "Công kích", unit: "" },
  { key: "speed", stat: "speed", label: "Tốc độ", unit: " px/s" },
];

const clamp01 = (x: number): number => (Number.isFinite(x) ? Math.min(1, Math.max(0, x)) : 0);

/**
 * Bốn thanh chỉ số chính. Thanh đo so với mức của cảnh giới KẾ TIẾP (cùng trang bị): đầy dần khi tu lên; ở cảnh giới cuối thì so với chính mình. Con số luôn hiện bằng chữ bên cạnh,
 * thanh chỉ là hình trực quan (không ai phải đọc thanh để biết số). Phần trang bị tách riêng để thấy đồ cộng bao nhiêu.
 */
export function statBars(realm: number, tier: number, eq: FullEquip): StatBar[] {
  const cur = statsFor(realm, tier, eq);
  const bonus = equipBonus(eq, realm);
  const last = REALMS.length - 1;
  const next = realm >= last ? cur : statsFor(realm + 1, 0, eq);
  const add: Record<StatBarKey, number> = {
    hp: bonus.hp,
    mp: bonus.mp,
    atk: bonus.atk,
    speed: bonus.speed,
  };
  return BARS.map((b) => {
    const value = cur[b.stat] as number;
    const scale = Math.max(next[b.stat] as number, value, 1);
    const extra = Math.min(Math.max(0, add[b.key]), value);
    return {
      key: b.key,
      label: b.label,
      value,
      bonus: extra,
      unit: b.unit,
      fill: clamp01(value / scale),
      bonusFill: clamp01(extra / scale),
      aria: `${b.label} ${value}${b.unit}${extra > 0 ? `, trong đó trang bị cộng ${extra}` : ""}`,
    };
  });
}

/** Nhãn nút "Mặc N món tốt hơn"; `null` khi không có món nào (nút ẩn: số báo chỉ hiện khi làm được ngay, mục 151.3). */
export function wearAllLabel(n: number): string | null {
  return Number.isInteger(n) && n > 0 ? `Mặc ${n} món tốt hơn` : null;
}

/**
 * Hai nhóm dòng chữ cuối bảng Đạo thể: Thọ nguyên (tuổi / thọ tối đa + ghi chú) và Thần thức / Đạo tâm (đoạt xá). Cùng hàm với bảng cũ (`lifeLines`, `thanThucLines`), chỉ gom lại để bảng mới đổ chữ.
 * Tin chưa về hoặc cờ tắt (`null`) thì nhóm rỗng: bảng không chừa khung trống.
 */
export function lifeSections(
  life: LifeInfo | null,
  thanThuc: ThanThucSyncMsg | null,
  realm: number,
): { life: string[]; thuc: string[] } {
  return { life: lifeLines(life), thuc: thanThucLines(thanThuc, realm) };
}
