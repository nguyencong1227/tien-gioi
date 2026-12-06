import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Quét tràn khung 06/12 (điện thoại nằm ngang): HUD Quyết đấu cao 185 px (đáy 405 khi hiện hộp xác nhận) bắt đầu ở y = 162 nên tràn đáy màn 320 px (và lấn 15 px khỏi màn 390 px khi có hộp xác nhận):
// nút Nhận thua / xác nhận bị cắt ở 320 px. Nay bảng có trần cao theo màn và tự cuộn (cùng cách với HUD Bí cảnh).
describe("HUD Quyết đấu trên điện thoại: trần cao theo màn + tự cuộn", () => {
  const css = readFileSync(new URL("./style.css", import.meta.url), "utf-8");
  const rule = (() => {
    const i = css.indexOf("\n  .duel-hud {\n    top: calc(");
    expect(i, "thiếu luật .duel-hud trong khối điện thoại").toBeGreaterThan(0);
    return css.slice(i, css.indexOf("\n  }", i));
  })();

  it("khối điện thoại: luật .duel-hud nằm trong @media (pointer: coarse), (max-width: 640px)", () => {
    const at = css.indexOf("\n  .duel-hud {\n    top: calc(");
    const media = css.lastIndexOf("@media (pointer: coarse), (max-width: 640px) {", at);
    expect(media).toBeGreaterThan(0);
    expect(css.slice(media, at)).not.toContain("\n}\n"); // cùng một khối @media
  });
  it("có trần cao theo màn (vh rồi dvh) và overflow-y: auto", () => {
    expect(rule).toMatch(/max-height:\s*calc\(100vh - /);
    expect(rule).toMatch(/max-height:\s*calc\(100dvh - /);
    expect(rule).toMatch(/overflow-y:\s*auto/);
  });
  it("trần trừ ĐÚNG đỉnh của bảng (154 + lề an toàn) cộng khe đáy 8 px", () => {
    const top = /top:\s*calc\(max\(8px, env\(safe-area-inset-top\)\) \+ (\d+)px\)/.exec(rule)?.[1];
    expect(top).toBeDefined();
    expect(rule).toContain(`max(8px, env(safe-area-inset-top)) + ${top}px) - 8px)`);
  });
});
