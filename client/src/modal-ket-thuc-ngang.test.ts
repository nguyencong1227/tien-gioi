import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Quét tràn khung 06/12 (điện thoại nằm ngang thấp): màn kết quả Bí cảnh cao hơn màn 146 px ở 568 x 320 nên hai nút nằm dưới nếp gập; hộp "Phiên bản đã cũ" cắt nút "Tải lại trang" (hành động
// DUY NHẤT). Nay hàng nút của kết quả Bí cảnh nằm ngang + dính đáy hộp cuộn, hộp bản cũ gọn lại khi màn cao <= 380 px.
describe("màn kết quả Bí cảnh + hộp Phiên bản đã cũ trên điện thoại nằm ngang", () => {
  const css = readFileSync(new URL("./style.css", import.meta.url), "utf-8");
  const LAND = 'html[data-input="touch"][data-form="phone"][data-orient="landscape"]';
  // prettier có thể ngắt bộ chọn dài thành nhiều dòng: so khớp bỏ qua khoảng trắng
  const ruleOf = (sel: string) => {
    const esc = sel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/ /g, "\\s+");
    const m = new RegExp(`\\n${esc}\\s*\\{`).exec(css);
    expect(m, `thiếu luật ${sel}`).not.toBeNull();
    return css.slice(m!.index, css.indexOf("\n}", m!.index));
  };

  it("hàng nút kết quả Bí cảnh: nằm NGANG, dính đáy, nền đặc, bù lề hộp (không để nội dung cuộn lộ ra hai bên)", () => {
    const r = ruleOf(`${LAND} .sheet.dungeon-end-modal .dend-actions`);
    expect(r).toMatch(/flex-direction:\s*row/);
    expect(r).toMatch(/position:\s*sticky/);
    expect(r).toMatch(/bottom:\s*-18px/);
    expect(r).toMatch(/margin:\s*0 -16px -18px/);
    expect(r).toMatch(/background:\s*rgba\(18, 15, 24, 0\.98\)/); // cùng nền với .sheet.dungeon-end-modal
  });
  it("bù lề khớp padding của hộp (24 / 16 ở khối điện thoại; nền khớp luật gốc)", () => {
    expect(css).toMatch(
      /\.sheet\.dungeon-end-modal \{[^}]*background:\s*rgba\(18, 15, 24, 0\.98\)/,
    );
    expect(css).toMatch(
      /@media \(pointer: coarse\), \(max-width: 640px\) \{[\s\S]*?\.sheet\.dungeon-end-modal \{\s*padding: 24px 16px;/,
    );
  });
  it("hộp Phiên bản đã cũ: chỉ khi màn cao <= 380 px (cảm ứng + điện thoại + nằm ngang) bỏ chữ trang trí và thu khoảng đệm", () => {
    const i = css.indexOf("@media (max-height: 380px) {\n  " + LAND + " .outdated-icon {");
    expect(i, "thiếu khối @media (max-height: 380px) cho hộp bản cũ").toBeGreaterThanOrEqual(0);
    const block = css.slice(i, css.indexOf("\n}\n", i));
    expect(block).toMatch(/\.outdated-icon \{\s*display: none;/);
    expect(block).toMatch(/\.outdated-body \{\s*padding: 12px 16px;/);
    expect(block).toMatch(/\.outdated-footer \{\s*padding: 8px 16px 12px;/);
  });
});
