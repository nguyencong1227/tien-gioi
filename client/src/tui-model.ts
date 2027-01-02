// Mô hình THUẦN của bảng Túi đồ kiểu mới (`?menu=moi`, QUYET_DINH_M3 mục 151.5, #3880): dấu ▲ ở ô có món tốt hơn món đang mặc, lọc theo loại, sắp xếp XEM (thứ tự hiện, không đổi ô thật).
// Không DOM / Phaser nên test được; phần gắn vào lưới ô của `ui.ts` ở `panels/tui-moi.ts` (chunk nạp theo nhu cầu). Chỉ số ô túi LUÔN là ô thật của máy chủ (dùng cho `use` / `equip` / `drop`):
// lọc và sắp xếp chỉ đổi cách HIỆN, không bao giờ đổi ô, nên mọi hành động cũ của túi giữ nguyên.
//
// "Tốt hơn hẳn" đi qua `compareGear` của `equip-better.ts` (MỘT hàm so cho mũi tên, nút mặc, thẻ mặc nhanh): đủ cảnh giới, không chỉ số nào giảm, ít nhất một chỉ số tăng.
import { type InvSlot, type ItemType } from "@tien-gioi/shared";
import { compareGear } from "./equip-better";
import { itemOf, type FullEquip } from "./equip-panel";

export type TuiFilter = "all" | "better" | ItemType;
export type TuiSort = "slot" | "rarity" | "type";

export const TUI_FILTERS: ReadonlyArray<{ id: TuiFilter; label: string }> = [
  { id: "all", label: "Tất cả" },
  { id: "better", label: "▲ Tốt hơn" },
  { id: "equip", label: "Trang bị" },
  { id: "consumable", label: "Đan dược" },
  { id: "book", label: "Kinh quyển" },
  { id: "material", label: "Nguyên liệu" },
];

export const TUI_SORTS: ReadonlyArray<{ id: TuiSort; label: string }> = [
  { id: "slot", label: "Theo ô" },
  { id: "rarity", label: "Theo phẩm" },
  { id: "type", label: "Theo loại" },
];

/** Thứ tự loại khi sắp xếp "Theo loại": trang bị trước (việc hay làm nhất), nguyên liệu sau cùng. */
const TYPE_RANK: Readonly<Record<ItemType, number>> = {
  equip: 0,
  consumable: 1,
  book: 2,
  material: 3,
};

type Inv = readonly (InvSlot | null | undefined)[];

/** Các ô túi có món TỐT HƠN HẲN món đang mặc (mọi món như thế, không chỉ món tốt nhất mỗi ô trang bị: người chơi tự chọn). */
export function betterSlots(eq: FullEquip, inv: Inv, realm: number, tier: number): Set<number> {
  const out = new Set<number>();
  inv.forEach((s, i) => {
    if (s && compareGear(eq, s.itemId, realm, tier).verdict === "better") out.add(i);
  });
  return out;
}

/** Số món mỗi bộ lọc (ô trống không tính; "Tất cả" đếm món có thật). */
export function filterCounts(inv: Inv, better: ReadonlySet<number>): Record<TuiFilter, number> {
  const c: Record<TuiFilter, number> = {
    all: 0,
    better: better.size,
    equip: 0,
    consumable: 0,
    book: 0,
    material: 0,
  };
  for (const s of inv) {
    const def = s ? itemOf(s.itemId) : undefined;
    if (!s || !def) continue;
    c.all++;
    c[def.type]++;
  }
  return c;
}

export interface TuiView {
  /** Mọi chỉ số ô (0..inv.length-1) theo thứ tự HIỆN: ô hiện trước, ô ẩn sau */
  order: number[];
  /** Ô hiện */
  visible: Set<number>;
}

/**
 * Thứ tự + tập ô hiện cho bộ lọc / cách sắp xếp. "Theo ô" giữ nguyên thứ tự máy chủ (kể cả ô trống xen giữa); lọc khác "Tất cả" ẩn ô trống; các cách sắp xếp khác dồn ô trống xuống cuối.
 * Hai món bằng nhau giữ thứ tự ô (ổn định: túi không nhảy lung tung khi số lượng đổi).
 */
export function tuiView(
  inv: Inv,
  filter: TuiFilter,
  sort: TuiSort,
  better: ReadonlySet<number>,
): TuiView {
  const idx = inv.map((_, i) => i);
  const def = (i: number) => (inv[i] ? itemOf(inv[i]!.itemId) : undefined);
  const shows = (i: number): boolean => {
    const d = def(i);
    if (filter === "all") return true;
    if (!d) return false;
    return filter === "better" ? better.has(i) : d.type === filter;
  };
  const visible = new Set(idx.filter(shows));
  const key = (i: number): [number, number, number] => {
    const d = def(i);
    if (!d) return [1, 0, i]; // ô trống (hoặc món lạ) xuống cuối
    if (sort === "rarity") return [0, -d.rarity, i];
    if (sort === "type") return [0, TYPE_RANK[d.type] * 10 + (4 - d.rarity), i];
    return [0, 0, i];
  };
  const cmp = (a: number, b: number): number => {
    const ka = key(a);
    const kb = key(b);
    return ka[0] - kb[0] || ka[1] - kb[1] || ka[2] - kb[2];
  };
  const shown = idx.filter((i) => visible.has(i));
  const hidden = idx.filter((i) => !visible.has(i));
  // "Theo ô": thứ tự máy chủ nguyên vẹn (kể cả ô trống xen giữa)
  if (sort === "slot") return { order: [...shown, ...hidden], visible };
  return { order: [...shown.sort(cmp), ...hidden], visible };
}

