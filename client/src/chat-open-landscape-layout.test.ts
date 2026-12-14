import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// B, 07/12 (đo bằng `check-chuot-thap.mjs` + CDP): ở cửa sổ NGANG THẤP (<= 540 px) mà HẸP, chat MỞ (y 6-212 máy tính / 6-157 điện thoại, đặt giữa mép trên) chồng hàng 8 nút HUD
// (#hud-menu-items, ~386 px, y từ ~124 / 129 px) của cột phải: 16 px (1100) / 66 (1000) / 99 (900) / 117 (844x390) / 152 px (740x360). Cột phải có z-index 10, chat 5, nên phần đáy chat
// (log + ô nhập) bị nút che và NHẬN MẤT lần chạm: ở 740x360 tâm ô nhập rơi trúng hàng nút. Không còn chỗ ngang nên chat mở bị chặn chiều CAO để đáy nằm trên hàng nút; log co lại và cuộn.
// Test này khoá nguồn CSS; số đo thật (Chrome, cả khung máy tính lẫn điện thoại ngang) do `check-chuot-thap.mjs` giữ.
describe("chat MỞ ở cửa sổ ngang thấp và hẹp: đáy chat nằm trên hàng nút HUD", () => {
  const css = readFileSync(new URL("./style.css", import.meta.url), "utf-8");
  const m =
    /@media \(orientation: landscape\) and \(max-height: 540px\) and \(max-width: (\d+)px\) \{([\s\S]*?)\n\}\n/.exec(
      css,
    );
  const block = m?.[2] ?? "";
  const rule = (sel: string) => {
    const i = block.indexOf(`\n  ${sel} {`);
    expect(i, `thiếu luật ${sel} trong khối @media chat mở`).toBeGreaterThanOrEqual(0);
    return block.slice(i, block.indexOf("}", i));
  };
  const px = (decl: string, prop: string) =>
    Number(new RegExp(`\\n\\s*${prop}:\\s*(\\d+)px`).exec(decl)?.[1]);
  const OPEN = "#chat:is(:not(.collapsed), .typing)";

  it("có khối @media landscape + max-height 540 + max-width; mốc rộng phủ tới chỗ hai mép chạm nhau (~1132 px = 2 x (396 + 170))", () => {
    expect(
      m,
      "thiếu khối @media (orientation: landscape) and (max-height: 540px) and (max-width: ...)",
    ).not.toBeNull();
    expect(Number(m![1])).toBeGreaterThanOrEqual(1132);
  });
  it("chat mở (không thu gọn HOẶC đang gõ) xếp cột và cao tối đa 112 px: đáy ~118 px, hàng nút của máy tính bắt đầu ~124 px", () => {
    const r = rule(OPEN);
    expect(r).toMatch(/display:\s*flex;/);
    expect(r).toMatch(/flex-direction:\s*column;/);
    const cap = px(r, "max-height");
    expect(cap, "thiếu max-height của chat mở").toBeGreaterThan(0);
    expect(cap, "đáy chat (6 + cap) phải còn khe trên hàng nút 124 px").toBeLessThanOrEqual(112);
  });
  it("cảm ứng: trần 120 px (nội dung tối thiểu: nút thu gọn 32 + log 1 dòng 24 + ô nhập 44 + đệm; thấp hơn thì đáy ô nhập tràn khung) và vẫn trên hàng nút điện thoại (~129 px)", () => {
    const r = rule(`html[data-input="touch"] ${OPEN}`);
    const cap = px(r, "max-height");
    expect(cap).toBeGreaterThanOrEqual(120);
    expect(6 + cap, "đáy chat phải trên hàng nút điện thoại (y ~129)").toBeLessThanOrEqual(126);
  });
  it("log co lại (flex) nhưng còn ít nhất MỘT dòng, vẫn cuộn như mọi khi", () => {
    const r = rule(`${OPEN} #chat-log`);
    expect(r).toMatch(/flex:\s*1 1 auto;/);
    expect(r).toMatch(/min-height:\s*calc\(1\.4em \+ 4px\);/);
    expect(css).toMatch(/#chat-log \{[^}]*overflow-y:\s*auto;/);
  });
  it("chat THU GỌN (một dòng) không đổi: luật một dòng còn nguyên và không bị ép cao tối đa", () => {
    expect(css).toMatch(
      /#chat\.collapsed:not\(\.typing\) #chat-log \{[^}]*height:\s*calc\(1\.4em \+ 4px\);/,
    );
    expect(block).not.toMatch(/#chat\.collapsed(?!\))/);
  });

  it("kịch bản đo còn có khung máy tính hẹp-thấp và khung điện thoại ngang (đổi khung thì sửa cả luật này)", () => {
    const script = readFileSync(
      new URL("../scripts/check-chuot-thap.mjs", import.meta.url),
      "utf-8",
    );
    for (const f of ["[1100, 520]", "[1000, 500]", "[900, 500]"])
      expect(script, `FRAMES thiếu khung ${f}`).toContain(f);
    const phone = /const PHONE_FRAMES = \[([\s\S]*?)\];/.exec(script)?.[1] ?? "";
    for (const f of ["[932, 430]", "[844, 390]", "[740, 360]"])
      expect(phone, `PHONE_FRAMES thiếu khung ${f}`).toContain(f);
  });
});
