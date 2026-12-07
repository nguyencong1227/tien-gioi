import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// B, 07/12 (A gợi ý ở review #1963): bảng Chỉ dẫn chỉ tự mở MỘT lần; lối mở lại cũ là bấm dòng gợi ý phím `#help`, vốn ẩn trên cảm ứng, cửa sổ <= 760 px và cửa sổ máy tính thấp
// <= 540 px. Nút "Xem lại chỉ dẫn" trong Cài đặt là lối mở lại cho các khung đó. Test này khoá NGUỒN; hành vi thật (chạm / bấm / phím thật, click ma, trả focus) do `check-newbie-guide.mjs` giữ.
describe('nút "Xem lại chỉ dẫn" trong Cài đặt (mở lại bảng Chỉ dẫn khi #help ẩn)', () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf-8");
  const css = readFileSync(new URL("./style.css", import.meta.url), "utf-8");
  const ui = readFileSync(new URL("./ui.ts", import.meta.url), "utf-8");
  const script = readFileSync(
    new URL("../scripts/check-newbie-guide.mjs", import.meta.url),
    "utf-8",
  );
  const fn = (name: string) => {
    const i = ui.indexOf(`\n  ${name}(`);
    expect(i, `thiếu hàm ${name} trong ui.ts`).toBeGreaterThanOrEqual(0);
    return ui.slice(i, ui.indexOf("\n  },", i));
  };

  it('là <button type="button"> thật trong hàng .set-row của bảng Cài đặt', () => {
    const start = html.indexOf('id="settings-modal"');
    const end = html.indexOf("</section>", start);
    const row =
      /<div class="set-row" id="set-guide-row">\s*<span>[^<]+<\/span>\s*<button type="button" id="set-open-guide" class="act-btn">[^<]+<\/button>\s*<\/div>/.exec(
        html,
      );
    expect(row, "thiếu hàng #set-guide-row với nút #set-open-guide").not.toBeNull();
    expect(row!.index).toBeGreaterThan(start);
    expect(row!.index).toBeLessThan(end);
  });

  it("KHÔNG bị ẩn trên cảm ứng / cửa sổ hẹp (đó chính là nơi #help ẩn): chỉ hàng phím tắt, nút phím tắt của bảng và ô ưu tiên mục tiêu bị ẩn ở cảm ứng", () => {
    expect(css).not.toMatch(/#set-(guide-row|open-guide)[^{}]*\{[^}]*display:\s*none/);
    const touchHide = /html\[data-input="touch"\] #set-keys-row,([^{]*)\{\s*display:\s*none;/.exec(
      css,
    );
    expect(touchHide, "thiếu luật ẩn cảm ứng của hàng phím tắt").not.toBeNull();
    expect(touchHide![1]).not.toMatch(/set-guide-row|set-open-guide/);
  });

  it("có viền focus-visible như nút Phím tắt cùng hàng", () => {
    expect(css).toMatch(/#set-open-guide:focus-visible/);
  });

  it("gắn bằng `click` THUẦN, không `bindTap` (bindTap mở ở pointerdown: bảng hiện dưới ngón rồi click ma của cú chạm đóng nó tức thì; #1959 / #1962)", () => {
    expect(ui).not.toMatch(/bindTap\(\s*"set-open-guide"/);
    expect(ui).toMatch(
      /const (\w+) = \$\("set-open-guide"\);\s*\1\?\.addEventListener\("click", \(\) => this\.showNewbieGuide\(true, \1\)\)/,
    );
  });

  it("showNewbieGuide nhận nút đã mở (mặc định #help), đẩy vào modalStack và nhớ; dismissNewbieGuide trả focus về đúng nút đó", () => {
    expect(ui).toMatch(
      /showNewbieGuide\(force = false, opener: HTMLElement \| null = \$\("help"\)\)/,
    );
    const show = fn("showNewbieGuide");
    expect(show).toMatch(/newbieGuideOpener = opener;/);
    expect(show).toMatch(/modalStack\.push\("newbie-guide-modal", opener\)/);
    const dismiss = fn("dismissNewbieGuide");
    expect(dismiss).toMatch(/const opener = newbieGuideOpener \?\? \$\("help"\);/);
    expect(dismiss).toMatch(/newbieGuideOpener = null;/);
    expect(dismiss).toMatch(/returnFocus\(opener\)/);
    expect(dismiss, "không còn trả focus cứng về #help").not.toMatch(/returnFocus\(\$\("help"\)\)/);
  });

  it("kịch bản Chrome còn ca mở lại từ Cài đặt ở khung máy tính thấp 1280x520 và các khung cảm ứng", () => {
    expect(script).toContain("[1280, 520, false, false]");
    expect(script).toContain("reopenFromSettings");
    expect(script).toContain("#help ẩn");
  });
});
