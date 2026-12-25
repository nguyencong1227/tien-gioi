// Canh nối dây của phần tủ đồ cho ô GỐC (#2658 phần c): giao diện DOM không chạy được ở môi trường node, nên canh mã nguồn; hành vi thật do `e2e:tu-do` (Chrome) kiểm.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), "utf8");
const panel = read("./panels/wardrobe-modal.ts");
const ui = read("./wardrobe-ui.ts");
const css = read("./style.css");
const html = read("../index.html");

describe("tủ đồ: ô gốc (mặt, tóc) và hàng màu diện mạo", () => {
  it("panel: vẽ ba hàng màu diện mạo cùng hàng nhuộm, và bộ nghe nút kiểm khoá ô theo ROOT_PALETTE_KEYS rồi đi qua paletteChange (luật wear)", () => {
    expect(panel).toContain('fillRootPalette($("wd-pal"), current!)');
    expect(panel.indexOf("fillRootPalette(")).toBeLessThan(panel.indexOf("fillDye("));
    const h = panel.slice(
      panel.indexOf('$("wd-pal").addEventListener'),
      panel.indexOf('$("wd-dye").addEventListener'),
    );
    expect(h).toContain("[data-pal-step]");
    expect(h).toContain("(ROOT_PALETTE_KEYS as readonly string[]).includes(key)");
    expect(h).toContain("paletteChange(");
    expect(h).toContain("apply(");
  });

  it("hàng màu diện mạo dùng khoá / lớp RIÊNG (`wd-pal-row`, `data-pal-*`), không lẫn hàng nhuộm `wd-dye-row` mà kịch bản kiểm đếm", () => {
    const f = ui.slice(ui.indexOf("export function fillRootPalette"));
    expect(f).toContain('"wd-pal-row"');
    expect(f).toContain("dataset.palKey");
    expect(f).toContain("dataset.palStep");
    expect(f).not.toContain("wd-dye-row");
    expect(f).toContain("lookSwatchColor(");
    // không `innerHTML` ở phần DOM (tên / mô tả lấy từ bảng của shared)
    expect(ui).not.toMatch(/\.innerHTML\s*=/);
    expect(html).toMatch(/id="wd-pal"/);
  });

  it("danh sách mục: ô gốc KHÔNG có dòng 'Không đeo'; ô ngoại trang vẫn có; ô gốc không đánh dấu `has-worn`", () => {
    const f = ui.slice(
      ui.indexOf("export function fillItems"),
      ui.indexOf("export function fillDye"),
    );
    expect(f).toContain("if (!sv.required) {");
    expect(f.indexOf("if (!sv.required) {")).toBeLessThan(f.indexOf('"Không đeo"'));
    expect(ui).toContain("v.worn !== 0 && !v.required");
  });

  it("CSS: nút của hàng màu diện mạo >= 40 px (chung quy tắc với hàng nhuộm)", () => {
    const m = /\.wd-pal-row button,\s*\.wd-dye-row button \{([^}]*)\}/.exec(css)?.[1] ?? "";
    expect(Number(/min-width:\s*(\d+)px/.exec(m)?.[1])).toBeGreaterThanOrEqual(40);
    expect(Number(/min-height:\s*(\d+)px/.exec(m)?.[1])).toBeGreaterThanOrEqual(40);
  });
});
