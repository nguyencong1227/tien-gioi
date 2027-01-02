// Kiểm đơn vị cho `panel-layout-kit.ts`: chứng minh bộ kiểm bố cục hộp / bảng nổi trên điện thoại BẮT được từng loại lỗi (không chỉ "đạt khi đúng").
import { describe, expect, it } from "vitest";
import { findPanelLayoutIssues, measurePanelExpr, type PanelSample } from "./panel-layout-kit";

const rect = (l: number, t: number, r: number, b: number) => ({
  l,
  t,
  r,
  b,
  w: r - l,
  h: b - t,
});

/** Hộp Kỳ ngộ ở 360x640 như đo thật (12,72)-(348,318); nút chiêu ở (190,470)-(346,626). */
function okSample(over: Partial<PanelSample> = {}): PanelSample {
  return {
    viewport: { w: 360, h: 640 },
    box: rect(12, 72, 348, 318),
    bodyOverflowX: 0,
    buttons: [
      {
        label: "Gỡ chuông xuống",
        rect: rect(25, 221, 168, 261),
        inViewport: true,
        inBox: true,
        hitOk: true,
        hitTag: "button.ky-ngo-choice",
      },
    ],
    controls: [
      { id: "sk-slash", rect: rect(190, 470, 346, 626) },
      { id: "btn-target", rect: rect(290, 410, 346, 460) },
    ],
    ...over,
  };
}

describe("findPanelLayoutIssues", () => {
  it("mẫu đạt: không vi phạm", () => {
    expect(findPanelLayoutIssues(okSample(), "t", { controlsFree: true })).toEqual([]);
  });

  it("không thấy hộp", () => {
    expect(findPanelLayoutIssues(okSample({ box: null }), "t")).toEqual(["t: không thấy hộp"]);
  });

  it("hộp tràn ngang / dọc", () => {
    const wide = findPanelLayoutIssues(okSample({ box: rect(12, 72, 380, 318) }), "t");
    expect(wide.join("|")).toContain("tràn ngang");
    const tall = findPanelLayoutIssues(okSample({ box: rect(12, 72, 348, 700) }), "t");
    expect(tall.join("|")).toContain("tràn dọc");
  });

  it("nội dung tràn ngang > 2 px", () => {
    expect(findPanelLayoutIssues(okSample({ bodyOverflowX: 3 }), "t").join("|")).toContain(
      "nội dung tràn ngang",
    );
    expect(findPanelLayoutIssues(okSample({ bodyOverflowX: 2 }), "t")).toEqual([]);
  });

  it("không có nút nào", () => {
    expect(findPanelLayoutIssues(okSample({ buttons: [] }), "t").join("|")).toContain(
      "không đo được nút nào",
    );
  });

  it("nút quá nhỏ / ngoài khung / ngoài hộp / bị che", () => {
    const b = okSample().buttons[0]!;
    const bad = (over: Partial<typeof b>) =>
      findPanelLayoutIssues(okSample({ buttons: [{ ...b, ...over }] }), "t").join("|");
    expect(bad({ rect: rect(25, 221, 45, 261) })).toContain("quá nhỏ");
    expect(bad({ rect: rect(25, 221, 168, 250) })).toContain("quá nhỏ");
    expect(bad({ inViewport: false })).toContain("ngoài khung nhìn");
    expect(bad({ inBox: false })).toContain("tràn ra khỏi hộp");
    expect(bad({ hitOk: false, hitTag: "div#joyzone" })).toContain("bị phần tử khác che");
  });

  it("hộp đè nút chiêu / Mục tiêu chỉ bị bắt khi controlsFree", () => {
    const low = okSample({ box: rect(12, 300, 348, 560) }); // phủ cả hai
    const issues = findPanelLayoutIssues(low, "t", { controlsFree: true });
    expect(issues.join("|")).toContain("#sk-slash");
    expect(issues.join("|")).toContain("#btn-target");
    // Bảng chiếm màn (Linh thú) được phép phủ nút điều khiển
    expect(findPanelLayoutIssues(low, "t")).toEqual([]);
  });

  it("chỉ chạm mép (không giao) thì không tính là đè", () => {
    const touching = okSample({ box: rect(12, 72, 348, 410) }); // đáy = đỉnh #btn-target (410)
    expect(findPanelLayoutIssues(touching, "t", { controlsFree: true })).toEqual([]);
  });
});

describe("measurePanelExpr", () => {
  it("biểu thức là mã JS hợp lệ và mang đủ bộ chọn + id điều khiển", () => {
    const expr = measurePanelExpr(".ky-ngo-box", ".ky-ngo-body");
    expect(() => new Function(`return ${expr}`)).not.toThrow();
    expect(expr).toContain('".ky-ngo-box"');
    expect(expr).toContain('".ky-ngo-body"');
    expect(expr).toContain('"sk-slash"');
    expect(expr).toContain('"btn-target"');
  });
});
