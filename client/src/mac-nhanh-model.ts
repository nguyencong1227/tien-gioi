// Phần thuần của thẻ "mặc nhanh" (mục 151.4, #3884): chọn món để mời và chọn chỗ đặt thẻ. Không đụng DOM.
import type { InvSlot } from "@tien-gioi/shared";
import { bagPicks, type BagPick } from "./dao-the-model";
import type { FullEquip } from "./equip-panel";

/** Món TỐT HƠN HẲN đầu tiên trong các món VỪA NHẬN (`fresh`) còn nằm trong túi; hai món cùng ô thì lấy món hơn. */
export function freshPick(
  fresh: ReadonlySet<string>,
  eq: FullEquip,
  inv: readonly (InvSlot | null)[],
  realm: number,
  tier: number,
): BagPick | null {
  const only = inv.map((s) => (s && fresh.has(s.itemId) ? s : null)); // giữ nguyên chỉ số ô túi
  return bagPicks(eq, only, realm, tier)[0] ?? null;
}

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Khe tối thiểu tới nút khác và mép màn (cũng là bước dò): thẻ tự hiện nên phải xa nút đang bấm dồn */
const GAP = 8;

const overlap = (a: Box, b: Box, gap = 0) =>
  Math.max(0, Math.min(a.x + a.width, b.x + b.width + gap) - Math.max(a.x, b.x - gap)) *
  Math.max(0, Math.min(a.y + a.height, b.y + b.height + gap) - Math.max(a.y, b.y - gap));

/** Thẻ đang đè (hoặc sát quá `GAP`) một nút nào đó không */
export const hitsButton = (card: Box, buttons: readonly Box[]) =>
  buttons.some((b) => overlap(card, b, GAP) > 0);

/**
 * Chỗ đặt thẻ cỡ `width` x `height`: gần góc dưới phải (ngón cái bấm nút; `trai`: góc dưới trái, khi bật "Đổi bên nút") nhất mà không đè nút, người, bảng. Hết chỗ trống thì hi sinh theo thứ tự: bảng chỉ để xem, rồi người, cuối cùng mới tới nút.
 */
export function placeCard(
  vw: number,
  vh: number,
  width: number,
  height: number,
  buttons: readonly Box[],
  panels: readonly Box[],
  trai = false,
): Box {
  // người đứng giữa màn: rộng 120, cao 65 trên / 25 dưới điểm chân, cùng số với `check-hud-cung`
  const me = { x: vw / 2 - 60, y: vh / 2 - 65, width: 120, height: 90 };
  let best = { x: GAP, y: GAP, width, height };
  let bestCost = Infinity;
  for (let y = vh - GAP - height; y >= GAP; y -= GAP)
    for (let x = vw - GAP - width; x >= GAP; x -= GAP) {
      const c = { x, y, width, height };
      let cost = Math.hypot(trai ? x : vw - x - width, vh - y - height) + overlap(c, me) * 100;
      for (const p of panels) cost += overlap(c, p) * 10;
      for (const b of buttons) cost += overlap(c, b, GAP) * 1000;
      if (cost < bestCost) {
        best = c;
        bestCost = cost;
      }
    }
  return best;
}
