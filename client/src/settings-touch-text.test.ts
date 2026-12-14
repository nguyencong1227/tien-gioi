import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { aimManualOptionLabel } from "./auto-target";

// Chơi thử người mới 06/12, điện thoại cảm ứng: Cài đặt còn nhắc phím và chuột ("Phím 0", "Phím Shift+M", "Ưu tiên mục tiêu hơn chuột", "(Tab, Esc bỏ khoá)")
describe("aimManualOptionLabel: nhãn tuỳ chọn Thủ công theo cách nhập", () => {
  it("cảm ứng: nút Mục tiêu, không Tab / Esc; chuột / bàn phím / thiếu / lạ: giữ chữ cũ", () => {
    expect(aimManualOptionLabel("touch")).toBe("Thủ công: tự khoá mục tiêu (nút Mục tiêu)");
    expect(aimManualOptionLabel("touch")).not.toMatch(/Tab|Esc/);
    for (const v of ["mouse", undefined, null, "", "khac"])
      expect(aimManualOptionLabel(v as string), String(v)).toBe(
        "Thủ công: tự khoá mục tiêu (Tab, Esc bỏ khoá)",
      );
  });
});

describe("Cài đặt: chữ phím / chuột chỉ hiện cho người chơi có phím / chuột", () => {
  // prettier xuống dòng chữ HTML ở chỗ bất kỳ: so sánh sau khi bỏ hết khoảng trắng
  const flat = (x: string) => x.replace(/\s+/g, "");
  const html = flat(readFileSync(new URL("../index.html", import.meta.url), "utf-8"));
  const css = readFileSync(new URL("./style.css", import.meta.url), "utf-8");
  const ui = readFileSync(new URL("./ui.ts", import.meta.url), "utf-8");

  it("'(Phím 0)' của ô tắt tiếng nằm trong .tap-m (ẩn trên cảm ứng)", () => {
    expect(html).toContain(
      flat(
        '<span>Tắt toàn bộ âm thanh<span class="tap-m"> (Phím <b data-key-action="sound.mute">0</b>)</span></span>',
      ),
    );
  });
  it("ô bản đồ nhỏ: bản có phím (.tap-m) và bản cảm ứng 'chạm vẫn mở' (.tap-t)", () => {
    expect(html).toContain(
      flat(
        '<span class="tap-m">Hiện bản đồ nhỏ (Phím <b data-key-action="panel.minimap">Shift+M</b>; tắt thì còn nhãn tên khu, bấm vẫn mở bản đồ lớn)</span>',
      ),
    );
    expect(html).toContain(
      flat(
        '<span class="tap-t">Hiện bản đồ nhỏ (tắt thì còn nhãn tên khu, chạm vẫn mở bản đồ lớn)</span>',
      ),
    );
  });
  it("ô 'Ưu tiên mục tiêu hơn chuột' có id và bị ẩn trên cảm ứng cùng hai mục chỉ dành cho phím", () => {
    expect(html).toContain(flat('<label class="set-row toggle" id="set-prefer-row">'));
    expect(css).toMatch(
      /html\[data-input="touch"\] #set-keys-row,\s*html\[data-input="touch"\] #newbie-btn-keys,\s*html\[data-input="touch"\] #set-prefer-row \{\s*display: none;/,
    );
  });
  it("ui.ts đặt nhãn tuỳ chọn Thủ công theo cách nhập", () => {
    expect(ui).toContain("aimManualOptionLabel(document.documentElement.dataset.input)");
  });
});
