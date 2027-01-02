// Đọc hộp HUD cho lề camera (mục 149).
import { describe, expect, it } from "vitest";
import { readHudBoxes } from "./hud-boxes";

const docOf = (left: number, top: number, right: number, bottom: number) =>
  ({
    querySelectorAll: () => [
      {
        closest: () => null,
        getBoundingClientRect: () => ({
          left,
          top,
          right,
          bottom,
          width: right - left,
          height: bottom - top,
        }),
      },
    ],
  }) as unknown as Document;

describe("readHudBoxes: làm tròn ra ngoài theo lưới 8 px", () => {
  it("hộp lệch 1-2 px trong cùng ô lưới cho cùng kết quả, không bao giờ co vào trong", () => {
    const a = readHudBoxes(docOf(9, 10, 201.5, 130), 844, 390);
    expect(a).toEqual([{ left: 8, top: 8, right: 208, bottom: 136 }]);
    expect(readHudBoxes(docOf(10.5, 11, 203, 131), 844, 390)).toEqual(a);
  });
});
