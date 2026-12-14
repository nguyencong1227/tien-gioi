import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Quét tràn khung 06/12 (điện thoại nằm ngang thấp): ở tab Kho đồ của bảng Tông môn, khi đã chọn một món thanh hành động dính đáy (tên món, bộ chỉnh số hai hàng, chữ xem trước, nút Góp / Rút)
// cao ~215 px trong vùng cuộn chỉ 161 (568x320) - 231 px (844x390): che gần hết lưới ô và nửa trên (tên món + bộ chỉnh số) bị cắt. Nay thu còn ~100 px khi màn cao <= 400 px.
describe("kho đồ tông môn: thanh hành động gọn trên điện thoại nằm ngang", () => {
  const css = readFileSync(new URL("./style.css", import.meta.url), "utf-8");
  const LAND = 'html[data-form="phone"][data-orient="landscape"]';
  const i = css.indexOf("@media (max-height: 400px) {\n  " + LAND + " .sect-vault-actions {");
  const block = i >= 0 ? css.slice(i, css.indexOf("\n}\n", i)) : "";
  // prettier có thể ngắt bộ chọn dài thành nhiều dòng: so khớp bỏ qua khoảng trắng
  const ruleOf = (sel: string) => {
    const esc = sel.replace(/[.*+?^${}()|[\]\\[\]"]/g, "\\$&").replace(/ /g, "\\s+");
    const m = new RegExp(`${esc}\\s*(?:,[^{]*)?\\{([^}]*)\\}`).exec(block);
    expect(m, `thiếu luật ${sel}`).not.toBeNull();
    return m![1];
  };

  it("có khối @media (max-height: 400px) và KHÔNG phụ thuộc chuột / chạm (đổi kiểu nhập không làm bố cục nhảy)", () => {
    expect(
      i,
      "thiếu khối @media (max-height: 400px) cho .sect-vault-actions",
    ).toBeGreaterThanOrEqual(0);
    expect(block).not.toContain("data-input");
  });
  it("thanh: lưới hai cột (tên món | nút), đệm nhỏ", () => {
    const r = ruleOf(`${LAND} .sect-vault-actions`);
    expect(r).toMatch(/display:\s*grid/);
    expect(r).toMatch(/grid-template-columns:\s*minmax\(0, 1fr\) auto/);
    expect(r).toMatch(/padding:\s*4px 8px/);
  });
  it("nút Góp / Rút nằm hàng 1 cột 2 (cạnh tên món); bộ chỉnh số và lý do chiếm cả hàng", () => {
    const btn = ruleOf(`${LAND} .sect-vault-actions .sect-primary-btn`);
    expect(btn).toMatch(/grid-column:\s*2/);
    expect(btn).toMatch(/grid-row:\s*1/);
    expect(ruleOf(`${LAND} #sect-vault-qty-box`)).toMatch(/grid-column:\s*1 \/ -1/);
    expect(ruleOf(`${LAND} .sect-vault-why`)).toMatch(/grid-column:\s*1 \/ -1/);
  });
  it("bỏ nút ×100 và chữ xem trước (trừ khi báo lỗi); ô gõ thu cơ sở còn 72 px để một hàng ở 568x320", () => {
    expect(block).toMatch(/\.qty-btn\[aria-label="Nhân một trăm"\]/);
    expect(block).toMatch(/\.qty-note:not\(\.bad\)/);
    expect(ruleOf(`${LAND} .sect-vault-actions .qty-note:not(.bad)`)).toMatch(/display:\s*none/);
    expect(ruleOf(`${LAND} .sect-vault-actions .qty-input`)).toMatch(/flex-basis:\s*72px/);
  });
  it("nhãn nút ×100 trong qty-stepper.ts khớp bộ chọn (không đổi chữ mà quên luật CSS)", () => {
    const src = readFileSync(new URL("./qty-stepper.ts", import.meta.url), "utf-8");
    expect(src).toContain('label: "Nhân một trăm"');
  });
  it("nút Góp / Rút vẫn >= 44 px (luật gốc min-height 44 không bị luật nằm ngang ghi đè)", () => {
    expect(block).not.toMatch(/min-height/);
    expect(css).toMatch(/\.sect-vault-actions \.sect-primary-btn \{[^}]*min-height:\s*44px/);
  });
});
