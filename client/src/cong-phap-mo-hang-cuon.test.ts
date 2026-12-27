import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Bảng Công pháp ở màn ngang rất thấp (568x320: danh sách chỉ ~105 px): sau khi bấm mở một chiêu, `setSkillsOpen` đưa đầu hàng lên đầu vùng cuộn rồi, nếu nút gắn
// ô vẫn nằm dưới mép, cuộn thêm cho nút cuối chạm mép dưới. Phần chạy thật được kiểm bằng Chrome (`check-skills-panel.mjs`, khung `mobile-xs`); client không có DOM trong
// vitest nên test này canh MÃ NGUỒN để không ai bỏ khối cuộn thêm, đổi điều kiện "chỉ khi nút bị cắt" hay bỏ chặn "không quá nút đầu".
describe("Công pháp: cuộn nút gắn ô của chiêu vừa mở vào khung", () => {
  const ui = readFileSync(new URL("./panels/skills-modal.ts", import.meta.url), "utf-8");
  const body = ui.slice(ui.indexOf("function setSkillsOpen("), ui.indexOf("function skillRowEl("));

  it("sau cuộn đầu hàng, đo hộp của MỌI nút `.sk-slot-btn` trong hàng vừa mở", () => {
    expect(body).toMatch(/r\.querySelectorAll<HTMLElement>\("\.sk-slot-btn"\)/);
    expect(body).toMatch(/btnTop = Math\.min\(btnTop, br\.top\)/);
    expect(body).toMatch(/btnBottom = Math\.max\(btnBottom, br\.bottom\)/);
  });
  it("chỉ cuộn thêm khi nút bị cắt (`cut > 0`) và không quá nút đầu (Math.min)", () => {
    expect(body).toMatch(/const cut = btnBottom - list\.getBoundingClientRect\(\)\.bottom;/);
    expect(body).toMatch(
      /if \(cut > 0\) list\.scrollTop \+= Math\.min\(cut, btnTop - list\.getBoundingClientRect\(\)\.top\);/,
    );
  });
  it("khối nằm trong nhánh `on && scroll` (chỉ khi người chơi bấm, không phải lúc vẽ lại danh sách)", () => {
    const i = body.indexOf("if (on && scroll) {");
    expect(i).toBeGreaterThan(-1);
    expect(body.indexOf("const cut = ", i)).toBeGreaterThan(i);
    expect(body.indexOf("const cut = ", i)).toBeLessThan(body.indexOf("\n  }\n}", i));
  });
});
