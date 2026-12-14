import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Ô xác nhận GIẢI TÁN tông môn (bảng Tông môn, tab Tổng quan) trên điện thoại. Hành vi thật được kiểm bằng Chrome ở `check-sect-confirm.mjs` (chạm / phím thật, sáu
// khung nhìn gồm 568x320); client không có DOM trong vitest nên test này canh MÃ NGUỒN để không ai bỏ guard chống click ma, bỏ cuộn vào tầm nhìn, quên trả nút khi Esc,
// hay hạ nút trở lại dưới 44 px.
describe("ô xác nhận giải tán tông môn: guard, cuộn, Esc, cỡ nút", () => {
  const ui = readFileSync(new URL("./ui.ts", import.meta.url), "utf-8");
  const css = readFileSync(new URL("./style.css", import.meta.url), "utf-8");

  it("disbandGuard là createConfirmGuard và được nuôi bằng mọi pointerdown / pointerup toàn trang", () => {
    expect(ui).toMatch(/const disbandGuard = createConfirmGuard\(\);/);
    expect(ui).toMatch(/dropGuard\.pointerDown\(n\);\s*disbandGuard\.pointerDown\(n\);/);
    expect(ui).toMatch(/dropGuard\.pointerUp\(n\);\s*disbandGuard\.pointerUp\(n\);/);
  });
  it("nút mở bỏ click ma sau khi Huỷ, mở ô thì ghi guard.open và cuộn ô vào tầm nhìn", () => {
    expect(ui).toMatch(
      /bindTap\("sect-btn-disband", \(\) => \{\s*if \(disbandGuard\.ignoreAfterClose\(performance\.now\(\)\)\) return;/,
    );
    expect(ui).toMatch(
      /box\.hidden = false;\s*disbandGuard\.open\(performance\.now\(\)\);[^]*?box\.scrollIntoView\(\{ block: "nearest" \}\);/,
    );
  });
  it("Huỷ và Xác nhận giải tán bỏ click ma vừa sau khi mở ô; Huỷ / Xác nhận ghi guard.closed", () => {
    // `(?:(?!bindTap\()[^])*?`: chỉ khớp TRONG thân handler của chính nút đó (không "mượn" `closed` của handler đứng sau: đột biến bỏ `closed` ở Huỷ từng xanh nhầm, A 06/12)
    for (const id of ["sect-btn-disband-cancel", "sect-btn-disband-confirm"]) {
      expect(ui).toMatch(
        new RegExp(
          `bindTap\\("${id}", \\(\\) => \\{\\s*if \\(disbandGuard\\.ignoreInside\\(performance\\.now\\(\\)\\)\\) return;(?:(?!bindTap\\()[^])*?disbandGuard\\.closed\\(performance\\.now\\(\\)\\);`,
        ),
      );
    }
    // "Xác nhận" gọi onSectDisband SAU khi guard cho qua (không gọi trước dòng ignoreInside)
    const i = ui.indexOf('bindTap("sect-btn-disband-confirm"');
    expect(ui.indexOf("ignoreInside", i)).toBeLessThan(ui.indexOf("onSectDisband?.()", i));
  });
  it("Esc (closeSectDisbandConfirm) trả lại nút Giải tán tông môn như nút Huỷ", () => {
    const i = ui.indexOf("closeSectDisbandConfirm(): boolean {");
    expect(i).toBeGreaterThan(-1);
    const body = ui.slice(i, ui.indexOf("closeDhudLeaveConfirm(): boolean {", i));
    expect(body).toMatch(
      /el\.hidden = true;[^]*?\$\("sect-btn-disband"\);\s*if \(btn\) btn\.hidden = false;/,
    );
  });
  it("khối cảm ứng: nút hành động thành viên và nút nhỏ >= 44 px", () => {
    const i = css.indexOf("/* Responsive di động cho Tông Môn (390x844, #246) */");
    expect(i).toBeGreaterThan(-1);
    const block = css.slice(i, css.indexOf("/* Modal Client quá cũ", i));
    expect(block).toMatch(/\.sect-action-btn \{\s*min-height: 44px;/);
    expect(block).toMatch(/\.sect-tiny-btn,\s*\.sect-small-btn \{\s*min-height: 44px;/);
  });
});
