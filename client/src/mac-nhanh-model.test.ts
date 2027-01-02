import { describe, expect, it } from "vitest";
import { ITEMS, type InvSlot } from "@tien-gioi/shared";
import { equipmentOf } from "./equip-panel";
import { freshPick, hitsButton, placeCard, type Box } from "./mac-nhanh-model";

// hai vũ khí Luyện Khí chỉ cộng công: món sau hơn hẳn món trước
const swords = ITEMS.filter(
  (i) =>
    i.equip?.slot === "weapon" &&
    i.equip.reqRealm <= 1 &&
    Object.keys(i.equip.stats).join() === "atk",
).sort((a, b) => a.equip!.stats.atk! - b.equip!.stats.atk!);
const weak = swords[0]!.id;
const strong = swords.at(-1)!.id;
const bag = (...ids: (string | null)[]): (InvSlot | null)[] =>
  ids.map((itemId) => (itemId ? { itemId, qty: 1 } : null));
const none = equipmentOf({});

describe("freshPick: chỉ mời món vừa nhận và tốt hơn hẳn", () => {
  it("dữ liệu thử có hai vũ khí khác bậc", () => {
    expect(weak).not.toBe(strong);
  });

  it("trả đúng chỉ số ô túi; món cũ trong túi (không vừa nhận) thì không mời", () => {
    const inv = bag(null, strong, null, weak);
    expect(freshPick(new Set([weak]), none, inv, 1, 8)).toMatchObject({ itemId: weak, index: 3 });
    expect(freshPick(new Set(), none, inv, 1, 8)).toBeNull();
  });

  it("nhận hai món cùng ô: mời món hơn", () => {
    const p = freshPick(new Set([weak, strong]), none, bag(weak, strong), 1, 8);
    expect(p).toMatchObject({ itemId: strong, index: 1 });
  });

  it("món kém hơn, chưa đủ cảnh giới, hoặc đã rời túi: không mời", () => {
    const worn = equipmentOf({ weapon: strong });
    expect(freshPick(new Set([weak]), worn, bag(weak), 1, 8)).toBeNull();
    expect(freshPick(new Set([strong]), none, bag(strong), 0, 0)).toBeNull();
    expect(freshPick(new Set([strong]), none, bag(null), 1, 8)).toBeNull();
  });
});

describe("placeCard: gần ngón cái phải, không đè nút / người", () => {
  const W = 228;
  const H = 64;
  const at = (p: { x: number; y: number }): Box => ({ ...p, width: W, height: H });
  const hit = (a: Box, b: Box) =>
    a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

  it("màn trống: sát góc dưới phải, trong màn", () => {
    expect(placeCard(390, 844, W, H, [], [])).toMatchObject({ x: 390 - 8 - W, y: 844 - 8 - H });
  });

  it("đổi bên nút: sát góc dưới trái", () => {
    expect(placeCard(390, 844, W, H, [], [], true).x).toBeLessThan(16);
  });

  it("né cụm nút góc dưới phải (giữ khe) và né người đứng giữa màn", () => {
    const btns = [{ x: 190, y: 560, width: 190, height: 270 }];
    const c = at(placeCard(390, 844, W, H, btns, []));
    expect(hitsButton(c, btns)).toBe(false);
    expect(hit(c, { x: 195 - 60, y: 422 - 65, width: 120, height: 90 })).toBe(false);
  });

  it("hết chỗ trống: đè bảng chỉ để xem chứ không đè nút", () => {
    const btns = [{ x: 0, y: 100, width: 360, height: 540 }];
    const panels = [{ x: 0, y: 0, width: 360, height: 100 }];
    const c = at(placeCard(360, 640, W, H, btns, panels));
    expect(hitsButton(c, btns)).toBe(false);
    expect(hit(c, panels[0]!)).toBe(true);
  });
});
