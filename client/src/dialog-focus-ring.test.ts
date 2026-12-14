import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Vòng tiêu điểm bàn phím của nút lựa chọn hộp thoại NPC phải nằm TRONG nút (outline-offset âm): nút đầy bề ngang `.dlg-scroll` (`overflow-y: auto`, không đệm), quầng nhô ra ngoài bị cắt
// ở hai cạnh bên. Hành vi thật do `client/scripts/check-dialog-focus.mjs` đo trong Chrome (Tab thật); test này canh nguồn để CI (không có Chrome) bắt người đưa `outline-offset` dương trở lại.
describe("hộp thoại NPC: quầng tiêu điểm nút lựa chọn nằm trong nút", () => {
  const css = readFileSync(new URL("./style.css", import.meta.url), "utf-8");
  it(".dlg-opt-btn:focus-visible đặt outline-offset <= -2px (sau luật chung 2 px) trong khối con trỏ mịn", () => {
    const i = css.indexOf(
      "@media (pointer: fine) and (min-width: 641px) {\n  .dlg-opt-btn .opt-key",
    );
    expect(i).toBeGreaterThan(-1);
    const block = css.slice(i, css.indexOf("/* Chip phím trong nút chữ", i));
    const general = block.indexOf(".dlg-opt-btn:focus-visible,");
    const own = /\n {2}\.dlg-opt-btn:focus-visible \{\s*outline-offset: -(\d+)px;\s*\}/.exec(block);
    expect(general).toBeGreaterThan(-1);
    expect(own).not.toBeNull();
    // luật riêng nằm SAU luật chung (cùng độ đặc hiệu: luật sau thắng) và đủ sâu để quầng 2 px nằm trọn trong viền
    expect(own!.index).toBeGreaterThan(general);
    expect(Number(own![1])).toBeGreaterThanOrEqual(2);
  });
});
