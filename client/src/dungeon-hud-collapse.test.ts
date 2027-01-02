import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  CHAT_PREF_KEY,
  DUNGEON_HUD_PREF_KEY,
  MINIMAP_PREF_KEY,
  PARTY_PREF_KEY,
  TRACKER_PREF_KEY,
} from "./gfx/hud-compact";

// Chơi thử người mới 06/12 (điện thoại): HUD Bí cảnh chiếm 218 x 288 px (19 % màn 390 x 844, 34 % màn 320 x 568) ngay trên-trái màn chơi, che quái / đồng đội giữa trận và không gập lại được.
// Nay có nút thu gọn trong hàng "Yêu thú hộ vệ còn lại" (chỉ ở bố cục điện thoại), nhớ lựa chọn; từ #4001 chưa chọn thì màn hẹp THU GỌN (bảng mở che thanh máu và cả con trùm ở màn dọc).
describe("HUD Bí cảnh trên điện thoại: nút thu gọn", () => {
  const css = readFileSync(new URL("./style.css", import.meta.url), "utf-8");
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf-8");
  const ui = readFileSync(new URL("./ui.ts", import.meta.url), "utf-8");

  // khối @media của bố cục điện thoại có luật `.dungeon-hud { width: 218px`
  const mediaStart = css.lastIndexOf(
    "@media (pointer: coarse), (max-width: 640px) {",
    css.indexOf("width: 218px;", css.indexOf("\n  .dungeon-hud {\n    top: calc(")),
  );
  const mediaEnd = css.indexOf("\n}\n", mediaStart);
  const phone = css.slice(mediaStart, mediaEnd);

  it("khoá lưu riêng, không trùng khoá của Nhiệm vụ / Tổ đội / Chat / bản đồ nhỏ", () => {
    expect(DUNGEON_HUD_PREF_KEY).toBe("tg_dhud_open");
    expect(
      new Set([
        TRACKER_PREF_KEY,
        PARTY_PREF_KEY,
        CHAT_PREF_KEY,
        MINIMAP_PREF_KEY,
        DUNGEON_HUD_PREF_KEY,
      ]).size,
    ).toBe(5);
  });

  it("nút là <button> trong hàng thống kê, có tên đọc được và aria-expanded / aria-controls", () => {
    const row = /<div class="dhud-stats-row">([\s\S]*?)\n {8}<\/div>/.exec(html)?.[1] ?? "";
    expect(row).toMatch(/<button[^>]*id="dhud-btn-toggle"/);
    expect(row).toMatch(/type="button"/);
    expect(row).toMatch(/aria-label="[^"]+"/);
    expect(row).toMatch(/aria-controls="dungeon-hud"/);
    expect(row).toMatch(/aria-expanded="true"/);
  });

  it("ui.ts nối nút với khoá riêng và chưa chọn thì theo độ gọn của màn như các bảng khác (#4001)", () => {
    const i = ui.indexOf("key: DUNGEON_HUD_PREF_KEY");
    expect(i, "thiếu setupPanelPref cho HUD Bí cảnh").toBeGreaterThan(0);
    const block = ui.slice(i, i + 400);
    expect(block).toMatch(/toggleId: "dhud-btn-toggle"/);
    expect(ui).not.toMatch(/fallbackOpen/);
    expect(ui).toMatch(/const isOpen = \(\) => panelOpen\(pref, getDisplay\(\)\);/);
    expect(block).toMatch(/classList\.toggle\("collapsed", !open\)/);
    expect(block).toMatch(/aria-expanded/);
  });

  it("nút ẩn mặc định (máy tính không có nút); chỉ khối điện thoại cho hiện, vùng chạm >= 40 px", () => {
    expect(css).toMatch(/\n\.dhud-btn-toggle \{\s*display: none;\s*\}/);
    expect(mediaStart).toBeGreaterThan(0);
    const rule = /\n {2}\.dhud-btn-toggle \{([^}]*)\}/.exec(phone)?.[1] ?? "";
    expect(rule).toMatch(/display:\s*flex/);
    expect(Number(/min-width:\s*(\d+)px/.exec(rule)?.[1])).toBeGreaterThanOrEqual(40);
    expect(Number(/min-height:\s*(\d+)px/.exec(rule)?.[1])).toBeGreaterThanOrEqual(40);
  });

  it("`collapsed` chỉ có hiệu lực trong khối điện thoại (máy tính bỏ qua lựa chọn đã lưu từ điện thoại)", () => {
    const outside = css.slice(0, mediaStart) + css.slice(mediaEnd);
    expect(outside).not.toMatch(/#dungeon-hud\.collapsed/);
    expect(phone).toMatch(/#dungeon-hud\.collapsed \.dhud-members/);
  });

  it("thu gọn ẩn đồng đội, nút Rời và dòng tên / số máu trùm; GIỮ thanh máu trùm, số yêu thú, đồng hồ", () => {
    const hide = /#dungeon-hud\.collapsed \.dhud-members,([\s\S]*?)\{\s*display: none;/.exec(phone);
    expect(hide, "thiếu luật ẩn khi thu gọn").not.toBeNull();
    const sel = phone.slice(
      phone.indexOf("#dungeon-hud.collapsed .dhud-members"),
      hide!.index + hide![0].length,
    );
    expect(sel).toContain(".dhud-actions");
    expect(sel).toContain(".dhud-boss-head");
    for (const keep of [
      ".dhud-boss-wrap",
      ".dhud-boss-bar",
      ".dhud-head",
      ".dhud-stats-row",
      ".dhud-timer-box",
    ]) {
      expect(sel, `${keep} không được ẩn khi thu gọn`).not.toContain(`collapsed ${keep}`);
    }
  });

  it("điện thoại NẰM NGANG: bảng có trần cao theo màn + tự cuộn (đáy bảng mở 457 px > màn 390 px làm nút Rời ngoài tầm với)", () => {
    const rule = /\n {2}\.dungeon-hud \{([^}]*)\}/.exec(phone)?.[1] ?? "";
    expect(rule, "thiếu luật .dungeon-hud trong khối điện thoại").toMatch(/width:\s*218px/);
    expect(rule).toMatch(/max-height:\s*calc\(100vh - /);
    expect(rule).toMatch(/max-height:\s*calc\(100dvh - /);
    expect(rule).toMatch(/overflow-y:\s*auto/);
    // trần trừ ĐÚNG đỉnh của bảng (top: 154 + lề an toàn) cộng khe đáy
    const top = /top:\s*calc\(max\(8px, env\(safe-area-inset-top\)\) \+ (\d+)px\)/.exec(rule)?.[1];
    expect(top).toBeDefined();
    expect(rule).toContain(`max(8px, env(safe-area-inset-top)) + ${top}px`);
  });

  it("đang chờ xác nhận rời bí cảnh (phím R) thì hộp xác nhận vẫn hiện dù đang thu gọn", () => {
    expect(phone).toMatch(
      /#dungeon-hud\.collapsed \.dhud-actions:has\(#dhud-leave-confirm:not\(\[hidden\]\)\) \{\s*display: flex;/,
    );
  });
});
