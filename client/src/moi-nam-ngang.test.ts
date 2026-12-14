import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Quét tràn khung 06/12 (điện thoại nằm ngang): hộp lời mời bí cảnh / thách đấu / tông môn neo ĐÁY (cách mép dưới 195 px) và cao ~210 px nên đỉnh lọt khỏi màn thấp
// (844 x 390: -27; 568 x 320: -97 / -39 / -37). Ở nằm ngang cụm nút nằm hai bên / đáy nên hộp lên ĐỈNH màn.
describe("hộp lời mời trên điện thoại nằm ngang: lên đỉnh màn, trần cao + tự cuộn", () => {
  const css = readFileSync(new URL("./style.css", import.meta.url), "utf-8");
  const sel =
    'html[data-input="touch"][data-form="phone"][data-orient="landscape"]\n  :is(.dungeon-invite-box, .duel-invite-box, .sect-invite-box) {';
  const i = css.indexOf(sel);
  const rule = i >= 0 ? css.slice(i, css.indexOf("\n}", i)) : "";

  it("có luật riêng cho ba hộp, chỉ khi cảm ứng + điện thoại + nằm ngang", () => {
    expect(i, "thiếu luật hộp lời mời nằm ngang").toBeGreaterThan(0);
  });
  it("neo đỉnh (top theo lề an toàn), bỏ neo đáy", () => {
    expect(rule).toMatch(/top:\s*max\(8px, env\(safe-area-inset-top\)\)/);
    expect(rule).toMatch(/bottom:\s*auto/);
  });
  it("trần cao theo màn (vh rồi dvh) trừ đỉnh và khe đáy 8 px, tự cuộn", () => {
    expect(rule).toMatch(
      /max-height:\s*calc\(100vh - max\(8px, env\(safe-area-inset-top\)\) - 8px\)/,
    );
    expect(rule).toMatch(
      /max-height:\s*calc\(100dvh - max\(8px, env\(safe-area-inset-top\)\) - 8px\)/,
    );
    expect(rule).toMatch(/overflow-y:\s*auto/);
  });
  it("đứng SAU ba luật điện thoại gốc để thắng độ ưu tiên, và hộp Tổ đội (neo đỉnh sẵn) không bị đụng", () => {
    for (const base of [".dungeon-invite-box {", ".duel-invite-box {", ".sect-invite-box {"]) {
      const at = css.lastIndexOf(`\n  ${base}\n    top: auto;`);
      expect(at, `thiếu luật điện thoại gốc của ${base}`).toBeGreaterThan(0);
    }
    expect(rule).not.toContain("party-invite-box");
  });
});
