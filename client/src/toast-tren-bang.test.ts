import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Dòng báo `#toast` phải nằm TRÊN bảng bí cảnh và bảng quyết đấu (ở điện thoại dọc hai bảng chiếm cột trái đúng chỗ dòng báo hiện và từng che 20-70 % dòng báo). Hành vi thật được đo trong Chrome
// bởi `check-dhud-thu-gon.mjs` / `check-duel-hud-ngang.mjs` (`elementFromPoint`); test này canh NGUỒN để ai nâng z-index của bảng cũng phải nâng dòng báo theo, mà không cần Chrome.
describe("dòng báo nằm trên bảng bí cảnh / quyết đấu", () => {
  const css = readFileSync(new URL("./style.css", import.meta.url), "utf-8");
  /** z-index của luật có bộ chọn `selector` đứng ngay đầu dòng (khối đầu tiên khớp). */
  const zOf = (selector: string): number => {
    const esc = selector.replace(/[.*+?^${}()|[\]\\#]/g, "\\$&");
    const m = new RegExp(`(?:^|\\n)${esc} \\{[^}]*?z-index:\\s*(\\d+)`).exec(css);
    expect(m, selector).not.toBeNull();
    return Number(m![1]);
  };
  it("bí cảnh: body.in-dungeon #toast cao hơn .dungeon-hud", () => {
    expect(zOf("body.in-dungeon #toast")).toBeGreaterThan(zOf(".dungeon-hud"));
  });
  it("quyết đấu: body.in-duel #toast cao hơn .duel-hud", () => {
    expect(zOf("body.in-duel #toast")).toBeGreaterThan(zOf(".duel-hud"));
  });
  it("dòng báo vẫn THẤP hơn màn kết quả bí cảnh / quyết đấu (chúng che dòng báo như cũ)", () => {
    expect(zOf("body.in-duel #toast")).toBeLessThan(
      Number(/\.sheet\.duel-end-modal \{[^}]*?z-index:\s*(\d+)/.exec(css)?.[1]),
    );
    expect(zOf("body.in-dungeon #toast")).toBeLessThan(
      Number(/\.sheet\.dungeon-end-modal \{[^}]*?z-index:\s*(\d+)/.exec(css)?.[1]),
    );
  });
});
