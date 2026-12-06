import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CHAT_PLACEHOLDER_KEYS, CHAT_PLACEHOLDER_TOUCH, chatPlaceholderText } from "./chat-view";

describe("chatPlaceholderText: gợi ý trong ô gõ chat theo cách nhập (chơi thử người mới 06/12)", () => {
  it("cảm ứng: bỏ '(Enter)'; chuột / bàn phím / thiếu / lạ: giữ '(Enter)'", () => {
    expect(chatPlaceholderText("touch")).toBe("Truyền âm…");
    for (const v of ["mouse", undefined, null, "", "khac"])
      expect(chatPlaceholderText(v as string), String(v)).toBe("Truyền âm… (Enter)");
  });
  it("chữ cảm ứng ngắn: không còn phần có thể bị cắt ở khung chat 145 px", () => {
    expect(CHAT_PLACEHOLDER_TOUCH).not.toContain("(");
    expect(CHAT_PLACEHOLDER_TOUCH.length).toBeLessThan(CHAT_PLACEHOLDER_KEYS.length);
  });
  it("index.html giữ chữ bàn phím làm mặc định; ui.ts đặt lại theo cách nhập lúc dựng và mỗi lần ô được chạm", () => {
    const html = readFileSync(new URL("../index.html", import.meta.url), "utf-8");
    const ui = readFileSync(new URL("./ui.ts", import.meta.url), "utf-8");
    expect(html).toContain(`placeholder="${CHAT_PLACEHOLDER_KEYS}"`);
    expect(ui).toContain("chatPlaceholderText(");
    expect(ui).toContain("syncChatPlaceholder();");
    expect(ui).toContain('chatEl.addEventListener("focusin", syncChatPlaceholder);');
  });
});