/** Câu thêm vào nhãn đọc của ô có món tốt hơn (mũi tên ▲ không phải cách báo duy nhất). */
export const BETTER_ARIA = "tốt hơn món đang mặc";

/** Bộ lọc còn hiệu lực? ("Tốt hơn" khi hết món tốt hơn thì trở về "Tất cả": không để người chơi kẹt ở danh sách trống.) */
export function effectiveFilter(filter: TuiFilter, counts: Record<TuiFilter, number>): TuiFilter {
  return filter !== "all" && counts[filter] === 0 ? "all" : filter;
}

/**
 * Ô nên chọn khi ô đang chọn bị bộ lọc ẩn (nếu không, phần chi tiết vẫn hiện món đã ẩn kèm nút Vứt / Dùng của nó): ô ĐẦU TIÊN có món trong danh sách đang hiện (theo thứ tự xem);
 * `null` khi ô đang chọn vẫn hiện, hoặc không còn ô nào hiện có món (giữ nguyên, không có gì để chuyển tới).
 */
export function fallbackSelection(view: TuiView, inv: Inv, selected: number): number | null {
  if (view.visible.has(selected)) return null;
  const next = view.order.find((i) => view.visible.has(i) && inv[i] && itemOf(inv[i]!.itemId));
  return next ?? null;
}

// ---------------------------------------------------------------- Khoá món (mục 151.5, #3880; hợp đồng `shared/` #3944, máy chủ #3949)

/** Câu thêm vào nhãn đọc của ô có món đã khoá (biểu tượng khoá không phải cách báo duy nhất). */
export const LOCKED_ARIA = "đã khoá";

export interface LockUi {
  /** Loại món của ô đang chọn; `null` khi ô trống / món lạ */
  itemId: string | null;
  locked: boolean;
  /** Chữ nút: "Khoá" / "Mở khoá" */
  label: string;
  aria: string;
  /** Nút không dùng được (ô trống) */
  disabled: boolean;
  /** Lý do Vứt / Vứt hết bị mờ khi món đang khoá; rỗng khi không khoá */
  dropNote: string;
}

/**
 * Trạng thái nút Khoá của ô đang chọn. Khoá theo LOẠI món (mọi ô cùng loại đều được giữ), nên câu đọc nói rõ điều đó. Client KHÔNG đoán trước: `locked` là danh sách máy chủ gửi
 * (`InvMsg.locked`), bấm nút chỉ gửi ý định `invLock`, chữ nút đổi khi tin `inv` kế tiếp về.
 */
export function lockUi(locked: ReadonlySet<string>, slot: InvSlot | null | undefined): LockUi {
  const def = slot ? itemOf(slot.itemId) : undefined;
  if (!slot || !def)
    return {
      itemId: null,
      locked: false,
      label: "Khoá",
      aria: "Khoá món: chọn một món trước",
      disabled: true,
      dropNote: "",
    };
  const on = locked.has(def.id);
  return {
    itemId: def.id,
    locked: on,
    label: on ? "Mở khoá" : "Khoá",
    aria: on
      ? `Mở khoá ${def.name}: mọi ô cùng loại sẽ vứt, bán, đổi được lại`
      : `Khoá ${def.name}: giữ mọi ô cùng loại, không vứt, bán, đổi, nộp hay làm nguyên liệu (vẫn dùng và mặc được)`,
    disabled: false,
    dropNote: on ? `${def.name} đang khoá: mở khoá trước khi vứt.` : "",
  };
}

/** Bỏ các câu đuôi "tốt hơn món đang mặc" / "đã khoá" khỏi nhãn đọc của ô (`ui.ts` ghi lại nhãn gốc mỗi lần vẽ túi; ở đây chỉ gắn lại đúng một lần). */
export function stripSlotAria(label: string): string {
  let out = label;
  for (let again = true; again;) {
    again = false;
    for (const suffix of [`, ${LOCKED_ARIA}`, `, ${BETTER_ARIA}`]) {
      if (out.endsWith(suffix)) {
        out = out.slice(0, -suffix.length);
        again = true;
      }
    }
  }
  return out;
}

/** Nhãn đọc của ô sau khi gắn dấu: gốc + (tốt hơn) + (đã khoá). */
export function slotAria(base: string, better: boolean, locked: boolean): string {
  return `${stripSlotAria(base)}${better ? `, ${BETTER_ARIA}` : ""}${locked ? `, ${LOCKED_ARIA}` : ""}`;
}
