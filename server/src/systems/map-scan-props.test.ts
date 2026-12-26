import { GameMap, T, type PropDef, type TownRect } from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";
import { reachableFromTown } from "./map-scan";

const W = 40;
/** Tường đá ngang ở hàng 12, chừa đúng ô 20; phía nam là trấn. */
const map = (props?: PropDef[], walls?: TownRect[]) => {
  const tiles = new Uint8Array(W * W);
  for (let x = 0; x < W; x++) if (x !== 20) tiles[12 * W + x] = T.Rock;
  return new GameMap({
    id: "gia",
    name: "Giả",
    seed: 1,
    w: W,
    h: W,
    town: { cx: 20, cy: 32, r: 3 },
    tiles,
    props,
    walls,
  });
};
const BAC = 5 * W + 20;

describe("kiểm đi tới được thấy vật đặt tay (#2663)", () => {
  it("không có vật: qua khe sang bờ bắc", () => {
    expect(reachableFromTown(map())[BAC]).toBe(1);
  });

  it("vật bịt khe: bờ bắc không tới được, bờ nam vẫn tới được", () => {
    const seen = reachableFromTown(map([{ id: "l", kind: "lu_tranh", x: 656, y: 412 }]));
    expect(seen[BAC]).toBe(0);
    expect(seen[20 * W + 20]).toBe(1);
  });

  it("vật ở xa khe: không đổi kết quả so với không có vật", () => {
    const seen = reachableFromTown(map([{ id: "t", kind: "tran_do", x: 200, y: 200 }]));
    expect(seen).toEqual(reachableFromTown(map()));
  });

  it("nhà bịt khe (`walls`, #3175): bờ bắc không tới được, dù bản đồ có vật đặt tay hay không", () => {
    const nha = [{ x: 19, y: 13, w: 3, h: 2 }];
    for (const props of [undefined, [{ id: "t", kind: "tran_do", x: 200, y: 200 } as const]]) {
      const seen = reachableFromTown(map(props, nha));
      expect(seen[BAC]).toBe(0);
      expect(seen[13 * W + 20]).toBe(0); // ô trong nhà
      expect(seen[20 * W + 20]).toBe(1);
    }
  });
});
