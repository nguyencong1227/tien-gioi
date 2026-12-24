import { GameMap, type PropDef } from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";
import { squareFree } from "./nav";

const map = (props: PropDef[]) =>
  new GameMap({
    id: "gia",
    name: "Giả",
    seed: 1,
    w: 40,
    h: 40,
    town: { cx: 20, cy: 32, r: 3 },
    tiles: new Uint8Array(1600),
    props,
  });

describe("tìm đường thấy vật đặt tay (#2663)", () => {
  it("vật không phủ tâm ô nào vẫn chặn", () => {
    // trụ trái phủ x 632..652: không trúng tâm ô 19 (x 624) hay 20 (x 656)
    const m = map([{ id: "c", kind: "cua_that", x: 664, y: 384 }]);
    expect(squareFree(m, 642, 372, 1)).toBe(false);
    expect(squareFree(m, 620, 372, 8)).toBe(true);
  });

  it("vật phủ tâm ô không bít cả ô: lối giữa cửa thất vẫn thông", () => {
    const m = map([{ id: "c", kind: "cua_that", x: 640, y: 384 }]);
    expect(squareFree(m, 640, 372, 8)).toBe(true);
    const lu = map([{ id: "l", kind: "lu_tranh", x: 640, y: 384 }]);
    expect(squareFree(lu, 600, 370, 8)).toBe(true);
    expect(squareFree(lu, 604, 370, 8)).toBe(false);
  });
});
