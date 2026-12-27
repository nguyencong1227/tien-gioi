import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { skipTitleText, tapVerb } from "./dialog-opt";

describe("tapVerb / skipTitleText: chạm hay nhấp theo cách nhập (chơi thử người mới 06/12)", () => {
  it("cảm ứng: Chạm; chuột / bàn phím / thiếu / lạ: Nhấp", () => {
    expect(tapVerb("touch")).toBe("Chạm");
    for (const v of ["mouse", undefined, null, "", "khac"])
      expect(tapVerb(v as string), String(v)).toBe("Nhấp");
  });
  it("tooltip thân hộp thoại theo cùng quy tắc", () => {
    expect(skipTitleText("touch")).toBe("Chạm để tua nhanh chữ");
    expect(skipTitleText("mouse")).toBe("Nhấp để tua nhanh chữ");
    expect(skipTitleText(undefined)).toBe("Nhấp để tua nhanh chữ");
  });
});

describe("chữ tĩnh của index.html và chữ động của ui.ts không còn bắt người chơi chuột 'chạm'", () => {
  // prettier xuống dòng chữ HTML ở chỗ bất kỳ: so sánh sau khi bỏ hết khoảng trắng
  const flat = (x: string) => x.replace(/\s+/g, "");
  const html = flat(readFileSync(new URL("../index.html", import.meta.url), "utf-8"));
  const css = readFileSync(new URL("./style.css", import.meta.url), "utf-8");
  const ui =
    readFileSync(new URL("./ui.ts", import.meta.url), "utf-8") +
    readFileSync(new URL("./panels/char-modal.ts", import.meta.url), "utf-8");
  const T = '<span class="tap-t">Chạm</span><span class="tap-m">Nhấp</span>';
  const t = '<span class="tap-t">chạm</span><span class="tap-m">nhấp</span>';

  it("gợi ý nhiệm vụ, phụ đề bảng nhân vật, tiêu đề trang bị trong túi: cả hai bản, CSS chọn theo data-input", () => {
    expect(html).toContain(
      flat(`<small id="qt-hint" class="qt-hint" hidden>${T} vào một nhiệm vụ để chỉ đường</small>`),
    );
    expect(html).toContain(flat(`>${T} trang bị để mặc hoặc tháo · Linh thạch:`));
    expect(html).toContain(flat(`<b>Trang bị trong túi (${t} để so sánh / mặc)</b>`));
    expect(css).toMatch(
      /html\[data-input="touch"\] \.tap-m,\s*html:not\(\[data-input="touch"\]\) \.tap-t \{\s*display: none;/,
    );
  });
  it("tooltip mặc định của thân hộp thoại nói 'Nhấp' (JS đặt lại theo cách nhập mỗi lần mở)", () => {
    expect(html).toContain(flat('<div id="dlg-body" tabindex="-1" title="Nhấp để tua nhanh chữ">'));
    expect(ui).toContain(
      '$("dlg-body").title = skipTitleText(document.documentElement.dataset.input);',
    );
  });
  it("gợi ý tháo trang bị đi qua tapVerb, không còn 'Chạm tháo' viết cứng", () => {
    expect(ui).toContain("${tapVerb(document.documentElement.dataset.input)} tháo`");
    expect(ui).not.toContain("· Chạm tháo");
  });
});
