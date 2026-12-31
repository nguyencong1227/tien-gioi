// Kiểm đơn vị cho bộ đo bố cục của `e2e-dong-phu.ts` (#3580): chứng minh `findDongPhuLayoutIssues` bắt đủ mọi lỗi tràn màn / che nút.
import { describe, expect, it } from "vitest";
import { findDongPhuLayoutIssues, type DongPhuLayoutSample } from "./e2e-dong-phu";

function okSample(overrides: Partial<DongPhuLayoutSample> = {}): DongPhuLayoutSample {
  return {
    viewport: { w: 1366, h: 768 },
    box: { l: 493, t: 72, r: 873, b: 480, w: 380, h: 408 },
    bodyOverflowX: 0,
    bodyScrollableY: false,
    buttons: [
      {
        label: "Đóng động phủ",
        rect: { l: 820, t: 84, r: 860, b: 124, w: 40, h: 40 },
        inViewport: true,
        inBox: true,
        hitOk: true,
        hitTag: "button.dong-phu-close",
      },
      {
        label: "Nấm Chi Đỏ (5 LT, 2 giờ)",
        rect: { l: 505, t: 180, r: 680, b: 220, w: 175, h: 40 },
        inViewport: true,
        inBox: true,
        hitOk: true,
        hitTag: "button.dong-phu-act",
      },
    ],
    menuButton: {
      visible: true,
      rect: { l: 1260, t: 84, r: 1310, b: 124, w: 50, h: 40 },
      overflow: false,
    },
    ...overrides,
  };
}

describe("findDongPhuLayoutIssues", () => {
  it("mẫu hợp lệ không có vi phạm", () => {
    expect(
      findDongPhuLayoutIssues(okSample(), "desktop", { expectMenuButtonVisible: true }),
    ).toEqual([]);
  });

  it("bắt lỗi thiếu bảng, tràn khung ngang/dọc và tràn ngang thân bảng", () => {
    expect(findDongPhuLayoutIssues(okSample({ box: null }), "desktop")).toHaveLength(1);
    const bad = findDongPhuLayoutIssues(
      okSample({
        viewport: { w: 360, h: 640 },
        box: { l: -12, t: 72, r: 375, b: 660, w: 387, h: 588 },
        bodyOverflowX: 18,
      }),
      "mobile",
    );
    expect(bad.some((m) => m.includes("tràn ngang"))).toBe(true);
    expect(bad.some((m) => m.includes("tràn dọc"))).toBe(true);
    expect(bad.some((m) => m.includes(".dong-phu-body tràn ngang"))).toBe(true);
  });

  it("bắt lỗi nút quá nhỏ, bị phần tử khác che và thiếu/tràn nút menu", () => {
    const sample = okSample({
      buttons: [
        {
          label: "Thu",
          rect: { l: 505, t: 180, r: 525, b: 200, w: 20, h: 20 },
          inViewport: true,
          inBox: true,
          hitOk: false,
          hitTag: "div#hud-menu",
        },
      ],
      menuButton: { visible: false, rect: null, overflow: false },
    });
    const issues = findDongPhuLayoutIssues(sample, "desktop", { expectMenuButtonVisible: true });
    expect(issues.some((m) => m.includes("quá nhỏ"))).toBe(true);
    expect(issues.some((m) => m.includes("bị phần tử khác che (div#hud-menu)"))).toBe(true);
    expect(issues.some((m) => m.includes("#btn-dong-phu"))).toBe(true);
  });
});
