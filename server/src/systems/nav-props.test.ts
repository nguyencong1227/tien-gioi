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
  it("vùng chặn so đúng chữ nhật, không quy theo tâm ô", () => {
    // trụ trái phủ x 600..632: chờm sang ô 18 (576..608) mà không trúng tâm ô đó (x 592)
    const m = map([{ id: "c", kind: "cua_that", x: 664, y: 384 }]);
    expect(squareFree(m, 602, 372, 1)).toBe(false);
    expect(squareFree(m, 590, 372, 8)).toBe(true);
  });

  it("vật không bít lối cạnh nó: lối giữa cửa thất vẫn thông", () => {
    const m = map([{ id: "c", kind: "cua_that", x: 640, y: 384 }]);
    expect(squareFree(m, 640, 372, 8)).toBe(true);
    const lu = map([{ id: "l", kind: "lu_tranh", x: 640, y: 384 }]);
    expect(squareFree(lu, 573, 370, 8)).toBe(true);
    expect(squareFree(lu, 575, 370, 8)).toBe(false);
  });
});
